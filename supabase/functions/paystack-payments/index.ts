import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, paystack-signature",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PAYSTACK_SECRET_KEY = Deno.env.get("PAYSTACK_SECRET_KEY")!;
const PAYSTACK_WEBHOOK_SECRET = Deno.env.get("PAYSTACK_WEBHOOK_SECRET")!;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const serviceClient = () =>
  createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

function requireEnvironment() {
  const missing: string[] = [];
  if (!SUPABASE_URL) missing.push("SUPABASE_URL");
  if (!SUPABASE_ANON_KEY) missing.push("SUPABASE_ANON_KEY");
  if (!SUPABASE_SERVICE_ROLE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!PAYSTACK_SECRET_KEY) missing.push("PAYSTACK_SECRET_KEY");
  if (!PAYSTACK_WEBHOOK_SECRET) missing.push("PAYSTACK_WEBHOOK_SECRET");
  if (missing.length) throw new Error(`Missing server configuration: ${missing.join(", ")}`);
}

async function paystackRequest(path: string, init?: RequestInit) {
  const response = await fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.status !== true) {
    throw new Error(
      payload?.message || `Paystack request failed (${response.status})`,
    );
  }
  return payload.data;
}

function toKobo(amountNaira: number) {
  if (!Number.isFinite(amountNaira) || amountNaira <= 0) {
    throw new Error("The payment amount is invalid");
  }
  const kobo = Math.round(amountNaira * 100);
  if (!Number.isSafeInteger(kobo) || kobo <= 0) {
    throw new Error("The payment amount is outside the supported range");
  }
  return kobo;
}

async function authenticateUser(request: Request) {
  const header = request.headers.get("Authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new Error("Please sign in to continue");

  const userClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${match[1]}` } },
  });

  const { data, error } = await userClient.auth.getUser(match[1]);
  if (error || !data.user) throw new Error("Your session is invalid or has expired");

  return { user: data.user, userClient };
}

async function getConfiguredCollegeAccount(collegeId: string) {
  const db = serviceClient();
  const { data, error } = await db
    .from("college_payment_accounts")
    .select("college_id,status,paystack_subaccount_code")
    .eq("college_id", collegeId)
    .maybeSingle();

  if (error) throw new Error(`Could not check the college payment account: ${error.message}`);
  if (
    !data ||
    data.status === "not_configured" ||
    !data.paystack_subaccount_code
  ) {
    throw new Error(
      "This college has not completed Paystack account setup. Please contact the college Bursar.",
    );
  }

  return data;
}

async function initializePayment(
  request: Request,
  body: Record<string, unknown>,
) {
  const { user, userClient } = await authenticateUser(request);
  const collegeId = String(body.college_id ?? "");
  const invoiceId = String(body.invoice_id ?? "");

  if (!collegeId || !invoiceId) {
    return json({ success: false, message: "College and invoice are required" }, 400);
  }

  // Check configuration before creating a pending payment record.
  const collegeAccount = await getConfiguredCollegeAccount(collegeId);

  // The existing RPC validates invoice ownership, locks the invoice,
  // calculates the outstanding balance, and creates the pending payment.
  const { data: pending, error: pendingError } = await userClient.rpc(
    "edurecord_create_paystack_payment",
    {
      p_college_id: collegeId,
      p_invoice_id: invoiceId,
    },
  );

  if (pendingError) throw new Error(pendingError.message);
  if (!pending?.reference || !pending?.payment_id || !pending?.amount) {
    throw new Error("The payment record could not be prepared");
  }

  const email = user.email;
  if (!email) throw new Error("Your account needs an email address to make this payment");

  try {
    const initialized = await paystackRequest("/transaction/initialize", {
      method: "POST",
      body: JSON.stringify({
        email,
        amount: toKobo(Number(pending.amount)),
        currency: "NGN",
        reference: pending.reference,
        subaccount: collegeAccount.paystack_subaccount_code,
        metadata: {
          medrecord_payment_id: pending.payment_id,
          college_id: collegeId,
          invoice_id: invoiceId,
        },
      }),
    });

    return json({
      success: true,
      payment_id: pending.payment_id,
      reference: pending.reference,
      authorization_url: initialized.authorization_url,
      access_code: initialized.access_code,
      amount: Number(pending.amount),
      currency: "NGN",
    });
  } catch (error) {
    // Do not leave a gateway-initialization failure looking like a live attempt.
    const db = serviceClient();
    await db
      .from("payments")
      .update({
        status: "failed",
        gateway_response: {
          stage: "initialization",
          message: error instanceof Error ? error.message : "Paystack initialization failed",
        },
      })
      .eq("id", pending.payment_id)
      .eq("status", "pending");

    throw error;
  }
}

async function verifyPaystackReference(reference: string) {
  if (!reference || reference.length > 150) {
    throw new Error("A valid payment reference is required");
  }

  const transaction = await paystackRequest(
    `/transaction/verify/${encodeURIComponent(reference)}`,
  );

  if (transaction.status !== "success") {
    throw new Error("Paystack has not confirmed this transaction as successful");
  }
  if (transaction.reference !== reference) {
    throw new Error("The Paystack transaction reference does not match");
  }
  if (transaction.currency !== "NGN") {
    throw new Error("The Paystack transaction currency does not match NGN");
  }

  return transaction;
}

async function finalizeVerifiedPayment(
  reference: string,
  transaction: Record<string, any>,
) {
  const db = serviceClient();

  const { data: payment, error: paymentError } = await db
    .from("payments")
    .select("id,college_id,invoice_id,amount,method,status,paystack_reference")
    .eq("paystack_reference", reference)
    .eq("method", "paystack")
    .maybeSingle();

  if (paymentError) throw new Error(`Could not find payment: ${paymentError.message}`);
  if (!payment) throw new Error("No MedRecord payment matches this Paystack reference");

  const expectedKobo = toKobo(Number(payment.amount));
  if (Number(transaction.amount) !== expectedKobo) {
    throw new Error("The amount verified by Paystack does not match the pending payment");
  }

  const metadata = transaction.metadata ?? {};
  if (
    (metadata.medrecord_payment_id &&
      metadata.medrecord_payment_id !== payment.id) ||
    (metadata.college_id && metadata.college_id !== payment.college_id) ||
    (metadata.invoice_id && metadata.invoice_id !== payment.invoice_id)
  ) {
    throw new Error("The Paystack transaction metadata does not match this payment");
  }

  // This existing RPC is intentionally called only after Paystack's server-side
  // verification has confirmed status, reference, currency, and exact amount.
  const { data: confirmation, error: confirmationError } = await db.rpc(
    "edurecord_confirm_paystack_payment",
    {
      p_reference: reference,
      p_gateway_response: transaction,
    },
  );

  if (confirmationError) {
    throw new Error(`Payment verification succeeded, but MedRecord confirmation failed: ${confirmationError.message}`);
  }

  const { data: invoice, error: invoiceError } = await db
    .from("invoices")
    .select("id,admission_id")
    .eq("id", payment.invoice_id)
    .eq("college_id", payment.college_id)
    .maybeSingle();

  if (invoiceError) throw new Error(`Payment confirmed, but invoice follow-up failed: ${invoiceError.message}`);

  let registration: unknown = null;
  if (invoice?.admission_id) {
    const { data, error } = await db.rpc(
      "medrecord_internal_register_paid_admission",
      {
        p_college_id: payment.college_id,
        p_admission_id: invoice.admission_id,
      },
    );
    if (error) {
      // The payment remains confirmed. Registration can safely be retried later;
      // this function is idempotent and rechecks all required admission fees.
      registration = {
        success: false,
        retry_required: true,
        message: error.message,
      };
    } else {
      registration = data;
    }
  }

  return {
    success: true,
    confirmation,
    registration,
  };
}

async function verifyForSignedInUser(
  request: Request,
  body: Record<string, unknown>,
) {
  const { user } = await authenticateUser(request);
  const reference = String(body.reference ?? "");
  const db = serviceClient();

  const { data: payment, error } = await db
    .from("payments")
    .select("id,created_by,status,method,paystack_reference")
    .eq("paystack_reference", reference)
    .eq("method", "paystack")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!payment) throw new Error("Payment reference not found");
  if (payment.created_by !== user.id) {
    throw new Error("You are not authorized to verify this payment");
  }

  const transaction = await verifyPaystackReference(reference);
  const result = await finalizeVerifiedPayment(reference, transaction);
  return json(result);
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function hexToBytes(hex: string) {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2 !== 0) {
    throw new Error("Invalid webhook signature encoding");
  }
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

async function verifyWebhookSignature(rawBody: string, header: string | null) {
  if (!header) throw new Error("Missing Paystack webhook signature");

  const fields = header.split(",").map((part) => part.trim());
  const timestampField = fields.find((part) => part.startsWith("t="));
  const signatures = fields
    .filter((part) => part.startsWith("v1="))
    .map((part) => part.slice(3).split(":").pop() ?? "");

  if (!timestampField || signatures.length === 0) {
    throw new Error("Unsupported Paystack webhook signature format");
  }

  const timestamp = Number(timestampField.slice(2));
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(timestamp) || Math.abs(now - timestamp) > 300) {
    throw new Error("Paystack webhook timestamp is outside the allowed window");
  }

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(PAYSTACK_WEBHOOK_SECRET),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${timestamp}.${rawBody}`),
  );
  const expected = new Uint8Array(signed);

  for (const signature of signatures) {
    try {
      if (constantTimeEqual(expected, hexToBytes(signature))) return true;
    } catch {
      // Ignore malformed signatures and test any remaining v1 signature.
    }
  }
  throw new Error("Paystack webhook signature is invalid");
}

async function handleWebhook(request: Request) {
  const rawBody = await request.text();
  await verifyWebhookSignature(
    rawBody,
    request.headers.get("Paystack-Signature"),
  );

  let event: Record<string, any>;
  try {
    event = JSON.parse(rawBody);
  } catch {
    throw new Error("Invalid Paystack webhook payload");
  }

  if (event.event !== "charge.success") {
    return json({ received: true, ignored: true });
  }

  const reference = String(event?.data?.reference ?? "");
  if (!reference) throw new Error("Paystack webhook has no transaction reference");

  // Never trust the webhook body alone: fetch the transaction directly from Paystack.
  const transaction = await verifyPaystackReference(reference);
  const result = await finalizeVerifiedPayment(reference, transaction);
  return json({ received: true, ...result });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ success: false, message: "Method not allowed" }, 405);
  }

  try {
    requireEnvironment();

    const url = new URL(request.url);

    // Webhook signature validation must use the untouched raw request body.
    // Do not parse request.json() before this branch.
    if (url.searchParams.get("webhook") === "1") {
      return await handleWebhook(request);
    }

    const body = request.headers.get("content-type")?.includes("application/json")
      ? await request.json()
      : {};
    const action = String(body?.action ?? "");
    if (action === "initialize") {
      return await initializePayment(request, body);
    }
    if (action === "verify") {
      return await verifyForSignedInUser(request, body);
    }

    return json({
      success: false,
      message: "Unsupported action. Use initialize or verify.",
    }, 400);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected payment error";
    const status =
      /sign in|session|authorized/i.test(message)
        ? 401
        : /not configured/i.test(message)
        ? 409
        : 400;
    return json({ success: false, message }, status);
  }
});

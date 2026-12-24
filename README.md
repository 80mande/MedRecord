# MedRecord frontend

React + Vite + Tailwind starter for the MedRecord college-management platform.

## Supabase configuration

1. Copy `.env.example` to `.env`.
2. Set `VITE_SUPABASE_URL` to the MedRecord project URL.
3. Set `VITE_SUPABASE_ANON_KEY` to the Supabase publishable key (or legacy anon key).
4. Never put a Supabase `service_role` key or Paystack secret in frontend environment variables.

## Database setup

Run `supabase/001_platform_admin_rpc.sql` once in the MedRecord Supabase SQL Editor. It creates a narrowly scoped RPC that returns whether the currently signed-in user is an active platform administrator. It does not expose the `platform_admins` table.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Deploy the repository to Cloudflare Pages using build command `npm run build` and output directory `dist`. Add the two `VITE_` environment variables in Cloudflare Pages settings.

The dashboard is an initial authenticated shell. College onboarding, user administration, finance, admissions and academic modules are not implemented yet.


## College registration and first-administrator onboarding

The `supabase/functions/college-registration/index.ts` Edge Function handles:

- Public college registration applications (saved as `pending` only).
- Platform-admin review, approval and rejection.
- Manual platform-admin college creation.
- Invitation of the nominated first College Administrator.
- Provisioning through the service-role-only database function
  `medrecord_provision_college_from_application`.
- Retry of a failed invitation/provisioning attempt without creating a second college.

The applicant and nominated College Administrator are separate people and have
separate name/email fields. The nominated administrator receives the invitation
only after approval. Application review is available to platform administrators;
automatic applicant email status notifications are not included in this phase.

### Required database setup

The migration `supabase/002_college_registration.sql` creates the application
table and the service-role-only provisioning function. The current MedRecord
Supabase project already has these objects from the earlier setup. The migration
is included in this source package for version control and repeatable setup.

The function also depends on the existing `colleges`, `college_memberships`,
`college_finance_settings`, `grading_settings`, `college_subscriptions`,
`college_payment_accounts` tables and the `membership_role` enum. Those must
exist before the migration is run.

### Deploy the Edge Function

1. In Supabase, open **Edge Functions** and create a function named
   `college-registration`.
2. Paste the contents of `supabase/functions/college-registration/index.ts`.
3. Set the function's `verify_jwt` option to `false` as shown in
   `supabase/config.toml`. The function verifies the caller's JWT and checks
   the active `platform_admins` record itself before every privileged action.
   The public action can only submit a pending application.
4. Confirm these Edge Function secrets are present:
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   Never place the service-role key in a frontend `.env` file or expose it to
   the browser.
5. In Supabase **Authentication → URL Configuration**, make sure the frontend
   origin is included in the allowed Redirect URLs:
   `https://medrecord.80mande.workers.dev`
   Add the production custom domain and any local development URL when used.
6. Set `ALLOWED_ORIGINS` to a comma-separated list of exact frontend origins,
   for example:
   `https://medrecord.80mande.workers.dev,http://localhost:5173`
   Add the production custom domain when one is configured. Do not use `*`.
7. Deploy the function.

### Important current product boundary

This onboarding workflow creates the college, its first `college_admin`
membership, and default finance, grading, subscription and payment-account
records. It sends the administrator invitation. The full College Administrator
dashboard and its academic setup screens are separate modules and are not
included in this platform-admin frontend yet.

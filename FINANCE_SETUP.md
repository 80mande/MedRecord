# MedRecord Finance addition

This package adds a Finance page to the College Admin workspace and a SQL migration for secure invoice/payment reads.

## Apply in this order
1. Open Supabase SQL Editor for the MedRecord project.
2. Run `MedRecord_Finance_Migration.sql` (or the identical migration under `supabase/migrations/`).
3. Confirm the SQL completes successfully.
4. Deploy the updated frontend from this project ZIP.
5. Open College Admin → Finance and test invoice creation with a small clearly labelled test invoice.

The migration does not change table RLS, grant direct table access, or alter existing payment functions. All read functions call `medrecord_assert_college_admin(p_college_id)`. Invoice creation continues to use the existing `edurecord_create_invoice` RPC. Paystack initialization and verification continue to use the existing `paystack-payments` Edge Function.

## Important
- The Finance page is for College Admin users; the SQL read functions enforce the College Admin role.
- The payment verification button can verify a Paystack payment only when the signed-in user is the user who created that pending payment, matching the existing Edge Function's ownership check.
- The current Edge Function source does not set a custom Paystack callback URL. The webhook remains the trusted confirmation path.
- No payment is initiated automatically. The user must explicitly press the Paystack payment button.
- This ZIP preserves the original project files and adds the migration. It does not include the separate `college-registration` or `college-paystack-accounts` Edge Function sources because they were not present in the uploaded ZIP. Existing deployed functions are not modified.

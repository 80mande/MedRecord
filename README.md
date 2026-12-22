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

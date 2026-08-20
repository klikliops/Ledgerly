# Ledgerly

Multi-tenant inventory, sales, and profit tracker for solo entrepreneurs and
micro-manufacturers. Next.js 14 (App Router) + TypeScript + Tailwind CSS +
Supabase (Postgres, Auth, RLS).

## Setup

1. Create a Supabase project, then apply the migrations in `supabase/migrations/`
   in order (via `supabase db push` with the Supabase CLI, or paste them into
   the SQL editor in the order they're numbered — enums, tables, functions/
   triggers, views, then RLS policies).
2. Copy `.env.local.example` to `.env.local` and fill in your project's URL,
   anon key, and service role key.
3. `npm install`
4. `npm run dev`

## How access control works

- **RBAC**: `profiles.role` is `'admin'` or `'user'`. `/admin/*` is gated to
  admins in both [`middleware.ts`](middleware.ts) and each admin layout
  (defense in depth); RLS also checks `is_admin()` server-side for every
  query, so the gate can't be bypassed by calling Supabase directly.
- **Trial/subscription gate**: every signup gets `trial_ends_at = created_at
  + 14 days` via the `handle_new_user()` trigger. `/dashboard/*` is blocked
  once `now() >= trial_ends_at` unless `subscription_status = 'active_vip'`
  — enforced in middleware for routing, and in RLS (`has_active_access()`)
  for every write, so an expired user can't route around the UI.
- **Admin actions**: granting/revoking VIP goes through the
  `admin_set_subscription_status()` Postgres function (called via
  `supabase.rpc(...)` in [`app/admin/actions.ts`](app/admin/actions.ts)),
  which re-verifies the caller is an admin server-side rather than trusting
  a client-issued `UPDATE`.

## Regenerating types

Once the project is linked with the Supabase CLI:

```bash
npm run gen:types
```

This overwrites `types/database.types.ts` from the live schema.

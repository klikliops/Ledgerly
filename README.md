# Shipyard

A personal website that showcases software/code projects. Public visitors
browse published work with no login; the owner signs in to a dashboard to
manage entries. Next.js 14 (App Router) + TypeScript + Tailwind CSS +
Supabase (Postgres, Auth, RLS).

## Setup

1. Create a Supabase project, then apply the migrations in `supabase/migrations/`
   in order (via `supabase db push` with the Supabase CLI, or paste them into
   the SQL editor in numeric filename order).
2. Copy `.env.local.example` to `.env.local` and fill in your project's URL,
   anon key, and service role key.
3. Create the one owner account via **Supabase Dashboard → Authentication →
   Users → Add user** (not through the app — there is no public sign-up).
   `handle_new_user()` auto-populates the matching `profiles` row.
4. `npm install`
5. `npm run dev`

## How access control works

Single owner, no roles. `works` is the only public-readable table: the RLS
policy allows `select` where `published = true` for anyone (including
unauthenticated visitors, via a grant to the `anon` role), or where
`user_id = auth.uid()` for the signed-in owner — so she can preview her own
drafts at their real URL without any extra app logic. `insert`/`update`/
`delete` are restricted to `user_id = auth.uid()`. `/dashboard/*` requires an
authenticated session (checked in [`middleware.ts`](middleware.ts)) — there's
exactly one account, so any session is the owner's.

## Regenerating types

Once the project is linked with the Supabase CLI:

```bash
npm run gen:types
```

This overwrites `types/database.types.ts` from the live schema. (The
Supabase CLI has no Windows x64 binary as of writing — `types/database.types.ts`
is hand-maintained to match `supabase/migrations/*.sql` until that's fixed.)

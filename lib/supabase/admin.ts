import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

// Server-only. Uses the service role key, which BYPASSES ROW LEVEL SECURITY
// entirely. Never import this from a Client Component and never expose
// SUPABASE_SERVICE_ROLE_KEY with a NEXT_PUBLIC_ prefix.
//
// Scope this client to platform-admin auth.* operations (e.g. banning or
// deleting an auth.users row from the Admin Dashboard) that the anon/
// authenticated roles cannot perform even with RLS satisfied. Ordinary
// reads/writes on public tables should go through lib/supabase/server.ts
// so RLS stays the single source of truth for authorization.
export function createAdminClient() {
  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )
}

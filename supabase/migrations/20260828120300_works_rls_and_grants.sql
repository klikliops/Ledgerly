-- ============================================================================
-- Shipyard — 09: Row Level Security for works
--
-- This is the first table in the project ever readable by the `anon` role —
-- public visitors browse published works with no session. The owner (the one
-- authenticated user) sees her own rows regardless of published state, which
-- gives "preview my own draft" for free with no extra app logic: a detail
-- page can query by slug with no `published` filter and simply let RLS decide
-- what comes back.
-- ============================================================================

alter table public.works enable row level security;

create policy "works_select_published_or_own"
on public.works for select
using (published = true or user_id = auth.uid());

create policy "works_insert_own"
on public.works for insert
to authenticated
with check (user_id = auth.uid());

create policy "works_update_own"
on public.works for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "works_delete_own"
on public.works for delete
to authenticated
using (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- Grants. anon gets SELECT only — RLS further restricts it to published rows,
-- but even if that policy had a bug, anon has no write grant at all here, so
-- writes are blocked at the grant layer before RLS is ever evaluated.
-- ----------------------------------------------------------------------------
grant usage on schema public to anon;
grant select on public.works to anon;

grant select, insert, update, delete on public.works to authenticated;

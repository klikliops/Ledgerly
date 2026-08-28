-- ============================================================================
-- Shipyard — 06: Drop the Ledgerly inventory/profit schema and admin/VIP system
--
-- Ledgerly (multi-tenant inventory + profit tracking, trial/VIP subscriptions,
-- an admin panel for granting other users VIP) is being repurposed into
-- Shipyard: a single-owner portfolio site. None of that concept applies to a
-- single-owner site, so it is dropped outright rather than kept alongside the
-- new feature.
--
-- IRREVERSIBLE: this permanently deletes any existing rows in raw_materials,
-- finished_products, bill_of_materials, orders, and order_items. There is no
-- application-level backup — only a Supabase point-in-time restore (if your
-- plan includes one) could recover this after the fact.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Views first — they select from the tables being dropped below.
-- ----------------------------------------------------------------------------
drop view if exists public.v_user_profit_summary;
drop view if exists public.v_order_item_profit;
drop view if exists public.v_finished_product_unit_cost;

-- ----------------------------------------------------------------------------
-- profiles keeps existing (simplified in the next migration), but its two
-- RLS policies call is_admin() — replace them with owner-only versions now,
-- in the same statement block, so profiles is never left without a SELECT/
-- UPDATE policy even transiently, and is_admin() is free to drop later below.
-- ----------------------------------------------------------------------------
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_own_or_admin" on public.profiles;

create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (id = auth.uid());

create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- ----------------------------------------------------------------------------
-- Tables, in FK-dependent order. Dropping a table drops its own policies,
-- indexes, and triggers with it — no separate cleanup needed for those.
-- ----------------------------------------------------------------------------
drop table if exists public.order_items;
drop table if exists public.orders;
drop table if exists public.bill_of_materials;
drop table if exists public.finished_products;
drop table if exists public.raw_materials;

-- ----------------------------------------------------------------------------
-- Admin/access-gate functions — drop in dependency-safe order.
-- ----------------------------------------------------------------------------
drop trigger if exists trg_protect_profile_privileged_columns on public.profiles;
drop function if exists public.protect_profile_privileged_columns();

drop function if exists public.admin_set_subscription_status(uuid, public.subscription_status);
drop function if exists public.has_active_access(uuid);
drop function if exists public.is_admin();

-- ----------------------------------------------------------------------------
-- Enums only ever used by the dropped tables.
-- ----------------------------------------------------------------------------
drop type if exists public.order_status;
drop type if exists public.payment_mode;
drop type if exists public.payment_status;

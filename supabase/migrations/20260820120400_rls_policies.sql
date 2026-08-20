-- ============================================================================
-- Ledgerly — 05: Row Level Security
--
-- Pattern for every tenant-owned table:
--   SELECT           : owner OR admin
--   INSERT/UPDATE/DEL: owner AND has_active_access(auth.uid())  (trial/VIP gate)
-- Admins can therefore see everything (system metrics, support) but cannot
-- silently write into another tenant's ledger.
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.raw_materials enable row level security;
alter table public.finished_products enable row level security;
alter table public.bill_of_materials enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- ----------------------------------------------------------------------------
-- profiles
-- Row-level access is "own row or admin". Column-level protection of
-- role/subscription_status/trial_ends_at is enforced separately by the
-- trg_protect_profile_privileged_columns trigger, and status changes should
-- go through admin_set_subscription_status() rather than a raw UPDATE.
-- No INSERT/DELETE policy: rows are created only by handle_new_user()
-- (SECURITY DEFINER, bypasses RLS) and deleted via auth.users cascade.
-- ----------------------------------------------------------------------------
create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own_or_admin"
on public.profiles for update
to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

-- ----------------------------------------------------------------------------
-- raw_materials
-- ----------------------------------------------------------------------------
create policy "raw_materials_select"
on public.raw_materials for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "raw_materials_insert"
on public.raw_materials for insert
to authenticated
with check (user_id = auth.uid() and public.has_active_access(auth.uid()));

create policy "raw_materials_update"
on public.raw_materials for update
to authenticated
using (user_id = auth.uid() and public.has_active_access(auth.uid()))
with check (user_id = auth.uid() and public.has_active_access(auth.uid()));

create policy "raw_materials_delete"
on public.raw_materials for delete
to authenticated
using (user_id = auth.uid() and public.has_active_access(auth.uid()));

-- ----------------------------------------------------------------------------
-- finished_products
-- ----------------------------------------------------------------------------
create policy "finished_products_select"
on public.finished_products for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "finished_products_insert"
on public.finished_products for insert
to authenticated
with check (user_id = auth.uid() and public.has_active_access(auth.uid()));

create policy "finished_products_update"
on public.finished_products for update
to authenticated
using (user_id = auth.uid() and public.has_active_access(auth.uid()))
with check (user_id = auth.uid() and public.has_active_access(auth.uid()));

create policy "finished_products_delete"
on public.finished_products for delete
to authenticated
using (user_id = auth.uid() and public.has_active_access(auth.uid()));

-- ----------------------------------------------------------------------------
-- bill_of_materials (ownership derived via finished_products.user_id)
-- ----------------------------------------------------------------------------
create policy "bom_select"
on public.bill_of_materials for select
to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.finished_products fp
    where fp.id = bill_of_materials.finished_product_id
      and fp.user_id = auth.uid()
  )
);

create policy "bom_insert"
on public.bill_of_materials for insert
to authenticated
with check (
  exists (
    select 1 from public.finished_products fp
    where fp.id = bill_of_materials.finished_product_id
      and fp.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
  and exists (
    select 1 from public.raw_materials rm
    where rm.id = bill_of_materials.raw_material_id
      and rm.user_id = auth.uid()
  )
);

create policy "bom_update"
on public.bill_of_materials for update
to authenticated
using (
  exists (
    select 1 from public.finished_products fp
    where fp.id = bill_of_materials.finished_product_id
      and fp.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
)
with check (
  exists (
    select 1 from public.finished_products fp
    where fp.id = bill_of_materials.finished_product_id
      and fp.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
  and exists (
    select 1 from public.raw_materials rm
    where rm.id = bill_of_materials.raw_material_id
      and rm.user_id = auth.uid()
  )
);

create policy "bom_delete"
on public.bill_of_materials for delete
to authenticated
using (
  exists (
    select 1 from public.finished_products fp
    where fp.id = bill_of_materials.finished_product_id
      and fp.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
);

-- ----------------------------------------------------------------------------
-- orders
-- ----------------------------------------------------------------------------
create policy "orders_select"
on public.orders for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy "orders_insert"
on public.orders for insert
to authenticated
with check (user_id = auth.uid() and public.has_active_access(auth.uid()));

create policy "orders_update"
on public.orders for update
to authenticated
using (user_id = auth.uid() and public.has_active_access(auth.uid()))
with check (user_id = auth.uid() and public.has_active_access(auth.uid()));

create policy "orders_delete"
on public.orders for delete
to authenticated
using (user_id = auth.uid() and public.has_active_access(auth.uid()));

-- ----------------------------------------------------------------------------
-- order_items (ownership derived via orders.user_id)
-- ----------------------------------------------------------------------------
create policy "order_items_select"
on public.order_items for select
to authenticated
using (
  public.is_admin()
  or exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = auth.uid()
  )
);

create policy "order_items_insert"
on public.order_items for insert
to authenticated
with check (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
  and exists (
    select 1 from public.finished_products fp
    where fp.id = order_items.finished_product_id
      and fp.user_id = auth.uid()
  )
);

create policy "order_items_update"
on public.order_items for update
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
)
with check (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
  and exists (
    select 1 from public.finished_products fp
    where fp.id = order_items.finished_product_id
      and fp.user_id = auth.uid()
  )
);

create policy "order_items_delete"
on public.order_items for delete
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and o.user_id = auth.uid()
      and public.has_active_access(auth.uid())
  )
);

-- ----------------------------------------------------------------------------
-- Baseline grants (RLS still applies row-by-row on top of these)
-- ----------------------------------------------------------------------------
grant usage on schema public to authenticated;

grant select, update on public.profiles to authenticated;

grant select, insert, update, delete on public.raw_materials to authenticated;
grant select, insert, update, delete on public.finished_products to authenticated;
grant select, insert, update, delete on public.bill_of_materials to authenticated;
grant select, insert, update, delete on public.orders to authenticated;
grant select, insert, update, delete on public.order_items to authenticated;

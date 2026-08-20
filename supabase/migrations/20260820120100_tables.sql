-- ============================================================================
-- Ledgerly — 02: Core Tables
-- ============================================================================

-- ----------------------------------------------------------------------------
-- profiles: one row per auth.users, holds RBAC role + subscription/trial state
-- ----------------------------------------------------------------------------
create table public.profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  email                text not null,
  role                 public.app_role not null default 'user',
  subscription_status  public.subscription_status not null default 'trialing',
  trial_ends_at        timestamptz not null default (now() + interval '14 days'),
  created_at           timestamptz not null default now()
);

comment on table public.profiles is
  'Tenant/admin identity. Created automatically by handle_new_user() on signup.';

-- ----------------------------------------------------------------------------
-- raw_materials
-- ----------------------------------------------------------------------------
create table public.raw_materials (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  name               text not null,
  unit_of_measure    text not null,
  unit_cost          numeric(12,2) not null default 0 check (unit_cost >= 0),
  stock_quantity     numeric(14,4) not null default 0 check (stock_quantity >= 0),
  reorder_threshold  numeric(14,4) not null default 0 check (reorder_threshold >= 0),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- finished_products
-- ----------------------------------------------------------------------------
create table public.finished_products (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  name            text not null,
  selling_price   numeric(12,2) not null default 0 check (selling_price >= 0),
  stock_quantity  numeric(14,4) not null default 0 check (stock_quantity >= 0),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- bill_of_materials: junction table mapping raw materials -> finished products
-- ----------------------------------------------------------------------------
create table public.bill_of_materials (
  id                    uuid primary key default gen_random_uuid(),
  finished_product_id   uuid not null references public.finished_products (id) on delete cascade,
  raw_material_id       uuid not null references public.raw_materials (id) on delete cascade,
  quantity_required     numeric(14,4) not null check (quantity_required > 0),
  created_at            timestamptz not null default now(),
  unique (finished_product_id, raw_material_id)
);

-- ----------------------------------------------------------------------------
-- orders
-- ----------------------------------------------------------------------------
create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  customer_name   text not null,
  order_status    public.order_status not null default 'pending',
  payment_mode    public.payment_mode not null default 'cash',
  payment_status  public.payment_status not null default 'unpaid',
  total_amount    numeric(12,2) not null default 0 check (total_amount >= 0),
  created_at      timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- order_items
-- subtotal is a generated column so it can never drift from quantity * price.
-- ----------------------------------------------------------------------------
create table public.order_items (
  id                   uuid primary key default gen_random_uuid(),
  order_id             uuid not null references public.orders (id) on delete cascade,
  finished_product_id  uuid not null references public.finished_products (id) on delete restrict,
  quantity_sold        numeric(14,4) not null check (quantity_sold > 0),
  unit_price           numeric(12,2) not null check (unit_price >= 0),
  subtotal             numeric(12,2) generated always as (quantity_sold * unit_price) stored,
  created_at           timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- Indexes
-- ----------------------------------------------------------------------------
create index idx_profiles_email on public.profiles (email);
create index idx_profiles_role on public.profiles (role);
create index idx_profiles_subscription_status on public.profiles (subscription_status);

create index idx_raw_materials_user_id on public.raw_materials (user_id);
create index idx_finished_products_user_id on public.finished_products (user_id);

create index idx_bom_finished_product_id on public.bill_of_materials (finished_product_id);
create index idx_bom_raw_material_id on public.bill_of_materials (raw_material_id);

create index idx_orders_user_id on public.orders (user_id);
create index idx_orders_user_id_created_at on public.orders (user_id, created_at desc);

create index idx_order_items_order_id on public.order_items (order_id);
create index idx_order_items_finished_product_id on public.order_items (finished_product_id);

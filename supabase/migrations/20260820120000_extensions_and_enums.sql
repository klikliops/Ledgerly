-- ============================================================================
-- Ledgerly — 01: Extensions & Enums
-- ============================================================================

create extension if not exists "pgcrypto";

-- RBAC role for a profile. Platform admins get 'admin', everyone else 'user'.
create type public.app_role as enum ('admin', 'user');

-- Subscription lifecycle for a tenant (solo entrepreneur) account.
create type public.subscription_status as enum (
  'trialing',
  'active_vip',
  'expired',
  'canceled'
);

create type public.order_status as enum ('pending', 'completed', 'cancelled');

create type public.payment_mode as enum (
  'cash',
  'digital_wallet',
  'bank_transfer',
  'credit'
);

create type public.payment_status as enum ('paid', 'unpaid');

-- ============================================================================
-- Ledgerly — 03: Functions & Triggers
-- ============================================================================

-- ----------------------------------------------------------------------------
-- updated_at maintenance
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_raw_materials_updated_at
before update on public.raw_materials
for each row execute function public.set_updated_at();

create trigger trg_finished_products_updated_at
before update on public.finished_products
for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- public.is_admin() / public.has_active_access()
--
-- Both are SECURITY DEFINER so they can read public.profiles without
-- re-entering that table's own RLS policies (which call is_admin()) —
-- without this they would recurse infinitely.
-- ----------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.has_active_access(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = p_user_id
      and (now() < trial_ends_at or subscription_status = 'active_vip')
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.has_active_access(uuid) from public;
grant execute on function public.is_admin() to authenticated, service_role;
grant execute on function public.has_active_access(uuid) to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- handle_new_user(): auto-create a profile (with 14-day trial) for every
-- new auth.users row.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, subscription_status, trial_ends_at, created_at)
  values (
    new.id,
    new.email,
    'user',
    'trialing',
    new.created_at + interval '14 days',
    new.created_at
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

create trigger trg_on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- protect_profile_privileged_columns(): non-admins cannot self-grant admin,
-- self-upgrade subscription_status, or extend their own trial.
-- ----------------------------------------------------------------------------
create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if new.role is distinct from old.role
     or new.subscription_status is distinct from old.subscription_status
     or new.trial_ends_at is distinct from old.trial_ends_at then
    raise exception 'Only administrators may modify role, subscription_status, or trial_ends_at';
  end if;

  return new;
end;
$$;

create trigger trg_protect_profile_privileged_columns
before update on public.profiles
for each row execute function public.protect_profile_privileged_columns();

-- ----------------------------------------------------------------------------
-- admin_set_subscription_status(): the only sanctioned way to grant/revoke
-- VIP from the Admin Dashboard. Validates caller is an admin server-side,
-- independent of any RLS policy on profiles.
-- ----------------------------------------------------------------------------
create or replace function public.admin_set_subscription_status(
  p_user_id uuid,
  p_status public.subscription_status
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile public.profiles;
begin
  if not public.is_admin() then
    raise exception 'Only administrators may change subscription status';
  end if;

  update public.profiles
  set subscription_status = p_status
  where id = p_user_id
  returning * into v_profile;

  if not found then
    raise exception 'User % not found', p_user_id;
  end if;

  return v_profile;
end;
$$;

revoke all on function public.admin_set_subscription_status(uuid, public.subscription_status) from public;
grant execute on function public.admin_set_subscription_status(uuid, public.subscription_status) to authenticated;

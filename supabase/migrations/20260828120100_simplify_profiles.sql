-- ============================================================================
-- Shipyard — 07: Simplify profiles (drop role/trial/subscription concept)
--
-- Single owner, no roles, no trial/VIP — profiles now just links an
-- auth.users row to an email for display purposes.
-- ============================================================================

alter table public.profiles
  drop column role,
  drop column subscription_status,
  drop column trial_ends_at;

drop type if exists public.app_role;
drop type if exists public.subscription_status;

comment on table public.profiles is
  'One row per auth.users row, auto-created by handle_new_user(). Owner identity for works.';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, created_at)
  values (new.id, new.email, new.created_at)
  on conflict (id) do nothing;

  return new;
end;
$$;
-- trg_on_auth_user_created (after insert on auth.users) already points at
-- this function by name — no need to re-create the trigger itself.

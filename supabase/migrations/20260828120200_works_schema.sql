-- ============================================================================
-- Shipyard — 08: works schema
--
-- One table for the whole app: a showcase of the owner's software/code
-- projects. Public visitors see published rows; the owner sees everything.
-- ============================================================================

create type public.work_status as enum ('shipped', 'in_progress', 'archived');

create table public.works (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  title             text not null,
  slug              text not null unique,
  summary           text not null default '',
  description       text not null default '',
  tech_stack        text[] not null default '{}',
  repo_url          text,
  demo_url          text,
  cover_image_url   text,
  status            public.work_status not null default 'shipped',
  featured          boolean not null default false,
  published         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

comment on table public.works is
  'One row per showcased project. published controls public visibility; the owner always sees her own rows regardless.';

create index idx_works_user_id on public.works (user_id);
create index idx_works_published_featured on public.works (published, featured);

create trigger trg_works_updated_at
before update on public.works
for each row execute function public.set_updated_at();

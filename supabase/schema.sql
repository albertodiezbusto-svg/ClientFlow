-- Run in Supabase SQL Editor after creating the project.
-- Auth > Providers > Anonymous sign-ins must be ENABLED.
create extension if not exists pgcrypto;

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 3 and 100),
  client text not null check (char_length(trim(client)) between 2 and 80),
  budget numeric(12, 2) not null default 0 check (budget >= 0 and budget <= 10000000),
  priority text not null default 'media' check (priority in ('baja', 'media', 'alta')),
  stage text not null default 'nuevo' check (stage in ('nuevo', 'en_progreso', 'completado')),
  created_at timestamptz not null default now()
);

create index if not exists deals_owner_created_idx on public.deals (owner_id, created_at desc);
alter table public.deals enable row level security;

-- A visitor with Supabase anonymous Auth is authenticated and has a unique uid.
create policy "read own deals" on public.deals for select to authenticated using ((select auth.uid()) = owner_id);
create policy "insert own deals" on public.deals for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "update own deals" on public.deals for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy "delete own deals" on public.deals for delete to authenticated using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on table public.deals to authenticated;

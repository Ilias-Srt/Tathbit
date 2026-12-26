-- ============================================================================
-- Tathbit (تثبيت) — Supabase Cloud Sync Schema, Strict RLS & GDPR Deletion
-- Run this once in your Supabase Dashboard -> SQL Editor.
-- ============================================================================

-- 1. User notebooks table (stores synced TathbitSyncPayload JSON per user)
create table if not exists public.user_notebooks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Enable strict Row Level Security (RLS)
alter table public.user_notebooks enable row level security;

drop policy if exists "Users can view own notebook" on public.user_notebooks;
create policy "Users can view own notebook"
  on public.user_notebooks
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own notebook" on public.user_notebooks;
create policy "Users can insert own notebook"
  on public.user_notebooks
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own notebook" on public.user_notebooks;
create policy "Users can update own notebook"
  on public.user_notebooks
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own notebook" on public.user_notebooks;
create policy "Users can delete own notebook"
  on public.user_notebooks
  for delete
  using (auth.uid() = user_id);

-- 3. GDPR / DSGVO Account & Cloud Data Deletion RPC
-- Allows an authenticated user to permanently delete BOTH their synced
-- `user_notebooks` row AND their own `auth.users` account directly from Tathbit.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  delete from public.user_notebooks where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;

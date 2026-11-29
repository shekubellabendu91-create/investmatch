-- Run in Supabase SQL Editor. This schema is a starter and should be reviewed before production.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '',
 bio text not null default '',
 interests text[] not null default '{}',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.messages (
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references auth.users(id) on delete cascade,
 recipient uuid not null references auth.users(id) on delete cascade,
 body text not null check(length(body) between 1 and 4000),
 created_at timestamptz not null default now(),
 read_at timestamptz
);
create table if not exists public.matches (
 id uuid primary key default gen_random_uuid(),
 requester uuid not null references auth.users(id) on delete cascade,
 target uuid not null references auth.users(id) on delete cascade,
 status text not null default 'pending' check(status in ('pending','accepted','declined')),
 created_at timestamptz not null default now(),
 unique(requester,target), check(requester<>target)
);
create table if not exists public.inquiries (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 email text not null,
 message text not null,
 created_at timestamptz not null default now(),
 status text not null default 'new'
);
create table if not exists public.user_roles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null default 'user' check(role in ('user','admin'))
);
alter table public.profiles enable row level security;
alter table public.messages enable row level security;
alter table public.matches enable row level security;
alter table public.inquiries enable row level security;
alter table public.user_roles enable row level security;
create policy "profiles visible to signed-in users" on public.profiles for select to authenticated using (true);
create policy "own profile insert" on public.profiles for insert to authenticated with check (auth.uid()=id);
create policy "own profile update" on public.profiles for update to authenticated using (auth.uid()=id) with check (auth.uid()=id);
create policy "message participants read" on public.messages for select to authenticated using (auth.uid()=sender or auth.uid()=recipient);
create policy "sender insert" on public.messages for insert to authenticated with check (auth.uid()=sender);
create policy "recipient update read status" on public.messages for update to authenticated using (auth.uid()=recipient) with check (auth.uid()=recipient);
create policy "matches participants read" on public.matches for select to authenticated using (auth.uid()=requester or auth.uid()=target);
create policy "requester creates match" on public.matches for insert to authenticated with check (auth.uid()=requester);
create policy "target updates match" on public.matches for update to authenticated using (auth.uid()=target) with check (auth.uid()=target);
create policy "inquiry submit anonymous" on public.inquiries for insert to anon,authenticated with check (true);
create policy "roles read own" on public.user_roles for select to authenticated using (auth.uid()=user_id);
-- Admin policies should be added using a trusted role check function; do not allow users to assign their own role.
-- Assign admin roles manually in Supabase SQL editor only.

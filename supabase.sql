-- Pixel Family Meds starter schema.
-- Run this in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.family_members (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  avatar text not null default '🧢',
  role text not null default 'member' check (role in ('admin','member')),
  joined_at timestamptz not null default now(),
  primary key (family_id, user_id)
);

create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  scheduled_time time not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.dose_logs (
  id uuid primary key default gen_random_uuid(),
  medicine_id uuid not null references public.medicines(id) on delete cascade,
  scheduled_date date not null,
  completed_at timestamptz,
  completed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (medicine_id, scheduled_date)
);

create index if not exists medicines_family_idx on public.medicines(family_id);
create index if not exists dose_logs_date_idx on public.dose_logs(scheduled_date);

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.medicines enable row level security;
alter table public.dose_logs enable row level security;

-- Security-definer helpers avoid recursive RLS lookups on family_members.
create or replace function public.is_family_member(target_family_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.family_members fm
    where fm.family_id = target_family_id and fm.user_id = auth.uid()
  );
$$;
revoke all on function public.is_family_member(uuid) from public;
grant execute on function public.is_family_member(uuid) to authenticated;

-- Members can read their family, and create a family they own.
create policy "family members can read family" on public.families
for select to authenticated using (
  (created_by = auth.uid() or public.is_family_member(id))
);
create policy "signed in users can create family" on public.families
for insert to authenticated with check (created_by = auth.uid());

create policy "members can read membership list" on public.family_members
for select to authenticated using (
  public.is_family_member(family_members.family_id)
);
create policy "users can add themselves as first member" on public.family_members
for insert to authenticated with check (user_id = auth.uid());
create policy "members can update own profile" on public.family_members
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "family members can read medicines" on public.medicines
for select to authenticated using (
  public.is_family_member(medicines.family_id)
);
create policy "members can add their own medicines" on public.medicines
for insert to authenticated with check (
  owner_user_id = auth.uid() and
  public.is_family_member(medicines.family_id)
);
create policy "owners can update their medicines" on public.medicines
for update to authenticated using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

create policy "family can read dose logs" on public.dose_logs
for select to authenticated using (
  exists (
    select 1 from public.medicines m
    where m.id = dose_logs.medicine_id and public.is_family_member(m.family_id)
  )
);
drop policy if exists "family can record dose status" on public.dose_logs;
create policy "family can record dose status" on public.dose_logs
for insert to authenticated with check (
  exists (
    select 1 from public.medicines m
    where m.id = dose_logs.medicine_id
      and m.owner_user_id = auth.uid()
      and public.is_family_member(m.family_id)
  )
);
drop policy if exists "family can correct dose status" on public.dose_logs;
create policy "family can correct dose status" on public.dose_logs
for update to authenticated using (
  exists (
    select 1 from public.medicines m
    where m.id = dose_logs.medicine_id
      and m.owner_user_id = auth.uid()
      and public.is_family_member(m.family_id)
  )
) with check (
  exists (
    select 1 from public.medicines m
    where m.id = dose_logs.medicine_id
      and m.owner_user_id = auth.uid()
      and public.is_family_member(m.family_id)
  )
);

-- Joining via invite code: this function only exposes a match to the caller
-- and adds the signed-in caller to that family.
create or replace function public.join_family(
  invite_code_input text,
  member_name_input text,
  member_avatar_input text default '🧢'
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare target_family_id uuid;
begin
  if auth.uid() is null then raise exception 'You must be logged in'; end if;
  select id into target_family_id from public.families
    where invite_code = upper(trim(invite_code_input));
  if target_family_id is null then raise exception 'Invite code not found'; end if;
  insert into public.family_members(family_id, user_id, display_name, avatar)
    values (target_family_id, auth.uid(), trim(member_name_input), member_avatar_input)
    on conflict (family_id, user_id) do update
      set display_name = excluded.display_name, avatar = excluded.avatar;
end;
$$;
revoke all on function public.join_family(text,text,text) from public;
grant execute on function public.join_family(text,text,text) to authenticated;

-- Enable realtime for the tables if not already enabled in your project:
-- In Supabase Dashboard > Database > Replication, enable family_members,
-- medicines, and dose_logs. The starter app also reloads data on navigation/actions.

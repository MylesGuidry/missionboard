-- MissionBoard schema and row level security.
--
-- Works on a new project and on an existing MissionBoard database: missing
-- tables and columns are added and rows are kept. It is one transaction, so if
-- anything fails, nothing changes.
--
-- WARNING: it REPLACES every existing policy on profiles, favorites and
-- comments, because a leftover permissive policy would undo the ones below.

begin;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text
);
alter table public.profiles
  add column if not exists email_reminders boolean not null default false;

create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  mission_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  mission_id text not null,
  user_id uuid references auth.users (id) on delete cascade,
  name text not null,
  message text not null,
  created_at timestamptz not null default now()
);
alter table public.comments
  add column if not exists user_id uuid references auth.users (id) on delete cascade;

-- Written only by the reminder job, using the service role.
create table if not exists public.reminders_sent (
  user_id uuid not null references auth.users (id) on delete cascade,
  mission_id text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, mission_id)
);

create index if not exists comments_mission_id_idx
  on public.comments (mission_id, created_at desc);
create index if not exists comments_user_id_idx on public.comments (user_id);

-- "not valid" applies these to new writes without rejecting older rows.
alter table public.profiles drop constraint if exists profiles_username_length;
alter table public.profiles add constraint profiles_username_length
  check (char_length(btrim(username)) between 3 and 24) not valid;
alter table public.comments drop constraint if exists comments_message_length;
alter table public.comments add constraint comments_message_length
  check (char_length(btrim(message)) between 1 and 2000) not valid;

-- Unique indexes can't be built over existing duplicates. Skip them with a
-- warning rather than deleting anyone's data.
do $$
begin
  begin
    create unique index if not exists profiles_username_key_ci
      on public.profiles (lower(username));
  exception when unique_violation then
    raise warning 'Duplicate usernames exist. Rename them, then run this again.';
  end;
  begin
    create unique index if not exists favorites_user_mission_key
      on public.favorites (user_id, mission_id);
  exception when unique_violation then
    raise warning 'Duplicate favorites exist. Remove them, then run this again.';
  end;
end $$;

alter table public.profiles enable row level security;
alter table public.favorites enable row level security;
alter table public.comments enable row level security;
alter table public.reminders_sent enable row level security;

do $$
declare
  existing record;
begin
  for existing in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('profiles', 'favorites', 'comments')
  loop
    execute format('drop policy %I on public.%I',
      existing.policyname, existing.tablename);
  end loop;
end $$;

create policy "Users read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Users create their own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "Users update their own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Users read their own favorites" on public.favorites
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Users add their own favorites" on public.favorites
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Users remove their own favorites" on public.favorites
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Anyone reads comments" on public.comments
  for select to anon, authenticated using (true);
-- The name must match the author's username, so nobody can pose as someone else.
create policy "Users post as themselves" on public.comments
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and name = (
      select username from public.profiles where id = (select auth.uid())
    )
  );
create policy "Users delete their own comments" on public.comments
  for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.favorites to authenticated;
grant select on public.comments to anon, authenticated;
grant insert, delete on public.comments to authenticated;
revoke all on public.reminders_sent from anon, authenticated;
grant select on public.profiles, public.favorites to service_role;
grant select, insert, delete on public.reminders_sent to service_role;

-- Live comment updates.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'comments'
  ) then
    alter publication supabase_realtime add table public.comments;
  end if;
end $$;

commit;

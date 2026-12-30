-- The family's shared trip. Run once in the Supabase SQL editor. Safe to run again.
-- To let someone in:  insert into public.members (email) values ('name@example.com');

-- Who may use the app. Nobody can read or change this list through the app.
create table if not exists public.members (
  email text primary key check (email = lower(email))
);
alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.members where email = lower(auth.jwt() ->> 'email')) $$;
revoke execute on function public.is_member() from public, anon;
grant execute on function public.is_member() to authenticated;

-- Refuses a sign-in code to anyone not on the list. Turn on under Authentication > Hooks > Before User Created.
create or replace function public.only_members_sign_up(event jsonb) returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
begin
  if exists (select 1 from public.members where email = lower(event -> 'user' ->> 'email')) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'not_on_family_list'));
end $$;
revoke execute on function public.only_members_sign_up(jsonb) from public, anon, authenticated;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then
    grant execute on function public.only_members_sign_up(jsonb) to supabase_auth_admin;
  end if;
end $$;

-- Everything in the trip: one row per stop, idea, vote and so on. `data` is the item as the app uses it (src/data/types.ts).
create table if not exists public.items (
  collection text not null,
  id text not null check (length(id) between 1 and 100),
  data jsonb not null check (data ->> 'id' = id and pg_column_size(data) < 8192),
  created_at timestamptz not null default now(),
  primary key (collection, id)
);
alter table public.items drop constraint if exists items_collection_check;
-- Meals and plans from before the shared calendar become settled slots (src/state/tripStorage.ts does the same on a phone).
-- The originals move to items_before_calendar, which the app can't see.
create table if not exists public.items_before_calendar (like public.items);
alter table public.items_before_calendar enable row level security;
revoke all on public.items_before_calendar from anon, authenticated;
insert into public.items (collection, id, data, created_at)
select 'slots', id, jsonb_build_object(
    'id', id, 'date', data ->> 'date', 'title', data ->> 'title',
    'kind', coalesce(data ->> 'slot', 'activity'),
    'time', coalesce(data ->> 'time', case data ->> 'slot' when 'lunch' then '12:30' when 'dinner' then '19:00' end, ''),
    'choice', jsonb_build_object('ideaId', coalesce(data ->> 'ideaId', ''))
  ), created_at
from public.items where collection in ('meals', 'dayPlans')
on conflict do nothing;
with moved as (delete from public.items where collection in ('meals', 'dayPlans') returning *)
insert into public.items_before_calendar select * from moved;
alter table public.items add constraint items_collection_check
  check (collection in ('stops', 'people', 'ideas', 'votes', 'skips', 'slots', 'options', 'times', 'timeVotes', 'ballots', 'absences', 'shares', 'outings'));
alter table public.items enable row level security;
revoke all on public.items from anon;
grant select, insert, update, delete on public.items to authenticated;

-- A person's name, votes, skips, ballots, location and outing are theirs alone to change. The rest is everyone's.
create or replace function public.may_change(collection text, id text, data jsonb) returns boolean
language sql stable set search_path = ''
as $$
  select public.is_member() and case
    when collection in ('people', 'shares', 'outings') then id = auth.uid()::text
    when collection in ('votes', 'skips') then data ->> 'personId' = auth.uid()::text and id = (data ->> 'ideaId') || ':' || auth.uid()::text
    when collection in ('timeVotes', 'ballots') then data ->> 'personId' = auth.uid()::text and id = (data ->> 'slotId') || ':' || auth.uid()::text
    else true
  end
$$;

drop policy if exists "read" on public.items;
drop policy if exists "add" on public.items;
drop policy if exists "change" on public.items;
drop policy if exists "remove" on public.items;
-- Skips are private to whoever made them.
-- A location that has run out can only be seen by its owner, whose app then deletes it.
create policy "read" on public.items for select to authenticated using (
  public.is_member()
  and (collection <> 'skips' or data ->> 'personId' = auth.uid()::text)
  and (collection <> 'shares' or id = auth.uid()::text or (data ->> 'expiresAt')::numeric > extract(epoch from now()) * 1000)
);
create policy "add" on public.items for insert to authenticated with check (public.may_change(collection, id, data));
create policy "change" on public.items for update to authenticated using (public.may_change(collection, id, data)) with check (public.may_change(collection, id, data));
create policy "remove" on public.items for delete to authenticated using (public.may_change(collection, id, data));

-- Send changes to everyone's phone as they happen.
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
    and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'items') then
    alter publication supabase_realtime add table public.items;
  end if;
end $$;

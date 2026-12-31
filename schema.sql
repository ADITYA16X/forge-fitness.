create table if not exists public.forge_entries (
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 day text not null check(day='profile' or day ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
 payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<100000),
 primary key(owner,day)
);
alter table public.forge_entries enable row level security;
revoke all on public.forge_entries from public,anon,authenticated;
grant select,insert,update on public.forge_entries to authenticated;
drop policy if exists own_logs on public.forge_entries;
create policy own_logs on public.forge_entries for all to authenticated
 using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);

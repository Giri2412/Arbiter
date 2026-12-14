create table public.offcut_backups (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 entries jsonb not null check (jsonb_typeof(entries)='array' and octet_length(entries::text)<=2000000),
 saved_at timestamptz not null default now()
);
alter table public.offcut_backups enable row level security;
revoke all on public.offcut_backups from public,anon,authenticated;
grant select,insert,update,delete on public.offcut_backups to authenticated;
create policy offcut_owner on public.offcut_backups for all to authenticated
 using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
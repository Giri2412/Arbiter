create table public.offcut_tasks (
 id uuid primary key default gen_random_uuid(),
 sender uuid not null default auth.uid() references auth.users on delete cascade,
 recipient uuid not null references auth.users on delete cascade,
 title text not null check(char_length(title) between 1 and 80),
 plan text not null check(char_length(plan) between 1 and 8000),
 stage text not null default 'Assigned' check(stage in ('Assigned','In progress','Done')),
 created_at timestamptz not null default now(),
 check(sender<>recipient)
);
create index offcut_recipient on public.offcut_tasks(recipient);
create index offcut_sender on public.offcut_tasks(sender);
alter table public.offcut_tasks enable row level security;
revoke all on public.offcut_tasks from public, anon, authenticated;
grant select,delete on public.offcut_tasks to authenticated;
grant insert(recipient,title,plan),update(stage) on public.offcut_tasks to authenticated;
create policy read_tasks on public.offcut_tasks for select to authenticated using ((select auth.uid()) in (sender,recipient));
create policy assign_tasks on public.offcut_tasks for insert to authenticated with check(sender=(select auth.uid()));
create policy progress_tasks on public.offcut_tasks for update to authenticated using(recipient=(select auth.uid())) with check(recipient=(select auth.uid()));
create policy cancel_tasks on public.offcut_tasks for delete to authenticated using(sender=(select auth.uid()));

begin;
alter table public.routines add constraint routine_owner_key unique (user_id, id);

create table public.routine_schedule (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6), -- Sunday = 0
  routine_id uuid,
  template text check (length(trim(template)) between 1 and 80),
  primary key (user_id, weekday),
  check (num_nonnulls(routine_id, template) = 1),
  foreign key (user_id, routine_id) references public.routines(user_id, id) on delete cascade
);
alter table public.routine_schedule enable row level security;
revoke all on public.routine_schedule from public, anon, authenticated;
grant select, insert, update, delete on public.routine_schedule to authenticated;
create policy own_schedule on public.routine_schedule for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
commit;

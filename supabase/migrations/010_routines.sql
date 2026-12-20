begin;
create table public.routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80)
);
create table public.routine_exercises (
  routine_id uuid references public.routines on delete cascade,
  exercise_id uuid references public.exercises,
  position integer not null check (position > 0),
  target_sets integer not null check (target_sets > 0),
  target_reps_min integer not null check (target_reps_min > 0),
  target_reps_max integer not null check (target_reps_max >= target_reps_min),
  primary key(routine_id, exercise_id), unique(routine_id, position)
);
alter table public.routines enable row level security;
alter table public.routine_exercises enable row level security;
create policy own_routines on public.routines for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy own_plan on public.routine_exercises for all to authenticated
  using (exists(select from public.routines where id = routine_id and user_id = auth.uid()))
  with check (exists(select from public.routines where id = routine_id and user_id = auth.uid()));
revoke all on public.routines, public.routine_exercises from public, anon, authenticated;
grant select, insert, update, delete on public.routines, public.routine_exercises to authenticated;

-- Replace the ordered targets atomically, so a failed edit cannot lose the prior plan.
create function public.save_routine(rid uuid, title text, items jsonb)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if coalesce(jsonb_array_length(items),0) = 0 then raise exception 'Empty plan'; end if;
  if rid is null then
    insert into public.routines(name) values(trim(title)) returning id into rid;
  else
    update public.routines set name = trim(title) where id = rid;
    if not found then raise exception 'Unknown routine'; end if;
    delete from public.routine_exercises where routine_id = rid;
  end if;
  insert into public.routine_exercises
  select rid, (value->>'exercise_id')::uuid, ordinality, (value->>'target_sets')::int,
    (value->>'target_reps_min')::int, (value->>'target_reps_max')::int
  from jsonb_array_elements(items) with ordinality;
end $$;
revoke all on function public.save_routine(uuid,text,jsonb) from public;
grant execute on function public.save_routine(uuid,text,jsonb) to authenticated;
commit;

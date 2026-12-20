begin;
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null check(type in ('exercise_weight','exercise_1rm','bodyweight')),
  exercise_id uuid references public.exercises,
  target_kg numeric not null check(target_kg > 0),
  start_kg numeric, current_kg numeric,
  target_date date,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check ((type = 'bodyweight') = (exercise_id is null)),
  check (type <> 'bodyweight' or target_kg between 20 and 300)
);
alter table public.goals enable row level security;
revoke all on public.goals from public, anon, authenticated;
grant select,insert,update,delete on public.goals to authenticated;
create policy own_goals on public.goals for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create function public.score_goal() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  if new.type = 'bodyweight' then
    select bodyweight_kg into new.current_kg from public.profiles where id = new.user_id;
    if tg_op = 'INSERT' or old.type <> new.type or old.target_kg <> new.target_kg then
      new.start_kg := new.current_kg;
      if new.start_kg is null then raise exception 'Log bodyweight first'; end if;
    else
      new.start_kg := old.start_kg;
    end if;
  else
    new.start_kg := 0;
    select max(case when new.type = 'exercise_weight' or s.reps = 1 then s.weight_kg
      else s.weight_kg * (1 + s.reps / 30.0) end)
    into new.current_kg from public.sets s join public.workouts w on s.workout_id = w.id
    where w.user_id = new.user_id and s.exercise_id = new.exercise_id;
  end if;
  new.completed_at := null;
  if (case when new.start_kg > new.target_kg then new.current_kg <= new.target_kg
          else new.current_kg >= new.target_kg end) then
    new.completed_at := now();
    if tg_op = 'UPDATE' and old.type = new.type and old.exercise_id is not distinct from new.exercise_id
       and old.target_kg = new.target_kg then
      new.completed_at := coalesce(old.completed_at,now());
    end if;
  end if;
  return new;
end $$;
create trigger score_goal before insert or update on public.goals for each row execute function public.score_goal();

create function public.refresh_goals() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  update public.goals set current_kg = null where user_id = auth.uid()
    and (type = 'bodyweight') = (tg_table_name = 'profiles');
  return null;
end $$;
create trigger refresh_strength after insert or update or delete on public.sets
  for each statement execute function public.refresh_goals();
create trigger refresh_bodyweight after update of bodyweight_kg on public.profiles
  for each row execute function public.refresh_goals();
commit;

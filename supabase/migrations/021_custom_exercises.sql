begin;

-- Existing catalogue IDs and references remain intact. Null ownership marks a public lift.
alter table public.exercises add column owner_id uuid references auth.users(id) on delete cascade;
create unique index custom_exercise_name on public.exercises(owner_id,lower(btrim(name)))
  where owner_id is not null;
alter table public.exercises add constraint custom_exercise_fields check (owner_id is null or
  (length(btrim(name)) between 1 and 80 and length(btrim(primary_muscle)) between 1 and 60
   and length(coalesce(equipment,'')) <= 60 and cardinality(secondary_muscles) <= 20));

alter policy read_exercises on public.exercises using (owner_id is null);
create policy read_private_exercises on public.exercises for select to authenticated
  using (owner_id = (select auth.uid()));
grant insert (owner_id,name,primary_muscle,secondary_muscles,equipment,movement_type)
  on public.exercises to authenticated;
create policy create_private_exercises on public.exercises for insert to authenticated
  with check (owner_id = (select auth.uid()));

-- Keep the catalogue lookup outside the policy to avoid recursive RLS.
create function public.check_custom_exercise_name() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.owner_id is not null and exists (
    select 1 from public.exercises where owner_id is null and lower(btrim(name)) = lower(btrim(new.name))
  ) then raise exception 'Exercise already in library' using errcode = '23505'; end if;
  return new;
end $$;
create trigger check_custom_exercise_name before insert on public.exercises
  for each row execute function public.check_custom_exercise_name();

-- A foreign key alone doesn't check whether the caller can see the referenced exercise.
create policy visible_lift on public.sets as restrictive for all to authenticated using (true)
  with check (exists (select 1 from public.exercises e where e.id = sets.exercise_id));
create policy visible_lift on public.routine_exercises as restrictive for all to authenticated using (true)
  with check (exists (select 1 from public.exercises e where e.id = routine_exercises.exercise_id));
create policy visible_lift on public.goals as restrictive for all to authenticated using (true)
  with check (exercise_id is null or exists (select 1 from public.exercises e where e.id = goals.exercise_id));
commit;

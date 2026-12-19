-- Run in the SQL Editor after schema.sql. Safe to repeat.
begin;

insert into public.exercises (name, primary_muscle, secondary_muscles, equipment, movement_type)
select e.* from (values
  ('Bench press', 'Chest', array['Shoulders','Triceps'], 'Barbell', 'push'),
  ('Dumbbell bench press', 'Chest', array['Shoulders','Triceps'], 'Dumbbells', 'push'),
  ('Incline dumbbell press', 'Chest', array['Shoulders','Triceps'], 'Dumbbells', 'push'),
  ('Push-up', 'Chest', array['Triceps','Shoulders','Serratus'], 'Bodyweight', 'push'),
  ('Chest fly', 'Chest', array['Shoulders'], 'Cable', 'push'),
  ('Dip', 'Triceps', array['Chest','Shoulders'], 'Bodyweight', 'push'),
  ('Overhead press', 'Shoulders', array['Triceps'], 'Barbell', 'push'),
  ('Lateral raise', 'Shoulders', array['Traps'], 'Dumbbells', 'push'),
  ('Triceps pushdown', 'Triceps', array[]::text[], 'Cable', 'push'),
  ('Pull-up', 'Lats', array['Biceps','Upper back'], 'Bodyweight', 'pull'),
  ('Chin-up', 'Lats', array['Biceps','Forearms'], 'Bodyweight', 'pull'),
  ('Lat pulldown', 'Lats', array['Biceps','Upper back'], 'Cable', 'pull'),
  ('Bent-over row', 'Upper back', array['Lats','Biceps','Lower back'], 'Barbell', 'pull'),
  ('Seated row', 'Upper back', array['Lats','Biceps'], 'Cable', 'pull'),
  ('Face pull', 'Shoulders', array['Traps','Upper back'], 'Cable', 'pull'),
  ('Biceps curl', 'Biceps', array['Forearms'], 'Dumbbells', 'pull'),
  ('Hammer curl', 'Biceps', array['Forearms'], 'Dumbbells', 'pull'),
  ('Shrug', 'Traps', array['Forearms'], 'Dumbbells', 'pull'),
  ('Deadlift', 'Glutes', array['Hamstrings','Lower back','Traps','Forearms'], 'Barbell', 'pull'),
  ('Back squat', 'Quads', array['Glutes','Adductors'], 'Barbell', 'legs'),
  ('Bodyweight squat', 'Quads', array['Glutes'], 'Bodyweight', 'legs'),
  ('Goblet squat', 'Quads', array['Glutes','Abs'], 'Dumbbell', 'legs'),
  ('Romanian deadlift', 'Hamstrings', array['Glutes','Lower back'], 'Barbell', 'legs'),
  ('Leg press', 'Quads', array['Glutes'], 'Machine', 'legs'),
  ('Walking lunge', 'Quads', array['Glutes','Hamstrings'], 'Dumbbells', 'legs'),
  ('Hip thrust', 'Glutes', array['Hamstrings'], 'Barbell', 'legs'),
  ('Leg extension', 'Quads', '{}', 'Machine', 'legs'),
  ('Leg curl', 'Hamstrings', '{}', 'Machine', 'legs'),
  ('Calf raise', 'Calves', '{}', 'Machine', 'legs'),
  ('Crunch', 'Abs', '{}', 'Bodyweight', 'other'),
  ('Hanging leg raise', 'Abs', array['Hip flexors'], 'Bodyweight', 'other'),
  ('Russian twist', 'Obliques', array['Abs'], 'Bodyweight', 'other')
) as e(name, primary_muscle, secondary_muscles, equipment, movement_type)
where not exists (
  select 1 from public.exercises x where lower(trim(x.name)) = lower(e.name)
);

-- The caller's RLS policies apply to both inserts. One draft ID survives retries.
create or replace function public.log_workout(
  p_id uuid, p_day date, p_type text, p_sets jsonb
) returns uuid language plpgsql security invoker set search_path = ''
as $$
begin
  if auth.uid() is null or nullif(trim(p_type), '') is null
     or jsonb_typeof(p_sets) is distinct from 'array' or jsonb_array_length(p_sets) = 0 then
    raise exception 'A workout requires a day type and at least one set';
  end if;

  insert into public.workouts (id, user_id, performed_on, day_type)
  values (p_id, auth.uid(), p_day, trim(p_type))
  on conflict (id) do nothing;

  if not found then
    -- A lost response can lead to a retry. Only acknowledge the same contents.
    if not exists (select 1 from public.workouts
      where id = p_id and user_id = auth.uid() and performed_on = p_day and day_type = trim(p_type))
    or (select count(*) from public.sets where workout_id = p_id) <> jsonb_array_length(p_sets)
    or exists (
      select exercise_id, weight_kg, reps, feel from public.sets where workout_id = p_id
      except all
      select * from jsonb_to_recordset(p_sets) as s(exercise_id uuid, weight_kg numeric, reps integer, feel smallint)
    ) then
      raise exception 'Workout ID unavailable' using errcode = 'PT409';
    end if;
    return p_id;
  end if;

  insert into public.sets (workout_id, exercise_id, weight_kg, reps, feel)
  select p_id, s.exercise_id, s.weight_kg, s.reps, s.feel
  from jsonb_to_recordset(p_sets) as s(exercise_id uuid, weight_kg numeric, reps integer, feel smallint);
  return p_id;
end;
$$;

revoke execute on function public.log_workout(uuid,date,text,jsonb) from public, anon;
grant execute on function public.log_workout(uuid,date,text,jsonb) to authenticated;
commit;

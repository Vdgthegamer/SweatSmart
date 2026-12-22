begin;
-- Each activity belongs to the parent workout and inherits its RLS and deletion.
create function public.valid_activities(entries jsonb) returns boolean
language plpgsql immutable strict set search_path = '' as $$
declare a jsonb;
begin
  if jsonb_typeof(entries) <> 'array' then return false; end if;
  for a in select value from jsonb_array_elements(entries) loop
    if not coalesce(
      jsonb_typeof(a) = 'object' and
      a->>'name' in ('Running','Walking','Cycling','Swimming','Rowing','Elliptical','Stairs','Jump rope','Other cardio','Mobility','Stretching','Yoga','Other')
      and a->>'intensity' in ('Easy','Moderate','Hard')
      and jsonb_typeof(a->'notes') = 'string' and length(a->>'notes') <= 500
      and jsonb_typeof(a->'minutes') = 'number' and (a->>'minutes') ~ '^[0-9]+$'
      and (a->>'minutes')::numeric between 1 and 1440
      and (a->'km' = 'null'::jsonb or (jsonb_typeof(a->'km') = 'number'
        and a->>'name' not in ('Mobility','Stretching','Yoga','Other')
        and (a->>'km')::numeric between 0.001 and 2000))
      and (a->'kcal' = 'null'::jsonb or (jsonb_typeof(a->'kcal') = 'number'
        and (a->>'kcal') ~ '^[0-9]+$' and (a->>'kcal')::numeric between 0 and 50000)),false)
    then return false; end if;
  end loop;
  return true;
end $$;

alter table public.workouts add column activities jsonb not null default '[]'
  check (public.valid_activities(activities));

-- Older clients can continue to call log_badge_workout. New clients may log
-- activities alone, with no placeholder exercises or artificial sets.
create function public.log_session(p_id uuid, p_day date, p_type text, p_sets jsonb,
  seconds integer, local_minute integer, source_id uuid, source_template text, p_activities jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
begin
  if auth.uid() is null or nullif(trim(p_type),'') is null
    or jsonb_typeof(p_sets) is distinct from 'array'
    or (p_sets = '[]'::jsonb and p_activities = '[]'::jsonb)
  then raise exception 'Add a set or activity'; end if;

  insert into public.workouts(id,user_id,performed_on,day_type,activities,duration_seconds,finish_minute,scheduled_days)
  values (p_id,auth.uid(),p_day,trim(p_type),p_activities,seconds,local_minute,(
    select array_agg(weekday order by weekday) from public.routine_schedule
    where user_id = auth.uid()
    having bool_or(weekday = extract(dow from p_day) and
      (routine_id = source_id or template = source_template))
  )) on conflict (id) do nothing;

  if not found then
    if not exists (select 1 from public.workouts where id = p_id and user_id = auth.uid()
      and performed_on = p_day and day_type = trim(p_type) and activities = p_activities)
      or (select count(*) from public.sets where workout_id = p_id) <> jsonb_array_length(p_sets)
      or exists (
        select exercise_id,weight_kg,reps,feel from public.sets where workout_id = p_id
        except all
        select * from jsonb_to_recordset(p_sets) as s(exercise_id uuid,weight_kg numeric,reps integer,feel smallint)
      ) then raise exception 'Workout ID unavailable' using errcode = 'PT409';
    end if;
    return p_id;
  end if;
  if jsonb_array_length(p_sets) > 0 then
    insert into public.sets(workout_id,exercise_id,weight_kg,reps,feel)
    select p_id,s.exercise_id,s.weight_kg,s.reps,s.feel
    from jsonb_to_recordset(p_sets) as s(exercise_id uuid,weight_kg numeric,reps integer,feel smallint);
  end if;
  return p_id;
end $$;
revoke all on function public.log_session(uuid,date,text,jsonb,integer,integer,uuid,text,jsonb) from public,anon;
grant execute on function public.log_session(uuid,date,text,jsonb,integer,integer,uuid,text,jsonb) to authenticated;
commit;

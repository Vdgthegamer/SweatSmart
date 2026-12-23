begin;
-- One note per exercise block, no duplication across sets. Inherits workouts RLS.
create function public.valid_exercise_notes(notes jsonb) returns boolean
language sql immutable strict set search_path = '' as $$
  select case when jsonb_typeof(notes) <> 'object' then false else not exists (
    select from jsonb_each(notes) n where n.key !~ '^[0-9a-f-]{36}$'
      or jsonb_typeof(n.value) <> 'string' or length(n.value #>> '{}') > 500
  ) end
$$;
alter table public.workouts
  add column session_note text not null default '' check (length(session_note) <= 500),
  add column exercise_notes jsonb not null default '{}' check (public.valid_exercise_notes(exercise_notes));

-- Old app versions keep using log_session. A retry must never overwrite another session.
create function public.log_session_notes(
  p_owner uuid, p_id uuid, p_day date, p_type text, p_sets jsonb, seconds integer,
  local_minute integer, source_id uuid, source_template text, p_activities jsonb,
  p_note text, p_notes jsonb
) returns uuid language plpgsql security invoker set search_path = '' as $$
declare saved uuid; existing boolean;
begin
  if auth.uid() is null or auth.uid() is distinct from p_owner then
    raise exception 'Account changed' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
  select exists(select 1 from public.workouts where id=p_id) into existing;
  saved := public.log_session(p_id,p_day,p_type,p_sets,seconds,local_minute,source_id,source_template,p_activities);
  if existing then
    if not exists(select 1 from public.workouts where id=saved and session_note=p_note and exercise_notes=p_notes)
      then raise exception 'Notes differ' using errcode = 'PT409'; end if;
  else
    if exists(select 1 from jsonb_object_keys(p_notes) as n(key) where not exists (
      select 1 from public.sets where workout_id=saved and exercise_id::text=n.key
    )) then raise exception 'Unknown exercise'; end if;
    update public.workouts set session_note=p_note,exercise_notes=p_notes where id=saved and user_id=p_owner;
  end if;
  return saved;
end $$;
revoke all on function public.log_session_notes(uuid,uuid,date,text,jsonb,integer,integer,uuid,text,jsonb,text,jsonb) from public,anon;
grant execute on function public.log_session_notes(uuid,uuid,date,text,jsonb,integer,integer,uuid,text,jsonb,text,jsonb) to authenticated;
commit;

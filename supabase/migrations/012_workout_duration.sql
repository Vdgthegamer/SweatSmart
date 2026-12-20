begin;
alter table public.workouts add column duration_seconds integer check (duration_seconds >= 0);
-- Retain the original RPC and retry checks for older clients and offline drafts.
create function public.log_timed_workout(p_id uuid, p_day date, p_type text, p_sets jsonb, seconds integer)
returns uuid language plpgsql security invoker set search_path = '' as $$
begin
  perform public.log_workout(p_id,p_day,p_type,p_sets);
  update public.workouts set duration_seconds = seconds
    where id = p_id and user_id = auth.uid() and duration_seconds is null;
  return p_id;
end $$;
revoke all on function public.log_timed_workout(uuid,date,text,jsonb,integer) from public;
grant execute on function public.log_timed_workout(uuid,date,text,jsonb,integer) to authenticated;
commit;

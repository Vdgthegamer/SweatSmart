begin;
-- Only the authenticated caller can be the target. profiles, workouts, goals,
-- routines and user_achievements cascade from auth.users. Their children
-- (bodyweight_logs, sets, routine_exercises) cascade from their parents.
create function public.delete_own_account(confirmation text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null or confirmation is distinct from 'DELETE' then
    raise exception 'Account deletion not authorized' using errcode = '42501';
  end if;
  delete from auth.users where id = caller;
  if not found then raise exception 'Account unavailable'; end if;
end $$;
revoke all on function public.delete_own_account(text) from public, anon, authenticated;
grant execute on function public.delete_own_account(text) to authenticated;
commit;

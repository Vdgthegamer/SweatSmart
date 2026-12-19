-- Run after 003_bodyweight.sql. The existing own_measurements RLS policy
-- restricts deletes to the signed-in user's measurements.
begin;

create or replace function public.sync_latest_bodyweight()
returns trigger language plpgsql security invoker set search_path = ''
as $$
declare
  owner_id uuid;
begin
  owner_id := case when tg_op = 'DELETE' then old.user_id else new.user_id end;
  perform 1 from public.profiles where id = owner_id for update;
  update public.profiles set bodyweight_kg = (
    select weight_kg from public.bodyweight_logs
    where user_id = owner_id order by measured_on desc limit 1
  ) where id = owner_id;
  return null; -- AFTER trigger
end;
$$;

create or replace trigger sync_latest_bodyweight
after insert or update or delete on public.bodyweight_logs
for each row execute function public.sync_latest_bodyweight();

grant delete on public.bodyweight_logs to authenticated;
commit;

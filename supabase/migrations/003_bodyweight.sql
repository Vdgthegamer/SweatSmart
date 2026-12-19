-- Apply once after schema.sql. Existing profile weights have no measurement date.
begin;

create table public.bodyweight_logs (
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  measured_on date not null,
  weight_kg numeric not null check (weight_kg between 20 and 300),
  primary key (user_id, measured_on)
);

alter table public.bodyweight_logs enable row level security;
revoke all on public.bodyweight_logs from public, anon, authenticated;
grant select, insert, update on public.bodyweight_logs to authenticated;
create policy own_measurements on public.bodyweight_logs for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Keep the profile in sync even when earlier measurements are entered later.
create function public.sync_latest_bodyweight()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  perform 1 from public.profiles where id = new.user_id for update;
  update public.profiles set bodyweight_kg = (
    select weight_kg from public.bodyweight_logs
    where user_id = new.user_id order by measured_on desc limit 1
  ) where id = new.user_id;
  return new;
end;
$$;

create trigger sync_latest_bodyweight after insert or update on public.bodyweight_logs
for each row execute function public.sync_latest_bodyweight();

commit;

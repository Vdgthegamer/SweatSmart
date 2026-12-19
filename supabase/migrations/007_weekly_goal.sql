-- Leave the goal unset until the user chooses it in Stats or Settings.
alter table public.profiles
  add column if not exists weekly_goal smallint
  check (weekly_goal between 1 and 7);

-- Existing profiles and new signups both start with 90 seconds of rest.
alter table public.profiles
  add column if not exists rest_seconds integer not null default 90
  check (rest_seconds between 1 and 3600);

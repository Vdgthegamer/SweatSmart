-- now() is constant throughout a transaction. Record distinct insertion times for new sets.
alter table public.sets alter column created_at set default clock_timestamp();

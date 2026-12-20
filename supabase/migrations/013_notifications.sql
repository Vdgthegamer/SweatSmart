-- Existing profile RLS restricts this preference to its owner.
alter table public.profiles add column notification_preferences jsonb not null default '{}'
  check (jsonb_typeof(notification_preferences) = 'object');

begin;
-- Small private JPEG thumbnails follow the profile's existing owner-only RLS
-- and account deletion cascade. No public media bucket or orphan objects.
alter table public.profiles
  add column username text check (username ~ '^[a-z0-9_]{3,24}$'),
  add column bio text check (length(bio) <= 180),
  add column height_cm numeric(4,1) check (height_cm between 30 and 300),
  add column fitness_goal text check (fitness_goal in
    ('Build muscle','Get stronger','Improve endurance','Manage weight','Stay active')),
  add column experience text check (experience in ('Beginner','Intermediate','Advanced')),
  add column favourite_exercise text check (length(favourite_exercise) <= 80),
  add column banner text not null default 'Classic' check (banner in
    ('Classic','Ocean','Royal','Inferno','Crimson','Sakura','Arctic','Monochrome')),
  add column avatar text check (length(avatar) <= 100000 and avatar ~ '^/9j/[A-Za-z0-9+/]+={0,2}$');
create unique index profiles_username_unique on public.profiles(username) where username is not null;
commit;

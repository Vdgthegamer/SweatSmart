-- Run once in the Supabase SQL Editor on a new SweatSmart database.
begin;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  units text not null default 'kg',
  bodyweight_kg numeric check (bodyweight_kg > 0),
  sex text,
  split_type text
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  primary_muscle text not null,
  secondary_muscles text[] not null default '{}',
  equipment text,
  movement_type text not null check (movement_type in ('push', 'pull', 'legs', 'other')),
  media_url text
);

create table public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  performed_on date not null default current_date,
  day_type text not null
);

create index workouts_user_date on public.workouts (user_id, performed_on);

create table public.sets (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id),
  weight_kg numeric not null check (weight_kg >= 0),
  reps integer not null check (reps > 0),
  feel smallint not null check (feel between 1 and 5),
  created_at timestamptz not null default now()
);

create index sets_workout on public.sets (workout_id);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null,
  criteria jsonb not null
);

create table public.user_achievements (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id),
  earned_at timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.workouts enable row level security;
alter table public.sets enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;

-- Remove broad default grants, including TRUNCATE, which bypasses RLS.
revoke all on public.profiles, public.exercises, public.workouts, public.sets,
  public.achievements, public.user_achievements from public, anon, authenticated;
grant select on public.exercises, public.achievements to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.workouts,
  public.sets, public.user_achievements to authenticated;

create policy read_exercises on public.exercises for select using (true);
create policy read_achievements on public.achievements for select using (true);

create policy own_profile on public.profiles for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy own_workouts on public.workouts for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy own_sets on public.sets for all to authenticated
  using (exists (
    select 1 from public.workouts w
    where w.id = sets.workout_id and w.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.workouts w
    where w.id = sets.workout_id and w.user_id = (select auth.uid())
  ));

create policy own_user_achievements on public.user_achievements for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create function public.create_signup_profile()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.create_signup_profile() from public, anon, authenticated;
create trigger create_signup_profile
  after insert on auth.users
  for each row execute function public.create_signup_profile();

-- Include accounts that signed up before the trigger existed.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

commit;

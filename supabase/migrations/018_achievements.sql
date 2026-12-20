begin;
alter table public.profiles
  add column birthday date check (birthday <= current_date + 1),
  add column featured_badges text[] not null default '{}' check (cardinality(featured_badges) <= 3);
alter table public.workouts
  add column finish_minute smallint check (finish_minute between 0 and 1439),
  add column scheduled_days smallint[];

-- Record the weekly plan at completion so later schedule changes don't rewrite history.
create function public.log_badge_workout(p_id uuid, p_day date, p_type text, p_sets jsonb,
  seconds integer, local_minute integer, source_id uuid, source_template text)
returns uuid language plpgsql security invoker set search_path = '' as $$
begin
  perform public.log_timed_workout(p_id,p_day,p_type,p_sets,seconds);
  update public.workouts set finish_minute = local_minute, scheduled_days = (
    select array_agg(weekday order by weekday) from public.routine_schedule
    where user_id = auth.uid()
    having bool_or(weekday = extract(dow from p_day) and
      (routine_id = source_id or template = source_template))
  ) where id = p_id and user_id = auth.uid() and finish_minute is null;
  return p_id;
end $$;
revoke all on function public.log_badge_workout(uuid,date,text,jsonb,integer,integer,uuid,text) from public, anon;
grant execute on function public.log_badge_workout(uuid,date,text,jsonb,integer,integer,uuid,text) to authenticated;

create or replace function public.save_onboarding(p_step integer, p_next integer, p_value jsonb, p_day date)
returns void language plpgsql security invoker set search_path = '' as $$
declare
  owner_id uuid := auth.uid();
  profile public.profiles;
begin
  select * into strict profile from public.profiles where id = owner_id for update;
  if profile.onboarding_completed then return; end if;
  if profile.onboarding_step <> p_step then
    if profile.onboarding_step = p_next then return; end if;
    raise exception 'Setup changed on another device';
  end if;
  -- 7 means done (including explicit Skip). Back only moves the cursor.
  if p_next <> 7 and abs(p_next - p_step) <> 1 then raise exception 'Invalid step'; end if;
  if p_next = p_step + 1 then
    case p_step
      when 0 then
        if p_value ? 'birthday' then
          update public.profiles set birthday = (p_value->>'birthday')::date where id = owner_id;
        end if;
        -- Clients from before this migration omit the name. Preserve it in that case.
        if p_value ? 'display_name' then
          update public.profiles set display_name = nullif(btrim(p_value->>'display_name'), '')
            where id = owner_id;
        end if;
      when 1 then
        if coalesce(p_value->>'units','') not in ('kg','lb') then raise exception 'Invalid units'; end if;
        update public.profiles set units = p_value->>'units' where id = owner_id;
      when 2 then
        update public.profiles set sex = p_value->>'sex',
          onboarding_weight_date = coalesce(onboarding_weight_date, p_day)
          where id = owner_id returning onboarding_weight_date into p_day;
        insert into public.bodyweight_logs(user_id, measured_on, weight_kg)
        values (owner_id, p_day, (p_value->>'kg')::numeric)
        on conflict (user_id, measured_on) do update set weight_kg = excluded.weight_kg;
      when 3 then
        update public.profiles set split_type = p_value->>'split' where id = owner_id;
      when 4 then
        update public.profiles set weekly_goal = (p_value->>'goal')::integer where id = owner_id;
      else null;
    end case;
  end if;
  update public.profiles set onboarding_completed = p_next = 7,
    onboarding_step = least(p_next,6) where id = owner_id;
end $$;
revoke all on function public.save_onboarding(integer,integer,jsonb,date) from public, anon;
grant execute on function public.save_onboarding(integer,integer,jsonb,date) to authenticated;
commit;

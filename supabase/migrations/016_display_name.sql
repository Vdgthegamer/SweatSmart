begin;

-- The existing own_profile policy also protects the optional name.
alter table public.profiles add column display_name text
  check (char_length(display_name) between 1 and 40
    and display_name = btrim(display_name) and display_name !~ '[[:cntrl:]]');

-- Profile and first measurement advance together. Revisited steps use the
-- original log date even when setup spans more than one day.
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

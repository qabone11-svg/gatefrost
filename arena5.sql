-- Arena-Update 5: Owner-Skill "Aura-Druck" im Live-Duell
-- Einmal komplett im Supabase SQL Editor ausführen (Run).
create or replace function public.gf_duel_aurad(p_name text, p_pin text, p_secret text, p_id bigint)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels; ia boolean; opp text; d int;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(p_name) <> 'ayo' or coalesce(public.gf_owner_check(p_secret)::text, '') <> 'true' then
    raise exception 'owner';
  end if;
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  opp := case when ia then r.b else r.a end;
  d := case when ia then r.b_hp else r.a_hp end;
  update gf_duels set
     a_hp = case when ia then a_hp else 0 end,
     b_hp = case when ia then 0 else b_hp end,
     status = 'done', winner = p_name, turn = p_name,
     log = log || jsonb_build_object('by', p_name, 'act', 'atk', 'ad', true, 'dmg', d, 'crit', true,
                                     'heal', 0, 'blocked', false, 'dodged', false, 'stun', false),
     updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;

grant execute on function public.gf_duel_aurad(text,text,text,bigint) to anon, authenticated;
notify pgrst, 'reload schema';

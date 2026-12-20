-- GATEFROST Arena-Update 7: Owner-Skill "Blitz-Tanz" (nimmt immer die Hälfte der aktuellen HP)
-- Einmal komplett im Supabase SQL Editor ausführen (Run).
create or replace function public.gf_duel_blitz(p_name text, p_pin text, p_secret text, p_id bigint)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels; ia boolean; ohp int; d int; nhp int;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(p_name) <> 'ayo' or coalesce(public.gf_owner_check(p_secret)::text, '') <> 'true' then
    raise exception 'owner';
  end if;
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  ohp := case when ia then r.b_hp else r.a_hp end;
  d := ceil(ohp / 2.0);
  nhp := greatest(0, ohp - d);
  update gf_duels set
     a_hp = case when ia then a_hp else nhp end,
     b_hp = case when ia then nhp else b_hp end,
     a_at = case when ia then now() else a_at end, b_at = case when ia then b_at else now() end,
     status = case when nhp <= 0 then 'done' else 'active' end,
     winner = case when nhp <= 0 then p_name else null end,
     log = log || jsonb_build_object('by', p_name, 'act', 'atk', 'bz', true, 'dmg', d, 'crit', true,
                                     'heal', 0, 'blocked', false, 'dodged', false, 'stun', false),
     updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;
grant execute on function public.gf_duel_blitz(text,text,text,bigint) to anon, authenticated;
notify pgrst, 'reload schema';

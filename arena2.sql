-- GATEFROST Arena Update: Owner-Aura-Druck (Gegner gelähmt)
-- Einmal komplett im Supabase SQL Editor ausführen (Run). arena.sql muss schon gelaufen sein.

alter table public.gf_duels add column if not exists a_aura boolean not null default false;
alter table public.gf_duels add column if not exists b_aura boolean not null default false;

-- Ist Seite s ('a' oder 'b') gerade vom Aura-Druck gelähmt?
create or replace function public.gf_duel_frozen(r public.gf_duels, s text) returns boolean
language sql immutable as $$
  select case when s = 'a' then r.b_aura and r.a_kk < r.b_kk * 0.9
              else r.a_aura and r.b_kk < r.a_kk * 0.9 end
$$;

-- Nur der Owner (Name Ayo + Owner-Passwort) kann seine Aura im Duell an- und ausschalten
create or replace function public.gf_duel_aura(p_name text, p_pin text, p_secret text, p_id bigint, p_on boolean)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels; ia boolean; opp text;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(p_name) <> 'ayo' or coalesce(public.gf_owner_check(p_secret)::text, '') <> 'true' then
    raise exception 'owner';
  end if;
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  if ia then r.a_aura := p_on; else r.b_aura := p_on; end if;
  opp := case when ia then r.b else r.a end;
  update gf_duels set a_aura = r.a_aura, b_aura = r.b_aura,
         turn = case when p_on and lower(turn) = lower(opp) and public.gf_duel_frozen(r, case when ia then 'b' else 'a' end) then p_name else turn end,
         log = log || jsonb_build_object('by', p_name, 'act', case when p_on then 'aura_on' else 'aura_off' end),
         updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;

create or replace function public.gf_duel_act(p_name text, p_pin text, p_id bigint, p_act text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare
  r gf_duels; ia boolean; ratio double precision;
  dmg int := 0; crit boolean := false; heal int := 0; blocked boolean := false;
  ahp int; bhp int; ask int; bsk int; ahe int; bhe int; adef boolean; bdef boolean; nturn text; opp text; lg jsonb;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  opp := case when ia then r.b else r.a end;

  if p_act = 'timeout' then
    if lower(r.turn) = lower(p_name) or r.updated_at > now() - interval '60 seconds' then raise exception 'early'; end if;
    update gf_duels set status = 'done', winner = p_name,
           log = log || jsonb_build_object('by', p_name, 'act', 'timeout'), updated_at = now()
     where id = p_id returning * into r;
    return r;
  end if;

  if lower(r.turn) <> lower(p_name) then raise exception 'turn'; end if;
  if public.gf_duel_frozen(r, case when ia then 'a' else 'b' end) then raise exception 'frozen'; end if;
  ahp := r.a_hp; bhp := r.b_hp; ask := r.a_sk; bsk := r.b_sk; ahe := r.a_he; bhe := r.b_he; adef := r.a_def; bdef := r.b_def;
  if ia then adef := false; else bdef := false; end if;

  if p_act = 'heal' then
    if (case when ia then ahe else bhe end) <= 0 then raise exception 'none'; end if;
    heal := 250;
    if ia then ahe := ahe - 1; ahp := least(1000, ahp + heal); else bhe := bhe - 1; bhp := least(1000, bhp + heal); end if;
  elsif p_act = 'def' then
    if ia then adef := true; else bdef := true; end if;
  elsif p_act in ('atk','skill') then
    if p_act = 'skill' then
      if (case when ia then ask else bsk end) <= 0 then raise exception 'none'; end if;
      if ia then ask := ask - 1; else bsk := bsk - 1; end if;
    end if;
    ratio := least(4, greatest(.25, (case when ia then r.a_kk else r.b_kk end) / (case when ia then r.b_kk else r.a_kk end)));
    dmg := round(110 * power(ratio, .75) * (case when p_act = 'skill' then 1.9 else 1 end) * (.85 + random() * .3));
    if random() < .18 then crit := true; dmg := round(dmg * 1.6); end if;
    if (case when ia then bdef else adef end) then
      blocked := true; dmg := round(dmg * .45);
      if ia then bdef := false; else adef := false; end if;
    end if;
    dmg := least(dmg, 450);
    if ia then bhp := greatest(0, bhp - dmg); else ahp := greatest(0, ahp - dmg); end if;
  else
    raise exception 'act';
  end if;

  lg := jsonb_build_array(jsonb_build_object('by', p_name, 'act', p_act, 'dmg', dmg, 'crit', crit, 'heal', heal, 'blocked', blocked));
  nturn := opp;
  if ahp > 0 and bhp > 0 and public.gf_duel_frozen(r, case when ia then 'b' else 'a' end) then
    nturn := p_name;
    lg := lg || jsonb_build_array(jsonb_build_object('by', opp, 'act', 'frozen'));
  end if;
  update gf_duels set a_hp = ahp, b_hp = bhp, a_sk = ask, b_sk = bsk, a_he = ahe, b_he = bhe, a_def = adef, b_def = bdef,
         turn = nturn,
         status = case when ahp <= 0 or bhp <= 0 then 'done' else 'active' end,
         winner = case when ahp <= 0 or bhp <= 0 then p_name else null end,
         log = log || lg,
         updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;

grant execute on function public.gf_duel_aura(text,text,text,bigint,boolean) to anon, authenticated;
grant execute on function public.gf_duel_act(text,text,bigint,text) to anon, authenticated;

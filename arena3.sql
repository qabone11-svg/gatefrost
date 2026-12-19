-- GATEFROST Arena Update 3: alle Skills im Duell
-- Einmal komplett im Supabase SQL Editor ausführen (Run). arena.sql und arena2.sql müssen schon gelaufen sein.

alter table public.gf_duels add column if not exists a_mp int not null default 100;
alter table public.gf_duels add column if not exists b_mp int not null default 100;
alter table public.gf_duels add column if not exists a_cd jsonb not null default '{}'::jsonb;
alter table public.gf_duels add column if not exists b_cd jsonb not null default '{}'::jsonb;
alter table public.gf_duels add column if not exists a_dodge boolean not null default false;
alter table public.gf_duels add column if not exists b_dodge boolean not null default false;
alter table public.gf_duels add column if not exists a_stun int not null default 0;
alter table public.gf_duels add column if not exists b_stun int not null default 0;

-- Skill-Werte fürs Duell: Schaden-Multiplikator, MP-Kosten, Abklingzeit, Effekt
create or replace function public.gf_duel_skills() returns jsonb language sql immutable as $$
select '{
 "frost":{"m":1.1,"c":10,"cd":0,"e":"dodge"},
 "klinge":{"m":1.5,"c":15,"cd":0},
 "riss":{"m":1.7,"c":25,"cd":0,"e":"crit"},
 "griff":{"m":1.6,"c":30,"cd":3,"e":"stun"},
 "tausch":{"m":1.4,"c":30,"cd":2,"e":"heal","h":150},
 "gnade":{"m":2.6,"c":45,"cd":3},
 "welt":{"m":3.2,"c":60,"cd":5,"e":"stun"},
 "absol":{"m":0,"c":70,"cd":6,"e":"absol"},
 "og_sturm":{"m":2.2,"c":25,"cd":3,"e":"crit"},
 "og_phoenix":{"m":2.0,"c":25,"cd":3,"e":"heal","h":300},
 "og_mond":{"m":2.2,"c":25,"cd":3,"e":"stun"},
 "og_donner":{"m":2.3,"c":25,"cd":3,"e":"stun"},
 "og_stern":{"m":2.5,"c":25,"cd":4},
 "og_blut":{"m":2.2,"c":25,"cd":3,"e":"heal","h":200},
 "og_geist":{"m":1.8,"c":25,"cd":3,"e":"dodge"},
 "og_drache":{"m":2.2,"c":25,"cd":3,"e":"mp"},
 "sysx":{"m":2.6,"c":50,"cd":5},
 "domaene":{"m":1.8,"c":45,"cd":4,"e":"stun"}
}'::jsonb
$$;

-- Hat der Spieler diesen Skill wirklich? (aus dem gespeicherten Spielstand)
create or replace function public.gf_duel_has_skill(p_name text, p_pin text, p_sk text) returns boolean
language plpgsql security definer set search_path = public as $$
declare t text; j jsonb;
begin
  t := public.gf_load(p_name, p_pin)::text;
  begin
    j := t::jsonb;
    if jsonb_typeof(j) = 'string' then j := (j #>> '{}')::jsonb; end if;
  exception when others then return false;
  end;
  return coalesce((j -> 'sk' ->> p_sk), '0') not in ('0', 'false', '');
end $$;

create or replace function public.gf_duel_act(p_name text, p_pin text, p_id bigint, p_act text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare
  r gf_duels; ia boolean; ratio double precision; opp text; lg jsonb; nturn text;
  dmg int := 0; crit boolean := false; heal int := 0; blocked boolean := false; dodged boolean := false; stun boolean := false;
  ahp int; bhp int; ask int; bsk int; ahe int; bhe int; adef boolean; bdef boolean;
  amp int; bmp int; acd jsonb; bcd jsonb; adg boolean; bdg boolean; ast int; bst int;
  skid text := null; sk jsonb; mul double precision := 1; k text; myCd jsonb; tdg boolean; tdef boolean;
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
  amp := r.a_mp; bmp := r.b_mp; acd := r.a_cd; bcd := r.b_cd; adg := r.a_dodge; bdg := r.b_dodge; ast := r.a_stun; bst := r.b_stun;
  if ia then adef := false; ast := 0; else bdef := false; bst := 0; end if;

  -- eigene Abklingzeiten laufen eine Runde ab
  myCd := case when ia then acd else bcd end;
  for k in select jsonb_object_keys(myCd) loop
    myCd := jsonb_set(myCd, array[k], to_jsonb(greatest(0, (myCd ->> k)::int - 1)));
  end loop;

  if p_act like 'sk:%' then
    skid := substr(p_act, 4);
    sk := public.gf_duel_skills() -> skid;
    if sk is null then raise exception 'act'; end if;
    if not public.gf_duel_has_skill(p_name, p_pin, skid) then raise exception 'noskill'; end if;
    if coalesce((myCd ->> skid)::int, 0) > 0 then raise exception 'cooldown'; end if;
    if (case when ia then amp else bmp end) < (sk ->> 'c')::int then raise exception 'mana'; end if;
    if ia then amp := amp - (sk ->> 'c')::int; else bmp := bmp - (sk ->> 'c')::int; end if;
    if (sk ->> 'cd')::int > 0 then myCd := jsonb_set(myCd, array[skid], to_jsonb((sk ->> 'cd')::int + 1)); end if;
    mul := (sk ->> 'm')::double precision;
  end if;

  if p_act = 'heal' then
    if (case when ia then ahe else bhe end) <= 0 then raise exception 'none'; end if;
    heal := 250;
    if ia then ahe := ahe - 1; ahp := least(1000, ahp + heal); else bhe := bhe - 1; bhp := least(1000, bhp + heal); end if;
  elsif p_act = 'def' then
    if ia then adef := true; else bdef := true; end if;
  elsif p_act in ('atk','skill') or skid is not null then
    if p_act = 'skill' then
      if (case when ia then ask else bsk end) <= 0 then raise exception 'none'; end if;
      if ia then ask := ask - 1; else bsk := bsk - 1; end if;
      mul := 1.9;
    end if;
    ratio := least(4, greatest(.25, (case when ia then r.a_kk else r.b_kk end) / (case when ia then r.b_kk else r.a_kk end)));
    tdg := case when ia then bdg else adg end;
    tdef := case when ia then bdef else adef end;
    if skid = 'absol' then
      dmg := greatest(100, round((case when ia then bhp else ahp end) * .3));
    else
      dmg := round(110 * power(ratio, .75) * mul * (.85 + random() * .3));
      if random() < .18 or (sk ->> 'e') = 'crit' then crit := true; dmg := round(dmg * 1.6); end if;
      if tdef then blocked := true; dmg := round(dmg * .45); end if;
      dmg := least(dmg, 450);
    end if;
    if tdef then if ia then bdef := false; else adef := false; end if; end if;
    if tdg then
      dodged := true; dmg := 0;
      if ia then bdg := false; else adg := false; end if;
    end if;
    if ia then bhp := greatest(0, bhp - dmg); else ahp := greatest(0, ahp - dmg); end if;
    -- Zusatzeffekte der Skills
    if (sk ->> 'e') = 'heal' then
      heal := (sk ->> 'h')::int;
      if ia then ahp := least(1000, ahp + heal); else bhp := least(1000, bhp + heal); end if;
    elsif (sk ->> 'e') = 'dodge' then
      if ia then adg := true; else bdg := true; end if;
    elsif (sk ->> 'e') = 'mp' then
      if ia then amp := least(100, amp + 40); else bmp := least(100, bmp + 40); end if;
    elsif (sk ->> 'e') = 'stun' and not dodged then
      -- nicht zweimal hintereinander betäubbar
      if (case when ia then bst else ast end) = 0 then
        stun := true;
        if ia then bst := 1; else ast := 1; end if;
      end if;
    end if;
  else
    raise exception 'act';
  end if;

  -- etwas Mana pro Zug zurück
  if ia then amp := least(100, amp + 12); acd := myCd; else bmp := least(100, bmp + 12); bcd := myCd; end if;

  lg := jsonb_build_array(jsonb_build_object('by', p_name, 'act', case when skid is null then p_act else 'sk' end, 'sk', skid,
        'dmg', dmg, 'crit', crit, 'heal', heal, 'blocked', blocked, 'dodged', dodged, 'stun', stun));
  nturn := opp;
  if ahp > 0 and bhp > 0 then
    if public.gf_duel_frozen(r, case when ia then 'b' else 'a' end) then
      nturn := p_name;
      lg := lg || jsonb_build_array(jsonb_build_object('by', opp, 'act', 'frozen'));
    elsif (case when ia then bst else ast end) > 0 then
      nturn := p_name;
      if ia then bst := -1; else ast := -1; end if;
      lg := lg || jsonb_build_array(jsonb_build_object('by', opp, 'act', 'stunned'));
    end if;
  end if;

  update gf_duels set a_hp = ahp, b_hp = bhp, a_sk = ask, b_sk = bsk, a_he = ahe, b_he = bhe, a_def = adef, b_def = bdef,
         a_mp = amp, b_mp = bmp, a_cd = acd, b_cd = bcd, a_dodge = adg, b_dodge = bdg, a_stun = ast, b_stun = bst,
         turn = nturn,
         status = case when ahp <= 0 or bhp <= 0 then 'done' else 'active' end,
         winner = case when ahp <= 0 or bhp <= 0 then p_name else null end,
         log = log || lg,
         updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;

grant execute on function public.gf_duel_act(text,text,bigint,text) to anon, authenticated;
revoke execute on function public.gf_duel_has_skill(text,text,text) from anon, authenticated, public;

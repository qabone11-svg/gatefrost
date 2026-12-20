-- GATEFROST Gildenkampf 2: live Gilde gegen Gilde (wie die Arena, aber im Team)
-- Einmal komplett im Supabase SQL Editor ausführen (Run). gvg.sql und arena.sql bis arena6.sql müssen schon gelaufen sein.

alter table public.gf_gvg add column if not exists parts jsonb not null default '{}'::jsonb;
alter table public.gf_gvg add column if not exists seq int not null default 0;

-- Kampf dauert 10 Minuten; Sieger: Team mit mehr übrigen HP (oder wer alle Gegner besiegt)
create or replace function public.gf_gvg_tidy() returns void language plpgsql security definer set search_path to 'public' as $f$
declare r record; ha int; hb int;
begin
  update gf_gvg set status = 'expired' where status = 'invited' and created < now() - interval '10 minutes';
  for r in select * from gf_gvg where status = 'active' and ends < now() loop
    select coalesce(sum(greatest(0,(v->>'hp')::int)) filter (where v->>'t' = 'a'),0), coalesce(sum(greatest(0,(v->>'hp')::int)) filter (where v->>'t' = 'b'),0)
      into ha, hb from jsonb_each(r.parts) e(k, v);
    update gf_gvg set status = 'done',
       winner = case when r.parts = '{}'::jsonb then (case when r.pa > r.pb then r.ga when r.pb > r.pa then r.gb else null end)
                     when ha > hb then r.ga when hb > ha then r.gb else null end
     where id = r.id;
  end loop;
end $f$;

create or replace function public.gf_gvg_answer(p_name text, p_pin text, p_id bigint, p_yes boolean)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text; r gf_gvg;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  perform gf_gvg_tidy();
  select guild into gk from gf_players where name_key = k;
  select * into r from gf_gvg where id = p_id for update;
  if r.id is null or r.status <> 'invited' then return 'gone'; end if;
  if r.gb <> gk then
    if r.ga = gk and (select leader from gf_guilds where key = gk) = k and not p_yes then
      update gf_gvg set status = 'declined' where id = p_id; return 'ok';
    end if;
    return 'leader';
  end if;
  if (select leader from gf_guilds where key = gk) <> k then return 'leader'; end if;
  if p_yes then
    update gf_gvg set status = 'active', starts = now(), ends = now() + interval '10 minutes' where id = p_id;
    if to_regclass('public.gf_push_out') is not null then
      insert into gf_push_out(name_key, title, body, tag)
      select name_key, '⚔️ Gildenkampf gestartet!', 'Eure Gilde kämpft live gegen eine andere Gilde. Schnell in die Gilde und beitreten!', 'gvg'
        from gf_players where guild in (r.ga, r.gb);
    end if;
  else
    update gf_gvg set status = 'declined' where id = p_id;
  end if;
  return 'ok';
end $f$;

-- Dem laufenden Gildenkampf beitreten
create or replace function public.gf_gw_join(p_name text, p_pin text, p_id bigint, p_kk double precision, p_look jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text; nm text; r gf_gvg;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  perform gf_gvg_tidy();
  select guild, name into gk, nm from gf_players where name_key = k;
  select * into r from gf_gvg where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'over'; end if;
  if gk is null or gk not in (r.ga, r.gb) then raise exception 'noguild'; end if;
  if not (r.parts ? k) then
    update gf_gvg set parts = parts || jsonb_build_object(k, jsonb_build_object('n', nm, 't', case when gk = r.ga then 'a' else 'b' end,
        'hp', 1000, 'mp', 100, 'he', 2, 'kk', greatest(1, coalesce(p_kk, 1)), 'look', p_look, 'at', 0, 'blk', 0, 'stu', 0, 'cd', '{}'::jsonb))
     where id = p_id;
  end if;
  return public.gf_gw_get(p_name, p_pin, p_id);
end $f$;

-- Stand holen
create or replace function public.gf_gw_get(p_name text, p_pin text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_gvg;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  perform gf_gvg_tidy();
  select * into r from gf_gvg where id = p_id;
  if r.id is null then raise exception 'gone'; end if;
  return jsonb_build_object('id', r.id, 'status', r.status, 'ga', r.ga, 'gb', r.gb, 'winner', r.winner,
    'na', (select name from gf_guilds where key = r.ga), 'nb', (select name from gf_guilds where key = r.gb),
    'ends', r.ends, 'now', now(), 'me', k, 'parts', r.parts, 'log', r.log, 'seq', r.seq);
end $f$;

-- Aktion im Gildenkampf: atk, sk:ID, heal, blk_on, blk_off (Ziel: p_to = name_key eines Gegners)
create or replace function public.gf_gw_act(p_name text, p_pin text, p_id bigint, p_act text, p_to text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_gvg; me jsonb; tg jsonb; tk text; myT text; nowe double precision := extract(epoch from now());
  skid text; sk jsonb; mul double precision := 1; dmg int := 0; crit boolean := false; blocked boolean := false; brk boolean := false;
  stun boolean := false; heal int := 0; ratio double precision; cap double precision; mycd jsonb; kk text; alive int; ev jsonb;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select * into r from gf_gvg where id = p_id for update;
  if r.id is null or r.status <> 'active' or r.ends < now() then raise exception 'over'; end if;
  me := r.parts -> k; if me is null then raise exception 'join'; end if;
  if (me->>'hp')::int <= 0 then raise exception 'dead'; end if;
  myT := me->>'t';

  if p_act in ('blk_on','blk_off') then
    me := jsonb_set(me, '{blk}', to_jsonb(case when p_act = 'blk_on' and (me->>'stu')::double precision < nowe then nowe + 1.6 else 0 end));
    update gf_gvg set parts = jsonb_set(parts, array[k], me) where id = p_id;
    return public.gf_gw_get(p_name, p_pin, p_id);
  end if;
  if (me->>'stu')::double precision > nowe then raise exception 'stunned'; end if;
  if (me->>'at')::double precision > nowe - 0.6 then raise exception 'slow'; end if;
  me := jsonb_set(me, '{blk}', '0'::jsonb);
  me := jsonb_set(me, '{at}', to_jsonb(nowe));
  mycd := coalesce(me->'cd', '{}'::jsonb);
  for kk in select jsonb_object_keys(mycd) loop mycd := jsonb_set(mycd, array[kk], to_jsonb(greatest(0, (mycd->>kk)::int - 1))); end loop;

  if p_act = 'heal' then
    if (me->>'he')::int <= 0 then raise exception 'none'; end if;
    heal := 250;
    me := jsonb_set(jsonb_set(me, '{he}', to_jsonb((me->>'he')::int - 1)), '{hp}', to_jsonb(least(1000, (me->>'hp')::int + heal)));
    ev := jsonb_build_object('by', k, 'bn', me->>'n', 'bt', myT, 'act', 'heal', 'heal', heal);
  else
    if p_act like 'sk:%' then
      skid := substr(p_act, 4); sk := public.gf_duel_skills() -> skid;
      if sk is null then raise exception 'act'; end if;
      if not public.gf_duel_has_skill(p_name, p_pin, skid) then raise exception 'noskill'; end if;
      if coalesce((mycd->>skid)::int, 0) > 0 then raise exception 'cooldown'; end if;
      if (me->>'mp')::int < (sk->>'c')::int then raise exception 'mana'; end if;
      me := jsonb_set(me, '{mp}', to_jsonb((me->>'mp')::int - (sk->>'c')::int));
      if (sk->>'cd')::int > 0 then mycd := jsonb_set(mycd, array[skid], to_jsonb((sk->>'cd')::int + 1)); end if;
      mul := (sk->>'m')::double precision;
    elsif p_act <> 'atk' then raise exception 'act';
    end if;
    -- Ziel wählen
    tk := p_to;
    if tk is null or not (r.parts ? tk) or (r.parts->tk->>'t') = myT or (r.parts->tk->>'hp')::int <= 0 then
      select e.k into tk from jsonb_each(r.parts) e(k, v) where v->>'t' <> myT and (v->>'hp')::int > 0 order by (v->>'hp')::int asc limit 1;
    end if;
    if tk is null then raise exception 'notarget'; end if;
    tg := r.parts -> tk;
    ratio := least(4, greatest(.25, (me->>'kk')::double precision / (tg->>'kk')::double precision));
    if skid = 'absol' then dmg := greatest(100, round((tg->>'hp')::int * .3));
    else
      dmg := round(110 * power(ratio, .75) * mul * (.85 + random() * .3));
      if random() < .18 or (sk->>'e') = 'crit' then crit := true; dmg := round(dmg * 1.6); end if;
      dmg := least(dmg, 450);
    end if;
    if (tg->>'blk')::double precision > nowe then
      cap := 230 * least(3, greatest(.4, (tg->>'kk')::double precision / (me->>'kk')::double precision));
      if dmg <= cap then blocked := true; dmg := 0;
      else brk := true; tg := jsonb_set(jsonb_set(tg, '{blk}', '0'::jsonb), '{stu}', to_jsonb(nowe + 0.9)); end if;
    end if;
    tg := jsonb_set(tg, '{hp}', to_jsonb(greatest(0, (tg->>'hp')::int - dmg)));
    if (sk->>'e') = 'heal' then heal := (sk->>'h')::int; me := jsonb_set(me, '{hp}', to_jsonb(least(1000, (me->>'hp')::int + heal)));
    elsif (sk->>'e') = 'mp' then me := jsonb_set(me, '{mp}', to_jsonb(least(100, (me->>'mp')::int + 40)));
    elsif (sk->>'e') = 'stun' and not blocked then stun := true; tg := jsonb_set(tg, '{stu}', to_jsonb(greatest((tg->>'stu')::double precision, nowe + 2)));
    end if;
    ev := jsonb_build_object('by', k, 'bn', me->>'n', 'bt', myT, 'to', tk, 'tn', tg->>'n', 'act', case when skid is null then 'atk' else 'sk' end,
          'sk', skid, 'dmg', dmg, 'crit', crit, 'blocked', blocked, 'brk', brk, 'stun', stun, 'heal', heal, 'ko', (tg->>'hp')::int <= 0);
  end if;
  me := jsonb_set(jsonb_set(me, '{cd}', mycd), '{mp}', to_jsonb(least(100, (me->>'mp')::int + 10)));
  r.parts := jsonb_set(r.parts, array[k], me);
  if tk is not null then r.parts := jsonb_set(r.parts, array[tk], tg); end if;
  select count(*) into alive from jsonb_each(r.parts) e(x, v) where v->>'t' <> myT and (v->>'hp')::int > 0;
  ev := ev || jsonb_build_object('s', r.seq + 1);
  update gf_gvg set parts = r.parts, seq = r.seq + 1,
     pa = pa + case when myT = 'a' and coalesce((ev->>'ko')::boolean, false) then 1 else 0 end,
     pb = pb + case when myT = 'b' and coalesce((ev->>'ko')::boolean, false) then 1 else 0 end,
     log = (select coalesce(jsonb_agg(e order by (e->>'s')::int), '[]'::jsonb) from (
              select e from jsonb_array_elements(r.log || jsonb_build_array(ev)) e order by (e->>'s')::int desc limit 40) x),
     status = case when alive = 0 and tk is not null then 'done' else status end,
     winner = case when alive = 0 and tk is not null then (case when myT = 'a' then ga else gb end) else winner end,
     ends = case when alive = 0 and tk is not null then now() else ends end
   where id = p_id;
  return public.gf_gw_get(p_name, p_pin, p_id);
end $f$;

grant execute on function public.gf_gw_join(text,text,bigint,double precision,jsonb), public.gf_gw_get(text,text,bigint),
  public.gf_gw_act(text,text,bigint,text,text), public.gf_gvg_answer(text,text,bigint,boolean) to anon, authenticated;
revoke execute on function public.gf_gvg_tidy() from anon, authenticated, public;
notify pgrst, 'reload schema';

-- !!! VERALTET – NICHT MEHR AUSFÜHREN !!!
-- Diese Datei hat nach dem Skill-Update (146) die Skill-Liste des Servers kaputt gemacht (Endlosschleife, kein Skill ging mehr im Duell).
-- Stattdessen: arena171.sql ausführen. Die folgende Zeile bricht deshalb sofort ab, ohne etwas zu ändern.
do $$ begin raise exception 'arena_fix.sql ist veraltet – bitte stattdessen arena171.sql ausführen'; end $$;

-- GATEFROST: ARENA-REPARATUR (alles in einem, in der richtigen Reihenfolge)
-- Einmal komplett im Supabase SQL Editor ausführen (Run). Kann gefahrlos mehrmals ausgeführt werden.
-- Enthält: Zuschauer-Modus, Absolute Sovereignty (Arena + Gildenkampf), perfekter Block, Signatur-Skills in der Arena.

-- 1) Spalten
alter table public.gf_duels add column if not exists a_as timestamptz;
alter table public.gf_duels add column if not exists b_as timestamptz;
alter table public.gf_duels add column if not exists a_ast timestamptz;
alter table public.gf_duels add column if not exists b_ast timestamptz;
alter table public.gf_duels add column if not exists a_asx boolean;
alter table public.gf_duels add column if not exists b_asx boolean;
alter table public.gf_duels add column if not exists a_blk0 timestamptz;
alter table public.gf_duels add column if not exists b_blk0 timestamptz;
alter table public.gf_duels add column if not exists a_ash int;
alter table public.gf_duels add column if not exists b_ash int;
alter table public.gf_duels add column if not exists a_asn int;
alter table public.gf_duels add column if not exists b_asn int;

-- 2) Zuschauer-Modus (Tabellen + Funktionen)
create table if not exists public.gf_spec(
  duel_id bigint not null,
  nk text not null,
  side text,
  seen timestamptz not null default now(),
  rxat timestamptz,
  primary key (duel_id, nk)
);
create table if not exists public.gf_spec_rx(
  id bigint generated always as identity primary key,
  duel_id bigint not null,
  n text not null,
  e text not null,
  at timestamptz not null default now()
);
create index if not exists gf_spec_rx_d on public.gf_spec_rx(duel_id, id);
alter table public.gf_spec enable row level security;
alter table public.gf_spec_rx enable row level security;
revoke all on public.gf_spec, public.gf_spec_rx from anon, authenticated;

-- Zuschauerzahlen + neue Emoji-Reaktionen eines Duells
create or replace function public.gf_spec_info(p_id bigint, p_rx bigint) returns jsonb
language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object(
    'va', (select count(*) from gf_spec where duel_id = p_id and seen > now() - interval '15 seconds' and side = 'a'),
    'vb', (select count(*) from gf_spec where duel_id = p_id and seen > now() - interval '15 seconds' and side = 'b'),
    'vn', (select count(*) from gf_spec where duel_id = p_id and seen > now() - interval '15 seconds'),
    'rx', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'n', n, 'e', e) order by id), '[]'::jsonb)
             from (select id, n, e from gf_spec_rx where duel_id = p_id and id > coalesce(p_rx, 0)
                     and at > now() - interval '20 seconds' order by id desc limit 30) x));
$f$;

-- Übersicht: alle laufenden Duelle
create or replace function public.gf_duel_live(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; res jsonb;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'a', d.a, 'b', d.b, 'a_hp', d.a_hp, 'b_hp', d.b_hp,
           'a_kk', d.a_kk, 'b_kk', d.b_kk, 'since', d.created_at,
           'vn', (select count(*) from gf_spec s where s.duel_id = d.id and s.seen > now() - interval '15 seconds'))
           order by d.updated_at desc), '[]'::jsonb) into res
    from gf_duels d where d.status = 'active' and d.updated_at > now() - interval '3 minutes';
  return res;
end $f$;

-- Zuschauen (Herzschlag alle ~1 s): nur öffentliche Infos, keine Abklingzeiten, Tränke, Schild- oder Ausweich-Zustände
create or replace function public.gf_duel_watch(p_name text, p_pin text, p_id bigint, p_side text, p_rx bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_duels; ln int; sd text := case when p_side in ('a', 'b') then p_side else null end;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select * into r from gf_duels where id = p_id;
  if r.id is null then raise exception 'gone'; end if;
  if lower(r.a) = k or lower(r.b) = k then raise exception 'fighter'; end if;
  if r.status = 'active' then
    insert into gf_spec(duel_id, nk, side, seen) values (p_id, k, sd, now())
      on conflict (duel_id, nk) do update set seen = now(), side = coalesce(excluded.side, gf_spec.side);
  end if;
  if random() < .02 then
    delete from gf_spec where seen < now() - interval '10 minutes';
    delete from gf_spec_rx where at < now() - interval '10 minutes';
  end if;
  ln := jsonb_array_length(r.log);
  return jsonb_build_object('id', r.id, 'a', r.a, 'b', r.b, 'a_look', r.a_look, 'b_look', r.b_look,
    'a_kk', r.a_kk, 'b_kk', r.b_kk, 'a_hp', r.a_hp, 'b_hp', r.b_hp, 'a_mp', r.a_mp, 'b_mp', r.b_mp,
    'status', r.status, 'winner', r.winner, 'ln', ln,
    'log', (select coalesce(jsonb_agg(jsonb_build_object('i', x.i - 1, 'by', x.e->'by', 'act', x.e->'act', 'sk', x.e->'sk', 'dmg', x.e->'dmg',
              'crit', x.e->'crit', 'heal', x.e->'heal', 'blocked', x.e->'blocked', 'brk', x.e->'brk', 'dodged', x.e->'dodged',
              'stun', x.e->'stun', 'ia', x.e->'ia', 'bz', x.e->'bz', 'ph', x.e->'ph') order by x.i), '[]'::jsonb)
            from jsonb_array_elements(r.log) with ordinality x(e, i) where x.i > ln - 30),
    'my', (select side from gf_spec where duel_id = p_id and nk = k))
    || public.gf_spec_info(p_id, p_rx);
end $f$;

-- Emoji-Reaktion (nur Zuschauer, höchstens alle 1,5 s)
create or replace function public.gf_spec_react(p_name text, p_pin text, p_id bigint, p_e text) returns boolean
language plpgsql security definer set search_path to 'public' as $f$
declare k text; s gf_spec; nm text;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  if p_e not in ('🔥', '😱', '👏', '😂', '💀', '❤️', '⚡', '👑') then raise exception 'emoji'; end if;
  select * into s from gf_spec where duel_id = p_id and nk = k for update;
  if s.nk is null or s.seen < now() - interval '15 seconds' then raise exception 'notwatching'; end if;
  if s.rxat is not null and s.rxat > now() - interval '1.5 seconds' then raise exception 'slow'; end if;
  update gf_spec set rxat = now() where duel_id = p_id and nk = k;
  select name into nm from gf_players where name_key = k;
  insert into gf_spec_rx(duel_id, n, e) values (p_id, coalesce(nm, p_name), p_e);
  return true;
end $f$;

-- Für die beiden Kämpfer: Zuschauerzahlen und Reaktionen sehen
create or replace function public.gf_duel_spec(p_name text, p_pin text, p_id bigint, p_rx bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_duels;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select * into r from gf_duels where id = p_id;
  if r.id is null or (lower(r.a) <> k and lower(r.b) <> k) then raise exception 'notyours'; end if;
  return public.gf_spec_info(p_id, p_rx);
end $f$;

grant execute on function public.gf_duel_live(text,text), public.gf_duel_watch(text,text,bigint,text,bigint),
  public.gf_spec_react(text,text,bigint,text), public.gf_duel_spec(text,text,bigint,bigint) to anon, authenticated;

-- 3) Schild-Zeitpunkt für den perfekten Block
-- merkt sich, wann ein Spieler den Schild NEU aktiviert (nicht beim Gedrückthalten)
create or replace function public.gf_duel_blk0() returns trigger language plpgsql as $f$
begin
  if NEW.a_blk is not null and (OLD.a_blk is null or OLD.a_blk < now()) then NEW.a_blk0 := now(); end if;
  if NEW.b_blk is not null and (OLD.b_blk is null or OLD.b_blk < now()) then NEW.b_blk0 := now(); end if;
  return NEW;
end $f$;
drop trigger if exists gf_duel_blk0 on public.gf_duels;
create trigger gf_duel_blk0 before update on public.gf_duels for each row execute function public.gf_duel_blk0();


-- 4) Signatur-Skills in der Arena
create or replace function public.gf_duel_psk(p_name text, p_pin text, p_id bigint, p_sk text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare
  r gf_duels; ia boolean; t text; j jsonb; ps jsonb; fx jsonb; strong boolean;
  mul double precision; cost int; cdn int; eff text; hval int; nm text; col text;
  dmg int := 0; crit boolean := false; heal int := 0; blocked boolean := false; brk boolean := false; dodged boolean := false; stun boolean := false;
  ahp int; bhp int; amp int; bmp int; acd jsonb; bcd jsonb; adg boolean; bdg boolean; myCd jsonb; k text; tdg boolean;
  myAt timestamptz; myStu timestamptz; tBlk timestamptz; cap double precision; tkk double precision; mkk double precision; ratio double precision;
  nBlkA timestamptz; nBlkB timestamptz; nStuA timestamptz; nStuB timestamptz;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if p_sk is null or p_sk !~ '^p91_[a-z0-9]+_[0-9]$' then raise exception 'act'; end if;
  -- Skill aus dem eigenen Spielstand lesen
  t := public.gf_load(p_name, p_pin)::text;
  begin
    j := t::jsonb;
    if jsonb_typeof(j) = 'string' then j := (j #>> '{}')::jsonb; end if;
  exception when others then raise exception 'noskill';
  end;
  if coalesce(j -> 'sk' ->> p_sk, '0') in ('0', 'false', '') then raise exception 'noskill'; end if;
  select e into ps from jsonb_array_elements(case when jsonb_typeof(j -> 'psk91') = 'array' then j -> 'psk91' else '[]'::jsonb end) e where e ->> 'id' = p_sk limit 1;
  if ps is null then raise exception 'noskill'; end if;
  strong := coalesce((ps ->> 'strong')::int, 0) = 1;
  fx := coalesce(ps -> 'fx', '{}'::jsonb);
  nm := left(coalesce(ps ->> 'n', 'Signatur-Skill'), 40);
  col := case when coalesce(ps ->> 'c', '') ~ '^#[0-9a-fA-F]{6}$' then ps ->> 'c' else '#7fe6ff' end;
  mul := case when strong then 3.6 else 2.6 end;
  cost := case when strong then 28 else 14 end;
  cdn := case when strong then 5 else 3 end;
  eff := case when fx ? 'stun' then 'stun' when fx ? 'dodge' then 'dodge' when fx ? 'heal' or fx ? 'steal' then 'heal' when fx ? 'crit' then 'crit' else null end;
  hval := case when strong then 200 else 120 end;

  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  myAt := case when ia then r.a_at else r.b_at end;
  myStu := case when ia then r.a_stu else r.b_stu end;
  nBlkA := r.a_blk; nBlkB := r.b_blk; nStuA := r.a_stu; nStuB := r.b_stu;
  if public.gf_duel_frozen(r, case when ia then 'a' else 'b' end) then raise exception 'frozen'; end if;
  if myStu is not null and myStu > now() then raise exception 'stunned'; end if;
  if myAt is not null and myAt > now() - interval '0.6 seconds' then raise exception 'slow'; end if;

  ahp := r.a_hp; bhp := r.b_hp; amp := r.a_mp; bmp := r.b_mp; acd := r.a_cd; bcd := r.b_cd; adg := r.a_dodge; bdg := r.b_dodge;
  if ia then nBlkA := null; else nBlkB := null; end if;
  myCd := coalesce(case when ia then acd else bcd end, '{}'::jsonb);
  for k in select jsonb_object_keys(myCd) loop
    myCd := jsonb_set(myCd, array[k], to_jsonb(greatest(0, (myCd ->> k)::int - 1)));
  end loop;
  if coalesce((myCd ->> p_sk)::int, 0) > 0 then raise exception 'cooldown'; end if;
  if (case when ia then amp else bmp end) < cost then raise exception 'mana'; end if;
  if ia then amp := amp - cost; else bmp := bmp - cost; end if;
  myCd := jsonb_set(myCd, array[p_sk], to_jsonb(cdn + 1));

  mkk := case when ia then r.a_kk else r.b_kk end;
  tkk := case when ia then r.b_kk else r.a_kk end;
  ratio := least(4, greatest(.25, mkk / tkk));
  tdg := case when ia then bdg else adg end;
  tBlk := case when ia then r.b_blk else r.a_blk end;
  dmg := round(110 * power(ratio, .75) * mul * (.85 + random() * .3));
  if random() < .18 or eff = 'crit' then crit := true; dmg := round(dmg * 1.6); end if;
  dmg := least(dmg, 450);
  if tBlk is not null and tBlk > now() then
    cap := 230 * least(3, greatest(.4, tkk / mkk));
    if dmg <= cap then blocked := true; dmg := 0;
    else
      brk := true; dmg := round(dmg * .5);
      if ia then nBlkB := null; else nBlkA := null; end if;
    end if;
  end if;
  if tdg then
    dodged := true; dmg := 0; blocked := false;
    if ia then bdg := false; else adg := false; end if;
  end if;
  if ia then bhp := greatest(0, bhp - dmg); else ahp := greatest(0, ahp - dmg); end if;
  if eff = 'heal' then
    heal := hval;
    if ia then ahp := least(1000, ahp + heal); else bhp := least(1000, bhp + heal); end if;
  elsif eff = 'dodge' then
    if ia then adg := true; else bdg := true; end if;
  elsif eff = 'stun' and not dodged and not blocked and not brk then
    stun := true;
    if ia then nStuB := greatest(coalesce(nStuB, now()), now() + interval '2 seconds'); else nStuA := greatest(coalesce(nStuA, now()), now() + interval '2 seconds'); end if;
  end if;
  if ia then amp := least(100, amp + 10); acd := myCd; else bmp := least(100, bmp + 10); bcd := myCd; end if;

  update gf_duels set a_hp = ahp, b_hp = bhp, a_def = false, b_def = false,
         a_mp = amp, b_mp = bmp, a_cd = acd, b_cd = bcd, a_dodge = adg, b_dodge = bdg,
         a_blk = nBlkA, b_blk = nBlkB, a_stu = nStuA, b_stu = nStuB,
         a_at = case when ia then now() else a_at end, b_at = case when ia then b_at else now() end,
         turn = p_name,
         status = case when ahp <= 0 or bhp <= 0 then 'done' else 'active' end,
         winner = case when ahp <= 0 or bhp <= 0 then p_name else null end,
         log = log || jsonb_build_array(jsonb_build_object('by', p_name, 'act', 'sk', 'sk', p_sk, 'nm', nm, 'c', col, 'pg', case when strong then 2 else 1 end,
               'dmg', dmg, 'crit', crit, 'heal', heal, 'blocked', blocked, 'brk', brk, 'dodged', dodged, 'stun', stun)),
         updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;
grant execute on function public.gf_duel_psk(text,text,bigint,text) to anon, authenticated;


-- 5) Zuschauer sehen Signatur-Skills und perfekten Block
-- Zuschauer sehen den perfekten Block auch
create or replace function public.gf_duel_watch(p_name text, p_pin text, p_id bigint, p_side text, p_rx bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_duels; ln int; sd text := case when p_side in ('a', 'b') then p_side else null end;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select * into r from gf_duels where id = p_id;
  if r.id is null then raise exception 'gone'; end if;
  if lower(r.a) = k or lower(r.b) = k then raise exception 'fighter'; end if;
  if r.status = 'active' then
    insert into gf_spec(duel_id, nk, side, seen) values (p_id, k, sd, now())
      on conflict (duel_id, nk) do update set seen = now(), side = coalesce(excluded.side, gf_spec.side);
  end if;
  if random() < .02 then
    delete from gf_spec where seen < now() - interval '10 minutes';
    delete from gf_spec_rx where at < now() - interval '10 minutes';
  end if;
  ln := jsonb_array_length(r.log);
  return jsonb_build_object('id', r.id, 'a', r.a, 'b', r.b, 'a_look', r.a_look, 'b_look', r.b_look,
    'a_kk', r.a_kk, 'b_kk', r.b_kk, 'a_hp', r.a_hp, 'b_hp', r.b_hp, 'a_mp', r.a_mp, 'b_mp', r.b_mp,
    'status', r.status, 'winner', r.winner, 'ln', ln,
    'log', (select coalesce(jsonb_agg(jsonb_build_object('i', x.i - 1, 'by', x.e->'by', 'act', x.e->'act', 'sk', x.e->'sk', 'dmg', x.e->'dmg',
              'crit', x.e->'crit', 'heal', x.e->'heal', 'blocked', x.e->'blocked', 'brk', x.e->'brk', 'dodged', x.e->'dodged',
              'stun', x.e->'stun', 'ia', x.e->'ia', 'bz', x.e->'bz', 'ph', x.e->'ph', 'nm', x.e->'nm', 'c', x.e->'c', 'pg', x.e->'pg', 'pb', x.e->'pb') order by x.i), '[]'::jsonb)
            from jsonb_array_elements(r.log) with ordinality x(e, i) where x.i > ln - 30),
    'my', (select side from gf_spec where duel_id = p_id and nk = k))
    || public.gf_spec_info(p_id, p_rx);
end $f$;
grant execute on function public.gf_duel_watch(text,text,bigint,text,bigint) to anon, authenticated;

-- 6) Absolute Sovereignty (Arena + Gildenkampf), neueste Version
create or replace function public.gf_duel_as(p_name text, p_pin text, p_secret text, p_id bigint, p_ph text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels; ia boolean; st timestamptz; lt timestamptz; ex boolean; ohp int; d int; nhp int; oblk timestamptz; oblk0 timestamptz; pb boolean := false; sh int; sn int;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(p_name) <> 'ayo' or coalesce(public.gf_owner_check(p_secret)::text, '') <> 'true' then raise exception 'owner'; end if;
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  st := case when ia then r.a_as else r.b_as end;
  lt := case when ia then r.a_ast else r.b_ast end;
  ex := coalesce(case when ia then r.a_asx else r.b_asx end, true);
  ohp := case when ia then r.b_hp else r.a_hp end;
  oblk := case when ia then r.b_blk else r.a_blk end;
  oblk0 := case when ia then r.b_blk0 else r.a_blk0 end;
  sh := coalesce(case when ia then r.a_ash else r.b_ash end, 0);
  sn := coalesce(case when ia then r.a_asn else r.b_asn end, 0);

  if p_ph = 'start' then
    if st is not null and st > now() - interval '10 seconds' then raise exception 'cooldown'; end if;
    update gf_duels set
      a_as  = case when ia then now() else a_as end,  b_as  = case when ia then b_as else now() end,
      a_ast = case when ia then null else a_ast end,  b_ast = case when ia then b_ast else null end,
      a_asx = case when ia then false else a_asx end, b_asx = case when ia then b_asx else false end,
      a_ash = case when ia then ohp else a_ash end,   b_ash = case when ia then b_ash else ohp end,
      a_asn = case when ia then 0 else a_asn end,     b_asn = case when ia then b_asn else 0 end,
      a_stu = case when ia then a_stu else greatest(coalesce(a_stu, now()), now() + interval '2.1 seconds') end,
      b_stu = case when ia then greatest(coalesce(b_stu, now()), now() + interval '2.1 seconds') else b_stu end,
      log = log || jsonb_build_array(jsonb_build_object('by', p_name, 'act', 'as', 'ph', 'start', 'dmg', 0)),
      updated_at = now()
    where id = p_id returning * into r;
    return r;
  end if;

  if st is null or st < now() - interval '6 seconds' then raise exception 'inactive'; end if;
  if p_ph = 'blade' then
    if now() > st + interval '2.4 seconds' then raise exception 'inactive'; end if;
    if sn >= 6 then raise exception 'done'; end if;
    if lt is not null and lt > now() - interval '0.08 seconds' then raise exception 'slow'; end if;
    d := least(greatest(0, ohp - 1), ceil(sh * 0.5 / 6.0)::int);
  elsif p_ph = 'end' then
    if ex then raise exception 'done'; end if;
    if now() < st + interval '2.3 seconds' then raise exception 'early'; end if;
    pb := oblk is not null and oblk > now();
    d := least(ohp, case when pb then 150 else 500 end);
  else
    raise exception 'act';
  end if;
  nhp := greatest(0, ohp - d);
  update gf_duels set
    a_hp = case when ia then a_hp else nhp end,
    b_hp = case when ia then nhp else b_hp end,
    a_ast = case when ia and p_ph = 'blade' then now() else a_ast end,
    b_ast = case when not ia and p_ph = 'blade' then now() else b_ast end,
    a_asn = case when ia and p_ph = 'blade' then coalesce(a_asn, 0) + 1 else a_asn end,
    b_asn = case when not ia and p_ph = 'blade' then coalesce(b_asn, 0) + 1 else b_asn end,
    a_asx = case when ia and p_ph = 'end' then true else a_asx end,
    b_asx = case when not ia and p_ph = 'end' then true else b_asx end,
    a_blk = case when not ia and pb then null else a_blk end,
    b_blk = case when ia and pb then null else b_blk end,
    status = case when nhp <= 0 then 'done' else 'active' end,
    winner = case when nhp <= 0 then p_name else null end,
    log = log || jsonb_build_array(jsonb_build_object('by', p_name, 'act', 'as', 'ph', p_ph, 'dmg', d, 'pb', pb)),
    updated_at = now()
  where id = p_id returning * into r;
  return r;
end $$;
grant execute on function public.gf_duel_as(text,text,text,bigint,text) to anon, authenticated;

-- Gildenkampf: Eisexplosion trifft alle Gegner (je 50% ihrer aktuellen HP), 10 s Mindestabstand
create or replace function public.gf_gw_as(p_name text, p_pin text, p_secret text, p_id bigint)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_gvg; me jsonb; tk text; tg jsonb; d int; alive int; evs jsonb := '[]'::jsonb; ko int := 0; s int; la timestamptz;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  if k <> 'ayo' or not coalesce(gf_owner_check(p_secret), false) then raise exception 'owner'; end if;
  select * into r from gf_gvg where id = p_id for update;
  if r.id is null or r.status <> 'active' or r.ends < now() then raise exception 'over'; end if;
  me := r.parts -> k; if me is null then raise exception 'join'; end if;
  la := nullif(me->>'asT', '')::timestamptz;
  if la is not null and la > now() - interval '10 seconds' then raise exception 'cooldown'; end if;
  s := r.seq;
  for tk in select e.k from jsonb_each(r.parts) e(k, v) where v->>'t' <> me->>'t' and (v->>'hp')::int > 0 loop
    tg := r.parts -> tk;
    d := ceil((tg->>'hp')::int / 2.0);
    tg := jsonb_set(tg, '{hp}', to_jsonb(greatest(0, (tg->>'hp')::int - d)));
    r.parts := jsonb_set(r.parts, array[tk], tg);
    s := s + 1;
    if (tg->>'hp')::int <= 0 then ko := ko + 1; end if;
    evs := evs || jsonb_build_array(jsonb_build_object('s', s, 'by', k, 'bn', me->>'n', 'bt', me->>'t', 'to', tk, 'tn', tg->>'n',
           'act', 'atk', 'as', true, 'dmg', d, 'crit', true, 'blocked', false, 'brk', false, 'ko', (tg->>'hp')::int <= 0));
  end loop;
  if s = r.seq then raise exception 'notarget'; end if;
  r.parts := jsonb_set(r.parts, array[k], (r.parts -> k) || jsonb_build_object('asT', now()));
  select count(*) into alive from jsonb_each(r.parts) e(x, v) where v->>'t' <> me->>'t' and (v->>'hp')::int > 0;
  update gf_gvg set parts = r.parts, seq = s,
     pa = pa + case when me->>'t' = 'a' then ko else 0 end,
     pb = pb + case when me->>'t' = 'b' then ko else 0 end,
     log = (select coalesce(jsonb_agg(e order by (e->>'s')::int), '[]'::jsonb) from (
              select e from jsonb_array_elements(r.log || evs) e order by (e->>'s')::int desc limit 40) x),
     status = case when alive = 0 then 'done' else status end,
     winner = case when alive = 0 then (case when me->>'t' = 'a' then ga else gb end) else winner end,
     ends = case when alive = 0 then now() else ends end
   where id = p_id;
  return public.gf_gw_get(p_name, p_pin, p_id);
end $f$;
grant execute on function public.gf_gw_as(text,text,text,bigint) to anon, authenticated;





-- 7) Update 104: Arena-Skills nutzbar machen
--    a) alle Arena-Skills kosten nur noch die Hälfte MP
do $do$ declare d text; begin
  d := pg_get_functiondef('public.gf_duel_skills()'::regprocedure);
  if position('gf_duel_skills_base' in d) = 0 then
    d := replace(d, 'public.gf_duel_skills()', 'public.gf_duel_skills_base()');
    execute d;
  end if;
end $do$;
create or replace function public.gf_duel_skills() returns jsonb language sql stable as $$
  select (select coalesce(jsonb_object_agg(k, case when jsonb_typeof(v -> 'c') = 'number'
           then jsonb_set(v, '{c}', to_jsonb(greatest(8, round((v ->> 'c')::numeric * .5))::int)) else v end), '{}'::jsonb)
  from jsonb_each(public.gf_duel_skills_base()) e(k, v)
  -- Update 109: 50 violette Geschenk-Skills
  ) || '{"v_nachtsichel":{"m":4.0,"c":24,"cd":3,"e":"crit"},"v_violettsturm":{"m":4.0,"c":27,"cd":4,"e":"crit"},"v_seelenschnitt":{"m":4.0,"c":30,"cd":5,"e":"crit"},"v_sternbrecher":{"m":4.0,"c":32,"cd":3,"e":"stun"},"v_phantomtanz":{"m":4.0,"c":35,"cd":4},"v_kronenspalter":{"m":4.0,"c":38,"cd":5,"e":"dodge"},"v_leerenstich":{"m":4.0,"c":24,"cd":3,"e":"crit"},"v_dunkelkombo":{"m":4.0,"c":27,"cd":4,"e":"crit"},"v_aufstieg":{"m":4.0,"c":30,"cd":5,"e":"heal","h":220},"v_befehl":{"m":4.0,"c":33,"cd":3,"e":"stun"},"v_mondtod":{"m":4.0,"c":36,"cd":4,"e":"crit"},"v_wirbel":{"m":4.0,"c":38,"cd":5,"e":"crit"},"v_richter":{"m":4.0,"c":25,"cd":3,"e":"crit"},"v_himmelssturz":{"m":4.0,"c":28,"cd":4,"e":"stun"},"v_spiegelklingen":{"m":4.0,"c":30,"cd":5},"v_kreuzigung":{"m":4.0,"c":33,"cd":3,"e":"dodge"},"v_lanze":{"m":4.0,"c":36,"cd":4,"e":"crit"},"v_raserei":{"m":4.0,"c":39,"cd":5,"e":"crit"},"v_drachenzahn":{"m":4.0,"c":25,"cd":3,"e":"heal","h":220},"v_heerruf":{"m":4.0,"c":28,"cd":4,"e":"stun"},"v_sichelnacht":{"m":4.0,"c":31,"cd":5,"e":"crit"},"v_orkan":{"m":4.0,"c":34,"cd":3,"e":"crit"},"v_henker":{"m":4.0,"c":36,"cd":4,"e":"crit"},"v_kometenschlag":{"m":4.0,"c":39,"cd":5,"e":"stun"},"v_geisterschnitte":{"m":4.0,"c":26,"cd":3},"v_nova":{"m":4.0,"c":26,"cd":3,"e":"stun"},"v_schwarzloch":{"m":4.0,"c":30,"cd":4,"e":"heal","h":220},"v_meteor":{"m":4.0,"c":33,"cd":5,"e":"dodge"},"v_blitzgericht":{"m":4.0,"c":37,"cd":3,"e":"crit"},"v_sternflut":{"m":4.0,"c":40,"cd":4,"e":"stun"},"v_seelenfeuer":{"m":4.0,"c":28,"cd":5,"e":"heal","h":220},"v_zeitriss":{"m":4.0,"c":31,"cd":3,"e":"stun"},"v_fluch":{"m":4.0,"c":35,"cd":4,"e":"crit"},"v_tornado":{"m":4.0,"c":38,"cd":5,"e":"stun"},"v_erdbeben":{"m":4.0,"c":42,"cd":3,"e":"crit"},"v_kettenblitz":{"m":4.0,"c":29,"cd":4,"e":"stun"},"v_engel":{"m":4.0,"c":33,"cd":5,"e":"heal","h":220},"v_wolfsrudel":{"m":4.0,"c":36,"cd":3,"e":"stun"},"v_nebel":{"m":4.0,"c":40,"cd":4,"e":"crit"},"v_eisprisma":{"m":4.0,"c":27,"cd":5,"e":"stun"},"v_blutmond":{"m":4.0,"c":31,"cd":3,"e":"heal","h":220},"v_klone":{"m":4.0,"c":34,"cd":4,"e":"stun"},"v_feuerwelle":{"m":4.0,"c":38,"cd":5,"e":"crit"},"v_himmelstor":{"m":4.0,"c":42,"cd":3,"e":"stun"},"v_schild":{"m":4.0,"c":29,"cd":4,"e":"crit"},"v_flammenhand":{"m":4.0,"c":32,"cd":5,"e":"stun"},"v_pfeilregen":{"m":4.0,"c":36,"cd":3,"e":"crit"},"v_phantom":{"m":4.0,"c":40,"cd":4,"e":"dodge"},"v_sense":{"m":4.0,"c":27,"cd":5,"e":"crit"},"v_supernova":{"m":4.0,"c":30,"cd":3,"e":"stun"}}'::jsonb
$$;

--    b) doppelt so schnell MP zurück (+22 statt +10 pro Aktion)
create or replace function public.gf_duel_mp104() returns trigger language plpgsql as $$
begin
  if new.status = 'active' then
    if new.a_at is not null and new.a_at is distinct from old.a_at then new.a_mp := least(100, coalesce(new.a_mp, 0) + 12); end if;
    if new.b_at is not null and new.b_at is distinct from old.b_at then new.b_mp := least(100, coalesce(new.b_mp, 0) + 12); end if;
  end if;
  return new;
end $$;
drop trigger if exists gf_duel_mp104 on public.gf_duels;
create trigger gf_duel_mp104 before update on public.gf_duels for each row execute function public.gf_duel_mp104();

--    c) goldene Owner-Skills in der Arena (nur Owner, mit Owner-Passwort)
create or replace function public.gf_duel_gold(p_name text, p_pin text, p_id bigint, p_sk text, p_secret text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare
  r gf_duels; ia boolean; t text; j jsonb; ps jsonb; fx jsonb; strong boolean;
  mul double precision; cost int; cdn int; eff text; hval int; nm text; col text;
  dmg int := 0; crit boolean := false; heal int := 0; blocked boolean := false; brk boolean := false; dodged boolean := false; stun boolean := false;
  ahp int; bhp int; amp int; bmp int; acd jsonb; bcd jsonb; adg boolean; bdg boolean; myCd jsonb; k text; tdg boolean;
  myAt timestamptz; myStu timestamptz; tBlk timestamptz; cap double precision; tkk double precision; mkk double precision; ratio double precision;
  nBlkA timestamptz; nBlkB timestamptz; nStuA timestamptz; nStuB timestamptz;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(p_name) <> 'ayo' or coalesce(public.gf_owner_check(p_secret)::text, '') <> 'true' then raise exception 'owner'; end if;
  ps := '{"g_sonnenklinge":{"m":4.2,"c":28,"cd":3,"cap":520,"e":"crit"},"g_goldsturm":{"m":4.2,"c":30,"cd":4,"cap":520},"g_kaiserhieb":{"m":4.2,"c":34,"cd":4,"cap":520,"e":"stun"},"g_tausendsonnen":{"m":4.2,"c":36,"cd":4,"cap":520,"e":"dodge"},"g_kronenstoss":{"m":4.2,"c":28,"cd":3,"cap":520,"e":"crit"},"g_himmelskreuz":{"m":4.2,"c":32,"cd":4,"cap":520,"e":"stun"},"g_drachenaufstieg":{"m":4.2,"c":32,"cd":4,"cap":520,"e":"heal","h":220},"g_klingenheer":{"m":4.2,"c":34,"cd":4,"cap":520},"g_ewigekombo":{"m":4.2,"c":30,"cd":3,"cap":520,"e":"crit"},"g_goldmeteor":{"m":4.2,"c":38,"cd":5,"cap":520,"e":"stun"},"g_sonnennova":{"m":4.2,"c":34,"cd":4,"cap":520,"e":"stun"},"g_goetterblitz":{"m":4.2,"c":32,"cd":3,"cap":520,"e":"crit"},"g_goldloch":{"m":5.0,"c":48,"cd":5,"cap":700,"e":"stun"},"g_eissarg":{"m":4.2,"c":32,"cd":4,"cap":520,"e":"stun"},"g_goldengel":{"m":4.2,"c":28,"cd":4,"cap":520,"e":"dodge"},"g_zeitlos":{"m":4.2,"c":34,"cd":5,"cap":520,"e":"stun"},"g_phoenix":{"m":4.2,"c":34,"cd":4,"cap":520,"e":"heal","h":220},"g_sternregen":{"m":4.2,"c":36,"cd":4,"cap":520,"e":"crit"},"g_tornado":{"m":4.2,"c":32,"cd":4,"cap":520},"g_koenigsurteil":{"m":5.0,"c":52,"cd":6,"cap":700,"e":"crit"}}'::jsonb -> p_sk;
  if ps is null then raise exception 'noskill'; end if;
  strong := true;
  nm := null; col := '#ffd166';
  mul := (ps ->> 'm')::double precision;
  cost := (ps ->> 'c')::int;
  cdn := (ps ->> 'cd')::int;
  eff := ps ->> 'e';
  hval := coalesce((ps ->> 'h')::int, 0);

  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  myAt := case when ia then r.a_at else r.b_at end;
  myStu := case when ia then r.a_stu else r.b_stu end;
  nBlkA := r.a_blk; nBlkB := r.b_blk; nStuA := r.a_stu; nStuB := r.b_stu;
  if public.gf_duel_frozen(r, case when ia then 'a' else 'b' end) then raise exception 'frozen'; end if;
  if myStu is not null and myStu > now() then raise exception 'stunned'; end if;
  if myAt is not null and myAt > now() - interval '0.6 seconds' then raise exception 'slow'; end if;

  ahp := r.a_hp; bhp := r.b_hp; amp := r.a_mp; bmp := r.b_mp; acd := r.a_cd; bcd := r.b_cd; adg := r.a_dodge; bdg := r.b_dodge;
  if ia then nBlkA := null; else nBlkB := null; end if;
  myCd := coalesce(case when ia then acd else bcd end, '{}'::jsonb);
  for k in select jsonb_object_keys(myCd) loop
    myCd := jsonb_set(myCd, array[k], to_jsonb(greatest(0, (myCd ->> k)::int - 1)));
  end loop;
  if coalesce((myCd ->> p_sk)::int, 0) > 0 then raise exception 'cooldown'; end if;
  if (case when ia then amp else bmp end) < cost then raise exception 'mana'; end if;
  if ia then amp := amp - cost; else bmp := bmp - cost; end if;
  myCd := jsonb_set(myCd, array[p_sk], to_jsonb(cdn + 1));

  mkk := case when ia then r.a_kk else r.b_kk end;
  tkk := case when ia then r.b_kk else r.a_kk end;
  ratio := least(4, greatest(.25, mkk / tkk));
  tdg := case when ia then bdg else adg end;
  tBlk := case when ia then r.b_blk else r.a_blk end;
  dmg := round(110 * power(ratio, .75) * mul * (.85 + random() * .3));
  if random() < .18 or eff = 'crit' then crit := true; dmg := round(dmg * 1.6); end if;
  dmg := least(dmg, (ps ->> 'cap')::int);
  if tBlk is not null and tBlk > now() then
    cap := 230 * least(3, greatest(.4, tkk / mkk));
    if dmg <= cap then blocked := true; dmg := 0;
    else
      brk := true; dmg := round(dmg * .5);
      if ia then nBlkB := null; else nBlkA := null; end if;
    end if;
  end if;
  if tdg then
    dodged := true; dmg := 0; blocked := false;
    if ia then bdg := false; else adg := false; end if;
  end if;
  if ia then bhp := greatest(0, bhp - dmg); else ahp := greatest(0, ahp - dmg); end if;
  if eff = 'heal' then
    heal := hval;
    if ia then ahp := least(1000, ahp + heal); else bhp := least(1000, bhp + heal); end if;
  elsif eff = 'dodge' then
    if ia then adg := true; else bdg := true; end if;
  elsif eff = 'stun' and not dodged and not blocked and not brk then
    stun := true;
    if ia then nStuB := greatest(coalesce(nStuB, now()), now() + interval '2 seconds'); else nStuA := greatest(coalesce(nStuA, now()), now() + interval '2 seconds'); end if;
  end if;
  if ia then amp := least(100, amp + 10); acd := myCd; else bmp := least(100, bmp + 10); bcd := myCd; end if;

  update gf_duels set a_hp = ahp, b_hp = bhp, a_def = false, b_def = false,
         a_mp = amp, b_mp = bmp, a_cd = acd, b_cd = bcd, a_dodge = adg, b_dodge = bdg,
         a_blk = nBlkA, b_blk = nBlkB, a_stu = nStuA, b_stu = nStuB,
         a_at = case when ia then now() else a_at end, b_at = case when ia then b_at else now() end,
         turn = p_name,
         status = case when ahp <= 0 or bhp <= 0 then 'done' else 'active' end,
         winner = case when ahp <= 0 or bhp <= 0 then p_name else null end,
         log = log || jsonb_build_array(jsonb_build_object('by', p_name, 'act', 'sk', 'sk', p_sk, 'c', col, 'gd', 1,
               'dmg', dmg, 'crit', crit, 'heal', heal, 'blocked', blocked, 'brk', brk, 'dodged', dodged, 'stun', stun)),
         updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;
grant execute on function public.gf_duel_gold(text,text,bigint,text,text) to anon, authenticated;

-- 8) Update 105: Schild – bleibt an bis er zerbricht; starke Angriffe werden halbiert, dann zerbricht der Schild
create or replace function public.gf_duel_act(p_name text, p_pin text, p_id bigint, p_act text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare
  r gf_duels; ia boolean; ratio double precision; opp text; lg jsonb;
  dmg int := 0; crit boolean := false; heal int := 0; blocked boolean := false; brk boolean := false; dodged boolean := false; stun boolean := false;
  ahp int; bhp int; ask int; bsk int; ahe int; bhe int;
  amp int; bmp int; acd jsonb; bcd jsonb; adg boolean; bdg boolean;
  skid text := null; sk jsonb; mul double precision := 1; k text; myCd jsonb; tdg boolean;
  myAt timestamptz; oppAt timestamptz; myStu timestamptz; tBlk timestamptz; cap double precision; tkk double precision; mkk double precision;
  nBlkA timestamptz; nBlkB timestamptz; nStuA timestamptz; nStuB timestamptz;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  opp := case when ia then r.b else r.a end;
  myAt := case when ia then r.a_at else r.b_at end;
  oppAt := coalesce(case when ia then r.b_at else r.a_at end, r.updated_at);
  myStu := case when ia then r.a_stu else r.b_stu end;
  nBlkA := r.a_blk; nBlkB := r.b_blk; nStuA := r.a_stu; nStuB := r.b_stu;

  -- Schild halten / loslassen (kein Eintrag im Kampf-Log)
  if p_act in ('blk_on','blk_off') then
    if p_act = 'blk_on' then
      -- Schild bleibt an, bis er ausgeschaltet wird oder zerbricht (betäubt: nichts ändern)
      if myStu is null or myStu < now() then
        if ia then nBlkA := now() + interval '30 minutes'; else nBlkB := now() + interval '30 minutes'; end if;
      end if;
    else
      if ia then nBlkA := null; else nBlkB := null; end if;
    end if;
    update gf_duels set a_blk = nBlkA, b_blk = nBlkB where id = p_id returning * into r;
    return r;
  end if;

  if p_act = 'timeout' then
    if oppAt > now() - interval '60 seconds' then raise exception 'early'; end if;
    update gf_duels set status = 'done', winner = p_name,
           log = log || jsonb_build_object('by', p_name, 'act', 'timeout'), updated_at = now()
     where id = p_id returning * into r;
    return r;
  end if;

  if public.gf_duel_frozen(r, case when ia then 'a' else 'b' end) then raise exception 'frozen'; end if;
  if myStu is not null and myStu > now() then raise exception 'stunned'; end if;
  if myAt is not null and myAt > now() - interval '0.6 seconds' then raise exception 'slow'; end if;

  ahp := r.a_hp; bhp := r.b_hp; ask := r.a_sk; bsk := r.b_sk; ahe := r.a_he; bhe := r.b_he;
  amp := r.a_mp; bmp := r.b_mp; acd := r.a_cd; bcd := r.b_cd; adg := r.a_dodge; bdg := r.b_dodge;
  -- wer angreift, hält kein Schild
  if ia then nBlkA := null; else nBlkB := null; end if;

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
  elsif p_act in ('atk','skill') or skid is not null then
    if p_act = 'skill' then
      if (case when ia then ask else bsk end) <= 0 then raise exception 'none'; end if;
      if ia then ask := ask - 1; else bsk := bsk - 1; end if;
      mul := 1.9;
    end if;
    mkk := case when ia then r.a_kk else r.b_kk end;
    tkk := case when ia then r.b_kk else r.a_kk end;
    ratio := least(4, greatest(.25, mkk / tkk));
    tdg := case when ia then bdg else adg end;
    tBlk := case when ia then r.b_blk else r.a_blk end;
    if skid = 'absol' then
      dmg := greatest(100, round((case when ia then bhp else ahp end) * .3));
    else
      dmg := round(110 * power(ratio, .75) * mul * (.85 + random() * .3));
      if random() < .18 or (sk ->> 'e') = 'crit' then crit := true; dmg := round(dmg * 1.6); end if;
      dmg := least(dmg, 450);
    end if;
    -- Schild: Stärke-Vergleich
    if tBlk is not null and tBlk > now() then
      cap := 230 * least(3, greatest(.4, tkk / mkk));
      if dmg <= cap then
        blocked := true; dmg := 0;
      else
        -- starker Angriff: Schild schwächt ihn um die Hälfte ab und zerbricht
        brk := true; dmg := round(dmg * .5);
        if ia then nBlkB := null; else nBlkA := null; end if;
      end if;
    end if;
    if tdg then
      dodged := true; dmg := 0; blocked := false;
      if ia then bdg := false; else adg := false; end if;
    end if;
    if ia then bhp := greatest(0, bhp - dmg); else ahp := greatest(0, ahp - dmg); end if;
    if (sk ->> 'e') = 'heal' then
      heal := (sk ->> 'h')::int;
      if ia then ahp := least(1000, ahp + heal); else bhp := least(1000, bhp + heal); end if;
    elsif (sk ->> 'e') = 'dodge' then
      if ia then adg := true; else bdg := true; end if;
    elsif (sk ->> 'e') = 'mp' then
      if ia then amp := least(100, amp + 40); else bmp := least(100, bmp + 40); end if;
    elsif (sk ->> 'e') = 'stun' and not dodged and not blocked and not brk then
      stun := true;
      if ia then nStuB := greatest(coalesce(nStuB, now()), now() + interval '2 seconds'); else nStuA := greatest(coalesce(nStuA, now()), now() + interval '2 seconds'); end if;
    end if;
  else
    raise exception 'act';
  end if;

  if ia then amp := least(100, amp + 10); acd := myCd; else bmp := least(100, bmp + 10); bcd := myCd; end if;

  lg := jsonb_build_array(jsonb_build_object('by', p_name, 'act', case when skid is null then p_act else 'sk' end, 'sk', skid,
        'dmg', dmg, 'crit', crit, 'heal', heal, 'blocked', blocked, 'brk', brk, 'dodged', dodged, 'stun', stun));

  update gf_duels set a_hp = ahp, b_hp = bhp, a_sk = ask, b_sk = bsk, a_he = ahe, b_he = bhe, a_def = false, b_def = false,
         a_mp = amp, b_mp = bmp, a_cd = acd, b_cd = bcd, a_dodge = adg, b_dodge = bdg,
         a_blk = nBlkA, b_blk = nBlkB, a_stu = nStuA, b_stu = nStuB,
         a_at = case when ia then now() else a_at end, b_at = case when ia then b_at else now() end,
         turn = p_name,
         status = case when ahp <= 0 or bhp <= 0 then 'done' else 'active' end,
         winner = case when ahp <= 0 or bhp <= 0 then p_name else null end,
         log = log || lg,
         updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;
grant execute on function public.gf_duel_act(text,text,bigint,text) to anon, authenticated;

notify pgrst, 'reload schema';

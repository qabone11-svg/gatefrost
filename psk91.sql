-- GATEFROST Update 91: Persönliche Signatur-Skills in der Arena
-- Einmal komplett im Supabase SQL Editor ausführen (Run). Danach sp90.sql nicht nochmal nötig.
-- Der Server liest den Skill aus dem eigenen Spielstand und begrenzt die Stärke selbst (sehr stark = wie die stärksten Arena-Skills).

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
  if p_sk is null or p_sk !~ '^p91_[a-z0-9]+_[0-4]$' then raise exception 'act'; end if;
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
  cost := case when strong then 55 else 28 end;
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
      brk := true;
      if ia then nBlkB := null; nStuB := now() + interval '0.9 seconds'; else nBlkA := null; nStuA := now() + interval '0.9 seconds'; end if;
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
  elsif eff = 'stun' and not dodged and not blocked then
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

-- Zuschauer sehen den Namen und die Farbe des Signatur-Skills (erweitert gf_duel_watch aus sp90.sql)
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
              'stun', x.e->'stun', 'ia', x.e->'ia', 'bz', x.e->'bz', 'ph', x.e->'ph', 'nm', x.e->'nm', 'c', x.e->'c', 'pg', x.e->'pg') order by x.i), '[]'::jsonb)
            from jsonb_array_elements(r.log) with ordinality x(e, i) where x.i > ln - 30),
    'my', (select side from gf_spec where duel_id = p_id and nk = k))
    || public.gf_spec_info(p_id, p_rx);
end $f$;
grant execute on function public.gf_duel_watch(text,text,bigint,text,bigint) to anon, authenticated;
notify pgrst, 'reload schema';

-- GATEFROST Update 101: Absolute Sovereignty – kürzere Abklingzeit (20 s, ab Level 75 nur 10 s)
-- Einmal komplett im Supabase SQL Editor ausführen (Run). as100.sql muss schon gelaufen sein.
-- Der Server lässt den Skill frühestens alle 10 Sekunden zu; die 20 s für tiefere Level regelt das Spiel.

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
      a_blk = case when ia then a_blk else null end,
      b_blk = case when ia then null else b_blk end,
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
    pb := oblk is not null and oblk > now() and oblk0 is not null and oblk0 >= now() - interval '0.5 seconds';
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


notify pgrst, 'reload schema';

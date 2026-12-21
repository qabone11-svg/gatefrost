-- GATEFROST Update 99: Perfekter Block gegen den Schwerthieb von Absolute Sovereignty (Arena)
-- Einmal komplett im Supabase SQL Editor ausführen (Run). as87.sql und psk91.sql müssen schon gelaufen sein.

alter table public.gf_duels add column if not exists a_blk0 timestamptz;
alter table public.gf_duels add column if not exists b_blk0 timestamptz;

-- merkt sich, wann ein Spieler den Schild NEU aktiviert (nicht beim Gedrückthalten)
create or replace function public.gf_duel_blk0() returns trigger language plpgsql as $f$
begin
  if NEW.a_blk is not null and (OLD.a_blk is null or OLD.a_blk < now()) then NEW.a_blk0 := now(); end if;
  if NEW.b_blk is not null and (OLD.b_blk is null or OLD.b_blk < now()) then NEW.b_blk0 := now(); end if;
  return NEW;
end $f$;
drop trigger if exists gf_duel_blk0 on public.gf_duels;
create trigger gf_duel_blk0 before update on public.gf_duels for each row execute function public.gf_duel_blk0();

-- Absolute Sovereignty: Gegner 9,5 s eingefroren, Eisklingen, nach 10 s der Schwerthieb.
-- Perfekter Block (Schild höchstens 0,5 s vor dem Hieb aktiviert) schwächt den Hieb von 500 auf 150 Schaden.
create or replace function public.gf_duel_as(p_name text, p_pin text, p_secret text, p_id bigint, p_ph text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels; ia boolean; st timestamptz; lt timestamptz; ex boolean; ohp int; d int; nhp int; oblk timestamptz; oblk0 timestamptz; pb boolean := false;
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

  if p_ph = 'start' then
    if st is not null and st > now() - interval '30 seconds' then raise exception 'cooldown'; end if;
    update gf_duels set
      a_as  = case when ia then now() else a_as end,  b_as  = case when ia then b_as else now() end,
      a_ast = case when ia then now() else a_ast end, b_ast = case when ia then b_ast else now() end,
      a_asx = case when ia then false else a_asx end, b_asx = case when ia then b_asx else false end,
      a_stu = case when ia then a_stu else greatest(coalesce(a_stu, now()), now() + interval '9.5 seconds') end,
      b_stu = case when ia then greatest(coalesce(b_stu, now()), now() + interval '9.5 seconds') else b_stu end,
      a_blk = case when ia then a_blk else null end,
      b_blk = case when ia then null else b_blk end,
      log = log || jsonb_build_array(jsonb_build_object('by', p_name, 'act', 'as', 'ph', 'start', 'dmg', 0)),
      updated_at = now()
    where id = p_id returning * into r;
    return r;
  end if;

  if st is null or st < now() - interval '12 seconds' then raise exception 'inactive'; end if;
  if p_ph = 'blade' then
    if now() > st + interval '9.5 seconds' then raise exception 'inactive'; end if;
    if lt is not null and lt > now() - interval '0.8 seconds' then raise exception 'slow'; end if;
    d := least(ohp, 40);
  elsif p_ph = 'end' then
    if ex then raise exception 'done'; end if;
    if now() < st + interval '9.9 seconds' then raise exception 'early'; end if;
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
notify pgrst, 'reload schema';

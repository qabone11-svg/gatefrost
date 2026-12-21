-- GATEFROST Update 100: Absolute Sovereignty in der Arena – 6 Eiszapfen (zusammen 50% der HP) und sofort der Schwerthieb
-- Einmal komplett im Supabase SQL Editor ausführen (Run). as99.sql muss schon gelaufen sein.
alter table public.gf_duels add column if not exists a_ash int;
alter table public.gf_duels add column if not exists b_ash int;
alter table public.gf_duels add column if not exists a_asn int;
alter table public.gf_duels add column if not exists b_asn int;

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
    if st is not null and st > now() - interval '30 seconds' then raise exception 'cooldown'; end if;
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
notify pgrst, 'reload schema';

-- GATEFROST Arena-Update 6: Echtzeit-Duell (beide greifen gleichzeitig an) + Schild gedrückt halten
-- Einmal komplett im Supabase SQL Editor ausführen (Run). arena.sql bis arena5.sql müssen schon gelaufen sein.

alter table public.gf_duels add column if not exists a_at timestamptz;
alter table public.gf_duels add column if not exists b_at timestamptz;
alter table public.gf_duels add column if not exists a_blk timestamptz;
alter table public.gf_duels add column if not exists b_blk timestamptz;
alter table public.gf_duels add column if not exists a_stu timestamptz;
alter table public.gf_duels add column if not exists b_stu timestamptz;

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
    if p_act = 'blk_on' and (myStu is null or myStu < now()) then
      if ia then nBlkA := now() + interval '1.6 seconds'; else nBlkB := now() + interval '1.6 seconds'; end if;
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
        brk := true;
        if ia then nBlkB := null; nStuB := now() + interval '0.9 seconds'; else nBlkA := null; nStuA := now() + interval '0.9 seconds'; end if;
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
    elsif (sk ->> 'e') = 'stun' and not dodged and not blocked then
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

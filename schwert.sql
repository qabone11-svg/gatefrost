-- GATEFROST: 20 Schwert-Fähigkeiten auch in Arena und Gildenkampf
-- Einmal komplett im Supabase SQL Editor ausführen (Run). Enthält auch Iaidō – Augenblick (95%) für Arena und Gildenkampf.
-- Dämonische Skills auch in Arena und Gildenkampf
-- GATEFROST: Alle Spezial-Fähigkeiten auch in Arena und Gildenkampf
-- Einmal komplett im Supabase SQL Editor ausführen (Run). arena3.sql muss schon gelaufen sein.
create or replace function public.gf_duel_skills() returns jsonb language sql immutable as $$
select '{
 "frost":{"m":1.1,"c":10,"cd":0,"e":"dodge"},"klinge":{"m":1.5,"c":15,"cd":0},"riss":{"m":1.7,"c":25,"cd":0,"e":"crit"},
 "griff":{"m":1.6,"c":30,"cd":3,"e":"stun"},"tausch":{"m":1.4,"c":30,"cd":2,"e":"heal","h":150},"gnade":{"m":2.6,"c":45,"cd":3},
 "welt":{"m":3.2,"c":60,"cd":5,"e":"stun"},"absol":{"m":0,"c":70,"cd":6,"e":"absol"},
 "og_sturm":{"m":2.2,"c":25,"cd":3,"e":"crit"},"og_phoenix":{"m":2.0,"c":25,"cd":3,"e":"heal","h":300},"og_mond":{"m":2.2,"c":25,"cd":3,"e":"stun"},
 "og_donner":{"m":2.3,"c":25,"cd":3,"e":"stun"},"og_stern":{"m":2.5,"c":25,"cd":4},"og_blut":{"m":2.2,"c":25,"cd":3,"e":"heal","h":200},
 "og_geist":{"m":1.8,"c":25,"cd":3,"e":"dodge"},"og_drache":{"m":2.2,"c":25,"cd":3,"e":"mp"},"sysx":{"m":2.6,"c":50,"cd":5},"domaene":{"m":1.8,"c":45,"cd":4,"e":"stun"}
}'::jsonb || '{"s_mondklinge":{"m":3.6,"c":55,"cd":5,"e":"crit"},"s_tausendschnitt":{"m":2.59,"c":60,"cd":5},"s_himmelsschwert":{"m":3.6,"c":65,"cd":6,"e":"crit"},"s_schattenschwerter":{"m":3.18,"c":52,"cd":4,"e":"dodge"},"s_iaido":{"m":3.6,"c":58,"cd":6,"e":"crit"},"s_klingensturm":{"m":2.85,"c":50,"cd":4},"s_kreuzgericht":{"m":3.6,"c":56,"cd":6,"e":"stun"},"s_schwertregen":{"m":2.68,"c":54,"cd":5},"s_drachenstoss":{"m":3.6,"c":52,"cd":5,"e":"crit"},"s_weltenschnitt":{"m":3.6,"c":75,"cd":7,"e":"stun"},"s_doppelhieb":{"m":2.19,"c":18,"cd":2},"s_wirbelhieb":{"m":2.06,"c":22,"cd":2},"s_stichschlag":{"m":2.41,"c":16,"cd":2},"s_aufwaerts":{"m":2.52,"c":20,"cd":3,"e":"stun"},"s_klingenwelle":{"m":2.63,"c":24,"cd":3},"s_kreuzhieb":{"m":2.74,"c":26,"cd":3},"s_schnellschnitt":{"m":2.63,"c":20,"cd":3,"e":"dodge"},"s_dreifach":{"m":1.99,"c":22,"cd":2},"s_schildbrecher":{"m":2.74,"c":25,"cd":3},"s_klingentanz":{"m":1.79,"c":28,"cd":3}}'::jsonb || '{"d_spalter":{"m":3.6,"c":60,"cd":5,"e":"crit"},"d_schlund":{"m":3.6,"c":62,"cd":6,"e":"stun"},"d_legion":{"m":2.19,"c":58,"cd":5},"d_seelenernte":{"m":3.18,"c":55,"cd":5,"e":"heal","h":320},"d_teufelsauge":{"m":3.6,"c":60,"cd":6,"e":"stun"},"d_ketten":{"m":2.96,"c":54,"cd":5,"e":"stun"},"d_blutfluch":{"m":3.2,"c":56,"cd":5},"d_hoerner":{"m":2.32,"c":55,"cd":4,"e":"crit"},"d_schwingen":{"m":3.6,"c":58,"cd":5,"e":"crit"},"d_koenigsflamme":{"m":3.6,"c":64,"cd":6},"d_abgrundtor":{"m":3.18,"c":62,"cd":6},"d_nachtmahr":{"m":3.6,"c":60,"cd":6,"e":"stun"}}'::jsonb || '{"b_ozean":{"m":3.18,"c":50,"cd":4,"e":"stun"},"b_eisdrache":{"m":3.6,"c":55,"cd":5,"e":"stun"},"b_donnergott":{"m":2.26,"c":48,"cd":4,"e":"crit"},"b_sternenregen":{"m":1.76,"c":44,"cd":3},"b_zeitbruch":{"m":2.3,"c":60,"cd":6,"e":"stun"},"b_spiegelheer":{"m":2.06,"c":42,"cd":3,"e":"dodge"},"b_kristallsarg":{"m":3.6,"c":52,"cd":5,"e":"crit"},"b_nordlicht":{"m":2.08,"c":40,"cd":5,"e":"heal","h":400},"b_tiefsee":{"m":2.63,"c":46,"cd":4},"b_nullpunkt":{"m":2.74,"c":58,"cd":6,"e":"stun"},"b_seelenflamme":{"m":2.49,"c":45,"cd":4,"e":"heal","h":240},"b_himmelsspeer":{"m":3.6,"c":62,"cd":6,"e":"crit"},"b_zyklon":{"m":1.93,"c":42,"cd":3},"b_silbermond":{"m":2.96,"c":50,"cd":5,"e":"crit"},"b_weltende":{"m":3.6,"c":75,"cd":7,"e":"stun"}}'::jsonb || '{"x_stern":{"m":2.3,"c":30,"cd":3,"e":"crit"},"x_kette":{"m":1.86,"c":28,"cd":2},"x_sarg":{"m":1.86,"c":32,"cd":4,"e":"stun"},"x_gift":{"m":1.77,"c":24,"cd":3},"x_vamp":{"m":1.86,"c":26,"cd":3,"e":"heal","h":160},"x_zeit":{"m":1.53,"c":40,"cd":5,"e":"stun"},"x_meteor":{"m":2.74,"c":45,"cd":4},"x_klon":{"m":1.69,"c":30,"cd":3},"x_schild":{"m":1.42,"c":25,"cd":4,"e":"heal","h":300},"x_wirbel":{"m":1.6,"c":28,"cd":2},"x_ernte":{"m":1.86,"c":35,"cd":4},"x_zorn":{"m":2.06,"c":34,"cd":3},"x_mond":{"m":2.08,"c":22,"cd":2,"e":"crit"},"x_beben":{"m":2.08,"c":33,"cd":3},"x_phantom":{"m":1.86,"c":24,"cd":2,"e":"dodge"},"x_kristall":{"m":1.5,"c":30,"cd":2},"x_fluch":{"m":1.63,"c":26,"cd":4},"x_licht":{"m":2.3,"c":36,"cd":3,"e":"mp"},"x_opfer":{"m":2.96,"c":10,"cd":4},"x_nova":{"m":2.2,"c":34,"cd":3,"e":"stun"},"x_faust":{"m":2.08,"c":30,"cd":3,"e":"stun"},"x_loch":{"m":2.52,"c":50,"cd":5},"x_engel":{"m":1.31,"c":30,"cd":5,"e":"heal","h":400},"x_rudel":{"m":1.73,"c":28,"cd":3},"x_flamme":{"m":1.75,"c":32,"cd":4},"r_blutmond":{"m":3.18,"c":45,"cd":4,"e":"crit"},"r_hoellentor":{"m":2.92,"c":50,"cd":4},"r_karmesin":{"m":1.79,"c":42,"cd":3},"r_todeskuss":{"m":2.3,"c":40,"cd":5},"r_drachenseele":{"m":3.6,"c":55,"cd":5},"r_blutsiegel":{"m":2.08,"c":35,"cd":5,"e":"stun"},"r_inferno":{"m":2.92,"c":38,"cd":3,"e":"crit"},"r_racheengel":{"m":2.52,"c":48,"cd":5,"e":"crit"},"r_scharlach":{"m":1.86,"c":46,"cd":5,"e":"stun"},"r_vulkan":{"m":3.6,"c":52,"cd":5},"r_daemonenhand":{"m":2.3,"c":40,"cd":4,"e":"stun"},"r_blutregen":{"m":1.63,"c":36,"cd":3},"r_phoenixzorn":{"m":2.74,"c":50,"cd":5,"e":"heal","h":300},"r_schattenrot":{"m":1.86,"c":34,"cd":3,"e":"dodge"},"r_zerstoerer":{"m":3.6,"c":60,"cd":6},"r_blutpakt":{"m":3.6,"c":15,"cd":5,"e":"crit"},"r_kettenhoelle":{"m":2.02,"c":44,"cd":4,"e":"stun"},"r_herzbrecher":{"m":2.74,"c":42,"cd":4,"e":"crit"},"r_feuerwand":{"m":2.06,"c":38,"cd":4},"r_rubinlanze":{"m":2.63,"c":32,"cd":3,"e":"crit"},"r_zeitblut":{"m":1.86,"c":55,"cd":6,"e":"stun"},"r_wolfsblut":{"m":1.93,"c":40,"cd":3,"e":"heal","h":120},"r_magmafaust":{"m":2.77,"c":36,"cd":3,"e":"stun"},"r_rotekrone":{"m":2.3,"c":45,"cd":5,"e":"heal","h":200},"r_apokalypse":{"m":3.6,"c":70,"cd":7,"e":"stun"},"sss":{"m":3.6,"c":80,"cd":5,"e":"stun"}}'::jsonb
$$;
notify pgrst, 'reload schema';

-- Owner-Skills im Gildenkampf: Ein-Schlag-Tod (oh) und Blitz-Tanz (bz)
create or replace function public.gf_gw_owner(p_name text, p_pin text, p_secret text, p_id bigint, p_act text, p_to text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_gvg; me jsonb; tg jsonb; tk text; d int; alive int; ev jsonb;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  if k <> 'ayo' or not coalesce(gf_owner_check(p_secret), false) then raise exception 'owner'; end if;
  select * into r from gf_gvg where id = p_id for update;
  if r.id is null or r.status <> 'active' or r.ends < now() then raise exception 'over'; end if;
  me := r.parts -> k; if me is null then raise exception 'join'; end if;
  tk := p_to;
  if tk is null or not (r.parts ? tk) or (r.parts->tk->>'t') = (me->>'t') or (r.parts->tk->>'hp')::int <= 0 then
    select e.k into tk from jsonb_each(r.parts) e(k, v) where v->>'t' <> me->>'t' and (v->>'hp')::int > 0 order by (v->>'hp')::int desc limit 1;
  end if;
  if tk is null then raise exception 'notarget'; end if;
  tg := r.parts -> tk;
  d := case when p_act = 'oh' then (tg->>'hp')::int when p_act = 'ia' then greatest(1, ceil((tg->>'hp')::int * 0.95)) else ceil((tg->>'hp')::int / 2.0) end;
  tg := jsonb_set(tg, '{hp}', to_jsonb(greatest(0, (tg->>'hp')::int - d)));
  r.parts := jsonb_set(r.parts, array[tk], tg);
  ev := jsonb_build_object('s', r.seq + 1, 'by', k, 'bn', me->>'n', 'bt', me->>'t', 'to', tk, 'tn', tg->>'n', 'act', 'atk',
        case when p_act = 'oh' then 'oh' when p_act = 'ia' then 'ia' else 'bz' end, true, 'dmg', d, 'crit', true, 'blocked', false, 'brk', false, 'ko', (tg->>'hp')::int <= 0);
  select count(*) into alive from jsonb_each(r.parts) e(x, v) where v->>'t' <> me->>'t' and (v->>'hp')::int > 0;
  update gf_gvg set parts = r.parts, seq = r.seq + 1,
     pa = pa + case when me->>'t' = 'a' and (tg->>'hp')::int <= 0 then 1 else 0 end,
     pb = pb + case when me->>'t' = 'b' and (tg->>'hp')::int <= 0 then 1 else 0 end,
     log = (select coalesce(jsonb_agg(e order by (e->>'s')::int), '[]'::jsonb) from (
              select e from jsonb_array_elements(r.log || jsonb_build_array(ev)) e order by (e->>'s')::int desc limit 40) x),
     status = case when alive = 0 then 'done' else status end,
     winner = case when alive = 0 then (case when me->>'t' = 'a' then ga else gb end) else winner end,
     ends = case when alive = 0 then now() else ends end
   where id = p_id;
  return public.gf_gw_get(p_name, p_pin, p_id);
end $f$;
grant execute on function public.gf_gw_owner(text,text,text,bigint,text,text) to anon, authenticated;
notify pgrst, 'reload schema';

-- Owner-Technik Iaidō – Augenblick in der Arena: nimmt immer 95% der aktuellen HP
create or replace function public.gf_duel_iaido(p_name text, p_pin text, p_secret text, p_id bigint)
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
  d := greatest(1, ceil(ohp * 0.95));
  nhp := greatest(0, ohp - d);
  update gf_duels set
     a_hp = case when ia then a_hp else nhp end,
     b_hp = case when ia then nhp else b_hp end,
     a_at = case when ia then now() else a_at end, b_at = case when ia then b_at else now() end,
     status = case when nhp <= 0 then 'done' else 'active' end,
     winner = case when nhp <= 0 then p_name else null end,
     log = log || jsonb_build_object('by', p_name, 'act', 'atk', 'sk', 's_iaido', 'ia', true, 'dmg', d, 'crit', true,
                                     'heal', 0, 'blocked', false, 'dodged', false, 'stun', false),
     updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;
grant execute on function public.gf_duel_iaido(text,text,text,bigint) to anon, authenticated;
notify pgrst, 'reload schema';

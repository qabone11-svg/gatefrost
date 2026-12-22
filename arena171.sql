-- GATEFROST Arena-Update 171: Duell-Skills reparieren + Ausweichen
-- Einmal komplett im SQL-Editor vom ECHTEN Supabase-Projekt "gatefrost" ausführen (Run). Mehrfach ausführen schadet nicht.
-- Ersetzt arena170.sql. Bitte danach KEINE alte arena_fix.sql mehr ausführen (die konnte die Skill-Liste kaputt machen).

-- ===== 1) Ausweichen-Knopf im Live-Duell =====
alter table public.gf_duels add column if not exists a_dgt timestamptz;
alter table public.gf_duels add column if not exists b_dgt timestamptz;
alter table public.gf_duels add column if not exists a_dgx boolean not null default false;
alter table public.gf_duels add column if not exists b_dgx boolean not null default false;

-- p_on: true = ausweichen (gilt für den nächsten Angriff), false = Zeitfenster vorbei, null = nur nachfragen, ob es die Funktion gibt
create or replace function public.gf_duel_dodge(p_name text, p_pin text, p_id bigint, p_on boolean)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels; ia boolean; stu timestamptz; last timestamptz; has boolean;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  if p_on is null then return r; end if;

  if p_on then
    stu  := case when ia then r.a_stu else r.b_stu end;
    last := case when ia then r.a_dgt else r.b_dgt end;
    has  := case when ia then r.a_dodge else r.b_dodge end;
    if public.gf_duel_frozen(r, case when ia then 'a' else 'b' end) then raise exception 'frozen'; end if;
    if stu is not null and stu > now() then raise exception 'stunned'; end if;
    if last is not null and last > now() - interval '3.5 seconds' then raise exception 'cooldown'; end if;
    -- Ein Ausweichen aus einem Skill bleibt bestehen und wird vom Knopf nicht verbraucht (has = true)
    if ia then
      update gf_duels set a_dodge = true, a_dgx = not coalesce(has, false), a_dgt = now(), a_blk = null where id = p_id returning * into r;
    else
      update gf_duels set b_dodge = true, b_dgx = not coalesce(has, false), b_dgt = now(), b_blk = null where id = p_id returning * into r;
    end if;
  elsif ia and r.a_dgx then
    update gf_duels set a_dodge = false, a_dgx = false where id = p_id returning * into r;
  elsif not ia and r.b_dgx then
    update gf_duels set b_dodge = false, b_dgx = false where id = p_id returning * into r;
  end if;
  return r;
end $$;

grant execute on function public.gf_duel_dodge(text,text,bigint,boolean) to anon, authenticated;

-- ===== 2) Skill-Liste für Duell und Gildenkampf: eine einzige vollständige Liste =====
-- Bisher war die Liste über mehrere Funktionen verkettet (Grundliste -> 50 neue Skills -> Owner-Skills -> 25 Geschenk-Skills).
-- Fehlte ein Glied, lehnte der Server diese Skills ab. Wurde eine alte Datei nochmal ausgeführt, rief sich die Kette endlos selbst auf
-- und kein Skill ging mehr. Jetzt steht alles in einer Funktion, die von keiner anderen abhängt.
do $do$
declare
  old jsonb := '{}'::jsonb; neu jsonb;
  mine jsonb := '{"absol":{"c":35,"cd":6,"e":"absol","m":0},"b_donnergott":{"c":24,"cd":4,"e":"crit","m":2.26},"b_eisdrache":{"c":28,"cd":5,"e":"stun","m":3.6},"b_himmelsspeer":{"c":31,"cd":6,"e":"crit","m":3.6},"b_kristallsarg":{"c":26,"cd":5,"e":"crit","m":3.6},"b_nordlicht":{"c":20,"cd":5,"e":"heal","h":400,"m":2.08},"b_nullpunkt":{"c":29,"cd":6,"e":"stun","m":2.74},"b_ozean":{"c":25,"cd":4,"e":"stun","m":3.18},"b_seelenflamme":{"c":23,"cd":4,"e":"heal","h":240,"m":2.49},"b_silbermond":{"c":25,"cd":5,"e":"crit","m":2.96},"b_spiegelheer":{"c":21,"cd":3,"e":"dodge","m":2.06},"b_sternenregen":{"c":22,"cd":3,"m":1.76},"b_tiefsee":{"c":23,"cd":4,"m":2.63},"b_weltende":{"c":38,"cd":7,"e":"stun","m":3.6},"b_zeitbruch":{"c":30,"cd":6,"e":"stun","m":2.3},"b_zyklon":{"c":21,"cd":3,"m":1.93},"d_abgrundtor":{"c":31,"cd":6,"m":3.18},"d_blutfluch":{"c":28,"cd":5,"m":3.2},"d_hoerner":{"c":28,"cd":4,"e":"crit","m":2.32},"d_ketten":{"c":27,"cd":5,"e":"stun","m":2.96},"d_koenigsflamme":{"c":32,"cd":6,"m":3.6},"d_legion":{"c":29,"cd":5,"m":2.19},"d_nachtmahr":{"c":30,"cd":6,"e":"stun","m":3.6},"d_schlund":{"c":31,"cd":6,"e":"stun","m":3.6},"d_schwingen":{"c":29,"cd":5,"e":"crit","m":3.6},"d_seelenernte":{"c":28,"cd":5,"e":"heal","h":320,"m":3.18},"d_spalter":{"c":30,"cd":5,"e":"crit","m":3.6},"d_teufelsauge":{"c":30,"cd":6,"e":"stun","m":3.6},"domaene":{"c":23,"cd":4,"e":"stun","m":1.8},"frost":{"c":8,"cd":0,"e":"dodge","m":1.1},"gnade":{"c":23,"cd":3,"m":2.6},"griff":{"c":15,"cd":3,"e":"stun","m":1.6},"klinge":{"c":8,"cd":0,"m":1.5},"ms_azur_klinge":{"c":12,"cd":0,"m":1.5,"x":20},"ms_azur_leviathan":{"c":45,"cd":5,"m":3.8,"x":250},"ms_azur_strudel":{"c":20,"cd":2,"m":2.3,"x":50},"ms_azur_tiefe":{"c":45,"cd":5,"e":"stun","m":2.66,"x":250},"ms_azur_welle":{"c":30,"cd":3,"m":3,"x":100},"ms_blitz_donnerzorn":{"c":45,"cd":5,"e":"stun","m":3.8,"x":250},"ms_blitz_goetterschnelle":{"c":45,"cd":5,"e":"dodge","h":200,"m":2.28,"x":250},"ms_blitz_gott":{"c":30,"cd":3,"e":"dodge","h":200,"m":1.8,"x":100},"ms_blitz_keil":{"c":12,"cd":0,"e":"stun","m":1.5,"x":20},"ms_blitz_kette":{"c":20,"cd":2,"m":2.3,"x":50},"ms_eis_kerker":{"c":20,"cd":2,"e":"stun","m":2.3,"x":50},"ms_eis_monarch":{"c":45,"cd":5,"e":"mp","h":200,"m":2.28,"x":250},"ms_eis_null":{"c":30,"cd":3,"e":"stun","m":3,"x":100},"ms_eis_pfeil":{"c":12,"cd":0,"m":1.5,"x":20},"ms_eis_winter":{"c":45,"cd":5,"e":"stun","m":2.66,"x":250},"ms_erde_faust":{"c":12,"cd":0,"m":1.5,"x":20},"ms_erde_titan":{"c":30,"cd":3,"e":"mp","h":200,"m":1.8,"x":100},"ms_erde_urtitan":{"c":45,"cd":5,"m":3.8,"x":250},"ms_erde_waechter":{"c":20,"cd":2,"m":2.3,"x":50},"ms_erde_weltbrecher":{"c":45,"cd":5,"m":3.8,"x":250},"ms_feuer_ball":{"c":12,"cd":0,"m":1.5,"x":20},"ms_feuer_drache":{"c":20,"cd":2,"m":2.3,"x":50},"ms_feuer_meteor":{"c":30,"cd":3,"m":3,"x":100},"ms_feuer_phoenix":{"c":45,"cd":5,"e":"heal","h":250,"m":3.8,"x":250},"ms_feuer_schwarzsonne":{"c":45,"cd":5,"m":3.8,"x":250},"ms_gewitter_kaiser":{"c":45,"cd":5,"e":"dodge","h":200,"m":2.28,"x":250},"ms_gewitter_katastrophe":{"c":45,"cd":5,"m":3.8,"x":250},"ms_gewitter_klingen":{"c":20,"cd":2,"m":2.3,"x":50},"ms_gewitter_schnitt":{"c":12,"cd":0,"e":"crit","m":1.5,"x":20},"ms_gewitter_tornado":{"c":30,"cd":3,"m":3,"x":100},"ms_gx_azur_blase":{"c":38,"cd":4,"e":"stun","m":3.4,"x":150},"ms_gx_blitz_plasma":{"c":38,"cd":4,"e":"stun","m":3.4,"x":150},"ms_gx_feuer_drachenseele":{"c":38,"cd":4,"e":"mp","h":200,"m":2,"x":150},"ms_gx_feuer_lava":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_gift_nebel":{"c":38,"cd":4,"e":"stun","m":2.4,"x":150},"ms_gx_klang_welle":{"c":38,"cd":4,"e":"stun","m":3.4,"x":150},"ms_gx_kristall_lanze":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_kristall_spiegel":{"c":38,"cd":4,"e":"dodge","m":1.7,"x":150},"ms_gx_licht_hymne":{"c":38,"cd":4,"e":"heal","h":220,"m":0,"x":150},"ms_gx_licht_polarlicht":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_licht_regenbogen":{"c":38,"cd":4,"e":"heal","h":150,"m":3.4,"x":150},"ms_gx_metall_ketten":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_mond_meer":{"c":38,"cd":4,"e":"stun","m":2.4,"x":150},"ms_gx_mond_sichel":{"c":38,"cd":4,"e":"crit","m":3.4,"x":150},"ms_gx_natur_baumgeist":{"c":38,"cd":4,"e":"heal","h":150,"m":2.6,"x":150},"ms_gx_natur_ranken":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_sand_sturm":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_schatten_zwilling":{"c":38,"cd":4,"e":"dodge","m":1.7,"x":150},"ms_gx_seele_flamme":{"c":38,"cd":4,"e":"heal","h":150,"m":3.4,"x":150},"ms_gx_stern_regen":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_stern_tor":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_stern_wolf":{"c":38,"cd":4,"e":"heal","h":150,"m":2.6,"x":150},"ms_gx_wind_federn":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_zeit_klinge":{"c":38,"cd":4,"m":3.4,"x":150},"ms_gx_zeit_stopp":{"c":38,"cd":4,"e":"stun","m":2.4,"x":150},"ms_klinge_armee":{"c":30,"cd":3,"m":3,"x":100},"ms_klinge_dimension":{"c":30,"cd":3,"m":3,"x":100},"ms_klinge_domaene":{"c":45,"cd":5,"m":3.8,"x":250},"ms_klinge_hieb":{"c":12,"cd":0,"e":"crit","m":1.5,"x":20},"ms_klinge_konter":{"c":20,"cd":2,"e":"dodge","m":1.15,"x":50},"ms_klinge_realitaet":{"c":45,"cd":5,"m":3.8,"x":250},"ms_klinge_schritt":{"c":12,"cd":0,"m":1.5,"x":20},"ms_klinge_souveraen":{"c":45,"cd":5,"e":"mp","h":200,"m":2.28,"x":250},"ms_klinge_tausend":{"c":20,"cd":2,"m":2.3,"x":50},"ms_klinge_vorwarnung":{"c":45,"cd":5,"e":"crit","m":3.8,"x":250},"ms_licht_aufstieg":{"c":45,"cd":5,"e":"heal","h":200,"m":2.28,"x":250},"ms_licht_barriere":{"c":20,"cd":2,"e":"dodge","m":1.15,"x":50},"ms_licht_himmelsurteil":{"c":45,"cd":5,"m":3.8,"x":250},"ms_licht_puls":{"c":12,"cd":0,"e":"heal","h":150,"m":0,"x":20},"ms_licht_urteil":{"c":30,"cd":3,"m":3,"x":100},"ms_ow_eis_gatefrost":{"c":40,"cd":4,"e":"stun","m":4.6,"x":100},"ms_ow_klinge_kagame":{"c":40,"cd":4,"e":"crit","m":4.6,"x":100},"ms_schatten_henker":{"c":20,"cd":2,"m":2.3,"x":50},"ms_schatten_kaiser":{"c":45,"cd":5,"e":"mp","h":200,"m":2.28,"x":250},"ms_schatten_klaue":{"c":12,"cd":0,"m":1.5,"x":20},"ms_schatten_legion":{"c":30,"cd":3,"m":3,"x":100},"ms_schatten_singularitaet":{"c":45,"cd":5,"m":3.8,"x":250},"og_blut":{"c":13,"cd":3,"e":"heal","h":200,"m":2.2},"og_donner":{"c":13,"cd":3,"e":"stun","m":2.3},"og_drache":{"c":13,"cd":3,"e":"mp","m":2.2},"og_geist":{"c":13,"cd":3,"e":"dodge","m":1.8},"og_mond":{"c":13,"cd":3,"e":"stun","m":2.2},"og_phoenix":{"c":13,"cd":3,"e":"heal","h":300,"m":2.0},"og_stern":{"c":13,"cd":4,"m":2.5},"og_sturm":{"c":13,"cd":3,"e":"crit","m":2.2},"r_apokalypse":{"c":35,"cd":7,"e":"stun","m":3.6},"r_blutmond":{"c":23,"cd":4,"e":"crit","m":3.18},"r_blutpakt":{"c":8,"cd":5,"e":"crit","m":3.6},"r_blutregen":{"c":18,"cd":3,"m":1.63},"r_blutsiegel":{"c":18,"cd":5,"e":"stun","m":2.08},"r_daemonenhand":{"c":20,"cd":4,"e":"stun","m":2.3},"r_drachenseele":{"c":28,"cd":5,"m":3.6},"r_feuerwand":{"c":19,"cd":4,"m":2.06},"r_herzbrecher":{"c":21,"cd":4,"e":"crit","m":2.74},"r_hoellentor":{"c":25,"cd":4,"m":2.92},"r_inferno":{"c":19,"cd":3,"e":"crit","m":2.92},"r_karmesin":{"c":21,"cd":3,"m":1.79},"r_kettenhoelle":{"c":22,"cd":4,"e":"stun","m":2.02},"r_magmafaust":{"c":18,"cd":3,"e":"stun","m":2.77},"r_phoenixzorn":{"c":25,"cd":5,"e":"heal","h":300,"m":2.74},"r_racheengel":{"c":24,"cd":5,"e":"crit","m":2.52},"r_rotekrone":{"c":23,"cd":5,"e":"heal","h":200,"m":2.3},"r_rubinlanze":{"c":16,"cd":3,"e":"crit","m":2.63},"r_scharlach":{"c":23,"cd":5,"e":"stun","m":1.86},"r_schattenrot":{"c":17,"cd":3,"e":"dodge","m":1.86},"r_todeskuss":{"c":20,"cd":5,"m":2.3},"r_vulkan":{"c":26,"cd":5,"m":3.6},"r_wolfsblut":{"c":20,"cd":3,"e":"heal","h":120,"m":1.93},"r_zeitblut":{"c":28,"cd":6,"e":"stun","m":1.86},"r_zerstoerer":{"c":30,"cd":6,"m":3.6},"riss":{"c":13,"cd":0,"e":"crit","m":1.7},"s_aufwaerts":{"c":10,"cd":3,"e":"stun","m":2.52},"s_doppelhieb":{"c":9,"cd":2,"m":2.19},"s_drachenstoss":{"c":26,"cd":5,"e":"crit","m":3.6},"s_dreifach":{"c":11,"cd":2,"m":1.99},"s_himmelsschwert":{"c":33,"cd":6,"e":"crit","m":3.6},"s_iaido":{"c":29,"cd":6,"e":"crit","m":3.6},"s_klingensturm":{"c":25,"cd":4,"m":2.85},"s_klingentanz":{"c":14,"cd":3,"m":1.79},"s_klingenwelle":{"c":12,"cd":3,"m":2.63},"s_kreuzgericht":{"c":28,"cd":6,"e":"stun","m":3.6},"s_kreuzhieb":{"c":13,"cd":3,"m":2.74},"s_mondklinge":{"c":28,"cd":5,"e":"crit","m":3.6},"s_schattenschwerter":{"c":26,"cd":4,"e":"dodge","m":3.18},"s_schildbrecher":{"c":13,"cd":3,"m":2.74},"s_schnellschnitt":{"c":10,"cd":3,"e":"dodge","m":2.63},"s_schwertregen":{"c":27,"cd":5,"m":2.68},"s_stichschlag":{"c":8,"cd":2,"m":2.41},"s_tausendschnitt":{"c":30,"cd":5,"m":2.59},"s_weltenschnitt":{"c":38,"cd":7,"e":"stun","m":3.6},"s_wirbelhieb":{"c":11,"cd":2,"m":2.06},"sss":{"c":40,"cd":5,"e":"stun","m":3.6},"sysx":{"c":25,"cd":5,"m":2.6},"tausch":{"c":15,"cd":2,"e":"heal","h":150,"m":1.4},"v_aufstieg":{"c":30,"cd":5,"e":"heal","h":220,"m":4.0},"v_befehl":{"c":33,"cd":3,"e":"stun","m":4.0},"v_blitzgericht":{"c":37,"cd":3,"e":"crit","m":4.0},"v_blutmond":{"c":31,"cd":3,"e":"heal","h":220,"m":4.0},"v_drachenzahn":{"c":25,"cd":3,"e":"heal","h":220,"m":4.0},"v_dunkelkombo":{"c":27,"cd":4,"e":"crit","m":4.0},"v_eisprisma":{"c":27,"cd":5,"e":"stun","m":4.0},"v_engel":{"c":33,"cd":5,"e":"heal","h":220,"m":4.0},"v_erdbeben":{"c":42,"cd":3,"e":"crit","m":4.0},"v_feuerwelle":{"c":38,"cd":5,"e":"crit","m":4.0},"v_flammenhand":{"c":32,"cd":5,"e":"stun","m":4.0},"v_fluch":{"c":35,"cd":4,"e":"crit","m":4.0},"v_geisterschnitte":{"c":26,"cd":3,"m":4.0},"v_heerruf":{"c":28,"cd":4,"e":"stun","m":4.0},"v_henker":{"c":36,"cd":4,"e":"crit","m":4.0},"v_himmelssturz":{"c":28,"cd":4,"e":"stun","m":4.0},"v_himmelstor":{"c":42,"cd":3,"e":"stun","m":4.0},"v_kettenblitz":{"c":29,"cd":4,"e":"stun","m":4.0},"v_klone":{"c":34,"cd":4,"e":"stun","m":4.0},"v_kometenschlag":{"c":39,"cd":5,"e":"stun","m":4.0},"v_kreuzigung":{"c":33,"cd":3,"e":"dodge","m":4.0},"v_kronenspalter":{"c":38,"cd":5,"e":"dodge","m":4.0},"v_lanze":{"c":36,"cd":4,"e":"crit","m":4.0},"v_leerenstich":{"c":24,"cd":3,"e":"crit","m":4.0},"v_meteor":{"c":33,"cd":5,"e":"dodge","m":4.0},"v_mondtod":{"c":36,"cd":4,"e":"crit","m":4.0},"v_nachtsichel":{"c":24,"cd":3,"e":"crit","m":4.0},"v_nebel":{"c":40,"cd":4,"e":"crit","m":4.0},"v_nova":{"c":26,"cd":3,"e":"stun","m":4.0},"v_orkan":{"c":34,"cd":3,"e":"crit","m":4.0},"v_pfeilregen":{"c":36,"cd":3,"e":"crit","m":4.0},"v_phantom":{"c":40,"cd":4,"e":"dodge","m":4.0},"v_phantomtanz":{"c":35,"cd":4,"m":4.0},"v_raserei":{"c":39,"cd":5,"e":"crit","m":4.0},"v_richter":{"c":25,"cd":3,"e":"crit","m":4.0},"v_schild":{"c":29,"cd":4,"e":"crit","m":4.0},"v_schwarzloch":{"c":30,"cd":4,"e":"heal","h":220,"m":4.0},"v_seelenfeuer":{"c":28,"cd":5,"e":"heal","h":220,"m":4.0},"v_seelenschnitt":{"c":30,"cd":5,"e":"crit","m":4.0},"v_sense":{"c":27,"cd":5,"e":"crit","m":4.0},"v_sichelnacht":{"c":31,"cd":5,"e":"crit","m":4.0},"v_spiegelklingen":{"c":30,"cd":5,"m":4.0},"v_sternbrecher":{"c":32,"cd":3,"e":"stun","m":4.0},"v_sternflut":{"c":40,"cd":4,"e":"stun","m":4.0},"v_supernova":{"c":30,"cd":3,"e":"stun","m":4.0},"v_tornado":{"c":38,"cd":5,"e":"stun","m":4.0},"v_violettsturm":{"c":27,"cd":4,"e":"crit","m":4.0},"v_wirbel":{"c":38,"cd":5,"e":"crit","m":4.0},"v_wolfsrudel":{"c":36,"cd":3,"e":"stun","m":4.0},"v_zeitriss":{"c":31,"cd":3,"e":"stun","m":4.0},"welt":{"c":30,"cd":5,"e":"stun","m":3.2},"x_beben":{"c":17,"cd":3,"m":2.08},"x_engel":{"c":15,"cd":5,"e":"heal","h":400,"m":1.31},"x_ernte":{"c":18,"cd":4,"m":1.86},"x_faust":{"c":15,"cd":3,"e":"stun","m":2.08},"x_flamme":{"c":16,"cd":4,"m":1.75},"x_fluch":{"c":13,"cd":4,"m":1.63},"x_gift":{"c":12,"cd":3,"m":1.77},"x_kette":{"c":14,"cd":2,"m":1.86},"x_klon":{"c":15,"cd":3,"m":1.69},"x_kristall":{"c":15,"cd":2,"m":1.5},"x_licht":{"c":18,"cd":3,"e":"mp","m":2.3},"x_loch":{"c":25,"cd":5,"m":2.52},"x_meteor":{"c":23,"cd":4,"m":2.74},"x_mond":{"c":11,"cd":2,"e":"crit","m":2.08},"x_nova":{"c":17,"cd":3,"e":"stun","m":2.2},"x_opfer":{"c":8,"cd":4,"m":2.96},"x_phantom":{"c":12,"cd":2,"e":"dodge","m":1.86},"x_rudel":{"c":14,"cd":3,"m":1.73},"x_sarg":{"c":16,"cd":4,"e":"stun","m":1.86},"x_schild":{"c":13,"cd":4,"e":"heal","h":300,"m":1.42},"x_stern":{"c":15,"cd":3,"e":"crit","m":2.3},"x_vamp":{"c":13,"cd":3,"e":"heal","h":160,"m":1.86},"x_wirbel":{"c":14,"cd":2,"m":1.6},"x_zeit":{"c":20,"cd":5,"e":"stun","m":1.53},"x_zorn":{"c":17,"cd":3,"m":2.06}}'::jsonb;
begin
  begin
    old := coalesce(public.gf_duel_skills(), '{}'::jsonb);   -- was der Server bisher kennt, bleibt erhalten
  exception when others then
    old := '{}'::jsonb;                                      -- Kette kaputt oder Funktion fehlt: nur die neue Liste
  end;
  neu := old || mine;
  execute 'create or replace function public.gf_duel_skills() returns jsonb language sql stable as '
       || quote_literal('select ' || quote_literal(neu::text) || '::jsonb');
end $do$;
grant execute on function public.gf_duel_skills() to anon, authenticated;

-- ===== 3) Owner-Skills darf im Duell nur der Owner benutzen (wie owner147.sql) =====
do $$
begin
  if to_regprocedure('public.gf_duel_has_skill_pre147(text,text,text)') is null then
    alter function public.gf_duel_has_skill(text,text,text) rename to gf_duel_has_skill_pre147;
  end if;
end $$;
create or replace function public.gf_duel_has_skill(p_name text, p_pin text, p_sk text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_sk like 'ms\_ow\_%' and lower(trim(coalesce(p_name, ''))) <> 'ayo' then return false; end if;
  if p_sk like 'g\_%' then return false; end if;
  return public.gf_duel_has_skill_pre147(p_name, p_pin, p_sk);
end $$;
revoke execute on function public.gf_duel_has_skill(text,text,text) from anon, authenticated, public;
revoke execute on function public.gf_duel_has_skill_pre147(text,text,text) from anon, authenticated, public;

-- ===== 4) Schaden steigt mit dem Skill-Level (wie skills146.sql; wird nur nachgetragen, falls es fehlt) =====
create or replace function public.gf_ms_lvl(p_name text, p_pin text, p_sk text)
returns int language plpgsql security definer set search_path to 'public' as $$
declare t text; j jsonb; l int;
begin
  t := public.gf_load(p_name, p_pin)::text;
  begin
    j := t::jsonb;
    if jsonb_typeof(j) = 'string' then j := (j #>> '{}')::jsonb; end if;
  exception when others then return 1;
  end;
  l := coalesce((j -> 'ms146' -> 'lv' ->> p_sk)::int, 1);
  return greatest(1, least(250, l));
exception when others then return 1;
end $$;
revoke all on function public.gf_ms_lvl(text, text, text) from public, anon, authenticated;

do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('gf_ms_lvl' in d) > 0 then return; end if;
  if position('mul := (sk ->> ''m'')::double precision;' in d) = 0 then
    raise notice 'gf_duel_act: Stelle für Skill-Level nicht gefunden – übersprungen';
    return;
  end if;
  n := replace(d, 'mul := (sk ->> ''m'')::double precision;',
    'mul := (sk ->> ''m'')::double precision;
    if skid like ''ms\_%'' then
      mul := mul * (1 + 2 * (least(coalesce((sk ->> ''x'')::int, 20), public.gf_ms_lvl(p_name, p_pin, skid)) - 1)::double precision / greatest(1, coalesce((sk ->> ''x'')::int, 20) - 1));
    end if;');
  n := replace(n, 'now() + interval ''2 seconds''', 'now() + (case when skid like ''ms\_%'' then interval ''1200 milliseconds'' else interval ''2 seconds'' end)');
  execute n;
exception when others then
  raise notice 'Skill-Level im Duell nicht nachgetragen: %', sqlerrm;
end $$;

notify pgrst, 'reload schema';

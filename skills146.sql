-- ===== Gatefrost Update 146: Skill-Meisterschaft – neue Fähigkeiten im PvP-Duell =====
-- Einmal im SQL-Editor von Supabase ausführen (mehrfach ausführen schadet nicht).

-- 1) Skill-Level aus dem eigenen Spielstand lesen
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

-- 2) Die 50 neuen Fähigkeiten in die Duell-Skillliste aufnehmen
do $$
begin
  if to_regprocedure('public.gf_duel_skills_pre146()') is null then
    alter function public.gf_duel_skills() rename to gf_duel_skills_pre146;
  end if;
end $$;
create or replace function public.gf_duel_skills()
returns jsonb language sql stable as $$
  select public.gf_duel_skills_pre146() || '{"ms_feuer_ball":{"m":1.5,"c":12,"cd":0,"x":20},"ms_azur_klinge":{"m":1.5,"c":12,"cd":0,"x":20},"ms_eis_pfeil":{"m":1.5,"c":12,"cd":0,"x":20},"ms_gewitter_schnitt":{"m":1.5,"c":12,"cd":0,"x":20,"e":"crit"},"ms_erde_faust":{"m":1.5,"c":12,"cd":0,"x":20},"ms_schatten_klaue":{"m":1.5,"c":12,"cd":0,"x":20},"ms_licht_puls":{"m":0,"c":12,"cd":0,"x":20,"e":"heal","h":150},"ms_blitz_keil":{"m":1.5,"c":12,"cd":0,"x":20,"e":"stun"},"ms_klinge_hieb":{"m":1.5,"c":12,"cd":0,"x":20,"e":"crit"},"ms_klinge_schritt":{"m":1.5,"c":12,"cd":0,"x":20},"ms_feuer_drache":{"m":2.3,"c":20,"cd":2,"x":50},"ms_azur_strudel":{"m":2.3,"c":20,"cd":2,"x":50},"ms_eis_kerker":{"m":2.3,"c":20,"cd":2,"x":50,"e":"stun"},"ms_gewitter_klingen":{"m":2.3,"c":20,"cd":2,"x":50},"ms_erde_waechter":{"m":2.3,"c":20,"cd":2,"x":50},"ms_schatten_henker":{"m":2.3,"c":20,"cd":2,"x":50},"ms_licht_barriere":{"m":1.15,"c":20,"cd":2,"x":50,"e":"dodge"},"ms_blitz_kette":{"m":2.3,"c":20,"cd":2,"x":50},"ms_klinge_tausend":{"m":2.3,"c":20,"cd":2,"x":50},"ms_klinge_konter":{"m":1.15,"c":20,"cd":2,"x":50,"e":"dodge"},"ms_feuer_meteor":{"m":3,"c":30,"cd":3,"x":100},"ms_azur_welle":{"m":3,"c":30,"cd":3,"x":100},"ms_eis_null":{"m":3,"c":30,"cd":3,"x":100,"e":"stun"},"ms_gewitter_tornado":{"m":3,"c":30,"cd":3,"x":100},"ms_erde_titan":{"m":1.8,"c":30,"cd":3,"x":100,"e":"mp","h":200},"ms_schatten_legion":{"m":3,"c":30,"cd":3,"x":100},"ms_licht_urteil":{"m":3,"c":30,"cd":3,"x":100},"ms_blitz_gott":{"m":1.8,"c":30,"cd":3,"x":100,"e":"dodge","h":200},"ms_klinge_dimension":{"m":3,"c":30,"cd":3,"x":100},"ms_klinge_armee":{"m":3,"c":30,"cd":3,"x":100},"ms_feuer_schwarzsonne":{"m":3.8,"c":45,"cd":5,"x":250},"ms_feuer_phoenix":{"m":3.8,"c":45,"cd":5,"x":250,"e":"heal","h":250},"ms_azur_leviathan":{"m":3.8,"c":45,"cd":5,"x":250},"ms_azur_tiefe":{"m":2.66,"c":45,"cd":5,"x":250,"e":"stun"},"ms_eis_monarch":{"m":2.28,"c":45,"cd":5,"x":250,"e":"mp","h":200},"ms_eis_winter":{"m":2.66,"c":45,"cd":5,"x":250,"e":"stun"},"ms_gewitter_katastrophe":{"m":3.8,"c":45,"cd":5,"x":250},"ms_gewitter_kaiser":{"m":2.28,"c":45,"cd":5,"x":250,"e":"dodge","h":200},"ms_erde_urtitan":{"m":3.8,"c":45,"cd":5,"x":250},"ms_erde_weltbrecher":{"m":3.8,"c":45,"cd":5,"x":250},"ms_schatten_kaiser":{"m":2.28,"c":45,"cd":5,"x":250,"e":"mp","h":200},"ms_schatten_singularitaet":{"m":3.8,"c":45,"cd":5,"x":250},"ms_licht_aufstieg":{"m":2.28,"c":45,"cd":5,"x":250,"e":"heal","h":200},"ms_licht_himmelsurteil":{"m":3.8,"c":45,"cd":5,"x":250},"ms_blitz_goetterschnelle":{"m":2.28,"c":45,"cd":5,"x":250,"e":"dodge","h":200},"ms_blitz_donnerzorn":{"m":3.8,"c":45,"cd":5,"x":250,"e":"stun"},"ms_klinge_realitaet":{"m":3.8,"c":45,"cd":5,"x":250},"ms_klinge_domaene":{"m":3.8,"c":45,"cd":5,"x":250},"ms_klinge_vorwarnung":{"m":3.8,"c":45,"cd":5,"x":250,"e":"crit"},"ms_klinge_souveraen":{"m":2.28,"c":45,"cd":5,"x":250,"e":"mp","h":200}}'::jsonb
$$;

-- 3) Duell-Aktion: Schaden steigt mit dem Skill-Level (bis ×3), Betäubung neuer Skills im PvP nur 1,2 s
do $$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('gf_ms_lvl' in d) > 0 then return; end if;
  if position('mul := (sk ->> ''m'')::double precision;' in d) = 0 then raise exception 'gf_duel_act: Stelle für Skill-Level nicht gefunden'; end if;
  n := replace(d, 'mul := (sk ->> ''m'')::double precision;',
    'mul := (sk ->> ''m'')::double precision;
    if skid like ''ms\_%'' then
      mul := mul * (1 + 2 * (least(coalesce((sk ->> ''x'')::int, 20), public.gf_ms_lvl(p_name, p_pin, skid)) - 1)::double precision / greatest(1, coalesce((sk ->> ''x'')::int, 20) - 1));
    end if;');
  n := replace(n, 'now() + interval ''2 seconds''', 'now() + (case when skid like ''ms\_%'' then interval ''1200 milliseconds'' else interval ''2 seconds'' end)');
  execute n;
end $$;

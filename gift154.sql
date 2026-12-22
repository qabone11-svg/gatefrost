-- ===== Gatefrost Update 154: 25 legendäre Fähigkeiten (Geschenke vom Owner) im PvP-Duell =====
-- Einmal im SQL-Editor von Supabase ausführen (mehrfach ausführen schadet nicht).
-- Voraussetzung: skills146.sql wurde schon ausgeführt.
do $$
begin
  if to_regprocedure('public.gf_duel_skills_pre154()') is null then
    alter function public.gf_duel_skills() rename to gf_duel_skills_pre154;
  end if;
end $$;
create or replace function public.gf_duel_skills()
returns jsonb language sql stable as $$
  select public.gf_duel_skills_pre154() || '{"ms_gx_mond_sichel":{"m":3.4,"c":38,"cd":4,"x":150,"e":"crit"},"ms_gx_stern_regen":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_natur_ranken":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_gift_nebel":{"m":2.4,"c":38,"cd":4,"x":150,"e":"stun"},"ms_gx_zeit_stopp":{"m":2.4,"c":38,"cd":4,"x":150,"e":"stun"},"ms_gx_kristall_lanze":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_sand_sturm":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_seele_flamme":{"m":3.4,"c":38,"cd":4,"x":150,"e":"heal","h":150},"ms_gx_klang_welle":{"m":3.4,"c":38,"cd":4,"x":150,"e":"stun"},"ms_gx_metall_ketten":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_kristall_spiegel":{"m":1.7,"c":38,"cd":4,"x":150,"e":"dodge"},"ms_gx_natur_baumgeist":{"m":2.6,"c":38,"cd":4,"x":150,"e":"heal","h":150},"ms_gx_stern_wolf":{"m":2.6,"c":38,"cd":4,"x":150,"e":"heal","h":150},"ms_gx_licht_hymne":{"m":0,"c":38,"cd":4,"x":150,"e":"heal","h":220},"ms_gx_feuer_drachenseele":{"m":2,"c":38,"cd":4,"x":150,"e":"mp","h":200},"ms_gx_licht_polarlicht":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_blitz_plasma":{"m":3.4,"c":38,"cd":4,"x":150,"e":"stun"},"ms_gx_azur_blase":{"m":3.4,"c":38,"cd":4,"x":150,"e":"stun"},"ms_gx_feuer_lava":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_wind_federn":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_schatten_zwilling":{"m":1.7,"c":38,"cd":4,"x":150,"e":"dodge"},"ms_gx_mond_meer":{"m":2.4,"c":38,"cd":4,"x":150,"e":"stun"},"ms_gx_stern_tor":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_zeit_klinge":{"m":3.4,"c":38,"cd":4,"x":150},"ms_gx_licht_regenbogen":{"m":3.4,"c":38,"cd":4,"x":150,"e":"heal","h":150}}'::jsonb
$$;
notify pgrst, 'reload schema';

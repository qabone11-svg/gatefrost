-- Gatefrost · Update 227 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Schaltet „Auge der Trugwelt“ (Mejisbest) im Live-Duell und Turnier frei. Voraussetzung: update224.sql wurde schon ausgeführt.
do $do$
declare neu jsonb;
begin
  if to_regclass('public.gf_goetter') is null then raise exception 'Bitte zuerst update201.sql und update224.sql ausführen'; end if;
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into neu from jsonb_each(coalesce(public.gf_duel_skills(), '{}'::jsonb)) where key not like 'ms\_gp\_%';
  neu := neu || '{"ms_gx_m_auge": {"m": 10.4, "c": 42, "cd": 5, "x": 50, "e": "stun"}}'::jsonb;
  execute 'create or replace function public.gf_duel_skills() returns jsonb language sql stable security definer set search_path = public as '
       || quote_literal('select ' || quote_literal(neu::text) || '::jsonb || coalesce((select jsonb_object_agg(''ms_gp_'' || g.nr, ''{"m":4.8,"c":50,"cd":6,"x":100}''::jsonb || (array[''{"e":"crit"}'',''{"e":"crit"}'',''{"e":"stun"}'',''{"e":"crit"}'',''{"e":"stun"}'',''{"e":"stun"}'',''{"e":"dodge"}'',''{"e":"heal","h":150}''])[((g.nr - 1) % 24 + (g.nr - 1) / 24) % 8 + 1]::jsonb) from public.gf_goetter g), ''{}''::jsonb)');
end $do$;
grant execute on function public.gf_duel_skills() to anon, authenticated;
notify pgrst, 'reload schema';

select case when (public.gf_duel_skills() ? 'ms_gx_m_auge') then '✅' else '❌' end as auge_der_trugwelt,
  case when (public.gf_duel_skills() ? 'ms_gx_d_ohrfeige') then '✅' else '❌ zuerst update224.sql' end as update_224;

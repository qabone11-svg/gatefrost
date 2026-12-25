-- Gatefrost · Update 223 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Alles in einer Datei: ersetzt update222.sql, update221.sql, update220.sql, update216.sql, update214.sql, update212.sql und universum210.sql. Voraussetzung: update201.sql wurde schon ausgeführt.
-- Owner-Aura ×2,5 (auch im Turnier), schnellere Skills für alle, 18 Skills für Dijari 06, 3 allmächtige und 6 Ursprungs-Skills für den Owner, persönliche Aura für jeden Spieler.
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('dmg := round(dmg * 2.5); end if;' in d) > 0 then return; end if;   -- schon eingebaut
  n := replace(d, 'if skid is not null and skid <> ''absol'' and lower(trim(p_name)) = ''ayo'' and coalesce(r.tn, 0) = 0 and (case when ia then r.a_el else r.b_el end) then dmg := dmg * 2; end if;',
                  'if skid is not null and skid <> ''absol'' and lower(trim(p_name)) = ''ayo'' and (case when ia then r.a_el else r.b_el end) then dmg := round(dmg * 2.5); end if;');
  if n = d then raise exception 'Stelle nicht gefunden – bitte zuerst update201.sql ausführen'; end if;
  execute n;
end $do$;
-- Damit das Spiel merkt, dass dieses Update auf dem Server ist
create or replace function public.gf_aura_x() returns numeric language sql immutable as $f$ select 2.5 $f$;
revoke all on function public.gf_aura_x() from public;
grant execute on function public.gf_aura_x() to anon, authenticated;
-- ===== Skills in Duell und Turnier lösen schneller aus (für alle Spieler) =====
-- Aufladen 0,5 statt 1 Sekunde. Perfekter Block: Abwehr anmachen, nachdem der Skill angefangen hat aufzuladen.
create or replace function public.gf_duel_lade(r public.gf_duels, ia boolean, p_sk text) returns boolean language plpgsql security definer set search_path = public as $f$
declare c text := case when ia then r.a_ch else r.b_ch end; t timestamptz := case when ia then r.a_cht else r.b_cht end;
begin
  if c is not distinct from p_sk and t > now() - interval '4 seconds' then
    if t > now() - interval '0.43 seconds' then raise exception 'slow'; end if;
    if ia then update gf_duels set a_ch = null where id = r.id; else update gf_duels set b_ch = null where id = r.id; end if;
    return false;
  end if;
  if ia then update gf_duels set a_ch = p_sk, a_cht = now(), a_blk = null, updated_at = now() where id = r.id;
  else update gf_duels set b_ch = p_sk, b_cht = now(), b_blk = null, updated_at = now() where id = r.id; end if;
  return true;
end $f$;
create or replace function public.gf_duel_perf(r public.gf_duels, ia boolean) returns boolean language sql stable as $f$
  select coalesce(q.b0 between q.t + interval '0.05 seconds' and q.t + interval '0.8 seconds' and (q.bv is null or q.b0 - q.bv > interval '1.2 seconds'), false)
  from (select case when ia then r.a_cht else r.b_cht end t, case when ia then r.b_blk0 else r.a_blk0 end b0, case when ia then r.b_blv else r.a_blv end bv) q;
$f$;
-- lt = Aufladezeit in ms, pp = Pause in ms pro MP: daran merkt das Spiel, dass der Server die schnellen Zeiten kennt
create or replace function public.gf_duel_blick(p_id bigint) returns jsonb language sql stable security definer set search_path = public as $f$
  select jsonb_build_object('lt', 500, 'pp', 40, 'n', jsonb_array_length(log), 'st', status,
    'a', case when a_ch is not null and a_cht > now() - interval '2 seconds' then jsonb_build_array(a_ch, round(500 - extract(epoch from now() - a_cht) * 1000)) end,
    'b', case when b_ch is not null and b_cht > now() - interval '2 seconds' then jsonb_build_array(b_ch, round(500 - extract(epoch from now() - b_cht) * 1000)) end,
    'ag', round(least(100, a_gd + 14 * extract(epoch from now() - coalesce(a_gdt, now())))), 'bg', round(least(100, b_gd + 14 * extract(epoch from now() - coalesce(b_gdt, now())))),
    'al', greatest(0, round(extract(epoch from a_gdl - now()) * 1000)), 'bl', greatest(0, round(extract(epoch from b_gdl - now()) * 1000)))
  from gf_duels where id = p_id;
$f$;
revoke all on function public.gf_duel_lade(public.gf_duels, boolean, text), public.gf_duel_perf(public.gf_duels, boolean) from public, anon, authenticated;
grant execute on function public.gf_duel_blick(bigint) to anon, authenticated;
-- Pause zwischen zwei Skills halb so lang (50 MP: 2 statt 4 Sekunden)
do $do$
declare fn text; d text; n text;
begin
  foreach fn in array array['gf_duel_act', 'gf_duel_psk', 'gf_duel_gold'] loop
    if to_regproc('public.' || fn) is null then continue; end if;
    d := pg_get_functiondef(to_regproc('public.' || fn));
    if position('* 0.04 - 0.15)' in d) > 0 then continue; end if;   -- schon eingebaut
    n := regexp_replace(d, 'greatest\(0\.6, ([^;]{1,40}?) \* 0\.08 - 0\.15\)', 'greatest(0.4, \1 * 0.04 - 0.15)', 'g');
    if n = d then raise exception 'Stelle nicht gefunden in % – bitte zuerst update201.sql ausführen', fn; end if;
    execute n;
  end loop;
end $do$;
notify pgrst, 'reload schema';

-- ===== Skills im Live-Duell freischalten: 35 Universums-Skills und die 17 von Dijari 06 =====
do $do$
declare neu jsonb;
begin
  if to_regclass('public.gf_goetter') is null then raise exception 'Bitte zuerst update201.sql ausführen'; end if;
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into neu from jsonb_each(coalesce(public.gf_duel_skills(), '{}'::jsonb)) where key not like 'ms\_gp\_%';
  neu := neu || '{"ms_gx_u_phoenix": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "heal", "h": 190}, "ms_gx_u_vulkan": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_sonne": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_himmelsring": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_meteor": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_kette": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_saeulen": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_asche": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_doppelsonne": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_schwarzloch": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_finsternis": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "dodge"}, "ms_gx_u_dornen": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_puppenspiel": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_schlange": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_spiegel": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "dodge"}, "ms_gx_u_sarg": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_leere": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_woelfe": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "heal", "h": 190}, "ms_gx_u_weltenspalter": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_schwertgrab": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_sternkreuz": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_mondtanz": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "dodge"}, "ms_gx_u_zweiichs": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "dodge"}, "ms_gx_u_bumerang": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_himmelstreppe": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_siebenfarben": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_bohrer": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_erzengel": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "heal", "h": 190}, "ms_gx_u_sonnenaufgang": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "heal", "h": 190}, "ms_gx_u_strahlennetz": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_pendel": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_schoepfung": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "heal", "h": 190}, "ms_gx_u_galaxie": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_u_kathedrale": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_u_neugeburt": {"m": 5.2, "c": 50, "cd": 5, "x": 50, "e": "crit"}}'::jsonb;
  neu := neu || '{"ms_gx_d_weltbruch": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_d_drache": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_d_seele": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "heal", "h": 190}, "ms_gx_d_portal": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_d_blutmond": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_d_kette": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_d_klone": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "dodge"}, "ms_gx_d_strahl": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_d_titan": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_d_zickzack": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_d_wurfstern": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_d_presse": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_d_tritt": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_d_krallen": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "heal", "h": 190}, "ms_gx_d_faeuste": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "crit"}, "ms_gx_d_eisbahn": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "stun"}, "ms_gx_d_flut": {"m": 5.2, "c": 45, "cd": 5, "x": 50, "e": "dodge"}}'::jsonb;
  neu := neu || '{"ms_ow_n_funke": {"m": 6.4, "c": 40, "cd": 5, "x": 50, "e": "crit"}, "ms_ow_n_hand": {"m": 6.4, "c": 40, "cd": 5, "x": 50, "e": "stun"}, "ms_ow_n_lotus": {"m": 6.4, "c": 40, "cd": 5, "x": 50, "e": "crit"}}'::jsonb;
  neu := neu || '{"ms_ow_u_horizont": {"m": 12, "c": 38, "cd": 5, "x": 40, "e": "stun"}, "ms_ow_u_sonne": {"m": 12, "c": 38, "cd": 5, "x": 40, "e": "crit"}, "ms_ow_u_himmel": {"m": 12, "c": 38, "cd": 5, "x": 40, "e": "stun"}, "ms_ow_u_riss": {"m": 12, "c": 38, "cd": 5, "x": 40, "e": "crit"}, "ms_ow_u_atem": {"m": 12, "c": 38, "cd": 5, "x": 40, "e": "crit"}}'::jsonb;
  neu := neu || '{"ms_gx_d_urfaust": {"m": 10.4, "c": 45, "cd": 5, "x": 50, "e": "crit"}}'::jsonb;
  neu := neu || '{"ms_ow_u_ende": {"m": 12, "c": 38, "cd": 5, "x": 40, "e": "crit"}}'::jsonb;
  execute 'create or replace function public.gf_duel_skills() returns jsonb language sql stable security definer set search_path = public as '
       || quote_literal('select ' || quote_literal(neu::text) || '::jsonb || coalesce((select jsonb_object_agg(''ms_gp_'' || g.nr, ''{"m":4.8,"c":50,"cd":6,"x":100}''::jsonb || (array[''{"e":"crit"}'',''{"e":"crit"}'',''{"e":"stun"}'',''{"e":"crit"}'',''{"e":"stun"}'',''{"e":"stun"}'',''{"e":"dodge"}'',''{"e":"heal","h":150}''])[((g.nr - 1) % 24 + (g.nr - 1) / 24) % 8 + 1]::jsonb) from public.gf_goetter g), ''{}''::jsonb)');
end $do$;
grant execute on function public.gf_duel_skills() to anon, authenticated;
notify pgrst, 'reload schema';

-- ===== Persönliche Aura für jeden Spieler: Skills ×1,25 im Live-Duell und Turnier (Owner bleibt bei ×2,5) =====
create or replace function public.gf_duel_el(p_name text, p_pin text, p_id bigint, p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $f$
declare r gf_duels;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then return false; end if;
  if lower(r.a) = lower(trim(p_name)) then update gf_duels set a_el = coalesce(p_on, false) where id = p_id;
  elsif lower(r.b) = lower(trim(p_name)) then update gf_duels set b_el = coalesce(p_on, false) where id = p_id;
  else return false; end if;
  return coalesce(p_on, false);
end $f$;
revoke all on function public.gf_duel_el(text, text, bigint, boolean) from public;
grant execute on function public.gf_duel_el(text, text, bigint, boolean) to anon, authenticated;
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('dmg * 1.25' in d) > 0 then return; end if;   -- schon eingebaut
  n := replace(d, 'then dmg := round(dmg * 2.5); end if;', 'then dmg := round(dmg * 2.5); end if; if skid is not null and skid <> ''absol'' and lower(trim(p_name)) <> ''ayo'' and (case when ia then r.a_el else r.b_el end) then dmg := round(dmg * 1.25); end if;');
  if n = d then raise exception 'Stelle nicht gefunden – bitte Claude Bescheid geben'; end if;
  execute n;
end $do$;
create or replace function public.gf_aura_y() returns numeric language sql immutable as $f$ select 1.25 $f$;
revoke all on function public.gf_aura_y() from public;
grant execute on function public.gf_aura_y() to anon, authenticated;
notify pgrst, 'reload schema';

-- ===== Urknall-Faust (Dijari 06): im Duell und Turnier 1,5-mal so viel wie der normale Höchstschaden pro Treffer =====
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('ms_gx_d_urfaust' in d) > 0 then return; end if;   -- schon eingebaut
  n := replace(d, 'dmg := least(dmg, 380);', 'dmg := least(dmg, 380); if skid = ''ms_gx_d_urfaust'' then dmg := round(dmg * 1.5); end if;');
  if n = d then raise exception 'Stelle nicht gefunden – bitte Claude Bescheid geben'; end if;
  execute n;
end $do$;
notify pgrst, 'reload schema';

-- ===== Weltenende (Owner): im Duell und Turnier 1,25-mal so viel wie der normale Höchstschaden pro Treffer =====
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('ms_ow_u_ende' in d) > 0 then return; end if;   -- schon eingebaut
  n := replace(d, 'dmg := least(dmg, 380);', 'dmg := least(dmg, 380); if skid = ''ms_ow_u_ende'' then dmg := round(dmg * 1.25); end if;');
  if n = d then raise exception 'Stelle nicht gefunden – bitte Claude Bescheid geben'; end if;
  execute n;
end $do$;
notify pgrst, 'reload schema';

select case when position('dmg * 2.5' in d) > 0 then '✅' else '❌' end as aura_owner,
  case when position('dmg * 1.25' in d) > 0 then '✅' else '❌' end as aura_spieler,
  case when position('* 0.04 - 0.15)' in d) > 0 then '✅' else '❌' end as skills_schneller,
  case when (select count(*) from jsonb_object_keys(public.gf_duel_skills()) k where k like 'ms\_gx\_d\_%') = 18 then '✅' else '❌' end as skills_dijari_06,
  case when (public.gf_duel_skills() ? 'ms_ow_u_atem') then '✅' else '❌' end as neue_owner_skills,
  case when position('ms_gx_d_urfaust' in d) > 0 then '✅' else '❌' end as faust_im_duell,
  case when position('ms_ow_u_ende' in d) > 0 and (public.gf_duel_skills() ? 'ms_ow_u_ende') then '✅' else '❌' end as weltenende
from (select pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure) as d) x;

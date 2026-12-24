-- Gatefrost · Update 201 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Alles in einer Datei: ersetzt skills184.sql, halbgott193.sql, aura196.sql, block197.sql, zweimal199.sql und einmal200.sql.
-- Neu (202): Mit Blitz-Aura des Owners machen im Live-Duell ALLE Skills doppelten Schaden.
-- Dazu die zwei göttlichen Fähigkeiten „Zeitschleife des Todes“ und „Sturz der Götter“ fürs Live-Duell.
-- (chat187.sql und gross190.sql bleiben eigene Dateien, falls sie noch fehlen.)
alter table public.gf_duels add column if not exists tn bigint;


-- 1) Wer hat welche Nummer? Jede Nummer gibt es nur einmal – also auch jeden Skill nur einmal.
create table if not exists public.gf_goetter(name_key text primary key, nr int not null unique check (nr > 0), seit timestamptz not null default now());
alter table public.gf_goetter enable row level security;
revoke all on public.gf_goetter from public, anon, authenticated;

-- 2) Eigene Nummer holen (beim ersten Mal wird sie vergeben). Der Owner bekommt keine.
create or replace function public.gf_gott(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k text; n int;
begin
  k := public.gf_auth(p_name, p_pin);
  if k is null then raise exception 'auth'; end if;
  k := lower(trim(k));
  if k <> 'ayo' then
    select nr into n from gf_goetter where name_key = k;
    if n is null then
      perform pg_advisory_xact_lock(184184);
      insert into gf_goetter(name_key, nr) values (k, (select coalesce(max(nr), 0) + 1 from gf_goetter)) on conflict (name_key) do nothing;
      select nr into n from gf_goetter where name_key = k;
    end if;
  end if;
  return jsonb_build_object('nr', n, 'max', (select coalesce(max(nr), 0) from gf_goetter));
end $$;
revoke all on function public.gf_gott(text, text) from public;
grant execute on function public.gf_gott(text, text) to anon, authenticated;

-- 3) Skill-Liste fürs Live-Duell: feste Skills + die vergebenen göttlichen
do $do$
declare neu jsonb;
begin
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into neu from jsonb_each(coalesce(public.gf_duel_skills(), '{}'::jsonb)) where key not like 'ms\_gp\_%';
  -- zwei neue göttliche Fähigkeiten (Update 201)
  neu := neu || '{"ms_ow_g_schleife":{"m":5.4,"c":50,"cd":5,"x":100,"e":"crit"},"ms_ow_g_sturz":{"m":5.4,"c":50,"cd":5,"x":100,"e":"stun"}}'::jsonb;
  -- 15 halbgöttliche Fähigkeiten (Update 193)
  neu := neu || '{"ms_gx_h_puppe": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "dodge"}, "ms_gx_h_origami": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "crit"}, "ms_gx_h_klavier": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "stun"}, "ms_gx_h_fenster": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "stun"}, "ms_gx_h_film": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "crit"}, "ms_gx_h_tesser": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "stun"}, "ms_gx_h_wal": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "heal", "h": 180}, "ms_gx_h_buch": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "crit"}, "ms_gx_h_system": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "crit"}, "ms_gx_h_fraktal": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "stun"}, "ms_gx_h_magnet": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "stun"}, "ms_gx_h_arme": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "crit"}, "ms_gx_h_atom": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "crit"}, "ms_gx_h_meer2": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "dodge"}, "ms_gx_h_waage": {"m": 5, "c": 50, "cd": 5, "x": 40, "e": "crit"}}'::jsonb;
  neu := neu || '{"ms_gx_x_kirsch": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_kranich": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "dodge"}, "ms_gx_x_zahn": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_rose": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "heal", "h": 150}, "ms_gx_x_zug": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "dodge"}, "ms_gx_x_sichel": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_falke": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_sanduhr": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_faecher": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_netz": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_tusche": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_rad": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_eisblume": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_sternbild": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_grab": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_koloss": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_helix": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_echo": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_sense": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_wolken": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_pfau": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_schach": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_peitsche": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "heal", "h": 150}, "ms_gx_x_aufstieg": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_stille": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_portal": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_komet": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_meer": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "heal", "h": 150}, "ms_gx_x_raben": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "dodge"}, "ms_gx_x_falter": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "dodge"}, "ms_gx_x_wuerfel": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_prismen": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_hoellentor": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_schneekugel": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_zahnrad": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_laternen": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_trommeln": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_lotus": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_gravitation": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_auge": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_kanone": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_kraken": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_sonnenspeer": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_karten": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "dodge"}, "ms_gx_x_geisterzug": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_bogen": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_krone": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_billard": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_planet": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_spirale": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "dodge"}, "ms_gx_x_himmel": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "crit"}, "ms_gx_x_arsenal": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "stun"}, "ms_gx_x_tanz": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "stun"}, "ms_gx_x_daemmerung": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "crit"}, "ms_gx_x_yinyang": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "stun"}, "ms_gx_x_weltentor": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "stun"}, "ms_gx_x_urknall": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "crit"}, "ms_gx_x_hand": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "stun"}, "ms_gx_x_siegel": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "stun"}, "ms_gx_x_unendlich": {"m": 4.4, "c": 50, "cd": 6, "x": 250, "e": "stun"}, "ms_gx_x_samurai": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "crit"}, "ms_gx_x_tiger": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "dodge"}, "ms_gx_x_hammer": {"m": 3.6, "c": 38, "cd": 4, "x": 100, "e": "stun"}, "ms_gx_x_glocke": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_gx_x_faust": {"m": 3.6, "c": 38, "cd": 4, "x": 100}, "ms_ow_g_blitz": {"m": 5.4, "c": 50, "cd": 5, "x": 100, "e": "crit"}, "ms_ow_g_schatten": {"m": 5.4, "c": 50, "cd": 5, "x": 100, "e": "heal", "h": 200}, "ms_ow_g_mond": {"m": 5.4, "c": 50, "cd": 5, "x": 100, "e": "stun"}}'::jsonb;
  execute 'create or replace function public.gf_duel_skills() returns jsonb language sql stable security definer set search_path = public as '
       || quote_literal('select ' || quote_literal(neu::text) || '::jsonb || coalesce((select jsonb_object_agg(''ms_gp_'' || g.nr, ''{"m":4.8,"c":50,"cd":6,"x":100}''::jsonb || (array[''{"e":"crit"}'',''{"e":"crit"}'',''{"e":"stun"}'',''{"e":"crit"}'',''{"e":"stun"}'',''{"e":"stun"}'',''{"e":"dodge"}'',''{"e":"heal","h":150}''])[((g.nr - 1) % 24 + (g.nr - 1) / 24) % 8 + 1]::jsonb) from public.gf_goetter g), ''{}''::jsonb)');
end $do$;
grant execute on function public.gf_duel_skills() to anon, authenticated;

-- 4) Im Duell darf jeder nur SEINEN göttlichen Skill benutzen
do $$ begin
  if to_regprocedure('public.gf_duel_has_skill_pre184(text,text,text)') is null then
    alter function public.gf_duel_has_skill(text,text,text) rename to gf_duel_has_skill_pre184;
  end if;
end $$;
create or replace function public.gf_duel_has_skill(p_name text, p_pin text, p_sk text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_sk like 'ms\_gp\_%' then
    return exists(select 1 from gf_goetter where name_key = lower(trim(public.gf_auth(p_name, p_pin))) and 'ms_gp_' || nr = p_sk);
  end if;
  return public.gf_duel_has_skill_pre184(p_name, p_pin, p_sk);
end $$;
revoke execute on function public.gf_duel_has_skill(text,text,text) from anon, authenticated, public;
revoke execute on function public.gf_duel_has_skill_pre184(text,text,text) from anon, authenticated, public;
notify pgrst, 'reload schema';

-- ===== Aura ×2 im Duell (196) =====
alter table public.gf_duels add column if not exists a_el boolean not null default false;
alter table public.gf_duels add column if not exists b_el boolean not null default false;

create or replace function public.gf_duel_el(p_name text, p_pin text, p_id bigint, p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $f$
declare r gf_duels;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(trim(p_name)) <> 'ayo' then return false; end if;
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
  if position('a_el' in d) > 0 then return; end if;   -- schon eingebaut
  n := regexp_replace(d, '(dmg := least\(dmg, \d+\);)', '\1 if skid is not null and skid <> ''absol'' and lower(trim(p_name)) = ''ayo'' and coalesce(r.tn, 0) = 0 and (case when ia then r.a_el else r.b_el end) then dmg := dmg * 2; end if;');
  if n = d then raise exception 'Stelle nicht gefunden – bitte Claude Bescheid geben'; end if;
  execute n;
end $do$;
notify pgrst, 'reload schema';

-- ===== Aura ×2 jetzt für ALLE Skills (202), auch wenn die alte Fassung schon drin war =====
do $do$
declare d text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('skid in (''ms_gx_h_waage'', ''ms_gx_h_fenster'')' in d) > 0 then
    execute replace(d, 'skid in (''ms_gx_h_waage'', ''ms_gx_h_fenster'')', 'skid is not null and skid <> ''absol''');
  end if;
end $do$;

-- ===== Block-Regel (197) =====
do $do$
declare fn text; d text; n text; ok int := 0;
begin
  foreach fn in array array['public.gf_duel_act(text,text,bigint,text)', 'public.gf_duel_psk(text,text,bigint,text)', 'public.gf_gw_act(text,text,bigint,text,text)'] loop
    if to_regprocedure(fn) is null then continue; end if;
    d := pg_get_functiondef(to_regprocedure(fn));
    if position('then 99 else least(3' in d) > 0 then ok := ok + 1; continue; end if;   -- schon eingebaut
    n := regexp_replace(d, 'cap := (\d+) \* least\(3, greatest\(\.4, ([^/;]+) / ([^;]+)\)\);', 'cap := \1 * (case when \2 >= 1.5 * \3 then 99 else least(3, greatest(.4, \2 / \3)) end);');
    if n = d then raise exception 'Stelle nicht gefunden in % – bitte Claude Bescheid geben', fn; end if;
    execute n; ok := ok + 1;
  end loop;
end $do$;

-- Der Schummel-Schutz begrenzt die Kampfkraft auf das 3-Fache der zuletzt gespeicherten. Für den Owner gilt das nicht mehr,
-- sonst zählt im Duell zu wenig Kampfkraft, wenn der gespeicherte Wert alt ist.
do $do$
declare d text; n text;
begin
  if to_regprocedure('public.gf_duel_pruef()') is null then return; end if;
  d := pg_get_functiondef('public.gf_duel_pruef()'::regprocedure);
  if position('<> ''ayo''' in d) > 0 then return; end if;
  n := replace(replace(d, 'if v > 100 then NEW.a_kk', 'if v > 100 and lower(trim(NEW.a)) <> ''ayo'' then NEW.a_kk'), 'if v > 100 then NEW.b_kk', 'if v > 100 and lower(trim(NEW.b)) <> ''ayo'' then NEW.b_kk');
  execute n;
end $do$;

-- ===== Jede Fähigkeit nur einmal pro Duell (200) =====
do $do$
declare fn text; v text; c text; alt text; zwei text; einmal text; d text;
begin
  foreach fn in array array['gf_duel_act', 'gf_duel_psk', 'gf_duel_gold'] loop
    if to_regproc('public.' || fn) is null then continue; end if;
    d := pg_get_functiondef(to_regproc('public.' || fn));
    if position('to_jsonb(999)' in d) > 0 then continue; end if;   -- schon eingebaut
    if fn = 'gf_duel_act' then v := 'skid'; c := '(sk ->> ''cd'')::int + 1'; else v := 'p_sk'; c := 'cdn + 1'; end if;
    alt := format('myCd := jsonb_set(myCd, array[%s], to_jsonb(%s));', v, c);
    zwei := format('if coalesce((myCd ->> (''u:'' || %1$s))::int, 0) > 0 then myCd := jsonb_set(myCd - (''u:'' || %1$s), array[%1$s], to_jsonb(%2$s)); else myCd := jsonb_set(myCd, array[''u:'' || %1$s], to_jsonb(%2$s)); end if;', v, c);
    einmal := format('myCd := jsonb_set(myCd, array[%s], to_jsonb(999));', v);
    d := replace(d, zwei, alt);
    if position(alt in d) = 0 then raise exception 'Stelle nicht gefunden in % – bitte Claude Bescheid geben', fn; end if;
    d := replace(d, alt, einmal);
    -- auch Fähigkeiten ohne Abklingzeit nur einmal
    d := replace(d, 'if (sk ->> ''cd'')::int > 0 then ' || einmal || ' end if;', einmal);
    execute d;
  end loop;
end $do$;
drop function if exists public.gf_duel_x2();
notify pgrst, 'reload schema';

select case when (public.gf_duel_skills() ? 'ms_ow_g_sturz') then '✅' else '❌' end as neue_skills,
  case when position('skid <> ''absol''' in d) > 0 and position('a_el' in d) > 0 then '✅' else '❌' end as aura_x2_alle_skills,
  case when position('then 99 else least(3' in d) > 0 then '✅' else '❌' end as block_regel,
  case when position('to_jsonb(999)' in d) > 0 then '✅' else '❌' end as skill_nur_einmal,
  case when to_regprocedure('public.gf_duel_dmg(double precision,double precision,text)') is not null then '✅' else 'gross190.sql fehlt noch' end as ausgewogene_duelle,
  (select to_char(kk, 'FM999G999G999G999G999') from public.gf_players where name_key = 'ayo') as gespeicherte_kampfkraft_ayo
from (select pg_get_functiondef(to_regproc('public.gf_duel_act')) as d) x;

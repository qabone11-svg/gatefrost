-- Gatefrost · Update 193 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Ersetzt skills184.sql: enthält alles daraus plus die 15 halbgöttlichen Fähigkeiten fürs Live-Duell.
-- GATEFROST Update 184: jeder Spieler bekommt genau EINEN göttlichen Skill, den nur er hat
-- Einmal komplett im SQL-Editor vom ECHTEN Supabase-Projekt "gatefrost" ausführen (Run). Mehrfach ausführen schadet nicht.
-- Ersetzt skills182.sql (alles daraus ist hier drin). Vorher muss arena171.sql schon einmal gelaufen sein.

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

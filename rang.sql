-- GATEFROST Rang-Update: legendärer Rang SSS mit Meldung an alle
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create table if not exists public.gf_sss(
  name_key text primary key,
  name text not null,
  at timestamptz not null default now()
);
alter table public.gf_sss enable row level security;
revoke all on public.gf_sss from anon, authenticated;

-- Spieler meldet: Rang SSS erreicht (nur ab Level 250)
create or replace function public.gf_sss_reach(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; nm text; lv int; pos int; isnew boolean := false;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select name, lvl into nm, lv from gf_players where name_key = k;
  if coalesce(lv, 0) < 250 then return jsonb_build_object('err', 'level'); end if;
  if not exists(select 1 from gf_sss where name_key = k) then
    insert into gf_sss(name_key, name) values (k, coalesce(nm, p_name)); isnew := true;
  end if;
  select count(*) into pos from gf_sss where at <= (select at from gf_sss where name_key = k);
  if isnew and to_regclass('public.gf_push_out') is not null then
    insert into gf_push_out(name_key, title, body, tag)
      select distinct s.name_key, '👑 Legendärer Rang SSS!',
        case when pos = 1 then 'Zum ersten Mal hat jemand den Rang SSS erreicht. Wer könnte das sein…?' else 'Ein Spieler hat den Rang SSS erreicht und gehört jetzt zu den ' || pos || ' stärksten auf Gatefrost. Wer könnte das sein…?' end, 'sss'
      from gf_push s where s.name_key <> k;
  end if;
  return jsonb_build_object('pos', pos, 'new', isnew);
end $f$;

-- Liste aller SSS-Spieler (Reihenfolge = wer zuerst)
create or replace function public.gf_sss_list()
returns jsonb language sql security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(jsonb_build_object('name', name, 'at', at, 'pos', rn) order by rn), '[]'::jsonb)
  from (select name, at, row_number() over (order by at) rn from gf_sss) x;
$f$;

-- ===== Sofort-Reset für alle (Owner) =====
create table if not exists public.gf_reset(
  id int generated always as identity primary key,
  at timestamptz not null default now()
);
alter table public.gf_reset enable row level security;
revoke all on public.gf_reset from anon, authenticated;

-- Werte in der Spielerliste sofort auf Anfang (für Ranglisten und Owner-Liste)
create or replace function public.gf_rows_reset()
returns void language plpgsql security definer set search_path to 'public' as $f$
declare c text;
begin
  foreach c in array array['lvl','rank','reb','kk','tower'] loop
    if exists(select 1 from information_schema.columns where table_schema = 'public' and table_name = 'gf_players' and column_name = c) then
      execute format('update public.gf_players set %I = %s where true', c,
        case c when 'lvl' then '1' when 'rank' then quote_literal('E') when 'reb' then '0' when 'kk' then '0' else '1' end);
    end if;
  end loop;
  delete from gf_sss where true;
end $f$;
revoke all on function public.gf_rows_reset() from public, anon, authenticated;

create or replace function public.gf_owner_reset(p_secret text)
returns text language plpgsql security definer set search_path to 'public' as $f$
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  insert into gf_reset default values;
  perform gf_rows_reset();
  if to_regclass('public.gf_push_out') is not null then
    insert into gf_push_out(name_key, title, body, tag)
      select distinct name_key, '🔄 Neustart in Gatefrost', 'Alle Spieler starten neu bei Level 1. Jetzt gilt es!', 'reset' from gf_push;
  end if;
  return 'ok';
end $f$;

-- Neue Saison mit Neustart setzt die Spielerliste auch sofort zurück
create or replace function public.gf_season_start(p_secret text, p_name text, p_days int, p_reset boolean)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare r record; i int := 0; old text;
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 then return 'bad'; end if;
  select name into old from gf_seasons order by id desc limit 1;
  for r in select name, lvl from gf_players where lower(name) <> 'ayo' order by lvl desc nulls last limit 3 loop
    i := i + 1;
    perform gf_owner_mail(p_secret, r.name,
      '🏆 Saison-Preis: Platz ' || i,
      'Glückwunsch! Du bist in der Saison „' || coalesce(old, '') || '“ auf Platz ' || i || ' gelandet (Level ' || r.lvl || ').',
      case i when 1 then '{"gold":5000000,"mana":2000000,"xp":500000}'::jsonb
             when 2 then '{"gold":2500000,"mana":1000000,"xp":250000}'::jsonb
             else '{"gold":1000000,"mana":500000,"xp":100000}'::jsonb end);
  end loop;
  update gf_seasons set ends = least(ends, now()) where ends > now();
  insert into gf_seasons(name, ends, reset) values (left(trim(p_name), 40), now() + make_interval(days => greatest(1, least(365, coalesce(p_days, 30)))), coalesce(p_reset, false));
  if p_reset then perform gf_rows_reset(); end if;
  insert into gf_push_out(name_key, title, body, tag)
    select distinct name_key, '❄️ Neue Saison: ' || left(trim(p_name), 40), case when p_reset then 'Alle starten neu bei Level 1. Wer wird diesmal die Nummer 1?' else 'Eine neue Saison hat begonnen. Hol dir Platz 1!' end, 'season'
    from gf_push;
  return 'ok';
end $f$;

-- Saison-Abfrage liefert jetzt auch den letzten Sofort-Reset
create or replace function public.gf_season_get()
returns jsonb language sql security definer set search_path to 'public' as $f$
  select jsonb_build_object('id', s.id, 'name', s.name, 'starts', s.starts, 'ends', s.ends, 'reset', s.reset,
           'rid', (select max(id) from gf_seasons where reset),
           'xr', (select max(id) from gf_reset), 'xrat', (select max(at) from gf_reset))
  from gf_seasons s order by s.id desc limit 1;
$f$;

grant execute on function public.gf_owner_reset(text) to anon, authenticated;
grant execute on function public.gf_season_get() to anon, authenticated;
grant execute on function public.gf_season_start(text,text,int,boolean) to anon, authenticated;
grant execute on function public.gf_sss_reach(text,text) to anon, authenticated;
grant execute on function public.gf_sss_list() to anon, authenticated;

notify pgrst, 'reload schema';

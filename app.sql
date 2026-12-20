-- GATEFROST App-Update: Push-Nachrichten und Saisons
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

-- ===== Push-Nachrichten =====
create table if not exists public.gf_push_cfg(id int primary key, pub text not null, priv text not null);
create table if not exists public.gf_push(
  endpoint text primary key,
  name_key text not null,
  sub jsonb not null,
  created timestamptz not null default now()
);
create index if not exists gf_push_name on public.gf_push(name_key);
create table if not exists public.gf_push_due(
  name_key text not null,
  kind text not null,
  at timestamptz not null,
  primary key (name_key, kind)
);
create table if not exists public.gf_push_out(
  id bigint generated always as identity primary key,
  name_key text not null,
  title text not null,
  body text not null default '',
  tag text,
  sent boolean not null default false,
  created timestamptz not null default now()
);
create table if not exists public.gf_push_rate(rk text primary key, at timestamptz not null);

alter table public.gf_push_cfg enable row level security;
alter table public.gf_push enable row level security;
alter table public.gf_push_due enable row level security;
alter table public.gf_push_out enable row level security;
alter table public.gf_push_rate enable row level security;
revoke all on public.gf_push_cfg, public.gf_push, public.gf_push_due, public.gf_push_out, public.gf_push_rate from anon, authenticated;
grant all on public.gf_push_cfg, public.gf_push, public.gf_push_due, public.gf_push_out, public.gf_push_rate to service_role;

-- Öffentlicher Schlüssel für das Handy
create or replace function public.gf_push_key()
returns text language sql security definer set search_path to 'public' as $f$
  select pub from gf_push_cfg where id = 1;
$f$;

-- Handy für Push anmelden
create or replace function public.gf_push_save(p_name text, p_pin text, p_sub jsonb)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; ep text := p_sub->>'endpoint';
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  if ep is null or ep !~ '^https://' then return 'bad'; end if;
  insert into gf_push(endpoint, name_key, sub) values (ep, k, p_sub)
    on conflict (endpoint) do update set name_key = excluded.name_key, sub = excluded.sub, created = now();
  return 'ok';
end $f$;

-- Push auf diesem Handy ausschalten
create or replace function public.gf_push_off(p_name text, p_pin text, p_endpoint text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  delete from gf_push where endpoint = p_endpoint and name_key = k;
  delete from gf_push_due where name_key = k and not exists(select 1 from gf_push where name_key = k);
  return 'ok';
end $f$;

-- Erinnerung planen: 'lager' (Lager voll) oder 'quest' (Quest wartet)
create or replace function public.gf_push_plan(p_name text, p_pin text, p_kind text, p_at timestamptz)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  if p_kind not in ('lager', 'quest') then return 'bad'; end if;
  if not exists(select 1 from gf_push where name_key = k) then return 'nosub'; end if;
  if p_at is null then delete from gf_push_due where name_key = k and kind = p_kind; return 'ok'; end if;
  insert into gf_push_due(name_key, kind, at) values (k, p_kind, greatest(p_at, now() + interval '1 minute'))
    on conflict (name_key, kind) do update set at = excluded.at;
  return 'ok';
end $f$;

-- Raid gestartet: alle anderen Gildenmitglieder mit Push bekommen eine Nachricht
create or replace function public.gf_push_ev(p_name text, p_pin text, p_kind text, p_txt text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text; nm text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  if p_kind <> 'raid' then return 'bad'; end if;
  select guild, name into gk, nm from gf_players where name_key = k;
  if gk is null then return 'noguild'; end if;
  if exists(select 1 from gf_push_rate where rk = 'raid:' || gk and at > now() - interval '2 minutes') then return 'wait'; end if;
  insert into gf_push_rate(rk, at) values ('raid:' || gk, now()) on conflict (rk) do update set at = now();
  insert into gf_push_out(name_key, title, body, tag)
    select distinct p.name_key, '⚔️ Gilden-Raid!', coalesce(nm, p_name) || ' kämpft gegen ' || left(coalesce(p_txt, 'ein Monster'), 40) || '. Hilf mit!', 'raid'
    from gf_players p join gf_push s on s.name_key = p.name_key
    where p.guild = gk and p.name_key <> k;
  return 'ok';
end $f$;

-- Owner-Post auch als Push (nur mit Owner-Passwort)
create or replace function public.gf_push_owner(p_secret text, p_to text, p_title text, p_body text)
returns text language plpgsql security definer set search_path to 'public' as $f$
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  insert into gf_push_out(name_key, title, body, tag)
    select distinct s.name_key, '📬 ' || left(coalesce(p_title, 'Post vom Owner'), 60), left(coalesce(p_body, ''), 140), 'mail'
    from gf_push s join gf_players p on p.name_key = s.name_key
    where p_to is null or p_to = '' or lower(p.name) = lower(p_to);
  return 'ok';
end $f$;

-- Nur für den Versand-Server: fällige Erinnerungen in den Postausgang legen
create or replace function public.gf_push_collect()
returns int language plpgsql security definer set search_path to 'public' as $f$
declare n int;
begin
  with d as (delete from gf_push_due where at <= now() returning name_key, kind)
  insert into gf_push_out(name_key, title, body, tag)
    select name_key,
      case kind when 'lager' then '📦 Deine Lager sind voll' else '📜 Das System ruft dich' end,
      case kind when 'lager' then 'Holz, Eis-Erz und Mana warten aufs Einsammeln.' else 'Deine Quest wartet. Werde heute stärker!' end,
      kind
    from d;
  get diagnostics n = row_count;
  delete from gf_push_out where sent and created < now() - interval '3 days';
  return n;
end $f$;
revoke all on function public.gf_push_collect() from public, anon, authenticated;
grant execute on function public.gf_push_collect() to service_role;

-- ===== Saisons =====
create table if not exists public.gf_seasons(
  id int generated always as identity primary key,
  name text not null,
  starts timestamptz not null default now(),
  ends timestamptz not null,
  reset boolean not null default false
);
alter table public.gf_seasons enable row level security;
revoke all on public.gf_seasons from anon, authenticated;
insert into public.gf_seasons(name, ends, reset)
  select 'Neubeginn', now() + interval '30 days', false where not exists(select 1 from public.gf_seasons);

-- Aktuelle Saison (rid = letzte Saison mit Neustart)
create or replace function public.gf_season_get()
returns jsonb language sql security definer set search_path to 'public' as $f$
  select jsonb_build_object('id', s.id, 'name', s.name, 'starts', s.starts, 'ends', s.ends, 'reset', s.reset,
           'rid', (select max(id) from gf_seasons where reset))
  from gf_seasons s order by s.id desc limit 1;
$f$;

-- Owner: neue Saison starten. Die Top 3 der alten Saison bekommen Preise per Post.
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
  insert into gf_push_out(name_key, title, body, tag)
    select distinct name_key, '❄️ Neue Saison: ' || left(trim(p_name), 40), case when p_reset then 'Alle starten neu bei Level 1. Wer wird diesmal die Nummer 1?' else 'Eine neue Saison hat begonnen. Hol dir Platz 1!' end, 'season'
    from gf_push;
  return 'ok';
end $f$;

grant execute on function public.gf_push_key() to anon, authenticated;
grant execute on function public.gf_push_save(text,text,jsonb) to anon, authenticated;
grant execute on function public.gf_push_off(text,text,text) to anon, authenticated;
grant execute on function public.gf_push_plan(text,text,text,timestamptz) to anon, authenticated;
grant execute on function public.gf_push_ev(text,text,text,text) to anon, authenticated;
grant execute on function public.gf_push_owner(text,text,text,text) to anon, authenticated;
grant execute on function public.gf_season_get() to anon, authenticated;
grant execute on function public.gf_season_start(text,text,int,boolean) to anon, authenticated;

-- ===== Jede Minute fällige Push-Nachrichten verschicken =====
do $cron$
begin
  create extension if not exists pg_net;
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'gf-push';
  perform cron.schedule('gf-push', '* * * * *',
    $job$ select net.http_post(
      url := 'https://udnppolhnzombmdjkayp.supabase.co/functions/v1/gf-push',
      headers := '{"Content-Type":"application/json","apikey":"sb_publishable_1drTHpLlSp2-QtkjXOQ_3Q_JpZSs99v"}'::jsonb,
      body := '{}'::jsonb) $job$);
  raise notice 'Zeitplan gf-push ist aktiv';
exception when others then
  raise notice 'Zeitplan konnte nicht erstellt werden: %', sqlerrm;
end $cron$;

notify pgrst, 'reload schema';

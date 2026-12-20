-- GATEFROST: Gildenkampf (Gilde gegen Gilde)
-- Einmal komplett im Supabase SQL Editor ausführen (Run). gilde.sql und gilde2.sql müssen schon gelaufen sein.

create table if not exists public.gf_gvg(
  id bigint generated always as identity primary key,
  ga text not null, gb text not null,
  status text not null default 'invited',
  pa int not null default 0, pb int not null default 0,
  hits jsonb not null default '{}'::jsonb,
  log jsonb not null default '[]'::jsonb,
  winner text,
  created timestamptz not null default now(),
  starts timestamptz, ends timestamptz
);
create index if not exists gf_gvg_ga on public.gf_gvg(ga, status);
create index if not exists gf_gvg_gb on public.gf_gvg(gb, status);
alter table public.gf_gvg enable row level security;
revoke all on public.gf_gvg from anon, authenticated;

-- abgelaufene Anfragen und beendete Kämpfe aufräumen
create or replace function public.gf_gvg_tidy() returns void language plpgsql security definer set search_path to 'public' as $f$
begin
  update gf_gvg set status = 'expired' where status = 'invited' and created < now() - interval '10 minutes';
  update gf_gvg set status = 'done',
         winner = case when pa > pb then ga when pb > pa then gb else null end
   where status = 'active' and ends < now();
end $f$;

-- Stärke einer Gilde (Durchschnitt der Kampfkraft, falls gespeichert)
create or replace function public.gf_gvg_power(p_g text) returns double precision language plpgsql security definer set search_path to 'public' as $f$
declare v double precision;
begin
  if exists(select 1 from information_schema.columns where table_schema='public' and table_name='gf_players' and column_name='kk') then
    execute 'select avg(kk)::double precision from (select kk from public.gf_players where guild = $1 order by kk desc nulls last limit 5) x' into v using p_g;
  end if;
  return v;
end $f$;

-- Anführer fordert eine andere Gilde heraus
create or replace function public.gf_gvg_challenge(p_name text, p_pin text, p_target text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  perform gf_gvg_tidy();
  select guild into gk from gf_players where name_key = k;
  if gk is null then return 'noguild'; end if;
  if (select leader from gf_guilds where key = gk) <> k then return 'leader'; end if;
  if p_target = gk or not exists(select 1 from gf_guilds where key = p_target) then return 'none'; end if;
  if exists(select 1 from gf_gvg where status in ('invited','active') and (ga in (gk, p_target) or gb in (gk, p_target))) then return 'busy'; end if;
  insert into gf_gvg(ga, gb) values (gk, p_target);
  if to_regclass('public.gf_push_out') is not null then
    insert into gf_push_out(name_key, title, body, tag)
    select leader, '⚔️ Gildenkampf', 'Die Gilde ' || (select name from gf_guilds where key = gk) || ' fordert euch heraus!', 'gvg' from gf_guilds where key = p_target;
  end if;
  return 'ok';
end $f$;

-- Anführer der herausgeforderten Gilde nimmt an oder lehnt ab
create or replace function public.gf_gvg_answer(p_name text, p_pin text, p_id bigint, p_yes boolean)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text; r gf_gvg;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  perform gf_gvg_tidy();
  select guild into gk from gf_players where name_key = k;
  select * into r from gf_gvg where id = p_id for update;
  if r.id is null or r.status <> 'invited' then return 'gone'; end if;
  if r.gb <> gk then
    if r.ga = gk and (select leader from gf_guilds where key = gk) = k and not p_yes then
      update gf_gvg set status = 'declined' where id = p_id; return 'ok';
    end if;
    return 'leader';
  end if;
  if (select leader from gf_guilds where key = gk) <> k then return 'leader'; end if;
  if p_yes then
    update gf_gvg set status = 'active', starts = now(), ends = now() + interval '15 minutes' where id = p_id;
    if to_regclass('public.gf_push_out') is not null then
      insert into gf_push_out(name_key, title, body, tag)
      select name_key, '⚔️ Gildenkampf gestartet!', 'Eure Gilde kämpft 15 Minuten gegen eine andere Gilde. Jeder Sieg zählt!', 'gvg'
        from gf_players where guild in (r.ga, r.gb);
    end if;
  else
    update gf_gvg set status = 'declined' where id = p_id;
  end if;
  return 'ok';
end $f$;

-- Stand des Gildenkampfs der eigenen Gilde (laufend, offen oder kürzlich beendet)
create or replace function public.gf_gvg_state(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text; r gf_gvg;
begin
  k := gf_auth(p_name, p_pin); if k is null then return null; end if;
  perform gf_gvg_tidy();
  select guild into gk from gf_players where name_key = k;
  if gk is null then return null; end if;
  select * into r from gf_gvg where (ga = gk or gb = gk)
     and (status in ('invited','active') or (status = 'done' and ends > now() - interval '24 hours'))
   order by id desc limit 1;
  if r.id is null then return jsonb_build_object('me', gk); end if;
  return jsonb_build_object('me', gk, 'id', r.id, 'status', r.status, 'ga', r.ga, 'gb', r.gb,
    'na', (select name from gf_guilds where key = r.ga), 'nb', (select name from gf_guilds where key = r.gb),
    'ta', (select tag from gf_guilds where key = r.ga), 'tb', (select tag from gf_guilds where key = r.gb),
    'pa', r.pa, 'pb', r.pb, 'winner', r.winner, 'ends', r.ends, 'now', now(),
    'kka', gf_gvg_power(r.ga), 'kkb', gf_gvg_power(r.gb), 'log', r.log,
    'lead', (select leader from gf_guilds where key = gk) = k);
end $f$;

-- Ein gewonnener Kampf im Gildenkampf: +100 Punkte (höchstens alle 12 Sekunden pro Spieler)
create or replace function public.gf_gvg_hit(p_name text, p_pin text, p_id bigint)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text; r gf_gvg; nm text; last double precision;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  select guild, name into gk, nm from gf_players where name_key = k;
  select * into r from gf_gvg where id = p_id for update;
  if r.id is null or r.status <> 'active' or r.ends < now() then return 'over'; end if;
  if gk is null or gk not in (r.ga, r.gb) then return 'noguild'; end if;
  last := coalesce((r.hits ->> k)::double precision, 0);
  if extract(epoch from now()) - last < 12 then return 'slow'; end if;
  update gf_gvg set
     pa = pa + case when gk = r.ga then 100 else 0 end,
     pb = pb + case when gk = r.gb then 100 else 0 end,
     hits = hits || jsonb_build_object(k, extract(epoch from now())),
     log = (select coalesce(jsonb_agg(e), '[]'::jsonb) from (
              select e from jsonb_array_elements(jsonb_build_array(jsonb_build_object('n', nm, 'g', gk)) || r.log) with ordinality t(e, o)
              order by o limit 12) x)
   where id = p_id;
  return 'ok';
end $f$;

-- Liste der Gilden, die man herausfordern kann
create or replace function public.gf_gvg_list(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return '[]'::jsonb; end if;
  select guild into gk from gf_players where name_key = k;
  return coalesce((select jsonb_agg(jsonb_build_object('key', g.key, 'name', g.name, 'tag', g.tag,
           'n', (select count(*) from gf_players p where p.guild = g.key)) order by g.name)
     from gf_guilds g where g.key <> coalesce(gk, '')), '[]'::jsonb);
end $f$;

grant execute on function public.gf_gvg_challenge(text,text,text), public.gf_gvg_answer(text,text,bigint,boolean),
  public.gf_gvg_state(text,text), public.gf_gvg_hit(text,text,bigint), public.gf_gvg_list(text,text) to anon, authenticated;
revoke execute on function public.gf_gvg_tidy(), public.gf_gvg_power(text) from anon, authenticated, public;

notify pgrst, 'reload schema';

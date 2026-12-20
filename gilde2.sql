-- GATEFROST Gilden-Update 2: Einladungen, Gilde bearbeiten, Anführer wechseln, Live-Raid zusammen
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

alter table public.gf_guilds add column if not exists open boolean not null default false;
alter table public.gf_guilds add column if not exists descr text not null default '';

-- ===== Einladungen =====
create table if not exists public.gf_guild_inv(
  gkey text not null,
  name_key text not null,
  by_name text,
  created timestamptz not null default now(),
  primary key (gkey, name_key)
);
alter table public.gf_guild_inv enable row level security;
revoke all on public.gf_guild_inv from anon, authenticated;

-- Anführer lädt einen Spieler ein
create or replace function public.gf_guild_invite(p_name text, p_pin text, p_target text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text; t text; tg text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null then return 'noguild'; end if;
  if (select leader from gf_guilds where key = gk) <> k then return 'notleader'; end if;
  select name_key, guild into t, tg from gf_players where lower(name) = lower(trim(p_target)) limit 1;
  if t is null then return 'none'; end if;
  if t = k then return 'self'; end if;
  if tg = gk then return 'member'; end if;
  if tg is not null then return 'inguild'; end if;
  if (select count(*) from gf_players where guild = gk) >= 20 then return 'full'; end if;
  insert into gf_guild_inv(gkey, name_key, by_name) values (gk, t, p_name)
    on conflict (gkey, name_key) do update set created = now(), by_name = excluded.by_name;
  return 'ok';
end $function$;

-- Eigene offene Einladungen
create or replace function public.gf_guild_invites(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return '[]'::jsonb; end if;
  delete from gf_guild_inv where created < now() - interval '7 days';
  return coalesce((select jsonb_agg(jsonb_build_object('key', g.key, 'name', g.name, 'tag', g.tag, 'by', i.by_name,
           'members', (select count(*) from gf_players p where p.guild = g.key)) order by i.created desc)
         from gf_guild_inv i join gf_guilds g on g.key = i.gkey where i.name_key = k), '[]'::jsonb);
end $function$;

-- Einladung annehmen oder ablehnen
create or replace function public.gf_guild_inv_answer(p_name text, p_pin text, p_gkey text, p_yes boolean)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  if not exists(select 1 from gf_guild_inv where gkey = p_gkey and name_key = k) then return 'none'; end if;
  if not p_yes then delete from gf_guild_inv where gkey = p_gkey and name_key = k; return 'ok'; end if;
  if (select guild from gf_players where name_key = k) is not null then return 'inguild'; end if;
  if not exists(select 1 from gf_guilds where key = p_gkey) then delete from gf_guild_inv where gkey = p_gkey; return 'none'; end if;
  if (select count(*) from gf_players where guild = p_gkey) >= 20 then return 'full'; end if;
  update gf_players set guild = p_gkey where name_key = k;
  delete from gf_guild_inv where name_key = k;
  delete from gf_guild_req where name_key = k;
  return 'ok';
end $function$;

-- ===== Verwaltung für den Anführer =====
create or replace function public.gf_guild_admin2(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return null; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null or (select leader from gf_guilds where key = gk) <> k then return null; end if;
  return jsonb_build_object(
    'open', (select open from gf_guilds where key = gk),
    'name', (select name from gf_guilds where key = gk),
    'tag', (select tag from gf_guilds where key = gk),
    'descr', (select descr from gf_guilds where key = gk),
    'reqs', coalesce((select jsonb_agg(jsonb_build_object('n', p.name, 'l', p.lvl, 'r', p.rank) order by q.created)
                      from gf_guild_req q join gf_players p on p.name_key = q.name_key
                      where q.gkey = gk and p.guild is null), '[]'::jsonb),
    'invs', coalesce((select jsonb_agg(jsonb_build_object('n', p.name, 'l', p.lvl, 'r', p.rank) order by i.created desc)
                      from gf_guild_inv i join gf_players p on p.name_key = i.name_key
                      where i.gkey = gk and p.guild is null), '[]'::jsonb));
end $function$;

-- Name, Kürzel und Beschreibung ändern
create or replace function public.gf_guild_edit(p_name text, p_pin text, p_gname text, p_tag text, p_descr text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text; n text := trim(coalesce(p_gname, '')); t text := upper(trim(coalesce(p_tag, '')));
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null or (select leader from gf_guilds where key = gk) <> k then return 'notleader'; end if;
  if length(n) < 3 or length(n) > 20 or t !~ '^[A-Z0-9]{2,4}$' then return 'bad'; end if;
  if exists(select 1 from gf_guilds where lower(name) = lower(n) and key <> gk) then return 'taken'; end if;
  update gf_guilds set name = n, tag = t, descr = left(coalesce(p_descr, ''), 300) where key = gk;
  return 'ok';
end $function$;

-- Einladung zurückziehen, Anführer übergeben
create or replace function public.gf_guild_manage2(p_name text, p_pin text, p_act text, p_target text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text; t text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null or (select leader from gf_guilds where key = gk) <> k then return 'notleader'; end if;
  select name_key into t from gf_players where lower(name) = lower(p_target) limit 1;
  if t is null then return 'none'; end if;
  if p_act = 'uninv' then
    delete from gf_guild_inv where gkey = gk and name_key = t; return 'ok';
  elsif p_act = 'leader' then
    if (select guild from gf_players where name_key = t) is distinct from gk then return 'none'; end if;
    update gf_guilds set leader = t where key = gk; return 'ok';
  end if;
  return 'bad';
end $function$;

-- Beschreibung für alle Mitglieder
create or replace function public.gf_guild_descr(p_gkey text)
returns text language sql security definer set search_path to 'public' as $function$
  select coalesce((select descr from gf_guilds where key = p_gkey), '');
$function$;

-- ===== Live-Raid: Gildenmitglieder kämpfen zusammen gegen ein Monster =====
create table if not exists public.gf_raids(
  id bigint generated always as identity primary key,
  gkey text not null,
  starter text,
  mon text,
  lvl int not null default 1,
  hp double precision not null default 1,
  status text not null default 'active',
  parts jsonb not null default '{}'::jsonb,
  log jsonb not null default '[]'::jsonb,
  seq int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists gf_raids_gkey on public.gf_raids(gkey, status);
alter table public.gf_raids enable row level security;
revoke all on public.gf_raids from anon, authenticated;

-- Raid starten oder einem laufenden Raid der eigenen Gilde beitreten
create or replace function public.gf_raid_start(p_name text, p_pin text, p_mon text, p_lvl int, p_kk double precision, p_look jsonb)
returns setof public.gf_raids language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text; rid bigint;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null then raise exception 'noguild'; end if;
  update gf_raids set status = 'expired' where status = 'active' and updated_at < now() - interval '3 minutes';
  select id into rid from gf_raids where gkey = gk and status = 'active' order by id desc limit 1;
  if rid is null then
    insert into gf_raids(gkey, starter, mon, lvl) values (gk, p_name, left(p_mon, 40), greatest(1, p_lvl)) returning id into rid;
  end if;
  update gf_raids set parts = parts || jsonb_build_object(k, jsonb_build_object('n', p_name, 'kk', p_kk, 'look', p_look,
      't', extract(epoch from now()), 'dmg', coalesce((parts->k->>'dmg')::float, 0))), updated_at = now()
   where id = rid;
  return query select * from gf_raids where id = rid;
end $function$;

-- Treffer melden (Anteil der Monster-HP, 0 bis 1)
create or replace function public.gf_raid_hit(p_name text, p_pin text, p_id bigint, p_frac double precision, p_sk text)
returns setof public.gf_raids language plpgsql security definer set search_path to 'public' as $function$
declare k text; f double precision := least(1, greatest(0, coalesce(p_frac, 0)));
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  update gf_raids r set
    hp = greatest(0, r.hp - f),
    seq = r.seq + 1,
    status = case when r.hp - f <= 0.000001 then 'won' else r.status end,
    log = (select coalesce(jsonb_agg(e order by (e->>'s')::int), '[]'::jsonb) from (
             select e from jsonb_array_elements(r.log || jsonb_build_array(jsonb_build_object('s', r.seq + 1, 'n', p_name, 'f', f, 'sk', left(coalesce(p_sk, ''), 30)))) e
             order by (e->>'s')::int desc limit 30) x),
    parts = jsonb_set(r.parts, array[k], (r.parts->k) || jsonb_build_object('t', extract(epoch from now()), 'dmg', coalesce((r.parts->k->>'dmg')::float, 0) + f)),
    updated_at = now()
  where r.id = p_id and r.status = 'active' and r.parts ? k;
  return query select * from gf_raids where id = p_id;
end $function$;

-- Raid-Stand holen (hält dich als "dabei" markiert)
create or replace function public.gf_raid_get(p_name text, p_pin text, p_id bigint)
returns setof public.gf_raids language plpgsql security definer set search_path to 'public' as $function$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  update gf_raids set parts = jsonb_set(parts, array[k], (parts->k) || jsonb_build_object('t', extract(epoch from now()))), updated_at = now()
   where id = p_id and status = 'active' and parts ? k;
  return query select * from gf_raids where id = p_id;
end $function$;

-- Raid verlassen
create or replace function public.gf_raid_leave(p_name text, p_pin text, p_id bigint)
returns void language plpgsql security definer set search_path to 'public' as $function$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  update gf_raids set parts = parts - k, updated_at = now() where id = p_id and status = 'active';
  update gf_raids set status = 'expired' where id = p_id and status = 'active' and parts = '{}'::jsonb;
end $function$;

-- Laufender Raid der eigenen Gilde
create or replace function public.gf_raid_poll(p_name text, p_pin text)
returns setof public.gf_raids language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null then return; end if;
  update gf_raids set status = 'expired' where gkey = gk and status = 'active' and updated_at < now() - interval '3 minutes';
  return query select * from gf_raids where gkey = gk and status = 'active' order by id desc limit 1;
end $function$;

grant execute on function public.gf_guild_invite(text,text,text) to anon, authenticated;
grant execute on function public.gf_guild_invites(text,text) to anon, authenticated;
grant execute on function public.gf_guild_inv_answer(text,text,text,boolean) to anon, authenticated;
grant execute on function public.gf_guild_admin2(text,text) to anon, authenticated;
grant execute on function public.gf_guild_edit(text,text,text,text,text) to anon, authenticated;
grant execute on function public.gf_guild_manage2(text,text,text,text) to anon, authenticated;
grant execute on function public.gf_guild_descr(text) to anon, authenticated;
grant execute on function public.gf_raid_start(text,text,text,int,double precision,jsonb) to anon, authenticated;
grant execute on function public.gf_raid_hit(text,text,bigint,double precision,text) to anon, authenticated;
grant execute on function public.gf_raid_get(text,text,bigint) to anon, authenticated;
grant execute on function public.gf_raid_leave(text,text,bigint) to anon, authenticated;
grant execute on function public.gf_raid_poll(text,text) to anon, authenticated;

notify pgrst, 'reload schema';

create role anon; create role authenticated; create role service_role;
create table public.gf_players(name_key text primary key, name text, pin text, guild text, lvl int default 1, rank text default 'E', kk double precision default 0, data text, seen timestamptz default now());
create table public.gf_guilds(key text primary key, name text, tag text, leader text, descr text, boss_lvl int default 1, created timestamptz default now());
create function public.gf_auth(p_name text, p_pin text) returns text language sql stable security definer as $$ select name_key from gf_players where name_key=lower(trim(p_name)) and pin=p_pin $$;
create function public.gf_load(p_name text, p_pin text) returns text language sql stable security definer as $$ select data from gf_players where name_key=lower(trim(p_name)) and pin=p_pin $$;
create function public.gf_owner_check(p_secret text) returns boolean language sql stable as $$ select p_secret='x' $$;
create function public.gf_save(p_name text,p_pin text,p_save text,p_lvl int,p_rank text,p_reb int,p_vil text) returns boolean language plpgsql security definer set search_path=public as $$
begin update gf_players set data=p_save,lvl=p_lvl,rank=p_rank,seen=now() where name_key=lower(trim(p_name)) and pin=p_pin; return found; end $$;
create function public.gf_register(p_name text,p_pin text,p_vil text) returns boolean language plpgsql security definer set search_path=public as $$
begin insert into gf_players(name_key,name,pin,data) values(lower(trim(p_name)),trim(p_name),p_pin,'{}') on conflict do nothing; return found; end $$;
create function public.gf_stats(p_name text,p_pin text,p_kk double precision,p_tower int) returns void language sql security definer as $$ update gf_players set kk=p_kk where name_key=lower(trim(p_name)) and pin=p_pin $$;

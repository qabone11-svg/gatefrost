-- GATEFROST Gilden-Update: Beitrittsanfragen, Rauswerfen, offen/geschlossen
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

alter table public.gf_guilds add column if not exists open boolean not null default false;

create table if not exists public.gf_guild_req(
  gkey text not null,
  name_key text not null,
  created timestamptz not null default now(),
  primary key (gkey, name_key)
);
alter table public.gf_guild_req enable row level security;
revoke all on public.gf_guild_req from anon, authenticated;

-- Beitreten: bei geschlossener Gilde wird nur eine Anfrage gestellt
create or replace function public.gf_guild_join(p_name text, p_pin text, p_gkey text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  if (select guild from gf_players where name_key = k) is not null then return 'inguild'; end if;
  if not exists(select 1 from gf_guilds where key = p_gkey) then return 'none'; end if;
  if (select count(*) from gf_players where guild = p_gkey) >= 20 then return 'full'; end if;
  if not (select open from gf_guilds where key = p_gkey) then
    insert into gf_guild_req(gkey, name_key) values (p_gkey, k) on conflict do nothing;
    return 'req';
  end if;
  update gf_players set guild = p_gkey where name_key = k;
  delete from gf_guild_req where name_key = k;
  return 'ok';
end $function$;

-- Nur für den Anführer: Einstellungen und offene Anfragen
create or replace function public.gf_guild_admin(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return null; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null or (select leader from gf_guilds where key = gk) <> k then return null; end if;
  delete from gf_guild_req where created < now() - interval '7 days';
  return jsonb_build_object(
    'open', (select open from gf_guilds where key = gk),
    'reqs', coalesce((select jsonb_agg(jsonb_build_object('n', p.name, 'l', p.lvl, 'r', p.rank) order by q.created)
                      from gf_guild_req q join gf_players p on p.name_key = q.name_key
                      where q.gkey = gk and p.guild is null), '[]'::jsonb));
end $function$;

-- Anführer: Anfrage annehmen / ablehnen, Mitglied rauswerfen, Gilde öffnen/schliessen
create or replace function public.gf_guild_manage(p_name text, p_pin text, p_act text, p_target text)
returns text language plpgsql security definer set search_path to 'public' as $function$
declare k text; gk text; t text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  select guild into gk from gf_players where name_key = k;
  if gk is null or (select leader from gf_guilds where key = gk) <> k then return 'notleader'; end if;
  if p_act = 'open' then update gf_guilds set open = true where key = gk; return 'ok'; end if;
  if p_act = 'close' then update gf_guilds set open = false where key = gk; return 'ok'; end if;
  select name_key into t from gf_players where lower(name) = lower(p_target) limit 1;
  if t is null then return 'none'; end if;
  if p_act = 'accept' then
    if not exists(select 1 from gf_guild_req where gkey = gk and name_key = t) then return 'none'; end if;
    if (select guild from gf_players where name_key = t) is not null then delete from gf_guild_req where name_key = t; return 'inguild'; end if;
    if (select count(*) from gf_players where guild = gk) >= 20 then return 'full'; end if;
    update gf_players set guild = gk where name_key = t;
    delete from gf_guild_req where name_key = t;
    return 'ok';
  elsif p_act = 'decline' then
    delete from gf_guild_req where gkey = gk and name_key = t;
    return 'ok';
  elsif p_act = 'kick' then
    if t = k then return 'self'; end if;
    update gf_players set guild = null where name_key = t and guild = gk;
    return 'ok';
  end if;
  return 'bad';
end $function$;

grant execute on function public.gf_guild_join(text,text,text) to anon, authenticated;
grant execute on function public.gf_guild_admin(text,text) to anon, authenticated;
grant execute on function public.gf_guild_manage(text,text,text,text) to anon, authenticated;

-- Supabase sofort Bescheid geben, dass es neue Funktionen gibt
notify pgrst, 'reload schema';

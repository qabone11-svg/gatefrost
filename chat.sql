-- GATEFROST: Chat (Welt + Gilde)
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create table if not exists public.gf_chat(
  id bigint generated always as identity primary key,
  ch text not null,              -- 'w' = Welt, sonst Gilden-Schlüssel
  name_key text not null,
  name text not null,
  txt text not null,
  at timestamptz not null default now(),
  del boolean not null default false
);
create index if not exists gf_chat_ch on public.gf_chat(ch, id desc);
create table if not exists public.gf_chat_mute(name_key text primary key, until timestamptz not null);
alter table public.gf_chat enable row level security;
alter table public.gf_chat_mute enable row level security;
revoke all on public.gf_chat, public.gf_chat_mute from anon, authenticated;

create or replace function public.gf_chat_clean(t text)
returns text language sql immutable as $f$
  select regexp_replace(t, '(hurens[oö]hn\w*|fick\w*|wichser\w*|arschloch\w*|fotze\w*|missgeburt\w*|schlampe\w*|nigg\w*|neger\w*|spast\w*|fuck\w*|bitch\w*|motherf\w*)', '***', 'gi');
$f$;

-- Nachricht senden: p_ch = 'w' (Welt) oder 'g' (eigene Gilde)
create or replace function public.gf_chat_send(p_name text, p_pin text, p_ch text, p_txt text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; nm text; gk text; c text; t text := btrim(regexp_replace(coalesce(p_txt, ''), '\s+', ' ', 'g'));
begin
  k := gf_auth(p_name, p_pin); if k is null then return 'auth'; end if;
  if t = '' then return 'empty'; end if;
  t := gf_chat_clean(left(t, 200));
  if exists(select 1 from gf_chat_mute where name_key = k and until > now()) then return 'muted'; end if;
  if exists(select 1 from gf_chat where name_key = k and at > now() - interval '2 seconds') then return 'slow'; end if;
  select name, guild into nm, gk from gf_players where name_key = k;
  if p_ch = 'g' then if gk is null then return 'noguild'; end if; c := gk; else c := 'w'; end if;
  insert into gf_chat(ch, name_key, name, txt) values (c, k, coalesce(nm, p_name), t);
  if random() < 0.05 then delete from gf_chat where at < now() - interval '7 days'; end if;
  return 'ok';
end $f$;

-- Letzte Nachrichten eines Kanals
create or replace function public.gf_chat_get(p_name text, p_pin text, p_ch text)
returns table(id bigint, n text, t text, at timestamptz, mine boolean)
language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text; c text;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  if p_ch = 'g' then select guild into gk from gf_players where name_key = k; if gk is null then return; end if; c := gk; else c := 'w'; end if;
  return query select x.id, x.name, x.txt, x.at, x.name_key = k from (
    select m.* from gf_chat m where m.ch = c and not m.del order by m.id desc limit 80) x order by x.id;
end $f$;

-- Neueste Nachricht pro Kanal (für den roten Punkt)
create or replace function public.gf_chat_head(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare k text; gk text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return null; end if;
  select guild into gk from gf_players where name_key = k;
  return jsonb_build_object(
    'w', coalesce((select max(id) from gf_chat where ch = 'w' and not del and name_key <> k), 0),
    'g', case when gk is null then 0 else coalesce((select max(id) from gf_chat where ch = gk and not del and name_key <> k), 0) end);
end $f$;

-- Owner: Nachricht löschen
create or replace function public.gf_owner_chat_del(p_secret text, p_id bigint)
returns text language plpgsql security definer set search_path to 'public' as $f$
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  update gf_chat set del = true where id = p_id; return 'ok';
end $f$;

-- Owner: Spieler stumm schalten (Minuten, 0 = wieder freigeben)
create or replace function public.gf_owner_chat_mute(p_secret text, p_name text, p_min int)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text;
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  select name_key into k from gf_players where lower(name) = lower(trim(p_name)) limit 1;
  if k is null then return 'none'; end if;
  if coalesce(p_min, 0) <= 0 then delete from gf_chat_mute where name_key = k;
  else insert into gf_chat_mute values (k, now() + make_interval(mins => p_min)) on conflict (name_key) do update set until = excluded.until; end if;
  return 'ok';
end $f$;

grant execute on function public.gf_chat_send(text,text,text,text), public.gf_chat_get(text,text,text), public.gf_chat_head(text,text),
  public.gf_owner_chat_del(text,bigint), public.gf_owner_chat_mute(text,text,int) to anon, authenticated;

notify pgrst, 'reload schema';

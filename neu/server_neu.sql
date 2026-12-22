-- =====================================================================
-- Gatefrost NEU – Server-Erweiterung: Gildendorf, Arena, Gildenkampf
-- Im Supabase-Projekt "gatefrost-test" im SQL Editor ausführen (Run).
-- Fügt nur Neues hinzu, löscht und ändert keine bestehenden Daten.
-- Darf mehrmals ausgeführt werden. Bei der Frage zu RLS: "Run without RLS"
-- ist hier egal – die neue Tabelle bekommt RLS automatisch (nur über die
-- Funktionen erreichbar).
-- =====================================================================

-- ---------- Hilfen: sicher lesen, ohne bei kaputten Spielständen abzustürzen ----------
create or replace function public.gf2_int(p text, lo int, hi int, def int)
returns int language plpgsql immutable as $$
begin
  return least(hi, greatest(lo, coalesce(round(p::numeric)::int, def)));
exception when others then return def;
end $$;

-- Kämpfer-Karte eines Spielers aus seinem Spielstand (nur Spielwerte, nie PIN o. Ä.)
create or replace function public.gf2_card(p_key text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare r gf_players; j jsonb; lo jsonb;
begin
  select * into r from gf_players where name_key = p_key;
  if r.name_key is null or r.save is null or left(r.save, 1) <> '{' then return null; end if;
  begin j := r.save::jsonb; exception when others then return null; end;
  if not (j ? 'tut' and j ? 'bld' and j ? 'fig' and jsonb_typeof(j->'bld') = 'object' and jsonb_typeof(j->'st') = 'object') then return null; end if;
  begin
    select coalesce(jsonb_agg(x), '[]'::jsonb) into lo
      from (select left(x, 20) x from jsonb_array_elements_text(j->'lo') x limit 4) y;
  exception when others then lo := '[]'::jsonb; end;
  return jsonb_build_object(
    'k', r.name_key, 'n', r.name,
    'l', gf2_int(j->>'lvl', 1, 250, 1),
    'fig', case when j->>'fig' = 'f' then 'f' else 'm' end,
    'out', gf2_int(j->>'out', 0, 9, 0),
    'st', jsonb_build_object('str', gf2_int(j->'st'->>'str', 0, 1000, 5), 'vit', gf2_int(j->'st'->>'vit', 0, 1000, 5),
                             'gei', gf2_int(j->'st'->>'gei', 0, 1000, 5), 'tem', gf2_int(j->'st'->>'tem', 0, 1000, 5)),
    'sm', gf2_int(j->'bld'->>'schmiede', 0, 50, 0),
    'h', gf2_int(j->'bld'->>'huette', 1, 50, 1),
    'lo', lo,
    'on', coalesce(r.last_seen > now() - interval '10 minutes', false));
end $$;

-- ---------- Gildendorf: alle Mitglieder mit Figur, Outfit und Hütte ----------
create or replace function public.gf2_guild(p_name text, p_pin text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare k text; g gf_guilds;
begin
  k := gf_auth(p_name, p_pin); if k is null then return null; end if;
  select gg.* into g from gf_guilds gg join gf_players p on p.guild = gg.key where p.name_key = k;
  if g.key is null then return jsonb_build_object('g', null); end if;
  return jsonb_build_object('g', jsonb_build_object('key', g.key, 'name', g.name, 'tag', g.tag,
      'leader', (select name from gf_players where name_key = g.leader), 'lead', g.leader = k),
    'm', coalesce((select jsonb_agg(c order by (c->>'l')::int desc)
                     from (select coalesce(gf2_card(p.name_key), jsonb_build_object('k', p.name_key, 'n', p.name, 'l', p.lvl, 'fig', 'm', 'out', 0, 'h', 1,
                                     'on', coalesce(p.last_seen > now() - interval '10 minutes', false))) c
                             from gf_players p where p.guild = g.key limit 20) x), '[]'::jsonb));
end $$;

-- Kämpfer einer anderen Gilde (für den Gildenkampf)
create or replace function public.gf2_guild_cards(p_name text, p_pin text, p_gkey text)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(c) from (select gf2_card(p.name_key) c from gf_players p where p.guild = p_gkey limit 20) x where c is not null), '[]'::jsonb);
end $$;

-- ---------- Arena: Duelle gegen die Helden anderer Spieler ----------
create table if not exists public.gf2_arena (
  name_key text primary key,
  pts int not null default 1000,
  w int not null default 0,
  l int not null default 0,
  day date,
  n int not null default 0,
  fight bigint,
  opp text,
  t0 timestamptz,
  updated timestamptz not null default now());
alter table public.gf2_arena enable row level security;
create sequence if not exists public.gf2_arena_seq;

create or replace function public.gf2_arena_me(k text)
returns gf2_arena language plpgsql security definer set search_path to 'public' as $$
declare r gf2_arena;
begin
  insert into gf2_arena(name_key) values (k) on conflict (name_key) do nothing;
  update gf2_arena set day = current_date, n = 0 where name_key = k and (day is null or day <> current_date);
  select * into r from gf2_arena where name_key = k;
  return r;
end $$;

create or replace function public.gf2_arena_list(p_name text, p_pin text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text; me gf2_arena;
begin
  k := gf_auth(p_name, p_pin); if k is null then return null; end if;
  me := gf2_arena_me(k);
  return jsonb_build_object('pts', me.pts, 'w', me.w, 'l', me.l, 'left', greatest(0, 20 - me.n),
    'pos', (select count(*) + 1 from gf2_arena a where a.pts > me.pts),
    'opps', coalesce((select jsonb_agg(c || jsonb_build_object('pts', pts) order by d)
       from (select gf2_card(p.name_key) c, coalesce(a.pts, 1000) pts, abs(coalesce(a.pts, 1000) - me.pts) + random() * 120 d
               from gf_players p left join gf2_arena a on a.name_key = p.name_key
              where p.name_key <> k and p.last_seen > now() - interval '60 days' and p.save like '{%"tut"%'
              order by abs(coalesce(a.pts, 1000) - me.pts) + random() * 120 limit 30) x
      where c is not null limit 5), '[]'::jsonb),
    'top', coalesce((select jsonb_agg(jsonb_build_object('n', p.name, 'pts', a.pts, 'l', p.lvl) order by a.pts desc)
       from (select * from gf2_arena order by pts desc limit 20) a join gf_players p on p.name_key = a.name_key), '[]'::jsonb));
end $$;

create or replace function public.gf2_arena_start(p_name text, p_pin text, p_opp text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text; me gf2_arena; c jsonb; id bigint;
begin
  k := gf_auth(p_name, p_pin); if k is null then return jsonb_build_object('e', 'auth'); end if;
  me := gf2_arena_me(k);
  if me.n >= 20 then return jsonb_build_object('e', 'limit'); end if;
  if lower(p_opp) = k then return jsonb_build_object('e', 'self'); end if;
  c := gf2_card(lower(p_opp)); if c is null then return jsonb_build_object('e', 'none'); end if;
  id := nextval('gf2_arena_seq');
  update gf2_arena set fight = id, opp = lower(p_opp), t0 = now(), n = n + 1, updated = now() where name_key = k;
  return jsonb_build_object('id', id, 'c', c, 'pts', coalesce((select pts from gf2_arena where name_key = lower(p_opp)), 1000));
end $$;

create or replace function public.gf2_arena_end(p_name text, p_pin text, p_id bigint, p_win boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare k text; me gf2_arena; po int; ex double precision; d int;
begin
  k := gf_auth(p_name, p_pin); if k is null then return jsonb_build_object('e', 'auth'); end if;
  select * into me from gf2_arena where name_key = k for update;
  if me.fight is null or me.fight <> p_id then return jsonb_build_object('e', 'gone'); end if;
  if now() - me.t0 > interval '20 minutes' then
    update gf2_arena set fight = null where name_key = k; return jsonb_build_object('e', 'late'); end if;
  if p_win and now() - me.t0 < interval '6 seconds' then return jsonb_build_object('e', 'fast'); end if;
  po := coalesce((select pts from gf2_arena where name_key = me.opp), 1000);
  ex := 1 / (1 + power(10, (po - me.pts) / 400.0));
  d := round(32 * ((case when p_win then 1 else 0 end) - ex));
  if p_win then d := greatest(d, 5); else d := least(d, -3); end if;
  update gf2_arena set pts = greatest(0, pts + d), w = w + case when p_win then 1 else 0 end, l = l + case when p_win then 0 else 1 end,
         fight = null, updated = now() where name_key = k;
  return jsonb_build_object('pts', greatest(0, me.pts + d), 'd', d);
end $$;

-- ---------- Rechte: Hilfsfunktionen nur intern, Spiel-Funktionen für das Spiel ----------
revoke execute on function public.gf2_card(text) from anon, authenticated, public;
revoke execute on function public.gf2_arena_me(text) from anon, authenticated, public;
grant execute on function public.gf2_guild(text, text) to anon, authenticated;
grant execute on function public.gf2_guild_cards(text, text, text) to anon, authenticated;
grant execute on function public.gf2_arena_list(text, text) to anon, authenticated;
grant execute on function public.gf2_arena_start(text, text, text) to anon, authenticated;
grant execute on function public.gf2_arena_end(text, text, bigint, boolean) to anon, authenticated;

select 'Gatefrost NEU Server-Erweiterung ist bereit' as fertig;

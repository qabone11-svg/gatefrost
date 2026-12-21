-- GATEFROST Update 89: Weltboss + Freunde einladen
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create table if not exists public.gf_wb(
  wk date primary key,
  hp int not null,
  mx int not null
);
create table if not exists public.gf_wb_hits(
  wk date not null,
  nk text not null,
  n text not null default '',
  pts int not null default 0,
  day date,
  dn int not null default 0,
  claimed boolean not null default false,
  primary key (wk, nk)
);
create table if not exists public.gf_ref(
  nk text primary key,
  ref text not null,
  at timestamptz not null default now(),
  claimed boolean not null default false
);
create index if not exists gf_ref_ref on public.gf_ref(ref);
alter table public.gf_wb enable row level security;
alter table public.gf_wb_hits enable row level security;
alter table public.gf_ref enable row level security;
revoke all on public.gf_wb, public.gf_wb_hits, public.gf_ref from anon, authenticated;

-- aktuelle Weltboss-Woche (Montag), Boss hat 3000 HP (= 30 volle Siege)
create or replace function public.gf_wb_cur() returns date language plpgsql security definer set search_path to 'public' as $f$
declare w date := date_trunc('week', now() at time zone 'Europe/Zurich')::date;
begin
  insert into gf_wb(wk, hp, mx) values (w, 3000, 3000) on conflict (wk) do nothing;
  return w;
end $f$;

create or replace function public.gf_wb_get(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; w date; b gf_wb; h gf_wb_hits; today date := (now() at time zone 'Europe/Zurich')::date; rk int; tp jsonb; pl int;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  w := gf_wb_cur();
  select * into b from gf_wb where wk = w;
  select * into h from gf_wb_hits where wk = w and nk = k;
  select count(*) into pl from gf_wb_hits where wk = w and pts > 0;
  select coalesce(jsonb_agg(jsonb_build_object('n', x.n, 'pts', x.pts) order by x.pts desc), '[]'::jsonb) into tp
    from (select n, pts from gf_wb_hits where wk = w and pts > 0 order by pts desc limit 10) x;
  if coalesce(h.pts, 0) > 0 then select count(*) + 1 into rk from gf_wb_hits where wk = w and pts > h.pts; end if;
  return jsonb_build_object('wk', w, 'hp', b.hp, 'mx', b.mx, 'my', coalesce(h.pts, 0),
    'left', 3 - case when h.day = today then h.dn else 0 end, 'rank', rk, 'players', pl, 'top', tp, 'claimed', coalesce(h.claimed, false));
end $f$;

create or replace function public.gf_wb_hit(p_name text, p_pin text, p_pts int) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; w date; b gf_wb; h gf_wb_hits; today date := (now() at time zone 'Europe/Zurich')::date; p int; nm text;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  w := gf_wb_cur();
  select * into b from gf_wb where wk = w for update;
  if b.hp <= 0 then raise exception 'dead'; end if;
  p := greatest(0, least(100, coalesce(p_pts, 0)));
  select name into nm from gf_players where name_key = k;
  insert into gf_wb_hits(wk, nk, n) values (w, k, coalesce(nm, p_name)) on conflict (wk, nk) do nothing;
  select * into h from gf_wb_hits where wk = w and nk = k for update;
  if h.day = today and h.dn >= 3 then raise exception 'limit'; end if;
  update gf_wb_hits set pts = pts + p, n = coalesce(nm, p_name),
         dn = case when day = today then dn + 1 else 1 end, day = today
   where wk = w and nk = k;
  update gf_wb set hp = greatest(0, hp - p) where wk = w;
  return public.gf_wb_get(p_name, p_pin);
end $f$;

create or replace function public.gf_wb_claim(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; w date; b gf_wb; h gf_wb_hits; rk int; total int;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  w := gf_wb_cur();
  select * into b from gf_wb where wk = w;
  if b.hp > 0 then raise exception 'alive'; end if;
  select * into h from gf_wb_hits where wk = w and nk = k for update;
  if h.nk is null or h.pts <= 0 then raise exception 'none'; end if;
  if h.claimed then raise exception 'claimed'; end if;
  select count(*) + 1 into rk from gf_wb_hits where wk = w and pts > h.pts;
  select count(*) into total from gf_wb_hits where wk = w and pts > 0;
  update gf_wb_hits set claimed = true where wk = w and nk = k;
  return jsonb_build_object('rank', rk, 'of', total);
end $f$;

-- Freunde einladen: wird einmal beim neuen Spieler gespeichert (nur bis Level 5)
create or replace function public.gf_ref_set(p_name text, p_pin text, p_ref text) returns boolean
language plpgsql security definer set search_path to 'public' as $f$
declare k text; r text := lower(trim(coalesce(p_ref, ''))); lv int;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  if r = k then raise exception 'self'; end if;
  if not exists (select 1 from gf_players where name_key = r) then raise exception 'nouser'; end if;
  if exists (select 1 from gf_ref where nk = k) then raise exception 'exists'; end if;
  select lvl into lv from gf_players where name_key = k;
  if coalesce(lv, 1) > 5 then raise exception 'old'; end if;
  insert into gf_ref(nk, ref) values (k, r);
  return true;
end $f$;

create or replace function public.gf_ref_info(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; t int; rd int; d int;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select count(*) into t from gf_ref where ref = k;
  select count(*) into rd from gf_ref f join gf_players p on p.name_key = f.nk where f.ref = k and p.lvl >= 10;
  select count(*) into d from gf_ref where ref = k and claimed;
  return jsonb_build_object('total', t, 'ready', rd, 'done', d);
end $f$;

create or replace function public.gf_ref_claim(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; n int;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  with u as (
    update gf_ref f set claimed = true
     where f.ref = k and not f.claimed and exists (select 1 from gf_players p where p.name_key = f.nk and p.lvl >= 10)
    returning 1)
  select count(*) into n from u;
  return jsonb_build_object('new', n);
end $f$;

grant execute on function public.gf_wb_get(text,text), public.gf_wb_hit(text,text,int), public.gf_wb_claim(text,text),
  public.gf_ref_set(text,text,text), public.gf_ref_info(text,text), public.gf_ref_claim(text,text) to anon, authenticated;
notify pgrst, 'reload schema';

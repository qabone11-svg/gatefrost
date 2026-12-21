-- GATEFROST Update 90: Zuschauer-Modus für Live-Duelle
-- Einmal komplett im Supabase SQL Editor ausführen (Run). Zuschauer können nur zusehen und Emojis senden – nie den Kampf beeinflussen.

create table if not exists public.gf_spec(
  duel_id bigint not null,
  nk text not null,
  side text,
  seen timestamptz not null default now(),
  rxat timestamptz,
  primary key (duel_id, nk)
);
create table if not exists public.gf_spec_rx(
  id bigint generated always as identity primary key,
  duel_id bigint not null,
  n text not null,
  e text not null,
  at timestamptz not null default now()
);
create index if not exists gf_spec_rx_d on public.gf_spec_rx(duel_id, id);
alter table public.gf_spec enable row level security;
alter table public.gf_spec_rx enable row level security;
revoke all on public.gf_spec, public.gf_spec_rx from anon, authenticated;

-- Zuschauerzahlen + neue Emoji-Reaktionen eines Duells
create or replace function public.gf_spec_info(p_id bigint, p_rx bigint) returns jsonb
language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object(
    'va', (select count(*) from gf_spec where duel_id = p_id and seen > now() - interval '15 seconds' and side = 'a'),
    'vb', (select count(*) from gf_spec where duel_id = p_id and seen > now() - interval '15 seconds' and side = 'b'),
    'vn', (select count(*) from gf_spec where duel_id = p_id and seen > now() - interval '15 seconds'),
    'rx', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'n', n, 'e', e) order by id), '[]'::jsonb)
             from (select id, n, e from gf_spec_rx where duel_id = p_id and id > coalesce(p_rx, 0)
                     and at > now() - interval '20 seconds' order by id desc limit 30) x));
$f$;

-- Übersicht: alle laufenden Duelle
create or replace function public.gf_duel_live(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; res jsonb;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'a', d.a, 'b', d.b, 'a_hp', d.a_hp, 'b_hp', d.b_hp,
           'a_kk', d.a_kk, 'b_kk', d.b_kk, 'since', d.created_at,
           'vn', (select count(*) from gf_spec s where s.duel_id = d.id and s.seen > now() - interval '15 seconds'))
           order by d.updated_at desc), '[]'::jsonb) into res
    from gf_duels d where d.status = 'active' and d.updated_at > now() - interval '3 minutes';
  return res;
end $f$;

-- Zuschauen (Herzschlag alle ~1 s): nur öffentliche Infos, keine Abklingzeiten, Tränke, Schild- oder Ausweich-Zustände
create or replace function public.gf_duel_watch(p_name text, p_pin text, p_id bigint, p_side text, p_rx bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_duels; ln int; sd text := case when p_side in ('a', 'b') then p_side else null end;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select * into r from gf_duels where id = p_id;
  if r.id is null then raise exception 'gone'; end if;
  if lower(r.a) = k or lower(r.b) = k then raise exception 'fighter'; end if;
  if r.status = 'active' then
    insert into gf_spec(duel_id, nk, side, seen) values (p_id, k, sd, now())
      on conflict (duel_id, nk) do update set seen = now(), side = coalesce(excluded.side, gf_spec.side);
  end if;
  if random() < .02 then
    delete from gf_spec where seen < now() - interval '10 minutes';
    delete from gf_spec_rx where at < now() - interval '10 minutes';
  end if;
  ln := jsonb_array_length(r.log);
  return jsonb_build_object('id', r.id, 'a', r.a, 'b', r.b, 'a_look', r.a_look, 'b_look', r.b_look,
    'a_kk', r.a_kk, 'b_kk', r.b_kk, 'a_hp', r.a_hp, 'b_hp', r.b_hp, 'a_mp', r.a_mp, 'b_mp', r.b_mp,
    'status', r.status, 'winner', r.winner, 'ln', ln,
    'log', (select coalesce(jsonb_agg(jsonb_build_object('i', x.i - 1, 'by', x.e->'by', 'act', x.e->'act', 'sk', x.e->'sk', 'dmg', x.e->'dmg',
              'crit', x.e->'crit', 'heal', x.e->'heal', 'blocked', x.e->'blocked', 'brk', x.e->'brk', 'dodged', x.e->'dodged',
              'stun', x.e->'stun', 'ia', x.e->'ia', 'bz', x.e->'bz', 'ph', x.e->'ph') order by x.i), '[]'::jsonb)
            from jsonb_array_elements(r.log) with ordinality x(e, i) where x.i > ln - 30),
    'my', (select side from gf_spec where duel_id = p_id and nk = k))
    || public.gf_spec_info(p_id, p_rx);
end $f$;

-- Emoji-Reaktion (nur Zuschauer, höchstens alle 1,5 s)
create or replace function public.gf_spec_react(p_name text, p_pin text, p_id bigint, p_e text) returns boolean
language plpgsql security definer set search_path to 'public' as $f$
declare k text; s gf_spec; nm text;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  if p_e not in ('🔥', '😱', '👏', '😂', '💀', '❤️', '⚡', '👑') then raise exception 'emoji'; end if;
  select * into s from gf_spec where duel_id = p_id and nk = k for update;
  if s.nk is null or s.seen < now() - interval '15 seconds' then raise exception 'notwatching'; end if;
  if s.rxat is not null and s.rxat > now() - interval '1.5 seconds' then raise exception 'slow'; end if;
  update gf_spec set rxat = now() where duel_id = p_id and nk = k;
  select name into nm from gf_players where name_key = k;
  insert into gf_spec_rx(duel_id, n, e) values (p_id, coalesce(nm, p_name), p_e);
  return true;
end $f$;

-- Für die beiden Kämpfer: Zuschauerzahlen und Reaktionen sehen
create or replace function public.gf_duel_spec(p_name text, p_pin text, p_id bigint, p_rx bigint) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; r gf_duels;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select * into r from gf_duels where id = p_id;
  if r.id is null or (lower(r.a) <> k and lower(r.b) <> k) then raise exception 'notyours'; end if;
  return public.gf_spec_info(p_id, p_rx);
end $f$;

grant execute on function public.gf_duel_live(text,text), public.gf_duel_watch(text,text,bigint,text,bigint),
  public.gf_spec_react(text,text,bigint,text), public.gf_duel_spec(text,text,bigint,bigint) to anon, authenticated;
notify pgrst, 'reload schema';

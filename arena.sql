-- GATEFROST Arena: Live-Duell 1 gegen 1
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create table if not exists public.gf_duels(
  id bigint generated always as identity primary key,
  a text not null, b text not null,
  a_look jsonb, b_look jsonb,
  a_kk double precision not null default 1, b_kk double precision not null default 1,
  a_hp int not null default 1000, b_hp int not null default 1000,
  a_sk int not null default 3, b_sk int not null default 3,
  a_he int not null default 2, b_he int not null default 2,
  a_def boolean not null default false, b_def boolean not null default false,
  turn text, status text not null default 'invited', winner text,
  log jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists gf_duels_a on public.gf_duels(lower(a));
create index if not exists gf_duels_b on public.gf_duels(lower(b));
alter table public.gf_duels enable row level security;
revoke all on public.gf_duels from anon, authenticated;

-- Prüft Name + PIN über die bestehende Ladefunktion
create or replace function public.gf_duel_auth(p_name text, p_pin text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if length(coalesce(public.gf_load(p_name, p_pin)::text, '')) < 5 then
    raise exception 'auth';
  end if;
end $$;

create or replace function public.gf_duel_invite(p_name text, p_pin text, p_to text, p_kk double precision, p_look jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(p_name) = lower(p_to) then raise exception 'self'; end if;
  update gf_duels set status = 'expired', updated_at = now()
   where (status = 'invited' and created_at < now() - interval '2 minutes')
      or (status = 'active' and updated_at < now() - interval '10 minutes');
  if exists(select 1 from gf_duels where status in ('invited','active')
            and (lower(a) in (lower(p_name), lower(p_to)) or lower(b) in (lower(p_name), lower(p_to)))) then
    raise exception 'busy';
  end if;
  insert into gf_duels(a, b, a_kk, a_look) values (p_name, p_to, greatest(1, p_kk), p_look) returning id into v_id;
  return v_id;
end $$;

create or replace function public.gf_duel_poll(p_name text, p_pin text)
returns setof public.gf_duels language plpgsql security definer set search_path = public as $$
begin
  perform public.gf_duel_auth(p_name, p_pin);
  update gf_duels set status = 'expired', updated_at = now()
   where (lower(a) = lower(p_name) or lower(b) = lower(p_name))
     and ((status = 'invited' and created_at < now() - interval '2 minutes')
       or (status = 'active' and updated_at < now() - interval '10 minutes'));
  return query select * from gf_duels
   where (lower(a) = lower(p_name) or lower(b) = lower(p_name))
     and (status in ('invited','active') or updated_at > now() - interval '2 minutes')
   order by id desc limit 5;
end $$;

create or replace function public.gf_duel_accept(p_name text, p_pin text, p_id bigint, p_kk double precision, p_look jsonb)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  update gf_duels set status = 'active', b_kk = greatest(1, p_kk), b_look = p_look,
         turn = case when random() < .5 then a else b end, updated_at = now()
   where id = p_id and lower(b) = lower(p_name) and status = 'invited'
     and created_at > now() - interval '2 minutes'
  returning * into r;
  if r.id is null then raise exception 'gone'; end if;
  return r;
end $$;

-- Ablehnen, Einladung zurückziehen oder aufgeben
create or replace function public.gf_duel_leave(p_name text, p_pin text, p_id bigint)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  update gf_duels set
     status = case when status = 'active' then 'done' else 'declined' end,
     winner = case when status = 'active' then (case when lower(a) = lower(p_name) then b else a end) else null end,
     log = case when status = 'active' then log || jsonb_build_object('by', p_name, 'act', 'quit') else log end,
     updated_at = now()
   where id = p_id and (lower(a) = lower(p_name) or lower(b) = lower(p_name)) and status in ('invited','active')
  returning * into r;
  return r;
end $$;

create or replace function public.gf_duel_act(p_name text, p_pin text, p_id bigint, p_act text)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare
  r gf_duels; ia boolean; ratio double precision;
  dmg int := 0; crit boolean := false; heal int := 0; blocked boolean := false;
  ahp int; bhp int; ask int; bsk int; ahe int; bhe int; adef boolean; bdef boolean; nturn text;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;

  if p_act = 'timeout' then
    if lower(r.turn) = lower(p_name) or r.updated_at > now() - interval '60 seconds' then raise exception 'early'; end if;
    update gf_duels set status = 'done', winner = p_name,
           log = log || jsonb_build_object('by', p_name, 'act', 'timeout'), updated_at = now()
     where id = p_id returning * into r;
    return r;
  end if;

  if lower(r.turn) <> lower(p_name) then raise exception 'turn'; end if;
  ahp := r.a_hp; bhp := r.b_hp; ask := r.a_sk; bsk := r.b_sk; ahe := r.a_he; bhe := r.b_he; adef := r.a_def; bdef := r.b_def;
  if ia then adef := false; else bdef := false; end if;

  if p_act = 'heal' then
    if (case when ia then ahe else bhe end) <= 0 then raise exception 'none'; end if;
    heal := 250;
    if ia then ahe := ahe - 1; ahp := least(1000, ahp + heal); else bhe := bhe - 1; bhp := least(1000, bhp + heal); end if;
  elsif p_act = 'def' then
    if ia then adef := true; else bdef := true; end if;
  elsif p_act in ('atk','skill') then
    if p_act = 'skill' then
      if (case when ia then ask else bsk end) <= 0 then raise exception 'none'; end if;
      if ia then ask := ask - 1; else bsk := bsk - 1; end if;
    end if;
    ratio := least(4, greatest(.25, (case when ia then r.a_kk else r.b_kk end) / (case when ia then r.b_kk else r.a_kk end)));
    dmg := round(110 * power(ratio, .75) * (case when p_act = 'skill' then 1.9 else 1 end) * (.85 + random() * .3));
    if random() < .18 then crit := true; dmg := round(dmg * 1.6); end if;
    if (case when ia then bdef else adef end) then
      blocked := true; dmg := round(dmg * .45);
      if ia then bdef := false; else adef := false; end if;
    end if;
    dmg := least(dmg, 450);
    if ia then bhp := greatest(0, bhp - dmg); else ahp := greatest(0, ahp - dmg); end if;
  else
    raise exception 'act';
  end if;

  nturn := case when ia then r.b else r.a end;
  update gf_duels set a_hp = ahp, b_hp = bhp, a_sk = ask, b_sk = bsk, a_he = ahe, b_he = bhe, a_def = adef, b_def = bdef,
         turn = nturn,
         status = case when ahp <= 0 or bhp <= 0 then 'done' else 'active' end,
         winner = case when ahp <= 0 or bhp <= 0 then p_name else null end,
         log = log || jsonb_build_object('by', p_name, 'act', p_act, 'dmg', dmg, 'crit', crit, 'heal', heal, 'blocked', blocked),
         updated_at = now()
   where id = p_id returning * into r;
  return r;
end $$;

grant execute on function public.gf_duel_invite(text,text,text,double precision,jsonb) to anon, authenticated;
grant execute on function public.gf_duel_poll(text,text) to anon, authenticated;
grant execute on function public.gf_duel_accept(text,text,bigint,double precision,jsonb) to anon, authenticated;
grant execute on function public.gf_duel_leave(text,text,bigint) to anon, authenticated;
grant execute on function public.gf_duel_act(text,text,bigint,text) to anon, authenticated;
revoke execute on function public.gf_duel_auth(text,text) from anon, authenticated, public;

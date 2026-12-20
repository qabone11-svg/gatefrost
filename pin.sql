-- GATEFROST PIN-Update: PIN vergessen -> Owner kontaktieren, Owner setzt neue PIN
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create table if not exists public.gf_pin_req(
  id bigint generated always as identity primary key,
  name text not null,
  msg text not null default '',
  created timestamptz not null default now(),
  done boolean not null default false
);
alter table public.gf_pin_req enable row level security;
revoke all on public.gf_pin_req from anon, authenticated;

-- Spieler (ohne PIN) bittet den Owner um eine neue PIN
create or replace function public.gf_pin_request(p_name text, p_msg text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare nm text;
begin
  select name into nm from gf_players where lower(name) = lower(trim(coalesce(p_name, ''))) limit 1;
  if nm is null then return 'none'; end if;
  if exists(select 1 from gf_pin_req where lower(name) = lower(nm) and not done and created > now() - interval '10 minutes') then return 'wait'; end if;
  insert into gf_pin_req(name, msg) values (nm, left(coalesce(p_msg, ''), 200));
  if to_regclass('public.gf_push_out') is not null then
    insert into gf_push_out(name_key, title, body, tag)
      select distinct name_key, '🔑 PIN-Anfrage', nm || ' hat die PIN vergessen und bittet um eine neue.', 'pin' from gf_push where name_key = 'ayo';
  end if;
  return 'ok';
end $f$;

-- Owner: offene Anfragen
create or replace function public.gf_owner_pinreqs(p_secret text)
returns jsonb language plpgsql security definer set search_path to 'public' as $f$
begin
  if not coalesce(gf_owner_check(p_secret), false) then return null; end if;
  delete from gf_pin_req where created < now() - interval '30 days';
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'msg', msg, 'at', created) order by created desc)
                   from gf_pin_req where not done), '[]'::jsonb);
end $f$;

-- Owner: Anfrage ohne neue PIN erledigen
create or replace function public.gf_owner_pinreq_done(p_secret text, p_id bigint)
returns text language plpgsql security definer set search_path to 'public' as $f$
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  update gf_pin_req set done = true where id = p_id;
  return 'ok';
end $f$;

-- Owner: neue PIN für einen Spieler setzen (passt sich automatisch an die Art an, wie PINs gespeichert sind)
create or replace function public.gf_owner_setpin(p_secret text, p_name text, p_pin text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; nm text; col text; ex text;
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then return 'bad'; end if;
  select name_key, name into k, nm from gf_players where lower(name) = lower(trim(p_name)) limit 1;
  if k is null then return 'none'; end if;
  foreach col in array array['pin','pin_hash','pinhash','pin_h','pw','pass','pwd','hash','secret'] loop
    if not exists(select 1 from information_schema.columns where table_schema = 'public' and table_name = 'gf_players' and column_name = col) then continue; end if;
    foreach ex in array array[
      '$1',
      'md5($1)',
      'md5($2 || $1)',
      'md5($1 || $2)',
      'encode(sha256(convert_to($1, ''UTF8'')), ''hex'')',
      'encode(sha256(convert_to($2 || $1, ''UTF8'')), ''hex'')',
      'encode(sha256(convert_to($1 || $2, ''UTF8'')), ''hex'')',
      'crypt($1, gen_salt(''bf''))',
      'extensions.crypt($1, extensions.gen_salt(''bf''))'] loop
      begin
        execute format('update public.gf_players set %I = ' || ex || ' where name_key = $2', col) using p_pin, k;
        if gf_auth(nm, p_pin) is not distinct from k then
          update gf_pin_req set done = true where lower(name) = lower(nm);
          return 'ok';
        end if;
        raise exception 'nope';
      exception when others then null;
      end;
    end loop;
  end loop;
  return 'unknown';
end $f$;

grant execute on function public.gf_pin_request(text,text) to anon, authenticated;
grant execute on function public.gf_owner_pinreqs(text) to anon, authenticated;
grant execute on function public.gf_owner_pinreq_done(text,bigint) to anon, authenticated;
grant execute on function public.gf_owner_setpin(text,text,text) to anon, authenticated;

notify pgrst, 'reload schema';

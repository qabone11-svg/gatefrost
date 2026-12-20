-- GATEFROST: einzelnen Spieler zurücksetzen (Owner)
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create table if not exists public.gf_preset(name_key text primary key, rid int not null default 0, at timestamptz not null default now());
alter table public.gf_preset enable row level security;
revoke all on public.gf_preset from anon, authenticated;

-- Owner setzt einen Spieler zurück
create or replace function public.gf_owner_preset(p_secret text, p_name text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; c text; trg boolean;
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  select name_key into k from gf_players where lower(name) = lower(trim(p_name)) limit 1;
  if k is null then return 'none'; end if;
  insert into gf_preset(name_key, rid) values (k, 1) on conflict (name_key) do update set rid = gf_preset.rid + 1, at = now();
  trg := exists(select 1 from pg_trigger where tgname = 'gf_block_old');
  if trg then execute 'alter table public.gf_players disable trigger gf_block_old'; end if;
  foreach c in array array['lvl','rank','reb','kk','tower'] loop
    if exists(select 1 from information_schema.columns where table_schema = 'public' and table_name = 'gf_players' and column_name = c) then
      execute format('update public.gf_players set %I = %s where name_key = $1', c,
        case c when 'lvl' then '1' when 'rank' then quote_literal('E') when 'reb' then '0' when 'kk' then '0' else '1' end) using k;
    end if;
  end loop;
  if trg then execute 'alter table public.gf_players enable trigger gf_block_old'; end if;
  if to_regclass('public.gf_sss') is not null then delete from gf_sss where name_key = k; end if;
  if to_regclass('public.gf_push_out') is not null then
    insert into gf_push_out(name_key, title, body, tag) select distinct name_key, '🔄 Neustart', 'Dein Spielstand wurde vom Owner zurückgesetzt. Viel Glück beim Neuanfang!', 'reset' from gf_push where name_key = k;
  end if;
  return 'ok';
end $f$;

-- Spieler fragt seine persönliche Reset-Nummer ab
create or replace function public.gf_my_reset(p_name text, p_pin text)
returns int language plpgsql security definer set search_path to 'public' as $f$
declare k text;
begin
  k := gf_auth(p_name, p_pin); if k is null then return 0; end if;
  return coalesce((select rid from gf_preset where name_key = k), 0);
end $f$;

grant execute on function public.gf_owner_preset(text,text) to anon, authenticated;
grant execute on function public.gf_my_reset(text,text) to anon, authenticated;

notify pgrst, 'reload schema';

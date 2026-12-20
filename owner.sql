-- GATEFROST Owner-Update: Spieler-Accounts löschen
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create or replace function public.gf_owner_delete(p_secret text, p_name text)
returns text language plpgsql security definer set search_path to 'public' as $f$
declare k text; r record; nl text;
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  select name_key into k from gf_players where lower(name) = lower(trim(p_name)) limit 1;
  if k is null then return 'none'; end if;
  if k = 'ayo' then return 'self'; end if;
  -- Gilden, die dieser Spieler anführt: Anführung weitergeben oder Gilde auflösen
  for r in select key from gf_guilds where leader = k loop
    select name_key into nl from gf_players where guild = r.key and name_key <> k order by name_key limit 1;
    if nl is null then
      update gf_players set guild = null where guild = r.key;
      delete from gf_guilds where key = r.key;
    else
      update gf_guilds set leader = nl where key = r.key;
    end if;
  end loop;
  -- Alle Einträge dieses Spielers in anderen Tabellen entfernen
  for r in select table_name from information_schema.columns
           where table_schema = 'public' and column_name = 'name_key' and table_name <> 'gf_players'
             and table_name in (select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE') loop
    execute format('delete from public.%I where name_key = $1', r.table_name) using k;
  end loop;
  if to_regclass('public.gf_duels') is not null then
    delete from gf_duels where lower(a) = k or lower(b) = k;
  end if;
  if to_regclass('public.gf_raids') is not null then
    update gf_raids set parts = parts - k where parts ? k;
  end if;
  delete from gf_players where name_key = k;
  return 'ok';
exception when others then
  return 'Fehler: ' || sqlerrm;
end $f$;

grant execute on function public.gf_owner_delete(text,text) to anon, authenticated;

notify pgrst, 'reload schema';

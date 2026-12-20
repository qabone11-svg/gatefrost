-- GATEFROST Schutz: alte Spielversionen dürfen nichts mehr speichern + alte Werte zurücksetzen
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create or replace function public.gf_block_old()
returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare r record; jn jsonb := to_jsonb(NEW); jo jsonb := case when TG_OP = 'UPDATE' then to_jsonb(OLD) else '{}'::jsonb end;
begin
  for r in select key, value::text v from jsonb_each(jn) loop
    if length(r.v) > 200 and r.v like '%intro%' and r.v !~ 'rv\\?":2' and (jn->r.key) is distinct from (jo->r.key) then
      -- neuer Spielstand von einer alten Version: nicht speichern
      if TG_OP = 'UPDATE' then return OLD; else return NULL; end if;
    end if;
  end loop;
  if (jn->>'rank') is not null and (jn->>'rank') is distinct from (jo->>'rank') and (jn->>'rank') not in ('E','D','C','B','A','S','SS','SSS') then
    if TG_OP = 'UPDATE' then return OLD; else return NULL; end if;
  end if;
  return NEW;
end $f$;

drop trigger if exists gf_block_old on public.gf_players;
create trigger gf_block_old before insert or update on public.gf_players
  for each row execute function public.gf_block_old();

-- Spieler mit alten Rängen sofort auf Anfang
alter table public.gf_players disable trigger gf_block_old;
do $x$
declare c text; w text := 'rank not in (''E'',''D'',''C'',''B'',''A'',''S'',''SS'',''SSS'')';
begin
  if exists(select 1 from information_schema.columns where table_schema='public' and table_name='gf_players' and column_name='rank') then
    foreach c in array array['lvl','reb','kk','tower'] loop
      if exists(select 1 from information_schema.columns where table_schema='public' and table_name='gf_players' and column_name=c) then
        execute format('update public.gf_players set %I = %s where %s', c, case c when 'lvl' then '1' when 'reb' then '0' when 'kk' then '0' else '1' end, w);
      end if;
    end loop;
    execute 'update public.gf_players set rank = ''E'' where ' || w;
  end if;
end $x$;
alter table public.gf_players enable trigger gf_block_old;

notify pgrst, 'reload schema';

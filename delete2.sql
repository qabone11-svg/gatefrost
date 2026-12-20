-- GATEFROST: Gelöschte Spieler werden automatisch abgemeldet
-- Einmal komplett im Supabase SQL Editor ausführen (Run).

create table if not exists public.gf_deleted(name_key text primary key, at timestamptz not null default now());
alter table public.gf_deleted enable row level security;
revoke all on public.gf_deleted from anon, authenticated;

-- Beim Löschen merken, wann der Account gelöscht wurde
create or replace function public.gf_mark_deleted() returns trigger language plpgsql security definer set search_path to 'public' as $f$
begin
  insert into gf_deleted(name_key, at) values (OLD.name_key, now()) on conflict (name_key) do update set at = now();
  return OLD;
end $f$;
drop trigger if exists gf_mark_deleted on public.gf_players;
create trigger gf_mark_deleted after delete on public.gf_players for each row execute function public.gf_mark_deleted();

-- Alte Handys dürfen einen gelöschten Account nicht wieder anlegen
-- (nur ein ganz neu registrierter Spieler mit diesem Namen ist erlaubt)
create or replace function public.gf_block_deleted() returns trigger language plpgsql security definer set search_path to 'public' as $f$
declare d timestamptz; r record; j text;
begin
  select at into d from gf_deleted where name_key = NEW.name_key;
  if d is null then return NEW; end if;
  for r in select value::text v from jsonb_each(to_jsonb(NEW)) loop
    j := substring(r.v from 'joined\\?"\s*:\s*([0-9]+)');
    if j is not null then
      if j::numeric < extract(epoch from d) * 1000 then return NULL; end if;
      return NEW;
    end if;
  end loop;
  return NEW;
end $f$;
drop trigger if exists gf_block_deleted on public.gf_players;
create trigger gf_block_deleted before insert on public.gf_players for each row execute function public.gf_block_deleted();

-- Handy fragt: wurde mein Account gelöscht? (Zeitpunkt in ms, sonst 0)
create or replace function public.gf_acc_deleted(p_name text)
returns bigint language sql security definer set search_path to 'public' as $f$
  select coalesce((select (extract(epoch from at) * 1000)::bigint from gf_deleted where name_key = lower(trim(p_name))), 0);
$f$;
grant execute on function public.gf_acc_deleted(text) to anon, authenticated;

notify pgrst, 'reload schema';

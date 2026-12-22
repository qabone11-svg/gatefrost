-- GATEFROST: Gelöschte Spieler können ihren alten Spielstand nicht mehr hochladen
-- Einmal komplett im Supabase SQL Editor ausführen (Run). Setzt delete2.sql voraus.
-- Nach dem Löschen ist das Konto (Name + PIN) weg. Wer denselben Namen neu registriert, startet bei null:
-- Ein Spielstand, der älter ist als die Löschung, wird vom Server abgelehnt.

do $$ begin
  if to_regprocedure('public.gf_save_pre3(text,text,text,integer,text,integer,text)') is null then
    alter function public.gf_save(text,text,text,integer,text,integer,text) rename to gf_save_pre3;
  end if;
end $$;
revoke all on function public.gf_save_pre3(text,text,text,integer,text,integer,text) from public, anon, authenticated;

create or replace function public.gf_save(p_name text, p_pin text, p_save text, p_lvl integer, p_rank text, p_reb integer, p_vil text)
returns boolean language plpgsql security definer set search_path to 'public' as $f$
declare d timestamptz; j numeric;
begin
  select at into d from gf_deleted where name_key = lower(trim(p_name));
  if d is not null then
    begin
      j := nullif(substring(p_save from '"joined"\s*:\s*([0-9]+)'), '')::numeric;
    exception when others then j := null; end;
    if j is null or j < extract(epoch from d) * 1000 then return false; end if;
  end if;
  return gf_save_pre3(p_name, p_pin, p_save, p_lvl, p_rank, p_reb, p_vil);
end $f$;
grant execute on function public.gf_save(text,text,text,integer,text,integer,text) to anon, authenticated;

notify pgrst, 'reload schema';

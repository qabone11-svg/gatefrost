-- GATEFROST Update 95: Sicherheit
-- Einmal komplett im Supabase SQL Editor ausführen (Run). wb89.sql muss schon gelaufen sein.

-- Freunde-Belohnung: höchstens 10 Freunde pro Spieler (gegen Zweit-Konten-Farmen)
create or replace function public.gf_ref_claim(p_name text, p_pin text) returns jsonb
language plpgsql security definer set search_path to 'public' as $f$
declare k text; n int; done int; room int;
begin
  k := gf_auth(p_name, p_pin); if k is null then raise exception 'auth'; end if;
  select count(*) into done from gf_ref where ref = k and claimed;
  room := greatest(0, 10 - done);
  if room = 0 then return jsonb_build_object('new', 0, 'max', true); end if;
  with c as (
    select f.nk from gf_ref f
     where f.ref = k and not f.claimed and exists (select 1 from gf_players p where p.name_key = f.nk and p.lvl >= 10)
     order by f.at limit room),
  u as (update gf_ref f set claimed = true from c where f.nk = c.nk returning 1)
  select count(*) into n from u;
  return jsonb_build_object('new', n);
end $f$;
grant execute on function public.gf_ref_claim(text,text) to anon, authenticated;

-- Emoji-Reaktionen: alte Einträge automatisch aufräumen (spart Speicher)
create index if not exists gf_spec_seen on public.gf_spec(seen);
notify pgrst, 'reload schema';

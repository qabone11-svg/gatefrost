-- Gatefrost · Update 196 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Live-Duell: Universumsschnitt und Himmelsgericht des Owners machen doppelten Schaden, solange seine Blitz-Aura an ist.
-- Im Sonntags-Turnier gilt das nicht, dort sind alle gleich stark.
alter table public.gf_duels add column if not exists a_el boolean not null default false;
alter table public.gf_duels add column if not exists b_el boolean not null default false;

create or replace function public.gf_duel_el(p_name text, p_pin text, p_id bigint, p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $f$
declare r gf_duels;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  if lower(trim(p_name)) <> 'ayo' then return false; end if;
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then return false; end if;
  if lower(r.a) = lower(trim(p_name)) then update gf_duels set a_el = coalesce(p_on, false) where id = p_id;
  elsif lower(r.b) = lower(trim(p_name)) then update gf_duels set b_el = coalesce(p_on, false) where id = p_id;
  else return false; end if;
  return coalesce(p_on, false);
end $f$;
revoke all on function public.gf_duel_el(text, text, bigint, boolean) from public;
grant execute on function public.gf_duel_el(text, text, bigint, boolean) to anon, authenticated;

do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('a_el' in d) > 0 then return; end if;   -- schon eingebaut
  n := regexp_replace(d, '(dmg := least\(dmg, \d+\);)', '\1 if skid in (''ms_gx_h_waage'', ''ms_gx_h_fenster'') and lower(trim(p_name)) = ''ayo'' and coalesce(r.tn, 0) = 0 and (case when ia then r.a_el else r.b_el end) then dmg := dmg * 2; end if;');
  if n = d then raise exception 'Stelle nicht gefunden – bitte Claude Bescheid geben'; end if;
  execute n;
end $do$;
notify pgrst, 'reload schema';
select case when position('a_el' in pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure)) > 0 then '✅ Aura ×2 im Live-Duell aktiv' else '❌ bitte Claude Bescheid geben' end as ergebnis;

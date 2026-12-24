-- Gatefrost · Update 212 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Blitz-Aura des Owners: alle Skills ×2,5 statt ×2 – im Live-Duell und jetzt auch im Turnier.
-- Dazu für alle: Skills in Duell und Turnier laden nur 0,5 statt 1 Sekunde auf, und die Pause danach ist halb so lang.
-- Voraussetzung: update201.sql wurde schon ausgeführt.
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure);
  if position('dmg := round(dmg * 2.5); end if;' in d) > 0 then return; end if;   -- schon eingebaut
  n := replace(d, 'if skid is not null and skid <> ''absol'' and lower(trim(p_name)) = ''ayo'' and coalesce(r.tn, 0) = 0 and (case when ia then r.a_el else r.b_el end) then dmg := dmg * 2; end if;',
                  'if skid is not null and skid <> ''absol'' and lower(trim(p_name)) = ''ayo'' and (case when ia then r.a_el else r.b_el end) then dmg := round(dmg * 2.5); end if;');
  if n = d then raise exception 'Stelle nicht gefunden – bitte zuerst update201.sql ausführen'; end if;
  execute n;
end $do$;
-- Damit das Spiel merkt, dass dieses Update auf dem Server ist
create or replace function public.gf_aura_x() returns numeric language sql immutable as $f$ select 2.5 $f$;
revoke all on function public.gf_aura_x() from public;
grant execute on function public.gf_aura_x() to anon, authenticated;
-- ===== Skills in Duell und Turnier lösen schneller aus (für alle Spieler) =====
-- Aufladen 0,5 statt 1 Sekunde. Perfekter Block: Abwehr anmachen, nachdem der Skill angefangen hat aufzuladen.
create or replace function public.gf_duel_lade(r public.gf_duels, ia boolean, p_sk text) returns boolean language plpgsql security definer set search_path = public as $f$
declare c text := case when ia then r.a_ch else r.b_ch end; t timestamptz := case when ia then r.a_cht else r.b_cht end;
begin
  if c is not distinct from p_sk and t > now() - interval '4 seconds' then
    if t > now() - interval '0.43 seconds' then raise exception 'slow'; end if;
    if ia then update gf_duels set a_ch = null where id = r.id; else update gf_duels set b_ch = null where id = r.id; end if;
    return false;
  end if;
  if ia then update gf_duels set a_ch = p_sk, a_cht = now(), a_blk = null, updated_at = now() where id = r.id;
  else update gf_duels set b_ch = p_sk, b_cht = now(), b_blk = null, updated_at = now() where id = r.id; end if;
  return true;
end $f$;
create or replace function public.gf_duel_perf(r public.gf_duels, ia boolean) returns boolean language sql stable as $f$
  select coalesce(q.b0 between q.t + interval '0.05 seconds' and q.t + interval '0.8 seconds' and (q.bv is null or q.b0 - q.bv > interval '1.2 seconds'), false)
  from (select case when ia then r.a_cht else r.b_cht end t, case when ia then r.b_blk0 else r.a_blk0 end b0, case when ia then r.b_blv else r.a_blv end bv) q;
$f$;
-- lt = Aufladezeit in ms, pp = Pause in ms pro MP: daran merkt das Spiel, dass der Server die schnellen Zeiten kennt
create or replace function public.gf_duel_blick(p_id bigint) returns jsonb language sql stable security definer set search_path = public as $f$
  select jsonb_build_object('lt', 500, 'pp', 40, 'n', jsonb_array_length(log), 'st', status,
    'a', case when a_ch is not null and a_cht > now() - interval '2 seconds' then jsonb_build_array(a_ch, round(500 - extract(epoch from now() - a_cht) * 1000)) end,
    'b', case when b_ch is not null and b_cht > now() - interval '2 seconds' then jsonb_build_array(b_ch, round(500 - extract(epoch from now() - b_cht) * 1000)) end,
    'ag', round(least(100, a_gd + 14 * extract(epoch from now() - coalesce(a_gdt, now())))), 'bg', round(least(100, b_gd + 14 * extract(epoch from now() - coalesce(b_gdt, now())))),
    'al', greatest(0, round(extract(epoch from a_gdl - now()) * 1000)), 'bl', greatest(0, round(extract(epoch from b_gdl - now()) * 1000)))
  from gf_duels where id = p_id;
$f$;
revoke all on function public.gf_duel_lade(public.gf_duels, boolean, text), public.gf_duel_perf(public.gf_duels, boolean) from public, anon, authenticated;
grant execute on function public.gf_duel_blick(bigint) to anon, authenticated;
-- Pause zwischen zwei Skills halb so lang (50 MP: 2 statt 4 Sekunden)
do $do$
declare fn text; d text; n text;
begin
  foreach fn in array array['gf_duel_act', 'gf_duel_psk', 'gf_duel_gold'] loop
    if to_regproc('public.' || fn) is null then continue; end if;
    d := pg_get_functiondef(to_regproc('public.' || fn));
    if position('* 0.04 - 0.15)' in d) > 0 then continue; end if;   -- schon eingebaut
    n := regexp_replace(d, 'greatest\(0\.6, ([^;]{1,40}?) \* 0\.08 - 0\.15\)', 'greatest(0.4, \1 * 0.04 - 0.15)', 'g');
    if n = d then raise exception 'Stelle nicht gefunden in % – bitte zuerst update201.sql ausführen', fn; end if;
    execute n;
  end loop;
end $do$;
notify pgrst, 'reload schema';
select case when position('dmg := round(dmg * 2.5); end if;' in pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure)) > 0 then '✅ Aura ×2,5 aktiv, auch im Turnier' else '❌ bitte Claude Bescheid geben' end as aura,
  case when position('* 0.04 - 0.15)' in pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure)) > 0 then '✅ Skills schneller' else '❌ bitte Claude Bescheid geben' end as tempo;

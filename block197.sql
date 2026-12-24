-- Gatefrost · Update 197 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Block im Live-Duell und im Gildenkrieg: Wer mindestens 1,5-mal so viel Kampfkraft hat wie der Angreifer, dessen Block bricht nie.
-- Auf ähnlichem Niveau bleibt alles wie bisher, und der Block von viel Schwächeren bricht weiter leicht.
do $do$
declare fn text; d text; n text; ok int := 0;
begin
  foreach fn in array array['public.gf_duel_act(text,text,bigint,text)', 'public.gf_duel_psk(text,text,bigint,text)', 'public.gf_gw_act(text,text,bigint,text,text)'] loop
    if to_regprocedure(fn) is null then continue; end if;
    d := pg_get_functiondef(to_regprocedure(fn));
    if position('then 99 else least(3' in d) > 0 then ok := ok + 1; continue; end if;   -- schon eingebaut
    n := regexp_replace(d, 'cap := (\d+) \* least\(3, greatest\(\.4, ([^/;]+) / ([^;]+)\)\);', 'cap := \1 * (case when \2 >= 1.5 * \3 then 99 else least(3, greatest(.4, \2 / \3)) end);');
    if n = d then raise exception 'Stelle nicht gefunden in % – bitte Claude Bescheid geben', fn; end if;
    execute n; ok := ok + 1;
  end loop;
end $do$;

-- Der Schummel-Schutz begrenzt die Kampfkraft auf das 3-Fache der zuletzt gespeicherten. Für den Owner gilt das nicht mehr,
-- sonst zählt im Duell zu wenig Kampfkraft, wenn der gespeicherte Wert alt ist.
do $do$
declare d text; n text;
begin
  if to_regprocedure('public.gf_duel_pruef()') is null then return; end if;
  d := pg_get_functiondef('public.gf_duel_pruef()'::regprocedure);
  if position('<> ''ayo''' in d) > 0 then return; end if;
  n := replace(replace(d, 'if v > 100 then NEW.a_kk', 'if v > 100 and lower(trim(NEW.a)) <> ''ayo'' then NEW.a_kk'), 'if v > 100 then NEW.b_kk', 'if v > 100 and lower(trim(NEW.b)) <> ''ayo'' then NEW.b_kk');
  execute n;
end $do$;

select case when position('then 99 else least(3' in pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure)) > 0 then '✅ Block-Regel aktiv' else '❌ bitte Claude Bescheid geben' end as ergebnis,
  (select to_char(kk, 'FM999G999G999G999G999') from public.gf_players where name_key = 'ayo') as gespeicherte_kampfkraft_ayo;

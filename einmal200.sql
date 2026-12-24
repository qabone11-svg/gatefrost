-- Gatefrost · Update 200 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Live-Duell: Jede Fähigkeit geht nur EINMAL pro Duell, egal wie viel MP man hat. Ersetzt zweimal199.sql (egal, ob das schon lief oder nicht).
do $do$
declare fn text; v text; c text; alt text; zwei text; einmal text; d text;
begin
  foreach fn in array array['gf_duel_act', 'gf_duel_psk', 'gf_duel_gold'] loop
    if to_regproc('public.' || fn) is null then continue; end if;
    d := pg_get_functiondef(to_regproc('public.' || fn));
    if position('to_jsonb(999)' in d) > 0 then continue; end if;   -- schon eingebaut
    if fn = 'gf_duel_act' then v := 'skid'; c := '(sk ->> ''cd'')::int + 1'; else v := 'p_sk'; c := 'cdn + 1'; end if;
    alt := format('myCd := jsonb_set(myCd, array[%s], to_jsonb(%s));', v, c);
    zwei := format('if coalesce((myCd ->> (''u:'' || %1$s))::int, 0) > 0 then myCd := jsonb_set(myCd - (''u:'' || %1$s), array[%1$s], to_jsonb(%2$s)); else myCd := jsonb_set(myCd, array[''u:'' || %1$s], to_jsonb(%2$s)); end if;', v, c);
    einmal := format('myCd := jsonb_set(myCd, array[%s], to_jsonb(999));', v);
    d := replace(d, zwei, alt);
    if position(alt in d) = 0 then raise exception 'Stelle nicht gefunden in % – bitte Claude Bescheid geben', fn; end if;
    d := replace(d, alt, einmal);
    -- auch Fähigkeiten ohne Abklingzeit nur einmal
    d := replace(d, 'if (sk ->> ''cd'')::int > 0 then ' || einmal || ' end if;', einmal);
    execute d;
  end loop;
end $do$;
drop function if exists public.gf_duel_x2();
notify pgrst, 'reload schema';
select case when position('to_jsonb(999)' in pg_get_functiondef(to_regproc('public.gf_duel_act'))) > 0 then '✅ Jede Fähigkeit nur einmal pro Duell' else '❌ bitte Claude Bescheid geben' end as ergebnis;

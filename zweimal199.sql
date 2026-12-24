-- Gatefrost · Update 199 · EINMAL im SQL-Editor von Supabase ausführen (mehrfach schadet nicht).
-- Live-Duell: Jede Fähigkeit kann zweimal eingesetzt werden, wenn die MP reichen. Erst nach dem zweiten Einsatz kommt die Abklingzeit.
-- Wer den zweiten Einsatz nicht nutzt, hat nach Ablauf der normalen Abklingzeit wieder beide. (Merker „u:<Skill>“ in a_cd / b_cd)
do $do$
declare fn text; v text; c text; alt text; neu text; d text; n int := 0;
begin
  foreach fn in array array['gf_duel_act', 'gf_duel_psk', 'gf_duel_gold'] loop
    if to_regproc('public.' || fn) is null then continue; end if;
    d := pg_get_functiondef(to_regproc('public.' || fn));
    if position('''u:'' ||' in d) > 0 then n := n + 1; continue; end if;   -- schon eingebaut
    if fn = 'gf_duel_act' then v := 'skid'; c := '(sk ->> ''cd'')::int + 1'; else v := 'p_sk'; c := 'cdn + 1'; end if;
    alt := format('myCd := jsonb_set(myCd, array[%s], to_jsonb(%s));', v, c);
    neu := format('if coalesce((myCd ->> (''u:'' || %1$s))::int, 0) > 0 then myCd := jsonb_set(myCd - (''u:'' || %1$s), array[%1$s], to_jsonb(%2$s)); else myCd := jsonb_set(myCd, array[''u:'' || %1$s], to_jsonb(%2$s)); end if;', v, c);
    if position(alt in d) = 0 then raise exception 'Stelle nicht gefunden in % – bitte Claude Bescheid geben', fn; end if;
    execute replace(d, alt, neu); n := n + 1;
  end loop;
end $do$;

-- damit das Spiel weiss, dass der Server zwei Einsätze kann
create or replace function public.gf_duel_x2() returns boolean language sql immutable as $f$ select true $f$;
grant execute on function public.gf_duel_x2() to anon, authenticated;
notify pgrst, 'reload schema';
select case when position('''u:'' ||' in pg_get_functiondef(to_regproc('public.gf_duel_act'))) > 0 then '✅ Zwei Einsätze pro Fähigkeit aktiv' else '❌ bitte Claude Bescheid geben' end as ergebnis;

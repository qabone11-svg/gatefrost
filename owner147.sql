-- ===== Gatefrost Update 147: Neue Owner-Skills im PvP-Duell =====
-- Einmal im SQL-Editor von Supabase ausführen (mehrfach ausführen schadet nicht).
-- Voraussetzung: skills146.sql wurde schon ausgeführt.

-- 1) Die 2 Owner-Skills in die Duell-Skillliste aufnehmen
do $$
begin
  if to_regprocedure('public.gf_duel_skills_pre147()') is null then
    alter function public.gf_duel_skills() rename to gf_duel_skills_pre147;
  end if;
end $$;
create or replace function public.gf_duel_skills()
returns jsonb language sql stable as $$
  select public.gf_duel_skills_pre147() || '{"ms_ow_klinge_kagame":{"m":4.6,"c":40,"cd":4,"x":100,"e":"crit"},"ms_ow_eis_gatefrost":{"m":4.6,"c":40,"cd":4,"x":100,"e":"stun"}}'::jsonb
$$;

-- 2) Owner-Skills darf im Duell nur der Owner (Ayo) benutzen – die alten goldenen Owner-Skills gibt es nicht mehr
do $$
begin
  if to_regprocedure('public.gf_duel_has_skill_pre147(text,text,text)') is null then
    alter function public.gf_duel_has_skill(text,text,text) rename to gf_duel_has_skill_pre147;
  end if;
end $$;
create or replace function public.gf_duel_has_skill(p_name text, p_pin text, p_sk text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_sk like 'ms\_ow\_%' and lower(trim(coalesce(p_name, ''))) <> 'ayo' then return false; end if;
  if p_sk like 'g\_%' then return false; end if;
  return public.gf_duel_has_skill_pre147(p_name, p_pin, p_sk);
end $$;
revoke execute on function public.gf_duel_has_skill(text,text,text) from anon, authenticated, public;
revoke execute on function public.gf_duel_has_skill_pre147(text,text,text) from anon, authenticated, public;
notify pgrst, 'reload schema';

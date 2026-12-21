-- GATEFROST: Skill-Fusion auch in Arena und Gildenkampf erlauben
-- Einmal komplett im Supabase SQL Editor ausführen (Run).
create or replace function public.gf_duel_has_skill(p_name text, p_pin text, p_sk text) returns boolean
language plpgsql security definer set search_path = public as $$
declare t text; j jsonb;
begin
  t := public.gf_load(p_name, p_pin)::text;
  begin
    j := t::jsonb;
    if jsonb_typeof(j) = 'string' then j := (j #>> '{}')::jsonb; end if;
  exception when others then return false;
  end;
  if coalesce((j -> 'sk' ->> p_sk), '0') not in ('0', 'false', '') then return true; end if;
  -- Teil einer eigenen Fusion?
  return exists (
    select 1 from jsonb_each(case when jsonb_typeof(j -> 'fus') = 'object' then j -> 'fus' else '{}'::jsonb end) f(k, v)
    where coalesce((j -> 'sk' ->> f.k), '0') not in ('0', 'false', '')
      and jsonb_typeof(f.v -> 'parts') = 'array' and (f.v -> 'parts') ? p_sk);
end $$;
revoke execute on function public.gf_duel_has_skill(text,text,text) from anon, authenticated, public;
notify pgrst, 'reload schema';

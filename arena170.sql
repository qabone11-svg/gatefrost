-- GATEFROST Arena-Update 170: Ausweichen-Knopf im Live-Duell
-- Einmal komplett im SQL-Editor vom ECHTEN Supabase-Projekt "gatefrost" ausführen (Run). Mehrfach ausführen schadet nicht.
-- Bis dahin läuft das neue Kampfsystem im Duell normal, nur der Knopf „Ausweichen“ wird nicht angezeigt.

alter table public.gf_duels add column if not exists a_dgt timestamptz;
alter table public.gf_duels add column if not exists b_dgt timestamptz;
alter table public.gf_duels add column if not exists a_dgx boolean not null default false;
alter table public.gf_duels add column if not exists b_dgx boolean not null default false;

-- p_on: true = ausweichen (gilt für den nächsten Angriff), false = Zeitfenster vorbei, null = nur nachfragen, ob es die Funktion gibt
create or replace function public.gf_duel_dodge(p_name text, p_pin text, p_id bigint, p_on boolean)
returns public.gf_duels language plpgsql security definer set search_path = public as $$
declare r gf_duels; ia boolean; stu timestamptz; last timestamptz; has boolean;
begin
  perform public.gf_duel_auth(p_name, p_pin);
  select * into r from gf_duels where id = p_id for update;
  if r.id is null or r.status <> 'active' then raise exception 'gone'; end if;
  ia := lower(r.a) = lower(p_name);
  if not ia and lower(r.b) <> lower(p_name) then raise exception 'notyours'; end if;
  if p_on is null then return r; end if;

  if p_on then
    stu  := case when ia then r.a_stu else r.b_stu end;
    last := case when ia then r.a_dgt else r.b_dgt end;
    has  := case when ia then r.a_dodge else r.b_dodge end;
    if public.gf_duel_frozen(r, case when ia then 'a' else 'b' end) then raise exception 'frozen'; end if;
    if stu is not null and stu > now() then raise exception 'stunned'; end if;
    if last is not null and last > now() - interval '3.5 seconds' then raise exception 'cooldown'; end if;
    -- Ein Ausweichen aus einem Skill bleibt bestehen und wird vom Knopf nicht verbraucht (has = true)
    if ia then
      update gf_duels set a_dodge = true, a_dgx = not coalesce(has, false), a_dgt = now(), a_blk = null where id = p_id returning * into r;
    else
      update gf_duels set b_dodge = true, b_dgx = not coalesce(has, false), b_dgt = now(), b_blk = null where id = p_id returning * into r;
    end if;
  elsif ia and r.a_dgx then
    update gf_duels set a_dodge = false, a_dgx = false where id = p_id returning * into r;
  elsif not ia and r.b_dgx then
    update gf_duels set b_dodge = false, b_dgx = false where id = p_id returning * into r;
  end if;
  return r;
end $$;

grant execute on function public.gf_duel_dodge(text,text,bigint,boolean) to anon, authenticated;
notify pgrst, 'reload schema';

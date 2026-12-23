-- GATEFROST Update 190: spannendere Duelle, Schutz vor Schummlern, Sonntags-Turnier
-- Einmal komplett im SQL-Editor vom ECHTEN Supabase-Projekt "gatefrost" ausführen (Run). Mehrfach ausführen schadet nicht.
-- Vorher müssen arena171.sql, app.sql und skills184.sql schon einmal gelaufen sein.
-- Am Ende zeigt das Ergebnis drei Haken: ✅ ✅ ✅

-- ============================================================
-- TEIL 1) DUELLE: länger, und jede Skill-Art hat ihre Stärke
-- ============================================================
alter table public.gf_duels add column if not exists tn bigint;   -- gehört zu Turnier-Kampf Nr. …

-- Schaden: starke Skills treffen härter, aber niemand ist mehr nach 3 Treffern besiegt.
-- Kampfkraft zählt weiter, entscheidet aber nicht mehr allein.
create or replace function public.gf_duel_dmg(p_ratio double precision, p_mul double precision, p_e text)
returns double precision language sql volatile as $f$
  select 260 * (1 - exp(-(110 * power(least(4, greatest(.25, p_ratio)), .25) * p_mul * (.85 + random() * .3)) / 430))
         * case p_e when 'stun' then .81 when 'dodge' then .55 when 'heal' then .7 when 'mp' then .8 when 'crit' then .97 else 1.08 end;
$f$;
revoke all on function public.gf_duel_dmg(double precision, double precision, text) from public, anon, authenticated;

do $do$
declare d text; n text; x record; fn text; miss text := '';
begin
  foreach fn in array array['public.gf_duel_act(text,text,bigint,text)', 'public.gf_duel_psk(text,text,bigint,text)'] loop
    if to_regprocedure(fn) is null then continue; end if;
    d := pg_get_functiondef(to_regprocedure(fn));
    if position('gf_duel_dmg' in d) > 0 then continue; end if;   -- schon umgebaut
    n := d;
    for x in select * from (values
      ('dmg := round(110 * power(ratio, .75) * mul * (.85 + random() * .3));', 'dmg := round(public.gf_duel_dmg(ratio, mul, @E@));', true),
      ('if random() < .18 or @E@ = ''crit'' then crit := true; dmg := round(dmg * 1.6); end if;',
       'if random() < (case when @E@ = ''crit'' then .5 else .15 end) then crit := true; dmg := round(dmg * 1.35); end if;', true),
      ('dmg := least(dmg, 450);', 'dmg := least(dmg, 380);', true),
      ('cap := 230 *', 'cap := 130 *', true),
      ('* .3));' || chr(10) || '    else', '* .2));' || chr(10) || '    else', false),
      ('greatest(100, round(', 'greatest(80, round(', false),
      ('heal := 250;', 'heal := 200;', false),
      ('heal := (sk ->> ''h'')::int;', 'heal := round((sk ->> ''h'')::int * .4);', false),
      ('heal := hval;', 'heal := round(hval * .4);', false),
      ('@E@ = ''stun'' and not dodged and not blocked and not brk then',
       '@E@ = ''stun'' and not dodged and not blocked and not brk and coalesce(case when ia then nStuB else nStuA end, now() - interval ''1 day'') < now() - interval ''5 seconds'' then', true),
      ('public.gf_ms_lvl(p_name, p_pin, skid)', '(case when coalesce(r.tn, 0) > 0 then 1 else public.gf_ms_lvl(p_name, p_pin, skid) end)', false)
    ) v(a, b, muss) loop
      x.a := replace(x.a, '@E@', case when fn like '%psk%' then 'eff' else '(sk ->> ''e'')' end);
      x.b := replace(x.b, '@E@', case when fn like '%psk%' then 'eff' else '(sk ->> ''e'')' end);
      if position(x.a in n) = 0 then
        if x.muss then miss := miss || ' | ' || left(x.a, 40); end if;
      else n := replace(n, x.a, x.b); end if;
    end loop;
    if miss = '' then execute n; else raise notice 'Duell-Umbau übersprungen, Stelle nicht gefunden: %', miss; end if;
  end loop;
end $do$;

-- ============================================================
-- TEIL 2) SCHUTZ VOR SCHUMMLERN
-- Der Server merkt sich jeden Tag einen Spielstand und meldet dem Owner unmögliche Sprünge.
-- ============================================================
create table if not exists public.gf_snap(name_key text not null, tag date not null, at timestamptz not null default now(), lvl int, save text not null, primary key(name_key, tag));
create table if not exists public.gf_verdacht(id bigint generated always as identity primary key, name_key text not null, name text, at timestamptz not null default now(), art text not null, txt text not null, ok boolean not null default false);
create index if not exists gf_verdacht_n on public.gf_verdacht(name_key, art, at desc);
create table if not exists public.gf_sperre(name_key text primary key, at timestamptz not null default now());
create table if not exists public.gf_restore(name_key text primary key, rid int not null default 1, save text not null, at timestamptz not null default now());
alter table public.gf_snap enable row level security; alter table public.gf_verdacht enable row level security;
alter table public.gf_sperre enable row level security; alter table public.gf_restore enable row level security;
revoke all on public.gf_snap, public.gf_verdacht, public.gf_sperre, public.gf_restore from public, anon, authenticated;

-- Spielstand aus einer Zeile von gf_players holen (egal, wie die Spalte heisst)
create or replace function public.gf_row_save(j jsonb) returns text language plpgsql immutable as $f$
declare r record;
begin
  for r in select key, value from jsonb_each(j) loop
    if jsonb_typeof(r.value) = 'object' and r.value ? 'intro' then return r.value::text; end if;
    if jsonb_typeof(r.value) = 'string' and length(r.value #>> '{}') > 200 and (r.value #>> '{}') like '%"intro"%' then return r.value #>> '{}'; end if;
  end loop;
  return null;
end $f$;
create or replace function public.gf_num(t text) returns double precision language plpgsql immutable as $f$
begin return coalesce(t::double precision, 0); exception when others then return 0; end $f$;
create or replace function public.gf_melde(k text, n text, a text, t text) returns void language plpgsql security definer set search_path = public as $f$
begin
  if exists(select 1 from gf_verdacht where name_key = k and art = a and at > now() - interval '6 hours') then return; end if;
  insert into gf_verdacht(name_key, name, art, txt) values (k, n, a, left(t, 300));
end $f$;
revoke all on function public.gf_row_save(jsonb), public.gf_num(text), public.gf_melde(text, text, text, text) from public, anon, authenticated;

create or replace function public.gf_wache() returns trigger language plpgsql security definer set search_path = public as $f$
declare a text; b text; ja jsonb; jb jsonb; k text; nm text; mins double precision; la double precision; lb double precision; ga double precision; gb double precision; ka double precision; kb double precision; s text; nr int;
begin
  k := lower(NEW.name_key); nm := coalesce(to_jsonb(NEW) ->> 'name', NEW.name_key);
  if k = 'ayo' then return NEW; end if;
  mins := 2;
  -- Kampfkraft (kommt getrennt vom Spielstand)
  ka := gf_num(to_jsonb(OLD) ->> 'kk'); kb := gf_num(to_jsonb(NEW) ->> 'kk');
  if ka > 5000 and kb > ka * 25 then perform gf_melde(k, nm, 'kk', format('Kampfkraft auf einmal %s-mal so hoch', round((kb / ka)::numeric))); end if;
  a := gf_row_save(to_jsonb(OLD)); b := gf_row_save(to_jsonb(NEW));
  if b is null or a is not distinct from b then return NEW; end if;
  jb := b::jsonb;
  begin ja := a::jsonb; exception when others then ja := null; end;
  if a is not null then
    insert into gf_snap(name_key, tag, lvl, save) values (k, (now() at time zone 'Europe/Zurich')::date, gf_num(ja ->> 'lvl')::int, a) on conflict do nothing;
    delete from gf_snap where name_key = k and tag < (now() at time zone 'Europe/Zurich')::date - 6;
  end if;
  if ja is not null and coalesce(ja ->> 'resetId', '') = coalesce(jb ->> 'resetId', '') then
    mins := greatest(1, coalesce((gf_num(jb ->> 'last') - gf_num(ja ->> 'last')) / 60000, mins));
    if mins > 1440 then mins := 1440; end if;
    la := gf_num(ja ->> 'lvl'); lb := gf_num(jb ->> 'lvl');
    if lb - la > 40 + 20 * least(mins, 60) and la > 0 and coalesce(ja ->> 'reb', '0') = coalesce(jb ->> 'reb', '0') then
      perform gf_melde(k, nm, 'level', format('Level %s → %s in etwa %s Min.', la, lb, round(mins::numeric))); end if;
    ga := gf_num(ja #>> '{res,gold}'); gb := gf_num(jb #>> '{res,gold}');
    if gb > 1e8 and gb > 100 * (ga + 1e6) then perform gf_melde(k, nm, 'gold', format('Gold %s → %s in etwa %s Min.', round(ga::numeric), round(gb::numeric), round(mins::numeric))); end if;
  end if;
  -- fremde Skills im Spielstand
  if jb -> 'sk' is not null and jsonb_typeof(jb -> 'sk') = 'object' then
    select string_agg(x, ', ') into s from jsonb_object_keys(jb -> 'sk') x where x like 'ms\_ow\_%';
    if s is not null then perform gf_melde(k, nm, 'owner', 'Hat Owner-Skills im Spielstand: ' || s); end if;
    if to_regclass('public.gf_goetter') is not null then
      select g.nr into nr from gf_goetter g where g.name_key = k;
      select string_agg(x, ', ') into s from jsonb_object_keys(jb -> 'sk') x where x like 'ms\_gp\_%' and x <> 'ms_gp_' || coalesce(nr, 0);
      if s is not null then perform gf_melde(k, nm, 'gott', 'Hat den göttlichen Skill eines anderen: ' || s); end if;
    end if;
  end if;
  return NEW;
exception when others then
  return NEW;   -- Speichern darf nie an der Prüfung scheitern
end $f$;
revoke all on function public.gf_wache() from public, anon, authenticated;
drop trigger if exists gf_wache on public.gf_players;
create trigger gf_wache after update on public.gf_players for each row execute function public.gf_wache();

-- Duelle: Kampfkraft höchstens 3-mal so hoch wie zuletzt gespeichert; gesperrte Spieler können nicht antreten
create or replace function public.gf_duel_pruef() returns trigger language plpgsql security definer set search_path = public as $f$
declare v double precision;
begin
  if TG_OP = 'INSERT' and coalesce(NEW.tn, 0) = 0 then
    if exists(select 1 from gf_sperre where name_key in (lower(trim(NEW.a)), lower(trim(NEW.b)))) then raise exception 'gesperrt'; end if;
  end if;
  if coalesce(NEW.tn, 0) = 0 then begin
    if TG_OP = 'INSERT' and NEW.a_kk is not null then
      select kk into v from gf_players where name_key = lower(trim(NEW.a));
      if v > 100 then NEW.a_kk := least(NEW.a_kk, v * 3); end if;
    elsif TG_OP = 'UPDATE' and NEW.b_kk is distinct from OLD.b_kk then
      select kk into v from gf_players where name_key = lower(trim(NEW.b));
      if v > 100 then NEW.b_kk := least(NEW.b_kk, v * 3); end if;
    end if;
  exception when undefined_column then null; end; end if;
  return NEW;
end $f$;
revoke all on function public.gf_duel_pruef() from public, anon, authenticated;
drop trigger if exists gf_duel_pruef on public.gf_duels;
create trigger gf_duel_pruef before insert or update on public.gf_duels for each row execute function public.gf_duel_pruef();

-- Owner: Liste, abhaken, sperren, alten Stand zurückholen
create or replace function public.gf_owner_wache(p_secret text, p_act text, p_name text, p_x text) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare k text := lower(trim(coalesce(p_name, ''))); s text;
begin
  if not coalesce(gf_owner_check(p_secret), false) then raise exception 'owner'; end if;
  if p_act = 'ok' then update gf_verdacht set ok = true where name_key = k;
  elsif p_act = 'sperre' then insert into gf_sperre(name_key) values (k) on conflict do nothing;
  elsif p_act = 'frei' then delete from gf_sperre where name_key = k;
  elsif p_act = 'zurueck' then
    select save into s from gf_snap where name_key = k and tag = p_x::date;
    if s is null then raise exception 'none'; end if;
    insert into gf_restore(name_key, save) values (k, s) on conflict (name_key) do update set rid = gf_restore.rid + 1, save = excluded.save, at = now();
    update gf_verdacht set ok = true where name_key = k;
  end if;
  return jsonb_build_object(
    'v', (select coalesce(jsonb_agg(x order by x.at desc), '[]'::jsonb) from (select name_key k, name n, art, txt, at from gf_verdacht where not ok order by at desc limit 60) x),
    's', (select coalesce(jsonb_object_agg(q.name_key, q.t), '{}'::jsonb) from (select name_key, jsonb_agg(jsonb_build_object('d', tag, 'l', lvl) order by tag desc) t from gf_snap where name_key in (select name_key from gf_verdacht where not ok) group by name_key) q),
    'g', (select coalesce(jsonb_agg(name_key), '[]'::jsonb) from gf_sperre));
end $f$;
-- Spieler: Muss ich einen alten Stand laden? Bin ich für Duelle gesperrt?
create or replace function public.gf_mein_stand(p_name text, p_pin text, p_rid int) returns jsonb
language plpgsql security definer set search_path = public as $f$
declare k text; r gf_restore;
begin
  k := lower(trim(gf_auth(p_name, p_pin))); if k is null then raise exception 'auth'; end if;
  select * into r from gf_restore where name_key = k;
  return jsonb_build_object('gesperrt', exists(select 1 from gf_sperre where name_key = k), 'rid', coalesce(r.rid, 0),
    'save', case when r.rid is not null and r.rid > coalesce(p_rid, 0) then r.save end);
end $f$;
revoke all on function public.gf_owner_wache(text, text, text, text), public.gf_mein_stand(text, text, int) from public;
grant execute on function public.gf_owner_wache(text, text, text, text), public.gf_mein_stand(text, text, int) to anon, authenticated;

-- ============================================================
-- TEIL 3) SONNTAGS-TURNIER: 8 Spieler, K.-o.-System, alle gleich stark
-- ============================================================
create table if not exists public.gf_turnier(id bigint generated always as identity primary key, start timestamptz not null, status text not null default 'offen', runde int not null default 0, runden int not null default 0, sieger text, sieger_key text, erinnert boolean not null default false, ende timestamptz);
create table if not exists public.gf_turnier_tn(tid bigint not null, name_key text not null, name text not null, at timestamptz not null default now(), primary key(tid, name_key));
create table if not exists public.gf_turnier_match(id bigint generated always as identity primary key, tid bigint not null, runde int not null, pos int not null, a text, b text, a_da boolean not null default false, b_da boolean not null default false,
  a_look jsonb, b_look jsonb, duel bigint, sieger text, status text not null default 'wartet', frist timestamptz, unique(tid, runde, pos));
alter table public.gf_turnier enable row level security; alter table public.gf_turnier_tn enable row level security; alter table public.gf_turnier_match enable row level security;
revoke all on public.gf_turnier, public.gf_turnier_tn, public.gf_turnier_match from public, anon, authenticated;

create or replace function public.gf_turnier_push(p_keys text[], p_titel text, p_txt text) returns void language plpgsql security definer set search_path = public as $f$
begin
  if to_regclass('public.gf_push_out') is null then return; end if;
  insert into gf_push_out(name_key, title, body, tag) select distinct s.name_key, p_titel, p_txt, 'turnier' from gf_push s where s.name_key = any(p_keys);
exception when others then null; end $f$;

-- Eine Paarung anlegen; fehlt ein Gegner, ist man sofort weiter
create or replace function public.gf_turnier_paar(p_t bigint, p_r int, p_pos int, p_a text, p_b text, p_min int) returns void language plpgsql security definer set search_path = public as $f$
begin
  insert into gf_turnier_match(tid, runde, pos, a, b, status, sieger, frist)
  values (p_t, p_r, p_pos, coalesce(p_a, p_b), case when p_a is null then null else p_b end,
          case when p_a is null or p_b is null then 'fertig' else 'wartet' end,
          case when p_a is null or p_b is null then coalesce(p_a, p_b) end, now() + make_interval(mins => p_min))
  on conflict (tid, runde, pos) do nothing;
  if p_a is not null and p_b is not null then
    perform gf_turnier_push(array[lower(p_a), lower(p_b)], '🏆 Dein Turnier-Kampf!', p_a || ' gegen ' || p_b || '. Du hast ' || p_min || ' Minuten, um anzutreten.');
  end if;
end $f$;

-- Der Schiedsrichter: bringt das Turnier voran (läuft jede Minute und bei jedem Abruf)
create or replace function public.gf_turnier_tick() returns void language plpgsql security definer set search_path = public as $f$
declare t gf_turnier; m gf_turnier_match; d gf_duels; L text[]; n int; g int; i int; W text[]; v text; loops int := 0;
begin
  if not pg_try_advisory_xact_lock(190190) then return; end if;
  -- nächstes Turnier: Sonntag, 19:00 Uhr Schweizer Zeit
  if not exists(select 1 from gf_turnier where status in ('offen', 'laeuft')) then
    insert into gf_turnier(start) select x from (select ((date_trunc('day', now() at time zone 'Europe/Zurich') + make_interval(days => q, hours => 19)) at time zone 'Europe/Zurich') x from generate_series(0, 7) q) z
      where x > now() + interval '10 minutes' and extract(isodow from x at time zone 'Europe/Zurich') = 7 order by x limit 1;
  end if;
  select * into t from gf_turnier where status in ('offen', 'laeuft') order by id limit 1 for update;
  if t.id is null then return; end if;
  if t.status = 'offen' then
    if not t.erinnert and t.start - now() < interval '30 minutes' and t.start > now() then
      update gf_turnier set erinnert = true where id = t.id;
      if to_regclass('public.gf_push') is not null then
        perform gf_turnier_push((select array_agg(distinct name_key) from gf_push), '🏆 Turnier in 30 Minuten', 'Um 19 Uhr geht es los. Noch schnell anmelden oder zuschauen!');
      end if;
    end if;
    if t.start > now() then return; end if;
    select array_agg(name order by random()) into L from (select name from gf_turnier_tn where tid = t.id order by at limit 8) q;
    n := coalesce(array_length(L, 1), 0);
    if n < 2 then update gf_turnier set status = 'abgesagt', ende = now() where id = t.id; return; end if;
    g := case when n > 4 then 8 when n > 2 then 4 else 2 end;
    update gf_turnier set status = 'laeuft', runde = 1, runden = case g when 8 then 3 when 4 then 2 else 1 end where id = t.id returning * into t;
    -- Freilose gleichmässig verteilen: erst alle linken, dann alle rechten Plätze
    for i in 0 .. g / 2 - 1 loop
      perform gf_turnier_paar(t.id, 1, i, L[i + 1], case when g / 2 + i + 1 <= n then L[g / 2 + i + 1] end, 5);
    end loop;
  end if;
  loop
    loops := loops + 1; exit when loops > 5;
    for m in select * from gf_turnier_match where tid = t.id and runde = t.runde and status <> 'fertig' loop
      if m.status = 'laeuft' then
        select * into d from gf_duels where id = m.duel;
        if d.id is null then update gf_turnier_match set status = 'fertig', sieger = m.a where id = m.id;
        elsif d.status = 'done' and d.winner is not null then
          update gf_turnier_match set status = 'fertig', sieger = case when lower(d.winner) = lower(m.b) then m.b else m.a end where id = m.id;
        elsif d.status <> 'active' or d.updated_at < now() - interval '90 seconds' or d.created_at < now() - interval '8 minutes' then
          -- hängt oder dauert zu lange: wer mehr HP hat, ist weiter
          update gf_duels set status = 'done', winner = case when d.b_hp > d.a_hp then d.b else d.a end, updated_at = now() where id = d.id and status = 'active';
          update gf_turnier_match set status = 'fertig', sieger = case when d.b_hp > d.a_hp then m.b else m.a end where id = m.id;
        end if;
      elsif m.frist < now() then
        update gf_turnier_match set status = 'fertig', sieger = case when a_da and not b_da then a when b_da and not a_da then b end where id = m.id;
      end if;
    end loop;
    exit when exists(select 1 from gf_turnier_match where tid = t.id and runde = t.runde and status <> 'fertig');
    if t.runde >= t.runden then
      select sieger into v from gf_turnier_match where tid = t.id and runde = t.runde and pos = 0;
      update gf_turnier set status = 'fertig', sieger = v, sieger_key = lower(v), ende = now() where id = t.id;
      if v is not null then perform gf_turnier_push((select array_agg(distinct name_key) from gf_push), '👑 Turnier-Sieger: ' || v, v || ' hat das Sonntags-Turnier gewonnen!'); end if;
      return;
    end if;
    select array_agg(sieger order by pos) into W from gf_turnier_match where tid = t.id and runde = t.runde;
    update gf_turnier set runde = runde + 1 where id = t.id returning * into t;
    for i in 0 .. array_length(W, 1) / 2 - 1 loop perform gf_turnier_paar(t.id, t.runde, i, W[2 * i + 1], W[2 * i + 2], 4); end loop;
  end loop;
end $f$;

create or replace function public.gf_turnier_json(k text) returns jsonb language sql stable security definer set search_path = public as $f$
  select jsonb_build_object('now', extract(epoch from now()), 'id', t.id, 'start', extract(epoch from t.start), 'status', t.status, 'runde', t.runde, 'runden', t.runden, 'sieger', t.sieger, 'ende', extract(epoch from t.ende),
    'tn', (select coalesce(jsonb_agg(x.name order by x.at), '[]'::jsonb) from gf_turnier_tn x where x.tid = t.id),
    'm', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'r', m.runde, 'p', m.pos, 'a', m.a, 'b', m.b, 'ad', m.a_da, 'bd', m.b_da, 's', m.status, 'w', m.sieger, 'd', m.duel, 'f', extract(epoch from m.frist),
            'ah', d.a_hp, 'bh', d.b_hp) order by m.runde, m.pos), '[]'::jsonb) from gf_turnier_match m left join gf_duels d on d.id = m.duel where m.tid = t.id),
    'champ', (select c.sieger from gf_turnier c where c.status = 'fertig' and c.sieger is not null order by c.id desc limit 1),
    'siege', (select count(*) from gf_turnier c where c.sieger_key = k))
  from (select * from gf_turnier where status in ('offen', 'laeuft') or (status = 'fertig' and ende > now() - interval '3 hours') order by (status = 'offen'), id desc limit 1) t;
$f$;
create or replace function public.gf_turnier_get(p_name text, p_pin text) returns jsonb language plpgsql security definer set search_path = public as $f$
declare k text;
begin
  k := lower(trim(gf_auth(p_name, p_pin))); if k is null then raise exception 'auth'; end if;
  perform gf_turnier_tick(); return gf_turnier_json(k);
end $f$;
create or replace function public.gf_turnier_an(p_name text, p_pin text, p_on boolean) returns jsonb language plpgsql security definer set search_path = public as $f$
declare k text; t bigint;
begin
  k := lower(trim(gf_auth(p_name, p_pin))); if k is null then raise exception 'auth'; end if;
  if exists(select 1 from gf_sperre where name_key = k) then raise exception 'gesperrt'; end if;
  perform gf_turnier_tick();
  select id into t from gf_turnier where status = 'offen' order by id limit 1;
  if t is null then raise exception 'zu'; end if;
  if p_on then insert into gf_turnier_tn(tid, name_key, name) values (t, k, coalesce((select name from gf_players where name_key = k), p_name)) on conflict do nothing;
  else delete from gf_turnier_tn where tid = t and name_key = k; end if;
  return gf_turnier_json(k);
end $f$;
-- „Ich bin bereit": sind beide da, beginnt der Kampf – mit gleicher Kampfkraft und Skill-Level 1 für beide
create or replace function public.gf_turnier_da(p_name text, p_pin text, p_mid bigint, p_look jsonb) returns jsonb language plpgsql security definer set search_path = public as $f$
declare k text; m gf_turnier_match; did bigint;
begin
  k := lower(trim(gf_auth(p_name, p_pin))); if k is null then raise exception 'auth'; end if;
  select * into m from gf_turnier_match where id = p_mid for update;
  if m.id is null or k not in (lower(m.a), lower(coalesce(m.b, ''))) then raise exception 'notyours'; end if;
  if m.status = 'wartet' then
    if lower(m.a) = k then update gf_turnier_match set a_da = true, a_look = p_look where id = m.id returning * into m;
    else update gf_turnier_match set b_da = true, b_look = p_look where id = m.id returning * into m; end if;
    if m.a_da and m.b_da then
      update gf_duels set status = 'expired', updated_at = now() where status in ('invited', 'active') and (lower(a) in (lower(m.a), lower(m.b)) or lower(b) in (lower(m.a), lower(m.b)));
      insert into gf_duels(a, b, a_kk, b_kk, a_look, b_look, status, turn, tn) values (m.a, m.b, 1000, 1000, m.a_look, m.b_look, 'active', case when random() < .5 then m.a else m.b end, m.id) returning id into did;
      update gf_turnier_match set status = 'laeuft', duel = did where id = m.id;
    end if;
  end if;
  return gf_turnier_json(k);
end $f$;
-- Owner: Turnier sofort starten (zum Ausprobieren) oder abbrechen
create or replace function public.gf_turnier_owner(p_secret text, p_act text) returns text language plpgsql security definer set search_path = public as $f$
begin
  if not coalesce(gf_owner_check(p_secret), false) then return 'owner'; end if;
  if p_act = 'start' then
    if (select count(*) from gf_turnier_tn x join gf_turnier t on t.id = x.tid where t.status = 'offen') < 2 then return 'wenig'; end if;
    update gf_turnier set start = now() where status = 'offen';
  elsif p_act = 'ab' then update gf_turnier set status = 'abgesagt', ende = now() where status = 'laeuft'; end if;
  perform gf_turnier_tick(); return 'ok';
end $f$;
revoke all on function public.gf_turnier_push(text[], text, text), public.gf_turnier_paar(bigint, int, int, text, text, int), public.gf_turnier_tick(), public.gf_turnier_json(text) from public, anon, authenticated;
revoke all on function public.gf_turnier_get(text, text), public.gf_turnier_an(text, text, boolean), public.gf_turnier_da(text, text, bigint, jsonb), public.gf_turnier_owner(text, text) from public;
grant execute on function public.gf_turnier_get(text, text), public.gf_turnier_an(text, text, boolean), public.gf_turnier_da(text, text, bigint, jsonb), public.gf_turnier_owner(text, text) to anon, authenticated;

-- Jede Minute nachsehen, auch wenn gerade niemand im Spiel ist
do $cron$
begin
  perform cron.unschedule(jobid) from cron.job where jobname = 'gf-turnier';
  perform cron.schedule('gf-turnier', '* * * * *', 'select public.gf_turnier_tick()');
exception when others then raise notice 'Zeitplan nicht verfügbar (das Turnier läuft trotzdem, sobald jemand im Spiel ist)';
end $cron$;

-- Damit das Spiel merkt, dass diese Datei gelaufen ist
create or replace function public.gf_v190() returns int language sql immutable as $f$ select 1 $f$;
grant execute on function public.gf_v190() to anon, authenticated;
notify pgrst, 'reload schema';
select case when position('gf_duel_dmg' in pg_get_functiondef('public.gf_duel_act(text,text,bigint,text)'::regprocedure)) > 0 then '✅' else '❌ bitte Claude Bescheid geben' end as "Duelle",
       '✅' as "Schummel-Schutz", '✅' as "Turnier";

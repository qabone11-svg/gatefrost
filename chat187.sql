-- GATEFROST Update 187: Spieler im Chat markieren (@Name) → sofort eine Benachrichtigung aufs Handy
-- Einmal komplett im SQL-Editor vom ECHTEN Supabase-Projekt "gatefrost" ausführen (Run). Mehrfach ausführen schadet nicht.
-- Vorher müssen chat.sql und app.sql schon einmal gelaufen sein. Am Chat selbst ändert sich nichts, es kommt nur die Benachrichtigung dazu.
create or replace function public.gf_chat_ping() returns trigger
language plpgsql security definer set search_path = public as $f$
declare t text := lower(new.txt); p record; i int; n int := 0; nx text;
begin
  if position('@' in t) = 0 then return new; end if;
  -- längste Namen zuerst, damit "@Ahmet 2" nicht auch "Ahmet" trifft
  for p in select name_key, name from gf_players
           where position('@' || lower(name) in t) > 0 and (new.ch = 'w' or guild = new.ch)
           order by length(name) desc, name_key limit 40 loop
    loop
      i := position('@' || lower(p.name) in t);
      exit when i = 0;
      nx := substr(t, i + 1 + length(p.name), 1);
      if nx ~ '[[:alnum:]_]' then
        t := overlay(t placing '#' from i for 1);      -- Teil eines anderen Wortes: überspringen
        t := replace(t, '#' || lower(p.name), '# ');
        continue;
      end if;
      t := overlay(t placing ' ' from i for 1 + length(p.name));
      if p.name_key <> new.name_key and n < 5
         and not exists(select 1 from gf_push_rate where rk = 'at:' || new.name_key || '>' || p.name_key and at > now() - interval '10 seconds') then
        n := n + 1;
        insert into gf_push_rate(rk, at) values ('at:' || new.name_key || '>' || p.name_key, now()) on conflict (rk) do update set at = now();
        insert into gf_push_out(name_key, title, body, tag)
          values (p.name_key, '💬 ' || new.name || ' hat dich markiert', left(new.txt, 160), case when new.ch = 'w' then 'chat-w' else 'chat-g' end);
      end if;
    end loop;
  end loop;
  return new;
exception when others then
  return new;   -- der Chat darf nie an der Benachrichtigung scheitern
end $f$;
revoke all on function public.gf_chat_ping() from public, anon, authenticated;
drop trigger if exists gf_chat_ping on public.gf_chat;
create trigger gf_chat_ping after insert on public.gf_chat for each row execute function public.gf_chat_ping();
-- Damit das Spiel merkt, dass diese Datei gelaufen ist
create or replace function public.gf_chat187() returns int language sql immutable as $f$ select 1 $f$;
grant execute on function public.gf_chat187() to anon, authenticated;
notify pgrst, 'reload schema';

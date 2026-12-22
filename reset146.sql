-- ===== Gatefrost Update 146: Neustart für alle – Ranglisten auf null =====
-- Beim Live-Stellen EINMAL im SQL-Editor von Supabase ausführen.
-- Setzt Level, Rang, Wiedergeburt, Kampfkraft und Turm-Etage aller Spieler in den Ranglisten zurück
-- (die Spielstände selbst setzt das Spiel beim nächsten Öffnen automatisch zurück).
select public.gf_rows_reset();

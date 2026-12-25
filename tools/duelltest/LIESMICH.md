# Duell- und Raid-Prüfung (vor jedem Update ausführen)

Spielt echte Duelle und einen Gilden-Raid automatisch durch: zwei echte Spiel-Fenster (Handy-Format) gegen den
echten Server-Code aus diesem Repo in einer lokalen Test-Datenbank. Der echte Supabase-Server wird nie berührt.

**Warum es das gibt:** Mehrmals ging ein Duell nur bei einem der beiden Spieler – weil der andere ohne 3D spielte,
eine ältere Version offen hatte oder dem Server ein Update fehlte. Diese Fälle werden hier alle nachgestellt.

## Starten
Braucht: PostgreSQL 16, Python mit `psycopg2` und `playwright` (Chromium), `git`.

    tools/duelltest/runall.sh        # alles, ca. 15 Minuten; Ergebnisse in /tmp/gfrig/out_*.txt
    PYTHONPATH=tools/duelltest python3 tools/duelltest/t11.py neu flat   # ein einzelner Test

Geprüft wird immer `dev/Gatefrost7.html` (vorher `python3 tools/apply_update.py`).

## Was die Tests abdecken
| Test | Inhalt |
|---|---|
| t1, t2 | Angriff sofort sichtbar, Doppel-Tipp, Betäubung, Schild (eigener und der des Gegners), Kosten vom Server, Ausweichen |
| t4, t5 | Tipp schon beim Berühren, Aura, Absolute Sovereignty, Sieg/Niederlage, Hochformat, Aufgeben, Duell ohne 3D |
| t7 | Owner- und Geschenk-Skills, Aussehen des Gegners |
| t9 | zwei echte Spieler: jeder sieht die Skills des anderen |
| t10 `voll`/`ohne` | starker Owner gegen schwächeren Spieler mit Geschenk-Skills; Server mit und ohne Owner-/Geschenk-Skills; Aura-Druck |
| t11 `neu` / `neu flat` / `v163` | **beide tippen gleichzeitig**: kommt jeder Tipp an? Mit 3D, ohne 3D, Gegner mit alter Version |
| t12 | Aura-Druck bei beiden sichtbar, Duell ohne 3D im Querformat, hängendes Schild löst sich |
| t13 | Gegner mit alter Version → Hinweis; neue Version kurz vor dem Annehmen → erst Update, dann Duell |
| t14 | Betäubung; Skill fehlt im Online-Spielstand → wird von selbst gesichert und nachgeholt |
| t15 | 3D mit alten Figuren („Anime-3D-Figuren aus“); Server meldet „noch betäubt“ → Aktion wird nachgeholt |
| t6 | Gilden-Raid: Mitspieler als 3D-Figuren, ihre Skills, Beitreten/Verlassen |
| t16 | XP im Live-Duell: Sieg, Niederlage, Aufgeben, Wiederholung, Level-Aufstieg, Neuladen |
| t17 | Owner-Inhalte sieht nur der Owner (alle Seiten durchsucht), Frostschritt ist überall weg |
| t18 | 60 neue Fähigkeiten (v168): Owner-Panel, schenken, ausrüsten, Kampf, Duell mit und ohne skills178.sql, andere Spieler bekommen sie nie zufällig |
| t19 | 10 Skills im Kampf: Auffüllen alter Spielstände, keine überlappenden Knöpfe (auch kleines Handy), Duell |
| t21 | Starter-Fähigkeiten: neue und heute angemeldete Spieler bekommen sie, ältere nicht; Duell |
| t22 | 3 göttliche Owner-Fähigkeiten, neues Skill-Menü |
| t23 | Jeder Spieler genau ein eigener göttlicher Skill (ohne und mit skills184.sql, Fremdes wird entfernt), Duell, Blitz-Aura |
| t24 | Blitz-Aura an/aus, Blitztempo des Owners (Dauer der Aktionen gemessen), Duell |
| t25 | Chat: Spieler markieren, Vorschläge, Push-Eintrag (chat187.sql), Banner, Hervorhebung, Sonderfälle |
| t26 | Gilden-Raid: alle Mitkämpfer sichtbar (3D, Sparmodus nach Absturz, ohne 3D, falsche Handy-Uhr) |
| t27 | Einstieg für neue Spieler: Übungskampf, göttlicher Skill als Finale, keine Fenster-Flut |
| t28 | Sonntags-Turnier komplett (3 Spieler, Zuschauer, Sieger-Belohnung), Duell-Zeichen, Schummel-Schutz mit Zurückholen |
| t29 | 15 halbgöttliche Fähigkeiten (v180): Umzug der alten Skills und Level, Panel, Schenken, Kampf in 3D |
| t30 | Halbgöttliche Fähigkeiten im Live-Duell in 3D |
| t31 | Aura ×2,5 für alle Skills im Gate |
| t32 | Aura ×2 für alle Skills im Live-Duell (update201.sql), Umschalten mitten im Duell |
| srv197 | Block-Regel: ab 1,5-facher Kampfkraft bricht der Block nie (block197.sql) |
| t33 | Block gegen Monster: stärker = bricht nie, SSS-Gates können ihn brechen |
| t34 | Live-Duell: jede Fähigkeit nur einmal pro Duell (einmal200.sql) |
| t35 | Zeitschleife des Todes und Sturz der Götter (update201.sql) |
| t36 | Pause zwischen Skills im Duell, Kosten im Turnier (update201.sql) |
| t37 | Immer wieder ein neues Turnier starten (update201.sql) |
| t38 | Turnier wie im Live-Duell (echte MP-Kosten, Stärke, Skill-Level), Auswertung nach dem Kampf |
| t39 | Skill lädt sichtbar auf, perfekter Block kontert, Abwehr bricht bei Dauer-Halten, Revanche, Duell-Liga (`mkdb(…, laden=True)` = mit Aufladen; ohne treffen Skills für die älteren Tests sofort) |
| t40 | Bosse mit eigenen Angriffen, ganzer Boss-Kampf |
| t41 | Owner auf Level 260, Level als Statuspunkte; Aufladen mit Blitz-Aura |
| t42 | 35 Universums-Skills (v191): nur noch unter „Fähigkeit schenken“, Empfänger, Duell (universum210.sql) |
| t43 | Aura ×2,5 im Live-Duell und Turnier, Absolute Sovereignty im Turnier (update212.sql) |
| t44 | Skills laden 0,5 s auf, halbe Pause, Block, Treffer-Zeit gemessen (update212.sql) |
| t45 | Dijari 06: Umzug auf 17 eigene Skills, Kampf in 3D, Duell (`bild` = Bilder, `duell` = nur Duell; dauert ca. 6 Minuten) |
| t46 | Persönliche Auren: Verteilung, an/aus, Fähigkeiten, Duell, Owner unverändert (update214.sql) |
| t47 | Owner bekommt drei der 17 Skills einmalig geschenkt (v194) |
| t48 | 3 allmächtige Owner-Skills, nur Owner (update216.sql) |
| t49 | Owner auf Level 1, Level in die Kampf-Skills (stärkster zuerst), Rest Statuspunkte (v197) |
| t50 | Anu und Ari: Level 1, Kampf-Skills voll (v198) |
| t51 | 5 Ursprungs-Skills des Owners mit WebGL-Shadern (v199, update220.sql). t29, t42, t47, t48, t49 prüfen die alten Owner-Skills und laufen seitdem nicht mehr |
| t52 | Dijari 06: alles voll, Level 1, Urknall-Faust (v200, update221.sql) |
| t53 | Weltenende: so stark wie die 5 zusammen (v202, update223.sql) |
| t54 | Ohrfeige des Jahrhunderts für Dijari 06 mit Klatsch-Ton (v203, update224.sql); ersetzt t52 |
| t55 | Knopf „Hinter ihn“ für Ayo: Gate und Live-Duell (v203, update224.sql) |
| t8 | normaler Gate-Kampf läuft unverändert |

## Regeln, die daraus entstanden sind
1. Neues im Kampf muss **mit 3D, mit alten 3D-Figuren und ohne 3D** laufen (`is3d171()` entscheidet zur Laufzeit).
2. Ändert sich, was zwei Spieler austauschen, `MINV173` in `dev/update173.js` auf die neue Version setzen –
   dann sieht man im Duell, wenn der Gegner noch eine alte Version hat.
3. Braucht ein Update etwas Neues auf dem Server, muss das Spiel das selbst merken und dem Owner klar sagen
   (wie `srvSkills171` / „SERVER-UPDATE FEHLT“) – nie still scheitern.
4. Alte SQL-Dateien nie nochmal ausführen. `arena_fix.sql` ist gesperrt; der Test holt sich die alte Fassung nur
   für die lokale Test-Datenbank aus der Git-Historie.

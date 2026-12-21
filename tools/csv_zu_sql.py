#!/usr/bin/env python3
"""Wandelt die CSV aus bauplan_auslesen.sql in eine ausführbare SQL-Datei um."""
import csv, sys
src, dst = sys.argv[1], sys.argv[2]
csv.field_size_limit(10**9)
rows = list(csv.reader(open(src, encoding='utf-8-sig', newline='')))
if rows and rows[0] and rows[0][0].strip().lower() == 'bauplan':
    rows = rows[1:]
out = ['-- Gatefrost Test-Server: einmal im Projekt gatefrost-test im SQL Editor ausführen (Run)']
out += [r[0] for r in rows if r and r[0].strip()]
open(dst, 'w', encoding='utf-8').write('\n\n'.join(out) + '\n')
print(len(rows), 'Befehle ->', dst)

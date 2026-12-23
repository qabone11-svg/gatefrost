#!/bin/bash
# Baut den lokalen Test-Server: echte SQL-Dateien aus dem Repo in der historischen Reihenfolge
B=$(dirname $(ls /usr/lib/postgresql/*/bin/postgres)); D=/tmp/pg171; H=$(cd $(dirname $0); pwd); R=$(cd $H/../..; pwd); mkdir -p /tmp/gfrig
# alte arena_fix.sql (vor der Sperre) nur für den Test-Server aus der Historie holen – NIE auf dem echten Server ausführen
git -C $R show 0ca61a6:arena_fix.sql > /tmp/gfrig/arena_fix_orig.sql
su postgres -c "$B/pg_ctl -D $D stop -m immediate" >/dev/null 2>&1; rm -rf $D; mkdir -p $D /tmp/pg171s; chown -R postgres $D /tmp/pg171s
su postgres -c "$B/initdb -D $D -A trust >/dev/null 2>&1; $B/pg_ctl -D $D -o '-p 5544 -k /tmp/pg171s -c listen_addresses=127.0.0.1 -c fsync=off' -w start >/dev/null"
P="psql -h /tmp/pg171s -p 5544 -U postgres -q -v ON_ERROR_STOP=0"
$P -f $H/stubs.sql 2>&1 | grep -i error
for f in $@; do case $f in /*) ff=$f;; *) ff=$R/$f;; esac; out=$($P -f $ff 2>&1 | grep -i "error" | head -3); [ -n "$out" ] && echo "== $f: $out"; done
echo built

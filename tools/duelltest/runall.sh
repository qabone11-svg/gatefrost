#!/bin/bash
# Alle Duell-/Raid-Prüfungen nacheinander. Ergebnisse: /tmp/gfrig/out_*.txt
H=$(cd $(dirname $0); pwd); mkdir -p /tmp/gfrig; cd /tmp/gfrig
for t in "t1.py" "t2.py" "t11.py neu" "t11.py neu flat" "t11.py v163" "t4.py" "t5.py" "t7.py" "t6.py" "t8.py" "t9.py" "t12.py" "t13.py" "t14.py" "t15.py" "t16.py" "t17.py" "t18.py" "t19.py" "t21.py" "t22.py" "t23.py" "t24.py" "t25.py" "t26.py" "t27.py" "t28.py" "t29.py" "t30.py" "t31.py" "t32.py" "t33.py" "t34.py" "t35.py" "t36.py" "t37.py" "t38.py" "t39.py" "t40.py" "t41.py" "t42.py" "t43.py" "t44.py" "t45.py" "t46.py" "t47.py" "t48.py" "t49.py" "t50.py" "t10.py voll" "t10.py ohne"; do
  n=$(echo $t | tr ' .' '__'); echo "=== $t" > out_$n.txt
  PYTHONPATH=$H timeout 300 python3 $H/$t >> out_$n.txt 2>&1; echo "=== ende $?" >> out_$n.txt; tail -n 3 out_$n.txt | head -n 2
done

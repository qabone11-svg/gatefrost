"""Fügt dev/update140.js und die Kampf-Umgebungen (neu/src/umgebung.js) in dev/Gatefrost7.html ein.
Mehrfach ausführbar: der Block zwischen den Markierungen wird jedes Mal ersetzt."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'dev', 'Gatefrost7.html')
A, B = '/*U140-START*/', '/*U140-END*/'
s = open(P, encoding='utf-8').read()
env = open(os.path.join(ROOT, 'neu', 'src', 'umgebung.js'), encoding='utf-8').read()
upd = open(os.path.join(ROOT, 'dev', 'update140.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update146.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update147.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update148.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update149.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update150.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update151.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update152.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update153.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update154.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update155.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update157.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update158.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update159.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update160.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update161.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update162.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update163.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update164.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update166.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update167.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update168.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update169.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update170.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update171.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update172.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update173.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update174.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update175.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update176.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update177.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update178.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update180.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update181.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update182.js'), encoding='utf-8').read()
upd += '\n' + open(os.path.join(ROOT, 'dev', 'update183.js'), encoding='utf-8').read()
blk = A + '\n(function(){\n' + env + '\n})();\n' + upd + '\n' + B
if A in s:
    i = s.index(A); j = s.index(B) + len(B)
    s = s[:i] + blk + s[j:]
else:
    hk = "if(/tiiny\\.(site|host)$/.test(location.hostname))"
    assert s.count(hk) == 1
    s = s.replace(hk, blk + '\n' + hk)
open(P, 'w', encoding='utf-8').write(s)
print('Update 140 eingefügt')

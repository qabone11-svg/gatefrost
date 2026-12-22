"""Erweitert vrm.js um zusätzliche 3D-Figuren (Mitspieler im Gilden-Raid). Mehrfach ausführbar.
   GFVRM.add(G, node, look, raw, height) hängt eine weitere Anime-Figur an node.root; sie schaut wie der Held zum Gegner."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'vrm.js')
s = open(P, encoding='utf-8').read()
PATCH = [
 ('function rv(i,e,t){', 'function rv(i,e,t,N,Y,C){'),
 ('let n=i.l[e];if(!n||!n.root)return;let r=t&&t.t===6?"f":"m";', 'let n=N||i.l[e];if(!n||!n.root)return;let r=t&&t.t===6?"f":"m";'),
 ('let c=l?a.max.y-a.min.y:1.6,u=new bt().setFromObject(s.scene)', 'let c=C||(l?a.max.y-a.min.y:1.6),u=new bt().setFromObject(s.scene)'),
 ('let y=(window.GF_VRMRAW||[])[e];try{fb(s,y)}catch{}', 'let y=N?Y:(window.GF_VRMRAW||[])[e];try{fb(s,y)}catch{}'),
 ('idx:e,yaw0:m,sex:r,', 'idx:e,ally:N?1:0,yaw0:m,sex:r,'),
 ('gs.find(h=>h.idx===0&&window.GF_3D===h.G)', 'gs.find(h=>h.idx===0&&!h.ally&&window.GF_3D===h.G)'),
 ('window.GFVRM={parse:gv,pose:_v,', 'window.GFVRM={add:(G,N,t,Y,C)=>rv(G,0,t,N,Y,C),parse:gv,pose:_v,'),
]
n = 0
for a, b in PATCH:
    if s.count(b) == 1:
        continue
    assert s.count(a) == 1, 'vrm.js Stelle nicht gefunden: ' + a[:60]
    s = s.replace(a, b); n += 1
open(P, 'w', encoding='utf-8').write(s)
print('vrm.js:', n, 'Stellen angepasst')

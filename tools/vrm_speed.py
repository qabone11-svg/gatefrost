"""Tempo der Figuren-Bewegungen in vrm.js (Update 186): GF_MOVE merkt sich window.GF_SPD und läuft entsprechend schneller. Mehrfach ausführbar."""
import os
P=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'vrm.js');s=open(P,encoding='utf-8').read()
if 'spd:window.GF_SPD' in s:print('schon eingebaut')
else:
    for a,b in (("let t=sc()-e.t0;if(t>e.dur)return i.mv=null","let t=(sc()-e.t0)*(e.spd||1);if(t>e.dur)return i.mv=null"),("t0:sc(),dur:c,ev:u,opt:e}","t0:sc(),dur:c,ev:u,opt:e,spd:window.GF_SPD||1}")):
        assert s.count(a)==1;s=s.replace(a,b)
    open(P,'w',encoding='utf-8').write(s);print('eingebaut')

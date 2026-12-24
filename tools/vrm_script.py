"""Erweitert vrm.js um GF_MOVE('script',{s:'BH b .3 IAID IAIE s|…'}): frei zusammengesetzte Bewegungen (Update 178). Mehrfach ausführbar.
   Schritt = Ort Art Dauer Haltung-von Haltung-nach Zusätze.  Orte: B Start, FR vor, BH hinter, UP über, UB über Start, SL/SR seitlich, FA weit hinter, FF weit vor dem Gegner.
   Art: b teleportieren, r rennen, j springen, f stürzen, s stehen.  Zusätze: s Schwertschwung, c geduckt, t angezogen, y Drehung, Xneck/Xhalf/Xthree/Xcross Gegner zerschneiden."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'vrm.js'); s = open(P, encoding='utf-8').read()
MV = '''script:{dur:1,f(i,e){let t={},q=e.tl[e.tl.length-1];for(let o of e.tl)if(i<o.t0+o.d){q=o;break}let n=rt(i,q.t0,q.t0+q.d),A=e.wp(q.pr),C=e.wp(q.p),m=q.m,sw=q.g.includes("s");
t.pos=C;if(m==="b"){if(i-q.t0<.05)t.vis=0}else if(m==="h"){t.vis=0}else if(m==="g"){t.pos=Ln(A,C,Bt(n))}else if(m==="o"){let k=2*Math.PI*n*(q.g.includes("Y")?3:1),R=C.clone().sub(e.F),z=new M(-e.d.z,0,e.d.x).multiplyScalar(R.length());t.pos=e.F.clone().addScaledVector(R,Math.cos(k)).addScaledVector(z,Math.sin(k))}else  if(m==="r"){t.pos=Ln(A,C,Bt(Math.min(1,n*1.5)));if(n<.6)t.legs="run"}else if(m==="j"){t.pos=zh(A,C,.4*e.H,n);t.legs="tuck"}else if(m==="f"){t.pos=Ln(A,C,n*n)}
let a=ie[q.a]||ie.READY,b=ie[q.b]||a;t.hd=sw?vr(a,b,rt(n,0,.75)):tt(a,b,Oo(n));if(q.g.includes("c"))t.crouch=.5;if(q.g.includes("t"))t.legs="tuck";if(q.g.includes("y"))t.yaw=Math.PI*2*n;if(q.g.includes("Y"))t.yaw=Math.PI*8*n;return t},
evf(i){let s=[];for(let q of i.tl){if(q.m==="b")s.push([Math.max(.01,q.t0-.02),"blink0"],[q.t0+.05,"blink1"]);let x=/X(\\w+)/.exec(q.g);x&&s.push([q.t0+q.d*.8,"slice:"+x[1]])}return s},
durf(i){let t=0,p="B";i.tl=String(i.s||"B s .5 READY READY").split("|").map(l=>{let w=l.trim().split(/\\s+/),o={p:w[0],m:w[1],d:+w[2]||.2,a:w[3],b:w[4],g:w.slice(5).join(" "),t0:t,pr:p};t+=o.d;p=o.p;return o});
i.wp=k=>{let a=new M(-i.d.z,0,i.d.x),v=(x,y,z)=>i.F.clone().addScaledVector(i.d,x*i.H).addScaledVector(a,z*i.H).add(new M(0,y*i.H,0));if(k[0]==="@"||k[0]==="%"){let c=k.slice(1).split(",").map(Number);return k[0]==="@"?v(c[0],c[1]||0,c[2]||0):i.B.clone().addScaledVector(i.d,c[0]*i.H).add(new M(0,(c[1]||0)*i.H,0))}return k==="UP"?v(-.22,.85,0):k==="UB"?i.B.clone().add(new M(0,.8*i.H,0)):k==="SL"?v(-.15,0,.5):k==="SR"?v(-.05,0,-.45):k==="FA"?v(1,0,0):k==="FF"?v(-1,0,0):k==="UH"?v(.45,.6,0):k==="AF"?v(-.42,.42,0):k==="AB"?v(.5,.42,0):we(i,k)};return t}},'''.replace('\n', '')
if 'script:{dur:1' not in s:
    a = 'Sb={jump:{'; assert s.count(a) == 1; s = s.replace(a, 'Sb={' + MV + 'jump:{')
    a = 'thru:!!e.thru,o:r}'; assert s.count(a) == 1; s = s.replace(a, 'thru:!!e.thru,s:e.s,o:r}')
    open(P, 'w', encoding='utf-8').write(s); print('vrm.js: script-Bewegung eingebaut')
else: print('vrm.js: schon eingebaut')

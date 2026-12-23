"""Stresstest: beide Spieler tippen gleichzeitig. Zählt bei Ahmet: Tipps -> beim Server angekommen -> im Kampf-Log beider Spieler zu sehen.
   Aufruf: t11.py [ahmet=neu|v162|v163] [flat] [ruhig]   (ruhig = Ayo greift nicht an)"""
import sys,time
from rig2 import *
av=next((a for a in sys.argv[1:] if a in('neu','v162','v163')),'neu');flat='flat' in sys.argv;ruhig='ruhig' in sys.argv
mkdb(SQL_ALL+' arena170.sql arena171.sql');db=DB()
pg={'neu':None,'v162':old_page(*OLD['v162']),'v163':old_page(*OLD['v163'])}[av]
def btns(g):return g.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:\"]')].map(b=>b.dataset.a.replace('dzact:','')+(b.disabled?'(aus)':''))")
def toasts(g):return [t for t in g.take_toasts() if 'Grafik' not in t and 'Tipp' not in t]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=60,lvl=20);B=Game(br,db,'Ahmet',stats=60,lvl=20,page=pg,flat=flat)
    A.sync();B.sync();did=duel(A,B)
    print('VER A/B',A.ev("GF_VER"),B.ev("GF_VER"),'| live A/B',A.ev("typeof live171on==='function'&&live171on()"),B.ev("typeof live171on==='function'&&live171on()"),'| 3D B',B.ev("!!($('arena')&&$('arena').classList.contains('gf3'))"),'| kk',db.q("select a_kk,b_kk from gf_duels where id=%s",(did,))[0])
    print('B Knöpfe:',btns(B))
    for g in(A,B):g.ev("window.__BL=0;window.__PO=0;{const o=blog;blog=function(){window.__BL++;return o.apply(this,arguments)}};{const o=pop;pop=function(){window.__PO++;return o.apply(this,arguments)}};1")
    n0=len(db.calls);e0=len(db.errs);tapB=[];tapA=[];t0=time.time();iB=0;iA=0;nxA=0;nxB=0.2
    seqB=['sk','sk','atk','sk','atk','sk','sk','atk'];
    shots=[(2.2,B,'f1.png'),(3.6,A,'f2.png'),(5.2,B,'f3.png'),(6.8,B,'f4.png')] if 'bild' in sys.argv else []
    while time.time()-t0<9 and db.q("select status from gf_duels where id=%s",(did,))[0][0]=='active':
        t=time.time()-t0
        if t>=nxB:
            bs=[x for x in btns(B) if x.startswith('sk:') and '(aus)' not in x];want=seqB[iB%len(seqB)];iB+=1
            a='dzact:'+(bs[iB%len(bs)] if (want=='sk' and bs) else 'atk');r=B.tap(a);tapB.append((round(t,1),a.replace('dzact:',''),r));nxB=t+.75
        if not ruhig and t>=nxA:
            r=A.tap('dzact:atk');tapA.append(r);nxA=t+.72
        if shots and t>shots[0][0]:
            _,gg,fn=shots.pop(0);gg.shot(fn)
        A.pg.wait_for_timeout(40)
    A.pg.wait_for_timeout(2500);B.ev("typeof dzPoll==='function'&&dzPoll()");B.pg.wait_for_timeout(1500)
    sentB=[(c[2].get('p_act')) for c in db.calls[n0:] if c[1]=='gf_duel_act' and c[2].get('p_name')=='Ahmet']
    sentA=[(c[2].get('p_act')) for c in db.calls[n0:] if c[1]=='gf_duel_act' and c[2].get('p_name')=='Ayo']
    er=[e for e in db.errs[e0:] if 'duel' in e[0]]
    lg=db.q("select log from gf_duels where id=%s",(did,))[0][0];lb=[e for e in lg if e.get('by')=='Ahmet' and e.get('act') in('atk','sk')];la=[e for e in lg if e.get('by')=='Ayo' and e.get('act') in('atk','sk')]
    print('Ahmet tippt %d mal (davon auf aktiven Knopf: %d) -> an Server gesendet: %d -> vom Server angenommen: %d'%(len(tapB),sum(1 for x in tapB if x[2]=='ok'),len(sentB),len(lb)))
    print('   Tipps:',tapB)
    print('   gesendet:',sentB)
    print('Ayo tippt %d -> gesendet %d -> angenommen %d'%(len(tapA),len(sentA),len(la)))
    print('Server-Fehler:',[(e[1]) for e in er])
    print('Toasts B:',toasts(B),'| Toasts A:',toasts(A))
    print('Log-Zeilen/Zahlen gezeigt: B',B.ev("[window.__BL,window.__PO]"),'A',A.ev("[window.__BL,window.__PO]"),'| Server-Log Einträge',len(lg))
    print(db.q("select a_hp,b_hp,a_mp,b_mp,status,winner from gf_duels where id=%s",(did,))[0],'| JS A:',A.errs[:3],'B:',B.errs[:3])

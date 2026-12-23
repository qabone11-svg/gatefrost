"""3D mit alten Figuren (Anime-3D-Figuren aus): Angriff/Skill/Treffer sichtbar. Dazu: Server meldet 'noch betäubt' -> Aktion wird nachgeholt."""
from rig2 import *
mkdb(SQL_ALL+' arena170.sql arena171.sql');db=DB()
def acts(n0,who):return [c[2].get('p_act') for c in db.calls[n0:] if c[1]=='gf_duel_act' and c[2].get('p_name')==who]
def toasts(g):return [t for t in g.take_toasts() if 'Grafik' not in t and 'Tipp' not in t]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=60,lvl=20);B=Game(br,db,'Ahmet',stats=60,lvl=20,vrmoff=True)
    A.sync();B.sync();did=duel(A,B)
    print('B: 3D',B.ev("is3d171()"),'| Anime-Figuren aus:',B.ev("!!window.GF_VRMOFF"),'| vrm an Figur:',B.ev("!!(GF_3D.l[0].__vrm)"),'| live',B.ev("live171on()"))
    B.shot('k0.png');x0=B.ev("GF_3D.l[0].root.position.x")
    n0=len(db.calls);B.tap('dzact:atk');B.pg.wait_for_timeout(230);x1=B.ev("GF_3D.l[0].root.position.x");B.shot('k1.png');B.pg.wait_for_timeout(1100)
    print('   Angriff: Figur x vorher %.2f -> beim Schlag %.2f | gesendet %s'%(x0,x1,acts(n0,'Ahmet')))
    sk=B.ev("eqd146().find(i=>MS146[i].kind==='hit')");B.tap('dzact:sk:'+sk);B.pg.wait_for_timeout(450);B.shot('k2.png');B.pg.wait_for_timeout(1300)
    A.tap('dzact:atk');B.ev("dzPoll()");B.pg.wait_for_timeout(650);B.shot('k3.png');B.pg.wait_for_timeout(900)
    print('   gesendet B:',acts(n0,'Ahmet'),'| B Log:',B.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    # Server sagt 'noch betäubt', Spiel denkt schon frei
    side=db.q("select case when lower(a)='ahmet' then 'a' else 'b' end from gf_duels where id=%s",(did,))[0][0]
    db.q("update gf_duels set %s_stu=now()+interval '1500 milliseconds' where id=%%s"%side,(did,))
    n0=len(db.calls);e0=len(db.errs);print('   Tipp bei Server-Betäubung:',B.tap('dzact:atk'));B.pg.wait_for_timeout(3200)
    print('   gesendet:',acts(n0,'Ahmet'),'| Server-Fehler:',[e[1] for e in db.errs[e0:]],'| Toasts:',toasts(B),'| angenommen:',db.q("select count(*) from jsonb_array_elements((select log from gf_duels where id=%s)) e where e->>'by'='Ahmet'",(did,))[0][0])
    print('JS A:',A.errs[:3],'B:',B.errs[:3])

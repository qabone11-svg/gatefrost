"""XP im Live-Duell: Sieg, Niederlage, Aufgeben, Wiederholung, Level-Aufstieg, nichts geht beim Neuladen verloren"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
def st(g):return g.ev("[S.lvl,S.xp,S.dzP||0,need()]")
def end(g):
    g.pg.wait_for_function("!window.__GF.ev('!!DZ')",timeout=20000);g.pg.wait_for_timeout(600)
    return g.ev("(CURM?CURM.t+': ':'')+$('mb').innerText.replace(/\\n+/g,' / ')+' || Warteschlange: '+MQ.map(m=>m.t).join(',')")
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52);B=Game(br,db,'Ahmet',stats=300,lvl=52)
    def ko(w,l):
        i=duel(A,B);s='a' if db.q("select lower(a) from gf_duels where id=%s",(i,))[0][0]==l.name.lower() else 'b'
        db.q(f"update gf_duels set {s}_hp=1 where id=%s",(i,))
        for k in range(8):
            w.ev('dzPoll()');w.pg.wait_for_timeout(300);w.tap('dzact:atk');w.pg.wait_for_timeout(1300)
            if db.q("select status from gf_duels where id=%s",(i,))[0][0]=='done':break
        l.ev('dzPoll()');return i
    for t,(w,l) in(('A siegt',(A,B)),('B siegt',(B,A))):
        a,b=st(w),st(l);ko(w,l);print(t,'| Sieger',end(w),a,'->',st(w));print('   Verlierer',end(l),b,'->',st(l));A.clean();B.clean()
    A.shot('/tmp/gfrig/x.png',rot=False)
    # Aufstieg
    A.ev("S.xp=need()-5;S.dzD=null;1");ko(A,B);print('Aufstieg:',end(A),st(A));A.pg.screenshot(path='/tmp/gfrig/xp.png');A.ev("nextM()");A.pg.wait_for_timeout(300);print('   danach:',A.ev("CURM&&CURM.t"));A.clean();B.clean()
    # Aufgeben sofort: Verlierer nichts, Sieger wenig
    a,b=st(A),st(B);duel(A,B);A.tap('dzquit');B.pg.wait_for_timeout(500);B.ev('dzPoll()');print('Aufgeber',end(A),a,'->',st(A));print('   Gegner',end(B),b,'->',st(B));A.clean();B.clean()
    # viele Wiederholungen + Neuladen
    A.ev("S.dzD={d:day176(),k:{ahmet:12}};1");a=st(A);ko(A,B);print('13. Duell',end(A),a,'->',st(A));A.clean();B.clean()
    A.ev("S.dzP=500;save();1");a=st(A);A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(1500);A.clean();A.pg.wait_for_timeout(6000);print('Neuladen',a,'->',st(A))
    print('Fehler',db.errs[-3:],A.errs[:4],B.errs[:4],'| Arena-Text',A.ev("/gibt <b[^>]*>XP/.test(vArena())"))

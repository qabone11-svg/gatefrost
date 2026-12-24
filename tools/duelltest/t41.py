"""Owner: Level 260, weggenommene Level als Statuspunkte (einmalig, auch nach Neuladen; andere Spieler unverändert); Skill mit Blitz-Aura lädt richtig auf (v190)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql',laden=True);db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.pg.wait_for_timeout(4000);A.clean()
    A.ev("S.lvl=412;S.xp=5;S.sp=7;S.b10=41;delete S.lv208;save();1");
    for _ in range(8):A.clean();A.pg.wait_for_timeout(1000) if not A.ev('!!S.lv208') else 0
    A.pg.wait_for_timeout(600);v=A.ev("[S.lvl,S.sp,S.xp,S.lv208&&S.lv208.n,CURM&&CURM.t+' '+$('mb').innerText.replace(/\\s+/g,' ')]");print(v);soll=7+sum(l+2 for l in range(261,413));assert v[0]==260 and v[1]==soll,soll
    A.pg.screenshot(path='/tmp/gfrig/lv.png');A.clean();A.sync();A.pg.wait_for_timeout(1500);d=db.q("select lvl from gf_players where name_key='ayo'");print('Server Level',d)
    A.pg.reload();A.pg.wait_for_timeout(9000);A.clean();v2=A.ev("[S.lvl,S.sp,S.lv208.n]");print('nach Neuladen',v2);assert v2[0]==260 and v2[1]==soll
    A.ev("S.lvl=261;save();1");A.pg.wait_for_timeout(4000);print('steigt normal weiter',A.ev("S.lvl"));assert A.ev("S.lvl")==261
    B=Game(br,db,'Berta',stats=300,lvl=300,flat=True,vrmoff=True);B.pg.wait_for_timeout(5000);print('Berta',B.ev("[S.lvl,!!S.lv208]"));assert B.ev("S.lvl")==300
    A.ev("ms146();S.ms146.eq=HX193.slice(0,10);const W=wear44();W.own=[...(W.own||[]),'a_blitz'];W.aura='a_blitz';save();1");A.sync();A.ev("srvSkills171(true);1");i=duel(A,B);A.pg.wait_for_timeout(2500);R=[]
    for k in A.ev("HX193.slice(0,4)"):
        db.q("update gf_duels set a_hp=1000,b_hp=1000,a_mp=100,b_mp=100,a_skn=null,b_skn=null,a_stu=null,b_stu=null where id=%s",(i,));A.ev("DZ.skN203=0;dzPoll();1");A.pg.wait_for_timeout(900);n=len(db.q("select log from gf_duels where id=%s",(i,))[0][0]);t=time.time();A.ev(f"tap171('sk','{k}');1")
        while len(db.q("select log from gf_duels where id=%s",(i,))[0][0])==n and time.time()-t<5:A.pg.wait_for_timeout(20)
        R.append(round(time.time()-t,2));A.pg.wait_for_timeout(1500)
    print('Blitz-Aura',A.ev("spd186()"),'Treffer nach',R,'zu früh:',sum('slow' in e[1] for e in db.errs));assert max(R)<1.7 and min(R)>.9
    print('JS',A.errs[:4],B.errs[:4])

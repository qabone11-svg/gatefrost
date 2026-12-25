"""Owner auf Level 300: Level darüber in die Kampf-Skills, Rest Statuspunkte; Fenster, Skills wechseln, einmalig, andere unverändert (v196)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.pg.wait_for_timeout(3000)
    T="CURM&&CURM.t"
    def W(t):
        for _ in range(60):
            c=A.ev(T)
            if c and t in c and not A.ev("$('ov').hidden"):return
            if c:A.clean()
            A.pg.wait_for_timeout(400)
        raise AssertionError('Fenster fehlt: '+t+' '+str(A.ev("[ok217(),ASK217,S.lvl,S.tab,dzOk(),PULL78.done]")))
    def setz(L,lv):
        A.clean();A.ev(f"delete ms146().n215;delete S.ms146.n216;S.ms146.n201=1;S.b10=999;S.lvl={L};S.xp=9;S.sp=7;S.lv208={{n:0}};delete S.lv217;ASK217='';ms146().eq=HX193.slice(0,8).concat(GD182.slice(0,2));S.ms146.eq.forEach((i,j)=>{{S.ms146.lv[i]={lv}+j;S.ms146.xp[i]=3}});MQ=[];S.tab='home';save();1")
    for L,lv in((420,20),(1100,20),(300,20),(280,20)):
        setz(L,lv);v0=A.ev("S.ms146.eq.map(i=>S.ms146.lv[i])");mx=A.ev("S.ms146.eq.map(i=>MS146[i].R.max)")
        if L>300:
            W('UMWANDELN');assert A.ev("S.lvl")==L
            if L==420:
                A.pg.screenshot(path='/tmp/gfrig/l3a.png');A.ev("act('lv217s');1");A.pg.wait_for_timeout(4000);print('Wechseln:',A.ev("[S.tab,S.sub,CURM&&CURM.t,S.lvl]"));A.ev("S.ms146.eq=NW216.concat(S.ms146.eq.slice(0,7));S.tab='home';render();1");A.clean();W('UMWANDELN');v0=A.ev("S.ms146.eq.map(i=>S.ms146.lv[i])");mx=A.ev("S.ms146.eq.map(i=>MS146[i].R.max)")
            A.ev("act('lv217');1")
        W('LEVEL 300');v1=A.ev("S.ms146.eq.map(i=>S.ms146.lv[i])");g=sum(v1)-sum(v0);r=A.ev("[S.lvl,S.sp,S.xp]");print(L,v0,'→',v1,'Skill-Level',g,r)
        rest=max(0,L-300)-g;soll=7+(sum(l+2 for l in range(L-rest+1,L+1)) if L>300 else sum(l+2 for l in range(L+1,301)))
        assert r==[300,soll,0] and rest>=0 and all(a<=max(b,c) for a,b,c in zip(v1,mx,v0)) and (rest==0 or v1==mx),soll
        if L==420:A.pg.screenshot(path='/tmp/gfrig/l3b.png')
    A.clean();A.sync();A.pg.wait_for_timeout(1500);print('Server',db.q("select lvl from gf_players where name_key='ayo'"));A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(9000);print('neu geladen',A.ev("[S.lvl,S.sp,CURM&&CURM.t]"));assert A.ev("S.lvl")==300 and 'UMWANDELN' not in str(A.ev(T))
    A.ev("S.lvl=301;save();1");A.pg.wait_for_timeout(5000);assert A.ev("S.lvl")==301
    B=Game(br,db,'Berta',stats=300,lvl=400,flat=True,vrmoff=True);B.pg.wait_for_timeout(6000);print('Berta',B.ev("[S.lvl,!!S.lv217]"));assert B.ev("S.lvl")==400
    print('JS',A.errs[:4],B.errs[:4])

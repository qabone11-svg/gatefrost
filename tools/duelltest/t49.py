"""Owner auf Level 1: Level in die Kampf-Skills, der stärkste zuerst, Rest Statuspunkte; Fenster, Skills wechseln, einmalig, alter Stand kommt nicht zurück, andere unverändert (v197)"""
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
        raise AssertionError('Fenster fehlt: '+t)
    LV="S.ms146.eq.map(i=>S.ms146.lv[i])"
    def setz(L,lv,x217='null'):
        A.clean();A.ev(f"delete ms146().n215;delete S.ms146.n216;S.ms146.n201=1;S.b10=999;S.rank=6;S.lvl={L};S.xp=9;S.sp=7;S.lv208={{n:50}};delete S.lv218;S.lv217={x217};if(!S.lv217)delete S.lv217;ASK218='';ms146().eq=NW216.concat(OW215,HX193.slice(0,2),GD182.slice(0,2));S.ms146.eq.forEach((i,j)=>{{S.ms146.lv[i]={lv}+j;S.ms146.xp[i]=3}});MQ=[];S.tab='home';save();1")
    for L,lv,x,off in((300,20,'{von:420}',50+299+120),(420,20,'null',50+419),(1100,20,'null',50+1099)):
        setz(L,lv,x);W('LEVEL 1 UMWANDELN');assert A.ev("S.lvl")==L
        if L==300:
            A.pg.screenshot(path='/tmp/gfrig/l3a.png');A.ev("act('lv218s');1");A.pg.wait_for_timeout(4000);print('Wechseln:',A.ev("[S.tab,S.sub,S.lvl]"));A.ev("S.ms146.eq=S.ms146.eq.slice(0,9).concat(HX193[5]);S.ms146.lv[HX193[5]]=20;S.tab='home';render();1");A.clean();W('LEVEL 1 UMWANDELN')
        kk=A.ev("power()");pr=A.ev("prog(S)");al=A.ev("JSON.stringify(S)");v0=A.ev(LV);mx=A.ev("S.ms146.eq.map(i=>MS146[i].R.max)");tp=A.ev("S.ms146.eq.map(i=>Math.round(top218(i)))")
        A.ev("act('lv218');1");W('IN DEINE SKILLS');v1=A.ev(LV);g=sum(v1)-sum(v0);r=A.ev("[S.lvl,S.sp,S.xp,S.rank,S.lv208.n]");rest=L-1-g
        print(L,'Stärke',tp,'\n   ',v0,'→',v1,'Skill-Level',g,'Rest',rest,r,'KK %d → %d'%(kk,A.ev("power()")))
        assert r==[1,7+sum(l+2 for l in range(L-rest+1,L+1)),0,6,off] and rest>=0
        o=sorted(range(len(tp)),key=lambda j:-tp[j]);voll=True
        for j in o:
            if v1[j]<mx[j]:
                assert v1[j]==v0[j] if not voll else True;voll=False
        assert voll or rest==0
        assert A.ev("prog(S)")>=pr,'alter Stand würde gewinnen'
        if L==300:A.pg.screenshot(path='/tmp/gfrig/l3b.png')
    A.clean();A.sync();A.pg.wait_for_timeout(1500);print('Server',db.q("select lvl from gf_players where name_key='ayo'"));sp=A.ev("S.sp")
    A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(9000);print('neu geladen',A.ev("[S.lvl,S.sp,CURM&&CURM.t]"));assert A.ev("[S.lvl,S.sp]")==[1,sp] and 'UMWANDELN' not in str(A.ev(T))
    A.clean();A.ev("S.lvl=2;save();1");A.pg.wait_for_timeout(4000);assert A.ev("S.lvl")==2
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(4000);A.clean();k=A.ev("S.ms146.eq[0]");A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=20000);A.ev(f"F.eHp=1;act('ba','{k}');1");A.pg.wait_for_timeout(6000);print('Kampf auf Level 2 →',A.ev("[S.lvl,!!F,CURM&&CURM.t]"))
    B=Game(br,db,'Berta',stats=300,lvl=400,flat=True,vrmoff=True);B.pg.wait_for_timeout(6000);print('Berta',B.ev("[S.lvl,!!S.lv218]"));assert B.ev("S.lvl")==400
    print('JS',A.errs[:4],B.errs[:4])

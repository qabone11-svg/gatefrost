"""Weltenende (v202): so stark wie die 5 Ursprungs-Skills zusammen, volles Level, einmalig, nur Owner, Kampf, Duell (update224.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
for _ in range(2):print('SQL',db.file(ROOT+'/update224.sql')[-130:].replace('\n',' '))
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.pg.wait_for_timeout(5000);A.clean()
    CH="(()=>{const M=ms146();return {set:M.set.length,eq:M.eq.length,erste:M.eq[0],lv:M.lv[WE223],fuenf:OX220.map(i=>M.lv[i]),da:M.gift.includes(WE223)}})()"
    S1=dict(set=5,eq=6,erste='ms_ow_u_ende',lv=100,fuenf=[100]*5,da=True);r=A.ev(CH);print(r);assert r==S1
    q=A.ev("[cfg146(WE223).mTot,OX220.reduce((n,i)=>n+cfg146(i).mTot,0)].map(Math.round)");print('Stärke Weltenende / alle 5',q);assert abs(q[0]-q[1])<5
    A.ev("S.tab='ayo';S.sub='skills';render();1");A.pg.wait_for_timeout(600);A.clean();A.sync();A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(8000);r=A.ev(CH);print('neu geladen',r);assert r==S1;A.clean()
    # abgelegt bleibt abgelegt
    A.ev("S.ms146.eq=OX220.slice();save();ms146();1");assert A.ev("ms146().eq.length")==5;A.ev("S.ms146.eq=[WE223].concat(OX220);S.lv218={n:0};save();1")
    B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True);B.pg.wait_for_timeout(2500);B.ev("S.sk[WE223]=1;ms146();ms146();1");print('Ahmet hat es:',B.ev("!!S.sk[WE223]||ms146().gift.includes(WE223)"));assert not B.ev("!!S.sk[WE223]||ms146().gift.includes(WE223)")
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(5000);A.clean()
    def hau(k):
        A.ev(f"F.rec=power()*3e6;F.eMax=1e16;F.eHp=1e16;F.cap=1;S.ms146.uses['{k}']=0;1")
        for _ in range(8):
            A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev(f"S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={{}};act('ba','{k}')");A.pg.wait_for_timeout(2600)
            if A.ev(f"S.ms146.uses['{k}']||0")>0:break
        return A.ev("1e16-F.eHp")
    x,y=hau('ms_ow_u_ende'),hau('ms_ow_u_riss');print('Kampf %.2g gegen Weltenriss %.2g = %.1f-fach'%(x,y,x/y));assert x/y>3
    A.ev("F.eHp=0;endF(true);1");A.pg.wait_for_timeout(2500);A.clean();A.ev("CURM=null;1");A.sync();B.clean();B.sync();A.ev("srvSkills171(true);1");i=duel(A,B);A.pg.wait_for_timeout(1500);print('fehlt',A.ev("Object.keys(MISS171)"));sofort()
    m='a' if db.q("select a from gf_duels where id=%s",(i,))[0][0]=='Ayo' else 'b';h='b' if m=='a' else 'a'
    def avg(s,el,extra='',n=40):
        t=0
        for _ in range(n):
            db.q(f"update gf_duels set status='active',winner=null,a_hp=3000,b_hp=3000,a_kk=1000,b_kk=1000,a_mp=100,b_mp=100,a_cd='{{}}',b_cd='{{}}',a_at=now()-interval '5 s',b_at=now()-interval '5 s',a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,a_stu=null,b_stu=null,a_skn=null,b_skn=null,a_ch=null,b_ch=null,{m}_el={el},log='[]' where id=%s",(i,))
            if extra:db.q(f"update gf_duels set {extra} where id=%s",(i,))
            c,z=db.rpc('gf_duel_act',dict(p_name='Ayo',p_pin='1234',p_id=i,p_act='sk:'+s));assert c==200,z
            t+=3000-db.q(f"select {h}_hp from gf_duels where id=%s",(i,))[0][0]
        return t/n
    a,b,c=avg('ms_ow_u_ende','false'),avg('ms_ow_u_ende','true'),avg('ms_ow_u_riss','true');print('Duell ohne Aura %.0f, mit Aura %.0f; Weltenriss mit Aura %.0f; ausgewichen %.0f'%(a,b,c,avg('ms_ow_u_ende','true',f'{h}_dodge=true',3)));assert b>1000 and c<1000
    print('JS',A.errs[:4],B.errs[:4])

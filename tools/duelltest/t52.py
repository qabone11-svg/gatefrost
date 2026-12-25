"""Dijari 06 (v200): alle Skills voll, Level 1, Urknall-Faust = zwei stärkste zusammen, einmalig, Kampf, Duell; andere nicht (update222.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
for _ in range(2):print('SQL',db.file(ROOT+'/update222.sql')[-110:].replace('\n',' '))
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Dijari 06',stats=300,lvl=140,flat=True,vrmoff=True);pr=A.ev("prog(S)")
    for _ in range(25):
        if A.ev("!!S.lv221"):break
        A.clean();A.pg.wait_for_timeout(800)
    CH="(()=>{const M=ms146(),L=[...new Set([...M.set,...M.gift])];return {l:S.lvl,n:L.length,voll:L.every(i=>M.lv[i]===MS146[i].R.max),eq:M.eq.length,erste:M.eq[0],alt:Object.keys(S.sk).filter(i=>/^ms_/.test(i)&&!DX213.includes(i))}})()"
    r=A.ev(CH);print(r,A.ev("CURM&&CURM.t"));assert r==dict(l=1,n=18,voll=True,eq=10,erste='ms_gx_d_urfaust',alt=[]) and A.ev("prog(S)")>=pr
    q=A.ev("DX213.map(i=>[Math.round(cfg146(i).mTot*10)/10,i]).sort((a,b)=>b[0]-a[0]).slice(0,3)");print('Stärke',q);assert abs(q[0][0]-q[1][0]-q[2][0])<1
    A.pg.screenshot(path='/tmp/gfrig/dj2.png');A.clean();A.sync();A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(8000);r=A.ev(CH);print('neu geladen',r);assert r['l']==1 and r['voll'] and r['n']==18;A.clean()
    A.ev("S.lvl=2;save();1");A.pg.wait_for_timeout(3500);assert A.ev("S.lvl")==2
    B=Game(br,db,'Dijari',stats=300,lvl=52,flat=True,vrmoff=True);B.pg.wait_for_timeout(3000);print('anderer',B.ev("[S.lvl,!!S.lv221,!!S.sk[FI221]]"));assert B.ev("S.lvl===52&&!S.sk[FI221]")
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(5000);A.clean();A.ev("F.rec=power()*3e6;F.eMax=1e15;F.eHp=1e15;F.cap=1;1")
    for _ in range(8):
        A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev("S.hp=maxHp();S.mp=maxMp();F.pstun=0;act('ba',FI221)");A.pg.wait_for_timeout(2500)
        if A.ev("S.ms146.uses[FI221]||0")>0:break
    d=A.ev("1e15-F.eHp");print('Kampf %.2g'%d);assert d>0;A.ev("F.eHp=0;endF(true);1");A.pg.wait_for_timeout(2500);A.clean();A.ev("CURM=null;1");A.sync();B.clean();B.sync();A.ev("srvSkills171(true);1");i=duel(A,B);A.pg.wait_for_timeout(1500);print('fehlt',A.ev("Object.keys(MISS171)"))
    m='a' if db.q("select a from gf_duels where id=%s",(i,))[0][0]=='Dijari 06' else 'b';h='b' if m=='a' else 'a'
    def avg(s,n=60):
        t=0
        for _ in range(n):
            db.q(f"update gf_duels set status='active',winner=null,a_hp=1000,b_hp=1000,a_kk=1000,b_kk=1000,a_mp=100,b_mp=100,a_cd='{{}}',b_cd='{{}}',a_at=now()-interval '5 s',b_at=now()-interval '5 s',a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,a_stu=null,b_stu=null,a_skn=null,b_skn=null,a_ch=null,b_ch=null,a_el=false,b_el=false,log='[]' where id=%s",(i,))
            c,x=db.rpc('gf_duel_act',dict(p_name='Dijari 06',p_pin='1234',p_id=i,p_act='sk:'+s))
            assert c==200,x
            t+=1000-db.q(f"select {h}_hp from gf_duels where id=%s",(i,))[0][0]
        return t/n
    sofort();x,y=avg('ms_gx_d_urfaust'),avg('ms_gx_d_weltbruch');print('Duell Faust %.0f, Weltbruch %.0f, Verhältnis %.2f'%(x,y,x/y));assert 480<x<580 and y<380
    db.q("update gf_duels set tn=1 where id=%s",(i,));print('Turnier Faust %.0f'%avg('ms_gx_d_urfaust'));db.q("update gf_duels set tn=null where id=%s",(i,))
    AV=avg.__code__
    def eine(extra):
        db.q(f"update gf_duels set status='active',winner=null,a_hp=1000,b_hp=1000,a_mp=100,b_mp=100,a_cd='{{}}',b_cd='{{}}',a_at=now()-interval '5 s',b_at=now()-interval '5 s',a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,a_stu=null,b_stu=null,a_skn=null,b_skn=null,a_el=false,b_el=false,log='[]' where id=%s",(i,));db.q(f"update gf_duels set {extra} where id=%s",(i,))
        c,z=db.rpc('gf_duel_act',dict(p_name='Dijari 06',p_pin='1234',p_id=i,p_act='sk:ms_gx_d_urfaust'));assert c==200,z
        return 1000-db.q(f"select {h}_hp from gf_duels where id=%s",(i,))[0][0]
    au=[eine(m+'_el=true') for _ in range(30)];print('mit seiner Aura %.0f'%(sum(au)/30),'ausgewichen',eine(h+'_dodge=true'));assert max(au)<1000
    print('JS',A.errs[:4],B.errs[:4])

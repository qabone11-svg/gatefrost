"""Block gegen Monster (v183): stärker als das Monster = Schild bricht nie, SSS-Gates können ihn brechen"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql');db=DB()
with sync_playwright() as p:
    A=Game(launch(p),db,'Ayo',owner=True,stats=300,lvl=400,flat=True,vrmoff=True);A.pg.wait_for_timeout(2000);A.clean()
    A.ev("S.rank=RANKS.length-1;S.res.mana=1e9;S.st.vit=999;S.st.str=9e5;1")
    for g in(0,4,5,6,7):
        A.ev(f"S.hp=maxHp();runGate({g},true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(5500);A.clean()
        r=A.ev("""(()=>{clearTimeout(F.rtT);const q=(ch,en)=>{let br=0;for(let i=0;i<200;i++){F.hold=true;F.def=true;F.pstun=0;F.blkAt89=0;F.charge=ch;F.enr=en;F.eMul=en?mu*1.35:mu;if(eDmg()>0)br++}return br/2+'%'};const mu=F.eMul,k=F.rec/power();return [F.title,'x'+k.toFixed(2),'normal '+q(false,false),'aufgeladen '+q(true,false),'aufgeladen+wütend '+q(true,true)]})()""")
        print(r);sss='SSS' in r[0];assert sss or r[2:]==['normal 0%','aufgeladen 0%','aufgeladen+wütend 0%'];assert not sss or r[4]!='aufgeladen+wütend 0%'
        A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(2500);A.clean();A.ev("S.rank=RANKS.length-1;S.res.mana=1e9;S.st.vit=999;S.st.str=9e5;1")
    print('JS',A.errs[:4])

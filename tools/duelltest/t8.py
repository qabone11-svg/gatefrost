from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300);A.sync()
    print('version',A.ev("GF_VER"))
    A.ev("runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(6000);A.clean()
    print('gate',A.ev("$('bt').className+' | '+[...document.querySelectorAll('#acts button')].map(b=>b.dataset.a).slice(0,8).join(' ')"))
    hp=A.ev("F.eHp");A.ev("act('ba','atk')");A.pg.wait_for_timeout(600);A.ev("toast('Probe-Meldung im Querformat')");A.pg.wait_for_timeout(300);A.shot('p1.png');A.pg.wait_for_timeout(1500)
    sk=A.ev("eqd146().find(i=>MS146[i].kind==='hit')");A.ev(f"act('ba','{sk}')");A.pg.wait_for_timeout(1200);A.shot('p2.png');A.pg.wait_for_timeout(2500)
    print('schaden',hp,'->',A.ev("F?Math.round(F.eHp):'besiegt'"),'| JS',A.errs[:5])
    A.ev("if(F){F.eHp=0;after()}1");A.pg.wait_for_timeout(4000);A.clean();print('nach Kampf F',A.ev("!!F"),'idlefps',A.ev("window.GF_IDLEFPS"))

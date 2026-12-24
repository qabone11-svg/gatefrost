"""Zeitschleife des Todes und Sturz der Götter (v186, update201.sql): automatisch beim Owner, Stärke, Kampf in 3D, Duell"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB();N=['ms_ow_g_schleife','ms_ow_g_sturz']
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,w=852,h=393);B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True)
    # Stand wie beim Owner vor dem Update: schon umgezogen, ohne die zwei neuen
    A.ev(f"(()=>{{const M=ms146();for(const i of {json.dumps(N)}){{delete S.sk[i];delete M.lv[i];M.gift=M.gift.filter(x=>x!==i);M.eq=M.eq.filter(x=>x!==i)}}delete M.n201;M.eq=HX193.slice(0,10);M.lv.ms_ow_g_blitz=33;return 1}})()")
    A.ev("ms146();1");print('automatisch da:',A.ev(f"{json.dumps(N)}.map(i=>[S.sk[i],ms146().gift.includes(i),ms146().lv[i],grp183(i)])"),'Auswahl unverändert:',A.ev("ms146().eq.length===10&&ms146().eq.every(i=>HX193.includes(i))"),'Blitz-Level',A.ev("S.ms146.lv.ms_ow_g_blitz"))
    A.clean();A.pg.wait_for_timeout(5200);print('Meldung:',A.ev("$('mt').textContent"));A.pg.screenshot(path='/tmp/gfrig/g1.png');A.clean()
    print('Stärke 1/25/50/75/100:',A.ev("GD182.map(i=>[MS146[i].names?MS146[i].names[0]:i].concat([1,25,50,75,100].map(l=>Math.round(cfg146(i,l).mTot))))"),'bei anderem Spieler:',B.ev(f"(()=>{{S.sk['{N[0]}']=1;ms146().gift.push('{N[0]}');ms146();return ms146().gift.includes('{N[0]}')}})()"))
    A.ev(f"S.ms146.eq={json.dumps(N)}.concat(HX193.slice(0,8));ms146();save();1");
    A.ev("srvSkills171(true);1");A.sync();B.sync();i=duel(A,B);A.pg.wait_for_timeout(1500)
    for k in N:
        db.q("update gf_duels set a_mp=100,b_mp=100,a_hp=1000,b_hp=1000,a_stu=null,b_stu=null where id=%s",(i,));A.ev('dzPoll()');A.pg.wait_for_timeout(1200);r=A.tap('dzact:sk:'+k);A.pg.wait_for_timeout(4500);print('  Duell',k,r,db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0],'nochmal:',A.ev(f"can171('sk','{k}',false)"))
    A.pg.screenshot(path='/tmp/gfrig/g2.png');A.tap('dzquit');A.pg.wait_for_timeout(5000);A.clean()
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(8000);A.clean();A.ev("window.__iv=setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={}}},40);1")
    for k in N:
        n=A.ev(f"S.ms146.uses['{k}']||0")
        for _ in range(8):
            A.pg.wait_for_function("window.__GF.ev('F&&!F.busy&&!F.ebusy')",timeout=25000);A.ev(f"F.rec=power()*3e5;F.eMax=1e14;F.eHp=1e14;act('ba','{k}');1");A.pg.wait_for_timeout(800);A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000)
            if A.ev('1e14-F.eHp')>0:break
        d=A.ev("1e14-F.eHp");print('  Kampf',k,'Schaden %.2g'%d);assert d>0
    A.pg.wait_for_timeout(1500);print('Gegner steht gerade, Bild farbig:',A.ev("FT193===null&&Math.abs(GF_3D.l[1].root.rotation.z)<.2&&![...document.querySelectorAll('#arena canvas')].some(c=>/gray/.test(c.style.filter))"))
    print('JS',A.errs[:4],B.errs[:4],[e for e in db.errs if 'duel' in e[0]][:3])

"""Anu und Ari: Level 1, Kampf-Skills voll, einmalig, alter Stand kommt nicht zurück; andere unverändert (v198)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql '+ROOT+'/update220.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);G={}
    for n,L in(('Anu',180),('Ari',45),('Arianna',90)):
        A=G[n]=Game(br,db,n,stats=300,lvl=L,flat=True,vrmoff=True);pr=A.ev("prog(S)")
        for _ in range(14):
            if A.ev("!!S.lv219"):break
            A.clean();A.pg.wait_for_timeout(800)
        r=A.ev("(()=>{const M=ms146();return {l:S.lvl,r:S.rank,sp:S.sp,eq:M.eq.length,voll:M.eq.every(i=>M.lv[i]===MS146[i].R.max),rest:[...new Set([...M.set,...M.gift])].filter(i=>!M.eq.includes(i)).map(i=>M.lv[i]),t:CURM&&CURM.t,alt:S.lv219&&S.lv219.von}})()");print(n,r)
        if n=='Arianna':assert r['l']==90 and not r['voll'];continue
        assert r['l']==1 and r['voll'] and r['eq']>0 and r['alt']==L and A.ev("prog(S)")>=pr
        A.pg.wait_for_timeout(700);A.pg.screenshot(path=f'/tmp/gfrig/p_{n}.png');A.clean();A.sync();A.pg.wait_for_timeout(1200);A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(8000);v=A.ev("[S.lvl,ms146().eq.every(i=>S.ms146.lv[i]===MS146[i].R.max),!!S.lv219]");print('  neu geladen',v,'Server',db.q("select lvl from gf_players where name_key=%s",(n.lower(),)));assert v==[1,True,True]
        A.clean();A.ev("S.lvl=2;save();1");A.pg.wait_for_timeout(3500);assert A.ev("S.lvl")==2
    for g in G.values():print('JS',g.errs[:3])

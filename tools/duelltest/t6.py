from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,guild='kagame');A.sync()
    look=A.ev("JSON.parse(JSON.stringify(ayoLook()))")
    lk1=dict(look);lk1['look']={'sex':'m','art':'art','vrmc':True,'hair':'#e8e8f0','coat':'#1c3a8a','eye':'#ff3030','hgt':1.05,'wid':1.05};lk1['w']='kurz';lk1['ey']=['#ff2a4a',1]
    lk2=dict(look);lk2['look']={'sex':'f','art':'art'};lk2['oc']='#7a1fa2'
    b1=Bot(db,'Ahmet',look=lk1);b2=Bot(db,'Mejisbest',look=lk2);db.q("update gf_players set guild='kagame' where name_key in ('ahmet','mejisbest')")
    A.ev("raidGo21()");A.pg.wait_for_function("window.__GF.ev('!!(F&&F.raid)')",timeout=20000);A.pg.wait_for_timeout(5000);A.clean()
    rid=db.q("select id,mon from gf_raids order by id desc limit 1")[0];print('raid',rid,'| 3d bereit',A.ev("al3d171()"))
    for b in(b1,b2):print(' beitritt',b.name,b.rpc('gf_raid_start',p_mon=rid[1],p_lvl=1,p_kk=3000,p_look=b.look)[0])
    A.pg.wait_for_timeout(6500);A.clean()
    print('allies',A.ev("Object.values(AL171.m).map(a=>a.n+':'+!!a.node.__vrm+':slot'+a.slot).join(' ')"),'| 2D versteckt',A.ev("[...document.querySelectorAll('#cam .rp21')].map(e=>e.className).join('|')"))
    A.shot('r1.png')
    # Mitspieler setzen Skills ein
    print(' hit1',b1.rpc('gf_raid_hit',p_id=rid[0],p_frac=0.03,p_sk='ms_feuer_meteor~2')[0]);A.pg.wait_for_timeout(2300);A.shot('r2.png')
    print(' hit2',b2.rpc('gf_raid_hit',p_id=rid[0],p_frac=0.02,p_sk='ms_eis_kerker~1')[0]);b1.rpc('gf_raid_get',p_id=rid[0]);A.pg.wait_for_timeout(2300);A.shot('r3.png')
    print(' hit3',b1.rpc('gf_raid_hit',p_id=rid[0],p_frac=0.01,p_sk='')[0]);A.pg.wait_for_timeout(2000);A.shot('r4.png')
    # ich setze einen Skill ein -> was geht an den Server?
    sk=A.ev("eqd146().find(i=>MS146[i].kind==='hit')");mp=A.ev("S.mp")
    for i in range(12):
        A.ev(f"act('ba','{sk}')");A.pg.wait_for_timeout(500)
        if A.ev("S.mp")<mp:break
    A.pg.wait_for_timeout(3500)
    for i in range(20):
        if any(c[1]=='gf_raid_hit' and c[2].get('p_name')=='Ayo' for c in db.calls):break
        A.pg.wait_for_timeout(500)
    A.pg.wait_for_timeout(600);print('Ayo gf_raid_hit:',[(c[2].get('p_sk'),round(c[2].get('p_frac'),3)) for c in db.calls if c[1]=='gf_raid_hit' and c[2].get('p_name')=='Ayo'],'| RNEW',A.ev("RNEW172"),'| F.busy',A.ev("F&&F.busy"))
    print('mein Skill',sk,'-> server log:',[ (e.get('n'),e.get('sk')) for e in db.q("select log from gf_raids where id=%s",(rid[0],))[0][0]][-4:])
    print('log:',A.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    # einer verlässt den Raid
    b2.rpc('gf_raid_leave',p_id=rid[0]);b1.rpc('gf_raid_get',p_id=rid[0]);A.pg.wait_for_timeout(3500);print('nach Verlassen:',A.ev("Object.values(AL171.m).map(a=>a.n).join(' ')+' | tot '+ALD171.length"));A.shot('r5.png')
    print('Fehler:',[e for e in db.errs if 'raid' in e[0]],'| JS:',A.errs[:6])
    A.ev("F.eHp=0;after();1");A.pg.wait_for_timeout(5000);print('ende: F',A.ev("!!F+' allies '+Object.keys(AL171.m).length"))

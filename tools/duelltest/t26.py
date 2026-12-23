"""Gilden-Raid: alle Mitkämpfer sichtbar (v177) – normal, nach Absturz (Sparmodus), ohne 3D, falsche Handy-Uhr"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql');db=DB()
W=sys.argv[1:] or ['3d','lite','flat']
with sync_playwright() as p:
    br=launch(p)
    for w in W:
        db.q("delete from gf_raids");n=7 if w=='3d' else 5 if w=='flat' else 2
        A=Game(br,db,'Ayo',owner=True,stats=300,guild='kagame',w=852,h=393,flat=w=='flat',vrmoff=w=='flat')
        if w=='lite':A.ev("localStorage.setItem('gfCrash150','1');1")
        A.sync();look=A.ev("JSON.parse(JSON.stringify(ayoLook()))");B=[]
        for i in range(n):
            lk=dict(look);lk['look']={'sex':'mf'[i%2],'art':'art','vrmc':True,'hair':['#e8e8f0','#c02040','#ffd070','#203050','#60c080','#8040c0','#f08030'][i],'coat':['#1c3a8a','#7a1fa2','#104030','#602010','#303030','#205070','#704010'][i],'eye':'#ff3030','hgt':1,'wid':1}
            b=Bot(db,['Ahmet','Mejisbest','Berta','Can','Dilan','Emre','Finn'][i],look=lk);db.q("update gf_players set guild='kagame' where name_key=%s",(b.name.lower(),));B.append(b)
        # Handy-Uhr geht 3 Minuten vor
        A.ev("{const d=Date.now.bind(Date);Date.now=()=>d()+180000};raidGo21();1");A.pg.wait_for_function("window.__GF.ev('!!(F&&F.raid)')",timeout=25000);A.pg.wait_for_timeout(5000);A.clean();rid=db.q("select id,mon from gf_raids order by id desc limit 1")[0]
        for b in B:b.rpc('gf_raid_start',p_mon=rid[1],p_lvl=1,p_kk=3000,p_look=b.look)
        for _ in range(9 if w!='flat' else 2):
            A.pg.wait_for_timeout(2000);[b.rpc('gf_raid_get',p_id=rid[0]) for b in B]
        A.clean();print(w,'Sparmodus',A.ev("LITE165()"),'| dabei',n,'| 3D',A.ev("Object.values(AL171.m).filter(a=>a.node.__vrm).map(a=>a.n)"),'| gezeichnet',A.ev("[...document.querySelectorAll('#cam .rp21')].filter(e=>e.offsetWidth>10&&getComputedStyle(e).display!=='none').map(e=>e.querySelector('.nm188').textContent)"),'| Liste',A.ev("($('rl188')||{}).innerText"))
        A.pg.screenshot(path=f'/tmp/gfrig/r_{w}.png')
        B[-1].rpc('gf_raid_hit',p_id=rid[0],p_frac=0.03,p_sk='ms_gp_3~0');A.pg.wait_for_timeout(2600);print('  Treffer vom Letzten',A.ev("$('blog').innerText.split('\\n').pop()"))
        B[0].rpc('gf_raid_leave',p_id=rid[0]);[b.rpc('gf_raid_get',p_id=rid[0]) for b in B[1:]];A.pg.wait_for_timeout(3500);print('  nach Verlassen',A.ev("RP188.map(q=>q[1].n)"),'JS',A.errs[:4])
        if w=='3d':
            A.ev("act('ls141');1");A.pg.set_viewport_size({'width':393,'height':852});A.pg.wait_for_timeout(1500);[b.rpc('gf_raid_get',p_id=rid[0]) for b in B[1:]];A.pg.wait_for_timeout(1500);A.pg.screenshot(path='/tmp/gfrig/r_hoch.png');A.ev("act('ls141');1")
        A.ev("F.eHp=0;after();1");A.pg.wait_for_timeout(4000);print('  Ende',A.ev("[!!F,Object.keys(AL171.m).length,!!$('rl188')]"));A.pg.close()

"""Knopf „Hinter ihn“ für Ayo (v203): Gate und Live-Duell, Angriff geht ins Leere, eigener Angriff von hinten +30 % und durch das Schild (update224.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
for _ in range(2):print('SQL',db.file(ROOT+'/update224.sql')[-190:].replace('\n',' '))
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,w=852,h=393);A.pg.wait_for_timeout(9000);A.clean()
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(9000);A.clean()
    A.ev("F.eMax=1e30;F.eHp=1e30;F.cap=.2;F.mon='Testmonster';1");X="(()=>{const G=GF_3D;return [G.l[0].root.position.x,G.l[1].root.position.x].map(v=>+v.toFixed(2))})()"
    print('vorher',A.ev(X),'Knopf',A.ev("(()=>{const b=document.querySelector('#acts [data-a=\"hb225\"]').getBoundingClientRect();return [b.x,b.y,b.width].map(Math.round)})()"));A.pg.screenshot(path='/tmp/gfrig/h0.jpg',type='jpeg')
    A.ev("S.hp=maxHp();window.__h=S.hp;act('hb225');1");A.pg.wait_for_timeout(500);x=A.ev(X);print('hinter',x,'Schutz',A.ev("F.dodge"));A.pg.screenshot(path='/tmp/gfrig/h1.jpg',type='jpeg');assert x[0]>x[1]
    # Angriffe des Gegners in dieser Zeit gehen ins Leere
    A.pg.wait_for_function("window.__GF.ev('BH225.cd<Date.now()&&!BH225.me&&F&&!F.busy&&!F.ebusy')",timeout=40000);x=A.ev(X);print('wieder vorne',x);assert x[0]<x[1]
    def hit(b):
        A.pg.wait_for_function("window.__GF.ev('BH225.cd<Date.now()&&!BH225.me&&F&&!F.busy&&!F.ebusy')",timeout=60000)
        A.ev("F.eHp=1e30;F.eMax=1e30;F.cap=.2;F.ambush=false;S.mp=maxMp();S.hp=maxHp();F.stun=0;1")
        if b:A.ev("act('hb225');1");A.pg.wait_for_timeout(200)
        h=A.ev("F.eHp")
        A.ev("window.__P=[];if(!window.__po){window.__po=pDmg;pDmg=function(){Math.__r=Math.random;Math.random=()=>.5;try{const r=window.__po.apply(this,arguments);window.__P.push(r[0]);return r}finally{Math.random=Math.__r}}}1")
        for _ in range(12):
            A.ev("act('ba','atk');1");A.pg.wait_for_timeout(350)
            if A.ev("window.__P.length"):break
        else:print('kein Angriff',A.ev("[F.busy,F.ebusy,F.hold,F.pstun,S.hp,!!BH225.me]"))
        if b:A.pg.screenshot(path='/tmp/gfrig/h2.jpg',type='jpeg')
        return A.ev("[window.__P[0],F.cap,F.bh225||0]")
    a=hit(False);b=hit(True);print('Schaden vorne',a,'hinten',b,'x%.2f'%(b[0]/a[0]));assert 1.28<b[0]/a[0]<1.32
    A.pg.wait_for_timeout(3000);assert A.ev("F.cap")==.2
    # Boss-Strahl: vorbei, wenn man hinter ihm steht
    A.pg.wait_for_function("window.__GF.ev('BH225.cd<Date.now()&&!BH225.me&&F&&!F.busy&&!F.ebusy')",timeout=60000)
    A.ev("S.hp=maxHp();F.busy=true;window.__s=0;window.__h=S.hp;strahl208(F).then(()=>{window.__s=1;window.__h2=S.hp;F.busy=false});1");A.pg.wait_for_timeout(700);A.ev("act('hb225');1");A.pg.wait_for_timeout(700);A.pg.screenshot(path='/tmp/gfrig/h3.jpg',type='jpeg');A.pg.wait_for_function("window.__s",timeout=20000);print('Strahl: HP',A.ev("[window.__h,window.__h2]"));assert A.ev("window.__h===window.__h2")
    A.ev("F.eHp=0;endF(true);1");A.pg.wait_for_timeout(2500);A.clean();A.ev("CURM=null;1");A.sync();assert A.ev("!BH225.me&&!GF_TP")
    # Live-Duell
    B=Game(br,db,'Dijari 06',stats=300,lvl=52,w=852,h=393);B.pg.wait_for_timeout(9000);B.clean();B.sync();A.ev("srvSkills171(true);1");i=duel(A,B);A.pg.wait_for_timeout(3000)
    m='a' if db.q("select a from gf_duels where id=%s",(i,))[0][0]=='Ayo' else 'b';h='b' if m=='a' else 'a'
    print('Knopf Ayo',A.ev("!!document.querySelector('#acts [data-a=\"hb225\"]')"),'Knopf Dijari',B.ev("!!document.querySelector('#acts [data-a=\"hb225\"]')"));assert A.ev("on225()&&!!document.querySelector('#acts [data-a=\"hb225\"]')") and B.ev("!document.querySelector('#acts [data-a=\"hb225\"]')")
    A.ev("act('hb225');1");A.pg.wait_for_timeout(450);c,o=db.rpc('gf_duel_act',dict(p_name='Dijari 06',p_pin='1234',p_id=i,p_act='atk'));print('Angriff von Dijari',o['log'][-1]);assert o['log'][-1]['dodged']
    for _ in range(12):
        if B.ev("!!BH225.foe"):break
        B.pg.wait_for_timeout(200)
    B.pg.wait_for_timeout(300);print('Dijari sieht Ayo hinter sich',B.ev(X),B.ev("!!BH225.foe"));A.pg.screenshot(path='/tmp/gfrig/h4.jpg',type='jpeg');B.pg.screenshot(path='/tmp/gfrig/h5.jpg',type='jpeg');x=B.ev(X);assert x[1]<x[0]
    A.pg.wait_for_timeout(5500);x=A.ev(X);y=B.ev(X);print('danach',x,y);assert x[0]<x[1] and y[0]<y[1]
    def avg(bh,blk,n=80):
        t=0;L=None
        for _ in range(n):
            db.q(f"update gf_duels set status='active',winner=null,a_hp=1000,b_hp=1000,a_kk=1000,b_kk=1000,a_at=now()-interval '5 s',b_at=now()-interval '5 s',a_dodge=false,b_dodge=false,a_dgx=false,b_dgx=false,a_blk=null,b_blk=null,a_stu=null,b_stu=null,a_bht=null,b_bht=null,a_bhx=false,b_bhx=false,log='[]' where id=%s",(i,))
            if blk:db.q(f"update gf_duels set {h}_blk=now()+interval '9 s' where id=%s",(i,))
            if bh:c,z=db.rpc('gf_duel_hinten',dict(p_name='Ayo',p_pin='1234',p_id=i,p_on=True));assert c==200,z
            c,z=db.rpc('gf_duel_act',dict(p_name='Ayo',p_pin='1234',p_id=i,p_act='atk'));assert c==200,z;L=z;t+=1000-z[h+'_hp']
        return t/n,bool(L['log'][-1].get('hint')),L[m+'_bhx']
    print('Duell vorne',avg(0,0),'hinten',avg(1,0),'vorne gegen Schild',avg(0,1,10),'hinten gegen Schild',avg(1,1));a=avg(0,0,150)[0];b=avg(1,0,150)[0];assert 1.2<b/a<1.4 and avg(1,1)[0]>a
    r=[db.rpc('gf_duel_hinten',dict(p_name=n,p_pin='1234',p_id=i,p_on=True)) for n in('Ayo','Dijari 06')];print('zu früh / anderer Spieler',[x[1].get('message') for x in r]);assert [x[1].get('message') for x in r]==['cooldown','noskill']
    print('JS',A.errs[:4],B.errs[:4])

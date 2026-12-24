"""Live-Duell: Skill lädt sichtbar auf, perfekter Block kontert, Abwehr bricht bei Dauer-Halten, Revanche, Liga (v190, update201.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql',laden=True);db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,w=852,h=393,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=HX193.slice(0,10);save();1");A.sync();B=Game(br,db,'Dijari',stats=300,lvl=52,w=852,h=393,flat=True,vrmoff=True);B.sync();A.ev("srvSkills171(true);1")
    i=duel(A,B);A.pg.wait_for_timeout(2000);m='a' if db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0] else 'b';o='b' if m=='a' else 'a';ks=A.ev("HX193.slice(0,10)")
    def neu(q=''):B.ev('blkUp142();1');B.pg.wait_for_timeout(250);db.q("update gf_duels set a_kk=1000,b_kk=1000,a_hp=1000,b_hp=1000,a_mp=100,b_mp=100,a_cd='{}',b_cd='{}',a_skn=null,b_skn=null,a_stu=null,b_stu=null,a_blk=null,b_blk=null,a_blk0=null,b_blk0=null,a_ch=null,b_ch=null,a_gd=100,b_gd=100,a_gdl=null,b_gdl=null,a_dodge=false,b_dodge=false,a_at=now()-interval '3 s',b_at=now()-interval '3 s' where id=%s",(i,));[g.ev("DZ.skN203=0;DZ.stu=0;DZ.r.log=DZ.r.log||[];dzPoll();1") for g in(A,B)];A.pg.wait_for_timeout(900)
    log=lambda:db.q("select log from gf_duels where id=%s",(i,))[0][0]
    row=lambda c:db.q(f"select {c} from gf_duels where id=%s",(i,))[0]
    # 1) Aufladen: nichts trifft sofort, Gegner sieht die Warnung
    neu();n=len(log());t=time.time();print('Tipp',A.tap('dzact:sk:'+ks[0]));B.pg.wait_for_function("!!document.querySelector('#ch2051')",timeout=1500);w=time.time()-t;tx=B.ev("($('ch2051')||{}).innerText")
    print('Warnung beim Gegner nach %.2f s'%w,tx,'| Treffer schon da?',len(log())>n)
    while len(log())==n and time.time()-t<4:A.pg.wait_for_timeout(20)
    d=time.time()-t;e=log()[-1];print('Treffer nach %.2f s'%d,e['sk'],e['dmg'],'perf',e.get('perf'));assert .9<d<1.7 and w<.75 and e['dmg']>0
    # 2) perfekter Block
    B.pg.wait_for_timeout(1500);neu();h0=row(m+'_hp')[0];A.tap('dzact:sk:'+ks[1]);B.pg.wait_for_function("!!document.querySelector('#ch2051.now')",timeout=3000,polling=30);B.ev("BLK142={id:0,dz:true,t:Date.now()};blkSet142(true);1");B.pg.wait_for_timeout(120);B.pg.screenshot(path='/tmp/gfrig/w2.png')
    B.pg.wait_for_timeout(900);B.pg.screenshot(path='/tmp/gfrig/w3.png');e=log()[-1];print('perfekt:',e,'| HP Angreifer',row(m+'_hp')[0],'Blocker',row(o+'_hp')[0]);assert e.get('perf') and row(m+'_hp')[0]==1000-e['kd'] and row(o+'_hp')[0]==1000;B.ev("blkUp142();1")
    print('   Anzeige Angreifer',A.ev("$('pht').textContent"),'beim Blocker',B.ev("$('eht').textContent"))
    # 3) zu früh geblockt: halber Schaden, Abwehr kaputt
    B.pg.wait_for_timeout(2500);neu();B.ev("BLK142={id:0,dz:true,t:Date.now()};blkSet142(true);1");B.pg.wait_for_timeout(1500);print('   Abwehr an',row(o+'_blk')[0] is not None,B.ev('[!!DZ.hold,K205.lock,DZ.stu]'),[(round(time.time()-c[0],1),c[2].get('p_act')) for c in db.calls if c[1]=='gf_duel_act'][-4:]);A.tap('dzact:sk:'+ks[2]);A.pg.wait_for_timeout(2300);e=log()[-1];print('zu früh:',{k:e.get(k) for k in('dmg','brk','blocked','perf')});assert e['brk'] and e['dmg']>0 and not e.get('perf')
    # 4) dauernd halten: bricht nach 3 geblockten Schlägen, 2 s gesperrt
    neu();B.ev("BLK142={id:0,dz:true,t:Date.now()};blkSet142(true);1");B.pg.wait_for_timeout(300);n=len(log())
    for _ in range(4):db.rpc('gf_duel_act',dict(p_name='Ayo',p_pin='1234',p_id=i,p_act='atk'));A.pg.wait_for_timeout(700)
    L=[('hält' if x['blocked'] else 'bricht' if x['brk'] else '-') for x in log()[n:]];print('Dauer-Block:',L,'| gesperrt',B.ev("K205.lock>Date.now()"),'hält noch',B.ev("!!DZ.hold"));assert L==['hält']*3+['bricht']
    B.ev("BLK142={id:0,dz:true,t:Date.now()};blkSet142(true);1");B.pg.wait_for_timeout(200);print('   gleich nochmal an?',row(o+'_blk')[0]);assert row(o+'_blk')[0] is None
    # 5) viel stärker: Abwehr bricht nie
    neu();db.q(f"update gf_duels set {o}_kk=100000 where id=%s",(i,));B.pg.wait_for_timeout(2100);B.ev("BLK142={id:0,dz:true,t:Date.now()};blkSet142(true);1");B.pg.wait_for_timeout(300);n=len(log())
    for _ in range(7):db.rpc('gf_duel_act',dict(p_name='Ayo',p_pin='1234',p_id=i,p_act='atk'));A.pg.wait_for_timeout(660)
    L=[x['blocked'] for x in log()[n:]];print('starker Blocker:',L);assert all(L) and len(L)==7;B.ev("blkUp142();1")
    # 6) Abbruch durch Ausweichen
    neu();n=len(log());A.tap('dzact:sk:'+ks[3]);A.pg.wait_for_timeout(350);A.ev("dodge170();1");A.pg.wait_for_timeout(1700);print('Abbruch durch Ausweichen: Treffer',len(log())-n,'MP',row(m+'_mp')[0]);assert len(log())==n
    # 7) Ende, Liga, Revanche
    neu();db.q(f"update gf_duels set {o}_hp=5 where id=%s",(i,));A.pg.wait_for_timeout(500);A.ev("tap171('atk');1");A.pg.wait_for_timeout(7500)
    for g in(A,B):print(g.name,g.ev("(CURM?CURM.t:'-')+' '+$('mb').innerText.replace(/\\s+/g,' ')+' ['+$('mf').innerText+']'")[:420])
    print('Liga',db.q("select name,pts,w,l,dp from gf_liga order by pts desc"));A.pg.screenshot(path='/tmp/gfrig/r1.png')
    A.ev("act('dzrev','Dijari');1");A.pg.wait_for_timeout(500);B.ev("dzPoll();1");B.pg.wait_for_timeout(4500);print('Anfrage bei B:',B.ev("CURM&&CURM.t"));B.ev("act('dzrev','Ayo');1");B.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=9000);A.ev("dzPoll();1");A.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=9000);j=A.ev("DZ.id");print('Revanche läuft',j!=i,A.ev("CURM&&CURM.t"))
    db.q("update gf_duels set status='done',winner='Dijari' where id=%s",(j,));[g.ev("dzPoll();1") for g in(A,B)];A.pg.wait_for_timeout(5000);print('ohne Kampf keine Punkte',db.q("select name,pts from gf_liga order by pts desc"))
    # Grenzen: 5 pro Tag und Gegner, Aufstieg
    lg=json.dumps([dict(by='Ayo',act='atk',dmg=1)]*8)
    for _ in range(6):q=db.q("insert into gf_duels(a,b,a_kk,b_kk,status,turn) values('Dijari','Ayo',1,1,'active','Ayo') returning id")[0][0];db.q("update gf_duels set status='done',winner='Ayo',log=%s where id=%s",(lg,q))
    print('nach 6 weiteren Siegen',db.q("select name,pts,w,l from gf_liga order by pts desc"));A.clean();gold=A.ev("S.res.gold");A.ev("load207();1");A.pg.wait_for_timeout(1200);print('Aufstieg',A.ev("CURM&&CURM.t+' '+$('mb').innerText.replace(/\\s+/g,' ')"),'Gold +',A.ev("S.res.gold")-gold);A.clean();A.ev("act('nt140','arena');1");A.pg.wait_for_timeout(900);A.pg.set_viewport_size({'width':393,'height':852});A.ev("document.querySelector('#lg207').scrollIntoView({block:'center'});1");A.pg.wait_for_timeout(500);A.pg.screenshot(path='/tmp/gfrig/lg.png')
    print('JS',A.errs[:4],B.errs[:4],'Server',set(e[1][:80] for e in db.errs if 'gf_duel' in e[0] or 'liga' in e[0]))

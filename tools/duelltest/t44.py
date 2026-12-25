"""Skills in Duell/Turnier schneller: 0,5 s Aufladen, halbe Pause, perfekter Block geht noch (v192, update224.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql '+ROOT+'/update224.sql',laden=True);db=DB();print(db.file(ROOT+'/update224.sql'))
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=OX220.slice(0,10);save();1");A.sync();B=Game(br,db,'Dijari',stats=300,lvl=52,flat=True,vrmoff=True);B.sync();A.ev("srvSkills171(true);1")
    i=duel(A,B);A.pg.wait_for_timeout(2000);m='a' if db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0] else 'b';o='b' if m=='a' else 'a';ks=A.ev("OX220.slice(0,10)")
    log=lambda:db.q("select log from gf_duels where id=%s",(i,))[0][0]
    def neu(tn=None):B.ev('blkUp142();1');B.pg.wait_for_timeout(250);db.q("update gf_duels set tn=%s,a_kk=1000,b_kk=1000,a_hp=1000,b_hp=1000,a_mp=100,b_mp=100,a_cd='{}',b_cd='{}',a_skn=null,b_skn=null,a_stu=null,b_stu=null,a_blk=null,b_blk=null,a_blk0=null,b_blk0=null,a_blv=null,b_blv=null,a_ch=null,b_ch=null,a_gd=100,b_gd=100,a_at=now()-interval '3 s',b_at=now()-interval '3 s' where id=%s",(tn,i));[g.ev("DZ.skN203=0;DZ.stu=0;dzPoll();1") for g in(A,B)];A.pg.wait_for_timeout(1200)
    print('Zeiten',A.ev("[CHD205,PP205]"));assert A.ev("CHD205")==500
    for t_,tn in(('Duell',None),('Turnier',1)):
        neu(tn);n=len(log());k=ks[0 if tn is None else 1];t=time.time();A.ev(f"tap171('sk','{k}');1") if A.tap('dzact:sk:'+k)=='fehlt' else 0
        while len(log())==n and time.time()-t<4:A.pg.wait_for_timeout(15)
        d=time.time()-t;w=A.ev("rest203()");print(t_,'Treffer nach %.2f s'%d,'Pause danach %.0f ms'%w,log()[-1].get('dmg'));assert d<1.1 and 1000<w<=2050;A.pg.wait_for_timeout(1500)
    neu();n=len(log());A.tap('dzact:sk:'+ks[2]);B.pg.wait_for_function("!!document.querySelector('#ch2051.now')",timeout=2500,polling=20);B.ev("BLK142={id:0,dz:true,t:Date.now()};blkSet142(true);1");B.pg.wait_for_timeout(1500);e=log()[n];print('Block sofort nach Warnung:',{x:e.get(x) for x in('dmg','perf','kd')});B.ev('blkUp142();1')
    B.pg.wait_for_timeout(1500);neu();B.ev("BLK142={id:0,dz:true,t:Date.now()};blkSet142(true);1");B.pg.wait_for_timeout(1000);n=len(log());A.tap('dzact:sk:'+ks[3]);A.pg.wait_for_timeout(1700);e=log()[n];print('zu früh:',{x:e.get(x) for x in('dmg','brk','perf')});assert not e.get('perf');B.ev('blkUp142();1')
    A.ev("DZ.skN203=0;1");neu();db.q(f"update gf_duels set {m}_skn=null where id=%s",(i,))
    print('JS',A.errs[:4],B.errs[:4],'Server',set(e[1][:80] for e in db.errs if 'gf_duel' in e[0]))

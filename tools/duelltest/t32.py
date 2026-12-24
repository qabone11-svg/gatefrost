"""Live-Duell: Aura ×2 für alle Skills (update201.sql), Umschalten mitten im Duell, nur Owner, nicht im Turnier"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/halbgott193.sql '+ROOT+'/gross190.sql '+ROOT+'/block197.sql');db=DB()
for _ in range(2):print('SQL:',db.file(ROOT+'/update201.sql')[-160:].strip())
sofort()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=HX193.slice(0,10);const W=wear44();W.own=[...(W.own||[]),'a_blitz'];W.aura='a_blitz';save();1");A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True);B.sync()
    A.ev("srvSkills171(true);1");A.pg.wait_for_timeout(3000);A.clean();i=duel(A,B);A.pg.wait_for_timeout(1500);el=lambda:db.q("select a_el,b_el from gf_duels where id=%s",(i,))[0]
    print('Aura an gemeldet:',el(),'fremder Schalter:',db.rpc('gf_duel_el',dict(p_name='Ahmet',p_pin='1234',p_id=i,p_on=True)),el())
    for w in(False,True,False,True):
        r=A.tap('el186');A.pg.wait_for_timeout(1500);print('Knopf',r,'→ Aura im Spiel',A.ev("wears185()"),'Server',el(),A.ev("[DZ&&DZ.r.status,DZ&&DZ.r.tn,DE196.on]"));assert el()[0]==w or el()[1]==w
    r=A.tap('dzact:sk:ms_gx_h_waage');A.pg.wait_for_timeout(700);A.pg.screenshot(path='/tmp/gfrig/x2.png');A.pg.wait_for_timeout(3500);print('Skill-Knopf im Spiel mit Aura:',r,'HP',db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0])
    ia=db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0];h='b' if ia else 'a';m='a' if ia else 'b'
    def avg(sk,name='Ayo',tn=0,n=60):
        t=0;o=h if name=='Ayo' else m;s=m if name=='Ayo' else h
        for _ in range(n):
            db.q(f"update gf_duels set {o}_hp=1000,{s}_mp=100,{s}_cd='{{}}',{s}_at=now()-interval '5 seconds',{o}_dodge=false,{o}_blk=null,a_stu=null,b_stu=null,a_skn=null,b_skn=null,created_at=now()-interval '1 minute',tn=%s where id=%s",(tn,i))
            c,x=db.rpc('gf_duel_act',dict(p_name=name,p_pin='1234',p_id=i,p_act='sk:'+sk));assert c==200,x;t+=1000-db.q(f"select {o}_hp from gf_duels where id=%s",(i,))[0][0]
        return t/n
    an={k:avg(k) for k in('ms_gx_h_waage','ms_gx_h_fenster','ms_gx_h_film','ms_ow_klinge_kagame')};tu=avg('ms_gx_h_waage',tn=1);db.q("update gf_duels set tn=0,a_el=false,b_el=false where id=%s",(i,));aus={k:avg(k) for k in an}
    for k in an:print(k,'an %.0f aus %.0f Verhältnis %.2f'%(an[k],aus[k],an[k]/aus[k]))
    print('Turnier mit Aura %.0f'%tu)
    print('JS',A.errs[:4],B.errs[:4],[e for e in db.errs if 'duel' in e[0]][:3])

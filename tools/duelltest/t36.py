"""Live-Duell: Pause zwischen Skills und gleiche Skills im Turnier (v188, update201.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,w=852,h=393,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=HX193.slice(0,10);save();1");A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True);B.sync();A.ev("srvSkills171(true);1");A.pg.wait_for_timeout(2500);A.clean()
    i=duel(A,B);A.pg.wait_for_timeout(2500);m='a' if db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0] else 'b';o='b' if m=='a' else 'a';ks=A.ev("HX193.slice(0,6)")
    act=lambda k,n='Ayo':db.rpc('gf_duel_act',dict(p_name=n,p_pin='1234',p_id=i,p_act=k))
    print('Knopf 1',A.tap('dzact:sk:'+ks[0]));A.pg.wait_for_timeout(900);A.pg.screenshot(path='/tmp/gfrig/p1.png');print('  Anzeige',A.ev("[...document.querySelectorAll('#acts .p203')].map(e=>e.textContent).slice(0,3)"),'Skill 2 möglich?',A.ev(f"can171('sk','{ks[1]}',true)"),A.take_toasts()[-1:],'Angriff möglich?',A.ev("can171('atk','',false)"))
    db.q(f"update gf_duels set {m}_mp=100 where id=%s",(i,));c,x=act('sk:'+ks[1]);print('  Server, Skill 2 sofort:',c,x.get('message'),'| Angriff:',act('atk')[0]);assert c!=200 and act
    A.pg.wait_for_timeout(3200);db.q(f"update gf_duels set {m}_mp=100,a_hp=1000,b_hp=1000,a_stu=null,b_stu=null where id=%s",(i,));A.ev('dzPoll()');A.pg.wait_for_timeout(1100);print('nach 4 s: Knopf 2',A.tap('dzact:sk:'+ks[1]));A.pg.wait_for_timeout(1500);print('  im Log',db.q("select l->>'sk' from gf_duels,jsonb_array_elements(log) l where id=%s and l->>'act'='sk'",(i,)))
    # Pause je nach Kosten, Schaden im Turnier
    def rd(tn):db.q("update gf_duels set tn=%s,a_hp=1000,b_hp=1000,a_mp=100,b_mp=100,a_cd='{}',b_cd='{}',a_skn=null,b_skn=null,a_at=now()-interval '3 seconds',b_at=now()-interval '3 seconds',a_stu=null,b_stu=null,a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,created_at=now()-interval '1 minute',status='active' where id=%s",(tn,i))
    kb=B.ev("ms146().set.concat(ms146().gift).filter(x=>PVP10[x]&&S.sk[x]).sort((a,b)=>PVP10[a].c-PVP10[b].c)")
    for tn in(None,1):
        for n,k in(('Ayo',ks[0]),('Ahmet',kb[0]),('Ahmet',kb[-1])):
            z=0;s=m if n=='Ayo' else o;g=o if n=='Ayo' else m
            for _ in range(40):
                rd(tn);c,x=act('sk:'+k,n);assert c==200,x;z+=1000-db.q(f"select {g}_hp from gf_duels where id=%s",(i,))[0][0]
            q=db.q(f"select {s}_mp,round(extract(epoch from {s}_skn-now())::numeric,1),(gf_duel_skills()->%s->>'c'),(gf_duel_skills()->%s->>'e') from gf_duels where id=%s",(k,k,i))[0];print('Turnier' if tn else 'normal ',n,k,'Schaden %.0f'%(z/40),'MP danach',q[0],'Pause',q[1],'Listen-Kosten',q[2],q[3])
    rd(1);A.ev("DZ.skN203=0;DZ.r.tn=1;DZ.r.log=[];dzBars();1");print('Kosten im Spiel (Turnier)',A.ev(f"[PVP10['{ks[0]}'].c,DZ&&DZ.r.tn]"));A.ev("DZ.r.tn=null;dzBars();1");print('danach normal',A.ev(f"PVP10['{ks[0]}'].c"))
    print('JS',A.errs[:4],B.errs[:4])

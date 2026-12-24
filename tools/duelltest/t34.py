"""Live-Duell: jede Fähigkeit nur einmal pro Duell (einmal200.sql, v185)"""
from rig2 import *
import sys
SRV=len(sys.argv)<2 # „ohne“: Server-Datei noch nicht ausgeführt, das Spiel sperrt selbst
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/halbgott193.sql '+ROOT+'/gross190.sql '+ROOT+'/aura196.sql '+ROOT+'/block197.sql');db=DB()
if len(sys.argv)>1 and sys.argv[1]!='ohne':print('vorher',db.file(sys.argv[1])[-60:].strip().replace('\n',' '));SRV=True
if SRV:
    for f in('einmal200.sql','einmal200.sql','gross190.sql','aura196.sql','block197.sql'):print('SQL',f,db.file(ROOT+'/'+f)[-60:].strip().replace('\n',' '))
    print('eingebaut:',[db.q("select d like '%%to_jsonb(999)%%' and d not like '%%u:%%' from (select pg_get_functiondef(to_regproc('public.'||%s)) d) x",(f,))[0][0] for f in('gf_duel_act','gf_duel_psk','gf_duel_gold')])
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,w=852,h=393,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=HX193.slice(0,10);save();1");A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True);B.sync()
    A.ev("srvSkills171(true);1");A.pg.wait_for_timeout(3000);A.clean();sk='ms_gx_h_waage'
    for runde in(1,2):
        i=duel(A,B);A.pg.wait_for_timeout(2500);m='a' if db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0] else 'b';o='b' if m=='a' else 'a'
        def ready():db.q("update gf_duels set a_mp=100,b_mp=100,a_at=now()-interval '2 seconds',b_at=now()-interval '2 seconds',a_stu=null,b_stu=null,a_dodge=false,b_dodge=false,a_hp=1000,b_hp=1000,created_at=now()-interval '1 minute' where id=%s",(i,))
        rpc=lambda k,n='Ayo':(ready(),db.rpc('gf_duel_act',dict(p_name=n,p_pin='1234',p_id=i,p_act=k)))[1]
        dis=lambda:A.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:sk:\"]')].filter(b=>b.disabled).map(b=>b.dataset.a.slice(9)+'='+(b.querySelector('small')||{}).textContent)")
        ready();print('Duell',runde,'1. Einsatz',A.tap('dzact:sk:'+sk));A.pg.wait_for_timeout(4200);ready();A.ev('dzPoll()');A.pg.wait_for_timeout(1200);print('  gesperrt:',dis());assert len(dis())==1
        n=db.q("select jsonb_array_length(log) from gf_duels where id=%s",(i,))[0][0];r=A.ev(f"can171('sk','{sk}',true)");print('  nochmal möglich?',r,A.take_toasts()[-1:],'anderer Skill möglich?',A.ev("can171('sk','ms_gx_h_film',false)"));assert r is False
        if runde==1:A.pg.screenshot(path='/tmp/gfrig/z1.png')
        if SRV:
            for _ in range(12):c,x=rpc('atk');assert c==200,x
            c,x=rpc('sk:'+sk);print('  nach 12 Angriffen, volle MP → Server sagt',c,x.get('message'));assert c!=200
            k=B.ev("ms146().eq.find(x=>PVP10[x])");z=[rpc('sk:'+k,'Ahmet')[0] for _ in range(2)];print('  Gegner auch nur einmal:',z);assert z==[200,400]
            k0=[k for k,v in db.q("select gf_duel_skills()")[0][0].items() if v['cd']==0][0]
        A.tap('dzquit');A.pg.wait_for_timeout(4500);A.clean();B.ev('dzPoll()');B.pg.wait_for_timeout(4000);B.clean()
    print('JS',A.errs[:4],B.errs[:4])

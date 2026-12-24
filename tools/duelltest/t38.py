"""Turnier wie im Live-Duell: echte MP-Kosten, Stärke und Skill-Level; Auswertung nach dem Kampf (v189, update201.sql)"""
from rig2 import *
import subprocess as sp
alt=sp.run(['git','-C',ROOT,'show','634f138:update201.sql'],capture_output=True,text=True).stdout;assert '"c":38' in alt;open('/tmp/gfrig/u188.sql','w').write(alt)
BASE=SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '
for start in('',' /tmp/gfrig/u188.sql',' '+ROOT+'/update201.sql'):
    mkdb(BASE+start+' '+ROOT+'/update201.sql');db=DB();d=db.q("select pg_get_functiondef(to_regproc('public.gf_duel_act'))")[0][0]
    print('Start',start[-20:] or 'neu','| gleiche Skills weg:','"c":38' not in d,'| Level zählt:','then 1 else public.gf_ms_lvl' not in d,'| Pause:','skpause' in d);assert '"c":38' not in d and 'then 1 else public.gf_ms_lvl' not in d and 'skpause' in d and "skid = 'absol' then raise" in d
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,w=852,h=393,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=HX193.slice(0,10);HX193.forEach(k=>S.ms146.lv[k]=30);save();1");A.sync();B=Game(br,db,'Dijari',stats=300,lvl=52,w=852,h=393,flat=True,vrmoff=True);B.sync();A.ev("srvSkills171(true);1")
    i=duel(A,B);A.pg.wait_for_timeout(2500);m='a' if db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0] else 'b';o='b' if m=='a' else 'a';k=A.ev("HX193[0]");R={}
    for tn in(None,1):
        z=0
        for _ in range(60):
            db.q("update gf_duels set tn=%s,a_kk=1000,b_kk=1000,a_el=false,b_el=false,a_hp=1000,b_hp=1000,a_mp=100,b_mp=100,a_cd='{}',b_cd='{}',a_skn=null,b_skn=null,a_at=now()-interval '3 seconds',b_at=now()-interval '3 seconds',a_stu=null,b_stu=null,a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,log='[]' where id=%s",(tn,i))
            c,x=db.rpc('gf_duel_act',dict(p_name='Ayo',p_pin='1234',p_id=i,p_act='sk:'+k));assert c==200,x;z+=1000-db.q(f"select {o}_hp from gf_duels where id=%s",(i,))[0][0]
        R[tn]=(z/60,db.q(f"select {m}_mp from gf_duels where id=%s",(i,))[0][0])
    print('Schaden/MP danach normal',R[None],'Turnier',R[1]);assert R[None][1]==R[1][1] and abs(R[None][0]/R[1][0]-1)<.08
    A.ev("DZ.r.tn=1;dzBars();1");c=A.ev(f"PVP10['{k}'].c");print('Kosten im Spiel im Turnier',c);assert c==50
    lg=[dict(by='Ayo',act='atk',dmg=60)]*4+[dict(by='Ayo',act='sk',sk=k,dmg=200)]*2+[dict(by='Dijari',act='atk',dmg=65)]*7+[dict(by='Dijari',act='sk',sk='x',dmg=190)]*3
    db.q(f"update gf_duels set log=%s,{m}_hp=0,{o}_hp=360,status='done',winner='Dijari',updated_at=now() where id=%s",(json.dumps(lg),i))
    for g in(A,B):g.ev("dzPoll();1")
    A.pg.wait_for_timeout(9000)
    for g,n in((A,'Ayo'),(B,'Dijari')):
        t=g.ev("(()=>{const e=document.querySelector('#mb');return (CURM?CURM.t:'-')+' | '+(e?e.innerText:'')+' || '+MQ.map(m=>m.t+' '+(/st206/.test(m.body)?'mit Auswertung':'')).join(';')})()");print(n,t.replace('\n',' '));assert 'Angriffe' in t or 'mit Auswertung' in t
    A.pg.screenshot(path='/tmp/gfrig/s206.png');print('JS',A.errs[:4],B.errs[:4]);assert not A.errs and not B.errs

"""Aura ×2,5 im Live-Duell und Turnier, Absolute Sovereignty im Turnier; ohne und mit update216.sql (v192)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=HX193.slice(0,10);const W=wear44();W.own=[...(W.own||[]),'a_blitz'];W.aura='a_blitz';save();1");A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True);B.sync()
    def start(tn):
        for g in(A,B):g.ev("S.as87&&(S.as87.cd=0);1")
        i=duel(A,B);db.q("update gf_duels set tn=%s,a_kk=1000,b_kk=1000 where id=%s",(tn,i))
        for g in(A,B):g.ev("dzPoll();1")
        A.pg.wait_for_timeout(2500);return i
    def ende(i):
        db.q("update gf_duels set status='done',winner='Ayo' where id=%s",(i,))
        for g in(A,B):g.ev("try{dzQuit&&0}catch(e){};dzPoll();1")
        A.pg.wait_for_timeout(5000)
        for g in(A,B):g.pg.reload();g.pg.wait_for_function('window.__GF');g.pg.wait_for_timeout(2000);g.clean();g.ev("window.__T=[];{const o=toast;toast=function(m){window.__T.push(String(m));return o.apply(this,arguments)}};1")
    el=lambda i:db.q("select a_el or b_el from gf_duels where id=%s",(i,))[0][0]
    A.take_toasts();i=start(1);print('ohne SQL: Hinweis',[t for t in A.take_toasts() if 'update216' in t]);ende(i)
    for _ in range(2):print('SQL:',db.file(ROOT+'/update216.sql')[-120:].strip())
    print('update201 nochmal:',db.file(ROOT+'/update201.sql')[-60:].strip()[:60]);sofort()
    i=start(1);k=A.ev("[...document.querySelectorAll('#acts button')].map(b=>b.dataset.a).filter(a=>!/^dzact/.test(a))");print('Turnier: gemeldet',el(i),'Knöpfe Owner',k,'Gegner',B.ev("[...document.querySelectorAll('#acts button')].map(b=>b.dataset.a).filter(a=>!/^dzact/.test(a))"),'x',A.ev("DE196.x"));assert el(i) and 'as88' in k
    A.pg.screenshot(path='/tmp/gfrig/tn212.png')
    ia=db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0];h,m=('b','a') if ia else('a','b')
    print('Sovereignty',A.tap('as88'));A.pg.wait_for_timeout(5000);L=[(e['ph'],e['dmg']) for e in db.q("select log from gf_duels where id=%s",(i,))[0][0] if e.get('act')=='as'];print('  ',L,db.q("select a_hp,b_hp,status from gf_duels where id=%s",(i,)));assert sum(d for _,d in L)>400
    def avg(sk,tn,an,n=80):
        t=0
        for _ in range(n):
            db.q(f"update gf_duels set status='active',winner=null,{h}_hp=1000,{m}_hp=1000,{m}_mp=100,{m}_cd='{{}}',{m}_at=now()-interval '5 seconds',{h}_dodge=false,{h}_blk=null,a_stu=null,b_stu=null,a_skn=null,b_skn=null,log='[]',tn=%s,{m}_el=%s where id=%s",(tn,an,i))
            c,x=db.rpc('gf_duel_act',dict(p_name='Ayo',p_pin='1234',p_id=i,p_act='sk:'+sk));assert c==200,x;t+=1000-db.q(f"select {h}_hp from gf_duels where id=%s",(i,))[0][0]
        return t/n
    for tn in(None,1):
        an,aus=avg('ms_gx_h_waage',tn,True),avg('ms_gx_h_waage',tn,False);print('Turnier' if tn else 'Live-Duell','an %.0f aus %.0f Verhältnis %.2f'%(an,aus,an/aus));assert 2.2<an/aus<2.8
    print('JS',A.errs[:4],B.errs[:4],[e for e in db.errs if 'duel' in e[0]][:4])

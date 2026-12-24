"""Live-Duell: jede Fähigkeit zweimal, solange die MP reichen (zweimal199.sql, v184)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/halbgott193.sql '+ROOT+'/gross190.sql '+ROOT+'/aura196.sql '+ROOT+'/block197.sql');db=DB()
for f in('zweimal199.sql','zweimal199.sql','gross190.sql','aura196.sql','block197.sql','zweimal199.sql'):print('SQL',f,db.file(ROOT+'/'+f)[-70:].strip().replace('\n',' '))
print('eingebaut:',[db.q("select (length(d)-length(replace(d,'''u:'' ||','')))/7 from (select pg_get_functiondef(to_regproc('public.'||%s)) d) x",(f,))[0][0] for f in('gf_duel_act','gf_duel_psk','gf_duel_gold')])
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,w=852,h=393,flat=True,vrmoff=True);A.ev("ms146();S.ms146.eq=HX193.slice(0,10);save();1");A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True);B.sync()
    A.ev("srvSkills171(true);1");A.pg.wait_for_timeout(3000);A.clean();i=duel(A,B);A.pg.wait_for_timeout(2500);m='a' if db.q("select lower(a)='ayo' from gf_duels where id=%s",(i,))[0][0] else 'b';o='b' if m=='a' else 'a'
    st=lambda:db.q(f"select {m}_mp,{m}_cd,{o}_hp from gf_duels where id=%s",(i,))[0]
    sk='ms_gx_h_waage';bad=lambda:A.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:sk:\"]')].map(b=>(b.dataset.a.slice(9).replace('ms_gx_h_','')+':'+((b.querySelector('.x199')||{}).textContent||'-')+(b.disabled?'(zu)':'')))")
    print('Anfang',bad());A.pg.screenshot(path='/tmp/gfrig/z1.png')
    def act(k,name='Ayo'):
        db.q("update gf_duels set a_at=now()-interval '2 seconds',b_at=now()-interval '2 seconds',a_stu=null,b_stu=null,a_dodge=false,b_dodge=false,a_hp=1000,b_hp=1000,created_at=now()-interval '1 minute' where id=%s",(i,));return db.rpc('gf_duel_act',dict(p_name=name,p_pin='1234',p_id=i,p_act=k))
    print('1. Einsatz im Spiel',A.tap('dzact:sk:'+sk));A.pg.wait_for_timeout(4500);print(st(),bad());A.pg.screenshot(path='/tmp/gfrig/z2.png')
    print('2. Einsatz im Spiel',A.tap('dzact:sk:'+sk));A.pg.wait_for_timeout(4500);print(st(),bad());s=st();assert s[1].get(sk,0)>0 and s[2]<1000
    c,x=act('sk:'+sk);print('3. Einsatz',c,x.get('message'));assert c!=200
    n=0
    while st()[1].get(sk,0)>0:c,x=act('atk');assert c==200,x;n+=1
    print('Abklingzeit nach dem 2. Einsatz:',n,'Aktionen');db.q(f"update gf_duels set {m}_mp=100,{m}_cd='{{}}' where id=%s",(i,))
    print('zu wenig MP:');act('sk:'+sk);db.q(f"update gf_duels set {m}_mp=5 where id=%s",(i,));c,x=act('sk:'+sk);print('  2. Einsatz ohne MP',c,x.get('message'));assert 'mana' in str(x)
    for _ in range(7):act('atk')
    db.q(f"update gf_duels set {m}_mp=100 where id=%s",(i,));r=[act('sk:'+sk)[0] for _ in range(1)];db.q(f"update gf_duels set {m}_mp=100 where id=%s",(i,));r+=[act('sk:'+sk)[0]];db.q(f"update gf_duels set {m}_mp=100 where id=%s",(i,));r+=[act('sk:'+sk)[0]];print('ungenutzter Einsatz kommt zurück:',r);assert r[:2]==[200,200] and r[2]!=200
    db.q("update gf_duels set a_mp=100,b_mp=100,a_cd='{}',b_cd='{}' where id=%s",(i,));k=B.ev("ms146().eq.find(x=>PVP10[x]&&PVP10[x].cd>0&&PVP10[x].c<=55)");r=[]
    for _ in range(3):db.q("update gf_duels set a_mp=100,b_mp=100 where id=%s",(i,));r.append(act('sk:'+k,'Ahmet')[0])
    print('Gegner auch zweimal:',k,r);assert r[:2]==[200,200] and r[2]!=200
    A.pg.set_viewport_size({'width':393,'height':852});A.ev('dzPoll()');A.pg.wait_for_timeout(2500);A.pg.screenshot(path='/tmp/gfrig/z3.png')
    print('JS',A.errs[:4],B.errs[:4],[e for e in db.errs if 'duel' in e[0]][:4])

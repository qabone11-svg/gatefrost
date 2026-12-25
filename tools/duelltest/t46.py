"""Persönliche Auren (v193): jeder hat eine, an/aus im Kampf und Duell, Stärke, Fähigkeiten, Owner unverändert (update223.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.ev("ms146();const W=wear44();W.own=[...(W.own||[]),'a_blitz'];W.aura='a_blitz';save();1");A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True)
    print('Owner:',A.ev("[has214(),wears185(),kind185(),spd186(),pow196(ms146().set[0])]"));assert A.ev("!has214()&&kind185()===1&&spd186()===1.9&&pow196(ms146().set[0])===2.5")
    B.pg.wait_for_timeout(4500);print('Meldung',B.ev("(CURM||{}).t+'|'+MQ.map(q=>q.t)"));B.clean();B.sync()
    print('Verteilung',B.ev("(()=>{const n=S.name,c={};for(const x of ['Adim','Mejisbest','Dijari 06','Dijari','Ahmet','Berta','Luca','Noah','Lena','Mia','Elias','Arben','Leon','Sara','Nora','Tim']){S.name=x;c[x]=au214().k}S.name=n;return c})()"))
    print('Spieler:',B.ev("[au214().n,on214(),kind185(),spd186()]"))
    B.ev("S.tab='ayo';S.sub='';render();1");B.pg.wait_for_timeout(900);B.clean();B.pg.screenshot(path="/tmp/gfrig/au_held.png")
    B.ev("Math.random=()=>.5;S.st.vit=9999;S.hp=maxHp();S.ms146.eq=S.ms146.set.slice(0,10);runGate(0,true);1");B.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);B.pg.wait_for_timeout(5000);B.clean();B.ev("window.__iv=setInterval(()=>{if(F){clearTimeout(F.rtT);F.pstun=0;if(!F.busy){S.mp=maxMp();F.cd={};F.dot146=null}}},30);1")
    k=B.ev("ms146().set.find(i=>MS146[i].kind==='hit'&&MS146[i].r<3)")
    def skill(aura,hp='maxHp()'):
        i=B.ev(f"AU214.findIndex(a=>a.k==='{aura}')");B.pg.wait_for_function("window.__GF.ev('F&&!F.busy&&!F.ebusy')",timeout=25000);B.ev(f"AI214=AU214[{i}];AN214=S.name.trim().toLowerCase();F.rec=power()*3e6;F.eMax=1e15;F.eHp=1e15;F.cap=1;F.ambush=false;F.stun=0;F.br214=0;F.dodge=false;S.hp={hp};window.__n=[];window.__H=0;if(!window.__h){{window.__h=1;const o=txt89;txt89=function(t){{if(/^\\+/.test(t))window.__H=S.hp;return o.apply(this,arguments)}}}}if(!window.__p){{window.__p=1;const o=pDmg;pDmg=function(m){{window.__n.push(m);return o.apply(this,arguments)}}}}1");h=B.ev("S.hp")
        B.ev(f"act('ba','{k}')");B.pg.wait_for_timeout(700);B.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);return dict(f=B.ev("window.__n.filter(x=>x>.2)[0]"),hp=B.ev("window.__H")-h,br=B.ev("F.br214"),st=B.ev("F.stun"))
    r1=skill('frost');B.pg.screenshot(path='/tmp/gfrig/au_kampf.png');B.ev("act('el186');1");print('Knopf',B.ev("(document.querySelector('#acts [data-a=\"el186\"]')||{}).innerText"),B.take_toasts()[-1:]);r0=skill('frost');print('aus/an',r0['f'],r1['f'],round(r1['f']/r0['f'],3),'Tempo aus',B.ev("spd186()"));assert abs(r1['f']/r0['f']-1.25)<.01 and B.ev("spd186()")==1
    B.ev("act('el186');1");assert B.ev("on214()")
    print('Blut heilt',skill('blut','Math.round(maxHp()*.4)')['hp']>0,'Brand',skill('brand')['br']);print('eDmg frost/ohne',B.ev("(()=>{F.rec=power();const f=k=>{AI214=AU214.find(a=>a.k===k);return eDmg()};const h=S.hp;S.hp=Math.round(maxHp()*.2);const r=[f('mana'),f('frost'),f('stein')];S.hp=h;return r.map(x=>+(x/r[0]).toFixed(2))})()"))
    B.ev("Math.random=()=>.1;1");print('Stern',B.ev("(AI214=AU214[9],pow196(ms146().set[0]))"));skill('donner');B.ev("AI214=null;clearInterval(window.__iv);F.eHp=0;endF(true);1");B.pg.wait_for_timeout(1500);B.clean()
    for _ in range(2):print('SQL',db.file(ROOT+'/update223.sql')[-150:].replace('\n',' '))
    print('201 und 212 danach:',db.file(ROOT+'/update201.sql')[-1:]!='',db.file(ROOT+'/update212.sql')[-60:].replace('\n',' '));print('214 nochmal',db.file(ROOT+'/update223.sql')[-70:].replace('\n',' '));sofort()
    i=duel(A,B);A.pg.wait_for_timeout(2500);e=db.q("select a,b,a_el,b_el,a_look->>'el',b_look->>'el' from gf_duels where id=%s",(i,))[0];print('Duell',e);assert e[2] and e[3]
    B.tap('el186');B.pg.wait_for_timeout(1500);print('Spieler aus',db.q("select a_el,b_el from gf_duels where id=%s",(i,))[0],B.take_toasts()[-1:]);B.pg.screenshot(path='/tmp/gfrig/au_duell.png')
    ib=e[1]=='Ahmet';sk=B.ev("ms146().set.find(x=>PVP10[x]&&S.sk[x]&&PVP10[x].e==='crit')||ms146().set.find(x=>PVP10[x]&&PVP10[x].m>1)")
    def avg(n,m,s,on,tn=None):
        h='b' if m=='a' else 'a';t=0
        for _ in range(120):
            db.q(f"update gf_duels set status='active',winner=null,a_hp=1000,b_hp=1000,a_kk=1000,b_kk=1000,a_mp=100,b_mp=100,a_cd='{{}}',b_cd='{{}}',a_at=now()-interval '5 s',b_at=now()-interval '5 s',a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,a_stu=null,b_stu=null,a_skn=null,b_skn=null,log='[]',tn=%s,{m}_el=%s where id=%s",(tn,on,i))
            c,x=db.rpc('gf_duel_act',dict(p_name=n,p_pin='1234',p_id=i,p_act='sk:'+s));assert c==200,x;t+=1000-db.q(f"select {h}_hp from gf_duels where id=%s",(i,))[0][0]
        return t/120
    m='b' if ib else 'a';x,y=avg('Ahmet',m,sk,True),avg('Ahmet',m,sk,False);print('Spieler an/aus %.0f %.0f = %.2f'%(x,y,x/y));assert 1.1<x/y<1.4
    s2=A.ev("HX193[0]");w='a' if ib else 'b';x,y=avg('Ayo',w,s2,True),avg('Ayo',w,s2,False);print('Owner an/aus %.2f'%(x/y));assert x/y>2.2
    print('JS',A.errs[:4],B.errs[:4],[q for q in db.errs if 'duel_el' in q[0] or 'duel_act' in q[0]][:3])

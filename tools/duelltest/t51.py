"""5 Ursprungs-Skills ersetzen alles beim Owner (v199): Summe grösser als alle alten, volles Level, Absolute Sovereignty bleibt, einmalig, Fenster Level 1, Kampf in 3D mit Shadern, Duell, andere nicht"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
for _ in range(2):print('SQL',db.file(ROOT+'/update224.sql')[-170:].replace('\n',' '))
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,vrmoff=True);A.pg.wait_for_timeout(5000);A.clean()
    CH="(()=>{const M=ms146();return {set:M.set.length,gift:M.gift.filter(i=>!OX220.includes(i)&&i!==WE223).length,eq:M.eq.length,feld:eqd146().length,lv:OX220.map(i=>M.lv[i]),alt:Object.keys(S.sk).filter(i=>/^ms_/.test(i)&&!OX220.includes(i)&&i!==WE223),o:M.o220}})()"
    r=A.ev(CH);print(r,A.errs[:3]);assert r['set']==5 and r['gift']==0 and r['eq']>=5 and r['lv']==[100]*5 and not r['alt']
    q=A.ev("(()=>{const f=L=>Math.round(L.reduce((n,i)=>n+cfg146(i,MS146[i].R.max).mTot,0));return {neu:f(OX220),alt:f(OW147.concat(GD182,HX193,OW215)),einer:Math.round(cfg146(OX220[0]).mTot),best:Math.round(cfg146(NW216[0],50).mTot)}})()");print('Stärke',q);assert q['neu']>q['alt']
    A.ev("S.tab='ayo';S.sub='skills';render();1");A.pg.wait_for_timeout(900);A.clean();A.pg.wait_for_timeout(300);A.pg.screenshot(path='/tmp/gfrig/ur_menu.png');print('Absolute Sovereignty:',A.ev("[document.body.innerText.includes('Sovereignty'),!!$('as87c')]"))
    A.ev("S.lvl=300;S.tab='home';S.lv208={n:0};delete S.lv218;ASK218='';S.b10=999;save();render();1")
    for _ in range(30):
        c=A.ev("CURM&&CURM.t") or ''
        if 'LEVEL UMW' in c:break
        if c:A.clean()
        A.pg.wait_for_timeout(500)
    print('Fenster:',A.ev("$('mb').innerText.replace(/\\s+/g,' ').slice(0,420)"));A.ev("act('lv218b');1");A.pg.wait_for_timeout(4000);assert A.ev("S.lvl===300&&!!S.lv218&&!(CURM&&/UMW/.test(CURM.t))")
    A.ev("delete S.lv218;1");A.clean();A.ev("const x=S.sp;do218();window.__d=S.sp-x;1");print('umgewandelt',A.ev('[S.lvl,window.__d]'));assert A.ev('S.lvl')==1
    A.sync();A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(8000);r=A.ev(CH);print('neu geladen',r);assert r['lv']==[100]*5 and not r['alt'] and r['set']==5
    A.ev("S.lv218={n:0};1");A.clean();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True);B.pg.wait_for_timeout(2500);print('Ahmet',B.ev("(S.sk[OX220[0]]=1,ms146().gift.push(OX220[0]),ms146().gift.filter(i=>OX220.includes(i)).length+'/'+ms146().set.length)"));B.ev("ms146();1");assert B.ev("!ms146().gift.some(i=>OX220.includes(i))&&ms146().set.length===10")
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(8000);A.clean();print('Knöpfe',A.ev("[...document.querySelectorAll('#acts button')].map(b=>b.dataset.a).filter(a=>/ms_|as8/.test(a))"));A.ev("window.__iv=setInterval(()=>{if(F&&!F.busy){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={}}},40);1")
    for k in A.ev("OX220"):
        A.ev("F.rec=power()*3e6;F.eMax=1e15;F.eHp=1e15;F.cap=1;1")
        for _ in range(8):
            A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev(f"act('ba','{k}')");A.pg.wait_for_timeout(2500)
            if A.ev(f"S.ms146.uses['{k}']||0")>0:break
        d=A.ev("1e15-F.eHp");print('  Kampf',k,'%.2g'%d);assert d>0
    A.pg.wait_for_timeout(3500);print('Ebene leer',A.ev("[GL220.cv.style.display,V148.L.length,[...document.querySelectorAll('#arena canvas')].map(c=>c.style.filter)]"),'GL',A.ev("GL220.bad"))
    A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(2500);A.clean();A.ev("CURM=null;1");A.sync();B.clean();B.sync()
    A.ev("srvSkills171(true);1");i=duel(A,B);A.pg.wait_for_timeout(1500);print('fehlt',A.ev("Object.keys(MISS171)"))
    for k in A.ev("OX220"):
        db.q("update gf_duels set status='active',winner=null,a_mp=100,b_mp=100,a_hp=1000,b_hp=1000,a_kk=1000,b_kk=1000,a_stu=null,b_stu=null,a_skn=null,b_skn=null,a_dodge=false,b_dodge=false where id=%s",(i,));A.ev('DZ.skN203=0;dzPoll()');A.pg.wait_for_timeout(1500);r=A.tap('dzact:sk:'+k);A.pg.wait_for_timeout(2300);h=db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0];print('  Duell',k,r,h);assert min(h)<1000
        if k.endswith('sonne'):B.pg.screenshot(path='/tmp/gfrig/ur_b.png')
    print('JS',A.errs[:4],B.errs[:4])

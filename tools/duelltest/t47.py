"""Owner bekommt drei der 17 Skills geschenkt (v194), genau einmal; andere nicht; Kampf und Duell mit Aura"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql '+ROOT+'/update214.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True,vrmoff=True)
    CH="(()=>{const M=ms146();return {dj:M.gift.concat(M.set).filter(i=>DX213.includes(i)),lv:OW215.map(i=>M.lv[i]),halb:HX193.every(i=>M.set.includes(i)||M.gift.includes(i)),gott:GD182.every(i=>M.gift.includes(i)),eq:M.eq.length}})()"
    A.ev("delete S.ms146.g215;S.ms146.gift=S.ms146.gift.filter(i=>!DX213.includes(i));DX213.forEach(i=>delete S.sk[i]);HX193.forEach((i,j)=>S.ms146.lv[i]=20+j%3);1");r=A.ev(CH);print(r);assert len(r['dj'])==3 and r['lv']==[21]*3 and r['halb'] and r['gott'] and r['eq']==10
    A.ev("CURM=null;MQ=[];$('ov').hidden=true;open=false;1");A.pg.wait_for_timeout(5000);print('Fenster',A.ev("$('mt').textContent"));A.pg.screenshot(path='/tmp/gfrig/ow.png');A.clean();A.sync()
    A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(5000);r=A.ev(CH);print('neu geladen',r,A.ev("(CURM||{}).t"));assert len(r['dj'])==3 and r['lv']==[21]*3;A.clean()
    print('Ahmet',B.ev("(S.sk[OW215[0]]=1,ms146().gift.filter(i=>DX213.includes(i)))"));assert not B.ev("ms146().gift.some(i=>DX213.includes(i))")
    A.ev("S.ms146.eq=OW215.concat(S.ms146.eq).slice(0,10);S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(5000);A.clean();A.ev("window.__iv=setInterval(()=>{if(F&&!F.busy){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={}}},40);1")
    for k in A.ev("OW215"):
        A.ev("F.rec=power()*3e5;F.eMax=1e14;F.eHp=1e14;1")
        for _ in range(8):
            A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev(f"act('ba','{k}')");A.pg.wait_for_timeout(2500)
            if A.ev(f"S.ms146.uses['{k}']||0")>0:break
        d=A.ev("1e14-F.eHp");print('  Kampf',k,'%.2g'%d);assert d>0
    A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(2500);A.clean();A.ev("CURM=null;1");A.sync();B.clean();B.sync()
    A.ev("srvSkills171(true);1");i=duel(A,B);A.pg.wait_for_timeout(1500)
    for k in A.ev("OW215"):
        db.q("update gf_duels set a_mp=100,b_mp=100,a_hp=1000,b_hp=1000,a_stu=null,b_stu=null,a_skn=null,b_skn=null,a_dodge=false,b_dodge=false where id=%s",(i,));A.ev('DZ.skN203=0;dzPoll()');A.pg.wait_for_timeout(1500);r=A.tap('dzact:sk:'+k);A.pg.wait_for_timeout(2300);h=db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0];print('  Duell',k,r,h);assert min(h)<1000
        if min(h)<=0:db.q("update gf_duels set status='active',winner=null where id=%s",(i,))
    print('JS',A.errs[:4],B.errs[:4])

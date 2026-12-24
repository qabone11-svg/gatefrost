"""15 halbgöttliche Fähigkeiten (v180): Umzug der alten Skills und Level, Panel, Schenken, Kampf in 3D"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/halbgott193.sql '+ROOT+'/gross190.sql');db=DB()
SEED="""(()=>{const M=S.ms146,O=MSL146.filter(x=>x.r<=3&&!keep194(x.id)).slice(0,10).map(x=>x.id);delete M.u194;M.set=O;M.gift=OX178.concat(ST181,GX154.slice(0,3),GD182);
 M.gift.concat(O).forEach((id,i)=>{S.sk[id]=1;if(!GD182.includes(id))M.lv[id]=1;M.xp[id]=3;M.tx[id]=9});LVS.forEach((l,i)=>M.lv[M.gift[i]]=l);M.lv[O[0]]=8;HX193.forEach((id,i)=>{M.lv[id]=i?1:5;delete S.sk[id]});M.lv[GD182[0]]=22;M.lv[OW147[0]]=30;M.eq=O;return 1})()"""
CHK="""(()=>{const M=ms146();return {alte:[...M.set,...M.gift,...Object.keys(S.sk)].filter(i=>MS146[i]&&!keep194(i)).length,lv:HX193.map(i=>M.lv[i]),owner:[...GD182,...OW147].map(i=>M.lv[i]),haben:HX193.concat(GD182).filter(i=>M.set.includes(i)||M.gift.includes(i)).length,eq:M.eq.length,sicher:Object.keys((M.alt194||{lv:{}}).lv).length}})()"""
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52);A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True)
    b0=B.ev("JSON.stringify([ms146().set,ms146().gift.filter(i=>!/^ms_gp_/.test(i))])")
    for nm,l in(('wenig',[12,7,30]),('mittel',[100,100,60,40,25]),('viel',[100]*12)):
        A.ev(SEED.replace('LVS',json.dumps(l)));r=A.ev(CHK);soll=sum(x-1 for x in l)+7
        ist=sum(r['lv'])-15-4+sum(r['owner'])-(22+30+A.ev('1')*0)
        print(nm,'zu verteilen',soll,r,'Extra bei Owner-Skills',r['owner'])
        if nm!='viel':assert sum(r['lv'])==19+soll and max(r['lv'][1:])-min(r['lv'][1:])<=1 or r['lv'].count(40)>0
        assert r['alte']==0 and r['haben']==18 and r['eq']==10
        A.ev("$('ov').hidden=true;MQ=[];1")
        if nm=='mittel':
            A.pg.wait_for_timeout(5200);A.pg.screenshot(path='/tmp/gfrig/hg_msg.png');A.clean();A.sync();lv=r['lv']
            A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(4000);A.clean();r2=A.ev(CHK);print('nach Neuladen gleich:',r2['lv']==lv,r2['alte']);assert r2['lv']==lv
    print('anderer Spieler unverändert:',B.ev("JSON.stringify([ms146().set,ms146().gift.filter(i=>!/^ms_gp_/.test(i))])")==b0)
    A.ev("S.tab='ayo';S.sub='skills';render();1");A.pg.wait_for_timeout(700);A.pg.screenshot(path='/tmp/gfrig/hg_menu.png')
    A.ev("S.tab='home';render();ownOpen();1");A.pg.wait_for_timeout(500);print('Panel:',A.ev("[$('p178').querySelectorAll('.r').length,$('gs37k').options.length,/60 neue|Starter|Legend/.test($('p178').innerText)]"));A.pg.evaluate("document.getElementById('p178').scrollIntoView()");A.pg.screenshot(path='/tmp/gfrig/hg_panel.png')
    A.ev("act('x178to',HX193[3]);1");print('Schenken wählt vor:',A.ev("$('gs37k').value===HX193[3]"));A.ev("$('ob').hidden=true;1")
    B.ev("CURM=null;MQ.push({mid:999,t:'x',body:'',gift:{skill:HX193[0]},btns:[]});nextM();mailClaim(999);1");B.clean();B.sync();print('Empfänger hat ihn:',B.ev("own178(HX193[0])"))
    print('Stärke 1/9/10/20/30/40:',A.ev("[1,9,10,20,30,40].map(l=>Math.round(cfg146(HX193[0],l).mTot))"),'Göttlich 100:',A.ev("GD182.map(i=>Math.round(cfg146(i,100).mTot))"))
    A.ev("HX193.forEach(i=>S.ms146.lv[i]=20);S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(8000);A.clean();A.ev("window.__iv=setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={}}},40);1");x0=A.ev("GF_3D&&GF_3D.l[1].root.rotation.z")
    for k in A.ev("ms146().eq.filter(i=>HX193.includes(i))"):
        A.ev(f"F.rec=power()*3e5;F.eMax=1e14;F.eHp=1e14;1");n=A.ev(f"S.ms146.uses['{k}']||0");t=time.time()
        for _ in range(8):
            A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev(f"act('ba','{k}')");A.pg.wait_for_timeout(500)
            if A.ev("F.busy"):A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000)
            if A.ev(f"S.ms146.uses['{k}']||0")>n:break
        assert A.ev("!!F"),'Kampf zu Ende';d=A.ev("1e14-F.eHp");print('  Kampf',k,'Schaden %.2g'%d);assert d>0
    A.pg.wait_for_timeout(1200);print('Gegner steht wieder gerade:',A.ev("FT193===null&&Math.abs(GF_3D.l[1].root.rotation.z)<.2"),x0)
    A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(1500);A.clean();A.ev("srvSkills171(true);1");A.sync()
    print('Server',[e for e in db.errs if 'duel' in e[0]],'JS',A.errs[:4],B.errs[:4])

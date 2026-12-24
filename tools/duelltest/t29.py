"""15 halbgöttliche Fähigkeiten im Owner-Panel (v179)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/halbgott193.sql '+ROOT+'/gross190.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True);A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True)
    print('vorher eigene:',A.ev("HX193.filter(own178).length"),'Server kennt alle:',[i for i in A.ev("HX193") if i not in db.q("select gf_duel_skills()")[0][0]]==[])
    A.ev("ownOpen();1");A.pg.wait_for_timeout(500);print('Verschenk-Liste:',A.ev("[...$('gs37k').options].filter(o=>HX193.includes(o.value)).length"))
    print('Panel-Knöpfe:',A.pg.evaluate("()=>[document.querySelectorAll('[data-a=\"h193all\"]').length,document.querySelectorAll('[data-a^=\"x178to:ms_gx_h_\"]').length,document.querySelectorAll('[data-a^=\"x178me:ms_gx_h_\"]').length]"))
    A.pg.evaluate("()=>{const b=document.querySelector('[data-a=\"h193all\"]');b.scrollIntoView({block:'start'});b.dispatchEvent(new MouseEvent('click',{bubbles:true}))}");A.pg.wait_for_timeout(600);A.pg.screenshot(path='/tmp/gfrig/hg_panel.png')
    print('nachher:',A.ev("HX193.filter(own178).length"));A.ev("$('ob').hidden=true;1");A.clean()
    print('Stärke 1/9/10/20/30/40:',A.ev("HX193.slice(0,3).map(i=>[1,9,10,20,30,40].map(l=>Math.round(cfg146(i,l).mTot*10)/10))"),'Göttlich 100:',A.ev("GD182.map(i=>Math.round(cfg146(i,100).mTot))"),'Ultimativ max:',A.ev("(i=>Math.round(cfg146(i,MR146[MS146[i].r].max).mTot))(OX178.find(i=>MS146[i].ru))"))
    print('Gruppe:',A.ev("[...new Set(HX193.map(grp183))]"),'Zufall anderer ohne sie:',B.ev("ms146().set.every(i=>!HX193.includes(i))"))
    A.ev("S.ms146.eq=HX193.slice(0,10);ms146();S.tab='ayo';S.sub='skills';render();1");A.pg.wait_for_timeout(700);A.pg.screenshot(path='/tmp/gfrig/hg_menu.png');print('ausgerüstet:',A.ev("ms146().eq.filter(i=>HX193.includes(i)).length"))
    # Geschenk an anderen Spieler
    A.ev("S.tab='home';render();ownOpen();1");A.pg.wait_for_timeout(400);A.ev("act('x178to',HX193[0]);1");A.pg.wait_for_timeout(500);print('Schenken wählt vor:',A.ev("$('gs37k').value===HX193[0]"));A.ev("$('ob').hidden=true;1")
    B.ev("CURM=null;MQ.push({mid:999,t:'x',body:'',gift:{skill:HX193[0]},btns:[]});nextM();mailClaim(999);1");B.clean();B.sync();print('Empfänger hat ihn:',B.ev("own178(HX193[0])&&!!ms146().lv[HX193[0]]"))
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(6000);A.clean();A.ev("window.__iv=setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={}}},40);1")
    for i in (0,9):
        k=A.ev(f"HX193[{i}]")
        for lv in(1,10,40):
            A.ev(f"F.rec=power()*3000;F.eMax=1e14;F.eHp=1e14;S.ms146.lv['{k}']={lv};1");n=A.ev(f"S.ms146.uses['{k}']||0")
            for _ in range(6):
                A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev(f"act('ba','{k}')");A.pg.wait_for_timeout(600)
                if A.ev("F.busy"):
                    try:A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000)
                    except Exception:print('HÄNGT',A.ev("JSON.stringify({F:!!F,eHp:F&&F.eHp,busy:F&&F.busy,ov:!$('ov').hidden,t:$('ov').innerText.slice(0,120),hp:S.hp,ph:F&&F.phase})"),A.errs[-3:]);A.pg.screenshot(path='/tmp/gfrig/haengt.png');raise SystemExit
                if A.ev(f"S.ms146.uses['{k}']||0")>n:break
            assert A.ev("!!F");print('  Kampf',k,'Level',lv,'Schaden Mio',A.ev("Math.round((1e14-F.eHp)/1e6)"))
    A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(1500);A.clean();A.ev("srvSkills171(true);1");A.sync()
    for x in (0,6):
        k=A.ev(f"HX193[{x}]");i=duel(A,B);A.pg.wait_for_timeout(1200);h=db.q("select b_hp from gf_duels where id=%s",(i,))[0][0];r=A.tap('dzact:sk:'+k);A.pg.wait_for_timeout(4200);print('  Duell',k,r,'Gegner-HP',h,'→',db.q("select b_hp from gf_duels where id=%s",(i,))[0][0]);A.tap('dzquit');A.pg.wait_for_timeout(4500);A.clean();B.ev('dzPoll()');B.pg.wait_for_timeout(4000);B.clean()
    print('Server',[e for e in db.errs if 'duel' in e[0]],'JS',A.errs[:4],B.errs[:4])

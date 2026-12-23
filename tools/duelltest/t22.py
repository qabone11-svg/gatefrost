"""3 göttliche Owner-Fähigkeiten (v172) und neues Skill-Menü"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql');db=DB()
G=['ms_ow_g_blitz','ms_ow_g_schatten','ms_ow_g_mond']
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52);A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True)
    print('Owner hat sie:',A.ev("GD182.every(i=>ms146().gift.includes(i))"))
    B.ev("GD182.forEach(i=>{S.sk[i]=1;S.ms146.gift.push(i)});S.ms146.eq=GD182.concat(S.ms146.eq).slice(0,10);ms146();1");print('anderer Spieler (untergeschoben):',B.ev("[ms146().gift.length,ms146().eq.filter(i=>GD182.includes(i)).length,GD182.some(i=>S.sk[i])]"),'im Panel verschenkbar:',A.ev("(ownOpen(),[...$('gs37k').options].some(o=>GD182.includes(o.value)))"));A.ev("$('ob').hidden=true;1")
    A.ev("act('best183');1");print('Beste 10:',A.ev("ms146().eq.slice(0,3)"));A.sync();B.ev("ms146().eq=ms146().set.slice();1");B.sync()
    A.ev("S.tab='ayo';S.sub='skills';render();S.ms146.eq=S.ms146.eq.slice();act('ms146e',all183(ms146()).find(i=>!ms146().eq.includes(i)));1");A.pg.wait_for_timeout(700);A.pg.screenshot(path='/tmp/gfrig/swap.png');A.ev("act('sw183no');S.tab='home';render();1")
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(8000);A.clean();A.ev("window.__iv=setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0}},40);1")
    for k in G:
        A.ev("F.eMax=1e9;F.eHp=1e9;F.cd={};1")
        for _ in range(6):
            A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev(f"act('ba','{k}')");A.pg.wait_for_timeout(600)
            if A.ev("F.busy"):A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000)
            if A.ev(f"S.ms146.uses['{k}']>0"):break
        print('  Kampf',k,'Einsätze',A.ev(f"S.ms146.uses['{k}']"),'Schaden Mio',A.ev("Math.round((1e9-F.eHp)/1e6)"))
    A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(1500);A.clean();A.ev("srvSkills171(true);1");A.sync()
    for k in G:
        i=duel(A,B);A.pg.wait_for_timeout(1200);r=A.tap('dzact:sk:'+k);A.pg.wait_for_timeout(3200);print('  Duell',k,r,'Gegner-HP',db.q("select b_hp from gf_duels where id=%s",(i,))[0][0],A.take_toasts()[-1:]);A.tap('dzquit');A.pg.wait_for_timeout(4500);A.clean();B.ev('dzPoll()');B.pg.wait_for_timeout(4000);B.clean()
    print('Server',[e for e in db.errs if 'duel' in e[0]],'JS',A.errs[:4],B.errs[:4])

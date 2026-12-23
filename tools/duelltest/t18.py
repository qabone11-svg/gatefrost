"""60 neue Fähigkeiten (Update 178)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52);A.sync()
    B=Game(br,db,'Ahmet',stats=300,lvl=52);B.sync()
    print('Zufall: nie im Set',B.ev("(()=>{let n=0;const s0=S.ms146;for(let i=0;i<300;i++){S.ms146=null;if(ms146().set.some(x=>MS146[x].x178))n++}S.ms146=s0;return n})()"),'| Spieler sieht Panel:',B.ev("(ownOpen(),!!$('p178'))"),'| gibt sich selbst:',B.ev("give178(OX178)"))
    A.ev("ownOpen()");A.pg.wait_for_timeout(500);print('Panel',A.ev("!!$('p178')"),'Auswahl',A.ev("$('gs37k').options.length"))
    A.pg.screenshot(path='/tmp/gfrig/panel0.png')
    A.ev("$('p178').scrollIntoView();1");A.ev("document.querySelectorAll('#p178 details')[0].open=true;1");A.pg.wait_for_timeout(300);A.pg.screenshot(path='/tmp/gfrig/panel.png')
    A.ev("act('x178me','ms_gx_x_tanz')");print('einzeln:',A.ev("[S.ms146.gift.length,own178('ms_gx_x_tanz')]"));A.ev("act('x178all')");print('alle:',A.ev("S.ms146.gift.length"));A.ev("$('ob').hidden=true;1")
    A.ev("S.ms146.eq=[];for(const k of ['tanz','urknall','siegel','koloss','raben','kirsch','portal'])act('ms146e','ms_gx_x_'+k);1");print('ausgerüstet (max 2 ultimative):',A.ev("S.ms146.eq"))
    t=A.ev("(()=>{const t0=performance.now();S.tab='ayo';S.sub='skills';render();return Math.round(performance.now()-t0)})()");A.pg.wait_for_timeout(300);A.ev("(document.querySelector('.x178')||document.body).scrollIntoView();1");A.pg.screenshot(path='/tmp/gfrig/menu.png');print('Menü ms',t)
    A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(2500);A.clean();A.ev("GF_LOAD3D&&GF_LOAD3D()");print('nach Neuladen:',A.ev("[S.ms146.gift.length,S.ms146.eq.length]"))
    # Post an einen Spieler
    B.ev("CURM=null;MQ.push({mid:999,t:'x',body:'',gift:{skill:'ms_gx_x_urknall'},btns:[]});nextM();1");print('Post:',B.ev("$('mb').innerText.slice(0,150)").replace('\n',' / '));B.ev("mailClaim(999)");print('  hat er:',B.ev("ms146().gift"));B.clean()
    # echter Kampf
    A.ev("S.st.vit=9999;S.hp=maxHp();S.mp=maxMp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(8000);A.clean()
    for k in A.ev("S.ms146.eq"):
        A.ev("F.eMax=1e9;F.eHp=1e9;S.mp=maxMp();S.hp=maxHp();1");A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=20000);A.ev(f"act('ba','{k}')");A.pg.wait_for_timeout(3500);print('  Kampf',k,'Schaden',A.ev("Math.round(1e9-F.eHp)"),'Einsätze',A.ev(f"S.ms146.uses['{k}']"),'XP',A.ev(f"S.ms146.xp['{k}']"))
    A.ev("F.eHp=0;endF(true);1");A.pg.wait_for_timeout(1500);A.clean();A.sync()
    # Duell ohne und mit Server-Datei
    for lab in('ohne SQL','mit SQL'):
        if lab=='mit SQL':
            for _ in range(2):r=db.file(ROOT+'/skills178.sql')
            print('SQL',r or 'ok','Skills:',db.q("select count(*) from jsonb_object_keys(gf_duel_skills())")[0][0]);A.ev("SRV171=null;SRVT171=0;srvSkills171(true);1");A.pg.wait_for_timeout(800)
        i=duel(A,B);A.pg.wait_for_timeout(1500);b=A.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:sk:ms_gx_x\"]')].map(b=>b.dataset.a.slice(17))");print(lab,'Knöpfe:',b)
        for k in b[:2]:
            h=db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0];n=len(db.calls);print('  tippt',k,A.tap('dzact:sk:ms_gx_x_'+k));A.pg.wait_for_timeout(2600);B.ev('dzPoll()');B.pg.wait_for_timeout(1200);print('   HP',h,'->',db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0]);A.shot('/tmp/gfrig/d.png')
        A.tap('dzquit');A.pg.wait_for_timeout(4500);A.clean();B.ev('dzPoll()');B.pg.wait_for_timeout(4000);B.clean()
    print('Server-Fehler',[e for e in db.errs if 'duel' in e[0]][-4:],'JS',A.errs[:5],B.errs[:5])

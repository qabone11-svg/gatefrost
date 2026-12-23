"""Einstieg für neue Spieler (v178): Übungskampf mit echten Tipps, göttlicher Skill als Finale, keine Fenster-Flut"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Dummy',flat=True,vrmoff=True)
    A.pg.evaluate("localStorage.clear();localStorage.setItem('gfLang51','de');localStorage.setItem('gfLang','de');localStorage.setItem('gfFlat','1');localStorage.setItem('gfVrm','0')");A.pg.evaluate("window.onbeforeunload=null");A.pg.goto('about:blank')
    A.pg.goto('http://127.0.0.1:%d/Gatefrost7.html'%PORT);A.pg.wait_for_function('window.__GF');A.pg.evaluate("localStorage.clear();localStorage.setItem('gfLang51','de');localStorage.setItem('gfLang','de');localStorage.setItem('gfFlat','1');localStorage.setItem('gfVrm','0')");A.ev("save=()=>{};backup=()=>{};1");A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(2500)
    print('Start: intro',A.ev("S.intro"),'Seite',A.ev("$('ob').hidden"));A.ev("onboard(3);1");A.pg.wait_for_timeout(500);A.pg.fill('#obn','Neuling');A.pg.fill('#obp','4321');A.pg.click('[data-a="obdone"]');A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(2500)
    print('Kampf',A.ev("F.title||F.mon"),'Nummer',A.ev("S.gp184"),'Fenster offen',A.ev("!$('ov').hidden"),'angemeldet',A.ev("S.sbOk"));A.shot('/tmp/gfrig/t0.png')
    seen=[]
    def tip(q):
        r=A.pg.evaluate("q=>{const b=document.querySelector('#acts '+q);if(!b||b.disabled)return null;const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}",q)
        if r:A.pg.touchscreen.tap(*r)
        return bool(r)
    t0=time.time()
    while time.time()-t0<110 and A.ev("!!F"):
        s=A.ev("TR191&&TR191.s")
        if s is None:break
        if s not in seen:seen.append(s);A.pg.wait_for_timeout(500);A.shot('/tmp/gfrig/t%s.png'%(int(s)+1));print('  Schritt',s,A.ev("($('tr191')||{}).innerText"),'Markiert',A.ev("(document.querySelector('.hl191')||{dataset:{}}).dataset.a"))
        if s==0:tip('[data-a="ba:atk"]')
        elif s==1:tip('.skb')
        elif s==2:A.ev("shieldOn57(true);1");A.pg.wait_for_timeout(500)
        elif s==3:A.ev("if(F.hold)shieldOn57(false);1");tip('[data-a="dg140"]')
        elif s==4:tip('[data-a="ba:%s"]'%A.ev("TR191.my"))
        A.pg.wait_for_timeout(350)
    print('Dauer %.0f s'%(time.time()-t0),'fertig',not A.ev("!!F"));A.pg.wait_for_timeout(2500)
    for i in range(9):
        if A.ev("$('ov').hidden"):break
        print('  Fenster',i+1,A.ev("$('mt').textContent"),'|',A.ev("$('mb').innerText.replace(/\\n+/g,' / ').slice(0,150)"));A.pg.screenshot(path=f'/tmp/gfrig/w{i}.png');A.pg.click('#mf button');A.pg.wait_for_timeout(1700)
    A.pg.wait_for_timeout(2500);print('danach Seite',A.ev("S.tab"),'Hinweis',A.ev("($('tut89')||{}).innerText"),'Rundgang',A.ev("!!$('tut50')"),'Schutz',A.ev("S.protLeft"),'Götter-Skill ausgerüstet',A.ev("S.ms146.eq[0]"),'Skills',A.ev("S.ms146.gift.length"));A.pg.screenshot(path='/tmp/gfrig/tend.png');print('JS',A.errs[:5])

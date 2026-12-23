"""Blitz-Aura an/aus und Blitztempo (v174)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql');db=DB()
def fight(A):
    A.ev("$('ob').hidden=true;S.lvl=60;S.aura='show';S.st.int=9000;S.st.vit=9999;S.hp=maxHp();S.mp=maxMp();act('best183');runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(9000);A.clean();A.ev("window.__iv=setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.eMax=1e12;F.eHp=1e12;clearTimeout(F.rtT)}},40);1")
def dur(A,x):
    A.pg.wait_for_function("window.__GF.ev('F&&!F.busy&&!F.ebusy')",timeout=25000);A.ev("F.cd={};1")
    return A.pg.evaluate("x=>new Promise(r=>{const t=performance.now(),g=window.__GF;g.ev(`act('ba','${x}')`);const iv=setInterval(()=>{if(!g.ev('F&&F.busy')||performance.now()-t>15000){clearInterval(iv);r(Math.round(performance.now()-t))}},8)})",x)
with sync_playwright() as p:
    br=launch(p)
    for fl in (False,True):
        A=Game(br,db,'Ayo',owner=True,stats=300,lvl=60,w=852,h=393,flat=fl,vrmoff=fl);A.pg.wait_for_timeout(2500);A.clean();fight(A)
        print('ohne 3D' if fl else 'mit 3D','| Knopf',A.btn('el186'),'an',A.ev("wears185()"));A.pg.screenshot(path=f'/tmp/gfrig/v{int(fl)}an.png')
        X=['atk','ms_ow_g_blitz','ms_ow_g_schatten','ms_ow_g_mond'];R={}
        for on in (True,False):
            if A.ev("wears185()")!=on:A.tap('el186');A.pg.wait_for_timeout(400)
            R[on]=[min(dur(A,x) for _ in range(2)) for x in X]
            print('  Aura','an ' if on else 'aus',dict(zip(X,R[on])),'Tempo danach',A.ev("window.GF_SPD"))
        A.pg.wait_for_timeout(500);A.pg.screenshot(path=f'/tmp/gfrig/v{int(fl)}aus.png');A.tap('el186');A.pg.wait_for_timeout(300);print('  wieder an',A.ev("wears185()"),'| während Aktion umschaltbar',(A.ev("act('ba','atk');1"),A.tap('el186'))[1]);A.pg.wait_for_timeout(2500)
        A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(1500);A.clean();A.ev("S.tab='ayo';S.sub='';render();1");A.pg.wait_for_timeout(700);A.pg.screenshot(path=f'/tmp/gfrig/v{int(fl)}held.png');print('  JS',A.errs[:4]);A.pg.close()
    A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True);B=Game(br,db,'Berta',stats=300,lvl=52,flat=True);B.ev("wear44().own=['a_blitz'];wear44().aura='a_blitz';1");A.pg.wait_for_timeout(4500);B.pg.wait_for_timeout(500)
    for g in(A,B):g.clean();g.ev("$('ob').hidden=true;act('best183');1");g.sync()
    print('Tempo: Owner',A.ev("spd186()"),'andere',B.ev("spd186()"));i=duel(A,B);A.pg.wait_for_timeout(1200);print('Duell-Knopf',A.btn('el186'));r=A.tap('dzact:sk:ms_ow_g_blitz');A.pg.wait_for_timeout(2500);print('Duell',r,db.q("select b_hp from gf_duels where id=%s",(i,))[0][0],'Tempo danach',A.ev("window.GF_SPD"));A.shot('/tmp/gfrig/vduel.png');A.tap('el186');A.pg.wait_for_timeout(300);print('aus im Duell',A.ev("wears185()"),'JS',A.errs[:3],B.errs[:3],'Server',[e for e in db.errs if 'duel' in e[0]])

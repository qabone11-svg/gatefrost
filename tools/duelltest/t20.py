"""Neue Spieler bekommen 5 Skills aus dem Owner-Panel (v170)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills178.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True);B.sync();print('bestehender Spieler:',B.ev("[ms146().set.length,ms146().gift.length]"))
    for nm in('Neuer1','Neuer2'):
        N=Game(br,db,'Tmp',flat=True);N.ev("localStorage.removeItem(KEY);localStorage.removeItem(BAK);S=def();onboard(0);1");N.pg.wait_for_timeout(300)
        # durch die Schritte bis zum Namensfeld
        for _ in range(6):
            if N.ev("!!$('obn')"):break
            N.ev(f"onboard({_+1});1");N.pg.wait_for_timeout(200)
        N.ev(f"$('obn').value='{nm}';$('obp').value='4821';OB.vil=OB.vil||'Dorf {nm}';1");N.name=nm;N.ev("obFinish()");N.pg.wait_for_timeout(1500)
        print(nm,'angemeldet:',N.ev("[S.name,S.intro,S.sbOk]"),'Standard',N.ev("S.ms146.set.length"),'Bonus',N.ev("S.ms146.gift.map(i=>MS146[i].names[0]+' ('+MS146[i].R.n+')')"),'ausgerüstet',N.ev("S.ms146.eq.length"))
        t=N.ev("(CURM?CURM.t:'')+' | '+MQ.map(m=>m.t).join(', ')")
        N.ev("nextM();1");N.pg.wait_for_timeout(400);N.pg.screenshot(path='/tmp/gfrig/neu.png');print('  Fenster:',t);g=N.ev("S.ms146.gift.join()");N.clean();N.sync()
        N.ev("act('ms146e',S.ms146.eq[0]);act('ms146e',S.ms146.gift[0]);save();1");N.pg.reload();N.pg.wait_for_function('window.__GF');N.pg.wait_for_timeout(1500);N.clean();print('  nach Neuladen gleich:',N.ev("S.ms146.gift.join()")==g,'getauscht',N.ev("S.ms146.eq.includes(S.ms146.gift[0])"))
        # Einloggen mit bestehendem Konto gibt nichts dazu
        N.ev("S=def();1");N.ev(f"sbLoad('{nm}','4821')");N.pg.wait_for_timeout(1000);print('  neu eingeloggt:',N.ev("S.ms146.gift.length"),N.errs[:3])
    print('Verteilung (300x): max ultimativ',N.ev("(()=>{const s0=JSON.stringify(S);let mx=0,mn=9,all=new Set();for(let i=0;i<300;i++){S.x5=0;S.ms146=null;S.sk={};const L=start180();mx=Math.max(mx,L.filter(x=>MS146[x].ru).length);mn=Math.min(mn,L.length);L.forEach(x=>all.add(x))}S=JSON.parse(s0);save();return [mx,'immer '+mn,'verschiedene '+all.size]})()"))
    N.ev("ms146().eq=ms146().eq.slice(1);act('ms146e',S.ms146.gift.find(i=>!MS146[i].ru));save();1");N.sync();B.sync();B.take_toasts()
    try:i=duel(B,N)
    except AssertionError:print('Einladung:',B.take_toasts(),db.q('select id,a,b,status from gf_duels'),N.ev('[S.name,S.pin,S.sbOk,dzOk(),JSON.stringify(DZROWS)]'));raise
    N.pg.wait_for_timeout(1000);k=N.ev("'dzact:sk:'+S.ms146.gift.find(i=>!MS146[i].ru)");print('Bonus-Skill im Duell:',k,N.tap(k));N.pg.wait_for_timeout(2500);print(db.q("select a_hp,b_hp from gf_duels where id=%s",(i,)),[e for e in db.errs if 'duel' in e[0]])

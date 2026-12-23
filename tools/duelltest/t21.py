"""5 Starter-Fähigkeiten (Update 181)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills181.sql');db=DB()
def info(g):return g.ev("[S.ms146.set.length,S.ms146.gift.map(i=>MS146[i].names[0]),S.ms146.eq.length]")
with sync_playwright() as p:
    br=launch(p)
    H=Game(br,db,'Heute',stats=60,lvl=12,flat=True);H.ev("S.joined=AB181+3600e3;save();1");H.pg.wait_for_timeout(2500);print('heute angemeldet:',info(H),'| Fenster',H.ev("(CURM&&CURM.t)"));H.pg.screenshot(path='/tmp/gfrig/start.png');H.clean()
    V=Game(br,db,'Alt',stats=60,lvl=12,flat=True);V.ev("S.joined=AB181-3600e3;save();1");V.pg.wait_for_timeout(2500);print('vorher angemeldet:',info(V))
    N=Game(br,db,'Tmp',flat=True);N.ev("localStorage.removeItem(KEY);localStorage.removeItem(BAK);S=def();OB=null;onboard(3);1");N.pg.wait_for_timeout(300)
    N.ev("$('obn').value='Neuling';$('obp').value='4821';1");N.name='Neuling';N.ev("obFinish()");N.pg.wait_for_timeout(4000);print('neue Anmeldung:',N.ev("[S.name,S.sbOk]"),info(N),'| Fenster',N.ev("(CURM&&CURM.t)+' | '+MQ.map(m=>m.t).join(', ')"));N.clean()
    N.pg.reload();N.pg.wait_for_function('window.__GF');N.pg.wait_for_timeout(3500);print('  nach Neuladen nur einmal:',info(N));N.clean()
    H.ev("const M0=ms146();M0.eq=ST181.concat(M0.set.slice(0,5));save();1");H.sync();V.sync()
    i=duel(V,H);H.pg.wait_for_timeout(1500);b=H.ev("[...document.querySelectorAll('#acts .skb')].map(b=>b.dataset.a.slice(9))");print('Duell-Knöpfe',len(b),[x for x in ('samurai','tiger','hammer','glocke','faust') if 'ms_gx_x_'+x in b])
    for k in('samurai','hammer'):
        h=db.q("select a_hp from gf_duels where id=%s",(i,))[0][0];r=H.tap('dzact:sk:ms_gx_x_'+k);H.pg.wait_for_timeout(3000);print('  ',k,r,'Gegner-HP',h,'->',db.q("select a_hp from gf_duels where id=%s",(i,))[0][0],H.take_toasts()[-1:])
    print('Server',[e for e in db.errs if 'duel' in e[0]],'JS',H.errs[:3],V.errs[:3],N.errs[:3])

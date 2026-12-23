"""Versionen: (1) Gegner mit alter Version -> klarer Hinweis. (2) Neue Version erscheint kurz vor dem Annehmen -> erst Update, dann Duell."""
from rig2 import *
mkdb(SQL_ALL+' arena170.sql arena171.sql');db=DB()
def toasts(g):return [t for t in g.take_toasts() if 'Grafik' not in t and 'Tipp' not in t]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=60,lvl=20);B=Game(br,db,'Ahmet',stats=60,lvl=20,page=old_page(*OLD['v163']))
    A.sync();B.sync();did=duel(A,B);A.pg.wait_for_timeout(2500)
    print('(1) A=%s gegen B=%s | A sieht Gegner-Version: %s'%(A.ev("GF_VER"),B.ev("GF_VER"),A.ev("DZ.ov173")))
    print('    A Toasts:',toasts(A));print('    A Log:',A.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    A.shot('h1.png')
    B.ev("(async()=>{const r=await dzRpc('gf_duel_leave',{p_name:S.name,p_pin:S.pin,p_id:DZ.id});dzSync(dzRow(r))})()");A.ev("dzPoll()");A.pg.wait_for_timeout(5000);B.pg.wait_for_timeout(500)
    print('    Duell beendet: A DZ',A.ev("!!DZ"),'B DZ',B.ev("!!DZ"))
    B.pg.context.close()
    # (2) Ahmet mit aktueller Version; kurz vor dem Annehmen gibt es eine neuere
    B=Game(br,db,'Ahmet',stats=60,lvl=20);B.sync();A.clean();B.clean()
    A.ev("dzDo('dzinv',encodeURIComponent('Ahmet'))");A.pg.wait_for_timeout(1200);B.ev("dzPoll()");B.pg.wait_for_timeout(800)
    i=B.ev("(DZROWS.find(r=>r.status==='invited')||{}).id");print('(2) Einladung',i,'| B Version vorher',B.ev("GF_VER"),'| Dialog offen:',B.ev("!$('ov').hidden&&!!CURM&&CURM.t"))
    B.newv=165;B.ev(f"act('dzacc','{i}')");B.pg.wait_for_timeout(600);print('    direkt nach Tipp auf Annehmen: DZ',B.ev("!!DZ"),'| Toasts',toasts(B))
    B.pg.wait_for_timeout(4000);B.pg.wait_for_function('window.__GF',timeout=20000);B.pg.wait_for_timeout(2500)
    print('    nach Neuladen: Version',B.ev("GF_VER"),'| Neuladen gezählt',getattr(B,'reloads',0),'| DZ',B.ev("!!DZ"))
    B.ev("dzPoll()");B.pg.wait_for_timeout(1500);print('    Einladung wieder da:',B.ev("(DZROWS.find(r=>r.status==='invited')||{}).id"),'| Dialog:',B.ev("!$('ov').hidden&&!!CURM&&CURM.t"))
    B.ev(f"act('dzacc','{i}')");B.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=20000);A.ev("dzPoll()");A.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=20000)
    A.pg.wait_for_timeout(4500);print('    Duell läuft: A',A.ev("live171on()"),'B',B.ev("live171on()"),'| A sieht Gegner-Version',A.ev("DZ.ov173"),'| B sieht',B.ev("DZ.ov173"))
    print('    A Log:',A.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    print('Fehler:',[e for e in db.errs if 'duel' in e[0]][:5],'| JS A:',A.errs[:3],'B:',B.errs[:3])

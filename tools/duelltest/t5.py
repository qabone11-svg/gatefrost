from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
def acts(n0,who='Ayo'):return [c[2].get('p_act') or c[1] for c in db.calls[n0:] if c[1].startswith('gf_duel_a') and c[2].get('p_name')==who]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300);A.sync()
    look=A.ev("JSON.parse(JSON.stringify(ayoLook()))");kk=A.ev("power()");bot=Bot(db,'Ahmet',kk=kk,look=look);did=duel_bot(A,bot)
    # Hochformat
    A.ev("act('ls141')");A.pg.wait_for_timeout(1200);n0=len(db.calls);print('hoch: tap',A.tap('dzact:atk'));A.pg.wait_for_timeout(300);A.shot('h1.png',rot=False);A.pg.wait_for_timeout(900)
    sk=A.btn('dzact:sk:');print('hoch: skill tap',A.tap(sk[3]));bot.act(did,'atk');A.ev('dzPoll()');A.pg.wait_for_timeout(700);A.shot('h2.png',rot=False);A.pg.wait_for_timeout(900);print('hochformat ->',acts(n0),'| ls141:',A.ev("$('bt').classList.contains('ls141')"))
    A.ev("act('ls141')");A.pg.wait_for_timeout(500)
    # aufgeben
    A.tap('dzquit');A.pg.wait_for_timeout(4500);print('aufgegeben:',db.q("select status,winner from gf_duels where id=%s",(did,))[0],'DZ',A.ev("!!DZ"));A.clean()
    # altes 2D (3D aus): alter Ablauf muss weiter gehen
    A.ev("localStorage.gfFlat='1';1");did=duel_bot(A,bot);print('2D: live',A.ev("live171on()"),'gf3',A.ev("$('arena').classList.contains('gf3')"));n0=len(db.calls);print(' tap',A.tap('dzact:atk'));A.pg.wait_for_timeout(1800);A.shot('h3.png');print(' 2D ->',acts(n0),db.q("select b_hp from gf_duels where id=%s",(did,))[0])
    A.tap('dzquit');A.pg.wait_for_timeout(4500);A.clean();A.ev("localStorage.gfFlat='0';1")
    print('Fehler:',[e for e in db.errs if 'duel' in e[0]],'| Toasts:',[t for t in A.take_toasts() if 'Grafik' not in t and 'Tipp' not in t and 'Heraus' not in t],'| JS:',A.errs[:6])

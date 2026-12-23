from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
def acts(n0,who='Ayo'):return [c[2].get('p_act') or c[1] for c in db.calls[n0:] if c[1].startswith('gf_duel_a') and c[2].get('p_name')==who]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300);A.sync()
    kk=A.ev("power()");bot=Bot(db,'Ahmet',kk=kk);did=duel_bot(A,bot)
    st=lambda:db.q("select a_hp,b_hp,a_mp,b_mp,jsonb_array_length(log),status,winner from gf_duels where id=%s",(did,))[0]
    # nur „Berühren“ (pointerdown) reicht für einen Angriff
    n0=len(db.calls);A.pg.evaluate("()=>{const b=document.querySelector('#acts [data-a=\"dzact:atk\"]');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:5}))}");A.pg.wait_for_timeout(900);print('nur pointerdown ->',acts(n0))
    # Aura an/aus
    n0=len(db.calls);A.tap('dzaura');A.pg.wait_for_timeout(1500);print('aura ->',acts(n0),db.q("select a_aura from gf_duels where id=%s",(did,))[0]);A.shot('g1.png');A.tap('dzaura');A.pg.wait_for_timeout(900)
    # Absolute Sovereignty
    n0=len(db.calls);A.tap('as88');A.pg.wait_for_timeout(1500);A.shot('g2.png');A.pg.wait_for_timeout(3200);print('AS ->',[c[2].get('p_ph') for c in db.calls[n0:] if c[1]=='gf_duel_as'],st());A.shot('g3.png')
    # Hochformat
    A.ev("act('ls141')");A.pg.wait_for_timeout(1200);A.shot('g4.png',rot=False);n0=len(db.calls);A.tap('dzact:atk');A.pg.wait_for_timeout(1200);print('hochformat atk ->',acts(n0),'| knopf-layout ok:',A.ev("!$('bt').classList.contains('ls141')"));A.ev("act('ls141')");A.pg.wait_for_timeout(600)
    # Sieg: bis der Gegner fällt
    db.q("update gf_duels set b_hp=60 where id=%s",(did,));A.tap('dzact:atk');A.pg.wait_for_timeout(700);A.shot('g5.png');A.pg.wait_for_timeout(900);A.shot('g6.png');A.pg.wait_for_timeout(3500)
    print('ende:',st(),'| DZ',A.ev("!!DZ+' LV '+!!LV171+' bt '+$('bt').hidden+' cls '+$('bt').className+' pvp '+JSON.stringify(S.pvp)"),'| popup:',A.ev("$('ov').hidden?'-':$('ov').innerText.slice(0,60).replace(/\\n/g,' ')"))
    A.clean()
    # zweites Duell: Niederlage
    did=duel_bot(A,bot);print('2. duell live',A.ev("live171on()"));db.q("update gf_duels set a_hp=40 where id=%s",(did,));bot.act(did,'atk');A.pg.wait_for_timeout(1500);A.shot('g7.png');A.pg.wait_for_timeout(4000)
    print('ende2:',st(),'| DZ',A.ev("!!DZ+' pvp '+JSON.stringify(S.pvp)"),'| popup:',A.ev("$('ov').hidden?'-':$('ov').innerText.slice(0,60).replace(/\\n/g,' ')"))
    print('Fehler:',[e for e in db.errs if 'duel' in e[0]],'| Toasts:',[t for t in A.take_toasts() if 'Grafik' not in t and 'Tipp' not in t and 'Heraus' not in t],'| JS:',A.errs[:6])

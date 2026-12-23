"""Aura-Druck sichtbar (beide Seiten) + Duell ohne 3D im Querformat + Schild-Wächter."""
from rig2 import *
mkdb(SQL_ALL+' arena170.sql arena171.sql');db=DB()
def btns(g):return g.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:\"]')].map(b=>b.dataset.a.replace('dzact:','')+(b.disabled?'(aus)':''))")
def toasts(g):return [t for t in g.take_toasts() if 'Grafik' not in t and 'Tipp' not in t]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300);B=Game(br,db,'Ahmet',stats=40,lvl=14,flat=True)
    db.q("create or replace function public.gf_owner_check(p_secret text) returns boolean language sql as $$ select true $$") if not db.q("select 1 from pg_proc where proname='gf_owner_check'") else None
    A.sync();B.sync();did=duel(A,B);e0=len(db.errs)
    print('live A/B',A.ev("live171on()"),B.ev("live171on()"),'| 3D A/B',A.ev("is3d171()"),B.ev("is3d171()"),'| Gegner-Version bei A/B:',A.ev("DZ.ov173"),B.ev("DZ.ov173"))
    B.shot('g1.png')
    r=B.tap('dzact:atk');B.pg.wait_for_timeout(350);B.shot('g2.png');B.pg.wait_for_timeout(900)
    sk=[x for x in btns(B) if x.startswith('sk:') and '(aus)' not in x][0];B.tap('dzact:'+sk);B.pg.wait_for_timeout(500);B.shot('g3.png');A.pg.wait_for_timeout(1200)
    A.tap('dzact:atk');B.ev("dzPoll()");B.pg.wait_for_timeout(700);B.shot('g4.png');B.pg.wait_for_timeout(900)
    print('A Aura-Knopf:',A.btn('dzaura'))
    A.tap('dzaura');A.pg.wait_for_timeout(1600);B.ev("dzPoll()");B.pg.wait_for_timeout(1300)
    print('Aura an -> B gelähmt:',B.ev("dzFrozen4(DZ.r,dzSide(DZ.r))"),'| B Anzeige:',B.ev("$('dzfx')&&$('dzfx').innerText"),'| A Anzeige:',A.ev("$('dzfx')&&$('dzfx').innerText"))
    print('  B Toasts:',toasts(B),'| B Knöpfe:',btns(B)[:3]);B.shot('g5.png');A.shot('g6.png')
    print('  B Log:',B.ev("$('blog').innerText.replace(/\\n+/g,' / ')"));print('  A Log:',A.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    A.tap('dzaura');A.pg.wait_for_timeout(1600);B.ev("dzPoll()");B.pg.wait_for_timeout(1300)
    print('Aura aus -> B gelähmt:',B.ev("dzFrozen4(DZ.r,dzSide(DZ.r))"),'| B Anzeige:',repr(B.ev("$('dzfx')&&$('dzfx').innerText")),'| B Knöpfe:',btns(B)[:3],'| B Log:',B.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    # Schild bleibt hängen (Finger-Loslassen ging verloren) -> löst sich von selbst
    B.ev("dzShield58(true);1");B.pg.wait_for_timeout(300);h1=B.ev("DZ.hold");B.pg.wait_for_timeout(1300);print('Schild hängt:',h1,'-> nach 1,3 s:',B.ev("DZ.hold"),'| Angriff danach:',B.tap('dzact:atk'))
    B.pg.wait_for_timeout(900)
    print('Server-Fehler:',[e for e in db.errs[e0:] if 'duel' in e[0]],'| JS A:',A.errs[:3],'B:',B.errs[:3])

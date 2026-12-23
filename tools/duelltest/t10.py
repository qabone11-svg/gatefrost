"""Realistisches Duell: starker Owner (Ayo) gegen schwächeren Spieler (Ahmet) mit Geschenk-Skills.
   Aufruf: t10.py <server: voll|ohne|kaputt> [ahmet=v162|v163|neu] [flat]"""
import sys
from rig2 import *
srv=sys.argv[1] if len(sys.argv)>1 else 'voll';av=sys.argv[2] if len(sys.argv)>2 else 'neu';flat='flat' in sys.argv
base=SQL_ALL.replace(' owner147.sql gift154.sql','')
mkdb({'voll':SQL_ALL+' arena170.sql arena171.sql','ohne':base+' arena170.sql','alt':SQL_ALL+' arena170.sql'}[srv]);db=DB()
pg={'neu':None,'v162':old_page(*OLD['v162']),'v163':old_page(*OLD['v163'])}[av]
def btns(g):return g.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:\"]')].map(b=>b.dataset.a.replace('dzact:','')+(b.disabled?'(aus)':''))")
def acts(n0,who):return [(c[2].get('p_act') or c[1]) for c in db.calls[n0:] if c[1].startswith('gf_duel_a') and c[2].get('p_name')==who]
def errs(n0):return [e for e in db.errs[n0:] if 'duel' in e[0]]
def toasts(g):return [t for t in g.take_toasts() if 'Grafik' not in t and 'Tipp' not in t]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300);B=Game(br,db,'Ahmet',stats=40,lvl=14,page=pg,flat=flat)
    # Ahmet: 3 Geschenk-Skills vom Owner bekommen und ausgerüstet
    print('Ahmet gift:',B.ev("(()=>{const M=ms146();const g=['ms_gx_zeit_stopp','ms_gx_feuer_lava','ms_gx_licht_hymne'];M.gift=M.gift||[];g.forEach(x=>{if(!M.gift.includes(x))M.gift.push(x);S.sk[x]=1;M.lv[x]=3});M.eq=[...g,...M.set.slice(0,4)];save();return ms146().eq.join(',')})()"))
    print('Ayo eq:',A.ev("load81().join(',')"));A.sync();B.sync()
    did=duel(A,B);n0=len(db.calls);e0=len(db.errs)
    print('VER A/B',A.ev("GF_VER"),B.ev("GF_VER"),'| live',A.ev("typeof live171on==='function'&&live171on()"),B.ev("typeof live171on==='function'&&live171on()"),'| kk',db.q("select a,a_kk,b,b_kk from gf_duels where id=%s",(did,))[0])
    print('A Knöpfe:',btns(A));print('B Knöpfe:',btns(B));A.pg.wait_for_timeout(1500);print('A Toasts:',toasts(A));print('B Toasts:',toasts(B))
    A.shot('u1.png');B.shot('u2.png')
    # Ahmet tippt nacheinander jeden seiner Skills an
    for a in [x for x in btns(B) if x.startswith('sk:')]:
        a=a.replace('(aus)','');r=B.tap('dzact:'+a);B.pg.wait_for_timeout(1500);print('  B tippt',a,'->',r,'| gesendet',acts(n0,'Ahmet')[-1:] ,'| Fehler',errs(e0)[-1:],'| Toast',toasts(B));e0=len(db.errs)
    print('B Knöpfe danach:',btns(B));B.shot('u3.png');A.shot('u4.png')
    print('B log:',B.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    print('A log:',A.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    # Ayo schaltet die Aura ein
    if A.btn('dzaura'):
        A.tap('dzaura');A.pg.wait_for_timeout(1500);B.ev("dzPoll()");B.pg.wait_for_timeout(1200)
        print('Aura an -> B Knöpfe:',btns(B),'| frozen',B.ev("dzFrozen4(DZ.r,dzSide(DZ.r))"));r=B.tap('dzact:atk');B.pg.wait_for_timeout(900);print('  B Angriff ->',r,'| Toast',toasts(B),'| Fehler',errs(e0));B.shot('u5.png')
        A.tap('dzaura');A.pg.wait_for_timeout(1500);B.ev("dzPoll()");B.pg.wait_for_timeout(1200);print('Aura aus -> B Knöpfe:',btns(B))
    print(db.q("select a_hp,b_hp,a_mp,b_mp,status from gf_duels where id=%s",(did,))[0])
    print('alle Fehler:',[e for e in db.errs if 'duel' in e[0]][:8],'| JS A:',A.errs[:3],'B:',B.errs[:3])

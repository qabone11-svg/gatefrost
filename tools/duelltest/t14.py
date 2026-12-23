"""Betäubung: Knöpfe gesperrt, danach frei; meint der Server 'noch betäubt', wird die Aktion von selbst nachgeholt. Dazu: Skill fehlt im Online-Spielstand -> wird selbst gesichert und nachgeholt."""
from rig2 import *
mkdb(SQL_ALL+' arena170.sql arena171.sql');db=DB()
def acts(n0,who='Ayo'):return [c[2].get('p_act') for c in db.calls[n0:] if c[1]=='gf_duel_act' and c[2].get('p_name')==who]
def toasts(g):return [t for t in g.take_toasts() if 'Grafik' not in t and 'Tipp' not in t and 'alte Version' not in t]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300);A.sync()
    kk=A.ev("power()");look=A.ev("JSON.parse(JSON.stringify(ayoLook()))");look['mhp']=2600
    bot=Bot(db,'Ahmet',look=look,kk=kk);did=duel_bot(A,bot);toasts(A)
    st=lambda:db.q("select a_hp,b_hp,jsonb_array_length(log),status from gf_duels where id=%s",(did,))[0]
    # 1) Betäubung
    print('1) bot stun:',bot.act(did,'sk:ms_eis_kerker'),db.q("select log->-1->>'stun' from gf_duels where id=%s",(did,))[0][0])
    for i in range(30):
        if A.ev("DZ.stu>Date.now()"):break
        A.pg.wait_for_timeout(100)
    print('   nach %d ms erkannt | Rest ms:'%(i*100),A.ev("Math.round(DZ.stu-Date.now())"),'| Angriff gesperrt:',A.btn('dzact:atk')[2],'| Anzeige:',A.ev("$('dzfx').textContent"))
    # Client glaubt, die Betäubung sei vorbei, der Server noch nicht -> Aktion wird von selbst nachgeholt
    n0=len(db.calls);e0=len(db.errs);A.ev("DZ.stu=0;dzBars();1");print('   Tipp trotz Server-Betäubung:',A.tap('dzact:atk'));A.pg.wait_for_timeout(2600)
    print('   gesendet:',acts(n0),'| Server-Fehler:',[e[1] for e in db.errs[e0:]],'| Toasts:',toasts(A),'|',st())
    A.pg.wait_for_timeout(600);print('   danach Angriff frei:',not A.btn('dzact:atk')[2])
    # 2) Skill fehlt im Online-Spielstand (z. B. gerade erst bekommen, noch nicht gesichert)
    sk=A.ev("eqd146().find(i=>MS146[i]&&i.indexOf('ms_ow_')<0)");db.q("update gf_players set data=(data::jsonb #- %s)::text where name_key='ayo'",('{sk,%s}'%sk,))
    print('2) Skill',sk,'online entfernt -> hat Server ihn?',db.q("select public.gf_duel_has_skill('Ayo','1234',%s)",(sk,))[0][0])
    n0=len(db.calls);e0=len(db.errs);print('   Tipp:',A.tap('dzact:sk:'+sk));A.pg.wait_for_timeout(4500)
    print('   gesendet:',acts(n0),'| Server-Fehler:',[e[1] for e in db.errs[e0:]],'| Toasts:',toasts(A),'| hat Server ihn jetzt?',db.q("select public.gf_duel_has_skill('Ayo','1234',%s)",(sk,))[0][0],'|',st())
    print('JS:',A.errs[:3])

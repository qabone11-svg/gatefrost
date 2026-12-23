from rig2 import *
mkdb();db=DB()
def acts(n0,who='Ayo'):return [c[2].get('p_act') for c in db.calls[n0:] if c[1]=='gf_duel_act' and c[2].get('p_name')==who]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300)
    A.ev("S.sk['ms_gx_licht_regenbogen']=1;S.sk['ms_gx_zeit_klinge']=1;const M=ms146();M.eq=M.eq.slice(0,5).concat(['ms_gx_licht_regenbogen','ms_gx_zeit_klinge']);save();1");A.sync()
    kk=A.ev("power()");look=A.ev("JSON.parse(JSON.stringify(ayoLook()))");look['look']={'sex':'f','art':'art'};look['mhp']=2600;look['ms']={'ms_feuer_meteor':30,'ms_eis_kerker':20}
    bot=Bot(db,'Ahmet',look=look,kk=kk);did=duel_bot(A,bot)
    st=lambda:db.q("select a_hp,b_hp,a_mp,b_mp,jsonb_array_length(log),status from gf_duels where id=%s",(did,))[0]
    # A) Doppel-Tipp ganz schnell: der zweite wird gemerkt und nachgeholt
    n0=len(db.calls);A.tap('dzact:atk');A.pg.wait_for_timeout(120);A.tap('dzact:atk');A.pg.wait_for_timeout(1900);print('A doppel-tipp ->',acts(n0),st())
    # B) Betäubung durch Gegner-Skill: Knöpfe gesperrt, danach von selbst wieder frei
    print('B bot stun:',bot.act(did,'sk:ms_eis_kerker'));A.ev("dzPoll()");A.pg.wait_for_timeout(450)
    print('  stu ms:',A.ev("Math.round(DZ.stu-Date.now())"),'atk gesperrt:',A.btn('dzact:atk')[2],'|',A.ev("$('dzfx').textContent"));A.shot('e1.png')
    A.pg.wait_for_timeout(1500);print('  danach gesperrt:',A.btn('dzact:atk')[2],st())
    # C) Mein Schild halten, Gegner greift an -> geblockt
    b=A.btn('dzhold');A.pg.mouse.move(b[0],b[1]);A.pg.mouse.down();A.pg.wait_for_timeout(500);h0=st()[0];print('C bot atk:',bot.act(did,'atk'));A.ev("dzPoll()");A.pg.wait_for_timeout(700);A.shot('e2.png')
    A.pg.mouse.up();A.pg.wait_for_timeout(400);print('  hp vorher/nachher',h0,st()[0],'log:',db.q("select log->-1 from gf_duels where id=%s",(did,))[0][0])
    # D) Schild des Gegners sichtbar
    bot.act(did,'blk_on');A.ev("dzPoll()");A.pg.wait_for_timeout(900);A.shot('e3.png');print('D gegner blockt:',A.ev("oppBlk171()+' gv '+FG171[1].gv.toFixed(2)"))
    n0=len(db.calls);A.tap('dzact:atk');A.pg.wait_for_timeout(1300);print('  mein Angriff auf Schild:',db.q("select log->-1 from gf_duels where id=%s",(did,))[0][0]);bot.act(did,'blk_off')
    # E) Skill mit zu wenig MP ist gesperrt; Kosten stimmen mit dem Server
    db.q("update gf_duels set a_mp=15 where id=%s",(did,));A.ev("dzPoll()");A.pg.wait_for_timeout(600)
    print('E bei 15 MP frei:',A.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:sk:\"]')].filter(b=>!b.disabled).map(b=>b.dataset.a.slice(9)+':'+PVP10[b.dataset.a.slice(9)].c).join(' ')"))
    db.q("update gf_duels set a_mp=100 where id=%s",(did,));A.ev("dzPoll()");A.pg.wait_for_timeout(600)
    # F) Ausweichen: ich weiche aus, Gegner trifft nicht
    A.tap('dzdg');A.pg.wait_for_timeout(350);h0=st()[0];print('F bot atk:',bot.act(did,'atk'));A.ev("dzPoll()");A.pg.wait_for_timeout(500);A.shot('e4.png');print('  hp',h0,st()[0])
    # G) Gegner-Skill mit Effekt + mein Skill gleichzeitig
    A.pg.wait_for_timeout(1200);sk=A.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:sk:\"]')].filter(b=>!b.disabled).map(b=>b.dataset.a)")
    bot.act(did,'sk:ms_feuer_meteor');A.ev("dzPoll()");A.tap(sk[-2]);A.pg.wait_for_timeout(500);A.shot('e5.png');A.pg.wait_for_timeout(700);A.shot('e6.png');A.pg.wait_for_timeout(1500)
    print('G',st(),'| log:',A.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    print('Server-Fehler Duell:',[e for e in db.errs if 'duel' in e[0]]);print('Toasts:',[t for t in A.take_toasts() if 'Grafik' not in t and 'Tipp' not in t]);print('JS:',A.errs[:6])
    print('anzeige',A.ev("$('pht').textContent+' | '+$('eht').textContent+' | opt '+LV171.opt.length+' | fps '+window.GF_IDLEFPS"))

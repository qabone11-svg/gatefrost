from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
def acts(n0,who):return [c[2].get('p_act') or c[1] for c in db.calls[n0:] if c[1].startswith('gf_duel_a') and c[2].get('p_name')==who]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300);B=Game(br,db,'Ahmet',stats=300,lvl=40)
    B.ev("S.look={sex:'f',art:'art'};const M=ms146();M.lv[M.eq[3]]=60;save();1");A.sync();B.sync()
    did=duel(A,B);print('live A/B',A.ev("live171on()"),B.ev("live171on()"),'| B sieht Skin von A:',B.ev("JSON.stringify(SKN171[1]&&{w:SKN171[1].w,ms:Object.keys(SKN171[1].ms||{}).length})"))
    n0=len(db.calls)
    # Ayo setzt einen Skill ein -> Bild bei Ahmet
    skA=A.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:sk:\"]')].map(b=>b.dataset.a)");print('A tap',A.tap(skA[1]));B.ev("dzPoll()");B.pg.wait_for_timeout(900);B.shot('q1.png');A.shot('q2.png')
    A.pg.wait_for_timeout(800)
    # Ahmet setzt seinen Level-60-Skill ein -> Bild bei Ayo
    skB=B.ev("'dzact:sk:'+ms146().eq[3]");print('B tap',B.tap(skB));A.ev("dzPoll()");A.pg.wait_for_timeout(900);A.shot('q3.png');B.shot('q4.png');A.pg.wait_for_timeout(800)
    # beide greifen gleichzeitig an
    A.tap('dzact:atk');B.tap('dzact:atk');A.pg.wait_for_timeout(250);A.shot('q5.png');A.pg.wait_for_timeout(1500)
    print('gesendet A',acts(n0,'Ayo'),'B',acts(n0,'Ahmet'));print(db.q("select a_hp,b_hp,a_mp,b_mp,jsonb_array_length(log),status from gf_duels where id=%s",(did,))[0])
    print('A log:',A.ev("$('blog').innerText.replace(/\\n+/g,' / ')"));print('B log:',B.ev("$('blog').innerText.replace(/\\n+/g,' / ')"))
    print('Fehler:',[e for e in db.errs if 'duel' in e[0]],'| JS A:',A.errs[:4],'B:',B.errs[:4],'| Toasts B:',[t for t in B.take_toasts() if 'Grafik' not in t and 'Tipp' not in t])

from rig2 import *
mkdb();db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=3000)
    A.ev("S.sk['ms_gx_licht_regenbogen']=1;S.sk['ms_gx_zeit_klinge']=1;const M=ms146();M.eq=M.eq.slice(0,5).concat(['ms_gx_licht_regenbogen','ms_gx_zeit_klinge']);M.lv[M.eq[0]]=30;save();1");A.sync()
    look=A.ev("JSON.parse(JSON.stringify(ayoLook()))");look['look']={'sex':'f','art':'art'};look['mhp']=900;look['ms']={'ms_feuer_meteor':30,'ms_eis_kerker':20}
    bot=Bot(db,'Ahmet',look=look,kk=20000);did=duel_bot(A,bot)
    print('live',A.ev("live171on()+' srv:'+!!SRV171+' miss:'+Object.keys(MISS171).length"))
    print('kosten',A.ev("['ms_ow_eis_gatefrost','ms_gx_zeit_klinge',ms146().eq[0],'frost'].map(i=>i+':'+PVP10[i].c).join(' ')"))
    n0=len(db.calls)
    # 1) Angriff: Bild sofort nach dem Tipp (Schwung muss schon laufen), dann Treffer
    A.tap('dzact:atk');A.pg.wait_for_timeout(200);A.shot('c1.png');A.pg.wait_for_timeout(900);A.shot('c2.png')
    # 2) Gegner greift ununterbrochen an, ich tippe dabei Skills und Angriffe
    sk=A.ev("[...document.querySelectorAll('#acts [data-a^=\"dzact:sk:\"]')].map(b=>b.dataset.a)");res=[]
    seq=['dzact:atk',sk[0],'dzact:atk',sk[2],sk[5],'dzact:atk',sk[6],sk[3],'dzact:atk',sk[1]]
    for i,a in enumerate(seq):
        bot.act(did,['atk','sk:ms_feuer_ball','atk','sk:ms_eis_kerker','atk','sk:ms_feuer_meteor'][i%6]);res.append((a.split(':')[-1],A.tap(a)));A.pg.wait_for_timeout(750)
        if i in(1,3,4):A.shot('c%d.png'%(3+[1,3,4].index(i)))
    A.pg.wait_for_timeout(2500);A.shot('c6.png')
    print('Tipps:',res)
    acts=[(c[2].get('p_name'),c[2].get('p_act')) for c in db.calls[n0:] if c[1]=='gf_duel_act']
    print('gesendet Ayo:',[a for n,a in acts if n=='Ayo'])
    print('Server-Fehler Duell:',[e for e in db.errs if 'duel' in e[0]]);print('Toasts:',A.take_toasts());print('JS:',A.errs[:6])
    print(db.q("select a_hp,b_hp,a_mp,b_mp,status,jsonb_array_length(log) from gf_duels"))
    print('anzeige',A.ev("($('pht')?$('pht').textContent:'-')+' | '+($('eht')?$('eht').textContent:'-')+' | DZ '+!!DZ"))

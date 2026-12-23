from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
def acts(n0,who='Ayo'):return [c[2].get('p_act') or c[1] for c in db.calls[n0:] if c[1].startswith('gf_duel_a') and c[2].get('p_name')==who]
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300)
    A.ev("S.sk['ms_gx_licht_regenbogen']=1;S.sk['ms_gx_zeit_klinge']=1;const M=ms146();M.eq=M.eq.slice(0,5).concat(['ms_gx_licht_regenbogen','ms_gx_zeit_klinge']);save();1");A.sync()
    look=A.ev("JSON.parse(JSON.stringify(ayoLook()))");print('look-felder',sorted(look.keys()),'ms',len(look.get('ms',{})))
    lk=dict(look);lk['look']={'sex':'m','art':'art'};lk['w']='kurz';lk['oc']='#7a1fa2';lk['ey']=['#ff2a4a',1];lk['ms']={'ms_feuer_meteor':60}
    bot=Bot(db,'Ahmet',kk=A.ev("power()"),look=lk);did=duel_bot(A,bot);A.pg.wait_for_timeout(1500)
    print('skin',A.ev("JSON.stringify(SKN171.map(x=>x&&x.w))+' raw '+JSON.stringify((window.GF_VRMRAW||[])[1])+' w '+(GF_3D.l[1].__vrm&&GF_3D.l[1].__vrm.__w171)"))
    A.shot('s1.png');n0=len(db.calls)
    seq=['dzact:atk','dzact:sk:ms_gx_zeit_klinge','dzact:atk','dzact:sk:ms_ow_eis_gatefrost','dzact:atk','dzact:sk:ms_gx_licht_regenbogen']
    for i,a in enumerate(seq):
        bot.act(did,['atk','sk:ms_feuer_meteor','atk'][i%3]);print(' tap',a.split(':')[-1],A.tap(a));A.pg.wait_for_timeout(800)
        if i==3:A.shot('s2.png')
    A.pg.wait_for_timeout(2000);print('gesendet',acts(n0));print(db.q("select a_hp,b_hp,a_mp,b_mp,jsonb_array_length(log),status from gf_duels where id=%s",(did,))[0])
    print('Fehler:',[e for e in db.errs if 'duel' in e[0]],'| Toasts:',[t for t in A.take_toasts() if 'Grafik' not in t and 'Tipp' not in t and 'Heraus' not in t],'| JS:',A.errs[:6])

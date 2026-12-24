"""Halbgöttliche Fähigkeiten im Live-Duell in 3D (v180)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/halbgott193.sql '+ROOT+'/gross190.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,w=852,h=393);A.ev("ms146();S.ms146.eq=HX193.slice(5);ms146();1");A.sync();B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True);B.sync();A.ev("srvSkills171(true);1");A.pg.wait_for_timeout(5000);A.clean()
    for k in ('ms_gx_h_atom','ms_gx_h_buch','ms_gx_h_magnet'):
        i=duel(A,B);A.pg.wait_for_timeout(1500);h=db.q("select b_hp from gf_duels where id=%s",(i,))[0][0];r=A.tap('dzact:sk:'+k)
        for j in range(6):A.pg.wait_for_timeout(260);A.pg.screenshot(path=f'/tmp/gfrig/d_{k[8:]}{j}.jpg',type='jpeg',quality=70)
        B.pg.wait_for_timeout(500);B.pg.screenshot(path=f'/tmp/gfrig/dB_{k[8:]}.jpg',type='jpeg');A.pg.wait_for_timeout(3000)
        print(k,r,h,'→',db.q("select b_hp from gf_duels where id=%s",(i,))[0][0],A.take_toasts()[-2:],'Drehung',A.ev("FT193===null&&GF_3D&&GF_3D.l[1].root.rotation.z"));A.tap('dzquit');A.pg.wait_for_timeout(4500);A.clean();B.ev('dzPoll()');B.pg.wait_for_timeout(4000);B.clean()
    print(A.errs[:4],B.errs[:4],[e for e in db.errs if 'duel' in e[0]])

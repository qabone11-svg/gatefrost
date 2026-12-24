"""Immer wieder ein neues Turnier (v188, update201.sql): Knopf, Anmeldung per Fenster, Sonntag bleibt, zweimal hintereinander"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);O=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True);A=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True);G=[O,A]
    for g in G:g.pg.wait_for_timeout(2500);g.clean();g.ev("CURM=null;MQ=[];$('ov').hidden=true;S.tab='gates';render();tnLoad192();1");g.pg.wait_for_timeout(900)
    O.ev("OWN='x';localStorage.setItem('gatefrost_owner','x');1")
    if db.q("select count(*) from gf_turnier")[0][0]:pass
    A.ev("act('tn192an','1');1");A.pg.wait_for_timeout(900);so=db.q("select id,start from gf_turnier where status='offen'")[0];print('Sonntag',so[1],'angemeldet',db.q("select tid,name from gf_turnier_tn"));A.clean()
    btn=lambda g:g.ev("[...document.querySelectorAll('#tn192 button')].map(b=>b.dataset.a)")
    for r in(1,2):
        O.ev("tnLoad192();1");O.pg.wait_for_timeout(900);print('Runde',r,'Knöpfe Owner',btn(O),'| andere',btn(A));O.pg.evaluate("document.getElementById('tn192').scrollIntoView()");O.pg.screenshot(path=f'/tmp/gfrig/n{r}.png')
        O.clean();O.ev("act('tn192o','neu');1");O.pg.wait_for_timeout(1500);print(' ',O.take_toasts()[-1:],O.ev("[TN192.status,Math.round((TN192.start-now192())/60),TN192.tn,$('ov').hidden?'-':$('mt').textContent]"))
        A.ev("CURM=null;$('ov').hidden=true;tnLoad192();1");A.pg.wait_for_timeout(1200);print('  Ahmet Fenster:',A.ev("$('ov').hidden?'-':$('mt').textContent"));r==1 and A.pg.screenshot(path='/tmp/gfrig/n3.png')
        for g in G:g.ev("act('tn192an','1');1");g.pg.wait_for_timeout(900)
        print('  angemeldet',O.ev("(tnLoad192(),TN192.tn)"),'Sonntag bleibt',db.q("select t.id,t.start,(select count(*) from gf_turnier_tn x where x.tid=t.id) from gf_turnier t where status='offen' and start>now()+interval '1 hour'"))
        print('  nochmal neu:',db.rpc('gf_turnier_owner',dict(p_secret='x',p_act='neu')),'fremd:',db.rpc('gf_turnier_owner',dict(p_secret='falsch',p_act='neu')))
        O.ev("act('tn192o','start');1");O.pg.wait_for_timeout(1500);m=db.q("select id,a,b,status from gf_turnier_match order by id desc limit 1")[0];print('  Kampf',m)
        for g in G:g.ev("CURM=null;$('ov').hidden=true;MQ=[];1");c,x=db.rpc('gf_turnier_da',dict(p_name=g.name,p_pin='1234',p_mid=m[0],p_look=None))
        db.q("update gf_duels set status='done',winner='Ahmet',updated_at=now() where tn=%s",(m[0],))
        for g in G:g.ev("tnLoad192();1");g.pg.wait_for_timeout(1500);g.pg.wait_for_timeout(1500);g.clean();g.ev("CURM=null;MQ=[];$('ov').hidden=true;1")
        O.ev("tnLoad192();1");O.pg.wait_for_timeout(900);print('  Ende',O.ev("[TN192.status,TN192.sieger]"),'Siege Ahmet',A.ev("(tnLoad192(),S.tnS)"))
    print('Sonntag am Schluss',db.q("select t.start,(select string_agg(name,',') from gf_turnier_tn x where x.tid=t.id) from gf_turnier t where status='offen'"),'JS',O.errs[:4],A.errs[:4])

"""Sonntags-Turnier, neue Duell-Zeichen und Schummel-Schutz im Browser (v178, gross190.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);O=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True);O.pg.wait_for_timeout(14500);print('ohne SQL: Hinweis',O.ev("[$('mb').innerText].concat(MQ.map(q=>q.body)).some(t=>/gross190/.test(t))"),'Karte leer',O.ev("(S.tab='gates',render(),($('tn192')||{}).innerText)"))
    db.file(ROOT+'/gross190.sql');db.file(ROOT+'/zweimal199.sql');A=Game(br,db,'Ahmet',stats=30,lvl=5,flat=True);B=Game(br,db,'Berta',stats=9000,lvl=90,flat=True)
    G=[O,A,B]
    for g in G:g.pg.wait_for_timeout(300);g.clean();g.ev("$('ob').hidden=true;TN192=null;act('best183');S.tab='gates';render();tnLoad192();1");g.pg.wait_for_timeout(700)
    O.ev("$('tn192').scrollIntoView();1");O.pg.screenshot(path='/tmp/gfrig/u1.png')
    for g in G:g.ev("act('tn192an','1');1");g.pg.wait_for_timeout(500)
    print('angemeldet',O.ev("(tnLoad192(),1)"));O.pg.wait_for_timeout(600);print('  ',O.ev("TN192.tn"));O.ev("$('tn192').scrollIntoView();1");O.pg.screenshot(path='/tmp/gfrig/u2.png')
    O.ev("act('tn192o','start');1");O.pg.wait_for_timeout(1200)
    for r in range(2):
        for g in G:g.ev("tnLoad192();1");g.pg.wait_for_timeout(900)
        T=O.ev("TN192");print('Runde',T['runde'],T['status'],[(m['a'],m['b'],m['s'],m['w']) for m in T['m']])
        m=next(m for m in T['m'] if m['s']=='wartet');X=next(g for g in G if g.name==m['a']);Y=next(g for g in G if g.name==m['b']);Z=next(g for g in G if g not in(X,Y))
        print(' Aufruf',X.name,X.ev("[$('mt').textContent,!$('ov').hidden]"),'|',Z.name,'gerufen',Z.ev("/TURNIER-KAMPF/.test($('mt').textContent)&&!$('ov').hidden"))
        if r==0:X.pg.screenshot(path='/tmp/gfrig/u3.png')
        for g in(X,Y):g.ev(f"act('tn192da','{m['id']}');1");g.pg.wait_for_timeout(700)
        for g in(X,Y):g.ev("dzPoll();1");g.pg.wait_for_function("window.__GF.ev('!!DZ')",timeout=20000)
        X.pg.wait_for_timeout(5500);X.clean();Y.clean();d=db.q("select id,a_kk,b_kk,tn from gf_duels order by id desc limit 1")[0];print(' Duell',d,'Knöpfe',X.name,X.ev("[...document.querySelectorAll('#acts button')].map(b=>b.dataset.a.split(':')[0]).filter((v,i,a)=>a.indexOf(v)===i)"),'Zeichen',X.ev("[...document.querySelectorAll('#acts .r190')].map(e=>e.textContent).join('')"))
        Z.ev("tnLoad192();1");Z.pg.wait_for_timeout(700);Z.clean();Z.ev("S.tab='gates';render();$('tn192').scrollIntoView();1");Z.pg.wait_for_timeout(300);Z.pg.screenshot(path=f'/tmp/gfrig/u4{r}.png')
        if r==0:
            X.shot('/tmp/gfrig/u5.png');s=X.ev("(document.querySelector('#acts [data-a^=\"dzact:sk:\"]:not(:disabled)')||{dataset:{}}).dataset.a");h0=db.q("select a_hp,b_hp from gf_duels where id=%s",(d[0],))[0];X.tap(s);X.pg.wait_for_timeout(2600);print(' Skill',s,h0,'->',db.q("select a_hp,b_hp from gf_duels where id=%s",(d[0],))[0])
            Z.ev(f"act('sp90o','{d[0]}');1");Z.pg.wait_for_timeout(2500);print(' Zuschauer',Z.name,Z.ev("!!SP90"));Z.pg.screenshot(path='/tmp/gfrig/u6.png');Z.ev("act('sp90x');1");Z.pg.wait_for_timeout(500)
        w='Ayo' if O in(X,Y) else X.name
        db.q("update gf_duels set a_hp=case when a=%s then a_hp else 5 end,b_hp=case when b=%s then b_hp else 5 end,a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,a_he=0,b_he=0 where id=%s",(w,w,d[0]));W=next(g for g in G if g.name==w)
        for _ in range(6):
            W.rp=db.rpc('gf_duel_act',dict(p_name=w,p_pin='1234',p_id=d[0],p_act='atk'))
            if db.q("select status from gf_duels where id=%s",(d[0],))[0][0]!='active':break
            time.sleep(.8)
        for g in(X,Y):g.ev("dzPoll();1")
        X.pg.wait_for_timeout(5500);Y.pg.wait_for_timeout(500)
        for g in G:g.clean();g.ev("CURM=null;1")
    for g in G:g.ev("tnLoad192();1");g.pg.wait_for_timeout(1200)
    print('Ende',O.ev("[TN192.status,TN192.sieger,TN192.siege]"),'| Fenster',O.ev("$('mt').textContent"),'Aura',O.ev("wear44().aura"),'Titel',O.ev("S.title"),'| Verlierer Aura',[g.ev("wear44().aura") for g in(A,B)]);O.pg.screenshot(path='/tmp/gfrig/u7.png');O.clean();O.ev("CURM=null;S.tab='ayo';S.sub='';render();1");O.pg.wait_for_timeout(900);O.pg.screenshot(path='/tmp/gfrig/u8.png')
    O.ev("S.tab='gates';render();$('tn192').scrollIntoView();1");O.pg.wait_for_timeout(300);O.pg.screenshot(path='/tmp/gfrig/u9.png')
    # Schummel-Schutz: Berta springt auf Level 5000, Owner holt den alten Stand zurück
    B.ev("sbAt=0;sbSync(true);1");B.pg.wait_for_timeout(900);l0=B.ev("S.lvl");B.ev("S.lvl=5000;S.res.gold=9e12;sbAt=0;sbSync(true);1");B.pg.wait_for_timeout(900);print('Meldung',db.q("select name,art,txt from gf_verdacht where not ok"),[r[0] for r in db.q("select name_key from gf_snap")])
    O.ev("OWN='x';localStorage.setItem('gatefrost_owner','x');ownOpen();1");O.pg.wait_for_timeout(900);O.ev("$('wa190').scrollIntoView();1");O.pg.screenshot(path='/tmp/gfrig/u10.png');x=O.ev("(document.querySelector('#wa190 [data-a^=\"wa190:zurueck\"]')||{dataset:{}}).dataset.a");O.ev(f"act('wa190','{x[6:]}');1");O.pg.wait_for_timeout(700);B.ev("CURM=null;open=false;MQ=[];stand190();1");B.pg.wait_for_timeout(1500);print('Level vorher',l0,'geschummelt 5000 → jetzt',B.ev("S.lvl"),'Gold',B.ev("S.res.gold"),'|',B.ev("$('mt').textContent"))
    B.ev("S.lvl+=1;sbAt=0;sbSync(true);1");B.pg.wait_for_timeout(700);print('danach normal gespeichert, neue Meldungen',db.q("select count(*) from gf_verdacht where not ok")[0][0])
    print('Server',[e for e in db.errs if re.search('duel|turnier|wache|stand|v190',e[0])][-6:],'JS',O.errs[:4],A.errs[:4],B.errs[:4])

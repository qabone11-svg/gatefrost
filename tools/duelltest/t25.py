"""Chat: Spieler markieren (v176, chat187.sql)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql chat.sql arena171.sql '+ROOT+'/skills184.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True);print('Spalten',db.q("select column_name from information_schema.columns where table_name='gf_push_out'"));A.pg.wait_for_timeout(11500);print('Owner-Hinweis ohne SQL:',A.ev("[$('mb').innerText].concat(MQ.map(q=>q.body)).some(t=>/chat187/.test(t))"))
    for _ in range(2):print('SQL',db.file(ROOT+'/chat187.sql') or 'ok')
    B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True);C=Game(br,db,'Ahmet 2',stats=300,lvl=52,flat=True)
    for g in(A,B,C):g.pg.wait_for_timeout(500);g.clean();g.ev("$('ob').hidden=true;chHead48();1")
    A.ev("PLIST=[{n:'Ahmet'},{n:'Ahmet 2'},{n:'Berta'},{n:'Ayo'}];window.__p=0;{const f=window.fetch;window.fetch=function(u){if(/gf-push/.test(String(u)))window.__p++;return f.apply(this,arguments)}};chOpen48();1");A.pg.wait_for_timeout(700)
    A.pg.click('#chin');A.pg.keyboard.type('bro @ah');A.pg.wait_for_timeout(200);print('Vorschläge',A.ev("[...document.querySelectorAll('.sg187 button')].map(b=>b.textContent)"));A.pg.screenshot(path='/tmp/gfrig/c1.png')
    A.pg.click('.sg187 button');print('Eingabe:',repr(A.ev("$('chin').value")),'Fokus',A.ev("document.activeElement.id"));A.pg.keyboard.type('komm ins Duell');A.pg.keyboard.press('Enter');A.pg.wait_for_timeout(1200)
    print('gesendet',db.q("select name,txt from gf_chat"),'| Push',db.q("select name_key,title,body,tag from gf_push_out"),'| losgeschickt',A.ev("window.__p"));A.pg.screenshot(path='/tmp/gfrig/c2.png')
    for g in(B,C):
        g.pg.wait_for_timeout(300);g.ev("for(const k in C74)delete C74[k];chHead48();1");g.pg.wait_for_timeout(1500);print(' ',g.name,'Banner',g.ev("($('bn187')||{}).innerText||null"),'@-Knopf',g.ev("$('bchat').classList.contains('at')"))
    B.pg.screenshot(path='/tmp/gfrig/c3.png');B.pg.click('#bn187');B.pg.wait_for_timeout(900);print('Chat offen',B.ev("CH48.open"),'hervorgehoben',B.ev("document.querySelectorAll('#chat48 .m.at').length"),'Knopf danach',B.ev("$('bchat').classList.contains('at')"));B.pg.screenshot(path='/tmp/gfrig/c4.png')
    B.pg.click('#chat48 .nn');print('Name angetippt:',repr(B.ev("$('chin').value")));B.ev("chClose48();1")
    B.ev("for(const k in C74)delete C74[k];chHead48();1");B.pg.wait_for_timeout(800);print('keine zweite Meldung',B.ev("!$('bn187')"))
    # Sonderfälle direkt am Server
    db.q("delete from gf_push_out");db.q("delete from gf_push_rate")
    for t in ('@Ahmet 2 und @AHMET!','@Ahmetist kein Name','mail a@ahmet.ch','@Ayo selbst','<b>@Ahmet</b> x'):
        db.q("delete from gf_push_out");db.q("delete from gf_push_rate");db.q("insert into gf_chat(ch,name_key,name,txt) values('w','ayo','Ayo',%s)",(t,));print('  ',repr(t),'->',[r[0] for r in db.q("select name_key from gf_push_out order by 1")])
    db.q("delete from gf_push_out");db.q("insert into gf_chat(ch,name_key,name,txt) values('kagame','ayo','Ayo','@Ahmet hi')");print('Gilde, nicht Mitglied:',db.q("select count(*) from gf_push_out")[0][0])
    B.ev("chOpen48('w');1");B.pg.wait_for_timeout(1200);print('HTML sicher:',B.ev("[...document.querySelectorAll('#chat48 .m')].pop().innerText.includes('<b>@Ahmet</b>')"));B.ev("chClose48();S.st.vit=999;S.hp=maxHp();runGate(0,true);1");B.pg.wait_for_timeout(5000);B.clean();B.ev("window.__T=[];1");db.q("insert into gf_chat(ch,name_key,name,txt) values('w','ayo','Ayo','@Ahmet im Kampf')");B.ev("for(const k in C74)delete C74[k];chHead48();1");B.pg.wait_for_timeout(1200);print('im Kampf:',B.ev("window.__T"),'Banner',B.ev("!!$('bn187')"))
    print('JS',A.errs[:4],B.errs[:4],C.errs[:4],'Server',[e for e in db.errs if 'chat' in e[0] or 'push' in e[0]])

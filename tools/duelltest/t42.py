"""35 Universums-Skills (v191): Tab weg, 50 Skills unter „Fähigkeit schenken“, Empfänger, Stärke, Kampf in 3D, Duell (ohne und mit universum210.sql)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52);B=Game(br,db,'Ahmet',stats=300,lvl=52);A.sync();B.sync()
    A.ev("S.tab='home';render();ownOpen();1");A.pg.wait_for_timeout(1500)
    r=A.ev("[!!$('p178'),/halbgöttlichen Skills/.test($('ob').innerText)&&/Du hast sie alle schon/.test($('ob').innerText),$('gs37k').options.length,[...$('gs37k').querySelectorAll('optgroup')].map(g=>[g.label,g.children.length]),new Set([...$('gs37k').options].map(o=>o.value)).size]");print('Panel:',r);assert r[0]is False and r[1]is False and r[2]==50 and r[4]==50
    A.ev("$('gs37k').closest('.card').scrollIntoView();1");A.pg.wait_for_timeout(400);A.pg.screenshot(path='/tmp/gfrig/u_panel.png');A.ev("$('ob').hidden=true;1")
    U=A.ev("UX210");print('Stärke 1/10/20/35/50:',A.ev("['UA','UB','UC'].map((t,i)=>[1,10,20,35,50].map(l=>Math.round(cfg146(UX210[[3,0,1][i]],l).mTot)))"),'halbgöttlich 40',A.ev("Math.max(...HX193.map(i=>cfg146(i,40).mTot))"),'göttlich 100',A.ev("Math.min(...GD182.map(i=>cfg146(i,100).mTot))"))
    A.ev("ownOpen();1");A.pg.wait_for_timeout(1200);A.ev("$('gs37p').value='@self';$('gs37k').value=UX210[5];act('gsk37');1");A.pg.wait_for_timeout(300);print('sich selbst:',A.ev("[own178(UX210[5]),S.ms146.lv[UX210[5]],ms146().set.length]"));assert A.ev("own178(UX210[5])");A.ev("$('ob').hidden=true;1")
    # verschenken über das Panel, Empfänger nimmt an
    A.ev(f"ownOpen();1");A.pg.wait_for_timeout(1200);A.ev(f"$('gs37p').innerHTML+='<option value=\"Ahmet\">Ahmet</option>';$('gs37p').value='Ahmet';$('gs37k').value='{U[0]}';act('gsk37');1");A.pg.wait_for_timeout(700);print('Post:',[c[2].get('p_gift') for c in db.calls if c[1]=='gf_owner_mail'],A.ev("window.__T.slice(-1)"));A.ev("$('ob').hidden=true;1")
    for k in U:B.ev(f"CURM=null;MQ.push({{mid:{9000+U.index(k)},t:'x',body:'',gift:{{skill:'{k}'}},btns:[]}});nextM();mailClaim({9000+U.index(k)});1")
    B.clean();B.sync();print('Empfänger hat alle:',B.ev("UX210.every(own178)"),'Gruppe:',B.ev("grp183(UX210[0])"));assert B.ev("UX210.every(own178)")
    B.ev("S.tab='ayo';S.sub='skills';render();1");B.pg.wait_for_timeout(500);B.pg.screenshot(path='/tmp/gfrig/u_menu.png')
    # Duell: erst kennt der Server sie nicht, dann schon
    A.ev("srvSkills171(true);1");A.pg.wait_for_timeout(700);print('fehlt:',A.ev("[Object.keys(MISS171).length,sql210()]"));assert A.ev("sql210()")=='universum210.sql'
    print('SQL:',db.file(ROOT+'/universum210.sql'),db.file(ROOT+'/universum210.sql')[-60:]);
    for G in(A,B):G.ev("srvSkills171(true);1")
    A.pg.wait_for_timeout(700);print('fehlt danach:',A.ev("Object.keys(MISS171)"));assert not A.ev("Object.keys(MISS171).length")
    B.ev("S.ms146.eq=UX210.slice(9,19);save();1");B.sync();i=duel(A,B);A.pg.wait_for_timeout(1500)
    for k in B.ev("S.ms146.eq")[:3]:
        db.q("update gf_duels set a_mp=100,b_mp=100,a_hp=1000,b_hp=1000,a_stu=null,b_stu=null where id=%s",(i,));B.ev('dzPoll()');B.pg.wait_for_timeout(4500);r=B.tap('dzact:sk:'+k);B.pg.wait_for_timeout(2500);h=db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0];print('  Duell',k,r,h);assert min(h)<1000
    print('JS',A.errs[:4],B.errs[:4],[e for e in db.errs if 'duel' in e[0]][:3])

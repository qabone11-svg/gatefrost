"""Jeder Spieler genau ein eigener göttlicher Skill (v173, skills184.sql) und elektrische Körper-Aura"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True);O=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True)
    A.pg.wait_for_timeout(3500);O.pg.wait_for_timeout(3500);print('ohne SQL: Nummer',A.ev("S.gp184||null"),'| Owner-Hinweis',O.ev("[$('mb').innerText].concat(MQ.map(q=>q.body)).some(t=>/skills184/.test(t))"))
    for _ in range(2):print('SQL',db.file(ROOT+'/skills184.sql') or 'ok')
    B=Game(br,db,'Berta',stats=300,lvl=52,flat=True)
    for g in(A,O,B):g.ev("$('ob').hidden=true;GE184=0;1");g.pg.wait_for_timeout(4200)
    A.pg.screenshot(path='/tmp/gfrig/neu.png')
    a=A.ev('S.gp184');b=B.ev('S.gp184');GA='ms_gp_%d'%a;GB='ms_gp_%d'%b
    MAP=lambda c:c.replace('ms_gp_1','@A').replace('ms_gp_2','@B').replace('@A',GA).replace('@B',GB)
    for g in(A,B):
        g.ev0=g.ev;g.ev=(lambda f:lambda c:f(c if 'alle8' in c else MAP(c)))(g.ev0);g.tap=(lambda f:lambda x:f(MAP(x)))(g.tap)
    I="(()=>{const M=ms146();return [S.gp184||null,M.gift.filter(i=>/^ms_gp_/.test(i)).map(i=>MS146[i].names[0]),GD182.filter(i=>M.gift.includes(i)).length]})()"
    for g in(A,B,O):print(' ',g.name,g.ev(I))
    for i in range(40):db.q("insert into gf_players(name_key,name,pin,data) values(%s,%s,'1234','{}')",('p%d'%i,'P%d'%i));db.rpc('gf_gott',{'p_name':'P%d'%i,'p_pin':'1234'})
    print('Nummern',db.q("select count(*),count(distinct nr),max(nr) from gf_goetter")[0],'| Namen 1–960 alle verschieden:',A.ev("(()=>{const N=new Set(),K=new Set();for(let i=1;i<=960;i++){N.add(nm184(i));const z=mk184(i);K.add(z.b+'_'+z.t+'_'+z.f)}return [N.size,K.size]})()"))
    print('falsche PIN',db.rpc('gf_gott',{'p_name':'Ahmet','p_pin':'0000'})[0],'| Tabelle direkt lesbar',db.q("select has_table_privilege('anon','gf_goetter','select')")[0][0])
    A.ev("ms146().gift.push('ms_gp_2');S.sk.ms_gp_2=1;S.ms146.eq[0]='ms_gp_2';ms146();1");print('fremder Skill untergeschoben:',A.ev(I),A.ev("ms146().eq.includes('ms_gp_2')"))
    O.ev("S.gp184=1;S.sk.ms_gp_1=1;S.ms146.gift.push('ms_gp_1');1");print('Owner untergeschoben:',O.ev(I))
    A.ev("S.ms146.lv.ms_gp_1=7;save();1");A.sync();A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(5500);A.ev("window.__T=[];1");print('nach Neuladen',A.ev(I),'Level',A.ev("lv146('ms_gp_1')"));A.clean();A.ev("S.ms146.lv.ms_gp_1=1;1")
    print('Vergleich Stärke (mTot Lv1): Spieler',A.ev("cfg146('ms_gp_1',1).mTot"),'Owner',O.ev("GD182.map(i=>cfg146(i,1).mTot)"),'Lv100',A.ev("cfg146('ms_gp_1',100).mTot"),O.ev("GD182.map(i=>cfg146(i,100).mTot)"))
    print('alle 8 Arten Lv1/100:',A.ev("(()=>{/*alle8*/const r=[];for(let i=1;i<=8;i++){reg184('ms_gp_'+i);r.push([cfg146('ms_gp_'+i,1).mTot,cfg146('ms_gp_'+i,100).mTot].map(x=>+x.toFixed(1)))}return r})()"))
    for g in(A,B):g.ev("$('ob').hidden=true;act('best183');wear44().own=['a_blitz'];1");g.ev("S.tab='ayo';S.sub='skills';render();1");g.pg.wait_for_timeout(400)
    A.pg.screenshot(path='/tmp/gfrig/m184.png');A.ev("wear44().aura='a_blitz';S.tab='home';render();1");print('Beste 10 enthält ihn',A.ev("ms146().eq[0]"),B.ev("ms146().eq[0]"));A.sync();B.sync()
    A.ev("S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(6000);A.clean();A.ev("window.__iv=setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0;if(F.eHp<1e8){F.eMax=1e9;F.eHp=1e9}}},40);1")
    for _ in range(6):
        A.ev("F.eMax=1e9;F.eHp=1e9;F.cd={};1");A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev("act('ba','ms_gp_1')");A.pg.wait_for_timeout(700)
        if A.ev("F.busy"):A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000)
        if A.ev("S.ms146.uses.ms_gp_1>0"):break
    print('Kampf: Einsätze',A.ev("S.ms146.uses.ms_gp_1"),'Schaden Mio',A.ev("Math.round((1e9-F.eHp)/1e6)"));A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(1500);A.clean();A.ev("S.st.vit=300;S.hp=maxHp();srvSkills171(true);1");B.ev("srvSkills171(true);1");A.sync()
    # Duell: beide mit eigenem Skill; B kennt den Skill von A nur über den Server
    B.ev("GP184.delete('ms_gp_1');delete MS146.ms_gp_1;1");i=duel(A,B);A.pg.wait_for_timeout(1200)
    print('Aura im Duell: A sieht sich',A.ev("side185(0)"),'B sieht A',B.ev("side185(1)"),'B selbst',B.ev("side185(0)"))
    r=A.tap('dzact:sk:ms_gp_1');A.pg.wait_for_timeout(2500);print('Duell A',r,'Gegner-HP',db.q("select b_hp from gf_duels where id=%s",(i,))[0][0],A.take_toasts()[-1:]);B.ev('dzPoll()');B.pg.wait_for_timeout(700);B.shot('/tmp/gfrig/d184.png');B.pg.wait_for_timeout(1500);print('B kennt Skill von A:',B.ev("!!MS146.ms_gp_1"))
    print('A benutzt den Skill von B:',db.rpc('gf_duel_act',{'p_name':'Ahmet','p_pin':'1234','p_id':i,'p_act':'sk:'+GB})[1].get('message'));r=B.tap('dzact:sk:ms_gp_2');B.pg.wait_for_timeout(2500);print('Duell B',r,'HP von A',db.q("select a_hp from gf_duels where id=%s",(i,))[0][0])
    print('Server',[e for e in db.errs if 'duel' in e[0] or 'gott' in e[0]],'JS',A.errs[:4],B.errs[:4],O.errs[:4])

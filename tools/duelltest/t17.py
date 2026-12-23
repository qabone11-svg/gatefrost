"""Owner-Inhalte sieht nur der Owner; Frostschritt ist bei allen weg"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql');db=DB()
SCAN="""(()=>{const out=[];const hit=(w,t)=>{(t.match(/.{0,40}(owner|frostschritt|aura-druck|absolute sovereignty|kagame|frosttor|diagnose).{0,40}/gi)||[]).forEach(x=>out.push(w+': '+x.trim()))};
 for(const [t,s] of [['home'],['ayo','status'],['ayo','skills'],['ayo','quest'],['gates'],['hunter'],['inv'],['shadow'],['arena'],['gilde'],['mehr'],['more']]){try{S.tab=t;if(s)S.sub=s;render();hit(t+'/'+(s||''),$('view').textContent)}catch(e){}}
 try{hit('Einstellungen',setHtml52().replace(/<[^>]+>/g,' '))}catch(e){}try{hit('Arena',vArena().replace(/<[^>]+>/g,' '))}catch(e){}
 try{ownOpen();if(!$('ob').hidden){hit('Panel',$('ob').textContent);$('ob').hidden=true}}catch(e){}S.tab='home';render();return [...new Set(out)]})()"""
def fight(g):
    g.ev("runGate(0,true);1");g.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);g.pg.wait_for_timeout(4000);g.clean()
    r=g.ev("[...document.querySelectorAll('#acts button')].map(b=>b.dataset.a)");g.ev("F.eHp=0;F.p2=1;endF(true);1");g.pg.wait_for_timeout(500);g.clean();return r
with sync_playwright() as p:
    br=launch(p)
    B=Game(br,db,'Ahmet',stats=300,lvl=52);B.ev("S.sk.frost=1;S.lo=['frost'];S.lo146=1;save();1");B.pg.reload();B.pg.wait_for_function('window.__GF');B.pg.wait_for_timeout(1500);B.clean()
    r=B.ev(SCAN);print('SPIELER sieht:',r or 'nichts vom Owner');print('  frost',B.ev("[S.sk.frost,S.lo,isOwnerName(),ms146().eq.length]"),'Kampf',fight(B))
    N=Game(br,db,'Neu',stats=10,lvl=1);N.ev("(()=>{const d=def();return JSON.stringify(d.sk)})()");print('NEUER Spieler sk:',N.ev("JSON.stringify(def().sk)"),N.ev(SCAN) or 'nichts vom Owner')
    # Name „Ayo“ ohne Bestätigung vom Server
    X=Game(br,db,'Fremd',stats=10);X.ev("S.name='Ayo';S.sbOk=false;1");print('FALSCHER Ayo: Owner?',X.ev("isOwnerName()"),[x for x in X.ev(SCAN) if 'Kagame' not in x] or 'nichts vom Owner')
    A=Game(br,db,'Ayo',owner=True,stats=300);A.sync();A.ev("S.sk.frost=1;1");r=A.ev(SCAN);print('OWNER sieht:',len(r),'Stellen, z. B.',r[:6]);print('  frost',A.ev("S.sk.frost"),any('rostschritt' in x for x in r),'Kampf',fight(A))
    r=A.ev("localStorage.removeItem('gatefrost_owner');isOwnerName()");print('  Owner nur mit Server-Bestätigung:',r)
    print('JS',B.errs[:3],N.errs[:3],X.errs[:3],A.errs[:3])

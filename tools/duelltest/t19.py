"""10 Skills im Kampf (v169): alter Spielstand wird aufgefüllt, Knöpfe überlappen nicht und liegen im Bild, Kampf und Duell"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills178.sql');db=DB()
OV="""(()=>{const bt=$('bt'),W=bt.clientWidth,H=bt.clientHeight,b=[...document.querySelectorAll('#acts button')].filter(e=>e.style.left).map(e=>({a:e.dataset.a,x:parseFloat(e.style.left)+parseFloat(e.style.width)/2,y:parseFloat(e.style.top)+parseFloat(e.style.height)/2,r:parseFloat(e.style.width)/2}));let o=[],out=[];b.forEach((p,i)=>{if(p.x-p.r<-1||p.y-p.r<-1||p.x+p.r>W+1||p.y+p.r>H+1)out.push(p.a);b.slice(i+1).forEach(q=>{const d=p.r+q.r-Math.hypot(p.x-q.x,p.y-q.y);if(d>1)o.push(p.a+'/'+q.a+' '+d.toFixed(0)+'px')})});return {skills:document.querySelectorAll('#acts .skb').length,ueberlappt:o,ausserhalb:out,W,H,klein:Math.min(...b.map(p=>p.r*2)).toFixed(0)}})()"""
def fight(g,n):
    g.ev("S.st.vit=9999;S.hp=maxHp();S.mp=maxMp();runGate(0,true);1");g.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);g.pg.wait_for_timeout(5000);g.clean();r=g.ev(OV);g.shot('/tmp/gfrig/'+n+'.png')
    g.ev("act('ls141')");g.pg.wait_for_timeout(500);g.pg.screenshot(path='/tmp/gfrig/'+n+'_hoch.png');g.ev("act('ls141')");g.pg.wait_for_timeout(300);g.ev("endF(true);1");g.pg.wait_for_timeout(500);g.clean();return r
with sync_playwright() as p:
    br=launch(p)
    B=Game(br,db,'Ahmet',stats=300,lvl=52,flat=True);B.ev("(()=>{const M=ms146();delete M.s10;M.eq=[0,1,2,3,4,5,7].map(i=>M.set[i]);save()})()");B.pg.reload();B.pg.wait_for_function('window.__GF');B.pg.wait_for_timeout(1500);B.clean();B.sync()
    print('alter Spielstand 7 ->',B.ev("ms146().eq.length"),'| ablegen bleibt:',B.ev("(act('ms146e',S.ms146.eq[0]),save(),ms146().eq.length)"));B.ev("act('ms146e',S.ms146.set.find(i=>!S.ms146.eq.includes(i)));1");print('Spieler',fight(B,'s10'))
    S2=Game(br,db,'Klein',stats=300,lvl=52,flat=True,w=360,h=640);print('kleines Handy',fight(S2,'s10k'))
    A=Game(br,db,'Ayo',owner=True,stats=300,lvl=52,flat=True);A.sync();A.ev("give178(OX178);S.ms146.eq=[];['tanz','urknall','siegel','koloss','raben','kirsch','portal','zug','rose','auge','falke'].forEach(k=>act('ms146e','ms_gx_x_'+k));1")
    print('Owner ausgerüstet',A.ev("ms146().eq.length"),'(11. abgelehnt)');print('Owner',fight(A,'o10'));A.sync()
    A.ev("srvSkills171(true);1");i=duel(A,B)
    for g,n in((A,'A'),(B,'B')):print('Duell',n,g.ev(OV));g.shot('/tmp/gfrig/d'+n+'.png')
    a=B.ev("document.querySelectorAll('#acts .skb:not([disabled])')[9].dataset.a");print('10. Skill im Duell:',a,B.tap(a));B.pg.wait_for_timeout(2500);print(db.q("select a_hp,b_hp,b_mp from gf_duels where id=%s",(i,)),[e for e in db.errs if 'duel' in e[0]],A.errs[:4],B.errs[:4])

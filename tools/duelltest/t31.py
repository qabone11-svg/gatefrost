"""Universumsschnitt und Himmelsgericht: mit Blitz-Aura doppelter Schaden, ohne normal (v182)"""
from rig2 import *
mkdb(SQL_ALL+' arena171.sql '+ROOT+'/skills184.sql');db=DB()
with sync_playwright() as p:
    A=Game(launch(p),db,'Ayo',owner=True,stats=300,lvl=52,flat=True,vrmoff=True);A.pg.wait_for_timeout(2500);A.clean()
    A.ev("Math.random=()=>.5;ms146();S.ms146.eq=['ms_gx_h_waage','ms_gx_h_fenster','ms_gx_h_film'];HX193.forEach(i=>S.ms146.lv[i]=10);const W=wear44();W.own=[...(W.own||[]),'a_blitz'];W.aura=null;S.st.vit=9999;S.hp=maxHp();runGate(0,true);1")
    A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(6000);A.clean();A.ev("setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={};clearTimeout(F.rtT);if(!F.busy)F.dot146=null}},30);1")
    def dmg(k,cap):
        A.pg.wait_for_function("window.__GF.ev('F&&!F.busy&&!F.ebusy')",timeout=25000);A.pg.wait_for_timeout(300)
        A.ev(f"F.rec={'power()*3e6' if cap is None else 'power()*.001'};F.cap={cap or 1};F.eMax=1e15;F.eHp=1e15;F.ambush=false;F.stun=0;1");c0=A.ev("F.cap")
        A.ev(f"window.__n=[];if(!window.__p){{window.__p=1;const o=pDmg;pDmg=function(m){{window.__n.push(m);return o.apply(this,arguments)}}}}act('ba','{k}')");A.pg.wait_for_timeout(700);A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000)
        return A.ev("1e15-F.eHp"),A.ev("window.__n.filter(x=>x>1).slice(0,2)"),A.ev("F.cap")==c0
    res={}
    for on in (0,1,0):
        if bool(A.ev("wears185()"))!=bool(on):A.ev("act('el186');1");print('Schalter:',A.take_toasts()[-1:])
        for k in('ms_gx_h_waage','ms_gx_h_fenster','ms_gx_h_film'):
            d,m,z=dmg(k,None);print('Aura','an ' if on else 'aus',k,'Schaden %.4g'%d,'Faktor',m,'Grenze zurück:',z);res.setdefault(k,[]).append(m[0])
    for k,v in res.items():
        print(k,'Verhältnis an/aus %.2f'%(v[1]/v[0]),'danach wieder normal',v[2]==v[0]);assert abs(v[1]/v[0]-(1 if 'film' in k else 2))<.01 and v[2]==v[0]
    B=[dmg('ms_gx_h_waage',.02)[0]];A.ev("act('el186');1");B.append(dmg('ms_gx_h_waage',.02)[0]);print('Boss mit Schadensgrenze aus/an: %.3g %.3g Verhältnis %.2f'%(B[0],B[1],B[1]/B[0]))
    print('anderer Name:',A.ev("(()=>{const n=S.name;S.name='Ahmet';const r=pow196('ms_gx_h_waage');S.name=n;return r})()"),'JS',A.errs[:4])

"""Dijari 06 (v193): alte Skills weg, 17 eigene, niemand sonst; jeder Skill in 3D gefilmt; Duell mit update216.sql. Aufruf mit „bild“ macht Bilder, mit „duell“ nur das Duell"""
from rig2 import *
from PIL import Image
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql '+ROOT+'/universum210.sql '+ROOT+'/update212.sql');db=DB();bild='bild' in sys.argv
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Dijari 06',stats=300,lvl=52,w=852,h=393);A.pg.wait_for_timeout(5000)
    CH="(()=>{const M=ms146(),L=[...new Set([...M.set,...M.gift])];return {n:L.length,alt:L.concat(Object.keys(S.sk)).filter(i=>/^ms_/.test(i)&&!DX213.includes(i)),eq:M.eq.length,lv:Object.values(M.lv).length,sich:M.altdj.set.length+M.altdj.gift.length,gp:S.gp184}})()"
    r=A.ev(CH);print('Umzug',r,A.ev("(CURM||{}).t+'|'+MQ.map(q=>q.t)"));assert r['n']==17 and not r['alt'] and r['eq']==10 and r['sich']>=10
    A.clean();A.sync();A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(8000);r=A.ev(CH);print('nach Neuladen',r);assert r['n']==17 and not r['alt'];A.clean()
    B=Game(br,db,'Dijari',stats=300,lvl=52,flat=True);B.pg.wait_for_timeout(4000);print('anderer „Dijari“ unverändert',B.ev("[dj213(),ms146().set.length,ms146().gift.some(i=>DX213.includes(i))]"));assert B.ev("!dj213()&&!ms146().gift.some(i=>DX213.includes(i))")
    B.clean();B.sync();A.sync()
    if 'duell' not in sys.argv:
        A.pg.set_viewport_size({'width':393,'height':852});A.ev("S.tab='ayo';S.sub='skills';render();1");A.pg.wait_for_timeout(700);A.pg.screenshot(path='/tmp/gfrig/dj_menu.png');A.pg.set_viewport_size({'width':852,'height':393})
        A.ev("DX213.forEach(i=>S.ms146.lv[i]=20);S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(9000);A.clean()
        A.ev("window.__iv=setInterval(()=>{if(F){S.hp=maxHp();S.mp=maxMp();F.pstun=0;F.cd={}}},40);1");x0=A.ev("GF_3D&&GF_3D.l[1].root.rotation.z");print('3D',x0 is not None)
        for k in A.ev("DX213"):
            if bild:
                # Uhr anhalten: jede Phase einzeln zeichnen
                A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev("F.rec=power()*3e5;F.eMax=1e14;F.eHp=1e14;1")
                A.ev(f"vis146('{k}');1");fs=[]
                for j in range(9):f=f'/tmp/gfrig/f{j}.jpg';A.pg.screenshot(path=f,type='jpeg',quality=60);fs.append((A.ev("performance.now()"),f))
                im=Image.new('RGB',(3*426,3*196))
                for j,(q,f) in enumerate(fs):im.paste(Image.open(f).resize((426,196)),((j%3)*426,(j//3)*196))
                im.save(f'/tmp/gfrig/dj_{k[8:]}.jpg');print(k,[round(q-fs[0][0]) for q,_ in fs]);A.pg.wait_for_timeout(1500);continue
            A.ev("F.rec=power()*3e5;F.eMax=1e14;F.eHp=1e14;1");n=A.ev(f"S.ms146.uses['{k}']||0");A.ev(f"S.ms146.eq=['{k}'].concat(DX213.filter(i=>i!=='{k}')).slice(0,10);1")
            for _ in range(8):
                A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev(f"act('ba','{k}')");A.pg.wait_for_timeout(500)
                if A.ev("F.busy"):A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000)
                if A.ev(f"S.ms146.uses['{k}']||0")>n:break
            d=A.ev("1e14-F.eHp");print('  Kampf',k,'%.2g'%d);assert d>0
        A.pg.wait_for_timeout(1200);print('Gegner gerade',A.ev("FT193===null"));A.ev("clearInterval(window.__iv);F.eHp=0;endF(true);1");A.pg.wait_for_timeout(1500);A.clean()
    if not bild:
        for _ in range(2):print('SQL',db.file(ROOT+'/update216.sql')[-60:])
        for g in(A,B):g.ev("srvSkills171(true);1")
        A.pg.wait_for_timeout(900);print('fehlt',A.ev("Object.keys(MISS171)"));assert not A.ev("Object.keys(MISS171).length");A.ev("S.ms146.eq=DX213.slice(0,10);save();1");A.sync();i=duel(A,B);A.pg.wait_for_timeout(1500)
        for k in A.ev("DX213.slice(0,3)"):
            db.q("update gf_duels set a_mp=100,b_mp=100,a_hp=1000,b_hp=1000,a_stu=null,b_stu=null,a_skn=null,b_skn=null,a_dodge=false,b_dodge=false where id=%s",(i,));A.ev('DZ.skN203=0;dzPoll()');A.pg.wait_for_timeout(1500);r=A.tap('dzact:sk:'+k);A.pg.wait_for_timeout(2500);h=db.q("select a_hp,b_hp from gf_duels where id=%s",(i,))[0];print('  Duell',k,r,h);assert min(h)<1000
        print('Fremder darf nicht:',db.rpc('gf_duel_act',dict(p_name='Dijari',p_pin='1234',p_id=i,p_act='sk:ms_gx_d_seele'))[1].get('message'))
    print('JS',A.errs[:6],B.errs[:4])

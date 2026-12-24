"""Bosse mit eigenen Angriffen: jeder der fünf, richtig und falsch beantwortet; ganzer Boss-Kampf (v190)"""
from rig2 import *
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
flat=len(sys.argv)<2
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Berta',stats=300,lvl=52,w=852,h=393,**(dict(flat=True,vrmoff=True) if flat else {}));A.clean()
    W=A.pg.wait_for_timeout
    def kampf(k,rec='power()*1.05'):
        A.ev("if(F){F.rtT&&clearTimeout(F.rtT);F=null;$('bt').hidden=true}MQ=[];CURM=null;open=false;$('ov').hidden=true;S.hp=maxHp();S.mp=maxMp();S.fat=0;1")
        A.ev("fight('Test-Gate',['a','b'],%s,()=>{},{mon:'Gletscherdrache',boss:1,hpMul:30,cap:.04});F.b208={L:['%s','%s','%s'],n:0,k:0,on:null};1"%(rec,k,k,k));W(1200)
        A.pg.wait_for_function("window.__GF.ev('!!(F&&(F.w208||F.b208.on))')",timeout=12000,polling=40)
    hp=lambda:A.ev("Math.round(S.hp/maxHp()*100)");lg=lambda:A.ev("[...document.querySelectorAll('#blog p')].map(e=>e.textContent).slice(-2)")
    for k in('zone','strahl'):
        for wie in('nichts','ausweichen','abwehr'):
            kampf(k);h=hp();W(300)
            if wie=='abwehr':A.ev("shieldOn57(true);BLK142={id:0,dz:false,t:0};1")
            if wie=='nichts':A.pg.screenshot(path=f'/tmp/gfrig/b_{k}.png')
            W(600 if k=='zone' else 700)
            if wie=='ausweichen':A.ev("dodge89();1")
            A.pg.wait_for_function("window.__GF.ev('!F||!F.w208')",timeout=5000,polling=30);W(130)
            if wie=='nichts':A.pg.screenshot(path=f'/tmp/gfrig/b_{k}2.png')
            W(250);d=h-hp();print(k,wie,'HP verloren %d%%'%d,lg()[-1][:80]);A.ev("blkUp142();1")
            assert (d<=7) if (k,wie) in(('zone','ausweichen'),('strahl','abwehr')) else d>3
    kampf('panzer');W(300);A.pg.screenshot(path='/tmp/gfrig/b_panzer.png');W(1200);A.pg.wait_for_function("window.__GF.ev('F&&!F.busy&&!F.ebusy')",timeout=8000,polling=30);e=A.ev("F.eHp/F.eMax");A.ev("bAct('atk');1");W(1500);e1=A.ev("F.eHp/F.eMax");A.pg.wait_for_function("window.__GF.ev('F&&!F.busy&&!F.ebusy')",timeout=8000,polling=30);on=A.ev("F.b208.on")
    sk=A.ev("SK.find(k=>!k.pas&&S.sk[k.id]&&inLoad81(k.id)&&S.mp>=k.mp).id");A.ev(f"bAct('{sk}');1");W(200);print('panzer: normaler Schlag %.2f%%'%((e-e1)*100),on,'→ Skill',sk,'→',A.ev("[F.b208.on,F.stun]"),lg());assert on=='panzer' and A.ev("F.b208.on") is None
    kampf('panzer');h=hp();A.ev("F.b208.end=performance.now()+400;1");W(2500);print('panzer nicht gebrochen: HP verloren',h-hp());assert A.ev("F.b208.on") is None
    kampf('zorn');W(200);A.pg.screenshot(path='/tmp/gfrig/b_zorn.png');t=time.time()
    while A.ev("F.b208.on")=='zorn' and time.time()-t<9:A.ev("if(!F.busy&&!F.ebusy)bAct('atk');1");W(60)
    print('zorn: %.1f s mit normalen Schlägen,'%(time.time()-t),lg());assert any('Unterbrochen' in x or 'nterbroch' in x for x in lg()) or A.ev("F.stun")>0
    kampf('zorn');h=hp();A.pg.wait_for_function("window.__GF.ev('!F.b208.on')",timeout=11000,polling=50);W(200);print('zorn nicht unterbrochen: HP verloren',h-hp())
    kampf('gift');h=hp();W(2300);A.pg.screenshot(path='/tmp/gfrig/b_gift.png');a=h-hp();A.ev("dodge89();1");W(200);print('gift: nach 2 s',a,'% → ausgewichen:',A.ev("F.b208.on"));assert A.ev("F.b208.on") is None and a>0
    # ganzer Kampf wie Weltboss/Gildenboss (gleich stark skaliert): wer richtig reagiert, wer gar nicht reagiert
    for nm,rec,hm,cap in(('Weltboss','power()*1.3',5,.12),('Gildenboss','power()*.9',4,.15)):
      for klug in(1,0):
        A.ev("F&&F.rtT&&clearTimeout(F.rtT);F=null;$('bt').hidden=true;MQ=[];CURM=null;open=false;$('ov').hidden=true;blkUp142();S.hp=maxHp();S.mp=maxMp();window.__w=null;1")
        A.ev(f"fight('{nm}',['a','b'],{rec},w=>{{window.__w=w}},{{mon:'Frostriese Hrym',boss:1,hpMul:{hm},cap:{cap}}});window.__sp=[];window.__k=null;window.__n=0;1");t=time.time()
        while time.time()-t<100 and A.ev("!!F"):
            A.ev("""(()=>{const K=%d,f=F;if(!f)return;const k=f.w208||(f.b208&&f.b208.on);if(k&&window.__k!==k)__sp.push(k);window.__k=k;if(K){if(k==='zone'||k==='gift'||f.tele140&&!k)dodge89();if(k==='strahl'){if(!BLK142){BLK142={id:0,dz:false,t:0};blkSet142(true)}return}if(BLK142)blkUp142()}if(f.busy||f.ebusy){window.__n=performance.now()+650;return}if(performance.now()<window.__n)return;const s=SK.find(q=>!q.pas&&S.sk[q.id]&&inLoad81(q.id)&&S.mp>=q.mp&&!(f.cd[q.id]>0));bAct(s&&(k!=='panzer'||K)?s.id:'atk')})();1"""%klug);W(110)
        print('ganzer Kampf',nm,'reagiert' if klug else 'reagiert nicht','%.0f s'%(time.time()-t),'gewonnen',A.ev("window.__w"),'HP übrig',hp(),'Spezialangriffe',A.ev("__sp"));W(500)
    print('Reste nach dem Kampf',A.ev("['bz208','gz208','pz208'].map(i=>!!$(i))"),'JS',A.errs[:5]);assert not A.errs

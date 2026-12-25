"""Ohrfeige des Jahrhunderts für Dijari 06 (v203): volles Level, etwas stärker als die Faust, Klatsch-Ton, Kampf, Duell, einmalig, andere nicht (update224.sql)"""
from rig2 import *
import wave,struct
mkdb(SQL_ALL+' app.sql arena171.sql '+ROOT+'/skills184.sql '+ROOT+'/gross190.sql '+ROOT+'/update201.sql');db=DB()
for _ in range(2):print('SQL',db.file(ROOT+'/update224.sql')[-150:].replace('\n',' '))
with sync_playwright() as p:
    br=launch(p);A=Game(br,db,'Dijari 06',stats=300,lvl=140,flat=True,vrmoff=True)
    for _ in range(35):
        if A.ev("!!S.lv224"):break
        A.clean();A.pg.wait_for_timeout(800)
    CH="(()=>{const M=ms146(),L=[...new Set([...M.set,...M.gift])];return {l:S.lvl,n:L.length,voll:L.every(i=>M.lv[i]===MS146[i].R.max),eq:M.eq.slice(0,2),neq:M.eq.length}})()"
    S1=dict(l=1,n=19,voll=True,eq=['ms_gx_d_urfaust','ms_gx_d_ohrfeige'],neq=10);r=A.ev(CH);print(r,A.ev("CURM&&CURM.t"));assert r==S1
    q=A.ev("[OF224,FI221,'ms_gx_d_weltbruch'].map(i=>Math.round(cfg146(i).mTot))");print('Stärke Ohrfeige/Faust/Weltbruch',q);assert 1.05<q[0]/q[1]<1.2
    # Ton: berechnen, ansehen, als Datei ablegen
    d=A.ev("(()=>{ac();const b=buf224(AC),a=b.getChannelData(0);return {r:b.sampleRate,d:Array.from(a).map(x=>Math.round(x*32000))}})()");w=wave.open('/tmp/gfrig/klatsche.wav','wb');w.setparams((1,2,d['r'],0,'NONE',''));w.writeframes(struct.pack('<%dh'%len(d['d']),*map(int,d['d'])));w.close()
    import numpy as np;x=np.array(d['d'])/32000;R=d['r'];pk=np.argmax(abs(x))/R*1000;f=np.abs(np.fft.rfft(x[:int(R*.03)]))**2;fr=np.fft.rfftfreq(int(R*.03),1/R);e=lambda a,b:f[(fr>=a)&(fr<b)].sum()/f.sum();rms=lambda a,b:np.sqrt((x[int(R*a):int(R*b)]**2).mean())
    print('Ton: lautester Punkt nach %.1f ms, 0–20 ms %.2f, 60–100 ms %.3f, Anteil 500–5000 Hz %.0f%%'%(pk,rms(0,.02),rms(.06,.1),100*e(500,5000)));assert pk<8 and rms(0,.02)>6*rms(.06,.1) and e(500,5000)>.5
    A.clean();A.sync();A.pg.reload();A.pg.wait_for_function('window.__GF');A.pg.wait_for_timeout(8000);r=A.ev(CH);print('neu geladen',r);assert r==S1;A.clean()
    B=Game(br,db,'Dijari',stats=300,lvl=52,flat=True,vrmoff=True);B.pg.wait_for_timeout(3000);assert B.ev("!S.sk[OF224]")
    A.ev("S.set.fx=true;window.__k=[];for(const k of ['klatsche','hit']){const o=SFX149[k];SFX149[k]=function(){window.__k.push(k);return o.apply(this,arguments)}};S.st.vit=9999;S.hp=maxHp();runGate(0,true);1");A.pg.wait_for_function("window.__GF.ev('!!F')",timeout=20000);A.pg.wait_for_timeout(5000);A.clean()
    A.ev("F.rec=power()*3e6;F.eMax=1e16;F.eHp=1e16;F.cap=1;1")
    for _ in range(8):
        A.pg.wait_for_function("window.__GF.ev('F&&!F.busy')",timeout=25000);A.ev("window.__k=[];S.hp=maxHp();S.mp=maxMp();F.pstun=0;act('ba',OF224)");A.pg.wait_for_timeout(2600)
        if A.ev("S.ms146.uses[OF224]||0")>0:break
    print('Kampf %.2g'%A.ev("1e16-F.eHp"),'Töne',A.ev("window.__k"),'Waffe wieder da',A.ev("!window.GF_NOWPN"));assert 'klatsche' in A.ev("window.__k") and A.ev("F.eHp<1e16&&!window.GF_NOWPN")
    A.ev("F.eHp=0;endF(true);1");A.pg.wait_for_timeout(2500);A.clean();A.ev("CURM=null;1");A.sync();B.clean();B.sync();A.ev("srvSkills171(true);1");B.ev("S.set.fx=true;window.__k=[];{const o=SFX149.klatsche;SFX149.klatsche=function(){window.__k.push(1);return o.apply(this,arguments)}};1");i=duel(A,B);A.pg.wait_for_timeout(1500);print('fehlt',A.ev("Object.keys(MISS171)"))
    db.q("update gf_duels set a_mp=100,b_mp=100,a_skn=null,b_skn=null where id=%s",(i,));A.ev('DZ.skN203=0;dzPoll()');A.pg.wait_for_timeout(1500);print('Duell Knopf',A.tap('dzact:sk:ms_gx_d_ohrfeige'));A.pg.wait_for_timeout(3500);print('Klatsche beim Gegner gehört',B.ev("window.__k.length"));sofort()
    m='a' if db.q("select a from gf_duels where id=%s",(i,))[0][0]=='Dijari 06' else 'b';h='b' if m=='a' else 'a'
    def avg(s,el='false',n=60):
        t=0
        for _ in range(n):
            db.q(f"update gf_duels set status='active',winner=null,a_hp=1000,b_hp=1000,a_kk=1000,b_kk=1000,a_mp=100,b_mp=100,a_cd='{{}}',b_cd='{{}}',a_at=now()-interval '5 s',b_at=now()-interval '5 s',a_dodge=false,b_dodge=false,a_blk=null,b_blk=null,a_stu=null,b_stu=null,a_skn=null,b_skn=null,a_ch=null,b_ch=null,{m}_el={el},log='[]' where id=%s",(i,))
            c,z=db.rpc('gf_duel_act',dict(p_name='Dijari 06',p_pin='1234',p_id=i,p_act='sk:'+s));assert c==200,z
            t+=1000-db.q(f"select {h}_hp from gf_duels where id=%s",(i,))[0][0]
        return t/n
    a,b,c=avg('ms_gx_d_ohrfeige'),avg('ms_gx_d_urfaust'),avg('ms_gx_d_ohrfeige','true');print('Duell Ohrfeige %.0f, Faust %.0f, Ohrfeige mit Aura %.0f'%(a,b,c));assert b<a<700 and c<900
    print('JS',A.errs[:4],B.errs[:4])

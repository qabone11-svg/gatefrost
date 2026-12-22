/* ===== Update 149: Neue Klänge – entspannte Menü-Musik und passende Soundeffekte ===== */
/* ---------- 1) Klang-Bausteine (weich, mit Hall statt piepsiger Töne) ---------- */
let RV149=null;
function rv149(){if(RV149&&RV149.a===AC)return RV149.in;const a=AC,len=Math.floor(a.sampleRate*2.4),b=a.createBuffer(2,len,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
 const cv=a.createConvolver();cv.buffer=b;const g=a.createGain();g.gain.value=.32;cv.connect(g);g.connect(FX);RV149={a,in:cv};return cv}
function env149(g,t,v,att,dur,rel){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);if(rel){g.gain.setValueAtTime(v,t+Math.max(att,dur-rel));g.gain.exponentialRampToValueAtTime(.0001,t+dur)}else g.gain.exponentialRampToValueAtTime(.0001,t+dur)}
function out149(g,o){g.connect(o&&o.out||FX);if(o&&o.rv){const s=AC.createGain();s.gain.value=o.rv;g.connect(s);s.connect(o.rvIn||rv149())}}
/* Ton: f→f2, Hüllkurve, optional Filter */
function os149(t,f,dur,vol,o){o=o||{};const a=AC,x=a.createOscillator(),g=a.createGain();x.type=o.type||'sine';x.frequency.setValueAtTime(f,t);if(o.f2)x.frequency.exponentialRampToValueAtTime(Math.max(1,o.f2),t+(o.fd||dur));if(o.det)x.detune.value=o.det;
 let n=x;if(o.lp||o.hp||o.bp){const fl=a.createBiquadFilter();fl.type=o.lp?'lowpass':o.hp?'highpass':'bandpass';fl.frequency.setValueAtTime(o.lp||o.hp||o.bp,t);if(o.q)fl.Q.value=o.q;if(o.lp2)fl.frequency.exponentialRampToValueAtTime(o.lp2,t+dur);x.connect(fl);n=fl}
 env149(g,t,vol,o.att||.005,dur,o.rel);n.connect(g);out149(g,o);x.start(t);x.stop(t+dur+.05)}
/* Rauschen mit Filter-Verlauf */
function nz149(t,dur,vol,o){o=o||{};const a=AC,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;s.loop=true;s.playbackRate.value=o.pr||1;fl.type=o.type||'bandpass';fl.frequency.setValueAtTime(o.f||1000,t);if(o.f2)fl.frequency.exponentialRampToValueAtTime(o.f2,t+(o.fd||dur));fl.Q.value=o.q||1;
 env149(g,t,vol,o.att||.004,dur,o.rel);s.connect(fl);fl.connect(g);out149(g,o);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
/* Glocke / Metall / Kristall (FM) */
function bell149(t,f,dur,vol,o){o=o||{};const a=AC,c=a.createOscillator(),m=a.createOscillator(),mg=a.createGain(),g=a.createGain();c.frequency.value=f;m.frequency.value=f*(o.r||1.41);
 mg.gain.setValueAtTime(f*(o.idx||2.2),t);mg.gain.exponentialRampToValueAtTime(f*.05,t+dur);m.connect(mg);mg.connect(c.frequency);env149(g,t,vol,o.att||.002,dur);c.connect(g);out149(g,o);c.start(t);m.start(t);c.stop(t+dur+.05);m.stop(t+dur+.05)}
/* Zupfton (wie Harfe/Klavier, weich) */
function pl149(t,f,dur,vol,o){o=o||{};os149(t,f,dur,vol,{type:'triangle',lp:o.lp||2200,lp2:400,att:.004,out:o.out,rv:o.rv,rvIn:o.rvIn});os149(t,f*2,dur*.5,vol*.25,{type:'sine',att:.003,out:o.out,rv:o.rv,rvIn:o.rvIn})}
const boom149=(t,v,f)=>{os149(t,f||95,.55,v,{f2:38,fd:.45});nz149(t,.45,v*.7,{type:'lowpass',f:1400,f2:90})};
const whoosh149=(t,d,v,f1,f2)=>nz149(t,d,v,{type:'bandpass',f:f1||500,f2:f2||3200,q:1.6,att:d*.35,rel:d*.4});
/* ---------- 2) Soundeffekte ---------- */
const SFX149={
 click:t=>{os149(t,1500,.045,.05,{f2:900});nz149(t,.02,.03,{type:'highpass',f:5000})},
 coin:t=>{bell149(t,1568,.3,.07,{r:2,idx:1.2,rv:.25});bell149(t+.07,2093,.45,.06,{r:2,idx:1.2,rv:.3})},
 sys:t=>{bell149(t,880,.9,.06,{r:2,idx:1,rv:.5});bell149(t+.12,1319,1.1,.05,{r:2,idx:1,rv:.5})},
 /* Level Up: aufsteigender Glanz, Glocken-Arpeggio, warmer Akkord */
 lvl:t=>{whoosh149(t,.55,.1,350,3600);boom149(t+.02,.22,110);[523,659,784,1047,1319,1568].forEach((f,i)=>bell149(t+.06+i*.085,f,.9,.07,{r:2,idx:1.1,rv:.45}));
  [262,330,392,523].forEach(f=>os149(t+.12,f,1.8,.035,{type:'triangle',lp:2200,att:.25,rel:1,rv:.5}));for(let i=0;i<8;i++)bell149(t+.6+i*.06,2600+Math.random()*1800,.35,.025,{r:3.1,idx:.8,rv:.6})},
 win:t=>{boom149(t,.3,90);[[392,.0],[392,.16],[523,.32]].forEach(([f,d],i)=>{[1,1.26,1.5].forEach(k=>os149(t+d,f*k*(i<2?.75:1),i<2?.14:1.2,.045,{type:'sawtooth',lp:1800,att:.02,rel:i<2?0:.6,rv:.3}))});boom149(t+.32,.25,70);for(let i=0;i<6;i++)bell149(t+.4+i*.07,1800+i*260,.5,.025,{r:2,rv:.5})},
 lose:t=>{[440,349,294].forEach((f,i)=>pl149(t+i*.32,f,1.4,.07,{lp:1200,rv:.5}));os149(t,110,2,.06,{type:'triangle',lp:400,att:.4,rel:1})},
 /* Alarm (Dungeon Break, Boss, Herausforderung): Kriegshorn und Trommeln */
 alarm:t=>{[0,.32].forEach(d=>{boom149(t+d,.35,70);nz149(t+d,.08,.15,{type:'bandpass',f:1800,q:.8})});[110,165,220].forEach(f=>os149(t+.05,f,1.15,.06,{type:'sawtooth',f2:f*1.06,fd:.3,lp:500,lp2:1100,att:.12,rel:.4,rv:.35}));nz149(t,1.3,.08,{type:'lowpass',f:160,att:.2,rel:.6})},
 /* Gegner holt aus: dumpfes Ansaugen statt Piepen */
 tele:t=>{whoosh149(t,.4,.09,240,1300);os149(t,70,.45,.07,{type:'sawtooth',f2:110,lp:300,att:.25})},
 hit:t=>{os149(t,160,.16,.32,{f2:52});nz149(t,.05,.22,{type:'bandpass',f:2400,q:.9});nz149(t,.12,.18,{type:'lowpass',f:900,f2:180})},
 crit:t=>{os149(t,120,.35,.4,{f2:40});nz149(t,.06,.3,{type:'bandpass',f:3000,q:.8});nz149(t,.3,.25,{type:'lowpass',f:2200,f2:100});bell149(t,1700,.4,.05,{r:2.76,idx:3,rv:.3})},
 swish:t=>{whoosh149(t,.22,.2,700,4200);nz149(t+.03,.12,.06,{type:'highpass',f:5000})},
 thud:t=>{os149(t,95,.22,.32,{f2:42});nz149(t,.1,.2,{type:'lowpass',f:700,f2:150})},
 clang:t=>{bell149(t,1250,.55,.09,{r:2.76,idx:3.5,rv:.25});bell149(t,1870,.4,.05,{r:3.1,idx:2});nz149(t,.04,.18,{type:'highpass',f:4500})},
 magic:t=>{[1047,1319,1568,2093].forEach((f,i)=>bell149(t+i*.05,f,.6,.04,{r:2,idx:1,rv:.5}));nz149(t,.5,.05,{type:'highpass',f:4000,f2:9000,att:.1})},
 shield:t=>{os149(t,300,.5,.08,{f2:620,type:'triangle',att:.03});bell149(t+.05,1200,.7,.05,{r:2,idx:1.4,rv:.45});nz149(t,.4,.05,{type:'bandpass',f:800,f2:3000,att:.1})},
 step:t=>nz149(t,.06,.09,{type:'lowpass',f:420,f2:150}),
 drink:t=>{for(let i=0;i<3;i++)os149(t+i*.13,420+i*60,.08,.07,{f2:760});bell149(t+.45,1568,.6,.05,{r:2,idx:1,rv:.5})},
 arise:t=>{os149(t,62,2,.32,{f2:40});nz149(t,1.6,.13,{type:'lowpass',f:120,f2:2600,att:.6,rel:.6});[147,220,294].forEach(f=>os149(t+.2,f,2.2,.04,{type:'sawtooth',lp:700,att:.7,rel:1.2,rv:.5}));bell149(t+1,880,1.4,.05,{r:2,idx:1,rv:.6})},
 fuse:t=>{os149(t,80,1.2,.2,{f2:200,type:'triangle'});whoosh149(t,1,.1,200,2500);bell149(t+1,1319,1,.06,{r:2,rv:.5})},
 skill:t=>{whoosh149(t,.4,.12,400,2600);bell149(t+.05,1175,.6,.04,{r:2,idx:1.4,rv:.4})},
 /* Skill-Fortschritt */
 evo:t=>{whoosh149(t,.6,.1,300,3000);[392,494,587,784,988].forEach((f,i)=>bell149(t+.1+i*.09,f*2,.9,.06,{r:2,idx:1,rv:.55}));os149(t+.2,196,1.5,.06,{type:'triangle',lp:1500,att:.3,rel:.8,rv:.5})},
 master:t=>{SFX149.lvl(t);boom149(t+.5,.3,70);[523,784,1047].forEach(f=>os149(t+.6,f,2.2,.035,{type:'sawtooth',lp:1800,att:.4,rel:1.2,rv:.6}))},
 lvup:t=>{bell149(t,1319,.5,.05,{r:2,idx:1,rv:.4});bell149(t+.08,1760,.6,.045,{r:2,idx:1,rv:.4})},
 /* Monster: Brüllen statt Gebrabbel */
 v_beast:t=>{nz149(t,.55,.22,{type:'bandpass',f:750,f2:380,q:3,att:.05,rel:.25});os149(t,125,.55,.13,{type:'sawtooth',f2:78,lp:520,att:.04,rel:.25})},
 v_dragon:t=>{nz149(t,1,.25,{type:'bandpass',f:520,f2:230,q:2.5,att:.08,rel:.4});os149(t,82,1,.18,{type:'sawtooth',f2:48,lp:420,att:.06,rel:.4});nz149(t,1.1,.12,{type:'lowpass',f:180,att:.2,rel:.5})},
 v_brute:t=>{nz149(t,.45,.22,{type:'bandpass',f:620,f2:320,q:3,att:.03,rel:.2});os149(t,105,.45,.14,{type:'sawtooth',f2:72,lp:480,att:.03,rel:.2});os149(t,60,.3,.2,{f2:40})},
 v_spider:t=>{nz149(t,.4,.12,{type:'highpass',f:3200,att:.03,rel:.2});for(let i=0;i<4;i++)nz149(t+i*.06,.02,.12,{type:'bandpass',f:2600,q:4})},
 v_caster:t=>{nz149(t,.7,.12,{type:'bandpass',f:1600,f2:700,q:6,att:.15,rel:.3,rv:.4});os149(t,330,.7,.03,{type:'sine',f2:260,att:.2,rel:.3,rv:.4})},
 v_small:t=>{nz149(t,.22,.12,{type:'bandpass',f:1500,f2:900,q:4,att:.02});os149(t,520,.12,.04,{type:'triangle',f2:420})},
 v_knight:t=>{nz149(t,.3,.16,{type:'bandpass',f:700,f2:450,q:3,att:.03});bell149(t+.05,900,.35,.04,{r:2.76,idx:2})},
 v_die:t=>{nz149(t,1.1,.22,{type:'bandpass',f:650,f2:160,q:2.5,att:.05,rel:.6});os149(t,140,1.1,.14,{type:'sawtooth',f2:38,lp:500,att:.05,rel:.6});boom149(t+.7,.25,60)}};
/* Skill-Klänge je Element: beim Zaubern und beim Treffer */
const ELS149={
 feuer:{c:t=>{whoosh149(t,.45,.13,300,1500);for(let i=0;i<8;i++)nz149(t+.05+i*.045,.03,.06,{type:'bandpass',f:1200+Math.random()*2500,q:3})},i:(t,k)=>{boom149(t,.28+k*.05,90);for(let i=0;i<6;i++)nz149(t+.05+i*.05,.04,.05,{type:'bandpass',f:1500+Math.random()*2000,q:3})}},
 wasser:{c:t=>{nz149(t,.5,.12,{type:'lowpass',f:2600,f2:500,att:.1});for(let i=0;i<5;i++)os149(t+i*.06,300+Math.random()*500,.07,.05,{f2:900})},i:(t,k)=>{nz149(t,.6,.22+k*.03,{type:'bandpass',f:1400,f2:350,q:.8});os149(t,110,.3,.2,{f2:50})}},
 eis:{c:t=>{for(let i=0;i<4;i++)bell149(t+i*.06,2200+Math.random()*1800,.5,.04,{r:3.5,idx:1.4,rv:.45});nz149(t,.5,.05,{type:'highpass',f:6000,att:.2})},i:(t,k)=>{nz149(t,.12,.25,{type:'highpass',f:2500});for(let i=0;i<6;i++)bell149(t+i*.03,2800+Math.random()*2400,.35,.035,{r:3.7,idx:1.6,rv:.35});os149(t,130,.25,.18,{f2:60})}},
 wind:{c:t=>whoosh149(t,.5,.14,500,2600),i:(t,k)=>{whoosh149(t,.25,.16,900,4200);whoosh149(t+.08,.2,.1,1200,5000)}},
 erde:{c:t=>{nz149(t,.6,.16,{type:'lowpass',f:160,att:.15});os149(t,48,.6,.15,{att:.1})},i:(t,k)=>{boom149(t,.38+k*.04,80);for(let i=0;i<5;i++)nz149(t+.06+i*.05,.06,.1,{type:'lowpass',f:500+Math.random()*400})}},
 dunkel:{c:t=>{os149(t,55,.8,.14,{type:'sawtooth',lp:300,att:.35,rel:.3,rv:.4});nz149(t,.7,.1,{type:'bandpass',f:200,f2:900,q:2,att:.5,rv:.4})},i:(t,k)=>{boom149(t,.32+k*.04,70);nz149(t,.5,.1,{type:'bandpass',f:500,f2:150,q:2,rv:.5})}},
 licht:{c:t=>{[1047,1319,1568].forEach((f,i)=>bell149(t+i*.05,f,1,.04,{r:2,idx:.9,rv:.6}));os149(t,523,.9,.04,{type:'triangle',att:.2,rel:.5,rv:.5})},i:(t,k)=>{bell149(t,2093,.8,.06,{r:2,idx:1.2,rv:.5});whoosh149(t,.35,.1,3000,700);os149(t,140,.25,.15,{f2:60})}},
 blitz:{c:t=>{os149(t,55,.18,.07,{type:'square',lp:1400});nz149(t,.25,.08,{type:'highpass',f:3000,att:.05})},i:(t,k)=>{nz149(t,.07,.4,{type:'highpass',f:1800});nz149(t+.03,1.1,.22+k*.03,{type:'lowpass',f:320,f2:60,att:.02});os149(t,52,.7,.2,{f2:35})}},
 schwert:{c:t=>{bell149(t,2400,.45,.05,{r:1.5,idx:2.5,rv:.3});whoosh149(t+.02,.25,.14,800,4200)},i:(t,k)=>{nz149(t,.07,.22,{type:'bandpass',f:3200,q:1});os149(t,150,.14,.25,{f2:55});bell149(t,1500,.3,.03,{r:2.76,idx:3})}}};
function skSnd149(X,c,ms){if(!S||!S.set.fx||!ac()||!X)return;const t=AC.currentTime,E=ELS149[X.el]||ELS149.schwert,k=X.r||0,h=Math.min(4,Math.max(1,c&&c.hits||1));
 try{E.c(t);if(X.kind==='tf'){whoosh149(t,1,.12,150,3000);os149(t,90,1.1,.12,{type:'sawtooth',f2:180,lp:600,att:.4,rel:.4,rv:.4})}
  if(X.kind==='heal')SFX149.magic(t+.05);else if(X.kind==='shield')SFX149.shield(t+.05);else if(X.kind==='summon')SFX149.arise(t);
  const ti=t+Math.max(.08,(ms||400)/1000-.03);if(X.kind==='hit'||X.kind==='field'){for(let i=0;i<h;i++)E.i(ti+i*.07,k);if(k>=3)boom149(ti,.4,60)}}catch(e){}}
/* ---------- 3) Einhängen ---------- */
{const o=sfx;sfx=function(k){if(k==='skill'&&typeof SK30!=='undefined'&&SK30&&isMS146(SK30.id))return;const f=SFX149[k];if(f){if(!S||!S.set.fx||!ac())return;try{f(AC.currentTime)}catch(e){}return}return o.apply(this,arguments)}}
{const o=vis146;vis146=function(id,c,support){const X=MS146[id];try{if(X)skSnd149(X,c||cfg146(id),IMP146[X.vis]||450)}catch(e){}return o.apply(this,arguments)}}
MSL146.forEach(X=>{try{SKS30[X.id]=()=>{}}catch(e){}});
/* ---------- 4) Musik: ruhige Menü-Stücke (weiche Flächen, Harfe, Hall), Kampfmusik weicher ---------- */
Object.assign(TRACKS,{
 home1:{n:'Stiller Schnee',bpm:64,calm:1,ch:[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,65]],mel:[[0,null,null,2,null,null,1,null,null,null,3,null,2,null,null,null],[1,null,null,null,2,null,3,null,null,2,null,null,1,null,null,null],[2,null,null,1,null,null,0,null,null,null,1,null,null,2,null,null],[3,null,null,2,null,null,1,null,0,null,null,null,null,null,null,null]],pad:.026},
 home2:{n:'Waldlicht',bpm:58,calm:1,ch:[[50,57,60,64],[46,53,57,62],[53,60,64,67],[48,55,59,62]],mel:[[2,null,null,null,3,null,null,2,null,null,1,null,null,null,null,null],[3,null,null,null,2,null,null,null,1,null,null,2,null,null,null,null],[1,null,null,2,null,null,3,null,null,null,2,null,null,null,1,null],[0,null,null,null,1,null,null,2,null,null,null,null,null,null,null,null]],pad:.028},
 home3:{n:'Abendfeuer',bpm:70,calm:1,ch:[[52,59,62,67],[48,55,59,64],[55,62,66,69],[50,57,62,66]],mel:[[1,null,2,null,null,null,3,null,null,2,null,null,1,null,null,null],[2,null,null,null,1,null,null,null,2,null,3,null,null,null,null,null],[3,null,null,2,null,1,null,null,null,null,2,null,null,null,null,null],[1,null,null,null,0,null,null,null,null,null,null,null,null,null,null,null]],pad:.024}});
let MRV149=null;
function mrv149(){if(MRV149&&MRV149.a===AC&&MRV149.m===mus)return MRV149.in;const a=AC,len=Math.floor(a.sampleRate*3.2),b=a.createBuffer(2,len,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 const cv=a.createConvolver();cv.buffer=b;const g=a.createGain();g.gain.value=.55;cv.connect(g);g.connect(mus.g);MRV149={a,m:mus,in:cv};return cv}
{const o=beat;beat=function(s,t){const T=mus&&mus.T;if(!T)return;if(!T.calm){try{drive149(T,s,t)}catch(e){return o.apply(this,arguments)}return}
 const bar=Math.floor(s/16)%4,c=T.ch[bar],st=s%16,g=mus.g,sp=mus.spb,rvIn=mrv149(),O={out:g,rv:.7,rvIn};
 if(st===0){const L=sp*16;c.forEach((m,i)=>{const f=mf(m);os149(t,f,L+1.2,T.pad*(i?1:1.2),{type:'triangle',lp:900+i*120,att:1.4,rel:1.6,out:g,rv:.8,rvIn});os149(t,f,L+1.2,T.pad*.6,{type:'sine',det:7,att:1.6,rel:1.6,out:g,rv:.6,rvIn})});
  os149(t,mf(c[0]-24),sp*15,.09,{type:'sine',att:.3,rel:1.2,out:g})}
 if(st===8)os149(t,mf(c[0]-24),sp*8,.05,{type:'sine',att:.2,rel:.6,out:g});
 const M=T.mel&&T.mel[bar],n=M&&M[st];if(n!==null&&n!==undefined)pl149(t,mf(c[n%c.length]+12),2.2,.055,O);
 if((st===6||st===14)&&Math.random()<.35)bell149(t,mf(c[Math.floor(Math.random()*c.length)]+36),1.6,.012,{r:2,idx:.6,out:g,rv:.9,rvIn})}}
/* Kampfmusik: gleiche Stücke, aber mit weichen Instrumenten statt schriller Töne */
function drive149(T,s,t){const c=T.ch[Math.floor(s/16)%4],st=s%16,g=mus.g,sp=mus.spb,rvIn=mrv149();
 if(st===0)c.forEach(m=>os149(t,mf(m),sp*16,Math.min(.02,T.pad*.8),{type:'triangle',lp:1100,att:.25,rel:.5,out:g,rv:.3,rvIn}));
 if(T.bass.includes(st)){os149(t,mf(c[0]-24),sp*1.7,.09,{type:'sawtooth',lp:280,att:.008,out:g});os149(t,mf(c[0]-24),sp*1.7,.1,{type:'sine',att:.008,out:g})}
 if(T.arp&&st%T.arp===0){const m=c[(st/T.arp)%3]+T.arpOct+(st>=8&&T.arp<4?12:0);pl149(t,mf(m),sp*2.4,.03,{lp:2400,out:g,rv:.25,rvIn})}
 if(T.lead){const L=T.lead[st];if(L!==null&&L!==undefined)pl149(t,mf(c[L]+24),sp*4,.04,{lp:3000,out:g,rv:.35,rvIn})}
 if(T.kick.includes(st))os149(t,125,.2,.28,{f2:42,out:g});
 if(T.snare.includes(st)){nz149(t,.15,.07,{type:'bandpass',f:1900,q:.7,out:g});os149(t,200,.08,.05,{f2:140,out:g})}
 if(T.hat&&st%T.hat===(T.hat>1?T.hat/2:0))nz149(t,.03,.02,{type:'highpass',f:7800,out:g})}
/* Der Musiktitel-Wechsel im Menü bleibt; die Lautstärke der ruhigen Stücke etwas leiser */
{const o=startMusic;startMusic=function(){o.apply(this,arguments);try{if(mus&&mus.T&&mus.T.calm){mus.g.gain.cancelScheduledValues(AC.currentTime);mus.g.gain.setValueAtTime(0,AC.currentTime);mus.g.gain.linearRampToValueAtTime(.16,AC.currentTime+3);mus.dl.disconnect()}}catch(e){}}}

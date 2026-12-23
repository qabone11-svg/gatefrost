
/* ===== Update 174: Angenehme Soundeffekte – weich und warm, jeder Ton klingt jedes Mal etwas anders, Wiederholungen werden leiser =====
   Vorher störte auf Dauer: viele hohe Glocken und Zischen, harte Anschläge, und jeder Treffer klang genau gleich.
   Gilt für ALLE Effekte (auch alte), weil die Klang-Bausteine selbst weicher werden. Die Musik (eigener Ausgang) bleibt unverändert. */
const PV174={p:1,g:1};
/* ---------- 1) Gesamtklang: Höhen sanft absenken, laute Spitzen abfangen ---------- */
function bus174(a,fx,dest){const hs=a.createBiquadFilter(),lp=a.createBiquadFilter(),c=a.createDynamicsCompressor(),g=a.createGain();
 hs.type='highshelf';hs.frequency.value=2200;hs.gain.value=-7;lp.type='lowpass';lp.frequency.value=6000;lp.Q.value=.5;
 c.threshold.value=-20;c.knee.value=12;c.ratio.value=4;c.attack.value=.004;c.release.value=.18;g.gain.value=.72;
 fx.disconnect();fx.connect(hs);hs.connect(lp);lp.connect(c);c.connect(g);g.connect(dest)}
let BUS174=null;
{const o=ac;ac=function(){const r=o.apply(this,arguments);try{if(AC&&FX&&BUS174!==AC){BUS174=AC;bus174(AC,FX,AC.destination)}}catch(e){try{FX.connect(AC.destination)}catch(x){}}return r}}
/* ---------- 2) Klang-Bausteine: hohe Töne eine Oktave tiefer, weniger Metall, weicherer Anschlag ---------- */
const fold174=(f,m)=>{while(f>m)f/=2;return f};
{const o=os149;os149=function(t,f,dur,vol,q){if(q&&q.out)return o.apply(this,arguments);q=Object.assign({},q);const f0=fold174(f,1300),k=f0/f*PV174.p;
 if(q.f2)q.f2=q.f2*k;if(q.type==='square'){q.type='triangle'}q.att=Math.max(.007,q.att||0);return o(t,f*k,dur,vol*PV174.g,q)}}
{const o=nz149;nz149=function(t,dur,vol,q){if(q&&q.out)return o.apply(this,arguments);q=Object.assign({},q);let v=vol*.8;
 if(q.type==='highpass'){q.type='bandpass';q.q=.6;v*=.6}const c=x=>Math.min(2400,x*PV174.p);q.f=c(q.f||1000);if(q.f2)q.f2=c(q.f2);q.att=Math.max(.007,q.att||0);return o(t,Math.max(.03,dur),v*PV174.g,q)}}
{const o=bell149;bell149=function(t,f,dur,vol,q){if(q&&q.out)return o.apply(this,arguments);q=Object.assign({},q);q.idx=(q.idx||2.2)*.4;q.att=Math.max(.008,q.att||0);return o(t,fold174(f,1100)*PV174.p,dur,vol*.8*PV174.g,q)}}
{const o=tone;tone=function(f,t,dur,type,vol,dest,f2,lp){if(dest!==FX)return o.apply(this,arguments);const k=fold174(f,1300)/f*PV174.p,sq=type==='square';
 return o(f*k,t,dur,sq?'triangle':type,vol*.8*PV174.g,dest,f2?Math.min(1600,f2*k):f2,lp?Math.min(lp,1500):type==='sawtooth'?1200:lp)}}
{const o=noise;noise=function(t,dur,vol,dest,type,f,f2){if(dest!==FX)return o.apply(this,arguments);const hp=type==='highpass',c=x=>Math.min(2400,x*PV174.p);
 return o(t,dur,vol*(hp?.4:.65)*PV174.g,dest,hp?'bandpass':type,c(f),f2?c(f2):f2)}}
/* ---------- 3) Die häufigsten Klänge neu ---------- */
const V174={},pick174=(k,n)=>{let i=Math.floor(Math.random()*n);if(i===V174[k])i=(i+1)%n;V174[k]=i;return i};
const knock174=(t,f,v)=>{os149(t,f,.09,v,{f2:f*.7,type:'triangle',lp:900});nz149(t,.03,v*.4,{type:'lowpass',f:700})};
const thump174=(t,f,v,d)=>{os149(t,f,d||.16,v,{f2:f*.42});nz149(t,(d||.16)*.7,v*1.25,{type:'bandpass',f:900,f2:380,q:.7})};
/* Warme Töne aus einer Fünftonleiter (passt immer zur Musik) */
const warm174=(t,f,d,v,rv)=>{os149(t,f,d,v,{type:'triangle',lp:1500,lp2:500,att:.012,rv:rv||.3});os149(t,f*2,d*.5,v*.18,{att:.012,rv:rv||.3})};
Object.assign(SFX149,{
 click:t=>knock174(t,[360,400,330][pick174('click',3)],.075),
 coin:t=>{const b=[523,587,659][pick174('coin',3)];warm174(t,b,.22,.055);warm174(t+.075,b*1.5,.35,.045)},
 sys:t=>{warm174(t,440,.7,.06,.45);warm174(t+.13,659,.9,.048,.45)},
 lvup:t=>{warm174(t,523,.4,.08,.35);warm174(t+.1,784,.55,.07,.4)},
 hit:t=>{const i=pick174('hit',4);thump174(t,[125,140,112,132][i],[.27,.25,.29,.26][i],[.15,.13,.17,.14][i]);if(i%2)nz149(t,.06,.1,{type:'bandpass',f:1100,f2:600,q:.8})},
 crit:t=>{thump174(t,105,.36,.3);nz149(t,.22,.3,{type:'bandpass',f:1100,f2:320,q:.7});warm174(t+.01,330,.3,.05,.3)},
 step:t=>nz149(t,.07,.16,{type:'lowpass',f:520,f2:200}),
 thud:t=>thump174(t,[90,82,98][pick174('thud',3)],.26,.2),
 swish:t=>{const i=pick174('swish',3);nz149(t,[.2,.24,.17][i],.3,{type:'bandpass',f:[420,350,500][i],f2:[1500,1250,1800][i],q:1,att:.06,rel:.1})},
 clang:t=>{const f=[392,440,349][pick174('clang',3)];bell149(t,f,.32,.12,{r:1.5,idx:2.4,rv:.2});thump174(t,170,.13,.1)},
 skill:t=>{whoosh149(t,.4,.11,280,1200);warm174(t+.05,440,.5,.06,.4)},
 tele:t=>{nz149(t,.4,.09,{type:'bandpass',f:200,f2:700,q:1.2,att:.18,rel:.15});os149(t,65,.42,.09,{f2:95,att:.2})},
 drink:t=>{for(let i=0;i<3;i++)os149(t+i*.13,300+i*45,.08,.07,{f2:500,att:.015});warm174(t+.42,523,.45,.05,.4)},
 lvl:t=>{thump174(t,95,.12,.4);[262,330,392,523,659,784].forEach((f,i)=>warm174(t+.04+i*.09,f,.8,.075,.45));[262,330,392].forEach(f=>os149(t+.15,f,1.6,.03,{type:'triangle',lp:1200,att:.3,rel:.9,rv:.5}))},
 evo:t=>{whoosh149(t,.6,.08,250,1100);[294,392,494,587,784].forEach((f,i)=>warm174(t+.1+i*.1,f,.8,.075,.5));os149(t+.2,196,1.4,.05,{type:'triangle',lp:900,att:.3,rel:.8,rv:.5})},
 win:t=>{thump174(t,90,.22,.35);[[392,0],[494,.15],[587,.3]].forEach(([f,d],i)=>[.5,.75,1].forEach(k=>os149(t+d,f*k,i<2?.28:1.3,.05,{type:'triangle',lp:1400,att:.025,rel:i<2?.12:.8,rv:.35})))},
 alarm:t=>{[0,.34].forEach(d=>thump174(t+d,72,.32,.4));[98,147].forEach(f=>os149(t+.06,f,1.1,.075,{type:'triangle',f2:f*1.06,fd:.35,lp:600,att:.18,rel:.5,rv:.3}))},
 v_beast:t=>{nz149(t,.5,.17,{type:'lowpass',f:520,f2:230,q:1.4,att:.07,rel:.28});os149(t,105,.5,.12,{type:'sawtooth',f2:68,lp:320,att:.06,rel:.28})},
 v_brute:t=>{nz149(t,.42,.16,{type:'lowpass',f:430,f2:200,q:1.4,att:.05,rel:.24});os149(t,88,.42,.14,{type:'sawtooth',f2:60,lp:300,att:.05,rel:.24})},
 v_dragon:t=>{nz149(t,1,.2,{type:'lowpass',f:420,f2:160,q:1.3,att:.12,rel:.5});os149(t,74,1,.15,{type:'sawtooth',f2:45,lp:280,att:.1,rel:.5})},
 v_spider:t=>{for(let i=0;i<4;i++)nz149(t+i*.075,.05,.6,{type:'bandpass',f:900+i*90,q:2.5})},
 v_caster:t=>{nz149(t,.7,.12,{type:'bandpass',f:600,f2:330,q:2,att:.2,rel:.35,rv:.4});os149(t,196,.7,.06,{f2:156,att:.2,rel:.35,rv:.4})},
 v_small:t=>{os149(t,290,.15,.13,{type:'triangle',f2:215,lp:900,att:.02});nz149(t,.14,.09,{type:'bandpass',f:700,f2:450,q:1.5,att:.02})},
 v_knight:t=>{nz149(t,.3,.17,{type:'lowpass',f:480,f2:260,q:1.3,att:.04});bell149(t+.05,294,.3,.06,{r:1.5,idx:2,rv:.2})},
 v_die:t=>{nz149(t,.9,.15,{type:'lowpass',f:460,f2:110,q:1.2,att:.07,rel:.6});os149(t,115,.9,.11,{type:'sawtooth',f2:40,lp:300,att:.07,rel:.6})}});
/* ---------- 4) Wiederholungen: jedes Mal leicht andere Tonhöhe, schnelle Folgen werden leiser, Monster brüllen nicht ständig ---------- */
const R174={};
const GAP174={hit:.06,thud:.06,swish:.08,click:.04,coin:.08,step:.12,clang:.08,arise:.35,alarm:.6,sys:.25,v_beast:5,v_brute:5,v_spider:5,v_caster:5,v_small:5,v_knight:5,v_dragon:5};
/* liefert Lautstärke 0…1 (0 = dieses Mal weglassen) */
function rep174(k,gap){const n=performance.now()/1000,q=R174[k]||(R174[k]={t:-99,h:0});if(gap&&n-q.t<gap)return 0;q.h=Math.max(0,q.h-(n-q.t)*.9);q.t=n;const g=Math.max(.45,1-q.h*.13);q.h=Math.min(6,q.h+1);return g}
function vary174(g,fn){const p=PV174.p,v=PV174.g;PV174.p=p*Math.pow(2,(Math.random()*2-1)*1.6/12);PV174.g=v*g*(.88+Math.random()*.12);try{return fn()}finally{PV174.p=p;PV174.g=v}}
{const o=sfx;sfx=function(k){const th=this,ar=arguments;if(!S||!S.set||!S.set.fx)return;const g=rep174(k,GAP174[k]);if(!g)return;return vary174(g,()=>o.apply(th,ar))}}
{const o=hitSnd97;hitSnd97=function(k){const a=arguments;return vary174(.7,()=>o.apply(null,a))}}
/* Skills: Mehrfach-Treffer werden nach hinten leiser statt gleich laut zu hämmern */
const LC174={blitz:2.2,gift:1.4},LI174={blitz:2.4,eis:1.25,kristall:1.25,metall:1.4,gift:1.5};
for(const e in ELS149){const E=ELS149[e],c=E.c,i=E.i,lc=LC174[e]||1,li=LI174[e]||1;E.c=function(){const a=arguments,g=rep174('c'+e);return vary174(g*lc,()=>c.apply(null,a))};E.i=function(){const a=arguments,g=rep174('i'+e);return vary174(g*li,()=>i.apply(null,a))}}

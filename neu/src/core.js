'use strict';
/* ============================================================
   Gatefrost – Neuaufbau (Wald, Hütte, Gilde, Gebiete)
   ============================================================ */
const SB_URL='https://ejvviqgappxjlaxtzxvy.supabase.co',SB_KEY='sb_publishable_K_ys4KRGqUtQ9H0cfSVTtw_wjSFiw_d';
const KEY='gf2_save',GVER=1;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=n=>{n=Math.floor(+n||0);const a=Math.abs(n);if(a<1e4)return String(n);if(a<1e6)return (n/1e3).toFixed(a<1e5?1:0).replace(/\.0$/,'')+'k';if(a<1e9)return (n/1e6).toFixed(1).replace(/\.0$/,'')+' Mio';return (n/1e9).toFixed(1).replace(/\.0$/,'')+' Mrd'};
const now=()=>Date.now();

/* ---------- Symbole (eigene SVG-Zeichnungen, keine Emojis) ---------- */
const IC={
 schwert:'<path d="M14.5 3.5h6v6l-11 11-3-3z"/><path d="M5.5 14.5l4 4M3.5 20.5l2-2"/>',
 atk:'<path d="M14.5 3.5h6v6l-9 9"/><path d="M9.5 3.5h-6v6l9 9"/><path d="M15 16l3 3M9 16l-3 3M19 20l1.5 1.5M5 20l-1.5 1.5"/>',
 feuer:'<path d="M12 2.5c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-7 0 2 1 3 2 3 0-3-1-5 1-7z"/>',
 wirbel:'<path d="M12 4a8 8 0 0 1 8 8"/><path d="M20 12a8 8 0 0 1-8 8"/><path d="M12 20a8 8 0 0 1-8-8"/><path d="M4 12a8 8 0 0 1 8-8"/><path d="M18 3l2 1-1 2M21 18l-1 2-2-1M6 21l-2-1 1-2M3 6l1-2 2 1"/>',
 heil:'<path d="M12 21s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 8a4.2 4.2 0 0 1 7.5 2.7C19.5 16.4 12 21 12 21z"/><path d="M12 11v5M9.5 13.5h5"/>',
 blitz:'<path d="M13 2L4.5 14H11l-1 8 8.5-12H12z"/>',
 eis:'<path d="M12 2l2.5 7L12 22 9.5 9z"/><path d="M4 8.5l16 7M20 8.5l-16 7"/>',
 schatten:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
 beben:'<path d="M2 20h20"/><path d="M5 20l3-7 3 3 3-8 3 6 2-2 1 8"/>',
 meteor:'<circle cx="15" cy="15" r="5"/><path d="M3 3l8 8M7.5 2l5 5M2 7.5l5 5"/>',
 klingen:'<path d="M6 2v11M12 2v14M18 2v11"/><path d="M4 13h4M10 16h4M16 13h4M6 13v3M12 16v3M18 13v3"/>',
 drache:'<path d="M3 13c4-7 11-9 18-7-3 2-4 4-4 6 2 0 3.5 1 4 3-6 1.5-12 .5-18-2z"/><path d="M15 9.5h.01"/>',
 himmel:'<path d="M12 2v14"/><path d="M8 6l4-4 4 4"/><path d="M5 22c2-3 4.5-4.5 7-4.5s5 1.5 7 4.5"/><path d="M3 12h3M18 12h3"/>',
 schild:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 dodge:'<path d="M3 12h11"/><path d="M10 6l6 6-6 6"/><path d="M19 5v14"/>',
 haus:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 karte:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
 held:'<circle cx="12" cy="7" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
 gilde:'<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
 arena:'<path d="M14.5 3.5h6v6l-9 9"/><path d="M9.5 3.5h-6v6l9 9"/><path d="M15 16l3 3M9 16l-3 3"/>',
 holz:'<rect x="3" y="9" width="18" height="7" rx="3.5"/><circle cx="6.5" cy="12.5" r="2"/><path d="M11 10.5v4M15 10.5v4"/>',
 stein:'<path d="M4 17l3-8 6-3 6 4 1 7z"/><path d="M10 7l1 5-4 5M13 12l7 5"/>',
 gold:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.5c0-1.4 1.1-2 2.5-2s2.5.7 2.5 2-1 1.9-2.5 2.2-2.5.9-2.5 2.3 1.1 2 2.5 2 2.5-.6 2.5-2"/>',
 xp:'<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 bau:'<path d="M14 6l4 4-9 9H5v-4z"/><path d="M13 7l4 4"/>',
 hammer:'<path d="M14 4l6 6-3 3-6-6z"/><path d="M11 7l-8 8 3 3 8-8"/>'
};
const svg=(k,cls='i')=>`<svg class="${cls}" viewBox="0 0 24 24">${IC[k]||''}</svg>`;
const RES_C={holz:'#d6a46a',stein:'#b9c3cc',gold:'#f2c46d'};
const resChip=(k,v,no)=>`<span class="chip${no?' no':''}" style="color:${RES_C[k]||'#fff'}">${svg(k)}${fmt(v)}</span>`;

/* ---------- Ränge (nur über das Level) ---------- */
const RANKS=[{r:'E',lv:1,c:'#9aa7b4'},{r:'D',lv:10,c:'#7ad17a'},{r:'C',lv:25,c:'#4fb3ff'},{r:'B',lv:45,c:'#b98cff'},{r:'A',lv:70,c:'#ffa94d'},{r:'S',lv:100,c:'#ff6b7d'},{r:'SS',lv:150,c:'#ffd166'},{r:'SSS',lv:200,c:'#fff3c4'}];
const MAXLV=250;
const rankOf=lv=>{let r=RANKS[0];for(const x of RANKS)if(lv>=x.lv)r=x;return r};
const nextRank=lv=>RANKS.find(x=>x.lv>lv)||null;
const needXp=l=>Math.round(30*Math.pow(l,1.4)+50);

/* ---------- Gebiete ---------- */
const REG=[
 {id:'waldrand',n:'Waldrand',lv:1,d:'Goblins und Wölfe lauern zwischen den Bäumen.',art:'linear-gradient(160deg,#4f8f4a,#1c3b22 60%,#0e1f12)',mon:[['small','Goblin'],['beast','Waldwolf']],boss:['brute','Oger-Häuptling']},
 {id:'moor',n:'Nebelmoor',lv:10,d:'Im Nebel warten Spinnen und Moorhexen.',art:'linear-gradient(160deg,#6f8a7a,#2b3f35 60%,#121d18)',mon:[['spider','Moorspinne'],['caster','Moorhexe']],boss:['knight','Moorwächter']},
 {id:'schlucht',n:'Felsenschlucht',lv:25,d:'Oger und Bergwölfe bewachen die Schlucht.',art:'linear-gradient(160deg,#a98a64,#4e3a2a 60%,#1e1610)',mon:[['brute','Felsoger'],['beast','Bergwolf']],boss:['dragon','Felsdrache']},
 {id:'ruinen',n:'Verfluchte Ruinen',lv:45,d:'Alte Ritter erheben sich aus den Trümmern.',art:'linear-gradient(160deg,#7c7aa0,#35334f 60%,#15141f)',mon:[['knight','Ruinenritter'],['caster','Geisterhexe']],boss:['knight','Ruinenkönig']},
 {id:'vulkan',n:'Vulkanpass',lv:70,d:'Lava, Hitze und Drachen.',art:'linear-gradient(160deg,#e0703a,#6a2414 60%,#1f0a06)',mon:[['dragon','Lavadrache'],['brute','Magma-Oger']],boss:['dragon','Feuerfürst']},
 {id:'gipfel',n:'Himmelsgipfel',lv:100,d:'Über den Wolken herrschen Sturmwesen.',art:'linear-gradient(160deg,#9fd0f0,#3e6a8f 60%,#16263a)',mon:[['caster','Sturmmagierin'],['knight','Himmelsritter']],boss:['dragon','Sturmdrache']},
 {id:'abgrund',n:'Schattenabgrund',lv:150,d:'Wo kein Licht mehr hinkommt.',art:'linear-gradient(160deg,#5b3d7a,#22142f 60%,#0b0610)',mon:[['spider','Schattenspinne'],['knight','Abgrundritter']],boss:['brute','Abgrund-Titan']},
 {id:'thron',n:'Thron der Leere',lv:200,d:'Das Ende der bekannten Welt.',art:'linear-gradient(160deg,#e8e0ff,#6c5aa8 45%,#120c24)',mon:[['knight','Leerenwächter'],['dragon','Leerendrache']],boss:['caster','Kaiserin der Leere']}
];
const regOpen=i=>S.lvl>=REG[i].lv;
function monInfo(ri,st){const R=REG[ri],nx=REG[ri+1]?REG[ri+1].lv:R.lv+50,boss=st===10;
 const L=Math.max(1,R.lv+Math.round((nx-R.lv)*(st-1)/10*.9)+(boss?1:0)),lps=(nx-R.lv)/10;
 const pick=boss?R.boss:R.mon[(st-1)%R.mon.length];
 const sf=.55+.05*st;
 return {type:pick[0],n:pick[1],L,boss,hp:Math.round(30*(20+4*L)*sf*(boss?1.8:1)),dmg:Math.round(.12*(140+23*L)*(boss?.9:1)),int:boss?2.4:2.6,
  xp:Math.round(needXp(L)*lps*.33*(boss?2:1)),gold:Math.round((8+4*L)*(boss?5:1))}}

/* ---------- Skills ---------- */
const SKL=[
 {id:'hieb',n:'Kraftschlag',lv:1,mp:10,cd:4,m:1.8,ic:'schwert',fx:'slash',c:['#e8f4ff','#5b7d99'],mv:'crescent',d:'Sprintet zum Gegner und schlägt mit voller Wucht zu.'},
 {id:'feuer',n:'Feuerball',lv:3,mp:16,cd:6,m:2.3,burn:.05,ic:'feuer',fx:'fireball',c:['#ffb347','#a5320c'],d:'Hand ausstrecken und abfeuern. Der Gegner brennt 3 Sekunden.'},
 {id:'wirbel',n:'Wirbelklinge',lv:6,mp:20,cd:7,m:.95,hits:3,ic:'wirbel',fx:'whirl',c:['#d8ecff','#3f6d93'],mv:'spin',d:'Sprintet zum Gegner und wirbelt dreimal mit der Klinge.'},
 {id:'heil',n:'Heilung',lv:8,mp:25,cd:12,heal:.3,ic:'heil',fx:'heal',c:['#9cffbd','#1f7a45'],d:'Sammelt Kraft im grünen Licht. Heilt 30% deines Lebens.'},
 {id:'blitz',n:'Blitzschlag',lv:12,mp:28,cd:9,m:2.6,stun:1.5,ic:'blitz',fx:'lightning',c:['#e4f2ff','#3266b8'],d:'Drehsprung – ein Blitz fährt auf den Gegner. Betäubt 1,5 Sekunden.'},
 {id:'eis',n:'Eislanze',lv:16,mp:30,cd:9,m:2.8,slow:6,ic:'eis',fx:'ice',c:['#c9f4ff','#2b7fa6'],d:'Holt aus und wirft eine Eislanze. Der Gegner greift 6 Sekunden langsamer an.'},
 {id:'schatten',n:'Schattenschritt',lv:20,mp:30,cd:10,m:3.2,crit:1,ic:'schatten',fx:'shadow',c:['#d6b8ff','#4a2a7a'],mv:'thrust',d:'Rast mit einem Stich durch den Gegner hindurch. Immer kritisch.'},
 {id:'beben',n:'Erdbeben',lv:28,mp:40,cd:12,m:3.5,stun:1,ic:'beben',fx:'quake',c:['#e8b67a','#6b4320'],d:'Salto und Schlag auf den Boden – die Erde bricht auf. Betäubt 1 Sekunde.'},
 {id:'meteor',n:'Meteor',lv:36,mp:55,cd:16,m:5,ic:'meteor',fx:'meteor',c:['#ff9a5a','#8a1f0c'],d:'Hand zum Himmel, Schwung zum Gegner – ein Meteor schlägt ein.'},
 {id:'klingen',n:'Klingensturm',lv:50,mp:50,cd:14,m:1,hits:6,ic:'klingen',fx:'swords',c:['#f2f7ff','#5a6f8a'],d:'Teleportiert sich um den Gegner: sechs blitzschnelle Schnitte.'},
 {id:'drache',n:'Drachenfeuer',lv:70,mp:55,cd:14,m:4.5,burn:.07,ic:'drache',fx:'breath',c:['#ffc16b','#a3360b'],d:'Fester Stand – ein Feuerstrahl aus den Händen. Der Gegner brennt.'},
 {id:'gericht',n:'Himmelsgericht',lv:100,mp:80,cd:25,m:8,stun:2,ic:'himmel',fx:'pillar',c:['#fff6d0','#a88a2a'],d:'Schwert zum Himmel, Licht sammeln – eine Lichtsäule schlägt ein. Betäubt 2 Sekunden.'}
];
const SKM=Object.fromEntries(SKL.map(s=>[s.id,s]));
const skIco=(s,cls='ico')=>`<span class="${cls}" style="--c2:${s.c[1]};--c1:#0d1712">${svg(s.ic,'')}</span>`;

/* ---------- Gebäude ---------- */
const BLD={
 huette:{n:'Hütte',d:'Dein Hauptquartier. Je höher die Hütte, desto höher können alle anderen Gebäude werden.',hq:0,max:20,ic:'haus',
  cost:l=>({holz:Math.round(60*Math.pow(1.75,l)),stein:Math.round(40*Math.pow(1.75,l))}),need:l=>l*5},
 holz:{n:'Holzfäller',d:'Fällt Bäume und produziert Holz.',hq:1,ic:'holz',res:'holz',prod:l=>l?Math.round(8*Math.pow(l,1.35)):0,
  cost:l=>({holz:Math.round(25*Math.pow(1.6,l)),stein:Math.round(10*Math.pow(1.6,l))})},
 stein:{n:'Steinbruch',d:'Schlägt Steine aus dem Fels.',hq:1,ic:'stein',res:'stein',prod:l=>l?Math.round(6*Math.pow(l,1.35)):0,
  cost:l=>({holz:Math.round(30*Math.pow(1.6,l)),stein:Math.round(8*Math.pow(1.6,l))})},
 lager:{n:'Lager',d:'Gebäude können mehr sammeln, bevor sie voll sind.',hq:2,ic:'bau',
  cost:l=>({holz:Math.round(50*Math.pow(1.65,l)),stein:Math.round(40*Math.pow(1.65,l))})},
 schmiede:{n:'Schmiede',d:'Bessere Waffen und Rüstung: +8% Schaden und Leben pro Stufe.',hq:3,ic:'hammer',
  cost:l=>({stein:Math.round(80*Math.pow(1.7,l)),gold:Math.round(60*Math.pow(1.7,l))})},
 training:{n:'Trainingsplatz',d:'Du lernst schneller: +6% Erfahrung pro Stufe.',hq:4,ic:'held',
  cost:l=>({holz:Math.round(90*Math.pow(1.7,l)),gold:Math.round(50*Math.pow(1.7,l))})}
};
const BORD=['huette','holz','stein','lager','schmiede','training'];
const bl=k=>S.bld[k]||0;
const cap=()=>Math.round(200*Math.pow(1.6,bl('lager')));
const bMax=k=>k==='huette'?BLD.huette.max:bl('huette');
const bUnlocked=k=>bl('huette')>=BLD[k].hq;

/* ---------- Spielstand ---------- */
function fresh(){return {v:GVER,name:'',pin:'',sbOk:false,fig:'m',out:0,lvl:1,xp:0,sp:0,st:{str:5,vit:5,gei:5,tem:5},
 res:{holz:60,stein:30,gold:40},bld:{huette:1},stock:{},tP:now(),prog:{},lo:['hieb'],tut:0,created:now(),wins:0}}
let S=null;
function load(){try{const t=localStorage.getItem(KEY);if(t){const o=JSON.parse(t);if(o&&o.v===GVER)return Object.assign(fresh(),o)}}catch(e){}return null}
let svT=0;
function save(){clearTimeout(svT);svT=setTimeout(saveNow,300)}
function saveNow(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
addEventListener('pagehide',saveNow);
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveNow();sbSync(true)}});

/* ---------- Werte ---------- */
const pAtk=()=>(8+2.2*S.lvl+2.5*S.st.str)*(1+.08*bl('schmiede'));
const pHp=()=>Math.round((80+14*S.lvl+12*S.st.vit)*(1+.08*bl('schmiede')));
const pMp=()=>Math.round(40+2*S.lvl+6*S.st.gei);
const pCrit=()=>Math.min(.4,.05+.004*S.st.tem);
const pSkill=()=>1+.025*S.st.gei;
const power=()=>Math.round(pAtk()*3+pHp()*.5+pMp()*.3);

function gainXp(x){
 x=Math.round(x*(1+.06*bl('training')));S.xp+=x;let up=0;const r0=rankOf(S.lvl).r,lv0=S.lvl;
 while(S.lvl<MAXLV&&S.xp>=needXp(S.lvl)){S.xp-=needXp(S.lvl);S.lvl++;S.sp+=3;up++}
 if(S.lvl>=MAXLV)S.xp=0;
 const news=[];
 if(up){SKL.forEach(s=>{if(s.lv>lv0&&s.lv<=S.lvl){news.push(s);if(S.lo.length<4&&!S.lo.includes(s.id))S.lo.push(s.id)}})}
 save();
 return {x,up,lv0,rank:rankOf(S.lvl).r!==r0?rankOf(S.lvl):null,skills:news,regs:REG.filter(R=>R.lv>lv0&&R.lv<=S.lvl)}
}

/* ---------- Produktion ---------- */
function tickProd(){const t=now(),dt=Math.min(7*864e5,Math.max(0,t-(S.tP||t)))/6e4;S.tP=t;const c=cap();
 for(const k of ['holz','stein']){const l=bl(k);if(!l)continue;S.stock[k]=Math.min(c,(S.stock[k]||0)+BLD[k].prod(l)*dt)}}
function collect(k,quiet){const v=Math.floor(S.stock[k]||0);if(v<=0)return 0;S.res[BLD[k].res]+=v;S.stock[k]-=v;save();if(!quiet)sfx('coin');return v}
function collectAll(){let t=[];for(const k of ['holz','stein']){const v=collect(k,true);if(v)t.push(resChip(BLD[k].res,v))}if(t.length){sfx('coin');toast('Eingesammelt: '+t.join(' '))}else toast('Noch nichts zum Einsammeln');topUpd();D3&&D3.refresh()}

/* ---------- Online (Test-Server) ---------- */
async function rpc(fn,args){const c=new AbortController(),tm=setTimeout(()=>c.abort(),12000);
 try{const r=await fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',signal:c.signal,headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(args||{})});
  const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){j=t}
  if(!r.ok)throw new Error((j&&j.message)||('HTTP '+r.status));return j}finally{clearTimeout(tm)}}
let sbAt=0,sbBusy=false;
async function sbSync(force){if(!S||!S.sbOk||sbBusy)return;if(!force&&now()-sbAt<60000)return;sbBusy=true;sbAt=now();
 try{await rpc('gf_save',{p_name:S.name,p_pin:S.pin,p_save:JSON.stringify(Object.assign({},S,{pin:''})),p_lvl:S.lvl,p_rank:rankOf(S.lvl).r,p_reb:0,p_vil:'Wald'});
  rpc('gf_stats',{p_name:S.name,p_pin:S.pin,p_kk:power(),p_tower:0}).catch(()=>{})}catch(e){}sbBusy=false}
setInterval(()=>sbSync(false),15000);

/* ---------- Ton (klein, ohne Dateien) ---------- */
let AC=null;const ac=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}};
function tone(f,d,type,vol,slide){const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,vol,lp){const a=ac();if(!a)return;const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=lp||2000;s.buffer=b;g.gain.value=vol||.2;s.connect(f);f.connect(g);g.connect(a.destination);s.start()}
function sfx(k){try{if(k==='coin'){tone(988,.08,'square',.05);setTimeout(()=>tone(1319,.12,'square',.05),70)}
 else if(k==='hit'){noise(.12,.25,1800);tone(140,.12,'sawtooth',.08,60)}
 else if(k==='slash'){noise(.18,.18,5000)}
 else if(k==='cast'){tone(420,.22,'sine',.06,980);noise(.2,.08,3000)}
 else if(k==='boom'){noise(.6,.4,700);tone(80,.5,'sawtooth',.15,30)}
 else if(k==='zap'){noise(.25,.25,8000);tone(1800,.2,'square',.05,200)}
 else if(k==='heal'){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.25,'sine',.07),i*70))}
 else if(k==='lvl'){[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.3,'triangle',.08),i*90))}
 else if(k==='block'){tone(320,.15,'square',.08,180);noise(.08,.15,3000)}
 else if(k==='dodge'){noise(.15,.12,9000)}
 else if(k==='build'){[0,120,240].forEach(t=>setTimeout(()=>{noise(.06,.25,1200);tone(220,.08,'square',.05)},t))}
 else if(k==='click')tone(660,.04,'square',.03)}catch(e){}}

/* ---------- Kleine UI-Helfer ---------- */
function toast(h,ms){const d=document.createElement('div');d.innerHTML=h;$('toast').appendChild(d);setTimeout(()=>d.remove(),ms||2400)}
function modal(h,center){const m=$('modal');m.className=center?'c':'';m.innerHTML=`<div class="sheet">${h}</div>`;m.hidden=false;m.onclick=e=>{if(e.target===m&&!center)closeModal()}}
function closeModal(){const m=$('modal');m.hidden=true;m.innerHTML='';TUT.check()}
const canPay=c=>Object.entries(c).every(([k,v])=>(S.res[k]||0)>=v);
const pay=c=>{for(const[k,v]of Object.entries(c))S.res[k]-=v};
const costHtml=c=>`<div class="cost">${Object.entries(c).map(([k,v])=>resChip(k,v,(S.res[k]||0)<v)).join('')}</div>`;

function topUpd(){if(!S)return;const R=rankOf(S.lvl);
 $('trk').textContent=R.r;$('trk').style.background=R.c;$('tnm').textContent=S.name||'Hunter';
 $('tlv').textContent=`Level ${S.lvl}`;$('txp').style.width=(S.lvl>=MAXLV?100:S.xp/needXp(S.lvl)*100)+'%';
 $('tres').innerHTML=resChip('holz',S.res.holz)+resChip('stein',S.res.stein)+resChip('gold',S.res.gold);
 const hb=document.querySelector('#nav [data-tab="held"]');if(hb)hb.querySelector('.dot')?.remove(),S.sp>0&&hb.insertAdjacentHTML('beforeend','<span class="dot" style="position:absolute;margin-left:18px;margin-top:-2px;width:9px;height:9px;border-radius:50%;background:#ff6b6b"></span>')}

/* ---------- Tabs ---------- */
let TAB='dorf';
const TABS=[['dorf','Dorf','haus'],['geb','Gebiete','karte'],['held','Held','held'],['gilde','Gilde','gilde'],['arena','Arena','arena']];
function setTab(t){TAB=t;document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));render();TUT.check()}
function render(){const v=$('view');
 if(TAB==='dorf'){if(!$('d3w')){v.innerHTML=`<div id="d3w" style="position:absolute;inset:0"><div id="d3"></div><div id="dlab"></div><div class="dhint">Ziehen zum Drehen · Tippe auf ein Gebäude</div><div id="dbar"><button class="btn pri" id="dcol" style="flex:1">${svg('holz')} Alles einsammeln</button><button class="btn" id="dbld">${svg('bau')} Bauen</button></div></div>`;
   $('dcol').onclick=collectAll;$('dbld').onclick=buildList;if(D3)D3.resume();else D3init($('d3'),$('dlab'))}else D3&&D3.resume();
  if(S.sbOk&&Date.now()-GI.t>60000)gLoad(true);else if(D3&&D3.members&&GI.m)D3.members(GI.m.filter(x=>x.n!==S.name));return}
 D3&&D3.pause();
 if(TAB==='geb')v.innerHTML=`<div class="page" id="pg">${vGeb()}</div>`;
 else if(TAB==='held')v.innerHTML=`<div class="page" id="pg">${vHeld()}</div>`;
 else if(TAB==='gilde'){v.innerHTML=`<div class="page" id="pg">${vGilde()}</div>`;gLoad(GI.t>0)}
 else if(TAB==='arena'){v.innerHTML=`<div class="page" id="pg">${vArena()}</div>`;if(AR.st==='load'||AR.st==='err')arLoad()}}

/* ---------- Dorf: Gebäude-Fenster ---------- */
function bldOpen(k){const B=BLD[k],l=bl(k);sfx('click');
 if(!bUnlocked(k)){modal(`<button class="x" onclick="closeModal()">×</button><div class="row"><div class="bigic">${svg(B.ic)}</div><div><h3>${B.n}</h3><div class="mut sm">${B.d}</div></div></div><p class="card sm">${svg('lock')} Wird frei mit <b>Hütte Stufe ${B.hq}</b>.</p>`);return}
 const c=B.cost(l),mx=bMax(k),full=l>=mx,needLv=k==='huette'?B.need(l):0,lvOk=S.lvl>=needLv;
 let info='';
 if(B.prod)info=`<div class="card sm">Produziert <b>${fmt(B.prod(Math.max(1,l)))}</b> ${B.res==='holz'?'Holz':'Stein'} pro Minute${l?'':' (ab Stufe 1)'}. Nächste Stufe: <b>${fmt(B.prod(l+1))}</b> pro Minute.<br>Gesammelt: <b>${fmt(S.stock[k]||0)}</b> / ${fmt(cap())}</div>`;
 if(k==='lager')info=`<div class="card sm">Jedes Gebäude kann jetzt <b>${fmt(cap())}</b> sammeln. Nächste Stufe: <b>${fmt(Math.round(200*Math.pow(1.6,l+1)))}</b>.</div>`;
 if(k==='schmiede')info=`<div class="card sm">Jetzt: <b>+${l*8}%</b> Schaden und Leben. Nächste Stufe: <b>+${(l+1)*8}%</b>.</div>`;
 if(k==='training')info=`<div class="card sm">Jetzt: <b>+${l*6}%</b> Erfahrung. Nächste Stufe: <b>+${(l+1)*6}%</b>.</div>`;
 if(k==='huette')info=`<div class="card sm">Alle Gebäude können bis Stufe <b>${l}</b> ausgebaut werden. Neue Gebäude: ${BORD.filter(x=>BLD[x].hq===l+1).map(x=>BLD[x].n).join(', ')||'–'}</div>`;
 const btn=full?`<button class="btn w" disabled>${k==='huette'?'Höchste Stufe':'Erst die Hütte ausbauen'}</button>`
  :!lvOk?`<button class="btn w" disabled>${svg('lock')} Ab Level ${needLv}</button>`
  :`<button class="btn pri w" id="bbuild" onclick="bldUp('${k}')" ${canPay(c)?'':'disabled'}>${svg('bau')} ${l?'Auf Stufe '+(l+1)+' verbessern':'Bauen'}</button>`;
 modal(`<button class="x" onclick="closeModal()">×</button><div class="row"><div class="bigic">${svg(B.ic)}</div><div><h3>${B.n} ${l?'<span class="mut">· Stufe '+l+'</span>':''}</h3><div class="mut sm">${B.d}</div></div></div>
  ${info}${B.prod&&(S.stock[k]||0)>=1?`<button class="btn w" style="margin-bottom:10px" onclick="collect('${k}');topUpd();D3&&D3.refresh();bldOpen('${k}')">${svg(B.res)} ${fmt(S.stock[k])} einsammeln</button>`:''}
  ${full?'':`<div class="sm mut">Kosten:</div>${costHtml(c)}`}${btn}`)}
function bldUp(k){const B=BLD[k],l=bl(k),c=B.cost(l);if(l>=bMax(k)||!canPay(c))return;if(k==='huette'&&S.lvl<B.need(l))return;
 tickProd();pay(c);S.bld[k]=l+1;save();sfx('build');toast(`${B.n} ist jetzt Stufe ${l+1}!`);topUpd();D3&&D3.build(k);closeModal();sbSync(true)}
function buildList(){sfx('click');modal(`<button class="x" onclick="closeModal()">×</button><h2>Bauen</h2>${BORD.map(k=>{const B=BLD[k],l=bl(k),u=bUnlocked(k);
 return `<div class="li" onclick="closeModal();bldOpen('${k}')" style="cursor:pointer"><div class="bigic" style="width:46px;height:46px;border-radius:14px">${svg(u?B.ic:'lock')}</div><div style="flex:1"><b>${B.n}</b><div class="sm mut">${u?(l?'Stufe '+l:'Noch nicht gebaut'):'Ab Hütte Stufe '+B.hq}</div></div>${u&&l<bMax(k)&&canPay(B.cost(l))&&(k!=='huette'||S.lvl>=B.need(l))?'<span class="chip" style="color:var(--ok)">möglich</span>':''}</div>`}).join('')}`)}

/* ---------- Gebiete ---------- */
let GEB=null;
function vGeb(){if(GEB!=null)return vGebIn(GEB);const R=rankOf(S.lvl),N=nextRank(S.lvl);
 return `<h2>Gebiete</h2><div class="card sm">Dein Rang <b style="color:${R.c}">${R.r}</b> kommt von deinem Level. ${N?`Ab <b>Level ${N.lv}</b> wirst du Rang <b style="color:${N.c}">${N.r}</b> und ein neues Gebiet öffnet sich.`:'Du hast den höchsten Rang erreicht.'}</div>`+
 REG.map((G,i)=>{const o=regOpen(i),p=S.prog[G.id]||0,rk=rankOf(G.lv);
  return `<div class="reg ${o?'':'lock'}" style="--art:${G.art}" onclick="${o?`GEB=${i};render()`:`toast('Ab Level ${G.lv} (Rang ${rk.r})')`}"><span class="rbadge" style="background:${rk.c}">${rk.r}</span>
   <div class="rn">${o?'':svg('lock')+' '}${G.n}</div><div class="sm" style="opacity:.85">${o?G.d:'Ab Level '+G.lv}</div>${o?`<div class="pb"><i style="width:${p*10}%"></i></div><div class="sm" style="margin-top:4px">${p}/10 geschafft</div>`:''}</div>`}).join('')}
function vGebIn(i){const G=REG[i],p=S.prog[G.id]||0,nx=Math.min(10,p+1),M=monInfo(i,nx);
 return `<button class="btn" onclick="GEB=null;render()" style="min-height:38px">‹ Alle Gebiete</button>
 <div class="reg" style="--art:${G.art};margin-top:12px"><div class="rn">${G.n}</div><div class="sm">${G.d}</div></div>
 <div class="card"><h3>Wähle einen Kampf</h3><div class="sm mut">Kampf 10 ist der Boss. Geschaffte Kämpfe kannst du wiederholen.</div>
 <div class="stg">${Array.from({length:10},(_,k)=>{const s=k+1,d=s<=p,c=s===nx&&!d;return `<button class="${d?'done':''} ${c?'cur':''} ${s===10?'boss':''}" ${s>nx?'disabled':''} onclick="stgOpen(${i},${s})">${s===10?'B':s}</button>`}).join('')}</div>
 <button class="btn pri w" id="gstart" onclick="stgOpen(${i},${nx})">${svg('atk')} ${p>=10?'Boss nochmal':'Kampf '+nx} starten</button></div>`}
function stgOpen(i,s){const M=monInfo(i,s),G=REG[i],hard=M.L>S.lvl+3;sfx('click');
 modal(`<button class="x" onclick="closeModal()">×</button><h2>${G.n} · ${s===10?'Boss':'Kampf '+s}</h2>
 <div class="card"><div class="row sb"><b style="font-size:18px">${M.n}</b><span class="chip">Level ${M.L}</span></div>
 <div class="sm mut" style="margin-top:6px">Leben ${fmt(M.hp)} · Schaden ${fmt(M.dmg)} pro Treffer${M.boss?' · <b style="color:var(--bad)">Boss mit schwerem Angriff</b>':''}</div>
 ${hard?`<div class="sm" style="color:var(--bad);margin-top:6px">Der Gegner ist stärker als du. Tipp: Erst ein paar Level holen oder die Schmiede ausbauen.</div>`:''}</div>
 <div class="sm mut">Belohnung:</div><div class="cost"><span class="chip" style="color:#ffe39a">${svg('xp')}${fmt(M.xp)} XP</span>${resChip('gold',M.gold)}</div>
 <button class="btn pri w" id="kgo" onclick="closeModal();startFight(${i},${s})">${svg('atk')} Kämpfen</button>`)}

/* ---------- Held ---------- */
const STN={str:['Stärke','mehr Schaden'],vit:['Ausdauer','mehr Leben'],gei:['Geist','mehr Mana und Skill-Schaden'],tem:['Tempo','mehr kritische Treffer']};
function vHeld(){const R=rankOf(S.lvl);
 return `<h2>Held</h2>
 <div class="card"><div class="row"><span class="rk" style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:${R.c};color:#14170f;font-weight:900;font-size:18px">${R.r}</span>
  <div style="flex:1"><b style="font-size:18px">${esc(S.name)}</b><div class="sm mut">Level ${S.lvl} · Kampfkraft ${fmt(power())}</div></div></div>
  <div class="grid2" style="margin-top:12px"><div class="chip" style="justify-content:center">Leben ${fmt(pHp())}</div><div class="chip" style="justify-content:center">Mana ${fmt(pMp())}</div><div class="chip" style="justify-content:center">Schaden ${fmt(pAtk())}</div><div class="chip" style="justify-content:center">Krit ${Math.round(pCrit()*100)}%</div></div></div>
 <div class="card"><div class="row sb"><h3>Punkte verteilen</h3><span class="chip" style="color:var(--acc)">${S.sp} frei</span></div>
  ${Object.entries(STN).map(([k,[n,d]])=>`<div class="stat"><b>${n}<div class="sm mut" style="font-weight:400">${d}</div></b><span class="v">${S.st[k]}</span><button class="plus" ${S.sp>0?'':'disabled'} onclick="addSt('${k}')">+</button></div>`).join('')}
  <div class="sm mut" style="margin-top:6px">Pro Level bekommst du 3 Punkte.</div></div>
 <div class="card"><h3>Deine 4 Kampf-Skills</h3><div class="sm mut">Tippe unten auf einen Skill, um ihn ein- oder auszuwählen.</div>
  <div class="slots">${[0,1,2,3].map(i=>{const s=SKM[S.lo[i]];return s?skIco(s):'<span class="ico empty"></span>'}).join('')}</div></div>
 <div class="card"><h3>Alle Skills</h3>${SKL.map(s=>{const o=S.lvl>=s.lv,on=S.lo.includes(s.id);
  return `<div class="sk ${on?'on':''} ${o?'':'lock'}" onclick="${o?`togSk('${s.id}')`:`toast('Ab Level ${s.lv}')`}">${skIco(s)}<div style="flex:1"><b>${s.n}</b><div class="sm mut">${s.d}</div><div class="sm" style="color:var(--blue)">${s.mp} Mana · ${s.cd} s Abklingzeit</div></div>${o?(on?'<b style="color:var(--acc)">Aktiv</b>':''):`<span class="chip">${svg('lock')} Lv ${s.lv}</span>`}</div>`}).join('')}</div>
 <div class="card"><h3>Figur</h3><div class="fig"><button class="${S.fig==='m'?'on':''}" onclick="setFig('m')">Mann</button><button class="${S.fig==='f'?'on':''}" onclick="setFig('f')">Frau</button></div>
  <div class="sm mut" style="margin:10px 0 6px">Outfit</div><div class="outs">${OUTF.map((o,i)=>`<button class="${(S.out||0)===i?'on':''}" style="--oc:#${o.c.toString(16).padStart(6,'0')}" onclick="setOut(${i})" aria-label="${o.n}"><i></i><small>${o.n}</small></button>`).join('')}</div></div>
 <div class="card sm"><b>Online-Konto:</b> ${S.sbOk?esc(S.name)+' (gespeichert)':'nicht verbunden'}</div>`}
function addSt(k){if(S.sp<=0)return;S.sp--;S.st[k]++;save();sfx('click');const y=$('pg').scrollTop;render();$('pg').scrollTop=y;topUpd();TUT.check()}
function togSk(id){const i=S.lo.indexOf(id);if(i>=0){if(S.lo.length<=1){toast('Mindestens ein Skill');return}S.lo.splice(i,1)}else{if(S.lo.length>=4){toast('Maximal 4 Skills – erst einen abwählen');return}S.lo.push(id)}save();sfx('click');const y=$('pg').scrollTop;render();$('pg').scrollTop=y}
function setFig(f){S.fig=f;save();render();D3&&D3.figure()}
function setOut(i){S.out=i;save();render();D3&&D3.figure()}
/* Outfit-Farben für die Gatefrost-Figuren (Jacke/Hose werden umgefärbt) */
const OUTF=[{n:'Waldläufer',c:0x4f9a5c},{n:'Erdbraun',c:0x9a6a40},{n:'Nachtblau',c:0x4a5aa8},{n:'Glutrot',c:0xb23a30},{n:'Schneeweiß',c:0xe8ecf2}];
const OUTC={};
function outTex(map,c,lo,hi,key){if(OUTC[key])return OUTC[key];const T=window.GFVRM&&window.GFVRM.THREE,im=map&&map.image;if(!T||!im)return null;const w=im.width,h=im.height;if(!w||!h)return null;
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.drawImage(im,0,0);let d;try{d=g.getImageData(0,0,w,h)}catch(e){return null}const a=d.data;let mn=1,mx=0;
 for(let i=0;i<a.length;i+=16){if(a[i+3]<40)continue;const L=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255;if(L<mn)mn=L;if(L>mx)mx=L}const rg=Math.max(.05,mx-mn),C=new T.Color(c),r=C.r*255,gg=C.g*255,b=C.b*255;
 for(let i=0;i<a.length;i+=4){const L=(a[i]*.3+a[i+1]*.59+a[i+2]*.11)/255,k=lo+(hi-lo)*((L-mn)/rg);a[i]=Math.min(255,r*k);a[i+1]=Math.min(255,gg*k);a[i+2]=Math.min(255,b*k)}g.putImageData(d,0,0);
 const t=new T.CanvasTexture(cv);t.flipY=map.flipY;t.colorSpace=map.colorSpace;t.wrapS=map.wrapS;t.wrapT=map.wrapT;t.channel=map.channel;t.repeat.copy(map.repeat);t.offset.copy(map.offset);t.needsUpdate=true;return OUTC[key]=t}
function gfOutfit(v,c,sex){const T=window.GFVRM&&window.GFVRM.THREE;if(!T||c==null||!v)return;v.scene.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{const n=(m.name||'').toUpperCase();let cc=null;
  if(n.includes('TOPS')||n.includes('ONEPIECE'))cc=c;else if(n.includes('BOTTOMS'))cc=new T.Color(c).multiplyScalar(.55).getHex();else return;
  if(m.map){const t=outTex(m.map,cc,.5,1.2,sex+'|'+n+'|'+cc);if(t){m.map=t;if(m.shadeMultiplyTexture)m.shadeMultiplyTexture=t}}
  m.color&&m.color.set(0xffffff);m.shadeColorFactor&&m.shadeColorFactor.copy(new T.Color(cc).multiplyScalar(.55));m.needsUpdate=true})})}

/* ---------- Gilde ---------- */
let GI={st:'load',g:null,m:[],list:null,inv:[],adm:null,raid:null,gvg:null,gl:null,t:0};
const UPDMSG=`<div class="card sm"><b>Server-Update fehlt.</b> Bitte die Datei <b>neu/server_neu.sql</b> einmal im Supabase-Projekt <b>gatefrost-test</b> im SQL Editor ausführen.</div>`;
const isUpd=e=>/Could not find the function|does not exist/i.test(String(e&&e.message||e));
const onDot=on=>`<i class="odot${on?' on':''}"></i>`;
function vGilde(){
 if(!S.sbOk)return `<h2>Gilde</h2><div class="card">Für Gilden brauchst du ein Online-Konto.</div>`;
 if(GI.st==='load'&&!GI.t)return `<h2>Gilde</h2><div class="card mut">Lade …</div>`;
 if(GI.st==='upd')return `<h2>Gilde</h2>${UPDMSG}`;
 if(GI.st==='err')return `<h2>Gilde</h2><div class="card">Keine Verbindung zum Server.<br><button class="btn" style="margin-top:10px" onclick="GI.st='load';GI.t=0;render()">Nochmal versuchen</button></div>`;
 if(!GI.g)return `<h2>Gilde</h2>
  ${(GI.inv||[]).map(i=>`<div class="card"><b>Einladung von ${esc(i.name)} [${esc(i.tag)}]</b><div class="sm mut">von ${esc(i.by)} · ${+i.members} Mitglieder</div><div class="row" style="gap:8px;margin-top:8px"><button class="btn pri" onclick="gInv('${esc(i.key)}',true)">Annehmen</button><button class="btn" onclick="gInv('${esc(i.key)}',false)">Ablehnen</button></div></div>`).join('')}
  <div class="card sm">In einer Gilde baut ihr <b>zusammen ein Dorf</b> im Wald: Jedes Mitglied wohnt mit seinem eigenen Haus bei dir. Dazu gibt es <b>Raids</b> gegen riesige Bosse und <b>Gildenkämpfe</b> gegen andere Gilden.</div>
  <div class="card"><h3>Gilde gründen</h3><input id="gn" maxlength="20" placeholder="Name der Gilde"><input id="gt" maxlength="4" placeholder="Kürzel (2–4 Zeichen)" style="margin-top:8px"><button class="btn pri w" style="margin-top:10px" onclick="gMake()">Gründen</button></div>
  <div class="card"><h3>Gilden</h3>${(GI.list||[]).length?GI.list.map(g=>`<div class="li"><div style="flex:1"><b>${esc(g.name)}</b> <span class="mut">[${esc(g.tag)}]</span><div class="sm mut">${+g.members} Mitglieder</div></div><button class="btn" style="min-height:38px" onclick="gJoin('${esc(g.key)}')">Beitreten</button></div>`).join(''):'<div class="mut sm">Noch keine Gilden.</div>'}</div>`;
 const g=GI.g,m=GI.m||[],on=m.filter(x=>x.on).length;
 return `<h2>${esc(g.name)} <span class="mut">[${esc(g.tag)}]</span></h2>
 <div class="card"><div class="row"><div class="bigic">${svg('haus')}</div><div style="flex:1"><b>Gildendorf</b><div class="sm mut">${m.length} Mitglieder wohnen in eurem Wald · ${on} gerade online</div></div><button class="btn pri" onclick="setTab('dorf')">Ins Dorf</button></div></div>
 ${vRaid()}${vGvg()}
 <div class="card"><h3>Mitglieder (${m.length}/20)</h3>${m.map(x=>{const R=rankOf(+x.l||1);return `<div class="li">${onDot(x.on)}<span class="rkb" style="background:${R.c}">${R.r}</span><div style="flex:1"><b>${esc(x.n)}</b><div class="sm mut">Level ${+x.l||1}${x.n===g.leader?' · Anführer':''}</div></div>${g.lead&&x.n!==S.name?`<button class="btn" style="min-height:34px;padding:0 10px" onclick="gMan('kick','${esc(x.n)}')">Entfernen</button>`:''}</div>`}).join('')}</div>
 ${g.lead?vGAdmin():''}
 <button class="btn w" onclick="gLeave()">Gilde verlassen</button>`}
function vGAdmin(){const a=GI.adm||{};return `<div class="card"><h3>Anführer</h3>
 <div class="li"><div style="flex:1"><b>Beitritt</b><div class="sm mut">${a.open?'Offen: Jeder kann direkt beitreten':'Nur mit Anfrage oder Einladung'}</div></div><button class="btn" onclick="gMan('${a.open?'close':'open'}','')">${a.open?'Schließen':'Öffnen'}</button></div>
 ${(a.reqs||[]).map(r=>`<div class="li"><div style="flex:1"><b>${esc(r.n)}</b><div class="sm mut">möchte beitreten · Level ${+r.l||1}</div></div><button class="btn pri" style="min-height:34px" onclick="gMan('accept','${esc(r.n)}')">Ja</button><button class="btn" style="min-height:34px" onclick="gMan('decline','${esc(r.n)}')">Nein</button></div>`).join('')}
 <div class="row" style="gap:8px;margin-top:10px"><input id="ginv" maxlength="14" placeholder="Spieler einladen (Name)" style="flex:1"><button class="btn" onclick="gInvite()">Einladen</button></div></div>`}
async function gLoad(quiet){if(!S.sbOk)return;const a={p_name:S.name,p_pin:S.pin};
 try{const r=await rpc('gf2_guild',a);if(!r){GI.st='err';return gShow()}
  GI.g=r.g;GI.m=(r.m||[]).filter(Boolean);GI.st='ok';GI.t=Date.now();
  if(!GI.g){const [l,i]=await Promise.all([rpc('gf_guild_list'),rpc('gf_guild_invites',a).catch(()=>[])]);GI.list=l||[];GI.inv=i||[]}
  else{const [rd,gv,ad]=await Promise.all([rpc('gf_raid_poll',a).catch(()=>[]),rpc('gf_gvg_state',a).catch(()=>null),GI.g.lead?rpc('gf_guild_admin',a).catch(()=>null):null]);
   GI.raid=Array.isArray(rd)?rd[0]||null:rd;GI.gvg=gv;GI.adm=ad;
   if(GI.g.lead&&gv&&(!gv.status||gv.status==='done'||gv.status==='declined'||gv.status==='expired')&&!GI.gl)GI.gl=await rpc('gf_gvg_list',a).catch(()=>[])}
  D3&&D3.members&&D3.members(GI.m.filter(x=>x.n!==S.name))}
 catch(e){GI.st=isUpd(e)?'upd':'err'}gShow(quiet)}
function gShow(quiet){if(TAB!=='gilde'||!$('pg'))return;const ae=document.activeElement;if(quiet&&ae&&ae.tagName==='INPUT'&&$('pg').contains(ae))return;$('pg').innerHTML=vGilde()}
setInterval(()=>{if(TAB==='gilde'&&S&&S.sbOk&&!K&&GI.g&&document.visibilityState==='visible')gLoad(true)},7000);
const GERR={auth:'Name oder PIN stimmt nicht',inguild:'Du bist schon in einer Gilde',bad:'Name 3–20 Zeichen, Kürzel 2–4 Buchstaben/Zahlen',taken:'Den Namen gibt es schon',full:'Die Gilde ist voll',none:'Nicht gefunden',notleader:'Nur der Anführer kann das',self:'Das bist du selbst',member:'Ist schon in deiner Gilde',leader:'Nur der Anführer kann das',busy:'Eine der Gilden kämpft schon',noguild:'Du bist in keiner Gilde'};
async function gMake(){const n=$('gn').value.trim(),t=$('gt').value.trim();try{const r=await rpc('gf_guild_create',{p_name:S.name,p_pin:S.pin,p_gname:n,p_tag:t});if(r==='ok'){toast('Gilde gegründet!');GI.t=0;GI.st='load';render()}else toast(GERR[r]||'Fehlgeschlagen')}catch(e){toast('Keine Verbindung')}}
async function gJoin(k){try{const r=await rpc('gf_guild_join',{p_name:S.name,p_pin:S.pin,p_gkey:k});if(r==='ok'){toast('Willkommen in der Gilde!');GI.t=0;GI.st='load';render()}else if(r==='req')toast('Anfrage gesendet – der Anführer muss zustimmen');else toast(GERR[r]||'Fehlgeschlagen')}catch(e){toast('Keine Verbindung')}}
async function gInv(k,yes){try{const r=await rpc('gf_guild_inv_answer',{p_name:S.name,p_pin:S.pin,p_gkey:k,p_yes:yes});if(r==='ok'){if(yes)toast('Willkommen in der Gilde!');GI.t=0;gLoad()}else toast(GERR[r]||'Fehlgeschlagen')}catch(e){toast('Keine Verbindung')}}
async function gLeave(){if(!confirm('Gilde wirklich verlassen?'))return;try{await rpc('gf_guild_leave',{p_name:S.name,p_pin:S.pin});GI={st:'load',t:0};D3&&D3.members&&D3.members([]);render()}catch(e){toast('Keine Verbindung')}}
async function gMan(act,t){if(act==='kick'&&!confirm(t+' aus der Gilde entfernen?'))return;try{const r=await rpc('gf_guild_manage',{p_name:S.name,p_pin:S.pin,p_act:act,p_target:t});if(r==='ok'){toast(act==='accept'?t+' ist jetzt dabei!':'Erledigt');gLoad()}else toast(GERR[r]||'Fehlgeschlagen')}catch(e){toast('Keine Verbindung')}}
async function gInvite(){const n=($('ginv').value||'').trim();if(!n)return;try{const r=await rpc('gf_guild_invite',{p_name:S.name,p_pin:S.pin,p_target:n});if(r==='ok'){toast('Einladung an '+esc(n)+' geschickt');$('ginv').value=''}else toast(GERR[r]||'Fehlgeschlagen')}catch(e){toast('Keine Verbindung')}}

/* ---------- Raid: alle aus der Gilde gegen einen riesigen Boss ---------- */
function raidMon(ri,name,L){ri=Math.max(0,Math.min(REG.length-1,ri|0));L=Math.max(1,Math.min(260,L|0));const b=REG[ri].boss;
 return {type:b[0],n:String(name||b[1]).slice(0,30),L,boss:true,hp:Math.round(30*(20+4*L)*1.05*1.8*8),dmg:Math.round(.12*(140+23*L)*.9),int:2.4,xp:0,gold:0}}
function vRaid(){const r=GI.raid;if(r&&r.status==='active'){const [ri,nm]=String(r.mon||'0|Raid-Boss').split('|'),parts=Object.values(r.parts||{}),me=r.parts&&Object.values(r.parts).some(p=>p&&p.n===S.name);
  return `<div class="card raidc"><div class="row"><div class="bigic" style="background:${REG[+ri||0].art}">${svg('atk')}</div><div style="flex:1"><b>Raid: ${esc(nm)}</b><div class="sm mut">Level ${+r.lvl} · ${parts.length} kämpfen mit</div></div></div>
   <div class="hpb"><i style="width:${Math.max(0,Math.min(100,(+r.hp||0)*100)).toFixed(1)}%"></i></div><div class="sm mut" style="margin:6px 0">${parts.map(p=>esc(p.n)).join(', ')||'Noch niemand'}</div>
   <button class="btn pri w" onclick="raidGo()">${me?'Weiterkämpfen':'Mitmachen'}</button></div>`}
 return `<div class="card"><div class="row"><div class="bigic">${svg('atk')}</div><div style="flex:1"><b>Raid</b><div class="sm mut">Ein riesiger Boss für die ganze Gilde. Alle kämpfen gleichzeitig, jeder Treffer zählt für alle.</div></div></div><button class="btn pri w" style="margin-top:10px" onclick="raidGo()">Raid starten</button></div>`}
async function raidGo(){if(K)return;const a={p_name:S.name,p_pin:S.pin};let ri=0;REG.forEach((R,i)=>{if(S.lvl>=R.lv)ri=i});const L=Math.min(260,S.lvl+3),nm='Ur-'+REG[ri].boss[1];
 try{const rows=await rpc('gf_raid_start',{...a,p_mon:ri+'|'+nm,p_lvl:L,p_kk:power(),p_look:{fig:S.fig,out:S.out||0}});const row=Array.isArray(rows)?rows[0]:rows;if(!row){toast('Raid konnte nicht starten');return}
  const [rri,rnm]=String(row.mon||'').split('|'),M=raidMon(+rri,rnm,+row.lvl);GI.raid=row;
  startBattle({mode:'raid',ri:+rri||0,M,raid:{id:row.id,hp:row.hp},end:(win,k)=>raidEnd(win,row.id,M,k)})}
 catch(e){toast(String(e.message||'').includes('noguild')?'Du bist in keiner Gilde':'Keine Verbindung')}}
function raidEnd(win,id,M,k){S.rdone=S.rdone||[];
 if(win){if(S.rdone.includes(id))return {title:'Raid geschafft!',lines:['Die Belohnung hast du schon bekommen.']};
  S.rdone.push(id);S.rdone=S.rdone.slice(-30);const xp=Math.round(needXp(Math.min(M.L,MAXLV))*.7),gold=Math.round((8+4*M.L)*8);S.res.gold+=gold;const r=gainXp(xp);save();sbSync(true);
  return {title:'Raid geschafft!',lines:[`${esc(M.n)} ist besiegt!`,`+${fmt(r.x)} XP · +${fmt(gold)} Gold`,r.up?`Level ${S.lvl}!`:'']}}
 return {lines:['Du bist gefallen – der Raid läuft weiter.','Geh wieder rein, dein Schaden bleibt.'],again:raidGo,againT:'Wieder rein'}}

/* ---------- Gildenkampf: Gilde gegen Gilde, 10 Minuten ---------- */
function vGvg(){const v=GI.gvg,lead=GI.g&&GI.g.lead;if(!v)return '';
 const title=`<div class="row"><div class="bigic">${svg('gilde')}</div><div style="flex:1"><b>Gildenkampf</b>`;
 if(v.status==='active'){const left=Math.max(0,Math.round((new Date(v.ends)-new Date(v.now))/1000)),mine=v.me===v.ga,pm=mine?v.pa:v.pb,po=mine?v.pb:v.pa,no=mine?v.nb:v.na;
  return `<div class="card raidc">${title}<div class="sm mut">gegen ${esc(no)} · noch ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} Min.</div></div></div>
   <div class="gvs"><div><b>${fmt(pm)}</b><small>Ihr</small></div><span>:</span><div><b>${fmt(po)}</b><small>${esc(no)}</small></div></div>
   <div class="sm mut" style="margin:6px 0">Jeder Sieg gegen einen Kämpfer der anderen Gilde bringt 100 Punkte.</div><button class="btn pri w" onclick="gvgFight()">Kämpfen</button></div>`}
 if(v.status==='invited'){const toUs=v.me===v.gb;
  return `<div class="card">${title}<div class="sm mut">${toUs?`${esc(v.na)} fordert euch heraus!`:`Warte auf Antwort von ${esc(v.nb)} …`}</div></div></div>
   ${lead?`<div class="row" style="gap:8px;margin-top:10px">${toUs?`<button class="btn pri" onclick="gvgAns(${+v.id},true)">Annehmen</button>`:''}<button class="btn" onclick="gvgAns(${+v.id},false)">${toUs?'Ablehnen':'Zurückziehen'}</button></div>`:''}</div>`}
 const done=v.status==='done'?`<div class="sm" style="margin:6px 0;font-weight:800;color:${v.winner===v.me?'var(--ok)':'var(--bad)'}">Letzter Kampf: ${v.winner===v.me?'Gewonnen!':v.winner?'Verloren':'Unentschieden'} (${fmt(v.pa)} : ${fmt(v.pb)})</div>`:'';
 return `<div class="card">${title}<div class="sm mut">Fordert eine andere Gilde heraus. 10 Minuten lang kämpfen alle – die Gilde mit mehr Siegen gewinnt.</div></div></div>${done}
  ${lead?((GI.gl||[]).length?GI.gl.map(o=>`<div class="li"><div style="flex:1"><b>${esc(o.name)}</b> <span class="mut">[${esc(o.tag)}]</span><div class="sm mut">${+o.n} Mitglieder</div></div><button class="btn" style="min-height:34px" onclick="gvgCh('${esc(o.key)}')">Herausfordern</button></div>`).join(''):'<div class="sm mut">Noch keine andere Gilde zum Herausfordern.</div>'):'<div class="sm mut">Nur der Anführer kann herausfordern.</div>'}</div>`}
async function gvgCh(k){try{const r=await rpc('gf_gvg_challenge',{p_name:S.name,p_pin:S.pin,p_target:k});if(r==='ok'){toast('Herausforderung gesendet!');GI.gl=null;gLoad()}else toast(GERR[r]||'Fehlgeschlagen')}catch(e){toast('Keine Verbindung')}}
async function gvgAns(id,yes){try{const r=await rpc('gf_gvg_answer',{p_name:S.name,p_pin:S.pin,p_id:id,p_yes:yes});if(r==='ok'){toast(yes?'Der Gildenkampf beginnt!':'Erledigt');GI.gl=null;gLoad()}else toast(GERR[r]||'Fehlgeschlagen')}catch(e){toast('Keine Verbindung')}}
async function gvgFight(){if(K)return;const v=GI.gvg;if(!v||v.status!=='active'){toast('Kein Gildenkampf aktiv');return}const other=v.me===v.ga?v.gb:v.ga;
 try{const cards=await rpc('gf2_guild_cards',{p_name:S.name,p_pin:S.pin,p_gkey:other});if(!cards||!cards.length){toast('Die andere Gilde hat noch keine Kämpfer');return}
  const c=cards[Math.floor(Math.random()*cards.length)],M=heroFoe(c);
  startBattle({mode:'gvg',ri:0,env:'arena',M,end:async win=>{if(!win)return {lines:[`${esc(M.n)} war stärker.`,'Versuch es nochmal!'],again:gvgFight,againT:'Nächster Kampf'};
   let r='';try{r=await rpc('gf_gvg_hit',{p_name:S.name,p_pin:S.pin,p_id:v.id})}catch(e){}const xp=gainXp(Math.round(needXp(S.lvl)*.08));save();
   return {lines:[r==='ok'?'+100 Punkte für eure Gilde!':r==='slow'?'Zu schnell – kurz warten, dann zählt es wieder.':'Der Gildenkampf ist schon vorbei.',`+${fmt(xp.x)} XP`],again:r==='ok'||r==='slow'?gvgFight:null,againT:'Nächster Kampf'}}})}
 catch(e){toast(isUpd(e)?'Server-Update fehlt (server_neu.sql)':'Keine Verbindung')}}

/* ---------- Arena: Duelle gegen die Helden anderer Spieler ---------- */
let AR={st:'load'};
function vArena(){if(!S.sbOk)return `<h2>Arena</h2><div class="card">Für die Arena brauchst du ein Online-Konto.</div>`;
 if(AR.st==='load')return `<h2>Arena</h2><div class="card mut">Lade …</div>`;if(AR.st==='upd')return `<h2>Arena</h2>${UPDMSG}`;
 if(AR.st==='err')return `<h2>Arena</h2><div class="card">Keine Verbindung zum Server.<br><button class="btn" style="margin-top:10px" onclick="AR.st='load';render()">Nochmal versuchen</button></div>`;
 const d=AR.d;return `<h2>Arena</h2>
 <div class="card"><div class="row"><div class="bigic">${svg('arena')}</div><div style="flex:1"><b>${fmt(d.pts)} Punkte</b> <span class="mut">· Platz ${+d.pos}</span><div class="sm mut">${+d.w} Siege · ${+d.l} Niederlagen · heute noch ${+d.left} Kämpfe</div></div></div>
  <div class="sm mut" style="margin-top:8px">Kämpfe gegen die Helden anderer Spieler – mit ihren echten Werten, Skills und Outfits. Siege bringen Punkte, Erfahrung und Gold.</div></div>
 <div class="card"><h3>Gegner</h3>${(d.opps||[]).length?d.opps.map(o=>{const R=rankOf(+o.l||1);return `<div class="li"><span class="rkb" style="background:${R.c}">${R.r}</span><div style="flex:1"><b>${esc(o.n)}</b><div class="sm mut">Level ${+o.l||1} · ${fmt(o.pts)} Punkte</div></div><button class="btn pri" style="min-height:38px" ${d.left?'':'disabled'} onclick="arFight('${esc(o.k)}')">Kämpfen</button></div>`}).join(''):'<div class="sm mut">Noch keine anderen Spieler mit dem neuen Spiel.</div>'}
  <button class="btn w" style="margin-top:10px" onclick="AR.st='load';render()">Neue Gegner</button></div>
 <div class="card"><h3>Rangliste</h3>${(d.top||[]).map((t,i)=>`<div class="li"><b style="width:26px">${i+1}.</b><div style="flex:1"><b>${esc(t.n)}</b><div class="sm mut">Level ${+t.l||1}</div></div><b>${fmt(t.pts)}</b></div>`).join('')||'<div class="sm mut">Noch leer – sei der Erste!</div>'}</div>`}
async function arLoad(){try{const d=await rpc('gf2_arena_list',{p_name:S.name,p_pin:S.pin});if(!d){AR.st='err'}else{AR={st:'ok',d}}}catch(e){AR.st=isUpd(e)?'upd':'err'}if(TAB==='arena'&&$('pg'))$('pg').innerHTML=vArena()}
async function arFight(k){if(K)return;try{const r=await rpc('gf2_arena_start',{p_name:S.name,p_pin:S.pin,p_opp:k});
  if(!r||r.e){toast({limit:'Für heute sind alle 20 Kämpfe gemacht',none:'Gegner nicht gefunden',self:'Gegen dich selbst geht nicht'}[r&&r.e]||'Fehlgeschlagen');return}
  const M=heroFoe(r.c);startBattle({mode:'pvp',ri:0,env:'arena',M,end:async win=>{let e=null;try{e=await rpc('gf2_arena_end',{p_name:S.name,p_pin:S.pin,p_id:r.id,p_win:win})}catch(x){}
   AR.st='load';const lines=[];if(e&&e.d!=null)lines.push(`${e.d>0?'+':''}${e.d} Arena-Punkte (jetzt ${fmt(e.pts)})`);else if(e&&e.e==='fast')lines.push('Zu schnell gewonnen – zählt nicht.');
   if(win){const xp=gainXp(Math.round(needXp(S.lvl)*.12)),gold=Math.round(10+3*S.lvl);S.res.gold+=gold;save();sbSync(true);lines.push(`+${fmt(xp.x)} XP · +${fmt(gold)} Gold`);if(xp.up)lines.push(`Level ${S.lvl}!`)}
   else lines.push(`${esc(M.n)} war diesmal stärker.`);return {lines}}})}
 catch(e){toast(isUpd(e)?'Server-Update fehlt (server_neu.sql)':'Keine Verbindung')}}

/* ---------- Hilfe ---------- */
function help(){sfx('click');modal(`<button class="x" onclick="closeModal()">×</button><h2>So funktioniert's</h2>
 <div class="li">${svg('haus')}<div><b>Dorf:</b> Baue deine Hütte im Wald aus. Holzfäller und Steinbruch sammeln Rohstoffe – tippe auf die Blasen zum Einsammeln.</div></div>
 <div class="li">${svg('karte')}<div><b>Gebiete:</b> Kämpfe gegen Monster. Jedes Gebiet hat 10 Kämpfe, der letzte ist ein Boss.</div></div>
 <div class="li">${svg('xp')}<div><b>Level und Rang:</b> Kämpfe geben Erfahrung. Dein Rang kommt nur vom Level: E → D (Lv 10) → C (25) → B (45) → A (70) → S (100) → SS (150) → SSS (200). Jeder Rang öffnet ein neues Gebiet.</div></div>
 <div class="li">${svg('atk')}<div><b>Kampf:</b> Großer Knopf = Angriff. Runde Knöpfe = Skills. Wird der Rand rot, greift der Gegner an: <b>Ausweichen</b> (kein Schaden) oder <b>Blocken</b> gedrückt halten (viel weniger Schaden).</div></div>
 <div class="li">${svg('held')}<div><b>Held:</b> Pro Level 3 Punkte verteilen und bis zu 4 Skills für den Kampf wählen.</div></div>
 <div class="li">${svg('gilde')}<div><b>Gilde:</b> Zusammen spielen. Jedes Mitglied wohnt mit eigenem Haus in eurem Wald. <b>Raid:</b> alle zusammen gegen einen riesigen Boss. <b>Gildenkampf:</b> 10 Minuten Gilde gegen Gilde – jeder Sieg bringt 100 Punkte.</div></div>
 <div class="li">${svg('arena')}<div><b>Arena:</b> Duelle gegen die Helden anderer Spieler mit ihren echten Werten und Skills. Siege bringen Punkte für die Rangliste, Erfahrung und Gold. 20 Kämpfe pro Tag.</div></div>
 <button class="btn w" style="margin-top:12px" onclick="closeModal();TUT.restart()">Einführung nochmal ansehen</button>`)}

/* ---------- Start / Konto ---------- */
function welcome(){const w=document.createElement('div');w.id='welcome';
 w.innerHTML=`<div class="wb"><h1>GATEFROST</h1><div class="sub">Eine Hütte im Wald. Der Anfang deiner Legende.</div>
 <div class="card"><label>Dein Name</label><input id="wn" maxlength="14" placeholder="z. B. Ayo">
 <label>Deine Figur</label><div class="fig"><button class="on" data-f="m">Mann</button><button data-f="f">Frau</button></div>
 <label>PIN (4 Zahlen, zum Speichern)</label><input id="wp" inputmode="numeric" maxlength="4" placeholder="1234">
 <div class="sm mut" style="margin-top:6px">Mit Name und PIN kannst du auf jedem Handy weiterspielen.</div>
 <button class="btn pri w" id="wgo" style="margin-top:14px">Los geht's</button>
 <button class="btn w" id="wlog" style="margin-top:8px;background:transparent">Ich habe schon ein Konto</button></div></div>`;
 document.body.appendChild(w);let fig='m',login=false;
 w.querySelectorAll('.fig button').forEach(b=>b.onclick=()=>{fig=b.dataset.f;w.querySelectorAll('.fig button').forEach(x=>x.classList.toggle('on',x===b))});
 $('wlog').onclick=()=>{login=!login;$('wgo').textContent=login?'Anmelden':"Los geht's";$('wlog').textContent=login?'Neues Konto erstellen':'Ich habe schon ein Konto';w.querySelector('.fig').parentNode.querySelectorAll('label')[1].style.display=w.querySelector('.fig').style.display=login?'none':''};
 $('wgo').onclick=async()=>{const n=$('wn').value.trim(),p=$('wp').value.trim();ac();
  if(n.length<2){toast('Name mit mindestens 2 Zeichen');return}if(!/^\d{4}$/.test(p)){toast('PIN: genau 4 Zahlen');return}
  $('wgo').disabled=true;$('wgo').textContent='Verbinde …';
  try{if(login){const t=await rpc('gf_load',{p_name:n,p_pin:p});let o=null;try{o=t?JSON.parse(t):null}catch(e){}
    if(!o||o.v!==GVER){toast(t?'Dieses Konto gehört zur alten Version. Erstelle ein neues.':'Name oder PIN falsch');$('wgo').disabled=false;$('wgo').textContent='Anmelden';return}
    S=Object.assign(fresh(),o);S.pin=p;S.sbOk=true;S.tut=99}
   else{const ok=await rpc('gf_register',{p_name:n,p_pin:p,p_vil:'Wald'});
    if(ok!==true){toast('Der Name ist schon vergeben');$('wgo').disabled=false;$('wgo').textContent="Los geht's";return}
    S=fresh();S.name=n;S.pin=p;S.fig=fig;S.sbOk=true}}
  catch(e){if(login){toast('Keine Verbindung');$('wgo').disabled=false;return}S=fresh();S.name=n;S.pin=p;S.fig=fig;S.sbOk=false;toast('Offline gestartet – später verbinden')}
  saveNow();sbSync(true);w.remove();boot()}}
function boot(){tickProd();setInterval(()=>{tickProd();if(TAB==='dorf')D3&&D3.refresh()},5000);
 $('app').hidden=false;topUpd();setTab('dorf');TUT.start();sbSync(true)}
function init(){
 $('nav').innerHTML=TABS.map(([k,n,i])=>`<button data-tab="${k}" style="position:relative">${svg(i)}<span>${n}</span></button>`).join('');
 $('nav').onclick=e=>{const b=e.target.closest('button');if(b){sfx('click');if(b.dataset.tab==='geb'&&TAB==='geb')GEB=null;setTab(b.dataset.tab)}};
 $('help').onclick=help;
 S=load();if(S){boot()}else{$('app').hidden=true;welcome()}}

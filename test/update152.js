/* ===== Update 152: Musik als fertig gerechnete Schleife (viel weniger Arbeit fürs Handy im Kampf) + Fehler-Tagebuch ===== */
/* Bisher wurden für die Musik pausenlos neue Klang-Bausteine erzeugt (pro Sekunde viele). Auf dem iPhone kann das Speicher fressen.
   Jetzt wird jedes Stück einmal im Hintergrund fertig gerechnet und dann nur noch als Schleife abgespielt. */
const MB152=new Map();
async function mrender152(name){if(MB152.has(name))return MB152.get(name);const T=TRACKS[name];if(!T)return null;const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OC)return null;
 const spb=60/T.bpm/4,bars=4,L=spb*16*bars,sr=22050,n=Math.ceil(sr*L),oc=new OC(1,n*2,sr);
 const sv=[AC,FX,NB,RV149,MRV149,mus];
 try{AC=oc;FX=oc.createGain();FX.connect(oc.destination);NB=oc.createBuffer(1,sr,sr);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;RV149=null;MRV149=null;
  const g=oc.createGain();g.connect(oc.destination);mus={g,T,spb,step:0,next:0,dl:oc.createDelay()};for(let st=0;st<16*bars*2;st++)beat(st,st*spb)}
 finally{[AC,FX,NB,RV149,MRV149,mus]=sv}
 const full=await oc.startRendering(),out=AC.createBuffer(1,n,sr);out.getChannelData(0).set(full.getChannelData(0).subarray(n,n*2));
 while(MB152.size>=5)MB152.delete(MB152.keys().next().value);MB152.set(name,out);return out}
{const o=startMusic;startMusic=function(){o.apply(this,arguments);try{if(!mus||!AC)return;const m=mus,nm=curTrack;clearInterval(m.timer);m.timer=null;
 mrender152(nm).then(b=>{if(mus!==m)return;if(!b){m.timer=setInterval(sched,80);return}const src=AC.createBufferSource();src.buffer=b;src.loop=true;src.connect(m.g);src.start(AC.currentTime+.05);m.src=src})
  .catch(()=>{if(mus===m&&!m.timer)m.timer=setInterval(sched,80)})}catch(e){}}}
{const o=stopMusic;stopMusic=function(){const m=mus;const r=o.apply(this,arguments);try{if(m&&m.src){const s=m.src;setTimeout(()=>{try{s.stop();s.disconnect()}catch(e){}},2600)}}catch(e){}return r}}
/* ---------- Fehler-Tagebuch: hilft herauszufinden, was vor einem Absturz passiert ist ---------- */
const BB152=[];function bb152(s){try{BB152.push(new Date().toTimeString().slice(0,8)+' '+String(s).slice(0,140));if(BB152.length>40)BB152.shift()}catch(e){}}
addEventListener('error',e=>bb152('Fehler: '+(e.message||'?')+' Z'+(e.lineno||'')));
addEventListener('unhandledrejection',e=>bb152('Fehler: '+String(e.reason&&e.reason.message||e.reason||'?')));
document.addEventListener('webglcontextlost',()=>bb152('3D-Grafik verloren'),true);
document.addEventListener('visibilitychange',()=>bb152(document.hidden?'App im Hintergrund':'App wieder offen'));
{const o=fight;fight=function(t){bb152('Kampf startet: '+String(t||''));return o.apply(this,arguments)}}
{const o=endF;endF=function(w,f){bb152('Kampf endet: '+(w?'Sieg':f?'Flucht':'Niederlage'));return o.apply(this,arguments)}}
{let lt=0;const o=bAct;bAct=async function(x){if(F&&x!=='atk'&&Date.now()-lt>300){lt=Date.now();bb152('Skill: '+((SKM[x]&&SKM[x].n)||x))}return o.apply(this,arguments)}}
setInterval(()=>{try{if(F||(typeof DZ!=='undefined'&&DZ)){bb152(`Zustand: DOM ${document.getElementsByTagName('*').length} · Effekte ${V148.L.length}/${V148.P.length} · HP ${Math.round(S.hp)}`);localStorage.setItem('gfBB152',JSON.stringify(BB152))}}catch(e){}},5000);
{const o=hb150;hb150=function(){o.apply(this,arguments);try{if(F)localStorage.setItem('gfBB152',JSON.stringify(BB152))}catch(e){}}}
/* Nach einem Absturz kann der Owner das Tagebuch ansehen (Bildschirmfoto an Claude schicken) */
{const o=act;act=function(a,x,y){if(a==='bb152'){let L=[];try{L=JSON.parse(localStorage.getItem('gfBB152old')||'[]')}catch(e){}sys('🛠 Diagnose',`<p class="mut" style="text-align:center">Das passierte kurz vor dem Abbruch. Mach ein Bildschirmfoto und schick es Claude.</p><pre style="white-space:pre-wrap;font-size:11px;line-height:1.35;max-height:52vh;overflow:auto;background:rgba(0,0,0,.35);padding:8px;border-radius:8px">${escH(L.join('\n')||'(leer)')}</pre>`);return}return o(a,x,y)}}
(function(){try{const old=localStorage.getItem('gfBB152');if(old)localStorage.setItem('gfBB152old',old);localStorage.removeItem('gfBB152')}catch(e){}})();

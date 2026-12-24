
/* ===== Update 186: Blitz-Aura an/aus und Blitztempo =====
   – Knopf „⚡ Blitz an/aus“ im Kampf und Duell, Schalter auf der Held-Seite.
   – Der Owner ist mit Blitz-Aura fast doppelt so schnell: Sprünge, Teleports, Skill-Animationen und Ausweichen. Der normale Angriff bleibt normal (so gewünscht).
   Technik: window.GF_SPD gilt nur während der eigenen Aktion. Zeitgeber, Effekte (add148 → o.k), Töne und Figuren-Bewegungen (vrm.js → mv.spd) laufen damit schneller.
   Der Gegner bleibt gleich schnell. Im Live-Duell sind nur die Bewegungen schneller; Schaden und Abklingzeiten bestimmt der Server. */
const SPD186=1.9;window.GF_SPD=1;
const spd186=()=>{try{return !wears185()?1:isOwnerName()?SPD186:has214()?au214().spd||1.3:1}catch(e){return 1}};
{const o=window.setTimeout;window.setTimeout=function(f,ms,...a){const k=window.GF_SPD||1;return o.call(window,f,k>1&&ms>=16&&ms<=4500?ms/k:ms,...a)}}
let TK186=0;const slow186=()=>{TK186++;window.GF_SPD=1};
{const o=bAct;bAct=function(x){const k=spd186();if(!F||F.busy||k===1||['atk','aura','flee','as87','aurad'].includes(x))return o.apply(this,arguments);const t=++TK186,end=()=>{if(TK186===t)window.GF_SPD=1};window.GF_SPD=k;
 let r;try{r=o.apply(this,arguments)}catch(e){end();throw e}if(r&&r.then)r.then(end,end);else end();return r}}
/* Sobald der Gegner dran ist oder der Kampf endet: normales Tempo */
{const o=after;after=function(){slow186();return o.apply(this,arguments)}}
{const o=foeTurn;foeTurn=function(){slow186();return o.apply(this,arguments)}}
{const o=endF;endF=function(){slow186();return o.apply(this,arguments)}}
/* Schwerthieb der 3D-Figur: kürzer ausholen */
setInterval(()=>{const f=window.frost;if(!f||!f.act||f.act.__186)return;const o=f.act,w=function(i,who,ct,...a){return o.call(this,i,who,!who&&ct&&window.GF_SPD>1?ct/window.GF_SPD:ct,...a)};w.__186=1;f.act=w},400);
/* Ausweichen ist schneller wieder bereit */
{const o=dodge89;dodge89=function(){const c0=F&&F.dgCd89,r=o.apply(this,arguments);try{if(F&&F.dgCd89!==c0&&spd186()>1)F.dgCd89=Date.now()+(F.dgCd89-Date.now())/spd186()}catch(e){}return r}}
/* Live-Duell: eigene Skills */
{const o=visAt171;visAt171=function(id,cfg,A,T,mine){const k=mine?spd186():1;if(k===1)return o.apply(this,arguments);const t=++TK186;window.GF_SPD=k;let ms=600;try{const X=MS146[id];ms=(X&&(TIME148[X.vis]||IMP146[X.vis]))||600}catch(e){}
 const T0=performance.now()+ms/k+120,iv=setInterval(()=>{if(TK186!==t){clearInterval(iv);return}if(performance.now()>T0||!DZ){clearInterval(iv);window.GF_SPD=1}},40);return o.apply(this,arguments)}}
/* ---------- An/Aus ---------- */
const has186=()=>{if(has214())return true;const W=wear44();return !!(W&&Array.isArray(W.own)&&W.own.includes('a_blitz'))};
function tog186(){const W=wear44();if(!has186())return;if(has214())return tog214();if(W.aura==='a_blitz'){W.aura=S.au186&&W.own.includes(S.au186)?S.au186:null}else{S.au186=W.aura||null;W.aura='a_blitz'}const on=W.aura==='a_blitz';save();try{sfx(on?'arise':'click')}catch(e){}
 if(on&&(F||DZ))try{const a=P146('ayoW');for(let i=0;i<5;i++)bolt148(a.x+R148(-.9,.9)*a.w,a.y-a.w*1.3,a.x+R148(-.2,.2)*a.w,a.y+a.w*.4,'#5ab4ff',{w:2.4,br:2,d:.3,flash:false})}catch(e){}
 toast(on?(isOwnerName()?'⚡ Blitz-Aura an – deine Skills sind jetzt viel schneller':'⚡ Blitz-Aura an'):'Blitz-Aura aus')}
{const o=act;act=function(a,x,y){if(a==='el186'){tog186();if(F||DZ)btn186();else render();return}return o(a,x,y)}}
function btn186(){const el=$('acts');if(!el||(!F&&!DZ)||!has186())return;let b=el.querySelector('[data-a="el186"]'),neu=false;if(!b){b=document.createElement('button');b.dataset.a='el186';b.textContent='⚡ Blitz-Aura';el.appendChild(b);neu=true}
 const on=wears185();b.disabled=false;b.classList.toggle('on186',on);const nm=has214()?au214().ic+' Aura':'⚡ Blitz-Aura',tx=nm+(on?': an':': aus');if(!b.querySelector('.k141')&&b.textContent!==tx)b.textContent=tx;if(neu||b.__on!==on){b.__on=on;try{lay141()}catch(e){}}}
{const o=drawActs;drawActs=function(){const r=o.apply(this,arguments);try{btn186()}catch(e){}return r}}
{const o=btUpd;btUpd=function(){const r=o.apply(this,arguments);try{btn186()}catch(e){}return r}}
{const o=dzBars;dzBars=function(){const r=o.apply(this,arguments);try{btn186()}catch(e){}return r}}
(function(){const st=document.createElement('style');st.textContent=`#acts [data-a="el186"]{opacity:.62}#acts [data-a="el186"].on186{opacity:1;border-color:#7ad4ff!important;box-shadow:0 0 14px #3a9dff,inset 0 0 12px rgba(90,180,255,.55)!important}
.sw186{display:flex;align-items:center;justify-content:space-between;gap:12px}.sw186 button{flex:0 0 auto;min-width:92px;margin:0}`;document.head.appendChild(st)})();
{const o=vAyo;vAyo=function(){let h=o.apply(this,arguments);try{if(has186()&&!has214()&&h.includes('<div class="portrait">')){const on=wears185(),c=`<div class="card" style="border-color:${on?'#5ab4ff':'rgba(140,165,215,.3)'}"><div class="sw186"><div><b style="font-size:16px">⚡ Blitz-Aura</b><br><span class="mut" style="font-size:13px">${isOwnerName()?(on?'An – Skills und Teleports fast doppelt so schnell':'Aus – normales Tempo'):(on?'An':'Aus')}</span></div><button data-a="el186" class="${on?'':'pri'}">${on?'Ausschalten':'Einschalten'}</button></div></div>`;
 const i=h.indexOf('</h2>');if(i>=0)h=h.slice(0,i+5)+c+h.slice(i+5)}}catch(e){}return h}}

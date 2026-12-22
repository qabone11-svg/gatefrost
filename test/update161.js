/* ===== Update 161: Automatische Updates werfen niemanden mehr aus dem Kampf =====
   Fehler bisher: Sobald der Gegner besiegt war, lud ein wartendes Update sofort neu – noch bevor das Ergebnis-Fenster zu sehen war
   (weisser Bildschirm, danach Menü). Jetzt wird nur noch neu geladen, wenn man einige Sekunden ruhig im Menü ist. */
let PV161=0,BN161=null,CS161=0,TCH161=0,WHY161='';
addEventListener('pointerdown',()=>{TCH161=Date.now()},true);addEventListener('keydown',()=>{TCH161=Date.now()},true);
const calm161=()=>{try{return !document.hidden&&!busy153()&&safe56()&&!document.querySelector('input:focus,textarea:focus,select:focus')&&!document.querySelector('.md146')}catch(e){return false}};
/* Die beiden alten Update-Wege laden nicht mehr selbst neu, sie melden nur noch die neue Version */
go145=function(){try{if(UPD145&&UPD145.v&&+UPD145.v>PV161){PV161=+UPD145.v;bb152('Update gefunden: Version '+PV161)}}catch(e){}};
updGo56=function(){try{clearTimeout(UPT56);if(UPV56&&+UPV56>PV161){PV161=+UPV56;bb152('Update gefunden: Version '+PV161)}}catch(e){}};
setInterval(()=>{try{if(!PV161||BN161)return;if(!calm161()){CS161=0;return}const n=Date.now();if(!CS161){CS161=n;return}if(n-CS161<6000||n-TCH161<2500)return;upd161()}catch(e){}},1000);
function upd161(){const v=PV161;try{save()}catch(e){}try{backup()}catch(e){}
 const d=document.createElement('div');d.id='upd161';d.className='notr';d.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(4,8,18,.6)';
 d.innerHTML=`<div style="padding:16px 22px;border-radius:14px;background:#0e1c34;border:2px solid #7fe6ff;color:#eaf6ff;font-weight:800;box-shadow:0 0 30px rgba(127,230,255,.5)">${(typeof TR51!=='undefined'&&TR51&&TR51.on)?'✨ Përditësimi po ngarkohet …':'✨ Neue Version wird geladen …'}</div>`;
 document.body.appendChild(d);BN161=d;
 setTimeout(()=>{let ok=false;try{ok=!busy153()&&safe56()}catch(e){}
  if(!ok){try{d.remove()}catch(e){}BN161=null;CS161=0;return}
  try{sessionStorage.setItem('gfUpd145',String(v))}catch(e){}try{save()}catch(e){}why161('update');
  location.replace(location.pathname+'?v='+v)},900)}

/* ---------- Merken, warum die letzte Sitzung endete (für die Diagnose und für klare Hinweise) ---------- */
let PREV161=null;try{PREV161=JSON.parse(LS150.g('gfEnd161')||'null')}catch(e){}LS150.d('gfEnd161');
function why161(w){WHY161=w;try{bb152('Neu laden: '+w);LS150.s('gfBB152s',JSON.stringify(BB152));LS150.s('gfEnd161',JSON.stringify({w,t:Date.now(),v:GF_VER,k:busy153()?1:0}))}catch(e){}}
addEventListener('pagehide',()=>{try{LS150.s('gfBB152s',JSON.stringify(BB152));LS150.s('gfEnd161',JSON.stringify({w:WHY161||'zu',t:Date.now(),v:GF_VER,k:busy153()?1:0}))}catch(e){}});
/* Tagebuch der letzten Sitzung auch ohne Kampf aufbewahren */
let BBOLD161=[];try{BBOLD161=JSON.parse(LS150.g('gfBB152s')||'[]')||[]}catch(e){}LS150.d('gfBB152s');
/* Nach einem Update kurz Bescheid sagen, damit klar ist, dass es kein Absturz war */
if(PREV161&&PREV161.w==='update'&&Date.now()-PREV161.t<90000&&GF_VER>(+PREV161.v||0))setTimeout(()=>{try{toast('✨ Aktualisiert auf Version '+GF_VER)}catch(e){}},2200);
/* Knopf „Aktualisieren“: auch bei Raid, Gildenkampf und Duell gesperrt, und der Grund wird gemerkt */
{const o=act;act=function(a,x,y){if(a==='upd155'){if(busy153()){toast('Erst den Kampf beenden');return}why161('manuell')}return o(a,x,y)}}

/* ---------- App im Hintergrund während eines Kampfes: Das iPhone schliesst das Spiel dann manchmal selbst ---------- */
document.addEventListener('visibilitychange',()=>{try{if(document.hidden){LS150.s('gfBB152s',JSON.stringify(BB152));if(F||(typeof DZ!=='undefined'&&DZ)||window.GW65F||($('arena')&&$('arena').offsetParent)){const m=FT150||{};LS150.s('gfBg161',JSON.stringify({t:Date.now(),m0:m.m0||0,ti:m.ti||'Kampf'}))}}else{LS150.d('gfBg161');LS150.d('gfEnd161')}}catch(e){}});
{const o=endF;endF=function(){LS150.d('gfBg161');return o.apply(this,arguments)}}
function chk161(){const raw=LS150.g('gfBg161');if(!raw)return;LS150.d('gfBg161');let m=null;try{m=JSON.parse(raw)}catch(e){}if(!m||Date.now()-(m.t||0)>6*3600e3)return;
 let back=0;try{if(S&&S.res&&m.m0>S.res.mana){back=Math.round(m.m0-S.res.mana);S.res.mana=m.m0;save()}}catch(e){}
 bb152('Start nach Kampf im Hintergrund ('+String(m.ti||'')+')');
 setTimeout(()=>{try{sys('⏸️ Kampf unterbrochen',`<p style="text-align:center">Du hast die App <b>während eines Kampfes verlassen</b>. Dein Handy hat das Spiel im Hintergrund geschlossen, deshalb ging der Kampf verloren.</p>
  <p class="mut" style="text-align:center">Tipp: Beende den Kampf, bevor du in eine andere App wechselst.${back?`<br><b style="color:var(--acc)">+${fmt(back)} Mana</b> für den abgebrochenen Kampf zurück.`:''}</p>`,isOwnerName()?[['OK','close'],['🛠 Diagnose','bb152']]:null,'sys')}catch(e){}},1800)}
setTimeout(chk161,2600);

/* ---------- Diagnose jederzeit erreichbar (Owner): unten im Dorf neben „Aktualisieren“ ---------- */
{const o=vHome;vHome=function(){let h=o.apply(this,arguments);try{if(isOwnerName())h=h.replace('<button class="pri" data-a="upd155">Aktualisieren</button>','<div style="display:flex;flex-direction:column;gap:6px"><button class="pri" data-a="upd155">Aktualisieren</button><button data-a="bb152" style="font-size:12px;padding:6px 10px">🛠 Diagnose</button></div>')}catch(e){}return h}}
{const o=act;act=function(a,x,y){if(a!=='bb152')return o(a,x,y);
 let L=[];try{L=JSON.parse(localStorage.getItem('gfBB152old')||'[]')||[]}catch(e){}
 const hm=t=>{try{return new Date(t).toTimeString().slice(0,5)}catch(e){return '?'}},P=PREV161;
 const W={update:'automatisches Update',manuell:'Knopf „Aktualisieren“',zu:'App geschlossen oder verlassen'};
 const end=P?`${W[P.w]||P.w} um ${hm(P.t)} (Version ${P.v}${P.k?', <b>im Kampf</b>':''})`:'unbekannt – vom Handy beendet (Absturz oder im Hintergrund geschlossen)';
 const pre=a=>`<pre style="white-space:pre-wrap;font-size:11px;line-height:1.35;max-height:24vh;overflow:auto;background:rgba(0,0,0,.35);padding:8px;border-radius:8px;text-align:left">${escH(a.join('\n')||'(leer)')}</pre>`;
 sys('🛠 Diagnose',`<p class="mut" style="text-align:center">Mach ein Bildschirmfoto und schick es Claude.</p>
  <p style="font-size:12px">Version <b>${GF_VER}</b> · Abstürze gezählt: <b>${+LS150.g('gfCrash150')||0}</b><br>Letzte Sitzung endete: ${end}</p>
  <p class="mut" style="font-size:11px;margin:6px 0 2px">Letzter Kampf vor dem Neuladen</p>${pre(L)}
  <p class="mut" style="font-size:11px;margin:6px 0 2px">Ende der letzten Sitzung</p>${pre(BBOLD161.slice(-14))}
  <p class="mut" style="font-size:11px;margin:6px 0 2px">Diese Sitzung</p>${pre(BB152.slice(-14))}`)}}

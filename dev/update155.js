/* ===== Update 155: Knopf „Aktualisieren“ ganz unten im Dorf ===== */
{const o=vHome;vHome=function(){let h=o.apply(this,arguments);try{h=h.replace(/<p class="mut" style="text-align:center;font-size:12px;margin:14px 0 4px">Gatefrost · Version \d+<\/p>/,'');
 h+=`<div class="card" id="upd155" style="margin-top:14px"><div class="row"><div><h3>🔄 Aktualisieren</h3><p class="mut">Lädt sofort die neueste Version des Spiels. Dein Spielstand wird vorher gespeichert.</p></div><button class="pri" data-a="upd155">Aktualisieren</button></div></div>
 <p class="mut" id="v155" style="text-align:center;font-size:12px;margin:10px 0 4px">Gatefrost · Version ${GF_VER}</p>`}catch(e){}return h}}
let UPB155=false;
{const o=act;act=function(a,x,y){if(a!=='upd155')return o(a,x,y);if(UPB155)return;if(F||(typeof DZ!=='undefined'&&DZ)){toast('Erst den Kampf beenden');return}UPB155=true;
 const b=document.querySelector('[data-a="upd155"]');if(b){b.disabled=true;b.textContent='Lädt …'}
 (async()=>{try{save()}catch(e){}
  try{await Promise.race([sbSync(true),new Promise(r=>setTimeout(r,2500))])}catch(e){}
  let nv=0;try{const r=await fetch('Gatefrost7.html?u='+Date.now(),{cache:'no-store'});const t=await r.text();const m=t.match(/const GF_VER=(\d+);/);nv=m?+m[1]:0}catch(e){}
  toast(nv>GF_VER?`Neue Version ${nv} wird geladen …`:'Spiel wird neu geladen …');
  try{sessionStorage.setItem('gfUpdTry',JSON.stringify({v:Math.max(nv,GF_VER),n:0,t:Date.now()}))}catch(e){}
  setTimeout(()=>{try{const u=new URL(location.href);u.searchParams.set('u',String(Date.now()));location.replace(u.toString())}catch(e){location.reload()}},500)})()}}

/* Im Dorf-Reiter ganz unten (und unter Mehr) anzeigen – die Reiter-Sortierung würde die Karte sonst unter Gebäude stecken */
{const o=tag140;tag140=function(){const r=o.apply(this,arguments);try{['upd155','v155'].forEach(id=>{const e=$(id);if(e&&e.parentElement&&e.parentElement.id==='view')e.setAttribute('data-c140','dorf mehr')})}catch(e){}return r}}

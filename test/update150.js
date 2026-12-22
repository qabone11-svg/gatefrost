/* ===== Update 150: Stabilität – Absturz im Kampf erkennen, Grafik automatisch leichter stellen, verlorenes Mana zurückgeben ===== */
/* Wenn das Handy während eines Kampfes zu wenig Arbeitsspeicher hat, lädt es die Seite neu (weisser Bildschirm, danach Menü).
   Das Spiel merkt sich darum während jedes Kampfes einen Vermerk. Ist der Vermerk beim nächsten Start noch da, war es ein Absturz. */
const LS150={g:k=>{try{return localStorage.getItem(k)}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},d:k=>{try{localStorage.removeItem(k)}catch(e){}}};
/* Leichtere Grafik nach Abstürzen (wird vor dem ersten Kampf gesetzt) */
(function(){const n=+LS150.g('gfCrash150')||0;if(n>=1){window.GF_DPR=Math.min(window.GF_DPR||9,n>=2?1.25:1.5);window.GF_PX=n>=2?8e5:12e5;window.GF_DPRMIN=1}if(n>=2)window.GF_NOAA=true})();
let FT150=null;
{const o=fight;fight=function(){try{FT150={t:Date.now(),m0:S&&S.res?S.res.mana:0,ti:String(arguments[0]||'Kampf').slice(0,60)}}catch(e){}const r=o.apply(this,arguments);hb150();return r}}
function hb150(){try{const on=!!(F||(typeof DZ!=='undefined'&&DZ)||window.GW65F);if(on&&!document.hidden){const m=FT150||{t:Date.now(),m0:S&&S.res?S.res.mana:0,ti:F&&F.title||'Kampf'};FT150=m;LS150.s('gfFight150',JSON.stringify(Object.assign({},m,{hb:Date.now()})))}else if(!on){FT150=null;LS150.d('gfFight150')}}catch(e){}}
setInterval(hb150,1500);
/* Wer das Spiel selbst verlässt (App wechseln, schliessen), ist kein Absturz */
addEventListener('pagehide',()=>LS150.d('gfFight150'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)LS150.d('gfFight150');else hb150()});
/* 3D-Grafik verloren (Grafikspeicher voll): merken, damit beim nächsten Mal leichter gestartet wird */
document.addEventListener('webglcontextlost',()=>{LS150.s('gfCrash150',String(Math.max(1,+LS150.g('gfCrash150')||0)))},true);
/* Beim Start: Absturz im Kampf erkennen */
function chk150(){const raw=LS150.g('gfFight150');if(!raw)return;LS150.d('gfFight150');let m=null;try{m=JSON.parse(raw)}catch(e){}if(!m||!(Date.now()-(m.hb||0)<120000))return;
 const n=(+LS150.g('gfCrash150')||0)+1;LS150.s('gfCrash150',String(n));window.GF_DPR=n>=2?1.25:1.5;window.GF_PX=n>=2?8e5:12e5;window.GF_DPRMIN=1;if(n>=2)window.GF_NOAA=true;
 let back=0;try{if(S&&S.res&&m.m0>S.res.mana){back=Math.round(m.m0-S.res.mana);S.res.mana=m.m0;save()}}catch(e){}
 const flat=n>=3&&localStorage.gfFlat!=='1';
 setTimeout(()=>{try{sys('⚠️ Kampf unterbrochen',`<p style="text-align:center">Dein Handy hatte während des Kampfes <b>zu wenig Arbeitsspeicher</b> und hat das Spiel neu geladen.</p>
  <p style="text-align:center">Ich habe die Grafik automatisch <b>etwas leichter</b> eingestellt, damit das nicht mehr passiert.${back?`<br><b style="color:var(--acc)">+${fmt(back)} Mana</b> für den abgebrochenen Kampf zurück.`:''}</p>
  ${flat?'<p class="mut" style="text-align:center">Wenn es trotzdem nochmal passiert: Schalte die Anime-3D-Figuren aus. Das spart am meisten Speicher.</p>':''}`,flat?[['3D-Figuren aus','flat150'],['So lassen','close']].concat(isOwnerName()?[['🛠 Diagnose','bb152']]:[]):(isOwnerName()?[['OK','close'],['🛠 Diagnose','bb152']]:null),'sys')}catch(e){}},1800)}
{const o=act;act=function(a,x,y){if(a==='flat150'){try{localStorage.setItem('gfFlat','1')}catch(e){}toast('Anime-3D-Figuren aus – der Kampf läuft jetzt sparsamer');return o('close')}return o(a,x,y)}}
setTimeout(chk150,2500);
/* Nach jedem Kampf den Speicher der Effekte wieder freigeben */
{const o=endF;endF=function(){FT150=null;LS150.d('gfFight150');const r=o.apply(this,arguments);try{V148.L=[];V148.P=[];if(V148.cv){V148.cv.width=V148.cv.height=1;V148.cv=null;V148.ctx=null}}catch(e){}return r}}

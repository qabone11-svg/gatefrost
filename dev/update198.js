
/* ===== Update 214: Jeder Spieler hat eine eigene Aura mit Fähigkeit (Wunsch des Owners) =====
   – Welche man hat, ergibt sich fest aus dem Namen. An und aus im Kampf, im Duell und auf der Held-Seite (derselbe Knopf wie die Blitz-Aura des Owners).
   – An: Skills ×1,25 und Bewegungen etwas schneller (×1,3), dazu je Aura eine Fähigkeit in Gates, Dungeons und bei Bossen.
     Der Owner behält seine Blitz-Aura (×2,5, Tempo ×1,9). Live-Duell und Turnier: ×1,25 über update221.sql.
   Farben laufen über die Körper-Blitze aus Update 185 (look.el = 10 + Nummer). */
const P214=1.25;
const AU214=[
 {k:'brand',n:'Aura des ewigen Feuers',ic:'🔥',h:['#ff6a1a','#ffc23a','#ff2a12'],a:'Nachbrennen',d:'Nach jedem Skill brennt der Gegner 2 Runden weiter.'},
 {k:'blut',n:'Aura des Blutmonds',ic:'🩸',h:['#ff1a3a','#ff7a8a','#b00028'],a:'Blutdurst',d:'Jeder Skill heilt dich um 5% deiner HP.'},
 {k:'frost',n:'Aura des tiefen Winters',ic:'❄️',h:['#8ae8ff','#e0fbff','#3ab0ff'],a:'Eiseskälte',d:'Gegner greifen 15% schwächer an.'},
 {k:'wind',n:'Aura des Sturmwinds',ic:'🌪️',h:['#5affb0','#d0ffe8','#1ac88a'],a:'Rückenwind',d:'Du bist noch schneller als mit jeder anderen Aura.',spd:1.5},
 {k:'schatten',n:'Aura der Schattenwelt',ic:'🌑',h:['#8a3aff','#c89aff','#4a12c8'],a:'Schattenschritt',d:'18% Chance, einem Angriff ganz zu entgehen.'},
 {k:'licht',n:'Aura des Morgenlichts',ic:'☀️',h:['#ffe27a','#fff8d8','#ffb83a'],a:'Lichtsegen',d:'Du heilst dich jede Runde um 3% deiner HP.'},
 {k:'mana',n:'Aura der Mondflut',ic:'🌊',h:['#3a8aff','#9ad0ff','#1a4ae0'],a:'Manastrom',d:'Jeder Skill gibt dir ein Viertel seiner MP zurück.'},
 {k:'donner',n:'Aura des Donners',ic:'🌩️',h:['#ffe14d','#ffffff','#ff9a1a'],a:'Lähmender Schlag',d:'Deine Skills betäuben den Gegner mit 15% Chance.'},
 {k:'stein',n:'Aura des Bergkönigs',ic:'⛰️',h:['#d8a45a','#ffe0b0','#9a5a1a'],a:'Letzte Festung',d:'Unter 35% HP bekommst du nur halben Schaden.'},
 {k:'stern',n:'Aura der Sterne',ic:'🌟',h:['#ff8af0','#ffd8ff','#a04aff'],a:'Sternenglück',d:'20% Chance, dass ein Skill statt ×1,25 sogar ×1,6 trifft.'}];
AU214.forEach((a,i)=>{a.i=i;a.l=a.h.map(c=>rgb148(c).map(v=>Math.pow(v/255,1.6)))});
const pal214=k=>AU214[(k-10)%AU214.length]||AU214[0];
function has214(){try{return !!(S&&S.intro&&S.name)&&String(S.name).trim().toLowerCase()!=='ayo'&&!isOwnerName()}catch(e){return false}}
/* fester Wert aus dem Namen */
let AN214='',AI214=null;
function au214(){const n=String(S&&S.name||'').trim().toLowerCase();if(n!==AN214||!AI214){let h=372;for(const c of n){h^=c.codePointAt(0);h=Math.imul(h,16777619)>>>0}h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;AN214=n;AI214=AU214[(h>>>0)%AU214.length]}return AI214}
function on214(){return has214()&&S.au214!==0}
function tog214(){const on=S.au214===0,A=au214();S.au214=on?1:0;save();try{sfx(on?'arise':'click')}catch(e){}
 if(on&&(F||DZ))try{const a=P146('ayoW');for(let i=0;i<5;i++)bolt148(a.x+R148(-.9,.9)*a.w,a.y-a.w*1.3,a.x+R148(-.2,.2)*a.w,a.y+a.w*.4,A.h[i%2],{w:2.4,br:2,d:.3,flash:false});ring148(a.x,a.y+a.w*.4,a.w*.2,a.w*1.5,A.h[0],.45,6,.3)}catch(e){}
 toast(on?`${A.ic} ${A.n} an – Skills stärker, du bist schneller`:'Aura aus')}
const act214=k=>!!(F&&!DZ&&on214()&&au214().k===k);
/* ---------- Fähigkeiten im Kampf gegen Monster ---------- */
{const o=pow196;pow196=function(id){let w=o.apply(this,arguments);if(w>1&&act214('stern')&&Math.random()<.2){w=1.6;try{const f=fp31();txt89('🌟 STERNENGLÜCK',f.x,f.y-f.w*.75,'#ffd8ff',20)}catch(e){}}return w}}
{const o=bAct;bAct=function(x){const f=F,X=MS146[x];if(!f||!X||f.busy||DZ||!on214())return o.apply(this,arguments);const M=ms146(),u0=M&&M.uses[x]||0,k=au214().k,mp0=S.mp,r=o.apply(this,arguments);
 const run=()=>{try{if(F!==f||!f||!((M.uses[x]||0)>u0)||!on214())return;const a=fp31('ayoW');
  if(k==='blut'&&S.hp>0&&S.hp<maxHp()){const h=Math.round(maxHp()*.05);S.hp=Math.min(maxHp(),S.hp+h);txt89('+'+fmt(h),a.x,a.y-a.w*.7,'#ff7a8a',17);btUpd()}
  else if(k==='mana'){const h=Math.round(Math.max(0,mp0-S.mp)*.25)||Math.round((X.mp||0)*.25);S.mp=Math.min(maxMp(),S.mp+h);txt89('+'+h+' MP',a.x,a.y-a.w*.7,'#9ad0ff',17);btUpd()}
  else if(k==='brand'&&f.eHp>0)f.br214=2;
  else if(k==='donner'&&f.eHp>0&&!(f.stun>0)&&Math.random()<.15){f.stun=1;const e=fp31();txt89('🌩️ GELÄHMT',e.x,e.y-e.w*.75,'#ffe14d',20)}}catch(e){}};
 if(r&&r.then)r.then(run,()=>{});else run();return r}}
{const o=eDmg;eDmg=function(){let d=o.apply(this,arguments);try{if(d>1){if(act214('frost'))d=Math.max(1,Math.round(d*.85));if(act214('stein')&&S.hp<maxHp()*.35)d=Math.max(1,Math.round(d*.5))}}catch(e){}return d}}
{const o=foeTurn;foeTurn=async function(){const f=F;try{if(f&&!DZ&&on214()&&f.eHp>0){
   if(f.br214>0&&act214('brand')){f.br214--;const d=Math.max(1,Math.min(Math.round(f.eMax*(f.boss?.01:.03)),Math.floor(f.eHp-1)));if(d>0&&f.eHp>1){f.eHp-=d;const e=fp31();txt89('🔥 '+fmt(d),e.x,e.y-e.w*.6,'#ffb03a',16);btUpd()}}
   if(act214('licht')&&S.hp>0&&S.hp<maxHp()){const h=Math.round(maxHp()*.03);S.hp=Math.min(maxHp(),S.hp+h);const a=fp31('ayoW');txt89('+'+fmt(h),a.x,a.y-a.w*.7,'#fff0b0',16);btUpd()}
   if(act214('schatten')&&!f.dodge&&!(f.stun>0)&&Math.random()<.18)f.dodge=true}}catch(e){}return o.apply(this,arguments)}}
/* ---------- Live-Duell: dem Server sagen, ob die Aura an ist ---------- */
const DE214={x:0,id:null,on:null,busy:false,t:0};
setInterval(()=>{try{if(DE214.busy||DE214.x===-1||typeof DZ==='undefined'||!DZ||!DZ.r||!has214()||DZ.r.status!=='active'||Date.now()<DE214.t)return;const id=DZ.r.id,on=on214(),me=String(S.name).toLowerCase();if(![DZ.r.a,DZ.r.b].some(n=>String(n).toLowerCase()===me))return;
 const err=e=>{if(/404|PGRST202/.test(String(e&&e.message)))DE214.x=-1;else DE214.t=Date.now()+2500},fin=()=>{DE214.busy=false};
 if(!DE214.x){DE214.busy=true;dzRpc('gf_aura_y',{}).then(x=>{DE214.x=+x||1.25}).catch(err).finally(fin);return}
 if(DE214.id===id?DE214.on===on:!on)return;DE214.busy=true;dzRpc('gf_duel_el',{p_name:S.name,p_pin:S.pin,p_id:id,p_on:on}).then(()=>{DE214.id=id;DE214.on=on}).catch(err).finally(fin)}catch(e){}},250);
/* ---------- Knopf-Farbe, Held-Seite, einmalige Meldung ---------- */
{const o=btn186;btn186=function(){const r=o.apply(this,arguments);try{if(has214()){const b=document.querySelector('#acts [data-a="el186"]');if(b){const on=on214(),c=on?au214().h[0]:'';if(b.__c214!==c){b.__c214=c;b.style.setProperty('border-color',c||'rgba(140,165,215,.35)','important');b.style.setProperty('box-shadow',c?`0 0 14px ${c},inset 0 0 12px ${rgba148(c,.5)}`:'none','important')}}}}catch(e){}return r}}
{const o=vAyo;vAyo=function(){let h=o.apply(this,arguments);try{if(has214()){const on=on214(),A=au214(),c=`<div class="card" id="au214" style="border-color:${on?A.h[0]:'rgba(140,165,215,.3)'}${on?`;box-shadow:0 0 16px ${rgba148(A.h[0],.35)}`:''}"><div class="sw186"><div><span class="mut" style="font-size:12.5px">Deine Aura</span><br><b style="font-size:16px;color:${A.h[0]}">${A.ic} ${A.n}</b></div><button data-a="el186" class="${on?'':'pri'}">${on?'Ausschalten':'Einschalten'}</button></div>
 <p style="margin:9px 0 3px"><b>${A.a}:</b> ${A.d}</p><p class="mut" style="margin:0;font-size:13px">Dazu machen deine Skills 25% mehr Schaden, und du bewegst dich schneller. Im Duell zählen nur Schaden und Tempo. An und aus geht auch mitten im Kampf.</p></div>`,i=h.indexOf('</h2>');if(i>=0)h=h.slice(0,i+5)+c+h.slice(i+5)}}catch(e){}return h}}
setInterval(()=>{try{if(!has214()||S.x214||F||DZ||TR191||window.GW65F||!$('ov').hidden||!$('ob').hidden||document.hidden)return;S.x214=1;save();const A=au214();
 sys(A.ic+' DEINE AURA ERWACHT',`<p style="text-align:center;font-size:19px"><b style="color:${A.h[0]}">${A.n}</b></p><p style="text-align:center"><b>${A.a}:</b> ${A.d}</p><p style="text-align:center">Ist sie an, machen deine Skills <b>25% mehr Schaden</b>, und du bist schneller.</p><p class="mut" style="text-align:center">Mit dem Aura-Knopf ${A.ic} schaltest du sie im Kampf an und aus.</p>`,null,'evo')}catch(e){}},4000);


/* ===== Update 205: Live-Duell – Skills laden sichtbar auf, perfekter Block, Abwehr bricht bei Dauer-Halten (Server: update201.sql) =====
   Tipp auf einen Skill: 0,5 Sekunden Aufladen (update214.sql, vorher 1), der Gegner sieht Namen und Countdown und kann blocken oder ausweichen. Erst danach trifft der Skill.
   Wer in den letzten 0,6 Sekunden blockt, bekommt keinen Schaden und kontert. Jeder geblockte normale Schlag kostet 34 von 100 Abwehr. */
(function(){const st=document.createElement('style');st.textContent=`
.ch205{position:absolute;pointer-events:none;z-index:6;transform:translate(-50%,-50%);border-radius:50%}
.ch205 i{position:absolute;inset:0;border-radius:50%}
.ch205 .z{border:3px dashed rgba(255,255,255,.75);box-shadow:0 0 12px rgba(255,255,255,.35)}
.ch205 .r{border:5px solid var(--c);box-shadow:0 0 18px var(--c),inset 0 0 14px var(--c);will-change:transform}
.ch205 b{position:absolute;left:50%;bottom:100%;transform:translate(-50%,-4px);white-space:nowrap;font:900 13px/1.25 system-ui,sans-serif;color:#fff;text-align:center;text-shadow:0 0 5px #000,0 0 10px #000,0 0 14px var(--c)}
.ch205 b span{display:block;font-size:17px;color:#ff6b78}
.ch205.now b span{color:#ffd166;font-size:20px}.ch205.now .r{border-color:#ffd166;box-shadow:0 0 26px #ffd166,inset 0 0 18px #ffd166}.ch205.now .z{border:4px solid #ffd166}
#acts button.wn205{animation:wn205 .28s ease-in-out infinite alternate!important}
@keyframes wn205{from{filter:brightness(1)}to{filter:brightness(1.75) drop-shadow(0 0 9px #ffd166)}}
#acts .gd205{position:absolute;left:12%;right:12%;bottom:-7px;height:6px;border-radius:4px;background:rgba(0,0,0,.65);overflow:hidden;display:block!important;pointer-events:none}
#acts .gd205 u{display:block;height:100%;border-radius:4px;background:#8fc4ff;width:100%;transition:width .25s}
#bt:not(.ls141) #acts [data-a="dzhold"]{position:relative}`;document.head.appendChild(st)})();
let K205=null;/* {d:Duell, me:{y,t0}, foe:{y,end}, gd, lock, no} */
const st205=()=>{if(!DZ)return K205=null;if(!K205||K205.d!==DZ)K205={d:DZ,me:null,foe:null,gd:100,lock:0,t:0,no:0};return K205},on205=()=>!!(DZ&&DZ.r&&'a_ch' in DZ.r&&live171on());
const col205=id=>{const X=MS146[id];return (X&&(X.col||X.c||(X.R&&X.R.c)))||'#7fe6ff'};
/* Aufladezeit und Pause pro MP in ms. Mit update214.sql meldet der Server 500 und 40, sonst gelten die alten Zeiten */
let CHD205=1000,PP205=80;
function ring205(w,t,txt,c){let e=$('ch205'+w);if(t==null){if(e)e.remove();return}const fx=$('fx');if(!fx)return;const id=w?'foeW':'ayoW',a=rel(id),d=Math.max(70,a.w*1.15);
 if(!e||e.parentNode!==fx){if(e)e.remove();e=document.createElement('div');e.id='ch205'+w;e.className='ch205';e.innerHTML='<i class="z"></i><i class="r"></i><b></b>';fx.appendChild(e)}
 e.style.setProperty('--c',c);e.style.left=a.x+'px';e.style.top=a.y+'px';e.style.width=e.style.height=d+'px';
 const now=w&&t<=600;e.classList.toggle('now',now);e.querySelector('.r').style.transform=`scale(${(1+1.35*Math.max(0,t)/CHD205).toFixed(3)})`;
 const h=w?`${escH(txt)}<span>${now?'JETZT BLOCKEN!':'⚠️ SKILL KOMMT'}</span>`:escH(txt),b=e.querySelector('b');if(b.__h!==h){b.__h=h;b.innerHTML=h}}
function foe205(id,ms){const K=st205();if(!K)return;const end=performance.now()+ms;if(K.foe&&K.foe.y===id&&Math.abs(K.foe.end-end)<700){K.foe.end=Math.min(K.foe.end,end);return}
 K.foe={y:id,end,c:col205(id),n:skNm171({sk:id},DZ.r,false)};try{sfx('tele')}catch(e){}try{fgAct171(1,'cast',Math.max(250,ms))}catch(e){}}
function blick205(){const K=st205();if(!K||K.no||K.q||!on205()||DZ.r.status!=='active'||performance.now()-K.t<(CHD205<1000?200:270))return;const d0=DZ,t0=performance.now();K.q=1;K.t=t0;
 dzRpc('gf_duel_blick',{p_id:d0.id}).then(j=>{K.q=0;if(DZ!==d0||!j)return;CHD205=+j.lt||1000;PP205=+j.pp||80;const m=dzSide(d0.r),o=dzO(d0.r),f=j[o],lat=(performance.now()-t0)/2;
  if(f&&f[1]-lat>60)foe205(f[0],f[1]-lat);else if(!f&&K.foe)K.foe=null;
  K.gd=j[m+'g']==null?100:+j[m+'g'];const L=+j[m+'l']||0;K.lock=L>0?Date.now()+L-lat:0;if(K.lock&&d0.hold)dzShield58(false);
  if(+j.n>d0.shown||j.st!=='active')dzPoll()}).catch(e=>{K.q=0;if(/404|PGRST202/.test(String(e&&e.message||e)))K.no=1})}
setInterval(()=>{try{if(!DZ){if(K205)K205=null;return}const K=st205(),n=performance.now();if(!on205())return;if(DZ.r.status!=='active'||DZ.end){K.me=K.foe=null}else blick205();
 if(K.me&&K.me.at&&n>=K.me.at){const M=K.me;K.me=null;if(can171('sk',M.y,false))SO205('sk',M.y,0,M.ns)}
 if(K.foe&&n>K.foe.end+90)K.foe=null;if(DZ.stu>Date.now())K.me=null;
 ring205(0,K.me?K.me.t0+CHD205-n:null,K.me&&K.me.n,K.me&&K.me.c);ring205(1,K.foe?K.foe.end-n:null,K.foe&&K.foe.n,K.foe&&K.foe.c);
 for(const [w,q] of [['ayoW',K.me],['foeW',K.foe]])if(q&&n-(q.p||0)>90){q.p=n;const a=rel(w);emit(a.x,a.y+a.w*.35,{n:4,k:'flame',c:q.c,spd:1.6,r:6,g:-.09,ang:-1.57,spread:1.3,jx:a.w*.6})}
 const A=$('acts'),h=A&&A.querySelector('[data-a="dzhold"]'),g=A&&A.querySelector('[data-a="dzdg"]'),wn=!!K.foe;
 if(h){h.classList.toggle('wn205',wn&&!DZ.hold);let b=h.querySelector('.gd205');if(!b){b=document.createElement('span');b.className='gd205';b.innerHTML='<u></u>';h.appendChild(b)}const v=K.lock>Date.now()?0:Math.max(0,Math.min(100,K.gd)),u=b.firstChild;if(u.__v!==v){u.__v=v;u.style.width=v+'%';u.style.background=v<34?'#ff4a5e':v<67?'#ffb347':'#8fc4ff'}}
 if(g)g.classList.toggle('wn205',wn&&!g.disabled);
 if(K.me)document.querySelectorAll('#acts [data-a^="dzact:"]').forEach(b=>b.classList.add('w203'));else if(K.w)document.querySelectorAll('#acts [data-a="dzact:atk"]').forEach(b=>b.classList.remove('w203'));K.w=!!K.me}catch(e){}},50);
function start205(y,ns){const V=LV171,d0=DZ,K=st205(),t0=performance.now(),M={y,t0,c:col205(y),n:(()=>{try{return skNm171({sk:y},d0.r,true)}catch(e){return ''}})()};K.me=M;V.busy=t0;V.next=t0+LIM171;
 try{fgAct171(0,'cast',CHD205);sfx('swish')}catch(e){}
 const ok=()=>DZ===d0&&K.me===M;
 dzRpc('gf_duel_act',{p_name:S.name,p_pin:S.pin,p_id:d0.id,p_act:'sk:'+y}).then(row=>{const rt=performance.now()-t0;if(V.busy===t0)V.busy=0;if(DZ!==d0)return;row=dzRow(row);const ch=row&&row[dzSide(row)+'_ch'];if(row&&row.id)dzSync(row);if(!ok())return;
   if(ch!==y){K.me=null;return}/* hat schon getroffen (doppelt geschickt) */
   M.at=t0+CHD205-50+Math.min(180,rt/2);M.ns=ns})/* der Treffer selbst kommt aus der Uhr unten (setInterval läuft mit der Blitz-Aura nicht schneller) */
  .catch(e=>{if(V.busy===t0)V.busy=0;if(DZ!==d0)return;if(K.me===M)K.me=null;try{err171(e,{x:'sk',y,n:0,ns:ns?1:0,t0})}catch(z){}flush171()})}
const SO205=send171;{const o=send171;send171=function(x,y,n,ns){if(x!=='sk'||!on205()||!MS146[y]&&!PVP10[y])return o.apply(this,arguments);return start205(y,ns)}}
/* Kam der Treffer einen Hauch zu früh beim Server an, wird er sofort nachgeholt (die Skill-Pause zählt dann noch nicht) */
{const o=err171;err171=function(e,T){try{if(T&&T.x==='sk'&&DZ&&/slow|stunned/.test(String(e&&e.message||e)))DZ.skN203=0}catch(z){}return o.apply(this,arguments)}}
{const o=can171;can171=function(x,y,say){if(K205&&K205.d===DZ&&K205.me)return false;return o.apply(this,arguments)}}
{const o=dzShield58;dzShield58=function(on){const K=DZ&&st205();if(on&&K){if(K.lock>Date.now()){if(!BLK142||Date.now()-BLK142.t<200)toast('Abwehr gebrochen – noch '+((K.lock-Date.now())/1000).toFixed(1).replace('.',',')+' s');return}K.me=null}return o.apply(this,arguments)}}
{const o=dodge170;dodge170=function(){if(DZ&&DZ170&&!(DZ170.cd>Date.now())&&K205)K205.me=null;return o.apply(this,arguments)}}
/* Perfekter Block: Konter-Schaden trifft den Angreifer */
{const o=hit171;hit171=function(V,e,r,me,quick){const pf=e&&e.perf&&$('arena');if(pf)V.hp[me?dzSide(r):dzO(r)]=Math.max(1,V.hp[me?dzSide(r):dzO(r)]-(+e.kd||0));const z=o.apply(this,arguments);
 if(pf)try{const D=rel(me?'foeW':'ayoW'),A=rel(me?'ayoW':'foeW'),kd=hpS107(r,me?dzSide(r):dzO(r),e.kd);if(K205){if(!me&&K205.foe)K205.foe=null}
  txt89('PERFEKTER BLOCK!',D.x,D.y-D.w*.75,'#ffd166',24);pop('KONTER '+kd,me?'ayo':'foe',me?'hurt':'crit');fgHurt171(me?0:1);fgAct171(me?1:0,'blade',160);
  if(!quick){ring148(D.x,D.y,D.w*.3,D.w*1.7,'#ffd166',.45,8,1);ring148(D.x,D.y,D.w*.2,D.w*1.2,'#ffffff',.35,5,1);bolt148(D.x,D.y,A.x,A.y,'#ffd166',{d:.3});burst148(A.x,A.y,{n:22,c:'#ffd166',spd:260,l:.5});try{sfx('clang');sfx('crit')}catch(x){}if(!me)shake()}
  blog(`<b style="color:#ffd166">Perfekter Block!</b> ${me?dzN(dzOppName(r))+' kontert':'Du konterst'}: <b>${kd}</b> Schaden`)}catch(x){console.warn('perf205',x)}return z}}
{const o=vArena;vArena=function(){return o.apply(this,arguments).replace('<div id="dzc">',`<details style="margin:8px 0"><summary style="cursor:pointer;font-weight:800">🛡️ So blockst und konterst du</summary><p class="mut" style="margin:8px 0 0">Jeder Skill lädt <b>eine halbe Sekunde</b> auf. Um den Gegner siehst du dann einen Ring.<br><b style="color:#ffd166">Perfekter Block:</b> Drücke und halte die Abwehr, sobald der Ring <b style="color:#ffd166">gold</b> ist. Du bekommst keinen Schaden, konterst und erhältst 20 MP.<br><b>Zu früh geblockt:</b> halber Schaden, die Abwehr zerbricht.<br><b>Dauernd blocken:</b> Nach etwa 3 normalen Schlägen bricht die Abwehr und geht 2 Sekunden nicht. Der Balken am Knopf zeigt, wie viel sie noch aushält.<br><b>Ausweichen</b> geht alle 6 Sekunden.</p></details><div id="dzc">`)}}

/* ===== Update 206b: Revanche-Knopf nach dem Duell ===== */
const rev206=r=>r&&r.status==='done'&&!(+r.tn>0)?[['🔄 Revanche','dzrev:'+encodeURIComponent(dzOppName(r))],['OK','close']]:null;
async function doRev206(n){if(F||DZ)return;const inv=()=>DZROWS.find(r=>r.status==='invited'&&dzSide(r)==='b'&&dzLow(r.a)===dzLow(n));
 MQ=MQ.filter(m=>!/DUELL-ANFRAGE/.test(m.t)||!inv());if(CURM)nextM();try{await dzPoll()}catch(e){}let v=inv();if(!v)try{await dzRpc('gf_duel_invite',{p_name:S.name,p_pin:S.pin,p_to:n,p_kk:Math.min(power(),9e15),p_look:ayoLook()});DZhot=Date.now();toast('🔄 Revanche gefordert – warte auf '+dzN(n));dzPoll();return}
 catch(e){DZhot=Date.now();for(let i=0;i<10&&DZbusy;i++)await wait(100);await dzPoll();v=inv();if(!v){toast(/busy/.test(String(e&&e.message||e))?dzN(n)+' ist gerade beschäftigt.':dzErr(e));return}}
 MQ=MQ.filter(m=>!/DUELL-ANFRAGE/.test(m.t));if(CURM&&/DUELL-ANFRAGE/.test(CURM.t))nextM();DZseen.add(v.id);dzDo('dzacc',v.id)}
{const o=act;act=function(a,x,y){if(a==='dzrev'){doRev206(decodeURIComponent(x));return}return o(a,x,y)}}
/* Revanche-Anfrage: der eigene Ergebnis-Zettel steht nicht mehr davor */
setInterval(()=>{try{if(!F&&!DZ&&CURM&&/^DUELL (GEW|VERL)/.test(CURM.t)&&MQ.length&&/DUELL-ANFRAGE/.test(MQ[0].t)&&!CURM.rv206){CURM.rv206=Date.now()}else if(CURM&&CURM.rv206&&Date.now()-CURM.rv206>2500&&MQ.length&&/DUELL-ANFRAGE/.test(MQ[0].t))nextM()}catch(e){}},400);

/* ===== Update 207: Duell-Liga (Server: update201.sql) ===== */
const LGT207=[['🥉','Bronze',0,0,'#d29a6a'],['🥈','Silber',100,50000,'#cfd8e6'],['🥇','Gold',250,100000,'#ffd166'],['💠','Platin',450,200000,'#7ff0e0'],['💎','Diamant',700,350000,'#8fc4ff'],['👑','Meister',1000,500000,'#ff9af0']];
const tier207=p=>{let i=0;LGT207.forEach((t,k)=>{if(p>=t[2])i=k});return i};let LG207=null,LGQ207=0,LGL207=0;
async function load207(){if(LGQ207||!dzOk())return LG207;LGQ207=1;LGL207=Date.now();try{const j=await dzRpc('gf_liga_get',{p_name:S.name,p_pin:S.pin});if(j&&j.top){LG207=j;draw207();claim207()}}catch(e){if(/404|PGRST202/.test(String(e&&e.message||e)))LG207={no:1}}LGQ207=0;return LG207}
function in207(){const L=LG207;if(!L)return '<p class="mut">Lade …</p>';const m=L.me||{p:0,b:0,w:0,l:0},i=tier207(m.p),T=LGT207[i],N=LGT207[i+1],w=N?Math.round((m.p-T[2])/(N[2]-T[2])*100):100;
 return `<div style="display:flex;gap:12px;align-items:center"><div style="font-size:40px;line-height:1">${T[0]}</div><div style="flex:1"><b style="font-size:19px;color:${T[4]}">${T[1]}</b> <span class="mut">${m.p} Punkte${L.me?` · Platz ${m.r}`:''}</span><div style="height:9px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin:6px 0 3px"><div style="height:100%;width:${w}%;background:${T[4]}"></div></div><small class="mut">${N?`Noch ${N[2]-m.p} Punkte bis ${N[0]} ${N[1]} (🪙 ${fmt(N[3])})`:'Höchste Stufe erreicht!'}</small></div></div>
 ${L.top.length?`<div style="margin-top:10px">${L.top.map((x,k)=>{const t=LGT207[tier207(x.p)],me=dzLow(x.n)===dzLow(S.name);return `<div class="row" style="padding:5px 8px;border-radius:9px;${me?'background:rgba(255,209,102,.14)':''}"><span><b style="display:inline-block;min-width:26px;color:${k<3?'#ffd166':'var(--mut)'}">${k+1}.</b>${t[0]} <b>${dzN(x.n)}</b></span><span class="mut">${x.w}:${x.l} · <b style="color:${t[4]}">${x.p}</b></span></div>`}).join('')}</div>`:'<p class="mut" style="margin-top:10px">Noch niemand hat diese Saison Punkte. Hol dir die ersten!</p>'}`}
function draw207(){const e=$('lg207');if(e){const h=in207();if(e.__h!==h){e.__h=h;e.innerHTML=h}}}
{const o=vArena;vArena=function(){const h=o.apply(this,arguments);if(!dzOk()||(LG207&&LG207.no))return h;if(Date.now()-LGL207>20000)setTimeout(load207,30);
 return h+`<div class="card" style="border-color:#8fc4ff;box-shadow:0 0 18px rgba(143,196,255,.22)"><div class="row"><h3 style="margin:0;color:#8fc4ff">🏅 Duell-Liga</h3><button data-a="lg207">↻</button></div><div id="lg207" style="margin-top:8px">${in207()}</div><details style="margin-top:10px"><summary class="mut" style="cursor:pointer">So funktioniert die Liga</summary><p class="mut">Jeder Sieg im Live-Duell gibt Punkte, jede Niederlage kostet ein paar. Ein Sieg gegen jemanden weiter oben bringt am meisten. Gegen denselben Gegner zählen 5 Duelle pro Tag. Turnierkämpfe und Duelle, die sofort abgebrochen werden, zählen nicht. Mit jeder neuen Saison starten alle wieder bei null.</p></details></div>`}}
{const o=act;act=function(a,x,y){if(a==='lg207'){load207();return}return o(a,x,y)}}
/* Aufstieg: Belohnung einmal pro Saison und Stufe */
function claim207(){const L=LG207;if(!L||!L.me||F||DZ)return;const s=+L.s||0,t=tier207(+L.me.b||0);if(!S.lg207||S.lg207.s!==s)S.lg207={s,t:0};if(t<=S.lg207.t)return;let g=0;for(let i=S.lg207.t+1;i<=t;i++)g+=LGT207[i][3];S.lg207.t=t;S.res.gold+=g;save();const T=LGT207[t];
 sys('🏅 LIGA-AUFSTIEG!',`<p style="text-align:center;font-size:54px;margin:4px 0">${T[0]}</p><p style="text-align:center">Du bist jetzt <b style="font-size:20px;color:${T[4]}">${T[1]}</b>!<br>🪙 <b style="color:var(--gold)">+${fmt(g)} Gold</b></p>`,null,'lvl')}
setInterval(()=>{try{if(!DZ&&!F&&LG207&&!LG207.no)claim207()}catch(e){}},3000);
{const o=dzEnd;dzEnd=function(r){const z=o.apply(this,arguments);if(r&&r.status==='done'&&!(+r.tn>0))setTimeout(async()=>{try{while(LGQ207)await wait(100);const L=await load207(),m=L&&L.me;if(!m||+m.ld!==+r.id)return;const T=LGT207[tier207(m.p)],h=`<p style="text-align:center;margin:8px 0 0">🏅 Liga: <b style="color:${m.dp>0?'#7dffb0':m.dp<0?'#ff8c98':'var(--mut)'}">${m.dp>0?'+':''}${m.dp}</b> · ${T[0]} <b style="color:${T[4]}">${T[1]}</b> (${m.p} Punkte)</p>${m.dp===0&&dzLow(r.winner)===dzLow(S.name)?'<p class="mut" style="text-align:center;margin:0">Gegen diesen Gegner zählen heute keine Duelle mehr.</p>':''}`;
  if(CURM&&/^DUELL (GEW|VERL)/.test(CURM.t)){const e=$('mb').querySelector('.st206');e?e.insertAdjacentHTML('beforebegin',h):$('mb').insertAdjacentHTML('beforeend',h)}else{const q=MQ.find(q=>/^DUELL (GEW|VERL)/.test(q.t));if(q)q.body+=h}}catch(e){}},2000);return z}}

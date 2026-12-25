/* ===== Update 140: Einfacheres Menü (5 klare Tabs mit Unterseiten) + Kampf-Verbesserungen
   (sichtbares Ausholen, Ausweichen zur Seite, Kamera zeigt Gegner ganz, Umgebungen pro Gate) ===== */
(function(){const st=document.createElement('style');st.textContent=`
.ch140{display:flex;gap:6px;overflow-x:auto;margin:2px -2px 12px;padding:6px 2px;position:sticky;top:0;z-index:6;background:linear-gradient(180deg,#050b14 72%,transparent);scrollbar-width:none}
.ch140::-webkit-scrollbar{display:none}
.ch140 button{flex:none;min-height:38px;padding:4px 14px;border-radius:20px!important;font-size:14px;font-weight:700;white-space:nowrap;position:relative}
.ch140 button.on{background:linear-gradient(160deg,#7fe6ff,#2a8dff)!important;color:#041220!important;border-color:#7fe6ff!important;font-weight:800}
.ch140 .dot{position:absolute;top:3px;right:5px;width:7px;height:7px;border-radius:50%;background:#ff3b4e}
#view[data-c140] > [data-c140]{display:none!important}
${['dorf','bau','bonus','mehr','status','look','konto'].map(k=>`#view[data-c140="${k}"] > [data-c140~="${k}"]{display:block!important}#view[data-c140="${k}"] > svg[data-c140~="${k}"]{display:block!important}`).join('\n')}
#view:not([data-ar140]) .gs96{grid-template-columns:repeat(3,1fr)}#view:not([data-ar140]) .gs96 button[data-a="gs96:ar"]{display:none}
#view[data-ar140] .gs96{display:none}
.warn140{position:absolute;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .12s;background:radial-gradient(ellipse at center,rgba(255,40,40,0) 55%,rgba(255,40,40,.55) 100%)}
.warn140.on{opacity:1}.warn140.heavy{background:radial-gradient(ellipse at center,rgba(255,120,0,0) 50%,rgba(255,110,0,.7) 100%)}
.warn140 b{position:absolute;left:50%;top:14%;transform:translateX(-50%);white-space:nowrap;color:#fff;font-weight:900;font-size:15px;text-shadow:0 0 10px #ff3b4e,0 2px 0 #000}
#acts [data-a="dg140"]{background:linear-gradient(160deg,#9cf6c8,#2fa36b)!important;color:#03140b!important;border-color:#9cf6c8!important;font-weight:800}
#acts [data-a="dg140"]:disabled{opacity:.55}`;document.head.appendChild(st)})();

/* ---------- 1) Menü: 5 Tabs unten ---------- */
const NAV140=[['home','Dorf','M3 11 12 4l9 7v9h-6v-6H9v6H3z','tab:home'],
 ['kampf','Kämpfen','M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2','tab:gates'],
 ['held','Held','M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9c0-4 4-6 8-6s8 2 8 6','tab:ayo'],
 ['gilde','Gilde','M4 21V4h11l-1 4h6v8H9l1-4H6v9','tab:hunter'],
 ['arena','Arena','M12 3l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z','nt140:arena']];
const isAr140=()=>S.tab==='gates'&&S.gs96==='ar';
function nt140(){if(S.tab==='inv'&&S.shp143)return 'shop';if(S.tab==='home')return 'home';if(S.tab==='gates')return isAr140()?'arena':'kampf';if(S.tab==='hunter')return 'gilde';return 'held'}
function nav140(){const n=$('nav');if(!n)return;const cur=nt140(),D=(typeof DOT2!=='undefined'&&DOT2)||{};let arDot=false;try{arDot=Array.isArray(LV90)&&LV90.length>0}catch(e){}
 const dot={held:D.ayo||D.skills||D.quest,gilde:D.hunter,arena:arDot};
 n.innerHTML=NAV140.map(([k,t,d,a])=>`<button class="${cur===k?'on':''}" data-a="${a}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>${t}${dot[k]?' •':''}</button>`).join('')}

/* ---------- 2) Unterseiten (Chips oben) ---------- */
function held140(){if(S.tab==='inv')return 'items';if(S.tab==='shadow')return 'schatten';if(S.sub==='skills')return 'skills';if(S.sub==='quest')return 'quest';return S.c140a||'status'}
function chips140(list,cur){return `<div class="ch140" id="ch140">${list.map(([k,t,a,d])=>`<button class="${cur===k?'on':''}" data-a="${a}">${t}${d?'<span class="dot"></span>':''}</button>`).join('')}</div>`}
function tag140(){const v=$('view');if(!v)return;v.removeAttribute('data-c140');v.removeAttribute('data-ar140');if(S.tab==='inv'&&S.shp143)return;const old=$('ch140');if(old)old.remove();
 const kids=[...v.children],txt=e=>((e.matches&&e.matches('h2,h3')?e:e.querySelector&&e.querySelector('h2,h3'))||e).textContent.trim().slice(0,60);
 if(S.tab==='home'){const cur=S.c140h||'dorf';let sec='dorf';
  kids.forEach(e=>{if(e.classList&&e.classList.contains('ch140'))return;const t=txt(e);let g=sec;
   if(e.tagName==='svg'||e.tagName==='SVG')g='dorf';
   else if(/als App|3D-Training|Benachrichtigungen|Akku-Spar|^Gatefrost · Version|Anleitung|Sprache/.test(t))g='mehr';
   else if(e.id==='dl89'||e.id==='ps89'||e.id==='rf89'||/Tagesbonus|Saison-Pass|Freunde einladen/.test(t))g='bonus';
   else if(e.tagName==='H3'&&/Weitere Gebäude/.test(t)){sec='bau';g='bau'}
   else if(/Dorfleben|Mana-Kern|Holzfäller|Eis-Mine|Mana-Brunnen/.test(t))g='dorf';
   e.setAttribute('data-c140',g)});
  v.insertAdjacentHTML('afterbegin',chips140([['dorf','🏘️ Dorf','ch140:dorf'],['bau','🔨 Gebäude','ch140:bau'],['bonus','🎁 Belohnungen','ch140:bonus',$('dl89')&&/Abholen/.test($('dl89').textContent)],['mehr','⚙️ Mehr','ch140:mehr']],cur));
  v.setAttribute('data-c140',cur);return}
 if(S.tab==='ayo'||S.tab==='inv'||S.tab==='shadow'){const cur=held140(),D=(typeof DOT2!=='undefined'&&DOT2)||{};
  const sn=v.querySelector(':scope > .subnav');if(sn&&S.tab==='ayo')sn.remove();
  v.insertAdjacentHTML('afterbegin',chips140([['status','📊 Status','ch140:status',D.ayo&&!D.skills&&!D.quest],['skills','⚡ Skills','sub:skills',D.skills],['items','🎒 Items','tab:inv'],['schatten','👻 Schatten','tab:shadow'],['quest','📜 Quest','sub:quest',D.quest],['look','👕 Aussehen','ch140:look'],['konto','👤 Konto','ch140:konto']],cur));
  if(S.tab==='ayo'&&S.sub!=='skills'&&S.sub!=='quest'){[...v.children].forEach(e=>{if(e.classList.contains('ch140'))return;const t=txt(e);
    const g=/Owner|Online-Konto|^Spieler|Speicherstand/.test(t)?'konto':/Aussehen|Outfits|Mäntel|Schals|Auren/.test(t)?'look':'status';e.setAttribute('data-c140',g)});
   v.setAttribute('data-c140',cur)}
  return}
 if(S.tab==='gates'&&isAr140()){v.setAttribute('data-ar140','1');const h=v.querySelector(':scope > h2');if(h)h.textContent='Arena'}}
{const o=render;render=function(){const r=o.apply(this,arguments);try{nav140();tag140()}catch(e){}return r}}
setInterval(()=>{try{if(!S||F)return;const v=$('view');if(v&&!$('ch140')&&(S.tab==='home'||S.tab==='ayo'||S.tab==='inv'||S.tab==='shadow'))tag140();
 const n=$('nav');if(n&&n.children.length!==NAV140.length)nav140()}catch(e){}},700);
{const o=act;act=function(a,x,y){
 if(a==='nt140'&&x==='arena'){S.tab='gates';S.gs96='ar';save();render();try{lvLoad90(true)}catch(e){}try{scrollTo(0,0)}catch(e){}return}
 if(a==='ch140'){if(['dorf','bau','bonus','mehr'].includes(x)){S.c140h=x;S.tab='home'}else{S.tab='ayo';S.sub='status';S.c140a=x}render();try{scrollTo(0,0)}catch(e){}return}
 if(a==='tab'&&x==='gates'&&S.gs96==='ar')S.gs96='ga';
 if(a==='tab'&&x==='home')S.c140h=S.c140h||'dorf';
 if(a==='tab'&&x==='ayo'&&S.tab!=='ayo'){S.sub='status';S.c140a='status'}
 if(a==='tab'&&x==='hunter'&&!S.hsub&&S.gld)S.hsub='gilde';
 if(a==='sub'&&S.tab!=='ayo'){S.tab='ayo'}
 return o(a,x,y)}}
/* Texte der Einführung an die neuen Tabs anpassen */
try{TUT89[1].t='Tippe unten auf <b>Kämpfen</b>. Dort kämpfst du in Gates und Dungeons gegen Monster und wirst stärker.';
 TUT89[4].t='Stark! Unter <b>Held → Skills</b> wählst du deine Kampf-Skills. Stärkere Skills bekommst du mit jedem Level.';
 TUT89[5].t='Unter <b>Dorf</b> findest du dein Dorf. Unter <b>Dorf → Belohnungen</b> gibt es den <b>Tagesbonus</b> und den <b>Saison-Pass</b>.';
 TUT50.forEach(s=>{if(s.tab==='home'&&s.s==='[data-a="tab:home"]'){s.t='Dorf';s.b='Dein Dorf produziert ständig Ressourcen, auch offline. Oben wählst du: Dorf, Gebäude, Belohnungen und ⚙️ Mehr (Einstellungen).'}
  if(s.tab==='gates'){s.t='Kämpfen';s.b='Hier kämpfst du in <b>Gates</b>, <b>Dungeons</b>, <b>Türmen</b> und gegen den <b>Weltboss</b>. Jeder Sieg gibt EP, Gold und Beute.'}
  if(s.tab==='ayo'&&s.sub==='status'){s.t='Held';s.b='Alles über deinen Helden: Status, Skills, Items, Schatten, Quests und Aussehen – oben umschalten.'}
  if(s.tab==='hunter'){s.t='Gilde';s.b='Tritt einer <b>Gilde</b> bei, macht Raids zusammen und schau in die Rangliste. Live-Duelle findest du unter <b>Arena</b>.'}})}catch(e){}

/* ---------- 3) Kampf: Gegner holen sichtbar aus ---------- */
const ki140=(t,a,b,c,d)=>{const sm=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));return sm((t-a)/(b-a))*(1-sm((t-c)/(d-c)))};
function warn140(on,heavy){const ar=$('arena');if(!ar)return;let w=$('warn140');if(!w){w=document.createElement('div');w.id='warn140';w.className='warn140';w.innerHTML='<b></b>';ar.appendChild(w)}
 w.className='warn140'+(on?' on':'')+(heavy?' heavy':'');if(on)w.querySelector('b').textContent=heavy?'MÄCHTIGER SCHLAG – AUSWEICHEN!':'ANGRIFF! Ausweichen oder Abwehr'}
{const o=foeTurn;foeTurn=async function(){
 if(!F||(typeof DZ!=='undefined'&&DZ)||!RT57||F.tele140||(typeof as87act==='function'&&as87act()))return o.apply(this,arguments);
 if(F.stun>0||(F.boss&&!F.charge&&(F.turn+1)%4===3)||F.eHp<=0)return o.apply(this,arguments);
 const f0=F,T=F.charge?1350:1000;F.tele140={t0:performance.now(),T,heavy:!!F.charge};warn140(true,!!F.charge);try{sfx('tele')}catch(e){}
 await wait(T);if(F!==f0||!F){warn140(false);return}F.tele140.hit=1;warn140(false);
 try{return await o.apply(this,arguments)}finally{if(F===f0&&F)F.tele140=null}}}

/* ---------- 4) Ausweichen: eigener Knopf, echter Seitensprung, längeres Zeitfenster ---------- */
let DG140=null;
{const o=dodge89;dodge89=function(){const had=F&&F.dgCd89&&F.dgCd89>Date.now();const r=o.apply(this,arguments);
 try{if(F&&!had&&F.dodge){const mark=Date.now()+.5;F.dg89=mark;const f0=F;setTimeout(()=>{if(F===f0&&F&&F.dg89===mark&&F.dodge)F.dodge=false},1500);
  DG140={t0:performance.now(),side:DG140&&DG140.side===1?-1:1};const w=$('ayoW');if(w&&$('arena')&&$('arena').classList.contains('gf3'))w.style.transform=''}}catch(e){}return r}}
{const o=drawActs;drawActs=function(){o.apply(this,arguments);try{const el=$('acts');if(!F||!el||(typeof DZ!=='undefined'&&DZ)||el.querySelector('[data-a="dg140"]'))return;const d=el.querySelector('[data-a="ba:def"]');
 const b=document.createElement('button');b.dataset.a='dg140';b.innerHTML='💨 Ausweichen<small style="display:block;font-size:10px;opacity:.8">zur Seite</small>';if(d)d.after(b);else el.prepend(b)}catch(e){}}}
{const o=act;act=function(a,x,y){if(a==='dg140'){try{dodge89()}catch(e){}return}return o(a,x,y)}}
setInterval(()=>{try{const b=document.querySelector('#acts [data-a="dg140"]');if(!b||!F)return;const r=F.dgCd89?F.dgCd89-Date.now():0;b.disabled=r>0;if(b.firstChild&&b.firstChild.nodeType===3)b.firstChild.textContent=r>0?'💨 '+Math.ceil(r/1000)+' s':'💨 Ausweichen';const m=b.querySelector('.k141.mp');if(m)m.textContent=r>0?Math.ceil(r/1000)+' s':''}catch(e){}},200);

/* ---------- 5) 3D: Gegner-Ausholen, Seitensprung, Kamera ---------- */
function mk144(w,o){if(o)['__h140','__h142','__a144','__h144','__t146','__p146','__h159'].forEach(k=>{if(o[k])w[k]=1})}
let KM140=null;
function cam140(G3){const T=window.GFVRM&&window.GFVRM.THREE;if(!T||!G3||!G3.cam)return;const box=r=>{const b=new T.Box3();r.updateMatrixWorld(true);r.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry&&(o.layers.mask&1)){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});return b};
 let be;try{be=box(G3.l[1].root)}catch(e){return}if(be.isEmpty())return;if(F)F.eTop140=Math.min(be.max.y,6);const asp=Math.max(.8,G3.cam.aspect||1.5),Se0=Math.max(6.22,10.1/asp),top=Math.max(2.1,Math.min(be.max.y,6)),xr=Math.min(be.max.x,6);
 const ls=$('bt')&&$('bt').classList.contains('ls141'),kV=top/.45/Se0,kH=(xr+1.95)/1.78/(.268*asp)/Se0,k=Math.max(ls?1.42:1,Math.min(ls?2:1.7,Math.max(kV,kH,ls?1.42:1))),Se=Se0*k,yt=Math.max(.9,Math.min(.24*Se,top-.2*Se)),x=Math.max(0,(xr-1.95)/2);
 if(F){F.kE140=Math.max(1,kV,kH);F.x140=x}if(ls)return;window.GF_CAMK=k;window.GF_CAMY=k>1.001?yt:0;window.GF_CAMX=x}
/* Querformat: Kamera so weit weg, dass der Held etwa ein Viertel der Bildhöhe hat; grosse Gegner passen trotzdem ganz hinein. Sanft nachgeführt. */
const FR142=.24;
function camLs142(G3,now){const cam=G3.cam;if(!cam)return;const asp=Math.max(.8,cam.aspect||1.5),Se0=Math.max(6.22,10.1/asp),tn=Math.tan((cam.fov||45)*Math.PI/360),
 kT=Math.max(1,Math.min(3.6,Math.max(1.9/(FR142*2*Se0*tn),F.kE140||1))),yT=Math.max(1,Math.min(2.6,Math.max(1.9,F.eTop140||1.9)*.5+.1)),dt=Math.min(.1,(now-(F.l142||now))/1000);F.l142=now;
 if(!F.k142||!window.GF_CAMK){F.k142=1;window.GF_CAMK=kT;window.GF_CAMY=yT}else{const a=1-Math.exp(-dt*3);window.GF_CAMK+=(kT-window.GF_CAMK)*a;window.GF_CAMY+=(yT-(window.GF_CAMY||yT))*a}window.GF_CAMX=F.x140||0}
function pre140(){const G3=window.GF_3D;if(!G3||!G3.l||!G3.l[0]||!G3.l[1]||!F||(typeof DZ!=='undefined'&&DZ))return;const H=G3.l[0],E=G3.l[1],now=performance.now();
 if(F.cam140!==G3){F.cam140=G3;F.cam140t=now;F.k142=0;window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0}
 if(F.cam140t&&now-F.cam140t>120){F.cam140t=0;cam140(G3)}
 if($('bt')&&$('bt').classList.contains('ls141'))camLs142(G3,now);
 const tl=F.tele140;if(tl&&!tl.hit){const j=(now-tl.t0-tl.T)/1000,T=tl.T/1000,W=ki140(j,-T,-T+.3,-.02,.2),K=F.kind,ranged=K==='caster'||K==='dragon';
  E.root.position.x+=.18*W;try{E.pose(now/1000+1,{reach:0,push:0,wind:ranged?W*.5:W,hurt:0,guard:0,kick:0,cast:ranged?W:0})}catch(e){}
  if(tl.heavy)E.root.position.y+=.15*W}
 const d=DG140;if(d){const t=(now-d.t0)/1000;if(d.end==null&&t>.35&&(!F.dodge||t>1.45))d.end=t;const u=Math.min(1,t/.12)*(d.end==null?1:Math.max(0,1-(t-d.end)/.22)),sm=u*u*(3-2*u);
  if(d.end!=null&&t>d.end+.25){DG140=null;KM140&&(KM140.lean=0)}else{H.root.position.z+=d.side*1.55*sm;H.root.position.x-=.35*sm;H.root.position.y+=.28*Math.sin(Math.min(1,t/.26)*Math.PI);
   const vr=H.__vrm;if(vr&&vr.sh){vr.sh.position.x=H.root.position.x;vr.sh.position.z=H.root.position.z}(KM140=KM140||{}).lean=d.side*.48*sm}}}
function post140(){const G3=window.GF_3D,T=window.GFVRM&&window.GFVRM.THREE;if(!KM140||!KM140.lean||!G3||!T)return;const H=G3.l[0],vr=H&&H.__vrm;if(!vr||!vr.wrap)return;
 if(!KM140.w){KM140.w=new T.Matrix4();KM140.r=new T.Matrix4();KM140.t=new T.Matrix4();KM140.i=new T.Matrix4();KM140.p=new T.Vector3()}const M=KM140,rm=H.root.matrixWorld;
 M.w.multiplyMatrices(rm,vr.wrap.matrix);M.p.setFromMatrixPosition(rm);M.p.y+=.45*(vr.Hw||1.6);
 M.r.makeTranslation(M.p.x,M.p.y,M.p.z).multiply(M.t.makeRotationX(M.lean)).multiply(M.i.makeTranslation(-M.p.x,-M.p.y,-M.p.z));M.w.premultiply(M.r);M.i.copy(rm).invert();vr.wrap.matrix.multiplyMatrices(M.i,M.w);vr.wrap.matrixWorldNeedsUpdate=true}
/* Haken vor jedes 3D-Bild (auch nachdem vrm.js seinen eigenen gesetzt hat) */
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||(o&&o.__h140))return;const w=function(){try{pre140()}catch(e){}if(o)o();try{post140()}catch(e){}};mk144(w,o);w.__h140=1;window.GF_PRER=w},400);

/* ---------- 6) Kampf-Umgebung passend zum Gate / Dungeon / Turm ---------- */
let ENV140P=null;
const GENV140=['waldrand','moor','schlucht','vulkan','ruinen','abgrund','thron','gipfel'],DENV140=['moor','ruinen','schlucht','vulkan','abgrund','thron'],TENV140=['ruinen','vulkan','abgrund','abgrund'];
{const o=runGate;runGate=function(i,force){ENV140P={e:GENV140[+i]||null,t:Date.now()};return o.apply(this,arguments)}}
{const o=runDungeon;runDungeon=function(i){ENV140P={e:DENV140[+i]||'ruinen',t:Date.now()};return o.apply(this,arguments)}}
{const o=runTower;runTower=function(){ENV140P={e:'ruinen',t:Date.now()};return o.apply(this,arguments)}}
if(typeof runTower72==='function'){const o=runTower72;runTower72=function(n){ENV140P={e:TENV140[+n]||'vulkan',t:Date.now()};return o.apply(this,arguments)}}
{const o=runExam;runExam=function(){ENV140P={e:'arena',t:Date.now()};return o.apply(this,arguments)}}
{const o=fight;fight=function(title,lines,rec,done,o2){let e=null;const p=ENV140P;ENV140P=null;
 try{if(p&&Date.now()-p.t<30000)e=p.e;if(o2&&o2.theme==='red')e='vulkan';else if(o2&&o2.theme==='double')e='ruinen';else if(o2&&o2.theme==='story')e=null}catch(x){}
 window.GF_ENVREG=e;window.GF_MONC=e&&window.MONPAL140&&window.MONPAL140[e]||null;window.GF_RIMV=window.GF_RIMV||[.18,.47,.78];if(!e){window.GF_RIMV[0]=.18;window.GF_RIMV[1]=.47;window.GF_RIMV[2]=.78}
 return o.apply(this,arguments)}}
{const o=endF;endF=function(){window.GF_ENVREG=null;window.GF_MONC=null;window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0;DG140=null;KM140=null;try{warn140(false)}catch(e){}return o.apply(this,arguments)}}

/* ===== Update 141: Kampf im Querformat mit runden Knöpfen (umschaltbar) ===== */
(function(){const st=document.createElement('style');st.textContent=`
#bt.ls141{max-width:none;margin:0;display:block;overflow:hidden}
#bt.ls141.rot{inset:auto;top:0;left:0;transform-origin:top left}
#bt.ls141 .arena{position:absolute!important;inset:0;min-height:0!important}
#bt.ls141 .bt-top{position:absolute;right:0;top:0;width:36%;z-index:8;padding:6px 12px 12px;font-size:12px;background:linear-gradient(180deg,rgba(0,0,0,.6),transparent);text-align:right}
#bt.ls141 .bt-top .row{justify-content:flex-end;gap:8px;font-size:12px;margin:0!important}#bt.ls141 .bt-top .ox{font-size:13px!important}#bt.ls141 .bt-top .bar{height:7px!important;margin:3px 0 0!important}
#bt.ls141 .bt-bot{position:absolute;inset:0;background:none;border:0;padding:0;overflow:visible;pointer-events:none;z-index:7}
#bt.ls141 .pst{position:absolute;left:0;top:0;width:36%;padding:6px 12px 12px;font-size:12px}#bt.ls141 .pst .row{font-size:12px}#bt.ls141.rot .pst{padding-left:30px}#bt.ls141 .pst{pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,.6),transparent);font-size:13px}
#bt.ls141 .pst .bar{height:7px!important;margin:3px 0 0!important}
#bt.ls141 #blog{position:absolute;left:50%;transform:translateX(-50%);bottom:6px;width:36%;height:34px!important;margin:0;font-size:11px;text-align:center;pointer-events:none;text-shadow:0 1px 2px #000;color:#dfeaf5}
#bt.ls141 #acts{position:absolute;inset:0;display:block;pointer-events:none}
#bt.ls141 #acts .skr{display:contents}
#bt.ls141 #acts button{position:absolute!important;margin:0!important;transform:none;pointer-events:auto;border-radius:50%!important;padding:0!important;min-height:0!important;font-size:0!important;line-height:1;display:block;overflow:visible;box-shadow:0 4px 12px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.18)}
#bt.ls141 #acts button > *:not(.k141){display:none!important}
#bt.ls141 .k141{position:absolute;left:50%;transform:translateX(-50%);pointer-events:none;white-space:nowrap}
#bt.ls141 .k141.ic{top:50%;transform:translate(-50%,-56%);font-size:20px}
#bt.ls141 .k141.mp{bottom:12%;font-size:9px;font-weight:800;opacity:.9}
#bt.ls141 .k141.lb{top:100%;margin-top:1px;font-size:9px;font-weight:700;color:#e8f4ff;text-shadow:0 1px 2px #000,0 0 4px #000;max-width:96px;overflow:hidden;text-overflow:ellipsis}
#bt.ls141 #acts [data-a="ba:atk"] .k141.ic{font-size:32px}
#bt.ls141 #acts [data-a="ba:atk"]{background:radial-gradient(circle at 35% 30%,#ffe7a6,#f0a030 60%,#a8620c)!important;border:3px solid #ffd98a!important;color:#2a1600!important}
#bt.ls141 #acts [data-a="ba:def"]{background:radial-gradient(circle at 35% 30%,#7ab8ff,#2a64c8 65%,#163a80)!important;border:3px solid #a9d0ff!important;color:#fff!important}
#bt.ls141 #acts [data-a="ba:def"].hold57{background:radial-gradient(circle at 35% 30%,#d8c8ff,#a68bff 60%,#5a3fc0)!important}
#bt.ls141 #acts [data-a="dg140"]{background:radial-gradient(circle at 35% 30%,#a8ffd0,#2fa36b 65%,#14603c)!important;border:3px solid #b8ffd8!important}
#bt.ls141 #acts .skb{background:radial-gradient(circle at 35% 30%,#3a5a88,#14243c 70%)!important;border:2px solid #7fb8ff!important;color:#fff!important}
#bt.ls141 #acts button:disabled{filter:grayscale(.6) brightness(.7)}
#bt.ls141 #lsx141{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:9;min-height:30px;padding:2px 12px;font-size:12px;border-radius:15px;background:rgba(0,0,0,.45)}
#bt:not(.ls141) #lsx141{position:static;display:block;margin:6px auto 0;min-height:30px;font-size:12px;padding:2px 12px}`;document.head.appendChild(st)})();
const LS141=()=>{try{return localStorage.getItem('gfLs141')!=='0'}catch(e){return true}};
const ROT141=()=>{const b=$('bt');return !!(b&&!b.hidden&&b.classList.contains('rot'))};
function sym141(t){const m=String(t||'').match(/\p{Extended_Pictographic}/u);return m?m[0]:String(t||'?').replace(/[^A-Za-zÄÖÜäöü]/g,'').slice(0,2)}
function lay141(){const bt=$('bt');if(!bt||bt.hidden)return;const on=!!F&&LS141()&&!(typeof DZ!=='undefined'&&DZ);
 window.GF_NOROT=on?1:0;
 const rot=on&&innerHeight>innerWidth,was=bt.classList.contains('ls141')+'|'+bt.classList.contains('rot');bt.classList.toggle('ls141',on);bt.classList.toggle('rot',rot);
 if(rot){bt.style.width=innerHeight+'px';bt.style.height=innerWidth+'px';bt.style.transform=`translate(${innerWidth}px,0) rotate(90deg)`}else if(bt.style.transform){bt.style.width=bt.style.height=bt.style.transform=''}
 if(F&&was!==on+'|'+rot)F.cam140t=performance.now();
 if(!$('lsx141')&&F&&!(typeof DZ!=='undefined'&&DZ)){const b=document.createElement('button');b.id='lsx141';b.dataset.a='ls141';bt.appendChild(b)}
 const x=$('lsx141');if(x){x.textContent=on?'↻ Hochformat':'↻ Querformat';const par=on?bt:(bt.querySelector('.bt-top')||bt);if(x.parentElement!==par)par.appendChild(x)}
 /* Hochformat: Masse und Symbole der runden Knöpfe wieder entfernen (Update 179) */
 if(!on){const A=$('acts');if(A&&A.querySelector('.k141')){A.querySelectorAll('.k141').forEach(e=>e.remove());A.querySelectorAll('button').forEach(b=>['left','top','width','height'].forEach(k=>b.style.removeProperty(k)))}return}const W=bt.clientWidth,H=bt.clientHeight,u=Math.min(H/390,W/700,1.3)*.8,acts=$('acts'),L=bt.classList.contains('rot')?26:8;if(!acts)return;
 const P=(b,cx,cy,d)=>{d*=u;const st=b.style;st.setProperty('left',(cx-d/2)+'px','important');st.setProperty('top',(cy-d/2)+'px','important');st.setProperty('width',d+'px','important');st.setProperty('height',d+'px','important')};
 const deco=(b,ic,lb,mp)=>{let s=b.querySelector('.k141.ic');if(!s){b.insertAdjacentHTML('beforeend','<span class="k141 ic"></span><span class="k141 mp"></span><span class="k141 lb"></span>');s=b.querySelector('.k141.ic')}
  if(s.textContent!==ic)s.textContent=ic;const m=b.querySelector('.k141.mp');if(m.textContent!==(mp||''))m.textContent=mp||'';const l=b.querySelector('.k141.lb');if(l.textContent!==(lb||''))l.textContent=lb||''};
 const ax=W-74*u,ay=H-76*u,btns=[...acts.querySelectorAll('button')],sk=btns.filter(b=>b.classList.contains('skb')),ex=[];
 btns.forEach(b=>{const a=b.dataset.a||'';
  if(a==='ba:atk'){P(b,ax,ay,100);deco(b,'⚔️','','')}
  else if(a==='ba:def'){P(b,L+62*u,H-74*u,80);deco(b,'🛡️',F.hold?'Blockt…':'Abwehr halten','')}
  else if(a==='dg140'){P(b,L+152*u,H-56*u,70);const r=F.dgCd89?Math.ceil((F.dgCd89-Date.now())/1000):0;deco(b,'💨','Ausweichen',r>0?r+' s':'')}
  else if(a==='hb225'){P(b,L+200*u,H-125*u,58);deco(b,'🌀','Hinter ihn',cd225())}
  else if(a==='el186'){P(b,L+230*u,H-50*u,58);deco(b,has214()?au214().ic:'⚡',(has214()?'Aura ':'Blitz ')+(wears185()?'an':'aus'),'')}
  else if(!b.classList.contains('skb'))ex.push(b)});
 const n=sk.length,big=n>9,c1=Math.min(n,4),c2=Math.min(n-c1,big?5:6),c3=n-c1-c2;sk.forEach((b,i)=>{const rg=i<c1?0:i<c1+c2?1:2,idx=rg===0?i:rg===1?i-c1:i-c1-c2,cnt=[c1,c2,c3][rg],R=(big?[118,186,254]:[128,206,282])[rg]*u,few=rg>0&&cnt<=4,a0=few?194:[180,178,184][rg],a1=few?260:[272,274,266][rg],ang=(cnt<=1?226:a0+(a1-a0)*idx/(cnt-1))*Math.PI/180;
  P(b,ax+Math.cos(ang)*R,ay+Math.sin(ang)*R,big?54:62);const k=SKM[b.dataset.sk]||{},nmS=(b.childNodes[0]&&b.childNodes[0].textContent)||k.n||'';{const t=nmS.replace(/\p{Extended_Pictographic}/gu,'').trim();deco(b,sym141(nmS),t.length>13?t.slice(0,12).trim()+'…':t,(k.mp||'')+(k.mp?' MP':''))}});
 ex.forEach((b,i)=>{const a=b.dataset.a||'',t=b.textContent.trim();P(b,L+(30+i*66)*u,H-176*u,52);
  deco(b,a==='ba:pot'?'🧪':a==='ba:flee'?'🏃':a==='ba:aura'?'✨':a==='ba:as87'?'👑':sym141(t),a==='ba:pot'?'Trank':a==='ba:flee'?'Flucht':a==='ba:aura'?'Aura':a==='ba:as87'?'Sovereignty':a==='auraoff4'?'Aura aus':t.slice(0,12),a==='ba:pot'?String(S.inv.hp||0):'')})}
{const o=drawActs;drawActs=function(){o.apply(this,arguments);try{lay141()}catch(e){}}}
{const o=btUpd;btUpd=function(){o.apply(this,arguments);try{if($('bt')&&$('bt').classList.contains('ls141'))lay141()}catch(e){}}}
{const o=fight;fight=function(){const r=o.apply(this,arguments);try{lay141();setTimeout(lay141,60)}catch(e){}return r}}
{const o=endF;endF=function(){window.GF_NOROT=0;const b=$('bt');if(b)b.classList.remove('ls141','rot');const x=$('lsx141');x&&x.remove();return o.apply(this,arguments)}}
{const o=act;act=function(a,x,y){if(a==='ls141'){try{localStorage.setItem('gfLs141',LS141()?'0':'1')}catch(e){}lay141();setTimeout(lay141,80);return}return o(a,x,y)}}
addEventListener('resize',()=>{try{lay141()}catch(e){}});
setInterval(()=>{try{const b=$('bt');if(!F&&!dzOn142()&&b&&b.classList.contains('ls141'))b.classList.remove('ls141','rot');else if(F&&b&&b.classList.contains('ls141'))lay141()}catch(e){}},500);
/* Effekte: Positionen im gedrehten Kampf richtig umrechnen */
{const o=rel;rel=function(id){if(!ROT141())return o.apply(this,arguments);const A=$('arena').getBoundingClientRect(),R=$(id).getBoundingClientRect(),vw=innerWidth,al=A.top,at=vw-A.right,rl=R.top,rt=vw-R.right,rw=R.height,rh=R.width;
 return {x:rl-al+rw/2,y:rt-at+rh*.45,w:rw,l:rl-al,r:rl-al+rw}}}
{const o=p3d98;p3d98=function(idx,up){if(!ROT141())return o.apply(this,arguments);try{const G=window.GF_3D,ar=$('arena');if(!G||!ar||!G.l||!G.l[idx]||!G.l[idx].root||!ar.querySelector('canvas'))return null;const ob=G.l[idx].root;ob.updateWorldMatrix&&ob.updateWorldMatrix(true,false);
 const m=ob.matrixWorld.elements,sc=Math.hypot(m[0],m[1],m[2])||1,V=G.cam.matrixWorldInverse.elements,Pm=G.cam.projectionMatrix.elements,mul=(M,v)=>[0,1,2,3].map(r=>M[r]*v[0]+M[4+r]*v[1]+M[8+r]*v[2]+M[12+r]*v[3]);
 const pr=u=>{const c=mul(Pm,mul(V,[m[12],m[13]+u*sc,m[14],1]));return [c[0]/c[3],c[1]/c[3]]},X=n=>(n*.5+.5)*ar.clientWidth,Y=n=>(-n*.5+.5)*ar.clientHeight;
 const a=pr(up),f0=pr(0),h=pr(1.6),hp=Math.abs(Y(f0[1])-Y(h[1]));if(!isFinite(hp)||hp<10)return null;const x=X(a[0]),y=Y(a[1]),w=hp*.55;return {x,y,w,l:x-w/2,r:x+w/2}}catch(e){return null}}}
/* Wischen zum Ausweichen auch im gedrehten Kampf */
let SW141=null;
document.addEventListener('pointerdown',e=>{try{if(!F||!ROT141()||e.target.closest('button'))return;SW141={x:e.clientX,y:e.clientY,t:Date.now()}}catch(x){}},{passive:true});
document.addEventListener('pointerup',e=>{try{const s=SW141;SW141=null;if(!s||!F)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(Math.abs(dy)>45&&Math.abs(dx)<70&&Date.now()-s.t<500)dodge89()}catch(x){}},{passive:true});


/* ===== Update 142: Abwehr gedrückt halten, ruhige Block-Haltung, eigene Zauber-Haltungen ohne Schwert, flüssiger ===== */
/* ---------- 1) Abwehr: drücken und halten = Schild, loslassen = Schild aus ---------- */
let BLK142=null;
const dzOn142=()=>typeof DZ!=='undefined'&&!!DZ;
function blkSet142(on){const B=BLK142;
 if(B&&B.dz){if(!dzOn142())return;if(on){if(DZ.hold)return;if(DZ.stu&&DZ.stu>Date.now()){B.wait=1;return}B.wait=0;dzShield58(true)}else if(DZ.hold)dzShield58(false);return}
 if(!F)return;if(on){if(F.hold)return;if(F.pstun>Date.now()){if(B)B.wait=1;return}if(B)B.wait=0;shieldOn57(true)}else if(F.hold)shieldOn57(false);try{btUpd()}catch(e){}}
window.addEventListener('pointerdown',e=>{try{const b=e.target&&e.target.closest&&e.target.closest('#acts [data-a="ba:def"],#acts [data-a="dzhold"]');if(!b)return;const dz=b.dataset.a==='dzhold';
 if(dz?!dzOn142():!(F&&RT57))return;e.preventDefault();e.stopImmediatePropagation();BLK142={id:e.pointerId,dz,t:Date.now()};blkSet142(true)}catch(x){}},{capture:true,passive:false});
function blkUp142(e){if(!BLK142)return;if(e&&e.pointerId!=null&&e.pointerId!==BLK142.id)return;blkSet142(false);BLK142=null}
window.addEventListener('pointerup',blkUp142,true);window.addEventListener('pointercancel',blkUp142,true);
window.addEventListener('touchend',e=>{if(BLK142&&e.touches&&e.touches.length===0)blkUp142()},true);window.addEventListener('touchcancel',e=>{if(BLK142&&e.touches&&e.touches.length===0)blkUp142()},true);
window.addEventListener('blur',()=>blkUp142());document.addEventListener('visibilitychange',()=>{if(document.hidden)blkUp142()});
/* Schild gebrochen oder betäubt: sobald es wieder geht, blockt man weiter, solange der Finger noch drauf ist */
setInterval(()=>{const B=BLK142;if(!B)return;if(B.dz?!dzOn142():!F){BLK142=null;return}if(B.dz?!DZ.hold:!F.hold)blkSet142(true)},120);
/* Knopf bleibt derselbe, solange man ihn hält (sonst ginge das Loslassen verloren) und ist nie gesperrt */
{const o=drawActs;drawActs=function(){const old=BLK142&&!BLK142.dz&&document.querySelector('#acts [data-a="ba:def"]');const r=o.apply(this,arguments);
 try{if(old){const nw=document.querySelector('#acts [data-a="ba:def"]');if(nw&&nw!==old){old.className=nw.className;old.innerHTML=nw.innerHTML;old.style.cssText=nw.style.cssText;nw.replaceWith(old);if($('bt')&&$('bt').classList.contains('ls141'))lay141()}}}catch(e){}return r}}
{const o=btUpd;btUpd=function(){const r=o.apply(this,arguments);try{if(F&&RT57&&!dzOn142()){const b=document.querySelector('#acts [data-a="ba:def"]');if(b&&b.disabled&&!(F.pstun>Date.now()))b.disabled=false}}catch(e){}return r}}

/* ---------- 2) Held-Haltungen in 3D ---------- */
let POSE142=null,CUR142=null,PN142=0,LA142=0;
const BG142={v:0,l:0};
const sm142=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
/* Zauber-Haltungen: Hand-Ziele relativ zur Hüfte (rechts, hoch, vorne) */
const PZ142={
 shot:{D:1.0,tin:.22,tout:.72,R:[[.22,[.17,.36,-.04]],[.36,[.04,.28,.52]]],L:[[.25,[-.1,.2,.2]]],pr:[.4,-.25,-.25],st:.5},   /* Hand ausstrecken und abfeuern */
 sky:{D:1.25,tin:.3,tout:.95,R:[[.3,[.07,.58,.05]],[.55,[.07,.6,.05]],[.72,[.05,.3,.5]]],L:[[.3,[-.13,.08,.14]]],pr:[.45,.05,-.15],st:.3}, /* zum Himmel zeigen, dann auf den Gegner */
 both:{D:1.1,tin:.25,tout:.85,R:[[.25,[.16,.24,.06]],[.42,[.07,.27,.5]]],L:[[.25,[-.16,.24,.06]],[.42,[-.07,.27,.5]]],pr:[.4,-.25,-.25],st:.6}, /* beide Hände nach vorn stossen */
 heal:{D:1.25,tin:.2,tout:.95,R:[[.2,[.05,.22,.24]],[.5,[.3,.55,.12]]],L:[[.2,[-.05,.22,.24]],[.5,[-.3,.55,.12]]],pr:[.45,-.1,-.2],st:.15}, /* Licht sammeln, Arme heben */
 ground:{D:1.15,tin:.3,tout:.88,R:[[.3,[.1,.56,0]],[.5,[.06,-.12,.42]]],L:[[.3,[-.13,.3,.1]],[.5,[-.1,-.06,.36]]],pr:[.4,0,-.25],st:.8}  /* ausholen und auf den Boden schlagen */
};
const MK142={meteor:'sky',rain:'sky',bolt:'sky',heaven:'sky',rays:'sky',arrow:'sky',fire:'shot',flame:'shot',ice:'shot',bite:'shot',blood:'shot',curse:'shot',chain:'shot',ghostblade:'shot',scythe:'shot',clone:'shot',
 nova:'both',hole:'both',burst:'both',tornado:'both',fog:'both',fusion:'both',wave:'both',wolves:'both',clock:'both',phantom:'both',omni:'both',quake:'ground',wings:'heal',shield:'heal'};
const OG142={og_sturm:'both',og_phoenix:'heal',og_mond:'sky',og_donner:'sky',og_stern:'sky',og_blut:'shot',og_geist:'both',og_drache:'both',welt:'sky',absol:'sky',sysx:'both',griff:'shot',domaene:'ground',onehit:'shot'};
function kind142(id){if(!id)return null;if(OG142[id])return OG142[id];try{const X=X38M[id];if(X&&X.v&&MK142[X.v[0]])return MK142[X.v[0]]}catch(e){}
 let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return ['shot','sky','both','ground','shot'][h%5]}
{const o=bAct;bAct=function(x){try{if(x&&!['atk','def','pot','flee','aura'].includes(x))CUR142={x,k:kind142(x),t:performance.now()}}catch(e){}return o.apply(this,arguments)}}
function startPose142(){const now=performance.now();if(POSE142&&now-POSE142.t0<450)return;
 const k=CUR142&&now-CUR142.t<3500?CUR142.k:['shot','sky','both'][PN142++%3];CUR142=null;POSE142={k:PZ142[k]?k:'shot',t0:now,w:0}}
/* frost.act: Block-Zucken weglassen (Haltung bleibt ruhig), Zauber = eigene Haltung, Schwertangriff beendet sie */
setInterval(()=>{const fr=window.frost;if(!fr||!fr.act||fr.act.__h142)return;const o=fr.act;const w=function(t,side){LA142=performance.now();
 try{const G3=window.GF_3D,vr=G3&&G3.l&&G3.l[0]&&G3.l[0].__vrm;if(vr&&(side==null||side===0)){
  if(t==='def'&&((F&&F.hold)||(dzOn142()&&DZ.hold)))return;
  if(t==='cast')startPose142();else if(t!=='def')POSE142=null}}catch(e){}
 return o.apply(this,arguments)};w.__h142=1;fr.act=w},300);
setInterval(()=>{const o=window.GF_MOVE;if(!o||o.__h142)return;const w=function(){POSE142=null;return o.apply(this,arguments)};w.__h142=1;window.GF_MOVE=w},300);
/* GF_POSE: feste Block-Haltung (weich hinein und heraus), beim Zaubern Schwert weg */
setInterval(()=>{const o=window.GF_POSE;if(!o||o.__h142)return;const w=function(gt,kt,G,dt,p,sh){let me=false;
 try{const G3=window.GF_3D;me=!!(G3&&G3.l&&kt===G3.l[0]&&kt.__vrm);if(me){const now=performance.now(),d=Math.min(.1,(now-(BG142.l||now))/1000);BG142.l=now;
  const on=(F&&F.hold)||(dzOn142()&&DZ.hold);BG142.v+=((on?1:0)-BG142.v)*(1-Math.exp(-d*(on?16:10)));if(BG142.v<.002)BG142.v=0;
  const g=BG142.v,P=POSE142;if(g>0||P){p=Object.assign({},p||{});
   if(g>0){p.guard=Math.max(p.guard||0,g);p.push=Math.max(p.push||0,.32*g);p.wind=(p.wind||0)*(1-g);p.reach=(p.reach||0)*(1-g);p.cast=(p.cast||0)*(1-g)}
   if(P){p.wind=0;p.reach=0;p.cast=0;p.push=Math.max(p.push||0,(PZ142[P.k].st||0)*P.w)}}}}catch(e){}
 const r=o.call(this,gt,kt,G,dt,p,sh);try{if(me&&POSE142&&kt.__vrm.sw)kt.__vrm.sw.visible=false}catch(e){}return r};mk144(w,o);w.__h142=1;window.GF_POSE=w},300);
/* Arme per IK in die Zauber-Haltung führen (nach der normalen Haltung, weich überblendet) */
let IK142=null;
function aim142(T,bone,from,to,piv){const r=IK142.a.copy(from).sub(piv),s2=IK142.b.copy(to).sub(piv);if(r.lengthSq()<1e-10||s2.lengthSq()<1e-10)return;r.normalize();s2.normalize();
 const q=IK142.q.setFromUnitVectors(r,s2);bone.parent.getWorldQuaternion(IK142.pq);bone.getWorldQuaternion(IK142.bq);q.multiply(IK142.bq);bone.quaternion.copy(IK142.pq.invert().multiply(q));bone.updateMatrixWorld(true)}
function ik142(T,hum,side,tg,pole){const U=hum.getNormalizedBoneNode(side+'UpperArm'),L=hum.getNormalizedBoneNode(side+'LowerArm'),Hd=hum.getNormalizedBoneNode(side+'Hand');if(!U||!L||!Hd)return;
 U.updateWorldMatrix(true,true);const a=U.getWorldPosition(new T.Vector3()),l=L.getWorldPosition(new T.Vector3()),c=Hd.getWorldPosition(new T.Vector3()),u=a.distanceTo(l),h=l.distanceTo(c);
 const d=tg.clone().sub(a);let f=d.length();const mx=(u+h)*.995,mn=Math.abs(u-h)*1.05+1e-4;if(f>mx){d.multiplyScalar(mx/f);f=mx}if(f<mn){d.multiplyScalar(mn/f);f=mn}
 const g=d.clone().normalize(),m=(u*u-h*h+f*f)/(2*f),v=Math.sqrt(Math.max(0,u*u-m*m)),y=pole.clone().sub(a);y.sub(g.clone().multiplyScalar(y.dot(g)));if(y.lengthSq()<1e-8)y.set(0,-1,0);y.normalize();
 const el=a.clone().add(g.clone().multiplyScalar(m)).add(y.multiplyScalar(v));aim142(T,U,l,el,a);aim142(T,L,Hd.getWorldPosition(new T.Vector3()),a.clone().add(d),L.getWorldPosition(new T.Vector3()))}
function key142(ks,t){if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<=ks[i][0]){const a=ks[i-1],b=ks[i],q=sm142((t-a[0])/(b[0]-a[0]));return a[1].map((v,j)=>v+(b[1][j]-v)*q)}return ks[ks.length-1][1]}
function post142(){const P=POSE142;if(!P)return;const G3=window.GF_3D,T=window.GFVRM&&window.GFVRM.THREE;if(!G3||!T||!G3.l||!G3.l[0]){POSE142=null;return}
 const vr=G3.l[0].__vrm;if(!vr||!vr.vrm||!vr.face)return;const Z=PZ142[P.k],t=window.GF_P142T!=null?window.GF_P142T:(performance.now()-P.t0)/1000;if(t>Z.D){POSE142=null;return}
 if(!IK142)IK142={a:new T.Vector3(),b:new T.Vector3(),q:new T.Quaternion(),pq:new T.Quaternion(),bq:new T.Quaternion()};
 const w=sm142(t/Z.tin)*(1-sm142((t-Z.tout)/(Z.D-Z.tout)));P.w=w;if(w<.001)return;
 const hum=vr.vrm.humanoid,hp=hum.getNormalizedBoneNode('hips');if(!hp)return;const r=vr.Hw||1,hips=hp.getWorldPosition(new T.Vector3()),
  fl=new T.Vector3(vr.face[0],0,vr.face[1]).normalize(),up=new T.Vector3(0,1,0),rt=fl.clone().cross(up).normalize(),
  H=q=>hips.clone().addScaledVector(rt,q[0]*r).addScaledVector(up,q[1]*r).addScaledVector(fl,q[2]*r);
 [['right',Z.R,Z.pr],['left',Z.L,[-Z.pr[0],Z.pr[1],Z.pr[2]]]].forEach(([sd,ks,pr])=>{const hd=hum.getNormalizedBoneNode(sd+'Hand');if(!hd)return;
  hd.updateWorldMatrix(true,false);const tg=hd.getWorldPosition(new T.Vector3()).lerp(H(key142(ks,t)),w);ik142(T,hum,sd,tg,H(pr))});
 hum.update()}
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||!o||o.__h142)return;const w=function(){if(o)o();try{post142()}catch(e){}try{bar142()}catch(e){}};mk144(w,o);w.__h142=1;window.GF_PRER=w},300);

/* ---------- 3) Flüssiger: im Kampf keine gedrosselte Bildrate in ruhigen Momenten (ausser im Sparmodus) ---------- */
{const o=fight;fight=function(){const r=o.apply(this,arguments);try{if(gfxGet54()!=='spar')window.GF_IDLEFPS=0}catch(e){}return r}}
{const o=endF;endF=function(){try{gfxApply54()}catch(e){}POSE142=null;BLK142=null;BG142.v=0;return o.apply(this,arguments)}}

/* ---------- 4) Blauer Parier-Strich direkt vor dem Helden (statt violettem Kreis) ---------- */
(function(){const st=document.createElement('style');st.textContent='body.b3d142 .shd57{display:none!important}';document.head.appendChild(st)})();
const B142={G:null,m:null,v:0,fl:0,br:0,l:0,sup:0};let TX142=null;
function tex142(T){if(TX142)return TX142;const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),gh=g.createLinearGradient(0,0,64,0);
 gh.addColorStop(0,'rgba(255,255,255,0)');gh.addColorStop(.5,'rgba(255,255,255,1)');gh.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gh;g.fillRect(0,0,64,256);
 g.globalCompositeOperation='destination-in';const gv=g.createLinearGradient(0,0,0,256);gv.addColorStop(0,'rgba(0,0,0,0)');gv.addColorStop(.2,'rgba(0,0,0,1)');gv.addColorStop(.8,'rgba(0,0,0,1)');gv.addColorStop(1,'rgba(0,0,0,0)');
 g.fillStyle=gv;g.fillRect(0,0,64,256);TX142=new T.CanvasTexture(c);return TX142}
function mk142(T,G3){const tx=tex142(T),m=(c,o)=>new T.MeshBasicMaterial({map:tx,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),grp=new T.Group(),
  core=new T.Mesh(new T.PlaneGeometry(.1,1.8),m(0xdff6ff,1)),glow=new T.Mesh(new T.PlaneGeometry(.7,2.0),m(0x3a8cff,.55)),hit=new T.Mesh(new T.PlaneGeometry(.12,1.1),m(0xffffff,0));
 hit.rotation.z=Math.PI/2;[core,glow,hit].forEach(x=>{x.renderOrder=6;x.frustumCulled=false;grp.add(x)});grp.visible=false;G3.scene.add(grp);return {grp,core,glow,hit}}
function bar142(){const G3=window.GF_3D,T=window.GFVRM&&window.GFVRM.THREE,ar=$('arena'),on3=!!(G3&&T&&G3.scene&&ar&&ar.classList.contains('gf3'));
 if(document.body.classList.contains('b3d142')!==on3)document.body.classList.toggle('b3d142',on3);if(!on3)return;
 if(B142.G!==G3){B142.G=G3;B142.m=null;B142.v=0;B142.fl=0;B142.br=0}const H=G3.l&&G3.l[0],E=G3.l&&G3.l[1];if(!H||!H.root)return;
 const now=performance.now(),dt=Math.min(.1,(now-(B142.l||now))/1000);B142.l=now;const hold=!!((F&&F.hold)||(dzOn142()&&DZ.hold));
 B142.v+=((hold?1:0)-B142.v)*(1-Math.exp(-dt*(hold?18:9)));if(B142.v<.003)B142.v=0;B142.fl=Math.max(0,B142.fl-dt/.45);B142.br=Math.max(0,B142.br-dt/.45);
 const vis=B142.v>0||B142.br>0;if(!B142.m){if(!vis)return;B142.m=mk142(T,G3)}const M=B142.m;M.grp.visible=vis;if(!vis)return;
 const hp=H.root.position,ep=E&&E.root?E.root.position:{x:hp.x+2,z:hp.z},dx=ep.x-hp.x,dz=(ep.z||0)-hp.z,dl=Math.hypot(dx,dz)||1,s=Math.abs(H.root.scale.y)||1;
 M.grp.position.set(hp.x+dx/dl*.6*s,.95*s,hp.z+dz/dl*.6*s);const cp=G3.cam.position;M.grp.rotation.y=Math.atan2(cp.x-M.grp.position.x,cp.z-M.grp.position.z);
 const v=sm142(B142.v),f=Math.min(1,B142.fl),b=B142.br,sh=.9+.1*Math.sin(now/80);
 M.grp.scale.set(s*(1+b*1.2),s*Math.max(.02,Math.max(v,b)),s);
 M.core.material.opacity=Math.min(1,v*sh+f*.6+b);M.core.scale.x=1+f*1.4+b*2;M.core.material.color.setHex(b>0?0xffd6dc:0xdff6ff);
 M.glow.material.opacity=Math.min(1,.55*v*sh+.6*f+.45*b);M.glow.scale.x=1+f*.9+b;M.glow.material.color.setHex(b>0?0xff4a6a:0x3a8cff);
 M.hit.material.opacity=f*(1-b);M.hit.scale.set(1+f*.4,1+f*1.4,1);M.hit.position.y=.2}
/* Parieren: Strich blitzt auf · Perfekter Block: stärker · Schild bricht: rot und weg. Der violette Ring entfällt in 3D */
{const o=pop;pop=function(t,who,c){try{if(who==='ayo'&&document.body.classList.contains('b3d142')){if(/GEBLOCKT/.test(t)){B142.fl=1;B142.sup=performance.now()}else if(/SCHILD GEBROCHEN/.test(t)){B142.br=1;B142.sup=performance.now()}}}catch(e){}return o.apply(this,arguments)}}
{const o=txt89;txt89=function(t){try{if(t==='PERFEKT!'&&document.body.classList.contains('b3d142')){B142.fl=1.6;B142.sup=performance.now()}}catch(e){}return o.apply(this,arguments)}}
{const o=ringFx;ringFx=function(x,y,c){if(c==='#a68bff'&&document.body.classList.contains('b3d142')&&performance.now()-B142.sup<150)return;return o.apply(this,arguments)}}
/* Effekte rund um die 3D-Figuren an der richtigen Stelle (Zahlen, Ringe, Funken) */
{const o=rel;rel=function(id){if((id==='ayoW'||id==='foeW')&&F&&!dzOn142()&&document.body.classList.contains('b3d142')){try{const r=p3d98(id==='foeW'?1:0,id==='foeW'?.95:1.1);if(r)return r}catch(e){}}return o.apply(this,arguments)}}

/* ---------- 5) Kein Hineinzoomen durch schnelles Doppeltippen (und kein Zwei-Finger-Zoom im Kampf) ---------- */
(function(){const st=document.createElement('style');st.textContent=`html,body{touch-action:manipulation}
button,a,input,select,label,[data-a]{touch-action:manipulation}
#bt.ls141,#bt.ls141 *{touch-action:none!important}`;document.head.appendChild(st)})();
{const inFight=()=>!!(F||dzOn142());['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>{if(inFight())e.preventDefault()},{passive:false}));
 document.addEventListener('dblclick',e=>{if(inFight())e.preventDefault()},{passive:false})}

/* ===== Update 143: Edleres Menü-Design (Glas, Gold-Akzente, schwebende Leiste) ===== */
(function(){const st=document.createElement('style');st.textContent=`
body.lux143::before{background:radial-gradient(70% 45% at 12% 0%,rgba(64,150,255,.22),transparent 70%),radial-gradient(55% 40% at 98% 18%,rgba(150,90,255,.17),transparent 70%),radial-gradient(70% 35% at 50% 108%,rgba(255,190,90,.12),transparent 70%),linear-gradient(180deg,#070b19 0%,#0a1126 48%,#05080f 100%)!important}
body.lux143{padding-bottom:104px}
body.lux143 header{padding:10px 14px 10px!important;background:linear-gradient(180deg,rgba(8,13,30,.94),rgba(9,15,34,.84))!important;border-bottom:0!important;box-shadow:0 10px 30px rgba(0,0,0,.45)!important}
body.lux143 header::after{content:'';position:absolute;left:0;right:0;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(242,184,75,.6),rgba(127,230,255,.5),transparent)}
body.lux143 header .top{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px 10px}
body.lux143 header h1{grid-column:1;grid-row:1;margin:0;font-size:22px;font-weight:900;letter-spacing:.14em;line-height:1.1;background:linear-gradient(180deg,#ffffff,#d6ecff 55%,#8fc6ff);-webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none!important;filter:drop-shadow(0 0 10px rgba(127,200,255,.35))}
body.lux143 header h1 b{background:linear-gradient(180deg,#fff5d2,#f5c35a 55%,#c98a2a);-webkit-background-clip:text;background-clip:text;color:transparent!important;text-shadow:none!important;animation:none!important}
body.lux143 header .snd{grid-column:2;grid-row:1;display:flex;gap:6px;margin:0}
body.lux143 header .snd button{width:34px;height:34px;min-height:34px;padding:0;border-radius:50%;font-size:15px;line-height:1;background:linear-gradient(180deg,rgba(44,60,104,.92),rgba(16,24,48,.92))!important;border:1px solid rgba(170,205,255,.24)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 3px 8px rgba(0,0,0,.35)!important}
body.lux143 #bmu,body.lux143 #bfx{font-size:0!important}
body.lux143 #bmu::before{content:'🎵';font-size:15px}body.lux143 #bfx::before{content:'🔊';font-size:15px}body.lux143 #bfx.off::before{content:'🔇'}body.lux143 #bmu.off{opacity:.45}
body.lux143 #who{grid-column:1/-1;grid-row:2;padding-right:78px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;color:#cfe0ff;min-width:0}
body.lux143 #who .wn{font-weight:900;color:#fff;letter-spacing:.02em;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
body.lux143 #who .wl,body.lux143 #who .wk{padding:1px 8px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(170,205,255,.18);font-weight:700;font-size:12px;white-space:nowrap}
body.lux143 #who .wk b{color:#ffd58a}
body.lux143 #who .wr{min-width:24px;height:22px;padding:0 6px;border-radius:7px;display:inline-grid;place-items:center;font-weight:900;font-size:12px;color:#140c02;box-shadow:0 0 12px rgba(242,184,75,.45),inset 0 1px 0 rgba(255,255,255,.7)}
body.lux143 #onl{position:absolute;right:0;bottom:1px;font-size:11px;font-weight:700;padding:2px 8px!important;border-radius:10px!important;background:rgba(110,240,176,.08)!important;border:1px solid rgba(110,240,176,.3)!important;color:#6ef0b0;box-shadow:none!important}
body.lux143 #onl.off{color:#ff8a96;background:rgba(255,107,120,.08)!important;border-color:rgba(255,107,120,.3)!important}
body.lux143 header .res{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:8px}
body.lux143 header .res>span:not(#onl){display:grid!important;grid-template-columns:auto minmax(0,1fr);column-gap:7px;align-items:center;padding:5px 8px!important;border-radius:12px!important;min-width:0;background:linear-gradient(180deg,rgba(32,46,84,.78),rgba(12,18,38,.84))!important;border:1px solid rgba(170,205,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)!important}
body.lux143 header .res>span i{grid-row:1/3}
body.lux143 header .res>span b{font-size:14px;line-height:1.15;font-weight:800;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.lux143 header .res>span small{font-size:9.5px;line-height:1.1;color:#8ea6c8;text-transform:uppercase;letter-spacing:.08em;font-weight:700}
body.lux143 #r-gold{color:#ffd27a}body.lux143 #r-mana{color:#d9c4ff}
body.lux143 .ch140{background:linear-gradient(180deg,rgba(7,11,25,.97) 72%,transparent)!important;gap:7px;padding:8px 2px 10px}
body.lux143 .ch140 button{min-height:36px;border-radius:12px!important;background:linear-gradient(180deg,rgba(36,50,90,.82),rgba(14,20,42,.88))!important;border:1px solid rgba(170,205,255,.18)!important;color:#c9d8f2;font-size:13.5px;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)!important}
body.lux143 .ch140,body.lux143 .gs96{-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}
body.lux143 .gs96 button,body.lux143 .subnav button{border-radius:14px!important;background:linear-gradient(180deg,rgba(36,50,90,.82),rgba(14,20,42,.88))!important;border:1px solid rgba(170,205,255,.18)!important;color:#c9d8f2!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)!important}
body.lux143 .gs96 button.on,body.lux143 .subnav button.on{background:linear-gradient(180deg,#fff0c2,#f5c35a 58%,#d4952f)!important;color:#1a1003!important;border-color:#ffe3a3!important;box-shadow:0 0 16px rgba(242,184,75,.42),inset 0 1px 0 rgba(255,255,255,.75)!important}
body.lux143 .gs96 button.on small{color:#4a3208!important;opacity:.9}
body.lux143 .ch140 button.on{background:linear-gradient(180deg,#fff0c2,#f5c35a 58%,#d4952f)!important;color:#1a1003!important;border-color:#ffe3a3!important;box-shadow:0 0 16px rgba(242,184,75,.42),inset 0 1px 0 rgba(255,255,255,.75)!important}
body.lux143 main#view>h2{font-size:18px;font-weight:900;letter-spacing:.18em;color:transparent;background:linear-gradient(180deg,#ffffff,#ffe2a6);-webkit-background-clip:text;background-clip:text;text-shadow:none;margin:22px 0 6px}
body.lux143 main#view>h2::before{background:linear-gradient(135deg,#fff1c4,#f2b84b);box-shadow:0 0 12px rgba(242,184,75,.85)}
body.lux143 main#view>h2::after{background:linear-gradient(90deg,rgba(242,184,75,.75),rgba(127,230,255,.25) 55%,transparent)}
body.lux143 main .card{border-radius:18px!important;border:1px solid rgba(150,190,255,.17)!important;background:linear-gradient(165deg,rgba(28,42,82,.74),rgba(11,17,38,.88) 58%,rgba(8,12,28,.92))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 14px 30px rgba(0,0,0,.42)!important}
body.lux143 main .card::before{inset:0 22px auto 22px!important;height:1px!important;border-radius:0!important;background:linear-gradient(90deg,transparent,rgba(242,184,75,.7),rgba(127,230,255,.55),transparent)!important;opacity:.9!important}
body.lux143 main .card h3{font-weight:800;letter-spacing:.015em;color:#f4f8ff}
body.lux143 main .card .mut,body.lux143 main p.mut{color:#93a8c9}
body.lux143 main .sysq{border:1px solid rgba(242,184,75,.55)!important;box-shadow:0 0 26px rgba(242,184,75,.16),inset 0 0 30px rgba(242,184,75,.05),0 14px 30px rgba(0,0,0,.42)!important}
body.lux143 main button:not([class]):not([style]){border-radius:12px;background:linear-gradient(180deg,rgba(46,64,112,.92),rgba(20,30,60,.94));border-color:rgba(170,205,255,.26);box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 3px 10px rgba(0,0,0,.35)}
body.lux143 main button.pri{border-radius:12px;position:relative;overflow:hidden;background:linear-gradient(180deg,#d2f8ff,#66d6ff 50%,#2c9de8)!important;box-shadow:0 0 18px rgba(92,214,255,.45),inset 0 1px 0 rgba(255,255,255,.8),0 4px 12px rgba(0,0,0,.35)!important}
body.lux143 main button.pri::after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:38%;pointer-events:none;background:linear-gradient(100deg,transparent,rgba(255,255,255,.6),transparent);transform:skewX(-20deg);animation:shine143 3.6s ease-in-out infinite}
@keyframes shine143{0%,72%{left:-60%}100%{left:135%}}
body.lux143 main .bar{border-radius:8px;background:rgba(255,255,255,.07)}
body.lux143:not(.th) nav{left:10px!important;right:10px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;padding:6px 4px!important;border-radius:22px}
body.lux143 nav{grid-template-columns:repeat(6,minmax(0,1fr))!important;background:linear-gradient(180deg,rgba(26,36,70,.9),rgba(10,15,32,.95))!important;border:1px solid rgba(170,205,255,.2)!important;box-shadow:0 14px 36px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1)!important;backdrop-filter:blur(16px) saturate(1.4)}
body.lux143 nav button{color:#8396b9;font-weight:700;font-size:10px;letter-spacing:.02em;border-radius:16px;min-height:50px}
body.lux143 nav button.on{color:#ffd98a!important;text-shadow:0 0 10px rgba(242,184,75,.55)!important}
body.lux143 nav button.on::before{inset:2px 6px!important;top:2px!important;height:auto!important;border-radius:15px!important;background:radial-gradient(90% 100% at 50% 0%,rgba(242,184,75,.30),rgba(242,184,75,.06) 70%,transparent)!important;box-shadow:inset 0 0 0 1px rgba(242,184,75,.38)!important}
body.lux143 nav button.on svg{filter:drop-shadow(0 0 7px rgba(242,184,75,.85))!important}
`;document.head.appendChild(st)})();
const RC143={E:['#d9dee8','#9aa4b5'],D:['#b9f5c8','#4fc77a'],C:['#bfe9ff','#4aa8ff'],B:['#e2ccff','#9b6bff'],A:['#ffe1b0','#ff9b3d'],S:['#fff1c4','#f2b84b'],'S+':['#fff1c4','#f2b84b'],SS:['#ffd0d6','#ff4d6a'],SSS:['#ffd0d6','#ff2440']};
function lux143(){try{document.body.classList.add('lux143');const top=document.querySelector('header .top'),snd=document.querySelector('header .snd'),onl=$('onl');
 if(top&&snd&&snd.parentElement!==top)top.appendChild(snd);if(top&&onl&&onl.parentElement!==top)top.appendChild(onl);
 document.querySelectorAll('header .res>span:not(#onl)').forEach(sp=>{if(sp.querySelector('small'))return;[...sp.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim()){const s=document.createElement('small');s.textContent=n.textContent.trim();n.replaceWith(s)}})});
 const w=$('who');if(w&&!w.querySelector('.wn')){const m=w.textContent.match(/^(.*?) · Lv (\d+) · Rang (\S+) · KK (.+)$/);
  if(m){const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),rc=RC143[m[3]]||['#fff1c4','#f2b84b'];
   w.innerHTML=`<span class="wn">${e(m[1])}</span><span class="wl">Lv ${e(m[2])}</span><span class="wr" style="background:linear-gradient(180deg,${rc[0]},${rc[1]})">${e(m[3])}</span><span class="wk">KK <b>${e(m[4])}</b></span>`}}}catch(x){}}
{const o=render;render=function(){const r=o.apply(this,arguments);lux143();try{const c=$('ch140'),b=c&&c.querySelector('button.on');if(b&&c.scrollWidth>c.clientWidth)c.scrollLeft=Math.max(0,b.offsetLeft-(c.clientWidth-b.offsetWidth)/2)}catch(e){}return r}}
setTimeout(lux143,0);


/* ===== Update 144: Shop in der Leiste – Waffen, Rüstung, Mäntel, Auren, Augen, Tränke für Gold ===== */
NAV140.push(['shop','Shop','M5 8h14l-1.2 12H6.2zM9 8V6a3 3 0 0 1 6 0v2','nt140:shop']);
const RAR143={c:['Gewöhnlich','#9fb3c8'],r:['Selten','#5cd6ff'],e:['Episch','#b48cff'],l:['Legendär','#ffd166'],m:['Mythisch','#ff4fd8']};
/* Aussehen der Waffen in 3D und im Shop: k = d (Dolch), s (Schwert), g (Grossschwert); b = Klinge, e = Schneide/Leuchten, g = Parierstange */
const WL143={messer:{k:'d',b:'#8a8076',e:'#c9bfae',g:'#4a3a2a'},dolch:{k:'d',b:'#cfefff',e:'#7fe6ff',g:'#2a4a6a'},kurz:{k:'s',b:'#bfe6ff',e:'#5cd6ff',g:'#2a3a5a',l:.82},
 wolf:{k:'s',b:'#efe7da',e:'#ff5a5a',g:'#5a2a2a'},atem:{k:'d',b:'#ffffff',e:'#bff4ff',g:'#8fd8ff'},urteil:{k:'g',b:'#ffe7a0',e:'#fff6d0',g:'#c99a2a'}};
const RG143={messer:'c',dolch:'c',kurz:'r',wolf:'r',atem:'e',urteil:'l',jacke:'c',weste:'r',panzer:'r',mantel:'e'};
/* Ränge im Spiel: 0 E · 1 D · 2 C · 3 B · 4 A · 5 S · 6 SS · 7 SSS */
[['s_stahl','Stahlschwert',70,900,0,'c',{k:'s',b:'#d4dce6',e:'#ffffff',g:'#5a6470'}],
 ['d_schatten','Schattendolch',300,8000,1,'r',{k:'d',b:'#2a2440',e:'#9a6bff',g:'#1a1430'}],
 ['s_mond','Mondklinge',700,40000,2,'r',{k:'s',b:'#e6eeff',e:'#9fc8ff',g:'#3a4a7a'}],
 ['d_gift','Giftzahn',1300,180000,3,'e',{k:'d',b:'#20402a',e:'#6aff7a',g:'#0f2a18'}],
 ['s_flamme','Flammenzunge',2200,500000,4,'e',{k:'s',b:'#ffb070',e:'#ff4a1a',g:'#5a1a0a'}],
 ['s_donner','Donnerklinge',3500,1200000,5,'e',{k:'s',b:'#fff6c0',e:'#ffe14d',g:'#4a3a0a'}],
 ['d_drache','Drachenzahn-Dolch',5000,3000000,6,'l',{k:'d',b:'#f4f4f4',e:'#ff3b4e',g:'#3a0a14'}],
 ['g_himmel','Himmelsspalter',7000,7000000,6,'l',{k:'g',b:'#ffe7a0',e:'#fff3c4',g:'#b8862a'}],
 ['g_leere','Klinge der Leere',12000,40000000,7,'m',{k:'g',b:'#140c26',e:'#b48cff',g:'#2a1450'}],
 ['g_welt','Weltenspalter',20000,150000000,7,'m',{k:'g',b:'#d8f6ff',e:'#7fe6ff',g:'#1a3a6a'}]].forEach(([id,n,kk,pr,r,rar,lk])=>{if(!GEAR[id])GEAR[id]={t:'w',n,kk,pr,r};WL143[id]=lk;RG143[id]=rar});
[['a_drache','Drachenschuppen-Rüstung',2500,4000,1500000,5,'e'],['a_monarch','Rüstung des Frostmonarchen',8000,12000,25000000,7,'l']].forEach(([id,n,kk,hp,pr,r,rar])=>{if(!GEAR[id])GEAR[id]={t:'a',n,kk,hp,pr,r};RG143[id]=rar});
/* neue Mäntel, Schals und Auren (kommen auch als seltene Beute vor) */
[{id:'m_schnee',t:'coat',n:'Schneeweisser Mantel',r:'c',h:'#d8e0ea',l:'#ffffff'},{id:'m_mitternacht',t:'coat',n:'Mitternachtsmantel',r:'r',h:'#0a0f24',l:'#4a7bff'},
 {id:'m_rubin',t:'coat',n:'Rubinmantel',r:'e',h:'#5a0a1a',l:'#ff2a4a'},{id:'m_nordlicht',t:'coat',n:'Nordlicht-Mantel',r:'l',h:'#0a2a2a',l:'#4dffd2'},
 {id:'s_mitternacht',t:'scarf',n:'Mitternachtsschal',r:'r',s:['#6a8cff','#141a44']},
 {id:'a_blitz',t:'aura',n:'Blitzaura',r:'e',c:'#bff4ff',k:'spark'},{id:'a_blut',t:'aura',n:'Blutaura',r:'l',c:'#ff2440',k:'flame'}].forEach(o=>{if(!OUTM44[o.id]){OUT44.push(o);OUTM44[o.id]=o}});
const OPR143={c:6000,r:60000,e:600000,l:6000000};
/* Augenfarben (episch und legendär leuchten) */
const EYE143=[{id:'e_eis',n:'Eisblau',c:'#7fe6ff',r:'c'},{id:'e_smaragd',n:'Smaragdgrün',c:'#3dff8a',r:'c'},{id:'e_bernstein',n:'Bernstein',c:'#ffb347',r:'r'},{id:'e_rubin',n:'Rubinrot',c:'#ff2a4a',r:'r'},
 {id:'e_blitz',n:'Blitzweiss',c:'#e8fbff',r:'e',g:1},{id:'e_violett',n:'Monarchen-Violett',c:'#a64dff',r:'e',g:1},{id:'e_gold',n:'Göttliches Gold',c:'#ffd166',r:'l',g:1},{id:'e_frost',n:'Frostmonarch',c:'#5cd6ff',r:'l',g:1}];
const EYEM143=Object.fromEntries(EYE143.map(o=>[o.id,o])),EPR143={c:3000,r:25000,e:300000,l:3000000};
const eyes143=()=>{if(!S.eyes143||typeof S.eyes143!=='object')S.eyes143={own:[],on:null};if(!Array.isArray(S.eyes143.own))S.eyes143.own=[];return S.eyes143};
/* Vorschaubilder */
function wsvg143(L,id){L=L||{k:'s',b:'#cfd8e2',e:'#fff',g:'#555'};const len=L.k==='d'?44:L.k==='g'?84:70*(L.l||1),wd=L.k==='g'?13:L.k==='d'?8:8,y0=90,u='w'+id;
 return `<svg viewBox="0 0 60 120" class="pv143" style="filter:drop-shadow(0 0 7px ${L.e})"><defs><linearGradient id="${u}" x1="0" x2="1"><stop offset="0" stop-color="${L.b}"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="${L.b}"/></linearGradient></defs>
 <g transform="rotate(35 30 62)"><rect x="27" y="${y0+4}" width="6" height="20" rx="2" fill="#2a1d14"/><rect x="${30-wd*1.4}" y="${y0}" width="${wd*2.8}" height="5" rx="2" fill="${L.g}"/>
 <path d="M${30-wd/2} ${y0}L${30+wd/2} ${y0}L${30+wd/2} ${y0-len+wd}L30 ${y0-len}L${30-wd/2} ${y0-len+wd}Z" fill="url(#${u})" stroke="${L.e}" stroke-width="1.2"/><line x1="30" y1="${y0-2}" x2="30" y2="${y0-len+wd}" stroke="${L.e}" stroke-width="1" opacity=".8"/></g></svg>`}
function csvg143(h,l){return `<svg viewBox="0 0 60 60" class="pv143"><path d="M22 8h16l12 10-6 6-4-3v31H20V21l-4 3-6-6z" fill="${h}" stroke="${l}" stroke-width="2" stroke-linejoin="round"/><path d="M26 8l4 9 4-9" fill="none" stroke="${l}" stroke-width="2"/><line x1="30" y1="17" x2="30" y2="52" stroke="${l}" stroke-width="1.5" opacity=".7"/></svg>`}
function esvg143(c,g){return `<svg viewBox="0 0 60 40" class="pv143" style="${g?`filter:drop-shadow(0 0 8px ${c})`:''}"><path d="M4 20Q30 -4 56 20Q30 44 4 20Z" fill="#f4f7fb" stroke="#1a1f2a" stroke-width="2"/><circle cx="30" cy="20" r="10" fill="${c}"/><circle cx="30" cy="20" r="4.5" fill="#0a0c12"/><circle cx="26.5" cy="16.5" r="2.4" fill="#fff"/></svg>`}
function asvg143(c){return `<svg viewBox="0 0 60 60" class="pv143"><defs><radialGradient id="ag${c.slice(1)}"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".55" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="30" cy="30" r="28" fill="url(#ag${c.slice(1)})"/><path d="M30 14a5 5 0 1 1 0 10a5 5 0 0 1 0-10zM22 46c0-9 4-14 8-14s8 5 8 14z" fill="#0b1224" opacity=".9"/></svg>`}
(function(){const st=document.createElement('style');st.textContent=`
.gold143{display:flex;align-items:center;justify-content:space-between;gap:10px}.gold143 b{font-size:26px;font-weight:900;color:#ffd27a;text-shadow:0 0 14px rgba(242,184,75,.5)}
.sg143{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:10px 0 14px}
.st143{position:relative;display:flex;flex-direction:column;gap:4px;border-radius:16px;padding:8px 10px 10px;background:linear-gradient(165deg,rgba(30,44,84,.8),rgba(10,16,36,.92));border:1px solid var(--rc);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 10px 24px rgba(0,0,0,.4);overflow:hidden}
.st143.on{box-shadow:0 0 0 1.5px var(--rc),0 0 22px color-mix(in srgb,var(--rc) 45%,transparent),inset 0 1px 0 rgba(255,255,255,.1)}
.st143 .pvw{height:88px;display:grid;place-items:center;border-radius:12px;background:radial-gradient(60% 70% at 50% 55%,var(--rg),transparent 75%)}
.st143 .pv143{height:84px;width:auto;max-width:100%}
.st143 .rr{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--rc)}
.st143 .nm{font-weight:800;font-size:14px;line-height:1.2;color:#f4f8ff;min-height:34px}
.st143 .sv{font-size:12px;color:#9fd0ff;font-weight:700;min-height:16px}
.st143 .pr{font-size:13px;font-weight:800;color:#ffd27a}.st143 .pr.no{color:#ff8a96}
.st143 button{min-height:38px;padding:4px 8px;font-size:13px;margin-top:2px}
.st143 .eqd{text-align:center;font-weight:800;color:#6ef0b0;font-size:13px;padding:9px 0 8px}
.st143 .lk{position:absolute;top:8px;right:8px;font-size:10px;font-weight:800;padding:2px 7px;border-radius:8px;background:rgba(0,0,0,.45);color:#c9d8f2}
`;document.head.appendChild(st)})();
const rk143=r=>(RANKS[r]||RANKS[RANKS.length-1]).n;
function tile143(o){const R=RAR143[o.rar]||RAR143.c,af=S.res.gold>=o.pr;
 const btn=o.eq?`<div class="eqd">✓ Ausgerüstet</div>${o.off?`<button data-a="${o.off}">Ablegen</button>`:''}`:o.own?`<button data-a="${o.wear}">Ausrüsten</button>`:
  `<button class="pri" data-a="${o.buy}" data-cost='{"gold":${o.pr}}' data-lock="${o.lock?1:0}">${o.lock?'🔒 ab Rang '+rk143(o.r):'Kaufen'}</button>`;
 return `<div class="st143 ${o.eq?'on':''}" style="--rc:${R[1]};--rg:${R[1]}33">${o.lock&&!o.own?`<span class="lk">🔒 Rang ${rk143(o.r)}</span>`:''}<div class="pvw">${o.pv}</div><span class="rr">${R[0]}</span><div class="nm">${escH(o.n)}</div><div class="sv">${o.sv||'&nbsp;'}</div>
  ${o.own?'':`<div class="pr ${af?'':'no'}">🪙 ${fmt(o.pr)} Gold</div>`}${btn}</div>`}
function vShop143(){const c=S.c143||'waffen',W=wear44(),E=eyes143();
 const ch=chips140([['waffen','⚔️ Waffen','sh143:waffen'],['ruestung','🛡️ Rüstung','sh143:ruestung'],['mantel','🧥 Mäntel','sh143:mantel'],['aura','✨ Auren','sh143:aura'],['augen','👁️ Augen','sh143:augen'],['traenke','🧪 Tränke','sh143:traenke']],c);
 let h=`<h2>Shop</h2>${ch}<div class="card sysq"><div class="gold143"><span>Dein Gold</span><b>🪙 ${fmt(S.res.gold)}</b></div><p class="mut" style="margin:4px 0 0">Gold bekommst du für jeden Sieg in Gates, Dungeons, im Turm und in der Arena.</p></div>`;
 const gear=t=>Object.entries(GEAR).filter(([k,g])=>g.t===t&&(S.own.includes(k)||(!g.ns&&g.pr>0&&!(g.r>=RANKS.length)))).sort((a,b)=>a[1].pr-b[1].pr).map(([k,g])=>{const own=S.own.includes(k);
  return tile143({n:g.n,rar:RG143[k]||'c',pr:g.pr,r:g.r,lock:S.rank<g.r,own,eq:S.eq[t]===k,buy:'shb143:g:'+k,wear:'eq:'+k,pv:t==='w'?wsvg143(WL143[k],k):`<div style="font-size:54px;filter:drop-shadow(0 0 10px ${(RAR143[RG143[k]||'c']||RAR143.c)[1]})">🛡️</div>`,
   sv:`+${fmt(fgKK(k))} KK${g.hp?' · +'+fmt(Math.round(g.hp*(1+.1*fgL(k))))+' HP':''}`})}).join('');
 const outs=t=>OUT44.filter(o=>o.t===t&&(!o.ns||W.own.includes(o.id))).map(o=>{const own=W.own.includes(o.id);
  return tile143({n:o.n,rar:o.r,pr:OPR143[o.r]||6000,r:0,own,eq:W[t]===o.id,buy:'shb143:o:'+o.id,wear:`wear44:${t}:${o.id}`,off:`wear44:${t}:`,
   pv:t==='coat'?csvg143(o.h,o.l):t==='scarf'?`<svg viewBox="0 0 60 60" class="pv143"><path d="M14 14q16 10 32 0l-2 10q-14 8-28 0zM30 22l-6 30 8-2 2-26" fill="${o.s[0]}" stroke="${o.s[1]}" stroke-width="2.5" stroke-linejoin="round"/></svg>`:asvg143(o.c),
   sv:o.id==='a_blitz'?'Blitze zucken über deinen Körper':o.id==='a_champ'?'Goldene Blitze · Turnier-Sieger':t==='aura'?'Leuchtet im Kampf um dich':t==='coat'?'Färbt deinen Mantel':'Im Porträt sichtbar'})}).join('');
 if(c==='waffen')h+=`<div class="sg143">${gear('w')}</div><p class="mut">Waffen erhöhen deine Kampfkraft und ändern das Schwert deiner 3D-Figur. Dolche sind kurz, Grossschwerter breit und lang.</p>`;
 else if(c==='ruestung')h+=`<div class="sg143">${gear('a')}</div><p class="mut">Rüstungen geben Kampfkraft und mehr HP.</p>`;
 else if(c==='mantel')h+=`<h3 style="margin:14px 0 0">Mäntel</h3><div class="sg143">${outs('coat')}</div><h3 style="margin:14px 0 0">Schals</h3><div class="sg143">${outs('scarf')}</div>`;
 else if(c==='aura')h+=`<div class="sg143">${outs('aura')}</div><p class="mut">Auren leuchten im Kampf um deine Figur.</p>`;
 else if(c==='augen')h+=`<div class="sg143">${EYE143.map(o=>{const own=E.own.includes(o.id);return tile143({n:o.n,rar:o.r,pr:EPR143[o.r],r:0,own,eq:E.on===o.id,buy:'shb143:e:'+o.id,wear:'eye143:'+o.id,off:'eye143:',pv:esvg143(o.c,o.g),sv:o.g?'Leuchtende Augen':'Augenfarbe'})}).join('')}</div>`;
 else h+=['Tränke','Schriftrollen und Elixiere','Kisten','Schlüssel','Siegel'].map(cat=>`<div class="card"><h3>${cat}</h3>${Object.entries(ITEMS).filter(([k,o])=>o.c===cat).map(([k,o])=>{const full=o.max&&S.inv[k]>=o.max;
  return `<div class="it"><div><b>${o.n}</b> <span class="mut">×${S.inv[k]||0}</span><p class="mut">${o.d} · 🪙 ${fmt(o.pr)}${o.r?' · ab Rang '+RANKS[o.r].n:''}</p></div><button class="pri" data-a="buy:${k}" data-cost='{"gold":${o.pr}}' data-lock="${S.rank<o.r||full?1:0}">${full?'Im Besitz':'Kaufen'}</button></div>`}).join('')}</div>`).join('');
 return h}
{const o=vInv;vInv=function(){if(S.tab==='inv'&&S.shp143)return vShop143();return o.apply(this,arguments)}}
{const o=act;act=function(a,x,y){
 if(a==='nt140'&&x==='shop'){S.tab='inv';S.shp143=1;render();try{scrollTo(0,0)}catch(e){}return}
 if(a==='tab'||a==='nt140'||a==='ch140'||a==='sub')S.shp143=0;
 if(a==='sh143'){S.c143=x;render();try{scrollTo(0,0)}catch(e){}return}
 if(a==='shb143'){const no=()=>{toast('Nicht genug Gold');sfx('click')};
  if(x==='g'){const g=GEAR[y];if(!g||g.ns||S.own.includes(y))return;if(S.rank<g.r)return toast('Erst ab Rang '+rk143(g.r));if(S.res.gold<g.pr)return no();S.res.gold-=g.pr;S.own.push(y);S.eq[g.t]=y;toast(g.n+' gekauft und ausgerüstet')}
  else if(x==='o'){const O=OUTM44[y],W=wear44(),pr=O&&OPR143[O.r];if(!O||W.own.includes(y))return;if(S.res.gold<pr)return no();S.res.gold-=pr;W.own.push(y);W[O.t]=y;try{outSync44()}catch(e){}toast(O.n+' gekauft und angezogen')}
  else if(x==='e'){const O=EYEM143[y],E=eyes143(),pr=O&&EPR143[O.r];if(!O||E.own.includes(y))return;if(S.res.gold<pr)return no();S.res.gold-=pr;E.own.push(y);E.on=y;toast('Augenfarbe '+O.n+' gekauft')}
  else return;try{sfx('coin')}catch(e){}save();render();return}
 if(a==='eye143'){const E=eyes143();if(x&&!E.own.includes(x))return;E.on=x||null;save();render();return}
 return o(a,x,y)}}

/* ---------- 3D: Waffe, Augen, Mantel und Aura an der eigenen Figur ---------- */
function wpn143(vr){const id=(S&&S.eq&&S.eq.w)||'messer';if(!vr||!vr.sw||vr.__w143===id)return;vr.__w143=id;const L=WL143[id]||{k:'s',b:'#e0f0ff',e:'#5cc8ff',g:'#2a3a5a'};
 const ch=vr.sw.children;if(ch.length<4)return;const [bl,ed,gd,hd]=ch,sy=L.k==='d'?.5:L.k==='g'?1.22:(L.l||1),sx=L.k==='g'?1.8:L.k==='d'?1.15:1,H=.78*sy;
 bl.scale.set(sx,sy,1);bl.position.y=.105+H/2;ed.scale.set(1,sy,1);ed.position.set(.024*sx,.105+H/2+.01,0);gd.scale.set(L.k==='g'?1.35:L.k==='d'?.75:1,1,1);
 try{bl.material.color.set(L.b);ed.material.color.set(L.e);gd.material.color.set(L.g)}catch(e){}}
function eye143(vr){const E=S&&S.eyes143,O=E&&EYEM143[E.on];const k=O?O.id:'';if(!vr||!vr.vrm||vr.__e143===k)return;vr.__e143=k;if(!O||!O.g)return;
 try{vr.vrm.scene.traverse(n=>{if(!n.isMesh)return;(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(/EYEIRIS/i.test(m.name||'')&&m.emissive){m.emissive.set(O.c);if('emissiveIntensity' in m)m.emissiveIntensity=.85;m.needsUpdate=true}})})}catch(e){}}
setInterval(()=>{const o=window.GF_POSE;if(!o||o.__h144)return;const w=function(gt,kt){const r=o.apply(this,arguments);try{const G3=window.GF_3D;if(G3&&G3.l&&kt===G3.l[0]&&kt.__vrm&&!window.SP90LK&&!(dzOn142()&&window.FLIP104>Date.now())){wpn143(kt.__vrm);eye143(kt.__vrm)}}catch(e){}return r};mk144(w,o);w.__h144=1;window.GF_POSE=w},300);
/* Augen und gekaufte Mäntel auch auf die 3D-Figur übertragen */
setInterval(()=>{const fr=window.frost;if(!fr||!fr.begin||fr.begin.__h144)return;const o=fr.begin;const w=function(){const r=o.apply(this,arguments);try{if(!window.SP90LK&&S){const E=S.eyes143,O=E&&EYEM143[E.on],W=wear44(),co=OUTM44[W&&W.coat];
  if(O||co){const R=window.GF_VRMRAW=window.GF_VRMRAW||[];const b=Object.assign({hg:1,wd:1,sex:S.look&&S.look.sex},R[0]||{});if(!b.vrmc){b.hair=null;b.coat=null;b.eye=null}b.vrmc=true;if(O)b.eye=hex44(O.c);if(co)b.coat=hex44(co.h);R[0]=b}}}catch(e){}return r};w.__h144=1;fr.begin=w},300);
/* Aura als weiches Leuchten in 3D */
const AU143={G:null,m:null};let TXA143=null;
function aur143(){const G3=window.GF_3D,T=window.GFVRM&&window.GFVRM.THREE;if(!G3||!T||!G3.scene||!S||!F||dzOn142())return;const W=wear44(),A=OUTM44[W&&W.aura];
 if(AU143.G!==G3){AU143.G=G3;AU143.m=null}if(!A){if(AU143.m)AU143.m.grp.visible=false;return}const H=G3.l&&G3.l[0];if(!H||!H.root)return;
 if(!AU143.m){if(!TXA143){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);TXA143=new T.CanvasTexture(c)}
  const mat=()=>new T.MeshBasicMaterial({map:TXA143,color:A.c,transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),grp=new T.Group(),body=new T.Mesh(new T.PlaneGeometry(1.5,2.5),mat()),ring=new T.Mesh(new T.PlaneGeometry(1.9,1.9),mat());
  ring.rotation.x=-Math.PI/2;ring.position.y=.03;body.position.y=1.05;[body,ring].forEach(x=>{x.renderOrder=3;x.frustumCulled=false;grp.add(x)});G3.scene.add(grp);AU143.m={grp,body,ring,id:null}}
 const M=AU143.m,t=performance.now()/1000,s=Math.abs(H.root.scale.y)||1;if(M.id!==A.id){M.id=A.id;M.body.material.color.set(A.c);M.ring.material.color.set(A.c)}M.grp.visible=true;
 M.grp.position.set(H.root.position.x,0,H.root.position.z-.05);M.grp.scale.setScalar(s);const cp=G3.cam.position;M.body.rotation.y=Math.atan2(cp.x-M.grp.position.x,cp.z-M.grp.position.z);
 const p=.5+.5*Math.sin(t*2.4);M.body.material.opacity=.32+.18*p;M.body.scale.set(1+.05*p,1+.04*p,1);M.ring.material.opacity=.35+.2*p;M.ring.scale.setScalar(1+.08*p)}
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||!o||o.__a144)return;const w=function(){if(o)o();try{aur143()}catch(e){}};mk144(w,o);w.__a144=1;window.GF_PRER=w},300);

/* ===== Update 145: Neue Versionen automatisch laden (ohne Nachfrage) =====
   Beim Öffnen/Zurückkehren in die App wird geprüft; ist eine neue Version da, wird gespeichert und sofort neu geladen.
   Im Kampf oder Duell wird bis nach dem Kampf gewartet. Kein Endlos-Neuladen, falls das Handy noch die alte Datei liefert. */
let UPD145=null;
async function upd145(){if(UPD145)return;try{const r=await fetch('Gatefrost7.html?u='+Date.now(),{cache:'no-store'});if(!r.ok)return;const t=await r.text(),m=/const GF_VER=(\d+);/.exec(t);if(!m||+m[1]<=GF_VER)return;
 const v=+m[1];let tried=0;try{tried=+sessionStorage.getItem('gfUpd145')||0}catch(e){}if(tried>=v)return;UPD145={v};go145()}catch(e){}}
function go145(){const P=UPD145;if(!P||P.go)return;if(F||dzOn142()||document.querySelector('input:focus,textarea:focus')){setTimeout(go145,1500);return}
 P.go=1;try{sessionStorage.setItem('gfUpd145',String(P.v))}catch(e){}try{save()}catch(e){}try{toast('Neue Version wird geladen …')}catch(e){}setTimeout(()=>location.replace(location.pathname+'?v='+P.v),350)}
UPD32=true;updCheck32=upd145;setTimeout(upd145,2500);

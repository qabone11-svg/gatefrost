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
function nt140(){if(S.tab==='home')return 'home';if(S.tab==='gates')return isAr140()?'arena':'kampf';if(S.tab==='hunter')return 'gilde';return 'held'}
function nav140(){const n=$('nav');if(!n)return;const cur=nt140(),D=(typeof DOT2!=='undefined'&&DOT2)||{};let arDot=false;try{arDot=Array.isArray(LV90)&&LV90.length>0}catch(e){}
 const dot={held:D.ayo||D.skills||D.quest,gilde:D.hunter,arena:arDot};
 n.innerHTML=NAV140.map(([k,t,d,a])=>`<button class="${cur===k?'on':''}" data-a="${a}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>${t}${dot[k]?' •':''}</button>`).join('')}

/* ---------- 2) Unterseiten (Chips oben) ---------- */
function held140(){if(S.tab==='inv')return 'items';if(S.tab==='shadow')return 'schatten';if(S.sub==='skills')return 'skills';if(S.sub==='quest')return 'quest';return S.c140a||'status'}
function chips140(list,cur){return `<div class="ch140" id="ch140">${list.map(([k,t,a,d])=>`<button class="${cur===k?'on':''}" data-a="${a}">${t}${d?'<span class="dot"></span>':''}</button>`).join('')}</div>`}
function tag140(){const v=$('view');if(!v)return;v.removeAttribute('data-c140');v.removeAttribute('data-ar140');const old=$('ch140');if(old)old.remove();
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
 const f0=F,T=F.charge?1350:1000;F.tele140={t0:performance.now(),T,heavy:!!F.charge};warn140(true,!!F.charge);try{sfx('alarm')}catch(e){}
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
let KM140=null;
function cam140(G3){const T=window.GFVRM&&window.GFVRM.THREE;if(!T||!G3||!G3.cam)return;const box=r=>{const b=new T.Box3();r.updateMatrixWorld(true);r.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry&&(o.layers.mask&1)){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});return b};
 let be;try{be=box(G3.l[1].root)}catch(e){return}if(be.isEmpty())return;if(F)F.eTop140=Math.min(be.max.y,6);const asp=Math.max(.8,G3.cam.aspect||1.5),Se0=Math.max(6.22,10.1/asp),top=Math.max(2.1,Math.min(be.max.y,6)),xr=Math.min(be.max.x,6);
 const ls=$('bt')&&$('bt').classList.contains('ls141'),kV=top/.45/Se0,kH=(xr+1.95)/1.78/(.268*asp)/Se0,k=Math.max(ls?1.42:1,Math.min(ls?2:1.7,Math.max(kV,kH,ls?1.42:1))),Se=Se0*k,yt=Math.max(.9,Math.min(.24*Se,top-.2*Se)),x=Math.max(0,(xr-1.95)/2);
 window.GF_CAMK=k;window.GF_CAMY=k>1.001?(ls?Math.max(.9,Math.min(1.25,yt+.15)):yt):0;window.GF_CAMX=x}
/* Querformat: Grösse der Figuren direkt messen und die Kamera nachregeln (Held etwa ein Drittel der Bildhöhe) */
let V140=null;
function camFb140(G3){const T=window.GFVRM&&window.GFVRM.THREE;if(!T||!G3.cam)return;const cam=G3.cam,H=G3.l[0].root,E=G3.l[1].root;cam.updateMatrixWorld();V140=V140||new T.Vector3();
 V140.set(H.position.x,0,0).project(cam);const b=V140.y;V140.set(H.position.x,1.9,0).project(cam);const f=(V140.y-b)/2;if(!(f>.01)||!isFinite(f))return;
 const k=window.GF_CAMK||1;let kn=k*f/.31;if(F&&F.eTop140){V140.set(E.position.x,F.eTop140,0).project(cam);if(V140.y>.7)kn=Math.max(kn,k*(1+(V140.y-.7)*.9))}
 kn=Math.max(1,Math.min(3.2,kn));window.GF_CAMK=k+(kn-k)*.45;window.GF_CAMY=1.05}
function pre140(){const G3=window.GF_3D;if(!G3||!G3.l||!G3.l[0]||!G3.l[1]||!F||(typeof DZ!=='undefined'&&DZ))return;const H=G3.l[0],E=G3.l[1],now=performance.now();
 if(F.cam140!==G3){F.cam140=G3;F.cam140t=now;window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0}
 if(F.cam140t&&now-F.cam140t>120){F.cam140t=0;cam140(G3)}
 if($('bt')&&$('bt').classList.contains('ls141')&&now-(F.fb140||0)>180){F.fb140=now;camFb140(G3)}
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
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||(o&&o.__h140))return;const w=function(){try{pre140()}catch(e){}if(o)o();try{post140()}catch(e){}};w.__h140=1;window.GF_PRER=w},400);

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
 if(!on)return;const W=bt.clientWidth,H=bt.clientHeight,u=Math.min(H/390,W/700,1.3)*.8,acts=$('acts'),L=bt.classList.contains('rot')?26:8;if(!acts)return;
 const P=(b,cx,cy,d)=>{d*=u;const st=b.style;st.setProperty('left',(cx-d/2)+'px','important');st.setProperty('top',(cy-d/2)+'px','important');st.setProperty('width',d+'px','important');st.setProperty('height',d+'px','important')};
 const deco=(b,ic,lb,mp)=>{let s=b.querySelector('.k141.ic');if(!s){b.insertAdjacentHTML('beforeend','<span class="k141 ic"></span><span class="k141 mp"></span><span class="k141 lb"></span>');s=b.querySelector('.k141.ic')}
  if(s.textContent!==ic)s.textContent=ic;const m=b.querySelector('.k141.mp');if(m.textContent!==(mp||''))m.textContent=mp||'';const l=b.querySelector('.k141.lb');if(l.textContent!==(lb||''))l.textContent=lb||''};
 const ax=W-74*u,ay=H-76*u,btns=[...acts.querySelectorAll('button')],sk=btns.filter(b=>b.classList.contains('skb')),ex=[];
 btns.forEach(b=>{const a=b.dataset.a||'';
  if(a==='ba:atk'){P(b,ax,ay,100);deco(b,'⚔️','','')}
  else if(a==='ba:def'){P(b,L+62*u,H-74*u,80);deco(b,'🛡️',F.hold?'Schild AN':'Abwehr','')}
  else if(a==='dg140'){P(b,L+152*u,H-56*u,70);const r=F.dgCd89?Math.ceil((F.dgCd89-Date.now())/1000):0;deco(b,'💨','Ausweichen',r>0?r+' s':'')}
  else if(!b.classList.contains('skb'))ex.push(b)});
 const n=sk.length,ring1=Math.min(n,4);sk.forEach((b,i)=>{const r1=i<ring1,idx=r1?i:i-ring1,cnt=r1?ring1:n-ring1,R=(r1?128:206)*u,a0=r1?180:178,a1=r1?272:274,ang=(cnt<=1?226:a0+(a1-a0)*idx/(cnt-1))*Math.PI/180;
  P(b,ax+Math.cos(ang)*R,ay+Math.sin(ang)*R,62);const k=SKM[b.dataset.sk]||{},nmS=(b.childNodes[0]&&b.childNodes[0].textContent)||k.n||'';deco(b,sym141(nmS),nmS.replace(/\p{Extended_Pictographic}/gu,'').trim(),(k.mp||'')+(k.mp?' MP':''))});
 ex.forEach((b,i)=>{const a=b.dataset.a||'',t=b.textContent.trim();P(b,L+(30+i*66)*u,H-176*u,52);
  deco(b,a==='ba:pot'?'🧪':a==='ba:flee'?'🏃':a==='ba:aura'?'✨':a==='ba:as87'?'👑':sym141(t),a==='ba:pot'?'Trank':a==='ba:flee'?'Flucht':a==='ba:aura'?'Aura':a==='ba:as87'?'Sovereignty':t.slice(0,12),a==='ba:pot'?String(S.inv.hp||0):'')})}
{const o=drawActs;drawActs=function(){o.apply(this,arguments);try{lay141()}catch(e){}}}
{const o=btUpd;btUpd=function(){o.apply(this,arguments);try{if($('bt')&&$('bt').classList.contains('ls141'))lay141()}catch(e){}}}
{const o=fight;fight=function(){const r=o.apply(this,arguments);try{lay141();setTimeout(lay141,60)}catch(e){}return r}}
{const o=endF;endF=function(){window.GF_NOROT=0;const b=$('bt');if(b)b.classList.remove('ls141','rot');const x=$('lsx141');x&&x.remove();return o.apply(this,arguments)}}
{const o=act;act=function(a,x,y){if(a==='ls141'){try{localStorage.setItem('gfLs141',LS141()?'0':'1')}catch(e){}lay141();setTimeout(lay141,80);return}return o(a,x,y)}}
addEventListener('resize',()=>{try{lay141()}catch(e){}});
setInterval(()=>{try{const b=$('bt');if(!F&&b&&b.classList.contains('ls141'))b.classList.remove('ls141','rot');else if(F&&b&&b.classList.contains('ls141'))lay141()}catch(e){}},500);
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

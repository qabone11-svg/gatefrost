
/* ===== Update 170: Live-Duell mit dem neuen Kampfsystem =====
   Bisher war das neue System in der Arena ausdrücklich abgeschaltet (überall „nicht bei DZ“). Jetzt auch im Duell:
   Querformat mit runden Knöpfen, Ausweichen, neue Kamera, Stein-Arena, Zauber-Haltungen und die neue Aura.
   Entfallen: Monarchen-Schlag und die alte Knopf-Liste. */
(function(){const st=document.createElement('style');st.textContent=`
#bt.ls141 #acts [data-a="dzact:atk"] .k141.ic{font-size:32px}
#bt.ls141 #acts [data-a="dzact:atk"]{background:radial-gradient(circle at 35% 30%,#ffe7a6,#f0a030 60%,#a8620c)!important;border:3px solid #ffd98a!important;color:#2a1600!important}
#bt.ls141 #acts [data-a="dzhold"]{background:radial-gradient(circle at 35% 30%,#7ab8ff,#2a64c8 65%,#163a80)!important;border:3px solid #a9d0ff!important;color:#fff!important}
#bt.ls141 #acts [data-a="dzhold"].hold57{background:radial-gradient(circle at 35% 30%,#d8c8ff,#a68bff 60%,#5a3fc0)!important}
#bt.ls141 #acts [data-a="dzdg"]{background:radial-gradient(circle at 35% 30%,#a8ffd0,#2fa36b 65%,#14603c)!important;border:3px solid #b8ffd8!important}
#bt.ls141 #sp90c{font-size:11px;margin-top:2px}
#bt.ls141 #dzmp{margin:2px 0 0!important}
#bt.ls141 .pst:has(#dzmp){padding-top:12px}#bt.ls141 .pst:has(#dzmp) .row{line-height:1.25}`;document.head.appendChild(st)})();
const ms170=id=>typeof isMS146==='function'&&isMS146(id);
let DZ170=null;/* Zustand des laufenden Duells: Kamera, Ausweichen */

/* ---------- 1) Knöpfe: bleiben beim Aktualisieren dieselben (kein verlorener Tipp), alte fallen weg ---------- */
const key170=b=>String(b.dataset.a||'').replace(/^(dzaura):.*/,'$1');
function prep170(a){a.querySelectorAll('[data-a="dzact:skill"],[data-a="dzblitz"],[data-a="dzad"]').forEach(b=>b.remove());
 const h=a.querySelector('[data-a="dzact:heal"]');if(h)h.textContent=h.textContent.replace(/^Heilen/,'🧪 Trank');
 const d=a.querySelector('[data-a="dzhold"]');if(d&&DZ170&&DZ170.srv&&!a.querySelector('[data-a="dzdg"]')){const b=document.createElement('button');b.dataset.a='dzdg';b.innerHTML='💨 Ausweichen<small style="display:block;font-size:10px;opacity:.8">zur Seite</small>';d.after(b)}
 const skr=a.querySelector('.skr');if(skr){const ord=eqd146();[...skr.children].sort((x,y)=>{const f=b=>{const i=ord.indexOf(key170(b).slice(9));return i<0?99:i};return f(x)-f(y)}).forEach(b=>skr.appendChild(b))}
 try{if(typeof prep171==='function')prep171(a)}catch(e){}
 if(DZ&&DZ.r&&DZ.r.status!=='active')a.querySelectorAll('button').forEach(b=>{b.disabled=true})}
function dg170(b){const r=DZ170&&DZ170.cd?DZ170.cd-Date.now():0,s=!!(DZ&&(DZ.hold||DZ.stu>Date.now()||DZ.r.status!=='active'||dzFrozen4(DZ.r,dzSide(DZ.r))));if(b.disabled!==(r>0||s))b.disabled=r>0||s;
 const t=r>0?'💨 '+Math.ceil(r/1000)+' s':'💨 Ausweichen';if(b.firstChild&&b.firstChild.nodeType===3&&b.firstChild.textContent!==t)b.firstChild.textContent=t;const m=b.querySelector('.k141.mp'),q=r>0?Math.ceil(r/1000)+' s':'';if(m&&m.textContent!==q)m.textContent=q}
{const o=dzBars;dzBars=function(){const A=$('acts');if(!DZ||!A)return o.apply(this,arguments);
 const T=document.createElement('div');T.className='acts';T.style.display='none';A.id='acts170';T.id='acts';A.before(T);
 const d0=DZ,lv=typeof live171on==='function'&&live171on(),R=d0.r,an=d0.anim,rq=d0.req;
 try{if(lv){d0.anim=false;d0.req=false;d0.r=hpView171(R)}o.apply(this,arguments);prep170(T)}catch(e){console.warn('dzBars170',e)}
 finally{if(lv){d0.anim=an;d0.req=rq;if(d0.r&&d0.r.__v171)d0.r=R}}
 T.remove();A.id='acts';
 const nb=[...T.querySelectorAll('button')],ob=[...A.querySelectorAll('button')];
 if(nb.length&&nb.length===ob.length&&nb.every((b,i)=>key170(b)===key170(ob[i])))nb.forEach((n,i)=>{const b=ob[i];if(b.dataset.a!==n.dataset.a)b.dataset.a=n.dataset.a;if(b.className!==n.className)b.className=n.className;if(b.disabled!==n.disabled&&key170(b)!=='dzdg')b.disabled=n.disabled;
  if(b.__h170!==n.innerHTML){b.__h170=n.innerHTML;b.innerHTML=n.innerHTML}});
 else{A.replaceChildren(...T.childNodes);A.querySelectorAll('button').forEach(b=>{b.__h170=b.innerHTML})}
 const g=A.querySelector('[data-a="dzdg"]');if(g)dg170(g);
 pst170();try{lay141()}catch(e){}}}
/* HP und MP in einen gemeinsamen Block (wie im normalen Kampf) */
function pst170(){const bb=document.querySelector('#bt .bt-bot');if(!bb||!DZ)return;let p=bb.querySelector('.pst');if(!p){p=document.createElement('div');p.className='pst';bb.prepend(p);[...bb.children].forEach(c=>{if(c!==p&&!['blog','acts'].includes(c.id)&&(c.classList.contains('row')||c.classList.contains('bar')))p.appendChild(c)})}
 const m=$('dzmp');if(m&&m.parentElement!==p){const bar=m.nextElementSibling;p.appendChild(m);if(bar&&bar.classList.contains('mp'))p.appendChild(bar)}}
/* Absolute Sovereignty: der Knopf wird viermal pro Sekunde neu beschriftet – im runden Knopf nur die Sekunden ändern */
{const o=as88upd;as88upd=function(){const b=$('as88b'),bt=$('bt');if(!b||!DZ||!bt||!bt.classList.contains('ls141')||!b.querySelector('.k141'))return o.apply(this,arguments);
 const st=as87st(),n=Date.now(),run=AS88&&AS88.until>n,cd=Math.max(0,st.cd-n),m=b.querySelector('.k141.mp'),t=run?'AKTIV':cd?Math.ceil(cd/1000)+' s':'';if(m&&m.textContent!==t)m.textContent=t;b.classList.toggle('on',!!run);b.disabled=!!run||cd>0||!!(AS88&&AS88.req)}}

/* ---------- 2) Querformat mit runden Knöpfen ---------- */
function layDz170(){const bt=$('bt');if(!bt||bt.hidden||!DZ)return;const on=LS141();window.GF_NOROT=on?1:0;
 const rot=on&&innerHeight>innerWidth;bt.classList.toggle('ls141',on);bt.classList.toggle('rot',rot);
 if(rot){bt.style.width=innerHeight+'px';bt.style.height=innerWidth+'px';bt.style.transform=`translate(${innerWidth}px,0) rotate(90deg)`}else if(bt.style.transform)bt.style.width=bt.style.height=bt.style.transform='';
 let x=$('lsx141');if(!x){x=document.createElement('button');x.id='lsx141';x.dataset.a='ls141';bt.appendChild(x)}
 const tx=on?'↻ Hochformat':'↻ Querformat';if(x.textContent!==tx)x.textContent=tx;const par=on?bt:(bt.querySelector('.bt-top')||bt);if(x.parentElement!==par)par.appendChild(x);
 const acts=$('acts');if(!acts)return;const btns=[...acts.querySelectorAll('button')];
 if(!on){acts.querySelectorAll('.k141').forEach(s=>s.remove());btns.forEach(b=>['left','top','width','height'].forEach(k=>b.style.removeProperty(k)));return}
 const W=bt.clientWidth,H=bt.clientHeight,u=Math.min(H/390,W/700,1.3)*.8,L=rot?26:8;
 const P=(b,cx,cy,d)=>{d*=u;const v={left:cx-d/2,top:cy-d/2,width:d,height:d},k=Object.values(v).map(Math.round).join();if(b.__p170===k&&b.style.left)return;b.__p170=k;for(const q in v)b.style.setProperty(q,v[q]+'px','important')};
 const deco=(b,ic,lb,mp)=>{if(!b.querySelector('.k141.ic'))b.insertAdjacentHTML('beforeend','<span class="k141 ic"></span><span class="k141 mp"></span><span class="k141 lb"></span>');[['ic',ic],['mp',mp||''],['lb',lb||'']].forEach(([c,t])=>{const e=b.querySelector('.k141.'+c);if(e.textContent!==t)e.textContent=t})};
 const ax=W-74*u,ay=H-76*u,sk=btns.filter(b=>b.classList.contains('skb')),ex=[];
 btns.forEach(b=>{const a=b.dataset.a||'';
  if(a==='dzact:atk'){P(b,ax,ay,100);deco(b,'⚔️')}
  else if(a==='dzhold'||a==='dzact:def'){P(b,L+62*u,H-74*u,80);deco(b,'🛡️',DZ.hold?'Blockt…':'Abwehr halten')}
  else if(a==='dzdg'){P(b,L+152*u,H-56*u,70);deco(b,'💨','Ausweichen');dg170(b)}
  else if(a==='hb225'){P(b,L+200*u,H-125*u,58);deco(b,'🌀','Hinter ihn',cd225())}
  else if(a==='el186'){P(b,L+230*u,H-50*u,58);deco(b,has214()?au214().ic:'⚡',(has214()?'Aura ':'Blitz ')+(wears185()?'an':'aus'))}
  else if(!b.classList.contains('skb'))ex.push(b)});
 const n=sk.length,big=n>9,c1=Math.min(n,4),c2=Math.min(n-c1,big?5:6),c3=n-c1-c2;
 sk.forEach((b,i)=>{const rg=i<c1?0:i<c1+c2?1:2,idx=rg===0?i:rg===1?i-c1:i-c1-c2,cnt=[c1,c2,c3][rg],R=(big?[118,186,254]:[128,206,282])[rg]*u,few=rg>0&&cnt<=4,a0=few?194:[180,178,184][rg],a1=few?260:[272,274,266][rg],an=(cnt<=1?226:a0+(a1-a0)*idx/(cnt-1))*Math.PI/180;
  P(b,ax+Math.cos(an)*R,ay+Math.sin(an)*R,big?54:62);const sm=b.querySelector('small'),s=sm?sm.textContent:'',nm=(b.childNodes[0]&&b.childNodes[0].nodeType===3&&b.childNodes[0].textContent)||'',t=nm.replace(/\p{Extended_Pictographic}|\uFE0F/gu,'').trim(),cd=/· in (\d+)/.exec(s),mp=/^\s*([\d.,]+\w? MP)/.exec(s);
  deco(b,sym141(nm),t.length>13?t.slice(0,12).trim()+'…':t,cd?(+cd[1]>100?'benutzt':'⏳ '+cd[1]):mp?mp[1]:'')});
 ex.forEach((b,i)=>{const a=b.dataset.a||'',k=a.split(':')[0];P(b,L+(30+i*66)*u,H-176*u,52);
  if(a==='dzact:heal')deco(b,'🧪','Trank',String(DZ.r[dzSide(DZ.r)+'_he']??''));else if(a==='dzquit')deco(b,'🏳️','Aufgeben');else if(k==='dzaura')deco(b,'✨',/:1$/.test(a)?'Aura':'Aura aus');
  else if(a==='as88'){const q=b.querySelector('.k141.mp');deco(b,'👑','Sovereignty',q?q.textContent:'')}else if(a==='dzact:timeout')deco(b,'🏆','Sieg fordern');else deco(b,sym141(b.textContent),b.textContent.trim().slice(0,12))})}
{const o=lay141;lay141=function(){if(dzOn142())return layDz170();return o.apply(this,arguments)}}

/* ---------- 3) Anfang und Ende: Stein-Arena, volle Bildrate, danach alles zurücksetzen ---------- */
function env170(on){window.GF_ENVREG=on?'arena':null;window.GF_MONC=null;const R=window.GF_RIMV=window.GF_RIMV||[.18,.47,.78];if(on){R[0]=.18;R[1]=.47;R[2]=.78}}
{const o=dzStart;dzStart=function(r){if(DZ||F)return o.apply(this,arguments);env170(true);window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0;DZ170={id:r&&r.id,srv:false,cd:0,G:null,k:0,au:{},dodge:{}};const st=DZ170;
 const x=o.apply(this,arguments);if(!DZ){DZ170=null;env170(false);return x}
 try{if(gfxGet54()!=='spar')window.GF_IDLEFPS=0}catch(e){}try{pst170();lay141();setTimeout(()=>{try{DZ&&lay141()}catch(e){}},60)}catch(e){}
 /* Kennt der Server das Ausweichen schon? Sonst bleibt der Knopf weg (arena170.sql). */
 dzRpc('gf_duel_dodge',{p_name:S.name,p_pin:S.pin,p_id:st.id,p_on:null}).then(()=>{if(DZ170===st&&DZ){st.srv=true;dzBars()}}).catch(()=>{});
 return x}}
setInterval(()=>{try{if(DZ){const b=document.querySelector('#acts [data-a="dzdg"]');if(b)dg170(b);return}if(!DZ170)return;DZ170=null;KM140=null;DG140=null;POSE142=null;window.GF_NOROT=0;window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0;if(!F)env170(false);
 try{gfxApply54()}catch(e){}const bt=$('bt');if(bt&&!F){bt.classList.remove('ls141','rot');bt.style.width=bt.style.height=bt.style.transform='';const x=$('lsx141');x&&x.remove()}}catch(e){}},150);
addEventListener('resize',()=>{try{if(DZ)lay141()}catch(e){}});
/* Zuschauen: dieselbe Arena */
{const o=spBuild90;spBuild90=function(){env170(true);return o.apply(this,arguments)}}
{const o=spClose90;spClose90=function(){if(SP90&&!F&&!DZ)env170(false);return o.apply(this,arguments)}}

/* ---------- 4) Effekte sitzen auf den 3D-Figuren (auch gedreht) ---------- */
{const o=rel;rel=function(id){if((id==='ayoW'||id==='foeW')&&dzOn142()&&document.body.classList.contains('b3d142')){try{const e=$(id),i=e&&e.classList.contains('pvp')?1:0,r=p3d98(i,i?.95:1.1);if(r)return r}catch(e){}}return o.apply(this,arguments)}}

/* ---------- 5) Ausweichen ---------- */
function dodge170(){const st=DZ170,d0=DZ;if(!st||!d0||!st.srv||d0.r.status!=='active'||d0.hold)return;const n=Date.now();if(d0.stu&&d0.stu>n){toast('Du bist betäubt!');return}if(st.cd>n||dzFrozen4(d0.r,dzSide(d0.r)))return;
 st.cd=n+6000;st.tok=n;side170('ayo');try{sfx('click');const a=fp31('ayoW');emit(a.x,a.y,{n:18,k:'smoke',c:'#dff6ff',spd:2,r:7,g:-.02});txt89('AUSWEICHEN',a.x,a.y-a.w*.7,'#dff6ff',18)}catch(e){}
 const send=on=>dzRpc('gf_duel_dodge',{p_name:S.name,p_pin:S.pin,p_id:d0.id,p_on:on});
 send(true).then(r=>{r=dzRow(r);if(DZ===d0&&r&&r.id)dzSync(r)}).catch(e=>{if(DZ===d0&&/stunned|frozen/.test(String(e&&e.message||e)))toast(dzErr(e))});
 setTimeout(()=>{if(DZ===d0&&st.tok===n)send(false).catch(()=>{})},1500)}
function side170(w){if(!DZ170)return;if(typeof is3d171==='function'&&!is3d171()){if(typeof hop2d171==='function')hop2d171(w);return}const p=DZ170.dodge[w];DZ170.dodge[w]={t0:performance.now(),side:p&&p.side===1?-1:1}}
{const o=act;act=function(a,x,y){if(a==='dzdg'){dodge170();return}if(a==='ls141'&&DZ){try{localStorage.setItem('gfLs141',LS141()?'0':'1')}catch(e){}if(DZ170)DZ170.k=0;const A=$('acts');lay141();setTimeout(()=>{if(DZ)lay141()},80);return}
 if(a==='dzact'&&DZ&&x==='sk'&&y&&!DZ.anim&&!DZ.req&&!DZ.hold){try{CUR142={x:y,k:ms170(y)?(MS146[y].pose.startsWith('dash')?'both':MS146[y].pose):kind142(y),t:performance.now()};if(DZ170&&PVP10[y]&&PVP10[y].e==='dodge')DZ170.tok=0}catch(e){}}
 return o(a,x,y)}}
let SW170=null;
document.addEventListener('pointerdown',e=>{try{SW170=null;if(!DZ||!DZ170||e.target.closest('button')||!e.target.closest('#bt'))return;SW170={x:e.clientX,y:e.clientY,t:Date.now()}}catch(x){}},{passive:true});
document.addEventListener('pointerup',e=>{try{const s=SW170;SW170=null;if(!s||!DZ||Date.now()-s.t>500)return;let dx=e.clientX-s.x,dy=e.clientY-s.y;if(ROT141())[dx,dy]=[dy,dx];if(Math.abs(dx)>45&&Math.abs(dy)<70)dodge170()}catch(x){}},{passive:true});

/* ---------- 6) 3D: Kamera wie im neuen Kampf, Seitensprung für beide Kämpfer ---------- */
function pre170(){const st=DZ170,G=window.GF_3D;if(!st||!DZ||!G||!G.l||!G.l[0]||!G.l[1]||!G.cam)return;const now=performance.now();if(st.G!==G){st.G=G;st.k=0}
 const bt=$('bt');if(bt&&bt.classList.contains('ls141')){const as=Math.max(.8,G.cam.aspect||1.5),Se=Math.max(6.22,10.1/as),tn=Math.tan((G.cam.fov||45)*Math.PI/360),kT=Math.max(1,Math.min(3.6,1.9/(FR142*2*Se*tn))),yT=1.05,dt=Math.min(.1,(now-(st.l||now))/1000);st.l=now;
  if(!st.k||!window.GF_CAMK){st.k=1;window.GF_CAMK=kT;window.GF_CAMY=yT}else{const a=1-Math.exp(-dt*3);window.GF_CAMK+=(kT-window.GF_CAMK)*a;window.GF_CAMY+=(yT-(window.GF_CAMY||yT))*a}window.GF_CAMX=0}
 else window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0;
 ['ayo','foe'].forEach((w,i)=>{const d=st.dodge[w];if(!d)return;const H=G.l[i],t=(now-d.t0)/1000,D=w==='ayo'?1.45:.55,u=Math.min(1,t/.12)*(t<D?1:Math.max(0,1-(t-D)/.22)),sm=u*u*(3-2*u);if(t>D+.25){st.dodge[w]=null;if(!i&&KM140)KM140.lean=0;return}
  H.root.position.z+=d.side*1.55*sm;H.root.position.x+=(i?.35:-.35)*sm;H.root.position.y+=.28*Math.sin(Math.min(1,t/.26)*Math.PI);const v=H.__vrm;if(v&&v.sh){v.sh.position.x=H.root.position.x;v.sh.position.z=H.root.position.z}if(!i)(KM140=KM140||{}).lean=d.side*.48*sm})}
{const o=pre140;pre140=function(){if(dzOn142()){try{pre170()}catch(e){}return}return o.apply(this,arguments)}}

/* ---------- 7) Skills: Zauber werden gezaubert statt mit dem Schwert geschlagen; Ausweichen ist zu sehen ---------- */
let CAST170=null;
{const o=dzAnim;dzAnim=async function(e,r){CAST170=null;try{if(e&&DZ){const me=dzLow(e.by)===dzLow(S.name);if(e.act==='sk'&&e.sk&&SKX[e.sk]&&SKX[e.sk][2]==='cast')CAST170={s:me?0:1,t:0};
  if(e.dodged){const w=me?'foe':'ayo',p=DZ170&&DZ170.dodge[w];if(!p)setTimeout(()=>side170(w),120)}}}catch(x){}
 try{return await o.apply(this,arguments)}finally{CAST170=null}}}
setInterval(()=>{const fr=window.frost;if(!fr||!fr.act||!fr.act.__h142||fr.act.__h170)return;const o=fr.act;const w=function(t,side,...q){const C=CAST170;if(C&&DZ&&(side||0)===C.s&&(t==='atk'||t==='cast')){const n=performance.now();if(n-C.t<1200)return;C.t=n;t='cast'}return o.call(this,t,side,...q)};w.__h142=1;w.__h170=1;fr.act=w},300);

/* ---------- 8) Neue Aura (5 Stufen) auch im Duell, beim Gegner in seiner Stufe ---------- */
{const o=ayoLook;ayoLook=function(){const l=o.apply(this,arguments);try{l.au=at163()}catch(e){}return l}}
{const o=dzBars;dzBars=function(){const x=o.apply(this,arguments);try{const st=DZ170,d0=DZ;if(st&&d0&&d0.r)[['ayoW',dzSide(d0.r)],['foeW',dzO(d0.r)]].forEach(([w,s])=>{if(st.au[w]||!d0.r[s+'_aura'])return;st.au[w]=1;
  aura163({who:w,alive:()=>DZ===d0,on:()=>!!(DZ&&DZ.r[s+'_aura']),t:()=>w==='ayoW'?at163():Math.max(0,Math.min(4,+((DZ&&DZ.r[s+'_look']||{}).au)||0))})})}catch(e){}return x}}

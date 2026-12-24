
/* ===== Update 171: Live-Duell in Echtzeit =====
   – Der eigene Angriff ist sofort zu sehen (nicht erst nach der Antwort des Servers); beide Figuren bewegen sich unabhängig voneinander.
   – Knöpfe sind nicht mehr gesperrt, während ein Angriff des Gegners gezeigt wird. Zu schnelle Tipps werden gemerkt und nachgeholt.
   – Kosten und Abklingzeiten der Skills kommen vom Server (bei den neuen Skills zeigte das Spiel bisher nur die halben Kosten an).
   – Klare Meldung, wenn der Server einen Skill nicht kennt (statt „Keine Verbindung zur Arena“).
   – Gilt für JEDEN Spieler: mit 3D-Figuren und ohne (gezeichnete Figuren) – das alte Duell mit gesperrten Knöpfen gibt es nicht mehr. */
const ki171=(x,a,b,c,d)=>{const s=v=>(v=Math.max(0,Math.min(1,v)),v*v*(3-2*v));return s((x-a)/(b-a))*(1-s((x-c)/(d-c)))};
mk144=function(w,o){if(o)['__h140','__h142','__a144','__h144','__t146','__p146','__h159','__h171','__r171'].forEach(k=>{if(o[k])w[k]=1})};

/* ---------- 1) Skills: was der Server wirklich kennt und verlangt ---------- */
let SRV171=null,SRVT171=0,MISS171={},MISSN171=0,SRVE171='';
function srvSkills171(force){try{if(!dzOk())return;const n=Date.now();if(!force&&(n-SRVT171<4000||(SRV171&&n-SRVT171<300000)))return;SRVT171=n;
 dzRpc('gf_duel_skills',{}).then(j=>{if(!j||typeof j!=='object'||Array.isArray(j))return;SRV171=j;SRVE171='';srvApply171();try{if(DZ)dzBars()}catch(e){}})
 .catch(e=>{const m=String(e&&e.message||e);SRVE171=/stack depth|54001/.test(m)?'rek':'zu';if(SRVE171==='rek'){bb152('Duell: Skill-Liste auf dem Server kaputt');try{if(DZ)dzBars()}catch(x){}}})}catch(e){}}
function srvApply171(){const j=SRV171;if(!j)return;const miss={};
 for(const id in PVP10){const p=PVP10[id],s=j[id];if(!p)continue;
  if(s&&typeof s==='object'){p.h104=1;if(s.c!=null)p.c=+s.c;if(s.cd!=null)p.cd=+s.cd;if(s.m!=null)p.m=+s.m;if(s.e)p.e=s.e;else delete p.e;if(s.h!=null)p.h=+s.h}
  else if(/^ms_/.test(id))miss[id]=1}
 MISS171=miss}
function prep171(a){if(!DZ)return;let n=0;const rek=SRVE171==='rek';a.querySelectorAll('[data-a^="dzact:sk:"]').forEach(b=>{if(rek||MISS171[b.dataset.a.slice(9)]){b.remove();n++}});
 if(n&&MISSN171!==DZ.id+(rek?'r':'')){MISSN171=DZ.id+(rek?'r':'');setTimeout(()=>{try{toast(rek?(isOwnerName()?'⚠️ Die Skill-Liste auf dem Server ist kaputt – bitte arena171.sql in Supabase ausführen':'Skills sind gerade gestört – der normale Angriff geht.')
   :isOwnerName()?`⚠️ ${n} Skill${n>1?'s':''} kennt der Server noch nicht – bitte halbgott193.sql in Supabase ausführen`:`${n} deiner Skills ${n>1?'sind':'ist'} im Duell noch nicht freigeschaltet`)}catch(e){}},1200)}
 const fx=$('dzfx');if(fx&&DZ.stu>Date.now())fx.innerHTML='<b style="color:#ffd166">💫 Betäubt</b>'}
/* Gegner und Mitspieler sehen die Skills in der richtigen Stufe: eigene Skill-Level, Augenfarbe und gekaufter Mantel gehen im Aussehen mit */
{const o=ayoLook;ayoLook=function(){const l=o.apply(this,arguments);try{const ms={};eqd146().forEach(id=>{ms[id]=lv146(id)});l.ms=ms;
 const E=S.eyes143,O=E&&EYEM143[E.on];if(O)l.ey=[O.c,O.g?1:0];const W=wear44(),co=OUTM44[W&&W.coat];if(co)l.oc=co.h}catch(e){}return l}}

/* ---------- 2) Figuren: eigene Bewegungen für beide Kämpfer, unabhängig voneinander ---------- */
const FG171=[{a:null,h:0,p:0,gv:0},{a:null,h:0,p:0,gv:0}];let FPS171=null,FPSOFF171=0;
function live171(ms){FPSOFF171=Math.max(FPSOFF171,performance.now()+(ms||1200));if(FPS171===null&&window.GF_IDLEFPS){FPS171=window.GF_IDLEFPS;window.GF_IDLEFPS=0}}
setInterval(()=>{try{if(FPS171!==null&&performance.now()>FPSOFF171){if(!window.GF_IDLEFPS&&(DZ||F))window.GF_IDLEFPS=FPS171;FPS171=null}}catch(e){}},500);
function is3d171(){try{const ar=$('arena');return !!(ar&&ar.classList.contains('gf3')&&window.GF_3D&&window.GF_3D.l)}catch(e){return false}}
/* Ohne 3D (Anime-3D-Figuren aus oder 3D noch nicht geladen): dieselben Bewegungen mit den gezeichneten Figuren */
function fg2d171(i,m,ct){const who=i?'foeW':'ayoW',tgt=i?'ayoW':'foeW',w=$(who),d0=DZ;if(!w||!$(tgt))return;const tok=w.__t171=(w.__t171||0)+1;
 if(m==='cast'||m==='ready'){cls(who,'cast',true);setTimeout(()=>{try{if(w.__t171===tok)cls(who,'cast',false)}catch(e){}},ct+420);return}
 cls(who,'cast',false);const a=rel(who),t=rel(tgt),dx=i?-Math.max(0,a.l-t.r+a.w*.35):Math.max(0,t.l-a.r+a.w*.35);cls(who,'back',false);cls(who,'run',true);w.style.transform=`translateX(${dx}px)`;
 setTimeout(()=>{try{if(DZ!==d0||w.__t171!==tok||!w.isConnected)return;cls(who,'run',false);cls(who,'slash');
  setTimeout(()=>{try{if(w.__t171!==tok||!w.isConnected)return;cls(who,'back',true);w.style.transform='';setTimeout(()=>{try{if(w.__t171===tok)cls(who,'back',false)}catch(e){}},270)}catch(e){}},210)}catch(e){}},ct)}
function fgAct171(i,m,ct,l){if(!is3d171()){try{fg2d171(i,m,ct||240)}catch(e){}return}FG171[i].a={m,at:performance.now(),ct:ct||240,l:l==null?1:l};live171((ct||240)+900)}
function fgHurt171(i){if(!is3d171()){try{const w=i?'foeW':'ayoW';cls(w,i?'ehit':'hurt');cls(w,'hurt')}catch(e){}return}FG171[i].h=performance.now();live171(800)}
function fgCalc171(i,now){const f=FG171[i],o={reach:0,push:0,wind:0,hurt:0,kick:0,cast:0,guard:0,on:0},a=f.a;
 if(a){const u=(now-a.at-a.ct)/1000,ph=u<0?u*400/a.ct:u;if(u>.5)f.a=null;else{o.on=1;
  if(a.m==='cast')o.cast=ki171(ph,-.286,-.018,.085,.407);else if(a.m==='ready')o.wind=.7*ki171(ph,-.4,-.2,.02,.3);
  else{o.push=a.l*ki171(ph,-.286,-.018,.085,.407);o.wind=ki171(ph,-.4,-.254,-.196,-.043);const r=ki171(ph,-.162,-.006,.055,.251);if(a.m==='kick')o.kick=r;else o.reach=r}}}
 if(f.h){const u=(now-f.h)/1000;if(u>.45)f.h=0;else{o.on=1;o.hurt=ki171(u,-.016,.03,.063,.32)}}
 if(f.gv>.01){o.on=1;o.guard=f.gv}
 return o}
setInterval(()=>{const o=window.GF_POSE;if(!o||o.__h171)return;const w=function(gt,kt,G,dt,p,sh){
 try{const L=SKN171[gt],vr=kt.__vrm;if(L&&vr&&vr.__s171!==L&&window.GF_3D&&window.GF_3D.l&&kt===window.GF_3D.l[gt]){vr.__s171=L;
   if(gt===0){vr.__w143=(S&&S.eq&&S.eq.w)||'messer';vr.__e143=((S&&S.eyes143&&EYEM143[S.eyes143.on])||{}).id||''}wpnSet171(vr,L.w);eyeSet171(vr,L.ey)}}catch(e){}
 try{const G3=window.GF_3D;if(LV171&&G3&&G3.l&&(gt===0||gt===1)&&kt===G3.l[gt]&&live171on()){const m=fgCalc171(gt,performance.now());
  if(m.on){const dir=gt?-1:1,d=(2.74-(m.kick?1.05:1.33))*(1-.35*(FG171[1-gt].p||0));FG171[gt].p=m.push;
   kt.root.position.x+=dir*(m.push*d-m.wind*.12-m.hurt*.18);kt.root.rotation.y+=dir*(.36*m.push-.15*m.wind);
   p=Object.assign({},p);for(const k of ['reach','push','wind','hurt','kick','cast','guard'])if(m[k]>(p[k]||0))p[k]=m[k];
   if(!kt.__vrm)try{kt.pose(G+gt,p)}catch(e){}}
  else FG171[gt].p=0}}catch(e){}
 return o.call(this,gt,kt,G,dt,p,sh)};mk144(w,o);w.__h171=1;window.GF_POSE=w},300);
/* Schild des Gegners sichtbar: Abwehrhaltung und ein roter Lichtbalken vor ihm */
const FB171={G:null,m:null,l:0};
const oppBlk171=()=>{try{const r=DZ.r,b=r[dzO(r)+'_blk'];return !!b&&r.status==='active'}catch(e){return false}};
function fbar171(){const G3=window.GF_3D,T=window.GFVRM&&window.GFVRM.THREE;if(!G3||!T||!G3.scene||!live171on())return;if(FB171.G!==G3){FB171.G=G3;FB171.m=null;FG171[1].gv=0}
 const E=G3.l&&G3.l[1],H=G3.l&&G3.l[0];if(!E||!E.root||!H||!H.root)return;const now=performance.now(),dt=Math.min(.1,(now-(FB171.l||now))/1000);FB171.l=now;const on=oppBlk171(),f=FG171[1];
 f.gv+=((on?1:0)-f.gv)*(1-Math.exp(-dt*(on?16:9)));if(f.gv<.004)f.gv=0;if(on)live171(400);if(!FB171.m){if(!f.gv)return;FB171.m=mk142(T,G3)}const M=FB171.m;M.grp.visible=f.gv>0;if(!f.gv)return;
 const ep=E.root.position,hp=H.root.position,dx=hp.x-ep.x,dz=hp.z-ep.z,dl=Math.hypot(dx,dz)||1,s=Math.abs(E.root.scale.y)||1,v=sm142(f.gv),sh=.9+.1*Math.sin(now/80);
 M.grp.position.set(ep.x+dx/dl*.6*s,.95*s,ep.z+dz/dl*.6*s);const cp=G3.cam.position;M.grp.rotation.y=Math.atan2(cp.x-M.grp.position.x,cp.z-M.grp.position.z);M.grp.scale.set(s,s*Math.max(.02,v),s);
 M.core.material.opacity=Math.min(1,v*sh);M.core.material.color.setHex(0xffd6dc);M.glow.material.opacity=.55*v*sh;M.glow.material.color.setHex(0xff4a6a);M.hit.material.opacity=0}

/* ---------- 3) Ablauf: jede Aktion bekommt sofort ihren eigenen Zeitplan (kein Warten auf die Animation des anderen) ---------- */
let LV171=null,FAST171=null,RELOV171=null;const LIM171=660;
function live171on(){return !!(LV171&&DZ&&LV171.d===DZ)}
function hpView171(R){const V=LV171;if(!V||!R)return R;if(performance.now()>V.settle){V.hp.a=+R.a_hp;V.hp.b=+R.b_hp;return R}return Object.assign({},R,{a_hp:Math.round(V.hp.a),b_hp:Math.round(V.hp.b),__v171:1})}
/* Effekte eines Skills von einer beliebigen Stelle zu einer anderen spielen (eigene, die des Gegners, die eines Mitspielers) */
{const o=rel;rel=function(id){const V=RELOV171;if(V&&V[id])return V[id];return o.apply(this,arguments)}}
function visAt171(id,cfg,A,T,mine){const f0=window.FLIP104,mv=window.GF_MOVE,ov=RELOV171;let p=null;
 try{if(mine){window.FLIP104=0;RELOV171={ayoW:A,foeW:T}}else{window.FLIP104=Date.now()+60000;RELOV171={foeW:A,ayoW:T};window.GF_MOVE=()=>{}}
  if(MS146[id])p=vis146(id,cfg||undefined);else if(SKV31[id])p=SKV31[id]()}catch(e){console.warn('vis171',e)}
 finally{window.FLIP104=f0;window.GF_MOVE=mv;RELOV171=ov}
 return p}
const oppLv171=(r,id)=>{try{const L=r[dzO(r)+'_look'];return Math.max(1,Math.min(250,+(L&&L.ms&&L.ms[id])||1))}catch(e){return 1}};
const skNm171=(e,r,me)=>{const id=e.sk;try{if(MS146[id])return (me?cfg146(id):cfg146(id,oppLv171(r,id))).n}catch(x){}return e.nm||skName10(id)};
function pose171(fig,id){const X=MS146[id],dash=X?X.pose.startsWith('dash'):!!(SKX[id]&&SKX[id][2]!=='cast');
 if(fig===0){let vr=null;try{vr=window.GF_3D.l[0].__vrm}catch(e){}
  if(dash)fgAct171(0,vr&&X?'ready':'blade',260);else{try{CUR142={x:id,k:X?X.pose:kind142(id),t:performance.now()};startPose142()}catch(e){}fgAct171(0,'cast',300)}}
 else fgAct171(1,dash?'blade':'cast',dash?260:300)}
function hit171(V,e,r,me,quick){if(!$('arena'))return;const ms=dzSide(r),os=dzO(r),tg=me?os:ms,by=me?ms:os,tw=me?'foeW':'ayoW',aw=me?'ayoW':'foeW',pw=me?'foe':'ayo',tf=me?1:0,sk=e.act==='sk';
 const nA=dzN(me?S.name:dzOppName(r)),nT=dzN(me?dzOppName(r):S.name),dmg=hpS107(r,tg,e.dmg),hl=hpS107(r,by,e.heal),col=me?(e.crit?'#ffd166':'#bff4ff'):'#ff6b78',cA=me?'var(--acc)':'var(--red)';
 V.hp[tg]=Math.max(0,V.hp[tg]-(+e.dmg||0));if(+e.heal>0)V.hp[by]=Math.min(1000,V.hp[by]+(+e.heal));
 try{
  if(e.act==='heal'){const p=rel(aw);pop('+'+hl,me?'ayo':'foe','heal');ringFx(p.x,p.y,'#6ef0b0',p.w,26);if(!quick){emit(p.x,p.y+p.w*.4,{n:26,k:'sq',c:'#6ef0b0',spd:1.5,r:3,g:-.12,ang:-1.57,spread:1.2,jx:p.w*.6});try{sfx('drink')}catch(x){}}blog(`${nA} heilt sich: +${hl} HP`)}
  else{const T=rel(tw),head=sk?`<b style="color:var(--gold)">${escH(skNm171(e,r,me))}</b>`:`${nA} greift an`;
   if(e.dodged){pop('AUSGEWICHEN',pw,'miss');if(!quick)emit(T.x,T.y,{n:14,k:'smoke',c:'#dff6ff',spd:1,r:7,g:-.02});blog(`${nT} weicht aus!`)}
   else if(e.blocked){pop('GEBLOCKT',pw,'miss');ringFx(T.x,T.y,'#a68bff',T.w*1.3,22);try{sfx('shield')}catch(x){}blog(`${head}: <b style="color:#a68bff">abgewehrt</b>`)}
   else{if(+e.dmg>0){if(!sk&&!quick)slashFx(col,0,tw);if(!quick)hitLight(tw,e.crit?'#ffd166':col);pop((e.crit?'KRIT ':'')+(me?'':'-')+dmg,pw,me?(e.crit?'crit':''):'hurt');sparks(tw,col,e.crit?16:9);fgHurt171(tf);if(e.crit&&!quick)shake()}
    if(e.brk){pop('SCHILD KAPUTT',pw,'miss');emit(T.x,T.y,{n:30,k:'shard',c:'#c4a6ff',spd:6,r:3});blog(`<b style="color:#ff6b78">${me?nT+'s':'Dein'} Schild ist zerbrochen!</b>${me?'':' Halte Abwehr nochmal.'}`)}
    if(+e.dmg>0||!sk)blog(`${head}: <b style="color:${cA}">${dmg}</b> Schaden${e.crit?' (kritisch!)':''}`)}
   if(sk&&+e.heal>0){const p=rel(aw);pop('+'+hl,me?'ayo':'foe','heal');ringFx(p.x,p.y,'#6ef0b0',p.w,26)}
   if(e.stun)blog(`${nT} ist <b style="color:var(--gold)">betäubt</b>!`)}
 }catch(x){console.warn('hit171',x)}
 if(me&&sk&&isMS146(e.sk)&&((+e.dmg||0)>0||(+e.heal||0)>0||e.stun)){try{const M=ms146();M.uses[e.sk]=(M.uses[e.sk]||0)+1;gain146(e.sk,15+(e.crit?5:0))}catch(x){}}
 try{dzBars()}catch(x){}}
function sched171(e,r,inner){const V=LV171,d0=DZ,now=performance.now(),me=dzLow(e.by)===dzLow(S.name),ln=me?0:1,ok=()=>DZ===d0&&LV171===V&&!!$('arena');
 const std=(e.act==='atk'||e.act==='skill'||e.act==='sk'||e.act==='heal')&&!e.oh&&!e.bz&&!e.ia&&!e.ad;
 if(!std){/* besondere Aktionen (Aura, Absolute Sovereignty …) laufen wie bisher, aber ohne den anderen aufzuhalten */
  const st=Math.max(now,V.free[ln]),dur=e.act==='as'?(e.ph==='start'?(me?1200:600):e.ph==='end'?500:60):e.oh?2600:e.ad?5200:e.bz?1800:(e.act==='quit'||e.act==='timeout'||e.act==='aura_off')?40:400;V.free[ln]=st+Math.min(dur,700);V.settle=Math.max(V.settle,st+dur+200);
  setTimeout(()=>{if(!ok())return;const ms=dzSide(r),os=dzO(r);V.hp[me?os:ms]=Math.max(0,V.hp[me?os:ms]-(+e.dmg||0));try{DZ.pend69=1}catch(x){}try{const p=inner(e,r);if(p&&p.catch)p.catch(()=>{})}catch(x){}try{dzBars()}catch(x){}},st-now);return}
 let T=null;if(me){const k=e.act==='sk'?'sk':e.act,i=V.opt.findIndex(t=>t.x===k&&(k!=='sk'||t.y===e.sk));if(i>=0)T=V.opt.splice(i,1)[0]}
 const lag=Math.max(0,V.free[ln]-now);
 if(!T&&lag>1100){/* weit im Rückstand (z. B. App war im Hintergrund): nur noch die Zahlen */V.settle=Math.max(V.settle,now+150);setTimeout(()=>{if(ok())hit171(V,e,r,me,true)},40);return}
 if(e.act==='heal'){const st=T?now:now+lag;V.free[ln]=st+250;V.settle=Math.max(V.settle,st+100);setTimeout(()=>{if(ok())hit171(V,e,r,me)},st-now);return}
 if(e.act==='atk'||e.act==='skill'){let at;
  if(T)at=Math.max(now,T.t0+T.ct);else{const st=now+lag;at=st+230;setTimeout(()=>{if(ok())fgAct171(ln,['blade','kick','blade'][V.cb[ln]++%3],230)},st-now)}
  if(e.dodged)setTimeout(()=>{if(ok())jump171(me?'foe':'ayo')},Math.max(0,at-now-160));
  V.free[ln]=Math.max(V.free[ln],at+170);V.settle=Math.max(V.settle,at+80);setTimeout(()=>{if(ok())hit171(V,e,r,me)},at-now);return}
 /* Skill: Haltung, Effekt von der richtigen Seite, Treffer genau wenn der Effekt einschlägt */
 const st=T?now:now+lag,id=e.sk,X=MS146[id];let est=400;try{est=X?(TIME148[X.vis]||IMP146[X.vis]||450):(HT69(id)||400);if(me)est/=spd186()}catch(x){}
 V.free[ln]=st+Math.min(est,650)+200;V.settle=Math.max(V.settle,st+est+700);
 setTimeout(()=>{if(!ok())return;let p=null,done=false;
  try{if(!T)pose171(ln,id)}catch(x){}
  try{blog(`${dzN(me?S.name:dzOppName(r))} setzt <b style="color:${(X&&X.R.c)||'var(--gold)'}">${escH(skNm171(e,r,me))}</b> ein!`)}catch(x){}
  if(e.dodged)setTimeout(()=>{if(ok())jump171(me?'foe':'ayo')},Math.max(0,est-160));
  try{const A=rel(me?'ayoW':'foeW'),B=rel(me?'foeW':'ayoW');p=visAt171(id,X?(me?cfg146(id):cfg146(id,oppLv171(r,id))):null,A,B,me)}catch(x){console.warn(x)}
  const once=()=>{if(done)return;done=true;if(ok()){V.settle=Math.max(V.settle,performance.now()+80);hit171(V,e,r,me)}};
  if(p&&p.then)p.then(once,once);setTimeout(once,p&&p.then?est+900:Math.min(est,500))},st-now)}
function jump171(w){try{if(DZ170&&!DZ170.dodge[w])side170(w)}catch(e){}}
function hop2d171(w){try{const e=$(w==='foe'?'foeW':'ayoW');if(!e||e.__hop171)return;e.__hop171=1;const sp=e.querySelector('svg.sp')||e.firstElementChild;if(!sp){e.__hop171=0;return}
 const tr=sp.style.transition,tf=sp.style.transform;sp.style.transition='transform .13s ease-out';sp.style.transform=(tf?tf+' ':'')+'translateY(-46px)';
 setTimeout(()=>{try{sp.style.transform=tf}catch(x){}setTimeout(()=>{try{sp.style.transition=tr}catch(x){}e.__hop171=0},150)},260)}catch(x){}}
{const o=dzAnim;dzAnim=function(e,r){if(!e||!r||!live171on())return o.apply(this,arguments);
 try{sched171(e,r,o)}catch(x){console.warn('sched171',x)}
 const L=r.log||[];if(r.status!=='active'&&e===L[L.length-1])return wait(Math.max(0,Math.min(3200,LV171.settle-performance.now()))+250);
 return Promise.resolve()}}
{const o=dzSync;dzSync=function(r){let s0=0;try{const V=LV171;if(V&&DZ&&V.d===DZ&&r&&r.id===DZ.id){if((r.log||[]).length<DZ.shown)return;if(performance.now()>V.settle){V.hp.a=+DZ.r.a_hp;V.hp.b=+DZ.r.b_hp}s0=DZ.stu||0}}catch(e){}
 const x=o.apply(this,arguments);
 try{if(live171on()&&DZ.stu>s0&&DZ.stu>Date.now()){/* Betäubung so lang wie auf dem Server (neue Skills 1,2 s), danach Knöpfe sofort wieder frei */
   const q=[...(r.log||[])].reverse().find(q=>q&&q.stun&&dzLow(q.by)!==dzLow(S.name));if(q&&/^ms_/.test(q.sk||''))DZ.stu=Math.min(DZ.stu,Date.now()+1100);
   const d0=DZ;setTimeout(()=>{try{if(DZ===d0)dzBars()}catch(e){}},Math.max(60,DZ.stu-Date.now()+50));dzBars()}}catch(e){}
 return x}}

/* ---------- 4) Eingabe: sofort reagieren, zu schnelle Tipps merken, klare Fehlermeldungen ---------- */
function can171(x,y,say){const d0=DZ,r=d0.r,m=dzSide(r),n=Date.now();if(r.status!=='active'||d0.end||d0.hold)return false;
 if(d0.stu&&d0.stu>n){if(say)toast('Du bist betäubt!');return false}if(dzFrozen4(r,m)){if(say)toast('Du bist vom Aura-Druck gelähmt!');return false}
 if(x==='sk'){const p=PVP10[y];if(!p||MISS171[y])return false;if(+((r[m+'_cd']||{})[y]||0)>0){if(say)toast('Der Skill lädt noch auf.');return false}if(+(r[m+'_mp']??100)<p.c){if(say)toast('Zu wenig MP.');return false}}
 if(x==='heal'&&!((+r[m+'_he']||0)>0&&+r[m+'_hp']<1000))return false;
 return true}
/* Eine Anfrage, die länger als 1,6 s unterwegs ist (schlechtes Netz), hält die nächste Aktion nicht mehr auf */
const BUSY171=1600,busy171=V=>!!V.busy&&performance.now()-V.busy<BUSY171;
function tap171(x,y){const V=LV171;if(!V||!DZ)return;if(!can171(x,y,true))return;
 if(busy171(V)||performance.now()<V.next){V.buf={x,y,t:performance.now(),n:0};flush171();return}send171(x,y,0)}
function flush171(){const V=LV171;if(!V||!V.buf||!live171on())return;const now=performance.now();if(now-V.buf.t>1900){V.buf=null;return}
 if(busy171(V)){clearTimeout(V.ft);V.ft=setTimeout(flush171,Math.max(20,V.busy+BUSY171-now+5));return}
 if(now<V.next){clearTimeout(V.ft);V.ft=setTimeout(flush171,V.next-now+4);return}const b=V.buf;V.buf=null;if(can171(b.x,b.y,false))send171(b.x,b.y,b.n||0,b.ns)}
function send171(x,y,n,ns){const V=LV171,d0=DZ,t0=performance.now(),T={x,y,t0,ct:0,n,ns:ns?1:0};V.busy=t0;V.next=t0+LIM171;V.opt.push(T);
 /* Bewegung sofort beim Tipp; wird dieselbe Aktion nur nachgeholt (Server war noch nicht so weit), nicht nochmal ausholen */
 try{if(!n){if(x==='atk'){T.ct=250;fgAct171(0,['blade','kick','blade'][V.cb[0]++%3],250);try{sfx('swish')}catch(e){}}else if(x==='sk')pose171(0,y)}}catch(e){}
 dzRpc('gf_duel_act',{p_name:S.name,p_pin:S.pin,p_id:d0.id,p_act:x==='sk'?'sk:'+y:x}).then(row=>{if(V.busy===t0)V.busy=0;if(DZ!==d0)return;row=dzRow(row);if(row&&row.id)dzSync(row);
   const i=V.opt.indexOf(T);if(i>=0)setTimeout(()=>{const j=V.opt.indexOf(T);if(j>=0)V.opt.splice(j,1)},1500);flush171()})
  .catch(e=>{if(V.busy===t0)V.busy=0;const i=V.opt.indexOf(T);if(i>=0)V.opt.splice(i,1);if(DZ!==d0)return;try{err171(e,T)}catch(z){}flush171()})}
function err171(e,T){const V=LV171,m=String(e&&e.message||e),x=T.x,y=T.y;let j=null;try{j=JSON.parse(m.slice(m.indexOf('{')))}catch(_){}const k=j&&j.message?String(j.message):'';
 if(k==='slow'){if(T.n<4&&V&&!V.buf){V.next=performance.now()+180;V.buf={x,y,t:performance.now(),n:T.n+1,ns:T.ns}}return}
 if(k==='stunned'){/* Server betäubt noch etwas länger als gedacht: kurz warten und die Aktion von selbst nachholen */
  const d0=DZ;d0.stu=Math.max(d0.stu||0,Date.now()+330);dzBars();if(T.n<8)setTimeout(()=>{try{if(DZ===d0&&live171on()&&!LV171.buf&&!busy171(LV171)&&can171(x,y,false))send171(x,y,T.n+1,T.ns)}catch(_){}},370);
  setTimeout(()=>{try{if(DZ===d0)dzBars()}catch(_){}},360);return}
 if(k==='frozen'){toast('Du bist vom Aura-Druck gelähmt!');return}
 if(k==='cooldown'){toast('Der Skill lädt noch auf.');dzPoll();return}
 if(k==='mana'){if(!SRV171)for(const id in PVP10){const p=PVP10[id];if(/^ms_/.test(id)&&p&&!p.d171){p.d171=1;p.c=Math.min(100,p.c*2)}}toast('Zu wenig MP.');dzPoll();return}
 if(k==='noskill'){/* Online-Spielstand war noch nicht aktuell: sofort sichern und denselben Skill von selbst nochmal schicken */
  if(!T.ns&&x==='sk'){const d0=DZ;(async()=>{try{for(let i=0;i<12&&sbBusy;i++)await wait(150);sbAt=0;await sbSync(true)}catch(_){}
    try{if(DZ===d0&&live171on()&&LV171&&!LV171.buf&&can171(x,y,false)){LV171.buf={x,y,t:performance.now(),n:0,ns:1};flush171()}}catch(_){}})();return}
  bb152('Duell: Skill fehlt im Online-Spielstand: '+y);toast('Dieser Skill ist online noch nicht gespeichert – bitte Internet prüfen.');return}
 if(k==='act'&&x==='sk'){MISS171[y]=1;MISSN171=0;bb152('Duell: Server kennt Skill nicht: '+y);dzBars();return}
 if(k==='none'||k==='gone'||k==='notyours'){dzPoll();return}
 if(/stack depth/.test(k)||(j&&j.code==='54001')){SRVE171='rek';MISSN171=0;bb152('Duell: Skill-Liste auf dem Server kaputt');dzBars();return}
 bb152('Duell-Fehler: '+(k||m).slice(0,110));toast(j?'Arena-Fehler: '+(k||'unbekannt').slice(0,60):'Keine Verbindung zur Arena.')}
{const o=act;act=function(a,x,y){
 if(DZ&&live171on()){
  if(a==='dzact'){const key=a+':'+x+(y?':'+y:'');if(FAST171&&FAST171.a===key&&performance.now()-FAST171.t<900){FAST171=null;return}
   if(x==='atk'||x==='heal'||(x==='sk'&&y)){tap171(x,y);return}if(x==='skill'||x==='def')return}
  if(a==='dzact'||a==='dzaura'){const d0=DZ,an=d0.anim;d0.anim=false;try{return o(a,x,y)}finally{d0.anim=an}}}
 return o(a,x,y)}}
/* Runde Knöpfe reagieren schon beim Berühren (nicht erst beim Loslassen) */
document.addEventListener('pointerdown',e=>{try{if(!DZ||!live171on())return;const bt=$('bt');if(!bt||!bt.classList.contains('ls141'))return;const b=e.target&&e.target.closest&&e.target.closest('#acts button');if(!b||b.disabled)return;
 const a=b.dataset.a||'',q=a.split(':');if(q[0]!=='dzact'||!(q[1]==='atk'||q[1]==='heal'||(q[1]==='sk'&&q[2])))return;FAST171={a,t:performance.now()};tap171(q[1],q[2])}catch(x){}},{capture:true,passive:true});

/* ---------- 5) Start und Ende ---------- */
function init171(d0){if(DZ!==d0||LV171||!$('arena'))return;const r=d0.r;
 FG171.forEach(f=>{f.a=null;f.h=0;f.p=0;f.gv=0});LV171={d:d0,free:[0,0],opt:[],settle:0,hp:{a:+r.a_hp,b:+r.b_hp},buf:null,busy:0,next:0,cb:[0,0],ft:0};try{dzBars()}catch(e){}}
function late171(d0,n){try{if(DZ!==d0)return;const ar=$('arena');if(!ar||localStorage.gfFlat==='1')return;
 if(ar.classList.contains('gf3')&&window.GF_3D){try{lay141()}catch(e){}return}
 if(window.frost&&window.frost.__raw82&&n>1&&!d0.l171){d0.l171=1;const r=d0.r,f=(r[dzO(r)+'_look']||{}).figur3;env170(true);try{window.frost.begin(ar,[0,1,2,3,4,5,6,7,8,9].includes(f)?f:1)}catch(e){}}
 if(n<80)setTimeout(()=>late171(d0,n+1),250)}catch(e){}}
{const o=dzStart;dzStart=function(r){const had=DZ,x=o.apply(this,arguments);try{if(DZ&&DZ!==had){LV171=null;srvSkills171();init171(DZ);late171(DZ,0)}}catch(e){console.warn(e)}return x}}
setInterval(()=>{try{if(LV171&&(!DZ||LV171.d!==DZ)){clearTimeout(LV171.ft);LV171=null;FAST171=null;FG171.forEach(f=>{f.a=null;f.h=0;f.p=0;f.gv=0})}}catch(e){}},200);
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||!o||o.__r171)return;const w=function(){try{if(typeof alPre171==='function')alPre171()}catch(e){}if(o)o();try{fbar171()}catch(e){}try{if(typeof alPost171==='function')alPost171()}catch(e){}};mk144(w,o);w.__r171=1;window.GF_PRER=w},300);

/* Meldungen stehen im gedrehten Querformat-Kampf richtig herum (vorher lagen sie quer) */
(function(){const st=document.createElement('style');st.textContent=`body:has(#bt.rot:not([hidden])) #toast{left:calc(100% - 96px)!important;bottom:auto!important;top:50%!important;transform:translate(-50%,-50%) rotate(90deg)!important;white-space:nowrap;max-width:none}`;document.head.appendChild(st)})();

/* ---------- 6) Aussehen anderer Spieler überall gleich: gekaufter Mantel, Augenfarbe, Waffe (Duell, Zuschauen, Gildenkampf, Raid) ---------- */
let SKN171=[null,null];
function skinRaw171(L){L=L||{};let r=null;try{r=vrmRaw82(L.look)}catch(e){}if(!r)r={vrmc:false,hair:null,eye:null,coat:null,hg:1,wd:1,sex:L.look&&L.look.sex};
 try{if(L.oc||L.ey){if(!r.vrmc){r.hair=null;r.coat=null;r.eye=null}r.vrmc=true;if(L.ey)r.eye=hex44(L.ey[0]);if(L.oc)r.coat=hex44(L.oc)}}catch(e){}return r}
function wpnSet171(vr,id){id=id||'messer';if(!vr||!vr.sw||vr.__w171===id)return;vr.__w171=id;const L=WL143[id]||{k:'s',b:'#e0f0ff',e:'#5cc8ff',g:'#2a3a5a'},ch=vr.sw.children;if(ch.length<4)return;
 const [bl,ed,gd]=ch,sy=L.k==='d'?.5:L.k==='g'?1.22:(L.l||1),sx=L.k==='g'?1.8:L.k==='d'?1.15:1,H=.78*sy;
 bl.scale.set(sx,sy,1);bl.position.y=.105+H/2;ed.scale.set(1,sy,1);ed.position.set(.024*sx,.105+H/2+.01,0);gd.scale.set(L.k==='g'?1.35:L.k==='d'?.75:1,1,1);
 try{bl.material.color.set(L.b);ed.material.color.set(L.e);gd.material.color.set(L.g)}catch(e){}}
function eyeSet171(vr,ey){if(!vr||!vr.vrm||!ey||!ey[1]||vr.__ey171===ey[0])return;vr.__ey171=ey[0];
 try{vr.vrm.scene.traverse(n=>{if(!n.isMesh)return;(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(/EYEIRIS/i.test(m.name||'')&&m.emissive){m.emissive.set(ey[0]);if('emissiveIntensity' in m)m.emissiveIntensity=.85;m.needsUpdate=true}})})}catch(e){}}
setInterval(()=>{const fr=window.frost;if(!fr||!fr.begin||!fr.__raw82||!fr.begin.__h144||fr.begin.__s171)return;const o=fr.begin;const w=function(){let L0=null,L1=null;
 try{const sp=window.SP90LK;if(sp){L0=sp.a||null;L1=sp.b||null}else if(DZ&&DZ.r)L1=DZ.r[dzO(DZ.r)+'_look']||null;else if(typeof GW65!=='undefined'&&GW65&&GW65.st&&GW65.target)L1=(GW65.st.parts[GW65.target]||{}).look||null}catch(e){}
 const r=o.apply(this,arguments);
 try{SKN171=[L0,L1];if(L0||L1){const R=window.GF_VRMRAW=window.GF_VRMRAW||[];if(L0)R[0]=skinRaw171(L0);if(L1)R[1]=skinRaw171(L1)}}catch(e){}return r};w.__h144=1;w.__s171=1;fr.begin=w},300);

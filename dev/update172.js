
/* ===== Update 172: Gilden-Raid mit echten 3D-Mitspielern ===== */
/* ---------- 7) Gilden-Raid: Mitspieler als echte 3D-Figuren mit ihrem Aussehen – ihre Skills sind zu sehen ---------- */
(function(){const st=document.createElement('style');st.textContent=`.rp21.a171{display:none!important}
.al171{position:absolute;transform:translate(-50%,-100%);font-size:11px;font-weight:800;color:#ffd7c2;text-shadow:0 0 4px #000,0 1px 2px #000;white-space:nowrap;pointer-events:none;z-index:5}`;document.head.appendChild(st)})();
const AL171={G:null,m:{}},ALD171=[],SLOT171=[[1.35,.42,-.95],[2.35,.7,.6],[3.3,.95,-.3],[2.1,.62,-1.9],[3.1,.9,1.35]];let RSK171=null;
const al3d171=()=>{try{const ar=$('arena'),G3=window.GF_3D;return !!(F&&F.raid&&G3&&G3.scene&&G3.cam&&ar&&ar.classList.contains('gf3')&&window.GFVRM&&GFVRM.add&&!window.GF_VRMOFF&&G3.l&&G3.l[0]&&G3.l[0].__vrm)}catch(e){return false}};
function disp171(o){try{o.traverse(n=>{try{n.geometry&&n.geometry.dispose&&n.geometry.dispose()}catch(e){}try{(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(!m)return;for(const q in m){const v=m[q];if(v&&v.isTexture)v.dispose()}if(m.uniforms)for(const q in m.uniforms){const v=m.uniforms[q]&&m.uniforms[q].value;if(v&&v.isTexture)v.dispose()}m.dispose&&m.dispose()})}catch(e){}})}catch(e){}}
function alDrop171(k){const a=AL171.m[k];if(!a)return;delete AL171.m[k];try{a.lab.remove()}catch(e){}try{const G3=AL171.G;G3.scene.remove(a.node.root);G3.scene.remove(a.sh);a.sh.geometry.dispose();a.sh.material.dispose()}catch(e){}ALD171.push(a.node)}
function alSync171(r){if(!al3d171())return;const G3=window.GF_3D,T=GFVRM.THREE;if(AL171.G!==G3){AL171.G=G3;AL171.m={}}
 const now=rnow188(r),max=LITE165()?3:5,used=new Set(Object.values(AL171.m).map(a=>a.slot)),hx=-(['dragon','beast','spider'].includes(F.kind)?1.53:1.37);
 Object.entries(r.parts||{}).forEach(([k,p])=>{if(!p||gMe21(p.n))return;const act=now-(+p.t||0)<20,a=AL171.m[k];
  if(!act){if(a)alDrop171(k);return}if(a||Object.keys(AL171.m).length>=max)return;
  /* nacheinander laden, sonst wird der Speicher kurz knapp */if(Object.values(AL171.m).some(q=>!q.node.__vrm&&Date.now()-q.t0<6000))return;
  let slot=0;while(used.has(slot))slot++;used.add(slot);const Q=SLOT171[slot]||SLOT171[0],P=[hx-Q[0]-2.2,Q[2]],L=p.look||{},hero=G3.l[0].__vrm;
  const node={root:new T.Group()};node.root.position.set(P[0],0,P[1]);G3.scene.add(node.root);
  const sh=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x090d21,transparent:true,opacity:.55}));sh.rotation.x=-Math.PI/2;sh.scale.set(.6,.3,1);sh.position.set(P[0],.013,P[1]);G3.scene.add(sh);
  try{GFVRM.add(G3,node,lk3d59(L.look),skinRaw171(L),hero.Hw/(hero.hg||1)/(1.02*.86))}catch(e){console.warn('ally171',e)}
  const lab=document.createElement('div');lab.className='al171';lab.textContent=p.n;lab.style.display='none';const fx=$('fx');fx&&fx.appendChild(lab);
  AL171.m[k]={k,n:p.n,node,sh,slot,x0:P[0],z0:P[1],hx,look:L,a:null,lab,l:0,t0:Date.now()}});
 for(const k in AL171.m)if(!(r.parts||{})[k])alDrop171(k);}
function alPre171(){const G3=window.GF_3D;if(!G3||AL171.G!==G3)return;const now=performance.now(),t=now/1000;let av=9;
 try{for(const k in AL171.m){const hx=AL171.m[k].hx,h=proj171(G3,hx,0,0),h1=proj171(G3,hx-1,0,0);if(h&&h1&&h.x-h1.x>4)av=Math.max(.6,(h.x-10)/(h.x-h1.x));break}}catch(e){}
 for(let i=ALD171.length-1;i>=0;i--){const n=ALD171[i];if(n.__vrm){n.__vrm.G=null;disp171(n.root);ALD171.splice(i,1)}}
 for(const k in AL171.m){const a=AL171.m[k],vr=a.node.__vrm;if(!vr)continue;
  if(!a.rdy){a.rdy=1;try{wpnSet171(vr,a.look.w);eyeSet171(vr,a.look.ey)}catch(e){}}
  const dt=Math.min(.1,(now-(a.l||now))/1000);a.l=now;const m={reach:0,push:0,wind:0,hurt:0,kick:0,cast:0,guard:0},q=a.a;
  if(q){const u=(now-q.at-q.ct)/1000,ph=u<0?u*400/q.ct:u;if(u>.5)a.a=null;else if(q.m==='cast')m.cast=ki171(ph,-.286,-.018,.085,.407);else{m.push=ki171(ph,-.286,-.018,.085,.407);m.wind=ki171(ph,-.4,-.254,-.196,-.043);m.reach=ki171(ph,-.162,-.006,.055,.251)}}
  {const Q=SLOT171[a.slot]||SLOT171[0],tx=a.hx-Math.min(Q[0],av*Q[1]);a.x0+=(tx-a.x0)*Math.min(1,dt*5)}
  a.node.root.position.x=a.x0+m.push*.6-m.wind*.1;a.sh.position.x=a.node.root.position.x;
  try{GFVRM.pose(vr,t+a.slot*1.7,m,dt)}catch(e){}}}
function proj171(G3,x,y,z){const ar=$('arena');if(!ar||!G3||!G3.cam)return null;const V=G3.cam.matrixWorldInverse.elements,P=G3.cam.projectionMatrix.elements,mul=(M,v)=>[0,1,2,3].map(r=>M[r]*v[0]+M[4+r]*v[1]+M[8+r]*v[2]+M[12+r]*v[3]),c=mul(P,mul(V,[x,y,z,1]));
 if(!(c[3]>0))return null;return {x:(c[0]/c[3]*.5+.5)*ar.clientWidth,y:(-c[1]/c[3]*.5+.5)*ar.clientHeight}}
function alRel171(a){const G3=AL171.G,p=a.node.root.position,hw=(a.node.__vrm&&a.node.__vrm.Hw)||1.75,f=proj171(G3,p.x,0,p.z),h=proj171(G3,p.x,hw,p.z),c=proj171(G3,p.x,hw*.62,p.z);if(!f||!h||!c)return null;const w=Math.abs(f.y-h.y)*.55;return {x:c.x,y:c.y,w,l:c.x-w/2,r:c.x+w/2}}
function alPost171(){const G3=window.GF_3D;if(!G3||AL171.G!==G3)return;for(const k in AL171.m){const a=AL171.m[k],vr=a.node.__vrm,lab=a.lab;if(!lab)continue;if(!vr){lab.style.display='none';continue}
  const p=a.node.root.position,q=proj171(G3,p.x,(vr.Hw||1.75)+.14,p.z);if(!q){lab.style.display='none';continue}lab.style.display='';lab.style.left=q.x.toFixed(1)+'px';lab.style.top=q.y.toFixed(1)+'px'}}
let RNEW172=false;
{raidFig21=function(r){let x;try{fig188(r)}catch(e){console.warn('fig188',e)}try{RNEW172=Object.values((r&&r.parts)||{}).every(p=>!p||gMe21(p.n)||(+((p.look||{}).v)||0)>=164)}catch(e){RNEW172=false}
 try{alSync171(r)}catch(e){console.warn('alSync171',e)}try{show188()}catch(e){}return x}}
{const o=endF;endF=function(){try{for(const k in AL171.m){try{AL171.m[k].lab.remove()}catch(e){}}AL171.m={};AL171.G=null;ALD171.length=0;RSK171=null}catch(e){}return o.apply(this,arguments)}}
/* Welcher Skill es war, geht als Kennung mit (vorher nur der Name als Text) – so können die anderen den Effekt in der richtigen Stufe sehen */
{const o=bAct;bAct=function(x){try{if(F&&F.raid&&x&&!['atk','def','pot','flee','aura'].includes(x)&&SKM[x]&&!SKM[x].sssk)RSK171={x,t:Date.now()}}catch(e){}return o.apply(this,arguments)}}
{const o=raidSend21;raidSend21=function(sk){try{const L=RSK171;if(sk&&L&&Date.now()-L.t<9000){RSK171=null;if(RNEW172){const id=L.x,v=MS146[id]?id+'~'+cfg146(id).t:id;if(v.length<=30)sk=v}}}catch(e){}return o.call(this,sk)}}
function skDec171(sk){sk=String(sk||'');try{const g=/^ms_gp_\d+/.exec(sk);if(g)reg184(g[0])}catch(e){}const m=/^([a-z][a-z0-9_]{1,27})(?:~(\d))?$/.exec(sk);if(!m||!SKM[m[1]])return {name:sk};const id=m[1];
 try{if(MS146[id]){const X=MS146[id],t=Math.max(0,Math.min(X.R.ev.length-1,+m[2]||0)),c=cfg146(id,X.R.ev[t]||1);return {id,cfg:c,name:c.n,X}}}catch(e){}
 return {id,name:String(skN(SKM[id])).replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,'')}}
{const o=raidHitFx21;raidHitFx21=async function(n,k,f,sk){const D=skDec171(sk),a=AL171.m[k];
 if(!F||!a||!a.node.__vrm||!al3d171()){/* ohne 3D: gezeichnete Figur wie bisher, aber der Skill des Mitspielers ist jetzt auch hier zu sehen */
  try{const id='rp21_'+String(k).replace(/[^a-z0-9]/gi,'_');if(F&&D.id&&MS146[D.id]&&$(id)&&$('foeW')&&!$(id).classList.contains('a171'))visAt171(D.id,D.cfg,rel(id),rel('foeW'),false)}catch(e){}
  return o.call(this,n,k,f,D.name)}
 const d=Math.max(1,Math.round(F.eMax*f)),f0=F,A=alRel171(a),T=rel('foeW'),hit=()=>{if(F!==f0)return;try{pop(fmt(d),'foe','shd');sparks('foeW','#ff9a6b',8);cls('foeW','ehit')}catch(e){}};
 if(D.id&&A&&(MS146[D.id]||SKV31[D.id])){const dash=!!(D.X&&D.X.pose.startsWith('dash'));a.a={m:dash?'blade':'cast',at:performance.now(),ct:dash?240:300};live171(1600);
  let p=null,done=false;try{p=visAt171(D.id,D.cfg,A,T,false)}catch(e){}const once=()=>{if(!done){done=true;hit()}};if(p&&p.then)p.then(once,once);setTimeout(once,p&&p.then?1800:420);
  blog(`<b style="color:#ff9a6b">${escH(n)}</b> setzt <b style="color:${(D.X&&D.X.R.c)||'var(--gold)'}">${escH(D.name)}</b> ein: <b>${fmt(d)}</b> Schaden`)}
 else{a.a={m:'blade',at:performance.now(),ct:240};live171(1200);setTimeout(()=>{if(F!==f0)return;try{slashFx(D.name?'#ffd166':'#ff9a6b',0,'foeW')}catch(e){}hit()},250);
  blog(`<b style="color:#ff9a6b">${escH(n)}</b>${D.name?` setzt <b>${escH(D.name)}</b> ein`:' greift an'}: <b>${fmt(d)}</b> Schaden`)}}}

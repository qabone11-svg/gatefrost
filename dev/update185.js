
/* ===== Update 185: Elektrische Körper-Aura („Blitzaura“) =====
   Kleine, schnelle Blitze laufen direkt über die Körperkontur und zucken unkontrolliert weg – kein leuchtender Kreis mehr.
   In 3D hängen die Blitze an echten Punkten der Figur (Haut, Haare, Kleidung) und machen jede Bewegung mit; ohne 3D laufen sie um die gezeichnete Figur.
   Trägt man als Aura „Blitzaura“ (Shop → Auren); der Owner bekommt sie einmal geschenkt und angezogen. Auch im Duell zu sehen, beim Gegner ebenso (look.el). */
const EL185={T:null,tx:null,f:{}},COL185=[[.1,.42,1],[.2,.62,1],[.45,.3,1]];
const wears185=()=>{const W=wear44();return !!(W&&W.aura==='a_blitz')};
const side185=i=>{try{if(DZ&&DZ.r)return i?!!(DZ.r[dzO(DZ.r)+'_look']||{}).el:wears185();return !i&&!!F&&wears185()}catch(e){return false}};
{const o=ayoLook;ayoLook=function(){const l=o.apply(this,arguments);try{if(l&&wears185())l.el=1}catch(e){}return l}}
/* Punkte gleichmässig über den ganzen Körper verteilen (Raster 9 cm) und Nachbarn suchen */
function pts185(vr){const T=EL185.T,G=new Map(),p=new T.Vector3();vr.vrm.scene.updateMatrixWorld(true);const base=vr.vrm.scene.matrixWorld.clone().invert();
 vr.vrm.scene.traverse(n=>{if(!n.isSkinnedMesh||!n.visible||!n.geometry.attributes.normal)return;const mn=(Array.isArray(n.material)?n.material:[n.material]).map(m=>m.name||'').join();if(/Eye|Mouth|Brow|Face_/i.test(mn))return;
  const c=n.geometry.attributes.position.count,st=Math.max(1,Math.floor(c/1400));for(let i=0;i<c;i+=st){n.getVertexPosition(i,p);p.applyMatrix4(n.matrixWorld).applyMatrix4(base);const k=Math.round(p.x/.09)+'_'+Math.round(p.y/.09)+'_'+Math.round(p.z/.09);if(!G.has(k))G.set(k,{n,i,x:p.x,y:p.y,z:p.z})}});
 const P=[...G.values()];P.forEach(a=>{a.nb=[];P.forEach((b,j)=>{const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);if(d>.07&&d<.23)a.nb.push(j)})});return P.filter(a=>a.nb.length).length>20?P:null}
/* Weg über den Körper: von Punkt zu Nachbarpunkt, grob in eine Richtung */
function walk185(P,n){let i=Math.floor(Math.random()*P.length),t=0;while(!P[i].nb.length&&t++<9)i=Math.floor(Math.random()*P.length);const L=[i],d=[R148(-1,1),R148(-1,1)*1.3,R148(-1,1)];
 for(let k=0;k<n;k++){const a=P[L[L.length-1]];let b=-1,bs=-9;for(let q=0;q<5&&a.nb.length;q++){const j=a.nb[Math.floor(Math.random()*a.nb.length)];if(L.includes(j))continue;const c=P[j],s=(c.x-a.x)*d[0]+(c.y-a.y)*d[1]+(c.z-a.z)*d[2]+R148(-.05,.05);if(s>bs){bs=s;b=j}}if(b<0)break;L.push(b)}return L}
function tex185(T){if(EL185.tx)return EL185.tx;const c=document.createElement('canvas');c.width=4;c.height=64;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,64);[[0,0],[.25,.1],[.4,.45],[.5,1],[.6,.45],[.75,.1],[1,0]].forEach(s=>q.addColorStop(s[0],`rgba(${Math.round(255*s[1])},${Math.round(255*s[1])},${Math.round(255*s[1])},1)`));g.fillStyle=q;g.fillRect(0,0,4,64);return EL185.tx=new T.CanvasTexture(c)}
const MX185=900;
function mesh185(T){const g=new T.BufferGeometry(),n=MX185*4,ix=new Uint16Array(MX185*6),uv=new Float32Array(n*2);for(let i=0;i<MX185;i++){ix.set([i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2],i*6);uv.set([0,0,0,1,1,0,1,1],i*8)}
 const po=new T.BufferAttribute(new Float32Array(n*3),3),co=new T.BufferAttribute(new Float32Array(n*3),3);po.setUsage(T.DynamicDrawUsage);co.setUsage(T.DynamicDrawUsage);g.setAttribute('position',po);g.setAttribute('color',co);g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(ix,1));g.setDrawRange(0,0);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex185(T),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}));m.frustumCulled=false;m.renderOrder=6;return m}
function drop185(k){const f=EL185.f[k];if(!f)return;try{f.m.parent&&f.m.parent.remove(f.m);f.m.geometry.dispose();f.m.material.dispose()}catch(e){}delete EL185.f[k]}
function el185(k,G3,H,on){const T=EL185.T=window.GFVRM.THREE,vr=H&&H.__vrm;let f=EL185.f[k];if(f&&(f.G!==G3||f.vr!==vr)){drop185(k);f=null}if(!on||!vr||!vr.vrm){if(f)f.m.visible=false;return}
 if(!f){const P=pts185(vr);if(!P){return}f=EL185.f[k]={G:G3,vr,P,m:mesh185(T),A:[],l:performance.now(),nx:0,V:[0,1,2,3,4,5,6,7].map(()=>new T.Vector3())};G3.scene.add(f.m)}
 f.m.visible=H.root.visible!==false&&(!vr.root||vr.root.visible!==false)&&(!vr.wrap||vr.wrap.visible!==false);if(!f.m.visible)return;
 const now=performance.now(),dt=Math.min(.1,(now-f.l)/1000),lite=LITE165()||!!window.GF_ECO,P=f.P,sc=Math.abs(H.root.scale.y)||1,cam=G3.cam.position;f.l=now;
 /* neue Blitze: ungleichmässig, ab und zu eine heftige Entladung */
 f.A=f.A.filter(a=>(a.t+=dt)<a.d);f.nx-=dt;const add=(n,big)=>{const L=walk185(P,n);if(L.length<2)return;f.A.push({L,t:0,d:R148(.07,big?.24:.17),big,c:COL185[Math.random()<.2?2:Math.random()<.5?1:0],w:big?R148(1.15,1.6):R148(.6,1.05),sd:0,J:null,sp:Math.random()<(big?.95:.45)?[R148(.12,big?.5:.28),R148(-1,1),R148(-.6,1),R148(-1,1)]:null})};
 /* Anzahl schwankt ständig, hängt aber nicht von der Bildrate ab */if(f.nx<=0){f.nx=R148(.03,.12);f.mx=lite?R148(6,12):R148(11,23);f.bg=1}while(f.A.length<(f.mx||9))add(3+Math.floor(Math.random()*4),false);if(f.bg&&!(f.bg=0)&&Math.random()<.13)for(let i=0;i<(lite?2:5);i++)add(6+Math.floor(Math.random()*4),true)
 const po=f.m.geometry.attributes.position,co=f.m.geometry.attributes.color,X=po.array,C=co.array,[v,nn,q0,q1,dir,see,sd,pt]=f.V;let q=0;
 const quad=(a,b,w,c,al)=>{if(q>=MX185)return;dir.subVectors(b,a);see.subVectors(cam,a);sd.crossVectors(dir,see);const l=sd.length();if(l<1e-9)return;sd.multiplyScalar(w/l);const o=q*12;X[o]=a.x-sd.x;X[o+1]=a.y-sd.y;X[o+2]=a.z-sd.z;X[o+3]=a.x+sd.x;X[o+4]=a.y+sd.y;X[o+5]=a.z+sd.z;X[o+6]=b.x-sd.x;X[o+7]=b.y-sd.y;X[o+8]=b.z-sd.z;X[o+9]=b.x+sd.x;X[o+10]=b.y+sd.y;X[o+11]=b.z+sd.z;for(let i=0;i<4;i++){C[o+i*3]=c[0]*al;C[o+i*3+1]=c[1]*al;C[o+i*3+2]=c[2]*al}q++},W=[1,1,1];
 for(const a of f.A){/* Punkte der Figur an ihrer jetzigen Stelle, ein Stück von der Haut weg */
  const Q=[];let ok=true;for(const j of a.L){const p=P[j],n=p.n,nr=n.geometry.attributes.normal;n.getVertexPosition(p.i,v);nn.fromBufferAttribute(n.geometry.attributes.position,p.i).addScaledVector(pt.fromBufferAttribute(nr,p.i),.05);n.applyBoneTransform(p.i,nn);v.applyMatrix4(n.matrixWorld);nn.applyMatrix4(n.matrixWorld).sub(v);const l=nn.length();if(!isFinite(l)||!l){ok=false;break}nn.multiplyScalar(1/l);Q.push([v.x,v.y,v.z,nn.x,nn.y,nn.z])}if(!ok)continue;
  /* alle ~35 ms springt der Zickzack um */
  if(!a.J||a.t-a.sd>.034){a.sd=a.t;a.J=[...Array(Q.length*3+6)].map(()=>[R148(-1,1),R148(-1,1),R148(-1,1),R148(.25,1)])}
  const al=(1-Math.pow(a.t/a.d,3))*R148(.65,1),j=.026*sc,R=[];for(let i=0;i<Q.length;i++){const A=Q[i],B=Q[i+1],m=B?3:1;for(let s=0;s<m;s++){const u=s/m,z=a.J[i*3+s],h=(.012+(s?.03:.012)*z[3]*(a.big?1.7:1))*sc,g=k=>B?A[k]+(B[k]-A[k])*u:A[k];{const x=g(0)+g(3)*h+z[0]*j,y=g(1)+g(4)*h+z[1]*j,w=g(2)+g(5)*h+z[2]*j,cx=cam.x-x,cy=cam.y-y,cz=cam.z-w,cl=.045*sc/(Math.hypot(cx,cy,cz)||1);/* etwas zur Kamera hin, damit Stofffalten den Blitz nicht zerhacken */R.push([x+cx*cl,y+cy*cl,w+cz*cl])}}}
  const line=(R,w,al)=>{for(let i=0;i<R.length-1;i++){q0.set(R[i][0],R[i][1],R[i][2]);q1.set(R[i+1][0],R[i+1][1],R[i+1][2]);const tp=1-.55*i/R.length;quad(q0,q1,w*.075*tp*sc,a.c,al*.85);quad(q0,q1,w*.021*tp*sc,W,al)}};line(R,a.w,al);
  /* Ausbrecher: ein kurzer Blitz schlägt vom Körper weg in die Luft */
  if(a.sp){const e=Q[Q.length-1],s=a.sp,E=[R[R.length-1]];for(let i=1;i<=4;i++){const u=i/4*s[0]*sc,z=a.J[a.J.length-i];E.push([e[0]+(e[3]+s[1]*.45)*u+z[0]*j*1.5,e[1]+(e[4]+s[2]*.45)*u+z[1]*j*1.5,e[2]+(e[5]+s[3]*.45)*u+z[2]*j*1.5])}line(E,a.w*.75,al)}}
 f.q=q;f.m.geometry.setDrawRange(0,q*6);po.needsUpdate=co.needsUpdate=true}
function all185(){const G3=window.GF_3D;if(!G3||!G3.scene||!G3.l||!window.GFVRM||!S)return;for(const i of [0,1]){try{el185(i,G3,G3.l[i],side185(i))}catch(e){if(!EL185.er){EL185.er=1;console.warn('el185',e)}drop185(i)}}}
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||!o||o.__a185)return;const w=function(){if(o)o();all185()};mk144(w,o);w.__a144=1;w.__a185=1;window.GF_PRER=w},300);
/* der alte weiche Schein entfällt bei der Blitzaura */
{const o=aur143;aur143=function(){const r=o.apply(this,arguments);if(AU143.m&&wears185())AU143.m.grp.visible=false;return r}}
/* nach dem Kampf alles freigeben */
setInterval(()=>{try{if(!F&&!DZ)for(const k in EL185.f)drop185(k)}catch(e){}},1500);
/* ---------- Gezeichnete Figur: dieselben Blitze entlang ihres Umrisses (Punkte: Mitte 0, Füsse 0, Scheitel 1) ---------- */
const UM185=(()=>{const R=[[.05,1.0],[.13,.95],[.17,.87],[.14,.79],[.1,.73],[.17,.67],[.22,.58],[.27,.47],[.3,.38],[.24,.33],[.21,.24],[.23,.13],[.17,.05],[.08,.01]];return R.concat(R.slice().reverse().map(p=>[-p[0],p[1]]))})();
function flat185(g,st,cx,by,H,dt,lite){st.A=(st.A||[]).filter(a=>(a.t+=dt)<a.d);st.nx=(st.nx||0)-dt;const N=UM185.length;if(st.nx<=0){st.nx=R148(.015,.06);const nw=(big)=>st.A.push({i:Math.floor(Math.random()*N),n:big?5+Math.floor(Math.random()*4):2+Math.floor(Math.random()*3),s:Math.random()<.5?-1:1,t:0,d:R148(.07,big?.22:.16),w:big?1.25:R148(.5,.9),c:Math.random()<.2?'#a878ff':Math.random()<.5?'#6ad0ff':'#3a9dff',x:Math.random()<.35,sp:Math.random()<(big?.9:.4)?[R148(-.8,.8),R148(.07,big?.24:.14)]:null,sd:0,P:null});for(let n=lite?R148(4,7):R148(7,14);st.A.length<n;)nw(false);if(Math.random()<.05)for(let i=0;i<3;i++)nw(true)}
 g.save();g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';for(const a of st.A){if(!a.P||a.t-a.sd>.034){a.sd=a.t;const j=H*.016,P=[],at=k=>{const p=UM185[((a.i+k*a.s)%N+N)%N];return a.x?[p[0]*.45,p[1]*.96]:p};for(let k=0;k<=a.n;k++){const p=at(k),q=at(k+1);for(let s=0;s<(k<a.n?3:1);s++){const u=s/3;P.push([(p[0]+(q[0]-p[0])*u)*H+R148(-j,j),-(p[1]+(q[1]-p[1])*u)*H+R148(-j,j)])}}a.P=[P];if(a.sp){const e=P[P.length-1],an=Math.atan2(e[1]+H*.5,e[0])+a.sp[0],E=[e];for(let k=1;k<5;k++)E.push([e[0]+Math.cos(an)*H*a.sp[1]*k/4+R148(-j,j)*1.4,e[1]+Math.sin(an)*H*a.sp[1]*k/4+R148(-j,j)*1.4]);a.P.push(E)}}
  const al=(1-Math.pow(a.t/a.d,3))*R148(.65,1),b=Math.max(.7,H*.0062)*a.w;for(const L of a.P){g.beginPath();L.forEach((p,i)=>i?g.lineTo(cx+p[0],by+p[1]):g.moveTo(cx+p[0],by+p[1]));for(const [w,c,q] of [[7,a.c,.2],[3.2,a.c,.55],[1.1,'#ffffff',1]]){g.globalAlpha=al*q;g.strokeStyle=c;g.lineWidth=b*w;g.stroke()}}}g.restore()}
/* im Kampf und Duell ohne 3D */
const FL185={};
setInterval(()=>{try{if(!F&&!DZ)return;for(const i of [0,1]){const who=i?'foeW':'ayoW',d=DZ||F;if(FL185[i]===d||!side185(i)||!$(who)||is3d171())continue;FL185[i]=d;const st={};add148({f(ctx,a,dt){if((DZ||F)!==d){FL185[i]=null;return false}if(is3d171()||!side185(i)){FL185[i]=null;return false}const w=$(who),fx=$('arena');if(!w)return true;const el=w.querySelector('svg:not(.aura):not(.baura),img')||w,R=box185(el);if(R)flat185(ctx,st,R.x,R.b,R.h,dt,LITE165()||!!window.GF_ECO);return true}})}}catch(e){}},500);
/* Lage der Figur im Effekt-Bild (auch im gedrehten Querformat): über dieselbe Umrechnung wie alle Effekte */
function box185(el){try{const P=P146(el.closest('.unit').id);return {x:P.x,b:P.y+P.w*.66,h:P.w*1.25}}catch(e){return null}}
/* ---------- Held-Seite: die Blitze laufen auch um das Bild deiner Figur ---------- */
let HL185=null;
setInterval(()=>{try{const p=document.querySelector('.portrait');if(!p||F||DZ||!S||!wears185()||document.hidden){if(HL185&&!(p&&p.contains(HL185.c)))HL185=null;return}if(HL185&&p.contains(HL185.c))return;const r=p.getBoundingClientRect();if(r.width<20)return;const c=document.createElement('canvas'),k=Math.min(2,devicePixelRatio||1),W=r.width*1.7,H=r.height*1.24;c.width=W*k;c.height=H*k;c.style.cssText=`position:absolute;left:${-r.width*.35}px;top:${-r.height*.14}px;width:${W}px;height:${H}px;pointer-events:none;z-index:3`;p.appendChild(c);const au=p.querySelector('.aur44');if(au)au.style.display='none';
 const h={c,st:{},l:performance.now()},g=c.getContext('2d');HL185=h;const tick=n=>{if(HL185!==h||!c.isConnected){if(HL185===h)HL185=null;return}const dt=(n-h.l)/1000;if(dt>.03&&!document.hidden){h.l=n;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);flat185(g,h.st,W/2,r.height*1.12,r.height*.98,Math.min(.1,dt),false)}requestAnimationFrame(tick)};requestAnimationFrame(tick)}catch(e){}},400);
/* ---------- Owner: einmal geschenkt und gleich angezogen ---------- */
setInterval(()=>{try{if(!S||!S.intro||S.x185||F||DZ||!isOwnerName())return;const W=wear44();S.x185=1;if(!Array.isArray(W.own))W.own=[];if(!W.own.includes('a_blitz'))W.own.push('a_blitz');W.aura='a_blitz';save();if(S.tab==='ayo')render()}catch(e){}},2000);

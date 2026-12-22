/* ============================================================
   Dorf im Wald – 3D (three.js aus vrm.js)
   ============================================================ */
let D3=null,LIB=null;
function load3D(){if(LIB)return LIB;LIB=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vrm.js?v=11';s.onload=()=>{const f=document.createElement('script');f.src='frost.js?v=62';f.onload=()=>{try{kHookInstall()}catch(e){}res()};f.onerror=()=>res();document.head.appendChild(f)};s.onerror=()=>rej(new Error('vrm'));document.head.appendChild(s)});return LIB}
function D3init(el,lab){
 const T=window.GFVRM&&window.GFVRM.THREE;
 if(!T){el.innerHTML='<div style="position:absolute;inset:0;display:grid;place-items:center;color:#e8f0e0;font-weight:700;background:linear-gradient(#6f9fb8,#c9d8a8)">Der Wald lädt …</div>';
  load3D().then(()=>{if($('d3')===el){el.innerHTML='';D3init(el,lab)}}).catch(()=>{el.innerHTML='<div style="padding:30px;text-align:center">3D konnte nicht laden.</div>'});return}
 try{D3=village(el,lab,T);if(GI&&GI.m&&GI.m.length)D3.members(GI.m.filter(x=>x.n!==S.name))}catch(e){console.error(e);el.innerHTML='<div style="padding:30px;text-align:center">3D wird von diesem Gerät nicht unterstützt.</div>'}
}

function village(el,lab,T){
 const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 if('outputColorSpace' in R)R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.18;
 el.appendChild(R.domElement);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,260);
 /* Himmel */
 const sky=document.createElement('canvas');sky.width=4;sky.height=256;{const g=sky.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#3f7fa8');gr.addColorStop(.55,'#9cc3c8');gr.addColorStop(.8,'#f0d8a6');gr.addColorStop(1,'#e8b87a');g.fillStyle=gr;g.fillRect(0,0,4,256)}
 const skyT=new T.CanvasTexture(sky);if('colorSpace' in skyT)skyT.colorSpace=T.SRGBColorSpace;sc.background=skyT;
 sc.fog=new T.Fog(0xc6d4b0,30,85);
 sc.add(new T.HemisphereLight(0xe8f4ff,0x55704a,1.7));sc.add(new T.AmbientLight(0xffffff,.35));
 const sun=new T.DirectionalLight(0xffe6bf,2.6);sun.position.set(-12,18,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:1,far:60});sun.shadow.bias=-.0008;sc.add(sun);
 /* Texturen */
 const tex=(w,h,draw,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx||1,ry||1);if('colorSpace' in t)t.colorSpace=T.SRGBColorSpace;return t};
 const TX={
  log:tex(64,64,(g,w,h)=>{for(let y=0;y<h;y+=16){const gr=g.createLinearGradient(0,y,0,y+16);gr.addColorStop(0,'#a06b3e');gr.addColorStop(.5,'#8a5a32');gr.addColorStop(1,'#5e3b1f');g.fillStyle=gr;g.fillRect(0,y,w,16)}g.fillStyle='rgba(60,35,15,.5)';for(let i=0;i<5;i++){g.beginPath();g.arc(Math.random()*w,Math.random()*h,2,0,7);g.fill()}},2,2),
  plank:tex(64,64,(g,w,h)=>{for(let x=0;x<w;x+=16){g.fillStyle=x%32?'#8a4a34':'#7a3f2c';g.fillRect(x,0,16,h);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,0,1,h)}},2,1),
  stone:tex(64,64,(g,w,h)=>{g.fillStyle='#8f969b';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=12)for(let x=(y/12%2)*10;x<w;x+=20){g.fillStyle=`hsl(200,4%,${48+Math.random()*16}%)`;g.fillRect(x+1,y+1,18,10)}},2,2),
  shingle:tex(64,64,(g,w,h)=>{for(let y=0;y<h;y+=8)for(let x=(y/8%2)*6;x<w+12;x+=12){g.fillStyle=`hsl(15,${30+Math.random()*10}%,${20+Math.random()*8}%)`;g.fillRect(x,y,11,7)}},3,3),
  grass:tex(128,128,(g,w,h)=>{g.fillStyle='#5f8a3e';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`hsl(${85+Math.random()*25},${35+Math.random()*20}%,${28+Math.random()*18}%)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}},24,24),
  dirt:tex(64,64,(g,w,h)=>{g.fillStyle='#8c6a43';g.fillRect(0,0,w,h);for(let i=0;i<300;i++){g.fillStyle=`hsl(30,${25+Math.random()*15}%,${30+Math.random()*15}%)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}},2,6)
 };
 const mc={};const M=(c,o)=>{const k=c+JSON.stringify(o||{});return mc[k]||(mc[k]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.9,metalness:0,flatShading:true},o||{})))};
 const box=(w,h,d,m,x,y,z)=>{const e=new T.Mesh(new T.BoxGeometry(w,h,d),m);e.position.set(x||0,y||0,z||0);e.castShadow=e.receiveShadow=true;return e};
 const cyl=(rt,rb,h,m,x,y,z,s)=>{const e=new T.Mesh(new T.CylinderGeometry(rt,rb,h,s||8),m);e.position.set(x||0,y||0,z||0);e.castShadow=true;return e};
 const gable=(w,h,d,m)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);const e=new T.Mesh(g,m);e.castShadow=true;return e};
 /* Boden */
 const gnd=new T.Mesh(new T.CircleGeometry(110,64),new T.MeshStandardMaterial({map:TX.grass,roughness:1}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;sc.add(gnd);
 const path=new T.Mesh(new T.PlaneGeometry(2.2,14),new T.MeshStandardMaterial({map:TX.dirt,roughness:1}));path.rotation.x=-Math.PI/2;path.position.set(0,.02,8.2);path.receiveShadow=true;sc.add(path);
 const clear=new T.Mesh(new T.CircleGeometry(12,48),new T.MeshStandardMaterial({color:0x7da24c,roughness:1,transparent:true,opacity:.35}));clear.rotation.x=-Math.PI/2;clear.position.y=.01;sc.add(clear);
 /* Bäume (instanziert) */
 const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
 const trees=[];for(let i=0;i<190;i++){const a=rnd()*Math.PI*2,r=14+Math.pow(rnd(),.7)*40;trees.push([Math.cos(a)*r,Math.sin(a)*r,.8+rnd()*.9,rnd()])}
 for(let i=0;i<10;i++){const a=-Math.PI*.15-rnd()*Math.PI*.7,r=11.5+rnd()*2;trees.push([Math.cos(a)*r,Math.sin(a)*r-2,.7+rnd()*.4,rnd()])}
 const trunkI=new T.InstancedMesh(new T.CylinderGeometry(.18,.28,1.6,6),M(0x5b3a22),trees.length);
 const tiers=[[1.6,1.9,1.4],[1.25,1.6,2.3],[.85,1.3,3.1]].map(([r,h,y])=>{const g=new T.ConeGeometry(r,h,7);g.translate(0,y,0);return new T.InstancedMesh(g,M(0xffffff),trees.length)});
 const mt=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),col=new T.Color();
 trees.forEach(([x,z,s,c],i)=>{q.setFromEuler(new T.Euler(0,c*6,0));mt.compose(v.set(x,.8*s,z),q,new T.Vector3(s,s,s));trunkI.setMatrixAt(i,mt);
  mt.compose(v.set(x,0,z),q,new T.Vector3(s,s,s));col.setHSL(.3+c*.07,.45+c*.15,.18+c*.1);tiers.forEach(t=>{t.setMatrixAt(i,mt);t.setColorAt(i,col)})});
 trunkI.castShadow=true;sc.add(trunkI);tiers.forEach(t=>{t.castShadow=true;sc.add(t)});
 /* Berge in der Ferne */
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2,m=new T.Mesh(new T.ConeGeometry(14+rnd()*10,18+rnd()*16,5),M(0x5d7484));m.position.set(Math.cos(a)*95,6,Math.sin(a)*95);sc.add(m)}
 /* Gras & Blumen */
 const gr=new T.InstancedMesh(new T.ConeGeometry(.06,.35,3),M(0x4f7a2e),700),fl=new T.InstancedMesh(new T.SphereGeometry(.07,5,4),M(0xffffff),120);
 let gi=0;for(let i=0;i<1200&&gi<700;i++){const x=(rnd()-.5)*26,z=(rnd()-.5)*26-1;if(Math.abs(x)<1.3&&z>0)continue;mt.compose(v.set(x,.17,z),q.set(0,0,0,1),new T.Vector3(1,.6+rnd()*.8,1));gr.setMatrixAt(gi++,mt)}gr.count=gi;sc.add(gr);
 for(let i=0;i<120;i++){const x=(rnd()-.5)*24,z=(rnd()-.5)*22;mt.compose(v.set(x,.15,z),q,new T.Vector3(1,1,1));fl.setMatrixAt(i,mt);fl.setColorAt(i,col.setHSL([.0,.12,.6,.8][i%4],.7,.65))}sc.add(fl);
 /* Glühwürmchen */
 const ffN=60,ffG=new T.BufferGeometry(),ffP=new Float32Array(ffN*3),ffS=[];for(let i=0;i<ffN;i++){ffS.push([(rnd()-.5)*26,.6+rnd()*2.4,(rnd()-.5)*24,rnd()*6]);}
 ffG.setAttribute('position',new T.BufferAttribute(ffP,3));const ff=new T.Points(ffG,new T.PointsMaterial({color:0xffe9a0,size:.16,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));sc.add(ff);
 /* Rauch aus dem Schornstein */
 const puff=document.createElement('canvas');puff.width=puff.height=64;{const g=puff.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.5)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
 const smkM=new T.SpriteMaterial({map:new T.CanvasTexture(puff),color:0xdddddd,transparent:true,opacity:.35,depthWrite:false});const smk=[];
 /* ---------- Gebäude ---------- */
 const PLOT={huette:[0,-1.6,0],holz:[-4,3.4,.55],stein:[4,3.4,-.55],lager:[-5.3,-1.2,.25],schmiede:[5.3,-1.2,-.25],training:[0,8.6,0]};
 const G={},LB={};let chim=null;
 function mkHuette(l){const g=new T.Group(),w=3.4,d=2.8,h=2,log=M(0xffffff,{map:TX.log});
  g.add(box(w,h,d,log,0,h/2,0));const rf=gable(w+.7,1.4,d+.7,M(0xffffff,{map:TX.shingle}));rf.position.y=h;g.add(rf);
  g.add(box(.8,1.35,.08,M(0x3e2412),0,.68,d/2+.03));
  const win=M(0xffd27a,{emissive:0xffb347,emissiveIntensity:1.2});g.add(box(.55,.45,.06,win,-1,1.2,d/2+.03));g.add(box(.55,.45,.06,win,1,1.2,d/2+.03));
  g.add(box(.45,1.2,.45,M(0xffffff,{map:TX.stone}),1.1,h+.9,-.4));chim=new T.Vector3(1.1,h+1.6,-.4);
  if(l>=3){g.add(box(w+.4,.15,1.1,M(0x6e4a2c),0,.08,d/2+.55));[-1.5,1.5].forEach(x=>g.add(cyl(.07,.07,1.6,M(0x5b3a22),x,.8,d/2+1)));const pr=box(w+.6,.08,1.3,M(0xffffff,{map:TX.shingle}),0,1.62,d/2+.6);pr.rotation.x=.18;g.add(pr)}
  if(l>=5){const a=new T.Group();a.add(box(1.8,1.5,2,log,0,.75,0));const r2=gable(2.3,.9,2.4,M(0xffffff,{map:TX.shingle}));r2.position.y=1.5;a.add(r2);a.add(box(.45,.35,.06,win,0,.95,1.03));a.position.set(-2.8,0,-.2);g.add(a)}
  if(l>=8){g.add(box(w-.6,1.3,d-.4,log,0,h+.65,0));rf.position.y=h+1.3;rf.scale.set(.85,.9,.85);g.add(box(.5,.4,.06,win,0,h+.75,(d-.4)/2+.03))}
  if(l>=12){const t=new T.Group();t.add(box(1.2,4.2,1.2,M(0xffffff,{map:TX.stone}),0,2.1,0));const tr=new T.Mesh(new T.ConeGeometry(1.1,1.4,4),M(0xffffff,{map:TX.shingle}));tr.position.y=4.9;tr.rotation.y=Math.PI/4;t.add(tr);t.add(cyl(.03,.03,1.6,M(0x333333),0,6.2,0));const fl=box(.8,.5,.02,M(0xc0392b),.4,6.6,0);t.add(fl);t.position.set(2.8,0,-.6);g.add(t)}
  if(l>=16){[-2,2].forEach(x=>{g.add(box(.08,1.6,.6,M(0x8e2b2b),x,1.2,d/2+.05))})}
  const s=1+.015*l;g.scale.set(s,s,s);return g}
 function mkHolz(l){const g=new T.Group(),wd=M(0x5b3a22);[[-1.2,-.8],[1.2,-.8],[-1.2,.8],[1.2,.8]].forEach(([x,z])=>g.add(cyl(.08,.08,1.8,wd,x,.9,z)));
  const r=box(2.8,.08,2.1,M(0xffffff,{map:TX.plank}),0,1.85,0);r.rotation.x=.12;g.add(r);
  const n=Math.min(14,3+l),lm=M(0x9a6a3e);for(let i=0;i<n;i++){const row=Math.floor(i/4),c=cyl(.16,.16,1.6,lm,0,.16+row*.3,-.6+(i%4)*.38,7);c.rotation.z=Math.PI/2;c.position.x=-.2+row*.05;g.add(c)}
  g.add(cyl(.32,.36,.5,M(0x7a5232),1.7,.25,.9,9));const ax=cyl(.03,.03,.9,M(0x6b4a2a),1.7,.75,.9);ax.rotation.z=.6;g.add(ax);g.add(box(.25,.18,.04,M(0x9aa3a8,{metalness:.6,roughness:.4}),1.48,1.05,.9));return g}
 function mkStein(l){const g=new T.Group(),rm=M(0x8a9096);const big=new T.Mesh(new T.DodecahedronGeometry(1.4,0),rm);big.position.set(-.3,1,-.5);big.scale.set(1.2,.9,1);big.castShadow=true;g.add(big);
  const n=Math.min(12,2+l);for(let i=0;i<n;i++){const s=new T.Mesh(new T.DodecahedronGeometry(.22+rnd()*.15,0),M(0x9aa1a6));s.position.set(.6+(i%4)*.35,.2+Math.floor(i/4)*.25,.7+rnd()*.3);s.castShadow=true;g.add(s)}
  g.add(box(1,.45,.7,M(0xffffff,{map:TX.plank}),1.5,.5,-.3));[[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]].forEach(([x,z])=>{const wh=cyl(.18,.18,.06,M(0x3a2a1a),1.5+x,.18,-.3+z,10);wh.rotation.x=Math.PI/2;g.add(wh)});return g}
 function mkLager(l){const g=new T.Group(),w=3.2+.06*l,h=1.9+.03*l,d=2.6;g.add(box(w,h,d,M(0xffffff,{map:TX.plank}),0,h/2,0));const r=gable(w+.5,1.3,d+.5,M(0xffffff,{map:TX.shingle}));r.position.y=h;g.add(r);
  g.add(box(1.4,1.4,.06,M(0x5a2a1c),0,.7,d/2+.03));const xm=M(0xe8dcc0);[-.6,.6].forEach(a=>{const b=box(1.85,.09,.07,xm,0,.7,d/2+.07);b.rotation.z=a*1.25;g.add(b)});return g}
 function mkSchmiede(l){const g=new T.Group(),w=3,h=1.8,d=2.4;g.add(box(w,h,d,M(0xffffff,{map:TX.stone}),0,h/2,0));const r=gable(w+.5,1.1,d+.5,M(0xffffff,{map:TX.shingle}));r.position.y=h;g.add(r);
  g.add(box(.6,1.6,.6,M(0xffffff,{map:TX.stone}),-.9,h+.8,-.4));
  g.add(box(1.1,.7,.8,M(0x55595d),.9,.35,d/2+.7));g.add(box(.9,.15,.6,M(0xff7a1a,{emissive:0xff5a00,emissiveIntensity:2}),.9,.75,d/2+.7));
  g.add(box(.5,.3,.25,M(0x2d3134,{metalness:.7,roughness:.35}),-.6,.55,d/2+.8));g.add(box(.25,.4,.2,M(0x2d3134),-.6,.2,d/2+.8));
  const pl=new T.PointLight(0xff7a2a,2.2,6,2);pl.position.set(.9,1.2,d/2+.9);g.add(pl);g.userData.fire=pl;return g}
 function mkTraining(l){const g=new T.Group(),wd=M(0x6b4a2a);const n=14;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;g.add(cyl(.06,.06,.8,wd,Math.cos(a)*2.4,.4,Math.sin(a)*2.4))}
  const rail=new T.Mesh(new T.TorusGeometry(2.4,.04,4,28),wd);rail.rotation.x=Math.PI/2;rail.position.y=.65;g.add(rail);
  const dm=Math.min(4,1+Math.floor(l/2));for(let i=0;i<dm;i++){const x=-1+i*.7*(i%2?1:-1),z=-.4+i*.3,d=new T.Group();d.add(cyl(.05,.05,1.6,wd,0,.8,0));d.add(cyl(.22,.25,.7,M(0xc9a86a),0,1.2,0));const hd=new T.Mesh(new T.SphereGeometry(.18,8,6),M(0xd8bd85));hd.position.y=1.75;d.add(hd);const ar=box(1,.08,.08,wd,0,1.35,0);d.add(ar);d.position.set(x,0,z);g.add(d)}
  return g}
 const MK={huette:mkHuette,holz:mkHolz,stein:mkStein,lager:mkLager,schmiede:mkSchmiede,training:mkTraining};
 function mkPlot(){const g=new T.Group();const ring=new T.Mesh(new T.RingGeometry(1.5,1.75,40),new T.MeshBasicMaterial({color:0xf2c46d,transparent:true,opacity:.75}));ring.rotation.x=-Math.PI/2;ring.position.y=.04;g.add(ring);g.userData.ring=ring;
  [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]].forEach(([x,z])=>g.add(cyl(.05,.07,.7,M(0x8a6a44),x,.35,z,5)));const sg=box(.9,.5,.06,M(0xffffff,{map:TX.plank}),0,.8,1.25);g.add(sg);g.add(cyl(.04,.04,.8,M(0x5b3a22),0,.4,1.22));return g}
 const BH={huette:3.9,holz:2.3,stein:2.4,lager:3.6,schmiede:3.2,training:2.2};
 function place(k,anim){if(G[k]){sc.remove(G[k]);G[k]=null}const l=bl(k),P=PLOT[k];if(!l&&!bUnlocked(k))return;
  const g=l?MK[k](l):mkPlot();g.position.set(P[0],0,P[1]);g.rotation.y=P[2];g.userData.k=k;g.traverse(o=>{o.userData.k=k});sc.add(g);G[k]=g;
  if(anim){g.userData.pop=performance.now();dust(P[0],P[1])}}
 /* Staub-Wolke beim Bauen */
 const dusts=[];function dust(x,z){for(let i=0;i<18;i++){const s=new T.Sprite(smkM.clone());s.material.opacity=.6;s.position.set(x+(rnd()-.5)*2,.3,z+(rnd()-.5)*2);s.scale.setScalar(.6);sc.add(s);dusts.push({s,vx:(rnd()-.5)*2,vy:1+rnd(),vz:(rnd()-.5)*2,t:0})}}
 /* ---------- Labels ---------- */
 function labels(){lab.innerHTML='';MEM.labs={};BORD.forEach(k=>{const l=bl(k);if(!l&&!bUnlocked(k))return;const d=document.createElement('div');d.className='lab'+(l?'':' new');d.dataset.k=k;
  d.innerHTML=`<div class="bubw"></div><div class="t">${l?BLD[k].n+'<small>'+l+'</small>':'Bauplatz: '+BLD[k].n}</div>`;d.onclick=e=>{const b=e.target.closest('.bub');if(b){collect(k);topUpd();refresh();return}bldOpen(k)};lab.appendChild(d);LB[k]=d});refresh();memLabels()}
 function refresh(){for(const k of ['holz','stein']){const d=LB[k];if(!d)continue;const v=Math.floor(S.stock[k]||0),w=d.querySelector('.bubw');const h=v>=1?`<div class="bub">${svg(BLD[k].res)}${fmt(v)}${v>=cap()?' voll':''}</div>`:'';if(w.innerHTML!==h)w.innerHTML=h}}
 /* ---------- Eigene Figur ---------- */
 let vrm=null,vrmK='';
 function figure(){const k=S.fig==='f'?'f':'m',kk=k+(S.out||0);if(vrmK===kk)return;vrmK=kk;if(vrm){sc.remove(vrm.scene);vrm=null}
  window.GFVRM.parse(k).then(v=>{if(vrmK!==kk)return;vrm=v;v.scene.position.set(1.5,0,1.25);v.scene.scale.setScalar(1.15);v.scene.rotation.y=-.35;v.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});
   gfOutfit(v,OUTF[S.out||0].c,k);const H=v.humanoid,n=b=>H.getNormalizedBoneNode(b);try{n('leftUpperArm').rotation.z=1.2;n('rightUpperArm').rotation.z=-1.2;n('leftLowerArm').rotation.z=.15;n('rightLowerArm').rotation.z=-.15}catch(e){}
   sc.add(v.scene)}).catch(()=>{})}
 /* ---------- Gildenmitglieder: eigenes Haus, Fahne in Outfit-Farbe, Figur ---------- */
 const MEM={g:new T.Group(),list:[],key:'',labs:{},figs:[],tmpl:{}};sc.add(MEM.g);const treeR=trees.map(([x,z])=>Math.hypot(x,z));
 function treesClear(R){trees.forEach(([x,z,s,c],i)=>{const k=treeR[i]<R?1e-4:s;q.setFromEuler(new T.Euler(0,c*6,0));mt.compose(v.set(x,.8*s,z),q,new T.Vector3(k,k,k));trunkI.setMatrixAt(i,mt);
  mt.compose(v.set(x,0,z),q,new T.Vector3(k,k,k));tiers.forEach(t=>t.setMatrixAt(i,mt))});trunkI.instanceMatrix.needsUpdate=true;tiers.forEach(t=>t.instanceMatrix.needsUpdate=true)}
 function memPos(i,n){const outer=i>=10,idx=outer?i-10:i,cnt=outer?n-10:Math.min(n,10),R=outer?17.5:12.4,sp=Math.min(.84,.12*(cnt-1)),a=cnt<=1?Math.PI*1.5:Math.PI*(1.5-sp/2+sp*idx/(cnt-1));
  return {x:Math.cos(a)*R,z:Math.sin(a)*R,ry:Math.atan2(-Math.cos(a),-Math.sin(a))}}
 function skClone(src){const sL=new Map(),cL=new Map(),c=src.clone();const par=(a,b,f)=>{f(a,b);for(let i=0;i<a.children.length;i++)par(a.children[i],b.children[i],f)};
  par(src,c,(a,b)=>{sL.set(b,a);cL.set(a,b)});c.traverse(n=>{if(!n.isSkinnedMesh)return;const sm=sL.get(n);n.skeleton=sm.skeleton.clone();n.bindMatrix.copy(sm.bindMatrix);n.skeleton.bones=sm.skeleton.bones.map(b=>cL.get(b));n.bind(n.skeleton,n.bindMatrix)});return c}
 function tmpl(sex){return MEM.tmpl[sex]||(MEM.tmpl[sex]=window.GFVRM.parse(sex).then(v=>{const H=v.humanoid,n=b=>H.getNormalizedBoneNode(b);
  try{n('leftUpperArm').rotation.z=1.2;n('rightUpperArm').rotation.z=-1.2;n('leftLowerArm').rotation.z=.15;n('rightLowerArm').rotation.z=-.15}catch(e){}v.update(0);v.scene.updateMatrixWorld(true);return v}))}
 function memFig(m,P,slot){tmpl(m.fig==='f'?'f':'m').then(v=>{if(MEM.key!==slot.key)return;let c;try{c=skClone(v.scene)}catch(e){return}
   c.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;if(Array.isArray(o.material))o.material=o.material.map(x=>/TOPS|BOTTOMS|ONEPIECE/i.test(x.name||'')?x.clone():x);else if(/TOPS|BOTTOMS|ONEPIECE/i.test(o.material.name||''))o.material=o.material.clone()}});
   try{gfOutfit({scene:c},OUTF[Math.max(0,Math.min(OUTF.length-1,+m.out||0))].c,m.fig==='f'?'f':'m')}catch(e){}
   const dx=-Math.sin(P.ry),dz=-Math.cos(P.ry);c.position.set(P.x-Math.sin(P.ry+Math.PI)*1.9,0,P.z-Math.cos(P.ry+Math.PI)*1.9);c.rotation.y=P.ry;c.scale.setScalar(1.05);c.userData.ry=P.ry;c.userData.mem=m.n;
   c.traverse(o=>{o.userData.mem=m.n});MEM.g.add(c);MEM.figs.push(c)}).catch(()=>{})}
 function members(list){list=(list||[]).slice(0,19);const key=JSON.stringify(list.map(m=>[m.n,m.l,m.fig,m.out,m.h]));
  if(key!==MEM.key){MEM.key=key;MEM.list=list;while(MEM.g.children.length)MEM.g.remove(MEM.g.children[0]);MEM.figs=[];
   treesClear(list.length?(list.length>10?21.5:16.5):0);const slot={key};const c0=chim;
   const showFig=list.map((m,i)=>i).sort((a,b)=>(list[b].on-list[a].on)||(list[b].l-list[a].l)).slice(0,5);
   list.forEach((m,i)=>{const P=memPos(i,list.length),h=mkHuette(Math.max(1,Math.min(8,+m.h||1)));h.scale.multiplyScalar(.62);h.position.set(P.x,0,P.z);h.rotation.y=P.ry;h.traverse(o=>{o.userData.mem=m.n});MEM.g.add(h);
    const oc=OUTF[Math.max(0,Math.min(OUTF.length-1,+m.out||0))].c,fx=P.x+Math.cos(P.ry)*1.6,fz=P.z-Math.sin(P.ry)*1.6;
    MEM.g.add(cyl(.05,.05,2.6,M(0x5b3a22),fx,1.3,fz));const fl=box(.75,.5,.03,M(oc),fx+.38*Math.cos(P.ry),2.35,fz-.38*Math.sin(P.ry));fl.rotation.y=P.ry;MEM.g.add(fl);
    if(showFig.includes(i))memFig(m,P,slot)});chim=c0}
  else MEM.list=list;memLabels()}
 function memLabels(){if(!lab)return;Object.values(MEM.labs).forEach(d=>d.remove());MEM.labs={};
  MEM.list.forEach((m,i)=>{const d=document.createElement('div');d.className='lab mlab';d.innerHTML=`<div class="t"><i class="${m.on?'on':''}"></i>${esc(m.n)}<small>Lv ${+m.l||1}</small></div>`;d.onclick=()=>memInfo(m);lab.appendChild(d);MEM.labs[m.n]=d})}
 function memInfo(m){const R=rankOf(+m.l||1);sfx('click');modal(`<button class="x" onclick="closeModal()">×</button><h2>${esc(m.n)}</h2><div class="row" style="gap:10px;margin-bottom:10px"><span class="rkb" style="background:${R.c}">${R.r}</span><b>Level ${+m.l||1}</b><span class="mut">${m.on?'· online':''}</span></div>
  <div class="sm mut">Wohnt in eurem Gildendorf. Hütte Stufe ${+m.h||1}.</div><button class="btn w" style="margin-top:12px" onclick="closeModal();setTab('gilde')">Zur Gilde</button>`)}
 /* ---------- Kamera ---------- */
 const tgt=new T.Vector3(0,.8,2.6);let az=0,el0=.7,rad=23,drag=null,pinch=0,moved=0,lastInt=0;
 function camUpd(){cam.position.set(tgt.x+Math.sin(az)*Math.cos(el0)*rad,tgt.y+Math.sin(el0)*rad,tgt.z+Math.cos(az)*Math.cos(el0)*rad);cam.lookAt(tgt)}
 const cv=R.domElement,ptr=new Map();
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);moved=0;lastInt=performance.now()});
 cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const p=ptr.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];ptr.set(e.pointerId,[e.clientX,e.clientY]);moved+=Math.abs(dx)+Math.abs(dy);lastInt=performance.now();
  if(ptr.size===2){const [a,b]=[...ptr.values()],dd=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)rad=clamp(rad*pinch/dd,12,32);pinch=dd}
  else{az=clamp(az-dx*.006,-1.1,1.1);el0=clamp(el0+dy*.004,.32,1.05)}camUpd()});
 const up=e=>{ptr.delete(e.pointerId);if(ptr.size<2)pinch=0;if(moved<8&&e.type==='pointerup')pick(e)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{rad=clamp(rad+e.deltaY*.02,12,32);camUpd();e.preventDefault()},{passive:false});
 const rc=new T.Raycaster(),mv=new T.Vector2();
 function pick(e){const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);rc.setFromCamera(mv,cam);
  const hit=rc.intersectObjects(Object.values(G).filter(Boolean).concat([MEM.g]),true)[0];if(!hit)return;if(hit.object.userData.k)bldOpen(hit.object.userData.k);else if(hit.object.userData.mem){const m=MEM.list.find(x=>x.n===hit.object.userData.mem);m&&memInfo(m)}}
 /* ---------- Schleife ---------- */
 let run=true,raf=0,last=performance.now(),acc=0;const pv=new T.Vector3();
 function size(){const w=el.clientWidth||1,h=el.clientHeight||1;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?56:38;rad=clamp(rad,12,32);cam.updateProjectionMatrix()}
 const ro=new ResizeObserver(size);ro.observe(el);size();camUpd();
 function frame(t){raf=requestAnimationFrame(frame);if(!run||document.hidden)return;const dt=Math.min(.1,(t-last)/1000);acc+=t-last;last=t;
  if(acc<(performance.now()-lastInt<1500?15:30))return;acc=0;
  const s=t/1000;
  for(let i=0;i<ffN;i++){const f=ffS[i];ffP[i*3]=f[0]+Math.sin(s*.5+f[3])*.8;ffP[i*3+1]=f[1]+Math.sin(s*.9+f[3]*2)*.3;ffP[i*3+2]=f[2]+Math.cos(s*.4+f[3])*.8}ffG.attributes.position.needsUpdate=true;ff.material.opacity=.55+.35*Math.sin(s*2);
  if(chim&&G.huette&&smk.length<14&&rnd()<.08){const sp=new T.Sprite(smkM.clone());const wp=chim.clone().multiplyScalar(G.huette.scale.x).add(G.huette.position);sp.position.copy(wp);sp.scale.setScalar(.4);sc.add(sp);smk.push({s:sp,t:0})}
  for(let i=smk.length-1;i>=0;i--){const m=smk[i];m.t+=dt;m.s.position.y+=dt*.7;m.s.position.x+=dt*.25;m.s.scale.setScalar(.4+m.t*.6);m.s.material.opacity=Math.max(0,.4-m.t*.12);if(m.t>3.3){sc.remove(m.s);smk.splice(i,1)}}
  for(let i=dusts.length-1;i>=0;i--){const d=dusts[i];d.t+=dt;d.s.position.x+=d.vx*dt;d.s.position.y+=d.vy*dt;d.s.position.z+=d.vz*dt;d.s.scale.setScalar(.6+d.t*1.4);d.s.material.opacity=Math.max(0,.6-d.t*.6);if(d.t>1){sc.remove(d.s);dusts.splice(i,1)}}
  for(const k in G){const g=G[k];if(!g)continue;if(g.userData.pop){const p=Math.min(1,(t-g.userData.pop)/600),e=1+Math.sin(p*Math.PI)*.12;const b=k==='huette'?1+.015*bl(k):1;g.scale.set(b*e*p+.0001,b*p*e+.0001,b*e*p+.0001);if(p>=1)g.userData.pop=0}
   if(g.userData.ring)g.userData.ring.material.opacity=.45+.35*Math.sin(s*3);if(g.userData.fire)g.userData.fire.intensity=1.8+Math.sin(s*13)*.5+Math.sin(s*7)*.3}
  if(vrm){vrm.update(dt);const sp=vrm.humanoid.getNormalizedBoneNode('spine');if(sp)sp.rotation.x=Math.sin(s*1.6)*.025}
  if(performance.now()-lastInt>4000){az+=Math.sin(s*.15)*.0004;camUpd()}
  R.render(sc,cam);
  const W=el.clientWidth,H=el.clientHeight;for(const k in LB){const d=LB[k],P=PLOT[k];pv.set(P[0],(bl(k)?BH[k]*(k==='huette'?1+.015*bl(k)+(bl(k)>=8?.35:0):1):1.4)+.2,P[1]).project(cam);
   if(pv.z>1){d.style.display='none';continue}d.style.display='';d.style.left=((pv.x+1)/2*W)+'px';d.style.top=((1-pv.y)/2*H)+'px'}
  MEM.list.forEach((m,i)=>{const d=MEM.labs[m.n];if(!d)return;const P=memPos(i,MEM.list.length);pv.set(P.x,3.1,P.z).project(cam);if(pv.z>1||Math.abs(pv.x)>1.1){d.style.display='none';return}d.style.display='';d.style.left=((pv.x+1)/2*W)+'px';d.style.top=((1-pv.y)/2*H)+'px'});
  MEM.figs.forEach((f,i)=>{f.rotation.y=f.userData.ry+Math.sin(s*.6+i*1.7)*.25;f.position.y=Math.abs(Math.sin(s*1.8+i))*.02})}
 raf=requestAnimationFrame(frame);
 BORD.forEach(k=>place(k));labels();figure();
 return {pause(){run=false},resume(){if(!$('d3')||!$('d3').contains(cv)){const e=$('d3');if(e){e.appendChild(cv);el=e;ro.disconnect();ro.observe(e);lab=$('dlab');labels()}}run=true;last=performance.now();size()},
  refresh,figure,members,build(k){place(k,true);BORD.forEach(x=>{if(!G[x])place(x)});labels()}}
}

/* ============================================================
   Kampf-Umgebung pro Gebiet (ersetzt die alte Eis-Arena).
   Wird von frost.js über window.GF_ENV(scene) aufgerufen.
   Alles Statische wird zu wenigen Meshes zusammengefasst → flüssig.
   ============================================================ */
const ENV={
 waldrand:{sky:['#6fb0e0','#c4e2d6','#f3e6bc'],fog:['#c2d8b6',11,42],gnd:'#5e8d3c',gn2:'#78a846',hemi:['#f2fbff','#55703c',1.25],sun:['#fff0cc',1.7],rim:[.3,.3,.12],pt:{c:'#fff2a8',n:50,up:.12,sz:.05}},
 moor:{sky:['#2c403b','#6a8276','#a2b6a4'],fog:['#7d9286',6,26],gnd:'#3e4c33',gn2:'#4e5e3c',hemi:['#d0e6d8','#34402e',1.45],sun:['#d6ecdc',1.1],rim:[.16,.42,.26],pt:{c:'#b6ff9a',n:34,up:.05,sz:.08,glow:1}},
 schlucht:{sky:['#e7a05a','#f2c98c','#f8e8c6'],fog:['#dcb88c',12,48],gnd:'#a8855a',gn2:'#bb976a',hemi:['#fff2dc','#6e4c2c',1.3],sun:['#ffd8a0',1.8],rim:[.46,.3,.12],pt:{c:'#ecd2a6',n:46,up:.02,sz:.04,wind:1}},
 ruinen:{sky:['#28224c','#62579a','#cca0ba'],fog:['#665a7c',8,34],gnd:'#6a6672',gn2:'#7a7684',tiles:1,hemi:['#d8d4ff','#3c3650',1.4],sun:['#c8d0ff',1.3],rim:[.32,.3,.6],pt:{c:'#c8ecff',n:28,up:.06,sz:.07,glow:1}},
 vulkan:{sky:['#1c0a06','#76280f','#ff8030'],fog:['#55241a',8,34],gnd:'#33292a',gn2:'#43373a',lava:1,hemi:['#ffc0a0','#2e140c',1.55],sun:['#ffa060',1.6],rim:[.62,.24,.06],pt:{c:'#ff9a3a',n:60,up:.55,sz:.05,glow:1}},
 gipfel:{sky:['#3a8ce8','#a6d4ff','#ffffff'],fog:['#e4f2ff',16,60],gnd:'#cfd4dc',gn2:'#e4e8ee',clouds:1,hemi:['#ffffff','#90a0bc',1.35],sun:['#ffffff',1.8],rim:[.18,.47,.78],pt:{c:'#ffffff',n:40,up:0,sz:.04,wind:2}},
 abgrund:{sky:['#07040e','#211336','#46206a'],fog:['#22163a',7,28],gnd:'#2a2038',gn2:'#362a4a',crystal:1,hemi:['#c8aaff','#1c1428',1.6],sun:['#c49cff',1.2],rim:[.46,.22,.78],pt:{c:'#d0a0ff',n:46,up:.25,sz:.06,glow:1}},
 arena:{sky:['#f0a45c','#f6cf96','#fbeacb'],fog:['#e8c89a',14,50],gnd:'#c9a878',gn2:'#d6b88a',hemi:['#fff4e0','#7a5a3a',1.35],sun:['#ffe0b0',1.8],rim:[.45,.32,.16],pt:{c:'#ffe2a8',n:36,up:.04,sz:.04,wind:.6}},
 thron:{sky:['#ffffff','#ddd2ff','#8a7ad8'],fog:['#e8e0ff',12,50],gnd:'#e6e4ef',gn2:'#f6f6fb',tiles:1,frag:1,hemi:['#ffffff','#9a8ad8',1.3],sun:['#fff6e6',1.7],rim:[.6,.52,.86],pt:{c:'#ffe8a8',n:46,up:.2,sz:.05,glow:1}}
};
/* Farben der alten Monster je Gebiet: h=Kleidung/Panzer, l=Leuchtfarbe, u=Haut | c=Körper, a=Augen (Tiere) */
const MONPAL={
 waldrand:{h:0x5a4a2a,l:0xffc23a,u:0x7fa75b,c:0x6e5c48,a:0xffcf40},
 moor:{h:0x2f4a36,l:0x9dff6a,u:0x8aa48a,c:0x3d5a3a,a:0xb8ff5a},
 schlucht:{h:0x6a4628,l:0xffa236,u:0xa8744e,c:0x8a6440,a:0xffb040},
 ruinen:{h:0x4a4458,l:0xff6a44,u:0xb0a8c8,c:0x5a5070,a:0xff6a44},
 vulkan:{h:0x2c1410,l:0xff6a1a,u:0x6e3a2a,c:0x6a1c12,a:0xff8a2a},
 gipfel:{h:0x5a78b8,l:0x9fe8ff,u:0xd8e6ff,c:0x4a78b8,a:0xbff4ff},
 abgrund:{h:0x2a2040,l:0xc070ff,u:0x5a4a78,c:0x3a2458,a:0xc060ff},
 thron:{h:0xd8d4ec,l:0xb48aff,u:0xf0eaff,c:0x3a2a5a,a:0xe0c8ff}
};
let TOONG2=null;
function gfEnv(scene){const T=window.GFVRM&&window.GFVRM.THREE;if(!T||!window.GF_ENVREG)return null;const reg=window.GF_ENVREG,E=ENV[reg]||ENV.waldrand;
 /* Himmel als großer Verlauf */
 const cv=document.createElement('canvas');cv.width=4;cv.height=256;{const g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,E.sky[0]);gr.addColorStop(.55,E.sky[1]);gr.addColorStop(1,E.sky[2]);g.fillStyle=gr;g.fillRect(0,0,4,256)}
 const sk=new T.CanvasTexture(cv);sk.colorSpace=T.SRGBColorSpace;scene.background=sk;scene.fog=new T.Fog(E.fog[0],E.fog[1],E.fog[2]);
 scene.add(new T.HemisphereLight(E.hemi[0],E.hemi[1],E.hemi[2]));const sun=new T.DirectionalLight(E.sun[0],E.sun[1]);sun.position.set(4,7,4);scene.add(sun);
 if(window.GF_RIMV){window.GF_RIMV[0]=E.rim[0];window.GF_RIMV[1]=E.rim[1];window.GF_RIMV[2]=E.rim[2]}
 if(!TOONG2){const d=new Uint8Array([90,165,225,255]);TOONG2=new T.DataTexture(d,4,1,T.RedFormat);TOONG2.minFilter=TOONG2.magFilter=T.NearestFilter;TOONG2.needsUpdate=true}
 /* Bausteine: werden am Ende zu je einem Mesh zusammengefügt */
 const parts=[],glows=[],col=new T.Color(),m4=new T.Matrix4(),q=new T.Quaternion(),e3=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3();
 let seed=reg.length*977+13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const add=(geo,c,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,glow)=>{const g=geo.index?geo.toNonIndexed():geo.clone();g.deleteAttribute('uv');
  m4.compose(v1.set(x,y,z),q.setFromEuler(e3.set(rx,ry,rz)),v2.set(sx,sy,sz));g.applyMatrix4(m4);g.computeVertexNormals();col.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)col.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));(glow?glows:parts).push(g)};
 const G={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,7),cone:new T.ConeGeometry(1,1,6),ico:new T.IcosahedronGeometry(1,0),dod:new T.DodecahedronGeometry(1,0),oct:new T.OctahedronGeometry(1,0),sph:new T.IcosahedronGeometry(1,1)};
 const bg=(f,n,z0,z1,xr)=>{for(let i=0;i<n;i++)f((rnd()-.5)*(xr||40),-(z0+rnd()*(z1-z0)),i)};
 const side=(f,n)=>{for(let i=0;i<n;i++)f((i%2?1:-1)*(5.5+rnd()*7),-2.5-rnd()*6,i)};
 /* Boden */
 const gt=document.createElement('canvas');gt.width=gt.height=128;{const g=gt.getContext('2d');g.fillStyle=E.gnd;g.fillRect(0,0,128,128);
  if(E.tiles)for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){g.fillStyle=((x+y)/32)%2?E.gnd:E.gn2;g.fillRect(x+1,y+1,30,30)}
  for(let i=0;i<900;i++){g.fillStyle=rnd()<.5?E.gn2:'rgba(0,0,0,.1)';g.fillRect(rnd()*128,rnd()*128,2,2)}
  if(E.lava){g.strokeStyle='#ff7a2a';g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();let x=rnd()*128,y=rnd()*128;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(rnd()-.5)*40;y+=(rnd()-.5)*40;g.lineTo(x,y)}g.stroke()}}}
 const gtx=new T.CanvasTexture(gt);gtx.wrapS=gtx.wrapT=T.RepeatWrapping;gtx.repeat.set(E.tiles?16:24,E.tiles?16:24);gtx.colorSpace=T.SRGBColorSpace;
 const gm=new T.MeshLambertMaterial({map:gtx});if(E.lava){gm.emissive=new T.Color('#ff5a10');gm.emissiveMap=gtx;gm.emissiveIntensity=.35}
 const gnd=new T.Mesh(new T.PlaneGeometry(120,120),gm);gnd.rotation.x=-Math.PI/2;gnd.position.y=-.005;scene.add(gnd);
 /* Kreis, auf dem gekämpft wird */
 const ring=new T.Mesh(new T.RingGeometry(2.55,2.62,64),new T.MeshBasicMaterial({color:E.pt.c,transparent:true,opacity:.35,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.006;scene.add(ring);
 const extra=[];
 if(reg==='waldrand'){const tree=(x,z)=>{const s=1+rnd()*.8,c=['#4f8a3a','#5f9a42','#3f7a34'][Math.floor(rnd()*3)];add(G.cyl,'#6b4a2c',x,1.1*s,z,0,0,0,.2*s,2.2*s,.2*s);
   for(let k=0;k<4;k++)add(G.ico,c,x+(rnd()-.5)*1.2*s,(2.4+rnd()*1.1)*s,z+(rnd()-.5)*1.2*s,rnd(),rnd(),0,(.9+rnd()*.5)*s,(.8+rnd()*.4)*s,(.9+rnd()*.5)*s)};
  bg(tree,34,7,26);side(tree,6);bg((x,z)=>add(G.ico,'#4a7f32',x,.2,z,0,rnd(),0,.5+rnd()*.4,.35+rnd()*.25,.5+rnd()*.4),22,3.5,12,24);
  bg((x,z)=>{add(G.cyl,'#efe6d2',x,.08,z,0,0,0,.03,.16,.03);add(G.sph,'#b8402e',x,.18,z,0,0,0,.09,.06,.09)},8,3,7,14);
  /* Hütte im Hintergrund */
  add(G.box,'#7a5634',-5.5,.9,-9,0,.4,0,2.4,1.8,2);add(G.cone,'#5a3a24',-5.5,2.3,-9,0,.4+Math.PI/4,0,2.1,1.2,2.1);add(G.box,'#ffd27a',-5.1,.8,-8.05,0,.4,0,.4,.4,.05,1)}
 if(reg==='moor'){const dead=(x,z)=>{const s=.8+rnd()*.8;add(G.cyl,'#3a332c',x,1.5*s,z,0,0,(rnd()-.5)*.3,.16*s,3*s,.16*s);for(let k=0;k<3;k++)add(G.cyl,'#3a332c',x+(k%2?1:-1)*.35*s,(1.6+k*.5)*s,z,0,0,(k%2?1:-1)*(.8+rnd()*.4),.05*s,1.2*s,.05*s)};
  bg(dead,22,6,24);side(dead,4);bg((x,z)=>{for(let k=0;k<4;k++)add(G.cone,'#5a6a3a',x+rnd()*.4,.35,z+rnd()*.4,0,0,(rnd()-.5)*.3,.03,.7+rnd()*.5,.03)},18,3,10,22);
  const wm=new T.MeshPhongMaterial({color:'#24352f',shininess:90,specular:new T.Color('#9ab0a8'),transparent:true,opacity:.85});bg((x,z)=>{const w=new T.Mesh(new T.CircleGeometry(1+rnd()*2.2,18),wm);w.rotation.x=-Math.PI/2;w.position.set(x,.01,z-1);scene.add(w)},10,3.5,16,28)}
 if(reg==='schlucht'){[-1,1].forEach(k=>{for(let i=0;i<8;i++)add(G.dod,['#9a6a46','#8a5a3a','#b07a50'][i%3],k*(7+rnd()*5),2+rnd()*3,-4-i*4,rnd(),rnd(),0,3+rnd()*2,(3+rnd()*2)*(1.6+rnd()),3+rnd()*2)});
  bg((x,z)=>add(G.dod,'#a77850',x,.8,z,rnd(),rnd(),0,1.5+rnd()*2,(1.5+rnd()*2)*(1.5+rnd()),1.5+rnd()*2),12,12,30,30);
  bg((x,z)=>add(G.dod,'#8a6a4a',x,.12,z,rnd(),rnd(),0,.2+rnd()*.3,.15+rnd()*.2,.2+rnd()*.3),20,3.2,9,16)}
 if(reg==='ruinen'){const colm=(x,z)=>{const h=1.5+rnd()*4;add(G.box,'#8a8494',x,.15,z,0,0,0,1,.3,1);add(G.cyl,'#8a8494',x,.3+h/2,z,0,0,0,.4,h,.4);if(rnd()<.5)add(G.box,'#8a8494',x,.45+h,z,0,0,0,1,.3,1);add(G.ico,'#4a7040',x+.3,.3+h*rnd(),z+.3,0,0,0,.35,.3,.35)};
  bg(colm,14,5,22,30);side(colm,4);for(let i=0;i<3;i++){const x=(i-1)*7,z=-10-i*3;add(G.box,'#7a7484',x-1.6,2,z,0,0,0,.8,4,.8);add(G.box,'#7a7484',x+1.6,2,z,0,0,0,.8,4,.8);add(G.box,'#7a7484',x,4.3,z,0,0,0,4.2,.8,.9)}
  bg((x,z)=>add(G.sph,'#ffb060',x,1.6,z,0,0,0,.12,.18,.12,1),5,5,14,20)}
 if(reg==='vulkan'){const lv=new T.Mesh(new T.PlaneGeometry(60,5),new T.MeshBasicMaterial({color:'#ff6a1a'}));lv.rotation.x=-Math.PI/2;lv.position.set(0,.02,-11);scene.add(lv);extra.push(lv);
  add(G.cone,'#241a18',6,8,-40,0,0,0,16,18,16);add(G.sph,'#ff8a2a',6,17,-40,0,0,0,2.4,1.2,2.4,1);
  bg((x,z)=>add(G.dod,'#1e1816',x,.4,z,rnd(),rnd(),0,.6+rnd()*1.4,(.6+rnd()*1.4)*(1+rnd()*1.5),.6+rnd()*1.4),20,4,20,30)}
 if(reg==='gipfel'){bg((x,z)=>add(G.sph,'#ffffff',x,-3.4-rnd()*2,z,0,0,0,3+rnd()*4,1.4,3+rnd()*4),34,8,50,90);gnd.scale.setScalar(.12);
  const pf=new T.Mesh(new T.CylinderGeometry(7.5,6,2,14),new T.MeshLambertMaterial({map:gtx}));pf.position.y=-1.01;scene.add(pf);
  [-1,1].forEach(k=>{add(G.cyl,'#8a7a5a',k*4.4,2,-2.6,0,0,0,.05,4,.05);add(G.box,k>0?'#2a6ad8':'#e8c04a',k*4.4+.65,3.1,-2.6,0,0,0,1.2,1.6,.03)})}
 if(reg==='abgrund'){bg((x,z)=>{const c=rnd()<.5;add(G.oct,c?'#a86aff':'#5ad8ff',x,.8+rnd(),z,0,rnd(),(rnd()-.5)*.6,.4+rnd()*.9,(.4+rnd()*.9)*(1.8+rnd()*1.5),.4+rnd()*.9,1)},20,6,26,34);
  bg((x,z)=>add(G.dod,'#2a2038',x,3+rnd()*5,z,rnd(),rnd(),0,.6+rnd()*1.2,.6+rnd()*1.2,.6+rnd()*1.2),12,7,26,36)}
 if(reg==='arena'){/* Rund-Arena aus Stein mit Fahnen und Fackeln */
  for(let i=0;i<26;i++){const a=Math.PI*(.06+i/25*.88),x=Math.cos(a)*-13,z=-Math.sin(a)*11-1;add(G.box,i%2?'#a89276':'#9a846a',x,1.6,z,0,-a+Math.PI/2,0,2.6,3.2,1.2);add(G.box,'#8a765e',x,3.4,z,0,-a+Math.PI/2,0,2.8,.4,1.4);
   if(i%3===0){add(G.cyl,'#5a4a3a',x*.93,4.4,z*.93,0,0,0,.05,1.8,.05);add(G.box,['#b8342c','#2c5ab8','#e0b040'][(i/3|0)%3],x*.93+.35,4.9,z*.93,0,-a+Math.PI/2,0,.7,1,.03)}}
  [-1,1].forEach(k=>{add(G.cyl,'#4a3a2a',k*5.2,.7,-2.4,0,0,0,.08,1.4,.08);add(G.sph,'#ffb040',k*5.2,1.5,-2.4,0,0,0,.18,.26,.18,1)})}
 if(reg==='thron'){add(G.box,'#f4f2ff',0,.5,-16,0,0,0,6,1,4);add(G.box,'#f4f2ff',0,5,-17.4,0,0,0,3.2,9,.8);add(G.box,'#f4f2ff',-1.6,2,-16,0,0,0,.8,3,3);add(G.box,'#f4f2ff',1.6,2,-16,0,0,0,.8,3,3);add(G.sph,'#c8a8ff',0,9.8,-17.4,0,0,0,.6,.6,.6,1);
  side((x,z)=>add(G.cyl,'#ecebf6',x,3,z,0,0,0,.5,6,.5),6)}
 /* zusammenfügen */
 const merge=(list,mat)=>{if(!list.length)return;let n=0;list.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
  list.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);C.set(g.attributes.color.array,o*3);o+=g.attributes.position.count;g.dispose()});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));const m=new T.Mesh(g,mat);m.matrixAutoUpdate=false;scene.add(m)};
 merge(parts,new T.MeshToonMaterial({vertexColors:true,gradientMap:TOONG2}));merge(glows,new T.MeshBasicMaterial({vertexColors:true}));Object.values(G).forEach(g=>g.dispose());
 /* schwebende Teilchen */
 const P=E.pt,pN=P.n,pg=new T.BufferGeometry(),pp=new Float32Array(pN*3),ps=[];for(let i=0;i<pN;i++)ps.push([(rnd()-.5)*16,rnd()*6,-rnd()*9+2,rnd()*6]);
 pg.setAttribute('position',new T.BufferAttribute(pp,3));scene.add(new T.Points(pg,new T.PointsMaterial({color:P.c,size:P.sz,transparent:true,opacity:.85,depthWrite:false,blending:P.glow?T.AdditiveBlending:T.NormalBlending})));
 let t=0;return dt=>{t+=dt;for(let i=0;i<pN;i++){const q=ps[i];q[1]+=P.up*dt;if(P.wind)q[0]+=P.wind*dt*1.2;if(q[1]>6.5)q[1]=0;if(q[0]>8)q[0]=-8;pp[i*3]=q[0]+Math.sin(t*.7+q[3])*.3;pp[i*3+1]=q[1]+Math.sin(t+q[3])*.12;pp[i*3+2]=q[2]}pg.attributes.position.needsUpdate=true;
  ring.material.opacity=.25+.12*Math.sin(t*2);if(extra[0])extra[0].material.color.setRGB(1,.38+.08*Math.sin(t*2.3),.1)}}
window.GF_ENV=gfEnv;window.MONPAL140=MONPAL;

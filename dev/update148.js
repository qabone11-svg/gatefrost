/* Sparsame Effekte nach einem Absturz (Update 165) */
function LITE165(){try{return (+localStorage.getItem('gfCrash150')||0)>=1}catch(e){return false}}
/* ===== Update 148: Neue Skill-Animationen – jede Fähigkeit sieht aus wie ihr Name (eigene Zeichen-Engine, ohne Emojis) ===== */
/* ---------- 1) Zeichen-Engine: eine Leinwand über dem Kampf, läuft nur wenn etwas zu sehen ist ---------- */
const V148={cv:null,ctx:null,L:[],P:[],run:false,w:0,h:0,d:1,spr:{},last:0};
function cv148(){const fx=$('fx');if(!fx)return null;let c=V148.cv;
 if(!c||!c.isConnected||c.parentNode!==fx){c=document.createElement('canvas');c.id='v148';c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:3';fx.prepend(c);V148.cv=c;V148.ctx=c.getContext('2d');V148.w=0}
 const w=fx.clientWidth||1,h=fx.clientHeight||1,d=Math.min((window.GF_ECO||LITE165())?1:1.5,window.devicePixelRatio||1);
 if(w!==V148.w||h!==V148.h||d!==V148.d){c.width=Math.round(w*d);c.height=Math.round(h*d);V148.w=w;V148.h=h;V148.d=d}return V148.ctx}
/* o.k: Tempo dieses Effekts (Blitz-Aura, Update 186) */
function add148(o){if(!o.k)o.k=window.GF_SPD||1;o.t0=performance.now()+(o.dl||0)*1000/o.k;V148.L.push(o);go148();return o}
function go148(){if(!V148.run){V148.run=true;V148.last=performance.now();requestAnimationFrame(loop148)}}
function loop148(t){const ctx=cv148();if(!ctx||(!F&&!(typeof DZ!=='undefined'&&DZ))){V148.L=[];V148.P=[];V148.run=false;if(ctx)ctx.clearRect(0,0,V148.cv.width,V148.cv.height);return}
 const dt=Math.min(.05,(t-V148.last)/1000);V148.last=t;ctx.setTransform(V148.d,0,0,V148.d,0,0);ctx.clearRect(0,0,V148.w,V148.h);
 V148.L=V148.L.filter(o=>{const a=(t-o.t0)/1000*o.k;if(a<0)return true;if(o.dur&&a>o.dur)return false;let r;try{r=o.f(ctx,a,dt*o.k)}catch(e){r=false}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';return r!==false});
 drawP148(ctx,dt*(window.GF_SPD||1));ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 if(V148.L.length||V148.P.length)requestAnimationFrame(loop148);else{V148.run=false;ctx.clearRect(0,0,V148.w,V148.h)}}
/* Farben und leuchtende Bausteine (einmal gezeichnet, dann nur noch kopiert = schnell) */
const rgb148=c=>{c=String(c||'#fff');if(c[0]==='#'){if(c.length===4)c='#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];const n=parseInt(c.slice(1,7),16);return [n>>16&255,n>>8&255,n&255]}const m=c.match(/\d+(\.\d+)?/g);return m?[+m[0],+m[1],+m[2]]:[255,255,255]};
const rgba148=(c,a)=>{const [r,g,b]=rgb148(c);return `rgba(${r},${g},${b},${a})`};
function glow148(c){const k='g'+c;if(V148.spr[k])return V148.spr[k];const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.22,rgba148(c,1));gr.addColorStop(.5,rgba148(c,.38));gr.addColorStop(1,rgba148(c,0));g.fillStyle=gr;g.fillRect(0,0,64,64);return V148.spr[k]=s}
function soft148(c){const k='s'+c;if(V148.spr[k])return V148.spr[k];const s=document.createElement('canvas');s.width=s.height=64;const g=s.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,rgba148(c,.9));gr.addColorStop(.55,rgba148(c,.4));gr.addColorStop(1,rgba148(c,0));g.fillStyle=gr;g.fillRect(0,0,64,64);return V148.spr[k]=s}
function dot148(ctx,x,y,r,c,a,add){if(r<=0)return;ctx.globalCompositeOperation=add===false?'source-over':'lighter';ctx.globalAlpha=Math.max(0,Math.min(1,a));ctx.drawImage(add===false?soft148(c):glow148(c),x-r,y-r,r*2,r*2)}
const R148=(a,b)=>a+Math.random()*(b-a),E148={o:p=>1-(1-p)*(1-p),i:p=>p*p,io:p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,back:p=>1+2.7*Math.pow(p-1,3)+1.7*Math.pow(p-1,2)};
const bz148=(a,m,b,t)=>(1-t)*(1-t)*a+2*(1-t)*t*m+t*t*b;
/* Partikel: g=leuchtend, s=Rauch, d=Dunkelheit, sh=Splitter, rk=Gestein, st=Funken-Strich, sn=Schneeflocke, w=Tropfen */
function burst148(x,y,o){const n=Math.min(o.n||10,90);if(V148.P.length>520)return;for(let i=0;i<n;i++){const a=(o.ang!=null?o.ang+(o.spread!=null?o.spread:6.283)*(Math.random()-.5):Math.random()*6.283),v=(o.spd||100)*(.35+Math.random()*.75);
 V148.P.push({x:x+(o.jx||0)*(Math.random()-.5),y:y+(o.jy||0)*(Math.random()-.5),vx:Math.cos(a)*v+(o.vx||0),vy:Math.sin(a)*v+(o.vy||0),g:o.g||0,dr:o.dr!=null?o.dr:1.5,m:(o.l||.6)*(.7+Math.random()*.6),l:0,r:(o.r||4)*(.6+Math.random()*.8),gr:o.gr||0,c:o.c||'#fff',k:o.k||'g',rot:Math.random()*6.28,vr:R148(-6,6),dl:(o.dl||0)*Math.random(),a:o.a||1})}go148()}
function drawP148(ctx,dt){const P=V148.P;let j=0;for(let i=0;i<P.length;i++){const p=P[i];if(p.dl>0){p.dl-=dt;P[j++]=p;continue}p.l+=dt;if(p.l>=p.m)continue;P[j++]=p;
 const f=Math.exp(-p.dr*dt);p.vx*=f;p.vy*=f;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.gr*dt;p.rot+=p.vr*dt;const q=p.l/p.m,al=(q<.15?q/.15:1-(q-.15)/.85)*p.a;if(p.r<=.2)continue;
 if(p.k==='g')dot148(ctx,p.x,p.y,p.r*(1-q*.4),p.c,al);
 else if(p.k==='s'||p.k==='d')dot148(ctx,p.x,p.y,p.r,p.k==='d'?'#05010c':p.c,al*(p.k==='d'?.8:.38),false);
 else if(p.k==='st'){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;ctx.strokeStyle=p.c;ctx.lineWidth=Math.max(1,p.r*.5);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);ctx.stroke()}
 else if(p.k==='w'){dot148(ctx,p.x,p.y,p.r*1.6,p.c,al*.6);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al;ctx.fillStyle='rgba(235,250,255,.9)';ctx.beginPath();ctx.arc(p.x,p.y,p.r*.45,0,6.283);ctx.fill()}
 else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=al;ctx.globalCompositeOperation='source-over';
  if(p.k==='sh'){ctx.fillStyle=p.c;ctx.beginPath();ctx.moveTo(0,-p.r*1.7);ctx.lineTo(p.r*.6,0);ctx.lineTo(0,p.r*1.1);ctx.lineTo(-p.r*.6,0);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1;ctx.stroke()}
  else if(p.k==='rk'){ctx.fillStyle=p.c;ctx.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283,rr=p.r*(.7+.3*((k*37)%5)/4);k?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(rr,0)}ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(0,0,0,.45)';ctx.lineWidth=1;ctx.stroke()}
  else if(p.k==='sn'){ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.globalCompositeOperation='lighter';for(let k=0;k<3;k++){ctx.rotate(1.047);ctx.beginPath();ctx.moveTo(-p.r,0);ctx.lineTo(p.r,0);ctx.stroke()}}
  ctx.restore()}}P.length=j}
/* ---------- 2) Bausteine ---------- */
function flash148(x,y,r,c,d){add148({dur:d||.3,f(ctx,a){const p=a/(d||.3);dot148(ctx,x,y,r*(.5+p*.8),c,1-p);dot148(ctx,x,y,r*.4*(1-p),'#ffffff',1-p)}})}
function ring148(x,y,r0,r1,c,d,w,sq){add148({dur:d||.45,f(ctx,a){const p=E148.o(a/(d||.45)),r=r0+(r1-r0)*p;ctx.globalCompositeOperation='lighter';ctx.save();ctx.translate(x,y);ctx.scale(1,sq||.42);
 ctx.globalAlpha=(1-p)*.35;ctx.strokeStyle=c;ctx.lineWidth=(w||5)*3*(1-p)+1;ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.stroke();ctx.globalAlpha=1-p;ctx.strokeStyle='#ffffff';ctx.lineWidth=(w||5)*.5*(1-p)+.5;ctx.stroke();ctx.restore()}})}
function screen148(c,d,a0,kind){add148({dur:d,f(ctx,a){const p=a/d,al=(p<.12?p/.12:1-(p-.12)/.88)*(a0||.5);ctx.globalAlpha=al;ctx.globalCompositeOperation='source-over';
 if(kind==='vig'){const g=ctx.createRadialGradient(V148.w*.55,V148.h*.45,V148.h*.2,V148.w*.55,V148.h*.45,V148.w*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,c);ctx.fillStyle=g}else{ctx.globalCompositeOperation=kind==='add'?'lighter':'source-over';ctx.fillStyle=c}ctx.fillRect(0,0,V148.w,V148.h)}})}
function boom148(x,y,u,c,k,o){o=o||{};flash148(x,y,u*(.7+k*.3),c,.28);ring148(x,y,u*.2,u*(.9+k*.45),c,.5,4+k);
 burst148(x,y,{n:12+k*7,k:'g',c,spd:u*(2+k*.4),r:u*(.11+k*.025),l:.55,dr:3.4,g:-u*.5});
 burst148(x,y,{n:6+k*4,k:'st',c:o.ember||'#ffe3a0',spd:u*(3.4+k*.6),r:3,l:.45,dr:1.6,g:u*2});
 if(o.smoke!==false)burst148(x,y-u*.1,{n:3+k*2,k:'s',c:o.sc||'#6a5a58',a:.6,spd:u*.7,r:u*.2,gr:u*.5,l:1,dr:2,g:-u*.4});
 if(o.k2)burst148(x,y,{n:8+k*3,k:o.k2,c:o.c2||c,spd:u*(2.4+k*.4),r:u*.07,l:.8,dr:1.2,g:u*2.2});
 try{if(k>=2)impact();if(k>=3)shake()}catch(e){}}
/* Projektil auf einer leichten Kurve */
function shot148(o){let lx=o.a.x,ly=o.a.y,done=false;const mx=(o.a.x+o.b.x)/2+(o.ax||0),my=(o.a.y+o.b.y)/2+(o.arc||0);
 return add148({dl:o.dl||0,f(ctx,a,dt){const p=Math.min(1,a/o.dur),e=(o.ease||(q=>q))(p),x=bz148(o.a.x,mx,o.b.x,e),y=bz148(o.a.y,my,o.b.y,e);
  let ang=Math.atan2(y-ly,x-lx);if(!(Math.abs(x-lx)+Math.abs(y-ly)>.01))ang=Math.atan2(o.b.y-o.a.y,o.b.x-o.a.x);
  if(o.trail)o.trail(x,y,ang,p,dt);if(o.draw)o.draw(ctx,x,y,ang,p,a);lx=x;ly=y;if(p>=1){if(!done){done=true;o.hit&&o.hit(x,y)}return false}}})}
/* Blitz mit Verästelungen */
function bpts148(x1,y1,x2,y2,j,n){const pts=[[x1,y1]];n=n||10;for(let i=1;i<n;i++){const t=i/n;pts.push([x1+(x2-x1)*t+R148(-j,j),y1+(y2-y1)*t+R148(-j,j)*.35])}pts.push([x2,y2]);return pts}
function bolt148(x1,y1,x2,y2,c,o){o=o||{};const d=o.d||.32,len=Math.hypot(x2-x1,y2-y1),j=o.j||len*.09;let P=bpts148(x1,y1,x2,y2,j,o.n||12),B=[],nx=0;
 const mkB=()=>{B=[];for(let i=0;i<(o.br==null?3:o.br);i++){const s=P[2+Math.floor(Math.random()*(P.length-4))];if(!s)continue;const a=Math.atan2(y2-y1,x2-x1)+R148(-.9,.9),L=len*R148(.12,.3);B.push(bpts148(s[0],s[1],s[0]+Math.cos(a)*L,s[1]+Math.sin(a)*L,L*.15,5))}};mkB();
 add148({dur:d,f(ctx,a){if(a>nx){nx=a+.06;P=bpts148(x1,y1,x2,y2,j,o.n||12);mkB()}const al=a<.04?1:1-(a-.04)/(d-.04);ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';ctx.lineCap='round';
  const dr=(pts,w)=>{ctx.beginPath();pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.globalAlpha=al*.25;ctx.strokeStyle=c;ctx.lineWidth=w*5;ctx.stroke();ctx.globalAlpha=al*.7;ctx.lineWidth=w*2;ctx.stroke();ctx.globalAlpha=al;ctx.strokeStyle='#ffffff';ctx.lineWidth=w*.7;ctx.stroke()};
  dr(P,o.w||3);B.forEach(b=>dr(b,(o.w||3)*.55))}});if(o.flash!==false)flash148(x2,y2,len*.12+20,c,.2);burst148(x2,y2,{n:10,k:'st',c,spd:260,r:3,l:.3,dr:2})}
/* Sichel-Schnitt (verjüngt) */
function arc148(x,y,R,a0,a1,th,c,d,o){o=o||{};add148({dl:o.dl||0,dur:d||.28,f(ctx,a){const p=a/(d||.28),rev=Math.min(1,p*2.4),fade=p<.45?1:1-(p-.45)/.55;const N=22,s=a0,e=a0+(a1-a0)*rev;
 ctx.save();ctx.translate(x,y);if(o.sq)ctx.scale(1,o.sq);ctx.globalCompositeOperation='lighter';
 const path=(k)=>{ctx.beginPath();for(let i=0;i<=N;i++){const t=i/N,an=s+(e-s)*t,w=th*k*Math.sin(Math.PI*Math.min(1,t*1.05));ctx.lineTo(Math.cos(an)*(R+w*.5),Math.sin(an)*(R+w*.5))}for(let i=N;i>=0;i--){const t=i/N,an=s+(e-s)*t,w=th*k*Math.sin(Math.PI*Math.min(1,t*1.05));ctx.lineTo(Math.cos(an)*(R-w*.5),Math.sin(an)*(R-w*.5))}ctx.closePath()};
 ctx.globalAlpha=fade*.5;ctx.fillStyle=c;path(2.2);ctx.fill();ctx.globalAlpha=fade;ctx.fillStyle=o.core||'#ffffff';path(.7);ctx.fill();ctx.restore()}})}
function cut148(x,y,L,ang,c,o){o=o||{};add148({dl:o.dl||0,dur:o.d||.26,f(ctx,a){const d=o.d||.26,p=a/d,rev=Math.min(1,p*3),fade=p<.3?1:1-(p-.3)/.7,w=(o.w||3);
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.globalCompositeOperation='lighter';const x0=-L/2,x1=-L/2+L*rev;
 ctx.globalAlpha=fade*.35;ctx.strokeStyle=c;ctx.lineWidth=w*4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x1,0);ctx.stroke();
 ctx.globalAlpha=fade;ctx.fillStyle='#ffffff';ctx.beginPath();ctx.moveTo(x0,0);ctx.quadraticCurveTo((x0+x1)/2,-w*.8,x1,0);ctx.quadraticCurveTo((x0+x1)/2,w*.8,x0,0);ctx.fill();ctx.restore()}})}
/* Formen */
function blade148(ctx,L,W,c,al){ctx.globalAlpha=al;ctx.globalCompositeOperation='lighter';ctx.drawImage(glow148(c),-L*.15,-W*3,L*1.3,W*6);ctx.globalCompositeOperation='source-over';
 const g=ctx.createLinearGradient(0,-W,0,W);g.addColorStop(0,'#ffffff');g.addColorStop(.5,rgba148(c,.95));g.addColorStop(1,'#ffffff');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-W*.5);ctx.lineTo(L*.86,-W*.5);ctx.lineTo(L,0);ctx.lineTo(L*.86,W*.5);ctx.lineTo(0,W*.5);ctx.closePath();ctx.fill();
 ctx.fillStyle=rgba148(c,1);ctx.fillRect(-W*.3,-W*1.6,W*.6,W*3.2);ctx.fillStyle='#2a2238';ctx.fillRect(-L*.22,-W*.38,L*.22,W*.76);ctx.globalAlpha=al*.9;ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(L*.05,0);ctx.lineTo(L*.9,0);ctx.stroke()}
function crystal148(ctx,w,h,c,al){ctx.globalAlpha=al;ctx.globalCompositeOperation='source-over';const g=ctx.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,rgba148(c,.75));g.addColorStop(.45,'rgba(255,255,255,.92)');g.addColorStop(.55,rgba148(c,.85));g.addColorStop(1,rgba148(c,.55));
 ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(w*.5,-h*.78);ctx.lineTo(w*.5,0);ctx.lineTo(-w*.5,0);ctx.lineTo(-w*.5,-h*.78);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1.2;ctx.stroke();
 ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(0,0);ctx.globalAlpha=al*.5;ctx.stroke()}
function rock148(ctx,r,c,seed,glow){ctx.beginPath();for(let k=0;k<8;k++){const a=k/8*6.283,rr=r*(.72+.28*Math.abs(Math.sin(seed*7.1+k*2.3)));k?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(rr,0)}ctx.closePath();
 const g=ctx.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#b08c62');g.addColorStop(.5,c||'#7a5c3e');g.addColorStop(1,'#3e2c1c');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(20,10,0,.6)';ctx.lineWidth=1.5;ctx.stroke();
 if(glow){ctx.strokeStyle=glow;ctx.lineWidth=2;ctx.globalCompositeOperation='lighter';ctx.beginPath();ctx.moveTo(-r*.5,-r*.1);ctx.lineTo(-r*.1,r*.15);ctx.lineTo(r*.3,-r*.05);ctx.lineTo(r*.55,r*.3);ctx.stroke();ctx.globalCompositeOperation='source-over'}}
function sil148(ctx,x,y,H,fill,al,edge){ctx.save();ctx.translate(x,y);ctx.globalAlpha=al;ctx.fillStyle=fill;ctx.beginPath();ctx.arc(0,-H*.86,H*.09,0,6.283);ctx.fill();
 ctx.beginPath();ctx.moveTo(-H*.13,-H*.74);ctx.lineTo(H*.13,-H*.74);ctx.lineTo(H*.2,-H*.2);ctx.lineTo(H*.24,H*.0);ctx.lineTo(-H*.24,0);ctx.lineTo(-H*.2,-H*.2);ctx.closePath();ctx.fill();
 ctx.fillRect(-H*.1,0,H*.07,H*.12);ctx.fillRect(H*.03,0,H*.07,H*.12);if(edge){ctx.globalCompositeOperation='lighter';ctx.strokeStyle=edge;ctx.lineWidth=1.5;ctx.globalAlpha=al*.8;ctx.beginPath();ctx.arc(0,-H*.86,H*.09,0,6.283);ctx.stroke();ctx.beginPath();ctx.moveTo(-H*.13,-H*.74);ctx.lineTo(-H*.24,0);ctx.moveTo(H*.13,-H*.74);ctx.lineTo(H*.24,0);ctx.stroke()}ctx.restore()}
function wing148(ctx,span,c,open,al,feather){for(const s of [-1,1]){ctx.save();ctx.scale(s,1);for(let i=0;i<7;i++){const L=span*(1-i*.08);ctx.save();ctx.rotate(-(.05+i*.2)*open);
  ctx.globalAlpha=al*(.9-i*.07);ctx.globalCompositeOperation='lighter';ctx.drawImage(glow148(c),0,-L*.09,L,L*.18);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al*(feather?.85:.6);
  const g=ctx.createLinearGradient(0,0,L,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,rgba148(c,.1));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(L*.5,0,L*.5,L*.055,0,0,6.283);ctx.fill();ctx.restore()}ctx.restore()}}
function flake148(ctx,r){ctx.beginPath();for(let k=0;k<6;k++){const a=k*1.047;ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);const bx=Math.cos(a)*r*.6,by=Math.sin(a)*r*.6;ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(a+.6)*r*.25,by+Math.sin(a+.6)*r*.25);ctx.moveTo(bx,by);ctx.lineTo(bx+Math.cos(a-.6)*r*.25,by+Math.sin(a-.6)*r*.25)}ctx.stroke()}
/* Schlange/Drache aus Segmenten, der einer Bahn folgt */
function serpent148(o){let done=false;const N=o.seg,gap=o.gap||.024;return add148({dl:o.dl||0,dur:o.dur+N*gap*o.dur+.35,f(ctx,a){const pr=a/o.dur,p=Math.min(1,pr),end=o.dur*(1+N*gap),fade=a>end?1-(a-end)/.35:1;
 if(p>=1&&!done){done=true;const q=o.path(1);o.hit&&o.hit(q[0],q[1])}
 const pts=[];for(let i=0;i<N;i++){const pp=pr-i*gap;if(pp<0)break;if(pp>1&&i>0){continue}pts.push([...o.path(Math.min(1,pp)),i])}
 for(let k=pts.length-1;k>=0;k--){const q=pts[k],kk=1-q[2]/N,r=o.r*(.3+.7*kk);if(o.body)o.body(ctx,q[0],q[1],r,kk,fade,q[2]);else dot148(ctx,q[0],q[1],r*2,o.c,fade*(.5+.5*kk))}
 if(o.head&&p<1&&pts.length>1){const q=pts[0],b=pts[1];o.head(ctx,q[0],q[1],Math.atan2(q[1]-b[1],q[0]-b[0]),o.r,fade)}if(o.shed&&p<1&&pts.length)o.shed(pts[0][0],pts[0][1])}})}
function dhead148(ctx,r,f,dark,rim,eye,horn){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=f;ctx.fillStyle=dark;ctx.strokeStyle=rim;ctx.lineWidth=1.6;
 ctx.beginPath();ctx.moveTo(r*2.6,-r*.15);ctx.lineTo(r*1.3,-r*.75);ctx.lineTo(-r*.2,-r*.95);ctx.lineTo(-r*1.1,-r*.35);ctx.lineTo(-r*1.1,r*.45);ctx.lineTo(-r*.2,r*.8);ctx.lineTo(r*1.2,r*.75);ctx.lineTo(r*2.2,r*.55);ctx.lineTo(r*1.25,r*.15);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle=horn;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(-r*.3,s*r*.75*(s<0?1:.9));ctx.lineTo(-r*2.1,s*r*1.55);ctx.lineTo(-r*.8,s*r*.45);ctx.closePath();ctx.fill()}
 ctx.beginPath();ctx.moveTo(r*.2,-r*.5);ctx.lineTo(r*1.1,-r*.45);ctx.stroke();dot148(ctx,r*.55,-r*.42,r*.42,eye,f);dot148(ctx,r*1.9,r*.3,r*.5,'#fff2b0',f*.8)}
/* ---------- 3) Die Animationen – passend zum Namen jeder Fähigkeit ---------- */
const IMPN148={};
const RC148={
 /* Feuerball → echter Feuerball mit Flammenschweif, explodiert */
 orb(S){const {A,T,u,t,col}=S,n=Math.max(1,Math.min(3,S.h)),s=u*(.2+t*.045);for(let i=0;i<n;i++)shot148({a:{x:A.x+u*.25,y:A.y-u*.05},b:{x:T.x+R148(-.1,.1)*u,y:T.y+R148(-.1,.1)*u},dur:.4,dl:i*.09,arc:-u*.35,ax:0,
  trail:(x,y,an)=>{burst148(x,y,{n:4,k:'g',c:col,spd:u*.7,ang:an+3.14,spread:1,r:s*.95,l:.38,dr:4,g:-u*.7});burst148(x,y,{n:1,k:'s',c:'#4a3030',spd:u*.3,ang:an+3.14,spread:1,r:s*.6,gr:u*.4,l:.6,dr:3,g:-u*.5});if(Math.random()<.5)burst148(x,y,{n:1,k:'st',c:'#ffd27a',spd:u*1.4,ang:an+3.14,spread:1.6,r:2.5,l:.4,g:u*.8})},
  draw:(ctx,x,y,an,p,a)=>{dot148(ctx,x,y,s*2.6,col,.9);for(let k=0;k<4;k++){const w=a*30+k*1.6;dot148(ctx,x-Math.cos(an)*s*(.4+k*.25)+Math.sin(w)*s*.15,y-Math.sin(an)*s*(.4+k*.25)+Math.cos(w)*s*.15,s*(1.2-k*.18),col,.85)}dot148(ctx,x,y,s*1.1,t>=3?'#bfe4ff':'#fff1b0',1)},
  hit:(x,y)=>{boom148(x,y,u,col,2+t+(S.c.aoe?1:0));burst148(x,y,{n:14,k:'g',c:col,spd:u*1.4,ang:-1.57,spread:1.2,r:s*1.2,l:.6,dr:2,g:-u*1.4})}});return 400},
 /* Wasserklinge → sichelförmige Wasserklinge mit Tropfen */
 wblade(S){const {A,T,u,t,col}=S,n=Math.max(1,S.h);for(let i=0;i<n;i++){const R=u*(.32+t*.05),fl=i%2?-1:1;shot148({a:{x:A.x+u*.2,y:A.y-u*.1*fl},b:{x:T.x,y:T.y+R148(-.1,.1)*u},dur:.36,dl:i*.12,arc:-u*.2*fl,
  trail:(x,y,an)=>burst148(x,y,{n:2,k:'w',c:col,spd:u*.8,ang:an+3.14,spread:1.6,r:3.2,l:.45,dr:1,g:u*3}),
  draw:(ctx,x,y,an)=>{ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.globalCompositeOperation='lighter';dot148(ctx,0,0,R*1.4,col,.55);ctx.globalCompositeOperation='source-over';
   const g=ctx.createLinearGradient(-R,0,R*.5,0);g.addColorStop(0,rgba148(col,.1));g.addColorStop(.6,rgba148(col,.9));g.addColorStop(1,'#ffffff');ctx.fillStyle=g;ctx.beginPath();ctx.arc(-R*.35,0,R,-1.25,1.25);ctx.arc(-R*.75,0,R*.92,1.15,-1.15,true);ctx.closePath();ctx.fill();ctx.restore()},
  hit:(x,y)=>{boom148(x,y,u,col,1+t,{smoke:false,k2:'w',c2:col,ember:'#dff6ff'});burst148(x,y,{n:16,k:'w',c:col,spd:u*2.6,ang:-1.57,spread:2.2,r:3.5,l:.8,g:u*4})}})}return 360},
 /* Frostpfeil → Eispfeil mit Kristallspitze und Frostnebel */
 arrow(S){const {A,T,u,t,col}=S,n=Math.max(1,S.h);for(let i=0;i<n;i++){const off=(i-(n-1)/2)*u*.22,L=u*(.55+t*.08);shot148({a:{x:A.x+u*.2,y:A.y-u*.15+off},b:{x:T.x,y:T.y+off*.5},dur:.3,dl:i*.06,arc:-u*.05,
  trail:(x,y,an)=>{burst148(x,y,{n:2,k:'g',c:col,spd:u*.3,ang:an+3.14,spread:.6,r:u*.07,l:.35,dr:3});if(Math.random()<.4)burst148(x,y,{n:1,k:'sn',c:'#fff',spd:u*.4,r:3,l:.6,dr:2,g:u*.4})},
  draw:(ctx,x,y,an)=>{ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.globalCompositeOperation='lighter';ctx.drawImage(glow148(col),-L,-u*.1,L*1.2,u*.2);ctx.globalCompositeOperation='source-over';
   ctx.strokeStyle='rgba(230,250,255,.95)';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(0,0);ctx.stroke();ctx.fillStyle='rgba(210,245,255,.85)';ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(-L-u*.08,-u*.06);ctx.lineTo(-L+u*.06,0);ctx.lineTo(-L-u*.08,u*.06);ctx.closePath();ctx.fill();
   ctx.rotate(-1.5708);crystal148(ctx,u*.09,u*.2,col,1);ctx.restore()},
  hit:(x,y)=>{boom148(x,y,u,col,1+t,{smoke:false,k2:'sh',c2:'#dff8ff',ember:'#ffffff'});add148({dur:.7,f(ctx,a){const al=a<.5?1:1-(a-.5)/.2;for(let k=0;k<3;k++){ctx.save();ctx.translate(x+(k-1)*u*.14,y+u*.25);ctx.rotate((k-1)*.5);crystal148(ctx,u*.12,u*.32*Math.min(1,a*6),col,al);ctx.restore()}}})}})}return 300},
 /* Windschnitt → durchsichtige Windsichel mit Luftstreifen */
 wind(S){const {A,T,u,t,col}=S,n=Math.max(1,S.h);for(let i=0;i<n;i++){const R=u*(.42+t*.08);shot148({a:{x:A.x+u*.2,y:A.y},b:{x:T.x+u*.1,y:T.y},dur:.28,dl:i*.1,
  trail:(x,y,an)=>burst148(x,y,{n:2,k:'st',c:'#eafff4',spd:u*1.5,ang:an+3.14,spread:.5,r:2.5,l:.25,jy:R}),
  draw:(ctx,x,y,an)=>{ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.globalCompositeOperation='lighter';for(let k=0;k<3;k++){ctx.globalAlpha=.75-k*.22;ctx.strokeStyle=k?col:'#ffffff';ctx.lineWidth=(3-k)*1.6;ctx.beginPath();ctx.arc(-R*.6-k*u*.08,0,R,-1.1,1.1);ctx.stroke()}ctx.restore()},
  hit:(x,y)=>{for(let k=0;k<2+t;k++)cut148(x+R148(-.2,.2)*u,y+R148(-.25,.25)*u,u*R148(1,1.5),R148(-.9,.9),col,{dl:k*.05});burst148(x,y,{n:12,k:'st',c:col,spd:u*3,r:2.5,l:.35})}})}return 280},
 /* Steinfaust → Faust aus Fels schlägt ein, Gesteinsbrocken fliegen */
 rock(S){const {A,T,u,t,col}=S,R=u*(.3+t*.06);shot148({a:{x:T.x-u*1.4,y:T.y-u*.2},b:{x:T.x,y:T.y},dur:.2,ease:E148.i,
  draw:(ctx,x,y,an)=>{ctx.save();ctx.translate(x,y);ctx.rotate(an);fist148(ctx,R,t>=3?'#ffb14d':null);ctx.restore();burst148(x-Math.cos(an)*R,y,{n:1,k:'s',c:'#8a7458',spd:u*.3,r:R*.4,gr:u*.3,l:.5})},
  hit:(x,y)=>{boom148(x,y,u,'#d8a66a',1+t,{k2:'rk',c2:'#7a5c3e',sc:'#6b5640',ember:'#ffd9a0'});burst148(x,y+u*.4,{n:10,k:'s',c:'#8a7458',spd:u*1.2,ang:-1.57,spread:2.6,r:u*.18,gr:u*.4,l:.9,g:-u*.2});if(S.c.aoe||t>=2)RC148._crack(x,y+u*.45,u*(1.2+t*.3),'#ffb14d')}});return 200},
 _crack(x,y,L,c){const P1=[[x,y]],P2=[[x,y]];for(let i=1;i<=8;i++){P1.push([x+L*i/8,y+R148(-6,6)]);P2.push([x-L*i/8,y+R148(-6,6)])}add148({dur:1.2,f(ctx,a){const p=Math.min(1,a*4),al=a<.8?1:1-(a-.8)/.4;ctx.lineJoin='round';
  for(const P of [P1,P2]){const n=Math.max(1,Math.round(P.length*p));ctx.beginPath();P.slice(0,n).forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al;ctx.strokeStyle='#1a0e04';ctx.lineWidth=5;ctx.stroke();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke()}}});try{shake()}catch(e){}},
 /* Schattenklaue → drei dunkle Krallenspuren */
 claw(S){const {T,u,t,col}=S,sets=Math.max(1,S.h);for(let s=0;s<sets;s++){const fl=s%2?-1:1;for(let k=0;k<3;k++){const ox=(k-1)*u*.16;add148({dl:.12+s*.16+k*.04,dur:.55,f(ctx,a){const p=Math.min(1,a/.12),al=a<.2?1:1-(a-.2)/.35;ctx.save();ctx.translate(T.x+ox,T.y);ctx.rotate(.55*fl);
  const L=u*(.85+t*.1);ctx.beginPath();ctx.moveTo(-u*.05,-L/2);ctx.quadraticCurveTo(u*.12*fl,0,-u*.02,-L/2+L*p);ctx.quadraticCurveTo(u*.02*fl,0,-u*.05,-L/2);ctx.globalAlpha=al;ctx.fillStyle='#090012';ctx.fill();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=t>=1?'#ff3a6a':col;ctx.lineWidth=2.5;ctx.stroke();ctx.globalAlpha=al*.5;ctx.lineWidth=7;ctx.stroke();ctx.restore()}})}
  setTimeout(()=>{burst148(T.x,T.y,{n:14,k:'d',c:'#000',spd:u*1.2,r:u*.16,gr:u*.3,l:.8,g:-u*.3});burst148(T.x,T.y,{n:10,k:'g',c:col,spd:u*2,r:u*.06,l:.4})},140+s*160)}return 220},
 /* Heiliger Puls → goldene Lichtwellen und aufsteigende Lichtfunken */
 heal(S){const {A,u,t,col}=S;for(let k=0;k<3;k++)setTimeout(()=>ring148(A.x,A.y+u*.45,u*.2,u*(1.2+t*.2),col,.8,4,.4),k*180);
  add148({dur:1.2,f(ctx,a){const al=a<.3?a/.3:1-(a-.3)/.9;ctx.globalAlpha=al*.5;ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(0,A.y-u*1.6,0,A.y+u*.5);g.addColorStop(0,rgba148(col,0));g.addColorStop(1,rgba148(col,.8));ctx.fillStyle=g;ctx.fillRect(A.x-u*.45,A.y-u*1.6,u*.9,u*2.1)}});
  burst148(A.x,A.y+u*.4,{n:26+t*8,k:'g',c:col,spd:u*.5,ang:-1.57,spread:1,r:u*.06,l:1.1,dr:.5,g:-u*.9,jx:u*.9});if(t>=3)add148({dur:1.1,f(ctx,a){const al=Math.sin(Math.min(1,a/1.1)*Math.PI);ctx.save();ctx.translate(A.x,A.y-u*.45);wing148(ctx,u*.9,col,Math.min(1,a*3),al*.7);ctx.restore()}});return 420},
 /* Donnerkeil → Blitz aus dem Himmel */
 bolt(S){const {T,u,t,col}=S,n=Math.max(1,S.h);for(let i=0;i<n;i++)setTimeout(()=>{const x=T.x+R148(-.15,.15)*u;bolt148(x+R148(-u,u)*.4,-10,x,T.y,col,{w:2.5+t,br:2+t,d:.3});if(t>=2)bolt148(x+u*.8,-10,x+R148(-.3,.3)*u,T.y,col,{w:2,br:2,d:.26});screen148(rgba148(col,.5),.18,.35,'add');boom148(x,T.y,u,col,1+t,{smoke:false})},i*90);return 300},
 /* Schnellhieb → klare Schwertsichel */
 slash(S){const {T,u,t,col}=S,n=Math.max(1,S.h);for(let i=0;i<n;i++){const fl=i%2?-1:1;arc148(T.x-u*.1*fl,T.y,u*(.55+t*.06),fl>0?-2.3:-.85,fl>0?-.85+.9:-2.3-.9,u*(.12+t*.02),col,.3,{dl:.08+i*.11,sq:.75});setTimeout(()=>burst148(T.x,T.y,{n:10,k:'st',c:'#ffffff',spd:u*3,r:2.5,l:.3}),110+i*110)}if(t>=3)cut148(T.x,T.y,u*3,-.08,col,{dl:.3,w:4,d:.35});return 200},
 /* Phantomschritt → dunkle Nachbilder bis zum Gegner, dann Kreuzschnitt */
 tp(S){const {A,T,u,t,col}=S,n=3+t;for(let k=0;k<n;k++){const p=(k+1)/(n+1),x=A.x+(T.x-A.x)*p,y=A.y+(T.y-A.y)*p;add148({dl:k*.045,dur:.45,f(ctx,a){sil148(ctx,x,y+u*.55,u*1.25,'rgba(20,24,60,.9)',(1-a/.45)*.6,col)}})}
  burst148(A.x,A.y,{n:14,k:'d',c:'#000',spd:u*.8,r:u*.16,gr:u*.3,l:.6});cut148(T.x,T.y,u*1.6,-.7,col,{dl:.22,w:3});cut148(T.x,T.y,u*1.6,.7,col,{dl:.27,w:3});for(let k=1;k<Math.max(1,S.h);k++)cut148(T.x,T.y,u*1.4,R148(-1.2,1.2),col,{dl:.3+k*.07});return 260},
 /* Infernodrache → Drache aus Feuer schlängelt sich zum Gegner */
 dragon(S){const {A,T,u,t,col}=S,n=t>=2?2:1;for(let d=0;d<n;d++){const ph=d?3.14:0,dx=T.x-A.x;serpent148({dl:d*.12,dur:.62,seg:26,gap:.02,r:u*(.16+t*.02),c:col,
  path:p=>{const e=E148.io(p);return [A.x+dx*e,A.y-u*.2-Math.sin(e*3.14)*u*1.1*(d?-.5:1)+Math.sin(e*9+ph)*u*.22]},
  body:(ctx,x,y,r,k,f)=>{dot148(ctx,x,y,r*2.4,col,f*.55*k+.1);dot148(ctx,x,y,r*1.1,'#ffe08a',f*.7*k)},
  head:(ctx,x,y,an,r,f)=>{ctx.save();ctx.translate(x,y);ctx.rotate(an);dot148(ctx,r*.5,0,r*3.2,col,f);dhead148(ctx,r,f,'#4a0e00','#ffb04a','#fff6a0','#ff9a3a');ctx.restore()},
  shed:(x,y)=>burst148(x,y,{n:2,k:'g',c:col,spd:u*.5,r:u*.12,l:.4,dr:3,g:-u*.5}),hit:(x,y)=>{boom148(x,y,u,col,2+t);burst148(x,y,{n:20,k:'g',c:col,spd:u*1.2,ang:-1.57,spread:.8,r:u*.18,l:.8,g:-u*1.2})}})}return 620},
 /* Tiefenstrudel → Wasserstrudel dreht sich um den Gegner */
 vortex(S){const {T,u,t,col}=S,d=1.0+S.h*.04;add148({dur:d,f(ctx,a){const p=a/d,al=p<.15?p/.15:p>.8?(1-p)/.2:1,rot=a*(6+t);ctx.save();ctx.translate(T.x,T.y+u*.2);ctx.scale(1,.5);ctx.globalCompositeOperation='lighter';
  for(let arm=0;arm<4;arm++){ctx.beginPath();for(let i=0;i<=30;i++){const q=i/30,r=u*(1.3+t*.1)*(1-q*.92),an=rot+arm*1.571+q*5.2;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.globalAlpha=al*.35;ctx.strokeStyle=col;ctx.lineWidth=9;ctx.stroke();ctx.globalAlpha=al*.9;ctx.strokeStyle='#e8fbff';ctx.lineWidth=2;ctx.stroke()}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al*.7;const g=ctx.createRadialGradient(0,0,0,0,0,u*.45);g.addColorStop(0,'rgba(0,10,40,.95)');g.addColorStop(1,'rgba(0,10,40,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,u*.45,0,6.283);ctx.fill();ctx.restore();
  if(Math.random()<.6)burst148(T.x+R148(-1,1)*u,T.y+u*.2+R148(-.4,.4)*u*.5,{n:1,k:'w',c:col,spd:u*.3,r:3,l:.5,dr:1})}});setTimeout(()=>burst148(T.x,T.y,{n:28,k:'w',c:col,spd:u*3,ang:-1.57,spread:1.4,r:3.5,l:.9,g:u*4}),d*600);return 520},
 /* Eisgefängnis → Eiskristalle wachsen um den Gegner und zerspringen */
 cage(S){const {T,u,t,col}=S,n=6+t*2,d=1.3;const C=[];for(let k=0;k<n;k++){const a=k/n*6.283;C.push({x:Math.cos(a)*u*.5,z:Math.sin(a),h:u*R148(.8,1.3)*(1+t*.1),w:u*R148(.16,.24),r:Math.cos(a)*.35+R148(-.1,.1)})}C.sort((a,b)=>a.z-b.z);
  add148({dur:d,f(ctx,a){const g=E148.back(Math.min(1,a/.3)),al=a<d-.25?1:(d-a)/.25;C.forEach(c=>{ctx.save();ctx.translate(T.x+c.x,T.y+u*.5+c.z*u*.12);ctx.rotate(c.r);crystal148(ctx,c.w,c.h*g,col,al*(c.z<0?.8:.95));ctx.restore()})}});
  burst148(T.x,T.y+u*.4,{n:16,k:'s',c:'#dff6ff',spd:u*.8,r:u*.2,gr:u*.3,l:1,g:-u*.2});setTimeout(()=>{burst148(T.x,T.y,{n:30+t*6,k:'sh',c:'#dff8ff',spd:u*3,r:u*.06,l:.8,dr:1,g:u*3});flash148(T.x,T.y,u*1.2,col,.3)},d*1000-200);return 500},
 /* Sturmklingen → Windsicheln kreisen um dich und fliegen los */
 blades(S){const {A,T,u,t,col}=S,n=Math.max(2,S.h);for(let i=0;i<n;i++){const a0=i/n*6.283;add148({dur:.32+i*.05,f(ctx,a){const an=a0+a*9,x=A.x+Math.cos(an)*u*.7,y=A.y+Math.sin(an)*u*.3;ctx.save();ctx.translate(x,y);ctx.rotate(an+1.57);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#eafff4';ctx.globalAlpha=.8;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,u*.22,-1,1);ctx.stroke();ctx.restore()}});
  setTimeout(()=>RC148.wind({A:{x:A.x,y:A.y+(i-n/2)*u*.08},T,u,t,col,h:1}),200+i*70)}return 300+n*70},
 /* Erdwächter / Urtitan → Steinriese steigt aus dem Boden */
 golem(S){const {A,u,t,col}=S,big=S.X.vis==='primtitan',x=A.x-u*(big?1.1:.85),y=A.y+u*.55,H=u*(big?2.2:1.3)*(1+t*.06);add148({dur:1,f(ctx,a){const p=E148.o(Math.min(1,a/.7)),al=a<.8?1:(1-a)/.2;ctx.save();ctx.beginPath();ctx.rect(x-H,y-H*1.5,H*2,H*1.5);ctx.clip();golemDraw148(ctx,x,y+H*(1-p),H,al,t>=2&&big?'#ff7a2a':'#ffb14d');ctx.restore()}});
  burst148(x,y,{n:20,k:'s',c:'#8a7458',spd:u*1.3,ang:-1.57,spread:2.8,r:u*.2,gr:u*.4,l:1.1,g:-u*.2});burst148(x,y,{n:14,k:'rk',c:'#7a5c3e',spd:u*2,ang:-1.57,spread:1.6,r:u*.07,l:.9,g:u*3});RC148._crack(x,y,u*(big?1.6:1),'#ffb14d');return 500},
 /* Schattenhinrichtung → riesige dunkle Sensen-Sichel */
 exec(S){const {T,u,t,col}=S;screen148('rgba(8,0,18,.85)',.9,.75,'vig');arc148(T.x+u*.3,T.y-u*.5,u*(1.2+t*.1),-2.6,.2,u*.22,'#7a2cff',.42,{dl:.18,core:'#ffd0f0'});if(t>=2)arc148(T.x-u*.3,T.y-u*.4,u*1.1,-.5,2.6,u*.2,'#ff2a5a',.4,{dl:.36,core:'#ffe0e8'});
  setTimeout(()=>{burst148(T.x,T.y,{n:20,k:'d',c:'#000',spd:u*1.6,r:u*.18,gr:u*.4,l:.9});boom148(T.x,T.y,u,'#9a4cff',2+t,{smoke:false})},320);return 320},
 /* Göttliche Barriere → leuchtende Wabenkuppel (bleibt, solange der Schild hält) */
 barrier(S){const {A,u,col}=S;ring148(A.x,A.y+u*.5,u*.3,u*1.3,col,.6,5,.4);burst148(A.x,A.y,{n:24,k:'g',c:col,spd:u*1.2,r:u*.05,l:.7,dr:2});return 420},
 /* Kettenblitz → Blitz springt von Punkt zu Punkt */
 chain(S){const {A,T,u,t,col}=S,pts=[{x:A.x+u*.3,y:A.y},T,{x:T.x+u*.7,y:T.y-u*.4},{x:T.x-u*.5,y:T.y+u*.25},{x:T.x+u*.4,y:T.y+u*.45},{x:T.x-u*.7,y:T.y-u*.3},T];const n=Math.min(6,Math.max(1,S.h));
  for(let i=0;i<n;i++)setTimeout(()=>{bolt148(pts[i].x,pts[i].y,pts[i+1].x,pts[i+1].y,col,{w:2+t*.5,br:1,d:.24,j:u*.15});burst148(pts[i+1].x,pts[i+1].y,{n:8,k:'st',c:col,spd:u*2.4,r:2.5,l:.3})},i*75);return 420},
 /* Tausend Schnitte → unzählige blitzschnelle Schnitte, am Ende ein grosses X */
 cuts(S){const {T,u,t,col}=S,n=Math.min(30,S.h*2+4);for(let i=0;i<n;i++)cut148(T.x+R148(-.35,.35)*u,T.y+R148(-.4,.4)*u,u*R148(.9,1.6),R148(-3.14,3.14),i%3?col:'#ffffff',{dl:.05+i*Math.max(.018,.3/n),w:2.2,d:.2});
  cut148(T.x,T.y,u*2.2,-.75,col,{dl:.42,w:4.5,d:.35});cut148(T.x,T.y,u*2.2,.75,col,{dl:.46,w:4.5,d:.35});setTimeout(()=>burst148(T.x,T.y,{n:24,k:'st',c:'#ffffff',spd:u*3.4,r:3,l:.35}),460);return 420},
 /* Konter-Phantom → gläsernes Spiegelbild neben dir */
 mirror(S){const {A,u,t,col}=S;add148({dur:1.1,f(ctx,a){const al=a<.25?a/.25:a>.8?(1.1-a)/.3:1;sil148(ctx,A.x+u*.55,A.y+u*.55,u*1.3,rgba148(col,.35),al*.8,'#ffffff');ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al*.5;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;const y0=A.y-u*.8+((a*1.6)%1)*u*1.4;ctx.beginPath();ctx.moveTo(A.x+u*.25,y0);ctx.lineTo(A.x+u*.85,y0-u*.25);ctx.stroke();ctx.restore()}});ring148(A.x,A.y+u*.5,u*.2,u*1.2,col,.5,4,.4);return 420},
 /* Purpurmeteor → brennender Felsbrocken stürzt vom Himmel */
 meteor(S){const {T,u,t,col}=S,n=Math.max(1,S.h);for(let i=0;i<n;i++){const tx=T.x+(n>1?R148(-.8,.8)*u:0),ty=T.y+R148(-.1,.1)*u,R=u*(.28+t*.05)*(n>1?.8:1);shot148({a:{x:tx+u*2.6,y:-u*.6},b:{x:tx,y:ty},dur:.62,dl:i*.16,ease:E148.i,
  trail:(x,y,an)=>{burst148(x,y,{n:3,k:'g',c:col,spd:u*.6,ang:an+3.14,spread:.7,r:R*1.1,l:.45,dr:3});burst148(x,y,{n:1,k:'s',c:'#3a2830',spd:u*.3,ang:an+3.14,spread:.7,r:R*.9,gr:u*.4,l:1,dr:2})},
  draw:(ctx,x,y,an,p,a)=>{dot148(ctx,x,y,R*3,col,.9);ctx.save();ctx.translate(x,y);ctx.rotate(a*4);ctx.globalAlpha=1;rock148(ctx,R,'#3a2626',i+3,'#ffcf6a');ctx.restore();dot148(ctx,x-Math.cos(an)*R*.4,y-Math.sin(an)*R*.4,R*1.3,'#ffe6a0',.7)},
  hit:(x,y)=>{boom148(x,y,u,col,3+t,{k2:'rk',c2:'#4a3030'});screen148('rgba(255,160,90,.6)',.25,.5,'add');RC148._crack(x,y+u*.45,u*1.4,col)}})}return 640},
 /* Ozeanherrschaft → riesige Welle rollt über den Gegner */
 wave(S){const {A,T,u,t,col}=S,n=Math.min(2,Math.max(1,S.h));for(let w=0;w<n;w++){const H=u*(1.3+t*.15),d=.75;add148({dl:w*.26,dur:d+.25,f(ctx,a){const p=Math.min(1,a/d),x=A.x-u*1.2+(T.x+u*1.6-(A.x-u*1.2))*E148.io(p),base=T.y+u*.55,al=a>d?1-(a-d)/.25:1,hh=H*Math.sin(Math.min(1,p*1.6)*1.57);
  ctx.save();ctx.globalAlpha=al*.9;const g=ctx.createLinearGradient(0,base-hh,0,base);g.addColorStop(0,'rgba(230,250,255,.95)');g.addColorStop(.25,rgba148(col,.85));g.addColorStop(1,'rgba(4,40,90,.85)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-u*2.6,base);
  ctx.quadraticCurveTo(x-u*1.3,base-hh*.5,x-u*.35,base-hh);ctx.quadraticCurveTo(x+u*.25,base-hh*1.12,x+u*.35,base-hh*.72);ctx.quadraticCurveTo(x+u*.05,base-hh*.8,x+u*.15,base-hh*.45);ctx.quadraticCurveTo(x+u*.5,base-hh*.15,x+u*.9,base);ctx.closePath();ctx.fill();ctx.restore();
  if(p<1)burst148(x-u*.1,base-hh,{n:3,k:'w',c:'#e8fbff',spd:u*1.2,ang:-.8,spread:1.4,r:3.2,l:.6,g:u*3})}});setTimeout(()=>{burst148(T.x,T.y,{n:30,k:'w',c:col,spd:u*3.2,ang:-1.57,spread:2.2,r:4,l:1,g:u*4});ring148(T.x,T.y+u*.5,u*.3,u*2,col,.6,5,.35)},w*260+520)}return 560},
 /* Absoluter Nullpunkt → alles gefriert: Frost am Bildrand, Schneeflocken, Eispanzer */
 freeze(S){const {T,u,t,col}=S;screen148('rgba(200,240,255,.9)',1.3,.55,'vig');add148({dur:1.3,f(ctx,a){const al=a<.2?a/.2:a>1?(1.3-a)/.3:1;ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#ffffff';ctx.globalAlpha=al*.9;ctx.lineWidth=1.5;
  for(let k=0;k<6+t*2;k++){const an=k/(6+t*2)*6.283+a*.8,r=u*(.4+a*1.4);ctx.save();ctx.translate(T.x+Math.cos(an)*r,T.y+Math.sin(an)*r*.6);ctx.rotate(a*2+k);flake148(ctx,u*(.1+.04*(k%3)));ctx.restore()}ctx.restore()}});
  RC148.cage(Object.assign({},S,{t:Math.min(4,t+1)}));setTimeout(()=>{screen148('rgba(235,250,255,1)',.3,.6,'add')},520);return 520},
 /* Himmelstornado → Wirbelsturm-Trichter mit Trümmern */
 tornado(S){const {T,u,t,col}=S,n=S.h>=8?2:1,d=1.25;for(let k=0;k<n;k++){const ox=k?u*.6:0;add148({dl:k*.15,dur:d,f(ctx,a){const p=a/d,al=p<.15?p/.15:p>.8?(1-p)/.2:1;ctx.save();ctx.translate(T.x+ox,T.y+u*.55);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<12;i++){const q=i/11,y=-q*u*(2.2+t*.15),rx=u*(.12+q*q*.95),sp=a*(14-q*5)+i;ctx.globalAlpha=al*(.25+.35*(1-q));ctx.strokeStyle=i%2?col:'#f2fff8';ctx.lineWidth=2+q*3;ctx.beginPath();ctx.ellipse(Math.sin(a*3+q*3)*u*.12,y,rx,rx*.28,0,sp%6.283,sp%6.283+4.2);ctx.stroke()}ctx.restore();
  if(Math.random()<.7)burst148(T.x+ox+R148(-.6,.6)*u,T.y+u*.4,{n:1,k:Math.random()<.5?'rk':'st',c:Math.random()<.5?'#8a7458':col,spd:u*1.5,ang:-1.57,spread:.6,r:u*.04,l:.7,dr:.5,g:-u*.6})}})}return 560},
 /* Titanen-Erwachen → Steinplatten fliegen heran und legen sich um dich */
 titan(S){const {A,u,t,col}=S;for(let k=0;k<10;k++){const a0=R148(0,6.283),r0=u*R148(1.4,2);shot148({a:{x:A.x+Math.cos(a0)*r0,y:A.y+Math.sin(a0)*r0*.6},b:{x:A.x+R148(-.25,.25)*u,y:A.y+R148(-.4,.4)*u},dur:.45,dl:k*.04,ease:E148.i,draw:(ctx,x,y,an,p,a)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a*5+k);rock148(ctx,u*.1,'#8a6a44',k);ctx.restore()},hit:(x,y)=>burst148(x,y,{n:3,k:'rk',c:'#7a5c3e',spd:u,r:u*.04,l:.5,g:u*3})})}
  setTimeout(()=>{ring148(A.x,A.y+u*.5,u*.2,u*1.6,col,.6,6,.4);burst148(A.x,A.y+u*.5,{n:16,k:'s',c:'#8a7458',spd:u*1.3,ang:-1.57,spread:2.8,r:u*.2,gr:u*.4,l:1,g:-u*.2});try{shake()}catch(e){}},480);return 600},
 /* Legion des Abgrunds → Schattenkrieger steigen aus dunklen Portalen */
 legion(S){const {A,u,t,col}=S,n=Math.min(6,(S.c.sum&&S.c.sum.c)||3);for(let k=0;k<n;k++){const p=sumPos148(k,A),x=p.x,y=p.y+u*.4;add148({dl:k*.08,dur:1,f(ctx,a){const al=a<.8?1:(1-a)/.2,g=E148.o(Math.min(1,a/.6));ctx.save();ctx.translate(x,y);ctx.scale(1,.3);dot148(ctx,0,0,u*.5,col,al*.8);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al*.9;ctx.fillStyle='#0a0014';ctx.beginPath();ctx.arc(0,0,u*.28,0,6.283);ctx.fill();ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(x-u,y-u*2,u*2,u*2);ctx.clip();soldier148(ctx,x,y+u*(1-g)*.9,u*.95,col,al);ctx.restore()}});burst148(x,y,{n:8,k:'d',c:'#000',spd:u*.6,ang:-1.57,spread:1,r:u*.12,gr:u*.2,l:.8,g:-u*.5})}return 640},
 /* Himmlisches Urteil → Zauberkreis am Himmel, Lichtsäulen schlagen ein */
 rays(S){const {T,u,t,col}=S,n=Math.max(1,S.h),cy=T.y-u*1.7;add148({dur:.9+n*.09,f(ctx,a){const al=a<.2?a/.2:1-Math.max(0,a-.7)/.3;ctx.save();ctx.translate(T.x,cy);ctx.scale(1,.32);ctx.rotate(a*1.5);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,u*1.1,0,6.283);ctx.stroke();ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,u*.8,0,6.283);ctx.stroke();
  for(let k=0;k<12;k++){ctx.rotate(.5236);ctx.beginPath();ctx.moveTo(u*.82,0);ctx.lineTo(u*1.08,0);ctx.stroke()}ctx.rotate(-a*3);ctx.beginPath();for(let k=0;k<6;k++){const an=k*2.094*1.5;ctx.lineTo(Math.cos(an)*u*.8,Math.sin(an)*u*.8)}ctx.closePath();ctx.stroke();ctx.restore()}});
  for(let i=0;i<n;i++){const x=T.x+(n>1?R148(-.6,.6)*u:0);add148({dl:.3+i*.09,dur:.5,f(ctx,a){const al=a<.06?a/.06:1-(a-.06)/.44,w=u*(.22+t*.03)*(1-a);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;const g=ctx.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,rgba148(col,0));g.addColorStop(.5,'#ffffff');g.addColorStop(1,rgba148(col,0));ctx.fillStyle=g;ctx.fillRect(x-w,cy,w*2,T.y+u*.5-cy);dot148(ctx,x,T.y+u*.4,u*.6,col,al)}});setTimeout(()=>boom148(x,T.y,u,col,1+t,{smoke:false}),300+i*90)}return 600},
 /* Donnergott → Blitze knistern um deinen Körper */
 thunderbody(S){const {A,u,t,col}=S;bolt148(A.x+R148(-.3,.3)*u,-10,A.x,A.y,col,{w:4,br:3,d:.35});screen148(rgba148(col,.6),.25,.45,'add');for(let k=0;k<6;k++)setTimeout(()=>{const a=R148(0,6.283),b=a+R148(1,2.5);bolt148(A.x+Math.cos(a)*u*.5,A.y+Math.sin(a)*u*.7,A.x+Math.cos(b)*u*.5,A.y+Math.sin(b)*u*.7,col,{w:1.8,br:1,d:.18,flash:false,n:6})},120+k*80);ring148(A.x,A.y+u*.5,u*.2,u*1.6,col,.6,6,.4);return 640},
 /* Dimensionsschnitt → Riss im Raum öffnet sich */
 rift(S){const {T,u,t,col}=S,big=S.X.vis==='realityrift',n=big?Math.min(2,Math.max(1,S.h)):Math.max(1,S.h);for(let i=0;i<n;i++){const ang=(big?-.35:-.6)+i*.55,L=big?Math.hypot(V148.w,V148.h)*1.1:u*(2.6+t*.3),d=big?.9:.7;const P=[];for(let k=0;k<=14;k++)P.push([-L/2+L*k/14,R148(-1,1)*u*.03]);
  add148({dl:.12+i*.13,dur:d,f(ctx,a){const p=a/d,op=Math.sin(Math.min(1,p*1.3)*Math.PI)*u*(big?.2:.2),cut=Math.min(1,p*5);ctx.save();ctx.translate(T.x,T.y);ctx.rotate(ang);const n=Math.max(1,Math.round(14*cut));
   ctx.beginPath();for(let k=0;k<=n;k++){const q=P[k],w=op*Math.sin(k/14*Math.PI);ctx.lineTo(q[0],q[1]-w)}for(let k=n;k>=0;k--){const q=P[k],w=op*Math.sin(k/14*Math.PI);ctx.lineTo(q[0],q[1]+w)}ctx.closePath();ctx.globalAlpha=1;ctx.fillStyle='#030008';ctx.fill();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=col;ctx.lineWidth=5;ctx.globalAlpha=.5;ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.globalAlpha=.95;ctx.stroke();ctx.restore();
   if(Math.random()<.7)burst148(T.x+Math.cos(ang)*R148(-.5,.5)*L,T.y+Math.sin(ang)*R148(-.5,.5)*L,{n:1,k:'g',c:col,spd:u*.4,r:u*.05,l:.4})}})}
  if(big){screen148('rgba(255,255,255,1)',.2,.8,'add');setTimeout(()=>{screen148('rgba(40,0,20,.9)',.6,.5,'vig');boom148(T.x,T.y,u,col,4,{smoke:false})},500)}else setTimeout(()=>boom148(T.x,T.y,u,col,2+t,{smoke:false}),380);return big?520:380},
 /* Phantomarmee → Geisterkopien stürmen von allen Seiten durch den Gegner */
 clones(S){const {T,u,t,col}=S,n=Math.min(14,Math.max(3,S.h));for(let i=0;i<n;i++){const an=i/n*6.283+R148(-.2,.2),r=u*1.5,x0=T.x+Math.cos(an)*r,y0=T.y+Math.sin(an)*r*.45,x1=T.x-Math.cos(an)*r*.6,y1=T.y-Math.sin(an)*r*.3;
  add148({dl:i*.04,dur:.42,f(ctx,a){const p=E148.io(Math.min(1,a/.3)),x=x0+(x1-x0)*p,y=y0+(y1-y0)*p,al=a<.3?.85:(.42-a)/.12*.85;sil148(ctx,x,y+u*.55,u*1.15,rgba148(col,.45),al,'#ffffff');if(a>.12&&a<.3){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke()}}});cut148(T.x,T.y,u*1.3,an+1.57,col,{dl:.14+i*.04,w:2.5})}return 480},
 /* Schwarze Sonne → schwarze Sonne mit Flammenkrone stürzt herab */
 blacksun(S){const {T,u,t,col}=S,n=t>=3?2:1;for(let k=0;k<n;k++){const sx=T.x+(n>1?(k?.7:-.7)*u:-.1*u),sy=Math.max(u*.6,T.y-u*1.9),R=u*(.55+t*.06);add148({dl:k*.15,dur:1.25,f(ctx,a){const grow=E148.o(Math.min(1,a/.9)),fall=a>.9?E148.i((a-.9)/.3):0,x=sx+(T.x-sx)*fall,y=sy+(T.y-sy)*fall,r=R*grow*(1-fall*.5),al=a>1.15?(1.25-a)/.1:1;
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';dot148(ctx,0,0,r*2.6,col,al*.8);for(let i=0;i<16;i++){const an=i/16*6.283+a*2,fl=r*(1.25+.25*Math.sin(a*18+i*2));ctx.globalAlpha=al*.8;ctx.drawImage(glow148(i%2?col:'#ffb14d'),Math.cos(an)*fl-r*.35,Math.sin(an)*fl-r*.35,r*.7,r*.7)}
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al;ctx.fillStyle='#000000';ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.fill();ctx.strokeStyle='#ff6a1a';ctx.lineWidth=2;ctx.stroke();ctx.restore()}});
  setTimeout(()=>{boom148(T.x,T.y,u,col,4+Math.min(1,t),{sc:'#1a0600'});screen148('rgba(255,90,0,.7)',.35,.55,'add');burst148(T.x,T.y,{n:24,k:'d',c:'#000',spd:u*2,r:u*.2,gr:u*.4,l:1})},1180+k*150)}screen148('rgba(20,0,0,.9)',1.5,.6,'vig');return 1200},
 /* Ewiger Phönix → Feuervogel mit schlagenden Flügeln steigt auf */
 phoenix(S){const {A,u,t,col}=S;add148({dur:1.2,f(ctx,a){const p=a/1.2,x=A.x-u*.2+Math.sin(p*6.283)*u*.6,y=A.y-u*.2-p*u*1.1,al=a>.9?(1.2-a)/.3:1;phoenix148(ctx,x,y,u*.8,col,a,al);burst148(x,y+u*.1,{n:2,k:'g',c:col,spd:u*.4,ang:1.57,spread:.8,r:u*.1,l:.5,g:u*.6})}});
  RC148.heal(Object.assign({},S,{col:'#ffb347',t:1}));return 600},
 /* Leviathan → Seeschlange aus Wasser bäumt sich auf und schlägt zu */
 leviathan(S){const {A,T,u,t,col}=S;screen148('rgba(0,30,80,.9)',1.2,.5,'vig');serpent148({dur:.85,seg:30,gap:.018,r:u*(.24+t*.03),c:col,
  path:p=>{const e=E148.io(p);return [A.x-u*.8+(T.x-A.x+u*.8)*e,T.y+u*.8-Math.sin(e*3.14)*u*2.2+Math.sin(e*7)*u*.15]},
  body:(ctx,x,y,r,k,f)=>{dot148(ctx,x,y,r*2.2,col,f*.45*k+.1);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=f*(.6+.4*k);ctx.fillStyle='#0a4a8a';ctx.beginPath();ctx.arc(x,y,r*.9,0,6.283);ctx.fill();ctx.strokeStyle='rgba(180,235,255,.8)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y-r*.2,r*.6,3.6,5.8);ctx.stroke()},
  head:(ctx,x,y,an,r,f)=>{ctx.save();ctx.translate(x,y);ctx.rotate(an);dot148(ctx,r*.5,0,r*2.6,col,f*.6);dhead148(ctx,r,f,'#0b4f92','#bfefff','#7fffe0','#e8fbff');ctx.restore()},
  shed:(x,y)=>burst148(x,y,{n:2,k:'w',c:col,spd:u*.8,r:3.5,l:.6,g:u*3}),hit:(x,y)=>{boom148(x,y,u,col,4,{smoke:false,k2:'w',c2:col});burst148(x,y,{n:30,k:'w',c:col,spd:u*3.4,ang:-1.57,spread:2,r:4,l:1,g:u*4})}});return 800},
 /* Ozean der Tiefe → das Kampffeld versinkt unter Wasser */
 underwater(S){const {u,col}=S;add148({dur:.9,f(ctx,a){const p=E148.o(Math.min(1,a/.7)),y=V148.h*(1-p),al=a>.7?1-(a-.7)/.2*.6:1;ctx.globalAlpha=al*.55;const g=ctx.createLinearGradient(0,y,0,V148.h);g.addColorStop(0,'rgba(120,210,255,.9)');g.addColorStop(.05,rgba148(col,.6));g.addColorStop(1,'rgba(0,20,70,.8)');ctx.fillStyle=g;ctx.fillRect(0,y,V148.w,V148.h-y);burst148(R148(0,V148.w),y,{n:2,k:'w',c:'#bfefff',spd:u*.5,ang:-1.57,spread:.5,r:3,l:.7,g:-u*.6})}});return 700},
 /* Frostmonarch → Eisflügel, Eissplitter-Sturm um dich */
 monarch(S){const {A,u,t,col}=S;screen148('rgba(200,240,255,.9)',.5,.45,'add');add148({dur:1.1,f(ctx,a){const al=a<.2?a/.2:a>.8?(1.1-a)/.3:1;ctx.save();ctx.translate(A.x,A.y-u*.4);wing148(ctx,u*(1.1+t*.08),col,Math.min(1,a*2.5),al*.9,1);ctx.restore()}});
  burst148(A.x,A.y,{n:34,k:'sh',c:'#dff8ff',spd:u*2.6,r:u*.06,l:.9,dr:1.4});burst148(A.x,A.y,{n:20,k:'sn',c:'#fff',spd:u*1.6,r:4,l:1.2,dr:1});ring148(A.x,A.y+u*.5,u*.2,u*1.8,col,.7,6,.4);return 700},
 /* Ewiger Winter → Schneesturm überzieht das Kampffeld */
 winter(S){const {u,col}=S;screen148('rgba(230,248,255,1)',.5,.5,'add');for(let k=0;k<60;k++)burst148(R148(-V148.w*.2,V148.w),R148(-40,V148.h*.6),{n:1,k:'st',c:'#ffffff',spd:u*4,ang:.9,spread:.2,r:2.5,l:.8,dl:.6});return 600},
 /* Himmelskatastrophe → mehrere Wirbelstürme und Klingenregen */
 catastrophe(S){const {T,u,col}=S;screen148('rgba(20,30,40,.9)',1.4,.5,'vig');for(let i=0;i<3;i++)setTimeout(()=>RC148.tornado(Object.assign({},S,{T:{x:T.x+(i-1)*u*.7,y:T.y,w:u},h:1})),i*150);setTimeout(()=>RC148.cuts(Object.assign({},S,{h:Math.min(12,S.h)})),500);return 800},
 /* Sturmkaiser → Windringe wirbeln um dich */
 stormemperor(S){const {A,u,col}=S;add148({dur:1.1,f(ctx,a){const al=a<.2?a/.2:a>.8?(1.1-a)/.3:1;ctx.save();ctx.translate(A.x,A.y);ctx.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const y=u*(.5-i*.32),r=u*(.55+i*.08),s=a*12+i*1.3;ctx.globalAlpha=al*.7;ctx.strokeStyle=i%2?col:'#ffffff';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(0,y,r,r*.25,0,s,s+3.6);ctx.stroke()}ctx.restore()}});burst148(A.x,A.y,{n:24,k:'st',c:col,spd:u*3,r:2.5,l:.5});return 700},
 primtitan(S){return RC148.golem(S)},
 /* Weltenbrecher → Erde bricht auf, Lava leuchtet, Felsen schiessen hoch */
 quake(S){const {T,u,t,col}=S,n=Math.max(1,Math.min(4,S.h));for(let i=0;i<n;i++)setTimeout(()=>{RC148._crack(T.x+R148(-.3,.3)*u,T.y+u*.5,u*(2+t*.4),'#ff8a2a');for(let k=0;k<4+t;k++){const x=T.x+R148(-1.2,1.2)*u,y=T.y+u*.55,H=u*R148(.5,1.1);add148({dur:.8,f(ctx,a){const g=a<.25?E148.back(a/.25):1,al=a<.55?1:(.8-a)/.25;ctx.save();ctx.translate(x,y);ctx.globalAlpha=al;ctx.fillStyle='#5a4028';ctx.beginPath();ctx.moveTo(-H*.25,0);ctx.lineTo(-H*.12,-H*g);ctx.lineTo(H*.08,-H*g*.85);ctx.lineTo(H*.25,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#ff9a3a';ctx.globalCompositeOperation='lighter';ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}})}
  burst148(T.x,T.y+u*.5,{n:20,k:'rk',c:'#6a4e34',spd:u*2.6,ang:-1.57,spread:1.6,r:u*.07,l:1,g:u*3.2});burst148(T.x,T.y+u*.5,{n:14,k:'s',c:'#8a7458',spd:u*1.4,ang:-1.57,spread:2.6,r:u*.22,gr:u*.5,l:1.1,g:-u*.2});flash148(T.x,T.y+u*.5,u*1.4,'#ff7a2a',.3);try{impact()}catch(e){}},i*240);return 700},
 /* Kaiser des Abgrunds → dunkle Flammen steigen um dich auf */
 abyss(S){const {A,u,col}=S;screen148('rgba(10,0,20,.9)',1.1,.6,'vig');for(let k=0;k<5;k++)setTimeout(()=>{burst148(A.x,A.y+u*.5,{n:12,k:'d',c:'#000',spd:u*.6,ang:-1.57,spread:1.2,r:u*.2,gr:u*.3,l:1,g:-u*1.2,jx:u*.8});burst148(A.x,A.y+u*.5,{n:8,k:'g',c:col,spd:u*.7,ang:-1.57,spread:1,r:u*.1,l:.8,g:-u*1.3,jx:u*.8})},k*110);ring148(A.x,A.y+u*.5,u*.2,u*1.8,col,.8,6,.4);return 700},
 /* Singularität → Schwarzes Loch mit leuchtender Akkretionsscheibe saugt alles ein */
 blackhole(S){const {T,u,t,col}=S,d=1.2,R=u*(.32+t*.04);screen148('rgba(5,0,15,.95)',d+.3,.65,'vig');add148({dur:d,f(ctx,a){const p=a/d,g=E148.o(Math.min(1,a/.4)),shr=p>.85?1-(p-.85)/.15:1,k=g*shr;ctx.save();ctx.translate(T.x,T.y);
  dot148(ctx,0,0,R*4.2,col,.55*k);ctx.globalCompositeOperation='lighter';ctx.save();ctx.rotate(-.22);ctx.scale(1,.3);
  for(let i=0;i<4;i++){const r=R*(1.45+i*.32),sp=a*(6-i)+i;ctx.globalAlpha=k*(.85-i*.17);ctx.strokeStyle=i%2?'#ffb46a':col;ctx.lineWidth=R*(.32-i*.05);ctx.beginPath();ctx.arc(0,0,r,sp,sp+4.6);ctx.stroke();ctx.globalAlpha=k*.5;ctx.strokeStyle='#fff3dc';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r,sp+1,sp+3);ctx.stroke()}ctx.restore();
  ctx.globalAlpha=k*.9;ctx.strokeStyle='#ffe3b8';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R*1.08,0,6.283);ctx.stroke();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=k;ctx.fillStyle='#000000';ctx.beginPath();ctx.arc(0,0,R*shr,0,6.283);ctx.fill();
  ctx.save();ctx.rotate(-.22);ctx.scale(1,.3);ctx.beginPath();ctx.rect(-R*3,0,R*6,R*4);ctx.clip();ctx.globalCompositeOperation='lighter';for(let i=0;i<2;i++){const r=R*(1.45+i*.32),sp=a*(6-i)+i;ctx.globalAlpha=k*.9;ctx.strokeStyle=i?'#ffb46a':col;ctx.lineWidth=R*.28;ctx.beginPath();ctx.arc(0,0,r,sp,sp+4.6);ctx.stroke()}ctx.restore();ctx.restore();
  if(p<.85&&Math.random()<.9){const an=R148(0,6.283),r=u*R148(1.6,2.6);burst148(T.x+Math.cos(an)*r,T.y+Math.sin(an)*r*.6,{n:1,k:'st',c:col,spd:0,vx:-Math.cos(an)*r*2,vy:-Math.sin(an)*r*1.2,r:2.5,l:.4,dr:0})}}});
  setTimeout(()=>{boom148(T.x,T.y,u,t>=4?'#ffffff':col,4+Math.min(1,t),{smoke:false});screen148(t>=4?'rgba(255,255,255,1)':rgba148(col,.8),.35,.7,'add')},d*1000-60);return 1100},
 /* Göttlicher Aufstieg → Engelsflügel aus Licht und Heiligenschein */
 ascension(S){const {A,u,t,col}=S;screen148('rgba(255,248,220,1)',.4,.45,'add');add148({dur:1.3,f(ctx,a){const al=a<.25?a/.25:a>.9?(1.3-a)/.4:1;ctx.save();ctx.translate(A.x,A.y-u*.45);wing148(ctx,u*(1+t*.1),col,Math.min(1,a*2.2),al,1);ctx.restore();ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;ctx.strokeStyle='#fff6c8';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(A.x,A.y-u*1.05,u*.22,u*.07,0,0,6.283);ctx.stroke();ctx.restore()}});
  burst148(A.x,A.y,{n:30,k:'g',c:col,spd:u*.7,ang:-1.57,spread:1.4,r:u*.05,l:1.2,dr:.6,g:-u*.8,jx:u});return 700},
 /* Urteil des Himmels → Lichtportal am Himmel, Lichtschwerter regnen herab */
 swordrain(S){const {T,u,t,col}=S,n=Math.min(24,S.h*2),py=Math.max(u*.5,T.y-u*2.1);add148({dur:1.1,f(ctx,a){const al=a<.15?a/.15:a>.85?(1.1-a)/.25:1;ctx.save();ctx.translate(T.x,py);ctx.scale(1,.28);ctx.rotate(a*2);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,u*1.2,0,6.283);ctx.stroke();dot148(ctx,0,0,u*1.1,col,al*.5);ctx.restore()}});
  for(let i=0;i<n;i++){const x=T.x+R148(-.9,.9)*u,ty=T.y+R148(-.2,.4)*u,L=u*(.5+t*.04);shot148({a:{x:x+R148(-.2,.2)*u,y:py},b:{x,y:ty},dur:.28,dl:.18+i*.035,ease:E148.i,draw:(ctx,x2,y2,an)=>{ctx.save();ctx.translate(x2,y2);ctx.rotate(an+3.14);blade148(ctx,L,u*.05,col,1);ctx.restore()},hit:(x2,y2)=>burst148(x2,y2,{n:6,k:'st',c:col,spd:u*2,r:2.5,l:.3})})}
  setTimeout(()=>boom148(T.x,T.y,u,col,3,{smoke:false}),500+n*35);return 600},
 /* Götterschnelle → Blitzspuren und Nachbilder um dich */
 godspeed(S){const {A,u,col}=S;for(let k=0;k<6;k++){const a=k/6*6.283;add148({dl:k*.05,dur:.5,f(ctx,a2){sil148(ctx,A.x+Math.cos(a)*u*.8,A.y+u*.55+Math.sin(a)*u*.2,u*1.2,rgba148(col,.4),(1-a2/.5)*.7,'#ffffff')}})}for(let k=0;k<4;k++)setTimeout(()=>bolt148(A.x+R148(-1,1)*u,A.y+R148(-.6,.6)*u,A.x+R148(-1,1)*u,A.y+R148(-.6,.6)*u,col,{w:2,br:1,d:.2,flash:false,n:6}),k*90);ring148(A.x,A.y+u*.5,u*.2,u*1.6,col,.5,5,.4);return 700},
 /* Zorn des Donnergottes → Gewitterwolken, gewaltige Blitze */
 thundergod(S){const {T,u,t,col}=S,n=Math.max(2,S.h);add148({dur:1.3,f(ctx,a){const al=a<.2?a/.2:a>1?(1.3-a)/.3:1;ctx.globalAlpha=al*.85;const g=ctx.createLinearGradient(0,0,0,V148.h*.5);g.addColorStop(0,'rgba(8,8,22,.95)');g.addColorStop(1,'rgba(8,8,22,0)');ctx.fillStyle=g;ctx.fillRect(0,0,V148.w,V148.h*.5);
  for(let k=0;k<7;k++)dot148(ctx,(k+.5)/7*V148.w+Math.sin(a+k)*20,V148.h*.06,V148.w*.1,'#1c1c34',al*.9,false)}});
  for(let i=0;i<n;i++)setTimeout(()=>{const x=T.x+R148(-.5,.5)*u;bolt148(x+R148(-.6,.6)*u,0,x,T.y+u*.3,col,{w:3.5+t*.5,br:3,d:.32});screen148('rgba(255,250,210,1)',.12,.45,'add');burst148(x,T.y+u*.4,{n:12,k:'st',c:col,spd:u*3,r:3,l:.35})},300+i*110);setTimeout(()=>boom148(T.x,T.y,u,col,3,{smoke:false}),300+n*110);return 500},
 realityrift(S){return RC148.rift(S)},
 /* Domäne der unendlichen Klingen → Schwerter schweben im Kreis und schiessen hinein */
 domain(S){const {T,u,t,col}=S,n=Math.min(20,S.h+2);screen148('rgba(10,16,30,.9)',1.3,.55,'vig');for(let i=0;i<n;i++){const an=i/n*6.283,r=u*1.6,x0=T.x+Math.cos(an)*r,y0=T.y+Math.sin(an)*r*.6,L=u*.55;
  add148({dur:.35+i*.03,f(ctx,a){const al=Math.min(1,a/.2);ctx.save();ctx.translate(x0,y0+Math.sin(a*6+i)*3);ctx.rotate(Math.atan2(T.y-y0,T.x-x0));blade148(ctx,L,u*.05,col,al);ctx.restore()}});
  shot148({a:{x:x0,y:y0},b:{x:T.x+R148(-.1,.1)*u,y:T.y+R148(-.1,.1)*u},dur:.18,dl:.35+i*.03,ease:E148.i,draw:(ctx,x,y,a2)=>{ctx.save();ctx.translate(x,y);ctx.rotate(a2);blade148(ctx,L,u*.05,col,1);ctx.restore()},hit:(x,y)=>burst148(x,y,{n:5,k:'st',c:'#ffffff',spd:u*2.4,r:2.5,l:.3})})}
  setTimeout(()=>boom148(T.x,T.y,u,col,3+Math.min(1,t),{smoke:false}),550+n*30);return 600},
 /* Ohne Vorwarnung → Stille … dann erscheinen alle Schnitte auf einmal */
 invisible(S){const {A,T,u,t,col}=S,n=Math.min(26,S.h*2+4);burst148(A.x,A.y,{n:18,k:'d',c:'#000',spd:u*.8,r:u*.2,gr:u*.3,l:.8});screen148('rgba(0,0,0,.95)',1.2,.55,'vig');
  for(let i=0;i<n;i++)cut148(T.x+R148(-.45,.45)*u,T.y+R148(-.45,.45)*u,u*R148(1,1.8),R148(-3.14,3.14),i%2?col:'#ffffff',{dl:.85,w:2,d:.45});setTimeout(()=>{screen148('rgba(255,255,255,1)',.25,.8,'add');boom148(T.x,T.y,u,col,4,{smoke:false})},950);return 1000},
 /* Absolute Schwertherrschaft → Schwerter kreisen um dich */
 swordsov(S){const {A,u,col}=S;for(let i=0;i<8;i++){const a0=i/8*6.283;add148({dur:1.2,f(ctx,a){const al=a<.2?a/.2:a>.9?(1.2-a)/.3:1,an=a0+a*3,x=A.x+Math.cos(an)*u*.8,y=A.y+Math.sin(an)*u*.3;ctx.save();ctx.translate(x,y);ctx.rotate(-1.57);blade148(ctx,u*.5,u*.045,col,al);ctx.restore()}})}ring148(A.x,A.y+u*.5,u*.2,u*1.6,col,.6,6,.4);burst148(A.x,A.y,{n:20,k:'st',c:'#ffffff',spd:u*2.4,r:2.5,l:.4});return 700},
 /* Owner: Klinge von Kagame → goldene Gilden-Phantome, goldene Schnitte, goldener Klingenregen */
 kagame(S){const {T,u,t}=S,G='#ffd166';screen148('rgba(40,26,0,.9)',1.4,.55,'vig');RC148.clones(Object.assign({},S,{col:G,h:Math.min(10,3+t*2)}));RC148.cuts(Object.assign({},S,{col:G,h:S.h}));if(t>=4)RC148.swordrain(Object.assign({},S,{col:G,h:6}));setTimeout(()=>boom148(T.x,T.y,u,G,4,{smoke:false}),560);return 560},
 /* Owner: Frosttor → ein Tor aus Eis öffnet sich, ein Froststurm bricht heraus */
 gatefrost(S){const {T,u,t,col}=S,gx=T.x+u*.6,gy=T.y-u*.1,W=u*(1.3+t*.1),H=u*(2.1+t*.15),d=1.5;screen148('rgba(0,25,50,.9)',d,.6,'vig');
  add148({dur:d,f(ctx,a){const op=E148.o(Math.min(1,a/.35)),al=a>d-.3?(d-a)/.3:1;ctx.save();ctx.translate(gx,gy);
   for(const s of [-1,1]){ctx.save();ctx.translate(s*W*.55,H*.5);crystal148(ctx,W*.22,H*1.05*op,col,al);ctx.restore()}
   ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;ctx.save();ctx.scale(op,1);const g=ctx.createRadialGradient(0,0,0,0,0,W*.55);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,rgba148(col,.6));g.addColorStop(1,rgba148(col,0));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,W*.48,H*.48,0,0,6.283);ctx.fill();
   ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,W*.48,H*.48,0,0,6.283);ctx.stroke();ctx.rotate(a*3);ctx.strokeStyle=col;ctx.lineWidth=2;for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(0,0,W*(.15+k*.1),H*(.15+k*.1),k,0,4);ctx.stroke()}ctx.restore();ctx.restore();
   if(a>.3&&a<d-.3){for(let k=0;k<2;k++)burst148(gx+R148(-.3,.3)*W,gy+R148(-.3,.3)*H,{n:1,k:Math.random()<.5?'sh':'sn',c:'#dff8ff',spd:u*4,ang:Math.atan2(T.y-gy,T.x-gx),spread:.5,r:Math.random()<.5?u*.05:4,l:.45,dr:.5})}}});
  setTimeout(()=>RC148.cage(Object.assign({},S,{t:Math.min(4,t+1)})),500);setTimeout(()=>{screen148('rgba(235,250,255,1)',.3,.6,'add');boom148(T.x,T.y,u,col,4,{smoke:false,k2:'sh',c2:'#dff8ff'})},1050);return 760}
};
/* Faust aus Fels (von der Seite) */
function fist148(ctx,R,glow){const g=ctx.createLinearGradient(0,-R,0,R);g.addColorStop(0,'#b8946a');g.addColorStop(.55,'#7a5c3e');g.addColorStop(1,'#3e2c1c');ctx.fillStyle=g;ctx.strokeStyle='rgba(25,12,0,.7)';ctx.lineWidth=2;
 ctx.beginPath();ctx.moveTo(-R*1.7,-R*.55);ctx.lineTo(-R*.2,-R*.8);ctx.quadraticCurveTo(R*.9,-R*.95,R*1.05,-R*.2);ctx.quadraticCurveTo(R*1.15,R*.55,R*.55,R*.8);ctx.lineTo(-R*.4,R*.85);ctx.lineTo(-R*1.7,R*.6);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle='#9a7a54';for(let k=0;k<4;k++){const y=-R*.62+k*R*.4;ctx.beginPath();ctx.ellipse(R*.78,y,R*.3,R*.2,0,0,6.283);ctx.fill();ctx.stroke()}
 ctx.beginPath();ctx.moveTo(-R*.3,R*.15);ctx.quadraticCurveTo(R*.4,R*.05,R*.5,R*.45);ctx.stroke();ctx.fillStyle='#6a4e34';ctx.beginPath();ctx.ellipse(-R*.05,R*.45,R*.45,R*.22,-.2,0,6.283);ctx.fill();ctx.stroke();
 ctx.strokeStyle=glow||'rgba(20,10,0,.6)';if(glow)ctx.globalCompositeOperation='lighter';ctx.lineWidth=glow?2.5:1.5;ctx.beginPath();ctx.moveTo(-R*1.2,-R*.3);ctx.lineTo(-R*.6,-R*.1);ctx.lineTo(-R*.8,R*.3);ctx.moveTo(-R*.2,-R*.6);ctx.lineTo(R*.1,-R*.25);ctx.stroke();ctx.globalCompositeOperation='source-over'}
/* Figuren für Beschwörungen */
function golemDraw148(ctx,x,y,H,al,glow){ctx.save();ctx.translate(x,y);ctx.globalAlpha=al;const r=H*.18;
 [[0,-H*.62,r*1.5],[-H*.22,-H*.6,r*.9],[H*.22,-H*.6,r*.9],[-H*.3,-H*.32,r*.75],[H*.3,-H*.32,r*.75],[0,-H*.35,r*1.3],[-H*.12,-H*.08,r*.75],[H*.12,-H*.08,r*.75],[0,-H*.92,r*.8]].forEach((q,i)=>{ctx.save();ctx.translate(q[0],q[1]);rock148(ctx,q[2],i===8?'#6a5038':'#7a5c3e',i+2,i===5?glow:null);ctx.restore()});
 dot148(ctx,-r*.35,-H*.93,r*.35,glow,al);dot148(ctx,r*.35,-H*.93,r*.35,glow,al);ctx.restore()}
function soldier148(ctx,x,y,H,col,al){ctx.save();ctx.translate(x,y);dot148(ctx,0,-H*.5,H*.55,col,al*.35);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al;ctx.fillStyle='#07030f';
 ctx.beginPath();ctx.moveTo(0,-H*1.02);ctx.lineTo(H*.1,-H*.9);ctx.lineTo(H*.1,-H*.76);ctx.lineTo(H*.24,-H*.68);ctx.lineTo(H*.3,-H*.3);ctx.lineTo(H*.2,0);ctx.lineTo(-H*.2,0);ctx.lineTo(-H*.3,-H*.3);ctx.lineTo(-H*.24,-H*.68);ctx.lineTo(-H*.1,-H*.76);ctx.lineTo(-H*.1,-H*.9);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#07030f';ctx.lineWidth=Math.max(2,H*.03);ctx.beginPath();ctx.moveTo(H*.34,H*.02);ctx.lineTo(H*.34,-H*1.15);ctx.stroke();ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(H*.34,-H*1.26);ctx.lineTo(H*.39,-H*1.12);ctx.lineTo(H*.29,-H*1.12);ctx.fill();
 ctx.globalCompositeOperation='lighter';ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.globalAlpha=al*.7;ctx.beginPath();ctx.moveTo(-H*.24,-H*.68);ctx.lineTo(-H*.3,-H*.3);ctx.moveTo(H*.24,-H*.68);ctx.lineTo(H*.3,-H*.3);ctx.stroke();dot148(ctx,-H*.035,-H*.88,H*.035,col,al);dot148(ctx,H*.035,-H*.88,H*.035,col,al);ctx.restore()}
function phoenix148(ctx,x,y,S,col,a,al){ctx.save();ctx.translate(x,y);const f=Math.sin(a*14)*.5+.5;dot148(ctx,0,0,S*.9,col,al*.7);for(const s of [-1,1]){ctx.save();ctx.scale(s,1);ctx.rotate(-.3-f*.6);for(let k=0;k<5;k++){ctx.save();ctx.rotate(k*.16);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al*(.85-k*.12);ctx.drawImage(glow148(k%2?col:'#ffd27a'),S*.1,-S*.08,S*(.95-k*.1),S*.16);ctx.restore()}ctx.restore()}
 for(let k=0;k<3;k++){ctx.globalAlpha=al*.7;ctx.globalCompositeOperation='lighter';ctx.drawImage(glow148(col),-S*.08+(k-1)*S*.08,S*.1,S*.16,S*(.7+k*.1))}dot148(ctx,0,-S*.12,S*.2,'#fff3c4',al);ctx.restore()}
/* ---------- 4) Ersetzt die alten Effekte ---------- */
const U148=P=>{cv148();return Math.max(58,(P&&P.w||0)*1.4,(V148.h||400)*.16)};
const TIME148={orb:400,wblade:360,arrow:300,wind:280,rock:200,claw:220,heal:420,bolt:300,slash:200,tp:260,dragon:620,vortex:520,cage:500,blades:420,golem:500,exec:320,barrier:420,chain:420,cuts:420,mirror:420,meteor:640,wave:560,freeze:520,tornado:560,titan:600,legion:640,rays:600,thunderbody:640,rift:380,clones:480,
 blacksun:1200,phoenix:600,leviathan:800,underwater:700,monarch:700,winter:600,catastrophe:800,stormemperor:700,primtitan:500,quake:700,abyss:700,blackhole:1100,ascension:700,swordrain:600,godspeed:700,thundergod:500,realityrift:520,domain:600,invisible:1000,swordsov:700,kagame:560,gatefrost:760};
for(const k in TIME148)IMP146[k]=TIME148[k];
{const o=vis146;vis146=function(id,c,support){const X=MS146[id];if(!X||!RC148[X.vis])return o.apply(this,arguments);c=c||cfg146(id);
 const t=c.t,col=c.col,A=P146('ayoW'),T=P146(),h=c.hits||1,me=mine146(),u=U148(T);
 const mv=X.pose.startsWith('dash:')?X.pose.slice(5):null;
 if(mv&&me&&window.GF_MOVE){try{window.GF_CUTKEEP=false;window.GF_MOVE(mv,{n:Math.min(12,Math.max(1,h)),gap:mv==='multi'?Math.max(70,140-h*6):120})}catch(e){}}
 if(X.r>=2)ban146(c.n,X.R.c);
 let ms=TIME148[X.vis]||450;try{cv148();const r=RC148[X.vis]({A,T,u,t,h,col,c,X,me});if(r>0)ms=r}catch(e){console.warn(e)}
 if(X.r>=3)setTimeout(()=>{try{shake()}catch(e){}},ms);
 return new Promise(r=>setTimeout(r,ms))}}
MSL146.forEach(X=>{VFX[X.id]=async()=>{await wait(Math.max(200,(IMP146[X.vis]||450)-60));return false}});
/* ---------- 5) Dauer-Effekte: Beschwörungen, Schild, Verwandlung, Feld ---------- */
function sumPos148(j,A){return {x:A.x-A.w*(.55+.32*(j%3))-(j>2?A.w*.2:0),y:A.y-A.w*(.15-.18*Math.floor(j/3))+(j%2)*A.w*.12}}
const SUMK148=s=>{const id=s.id||'',i=s.i||'';return /phoenix/.test(id)||i==='🦅'?'phoenix':/urtitan/.test(id)?'titan':/erde/.test(id)||i==='🗿'?'golem':i==='🧊'?'ice':'shadow'};
const LUNGE148={};
let SUMO148=null;
sumDraw146=function(appear){const fx=$('fx');if(fx)fx.querySelectorAll('.sm146').forEach(e=>e.remove());if(!F||!(F.sum146||[]).length)return;if(SUMO148&&V148.L.includes(SUMO148))return;
 SUMO148=add148({f(ctx,a){if(!F||!(F.sum146||[]).length){SUMO148=null;return false}const A=P146('ayoW'),T=P146(),u=U148(A);let j=0;
  F.sum146.forEach((s,si)=>{for(let i=0;i<(s.c||1);i++){const k=SUMK148(s),q=sumPos148(j++,A),L=LUNGE148[si+':'+i],now=performance.now();let x=q.x,y=q.y+u*.5;
   if(L&&now-L<420){const p=(now-L)/420,e=p<.45?E148.io(p/.45):1-E148.io((p-.45)/.55);x+=(T.x-u*.3-x)*e;y+=(T.y+u*.5-y)*e}
   const bob=Math.sin(a*2.2+j)*3,c=s.col||'#9a5cff';
   if(k==='golem')golemDraw148(ctx,x,y+bob*.3,u*.95,.95,'#ffb14d');else if(k==='titan')golemDraw148(ctx,x-u*.2,y,u*1.6,.95,'#ff7a2a');else if(k==='phoenix')phoenix148(ctx,x,y-u*.8+bob,u*.6,'#ff8a2a',a,.95);
   else if(k==='ice'){ctx.save();soldier148(ctx,x,y+bob*.3,u*.8,'#bff4ff',.9);ctx.restore()}else soldier148(ctx,x,y+bob*.3,u*.8,c,.92)}})}});
 if(appear){const A=P146('ayoW');burst148(A.x-A.w*.7,A.y+A.w*.5,{n:16,k:'d',c:'#000',spd:60,r:12,gr:20,l:.7})}};
sumHit146=function(s,i,d){try{const si=F.sum146.indexOf(s);LUNGE148[si+':'+i]=performance.now();setTimeout(()=>{try{pop(fmt(d),'foe','shd');const T=P146(),k=SUMK148(s),u=U148(T);
  if(k==='phoenix')boom148(T.x,T.y,u,'#ff8a2a',1);else if(k==='golem'||k==='titan')boom148(T.x,T.y,u,'#d8a66a',1,{k2:'rk',c2:'#7a5c3e'});else{burst148(T.x,T.y,{n:10,k:'d',c:'#000',spd:u,r:u*.12,gr:u*.2,l:.5});cut148(T.x,T.y,u*1.2,R148(-1,1),s.col||'#9a5cff',{w:2.5})}cls('foeW','ehit')}catch(e){}},190)}catch(e){}};
/* Schild: Wabenkuppel statt Bogen */
let SHO148=null;
shOn146=function(c){shOff146();const col=(c&&c.col)||'#ffe27a';SHO148=add148({f(ctx,a){if(!F||!(F.sh146>0)){SHO148=null;return false}const A=P146('ayoW'),u=U148(A),R=u*.95,x=A.x,y=A.y+u*.05,al=Math.min(1,a/.25)*(.75+.15*Math.sin(a*4));
 ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(0,0,R*.6,0,0,R);g.addColorStop(0,rgba148(col,0));g.addColorStop(1,rgba148(col,.28*al));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,R*.8,R,0,0,6.283);ctx.fill();
 ctx.save();ctx.beginPath();ctx.ellipse(0,0,R*.8,R,0,0,6.283);ctx.clip();ctx.strokeStyle=col;ctx.lineWidth=1;ctx.globalAlpha=al*.45;const hs=R*.22;for(let gy=-R;gy<R;gy+=hs*.87)for(let gx=-R;gx<R;gx+=hs*1.5){const ox=gx+((Math.round((gy+R)/(hs*.87))%2)?hs*.75:0);ctx.beginPath();for(let k=0;k<6;k++){const an=k*1.047;ctx.lineTo(ox+Math.cos(an)*hs*.5,gy+Math.sin(an)*hs*.5)}ctx.closePath();ctx.stroke()}ctx.restore();
 ctx.globalAlpha=al;ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,0,R*.8,R,0,0,6.283);ctx.stroke();const sw=(a*1.2)%1;ctx.globalAlpha=al*.6;ctx.strokeStyle=col;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,0,R*.8,R,0,-1.57+sw*6.283,-1.57+sw*6.283+.6);ctx.stroke();ctx.restore()}})};
shOff146=function(){if(SHO148){const i=V148.L.indexOf(SHO148);if(i>=0)V148.L.splice(i,1);SHO148=null}const e=$('sh146');e&&e.remove()};
/* Verwandlung: Teilchen je Element rund um den Helden, solange sie dauert */
let TFO148=null;
{const o=tfStart146;tfStart146=function(){o.apply(this,arguments);if(TFO148&&V148.L.includes(TFO148))return;TFO148=add148({nx:0,f(ctx,a){const T=tfOn146();if(!T){TFO148=null;return false}if(a<this.nx)return;this.nx=a+.09;const A=P146('ayoW'),u=U148(A),X=MS146[T.id]||{},el=X.el,c=T.col||'#fff';
 if(el==='blitz'){if(Math.random()<.35){const p=R148(0,6.283),q=p+R148(.8,2);bolt148(A.x+Math.cos(p)*u*.45,A.y+Math.sin(p)*u*.65,A.x+Math.cos(q)*u*.45,A.y+Math.sin(q)*u*.65,c,{w:1.6,br:0,d:.14,flash:false,n:5})}}
 else if(el==='dunkel'){burst148(A.x,A.y+u*.5,{n:2,k:'d',c:'#000',spd:u*.3,ang:-1.57,spread:.8,r:u*.14,gr:u*.2,l:.8,g:-u*.9,jx:u*.7});burst148(A.x,A.y+u*.5,{n:1,k:'g',c,spd:u*.3,ang:-1.57,spread:.8,r:u*.08,l:.7,g:-u,jx:u*.7})}
 else if(el==='wind')burst148(A.x,A.y+u*.3,{n:2,k:'st',c,spd:u*1.8,ang:3.14,spread:.4,r:2,l:.35,jy:u*1.2});
 else if(el==='eis')burst148(A.x,A.y-u*.2,{n:2,k:Math.random()<.5?'sn':'g',c:'#dff8ff',spd:u*.4,r:Math.random()<.5?3:u*.04,l:1,g:u*.4,jx:u*1.2});
 else if(el==='erde')burst148(A.x,A.y+u*.55,{n:1,k:'s',c:'#8a7458',spd:u*.3,ang:-1.57,spread:2,r:u*.14,gr:u*.2,l:.8,jx:u});
 else if(el==='schwert'){if(Math.random()<.3)cut148(A.x+R148(-.5,.5)*u,A.y+R148(-.5,.3)*u,u*.6,R148(-3,3),c,{w:1.5,d:.2})}
 else burst148(A.x,A.y+u*.3,{n:2,k:'g',c,spd:u*.3,ang:-1.57,spread:1,r:u*.05,l:1,g:-u*.6,jx:u})}})}}
/* Feld: Blasen unter Wasser, Schneetreiben im Winter */
let FDO148=null;
{const o=fdStart146;fdStart146=function(){o.apply(this,arguments);if(FDO148&&V148.L.includes(FDO148))return;FDO148=add148({nx:0,f(ctx,a){const D=fdOn146();if(!D){FDO148=null;return false}const X=MS146[D.id]||{},ice=X.el==='eis',u=80;
 if(ice){ctx.globalAlpha=.35;const g=ctx.createRadialGradient(V148.w*.5,V148.h*.5,V148.h*.3,V148.w*.5,V148.h*.5,V148.w*.7);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(220,245,255,.9)');ctx.fillStyle=g;ctx.fillRect(0,0,V148.w,V148.h)}
 if(a<this.nx)return;this.nx=a+.07;if(ice)burst148(R148(-V148.w*.3,V148.w),-10,{n:2,k:'st',c:'#ffffff',spd:u*3.2,ang:1,spread:.15,r:2,l:1.1,dr:0});else burst148(R148(0,V148.w),V148.h+5,{n:1,k:'w',c:'#bfefff',spd:u*.8,ang:-1.57,spread:.3,r:R148(2,5),l:2.2,dr:0})}})}}

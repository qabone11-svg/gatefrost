/* ============================================================
   Kampf im Querformat + realistische Effekte (Canvas)
   ============================================================ */
let K=null;
window.GF_RIMV=window.GF_RIMV||[.18,.47,.78];
const MONH={small:.95,beast:.85,spider:.75,caster:1.25,knight:1.35,brute:1.7,dragon:1.9,hero:1.25};

/* ---------- Effekt-Engine ---------- */
const FX={cv:null,g:null,W:0,H:0,ps:[],its:[],shake:0,flash:null,sh0:''};
const SPR=(()=>{const mk=(st)=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);st.forEach(([o,col])=>gr.addColorStop(o,col));g.fillStyle=gr;g.fillRect(0,0,64,64);return c};
 return {hot:mk([[0,'rgba(255,250,215,1)'],[.35,'rgba(255,190,60,.85)'],[1,'rgba(200,40,0,0)']]),cool:mk([[0,'rgba(255,120,40,.9)'],[.5,'rgba(190,40,10,.5)'],[1,'rgba(120,20,0,0)']])}})();
function fxInit(cv,W,H){FX.cv=cv;cv.width=W;cv.height=H;FX.W=W;FX.H=H;FX.g=cv.getContext('2d');FX.ps=[];FX.its=[];FX.shake=0;FX.flash=null}
const rr=(a,b)=>a+Math.random()*(b-a);
function part(o){FX.ps.length<520&&FX.ps.push(Object.assign({vx:0,vy:0,g:0,dr:.98,life:.6,t:0,sz:4,sz2:0,c:'#fff',add:true,sh:'dot'},o))}
function burst(x,y,n,o){for(let i=0;i<n;i++){const a=rr(0,Math.PI*2),sp=rr(o.v0||60,o.v1||300);part(Object.assign({},o,{x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*(o.flat||1)-(o.up||0),life:rr(o.l0||.3,o.l1||.8),sz:rr(o.s0||2,o.s1||5)}))}}
function fireP(x,y,n,s,spr){for(let i=0;i<n;i++)part({x:x+rr(-spr,spr),y:y+rr(-spr,spr),vx:rr(-40,40),vy:rr(-90,-20),life:rr(.25,.55),sz:rr(s*.6,s*1.2),sz2:.2,sh:'fire'})}
function smoke(x,y,n,s){for(let i=0;i<n;i++)part({x:x+rr(-14,14),y:y+rr(-14,14),vx:rr(-40,40),vy:rr(-70,-20),life:rr(.6,1.2),sz:rr(s*.4,s*.7),sz2:2,c:'rgba(120,112,105,',add:false,sh:'smoke',dr:.96})}
function item(f,dur){FX.its.push({f,t:0,dur})}
function flash(c,a,d){FX.flash={c,a,t:0,d}}
function shake(p){FX.shake=Math.max(FX.shake,p)}
function fxDraw(dt){const g=FX.g;if(!g)return;g.clearRect(0,0,FX.W,FX.H);
 for(let i=FX.its.length-1;i>=0;i--){const it=FX.its[i];it.t+=dt;if(it.t>it.dur){FX.its.splice(i,1);continue}g.save();it.f(g,it.t/it.dur,it.t);g.restore()}
 for(let i=FX.ps.length-1;i>=0;i--){const p=FX.ps[i];p.t+=dt;if(p.t>=p.life){FX.ps.splice(i,1);continue}p.vx*=p.dr;p.vy=p.vy*p.dr+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  const k=p.t/p.life,s=p.sz*(1+(p.sz2-1)*k);g.globalCompositeOperation=p.add?'lighter':'source-over';
  if(p.sh==='fire'){const a=1-k;g.globalAlpha=a;g.drawImage(SPR.hot,p.x-s,p.y-s,s*2,s*2);if(k>.25){g.globalAlpha=a*k;g.drawImage(SPR.cool,p.x-s,p.y-s,s*2,s*2)}g.globalAlpha=1}
  else if(p.sh==='smoke'){g.fillStyle=p.c+(.22*(1-k)*(1-k))+')';g.beginPath();g.arc(p.x,p.y,s,0,7);g.fill()}
  else if(p.sh==='spark'){g.strokeStyle=p.c;g.globalAlpha=1-k;g.lineWidth=Math.max(1,s*.5);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.03,p.y-p.vy*.03);g.stroke();g.globalAlpha=1}
  else if(p.sh==='shard'){g.fillStyle=p.c;g.globalAlpha=1-k;g.save();g.translate(p.x,p.y);g.rotate(p.t*8+p.vx);g.beginPath();g.moveTo(0,-s*1.6);g.lineTo(s*.6,0);g.lineTo(0,s*1.6);g.lineTo(-s*.6,0);g.fill();g.restore();g.globalAlpha=1}
  else if(p.sh==='rock'){g.fillStyle=p.c;g.save();g.translate(p.x,p.y);g.rotate(p.t*5+p.vx);g.fillRect(-s/2,-s/2,s,s*.8);g.restore()}
  else{g.fillStyle=p.c;g.globalAlpha=1-k;g.beginPath();g.arc(p.x,p.y,s,0,7);g.fill();g.globalAlpha=1}}
 g.globalCompositeOperation='source-over';
 if(FX.flash){const f=FX.flash;f.t+=dt;if(f.t>f.d)FX.flash=null;else{g.fillStyle=f.c;g.globalAlpha=f.a*(1-f.t/f.d);g.fillRect(0,0,FX.W,FX.H);g.globalAlpha=1}}
 const ks=$('kst');if(FX.shake>0){FX.shake=Math.max(0,FX.shake-dt*30);const s=FX.shake;ks.style.transform=`translate(${rr(-s,s)|0}px,${rr(-s,s)|0}px)`;FX.sh0='x'}else if(FX.sh0){ks.style.transform='';FX.sh0=''}}

/* Glühende Linie */
function glowLine(g,pts,w,c1,c2,a){g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
 [[w*4,c2,.18*a],[w*2,c2,.35*a],[w,c1,a]].forEach(([lw,c,al])=>{g.strokeStyle=c;g.globalAlpha=al;g.lineWidth=lw;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.stroke()});g.globalAlpha=1}
/* Sichelförmiger Schwerthieb */
function slashArc(x,y,r,a0,a1,c,w){item((g,p)=>{const e=Math.min(1,p*3),fade=p<.4?1:1-(p-.4)/.6,aE=a0+(a1-a0)*e,aS=a0+(a1-a0)*Math.max(0,e-.55);
 g.globalCompositeOperation='lighter';for(let k=0;k<3;k++){g.beginPath();const st=24;for(let i=0;i<=st;i++){const a=aS+(aE-aS)*i/st,tw=Math.sin(i/st*Math.PI)*w*(1-k*.3);g.lineTo(x+Math.cos(a)*(r+tw),y+Math.sin(a)*(r+tw))}
  for(let i=st;i>=0;i--){const a=aS+(aE-aS)*i/st;g.lineTo(x+Math.cos(a)*(r-Math.sin(i/st*Math.PI)*w*.25),y+Math.sin(a)*(r-Math.sin(i/st*Math.PI)*w*.25))}
  g.fillStyle=k===2?'#ffffff':c;g.globalAlpha=fade*(k===0?.25:k===1?.55:.95);g.fill()}},.35)}
function sparks(x,y,n,c){burst(x,y,n,{sh:'spark',c,v0:150,v1:520,l0:.15,l1:.45,s0:2,s1:4,g:600})}
function bolt(x0,y0,x1,y1,seg,jit){const pts=[[x0,y0]];for(let i=1;i<seg;i++){const t=i/seg;pts.push([x0+(x1-x0)*t+rr(-jit,jit),y0+(y1-y0)*t+rr(-jit*.3,jit*.3)])}pts.push([x1,y1]);return pts}

/* Positionen der Figuren auf dem Bildschirm */
function kPos(){const W=FX.W,H=FX.H,G3=window.GF_3D;let h=[W*.3,H*.6],e=[W*.68,H*.58],eh=H*.25;
 try{if(G3&&G3.l[0]&&G3.l[1]){const V=G3.l[0].root.position.constructor,p=r=>{const v=new V().setFromMatrixPosition(r.matrixWorld);return v};
  const a=p(G3.l[0].root);a.y+=1.05;a.project(G3.cam);h=[(a.x+1)/2*W,(1-a.y)/2*H];
  const b=p(G3.l[1].root),top=b.clone();const mh=(MONH[K&&K.M.type]||1.2)*(G3.l[1].root.scale.y||1);b.y+=mh*.55;top.y+=mh*1.1;b.project(G3.cam);top.project(G3.cam);e=[(b.x+1)/2*W,(1-b.y)/2*H];eh=Math.abs((1-top.y)/2*H-e[1])*2}}catch(x){}
 return {hx:h[0],hy:h[1],ex:e[0],ey:e[1],eh:Math.max(H*.12,eh),s:H/400}}

/* ---------- Skill-Effekte (geben die Trefferzeitpunkte in Sekunden zurück) ---------- */
const EFF={
 cut(P,c,i,big){const s=P.s,a=[-2.5,-.6,-1.6,.4,-2.9,-1.1][i%6];slashArc(P.ex+rr(-8,8)*s,P.ey+rr(-10,10)*s,(big?64:50)*s,a,a+(i%2?-3:3.1),c[0],(big?22:15)*s);sparks(P.ex,P.ey,big?22:12,'#fff4d8');if(big){flash('#fff',.14,.12);shake(7)}else shake(3)},
 basic(P){const s=P.s;slashArc(P.ex,P.ey,46*s,-2.4+rr(-.3,.3),.3,'#cfe6ff',14*s);setTimeout(()=>sparks(P.ex,P.ey,10,'#fff3c4'),90);return[.1]},
 slash(P,c){const s=P.s;slashArc(P.ex,P.ey,62*s,-2.8,.7,c[0],22*s);setTimeout(()=>{sparks(P.ex,P.ey,22,'#fff6d8');flash('#fff',.15,.12);shake(6)},120);return[.13]},
 fireball(P){const s=P.s,x0=P.hx+30*s,y0=P.hy-12*s,dur=.42;let hit=false;
  item((g,p)=>{const e=p<1?p:1,x=x0+(P.ex-x0)*e,y=y0+(P.ey-y0)*e-Math.sin(e*Math.PI)*40*s;fireP(x,y,5,16*s,6*s);
   const gr=g.createRadialGradient(x,y,0,x,y,26*s);gr.addColorStop(0,'rgba(255,255,230,1)');gr.addColorStop(.35,'rgba(255,190,60,.95)');gr.addColorStop(1,'rgba(255,60,0,0)');g.globalCompositeOperation='lighter';g.fillStyle=gr;g.beginPath();g.arc(x,y,26*s,0,7);g.fill()},dur);
  setTimeout(()=>{explode(P.ex,P.ey,s,1)},dur*1000);return[dur]},
 whirl(P,c){const s=P.s;[0,.16,.32].forEach((d,i)=>setTimeout(()=>{slashArc(P.ex,P.ey,(50+i*8)*s,-3+i*1.9,-3+i*1.9+3.4,c[0],16*s);sparks(P.ex,P.ey,12,'#e8f4ff');shake(3)},d*1000));
  item((g,p)=>{g.globalCompositeOperation='lighter';g.strokeStyle='rgba(200,230,255,'+(.4*(1-p))+')';g.lineWidth=6*s;g.beginPath();g.ellipse(P.ex,P.ey+P.eh*.4,90*s*p+20,22*s*p+6,0,0,7);g.stroke()},.6);return[.05,.21,.37]},
 heal(P){const s=P.s;item((g,p)=>{g.globalCompositeOperation='lighter';const r=30*s+90*s*p;g.strokeStyle=`rgba(120,255,170,${.7*(1-p)})`;g.lineWidth=5*s;g.beginPath();g.ellipse(P.hx,P.hy+55*s,r,r*.28,0,0,7);g.stroke();
   if(Math.random()<.9)part({x:P.hx+rr(-45,45)*s,y:P.hy+rr(10,70)*s,vy:-rr(60,150),vx:rr(-10,10),life:rr(.6,1.1),sz:rr(2,4)*s,c:'#9cffbd',dr:.99})},1);
  for(let i=0;i<6;i++)setTimeout(()=>{const x=P.hx+rr(-40,40)*s,y=P.hy+rr(-50,30)*s;item((g,p)=>{g.globalCompositeOperation='lighter';g.globalAlpha=Math.sin(p*Math.PI);g.fillStyle='#d8ffe6';const k=10*s;g.fillRect(x-k*.18,y-k,k*.36,k*2);g.fillRect(x-k,y-k*.18,k*2,k*.36)},.5)},i*110);
  flash('rgba(80,255,140,1)',.18,.5);return[.2]},
 lightning(P){const s=P.s;let pts=bolt(P.ex+rr(-60,60)*s,-10,P.ex,P.ey,12,34*s);const br=[];for(let i=0;i<3;i++){const k=2+Math.floor(Math.random()*7),q=pts[k];br.push(bolt(q[0],q[1],q[0]+rr(-90,90)*s,q[1]+rr(40,110)*s,5,14*s))}
  item((g,p,t)=>{if(Math.floor(t*30)%4===0)pts=bolt(pts[0][0],-10,P.ex,P.ey,12,34*s);const a=p<.15?1:p<.3?.3:p<.45?1:1-(p-.45)/.55;glowLine(g,pts,3.5*s,'#ffffff','#7fb6ff',a);br.forEach(b=>glowLine(g,b,1.8*s,'#e8f2ff','#7fb6ff',a*.8))},.5);
  flash('#dfeeff',.55,.25);shake(8);sparks(P.ex,P.ey,26,'#cfe4ff');burst(P.ex,P.ey,16,{c:'#9ec9ff',v0:40,v1:180,l0:.3,l1:.6,s0:2,s1:5});sfx('zap');return[.05]},
 ice(P){const s=P.s,x0=P.hx+30*s,y0=P.hy-10*s,dur=.36,ang=Math.atan2(P.ey-y0,P.ex-x0);
  item((g,p)=>{const x=x0+(P.ex-x0)*p,y=y0+(P.ey-y0)*p;g.save();g.translate(x,y);g.rotate(ang);g.globalCompositeOperation='lighter';const L=70*s,w=11*s;
   const gr=g.createLinearGradient(-L,0,L*.4,0);gr.addColorStop(0,'rgba(120,200,255,0)');gr.addColorStop(.6,'rgba(190,240,255,.9)');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.beginPath();g.moveTo(L*.45,0);g.lineTo(0,-w);g.lineTo(-L,0);g.lineTo(0,w);g.closePath();g.fill();g.restore();
   part({x,y,vx:rr(-30,30),vy:rr(-30,30),life:.4,sz:rr(2,4)*s,c:'#d8f6ff'})},dur);
  setTimeout(()=>{burst(P.ex,P.ey,26,{sh:'shard',c:'#d8f6ff',v0:120,v1:420,l0:.4,l1:.9,s0:3*s,s1:7*s,g:500});burst(P.ex,P.ey,20,{c:'#a8e6ff',v0:20,v1:120,l0:.5,l1:1,s0:4*s,s1:9*s});flash('#d8f6ff',.25,.2);shake(5);sfx('block')},dur*1000);return[dur]},
 shadow(P,c){const s=P.s;smoke(P.hx,P.hy,14,26*s);burst(P.hx,P.hy,20,{c:'#9b6bff',v0:30,v1:160,l0:.4,l1:.8,s0:3,s1:6});
  setTimeout(()=>{slashArc(P.ex,P.ey,58*s,-2.6,.6,'#b98cff',20*s);slashArc(P.ex,P.ey,58*s,-.6,2.8,'#7a4ad8',18*s);burst(P.ex,P.ey,26,{c:'#b98cff',v0:60,v1:300,l0:.3,l1:.7,s0:2,s1:5});shake(7)},230);return[.25]},
 quake(P){const s=P.s,gy=P.ey+P.eh*.5;shake(16);sfx('boom');
  const cr=[];for(let i=0;i<7;i++){let x=P.ex,y=gy;const pts=[[x,y]];const a=rr(-.4,.4)+(i%2?0:Math.PI);for(let k=0;k<6;k++){x+=Math.cos(a+rr(-.5,.5))*22*s;y+=rr(-4,6)*s;pts.push([x,y])}cr.push(pts)}
  item((g,p)=>{cr.forEach(c=>{g.globalCompositeOperation='source-over';g.strokeStyle='rgba(30,15,5,'+(.9*(1-p))+')';g.lineWidth=5*s;g.beginPath();c.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke();glowLine(g,c,1.6*s,'#ffb060','#ff5a1a',.8*(1-p))})},1);
  burst(P.ex,gy,30,{sh:'rock',c:'#6b4a30',v0:200,v1:480,flat:1,up:260,l0:.6,l1:1.1,s0:4*s,s1:10*s,g:900,add:false});smoke(P.ex,gy,16,30*s);return[.1]},
 meteor(P){const s=P.s,x0=P.ex-FX.W*.45,y0=-60,dur=.6;
  item((g,p)=>{const e=p*p,x=x0+(P.ex-x0)*e,y=y0+(P.ey-y0)*e;fireP(x,y,9,26*s,14*s);if(Math.random()<.5)smoke(x,y,1,22*s);
   const gr=g.createRadialGradient(x,y,0,x,y,44*s);gr.addColorStop(0,'#fffbe8');gr.addColorStop(.3,'rgba(255,180,60,.95)');gr.addColorStop(1,'rgba(255,40,0,0)');g.globalCompositeOperation='lighter';g.fillStyle=gr;g.beginPath();g.arc(x,y,44*s,0,7);g.fill()},dur);
  setTimeout(()=>{explode(P.ex,P.ey,s,2.2);burst(P.ex,P.ey+P.eh*.4,34,{sh:'rock',c:'#4a3328',v0:200,v1:600,up:250,l0:.6,l1:1.2,s0:4*s,s1:11*s,g:900,add:false})},dur*1000);return[dur]},
 swords(P){const s=P.s,hs=[];for(let i=0;i<6;i++){const d=i*.13,x=P.ex+rr(-50,50)*s;hs.push(d+.22);
  setTimeout(()=>{item((g,p)=>{const e=Math.min(1,p*2.2),y=-40+(P.ey-(-40))*e,a=p<.5?1:1-(p-.5)*2;g.save();g.translate(x,y);g.globalCompositeOperation='lighter';g.globalAlpha=a;
   const gr=g.createLinearGradient(0,-120*s,0,0);gr.addColorStop(0,'rgba(180,210,255,0)');gr.addColorStop(1,'#ffffff');g.fillStyle=gr;g.beginPath();g.moveTo(0,8*s);g.lineTo(-6*s,-10*s);g.lineTo(-4*s,-120*s);g.lineTo(4*s,-120*s);g.lineTo(6*s,-10*s);g.closePath();g.fill();g.restore()},.45);
   setTimeout(()=>{sparks(x,P.ey,12,'#eaf3ff');shake(4)},200)},d*1000)}return hs},
 breath(P){const s=P.s,x0=P.hx+40*s,y0=P.hy-8*s,ang=Math.atan2(P.ey-y0,P.ex-x0),dist=Math.hypot(P.ex-x0,P.ey-y0);
  item((g,p)=>{for(let i=0;i<10;i++){const a=ang+rr(-.18,.18),sp=dist*rr(1.6,2.3);part({x:x0,y:y0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:rr(.45,.6),sz:rr(8,16)*s,sz2:2.6,sh:'fire',dr:.985})}
   if(Math.random()<.3)smoke(P.ex,P.ey-20*s,1,26*s);if(Math.random()<.4)shake(3)},.9);sfx('boom');return[.3,.6,.9]},
 pillar(P){const s=P.s;item((g,p)=>{const w=(p<.2?p/.2:p>.8?(1-p)/.2:1)*60*s;g.globalCompositeOperation='lighter';
   const gr=g.createLinearGradient(P.ex-w,0,P.ex+w,0);gr.addColorStop(0,'rgba(255,240,180,0)');gr.addColorStop(.5,'rgba(255,255,240,.95)');gr.addColorStop(1,'rgba(255,240,180,0)');g.fillStyle=gr;g.fillRect(P.ex-w,0,w*2,P.ey+P.eh*.5);
   g.strokeStyle=`rgba(255,230,150,${.8*(1-p)})`;g.lineWidth=4*s;g.beginPath();g.ellipse(P.ex,P.ey+P.eh*.5,40*s+130*s*p,(40*s+130*s*p)*.25,0,0,7);g.stroke();
   if(Math.random()<.8)part({x:P.ex+rr(-w,w),y:P.ey+P.eh*.4,vy:-rr(150,400),life:rr(.5,1),sz:rr(2,4)*s,c:'#fff6d0'})},1.1);
  setTimeout(()=>{flash('#fffbe8',.7,.35);shake(14);sfx('boom');burst(P.ex,P.ey,40,{c:'#ffe8a0',v0:100,v1:420,l0:.4,l1:.9,s0:2,s1:5})},250);return[.28]}
};
function explode(x,y,s,k){flash('#ffd9a0',.35*k,.25);shake(8*k);sfx('boom');
 item((g,p)=>{const r=(30+110*k*p)*s;g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,y,r*.2,x,y,r);gr.addColorStop(0,`rgba(255,250,220,${.9*(1-p)})`);gr.addColorStop(.5,`rgba(255,150,40,${.6*(1-p)})`);gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
  g.strokeStyle=`rgba(255,220,160,${.7*(1-p)})`;g.lineWidth=4*s;g.beginPath();g.arc(x,y,r*1.1,0,7);g.stroke()},.45);
 fireP(x,y,Math.round(26*k),22*s*k,22*s*k);burst(x,y,Math.round(30*k),{sh:'spark',c:'#ffd27a',v0:200,v1:600,l0:.3,l1:.7,g:500});smoke(x,y,Math.round(10*k),32*s)}

/* ---------- Animation der Skills (jeder Skill bewegt sich anders) ----------
   mv = Bewegung der Figur (läuft/teleportiert zum Gegner), pose = eigene Haltung, at = Zeitpunkt, an dem der Zauber losgeht */
const ki2=(t,a,b,c,d)=>{const sm=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));return sm((t-a)/(b-a))*(1-sm((t-c)/(d-c)))};
const SKA={
 hieb:{mv:'rising',hits:[.31],busy:1.05},                                   /* sprintet hin, Aufwärtshieb mit Sprung */
 wirbel:{mv:'spin',o:{n:3,gap:160},hits:[.36,.52,.68],busy:1.15},           /* sprintet hin, dreht sich 3× */
 schatten:{mv:'thrust',o:{n:1,gap:300,thru:true},hits:[.38],busy:1.05},     /* Stich, rast durch den Gegner hindurch */
 klingen:{mv:'multi',o:{n:6,gap:120},hits:[.26,.38,.5,.62,.74,.86],busy:1.75},/* teleportiert sich um den Gegner: 6 Schnitte */
 feuer:{pose:'push',at:.2,busy:.6},                                         /* Hand ausstrecken und abfeuern */
 heil:{pose:'pray',at:.2,busy:.9},                                          /* sammelt sich, grünes Licht */
 blitz:{mv:'crescent',at:.42,busy:1.0},                                     /* Drehsprung, Blitz fährt herab */
 eis:{pose:'throw',at:.44,busy:.85,combo:0},                                /* holt seitlich aus und wirft die Lanze */
 beben:{mv:'jump',at:.74,busy:1.35},                                        /* Salto, schlägt auf den Boden */
 meteor:{mv:'command',at:.62,busy:1.2},                                     /* Hand zum Himmel, Schwung zum Gegner → Meteor */
 drache:{pose:'breath',at:.28,busy:1.3},                                    /* breiter Stand, Feuerstrahl aus den Händen */
 gericht:{pose:'judge',at:.86,busy:1.3,combo:2}                             /* Schwert zum Himmel, Licht sammeln, Hieb nach unten */
};
const POSES={
 push:t=>({cast:ki2(t,0,.12,.32,.6),push:.6*ki2(t,0,.1,.3,.6)}),
 pray:t=>({guard:ki2(t,0,.2,.65,.9)}),
 throw:t=>({wind:ki2(t,0,.3,.38,.46),reach:ki2(t,.38,.47,.55,.85),push:ki2(t,.3,.45,.55,.85)}),
 breath:t=>({cast:ki2(t,.04,.22,1.05,1.3),push:ki2(t,0,.2,1.05,1.3)}),
 judge:t=>({wind:ki2(t,0,.32,.78,.86),reach:ki2(t,.78,.88,1,1.3),push:ki2(t,.76,.86,1,1.3)})
};
const ENEMYLOOK=(ri)=>MONPAL[REG[ri].id]||null;

/* ---------- Kampf aufbauen ---------- */
function kLayout(){const kl=$('kls');if(!kl)return;const w=innerWidth,h=innerHeight;
 if(h>w){kl.style.width=h+'px';kl.style.height=w+'px';kl.style.transform=`translate(${w}px,0) rotate(90deg)`}else{kl.style.width=w+'px';kl.style.height=h+'px';kl.style.transform=''}
 const W=kl.offsetWidth,H=kl.offsetHeight;if(FX.cv)fxInit(FX.cv,W,H);kButtons(W,H)}
function kButtons(W,H){const u=Math.min(H/390,W/700,1.25),B=(id,x,y,d)=>{const e=$(id);if(!e)return;e.style.width=e.style.height=d*u+'px';e.style.left=(x-d*u/2)+'px';e.style.top=(y-d*u/2)+'px'};
 const ax=W-78*u,ay=H-80*u;B('katk',ax,ay,100);
 const ang=[180,215,250,285];(K&&K.sk||[]).forEach((s,i)=>{const a=ang[i]*Math.PI/180,r=118*u;B('ks'+i,ax+Math.cos(a)*r,ay+Math.sin(a)*r*.98,64)});
 B('kblk',78*u,H-80*u,78);B('kdge',170*u,H-60*u,70)}
function startFight(ri,st){startBattle({mode:'mon',ri,st,M:monInfo(ri,st)})}
/* Gegner aus der Kämpfer-Karte eines anderen Spielers (Arena / Gildenkampf) */
function heroFoe(c){const n=v=>Math.max(0,Math.min(1000,+v||0)),st=c.st||{},l=Math.max(1,Math.min(250,+c.l||1)),sm=Math.max(0,Math.min(50,+c.sm||0)),b=1+.08*sm;
 const atk=(8+2.2*l+2.5*n(st.str))*b,hp=(80+14*l+12*n(st.vit))*b,lo=(Array.isArray(c.lo)?c.lo:[]).filter(id=>SKM[id]&&SKM[id].lv<=l&&!SKM[id].heal).slice(0,4);
 return {type:'hero',n:String(c.n||'Gegner').slice(0,16),L:l,boss:false,hp:Math.round(hp*3),dmg:Math.round(atk*2.6),int:2.3,xp:0,gold:0,card:c,lo:lo.length?lo:['hieb'],fig:c.fig==='f'?'f':'m',out:Math.max(0,Math.min(OUTF.length-1,+c.out||0))}}
function startBattle(o){if(K)return;ac();const ri=o.ri||0,st=o.st||1,M=o.M,mode=o.mode||'mon',sk=S.lo.map(id=>SKM[id]).filter(s=>s&&S.lvl>=s.lv);
 const mid=mode==='mon'?`${esc(REG[ri].n)}<br>${st===10?'BOSS':'Kampf '+st+'/10'}`:mode==='pvp'?'Arena<br>Duell':mode==='gvg'?'Gilden-<br>kampf':'Raid<br>BOSS';
 const d=document.createElement('div');d.id='kampf';
 d.innerHTML=`<div id="kls"><div id="kst"></div><canvas id="kfx"></canvas><div id="kpop"></div><div class="kwarn" id="kwarn"></div><div class="ktele" id="ktele"></div>
 <div class="khud"><div class="kside"><div class="kname">${esc(S.name)} · Lv ${S.lvl}</div><div class="kbar"><i id="kmh"></i><b id="kmht"></b></div><div class="kbar mp"><i id="kmm"></i></div></div>
 <div class="kmid">${mid}</div>
 <div class="kside r"><div class="kname">${esc(M.n)} · Lv ${M.L}</div><div class="kbar foe"><i id="keh"></i><b id="keht"></b></div><div class="kraid" id="kraid"></div></div></div>
 <button class="kx" id="kx">Flucht</button>
 <button class="rb blk" id="kblk">${svg('schild','')}<small>Blocken</small></button><button class="rb dge" id="kdge">${svg('dodge','')}<small>Ausweichen</small><span class="cd"></span></button>
 <button class="rb atk" id="katk">${svg('atk','')}</button>
 ${sk.map((s,i)=>`<button class="rb" id="ks${i}" style="--c2:${s.c[1]};--c1:#0b1410">${svg(s.ic,'')}<span class="cd"></span><span class="cdt"></span><small>${s.n}</small></button>`).join('')}</div>`;
 document.body.appendChild(d);D3&&D3.pause();
 const hpk=mode==='pvp'||mode==='gvg'?3:1;
 K={ri,st,M,sk,mode,o,hp:pHp()*hpk,mhp:pHp()*hpk,mp:pMp(),mmp:pMp(),ehp:M.hp,t:0,next:2.4,tele:0,heavy:false,nAtk:0,blk:false,dodge:-9,dodgeCd:0,atkCd:0,busy:0,qAtk:0,cd:{},stun:0,slow:0,burn:[],counter:false,over:false,last:performance.now(),
  stats:{hit:0,dodge:0,block:0},ea:null,ehT:-9,hhT:-9,dgT:-9,ha:null,ui:{}};
 if(mode==='raid'){K.raid={id:o.raid.id,max:M.hp,last:-9,busy:0};K.ehp=Math.max(1,(+o.raid.hp||1)*M.hp)}
 fxInit($('kfx'),1,1);kLayout();addEventListener('resize',kLayout);
 /* alte Gatefrost-Figur mit neuem Outfit, Monster in den Farben des Gebiets */
 const hero=M.type==='hero';
 window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0;
 window.GF_LKQ=[{t:S.fig==='f'?6:0,h:OUTF[S.out||0].c},hero?{t:M.fig==='f'?6:0,h:OUTF[M.out].c}:null];window.GF_VRMRAW=[];window.GF_DPR=1.5;window.GF_DPRMIN=1;window.GF_PX=1.2e6;
 window.GF_ENVREG=o.env||REG[ri].id;window.GF_MONC=hero?null:ENEMYLOOK(ri);
 const go=()=>{if(!K||K.over)return;try{kHookInstall();window.frost&&window.frost.begin($('kst'),hero?0:M.type);const E=window.GF_3D&&window.GF_3D.l[1];if(E&&M.boss)E.root.scale.multiplyScalar(1.22)}catch(e){console.warn(e)}};
 if(window.frost)go();else load3D().then(go);
 const P=(id,f,up)=>{const e=$(id);e.addEventListener('pointerdown',ev=>{ev.preventDefault();e.classList.add('press');f()});const u=()=>{e.classList.remove('press');up&&up()};e.addEventListener('pointerup',u);e.addEventListener('pointercancel',u);e.addEventListener('pointerleave',u)};
 P('katk',kAtk);P('kdge',kDodge);P('kblk',()=>kBlock(true),()=>kBlock(false));sk.forEach((s,i)=>P('ks'+i,()=>kSkill(i)));
 $('kx').onclick=()=>kEnd(null);
 kUpd();K.raf=requestAnimationFrame(kLoop);TUT.fight('start')}
const kNow=()=>K?K.t:0;
function kPop(x,y,t,c){const e=document.createElement('div');e.className='kn '+(c||'');e.style.left=x+'px';e.style.top=y+'px';e.textContent=t;$('kpop').appendChild(e);setTimeout(()=>e.remove(),1000)}
/* Balken nur neu zeichnen, wenn sich etwas ändert (spart viel Rechenzeit) */
function kSet(k,el,prop,v){if(!K||K.ui[k]===v)return;K.ui[k]=v;const e=$(el);if(!e)return;if(prop==='w')e.style.width=v;else e.textContent=v}
function kUpd(){if(!K)return;kSet('a','kmh','w',Math.max(0,K.hp/K.mhp*100).toFixed(1)+'%');kSet('b','kmht','t',fmt(Math.max(0,Math.round(K.hp)))+' / '+fmt(K.mhp));kSet('c','kmm','w',(K.mp/K.mmp*100).toFixed(1)+'%');
 kSet('d','keh','w',Math.max(0,K.ehp/K.M.hp*100).toFixed(1)+'%');kSet('e','keht','t',fmt(Math.max(0,Math.round(K.ehp)))+' / '+fmt(K.M.hp))}
function kHitEnemy(dmg,crit,P){if(!K||K.over||!(dmg>0))return;K.ehp-=dmg;K.stats.hit++;K.ehT=K.t;if(K.mode==='raid'){K.racc=(K.racc||0)+dmg;K.dmgSum=(K.dmgSum||0)+dmg}kPop(P.ex+rr(-20,20),P.ey-P.eh*.4,(crit?'KRIT ':'')+fmt(dmg),crit?'cr':'');sfx('hit');kUpd();if(K.ehp<=0){if(K.mode==='raid'){K.ehp=0;kRaidSync(true)}else kWin()}}
const kVrm=()=>{const G=window.GF_3D;return G&&G.l[0]&&G.l[0].__vrm||null};
function kAtk(){if(!K||K.over||K.blk)return;if(K.t<K.atkCd||K.t<K.busy){if(Math.max(K.atkCd,K.busy)-K.t<.3)K.qAtk=1;return}K.qAtk=0;K.atkCd=K.t+.72;
 try{window.frost&&window.frost.act('atk',0,400)}catch(e){}sfx('slash');
 const t0=K.t;kAt(.38,()=>{const P=kPos();EFF.basic(P);let d=pAtk()*rr(.9,1.1),c=K.counter||Math.random()<pCrit();if(c)d*=1.7;K.counter=false;kHitEnemy(Math.round(d),c,P)});TUT.fight('atk')}
/* Zeitplan im Kampf-Takt (läuft mit der Spielzeit, nicht mit setTimeout) */
function kAt(dt,f){if(K)(K.q=K.q||[]).push({t:K.t+dt,f})}
function kSkill(i){if(!K||K.over||K.blk)return;const s=K.sk[i];if(!s)return;if((K.cd[s.id]||0)>K.t||K.t<K.busy)return;if(K.mp<s.mp){kPop(FX.W*.3,FX.H*.45,'Zu wenig Mana','txt');return}
 K.mp-=s.mp;K.cd[s.id]=K.t+s.cd;const A=SKA[s.id]||{pose:'push',at:.2,busy:.6},v=kVrm();K.busy=K.t+A.busy;K.atkCd=K.busy;
 let moved=false;
 if(A.mv&&v&&window.GF_MOVE){try{window.GF_MOVE(A.mv,A.o||{});moved=true}catch(e){}}
 if(!moved&&A.mv){try{window.frost&&window.frost.act(A.hits?'atk':'cast',0,A.hits?400:500)}catch(e){}}
 if(A.pose){if(v&&A.combo!=null){v.combo=A.combo;v.inAtk=false;v.rec=false}K.ha={f:POSES[A.pose],t0:K.t,d:A.busy+.1}}
 sfx(A.hits?'slash':'cast');
 if(s.id==='schatten'){const P=kPos();smoke(P.hx,P.hy,12,24*P.s);burst(P.hx,P.hy,16,{c:'#9b6bff',v0:30,v1:160,l0:.4,l1:.8,s0:3,s1:6})}
 if(s.id==='gericht'){const P=kPos();item((g,p)=>{g.globalCompositeOperation='lighter';for(let k=0;k<2;k++)part({x:P.hx+rr(-50,50)*P.s,y:P.hy+rr(-10,60)*P.s,vx:rr(-10,10),vy:-rr(120,260),life:rr(.3,.6),sz:rr(2,4)*P.s,c:'#fff0b0'})},.8)}
 if(s.heal){kAt(A.at,()=>{const P=kPos();EFF.heal(P);const h=Math.round(K.mhp*s.heal);K.hp=Math.min(K.mhp,K.hp+h);kPop(P.hx,P.hy-40,'+'+fmt(h),'heal');sfx('heal');kUpd()});TUT.fight('skill');return}
 const dmg=(k,n)=>{const P2=kPos();let d=pAtk()*s.m*pSkill()*rr(.92,1.08)/n*(n>1?1.15:1),c=s.crit||K.counter||Math.random()<pCrit();if(c)d*=1.7;K.counter=false;kHitEnemy(Math.round(d),c,P2);
  if(k===0){if(s.stun){K.stun=Math.max(K.stun,K.t+s.stun);kPop(P2.ex,P2.ey-P2.eh*.75,'Betäubt','txt');kCancelTele(true)}if(s.slow){K.slow=K.t+s.slow;kPop(P2.ex,P2.ey-P2.eh*.75,'Verlangsamt','txt')}if(s.burn)K.burn.push({until:K.t+3,dps:Math.round(d*.15),nx:K.t+1})}};
 if(A.hits){const n=A.hits.length;A.hits.forEach((t,k)=>kAt(t,()=>{if(!K||K.over)return;const P=kPos();EFF.cut(P,s.c,k,k===n-1);if(s.id==='schatten')burst(P.ex,P.ey,20,{c:'#b98cff',v0:60,v1:300,l0:.3,l1:.7,s0:2,s1:5});dmg(k,n)}));TUT.fight('skill');return}
 kAt(A.at,()=>{if(!K||K.over)return;const hits=EFF[s.fx](kPos(),s.c)||[.2],n=s.hits||1,use=n===1?hits.slice(0,1):hits;use.forEach((t,k)=>kAt(t,()=>{if(K&&!K.over)dmg(k,use.length)}))});
 TUT.fight('skill')}
function kDodge(){if(!K||K.over||K.t<K.dodgeCd)return;K.dodge=K.t;K.dodgeCd=K.t+.9;K.dgT=K.t;K.dside=(K.dside||-1)*-1;sfx('dodge');const P0=kPos();smoke(P0.hx,P0.hy+38*P0.s,6,18*P0.s);
 /* Windspur vom alten zum neuen Platz */
 item((g,p)=>{const P=kPos();g.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const k=i/6,x=P.hx+(P0.hx-P.hx)*k,y=P.hy+(P0.hy-P.hy)*k;g.fillStyle=`rgba(190,255,220,${.2*(1-p)*(1-k)})`;g.beginPath();g.ellipse(x,y,16*P.s*(1-k*.4),44*P.s*(1-k*.3),0,0,7);g.fill()}},.4);
 TUT.fight('dodge')}
const kDgU=dg=>{const sm=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));return sm(dg/.12)*(1-sm((dg-.5)/.22))};
function kBlock(on){if(!K||K.over)return;K.blk=on;$('kblk').classList.toggle('press',on);if(on)TUT.fight('block')}
function kCancelTele(stun){if(!K)return;K.tele=0;if(stun)K.ea=null;$('kwarn').className='kwarn';$('ktele').classList.remove('on')}
function kTeleLen(){const M=K.M,hv=(M.boss||M.type==='hero')&&K.nAtk%3===2,early=REG[K.ri].lv<10?1.2:1;return (hv?1.45:1.05)*early}
const FOEMAG=['feuer','blitz','eis','beben','meteor','drache','gericht'];
function kFoeCast(){const M=K.M;if(M.type==='hero')return !!(K.fSk&&FOEMAG.includes(K.fSk));return M.type==='caster'||M.type==='dragon'}
function kFoeShot(){const M=K.M,fs=M.type==='hero'&&K.fSk?SKM[K.fSk]:null,c=fs?fs.c[0]:M.type==='dragon'?'#ff8a3a':'#e07aff',dr=M.type==='dragon'||(fs&&(fs.id==='feuer'||fs.id==='drache'||fs.id==='meteor'));
 item((g,p)=>{const P=kPos(),e=p,x=P.ex+(P.hx-P.ex)*e,y=P.ey-P.eh*.1+(P.hy-P.ey+P.eh*.1)*e-Math.sin(e*Math.PI)*24*P.s;g.globalCompositeOperation='lighter';
  const r=(dr?26:16)*P.s;g.globalAlpha=1;g.drawImage(dr?SPR.hot:SPR.cool,x-r,y-r,r*2,r*2);if(dr)fireP(x,y,3,14*P.s,8*P.s);else part({x,y,vx:rr(-30,30),vy:rr(-30,30),life:.3,sz:4*P.s,c})},.3)}
function kEnemyAttack(){const M=K.M,heavy=K.heavy;K.ea={t0:K.t,T:Math.max(.3,K.t-K.tele),cast:kFoeCast(),heavy,fixed:1};kCancelTele();
 const dodged=K.t-K.dodge<.65,blocked=K.blk&&!dodged,P2=kPos();
 if(dodged){K.stats.dodge++;kPop(P2.hx,P2.hy-50,'Ausgewichen!','txt');K.counter=true;kPop(P2.hx,P2.hy-20,'Nächster Treffer kritisch','txt');TUT.fight('dodged');return}
 let d=M.dmg*rr(.9,1.1)*(heavy?1.8:1);
 if(blocked){d*=heavy?.6:.25;K.stats.block++;sfx('block');K.hhT=K.t-.2;sparks(P2.hx+24*P2.s,P2.hy,12,'#bfe0ff');
  item((g,p)=>{g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(120,190,255,${.9*(1-p)})`;g.lineWidth=6;g.beginPath();g.arc(P2.hx+30,P2.hy,70+20*p,-1.2,1.2);g.stroke()},.35);TUT.fight('blocked')}
 else{K.hhT=K.t;flash('rgba(255,40,40,1)',.22,.28);shake(heavy?11:6);sparks(P2.hx,P2.hy,14,'#ff8a8a');sfx('hit');TUT.fight('hitme')}
 d=Math.round(d);K.hp-=d;kPop(P2.hx+rr(-20,20),P2.hy-30,'-'+fmt(d),'me');kUpd();if(K.hp<=0)kLose()}
function kLoop(ts){if(!K)return;K.raf=requestAnimationFrame(kLoop);const dt=Math.min(.1,(ts-K.last)/1000);K.last=ts;if(document.hidden)return;
 if(!K.over&&!K.pause){K.t+=dt;K.mp=Math.min(K.mmp,K.mp+K.mmp*.03*dt);
  if(K.q&&K.q.length){const due=K.q.filter(x=>x.t<=K.t);if(due.length){K.q=K.q.filter(x=>x.t>K.t);due.forEach(x=>{try{x.f()}catch(e){console.warn(e)}})}}
  if(K.qAtk&&K.t>=K.atkCd&&K.t>=K.busy)kAtk();
  if(K.mode==='raid')kRaidSync(false);
  for(let i=K.burn.length-1;i>=0;i--){const b=K.burn[i];if(K.t>=b.nx){b.nx+=1;const P=kPos();fireP(P.ex,P.ey,8,14*P.s,20*P.s);kHitEnemy(b.dps,false,P)}if(K.t>=b.until)K.burn.splice(i,1)}
  if(K.t<K.stun&&K.next<K.stun+.4)K.next=K.stun+.4;
  const M=K.M;
  if(!K.tele&&!K.over&&K.t>=K.stun){const tl=kTeleLen();if(K.t>=K.next-tl){K.heavy=(M.boss||M.type==='hero')&&K.nAtk%3===2;K.fSk=M.type==='hero'&&K.heavy?M.lo[Math.floor(Math.random()*M.lo.length)]:null;K.tele=K.t;K.ea=null;$('kwarn').className='kwarn on'+(K.heavy?' heavy':'');
    $('ktele').textContent=K.fSk?`${M.n}: ${SKM[K.fSk].n}! – AUSWEICHEN!`:K.heavy?'SCHWERER ANGRIFF – AUSWEICHEN!':'ANGRIFF! Ausweichen oder Blocken';$('ktele').classList.add('on');TUT.fight('tele')}}
  if(K.tele&&!K.over){if(kFoeCast()&&!K.shot&&K.t>=K.next-.3){K.shot=1;kFoeShot()}if(K.t>=K.next){K.nAtk++;K.shot=0;kEnemyAttack();K.next=K.t+M.int*(K.t<K.slow?1.4:1)*rr(.9,1.12)}}
  kUpd()}
 for(let i=0;i<K.sk.length;i++){const s=K.sk[i],r=(K.cd[s.id]||0)-K.t,p=r>0?(r/s.cd).toFixed(2):'0',ct=r>0?String(Math.ceil(r)):'',nm=K.mp<s.mp;const u=K.ui['s'+i]||(K.ui['s'+i]={});
  if(u.p!==p||u.c!==ct||u.n!==nm){const b=$('ks'+i);if(!b)continue;if(u.p!==p)b.style.setProperty('--p',p);if(u.c!==ct)b.querySelector('.cdt').textContent=ct;if(u.n!==nm)b.classList.toggle('nomp',nm);u.p=p;u.c=ct;u.n=nm}}
 const dp=Math.max(0,K.dodgeCd-K.t).toFixed(2);if(K.ui.dp!==dp){K.ui.dp=dp;const dc=$('kdge');dc&&dc.style.setProperty('--p',dp)}
 fxDraw(dt)}
/* ---------- Bewegung der 3D-Figuren (läuft direkt vor jedem Bild) ---------- */
function kHookInstall(){if(window.__kh)return;window.__kh=1;const o=window.GF_PRER;window.GF_PRER=function(){try{kPre()}catch(e){}if(o)o();try{kPost()}catch(e){}}}
let KM=null;
function kPost(){if(!K||!K.dgLean)return;const G3=window.GF_3D,T=window.GFVRM&&window.GFVRM.THREE;if(!G3||!T)return;const H=G3.l[0],vr=H&&H.__vrm;if(!vr||!vr.wrap)return;
 if(!KM)KM={w:new T.Matrix4(),r:new T.Matrix4(),t:new T.Matrix4(),i:new T.Matrix4(),p:new T.Vector3()};
 const rm=H.root.matrixWorld;KM.w.multiplyMatrices(rm,vr.wrap.matrix);KM.p.setFromMatrixPosition(rm);KM.p.y+=.45*(vr.Hw||1.6);
 KM.r.makeTranslation(KM.p.x,KM.p.y,KM.p.z).multiply(KM.t.makeRotationX(K.dgLean)).multiply(KM.i.makeTranslation(-KM.p.x,-KM.p.y,-KM.p.z));
 KM.w.premultiply(KM.r);KM.i.copy(rm).invert();vr.wrap.matrix.multiplyMatrices(KM.i,KM.w);vr.wrap.matrixWorldNeedsUpdate=true}
const KP0={reach:0,push:0,wind:0,hurt:0,guard:0,kick:0,cast:0};
/* Kamera so einstellen, dass beide Figuren ganz zu sehen sind (unter der Leiste oben, links von den Skill-Knöpfen) */
function kCamFit(G3,now){const T=window.GFVRM&&window.GFVRM.THREE;if(!T)return;const box=r=>{const b=new T.Box3();r.updateMatrixWorld(true);r.traverse(o=>{if(o.isMesh&&o.visible&&o.geometry&&(o.layers.mask&1)){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});return b};
 let be,bh;try{be=box(G3.l[1].root);bh=box(G3.l[0].root)}catch(e){return}if(be.isEmpty())return;
 const asp=Math.max(1.2,G3.cam.aspect||2),Se0=Math.max(6.22,10.1/asp),top=Math.max(Math.min(be.max.y,6),bh.isEmpty()?1.9:Math.min(bh.max.y,2.6),1.9),xr=Math.min(be.max.x,6);
 const k=Math.max(1.06,Math.min(1.7,top/.355/Se0)),Se=Se0*k,hw=.268*Se*asp,yt=Math.max(.7,Math.min(.227*Se,top-.148*Se));
 const lo=xr-.82*hw,hi=-1.9+.84*hw,x=Math.max(lo,Math.min(hi,.3));K.cam={k,y:yt,x};if(now||!window.GF_CAMK){window.GF_CAMK=k;window.GF_CAMY=yt;window.GF_CAMX=x}}
function kPre(){if(!K)return;const G3=window.GF_3D;if(!G3||!G3.l[0]||!G3.l[1])return;const H=G3.l[0],E=G3.l[1],t=K.t,now=performance.now()/1000;
 if(!K.fit1&&t>.05){K.fit1=1;kCamFit(G3,1)}else if(!K.fit2&&t>1.8){K.fit2=1;kCamFit(G3)}
 if(K.cam&&window.GF_CAMK){const f=.06;window.GF_CAMK+=(K.cam.k-window.GF_CAMK)*f;window.GF_CAMY+=(K.cam.y-window.GF_CAMY)*f;window.GF_CAMX+=(K.cam.x-window.GF_CAMX)*f}
 const vr=H.__vrm;if(vr&&!vr.__out){vr.__out=1;try{gfOutfit(vr.vrm,OUTF[S.out||0].c,vr.sex)}catch(e){}}
 const ev=E.__vrm;if(ev&&!ev.__out&&K.M.type==='hero'){ev.__out=1;try{gfOutfit(ev.vrm,OUTF[K.M.out].c,ev.sex)}catch(e){}}
 if(!K.over){let eP=null;const big=K.M.type==='dragon'||K.M.type==='beast'||K.M.type==='spider',Bt=big?1.53:1.37;
  /* Gegner holt sichtbar aus (während der rote Rand leuchtet) und schlägt dann zu */
  let j=null,T=1;if(K.tele){j=t-K.next;T=Math.max(.3,K.next-K.tele)}else if(K.ea&&K.ea.fixed){j=t-K.ea.t0;T=K.ea.T;if(j>.55)K.ea=null}
  if(j!=null&&j>-T-.05&&j<.55){const cast=kFoeCast(),hv=K.tele?K.heavy:K.ea&&K.ea.heavy,W=ki2(j,-T,-T+.32,-.2,-.04),Y=cast?0:ki2(j,-.24,-.02,.08,.38),R=cast?0:ki2(j,-.15,-.01,.06,.26),C=cast?ki2(j,-T*.8,-.2,.04,.35):0;
   E.root.position.x=Bt-Y*(Bt*2-1.33);E.root.rotation.y=-(1.12+.36*Y);if(hv)E.root.position.y=.22*ki2(j,-T,-T*.55,-.3,-.04);
   eP=Object.assign({},KP0,{wind:cast?W*.4:W,push:Y,reach:R,cast:C})}
  const eh=t-K.ehT;if(eh>=0&&eh<.3){const k=Math.sin(eh/.3*Math.PI);E.root.position.x+=.17*k;(eP=eP||Object.assign({},KP0)).hurt=k}
  if(eP){if(E.__vrm&&window.GF_POSE)window.GF_POSE(1,E,now,0,eP,E.__vrm.sh);else E.pose(now+1,eP)}}
 /* Held: Blocken, getroffen werden, Ausweichen, eigene Zauber-Haltungen */
 const hp=Object.assign({},KP0);let any=false;
 if(K.blk&&!K.over){hp.guard=1;any=true}
 const hh=t-K.hhT;if(hh>=0&&hh<.35){const k=Math.sin(hh/.35*Math.PI);hp.hurt=Math.max(hp.hurt,K.blk?k*.3:k);H.root.position.x-=(K.blk?.06:.16)*k;any=true}
 const dg=t-K.dgT;if(dg>=0&&dg<.75){const u=kDgU(dg),sd=K.dside||1;H.root.position.z+=sd*1.65*u;H.root.position.x-=.45*u;H.root.position.y+=.3*Math.sin(Math.min(1,dg/.26)*Math.PI);hp.push=Math.max(hp.push,u);any=true;
  if(vr&&vr.sh){vr.sh.position.x=H.root.position.x;vr.sh.position.z=H.root.position.z}K.dgLean=sd*.5*u}else K.dgLean=0
 if(K.ha){const a=t-K.ha.t0;if(a>K.ha.d)K.ha=null;else{const q=K.ha.f(a);for(const k in q)hp[k]=Math.max(hp[k],q[k]);any=true}}
 if(any){if(vr&&window.GF_POSE)window.GF_POSE(0,H,now,0,hp,vr.sh);else H.pose(now,hp)}}
function kWin(){if(K.over)return;K.over=true;kCancelTele(true);K.ha=null;window.GF_FLYI=1;window.GF_FLY=performance.now();const P=kPos();explode(P.ex,P.ey,P.s,1.2);
 if(K.mode!=='mon'){sfx('lvl');const k0=K;Promise.resolve().then(()=>K.o.end&&K.o.end(true,K)).catch(()=>null).then(info=>setTimeout(()=>{if(K===k0)kResult2(true,info)},1100));return}
 const M=K.M,G=REG[K.ri],p0=S.prog[G.id]||0,first=K.st>p0;if(first)S.prog[G.id]=K.st;S.wins++;
 const xp=M.xp*(first?3:1),gold=M.gold,extra={};if(Math.random()<.5)extra.holz=Math.round(6+2*M.L);if(Math.random()<.5)extra.stein=Math.round(5+2*M.L);
 S.res.gold+=gold;for(const k in extra)S.res[k]+=extra[k];const r=gainXp(xp);save();sbSync(true);sfx('lvl');
 setTimeout(()=>kResult(true,{xp:r.x,gold,extra,r,first}),1100)}
function kLose(){if(K.over)return;K.over=true;kCancelTele(true);window.GF_FLYI=0;window.GF_FLY=performance.now();
 if(K.mode!=='mon'){const k0=K;Promise.resolve().then(()=>K.o.end&&K.o.end(false,K)).catch(()=>null).then(info=>setTimeout(()=>{if(K===k0)kResult2(false,info)},1000));return}
 /* auch eine Niederlage bringt etwas Erfahrung, damit man nie feststeckt */
 const r=gainXp(Math.max(1,Math.round(K.M.xp*.25)));save();sbSync(true);setTimeout(()=>kResult(false,{xp:r.x,r}),1000)}
function kResult(win,o){if(!K)return;const box=document.createElement('div');box.className='kend';const G=REG[K.ri],nx=K.st<10?K.st+1:null;
 if(win){const r=o.r;box.innerHTML=`<div class="box"><h2 style="color:var(--acc)">Sieg!</h2>${o.first&&K.st===10?`<div style="font-weight:800;color:var(--ok)">${esc(G.n)} geschafft!</div>`:''}
  <div class="rw"><span class="chip" style="color:#ffe39a">${svg('xp')}+${fmt(o.xp)} XP${o.first?' (erstes Mal ×3)':''}</span>${resChip('gold',o.gold)}${Object.entries(o.extra).map(([k,v])=>resChip(k,v)).join('')}</div>
  ${r.up?`<div style="font-weight:900;font-size:18px;margin-bottom:4px">Level ${S.lvl}!</div><div class="sm mut">+${r.up*3} Punkte zum Verteilen im Tab Held</div>`:''}
  ${r.rank?`<div style="font-weight:900;font-size:20px;color:${r.rank.c};margin-top:6px">Neuer Rang: ${r.rank.r}</div>`:''}
  ${r.regs.map(R=>`<div class="sm" style="color:var(--ok);font-weight:800">Neues Gebiet frei: ${esc(R.n)}</div>`).join('')}
  ${r.skills.map(s=>`<div class="sm" style="color:var(--blue);font-weight:800">Neuer Skill: ${esc(s.n)}</div>`).join('')}
  <div class="row" style="justify-content:center;margin-top:14px;gap:10px"><button class="btn" id="kback">Zurück</button>${nx?`<button class="btn pri" id="knext">Kampf ${nx===10?'Boss':nx}</button>`:''}</div></div>`}
 else box.innerHTML=`<div class="box"><h2 style="color:var(--bad)">Besiegt</h2>${o?`<div class="rw"><span class="chip" style="color:#ffe39a">${svg('xp')}+${fmt(o.xp)} XP</span></div>${o.r.up?`<div style="font-weight:900;font-size:18px;margin-bottom:4px">Level ${S.lvl}!</div>`:''}`:''}<div class="sm mut" style="max-width:340px;margin:0 auto">Tipp: Wenn der Rand rot wird, tippe auf <b>Ausweichen</b> oder halte <b>Blocken</b>. Stärker wirst du durch Level, Punkte im Tab Held und die Schmiede im Dorf.</div>
  <div class="row" style="justify-content:center;margin-top:14px;gap:10px"><button class="btn" id="kback">Zurück</button><button class="btn pri" id="kagain">Nochmal</button></div></div>`;
 $('kls').appendChild(box);const ri=K.ri,st=K.st;
 $('kback').onclick=()=>kEnd(win);if($('knext'))$('knext').onclick=()=>{kEnd(win,true);startFight(ri,st+1)};if($('kagain'))$('kagain').onclick=()=>{kEnd(false,true);startFight(ri,st)};
 TUT.fight(win?'win':'lose')}
/* Ergebnis für Arena, Gildenkampf und Raid */
function kResult2(win,info){if(!K)return;info=info||{};const box=document.createElement('div');box.className='kend';
 box.innerHTML=`<div class="box"><h2 style="color:${win?'var(--acc)':'var(--bad)'}">${info.title||(win?'Sieg!':'Besiegt')}</h2>${(info.lines||[]).map(l=>`<div class="sm" style="font-weight:800;margin:4px 0">${l}</div>`).join('')}
  <div class="row" style="justify-content:center;margin-top:14px;gap:10px"><button class="btn" id="kback">Zurück</button>${info.again?`<button class="btn pri" id="kagain">${info.againT||'Nochmal'}</button>`:''}</div></div>`;
 $('kls').appendChild(box);$('kback').onclick=()=>kEnd(win);if(info.again)$('kagain').onclick=()=>{kEnd(win,true);info.again()}}
/* Raid: gemeinsamer Boss – Schaden zum Server schicken, Stand der anderen holen */
async function kRaidSync(force){const R=K&&K.raid;if(!R||R.busy||K.over)return;if(!force&&K.t-R.last<1.2)return;R.busy=1;R.last=K.t;const k0=K,acc=K.racc||0;K.racc=0;let row=null;
 try{const res=acc>0?await rpc('gf_raid_hit',{p_name:S.name,p_pin:S.pin,p_id:R.id,p_frac:acc/R.max,p_sk:''}):await rpc('gf_raid_get',{p_name:S.name,p_pin:S.pin,p_id:R.id});row=Array.isArray(res)?res[0]:res}catch(e){if(K===k0)K.racc+=acc}
 R.busy=0;if(K!==k0||!row||K.over)return;R.row=row;const others=Object.values(row.parts||{}).filter(p=>p&&p.n!==S.name);
 K.ehp=Math.max(0,(+row.hp||0)*R.max-(K.racc||0));kUpd();const kr=$('kraid');if(kr)kr.textContent=others.length?'Mit dir: '+others.map(p=>p.n).slice(0,4).join(', '):'Gildenmitglieder können mitmachen';
 if(row.status==='won')kWin();else if(row.status!=='active'){K.over=true;kCancelTele(true);setTimeout(()=>{if(K===k0)kResult2(false,{title:'Raid vorbei',lines:['Der Raid ist abgelaufen.']})},300)}
 else if(K.ehp<=0)setTimeout(()=>kRaidSync(true),400)}
function kEnd(win,again){if(!K)return;cancelAnimationFrame(K.raf);removeEventListener('resize',kLayout);K=null;window.GF_FLY=0;window.GF_MONC=null;window.GF_CAMK=window.GF_CAMY=window.GF_CAMX=0;$('kampf')&&$('kampf').remove();FX.g=null;
 topUpd();if(!again){if(TAB==='geb'||TAB==='dorf'||TAB==='arena'||TAB==='gilde')render();D3&&TAB==='dorf'&&D3.resume();TUT.check()}}

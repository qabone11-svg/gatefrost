/* ===== Update 160: Dimensionsschnitt / Raumschnitt – neue Animation: Zeit steht still, Schnitt quer durchs Bild, Riss in die Leere mit Sternen, Raumsplitter, Zuschnappen mit Druckwelle ===== */
function snd160(k,dl){try{if(!S||!S.set||!S.set.fx||!ac())return;const t=AC.currentTime+(dl||0);
 if(k==='slash'){nz149(t,.18,.2,{type:'highpass',f:2500,f2:9000,fd:.12});bell149(t,3200,.25,.035,{r:1.7,idx:3,rv:.4})}
 else if(k==='tear'){nz149(t,.55,.16,{type:'lowpass',f:260,f2:1900,fd:.5,att:.06});os149(t,55,.6,.13,{type:'sawtooth',f2:150,lp:520,att:.1,rv:.4})}
 else if(k==='snap'){boom149(t,.26,78);for(let i=0;i<6;i++)bell149(t+i*.018,2600+Math.random()*3400,.35+Math.random()*.3,.028,{r:2.31+Math.random(),idx:1.4,rv:.5});nz149(t,.22,.16,{type:'highpass',f:4200,q:.7})}}catch(e){}}
(function(){const st=document.createElement('style');st.textContent=`#arena canvas:not(#v148){transition:filter .14s ease-out}
#arena.ts160 canvas:not(#v148){filter:grayscale(.92) brightness(.48) contrast(1.2)}`;document.head.appendChild(st)})();
{const o148=RC148.rift;RC148.rift=function(S){if(!S||!S.X||S.X.vis!=='rift')return o148.apply(this,arguments);
 const {T,u,t}=S,h=Math.max(1,Math.min(3,S.h||1)),W=V148.w,H=V148.h,fin=t>=4,ac=fin?'#ff3b6a':'#9a5cff',wc=fin?'#ffd0dc':'#e9f4ff',L=Math.hypot(W,H)*1.15;
 const T0=.16,GAP=.17,TS=T0+(h-1)*GAP+.42+t*.02;
 /* Figur: Schwerthieb diagonal von unten links nach oben rechts, genau wenn der Riss entsteht (ersetzt den Sprint-Angriff) */
 if(S.me&&window.GF_MOVE){try{window.GF_CUTKEEP=false;window.GF_MOVE('dimcut',{n:h,gap:GAP*1000})}catch(e){}}
 /* 1) Welt wird dunkel, Zeit steht still */
 screen148('rgba(6,0,18,1)',TS+.35,.85,'vig');screen148('rgba(30,0,60,1)',TS+.15,.22,'dim');
 /* Update 165: kein Grau-Filter mehr über der 3D-Grafik (kostet auf dem iPhone viel Grafikspeicher) – die Welt wird nur noch abgedunkelt */
 screen148('rgba(10,6,24,1)',TS+.2,.5,'dim');
 /* 2) Aufladen: Lichtfäden ziehen sich im Gegner zusammen */
 const RAY=[...Array(12)].map(()=>[R148(0,6.283),R148(1.6,2.8)]);
 add148({dur:T0+.06,f(ctx,a){const p=Math.min(1,a/T0);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
  RAY.forEach(([g,r])=>{const r1=u*r*(1-p*.85),r2=r1+u*.38*(1-p*.6);ctx.globalAlpha=.25+.6*p;ctx.strokeStyle=ac;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(T.x+Math.cos(g)*r2,T.y+Math.sin(g)*r2*.8);ctx.lineTo(T.x+Math.cos(g)*r1,T.y+Math.sin(g)*r1*.8);ctx.stroke()});
  dot148(ctx,T.x,T.y,u*(.25+.5*p),ac,.4+.5*p);dot148(ctx,T.x,T.y,u*.2*p,'#ffffff',p)}});
 for(let i=0;i<h;i++){const dl=T0+i*GAP,ang=[-.52,.5,-.02][i]+R148(-.08,.08);
  /* 3) Schnitt quer über das ganze Bild, mit rot/blauem Farbversatz */
  add148({dl,dur:.3,f(ctx,a){const rev=Math.min(1,a/.07),fade=a<.09?1:Math.max(0,1-(a-.09)/.21);ctx.save();ctx.translate(T.x,T.y);ctx.rotate(ang);ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
   const x0=-L/2,x1=-L/2+L*rev;[['#ff2a55',-3],['#2af0ff',3]].forEach(([c,o])=>{ctx.globalAlpha=fade*.6;ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x0,o);ctx.lineTo(x1,o);ctx.stroke()});
   ctx.globalAlpha=fade*.45;ctx.strokeStyle=ac;ctx.lineWidth=u*.24;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x1,0);ctx.stroke();
   ctx.globalAlpha=fade;ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x0,0);ctx.lineTo(x1,0);ctx.stroke();ctx.restore();
   if(rev<1)dot148(ctx,T.x+Math.cos(ang)*x1,T.y+Math.sin(ang)*x1,u*.65,wc,1)}});
  snd160('slash',dl);
  /* 4) Riss öffnet sich: Blick in die Leere, Sterne ziehen vorbei */
  const N=26,P=[],JW=[];for(let k=0;k<=N;k++){P.push(R148(-1,1)*u*.035);JW.push(R148(.55,1.35))}
  const ST=[...Array(34)].map(()=>[R148(-.5,.5),R148(-1,1),R148(.6,2.2),R148(0,6.28)]);
  const o0=dl+.05,dur=TS-o0+.12,Wm=u*(.32+t*.05)*(i?.8:1),Lr=Math.min(L,u*(5.5+t*.6));
  add148({dl:o0,dur,f(ctx,a){const close=a>dur-.12?(dur-a)/.12:1,op=Wm*E148.o(Math.min(1,a/.22))*Math.max(0,close),grow=Math.min(1,a/.08);
   ctx.save();ctx.translate(T.x,T.y);ctx.rotate(ang);const n=Math.max(2,Math.round(N*grow)),xs=k=>-Lr/2+Lr*k/N,wd=k=>op*Math.pow(Math.sin(k/N*Math.PI),.8)*JW[k]*(1+.12*Math.sin(a*30+k));
   ctx.beginPath();ctx.moveTo(xs(0),P[0]);for(let k=1;k<=n;k++)ctx.lineTo(xs(k),P[k]-wd(k));for(let k=n;k>=0;k--)ctx.lineTo(xs(k),P[k]+wd(k)*.85);ctx.closePath();
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.fillStyle='#04000b';ctx.fill();
   ctx.save();ctx.clip();const g=ctx.createLinearGradient(0,-Wm,0,Wm);g.addColorStop(0,rgba148(ac,0));g.addColorStop(.5,rgba148(ac,.5));g.addColorStop(1,rgba148(ac,0));ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(-Lr/2,-Wm,Lr,Wm*2);
   ST.forEach(([sx,sy,sr,ph])=>{const x=((sx+a*.1*sr+.5)%1-.5)*Lr,y=sy*op*.75;dot148(ctx,x,y,sr*1.7,'#ffffff',.55+.45*Math.sin(a*12+ph))});ctx.restore();
   for(let k=2;k<N;k+=3)dot148(ctx,xs(k),P[k],Math.max(4,wd(k))*2.6,ac,.32);
   ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';ctx.strokeStyle=ac;ctx.lineWidth=8;ctx.globalAlpha=.55;ctx.stroke();ctx.strokeStyle=wc;ctx.lineWidth=1.8;ctx.globalAlpha=1;ctx.stroke();ctx.restore();
   if(Math.random()<.8){const s=R148(-.45,.45)*Lr;burst148(T.x+Math.cos(ang)*s,T.y+Math.sin(ang)*s,{n:1,k:'g',c:Math.random()<.5?ac:wc,spd:u*.5,r:u*.05,l:.45})}}});
  if(i===0)snd160('tear',o0);
  /* 5) Raumsplitter brechen an den Kanten ab und treiben weg */
  const SH=[...Array(7+t*2)].map(()=>{const sd=Math.random()<.5?-1:1;return {s:R148(-.35,.35),sd,r:u*R148(.09,.22),vx:R148(-.6,.6)*u,vy:sd*R148(.8,1.8)*u,rot:R148(-6,6),pts:[[1,0],[R148(-.6,-.2),R148(.5,1)],[R148(-.9,-.4),R148(-.8,-.3)]]}});
  add148({dl:o0+.08,dur:1.1,f(ctx,a){const p=a/1.1,al=1-p;ctx.save();ctx.translate(T.x,T.y);ctx.rotate(ang);SH.forEach(q=>{ctx.save();ctx.translate(q.s*Lr+q.vx*a,q.sd*Wm*.6+q.vy*a+u*.6*a*a);ctx.rotate(q.rot*a);ctx.beginPath();q.pts.forEach(([px,py],j)=>j?ctx.lineTo(px*q.r,py*q.r):ctx.moveTo(px*q.r,py*q.r));ctx.closePath();
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al*.85;ctx.fillStyle='#0a0418';ctx.fill();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al;ctx.strokeStyle=ac;ctx.lineWidth=2.2;ctx.stroke();ctx.globalAlpha=al*.9;ctx.strokeStyle='#ffffff';ctx.lineWidth=.9;ctx.stroke();ctx.restore()});ctx.restore()}});
 }
 /* 6) Riss schnappt zu: Nachbild-Schnitte, Lichtblitz, Druckwelle, Splitter */
 const nE=4+t*2;for(let k=0;k<nE;k++)cut148(T.x+R148(-.3,.3)*u,T.y+R148(-.3,.3)*u,u*R148(2.2,3.6),R148(0,3.14),k%2?ac:wc,{dl:TS-.02+k*.025,d:.22,w:2.2});
 snd160('snap',TS);
 setTimeout(()=>{try{screen148('rgba(255,255,255,1)',.2,.6,'add');boom148(T.x,T.y,u,ac,3+t,{smoke:false,ember:wc});ring148(T.x,T.y,u*.3,u*(3.4+t*.4),wc,.55,5,.5);ring148(T.x,T.y,u*.2,u*(2.4+t*.3),ac,.45,8,.5);
  burst148(T.x,T.y,{n:16+t*4,k:'sh',c:ac,spd:u*4,r:u*.12,l:.6,dr:2,g:u*1.5});try{shake()}catch(e){}}catch(e){}},TS*1000);
 return Math.round(TS*1000)}}

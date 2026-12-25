
/* ===== Update 224: Dijari 06 bekommt „Ohrfeige des Jahrhunderts“ (Wunsch des Owners) =====
   Teleport direkt vor den Gegner, kurzer Blick, dann eine Klatsche. Eigener Ton „klatsche“. Shader: K==7 in Update 220. Server: update224.sql. */
/* Klatsche: am Klang-Filter vorbei (der macht sonst alles weich), einmal berechnet und dann abgespielt */
let KL224=null;
function buf224(a){const R=a.sampleRate,n=Math.floor(R*.42),b=a.createBuffer(1,n,R),d=b.getChannelData(0);let l1=0,l2=0,h1=0,x1=0,m=0;
 for(let i=0;i<n;i++){const t=i/R,w=Math.random()*2-1;
  /* harter Knall der Handfläche, danach kurzer Raumhall */const e=t<.0008?t/.0008:Math.exp(-(t-.0008)*150)+.34*Math.exp(-t*42)+(t>.021?.2*Math.exp(-(t-.021)*60):0)+(t>.047?.11*Math.exp(-(t-.047)*34):0);
  /* Band etwa 700 Hz bis 5 kHz */l1+=(w-l1)*.52;l2+=(l1-l2)*.6;h1=.905*(h1+l2-x1);x1=l2;
  d[i]=h1*e*1.5+Math.sin(6.283*(1150*t-900*t*t))*Math.exp(-t*95)*.42+Math.sin(6.283*(230*t-260*t*t))*Math.exp(-t*38)*.26;m=Math.max(m,Math.abs(d[i]))}
 for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/m*1.7)*.98;return b}
SFX149.klatsche=()=>{const a=AC;if(!KL224||KL224.a!==a)KL224={a,b:buf224(a)};const s=a.createBufferSource(),g=a.createGain();s.buffer=KL224.b;s.playbackRate.value=.95+Math.random()*.1;g.gain.value=.62;s.connect(g);g.connect(a.destination);s.start()};
const OF224='ms_gx_d_ohrfeige';
/* ein wenig stärker als die Urknall-Faust (Grundwert 34) */
const RO224=MR146.push({k:'u',n:'Einzigartig',c:'#ff3d6e',max:50,ev:[1,10,20,35,50],cd:4,m:38,xb:15,xa:1.75,b157:1})-1;TN146.push(['Einzigartige Form','Erwacht','Entfesselt','Wahnsinn','Unaufhaltsam']);
/* roter Handabdruck */
function hand224(c,x,y,z,ro,fl,al){c.save();c.translate(x,y);c.rotate(ro);c.scale(z*fl,z);const F=[[-.3,-.42,-.16,.62],[-.1,-.5,-.04,.76],[.11,-.49,.07,.72],[.31,-.38,.2,.56]],P=()=>{c.beginPath();c.ellipse(0,0,.44,.5,0,0,6.283);c.fill();F.forEach(f=>{c.save();c.translate(f[0],f[1]+.12);c.rotate(f[2]);c.beginPath();c.roundRect(-.095,-f[3],.19,f[3]+.1,.095);c.fill();c.restore()});c.save();c.translate(-.36,.02);c.rotate(-.95);c.beginPath();c.roundRect(-.1,-.55,.2,.62,.1);c.fill();c.restore()};
 LI178(c);c.globalAlpha=al*.5;c.drawImage(glow148('#ff3a4a'),-1.7,-1.9,3.4,3.4);SO178(c);c.globalAlpha=al*.85;c.shadowColor='#ff2a3a';c.shadowBlur=16;const g=c.createRadialGradient(0,-.15,.05,0,-.15,1.15);g.addColorStop(0,'#ff8a80');g.addColorStop(.5,'#ff3348');g.addColorStop(1,'#c80f2a');c.fillStyle=g;P();c.restore()}
{const O={te:.6,s:()=>'B s .07 READY READY|@-.62,0 b .07 READY READY|@-.62,0 s .22 READY RW|@-.62,0 s .14 RW RW|!-.55,0 s .08 RW RE s|!-.55,0 s .5 RE RE|!-.55,0 s .2 RE READY|B b .15 READY READY',foe:()=>[[.1,0,0,0],[.16,.03,0,-.03],[.59,.03,0,-.03],[.63,.12,.08,.5],[.72,.9,.45,3.4],[.85,2.9,1.25,8.2],[1.02,7.5,2.7,14.5],[1.12,7.6,5.5,14.6],[1.16,.35,5.5,15.2],[1.42,.35,0,17.28],[1.47,.35,.12,17.28],[1.55,.35,0,17.28]],
  fx(S,te,C){run220(7,S,te,C,te+.8);const {T,u,D}=S,hy=T.y-u*.45;exp220([[.09,'brightness(.55) saturate(.6)'],[te,'brightness(1.7)'],[te+.08,'brightness(1)'],[te+.3,'']]);
   if(S.me){window.GF_NOWPN=true;const w=$('ayoW');w&&w.classList.add('nowpn');setTimeout(()=>{window.GF_NOWPN=false;const e=$('ayoW');e&&e.classList.remove('nowpn')},(te+.75)*1000)}
   snd210(.07,'tele');snd210(te-.09,'swish');
   /* die Klatsche ersetzt den normalen Treffer-Ton */AT178(te*1000-14,()=>{R174.hit={t:performance.now()/1000+.05,h:0};try{sfx('klatsche')}catch(e){}});
   D178(.48,(c,a,p)=>{const k=E148.back(Math.min(1,a/.07)),q=C.at(te+a);hand224(c,T.x-D*u*.02+D*u*.35*E148.o(p),hy-u*.12*p,u*.36*(.55+.45*k)*(1+.3*p),.22*D,D,Math.min(1,(1-p)*1.7)*.8)},te);
   AT178(te*1000,()=>{burst148(T.x,hy,{n:22,k:'st',c:'#fff0e6',spd:u*6,ang:D>0?0:3.14,spread:1.5,r:3.2,l:.32});burst148(T.x,hy,{n:9,k:'w',c:'#eaf6ff',spd:u*3,ang:D>0?-.5:3.64,spread:1.1,r:u*.035,l:.5,g:u*6});dust193(S,T.x,'#d8d0c8',1)});shk182(te*1000+60);shk182(te*1000+150);C.hit(1.42,1.2,1,'thud');AT178(1420,()=>dust193(S,T.x+D*u*.25,'#d8d0c8',2));
   /* Luftspur hinter dem wegfliegenden Gegner, am Bildrand blitzt es kurz */const W=V148.w;D178(.5,(c,a,p)=>{const k=E148.o(Math.min(1,a/.3)),x1=D>0?W+u:-u,y1=T.y-u*2.1,X=T.x+(x1-T.x)*k,Y=T.y+(y1-T.y)*Math.pow(k,1.25);for(let i=0;i<5;i++)ln178(c,[[T.x+(X-T.x)*Math.max(0,p*1.1-.1),T.y+(Y-T.y)*Math.max(0,p*1.1-.1)+(i-2)*u*.07],[X,Y+(i-2)*u*.05]],i%2?'#ffffff':'#ffe4da',2.4-.3*Math.abs(i-2),(1-p)*.75)},te+.03);D178(.34,(c,a,p)=>{const x=D>0?W-u*.35:u*.35,y=Math.max(u*.3,T.y-u*1.75),z=u*.5*Math.sin(p*3.14);LI178(c);c.globalAlpha=1;c.fillStyle='#fff';for(const r of [0,1.571]){c.save();c.translate(x,y);c.rotate(r+p);c.beginPath();c.moveTo(-z,0);c.lineTo(0,-z*.07);c.lineTo(z,0);c.lineTo(0,z*.07);c.fill();c.restore()}dot148(c,x,y,z*.6,'#ffffff',.8)},te+.42)}};
 X178.d_ohrfeige=S=>play193(Object.assign({},S,{t:S.t||0}),O,'pix','#ff5a6a','#fff0e6');const n='Ohrfeige des Jahrhunderts';
 reg178(['d_ohrfeige','klang',Math.round(O.te*1000),38,n,'Du stehst plötzlich direkt vor ihm. Ein kurzer Blick. Dann hört man die Klatsche bis ins Nachbardorf, und der Gegner fliegt davon.','UA','#ff5a6a'],false,DX213,0,{id:OF224,r:RO224,pvp:{m:11.5,c:38,cd:5,x:50,e:'stun'}});const X=MS146[OF224];X.dj213=1;X.names=[n,n+' · Erwacht',n+' · Entfesselt',n+' · Wahnsinn',n+' · Unaufhaltsam']}
/* neue Skills gehören nicht zum alten Umzug (Update 213): die ersten 17 bleiben, Faust und Ohrfeige kommen danach dazu */
function do224(){if(!S||!S.intro||S.lv224||!S.lv221||!dj213()||F||DZ||!dzOk()||!PULL78.done||!$('ov').hidden)return;const M=ms146();if(!M)return;S.lv224={eq:M.eq.slice(),at:Date.now()};S.sk[OF224]=1;if(!M.gift.includes(OF224))M.gift.push(OF224);
 M.lv[OF224]=MS146[OF224].R.max;M.tx[OF224]=total146(OF224);M.xp[OF224]=0;if(!(M.uses[OF224]>=0))M.uses[OF224]=0;if(!M.eq.includes(OF224)){M.eq.splice(Math.min(1,M.eq.length),0,OF224);M.eq=M.eq.slice(0,SLOT146)}save();srvSkills171(true);render();
 sys('🖐️ NEUER SKILL',`<p style="text-align:center"><b style="font-size:20px;color:#ff5a6a">${escH(MS146[OF224].names[0])}</b> <small class="mut">Lv 50 max</small></p><p style="text-align:center">${escH(MS146[OF224].d)}</p><p class="mut" style="text-align:center">Ein Geschenk vom Spielleiter. Ein wenig stärker als deine Urknall-Faust und schon ausgerüstet. Mach den Ton an!</p>`,null,'evo');try{sbSync(true)}catch(e){}}
setInterval(()=>{try{do224()}catch(e){console.warn('224',e)}},3000);

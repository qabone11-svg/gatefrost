/* ===== Update 163: Aura in 5 Stufen (nach Intelligenz) – Aussehen und Schaden pro Sekunde =====
   Stufe: Schwach (0–500 INT) · Normal (501) · Stark (1001) · Sehr stark (2501) · Ultimativ (3001)
   Schaden pro Sekunde in % der Gegner-HP, nur bei gezeigter Aura. Der alte Aura-Stoss und der Aura-Druck pro Runde entfallen. */
const AT163=[{n:'Schwache Aura',c:'#dfe8ff',i:0},{n:'Normale Aura',c:'#3aa0ff',i:501},{n:'Starke Aura',c:'#a45cff',i:1001},{n:'Sehr starke Aura',c:'#ff3b5c',i:2501},{n:'Ultimative Aura',c:'#ffc94a',i:3001}];
const at163=()=>{const v=+(S&&S.st&&S.st.int)||0;let t=0;AT163.forEach((a,k)=>{if(v>=a.i)t=k});return t};
/* Gegner-Art: 0 schwach (normales Monster unter Rang C), 1 normal, 2 stark (Boss), 3 sehr stark (Raid, Weltboss, Gildenboss, SSS) */
const foe163=()=>{if(!F)return 1;if(/Raid|Weltboss|Gildenboss|SSS/i.test(String(F.title||''))||F.cap<=.15)return 3;if(F.boss)return 2;return (+F.rec||0)<600?0:1};
const dps163=()=>{const t=at163(),k=foe163();if(t<=1)return k===0?.01:0;if(t<=3)return k<=1?.05:k===2?.02:0;return k<=1?.15:k===2?.10:.05};
/* Aura zeigen: kein Sofort-Schaden mehr, schwächere Gegner fürchten sich weiterhin */
applyAura=function(start){try{const r=power()/F.rec,T=AT163[at163()];waveFx();sfx('arise');shake();
 if(r>=1.2){F.fear=F.boss?.15:.3;blog(`<b style="color:${T.c}">${T.n} entfesselt!</b> ${F.mon} zittert und greift ${Math.round(F.fear*100)}% schwächer an.`)}
 else blog(`<b style="color:${T.c}">${T.n} entfesselt!</b>`);btUpd()}catch(e){}return false};
/* Schaden pro Sekunde (bringt den Gegner höchstens auf 1 HP – den letzten Schlag setzt du selbst) */
setInterval(()=>{try{if(!F||(typeof DZ!=='undefined'&&DZ)||document.hidden||S.lvl<10||!auraOn()||!(F.eHp>1)||!$('arena'))return;
 if(!F.av163){F.av163=1;aura163()}
 const p=dps163();if(!p)return;const d=Math.min(Math.max(1,Math.round(F.eMax*p)),Math.floor(F.eHp-1));if(d<=0)return;F.eHp-=d;
 try{const f=P146();txt89('-'+fmt(d),f.x+R148(-.3,.3)*f.w,f.y-f.w*.9,AT163[at163()].c,13)}catch(e){}btUpd()}catch(e){}},1000);
/* Aussehen: echte Flammenzungen um die Figur (halb durchsichtig), Bodenkreis, Glut und – ab Sehr stark – wirbelnde Energiebögen. Farbe und Grösse nach Stufe */
function aura163(o170){const f0=F,TG=[...Array(22)].map((_,i)=>({x:-1+2*(i+.5)/22+R148(-.04,.04),w:R148(.34,.6),h:R148(.75,1.25),ph:R148(0,6.28),sp:R148(2.2,4.2),sw:R148(.12,.3)}));let on=0;
 add148({f(ctx,a,dt){if(o170?!o170.alive():(F!==f0||!F))return false;on+=(((o170?o170.on():auraOn())?1:0)-on)*Math.min(1,dt*5);if(on<.02)return true;let A;try{A=o170?rel(o170.who):P146('ayoW')}catch(e){return true}if(!A||!A.w)return true;
 const t=o170?o170.t():at163(),c=AT163[t].c,u=Math.max(A.w*.5,U148(A)*.62),by=A.y+u*1.12,cx=A.x,pu=.5+.5*Math.sin(a*2.6),H=u*(1.15+t*.42),W=u*(.8+t*.2),lite=LITE165()||!!window.GF_ECO,n=lite?[0,4,6,8,10][t]:[0,7,10,13,18][t];
 ctx.save();ctx.globalCompositeOperation='lighter';
 /* Bodenkreis */
 ctx.save();ctx.translate(cx,by);ctx.scale(1,.28);ctx.globalAlpha=on*(.25+t*.07+pu*.1);ctx.strokeStyle=c;ctx.lineWidth=2+t;ctx.beginPath();ctx.arc(0,0,W*(1.05+pu*.06),0,6.283);ctx.stroke();
 if(t>=2){ctx.globalAlpha=on*.35;ctx.lineWidth=1.5;ctx.setLineDash([W*.25,W*.18]);ctx.beginPath();ctx.arc(0,0,W*1.3,a*.8,a*.8+6.283);ctx.stroke();ctx.setLineDash([])}ctx.restore();
 dot148(ctx,cx,by,W*(1.2+t*.15),c,on*(.14+t*.03));
 /* Umrandung des Körpers: zarter Schein (das ist bei „Schwach“ alles) */
 for(let k=0;k<3;k++)dot148(ctx,cx,A.y-u*.75+k*u*.75,u*(.95+pu*.08),c,on*(.13+(t?0:.07)+pu*.05));ctx.globalCompositeOperation='lighter';
 /* Flammenzungen: aussen hoch und kräftig, über der Figur niedrig und fast durchsichtig */
 for(let i=0;i<n;i++){const q=TG[Math.floor(i*22/n)],ax=Math.abs(q.x),fl=.82+.18*Math.sin(a*q.sp*1.7+q.ph*2),h=H*q.h*(.55+.75*ax)*fl,w=W*q.w*(.75+.3*ax),bx=cx+q.x*W*1.02,sx=Math.sin(a*q.sp+q.ph)*w*q.sw*2+q.x*w*.35,al=on*(.16+.3*ax)*(t>=3?1.1:1);
  const g=ctx.createLinearGradient(0,by,0,by-h);g.addColorStop(0,rgba148(c,.85));g.addColorStop(.45,rgba148(c,.45));g.addColorStop(1,rgba148(c,0));
  ctx.globalAlpha=al;ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(bx-w/2,by);ctx.bezierCurveTo(bx-w*.62,by-h*.38,bx+sx*.5-w*.2,by-h*.68,bx+sx,by-h);ctx.bezierCurveTo(bx+sx*.5+w*.3,by-h*.6,bx+w*.62,by-h*.32,bx+w/2,by);ctx.closePath();ctx.fill();
  if(t>=2&&!lite){const g2=ctx.createLinearGradient(0,by,0,by-h*.6);g2.addColorStop(0,'rgba(255,255,255,.7)');g2.addColorStop(1,'rgba(255,255,255,0)');ctx.globalAlpha=al*.45;ctx.fillStyle=g2;ctx.beginPath();ctx.moveTo(bx-w*.2,by);ctx.quadraticCurveTo(bx+sx*.4,by-h*.5,bx+sx*.7,by-h*.62);ctx.quadraticCurveTo(bx+sx*.4+w*.15,by-h*.35,bx+w*.2,by);ctx.closePath();ctx.fill()}}
 /* Wirbelnde Energiebögen */
 if(t>=3){ctx.lineCap='round';for(let k=0;k<(t>=4?3:2);k++){const ph=a*(1.6+k*.5)+k*2.1,yy=A.y-u*.5+k*u*.75+Math.sin(a*1.3+k)*u*.12,rx=W*(1.15+k*.08);ctx.save();ctx.translate(cx,yy);ctx.scale(1,.3);ctx.rotate(.15*(k%2?1:-1));ctx.globalAlpha=on*.5;ctx.strokeStyle=c;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(0,0,rx,ph,ph+1.9);ctx.stroke();ctx.globalAlpha=on*.7;ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,rx,ph+1.2,ph+1.9);ctx.stroke();ctx.restore()}}
 ctx.restore();
 /* Glut steigt auf */
 if(on>.5&&t>=1&&!lite&&V148.P.length<200){let m=dt*(2+t*2);m=Math.floor(m)+(Math.random()<m%1?1:0);for(let i=0;i<m;i++){const sd=Math.random()<.5?-1:1;burst148(cx+sd*W*(.5+Math.random()*.6),by-Math.random()*u*.5,{n:1,k:'g',a:.75,c:Math.random()<.3?'#ffffff':c,ang:-1.57,spread:.5,spd:u*(1.6+t*.4),r:u*.055,l:.9+t*.12,g:-u*.8})}}
 if(on>.5&&t>=4&&Math.random()<dt*1.2)ring148(cx,by,u*.4,W*2.2,c,.7,2,.28);return true}})}
/* Erklärung bei der Aura-Kontrolle */
{const o=vAura;vAura=function(){let h=o.apply(this,arguments);try{if(S.lvl>=10){const t=at163(),T=AT163[t],nx=AT163[t+1];
 h=h.replace(/<p>Aura-Druck \(passiv[\s\S]*?<\/p>/,`<p>Stufe: <b style="color:${T.c}">${T.n}</b> <span class="mut">(Intelligenz ${S.st.int}${nx?` · nächste Stufe ab ${nx.i}`:''})</span></p>
 <p class="mut" style="font-size:12px">Gezeigte Aura schadet pro Sekunde (in % der Gegner-HP):<br>Schwach/Normal: nur schwache Gegner 1%<br>Stark/Sehr stark: normale 5%, Bosse 2%<br>Ultimativ: normale 15%, Bosse 10%, Raid und Weltboss 5%</p>`)
 .replace('Schwächere Gegner zittern und greifen schwächer an, viel schwächere fliehen sofort in Panik.','Schwächere Gegner zittern und greifen schwächer an. Je nach Stufe verlieren Gegner jede Sekunde HP.')}}catch(e){}return h}}

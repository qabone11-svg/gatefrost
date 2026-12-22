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
/* Aussehen: Flammen-Aura um die eigene Figur, Farbe und Grösse nach Stufe */
function aura163(){const f0=F;add148({f(ctx,a,dt){if(F!==f0||!F)return false;if(!auraOn())return true;let A;try{A=P146('ayoW')}catch(e){return true}if(!A||!A.w)return true;
 const t=at163(),c=AT163[t].c,u=Math.max(A.w*.5,U148(A)*.62),pu=.5+.5*Math.sin(a*3);
 /* durchsichtig, damit die Figur gut sichtbar bleibt: zarter Schein, Flammen vor allem an den Seiten und über dem Kopf */
 dot148(ctx,A.x,A.y-u*.15,u*(1.7+t*.4),c,.10+t*.03+pu*.03);dot148(ctx,A.x,A.y+u*.95,u*(1.1+t*.35),c,.14+t*.03);
 if(t>=1&&V148.P.length<420){let n=dt*(14+t*t*9);n=Math.floor(n)+(Math.random()<n%1?1:0);for(let i=0;i<n;i++){const sd=Math.random()<.5?-1:1,ox=sd*u*(.45+Math.random()*(.35+t*.18));
  burst148(A.x+ox,A.y+u*(.9-Math.random()*.6),{n:1,k:'g',a:.42,c:Math.random()<.15?'#ffffff':c,ang:-1.57-sd*.18,spread:.5+t*.12,spd:u*(1.7+t*.6),r:u*(.12+t*.04),l:.7+t*.12,g:-u*1.5})}}
 if(t>=4&&Math.random()<dt*1.5)ring148(A.x,A.y+u*1.05,u*.4,u*2.4,c,.6,2,.35);return true}})}
/* Erklärung bei der Aura-Kontrolle */
{const o=vAura;vAura=function(){let h=o.apply(this,arguments);try{if(S.lvl>=10){const t=at163(),T=AT163[t],nx=AT163[t+1];
 h=h.replace(/<p>Aura-Druck \(passiv[\s\S]*?<\/p>/,`<p>Stufe: <b style="color:${T.c}">${T.n}</b> <span class="mut">(Intelligenz ${S.st.int}${nx?` · nächste Stufe ab ${nx.i}`:''})</span></p>
 <p class="mut" style="font-size:12px">Gezeigte Aura schadet pro Sekunde (in % der Gegner-HP):<br>Schwach/Normal: nur schwache Gegner 1%<br>Stark/Sehr stark: normale 5%, Bosse 2%<br>Ultimativ: normale 15%, Bosse 10%, Raid und Weltboss 5%</p>`)
 .replace('Schwächere Gegner zittern und greifen schwächer an, viel schwächere fliehen sofort in Panik.','Schwächere Gegner zittern und greifen schwächer an. Je nach Stufe verlieren Gegner jede Sekunde HP.')}}catch(e){}return h}}

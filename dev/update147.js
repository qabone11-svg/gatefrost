/* ===== Update 147: Neue Owner-Skills – die alten Owner-Skills fallen weg, Ayo bekommt 2 eigene Owner-Fähigkeiten bis Level 100 ===== */
/* ---------- 1) Seltenheit „Owner“: bis Level 100, stärker als Ultimativ ---------- */
MR146.push({k:'o',n:'Owner',c:'#ff4d6d',max:100,ev:[1,25,50,75,100],cd:4,m:12,xb:45,xa:5});
TN146.push(['Owner-Erwachen','Erste Evolution','Zweite Evolution','Dritte Evolution','Kaiserliche Evolution']);
const OW147=['ms_ow_klinge_kagame','ms_ow_eis_gatefrost'];
const OWRAW147=[
 ['ms_ow_klinge_kagame','schwert',4,'hit','dash:multi','kagame',40,['Klinge von Kagame','Kagames Klingensturm','Tausend Kaiserschnitte','Himmelsspalter von Kagame','Ewiger Kaiser von Kagame'],
  'Die Klinge des Anführers von Kagame: Ayo greift blitzschnell aus allen Richtungen an, goldene Schattenbilder seiner Gilde schlagen mit.',
  ['Vier goldene Schnitte, oft kritisch, durchdringt die Abwehr.','Sechs Schnitte, trifft alle Gegner.','Acht Schnitte, kann betäuben und heilt dich mit jedem Treffer.','Zehn Schnitte, immer kritisch, richtet schwache Gegner hin.','Zwölf Schnitte und ein goldener Klingenregen vom Himmel – nichts hält ihm stand.'],
  [{hits:4,critC:.35,pierce:.3,col:'#ffd166'},{hits:6,aoe:1},{hits:8,stunC:.3,steal:.1},{hits:10,crit:1,exec:.12},{hits:12,exec:.2,execM:.5,steal:.15,pierce:.5}]],
 ['ms_ow_eis_gatefrost','eis',4,'hit','sky','gatefrost',40,['Frosttor','Frosttor – Eissturm','Thron des Frosts','Weltenwinter','Gatefrost – Ewiger Winterkaiser'],
  'Hinter dem Gegner öffnet sich ein riesiges Tor aus Eis. Ein Froststurm bricht heraus, friert alles ein und lässt es zersplittern.',
  ['Zwei Frostwellen, trifft alle Gegner und friert sie ein.','Drei Wellen, Gegner werden langsamer und erleiden Frostschaden.','Vier Wellen, das ganze Kampffeld gefriert.','Fünf Wellen, durchdringt alles und schwächt die Gegner.','Sechs Wellen, friert 2 Runden ein – Ayo wird zum Winterkaiser mit Eiskrone, Eisflügeln und leuchtenden Augen.'],
  [{hits:2,aoe:1,stun:1,col:'#9fe8ff'},{hits:3,slow:2,dot:.04,dotN:3},{hits:4,fd:{d:10,dot:.05,slow:1}},{hits:5,pierce:.5,weak:1},
   {hits:6,stun:2,fd:{d:14,dot:.07,slow:1,weak:1},tf:{d:16,atk:.35,def:.3,elB:.5,crown:1,wings:'#dff8ff',eyes:'#9fe8ff',col:'#bff4ff'}}]]];
OWRAW147.forEach(([id,el,r,kind,pose,vis,mp,names,d,td,tiers])=>{if(MS146[id])return;const o={id,el,r,kind,pose,vis,mp,names,d,td,tiers,R:MR146[r],E:ME146[el],own:1};MS146[id]=o;MSL146.push(o);TOT146[id]=total146(id)});
const isOw147=id=>OW147.includes(id);
const PVPO147={ms_ow_klinge_kagame:{m:4.6,c:40,cd:4,x:100,e:'crit'},ms_ow_eis_gatefrost:{m:4.6,c:40,cd:4,x:100,e:'stun'}};
OW147.forEach(id=>{const X=MS146[id],c=cfg146(id,1),st=X.pose.startsWith('dash')?'dash':'cast';
 if(!SKM[id]){const k={id,n:X.names[0],lv:99997,mp:X.mp,b:.4,bl:.03,ms146:1,own147:1,d:X.d};SK.push(k);SKM[id]=k}
 SKX[id]=[c.m,c.cd,st];
 if(!X38M[id]){const q={id,n:X.names[0],c:c.col,mp:X.mp,m:c.m,cd:c.cd,st,fx:{},v:[POSEV146[X.pose]||'slash',X.E[0]],s:['zap',880,'sine'],hit:500,gap:110,ms146:1};X38.push(q);X38M[id]=q}
 ULT[id]=X.R.c;SKV31[id]=()=>{try{vis146(id)}catch(e){}};PVP10[id]=Object.assign({},PVPO147[id])});
/* ---------- 2) Alte Owner-Skills entfernen ---------- */
try{X86.length=0}catch(e){}
const OLD147=/^(g_|s_iaido$|onehit$)/;
function clean147(){if(!S||!S.sk)return false;let ch=false;for(const k in S.sk)if(OLD147.test(k)&&!MS146[k]){delete S.sk[k];ch=true}
 if(Array.isArray(S.lo)){const L=S.lo.filter(k=>!OLD147.test(k));if(L.length!==S.lo.length){S.lo=L;ch=true}}return ch}
/* ---------- 3) Spielstand: Owner-Skills nur für den Owner, mit eigenem Level und XP ---------- */
{const o=ms146;ms146=function(){const M=o.apply(this,arguments);if(!M||!S)return M;const own=isOwnerName()&&!M.o220;
 OW147.forEach(id=>{if(own){if(!(M.lv[id]>=1))M.lv[id]=1;M.lv[id]=Math.min(MS146[id].R.max,M.lv[id]|0);if(!(M.xp[id]>=0))M.xp[id]=0;if(!(M.tx[id]>=0))M.tx[id]=0;if(!(M.uses[id]>=0))M.uses[id]=0;if(S.sk&&S.sk[id]!==1)S.sk[id]=1}
  else if(S.sk&&S.sk[id])delete S.sk[id]});if(CAST147&&!M.eq.includes(CAST147))M.eq.push(CAST147);return M}}
let CAST147=null;
/* ab Update 220 hat der Owner diese beiden nicht mehr */
const own147=()=>S&&isOwnerName()&&!(S.ms146&&S.ms146.o220)?OW147:[];
const has147=(M,id)=>M&&(M.set.includes(id)||own147().includes(id)||(Array.isArray(M.gift)&&M.gift.includes(id)));
/* Skill-XP: gilt jetzt auch für die Owner-Skills */
gain146=function(id,xp){const M=ms146();if(!has147(M,id)||!(xp>0))return;const X=MS146[id],R=X.R;let l=M.lv[id]||1;if(l>=R.max)return;
 M.tx[id]=(M.tx[id]||0)+xp;M.xp[id]=(M.xp[id]||0)+xp;const t0=tier146(id,l),l0=l;
 while(l<R.max&&M.xp[id]>=need146(id,l)){M.xp[id]-=need146(id,l);l++}
 if(l>=R.max){M.xp[id]=0;M.tx[id]=TOT146[id]}M.lv[id]=l;
 if(l>l0){const t1=tier146(id,l);
  if(t1>t0)note146('ev','SKILL EVOLUTION!',`${X.names[t0]} → ${X.names[t1]}`,'Neue Fähigkeiten freigeschaltet! · '+TN146[X.r][t1],R.c);
  else note146('lv','SKILL LEVEL UP!',X.names[t1],`Level ${l0} → Level ${l}`,R.c);
  if(l>=R.max){if(X.r>=3)note146('mx','ABSOLUTE MASTERY ACHIEVED!',X.names[t1],`LEVEL ${R.max} / ${R.max}`,'#ffd166');else note146('mx','SKILL FULLY MASTERED!',X.names[t1],'MAX LEVEL REACHED','#ffd166')}
  try{if(F)drawActs()}catch(e){}}
 try{save()}catch(e){}};
/* Owner-Skills sind immer zusätzlich zu den 10 ausgerüsteten dabei (vorne, nah am Angriffsknopf) */
eqd146=function(){const M=ms146();return M?own147().concat(M.eq):[]};
/* ---------- 4) Kampf: einsetzen, danach Feld und Verwandlung (Winterkaiser) ---------- */
{const o=bAct;bAct=async function(x){
 if(!F||DZ||!isOw147(x))return o.apply(this,arguments);
 const M=ms146();if(!M||!own147().includes(x))return;
 CAST147=x;if(!M.eq.includes(x))M.eq.push(x);
 const c=cfg146(x),f0=F,u0=M.uses[x]||0;try{SKM[x].n=c.n}catch(e){}
 let r;try{r=await o.apply(this,arguments)}finally{CAST147=null;const M2=S&&S.ms146;if(M2&&Array.isArray(M2.eq)){const i=M2.eq.indexOf(x);if(i>=0)M2.eq.splice(i,1)}}
 try{if(F===f0&&(M.uses[x]||0)>u0&&F.eHp>0){
  if(c.fd){F.fd146=Object.assign({id:x,n:c.n,until:now146()+c.fd.d*1000,col:c.col},c.fd);if(c.fd.weak)F.weak38=Math.max(F.weak38||0,c.fd.weak*2);blog(`<b style="color:${c.col}">${escH(c.n)}</b>: Das Kampffeld gefriert für ${c.fd.d} Sekunden!`);fdStart146()}
  if(c.tf){F.tf146=Object.assign({id:x,n:'Winterkaiser',until:now146()+c.tf.d*1000,col:c.col},c.tf);blog(`<b style="color:${c.col}">Ayo wird zum Winterkaiser!</b> (${c.tf.d} Sekunden)`);tfStart146();try{const A=P146('ayoW');flashFx('rgba(220,248,255,.7)');ringFx(A.x,A.y,'#dff8ff',A.w*3.2,30);emit(A.x,A.y,{n:50,k:'shard',c:'#dff8ff',spd:5,r:3,g:-.04})}catch(e){}}
  btUpd()}}catch(e){}
 return r}}
/* ---------- 5) Eigene Animationen ---------- */
(function(){const st=document.createElement('style');st.textContent=`
@keyframes gate147{0%{transform:translate(-50%,-50%) scale(.1,.02);opacity:0}18%{transform:translate(-50%,-50%) scale(1,.08);opacity:1}38%{transform:translate(-50%,-50%) scale(1,1)}85%{opacity:1}100%{transform:translate(-50%,-50%) scale(1.06,1.04);opacity:0}}
@keyframes sig147{0%{transform:translate(-50%,-50%) rotate(0) scale(.3);opacity:0}25%{opacity:1}100%{transform:translate(-50%,-50%) rotate(200deg) scale(1.25);opacity:0}}
#acts button.ms146.ro{border-color:#ff4d6d!important;background:radial-gradient(circle at 50% 30%,rgba(255,209,102,.4),rgba(120,10,40,.9) 70%)!important;box-shadow:0 0 18px rgba(255,77,109,.85),0 0 8px rgba(255,209,102,.7),inset 0 0 12px rgba(255,209,102,.4)!important}
.mc146.ro{background:linear-gradient(165deg,rgba(110,14,44,.6),rgba(40,24,6,.55) 55%,rgba(14,10,28,.94))}
.mc146 .tg .o{color:#ffd166;border-color:rgba(255,209,102,.6)}
`;document.head.appendChild(st)})();
IMP146.kagame=520;IMP146.gatefrost=760;
function sigil147(P,c,s,ms){v31(`left:${P.x}px;top:${P.y}px;width:${P.w*s}px;height:${P.w*s}px;border-radius:50%;border:3px solid ${c};outline:2px dashed ${c};outline-offset:-14px;box-shadow:0 0 24px ${c},inset 0 0 24px ${c};animation:sig147 ${ms}ms ease-out both`,ms+40)}
{const o=vis146;vis146=function(id,c,support){const X=MS146[id];if(!X||!X.own)return o.apply(this,arguments);c=c||cfg146(id);
 const t=c.t,col=c.col,A=P146('ayoW'),T=P146(),h=c.hits||1,me=mine146();
 const mv=X.pose.startsWith('dash:')?X.pose.slice(5):null;
 if(mv&&me&&window.GF_MOVE){try{window.GF_CUTKEEP=false;window.GF_MOVE(mv,{n:Math.min(12,Math.max(1,h)),gap:Math.max(60,130-h*6)})}catch(e){}}
 ban146(c.n,X.R.c);
 if(X.vis==='kagame'){
  dark146('#3a2600',1500);sigil147(A,'#ffd166',2.2,900);
  setTimeout(()=>{clones146(T,'#ffd166',Math.min(8,3+t));cuts146(T,'#ffd166',h*2);cuts146(T,'#ffffff',h,120)},220);
  if(c.aoe)setTimeout(()=>{try{ringFx(T.x,T.y,'#ffd166',T.w*3.4,28)}catch(e){}},420);
  if(t>=4)sky146(T,{k:'ray',n:5,c:'#ffd166',s:14,gap:70,sp:1.3});
  setTimeout(()=>{boom146(T,'#ffd166',3+Math.min(2,t));try{flashFx('rgba(255,209,102,.45)')}catch(e){}},460)}
 else if(X.vis==='gatefrost'){
  dark146('#0a2a44',1700);v31(`inset:0;background:radial-gradient(circle at 62% 45%,rgba(220,250,255,.35),rgba(120,200,255,.12) 45%,transparent 70%);animation:fd146 1.6s ease-out both`,1640);
  const G={x:T.x+T.w*.35,y:T.y-T.w*.15},gw=T.w*1.5*(1+t*.08),gh=T.w*2.3*(1+t*.08);
  v31(`left:${G.x}px;top:${G.y}px;width:${gw}px;height:${gh}px;border-radius:46% 46% 40% 40%;border:4px solid #e8fbff;background:radial-gradient(ellipse at 50% 45%,rgba(255,255,255,.75),rgba(140,215,255,.45) 40%,rgba(10,40,80,.55) 70%);box-shadow:0 0 34px #9fe8ff,0 0 70px #5fc8ff,inset 0 0 40px #bff4ff;animation:gate147 1500ms ease-out both`,1540);
  for(let w=0;w<Math.min(6,h);w++)for(let i=0;i<3;i++)setTimeout(()=>proj146({a:{x:G.x+rr146(-.3,.3)*gw,y:G.y+rr146(-.3,.3)*gh},b:{x:T.x+rr146(-.4,.4)*T.w,y:T.y+rr146(-.35,.35)*T.w},c:'#dff8ff',k:'arrow',s:18+t*2,d:260}),300+w*70+i*25);
  setTimeout(()=>cage146(T,'#bff4ff',1100),560);
  setTimeout(()=>{try{flashFx('rgba(235,250,255,.75)')}catch(e){}boom146(T,'#ffffff',3+Math.min(2,t),'shard');if(c.aoe)try{ringFx(T.x,T.y,'#9fe8ff',T.w*3.6,30)}catch(e){}},720)}
 setTimeout(()=>{try{shake()}catch(e){}},IMP146[X.vis]||600);
 return new Promise(r=>setTimeout(r,IMP146[X.vis]||500))}}
OW147.forEach(id=>{VFX[id]=async()=>{await wait(Math.max(200,(IMP146[MS146[id].vis]||450)-60));return false}});
/* ---------- 6) Skill-Menü: Owner-Bereich mit den 2 neuen Fähigkeiten ---------- */
function card147(id){let h=card146(id);h=h.replace('class="mc146 ','class="mc146 ro ').replace('<span class="r">Owner</span>','<span class="r">👑 Owner</span><span class="o">immer dabei</span>');
 return h.replace(/<div class="bt">[\s\S]*?<\/div><\/div>$/,`<div class="bt"><button data-a="ms146d:${id}">Details</button></div></div>`)}
vSkills=function(){const h=vMS146(),O=own147();if(!O.length)return h;
 return h+`<div class="card" style="border-color:#ff4d6d;box-shadow:0 0 22px rgba(255,77,109,.25)"><h3 style="margin:0 0 4px;color:#ffd166">👑 Owner-Skills</h3>
 <p class="mut" style="margin:0">Nur du hast diese 2 Fähigkeiten. Sie sind im Kampf immer zusätzlich dabei, steigen bis Level 100 und sind stärker als jede ultimative Fähigkeit.</p>${O.map(card147).join('')}</div>`};
{const o=det146;det146=function(id){o.apply(this,arguments);if(!isOw147(id))return;const d=document.querySelector('.md146');if(!d)return;const b=d.querySelector(`[data-a="ms146e:${id}"]`);
 if(b){b.removeAttribute('data-a');b.className='';b.disabled=true;b.textContent='👑 Immer ausgerüstet'}}}
{const o=act;act=function(a,x,y){if(a==='ms146e'&&isOw147(x)){toast('Owner-Skills sind immer ausgerüstet');return}return o(a,x,y)}}
/* ---------- 7) Beim Anzeigen: alte Owner-Skills weg, neue sicherstellen ---------- */
{const o=render;render=function(){try{if(S&&S.intro){if(clean147())try{save()}catch(e){}ms146()}}catch(e){}return o.apply(this,arguments)}}
/* ---------- 8) Arena: Spielerliste – wer ist online, wer nicht ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.pl147{margin-top:10px;border-radius:14px;background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.08);overflow:hidden}
.pl147 .hd{display:flex;justify-content:space-between;align-items:center;padding:9px 12px;font-weight:800;background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.07)}
.pl147 .hd .c{font-size:12.5px;color:#9fb6d6}.pl147 .hd .c b{color:#5dffa0}
.pl147 .ls{max-height:min(52vh,420px);overflow:auto}
.pl147 .r{display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid rgba(255,255,255,.05)}
.pl147 .r:last-child{border-bottom:0}.pl147 .r.off{opacity:.62}
.pl147 .dt{width:11px;height:11px;border-radius:50%;flex:0 0 11px;background:#5b6478}
.pl147 .r.on .dt{background:#3dff8a;box-shadow:0 0 0 0 rgba(61,255,138,.7);animation:pl147p 1.8s infinite}
@keyframes pl147p{0%{box-shadow:0 0 0 0 rgba(61,255,138,.6)}70%{box-shadow:0 0 0 7px rgba(61,255,138,0)}100%{box-shadow:0 0 0 0 rgba(61,255,138,0)}}
.pl147 .nm{flex:1;min-width:0}.pl147 .nm b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pl147 .nm small{display:block;font-size:12px;color:#9fb6d6}
.pl147 .r.on .nm small .s{color:#5dffa0;font-weight:800}
.pl147 button{min-height:34px;padding:0 12px;font-size:13px;flex:0 0 auto}
.pl147 .sec{padding:6px 12px;font-size:11.5px;font-weight:900;letter-spacing:.08em;color:#9fb6d6;background:rgba(255,255,255,.03)}
`;document.head.appendChild(st)})();
const ago147=t=>{if(!t)return 'noch nie online';const m=Math.floor((Date.now()-t)/60000);if(m<60)return `zuletzt online vor ${Math.max(1,m)} Min.`;const h=Math.floor(m/60);if(h<24)return `zuletzt online vor ${h} Std.`;const d=Math.floor(h/24);return d===1?'zuletzt online gestern':`zuletzt online vor ${d} Tagen`};
vArenaIn=function(){if(!dzOk())return `<p class="mut">Erstelle zuerst im Tab „${PN()}“ ein Online-Konto (Name + PIN), dann kannst du Duelle spielen.</p>`;
 const out=DZROWS.find(r=>r.status==='invited'&&dzSide(r)==='a');
 if(out)return `<p>Warte auf <b>${dzN(out.b)}</b> … <span class="mut">(läuft nach 2 Min. ab)</span></p><div class="btns"><button data-a="dzdec:${out.id}">Einladung zurückziehen</button></div>`;
 if(!PLIST)return '<p class="mut">Spielerliste wird geladen …</p>';
 const now=Date.now(),L=PLIST.filter(p=>dzLow(p.n)!==dzLow(S.name)),isOn=p=>now-(p.t||0)<5*60e3,on=L.filter(isOn).sort((a,b)=>String(a.n).localeCompare(String(b.n))),off=L.filter(p=>!isOn(p)).sort((a,b)=>(b.t||0)-(a.t||0));
 const rk=p=>escH(typeof p.r==='number'&&RANKS[p.r]?RANKS[p.r].n:(p.r||'E'));
 const row=(p,o)=>`<div class="r ${o?'on':'off'}"><i class="dt"></i><div class="nm"><b>${dzN(p.n)}</b><small>${o?'<span class="s">online</span>':ago147(p.t)} · Lv ${+p.l||1} · Rang ${rk(p)}</small></div>${o?`<button class="pri" data-a="dzinv:${encodeURIComponent(p.n)}">Herausfordern</button>`:''}</div>`;
 return `${on.length?'':'<p class="mut" style="margin:4px 0 0">Gerade ist niemand online. Schick deinem Gegner den Link und sag ihm, er soll das Spiel öffnen.</p>'}
 <div class="pl147"><div class="hd"><span>👥 Spieler</span><span class="c"><b>● ${on.length} online</b> · ${off.length} offline</span></div><div class="ls">
 ${on.length?`<div class="sec">ONLINE</div>${on.map(p=>row(p,1)).join('')}`:''}${off.length?`<div class="sec">OFFLINE</div>${off.map(p=>row(p,0)).join('')}`:''}</div></div>`};

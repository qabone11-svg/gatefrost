
/* ===== Update 208: Bosse mit eigenen Angriffen =====
   Fünf Angriffe, die sich verschieden anfühlen. Jeder Boss (auch die Gegner in Elite- und SSS-Gates) hat zwei davon (immer dieselben, nach seinem Namen), ab Phase 2 einen dritten.
   Beim 1., 4., 7. … Zug des Bosses kommt einer statt eines normalen Schlags. Ein Spezialangriff lässt immer mindestens 1 HP übrig. */
const BA208={
 zone:{ic:'🔴',n:'Bodenschlag',t:'AUSWEICHEN! Abwehr hilft hier nur halb',c:'#ff3b4e',b:'dg140'},
 strahl:{ic:'💠',n:'Vernichtungsstrahl',t:'ABWEHR HALTEN! Ausweichen hilft nicht',c:'#7fd4ff',b:'ba:def'},
 panzer:{ic:'🛡️',n:'Runenpanzer',t:'Nur ein SKILL zerbricht ihn!',c:'#c79bff',b:'sk'},
 zorn:{ic:'🔥',n:'Zerstörung lädt auf',t:'UNTERBRICH IHN! Greif an, so schnell du kannst',c:'#ff9a3d',b:'atk'},
 gift:{ic:'☠️',n:'Giftnebel',t:'AUSWEICHEN, um aus dem Nebel zu springen!',c:'#8dff5a',b:'dg140'}};
(function(){const st=document.createElement('style');st.textContent=`
#bz208{position:absolute;left:50%;top:17%;transform:translateX(-50%);z-index:8;pointer-events:none;text-align:center;padding:7px 15px 9px;border-radius:13px;background:rgba(6,10,22,.82);border:2px solid var(--c);box-shadow:0 0 20px var(--c);white-space:nowrap;font:800 13px/1.3 system-ui,sans-serif;color:#fff}
#bz208 b{display:block;font-size:16px;color:var(--c)}#bz208 u{display:block;height:6px;border-radius:4px;margin-top:6px;background:rgba(255,255,255,.15);overflow:hidden}#bz208 u i{display:block;height:100%;background:var(--c)}
#arena:has(#bz208.lo) .warn140 b{top:36%}
#bt:not(.ls141) #bz208{top:8%;font-size:12px;white-space:normal;width:78%}
.gz208{position:absolute;transform:translate(-50%,-50%);border-radius:50%;border:4px solid var(--c);box-shadow:0 0 24px var(--c),inset 0 0 24px var(--c);pointer-events:none;z-index:3;overflow:hidden}
.gz208 i{position:absolute;inset:0;border-radius:50%;background:var(--c);opacity:.55;transform:scale(0)}
.pz208{position:absolute;transform:translate(-50%,-50%);pointer-events:none;z-index:4;border-radius:50%;border:3px solid #c79bff;background:repeating-conic-gradient(from 0deg,rgba(199,155,255,.30) 0 28deg,rgba(199,155,255,.06) 28deg 30deg),radial-gradient(circle,transparent 45%,rgba(160,100,255,.45));box-shadow:0 0 26px #a45cff,inset 0 0 26px #a45cff;animation:pz208 1.1s ease-in-out infinite alternate}
@keyframes pz208{from{opacity:.7}to{opacity:1}}
#acts button.wn208{animation:wn205 .3s ease-in-out infinite alternate!important}`;document.head.appendChild(st)})();
const ba208=f=>{if(!f.b208){let h=7;for(const c of String(f.mon||''))h=(h*31+c.charCodeAt(0))>>>0;const K=Object.keys(BA208),a=h%5,b=(a+1+(h>>>4)%4)%5;let c=0;while(c===a||c===b)c++;f.b208={L:[K[a],K[b],K[c]],n:0,k:0,on:null}}return f.b208};
const off208=()=>{['bz208','gz208','pz208'].forEach(i=>{const e=$(i);if(e)e.remove()})};
function say208(k,fr,tx){const ar=$('arena'),B=BA208[k];if(!ar||!B)return;let e=$('bz208');if(!e||!e.isConnected){e=document.createElement('div');e.id='bz208';e.innerHTML='<b></b><span></span><u><i></i></u>';ar.appendChild(e)}
 e.classList.toggle('lo',!!(F&&F.b208&&F.b208.on));e.style.setProperty('--c',B.c);const h=B.ic+' '+B.n;if(e.firstChild.textContent!==h)e.firstChild.textContent=h;const t=tx||B.t;if(e.children[1].textContent!==t)e.children[1].textContent=t;e.querySelector('i').style.width=Math.max(0,Math.min(100,fr*100))+'%'}
/* Schaden: wie ein normaler Schlag des Bosses mal m. held: 'halb' = Abwehr halbiert, 'ganz' = Abwehr fängt ihn ab (bei einem stärkeren Boss kommt ein Rest durch) */
function hit208(m,held,txt){if(!F)return 0;const f=F,h=f.hold,df=f.def;f.hold=false;f.def=false;let d=0;try{d=Math.round(eDmg()*m)}finally{f.hold=h;f.def=df}
 if(f.hcap)d=Math.min(d,Math.round(maxHp()*f.hcap*1.75));d=Math.min(d,Math.round(maxHp()*.6));if(h&&held==='halb')d=Math.round(d*.5);if(h&&held==='ganz')d=power()>=f.rec?0:Math.round(d*.25);
 const A=rel('ayoW');if(d<=0){pop('GEBLOCKT','ayo','miss');ringFx(A.x,A.y,'#a68bff',A.w*1.4,22);try{sfx('shield')}catch(e){}blog(`${txt} – <b style="color:#a68bff">abgewehrt!</b>`);return 0}
 d=Math.min(d,Math.max(0,S.hp-1));S.hp=Math.max(1,S.hp-d);pop('-'+fmt(d),'ayo','hurt');cls('ayoW','hurt');hitLight('ayoW','#ff3b4e');shake();try{sfx('hit')}catch(e){}blog(`${txt}: <b style="color:var(--red)">${fmt(d)}</b> Schaden`);btUpd();return d}
const dodged208=()=>{if(!F||!F.dodge)return false;F.dodge=false;const a=rel('ayoW');pop('AUSGEWICHEN','ayo','miss');emit(a.x,a.y,{n:14,k:'smoke',c:'#dff6ff',spd:1,r:7,g:-.02});try{cnt89('dodge')}catch(e){}return true};
/* Warnen und warten; false = der Kampf ist inzwischen vorbei */
async function tele208(f,k,T,draw){const t0=performance.now();try{sfx('tele')}catch(e){}f.w208=k;for(;;){const p=(performance.now()-t0)/T;if(F!==f||f.eHp<=0){off208();return false}if(p>=1)break;say208(k,1-p);draw&&draw(p);await wait(50)}f.w208=null;const e=$('bz208');e&&e.remove();return true}
async function zone208(f,T){let g=null;const ok=await tele208(f,'zone',T,p=>{const fx=$('fx'),a=rel('ayoW');if(!g&&fx){g=document.createElement('div');g.id='gz208';g.className='gz208';g.style.setProperty('--c','#ff3b4e');g.innerHTML='<i></i>';fx.appendChild(g)}if(!g)return;if(!f.gx208){f.gx208=1;g.style.left=a.x+'px';g.style.top=(a.y+a.w*.72)+'px';g.style.width=a.w*2.3+'px';g.style.height=a.w*.72+'px'}g.firstChild.style.transform=`scale(${p.toFixed(3)})`});
 f.gx208=0;const G=g&&{x:parseFloat(g.style.left),y:parseFloat(g.style.top),w:parseFloat(g.style.width)};if(g)g.remove();if(!ok)return false;
 if(G){ring148(G.x,G.y,G.w*.1,G.w*.75,'#ff3b4e',.5,11,.35);ring148(G.x,G.y,G.w*.1,G.w*.5,'#ffd166',.38,8,.35);burst148(G.x,G.y,{n:26,c:'#ff6a3d',spd:G.w*1.5,ang:-1.57,spread:1.7,l:.7,g:G.w*2.4});emit(G.x,G.y,{n:22,k:'smoke',c:'#6a4a44',spd:3,r:9,g:-.02});try{sfx('thud')}catch(e){}}
 if(!dodged208())hit208(1.5,'halb','Bodenschlag');else shake();await wait(350);return F===f}
async function strahl208(f){const ok=await tele208(f,'strahl',1500,()=>{const e=rel('foeW'),n=performance.now();if(n-(f.p208||0)<110)return;f.p208=n;emit(e.l+e.w*.1,e.y,{n:7,k:'flame',c:'#7fd4ff',spd:2,r:8,g:-.02});ring148(e.l+e.w*.1,e.y,e.w*.7,e.w*.06,'#bfeaff',.4,4,1)});if(!ok)return false;
 const e=rel('foeW'),a=rel('ayoW'),x0=e.l+e.w*.1,y0=e.y,hi=!!(BH225.me&&f.dodge),x1=hi?x0-a.w*4:f.hold?a.r+6:a.x,y1=a.y,w=Math.max(16,a.w*.36),an=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);
 D178(.62,(c,s,p)=>{const k=Math.min(1,s/.07),h=w*(p<.7?1:Math.max(0,(1-p)/.3))*(1+.12*Math.sin(s*70));c.save();c.translate(x0,y0);c.rotate(an);LI178(c);const g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,'rgba(60,150,255,0)');g.addColorStop(.3,'rgba(90,190,255,.8)');g.addColorStop(.5,'#ffffff');g.addColorStop(.7,'rgba(90,190,255,.8)');g.addColorStop(1,'rgba(60,150,255,0)');c.fillStyle=g;c.fillRect(0,-h,L*k,h*2);c.restore()});
 try{sfx('skill')}catch(z){}shake();await wait(90);if(F!==f)return false;if(f.dodge&&BH225.me){dodged208();blog('<b style="color:#b48cff">Der Strahl geht ins Leere, du stehst hinter ihm!</b>');await wait(600);return F===f}if(f.dodge){f.dodge=false;blog('Dem Strahl kann man nicht ausweichen!')}burst148(x1,y1,{n:26,c:'#9fe0ff',spd:a.w*3,ang:0,spread:2.6,l:.5});hit208(1.5,'ganz','Vernichtungsstrahl');await wait(600);return F===f}
function end208(f){const Z=f.b208;if(Z)Z.on=null;off208()}
/* Zustände, die neben dem normalen Kampf laufen: Panzer, Aufladen, Giftnebel */
function start208(f,k){const Z=f.b208,n=performance.now();Z.on=k;Z.t0=n;Z.T=k==='panzer'?12000:k==='zorn'?7500:8000;Z.end=n+Z.T;Z.c=0;Z.nx=n+1000;try{sfx('alarm')}catch(e){}
 if(k==='panzer'){S.mp=Math.min(maxMp(),S.mp+Math.round(maxMp()*.25));blog(`<b style="color:#c79bff">${escH(f.mon)} hüllt sich in einen Runenpanzer!</b> Normale Angriffe prallen fast ganz ab. Du bekommst 25 % MP.`)}
 if(k==='zorn')blog(`<b style="color:#ff9a3d">${escH(f.mon)} sammelt Kraft für einen vernichtenden Schlag!</b> 3 Treffer unterbrechen ihn, ein Skill zählt doppelt.`);
 if(k==='gift')blog(`<b style="color:#8dff5a">${escH(f.mon)} hüllt dich in Giftnebel!</b>`);btUpd()}
function brk208(f){const e=rel('foeW');end208(f);f.stun=Math.max(f.stun||0,1);pop('PANZER ZERBROCHEN','foe','crit');emit(e.x,e.y,{n:44,k:'shard',c:'#c79bff',spd:7,r:4,jx:e.w*.4,jy:e.w*.4});ring148(e.x,e.y,e.w*.3,e.w*1.5,'#c79bff',.5,9,1);shake();try{sfx('clang')}catch(z){}blog(`<b style="color:#c79bff">Der Runenpanzer zerspringt!</b> ${escH(f.mon)} ist betäubt.`)}
function stop208(f){const e=rel('foeW');end208(f);f.stun=Math.max(f.stun||0,2);const d=Math.max(0,Math.min(Math.round(f.eMax*.05),Math.floor(f.eHp-1)));f.eHp-=d;pop('UNTERBROCHEN! '+fmt(d),'foe','crit');ring148(e.x,e.y,e.w*.3,e.w*1.7,'#ffd166',.5,10,1);burst148(e.x,e.y,{n:34,c:'#ffb347',spd:e.w*2.4,l:.7});shake();try{sfx('crit')}catch(z){}blog(`<b style="color:#ffd166">Unterbrochen!</b> ${escH(f.mon)} taumelt und kann kurz nicht angreifen.`);btUpd()}
setInterval(()=>{try{const f=F,Z=f&&f.b208;if(!f||DZ){if($('bz208')||$('pz208')||$('gz208'))off208();return}if(!Z)return;const n=performance.now(),k=Z.on||f.w208,B=k&&BA208[k];
 document.querySelectorAll('#acts button').forEach(b=>{const a=b.dataset.a||'',on=!!B&&!b.disabled&&(B.b==='sk'?!!b.dataset.sk||/^ba:(ms_|p91_|x)/.test(a):B.b==='atk'?a==='ba:atk'||!!b.dataset.sk:a===B.b);if(b.classList.contains('wn208')!==on)b.classList.toggle('wn208',on)});
 if(!Z.on)return;if(f.eHp<=0||S.hp<=1&&f.busy&&!f.ebusy&&S.hp<=0){end208(f);return}
 const e=rel('foeW'),a=rel('ayoW'),left=(Z.end-n)/Z.T;
 if(document.hidden){Z.end+=100;Z.nx+=100;return}
 if(Z.on==='panzer'){say208('panzer',left);let s=$('pz208');if(!s){s=document.createElement('div');s.id='pz208';s.className='pz208';$('fx')&&$('fx').appendChild(s)}const d=Math.max(90,e.w*1.35);s.style.left=e.x+'px';s.style.top=e.y+'px';s.style.width=s.style.height=d+'px'}
 else if(Z.on==='zorn'){say208('zorn',left,`UNTERBRICH IHN! Treffer ${Math.min(3,Z.c)}/3`);if(n-(Z.p||0)>160){Z.p=n;emit(e.x,e.y+e.w*.3,{n:6,k:'flame',c:'#ff9a3d',spd:2.5,r:9,g:-.1,ang:-1.57,spread:1.6,jx:e.w*.6});ring148(e.x,e.y,e.w*1.5,e.w*.2,'#ff9a3d',.5,4,1)}if(Z.c>=3&&!f.ebusy){stop208(f);return}}
 else if(Z.on==='gift'){say208('gift',left);if(n-(Z.p||0)>130){Z.p=n;emit(a.x,a.y+a.w*.3,{n:5,k:'smoke',c:'#7cff4a',spd:1.1,r:13,g:-.02,jx:a.w,jy:a.w*.5})}
  if(n>=Z.nx){Z.nx=n+1000;const h=f.hold,df=f.def;f.hold=f.def=false;let d=0;try{d=Math.round(eDmg()*.22)}finally{f.hold=h;f.def=df}d=Math.min(d,Math.round(maxHp()*.08),Math.max(0,S.hp-1));if(d>0){S.hp-=d;pop('-'+fmt(d),'ayo','shd');btUpd()}}}
 if(n>=Z.end){const q=Z.on;if(q==='gift'){end208(f);return}if(f.busy||f.ebusy)return;end208(f);
  if(q==='panzer'){const hl=Math.round(Math.min(f.eMax*.08,f.eMax-f.eHp));f.eHp+=hl;pop('+'+fmt(hl),'foe','heal');ring148(e.x,e.y,e.w*.3,e.w*3,'#c79bff',.6,12,1);hit208(1.4,'halb','Der Runenpanzer explodiert')}
  else{ring148(e.x,e.y,e.w*.2,e.w*4,'#ff9a3d',.6,14,1);screen148('#ff9a3d',.5,.45);hit208(2.1,'halb','Vernichtender Schlag')}btUpd()}}catch(e){}},100);
/* Der Boss setzt seinen Angriff statt eines normalen Schlags ein */
{const o=foeTurn;foeTurn=async function(){const f=F;if(!f||DZ||!RT57||!(f.boss||f.cap<=.2)||TR191||S.lvl<5||f.eHp<=0||f.stun>0||f.charge||(typeof as87act==='function'&&as87act()))return o.apply(this,arguments);
 const Z=ba208(f);if(Z.on==='zorn')return nextTurn();if(Z.on)return o.apply(this,arguments);Z.n++;if(Z.n%3!==1)return o.apply(this,arguments);
 const k=Z.L[Z.k++%(f.ph89?3:2)];f.turn++;for(const q in f.cd)if(f.cd[q]>0)f.cd[q]--;
 try{if(k==='zone'){if(await zone208(f,1500)&&f.ph89&&f.eHp>0)await zone208(f,2500)}else if(k==='strahl')await strahl208(f);else start208(f,k)}catch(e){console.warn('b208',e);end208(f)}
 f.w208=null;if(F===f){if(f.eHp<=0)return after();return nextTurn()}}}
/* Panzer: Skills zerbrechen ihn, normale Angriffe prallen ab. Aufladen: Treffer zählen. */
{const o=bAct;bAct=async function(x){const f=F,Z=f&&f.b208,no=['atk','def','pot','flee','aura','aurad','as87'],sk=!no.includes(x);if(!Z||!Z.on||DZ||f.busy||f.ebusy||f.hold||f.pstun>Date.now())return o.apply(this,arguments);
 const m0=S.mp,h0=f.eHp,hit=x==='atk'||sk;if(Z.on==='panzer'&&sk&&SKM[x]&&S.mp>=SKM[x].mp&&!(f.cd[x]>0))brk208(f);const r=await o.apply(this,arguments);if(F===f&&Z.on==='zorn'&&hit&&f.eHp<h0)Z.c+=sk&&S.mp<m0?2:1;return r}}
{const o=pDmg;pDmg=function(){const r=o.apply(this,arguments);try{if(F&&!DZ&&F.b208&&F.b208.on==='panzer')return[Math.max(1,Math.round(r[0]*.15)),r[1]]}catch(e){}return r}}
{const o=dodge89;dodge89=function(){const f=F,c=f&&f.dgCd89,r=o.apply(this,arguments);try{if(F&&F===f&&f.dgCd89!==c&&f.b208&&f.b208.on==='gift'){end208(f);blog('<b style="color:#8dff5a">Du springst aus dem Giftnebel!</b>')}}catch(e){}return r}}
{const o=endF;endF=function(){off208();return o.apply(this,arguments)}}

/* ===== Update 209: Ayo auf Level 260, die weggenommenen Level werden zu Statuspunkten (nur Owner, einmalig) ===== */
function lvl209(){if(!S||!S.intro||S.lv208||!isOwnerName()||F||DZ||!dzOk()||!PULL78.done)return;const L=+S.lvl||1;if(L<=260){S.lv208={n:0};save();return}
 let p=0;for(let l=261;l<=L;l++)p+=spPer(l);S.lv208={n:L-260,sp:S.sp,xp:S.xp,at:Date.now()};S.lvl=260;S.xp=0;S.sp=(+S.sp||0)+p;forceBest=true;save();try{backup();sbAt=0;sbSync(true)}catch(e){}render();
 sys('👑 LEVEL UMGEWANDELT',`<p style="text-align:center">Level <b>${L}</b> → <b style="color:var(--gold)">260</b></p><p style="text-align:center">${L-260} Level wurden zu<br><b style="font-size:24px;color:var(--gold)">+${p.toLocaleString('de-CH')} Statuspunkten</b></p><p class="mut" style="text-align:center">Verteile sie unter Held → Status.</p>`,null,'lvl')}
setInterval(()=>{try{lvl209()}catch(e){}},3000);

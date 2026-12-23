
/* ===== Update 191: Einstieg für neue Spieler =====
   Nach der Charakter-Erstellung geht es sofort in einen Übungskampf: angreifen, Skill, Abwehr, ausweichen – und am Ende erwacht der eigene göttliche Skill.
   Willkommens-Fenster, Rundgang und Update-Hinweise entfallen für Neue. Verlieren kann man nicht. */
let TR191=null,GN191='';
const TS191=[{t:'Tippe auf <b>⚔️ Angriff</b>!',q:'[data-a="ba:atk"]',n:2},{t:'Stark! Jetzt ein <b>Skill</b>.',q:'.skb',n:1},{t:'Der Golem schlägt zu! <b>Halte 🛡️ Abwehr gedrückt</b>.',q1:'[data-a="ba:def"]',n:1,foe:1},{t:'Und jetzt <b>💨 Ausweichen</b>, sobald er angreift!',q1:'[data-a="dg140"]',n:1,foe:1},{t:'',n:1}];
(function(){const st=document.createElement('style');st.textContent=`#tr191{position:absolute;left:50%;top:62px;transform:translateX(-50%);z-index:9;width:min(88%,430px);padding:10px 14px;border-radius:16px;text-align:center;font-size:17px;line-height:1.35;color:#f3f8ff;background:rgba(8,18,40,.93);border:2px solid #7fe6ff;box-shadow:0 0 24px rgba(127,230,255,.45)}#tr191.g{border-color:#ffd166;box-shadow:0 0 30px rgba(255,209,102,.6)}
#tr191 .p{display:flex;gap:5px;justify-content:center;margin-top:7px;align-items:center}#tr191 .p i{width:22px;height:5px;border-radius:3px;background:rgba(255,255,255,.2)}#tr191 .p i.on{background:#7fe6ff}#tr191 .p button{margin:0 0 0 10px;min-height:28px;padding:0 10px;font-size:12px;opacity:.75}
@keyframes hl191{50%{box-shadow:0 0 0 9px rgba(127,230,255,.35),0 0 26px #7fe6ff}}.hl191{animation:hl191 .8s ease-in-out infinite!important;outline:3px solid #7fe6ff!important;opacity:1!important}`;document.head.appendChild(st)})();
/* Popup des göttlichen Skills erst nach dem Übungskampf zeigen */
{const o=neu184;neu184=function(id){if(TR191){GN191=id;return}return o.apply(this,arguments)}}
{const o=obFinish;obFinish=async function(){const neu=OB&&!OB.edit&&!(S&&S.intro);if(neu){try{localStorage.setItem('gfAnn','sss-info-1')}catch(e){}S.ogGift=true;S.ann89=1;S.ann91=1;S.msg146=2;S.tut89=99}const r=await o.apply(this,arguments);
 if(neu&&S&&S.intro&&S.name){try{localStorage.setItem(tutKey50(),'1')}catch(e){}MQ=[];CURM=null;open=false;$('ov').hidden=true;TR191={pre:1};try{await Promise.race([(async()=>{if(!S.sbOk)await sbSync(true);await gott184()})(),wait(3500)])}catch(e){}train191()}return r}}
function train191(){const p0=S.protLeft;S.tab='gates';S.hp=maxHp();S.mp=maxMp();TR191={s:0,c:0,p0,fa:0};
 const ok=battle({title:'Dein erster Kampf',mon:'Kristallgolem',col:'#8ac8ff',rec:Math.max(30,Math.round(power()*.6)),fat:0,hpMul:4,cap:.14,noFlee:true,lines:['Das System testet dich.','Ein Kristallgolem stellt sich dir in den Weg!'],
  win(){const g=2000;S.res.gold+=g;S.res.mana+=60;addL(`<b>Geschafft!</b> +${fmt(g)} Gold · +60 Mana`,'color:var(--ok)');$('mf').innerHTML='<button class="pri" data-a="close">Weiter</button>';ende191()},onLose(){ende191()}});
 if(!ok){TR191=null;return}}
function ende191(){const t=TR191;TR191=null;if(!t)return;S.protLeft=(t.p0||5)+1;S.hp=maxHp();S.mp=maxMp();S.fat=0;S.tut89=2;const n=S.name;try{const b=$('tr191');if(b)b.remove()}catch(e){}
 setTimeout(()=>{try{if(GN191){const id=GN191;GN191='';neu184(id)}
  sys('Willkommen, '+n+'!',`<p style="text-align:center;font-size:17px">Du bist bereit, Hunter. ⚔️</p><p style="text-align:center">Dein Backup-Code: Name <b class="done">${escH(n)}</b> + deine PIN.<br><span class="mut">Merk dir beides! Damit lädst du deinen Spielstand auf jedem Handy.</span></p><p style="text-align:center">Als Nächstes: Betritt das <b style="color:#4aa8ff">Blaue Gate</b>.</p>`,[['Los geht’s!','tr191go']],'lvl');save()}catch(e){}},60)}
{const o=act;act=function(a,x,y){if(a==='tr191go'){nextM();S.tab='gates';render();try{scrollTo(0,0)}catch(e){}return}if(a==='tr191x'){if(TR191&&F){TR191.s=9;F.eHp=0;after()}return}return o(a,x,y)}}
const nx191=()=>{const t=TR191;t.s++;t.c=0;t.fa=0;try{sfx('coin')}catch(e){}if(F&&TS191[t.s]&&TS191[t.s].foe){clearTimeout(F.rtT);rtSched57(1500)}
 if(t.s===4){const my=S.gp184?'ms_gp_'+S.gp184:null;if(my&&MS146[my]){const M=ms146();if(!M.eq.includes(my))M.eq=[my].concat(M.eq).slice(0,SLOT146);t.my=my;F.cd={};S.mp=maxMp();try{sfx('evo');waveFx()}catch(e){}}if(!F.busy)drawActs()}};
{const o=bAct;bAct=function(x){const t=TR191,go=t&&t.s!=null&&F&&!F.busy;if(go&&x!=='pot'&&x!=='def'&&x!=='flee'){if(t.s===0&&x==='atk')t.c++;else if(t.s===1&&MS146[x])t.c++;else if(t.s===4&&(t.my?x===t.my:1)){F.eHp=Math.max(1,Math.min(F.eHp,F.eMax*.02));t.s=5}}return o.apply(this,arguments)}}
{const o=foeTurn;foeTurn=async function(){const t=TR191,s=t&&t.s,f0=F;const r=await o.apply(this,arguments);if(t&&TR191===t&&F===f0&&F&&t.s===s){if(s===2){t.fa++;if(F.hold||t.held||t.fa>=4)t.c++}else if(s===3&&++t.fa>=5)t.c++}return r}}
{const o=shieldOn57;shieldOn57=function(on){if(on&&TR191)TR191.held=1;return o.apply(this,arguments)}}
{const o=dodge89;dodge89=function(){const c=F&&F.dgCd89,r=o.apply(this,arguments);if(TR191&&TR191.s===3&&F&&F.dgCd89!==c)TR191.c++;return r}}
setInterval(()=>{try{const t=TR191;if(!t||t.s==null)return;if(!F){if(t.on)TR191=null;return}t.on=1;const ar=$('arena');if(!ar)return;if(t.s>4){const b=$('tr191');if(b)b.remove();document.querySelectorAll('.hl191').forEach(e=>e.classList.remove('hl191'));return}
 /* Leben und Mana gehen nicht aus, der Golem fällt erst am Schluss */
 S.hp=Math.max(S.hp,maxHp()*.45);S.mp=Math.max(S.mp,maxMp()*.6);F.eHp=Math.max(F.eHp,F.eMax*(t.s<4?.3:.05));const T=TS191[t.s];if(!T.foe)clearTimeout(F.rtT);
 if(t.c>=T.n&&!F.busy){nx191();return}
 let b=$('tr191');if(!b){b=document.createElement('div');b.id='tr191';ar.appendChild(b)}const tx=t.s===4?(t.my?`✨ Dein <b style="color:#ffd166">göttlicher Skill</b> erwacht!<br><b>${escH(MS146[t.my].names[0])}</b> – tippe ihn an!`:'Gib ihm den Rest!'):T.t;
 if(b.__s!==t.s){b.__s=t.s;b.className=t.s===4?'g':'';b.innerHTML=`<div>${tx}</div><div class="p">${TS191.map((_,i)=>`<i class="${i<=t.s?'on':''}"></i>`).join('')}<button data-a="tr191x">Überspringen</button></div>`}
 const q=t.s===4?(t.my?`[data-a="ba:${t.my}"]`:'[data-a="ba:atk"]'):T.q1||T.q,e=document.querySelector('#acts '+q);document.querySelectorAll('.hl191').forEach(v=>{if(v!==e)v.classList.remove('hl191')});if(e)e.classList.add('hl191')}catch(e){}},160);

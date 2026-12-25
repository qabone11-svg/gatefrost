
/* ===== Update 225: Knopf „Hinter ihn“ (nur Owner) =====
   Teleport hinter den Gegner. 1,5 s lang geht ein Angriff ins Leere. Der nächste eigene Angriff in 4 s kommt von hinten: +30 % Schaden, im Duell hilft kein Schild.
   3D: frost.js kennt GF_TP='back' (eigene Figur) und GF_TPE='back' (Figur des Gegners). Server: gf_duel_hinten in update224.sql. */
const BH225={me:null,foe:null,cd:0,tok:0,bht:null};
const on225=()=>!!(isOwnerName()&&(F||(DZ&&DZ170&&DZ170.b225)));
function cd225(){const r=BH225.cd-Date.now();return r>0?Math.ceil(r/1000)+' s':''}
const g3on225=()=>{const a=$('arena');return !!(a&&a.classList.contains('gf3')&&g3d193())};
/* Nachbild am alten Platz, Lichtblitz am neuen */
function puff225(id){try{const p=P146(id);if(typeof sil148==='function')D178(.3,(g,a,q)=>sil148(g,p.x,p.y+p.w*.45,p.w*1.05,'rgba(160,110,255,.9)',(1-q)*.6,'#b48cff'));ring148(p.x,p.y+p.w*.5,p.w*.15,p.w*1.2,'#b48cff',.32,6,.28);burst148(p.x,p.y,{n:12,k:'st',c:'#cdb4ff',spd:p.w*3,r:3,l:.3,jy:p.w*.4});emit(p.x,p.y,{n:10,k:'smoke',c:'#6a4aa8',spd:1.6,r:8,g:-.02})}catch(e){}}
function flat225(id,on){const w=$(id);if(!w||g3on225())return;if(!on){w.style.transform='';w.style.zIndex='';return}const o=id==='ayoW'?'foeW':'ayoW';w.style.transform='';const a=rel(id),t=rel(o),ar=$('arena').clientWidth,x=id==='ayoW'?Math.min(t.x+t.w*.35,ar-a.w):Math.max(0,t.l-a.w*.65);w.style.transform=`translateX(${(x-a.l).toFixed(0)}px) scaleX(-1)`}
/* wer: 'me' eigene Figur, 'foe' Figur des Gegners (Duell, Sicht des anderen Spielers) */
function go225(k,ms){const id=k==='me'?'ayoW':'foeW',f=F||DZ;puff225(id);BH225[k]={f,until:Date.now()+ms,gx:null};if(k==='me'){window.GF_TP='back';window.GF_TPV=1}else{window.GF_TPE='back';window.GF_TPEV=1}flat225(id,true);try{sfx('tele')}catch(e){}
 setTimeout(()=>{if(BH225[k]&&BH225[k].f===f){puff225(id);const a=P146(id);txt89('HINTER IHM!',a.x,a.y-a.w*.8,'#cdb4ff',18)}},90)}
function back225(k,quiet){const B=BH225[k];if(!B)return;const id=k==='me'?'ayoW':'foeW',lebt=B.f===(F||DZ);if(lebt&&!quiet)puff225(id);BH225[k]=null;if(k==='me'){window.GF_TP=null;window.GF_TPV=1}else{window.GF_TPE=null;window.GF_TPEV=1}flat225(id,false);if(lebt&&!quiet)setTimeout(()=>puff225(id),70)}
function tp225(){if(!on225())return;const n=Date.now(),f=F,d0=DZ;if(BH225.cd>n)return;
 if(f){if(f.eHp<=0||S.hp<=0)return;BH225.cd=n+5000;const mk=n+.25;f.dodge=true;f.dg89=mk;setTimeout(()=>{if(F===f&&f.dg89===mk&&f.dodge)f.dodge=false},1500);DG140=null;go225('me',4000);
  if(f.b208&&f.b208.on==='gift'){end208(f);blog('<b style="color:#8dff5a">Du bist aus dem Giftnebel raus!</b>')}blog(`<b style="color:#b48cff">Du stehst hinter ${escH(f.mon)}!</b> Der nächste Angriff kommt von hinten.`);btUpd();return}
 if(!d0||d0.r.status!=='active'||d0.hold)return;if(d0.stu&&d0.stu>n){toast('Du bist betäubt!');return}if(dzFrozen4(d0.r,dzSide(d0.r)))return;
 BH225.cd=n+5000;const st=DZ170;st.tok=n;st.dodge.ayo=null;go225('me',4000);
 const send=on=>dzRpc('gf_duel_hinten',{p_name:S.name,p_pin:S.pin,p_id:d0.id,p_on:on});
 send(true).then(r=>{r=dzRow(r);if(DZ===d0&&r&&r.id)dzSync(r)}).catch(e=>{if(DZ!==d0)return;back225('me');if(/stunned|frozen/.test(String(e&&e.message||e)))toast(dzErr(e))});
 setTimeout(()=>{if(DZ===d0&&st.tok===n)send(false).catch(()=>{})},1500)}
{const o=act;act=function(a,x,y){if(a==='hb225'){try{tp225()}catch(e){console.warn('225',e)}return}return o(a,x,y)}}
/* Knopf */
const mk225=()=>{const b=document.createElement('button');b.dataset.a='hb225';b.innerHTML='🌀 Hinter ihn<small style="display:block;font-size:10px;opacity:.8">Teleport</small>';return b};
{const o=drawActs;drawActs=function(){const r=o.apply(this,arguments);try{const el=$('acts');if(F&&!DZ&&el&&on225()&&!el.querySelector('[data-a="hb225"]')){const d=el.querySelector('[data-a="dg140"]');if(d){d.after(mk225());lay141()}}}catch(e){}return r}}
{const o=prep170;prep170=function(a){const d=a.querySelector('[data-a="dzdg"]');const r=o.apply(this,arguments);try{const q=d||a.querySelector('[data-a="dzdg"]');if(q&&on225()&&!a.querySelector('[data-a="hb225"]'))q.after(mk225())}catch(e){}return r}}
{const o=side170;side170=function(w){if(BH225[w==='ayo'?'me':'foe'])return;return o.apply(this,arguments)}}
/* Von hinten: +30 % Schaden im Kampf, danach zurück nach vorne */
{const o=pDmg;pDmg=function(){const r=o.apply(this,arguments);if(F&&F.bh225)return [Math.round(r[0]*1.3),r[1]];return r}}
{const o=bAct;bAct=async function(x){const f=F,B=BH225.me;if(!B||!f||B.f!==f||f.busy||f.ebusy||['def','pot','flee','aura','aurad','as87'].includes(x))return o.apply(this,arguments);
 const c=f.cap,h=f.eHp;B.until=Date.now()+9000;f.bh225=1;if(c>0&&c<1)f.cap=Math.min(1,c*1.3);let r;const p=o.apply(this,arguments);const end=()=>{if(f.bh225){f.bh225=0;f.cap=c}};f.__end225=end;try{r=await p}finally{end();if(BH225.me===B)B.until=Date.now()+(f.eHp<h?450:2500)}return r}}
{const o=foeTurn;foeTurn=function(){try{const f=F;f&&f.bh225&&f.__end225&&f.__end225();const B=BH225.me;if(B&&f&&B.f===f&&B.until>Date.now()+4500)B.until=Date.now()+450}catch(e){}return o.apply(this,arguments)}}
{const o=dzAnim;dzAnim=async function(e,r){const me=e&&dzLow(e.by)===dzLow(S.name),k=me?'me':'foe',hit=e&&(e.act==='atk'||e.act==='sk'||e.act==='skill'),B=hit&&BH225[k];if(B)B.until=Date.now()+6000;
 if(e&&e.hint&&hit)setTimeout(()=>{try{const t=P146(me?'foeW':'ayoW');txt89('VON HINTEN!',t.x,t.y-t.w*.95,'#cdb4ff',20)}catch(x){}},350);
 try{return await o.apply(this,arguments)}finally{if(B&&BH225[k]===B)B.until=Date.now()+350}}}
/* Der andere Spieler sieht den Teleport auch */
{const o=dzSync;dzSync=function(r){const x=o.apply(this,arguments);try{if(DZ&&r&&r.id===DZ.id&&r.status==='active'){const v=r[dzO(r)+'_bht']||null,b=BH225.bht;if(!b||b.d!==DZ)BH225.bht={d:DZ,v};else if(v&&v!==b.v){b.v=v;go225('foe',3600)}}}catch(e){}return x}}
/* Kennt der Server den Teleport schon? Sonst bleibt der Knopf im Duell weg (update224.sql). */
setInterval(()=>{try{const st=DZ170;if(DZ&&st&&st.srv&&!st.q225&&isOwnerName()){st.q225=1;dzRpc('gf_duel_hinten',{p_name:S.name,p_pin:S.pin,p_id:DZ.id,p_on:null}).then(()=>{if(DZ170===st&&DZ){st.b225=true;dzBars()}}).catch(()=>{})}
 for(const k of ['me','foe']){const B=BH225[k];if(B&&(B.f!==(F||DZ)||Date.now()>B.until&&!(F&&F.busy&&!F.ebusy)))back225(k,B.f!==(F||DZ))}
 const b=document.querySelector('#acts [data-a="hb225"]');if(b){const r=BH225.cd-Date.now(),s=!!(DZ&&(DZ.hold||DZ.stu>Date.now()||DZ.r.status!=='active'))||r>0;if(b.disabled!==s)b.disabled=s;const t=r>0?'🌀 '+Math.ceil(r/1000)+' s':'🌀 Hinter ihn';if(b.firstChild&&b.firstChild.nodeType===3&&b.firstChild.textContent!==t)b.firstChild.textContent=t;const m=b.querySelector('.k141.mp'),q=cd225();if(m&&m.textContent!==q)m.textContent=q}}catch(e){}},100);
/* 3D: etwas mehr Abstand, und der fliegende Gegner zieht die Figur nicht mit */
function pos225(){const G=g3d193();if(!G)return;const H=G.l[0].root,E=G.l[1].root,m=BH225.me,f=BH225.foe;
 if(m&&window.GF_TP==='back'&&H.__tb){if(!FT193||m.gx==null)m.gx=E.position.x;H.position.x=m.gx+1.15;H.position.z=E.position.z-.12;const v=G.l[0].__vrm;if(v&&v.sh){v.sh.position.x=H.position.x;v.sh.position.z=H.position.z}}
 if(f&&window.GF_TPE==='back'&&E.__tb){E.position.x=H.position.x-1.15;E.position.z=H.position.z-.12;const v=G.l[1].__vrm;if(v&&v.sh){v.sh.position.x=E.position.x;v.sh.position.z=E.position.z}}}
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||!o||o.__b225)return;const w=function(){try{pos225()}catch(e){}o()};mk144(w,o);['__r171','__a185'].forEach(k=>{if(o[k])w[k]=1});w.__b225=1;window.GF_PRER=w},300);
(function(){const st=document.createElement('style');st.textContent='#acts [data-a="hb225"]{border-color:#a06cff!important;box-shadow:0 0 12px rgba(150,90,255,.55),inset 0 0 12px rgba(150,90,255,.35)!important}';document.head.appendChild(st)})();

/* ===== Update 226: Fehlt im Duell ein Skill, die Liste vom Server sofort neu holen (vorher bis zu 5 Minuten alt) ===== */
const neu226=()=>{if(Object.keys(MISS171).some(k=>eqd146().includes(k)))srvSkills171(true)};
{const o=dzStart;dzStart=function(){const x=o.apply(this,arguments);try{neu226()}catch(e){}return x}}
setInterval(()=>{try{if(DZ&&Date.now()-SRVT171>8000)neu226()}catch(e){}},2000);


/* ===== Update 187: Spieler im Chat markieren (@Name) =====
   – „@“ tippen (oder auf einen Namen im Chat) → Vorschläge; der Name wird farbig hervorgehoben.
   – Der Markierte bekommt sofort eine Handy-Benachrichtigung (chat187.sql + gf-push), im Spiel ein Banner und ein goldenes @ am Chat-Knopf. */
const AT187={w:0,g:0},SC187={w:0,g:0};let NM187={t:0,c:'',L:[]};
function names187(c){if(NM187.c===c&&Date.now()-NM187.t<1500)return NM187.L;const M=new Map(),add=n=>{n=String(n||'').trim();if(n&&!M.has(n.toLowerCase()))M.set(n.toLowerCase(),n)};
 for(const m of [...(CH48.list[c]||[])].reverse())add(m.n);if(c==='g')((GINFO&&GINFO.members)||[]).forEach(m=>add(m.n||m.name));else (PLIST||[]).forEach(p=>add(p.n));add(S&&S.name);NM187={t:Date.now(),c,L:[...M.values()]};return NM187.L}
/* Text in Stücke zerlegen: [Text, Name oder null] */
function split187(t,c){const N=[...names187(c)].sort((a,b)=>b.length-a.length),lo=t.toLowerCase(),R=[];let p=0,i=0;while((i=lo.indexOf('@',i))>=0){const n=N.find(n=>lo.startsWith(n.toLowerCase(),i+1)&&!/[\p{L}\p{N}_]/u.test(t[i+1+n.length]||''));if(!n){i++;continue}if(i>p)R.push([t.slice(p,i),null]);p=i+1+n.length;R.push([t.slice(i,p),n]);i=p}if(p<t.length)R.push([t.slice(p),null]);return R}
const isMe187=(m,c)=>!m.mine&&split187(String(m.t||''),c).some(q=>q[1]&&dzLow(q[1])===dzLow(S.name));
function chTxt187(m){const c=CH48.ch;return split187(String(m.t||''),c).map(q=>q[1]?`<b class="at187${dzLow(q[1])===dzLow(S.name)?' me':''}">${escH(q[0])}</b>`:escH(q[0])).join('')}
(function(){const st=document.createElement('style');st.textContent=`
#chat48 .at187{color:#7fd0ff;background:rgba(90,180,255,.18);border-radius:6px;padding:0 4px}#chat48 .at187.me{color:#241a00;background:#ffd166}
#chat48 .m.at{border-color:#ffd166;box-shadow:0 0 0 1px #ffd166,0 0 14px rgba(255,209,102,.28)}#chat48 .m .n span.nn{cursor:pointer;padding:3px 0}
#chat48 .sg187{display:flex;gap:7px;overflow-x:auto;padding:8px 12px 0;scrollbar-width:none}#chat48 .sg187:empty{display:none}#chat48 .sg187::-webkit-scrollbar{display:none}
#chat48 .sg187 button{flex:0 0 auto;min-width:0;min-height:40px;margin:0;padding:0 14px;border-radius:20px;font-size:14.5px;font-weight:700;background:#143250;border:1px solid #3a86c0;color:#dff1ff;letter-spacing:0;text-transform:none}
#chat48 .ft .a187{min-width:44px;width:44px;padding:0;font-size:20px;font-weight:800}
#chat48 .pu187{display:flex;align-items:center;gap:10px;margin:0 12px 6px;padding:9px 11px;border-radius:12px;background:rgba(255,209,102,.12);border:1px solid rgba(255,209,102,.5);font-size:13.5px;line-height:1.3}#chat48 .pu187 span{flex:1}#chat48 .pu187 button{margin:0;min-height:38px;padding:0 12px;font-size:13.5px;flex:0 0 auto}
#bchat.at::after{content:'@'!important;position:absolute;top:-5px;right:-5px;width:20px;height:20px;line-height:19px;text-align:center;font:800 13px/19px sans-serif;border-radius:50%;background:#ffd166;color:#241a00;box-shadow:0 0 10px #ffd166}
#chat48 .tb.at::after{content:'@';position:absolute;top:-4px;right:4px;width:19px;height:19px;font:800 12px/18px sans-serif;border-radius:50%;background:#ffd166;color:#241a00}
#bn187{position:fixed;z-index:95;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top,0px));max-width:520px;margin:0 auto;display:flex;gap:11px;align-items:center;padding:12px 14px;border-radius:16px;background:rgba(14,26,48,.97);border:1.5px solid #ffd166;box-shadow:0 8px 28px rgba(0,0,0,.6);color:#f2f6ff;cursor:pointer;animation:bn187 .28s ease-out}@keyframes bn187{from{transform:translateY(-120%)}}
#toast{z-index:99!important}
#bn187 i{font-style:normal;font-size:24px}#bn187 b{display:block;font-size:15px;color:#ffd166}#bn187 small{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bn187 div{min-width:0;flex:1}`;document.head.appendChild(st)})();
/* ---------- Eingabe: Vorschläge beim Tippen von @ ---------- */
function sugg187(){const w=$('chat48'),inp=$('chin'),b=w&&w.querySelector('.sg187');if(!b||!inp)return;const p=inp.selectionStart==null?inp.value.length:inp.selectionStart,m=/(?:^|\s)@([^@]{0,14})$/.exec(inp.value.slice(0,p));let L=[];
 if(m){const q=m[1].toLowerCase(),A=names187(CH48.ch).filter(n=>dzLow(n)!==dzLow(S.name));L=A.filter(n=>n.toLowerCase().startsWith(q));if(q.length>1)L=L.concat(A.filter(n=>!L.includes(n)&&n.toLowerCase().includes(q)));L=L.slice(0,12)}
 const k=L.join('\n');if(b.__k===k)return;b.__k=k;b.textContent='';L.forEach(n=>{const e=document.createElement('button');e.type='button';e.textContent='@'+n;/* Tastatur bleibt offen */e.addEventListener('pointerdown',v=>v.preventDefault());e.addEventListener('click',v=>{v.stopPropagation();put187(n)});b.appendChild(e)})}
function put187(n){const inp=$('chin');if(!inp||inp.disabled)return;const p=inp.selectionStart==null?inp.value.length:inp.selectionStart,a=inp.value.slice(0,p),z=inp.value.slice(p),m=/(^|\s)@([^@]{0,14})$/.exec(a),h=m?a.slice(0,m.index)+m[1]:a+(a&&!/\s$/.test(a)?' ':''),t=h+'@'+n+' ';if((t+z).length>200)return;inp.value=t+z;inp.focus();try{inp.setSelectionRange(t.length,t.length)}catch(e){}sugg187()}
function push187(w){let e=w.querySelector('.pu187'),off=0;try{off=localStorage.getItem('gfAtPush')==='1'}catch(x){}const ios=isIOS24()&&!isApp24();if(pushOn24()||off||(!pushOk24()&&!ios)||!dzOk()){if(e)e.remove();return}if(e)return;
 e=document.createElement('div');e.className='pu187';e.innerHTML=ios?'<span>🔔 Auf dem iPhone kommen Markierungen nur als Nachricht an, wenn du Gatefrost als App installierst (Anleitung im Dorf).</span><button data-a="pu187x">OK</button>':'<span>🔔 Sofort eine Nachricht bekommen, wenn dich jemand markiert?</span><button class="pri" data-a="push24:1">Einschalten</button><button data-a="pu187x" aria-label="Ausblenden">✕</button>';w.querySelector('.ls').insertAdjacentElement('afterend',e)}
{const o=chOpen48;chOpen48=function(c){if(!c){if(AT187.w&&!AT187[CH48.ch])c='w';else if(AT187.g&&!AT187[CH48.ch]&&S.gld)c='g'}const r=o.call(this,c);try{const w=$('chat48'),ft=w.querySelector('.ft'),inp=$('chin');NM187.t=0;if(!PLIST||!PLIST.length)sbList();
 if(!w.querySelector('.sg187')){const b=document.createElement('div');b.className='sg187';ft.insertAdjacentElement('beforebegin',b);const a=document.createElement('button');a.type='button';a.className='a187';a.textContent='@';a.setAttribute('aria-label','Spieler markieren');a.addEventListener('pointerdown',v=>v.preventDefault());a.addEventListener('click',v=>{v.stopPropagation();if(inp.disabled)return;if(!/(^|\s)@$/.test(inp.value))inp.value+=(inp.value&&!/\s$/.test(inp.value)?' ':'')+'@';inp.focus();NM187.t=0;sugg187()});ft.prepend(a);
  inp.addEventListener('input',sugg187);inp.addEventListener('click',sugg187);w.querySelector('.ls').addEventListener('click',v=>{const n=v.target.closest&&v.target.closest('.nn');const nn=n&&n.dataset.n.replace(/\u200B/g,'');if(nn&&dzLow(nn)!==dzLow(S.name))put187(nn)})}
 push187(w);const bn=$('bn187');if(bn)bn.remove()}catch(e){console.warn(e)}return r}}
/* ---------- Senden: Benachrichtigung gleich losschicken (sonst käme sie erst in der nächsten Minute) ---------- */
{const o=chSend48;chSend48=async function(){const inp=$('chin'),t=inp?inp.value.trim():'',c=CH48.ch;const p=o.apply(this,arguments);sugg187();const r=await p;try{if(t&&!(inp&&inp.value===t)&&split187(t,c).some(q=>q[1]&&dzLow(q[1])!==dzLow(S.name)))pingPush24()}catch(e){}return r}}
/* ---------- Empfangen: neue Markierungen erkennen ---------- */
{const o=chDot48;chDot48=function(){const r=o.apply(this,arguments);try{if(CH48.open)AT187[CH48.ch]=0;const b=$('bchat');if(b)b.classList.toggle('at',!!(AT187.w||AT187.g));document.querySelectorAll('#chat48 .tb').forEach(t=>t.classList.toggle('at',!!AT187[t.dataset.a.slice(4)]))}catch(e){}return r}}
{const o=chLoad48;chLoad48=async function(c){c=c||CH48.ch;const me=rdKey48(),rd=rd48(c),r=await o.apply(this,arguments);try{if(rd==null||me!==rdKey48())return r;const vis=CH48.open&&CH48.ch===c&&!document.hidden,N=(CH48.list[c]||[]).filter(m=>m.id>rd&&isMe187(m,c));
  if(vis){AT187[c]=0;if(N.length)ann187(N[N.length-1].id)}else if(N.length){AT187[c]=N[N.length-1].id;const m=N[N.length-1];if(ann187(m.id))ban187(m,c)}chDot48()}catch(e){console.warn(e)}return r}}
/* jede Markierung nur einmal melden, auch nach einem Neuladen */
function ann187(id){const k='gfChatAt:'+rdKey48();let l=0;try{l=+localStorage.getItem(k)||0}catch(e){}if(id<=l)return false;try{localStorage.setItem(k,String(id))}catch(e){}return true}
function ban187(m,c){try{sfx('coin')}catch(e){}const n=String(m.n);if(F||DZ||CH48.open){toast('💬 '+n.replace(/Ayo/g,'A\u200Byo')+' hat dich im '+(c==='g'?'Gilden':'Welt')+'-Chat markiert');return}
 const x=$('bn187');if(x)x.remove();const b=document.createElement('div');b.id='bn187';b.innerHTML='<i>💬</i><div><b></b><small></small></div>';b.querySelector('b').textContent=n+' hat dich markiert';b.querySelector('small').textContent=m.t;b.addEventListener('click',v=>{v.stopPropagation();b.remove();if(!F&&!DZ)chOpen48(c)});document.body.appendChild(b);setTimeout(()=>{if(b.isConnected)b.remove()},9000)}
{const o=chHead48;chHead48=async function(){const r=await o.apply(this,arguments);try{/* leerer Chat: Lesestand 0 merken, sonst ginge die allererste Markierung verloren */const k=rdKey48();if(k&&dzOk())for(const c of ['w','g'])if(rd48(c)==null&&!CH48.head[c]){(RD48[k]=RD48[k]||{})[c]=0;localStorage.setItem('gfChatRd',JSON.stringify(RD48))}
 for(const c of ['w','g'])if((c==='w'||S.gld)&&unread48(c)&&CH48.head[c]>SC187[c]&&!(CH48.open&&CH48.ch===c)){SC187[c]=CH48.head[c];await chLoad48(c)}}catch(e){}return r}}
/* Im offenen Spiel alle 10 Sekunden nachsehen (vorher 30) */
POLL74.gf_chat_head=30;setInterval(()=>{if(!document.hidden&&!CH48.open)chHead48()},10000);
/* Benachrichtigung angekommen oder angetippt (sw.js) */
const go187=c=>{let n=0;const t=()=>{if(S&&S.intro&&dzOk()&&!F&&!DZ&&$('ob')&&$('ob').hidden)return chOpen48(c==='g'&&S.gld?'g':'w');if(n++<20)setTimeout(t,500)};t()};
try{if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.gf==='push'&&/^chat-/.test(d.tag||'')){for(const k in C74)if(k.startsWith('gf_chat_head'))delete C74[k];chHead48()}else if(d.gf==='chat')go187(d.ch)})}catch(e){}
try{const h=/^#chat-([wg])$/.exec(location.hash);if(h){history.replaceState(null,'',location.pathname+location.search);setTimeout(()=>go187(h[1]),1500)}}catch(e){}
{const o=act;act=function(a,x,y){if(a==='pu187x'){try{localStorage.setItem('gfAtPush','1')}catch(e){}const w=$('chat48');if(w)push187(w);return}return o(a,x,y)}}
setInterval(()=>{const w=$('chat48');if(w&&w.querySelector('.pu187'))try{push187(w)}catch(e){}},1500);
/* Owner: merken, wenn die Server-Datei fehlt */
setTimeout(()=>{try{if(!isOwnerName()||!dzOk())return;dzRpc('gf_chat187',{}).catch(e=>{if(!/404|PGRST202/.test(String(e&&e.message)))return;sys('⚠️ SERVER-UPDATE FEHLT','<p style="text-align:center">Damit markierte Spieler sofort eine <b>Handy-Benachrichtigung</b> bekommen, führe bitte <b>chat187.sql</b> einmal im SQL-Editor von Supabase aus.</p><p class="mut" style="text-align:center">Im Spiel geht das Markieren schon. Das sieht nur der Owner.</p>')})}catch(e){}},12000);

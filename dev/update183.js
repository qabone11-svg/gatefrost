
/* ===== Update 183: Neues, übersichtliches Skill-Menü =====
   Oben die 10 Kampf-Plätze als Kacheln, darunter Filter und eine kurze Liste. + rüstet aus, ✓ legt ab, Tippen auf den Namen zeigt Details.
   Sind alle Plätze voll, wählt man einfach oben den Skill, der ersetzt werden soll. Ersetzt die langen Listen aus Update 146/147/154/178. */
let FL183='all',SW183=null;
const GR183=[['gd','⚡','Göttlich','#ff5af0',6],['ul','👑','Ultimativ','#ffc94a',5],['le','🔥','Legendär','#ff8a3d',4],['ss','🟣','Sehr stark','#b06bff',3],['st','🔷','Stark','#5ab4ff',2],['no','⚪','Normal','#c4d0e6',1]],GI183={};GR183.forEach(g=>GI183[g[0]]=g);
const grp183=id=>{const X=MS146[id];return X.gd182?'gd':X.ur220?'ur':X.dj213?'dj':X.un210?'un':X.hg193?'hg':X.ru||X.r===3?'ul':X.R.k==='l'?'le':X.x178||X.r===2?'ss':X.r===1?'st':'no'};
const ult183=id=>MS146[id].r===3||!!MS146[id].ru;
function all183(M){return [...new Set(M.set.concat(M.gift))].filter(id=>MS146[id]).map((id,i)=>[id,GI183[grp183(id)][4],i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(q=>q[0])}
(function(){const st=document.createElement('style');st.textContent=`
#sk183{padding:12px}#sk183 .hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:9px}#sk183 .hd b{font-size:16px}#sk183 .hd span{font-size:13px;color:#b9c6e4;white-space:nowrap}
#sk183 .gr{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
#sk183 .tl{position:relative;min-height:74px;padding:7px 3px 5px;border-radius:13px;border:1.5px solid var(--c);background:linear-gradient(170deg,rgba(255,255,255,.09),rgba(6,8,22,.75));color:#eef4ff;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;box-shadow:none;letter-spacing:0;text-transform:none;min-width:0;width:100%;margin:0}
#sk183 .tl i{font-style:normal;font-size:23px;line-height:1.1}#sk183 .tl small{font-size:10.5px;line-height:1.15;font-weight:700;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;width:100%;text-align:center;overflow-wrap:anywhere;hyphens:auto;color:#dfe8fa}
#sk183 .tl.em{border:1.5px dashed rgba(160,185,230,.4);background:rgba(255,255,255,.02);justify-content:center;color:#8ea2c8}
#sk183.swp .tl{animation:sw183 .9s ease-in-out infinite}#sk183.swp .tl.no{animation:none;opacity:.28}@keyframes sw183{50%{box-shadow:0 0 14px var(--c);transform:scale(1.045)}}
#sk183 .ask{margin:0 0 9px;padding:9px 11px;border-radius:11px;background:rgba(255,209,102,.14);border:1px solid rgba(255,209,102,.5);font-size:14px;line-height:1.35}
#sk183 .bt{display:flex;gap:8px;margin-top:10px}#sk183 .bt button{flex:1;margin:0;min-height:42px;font-size:14px}
.fl183{display:flex;gap:7px;overflow-x:auto;padding:12px 2px 8px;scrollbar-width:none}.fl183::-webkit-scrollbar{display:none}
.fl183 button{flex:0 0 auto;margin:0;min-height:38px;padding:0 13px;border-radius:19px;font-size:13.5px;font-weight:800;background:rgba(20,28,58,.85);border:1px solid rgba(140,165,215,.35);color:#cfdbf3;box-shadow:none}.fl183 button.on{background:#e9f2ff;color:#0c1430;border-color:#fff}
.gh183{display:flex;justify-content:space-between;align-items:center;margin:15px 3px 6px;font-weight:900;font-size:15.5px;color:var(--c)}.gh183 span{font-size:12.5px;color:#9fb0d2;font-weight:700}
.rw183{display:flex;align-items:center;gap:11px;padding:8px 9px;margin:6px 0;border-radius:14px;border:1px solid rgba(140,165,215,.2);border-left:4px solid var(--c);background:rgba(13,18,42,.82)}.rw183.on{background:linear-gradient(90deg,rgba(60,190,130,.2),rgba(13,18,42,.85));border-color:rgba(90,225,160,.5);border-left-color:var(--c)}
.rw183 .ic{flex:0 0 40px;height:40px;border-radius:11px;display:grid;place-items:center;font-size:22px;background:rgba(255,255,255,.07)}.rw183 .tx{flex:1;min-width:0;cursor:pointer}.rw183 .tx b{display:block;font-size:15px;line-height:1.2;color:#f2f6ff}.rw183 .tx small{display:block;margin-top:2px;font-size:12px;color:#a6b6d6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rw183 button{flex:0 0 46px;width:46px;height:44px;min-height:44px;margin:0;padding:0;border-radius:13px;font-size:23px;font-weight:900;line-height:1}.rw183.on button{background:#3fd08a;color:#04240f;border-color:#8ff0bd;box-shadow:none}
.mo183{width:100%;margin:4px 0 0;min-height:42px;font-size:14px}.im183{border-radius:16px;margin:18px 0 10px;border:1px solid rgba(255,209,102,.45);background:rgba(13,18,42,.82);padding:0 12px}.im183>summary{padding:14px 2px;font-weight:900;font-size:15.5px;cursor:pointer;list-style:none;display:flex;justify-content:space-between}.im183>summary::-webkit-details-marker{display:none}`;document.head.appendChild(st)})();
function row183(id,M){const X=MS146[id],c=cfg146(id),on=M.eq.includes(id),g=GI183[grp183(id)];return `<div class="rw183 ${on?'on':''}" style="--c:${g[3]}"><div class="ic" data-a="ms146d:${id}">${X.E[0]}</div><div class="tx" data-a="ms146d:${id}"><b>${escH(c.n)}</b><small>Lv ${c.l} · ${c.mp} MP · ${escH(X.E[1])}${rol190(id)?' · '+rol190(id)[0]:''}</small></div><button data-a="ms146e:${id}" class="${on?'':'pri'}" aria-label="${on?'Ablegen':'Ausrüsten'}">${on?'✓':'+'}</button></div>`}
let IM183=false;document.addEventListener('toggle',e=>{if(e.target&&e.target.id==='im183')IM183=e.target.open},true);
function menu183(){const M=ms146();if(!M)return '<h2>Skills</h2>';const A=all183(M),ue=ultEq146(M);if(SW183&&(!A.includes(SW183)||M.eq.includes(SW183)))SW183=null;
 const onlyU=SW183&&ult183(SW183)&&ue>=ULTM146,E=M.eq.filter(id=>MS146[id]);
 const tiles=[...Array(SLOT146)].map((_,i)=>{const id=E[i];if(!id)return `<button class="tl em" style="--c:#8ea2c8" data-a="${SW183?'sw183no':'fl183:all'}"><i>+</i><small>frei</small></button>`;const g=GI183[grp183(id)],no=SW183&&onlyU&&!ult183(id);return `<button class="tl ${no?'no':''}" style="--c:${g[3]}" data-a="${SW183?(no?'sw183u':'sw183:'+id):'ms146d:'+id}"><i>${MS146[id].E[0]}</i><small lang="de">${escH(cfg146(id).n)}</small></button>`}).join('');
 const top=`<h2>Skills</h2><div class="card ${SW183?'swp':''}" id="sk183"><div class="hd"><b>⚔️ Im Kampf</b><span><b style="color:var(--acc);font-size:14px">${E.length}/${SLOT146}</b> · 👑 ${ue}/${ULTM146}</span></div>
  ${SW183?`<div class="ask">Welchen ${onlyU?'<b>ultimativen</b> ':''}Skill soll <b>${escH(cfg146(SW183).n)}</b> ersetzen? Tippe ihn an.</div>`:''}<div class="gr">${tiles}</div>
  <div class="bt">${SW183?'<button data-a="sw183no">Abbrechen</button>':'<button class="pri" data-a="best183">✨ Beste 10 wählen</button><button data-a="leer183">Alle ablegen</button>'}</div></div>`;
 const by={};A.forEach(id=>(by[grp183(id)]=by[grp183(id)]||[]).push(id));const xs=A.filter(id=>MS146[id].x178&&MS146[id].sw178),xm=A.filter(id=>MS146[id].x178&&!MS146[id].sw178),big=xs.length+xm.length>12;
 const C=[['all','Alle',A.length]].concat(GR183.filter(g=>by[g[0]]).map(g=>[g[0],g[1]+' '+g[2],by[g[0]].length]));if(big)C.push(['sw','⚔️ Schwert',xs.length],['tp','🌀 Teleport',xm.length]);if(!C.some(c=>c[0]===FL183))FL183='all';
 const chips=`<div class="fl183" id="fl183">${C.map(c=>`<button data-a="fl183:${c[0]}" class="${FL183===c[0]?'on':''}">${c[1]} ${c[2]}</button>`).join('')}</div>`;
 let list='';if(FL183==='all'){const cut=A.length>20?4:99;GR183.forEach(g=>{const L=by[g[0]];if(!L)return;list+=`<div class="gh183" style="--c:${g[3]}">${g[1]} ${g[2]}<span>${L.length}</span></div>${L.slice(0,cut).map(id=>row183(id,M)).join('')}${L.length>cut?`<button class="mo183" data-a="fl183:${g[0]}">Alle ${L.length} zeigen</button>`:''}`})}
 else list=(FL183==='sw'?xs:FL183==='tp'?xm:by[FL183]).map(id=>row183(id,M)).join('');
 const O=isOwnerName()?own147():[],own=O.length?`<details class="im183" id="im183" ${IM183?'open':''}><summary><span>👑 Immer dabei</span><span class="mut">▾</span></summary><p class="mut" style="margin:0 0 6px">Diese Skills hast nur du. Sie sind im Kampf immer zusätzlich dabei.</p>${O.map(id=>{const X=MS146[id],c=cfg146(id);return `<div class="rw183" style="--c:#ffd166" data-a="ms146d:${id}"><div class="ic">${X.E[0]}</div><div class="tx"><b>${escH(c.n)}</b><small>Lv ${c.l} · ${c.mp} MP · ${escH(X.E[1])}</small></div></div>`}).join('')}<div id="as183"></div></details>`:'';
 return top+chips+`<div id="ls183">${list}</div>`+own+'<p class="mut" style="text-align:center;margin:14px 6px">Skills werden stärker, je öfter du sie benutzt. Höchstens '+ULTM146+' ultimative gleichzeitig.</p>'}
vSkills=function(){return menu183()};
{const o=render;render=function(){const f=$('fl183'),x0=f?f.scrollLeft:0,r=o.apply(this,arguments);try{const n=$('fl183');if(n)n.scrollLeft=x0;const c=$('as87c'),t=$('as183');if(c&&t)t.appendChild(c)}catch(e){}return r}}
function full183(){return F||dzOn142()}
{const o=act;act=function(a,x,y){
 if(a==='fl183'){FL183=x;render();const n=$('fl183'),b=n&&n.querySelector('.on');if(b)n.scrollLeft=Math.max(0,b.offsetLeft-n.offsetLeft-90);return}
 if(a==='sw183no'){SW183=null;render();return}
 if(a==='sw183u'){toast('Tippe auf einen ultimativen Skill (👑)');return}
 if(a==='sw183'){const M=ms146(),i=M?M.eq.indexOf(x):-1;if(i<0||!SW183||full183())return;const n=SW183;M.eq[i]=n;SW183=null;save();render();toast('Ausgerüstet: '+cfg146(n).n);return}
 if(a==='leer183'){if(full183()){toast('Im Kampf kannst du nicht wechseln');return}const M=ms146();M.eq=[];SW183=null;save();render();return}
 if(a==='best183'){if(full183()){toast('Im Kampf kannst du nicht wechseln');return}const M=ms146(),L=[];let u=0;all183(M).map((id,i)=>[id,GI183[grp183(id)][4],M.lv[id]||1,i]).sort((p,q)=>q[1]-p[1]||q[2]-p[2]||p[3]-q[3]).forEach(q=>{if(L.length>=SLOT146)return;if(ult183(q[0])){if(u>=ULTM146)return;u++}L.push(q[0])});M.eq=L;SW183=null;save();render();toast('Deine stärksten Skills sind ausgerüstet');return}
 if(a==='ms146e'&&MS146[x]&&!full183()){const M=ms146();if(M&&!M.eq.includes(x)&&!isOw147(x)&&(M.eq.length>=SLOT146||(ult183(x)&&ultEq146(M)>=ULTM146))){SW183=x;const d=document.querySelector('.md146');if(d)d.remove();render();const k=$('sk183');if(k)k.scrollIntoView({behavior:'smooth',block:'center'});return}}
 if(a==='tab'||a==='sub')SW183=null;
 return o(a,x,y)}}

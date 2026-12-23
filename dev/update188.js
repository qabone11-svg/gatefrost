
/* ===== Update 188: Gilden-Raid – jeder Mitkämpfer ist zu sehen =====
   Vorher: höchstens 2 Mitspieler in 3D (nach einem gezählten Absturz nur 1), alle weiteren waren unsichtbar.
   Jetzt: bis zu 5 in 3D (3 im Sparmodus) mit kleinen Bildern; alle weiteren – und wer sich nicht laden lässt – stehen als gezeichnete Figur dabei.
   Ob jemand noch dabei ist, richtet sich nach der Uhr des Servers, nicht nach der des Handys (falsch gestellte Uhr = unsichtbar).
   Oben steht immer, wer gerade mitkämpft. */
const rnow188=r=>Math.max(0,...Object.values((r&&r.parts)||{}).map(p=>+(p&&p.t)||0));
const FIG188=[[2,34],[10,41],[-5,28],[-1,47],[7,24],[13,33],[-8,40],[4,53]],id188=k=>'rp21_'+k.replace(/[^a-z0-9]/gi,'_');
let RP188=[];
(function(){const st=document.createElement('style');st.textContent=`#rl188{position:absolute;left:50%;top:46px;transform:translateX(-50%);max-width:46%;z-index:6;display:flex;gap:5px;flex-wrap:wrap;justify-content:center;pointer-events:none}
#rl188 span{font-size:11.5px;font-weight:800;line-height:1.2;padding:3px 8px;border-radius:11px;background:rgba(40,14,8,.72);border:1px solid rgba(255,154,107,.6);color:#ffe2d2;white-space:nowrap}
#bt:not(.ls141) #rl188{top:auto;bottom:4px;max-width:96%;gap:3px}#bt:not(.ls141) #rl188 span{font-size:10px;padding:1px 6px}
.gf3 #cam:has(.p188){z-index:2;pointer-events:none}
.rp21.p188{left:0!important;bottom:auto!important;transition:none!important;z-index:1}`;document.head.appendChild(st)})();
function fig188(r){const cam=$('cam');if(!cam||!R21)return;const now=rnow188(r),L=[];
 Object.entries(r.parts||{}).forEach(([k,p])=>{if(!p||gMe21(p.n))return;const act=now-(+p.t||0)<20;if(!act){if(R21.parts[k]){delete R21.parts[k];blog(`${escH(p.n)} hat den Raid verlassen.`)}return}
  L.push([k,p]);if(!R21.parts[k]){R21.parts[k]=1;blog(`<b style="color:#ff9a6b">${escH(p.n)} kämpft jetzt mit!</b>`);sfx('arise')}});
 for(const k in R21.parts)if(!(r.parts||{})[k])delete R21.parts[k];
 RP188=L;const ids=new Set(L.map(q=>id188(q[0])));cam.querySelectorAll('.rp21').forEach(e=>{if(!ids.has(e.id))e.remove()});
 const ar=$('arena');let b=$('rl188');if(!L.length){if(b)b.remove();return}if(ar){if(!b){b=document.createElement('div');b.id='rl188';ar.appendChild(b)}const t='⚔️ '+L.map(q=>q[1].n).join('\n');if(b.__t!==t){b.__t=t;b.textContent='';L.forEach(q=>{const s=document.createElement('span');s.textContent='⚔️ '+q[1].n;b.appendChild(s)})}}}
/* Wer keine 3D-Figur hat, bekommt eine gezeichnete */
function show188(){const cam=$('cam');if(!cam||!R21)return;const d3=al3d171();let n=0;for(const [k,p] of RP188){const a=AL171.m[k],id=id188(k);let el=$(id);
  /* 3D fertig oder lädt gerade: keine gezeichnete Figur */if(d3&&a&&(a.node.__vrm||Date.now()-a.t0<9000)){if(el)el.remove();continue}
  if(d3&&!a&&Object.keys(AL171.m).length<(LITE165()?3:5)&&Object.values(AL171.m).some(q=>!q.node.__vrm&&Date.now()-q.t0<6000))continue;
  const i=n++;if(!el){const q=FIG188[i%FIG188.length];cam.insertAdjacentHTML('beforeend',`<div class="unit hW rp21" id="${id}" style="left:${q[0]}%;bottom:${q[1]}%;transform:translateX(-140%);transition:transform .6s ease-out">${dzSvg(p.look)}<div class="nm188" style="position:absolute;left:0;right:0;top:-14px;text-align:center;font-size:11px;font-weight:800;color:#ffd7c2;text-shadow:0 0 4px #000"></div></div>`);el=$(id);el.querySelector('.nm188').textContent=p.n;requestAnimationFrame(()=>requestAnimationFrame(()=>{const e=$(id);if(e)e.style.transform=''}))}
  el.__i188=i;if(d3!==el.classList.contains('p188'))el.classList.toggle('p188',d3)}}
/* gezeichnete Figuren in der 3D-Arena: Platz und Grösse wie die 3D-Figuren */
const XT188=[[.97,.9],[.45,-3.4],[.55,-3.4],[.85,-3.4],[.68,1.9],[.15,-3],[.9,.4],[.45,1.6]];
function post188(){if(!R21||!F||!F.raid)return;const G3=window.GF_3D,E=document.querySelectorAll('#cam .rp21.p188');if(!E.length||!G3||!al3d171())return;const hx=-(['dragon','beast','spider'].includes(F.kind)?1.53:1.37),h=proj171(G3,hx,0,0),h1=proj171(G3,hx-1,0,0);if(!h||!h1)return;const av=Math.min(3.4,h.x-h1.x>4?Math.max(.6,(h.x-10)/(h.x-h1.x)):3);
 E.forEach(e=>{const q=XT188[(e.__i188||0)%XT188.length],x=hx-av*q[0],f=proj171(G3,x,0,q[1]),t=proj171(G3,x,1.75,q[1]);if(!f||!t)return;const H=Math.abs(f.y-t.y),w=H*.82,cr=$('cam').getBoundingClientRect(),ar=$('arena').getBoundingClientRect();e.style.setProperty('width',w.toFixed(1)+'px','important');e.style.setProperty('max-width','none','important');e.style.setProperty('top',(t.y-H*.05).toFixed(1)+'px','important');e.style.marginLeft=(f.x-w/2).toFixed(1)+'px'})}
{const o=alPost171;alPost171=function(){const r=o.apply(this,arguments);try{post188()}catch(e){}return r}}
{const o=endF;endF=function(){try{const b=$('rl188');if(b)b.remove();RP188=[]}catch(e){}return o.apply(this,arguments)}}

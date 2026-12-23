
/* ===== Update 180: Neue Spieler bekommen zu ihren 10 Standard-Skills noch 5 zufällige aus dem Owner-Panel =====
   Nur bei einer neuen Anmeldung, nicht beim Einloggen mit einem bestehenden Konto. Höchstens 1 davon ist ultimativ. */
const START180=5;
function start180(){if(!S||!S.intro||S.x5||String(S.name||'').toLowerCase()==='ayo')return[];const M=ms146();if(!M)return[];S.x5=1;
 const u=OX178.filter(i=>MS146[i].ru),pool=GX154.concat(OX178).filter(i=>!M.gift.includes(i)),got=[];
 for(const id of pick146(pool,pool.length)){if(got.length>=START180)break;if(u.includes(id)&&got.some(x=>u.includes(x)))continue;got.push(id)}
 got.forEach(id=>{S.sk[id]=1;M.gift.push(id);M.lv[id]=1;M.xp[id]=0;M.tx[id]=0;M.uses[id]=0});save();return got}
{const o=obFinish;obFinish=async function(){const was=!!(S&&S.intro),r=await o.apply(this,arguments);try{if(!was&&S&&S.intro){const L=start180();
 if(L.length){sys('🎁 5 BONUS-FÄHIGKEITEN',`<p style="text-align:center">Als neuer Spieler bekommst du zu deinen 10 Fähigkeiten noch <b>5 besondere</b> dazu:</p>${L.map(id=>{const X=MS146[id];return `<div style="display:flex;justify-content:space-between;gap:8px;margin:6px 0"><span>${X.E[0]} <b style="color:${X.R.c}">${escH(X.names[0])}</b></span><span class="mut" style="font-size:12px">${X.R.n}</span></div>`}).join('')}<p class="mut" style="text-align:center">Du kannst 10 im Kampf benutzen. Tauschen geht unter <b>Held → Skills</b>.</p>`,null,'evo');try{sbSync(true)}catch(e){}}}}catch(e){console.warn(e)}return r}}

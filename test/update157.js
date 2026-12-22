/* ===== Update 157: Balance – seltene Skills steigen schneller auf (Ultimative brauchten sonst tausende Kämpfe) ===== */
/* Ziel bei normalem Spielen: Normal voll nach ~150 Kämpfen, Stark ~600, Sehr stark ~1500, Legendär ~2500, Ultimativ ~4000, Owner ~1200 */
(function(){const K={s:.52,v:.38,u:.23,o:.25,l:.32};MR146.forEach(R=>{const k=K[R.k];if(k&&!R.b157){R.b157=1;R.xb=Math.max(12,Math.round(R.xb*k));R.xa=+(R.xa*k).toFixed(3)}});
 MSL146.forEach(x=>{TOT146[x.id]=total146(x.id)})})();
/* Bereits gesammelte Skill-XP werden nach der neuen Kurve angerechnet (Level kann nur steigen, nie sinken) */
{const o=ms146;ms146=function(){const M=o.apply(this,arguments);try{if(M&&!M.b157){M.b157=1;const ids=new Set([].concat(M.set||[],M.gift||[],typeof own147==='function'?own147():[]));
 ids.forEach(id=>{const X=MS146[id];if(!X)return;const R=X.R;let tx=+M.tx[id]||0,l=1,rest=tx;while(l<R.max&&rest>=need146(id,l)){rest-=need146(id,l);l++}
  if(l>(M.lv[id]||1)){M.lv[id]=l;M.xp[id]=l>=R.max?0:Math.floor(rest)}});try{save()}catch(e){}}}catch(e){}return M}}

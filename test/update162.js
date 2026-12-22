/* ===== Update 162: Monster ab Rang C sind zäher =====
   Bisher fiel fast jedes normale Monster nach einem einzigen Skill. Ab Rang-C-Inhalten (empfohlene Kampfkraft ab 600) halten normale Monster
   jetzt mehrere Treffer aus: Schaden, der pro Angriff über ein Viertel ihrer HP hinausgeht, wird abgeschwächt. Rang E und D sowie Bosse bleiben wie sie sind.
   Normale Schläge sind nicht betroffen. Durchdringung hilft gegen die Zähigkeit. */
const TQ162=.25;
const base162=()=>{try{if(!F||F.boss||(typeof DZ!=='undefined'&&DZ)||!(F.cap>=1))return 0;const r=+F.rec||0;return r<600?0:r<1000?.62:r<1500?.59:r<3000?.56:r<6000?.53:.5}catch(e){return 0}};
const f162=(x,k)=>{const a=Math.max(.05,k-TQ162);return x<=TQ162?x:TQ162+(x-TQ162)/(1+(x-TQ162)/a)};
let SRC162='',PRC162=0;
{const o=pDmg;pDmg=function(m){let r=o.apply(this,arguments);
 /* Normaler Angriff (gelber Knopf) und sein Kombo-Nachschlag: 40% weniger Schaden, in allen Rängen und auch gegen Bosse */
 try{if(F&&F.atk162&&F.busy&&SRC162!=='foe'&&m>=.6&&r&&r[0]>1)r=[Math.max(1,Math.round(r[0]*.6)),r[1]]}catch(e){}
 try{const k0=base162();if(k0&&F.eMax>0&&r&&r[0]>0){
  let A,k=k0;if(SRC162==='foe')A=F.tf162||(F.tf162={raw:0});else if(F.busy){A=F.t162||(F.t162={raw:0});k=Math.min(.9,k0+(F.pc162||0)*.25)}else A={raw:0};
  /* „Immer kritisch“ (×1.8) und der Überraschungsangriff bei verborgener Aura (×2) werden erst nach dieser Funktion aufgeschlagen – hier schon mitrechnen, damit sie die Zähigkeit nicht umgehen */
  const fc=((pDmg!==MY162&&!r[1])?1.8:1)*((F.ambush&&F.busy&&SRC162!=='foe')?2:1),x0=A.raw,x1=x0+r[0]*fc/F.eMax;A.raw=x1;
  r=[Math.max(1,Math.min(r[0],Math.round((f162(x1,k)-f162(x0,k))*F.eMax/fc))),r[1]]}}catch(e){}return r}}
const MY162=pDmg;
/* Jeder neue Angriff des Spielers beginnt frisch; mehrere Treffer desselben Angriffs zählen zusammen */
{const o=bAct;bAct=function(x){try{if(F&&!F.busy){F.t162=null;F.pc162=0;F.atk162=x==='atk';if(typeof MS146!=='undefined'&&MS146[x]){const c=cfg146(x);F.pc162=+(c&&c.pierce)||0}}}catch(e){}return o.apply(this,arguments)}}
/* Beschwörungen schlagen zu Beginn des Gegnerzugs zu: eigener Topf, damit sie nicht vom letzten Skill ausgebremst werden */
{const o=foeTurn;foeTurn=function(){let p;SRC162='foe';try{if(F)F.tf162=null;p=o.apply(this,arguments)}finally{SRC162=''}return p}}
/* Anzeige neben dem Monsternamen und kurzer Hinweis bei den ersten Kämpfen */
{const o=elTag89;elTag89=function(){const r=o.apply(this,arguments);try{if(base162()){const t=document.querySelector('#emon .el89');if(t&&!/Zäh/.test(t.textContent))t.insertAdjacentHTML('beforeend',' · 🛡️ Zäh')}}catch(e){}return r}}
{const o=fight;fight=function(){const r=o.apply(this,arguments);try{if(base162()&&(S.z162||0)<3){S.z162=(S.z162||0)+1;setTimeout(()=>{try{if(F)blog('<b style="color:#9fd0ff">🛡️ Zähes Monster:</b> Ab Rang C halten Monster mehrere Treffer aus.')}catch(e){}},900)}}catch(e){}return r}}

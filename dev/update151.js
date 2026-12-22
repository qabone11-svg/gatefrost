/* ===== Update 151: Alle 10 Level +10 Bonus-Statuspunkte ===== */
/* S.b10 merkt sich, für welche 10er-Stufe der Bonus schon gegeben wurde (nach Wiedergeburt gibt es ihn erst ab einem neuen Höchststand wieder) */
function b10_151(){if(!S||!S.intro)return 0;const k=Math.floor((+S.lvl||1)/10);if(!(S.b10>=0))S.b10=0;if(k>S.b10){const n=(k-S.b10)*10;S.b10=k;S.sp=(+S.sp||0)+n;return n}return 0}
const b10txt151=n=>`<p style="text-align:center">⭐ <b style="color:var(--gold)">+${n} Bonus-Statuspunkte</b> für Level ${Math.floor(S.lvl/10)*10}!</p>`;
{const o=gainXp;gainXp=function(){const r=o.apply(this,arguments);try{const n=b10_151();if(n){const add=b10txt151(n);
 if(CURM&&CURM.t==='LEVEL UP!'&&$('ov')&&!$('ov').hidden&&$('mb'))$('mb').insertAdjacentHTML('beforeend',add);else{const q=MQ.find(m=>m.t==='LEVEL UP!');if(q)q.body+=add;else toast(`⭐ +${n} Bonus-Statuspunkte`)}try{save()}catch(e){}}}catch(e){}return r}}
{const o=render;render=function(){let n=0;try{n=b10_151()}catch(e){}const r=o.apply(this,arguments);
 try{if(n){toast(`⭐ +${n} Bonus-Statuspunkte (alle 10 Level)`);save()}
  const h=[...document.querySelectorAll('.card h3')].find(e=>e.textContent.trim()==='Werte');if(h&&!h.closest('.card').querySelector('.b10_151')){const row=h.closest('.row')||h;const nx=(Math.floor((+S.lvl||1)/10)+1)*10;
   row.insertAdjacentHTML('afterend',`<p class="mut b10_151" style="margin:4px 0 6px">⭐ Alle 10 Level bekommst du <b style="color:var(--gold)">+10 Bonus-Punkte</b> · nächster Bonus bei Level <b>${nx}</b></p>`)}}catch(e){}return r}}

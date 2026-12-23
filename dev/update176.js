
/* ===== Update 176: XP und Level-Aufstieg auch im Live-Duell =====
   Sieg: rund 50 % eines Levels – mehr als ein Gate (höchstens 40 %), weil der Gegner ein echter Spieler ist. Niederlage: bis zu 20 %, je nach Schaden.
   Stärkere Gegner geben mehr, schwächere weniger. Gegen denselben Gegner gibt es pro Tag 5 Duelle volle XP, dann 5 mit der Hälfte, danach ein Viertel.
   Wer selbst aufgibt oder zu lange nicht reagiert, bekommt nichts; gibt der Gegner früh auf, zählt der eigene Schaden (gegen Absprachen). */
const day176=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function dzXp176(r){const m=dzSide(r),o=dzO(r),win=!!r.winner&&dzLow(r.winner)===dzLow(S.name),L=r.log||[],last=L[L.length-1]||{},early=last.act==='quit'||last.act==='timeout';
 const opp=dzLow(dzOppName(r)),D=S.dzD&&S.dzD.d===day176()?S.dzD:(S.dzD={d:day176(),k:{}}),n=D.k[opp]||0;
 if(early&&!win)return{x:0,win,quit:1};D.k[opp]=n+1;
 const base=.5,dmg=Math.max(0,Math.min(1,(1000-Math.max(0,+r[o+'_hp']||0))/1000));
 const q=(+r[o+'_kk']||1)/Math.max(1,+r[m+'_kk']||1),str=Math.max(.85,Math.min(1.5,Math.sqrt(q))),rep=n<5?1:n<10?.5:.25;
 const part=win?(early?Math.max(.1,Math.min(1,dmg*2)):1):.4*(.3+.7*dmg);
 return{x:Math.max(1,Math.round(need()*base*str*rep*part)),win,rep,early}}
/* Gutgeschrieben wird erst, wenn das Duell zu ist (sonst liegt das Level-Fenster über dem Kampf). Bis dahin steht es im Spielstand, geht also nie verloren. */
function pay176(){if(!S||!S.intro||F||DZ||!(S.dzP>0))return 0;const x=S.dzP;S.dzP=0;gainXp(x);try{save()}catch(e){}try{if(!CURM)render()}catch(e){}return x}
{const o=dzEnd;dzEnd=function(r){let X=null;try{if(r&&r.status==='done'&&S.dzL!==r.id){S.dzL=r.id;X=dzXp176(r);if(X.x)S.dzP=(+S.dzP||0)+X.x}}catch(e){try{console.warn('xp176',e)}catch(x){}}
 const z=o.apply(this,arguments);
 if(X)setTimeout(()=>{try{const h=X.x?`<p style="text-align:center;font-size:18px">⭐ <b style="color:var(--gold)">+${fmt(Math.round(X.x*evMul('xp')))} XP</b></p>${X.rep<1?'<p class="mut" style="text-align:center">Weniger XP, weil du heute schon oft gegen diesen Gegner gekämpft hast.</p>':X.early?'<p class="mut" style="text-align:center">Der Gegner hat vorzeitig aufgehört. Die XP richten sich nach deinem Schaden.</p>':''}`:'<p class="mut" style="text-align:center">Keine XP, weil du aufgegeben oder nicht reagiert hast.</p>';
  if(CURM&&/^DUELL (GEW|VERL)/.test(CURM.t)&&$('ov')&&!$('ov').hidden)$('mb').insertAdjacentHTML('beforeend',h);else{const q=MQ.find(m=>/^DUELL (GEW|VERL)/.test(m.t));if(q)q.body+=h;else if(X.x)toast(`⭐ +${fmt(Math.round(X.x*evMul('xp')))} XP`)}}catch(e){}
  pay176()},1800);
 return z}}
/* App während des Endes geschlossen: beim nächsten Start gutschreiben */
setInterval(()=>{try{if(S&&S.dzP>0&&!F&&!DZ&&!open)pay176()}catch(e){}},5000);
{const o=vArena;vArena=function(){return o.apply(this,arguments).replace(/(<p>Siege <b class="done">)/,'<p class="mut">⭐ Jedes Duell gibt <b style="color:var(--gold)">XP</b>: ein Sieg bringt mehr als ein Gate, auch eine Niederlage gibt etwas. Starke Gegner geben mehr.</p>$1')}}

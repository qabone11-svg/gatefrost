/* ============================================================
   Einführung – in 5 Minuten alles verstehen
   ============================================================ */
const q=s=>typeof s==='function'?s():document.querySelector(s);
const TUT={
 steps:[
  {t:'Willkommen im Wald! Das ist deine <b>Hütte</b> – dein Hauptquartier. Hier baust du Schritt für Schritt dein Dorf auf.',btn:'Weiter',tab:'dorf'},
  {t:'Tippe auf den <b>Bauplatz Holzfäller</b>.',tab:'dorf',sel:()=>document.querySelector('.lab[data-k="holz"] .t'),done:()=>!!$('bbuild')||bl('holz')>0},
  {t:'Tippe auf <b>Bauen</b>.',sel:'#bbuild',done:()=>bl('holz')>0,back:()=>!$('bbuild')&&!bl('holz')?1:null},
  {t:'Super! Der Holzfäller sammelt jetzt Holz. Erscheint eine weisse Blase über einem Gebäude, tippe darauf zum <b>Einsammeln</b>. Genauso baust du den Steinbruch.',btn:'Weiter'},
  {t:'Jetzt wird gekämpft! Tippe unten auf <b>Gebiete</b>.',sel:'#nav [data-tab="geb"]',done:()=>TAB==='geb'},
  {t:'Wähle den <b>Waldrand</b>.',sel:'.reg',done:()=>GEB===0,back:()=>TAB!=='geb'?4:null},
  {t:'Starte <b>Kampf 1</b>.',sel:'#gstart',done:()=>!!$('kgo')||!!K,back:()=>TAB!=='geb'?4:GEB!==0?5:null},
  {t:'Tippe auf <b>Kämpfen</b>. Der Kampf ist im Querformat – drehe dein Handy zur Seite.',sel:'#kgo',done:()=>!!K,back:()=>!$('kgo')&&!K?6:null},
  {fight:'atk',m:'Tippe auf den großen Knopf: <b>Angriff</b>',hl:['katk']},
  {fight:'tele',m:'Gleich greift der Gegner an! Wird der Rand <b>rot</b>: tippe <b>Ausweichen</b> oder halte <b>Blocken</b>.',hl:['kdge','kblk']},
  {fight:'skill',m:'Die runden Knöpfe sind deine <b>Skills</b>. Tippe einen an!',hl:['ks0']},
  {fight:'end',m:'Stark! Besiege jetzt den Gegner.',hl:[]},
  {t:'Nach jedem Sieg bekommst du <b>Erfahrung</b>. Jedes Level macht dich stärker – und dein <b>Rang</b> kommt vom Level: Ab Level 10 bist du Rang D, ab 25 Rang C … Jeder neue Rang öffnet ein <b>neues Gebiet</b>.',btn:'Verstanden',noK:true},
  {t:'Im Tab <b>Held</b> verteilst du Punkte und wählst bis zu 4 Skills für den Kampf.',sel:'#nav [data-tab="held"]',done:()=>TAB==='held'},
  {t:'Fertig! Tippe oben auf <b>?</b>, wenn du etwas nachlesen willst. Viel Spass im Wald!',sel:'#help',btn:'Los geht\'s'}
 ],
 on(){return S&&S.tut<this.steps.length},
 start(){if(!this.iv)this.iv=setInterval(()=>this.check(),400);this.check()},
 restart(){S.tut=0;save();setTab('dorf');this.start()},
 next(){S.tut++;save();if(!this.on())S.tut=99;this.check()},
 check(){const c=$('coach');if(!S||!this.on()){c.hidden=true;return}const st=this.steps[S.tut];
  if(st.fight){c.hidden=true;if(!K&&!$('kampf')){S.tut=12;save()}return}
  if(K&&st.noK){c.hidden=true;if(!$('ktut')&&$('kls')){const m=document.createElement('div');m.id='ktut';m.className='kmsg';Object.assign(m.style,{pointerEvents:'auto',top:'8%',zIndex:20,maxWidth:'70%'});
   m.innerHTML=st.t+`<div><button class="btn pri" style="margin-top:8px;min-height:40px">${st.btn}</button></div>`;m.querySelector('button').onclick=()=>{sfx('click');m.remove();this.next()};$('kls').appendChild(m)}return}
  if(K&&!st.noK){c.hidden=true;return}
  if(st.back){const b=st.back();if(b!=null){S.tut=b;save();return this.check()}}
  if(st.done&&st.done()){return this.next()}
  if(st.tab&&TAB!==st.tab&&!st.btn){c.hidden=true;return}
  const el=st.sel?q(st.sel):null;if(st.sel&&!el){c.hidden=true;return}
  c.hidden=false;c.classList.toggle('noring',!el);
  if(this.cur!==S.tut||!c.firstChild){this.cur=S.tut;c.innerHTML=`<div class="ring"></div><div class="bx">${st.t}${st.btn?`<div><button class="btn pri" id="tutb">${st.btn}</button></div>`:''}</div>`;
   const b=$('tutb');if(b)b.onclick=()=>{sfx('click');this.next()}}
  const ring=c.querySelector('.ring'),bx=c.querySelector('.bx');bx.style.top=bx.style.bottom='';
  if(el){const r=el.getBoundingClientRect();Object.assign(ring.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px'});
   if(r.top>innerHeight*.5)bx.style.bottom=(innerHeight-r.top+16)+'px';else bx.style.top=(r.bottom+16)+'px'}
  else bx.style.top='30%'},
 fight(ev){if(!K||!this.on())return;const st=this.steps[S.tut];
  const set=(s)=>{document.querySelectorAll('#kls .rb.tut').forEach(e=>e.classList.remove('tut'));let m=$('kmsgT');if(!s){m&&m.remove();return}
   if(!m){m=document.createElement('div');m.id='kmsgT';m.className='kmsg';$('kls').appendChild(m)}m.innerHTML=s.m;(s.hl||[]).forEach(id=>$(id)&&$(id).classList.add('tut'))};
  if(ev==='start'){if(S.tut<8)S.tut=8;set(this.steps[S.tut].fight?this.steps[S.tut]:null);if(S.tut===9)set(null);return}
  if(!st||!st.fight){set(null);return}
  if(st.fight==='atk'&&ev==='atk'){this.atkN=(this.atkN||0)+1;if(this.atkN>=2){S.tut=9;save();set(null)}}
  else if(st.fight==='tele'&&ev==='tele'){set(st);K.next+=.6}
  else if(st.fight==='tele'&&(ev==='dodged'||ev==='blocked'||ev==='hitme')){S.tut=10;save();set(this.steps[10])}
  else if(st.fight==='skill'&&ev==='skill'){S.tut=11;save();set(this.steps[11]);setTimeout(()=>{if($('kmsgT'))set(null)},2500)}
  else if((ev==='win'||ev==='lose')){set(null);if(S.tut>=8&&S.tut<=11){S.tut=12;save()}setTimeout(()=>this.check(),400)}
}
};

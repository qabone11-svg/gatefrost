
/* ===== Update 173: Ein Kampfsystem für alle – damit ein Duell nie wieder nur bei einem von beiden geht =====
   Ursache der letzten Fehler: Das neue Duell lief nur mit 3D-Figuren und nur mit der neuesten Version. Wer ohne 3D spielte
   („Anime-3D-Figuren aus“) oder das Spiel noch offen hatte, bekam das alte Duell mit gesperrten Knöpfen.
   – Vor jedem Duell prüft das Spiel, ob es eine neue Version gibt, und lädt sie zuerst. Die eigene Version geht im Aussehen mit;
     spielt der Gegner noch mit einer alten, steht das klar im Kampf.
   – Vor jedem Duell wird der Spielstand online gesichert (der Server prüft daran, welche Skills man hat).
   – Aura-Druck: beide sehen, wer gelähmt ist und warum (vorher waren beim Gelähmten nur alle Knöpfe grau).
   – Ein Schild, das hängen bleibt, löst sich von selbst.
   – Der Owner sieht beim Start, wenn dem Server ein Update fehlt (statt es erst im Duell zu merken). */
const MINV173=164;
{const o=ayoLook;ayoLook=function(){const l=o.apply(this,arguments);try{l.v=GF_VER}catch(e){}return l}}

/* ---------- 1) Vor dem Duell: neueste Version und aktueller Online-Spielstand ---------- */
{const o=dzDo;dzDo=async function(a,x){
 if((a==='dzinv'||a==='dzacc')&&!F&&!DZ){
  try{await Promise.race([updCheck56(),wait(1500)])}catch(e){}
  if(UPV56){/* sofort laden – nicht warten, bis alle Fenster zu sind (die Einladung ist nach dem Neuladen wieder da) */
   toast('✨ Neue Version – das Spiel lädt kurz neu, danach geht es weiter');try{save();backup()}catch(e){}const v=UPV56;setTimeout(()=>{try{location.replace(location.pathname+'?v='+v)}catch(e){}},700);return}
  try{sbAt=0;await Promise.race([sbSync(true),wait(1200)])}catch(e){}}
 return o.apply(this,arguments)}}
{const o=dzStart;dzStart=function(r){const had=DZ,x=o.apply(this,arguments);
 try{if(DZ&&DZ!==had){const d0=DZ,ov=+((r[dzO(r)+'_look']||{}).v)||0;d0.ov173=ov;
  if(ov<MINV173)setTimeout(()=>{try{if(DZ!==d0||d0.r.status!=='active')return;const n=dzN(dzOppName(r));
    blog(`<b style="color:#ffd166">⚠️ ${n} spielt noch mit einer alten Version.</b> Bei ${n} gehen die Skills erst richtig, wenn das Spiel dort einmal neu geladen ist.`);toast(`⚠️ ${dzOppName(r).replace(/Ayo/g,'A\u200Byo')} hat noch eine alte Version – dort bitte das Spiel neu laden`)}catch(e){}},3200)}}catch(e){}
 return x}}
/* Nach jedem Duell sofort nach einer neuen Version schauen (nicht erst nach einer Minute) */
{let was=false;setInterval(()=>{try{const on=!!DZ;if(was&&!on)setTimeout(()=>{try{updCheck56()}catch(e){}},1200);was=on}catch(e){}},500)}

/* ---------- 2) Aura-Druck: beide sehen, wer gelähmt ist und warum ---------- */
{const o=dzBars;dzBars=function(){const x=o.apply(this,arguments);
 try{const d0=DZ;if(d0&&d0.r){const r=d0.r,on=r.status==='active',meF=on&&!!dzFrozen4(r,dzSide(r)),opF=on&&!!dzFrozen4(r,dzO(r)),fx=$('dzfx'),nm=dzN(dzOppName(r));
  if(fx&&(meF||opF)&&!(d0.stu>Date.now())){const h=meF?'<b style="color:#9fe8ff">❄️ Aura-Druck – du bist gelähmt</b>':'<b style="color:#9fe8ff">❄️ Gegner durch deine Aura gelähmt</b>';if(fx.innerHTML!==h)fx.innerHTML=h}
  if(meF!==!!d0.fz173){d0.fz173=meF;if(meF){toast('❄️ Aura-Druck: Du bist gelähmt, solange die Aura des Gegners an ist');blog(`<b style="color:#9fe8ff">❄️ ${nm}s Aura-Druck lähmt dich.</b> Solange die Aura an ist, kannst du nichts tun.`)}else if(on)blog('<b style="color:#9fe8ff">Der Aura-Druck ist weg</b> – du kannst wieder kämpfen.')}
  if(opF!==!!d0.fo173){d0.fo173=opF;if(opF)blog(`<b style="color:#9fe8ff">❄️ ${nm} ist durch deinen Aura-Druck gelähmt</b> und kann nichts tun, solange deine Aura an ist.`)}}}catch(e){}
 return x}}

/* ---------- 3) Schild bleibt nie hängen: ohne Finger auf dem Knopf geht es nach kurzer Zeit von selbst aus ---------- */
setInterval(()=>{try{if(!DZ)return;if(DZ.hold&&!BLK142){DZ.hw173=(DZ.hw173||0)+1;if(DZ.hw173>=4){DZ.hw173=0;dzShield58(false)}}else DZ.hw173=0}catch(e){}},200);

/* ---------- 4) Owner: beim Start sehen, ob dem Server etwas fehlt ---------- */
let CHK173=0;
setTimeout(()=>{try{if(!isOwnerName()||!dzOk())return;srvSkills171(true);setTimeout(()=>{try{const n=Object.keys(MISS171).length,rek=SRVE171==='rek';if(CHK173||(!n&&!rek))return;CHK173=1;
   bb152('Server-Check: '+(rek?'Skill-Liste kaputt':n+' Skills fehlen'));if(F||DZ)return;
   sys('⚠️ SERVER-UPDATE FEHLT',`<p style="text-align:center">${rek?'Die Skill-Liste auf dem Server ist kaputt – im Duell gehen gerade <b>keine Skills</b>.':`Der Server kennt <b>${n} Skill${n>1?'s':''}</b> noch nicht – im Duell fehlen sie bei allen Spielern.`}</p><p class="mut" style="text-align:center">Bitte <b>${rek?'arena171.sql':'halbgott193.sql'}</b> einmal im SQL-Editor von Supabase ausführen. Das sieht nur der Owner.</p>`)}catch(e){}},6000)}catch(e){}},9000);

/* ---------- 5) Ohne 3D im Querformat: beide Figuren stehen frei in der Mitte (der Gegner war hinter den Skill-Knöpfen versteckt) ---------- */
(function(){const st=document.createElement('style');st.textContent=`#bt.dz173.ls141 #arena:not(.gf3) #ayoW{left:20%!important;bottom:16%!important}
#bt.dz173.ls141 #arena:not(.gf3) #foeW{right:31%!important;bottom:16%!important;width:21%!important;max-width:150px!important}`;document.head.appendChild(st)})();
setInterval(()=>{try{const bt=$('bt');if(bt&&bt.classList.contains('dz173')!==!!DZ)bt.classList.toggle('dz173',!!DZ)}catch(e){}},150);
{const o=dzStart;dzStart=function(){const x=o.apply(this,arguments);try{const bt=$('bt');if(bt&&DZ)bt.classList.add('dz173')}catch(e){}return x}}

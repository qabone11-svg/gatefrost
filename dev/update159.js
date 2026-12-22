/* ===== Update 159: Kampfgefühl – Gegner zucken bei Treffern sichtbar zurück, Treffer-Klänge passend statt Piepsen ===== */
const HIT159={t:-1e9,k:1};
{const o=pop;pop=function(t,who,c){const r=o.apply(this,arguments);try{const s=String(t);if(who==='foe'&&window.GF_3D&&/\d/.test(s)&&!/^\+|AUSGEWICHEN|MISS|GEBLOCKT/i.test(s)&&c!=='heal'){const v=num97(s),n=performance.now();
 const k=(c==='crit'||/KRIT/i.test(s))?1.6:(F&&F.eMax&&v>=F.eMax*.08?1.2:.75);if(n-HIT159.t>140||k>HIT159.k){HIT159.t=n;HIT159.k=k}}}catch(e){}return r}}
/* 3D: Gegner wird bei jedem Treffer kurz weggestossen und federt zurück (nur Verschiebung, die Grafik setzt sie jedes Bild neu) */
setInterval(()=>{const o=window.GF_POSE;if(!o||o.__h159)return;const w=function(gt,kt){const r=o.apply(this,arguments);try{const G3=window.GF_3D;if(G3&&G3.l&&kt===G3.l[1]&&kt.root&&!(typeof DZ!=='undefined'&&DZ&&window.FLIP104>Date.now())){
 const a=(performance.now()-HIT159.t)/260;if(a>=0&&a<1){const e=Math.sin(Math.min(1,a*1.6)*Math.PI*.5)*(1-a)*HIT159.k,dir=kt.root.position.x>=0?1:-1;kt.root.position.x+=dir*.16*e;kt.root.position.y+=.035*e*(1-a)}}}catch(e){}return r};mk144(w,o);w.__h159=1;window.GF_POSE=w},300);
/* Treffer-Klänge aus Update 97 (alte Piepstöne): normale Treffer klingen schon über sfx('hit'), daher nur bei grossen Treffern ein tiefer Aufprall dazu */
hitSnd97=function(kind){try{if(kind==='light'||!S||!S.set||!S.set.fx||!ac())return;const n=performance.now();if(n-SN97<55)return;SN97=n;const t=AC.currentTime;
 if(kind==='crit')gwrap158(SFX149.thud,.8)(t+.01);else gwrap158(SFX149.thud,kind==='hurt'?.75:.6)(t+.01)}catch(e){}};

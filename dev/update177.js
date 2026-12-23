
/* ===== Update 177: Frostschritt ist weg, Owner-Inhalte sieht nur der Owner =====
   Frostschritt war der alte Start-Skill jedes Spielers und stand bei allen unter der Überschrift „Owner-Skills“ (ohne Prüfung, wer spielt).
   Hier wird er aus bestehenden Spielständen entfernt. Neue Spieler bekommen ihn nicht mehr (siehe def() und load()). */
function clean177(){if(!S||!S.sk)return;let ch=false;if('frost' in S.sk){delete S.sk.frost;ch=true}if(S.ske&&'frost' in S.ske){delete S.ske.frost;ch=true}
 if(Array.isArray(S.lo)&&S.lo.includes('frost')){S.lo=S.lo.filter(k=>k!=='frost');ch=true}if(ch)try{save()}catch(e){}}
{const o=render;render=function(){try{clean177()}catch(e){}return o.apply(this,arguments)}}
/* Letzte Sicherung: das Owner-Panel öffnet sich nur beim Owner, egal wie es aufgerufen wird */
{const o=ownOpen;ownOpen=function(){if(!isOwnerName())return;return o.apply(this,arguments)}}

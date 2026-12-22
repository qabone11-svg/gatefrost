/* ===== Update 169: Gelöschte Spieler verschwinden überall aus den Spielerlisten =====
   Die Listen (Gilde einladen, Spielerliste, Arena) wurden zusätzlich aus einem alten Verzeichnis gefüllt, in dem gelöschte Spieler stehen blieben.
   Jetzt zählt nur noch, wer wirklich ein Konto auf dem Server hat. */
{const o=mergeList;mergeList=function(){const r=o.apply(this,arguments);try{if(OLIST&&PLIST){const ok=new Set(OLIST.map(x=>String(x.n).toLowerCase()));PLIST=PLIST.filter(x=>ok.has(String(x.n).toLowerCase()));const el=$('plist');if(el)el.innerHTML=vPlist()}}catch(e){}return r}}

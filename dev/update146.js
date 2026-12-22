
/* ===== Update 146: Skill-Meisterschaft & Evolution – 50 neue Fähigkeiten ersetzen die regulären Skills ===== */
/* ---------- 1) Seltenheiten, Elemente ---------- */
const MR146=[
 {k:'n',n:'Normal',c:'#b8c4d6',max:20,ev:[1,5,10,20],cd:1,m:1.9,xb:20,xa:11},
 {k:'s',n:'Stark',c:'#4aa8ff',max:50,ev:[1,10,25,40,50],cd:2,m:3.4,xb:30,xa:7.5},
 {k:'v',n:'Sehr stark',c:'#b06bff',max:100,ev:[1,25,50,75,100],cd:3,m:5.2,xb:40,xa:4.6},
 {k:'u',n:'Ultimativ',c:'#ffc94a',max:250,ev:[1,50,100,150,250],cd:6,m:8,xb:50,xa:1.8}];
const ME146={feuer:['🔥','Feuermagie','#ff6a2a'],wasser:['💧','Wassermagie','#3aa0ff'],eis:['❄️','Eismagie','#9fe8ff'],wind:['🌪️','Windmagie','#7dffb0'],erde:['🪨','Erdmagie','#c99a5a'],
 dunkel:['🌑','Dunkelheitsmagie','#9a5cff'],licht:['☀️','Lichtmagie','#ffe27a'],blitz:['⚡','Blitzmagie','#ffe14d'],schwert:['⚔️','Schwertkunst','#dff6ff']};
const TN146=[['Grundform','Erste Evolution','Zweite Evolution','Finale Evolution'],['Grundform','Erste Evolution','Zweite Evolution','Dritte Evolution','Finale Evolution'],
 ['Grundform','Erste Evolution','Zweite Evolution','Dritte Evolution','Finale Evolution'],['Erstes Erwachen','Erste Evolution','Zweite Evolution','Dritte Evolution','Absolute Evolution']];
/* ---------- 2) Die 50 Fähigkeiten ----------
   [id, Element, Seltenheit 0-3, Art, Pose/Bewegung, Effekt-Bild, MP, Namen je Evolution, Beschreibung, Neues je Evolution, Werte je Evolution (kumulativ)]
   Art: hit (Schaden), heal, shield, summon, tf (Verwandlung), field (Feld), counter */
const MS146_RAW=[
 /* ===== 10 normale Skills – Max. Level 20 ===== */
 ['ms_feuer_ball','feuer',0,'hit','shot','orb',8,['Feuerball','Brennender Feuerball','Explosiver Feuerball','Azurflamme'],'Wirft einen brennenden Feuerball auf den Gegner.',
  ['','Verursacht zusätzlich Brandschaden.','Explodiert beim Treffer und trifft mehrere Gegner.','Blaue Flammen, höherer Schaden und Rüstungsdurchdringung.'],
  [{},{dot:.03,dotN:3},{aoe:1},{pierce:.3,col:'#3a9bff'}]],
 ['ms_azur_klinge','wasser',0,'hit','shot','wblade',8,['Wasserklinge','Strömende Klinge','Doppelte Wasserklinge','Gezeitenklinge'],'Verschiesst eine scharfe Wasserklinge.',
  ['','Der Gegner wird verlangsamt.','Zwei Wasserklingen auf einmal.','Drei Klingen aus Gezeitenwasser treffen alle Gegner.'],
  [{},{slow:1},{hits:2},{hits:3,aoe:1,col:'#7fe6ff'}]],
 ['ms_eis_pfeil','eis',0,'hit','shot','arrow',8,['Frostpfeil','Gletscherpfeil','Dreifacher Frostpfeil','Polarpfeil'],'Ein Eispfeil, der Gegner verlangsamt.',
  ['','Stärkere Verlangsamung.','Drei Pfeile auf einmal.','Der Polarpfeil friert den Gegner kurz ein.'],
  [{slow:1},{slow:2},{hits:3},{stun:1,col:'#e8fbff'}]],
 ['ms_gewitter_schnitt','wind',0,'hit','shot','wind',8,['Windschnitt','Sturmschnitt','Doppelter Windschnitt','Vakuumklinge'],'Eine schnelle, schneidende Windklinge.',
  ['','Höhere Chance auf kritische Treffer.','Zwei Windklingen.','Eine Vakuumklinge durchdringt die Rüstung.'],
  [{critC:.15},{critC:.3},{hits:2},{hits:3,pierce:.3}]],
 ['ms_erde_faust','erde',0,'hit','dash:thrust','rock',8,['Steinfaust','Granitfaust','Bebende Faust','Titanfaust'],'Verstärkt die Faust mit Gestein und verursacht Nahkampfschaden.',
  ['','Der Gegner wird geschwächt (halber Schaden).','Die Faust lässt den Boden beben und betäubt.','Titanfaust: trifft alle Gegner und durchdringt Rüstung.'],
  [{},{weak:1},{stun:1},{aoe:1,pierce:.2}]],
 ['ms_schatten_klaue','dunkel',0,'hit','dash:thrust','claw',8,['Schattenklaue','Blutende Klaue','Doppelklaue','Klaue der Leere'],'Greift den Gegner mit einer Schattenklaue an.',
  ['','Der Gegner blutet.','Zwei Klauenhiebe.','Die Klaue der Leere stiehlt Leben.'],
  [{},{dot:.025,dotN:3},{hits:2},{hits:3,steal:.2,col:'#c24dff'}]],
 ['ms_licht_puls','licht',0,'heal','heal','heal',9,['Heiliger Puls','Wärmender Puls','Segenspuls','Engelslicht'],'Heilt einen kleinen Teil der eigenen HP.',
  ['','Heilt danach noch über einige Runden.','Stärkere Heilung und etwas Mana.','Engelslicht: grosse Heilung.'],
  [{heal:.12},{heal:.15,regen:.03,regenN:3},{heal:.18,mpH:.1},{heal:.25,regen:.05,regenN:4,col:'#fff6c8'}]],
 ['ms_blitz_keil','blitz',0,'hit','sky','bolt',8,['Donnerkeil','Geladener Donnerkeil','Gabelblitz','Himmelsdonner'],'Ein Blitzschlag mit kurzer Betäubungschance.',
  ['','Höhere Betäubungschance.','Der Blitz gabelt sich: zwei Treffer.','Himmelsdonner trifft alle Gegner.'],
  [{stunC:.2},{stunC:.35},{hits:2},{hits:3,aoe:1,stunC:.5,col:'#fff6a0'}]],
 ['ms_klinge_hieb','schwert',0,'hit','dash:crescent','slash',8,['Schnellhieb','Lichtschnitt','Doppelhieb','Augenblick-Schnitt'],'Ein schneller Schwerthieb mit erhöhtem kritischem Schaden.',
  ['','Trifft immer kritisch.','Zwei Hiebe.','Augenblick-Schnitt: drei Hiebe, durchdringt Rüstung.'],
  [{critC:.4},{crit:1},{hits:2},{hits:3,pierce:.2}]],
 ['ms_klinge_schritt','schwert',0,'hit','dash:behead','tp',8,['Phantomschritt','Schattenschritt','Doppelschritt','Geisterschritt'],'Teleportiert dich hinter den Gegner für einen Nahkampfangriff.',
  ['','Danach weichst du dem nächsten Angriff aus.','Zwei Angriffe aus dem Schatten.','Geisterschritt: drei kritische Treffer.'],
  [{},{dodge:1},{hits:2},{hits:3,crit:1}]],
 /* ===== 10 starke Skills – Max. Level 50 ===== */
 ['ms_feuer_drache','feuer',1,'hit','both','dragon',16,['Infernodrache','Glutdrache','Zwillingsdrachen','Höllendrache','König der Asche'],'Beschwört einen Feuerdrachen, der Gegner verbrennt.',
  ['','Heisserer Brand.','Zwei Drachen greifen an.','Der Höllendrache trifft alle Gegner.','Der König der Asche: goldenes Feuer, gewaltiger Brand.'],
  [{dot:.03,dotN:3},{dot:.04,dotN:4},{hits:2},{aoe:1},{hits:3,dot:.06,dotN:5,col:'#ffd040'}]],
 ['ms_azur_strudel','wasser',1,'hit','both','vortex',17,['Tiefenstrudel','Mahlstrom','Doppelstrudel','Schlund der Tiefe','Ewiger Mahlstrom'],'Ein Wasserstrudel zieht mehrere Gegner zusammen und verursacht wiederholten Schaden.',
  ['','Mehr Treffer.','Gegner werden verlangsamt.','Der Schlund zieht weiter: Schaden über Zeit.','Ewiger Mahlstrom: mehr Treffer, längere Wirkung.'],
  [{hits:3,aoe:1},{hits:4},{slow:2},{dot:.03,dotN:3},{hits:6,slow:3,col:'#2a6bff'}]],
 ['ms_eis_kerker','eis',1,'hit','ground','cage',18,['Eisgefängnis','Kristallkerker','Gletschergruft','Ewiges Eisgrab','Sarg des Winters'],'Sperrt einen Gegner vorübergehend in einem Eisgefängnis ein.',
  ['','Länger eingesperrt.','Die Kälte verursacht Schaden über Zeit.','Noch länger eingesperrt.','Sarg des Winters: sperrt die ganze Gruppe ein.'],
  [{stun:1},{stun:2},{dot:.03,dotN:3},{stun:3},{aoe:1,dot:.04,col:'#ffffff'}]],
 ['ms_gewitter_klingen','wind',1,'hit','both','blades',17,['Sturmklingen','Wirbelklingen','Orkanklingen','Zyklonklingen','Klingen des Himmelssturms'],'Mehrere Windklingen greifen gleichzeitig an.',
  ['','Mehr Klingen.','Noch mehr Klingen.','Die Klingen treffen alle Gegner.','Acht Klingen, durchdringen die Rüstung.'],
  [{hits:3},{hits:4},{hits:5},{hits:6,aoe:1},{hits:8,pierce:.2}]],
 ['ms_erde_waechter','erde',1,'summon','ground','golem',18,['Erdwächter','Felswächter','Granitkoloss','Bergwächter','Urgestein-Wächter'],'Beschwört einen schützenden Steingolem, der an deiner Seite kämpft.',
  ['','Der Wächter bleibt länger und schlägt härter zu.','Stärkerer Schutz für dich.','Der Bergwächter fängt mehr Schaden ab.','Zwei Urgestein-Wächter kämpfen für dich.'],
  [{sum:{n:4,m:.7,c:1,g:.15,i:'🗿'}},{sum:{n:5,m:.9}},{sum:{n:6,m:1.1,g:.2}},{sum:{n:7,m:1.3,g:.25}},{sum:{n:8,m:1.5,g:.3,c:2}}]],
 ['ms_schatten_henker','dunkel',1,'hit','dash:behead','exec',17,['Schattenhinrichtung','Henkersschatten','Todesurteil der Nacht','Seelenernte','Ende im Schatten'],'Verursacht erhöhten Schaden bei Gegnern mit niedrigen HP.',
  ['','Noch mehr Schaden bei schwachen Gegnern.','Normale Gegner unter 15% HP sterben sofort.','Du erntest Leben vom Gegner.','Ende im Schatten: immer kritisch, tödlicher unter 25%.'],
  [{execM:1},{execM:1.5},{exec:.15},{steal:.2,exec:.2},{crit:1,exec:.25,steal:.3,col:'#e04dff'}]],
 ['ms_licht_barriere','licht',1,'shield','heal','barrier',17,['Göttliche Barriere','Heiliger Schild','Lichtbastion','Engelswall','Unantastbare Aura'],'Erzeugt einen Schild, der eingehenden Schaden absorbiert.',
  ['','Stärkerer Schild.','Der Schild wirft Schaden zurück.','Noch stärkerer Schild, mehr Rückwurf.','Unantastbare Aura: riesiger Schild, heilt dich zusätzlich.'],
  [{sh:.25},{sh:.32},{sh:.4,refl:.2},{sh:.5,refl:.3},{sh:.6,refl:.4,heal:.1,col:'#fff3b0'}]],
 ['ms_blitz_kette','blitz',1,'hit','shot','chain',17,['Kettenblitz','Springender Blitz','Gewitterkette','Donnerkette','Himmelskette'],'Ein Blitz springt zwischen mehreren Gegnern.',
  ['','Ein Sprung mehr.','Chance auf Betäubung.','Noch mehr Sprünge.','Himmelskette: sechs Sprünge, durchdringt Rüstung.'],
  [{hits:3,aoe:1},{hits:4},{stunC:.25},{hits:5,stunC:.3},{hits:6,stunC:.4,pierce:.2}]],
 ['ms_klinge_tausend','schwert',1,'hit','dash:multi','cuts',16,['Tausend Schnitte','Klingenwirbel','Zehntausend Schnitte','Klingensturm','Unendlicher Schnitt'],'Eine extrem schnelle Serie von Schwerthieben.',
  ['','Mehr Hiebe.','Noch mehr Hiebe.','Zehn Hiebe in einem Atemzug.','Unendlicher Schnitt: zwölf kritische Hiebe.'],
  [{hits:5},{hits:6},{hits:8},{hits:10},{hits:12,crit:1}]],
 ['ms_klinge_konter','schwert',1,'counter','both','mirror',16,['Konter-Phantom','Spiegelphantom','Vergeltungsphantom','Phantomkonter','Der Unberührbare'],'Weicht dem nächsten Angriff aus und kontert automatisch.',
  ['','Härterer Konter.','Weicht zwei Angriffen aus.','Noch härterer Konter.','Der Unberührbare: drei Konter in Folge.'],
  [{ctr:{n:1,m:2}},{ctr:{m:2.6}},{ctr:{n:2,m:3}},{ctr:{m:3.6}},{ctr:{n:3,m:4.5}}]],
 /* ===== 10 sehr starke Skills – Max. Level 100 ===== */
 ['ms_feuer_meteor','feuer',2,'hit','sky','meteor',27,['Purpurmeteor','Brennender Meteor','Meteorschauer','Doppelmeteor','Apokalypse-Meteor'],'Ein brennender Meteor stürzt auf das Kampffeld und verursacht massiven Flächenschaden.',
  ['','Der Meteor hinterlässt brennenden Boden.','Ein ganzer Meteorschauer.','Mehr Meteore.','Apokalypse: fünf Meteore und eine Betäubung.'],
  [{aoe:1},{dot:.04,dotN:3},{hits:3},{hits:4},{hits:5,stun:1,col:'#ffcf3a'}]],
 ['ms_azur_welle','wasser',2,'hit','both','wave',27,['Ozeanherrschaft','Flutwelle','Gezeitenzorn','Doppelte Flut','Herrscher der Meere'],'Eine gewaltige Flutwelle trifft alle Gegner im Wirkungsbereich.',
  ['','Gegner werden verlangsamt.','Gegner werden geschwächt.','Zwei Flutwellen.','Herrscher der Meere: die Flut betäubt.'],
  [{hits:2,aoe:1},{hits:3,slow:1},{slow:2,weak:1},{hits:4},{hits:5,stun:1,col:'#0b5cff'}]],
 ['ms_eis_null','eis',2,'hit','ground','freeze',28,['Absoluter Nullpunkt','Eiszeit','Frostkern','Gefrorene Ewigkeit','Nullpunkt der Welt'],'Friert Gegner vorübergehend ein und verursacht massiven Frostschaden.',
  ['','Die Kälte schadet über Zeit.','Friert die ganze Gruppe länger ein.','Durchdringt die Rüstung.','Nullpunkt der Welt: zerschmettert schwache Gegner.'],
  [{stun:2},{dot:.03,dotN:3},{stun:3,aoe:1},{pierce:.3},{stun:4,exec:.15,col:'#ffffff'}]],
 ['ms_gewitter_tornado','wind',2,'hit','sky','tornado',27,['Himmelstornado','Doppeltornado','Sturmsäule','Himmelsmahlstrom','Tornado der Götter'],'Ein riesiger Tornado hebt Gegner in die Luft und verursacht wiederholten Schaden.',
  ['','Zwei Tornados.','Die Sturmsäule hält Gegner in der Luft (Betäubung).','Mehr Treffer.','Tornado der Götter: neun Treffer, durchdringt Rüstung.'],
  [{hits:4,aoe:1},{hits:5},{hits:6,stun:1},{hits:7},{hits:9,pierce:.3,col:'#eafff4'}]],
 ['ms_erde_titan','erde',2,'tf','ground','titan',26,['Titanen-Erwachen','Steinpanzer','Titanenrüstung','Unzerstörbarer Titan','Titanenkönig'],'Verwandelt deinen Körper vorübergehend in eine Titanenrüstung und erhöht deine Verteidigung.',
  ['','Mehr Verteidigung, längere Dauer.','Wirft Schaden zurück.','Mehr Angriffskraft.','Titanenkönig: gewaltige Verteidigung und Stärke.'],
  [{tf:{d:12,def:.35,atk:.1,col:'#c99a5a'}},{tf:{d:14,def:.4}},{tf:{d:16,def:.45,refl:.15}},{tf:{d:18,def:.5,atk:.2}},{tf:{d:22,def:.6,atk:.3,refl:.25,crown:1}}]],
 ['ms_schatten_legion','dunkel',2,'summon','both','legion',27,['Legion des Abgrunds','Schattenkrieger','Schattenritter','Schattenlegion','Armee der Nacht'],'Beschwört drei Schattenkrieger, die selbstständig an deiner Seite kämpfen.',
  ['','Die Krieger schlagen härter zu.','Die Krieger stehlen Leben.','Vier Krieger.','Armee der Nacht: fünf Krieger.'],
  [{sum:{n:4,m:.6,c:3,i:'👤'}},{sum:{n:5,m:.75}},{sum:{n:6,m:.9,st:.15}},{sum:{c:4,m:1}},{sum:{c:5,n:7,m:1.15}}]],
 ['ms_licht_urteil','licht',2,'hit','sky','rays',27,['Himmlisches Urteil','Lichtstrahlen','Strahlengericht','Sonnenurteil','Gericht der Himmel'],'Mehrere mächtige Lichtstrahlen fallen vom Himmel und treffen die Gegner.',
  ['','Mehr Strahlen.','Das Licht heilt dich ein wenig.','Der Gegner wird geschwächt.','Gericht der Himmel: acht kritische Strahlen.'],
  [{hits:3,aoe:1},{hits:4},{hits:5,heal:.05},{hits:6,weak:1},{hits:8,crit:1}]],
 ['ms_blitz_gott','blitz',2,'tf','sky','thunderbody',26,['Donnergott-Modus','Geladener Körper','Blitzkörper','Donnergott','Herr der Stürme'],'Erhöht vorübergehend Geschwindigkeit, Angriffsgeschwindigkeit und Angriffskraft.',
  ['','Längere Dauer.','Normale Angriffe entladen Blitze.','Mehr Angriffskraft und Ausweichen.','Herr der Stürme: maximale Geschwindigkeit.'],
  [{tf:{d:12,atk:.25,dodge:.15,col:'#ffe14d',eyes:'#fff07a'}},{tf:{d:15}},{tf:{na:.4}},{tf:{atk:.35,dodge:.25}},{tf:{d:20,atk:.45,dodge:.3,na:.7}}]],
 ['ms_klinge_dimension','schwert',2,'hit','dash:cross','rift',26,['Dimensionsschnitt','Raumschnitt','Riss der Welten','Doppelter Riss','Ende der Dimension'],'Durchschneidet den Raum und ignoriert einen Teil der gegnerischen Verteidigung.',
  ['','Mehr Durchdringung.','Zwei Schnitte.','Immer kritisch.','Ende der Dimension: drei Schnitte, volle Durchdringung.'],
  [{pierce:.4},{pierce:.5},{hits:2,pierce:.6},{crit:1,pierce:.7},{hits:3,pierce:.9,col:'#ff3b6a'}]],
 ['ms_klinge_armee','schwert',2,'hit','dash:multi','clones',27,['Phantomarmee','Sieben Phantome','Phantomlegion','Spiegelheer','Armee der Klingen'],'Erzeugt fünf Abbilder von dir, die den Gegner gleichzeitig angreifen.',
  ['','Mehr Abbilder.','Kritische Treffer.','Acht Abbilder.','Armee der Klingen: zehn Abbilder treffen alle Gegner.'],
  [{hits:5},{hits:6},{hits:7,crit:1},{hits:8},{hits:10,aoe:1}]],
 /* ===== 20 ultimative Skills – Max. Level 250 ===== */
 ['ms_feuer_schwarzsonne','feuer',3,'hit','sky','blacksun',42,['Apokalypse der Schwarzen Sonne','Schwarze Korona','Sonnenfinsternis','Doppelte Schwarze Sonne','Ende aller Sonnen'],'Erschafft eine gigantische schwarze Sonne über dem Kampffeld, die explodiert und alle Gegner verbrennt.',
  ['Die schwarze Sonne verbrennt alle Gegner.','Zwei Explosionen.','Die Finsternis betäubt.','Zwei schwarze Sonnen.','Ende aller Sonnen: fünf Explosionen, durchdringt alles.'],
  [{aoe:1,dot:.05,dotN:4},{hits:2},{hits:3,stun:1},{hits:4},{hits:5,pierce:.5,dot:.08,col:'#ff2a00'}]],
 ['ms_feuer_phoenix','feuer',3,'summon','heal','phoenix',44,['Ewiger Phönix','Phönixfeder','Phönixschwingen','Goldener Phönix','Unsterblicher Phönix'],'Beschwört einen gigantischen Phönix. Solange er lebt, entkommst du einmal dem Tod.',
  ['Der Phönix kämpft mit und rettet dich einmal vor dem Tod.','Der Phönix heilt dich beim Erscheinen.','Phönixschwingen: stärkere Angriffe, längere Dauer.','Goldener Phönix: du kehrst mit mehr HP zurück.','Unsterblicher Phönix: gewaltige Feuerangriffe.'],
  [{sum:{n:6,m:1,c:1,i:'🦅',rev:.3}},{heal:.15},{sum:{n:8,m:1.3}},{sum:{rev:.5,m:1.5}},{sum:{n:10,m:2,rev:.6},heal:.25}]],
 ['ms_azur_leviathan','wasser',3,'hit','both','leviathan',43,['Leviathans Grimm','Seeschlange','Leviathan','Leviathan-König','Urleviathan'],'Ein gigantischer Wasserdrache verschlingt das Kampffeld und verursacht mehrere Schadenswellen.',
  ['Drei Schadenswellen.','Vier Wellen.','Die Flut verlangsamt.','Sechs Wellen.','Urleviathan: acht Wellen und eine Betäubung.'],
  [{hits:3,aoe:1},{hits:4},{hits:5,slow:2},{hits:6},{hits:8,stun:1,col:'#003cff'}]],
 ['ms_azur_tiefe','wasser',3,'field','ground','underwater',42,['Ozean der Tiefe','Versunkene Welt','Tiefsee-Dimension','Schwarzer Ozean','Ozean ohne Grund'],'Erschafft eine Unterwasserdimension, in der Gegner langsamer werden und ständig Schaden erhalten.',
  ['Gegner sind langsamer und nehmen Schaden.','Mehr Schaden.','Längere Dauer.','Gegner werden zusätzlich geschwächt.','Ozean ohne Grund: maximaler Druck.'],
  [{fd:{d:14,dot:.04,slow:1,col:'#0a3a8a'}},{fd:{dot:.05}},{fd:{d:18}},{fd:{weak:1,dot:.06}},{fd:{d:24,dot:.08}}]],
 ['ms_eis_monarch','eis',3,'tf','sky','monarch',44,['Erwachen des Frostmonarchen','Frostkönig','Frostkaiser','Ewiger Frostmonarch','Absoluter Frostherrscher'],'Verwandelt dich in einen Frostherrscher. Eisfähigkeiten werden verstärkt, du erhältst eine Frost-Aura.',
  ['Blaue Aura und stärkere Eisangriffe.','Eisrüstung: Gegner in der Nähe werden verlangsamt.','Eisflügel und verstärkte Frostangriffe.','Zwei Frostwächter kämpfen an deiner Seite.','Eiskrone, weisse Aura und eine eigene Frost-Dimension.'],
  [{tf:{d:14,atk:.25,elB:.4,col:'#5cd6ff',eyes:'#7fe6ff'}},{tf:{def:.2,slow:1}},{tf:{d:18,atk:.35,wings:'#9fe8ff'}},{sum:{n:6,m:.9,c:2,i:'🧊'}},{tf:{d:22,atk:.5,elB:.6,crown:1,col:'#ffffff'}}]],
 ['ms_eis_winter','eis',3,'field','ground','winter',42,['Ewiger Winter','Schneesturm','Weisse Stille','Eiszeit der Welt','Ende des Frühlings'],'Das ganze Kampffeld gefriert. Gegner werden langsamer und erhalten ständig Frostschaden.',
  ['Gegner sind langsamer und frieren.','Mehr Frostschaden.','Gegner werden geschwächt.','Längere Dauer.','Ende des Frühlings: alles erstarrt.'],
  [{fd:{d:14,dot:.04,slow:1,col:'#bff4ff'}},{fd:{dot:.055}},{fd:{weak:1}},{fd:{d:20}},{fd:{d:24,dot:.08,stun:1}}]],
 ['ms_gewitter_katastrophe','wind',3,'hit','sky','catastrophe',43,['Himmelskatastrophe','Klingensturm','Sturm der hundert Klingen','Himmelsriss','Weltensturm'],'Beschwört einen gigantischen Sturm mit Hunderten schneidenden Windklingen.',
  ['Sechs Klingenwellen.','Acht Wellen.','Zehn Wellen.','Der Himmelsriss betäubt.','Weltensturm: fünfzehn Wellen, durchdringt alles.'],
  [{hits:6,aoe:1},{hits:8},{hits:10},{hits:12,stun:1},{hits:15,pierce:.4}]],
 ['ms_gewitter_kaiser','wind',3,'tf','sky','stormemperor',43,['Sturmkaiser','Sturmläufer','Sturmfürst','Kaiser der Lüfte','Herr aller Winde'],'Verwandelt dich in einen Sturmherrscher: extreme Geschwindigkeit, mehr Ausweichen, stärkere Windangriffe.',
  ['Wind-Aura, du schwebst.','Mehr Ausweichen.','Sturmflügel und stärkere Angriffe.','Normale Angriffe erzeugen Windklingen.','Herr aller Winde: kaum noch zu treffen.'],
  [{tf:{d:14,dodge:.3,atk:.2,elB:.3,float:1,col:'#7dffb0'}},{tf:{dodge:.4}},{tf:{d:18,atk:.3,wings:'#c8ffe0'}},{tf:{na:.5}},{tf:{d:22,dodge:.55,atk:.4}}]],
 ['ms_erde_urtitan','erde',3,'summon','ground','primtitan',44,['Urtitan','Erwachter Titan','Magmatitan','Zwei Titanen','Titan der Welt'],'Beschwört einen gigantischen uralten Titanen, der selbstständig an deiner Seite kämpft.',
  ['Der Titan kämpft und schützt dich.','Härtere Schläge.','Glühende Risse: Brandschaden.','Ein zweiter Titan erwacht.','Titan der Welt: zerschmettert alles.'],
  [{sum:{n:6,m:1.6,c:1,g:.2,i:'🗿'}},{sum:{m:1.9}},{sum:{n:8,m:2.2}},{sum:{c:2}},{sum:{n:10,m:3,g:.3}}]],
 ['ms_erde_weltbrecher','erde',3,'hit','ground','quake',43,['Weltenbrecher','Erdspalter','Kontinentbrecher','Kernbeben','Weltenende'],'Zerbricht den Boden unter allen Gegnern, verursacht massiven Flächenschaden und senkt ihre Verteidigung.',
  ['Gegner werden geschwächt.','Zwei Beben.','Drei Beben.','Das Kernbeben betäubt.','Weltenende: fünf Beben, durchdringt alles.'],
  [{aoe:1,weak:1},{hits:2},{hits:3,weak:2},{hits:4,stun:1},{hits:5,pierce:.4}]],
 ['ms_schatten_kaiser','dunkel',3,'tf','both','abyss',44,['Kaiser des Abgrunds','Schattenfürst','Schattenkönig','Schattenkaiser','Monarch der Schatten'],'Beschwört eine Schattenarmee und verwandelt dich in einen Herrscher der Dunkelheit.',
  ['Schwarz-violette Aura, leuchtende Augen und drei Schattenkrieger.','Mehr Angriffskraft.','Vier Schattenkrieger.','Schattenflügel, du stiehlst Leben.','Monarch der Schatten: eine ganze Armee.'],
  [{tf:{d:14,atk:.3,col:'#7a3cff',eyes:'#b06bff'},sum:{n:5,m:.6,c:3,i:'👤'}},{tf:{atk:.4}},{sum:{c:4,m:.75}},{tf:{wings:'#3a1a6a',st:.15}},{tf:{d:20,atk:.55},sum:{c:6,n:7,m:.9}}]],
 ['ms_schatten_singularitaet','dunkel',3,'hit','both','blackhole',43,['Singularität der Leere','Schwarzes Loch','Ereignishorizont','Doppelte Singularität','Urknall'],'Erschafft ein schwarzes Loch, das Gegner anzieht, schwächt und explodiert.',
  ['Das Loch schwächt und explodiert.','Drei Treffer.','Der Ereignishorizont betäubt.','Fünf Treffer.','Urknall: vernichtet schwache Gegner.'],
  [{hits:2,aoe:1,weak:1},{hits:3},{hits:4,stun:1},{hits:5},{hits:6,pierce:.4,exec:.1}]],
 ['ms_licht_aufstieg','licht',3,'tf','heal','ascension',44,['Göttlicher Aufstieg','Engelsflügel','Seraph','Erzengel','Göttlichkeit'],'Verleiht dir goldene Flügel, regeneriert HP und Mana und verstärkt alle Lichtfähigkeiten.',
  ['Goldene Aura, Heilung über Zeit.','Goldene Engelsflügel.','Mehr Heilung und Mana.','Lichtfähigkeiten noch stärker.','Göttlichkeit: du schwebst, gewaltige Regeneration.'],
  [{tf:{d:15,regen:.04,mpR:.05,elB:.4,col:'#ffe27a',eyes:'#fff3b0'},heal:.15},{tf:{wings:'#ffe9a8'}},{tf:{regen:.06,mpR:.08}},{tf:{elB:.7,atk:.2}},{tf:{d:22,regen:.08,float:1,crown:1},heal:.3}]],
 ['ms_licht_himmelsurteil','licht',3,'hit','sky','swordrain',43,['Urteil des Himmels','Hundert Klingen','Tausend Lichtschwerter','Himmelsportal','Letztes Gericht'],'Hunderte goldene Schwerter fallen vom Himmel und treffen alle Gegner.',
  ['Sechs Schwertwellen.','Acht Wellen.','Zehn Wellen.','Kritische Treffer.','Letztes Gericht: fünfzehn Wellen, durchdringt alles.'],
  [{hits:6,aoe:1},{hits:8},{hits:10},{hits:12,crit:1},{hits:15,pierce:.4}]],
 ['ms_blitz_goetterschnelle','blitz',3,'tf','sky','godspeed',43,['Erwachen der Götterschnelle','Blitzschritt','Göttliche Schnelle','Jenseits der Zeit','Schneller als das Licht'],'Du bewegst dich mit extremer Geschwindigkeit. Normale Angriffe verursachen zusätzlichen Blitzschaden.',
  ['Blitz-Aura, normale Angriffe mit Blitzschaden.','Mehr Ausweichen.','Stärkere Blitze.','Längere Dauer.','Schneller als das Licht: gewaltige Blitze bei jedem Angriff.'],
  [{tf:{d:14,dodge:.3,atk:.2,na:.6,col:'#9a7bff',eyes:'#e0d4ff'}},{tf:{dodge:.4}},{tf:{na:.9}},{tf:{d:20,atk:.3}},{tf:{d:22,na:1.4,dodge:.5}}]],
 ['ms_blitz_donnerzorn','blitz',3,'hit','sky','thundergod',43,['Zorn des Donnergottes','Gewitterzorn','Blitzkaskade','Donnersturm','Weltgewitter'],'Ein gewaltiger Blitz trifft das Kampffeld und löst eine Kettenreaktion weiterer Blitze aus.',
  ['Vier Blitze, Chance auf Betäubung.','Sechs Blitze.','Höhere Betäubungschance.','Acht Blitze.','Weltgewitter: zwölf Blitze, durchdringt alles.'],
  [{hits:4,aoe:1,stunC:.3},{hits:6},{stunC:.5},{hits:8},{hits:12,pierce:.4,stunC:.6}]],
 ['ms_klinge_realitaet','schwert',3,'hit','dash:sovereign','realityrift',42,['Durchtrennung der Realität','Realitätsriss','Weltenschnitt','Schnitt durch die Zeit','Ende der Realität'],'Ein gewaltiger Schwerthieb spaltet den Raum und ignoriert einen grossen Teil der Verteidigung.',
  ['Ignoriert viel Verteidigung.','Zwei Schnitte.','Immer kritisch.','Drei Schnitte.','Ende der Realität: vier Schnitte, ignoriert alles.'],
  [{pierce:.6},{hits:2,pierce:.7},{crit:1,pierce:.8},{hits:3},{hits:4,pierce:1}]],
 ['ms_klinge_domaene','schwert',3,'hit','dash:spin','domain',43,['Domäne der unendlichen Klingen','Klingenreich','Tausend schwebende Klingen','Klingenkosmos','Unendliche Klingen'],'Erschafft eine Dimension voller schwebender Schwerter, die den Gegner aus allen Richtungen angreifen.',
  ['Acht Klingenangriffe.','Zehn Angriffe.','Zwölf Angriffe.','Kritische Treffer.','Unendliche Klingen: achtzehn Angriffe, durchdringt alles.'],
  [{hits:8,aoe:1},{hits:10},{hits:12},{hits:14,crit:1},{hits:18,pierce:.4}]],
 ['ms_klinge_vorwarnung','schwert',3,'hit','dash:multi','invisible',42,['Ohne Vorwarnung','Unsichtbare Klinge','Lautloser Schnitt','Hundert unsichtbare Schnitte','Das Ende kommt still'],'Du verschwindest, teleportierst dich mehrfach um den Gegner und führst unsichtbare Schwerthiebe aus. Der Schaden kommt am Ende auf einmal.',
  ['Sechs unsichtbare kritische Schnitte.','Acht Schnitte.','Zehn Schnitte.','Zwölf Schnitte.','Das Ende kommt still: fünfzehn Schnitte, durchdringt alles.'],
  [{hits:6,crit:1},{hits:8},{hits:10},{hits:12},{hits:15,pierce:.4}]],
 ['ms_klinge_souveraen','schwert',3,'tf','dash:sovereign','swordsov',44,['Absolute Schwertherrschaft','Schwertaura','Schwertkönig','Schwertkaiser','Schwertsouverän'],'Du erwachst zum Schwertsouverän: Schwertfähigkeiten werden stärker, normale Angriffe erzeugen Energieklingen, Abklingzeiten sinken.',
  ['Gold-weisse Aura, normale Angriffe mit Energieklingen.','Stärkere Schwertfähigkeiten.','Kürzere Abklingzeiten für Schwertfähigkeiten.','Schwebende Schwerter: stärkere Energieklingen.','Schwertsouverän: die vollendete Verwandlung.'],
  [{tf:{d:14,atk:.25,na:.5,elB:.4,cdr:1,col:'#fff3c4',eyes:'#ffffff'}},{tf:{elB:.6}},{tf:{cdr:2,d:17}},{tf:{na:.8,crown:1}},{tf:{d:22,atk:.4,elB:.9,na:1.2}}]]
];
const MS146={},MSL146=[];
MS146_RAW.forEach(([id,el,r,kind,pose,vis,mp,names,d,td,tiers])=>{const o={id,el,r,kind,pose,vis,mp,names,d,td,tiers,R:MR146[r],E:ME146[el]};MS146[id]=o;MSL146.push(o)});
const isMS146=id=>!!MS146[id];
/* ---------- 3) Spielstand: 10 Skills, Level, XP, Einsätze, 7 ausgerüstet ---------- */
function rnd146(n){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}catch(e){return Math.floor(Math.random()*n)}}
function pick146(list,k){const a=list.slice(),o=[];while(o.length<k&&a.length)o.push(a.splice(rnd146(a.length),1)[0]);return o}
function ms146(){if(!S)return null;let M=S.ms146;if(!M||typeof M!=='object'||!Array.isArray(M.set)||M.set.length!==10||M.set.some(id=>!MS146[id])){
  const by=r=>MSL146.filter(x=>x.r===r).map(x=>x.id),set=[...pick146(by(0),1),...pick146(by(1),3),...pick146(by(2),3),...pick146(by(3),3)];
  M={v:1,set,lv:{},xp:{},tx:{},uses:{},eq:[set[0],set[1],set[2],set[3],set[4],set[5],set[7]],seen:{}};set.forEach(id=>{M.lv[id]=1;M.xp[id]=0;M.tx[id]=0;M.uses[id]=0});S.ms146=M}
 for(const k of ['lv','xp','tx','uses','seen'])if(!M[k]||typeof M[k]!=='object')M[k]={};
 if(!Array.isArray(M.eq))M.eq=[];M.eq=M.eq.filter((id,i,a)=>(M.set.includes(id)||(Array.isArray(M.gift)&&M.gift.includes(id)&&MS146[id]))&&a.indexOf(id)===i).slice(0,7);
 M.set.forEach(id=>{M.lv[id]=Math.max(1,Math.min(MS146[id].R.max,(+M.lv[id])|0||1));if(!(M.xp[id]>=0))M.xp[id]=0;if(!(M.tx[id]>=0))M.tx[id]=0;if(!(M.uses[id]>=0))M.uses[id]=0;if(S.sk&&S.sk[id]!==1)S.sk[id]=1});
 return M}
const lv146=id=>{const M=ms146();return M&&M.lv[id]||1};
/* XP bis zum nächsten Level (steigt mit jedem Level) */
const need146=(id,l)=>{const R=MS146[id].R;return Math.round(R.xb+R.xa*Math.pow(l,1.25))};
const total146=id=>{let t=0;const R=MS146[id].R;for(let l=1;l<R.max;l++)t+=need146(id,l);return t};
const TOT146={};MSL146.forEach(x=>TOT146[x.id]=total146(x.id));
const tier146=(id,l)=>{const ev=MS146[id].R.ev;let t=0;for(let i=0;i<ev.length;i++)if(l>=ev[i])t=i;return t};
/* Werte einer Fähigkeit auf einem Level (Evolutionen addieren sich) */
function cfg146(id,l){const X=MS146[id],R=X.R;l=l||lv146(id);const t=tier146(id,l),c={hits:1};
 for(let i=0;i<=t;i++){const a=X.tiers[i]||{};for(const k in a){const v=a[k];if(v&&typeof v==='object'&&!Array.isArray(v))c[k]=Object.assign({},c[k]||{},v);else c[k]=v}}
 const g=1+2*(l-1)/Math.max(1,R.max-1),h=c.hits||1,support=X.kind!=='hit';
 c.t=t;c.l=l;c.n=X.names[t]||X.names[0];c.col=c.col||X.E[2];c.g=g;
 c.mTot=R.m*g*(1+.25*(h-1))*(1+(c.pierce||0)*.5);c.m=+(c.mTot/(1+.8*(h-1))).toFixed(3);
 c.mp=X.mp;c.cd=Math.max(0,R.cd-(t>=R.ev.length-1&&X.r<3?1:0)-(X.r===3&&t>=2?1:0));
 const sc=k=>c[k]?Object.assign(c[k],{}):null;
 if(c.sum){c.sum=Object.assign({n:4,m:.7,c:1,i:'👤'},c.sum);c.sum.m=+(c.sum.m*g).toFixed(3)}
 if(c.tf){c.tf=Object.assign({d:12},c.tf)}
 if(c.fd){c.fd=Object.assign({d:12,dot:.04},c.fd);c.fd.dot=+(c.fd.dot*(.75+.25*g)).toFixed(4)}
 if(c.ctr){c.ctr=Object.assign({n:1,m:2},c.ctr);c.ctr.m=+(c.ctr.m*g).toFixed(3)}
 if(c.heal)c.heal=+(c.heal*(.8+.2*g)).toFixed(3);if(c.sh)c.sh=+(c.sh*(.8+.2*g)).toFixed(3);if(c.regen)c.regen=+(c.regen*(.8+.2*g)).toFixed(4);
 if(c.dot)c.dot=+(c.dot*(.8+.2*g)).toFixed(4);
 c.support=support;return c}
/* Beschreibung der aktuellen Wirkung (für Menü) */
function eff146(id,c){c=c||cfg146(id);const X=MS146[id],P=[],pc=v=>Math.round(v*100)+'%';
 if(X.kind==='hit'){P.push(`Schaden ×${c.m.toFixed(1)}${c.hits>1?' × '+c.hits+' Treffer':''}`)}
 if(c.aoe)P.push('trifft alle Gegner');if(c.pierce)P.push('Durchdringung '+pc(c.pierce));if(c.crit)P.push('immer kritisch');else if(c.critC)P.push('+'+pc(c.critC)+' Krit');
 if(c.dot)P.push(`Brand/Blutung ${pc(c.dot)} × ${c.dotN||3}`);if(c.slow)P.push('verlangsamt');if(c.stun)P.push(`betäubt ${c.stun} Runde${c.stun>1?'n':''}`);if(c.stunC)P.push(pc(c.stunC)+' Betäubungschance');
 if(c.weak)P.push('schwächt Gegner');if(c.exec)P.push('Hinrichtung unter '+pc(c.exec));if(c.execM)P.push('+'+pc(c.execM)+' gegen schwache Gegner');if(c.steal)P.push('Lebensraub '+pc(c.steal));
 if(c.heal)P.push('heilt '+pc(c.heal)+' HP');if(c.regen)P.push(`+${pc(c.regen)} HP pro Runde`);if(c.mpH)P.push('+'+pc(c.mpH)+' Mana');if(c.dodge)P.push('weicht dem nächsten Angriff aus');
 if(c.sh)P.push('Schild '+pc(c.sh)+' der HP');if(c.refl)P.push('wirft '+pc(c.refl)+' zurück');
 if(c.sum){const s=c.sum;P.push(`${s.c>1?s.c+'× ':''}${s.i} Beschwörung · ${s.n} Runden · Schaden ×${s.m.toFixed(1)}${s.g?' · schützt '+pc(s.g):''}${s.rev?' · rettet dich mit '+pc(s.rev)+' HP':''}`)}
 if(c.tf){const f=c.tf;P.push(`Verwandlung ${f.d} s`);if(f.atk)P.push('+'+pc(f.atk)+' Schaden');if(f.def)P.push('−'+pc(f.def)+' erlittener Schaden');if(f.dodge)P.push(pc(f.dodge)+' Ausweichen');if(f.na)P.push('Angriffe +'+pc(f.na)+' Extraschaden');if(f.elB)P.push(X.E[1]+' +'+pc(f.elB));if(f.regen)P.push(`+${pc(f.regen)} HP/Runde`);if(f.mpR)P.push(`+${pc(f.mpR)} Mana/Runde`);if(f.cdr)P.push('Schwert-Abklingzeit −'+f.cdr);if(f.refl)P.push('wirft '+pc(f.refl)+' zurück');if(f.slow)P.push('Gegner verlangsamt')}
 if(c.fd){const f=c.fd;P.push(`Feld ${f.d} s · ${pc(f.dot)} Schaden pro Gegnerzug`);if(f.slow)P.push('Gegner verlangsamt');if(f.weak)P.push('Gegner geschwächt');if(f.stun)P.push('friert ein')}
 if(c.ctr)P.push(`weicht ${c.ctr.n} Angriff${c.ctr.n>1?'en':''} aus · Konter ×${c.ctr.m.toFixed(1)}`);
 return P.join(' · ')}
/* ---------- 4) Benachrichtigungen (blockieren nichts) ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.nt146{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);z-index:99990;pointer-events:none;text-align:center;min-width:240px;max-width:92vw;padding:10px 18px 12px;border-radius:16px;
 background:linear-gradient(180deg,rgba(14,22,48,.94),rgba(6,10,24,.94));border:1px solid var(--nc);box-shadow:0 0 26px color-mix(in srgb,var(--nc) 55%,transparent),inset 0 1px 0 rgba(255,255,255,.12);color:#eef6ff;animation:nt146in .35s ease-out both}
#bt .nt146{position:absolute;top:58px}
.nt146 .t{font-size:11px;font-weight:900;letter-spacing:.22em;color:var(--nc);text-shadow:0 0 10px var(--nc)}.nt146 .n{font-size:17px;font-weight:900;margin:2px 0}.nt146 .s{font-size:13px;font-weight:700;color:#c9d8f2}
.nt146.ev{padding:14px 22px 16px;border-width:2px}.nt146.ev .t{font-size:13px}.nt146.ev .n{font-size:21px;background:linear-gradient(180deg,#fff,var(--nc));-webkit-background-clip:text;background-clip:text;color:transparent}
.nt146.mx{border-width:2px;background:linear-gradient(180deg,rgba(60,40,6,.95),rgba(20,12,2,.95))}.nt146.mx .n{font-size:22px;color:#ffe7a0}
.nt146 .rays{position:absolute;inset:-40px;z-index:-1;background:conic-gradient(from 0deg,transparent,color-mix(in srgb,var(--nc) 40%,transparent),transparent 20%,color-mix(in srgb,var(--nc) 30%,transparent),transparent 45%);border-radius:50%;filter:blur(6px);animation:nt146r 3s linear infinite}
@keyframes nt146in{0%{opacity:0;transform:translate(-50%,-14px) scale(.9)}100%{opacity:1;transform:translate(-50%,0) scale(1)}}
@keyframes nt146out{to{opacity:0;transform:translate(-50%,-10px) scale(.96)}}@keyframes nt146r{to{transform:rotate(360deg)}}
`;document.head.appendChild(st)})();
const NQ146=[];let NB146=false;
function note146(kind,title,name,sub,col){NQ146.push({kind,title,name,sub,col});if(!NB146)nextNote146()}
function nextNote146(){const q=NQ146.shift();if(!q){NB146=false;return}NB146=true;const d=document.createElement('div');d.className='nt146 '+(q.kind||'');d.style.setProperty('--nc',q.col||'#7fe6ff');
 d.innerHTML=`${q.kind!=='lv'?'<div class="rays"></div>':''}<div class="t">${q.title}</div><div class="n">${escH(q.name)}</div><div class="s">${q.sub}</div>`;
 const par=((F||(typeof DZ!=='undefined'&&DZ))&&$('bt')&&!$('bt').hidden)?$('bt'):document.body;par.appendChild(d);
 try{sfx(q.kind==='mx'?'master':q.kind==='ev'?'evo':'lvup')}catch(e){}if(q.kind!=='lv'){try{if(F){const a=fp31('ayoW');emit(a.x,a.y,{n:q.kind==='mx'?50:34,k:'spark',c:q.col,spd:5,r:3});ringFx(a.x,a.y,q.col,a.w*2.4,26)}}catch(e){}}
 const ms=q.kind==='lv'?1700:q.kind==='ev'?3200:3800;setTimeout(()=>{d.style.animation='nt146out .4s ease-in forwards';setTimeout(()=>{d.remove();nextNote146()},380)},ms)}
/* ---------- 5) Skill-XP und automatisches Aufleveln ---------- */
function gain146(id,xp){const M=ms146();if(!M||!M.set.includes(id)||!(xp>0))return;const X=MS146[id],R=X.R;let l=M.lv[id];if(l>=R.max)return;
 M.tx[id]=(M.tx[id]||0)+xp;M.xp[id]+=xp;const t0=tier146(id,l),l0=l;
 while(l<R.max&&M.xp[id]>=need146(id,l)){M.xp[id]-=need146(id,l);l++}
 if(l>=R.max){M.xp[id]=0;M.tx[id]=TOT146[id]}M.lv[id]=l;
 if(l>l0){const t1=tier146(id,l);
  if(t1>t0)note146('ev','SKILL EVOLUTION!',`${X.names[t0]} → ${X.names[t1]}`,'Neue Fähigkeiten freigeschaltet! · '+TN146[X.r][t1],R.c);
  else note146('lv','SKILL LEVEL UP!',X.names[t1],`Level ${l0} → Level ${l}`,R.c);
  if(l>=R.max){if(X.r===3)note146('mx','ABSOLUTE MASTERY ACHIEVED!',X.names[t1],`LEVEL ${R.max} / ${R.max}`,'#ffd166');else note146('mx','SKILL FULLY MASTERED!',X.names[t1],'MAX LEVEL REACHED','#ffd166')}
  try{if(F)drawActs()}catch(e){}}
 try{save()}catch(e){}}
/* ---------- 6) In die bestehenden Kampf-Systeme eintragen ---------- */
const POSEV146={shot:'fire',sky:'meteor',both:'nova',heal:'wings',ground:'quake'};
const pvp146=X=>{const R=X.r,c=cfg146(X.id,1),base={m:[1.5,2.3,3.0,3.8][R],c:[12,20,30,45][R],cd:[0,2,3,5][R],x:X.R.max};
 if(X.kind==='heal')return Object.assign(base,{m:0,e:'heal',h:[150,0,0,0][R]||150});
 if(X.kind==='shield'||X.kind==='counter')return Object.assign(base,{m:base.m*.5,e:'dodge'});
 if(X.kind==='summon')return Object.assign(base,{e:c.sum&&c.sum.rev?'heal':null,h:250});
 if(X.kind==='tf')return Object.assign(base,{m:base.m*.6,e:c.tf&&c.tf.regen?'heal':c.tf&&c.tf.dodge?'dodge':'mp',h:200});
 if(X.kind==='field')return Object.assign(base,{m:base.m*.7,e:'stun'});
 if(c.stun||c.stunC)return Object.assign(base,{e:'stun'});if(c.crit||c.critC)return Object.assign(base,{e:'crit'});if(c.steal||c.heal)return Object.assign(base,{e:'heal',h:120});return base};
function reg146(){MSL146.forEach(X=>{const id=X.id,c=cfg146(id,1),st=X.pose.startsWith('dash')?'dash':'cast';
 if(!SKM[id]){const k={id,n:X.names[0],lv:99997,mp:X.mp,b:.4,bl:.03,ms146:1,d:X.d};SK.push(k);SKM[id]=k}
 SKX[id]=[c.m,c.cd,st];
 if(!X38M[id]){const d={id,n:X.names[0],c:c.col,mp:X.mp,m:c.m,cd:c.cd,st,fx:{},v:[POSEV146[X.pose]||'slash',X.E[0]],s:['zap',880,'sine'],hit:500,gap:110,ms146:1};X38.push(d);X38M[id]=d}
 if(X.r===3)ULT[id]=X.R.c;else delete ULT[id];
 SKV31[id]=()=>{try{vis146(id)}catch(e){}};
 PVP10[id]=pvp146(X)})}
reg146();
/* Werte vor jedem Einsatz auf das aktuelle Level bringen */
function sync146(id,c){const X=X38M[id],k=SKM[id];c=c||cfg146(id);if(!X||!k)return c;
 SKX[id][0]=c.m;SKX[id][1]=c.cd;k.mp=c.mp;X.mp=c.mp;X.c=c.col;X.m=c.m;X.cd=c.cd;
 X.fx={};if(c.hits>1)X.fx.hits=c.hits;for(const q of ['crit','dot','dotN','stun','dodge','weak','steal','exec','heal'])if(c[q])X.fx[q]=c[q];
 return c}
/* ---------- 7) Kampf: Laufende Effekte (Beschwörungen, Verwandlung, Feld, Schild, Konter) ---------- */
const now146=()=>Date.now();
const tfOn146=()=>F&&F.tf146&&F.tf146.until>now146()?F.tf146:null;
const fdOn146=()=>F&&F.fd146&&F.fd146.until>now146()?F.fd146:null;
const kindOf146=()=>{if(!F)return 'n';if(F.wb89||F.wb||/weltboss/i.test(String(F.title||'')+' '+String(F.mon||'')))return 'wb';if(F.boss)return 'boss';if(F.storm>0||(F.eMul||1)>1.05||/elite|rotes gate|doppel|violett|abgrund|sss/i.test(String(F.title||'')))return 'el';return 'n'};
const KXP146={n:20,el:50,boss:150,wb:500};
/* Schaden: Verwandlung erhöht allen Schaden, Element-Bonus, Hinrichtungs-Bonus */
let NA146=0;
{const o=pDmg;pDmg=function(m){let r=o.apply(this,arguments);try{if(F&&!DZ){const T=tfOn146();if(T&&T.atk)r=[Math.round(r[0]*(1+T.atk)),r[1]];
  if(NA146){const na=NA146;NA146=0;r=[Math.round(r[0]*(1+na)),r[1]];naFx146(T)}
  if(CR146)CR146.c=CR146.c||r[1]}}catch(e){}return r}}
let CR146=null;
/* Erlittener Schaden: Verteidigung, Wächter, Schild, Rückwurf, Phönix-Rettung */
{const o=eDmg;eDmg=function(){let d=o.apply(this,arguments);try{if(!F||DZ||!(d>0))return d;const T=tfOn146(),raw=d;
 if(T&&T.def)d=Math.round(d*(1-T.def));const g=(F.sum146||[]).reduce((a,s)=>Math.max(a,s.g||0),0);if(g)d=Math.round(d*(1-g));
 if(F.sh146>0){const ab=Math.min(d,F.sh146);F.sh146-=ab;d-=ab;setTimeout(()=>{try{pop('ABSORBIERT '+fmt(ab),'ayo','miss');const a=fp31('ayoW');ringFx(a.x,a.y,'#ffe27a',a.w*1.4,18)}catch(e){}},20);if(F.sh146<=0){F.sh146=0;shOff146()}}
 const rf=Math.max(F.shR146||0,T&&T.refl||0);if(rf>0&&F.eHp>0){const back=Math.max(1,Math.round(raw*rf*Math.max(1,F.eMax/Math.max(1,maxHp()))*.35));F.eHp=Math.max(1,F.eHp-back);setTimeout(()=>{try{pop('↩ '+fmt(back),'foe','crit')}catch(e){}},60)}
 if(d>=S.hp){const P=(F.sum146||[]).find(s=>s.rev&&!s.used);if(P){P.used=1;F.rev146=P.rev;d=Math.max(0,S.hp-1)}}}catch(e){}return d}}
/* Gegnerzug: Beschwörungen greifen an, Feld schadet, Regeneration, Konter, Ausweichen */
{const o=foeTurn;foeTurn=async function(){if(!F||DZ)return o.apply(this,arguments);const f0=F;let ctrSet=false;
 try{const T=tfOn146(),D=fdOn146();
  if(F.rev146){}
  if(D&&F.eHp>0){const d=Math.max(1,Math.round(F.eMax*D.dot*(F.boss?.5:1)));F.eHp-=d;pop(fmt(d),'foe','shd');fieldHit146(D);blog(`${escH(D.n)} wirkt: ${fmt(d)} Schaden`)}
  if((F.sum146||[]).length&&F.eHp>0){for(const s of F.sum146){if(F.eHp<=0)break;for(let i=0;i<(s.c||1);i++){if(F.eHp<=0)break;const d=Math.min(pDmg(s.m)[0],Math.round(F.eMax*Math.min(1,F.cap||1)*.45));F.eHp-=d;sumHit146(s,i,d)}
    if(s.st){const h=Math.min(maxHp()-S.hp,Math.round(maxHp()*s.st*.2));if(h>0){S.hp+=h}}s.n--}
   F.sum146=F.sum146.filter(s=>s.n>0);sumDraw146()}
  const rg=F.rg146;if(rg&&rg.n>0){rg.n--;const h=Math.min(maxHp()-S.hp,Math.round(maxHp()*rg.p));if(h>0){S.hp+=h;pop('+'+fmt(h),'ayo','heal')}}
  if(T){if(T.regen){const h=Math.min(maxHp()-S.hp,Math.round(maxHp()*T.regen));if(h>0){S.hp+=h;pop('+'+fmt(h),'ayo','heal')}}if(T.mpR)S.mp=Math.min(maxMp(),S.mp+Math.round(maxMp()*T.mpR))}
  const C=F.ctr146;if(C&&C.n>0&&!F.dodge){F.dodge=true;ctrSet=true}else if(T&&T.dodge&&!F.dodge&&Math.random()<T.dodge)F.dodge=true;
  btUpd();
  if(F.eHp<=0){F.turn++;for(const k in F.cd)if(F.cd[k]>0)F.cd[k]--;return after()}}catch(e){}
 const r=await o.apply(this,arguments);
 try{if(F===f0){if(ctrSet&&!F.dodge&&F.ctr146&&F.ctr146.n>0&&F.eHp>0){const C=F.ctr146;C.n--;const d=Math.min(pDmg(C.m)[0],Math.round(F.eMax*(F.cap||1)*.6));F.eHp=Math.max(F.eHp>d?1:0,F.eHp-d);ctrFx146(d);if(C.n<=0)F.ctr146=null;btUpd()}
  else if(ctrSet&&F.dodge)F.dodge=false;
  if(F.rev146){const p=F.rev146;F.rev146=0;S.hp=Math.max(S.hp,Math.round(maxHp()*p));revFx146();btUpd()}}}catch(e){}
 return r}}
/* Verlangsamung: der Gegner greift seltener an */
{const o=rtSched57;rtSched57=function(ms){try{if(F&&!DZ&&ms==null){const D=fdOn146(),T=tfOn146();let slow=false;if(F.slow146>0){F.slow146--;slow=true}if((D&&D.slow)||(T&&T.slow))slow=true;
  if(slow)return o.call(this,(F.charge?1400:1500+Math.random()*1000)*1.6)}}catch(e){}return o.apply(this,arguments)}}
/* ---------- 8) Fähigkeit einsetzen ---------- */
function eqd146(){const M=ms146();return M?M.eq:[]}
{const o=bAct;bAct=async function(x){
 if(!F||DZ)return o.apply(this,arguments);
 if(x==='atk'){const T=tfOn146();if(T&&T.na&&!F.busy)NA146=T.na;const r=await o.apply(this,arguments);NA146=0;return r}
 if(!isMS146(x))return o.apply(this,arguments);
 const M=ms146();if(!M||!M.eq.includes(x)||F.busy||F.ebusy||(typeof RT57!=='undefined'&&RT57&&(F.hold||F.pstun>Date.now())))return;
 const X=MS146[x],c=cfg146(x);if(S.mp<c.mp){toast('Zu wenig Mana');return}if(F.cd[x]>0)return;
 sync146(x,c);try{CUR142={x,k:X.pose.startsWith('dash')?'both':X.pose,t:performance.now()}}catch(e){}
 if(X.kind!=='hit')return support146(x,X,c);
 const f0=F,hp0=F.eHp,g0=F.grp89?F.grp89.k:0,mp0=S.mp,cap0=F.cap,SX=SKX[x].slice();
 /* Zufalls-Effekte und Boni für diesen Einsatz */
 if(c.stunC&&Math.random()<c.stunC)X38M[x].fx.stun=Math.max(X38M[x].fx.stun||0,1);
 if(c.critC&&!c.crit&&Math.random()<c.critC)X38M[x].fx.crit=1;
 let mul=1;if(c.execM&&F.eHp<F.eMax*.3)mul*=1+c.execM;const T=tfOn146();if(T&&T.elB&&MS146[T.id]&&MS146[T.id].el===X.el)mul*=1+T.elB;
 SKX[x][0]=+(SKX[x][0]*mul).toFixed(3);if(c.pierce)F.cap=Math.min(1,(F.cap||1)*(1+c.pierce));
 CR146={c:false};let r;
 try{r=await o.apply(this,arguments)}finally{SKX[x]=SX;try{if(f0)f0.cap=cap0}catch(e){}}
 const crit=CR146&&CR146.c;CR146=null;
 if(S.mp>=mp0&&!(f0.cd[x]>0))return r;/* nicht eingesetzt */
 M.uses[x]=(M.uses[x]||0)+1;
 try{if(T&&T.cdr&&X.el==='schwert'&&f0.cd[x]>1)f0.cd[x]=Math.max(1,f0.cd[x]-T.cdr)}catch(e){}
 /* Nachwirkungen */
 try{if(F===f0&&F.eHp>0){if(c.slow)F.slow146=Math.max(F.slow146||0,c.slow);if(c.mpH)S.mp=Math.min(maxMp(),S.mp+Math.round(maxMp()*c.mpH));
  if(c.aoe&&!AOE89(x)&&F.grp89&&F.grp89.k===g0&&F.grp89.back.length){const dealt=hp0-Math.max(0,F.eHp);if(dealt>0){const sp=Math.round(dealt*.5);F.grp89.back=F.grp89.back.map(h=>Math.max(1,h-sp));const f=fp31();txt89('FLÄCHE −'+fmt(sp)+' an alle',f.x,f.y+f.w*.2,'#ffd166',16)}}}}catch(e){}
 const dealt=hp0-Math.max(0,f0.eHp),killed=f0.eHp<=0&&S.hp>0||(f0.grp89&&f0.grp89.k>g0);
 let xp=dealt>0||killed?10:0;if(xp&&crit)xp+=5;if(killed)xp+=KXP146[kindOf146()]||20;gain146(x,xp);
 return r}}
async function support146(x,X,c){const f0=F;F.busy=true;S.mp-=c.mp;if(c.cd)F.cd[x]=c.cd+1;btUpd();try{ev('skill')}catch(e){}
 try{window.frost&&window.frost.act('cast',0,300)}catch(e){}
 if(X.r===3){try{await cutIn(c.n,X.R.c)}catch(e){}if(F!==f0)return}
 let ok=false;
 try{await vis146(x,c,true)}catch(e){}
 if(F!==f0)return;
 if(c.heal){const h=Math.min(maxHp()-S.hp,Math.round(maxHp()*c.heal));if(h>0){S.hp+=h;pop('+'+fmt(h),'ayo','heal');ok=true}}
 if(c.regen){F.rg146={p:c.regen,n:c.regenN||3};ok=true}
 if(c.mpH){S.mp=Math.min(maxMp(),S.mp+Math.round(maxMp()*c.mpH));ok=true}
 if(c.sh){F.sh146=Math.round(maxHp()*c.sh);F.shR146=c.refl||0;shOn146(c);ok=true;blog(`<b style="color:${c.col}">${escH(c.n)}</b>: Schild ${fmt(F.sh146)}`)}
 if(c.sum){const s=c.sum,arr=(F.sum146||[]).filter(q=>q.id!==x);arr.push({id:x,n:s.n,m:s.m,c:s.c||1,g:s.g||0,i:s.i,rev:s.rev||0,st:s.st||0,col:c.col,name:c.n});F.sum146=arr.slice(-4);sumDraw146(true);ok=true;
  blog(`<b style="color:${c.col}">${escH(c.n)}</b>: ${s.c>1?s.c+' ':''}${s.i} kämpft ${s.n} Runden an deiner Seite${s.rev?' · rettet dich einmal vor dem Tod':''}`)}
 if(c.tf){F.tf146=Object.assign({id:x,n:c.n,until:now146()+c.tf.d*1000,col:c.col},c.tf);ok=true;blog(`<b style="color:${c.col}">${escH(c.n)}</b>: Verwandlung für ${c.tf.d} Sekunden!`);tfStart146()}
 if(c.fd){F.fd146=Object.assign({id:x,n:c.n,until:now146()+c.fd.d*1000,col:c.col},c.fd);if(c.fd.stun)F.stun=Math.max(F.stun||0,c.fd.stun);if(c.fd.weak)F.weak38=Math.max(F.weak38||0,c.fd.weak*2);ok=true;blog(`<b style="color:${c.col}">${escH(c.n)}</b>: Das Kampffeld verwandelt sich für ${c.fd.d} Sekunden!`);fdStart146()}
 if(c.ctr){F.ctr146={n:c.ctr.n,m:c.ctr.m};ok=true;blog(`<b style="color:${c.col}">${escH(c.n)}</b>: bereit zum Kontern`)}
 btUpd();const M=ms146();M.uses[x]=(M.uses[x]||0)+1;if(ok)gain146(x,10);
 await wait(240);if(F!==f0)return;after()}
/* ---------- 9) Effekte (2D über dem Kampfbild, an den 3D-Figuren ausgerichtet) ---------- */
(function(){const st=document.createElement('style');st.textContent=`
@keyframes mv146{from{transform:translate(var(--x0),var(--y0)) rotate(var(--r,0deg)) scale(var(--s0,1))}to{transform:translate(var(--x1),var(--y1)) rotate(var(--r,0deg)) scale(var(--s1,1))}}
@keyframes pop146{0%{transform:translate(-50%,-50%) scale(.2);opacity:0}25%{opacity:1}100%{transform:translate(-50%,-50%) scale(1.3);opacity:0}}
@keyframes fd146{0%{opacity:0}15%{opacity:1}75%{opacity:1}100%{opacity:0}}
@keyframes sp146{from{transform:translate(-50%,-50%) rotate(0) scale(var(--sc,1))}to{transform:translate(-50%,-50%) rotate(var(--rot,540deg)) scale(var(--sc2,1))}}
@keyframes gr146{0%{transform:translate(-50%,-100%) scaleY(0);opacity:0}25%{transform:translate(-50%,-100%) scaleY(1);opacity:1}100%{transform:translate(-50%,-100%) scaleY(1);opacity:0}}
@keyframes cg146{0%{transform:translate(-50%,-100%) scaleY(0)}30%{transform:translate(-50%,-100%) scaleY(1.05)}40%,100%{transform:translate(-50%,-100%) scaleY(1)}}
@keyframes bn146{0%{opacity:0;transform:translate(-50%,8px) scale(.9)}15%{opacity:1;transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-6px)}}
@keyframes bob146{0%,100%{transform:translate(-50%,-50%) translateY(0)}50%{transform:translate(-50%,-50%) translateY(-5px)}}
@keyframes cut146{0%{opacity:0;transform:translate(-50%,-50%) rotate(var(--r)) scaleX(0)}20%{opacity:1;transform:translate(-50%,-50%) rotate(var(--r)) scaleX(1)}100%{opacity:0;transform:translate(-50%,-50%) rotate(var(--r)) scaleX(1.1)}}
.sm146{position:absolute;left:0;top:0;z-index:4;pointer-events:none;font-size:34px;line-height:1;transition:left .25s ease-out,top .25s ease-out;animation:bob146 1.6s ease-in-out infinite}
.sm146.hit{transition:left .18s ease-in,top .18s ease-in}
.bar146{position:absolute;pointer-events:none;z-index:4;border-radius:50%;border-right:4px solid var(--c);box-shadow:6px 0 18px -4px var(--c);filter:drop-shadow(0 0 6px var(--c));animation:fd146 1s ease-out both;opacity:.95}
.fl146{position:absolute;inset:0;pointer-events:none;z-index:3;transition:opacity .6s}
#acts button.ms146{border-color:var(--rc)!important;box-shadow:0 0 10px color-mix(in srgb,var(--rc) 55%,transparent)!important}
#acts button.ms146.ru{background:radial-gradient(circle at 50% 35%,rgba(255,209,102,.35),rgba(40,26,4,.9))!important;box-shadow:0 0 16px rgba(255,201,74,.8),inset 0 0 10px rgba(255,201,74,.35)!important}
#acts button.ms146.rv{background:radial-gradient(circle at 50% 35%,rgba(176,107,255,.3),rgba(22,10,40,.9))!important}
`;document.head.appendChild(st)})();
const P146=id=>{try{return fp31(id)}catch(e){return{x:200,y:200,w:100}}};
const rr146=(a,b)=>a+Math.random()*(b-a);
const mine146=()=>!(window.FLIP104>Date.now());
function proj146(o){const A=o.a,T=o.b,s=o.s||28,d=o.d||380,dl=o.dl||0,c=o.c,ang=Math.atan2(T.y-A.y,T.x-A.x)*180/Math.PI;let st='';
 if(o.k==='orb')st=`width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff,${c} 42%,transparent 72%);box-shadow:0 0 ${s*.5}px ${c},0 0 ${s}px ${c}`;
 else if(o.k==='arrow')st=`width:${s*2.6}px;height:${Math.max(3,s*.2)}px;border-radius:3px;background:linear-gradient(90deg,transparent,${c} 40%,#fff);box-shadow:0 0 10px ${c}`;
 else if(o.k==='blade'||o.k==='wind')st=`width:${s}px;height:${s*1.7}px;border-radius:50%;border-right:${Math.max(3,s*.2)}px solid ${o.k==='wind'?'rgba(235,255,245,.9)':c};filter:drop-shadow(0 0 6px ${c})`;
 else if(o.k==='dragon')st=`width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle,${c},transparent 70%);font-size:${s*.9}px;display:grid;place-items:center;filter:drop-shadow(0 0 12px ${c})`;
 v31(`left:0;top:0;margin:${-s/2}px 0 0 ${-s/2}px;--x0:${A.x}px;--y0:${A.y}px;--x1:${T.x}px;--y1:${T.y}px;--r:${o.k==='orb'||o.k==='dragon'?0:ang}deg;--s0:${o.s0||.6};--s1:${o.s1||1.15};animation:mv146 ${d}ms ${dl}ms cubic-bezier(.35,0,.85,1) both;${st}`,d+dl+40,o.h||'')}
function boom146(T,c,k,big){try{ringFx(T.x,T.y,c,T.w*(1.3+k*.5),20+k*4);emit(T.x,T.y,{n:Math.round(16+k*12),k:big==='flame'?'flame':big==='shard'?'shard':'spark',c,spd:4+k,r:big==='flame'?7+k*2:2.5+k*.5});if(k>=2)impact();if(k>=3)shake()}catch(e){}}
function sky146(T,o){const n=o.n||3,c=o.c;for(let i=0;i<n;i++){const x=T.x+(n>1?rr146(-1,1)*T.w*(o.sp||1.1):0),y=T.y+rr146(-.15,.15)*T.w,dl=(o.dl||0)+i*(o.gap||90);
  if(o.k==='meteor'){const s=o.s||40;v31(`left:0;top:0;margin:${-s/2}px 0 0 ${-s/2}px;--x0:${x+T.w*.9}px;--y0:${-60}px;--x1:${x}px;--y1:${y}px;--s0:.7;--s1:1.2;animation:mv146 ${o.d||520}ms ${dl}ms cubic-bezier(.5,0,1,1) both;width:${s}px;height:${s}px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff6d0,${c} 45%,transparent 72%);box-shadow:0 0 ${s}px ${c},${s*.5}px ${-s*.6}px ${s*1.2}px ${c}66`,(o.d||520)+dl+40);setTimeout(()=>boom146({x,y,w:T.w},c,o.k2||2,'flame'),(o.d||520)+dl)}
  else if(o.k==='ray'){const w=(o.s||14);v31(`left:${x}px;top:${y+T.w*.4}px;width:${w}px;height:${y+T.w*.4+20}px;transform-origin:50% 100%;background:linear-gradient(180deg,transparent,${c} 30%,#fff);box-shadow:0 0 ${w*1.4}px ${c};border-radius:${w}px;animation:gr146 ${o.d||620}ms ${dl}ms ease-out both`,(o.d||620)+dl+40);setTimeout(()=>boom146({x,y,w:T.w*.7},c,1),dl+180)}
  else if(o.k==='sword'){const s=o.s||34;v31(`left:0;top:0;margin:${-s/2}px 0 0 ${-s/2}px;--x0:${x}px;--y0:${-50}px;--x1:${x}px;--y1:${y}px;--r:135deg;animation:mv146 ${o.d||380}ms ${dl}ms cubic-bezier(.6,0,1,1) both;font-size:${s}px;filter:drop-shadow(0 0 8px ${c}) brightness(1.4)`,(o.d||380)+dl+60,'🗡️');setTimeout(()=>{try{emit(x,y,{n:8,k:'spark',c,spd:4,r:2})}catch(e){}},(o.d||380)+dl)}
  else if(o.k==='bolt'){setTimeout(()=>bolt146({x:x+rr146(-20,20),y:-10},{x,y},c,o.w||3),dl)}}}
function bolt146(P,Q,c,w){const fx=$('fx');if(!fx)return;const n=8,pts=[];for(let i=0;i<=n;i++){const t=i/n;pts.push([P.x+(Q.x-P.x)*t+(i&&i<n?rr146(-18,18):0),P.y+(Q.y-P.y)*t+(i&&i<n?rr146(-8,8):0)])}
 const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('style',`position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:5;filter:drop-shadow(0 0 6px ${c}) drop-shadow(0 0 12px ${c});animation:fd146 .32s ease-out both`);
 sv.innerHTML=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width="${w||3}" stroke-linejoin="round"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${(w||3)*2.4}" stroke-opacity=".45" stroke-linejoin="round"/>`;fx.appendChild(sv);setTimeout(()=>sv.remove(),340);try{emit(Q.x,Q.y,{n:10,k:'spark',c,spd:5,r:2})}catch(e){}}
function vortex146(T,c,d,s){s=s||1;for(let i=0;i<3;i++){const r=T.w*(1.4-i*.32)*s;v31(`left:${T.x}px;top:${T.y}px;width:${r}px;height:${r*.55}px;border-radius:50%;border:${3-i*.5}px ${i%2?'dashed':'solid'} ${c};box-shadow:0 0 14px ${c};--sc:.4;--sc2:1.1;--rot:${(i%2?-1:1)*900}deg;animation:sp146 ${d||900}ms ${i*60}ms ease-in-out both;opacity:.9`,(d||900)+200)}
 try{emit(T.x,T.y,{n:24,k:'spark',c,spd:3,r:2})}catch(e){}}
function wave146(A,T,c,h){const W=T.w*(h||1.8);v31(`left:0;top:0;margin:${-W*.6}px 0 0 ${-W*.35}px;--x0:${A.x-T.w}px;--y0:${T.y}px;--x1:${T.x+T.w*1.2}px;--y1:${T.y}px;animation:mv146 700ms ease-in-out both;width:${W*.7}px;height:${W*1.2}px;border-radius:40% 60% 50% 50%;background:radial-gradient(ellipse at 70% 50%,#e8fbff,${c} 35%,${c}55 60%,transparent 72%);filter:drop-shadow(0 0 12px ${c})`,760);
 setTimeout(()=>{try{emit(T.x,T.y,{n:26,k:'sq',c:'#d8f4ff',spd:5,r:3,g:.15})}catch(e){}},520)}
function cage146(T,c,ms){const n=7,fx=$('fx');for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=T.x+Math.cos(a)*T.w*.55,h=T.w*rr146(.9,1.4),y=T.y+T.w*.5+Math.sin(a)*T.w*.12;
  v31(`left:${x}px;top:${y}px;width:${T.w*.22}px;height:${h}px;clip-path:polygon(50% 0,100% 70%,70% 100%,30% 100%,0 70%);background:linear-gradient(180deg,#fff,${c} 60%,${c}88);filter:drop-shadow(0 0 8px ${c});opacity:.92;animation:cg146 ${ms||1400}ms ${i*40}ms ease-out both`,(ms||1400)+300)}
 setTimeout(()=>{try{emit(T.x,T.y,{n:30,k:'shard',c,spd:5,r:4})}catch(e){}},(ms||1400))}
function quake146(T,c,k){const fx=$('fx');if(!fx)return;const y=T.y+T.w*.55,x0=T.x-T.w*1.6,x1=T.x+T.w*1.6;let p=`M${x0},${y}`;for(let i=1;i<=10;i++)p+=` L${x0+(x1-x0)*i/10},${y+rr146(-10,10)}`;
 const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('style',`position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:4;filter:drop-shadow(0 0 8px ${c});animation:fd146 1.1s ease-out both`);
 sv.innerHTML=`<path d="${p}" fill="none" stroke="${c}" stroke-width="${4+k}"/><path d="${p}" fill="none" stroke="#fff6d0" stroke-width="1.5"/>`;fx.appendChild(sv);setTimeout(()=>sv.remove(),1150);
 try{for(let i=0;i<3+k;i++)emit(T.x+rr146(-1,1)*T.w,y,{n:6,k:'shard',c:'#8a6a44',spd:6,r:5,ang:-1.57,spread:.6,g:.25});shake();impact()}catch(e){}}
function hole146(T,c,d){v31(`left:${T.x}px;top:${T.y}px;width:${T.w*1.5}px;height:${T.w*1.5}px;border-radius:50%;background:radial-gradient(circle,#000 35%,#1a0630 55%,transparent 70%);box-shadow:0 0 30px ${c},inset 0 0 30px ${c};--sc:.1;--sc2:1.1;--rot:-720deg;animation:sp146 ${d||1100}ms ease-in both`,(d||1100)+60);
 vortex146(T,c,d||1100,1.3);setTimeout(()=>boom146(T,c,4),d||1100)}
function cuts146(T,c,n,dl){for(let i=0;i<n;i++){const r=rr146(-70,70),L=T.w*rr146(1,1.7);v31(`left:${T.x+rr146(-.3,.3)*T.w}px;top:${T.y+rr146(-.35,.35)*T.w}px;width:${L}px;height:3px;--r:${r}deg;background:linear-gradient(90deg,transparent,#fff,${c},transparent);box-shadow:0 0 10px ${c};animation:cut146 260ms ${(dl||0)+i*Math.max(35,300/n)}ms ease-out both`,(dl||0)+i*Math.max(35,300/n)+300)}}
function clones146(T,c,n){for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=T.x+Math.cos(a)*T.w*.9,y=T.y+Math.sin(a)*T.w*.35;v31(`left:${x}px;top:${y}px;width:${T.w*.28}px;height:${T.w*.9}px;border-radius:40% 40% 30% 30%;background:linear-gradient(180deg,${c}cc,${c}22);filter:blur(1px) drop-shadow(0 0 8px ${c});animation:pop146 520ms ${i*55}ms ease-out both`,i*55+560)}}
function heal146(A,c,k){try{emit(A.x,A.y+A.w*.4,{n:20+k*8,k:'sq',c,spd:1.6,r:3,g:-.12,ang:-1.57,spread:1.2,jx:A.w*.7});ringFx(A.x,A.y,c,A.w*(1.2+k*.2),26)}catch(e){}
 v31(`left:${A.x}px;top:${A.y+A.w*.6}px;width:${A.w*.9}px;height:${A.w*2.2}px;background:linear-gradient(0deg,${c}88,transparent);border-radius:40%;animation:gr146 900ms ease-out both`,950)}
function ban146(name,c){v31(`left:50%;top:9%;white-space:nowrap;font-weight:900;font-size:20px;color:#fff;text-shadow:0 0 10px ${c},0 0 22px ${c};z-index:9;animation:bn146 1.6s ease-out both`,1650,escH(name))}
function dark146(c,ms){v31(`inset:0;background:radial-gradient(circle at 60% 45%,${c}33,rgba(0,0,0,.72));animation:fd146 ${ms||1600}ms ease-out both`,(ms||1600)+40)}
/* Effekt je Fähigkeit; gibt den Zeitpunkt des Treffers zurück */
const IMP146={orb:380,wblade:380,arrow:330,wind:330,bolt:300,heal:450,rock:260,claw:260,slash:260,tp:300,dragon:520,vortex:520,cage:520,blades:420,golem:600,exec:320,barrier:420,chain:420,cuts:420,mirror:420,meteor:640,wave:560,freeze:520,tornado:560,titan:700,legion:640,rays:600,thunderbody:640,rift:380,clones:480,
 blacksun:1150,phoenix:900,leviathan:800,underwater:700,monarch:900,winter:700,catastrophe:800,stormemperor:800,primtitan:900,quake:700,abyss:900,blackhole:1100,ascension:900,swordrain:700,godspeed:800,thundergod:700,realityrift:520,domain:700,invisible:1100,swordsov:800};
function vis146(id,c,support){const X=MS146[id];if(!X)return Promise.resolve();c=c||cfg146(id);const t=c.t,k=t+X.r,col=c.col,A=P146('ayoW'),T=P146(),h=c.hits||1,me=mine146();
 const mv=X.pose.startsWith('dash:')?X.pose.slice(5):null;
 if(mv&&me&&window.GF_MOVE){try{window.GF_CUTKEEP=false;window.GF_MOVE(mv,{n:Math.min(12,Math.max(1,h)),gap:mv==='multi'?Math.max(70,140-h*6):120})}catch(e){}}
 if(X.r>=2)ban146(c.n,X.R.c);if(X.r===3)dark146(col,1600);
 const big=X.r>=2,sz=(1+t*.18)*(1+X.r*.25);
 switch(X.vis){
  case 'orb':for(let i=0;i<Math.max(1,Math.min(3,h));i++)proj146({a:A,b:T,c:col,k:'orb',s:26*sz,dl:i*80});setTimeout(()=>boom146(T,col,1+t,'flame'),380);if(c.aoe)setTimeout(()=>{try{ringFx(T.x,T.y,col,T.w*3,26);shake()}catch(e){}},420);break;
  case 'wblade':for(let i=0;i<Math.max(1,h);i++)proj146({a:A,b:T,c:col,k:'blade',s:30*sz,dl:i*70});setTimeout(()=>{boom146(T,col,1+t);try{emit(T.x,T.y,{n:16,k:'sq',c:'#d8f4ff',spd:4,r:2.5,g:.2})}catch(e){}},380);break;
  case 'arrow':for(let i=0;i<Math.max(1,h);i++)proj146({a:{x:A.x,y:A.y+(i-1)*10},b:{x:T.x,y:T.y+(i-1)*8},c:col,k:'arrow',s:20*sz,d:300,dl:i*40});setTimeout(()=>boom146(T,col,1+t,'shard'),330);break;
  case 'wind':for(let i=0;i<Math.max(1,h);i++)proj146({a:A,b:T,c:col,k:'wind',s:32*sz,d:300,dl:i*60});setTimeout(()=>cuts146(T,col,2+h),300);break;
  case 'bolt':sky146(T,{k:'bolt',n:Math.max(1,h),c:col,gap:70,w:2+t});setTimeout(()=>boom146(T,col,1+t),300);break;
  case 'rock':setTimeout(()=>{boom146(T,'#c99a5a',1+t,'shard');try{emit(T.x,T.y,{n:14,k:'shard',c:'#8a6a44',spd:5,r:4})}catch(e){}if(c.aoe)quake146(T,col,t)},260);break;
  case 'claw':setTimeout(()=>{for(let i=0;i<Math.max(1,h);i++)cuts146(T,col,3,i*120);boom146(T,col,1+t)},200);break;
  case 'slash':setTimeout(()=>{for(let i=0;i<Math.max(1,h);i++){try{slashFx(col,i%2,'foeW')}catch(e){}}cuts146(T,col,2+h*2)},180);break;
  case 'tp':try{emit(A.x,A.y,{n:20,k:'smoke',c:'#0a1430',spd:2,r:8})}catch(e){}setTimeout(()=>{cuts146(T,col,2+h*2);boom146(T,col,1+t)},260);break;
  case 'heal':heal146(A,col,t);break;
  case 'dragon':for(let i=0;i<Math.max(1,Math.min(3,h));i++)proj146({a:A,b:T,c:col,k:'dragon',s:46*sz,d:520,dl:i*140,h:'🐉'});setTimeout(()=>{boom146(T,col,2+t,'flame');try{emit(T.x,T.y,{n:30,k:'flame',c:col,spd:3,r:9})}catch(e){}},520);break;
  case 'vortex':vortex146(T,col,900+h*60,1+t*.1);setTimeout(()=>{try{emit(T.x,T.y,{n:20,k:'sq',c:'#bfe8ff',spd:4,r:3})}catch(e){}},500);break;
  case 'cage':cage146(T,col,1500);setTimeout(()=>boom146(T,col,1+t,'shard'),500);break;
  case 'blades':for(let i=0;i<h;i++)proj146({a:{x:A.x,y:A.y+rr146(-30,30)},b:{x:T.x+rr146(-20,20),y:T.y+rr146(-25,25)},c:col,k:'wind',s:26*sz,d:320,dl:i*55});setTimeout(()=>cuts146(T,col,h),360);break;
  case 'golem':case 'legion':case 'phoenix':case 'primtitan':{const s=c.sum||{};try{ringFx(A.x-A.w*.8,A.y+A.w*.3,col,A.w*1.6,24);emit(A.x-A.w*.8,A.y+A.w*.5,{n:30,k:X.vis==='phoenix'?'flame':'smoke',c:col,spd:3,r:7,g:-.05})}catch(e){}if(X.vis==='primtitan'||X.vis==='golem')quake146({x:A.x-A.w*.8,y:A.y,w:A.w},col,t);if(X.vis==='phoenix'){heal146(A,'#ffb347',t);sky146({x:A.x,y:A.y,w:A.w},{k:'ray',n:1,c:'#ffb347',s:24})}break}
  case 'exec':v31(`inset:0;background:radial-gradient(circle at 65% 50%,transparent 20%,rgba(10,0,20,.75));animation:fd146 700ms ease-out both`,740);setTimeout(()=>{cuts146(T,col,4+t*2);boom146(T,col,2+t)},300);break;
  case 'barrier':break;
  case 'chain':{const pts=[A,T,{x:T.x+T.w*.6,y:T.y-T.w*.3},{x:T.x-T.w*.4,y:T.y+T.w*.2},{x:T.x+T.w*.3,y:T.y+T.w*.4},{x:T.x-T.w*.6,y:T.y-T.w*.2},T];for(let i=0;i<Math.min(h,6);i++)setTimeout(()=>bolt146(pts[i],pts[i+1],col,2+t*.5),i*80);setTimeout(()=>boom146(T,col,1+t),420);break}
  case 'cuts':setTimeout(()=>{cuts146(T,col,h*2);boom146(T,col,1+t)},120);break;
  case 'mirror':clones146(A,col,2+t);try{ringFx(A.x,A.y,col,A.w*1.6,22)}catch(e){}break;
  case 'meteor':sky146(T,{k:'meteor',n:Math.max(1,h),c:col,s:44*sz,sp:1.2,gap:130,k2:2+t});if(c.dot)setTimeout(()=>{try{emit(T.x,T.y+T.w*.5,{n:30,k:'flame',c:col,spd:2,r:8,g:-.05,jx:T.w})}catch(e){}},700);break;
  case 'wave':for(let i=0;i<Math.min(2,h);i++)setTimeout(()=>wave146(A,T,col,1.8+t*.2),i*260);break;
  case 'freeze':v31(`inset:0;background:radial-gradient(circle at 65% 50%,rgba(220,250,255,.55),rgba(150,220,255,.25) 40%,transparent 70%);animation:fd146 1.2s ease-out both`,1240);cage146(T,col,1300);setTimeout(()=>{try{flashFx('rgba(230,250,255,.8)')}catch(e){}boom146(T,'#ffffff',2+t,'shard')},520);break;
  case 'tornado':for(let i=0;i<Math.min(2,Math.ceil(h/4));i++)setTimeout(()=>vortex146({x:T.x+(i?T.w*.4:0),y:T.y-T.w*.1,w:T.w},col,1100,1.2+t*.1),i*200);setTimeout(()=>cuts146(T,'#eafff4',h),400);break;
  case 'rays':sky146(T,{k:'ray',n:h,c:col,s:12+t*2,gap:90});break;
  case 'rift':case 'realityrift':setTimeout(()=>{for(let i=0;i<h;i++){v31(`left:${T.x}px;top:${T.y}px;width:${T.w*3.2}px;height:${6+t*2}px;--r:${-25+i*25}deg;background:linear-gradient(90deg,transparent,#000 20%,${col} 50%,#000 80%,transparent);box-shadow:0 0 20px ${col};animation:cut146 600ms ${i*120}ms ease-out both`,i*120+640)}boom146(T,col,2+t);if(X.vis==='realityrift')dark146('#ff2a4a',900)},200);break;
  case 'clones':clones146(T,col,h);setTimeout(()=>cuts146(T,col,h*2),320);break;
  case 'blacksun':{const sx=T.x-T.w*.2,sy=Math.max(40,T.y-T.w*1.6);v31(`left:${sx}px;top:${sy}px;width:${T.w*1.8}px;height:${T.w*1.8}px;border-radius:50%;background:radial-gradient(circle,#000 45%,#3a0600 60%,${col} 66%,transparent 72%);box-shadow:0 0 60px ${col},0 0 120px #ff6a00;--sc:.2;--sc2:1.15;--rot:180deg;animation:sp146 1200ms ease-in both`,1260);
   for(let i=0;i<Math.max(1,h);i++)setTimeout(()=>{boom146(T,col,4,'flame');try{flashFx('rgba(255,80,0,.5)');emit(T.x,T.y,{n:50,k:'flame',c:'#1a0600',spd:5,r:10})}catch(e){}},1100+i*160);break}
  case 'leviathan':for(let i=0;i<Math.min(3,Math.ceil(h/2));i++)setTimeout(()=>wave146(A,T,col,2.4),i*230);proj146({a:{x:A.x,y:A.y-A.w},b:T,c:col,k:'dragon',s:70*sz,d:700,h:'🐉'});setTimeout(()=>boom146(T,col,4),780);break;
  case 'underwater':case 'winter':break;
  case 'monarch':case 'stormemperor':case 'abyss':case 'ascension':case 'godspeed':case 'swordsov':case 'titan':case 'thunderbody':{
   try{flashFx(col+'88');ringFx(A.x,A.y,col,A.w*3,30);emit(A.x,A.y,{n:50,k:X.vis==='abyss'?'smoke':X.vis==='ascension'?'sq':'spark',c:col,spd:5,r:X.vis==='abyss'?8:3,g:-.04})}catch(e){}
   if(X.vis==='godspeed'||X.vis==='thunderbody')sky146({x:A.x,y:A.y,w:A.w},{k:'bolt',n:3,c:col,gap:90});if(X.vis==='swordsov')sky146({x:A.x,y:A.y,w:A.w},{k:'sword',n:5,c:col,gap:70});if(X.vis==='titan')quake146({x:A.x,y:A.y,w:A.w},col,t);if(X.vis==='abyss'&&c.sum)clones146(A,'#7a3cff',3);break}
  case 'catastrophe':for(let i=0;i<3;i++)setTimeout(()=>vortex146({x:T.x+(i-1)*T.w*.5,y:T.y,w:T.w},col,1200,1.4),i*150);setTimeout(()=>cuts146(T,'#eafff4',h*2),500);break;
  case 'quake':for(let i=0;i<Math.max(1,Math.min(4,h));i++)setTimeout(()=>quake146(T,col,1+t),i*220);break;
  case 'blackhole':hole146(T,col,1100);break;
  case 'swordrain':sky146(T,{k:'sword',n:h*2,c:col,s:30+t*3,gap:45,sp:1.3});setTimeout(()=>boom146(T,col,3),650);break;
  case 'thundergod':v31(`inset:0;background:linear-gradient(180deg,rgba(10,10,30,.8),transparent 60%);animation:fd146 1.2s ease-out both`,1240);sky146(T,{k:'bolt',n:h,c:col,gap:60,w:3+t});setTimeout(()=>{try{flashFx('rgba(255,240,160,.5)')}catch(e){}boom146(T,col,3)},500);break;
  case 'domain':v31(`inset:0;background:radial-gradient(circle at 60% 50%,rgba(255,255,255,.08),rgba(10,16,30,.6));animation:fd146 1.4s ease-out both`,1440);for(let i=0;i<h;i++){const a=i/h*Math.PI*2;proj146({a:{x:T.x+Math.cos(a)*T.w*2,y:T.y+Math.sin(a)*T.w*1.2},b:T,c:col,k:'arrow',s:22,d:340,dl:200+i*40})}setTimeout(()=>boom146(T,col,3),600);break;
  case 'invisible':try{emit(A.x,A.y,{n:26,k:'smoke',c:'#0a1430',spd:2.4,r:9})}catch(e){}for(let i=0;i<h;i++){const a=rr146(0,6.28);setTimeout(()=>{try{emit(T.x+Math.cos(a)*T.w*.8,T.y+Math.sin(a)*T.w*.4,{n:4,k:'spark',c:col,spd:2,r:1.5})}catch(e){}},i*50)}
   setTimeout(()=>{cuts146(T,col,h*2);try{flashFx('rgba(255,255,255,.6)');ringFx(T.x,T.y,'#ffffff',T.w*4,30);shake();impact()}catch(e){}},950);break;
 }
 if(X.r===3)setTimeout(()=>{try{shake()}catch(e){}},IMP146[X.vis]||600);
 return new Promise(r=>setTimeout(r,IMP146[X.vis]||450))}
MSL146.forEach(X=>{VFX[X.id]=async()=>{await wait(Math.max(200,(IMP146[X.vis]||450)-60));return false}});
/* Zusatz-Effekte im Kampf */
function naFx146(T){try{const A=P146('ayoW'),Tg=P146(),el=T&&MS146[T.id]?MS146[T.id].el:'blitz';if(el==='blitz')bolt146({x:Tg.x+rr146(-20,20),y:Tg.y-Tg.w*1.4},Tg,T.col||'#ffe14d',3);else if(el==='schwert')proj146({a:A,b:Tg,c:T.col||'#fff3c4',k:'blade',s:40,d:260});else proj146({a:A,b:Tg,c:T.col||'#7dffb0',k:'wind',s:34,d:260})}catch(e){}}
function shOn146(c){shOff146();const go=()=>{if(!F||!(F.sh146>0)){shOff146();return}const A=P146('ayoW');let e=$('sh146');if(!e){const fx=$('fx');if(!fx)return;e=document.createElement('div');e.id='sh146';e.className='bar146';fx.appendChild(e)}
  Object.assign(e.style,{left:(A.x-A.w*.2)+'px',top:(A.y-A.w*.75)+'px',width:(A.w*1.1)+'px',height:(A.w*1.6)+'px'});e.style.setProperty('--c',c.col||'#ffe27a');e.style.animation='none'};go();SHI146=setInterval(go,200)}
let SHI146=null;function shOff146(){clearInterval(SHI146);SHI146=null;const e=$('sh146');e&&e.remove()}
let SMI146=null;
function sumDraw146(appear){const fx=$('fx');if(!fx)return;fx.querySelectorAll('.sm146').forEach(e=>e.remove());clearInterval(SMI146);if(!F||!(F.sum146||[]).length)return;
 F.sum146.forEach((s,si)=>{for(let i=0;i<(s.c||1);i++){const e=document.createElement('div');e.className='sm146';e.dataset.s=si;e.dataset.i=i;e.textContent=s.i;e.style.filter=s.i==='👤'?`brightness(0) drop-shadow(0 0 7px ${s.col})`:`drop-shadow(0 0 9px ${s.col})`;e.style.fontSize=(s.i==='🗿'||s.i==='🦅'?42:30)+'px';fx.appendChild(e)}});
 const pos=()=>{if(!F||!$('fx')){clearInterval(SMI146);return}const A=P146('ayoW');let k=0;$('fx').querySelectorAll('.sm146:not(.hit)').forEach(e=>{const j=k++;e.style.left=(A.x-A.w*(.55+.32*(j%3))-(j>2?A.w*.2:0))+'px';e.style.top=(A.y-A.w*(.15-.18*Math.floor(j/3))+(j%2)*A.w*.12)+'px'})};
 pos();SMI146=setInterval(pos,220)}
function sumHit146(s,i,d){try{const fx=$('fx'),T=P146(),e=fx&&[...fx.querySelectorAll('.sm146')].find(q=>F.sum146[+q.dataset.s]===s&&+q.dataset.i===i);
 if(e){e.classList.add('hit');e.style.left=(T.x-T.w*.4)+'px';e.style.top=T.y+'px';setTimeout(()=>{e.classList.remove('hit')},230)}
 setTimeout(()=>{pop(fmt(d),'foe','shd');sparks('foeW',s.col,8);cls('foeW','ehit')},180)}catch(e){}}
function ctrFx146(d){try{const T=P146();cuts146(T,'#dff6ff',5);txt89('KONTER!',T.x,T.y-T.w*.8,'#dff6ff',22);setTimeout(()=>pop('KONTER '+fmt(d),'foe','crit'),120);sfx('hit')}catch(e){}}
function revFx146(){try{const A=P146('ayoW');txt89('PHÖNIX!',A.x,A.y-A.w*.9,'#ffb347',24);emit(A.x,A.y,{n:60,k:'flame',c:'#ff8a2a',spd:5,r:10,g:-.06});ringFx(A.x,A.y,'#ffd166',A.w*3,30);flashFx('rgba(255,150,40,.5)');sfx('arise');blog('<b style="color:#ffb347">Der Phönix rettet dich vor dem Tod!</b>')}catch(e){}}
function fieldHit146(D){try{const T=P146();emit(T.x,T.y,{n:12,k:MS146[D.id]&&MS146[D.id].el==='eis'?'shard':'sq',c:D.col,spd:3,r:3})}catch(e){}}
let FDI146=null;
function fdStart146(){fdEnd146(true);const D=F&&F.fd146;if(!D)return;const ar=$('arena');if(!ar)return;const e=document.createElement('div');e.id='fd146';e.className='fl146';
 e.style.background=MS146[D.id]&&MS146[D.id].el==='eis'?'radial-gradient(circle at 50% 40%,rgba(230,250,255,.18),rgba(160,220,255,.32))':'linear-gradient(180deg,rgba(10,40,120,.35),rgba(0,20,70,.55))';ar.appendChild(e);
 FDI146=setInterval(()=>{if(!fdOn146()){fdEnd146();return}try{const T=P146(),ice=MS146[D.id].el==='eis';emit(rr146(0,(ar.clientWidth||400)),ice?-10:(ar.clientHeight||300),{n:ice?5:3,k:ice?'sq':'spark',c:ice?'#ffffff':'#9fd8ff',spd:ice?1.2:1,r:ice?2.5:2,g:ice?.06:-.04,ang:ice?1.57:-1.57,spread:.5})}catch(x){}},260)}
function fdEnd146(silent){clearInterval(FDI146);FDI146=null;const e=$('fd146');if(e){e.style.opacity='0';setTimeout(()=>e.remove(),600)}if(!silent&&F&&F.fd146){blog(`<span class="mut">${escH(F.fd146.n)} endet.</span>`);F.fd146=null}}
function tfStart146(){const T=F&&F.tf146;if(!T)return;TFE146=T.until}
let TFE146=0;
setInterval(()=>{try{if(F&&F.tf146&&F.tf146.until<=now146()){blog(`<span class="mut">${escH(F.tf146.n)} endet.</span>`);F.tf146=null}if(!F){shOff146();clearInterval(SMI146);clearInterval(FDI146)}}catch(e){}},500);
/* ---------- 10) Verwandlung in 3D: Aura, Flügel, Krone, leuchtende Augen, Schweben ---------- */
const TF3=146,T3146={G:null,m:null,eyes:null};let TXR146=null,TXW146=null,TXC146=null;
function tx146(T,kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
 if(kind==='r'){const gr=g.createRadialGradient(128,128,6,128,128,128);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,256,256)}
 else if(kind==='w'){g.translate(128,140);for(const s of [-1,1]){g.save();g.scale(s,1);for(let i=0;i<7;i++){const a=-.15-i*.17,len=118-i*9;g.save();g.rotate(a);const gr=g.createLinearGradient(0,0,len,0);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(1,'rgba(255,255,255,.05)');g.fillStyle=gr;g.beginPath();g.ellipse(len*.5,0,len*.5,9-i*.4,0,0,Math.PI*2);g.fill();g.restore()}g.restore()}}
 else{g.fillStyle='#fff';g.beginPath();g.moveTo(40,190);g.lineTo(52,90);g.lineTo(90,140);g.lineTo(128,60);g.lineTo(166,140);g.lineTo(204,90);g.lineTo(216,190);g.closePath();g.fill();g.fillRect(40,190,176,22)}
 return new T.CanvasTexture(c)}
function tf3d146(){const G3=window.GF_3D,T=window.GFVRM&&window.GFVRM.THREE;if(!G3||!T||!G3.scene)return;const H=G3.l&&G3.l[0];if(!H||!H.root)return;
 if(T3146.G!==G3){T3146.G=G3;T3146.m=null;T3146.eyes=null}const tf=(F&&!DZ)?tfOn146():null;
 if(!tf){if(T3146.m)T3146.m.grp.visible=false;if(T3146.eyes){eyes146(H,null);T3146.eyes=null}return}
 if(!TXR146){TXR146=tx146(T,'r');TXW146=tx146(T,'w');TXC146=tx146(T,'c')}
 if(!T3146.m){const mat=(tx,o)=>new T.MeshBasicMaterial({map:tx,color:0xffffff,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),grp=new T.Group(),
   body=new T.Mesh(new T.PlaneGeometry(1.7,2.7),mat(TXR146,.4)),ring=new T.Mesh(new T.PlaneGeometry(2.3,2.3),mat(TXR146,.5)),wing=new T.Mesh(new T.PlaneGeometry(2.6,2.6),mat(TXW146,.7)),crown=new T.Mesh(new T.PlaneGeometry(.42,.42),mat(TXC146,.95));
  ring.rotation.x=-Math.PI/2;ring.position.y=.03;body.position.y=1.05;wing.position.y=1.3;crown.position.y=2.02;[body,ring,wing,crown].forEach(x=>{x.renderOrder=3;x.frustumCulled=false;grp.add(x)});G3.scene.add(grp);T3146.m={grp,body,ring,wing,crown,id:null}}
 const M=T3146.m,t=performance.now()/1000,s=Math.abs(H.root.scale.y)||1;
 if(M.id!==tf.id+tf.col+(tf.wings||'')){M.id=tf.id+tf.col+(tf.wings||'');M.body.material.color.set(tf.col);M.ring.material.color.set(tf.col);M.wing.material.color.set(tf.wings||tf.col);M.crown.material.color.set('#ffe7a0')}
 if(tf.float)H.root.position.y+=.22+.05*Math.sin(t*2.2);
 M.grp.visible=true;M.grp.position.set(H.root.position.x,H.root.position.y,H.root.position.z-.08);M.grp.scale.setScalar(s);const cp=G3.cam.position,ry=Math.atan2(cp.x-M.grp.position.x,cp.z-M.grp.position.z);
 [M.body,M.wing,M.crown].forEach(x=>x.rotation.y=ry);const p=.5+.5*Math.sin(t*3);M.body.material.opacity=.32+.2*p;M.ring.material.opacity=.42+.2*p;M.ring.scale.setScalar(1+.08*p);
 M.wing.visible=!!tf.wings;if(tf.wings){M.wing.position.set(-Math.sin(ry)*.12,1.32,-Math.cos(ry)*.12);M.wing.scale.set(1+.08*Math.sin(t*4),1,1)}M.crown.visible=!!tf.crown;
 const want=tf.eyes||(tf.crown?'#ffffff':null);if(T3146.eyes!==want){eyes146(H,want);T3146.eyes=want}}
function eyes146(H,col){const vr=H&&H.__vrm;if(!vr||!vr.vrm)return;try{vr.vrm.scene.traverse(n=>{if(!n.isMesh)return;(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(!/EYEIRIS/i.test(m.name||'')||!m.emissive)return;if(!m.__e146)m.__e146={c:m.emissive.getHex(),i:m.emissiveIntensity};
  if(col){m.emissive.set(col);m.emissiveIntensity=1.2}else{m.emissive.setHex(m.__e146.c);m.emissiveIntensity=m.__e146.i;delete m.__e146;vr.__e143=null}m.needsUpdate=true})})}catch(e){}}
setInterval(()=>{const o=window.GF_PRER;if(!window.frost||!o||o.__t146)return;const w=function(){if(o)o();try{tf3d146()}catch(e){}};mk144(w,o);w.__t146=1;window.GF_PRER=w},300);
/* ---------- 11) Kampf-Knöpfe: Evolutionsname, Seltenheitsfarbe, Reihenfolge ---------- */
const OWNSK146=()=>SK.filter(k=>!k.pas&&!k.ms146&&S.sk[k.id]&&S.sk[k.id]!==-1&&!/^f_/.test(k.id)&&k.id!=='s_iaido').map(k=>k.id);
load81=function(){const ms=eqd146().filter(id=>S.sk[id]),O=OWNSK146();let L=Array.isArray(S.lo)?S.lo.filter(x=>O.includes(x)):[];if(!L.length&&!S.lo146)L=O.slice(0,6);return ms.concat(L.slice(0,8))};
vLoad81=function(){return ''};
{const o=drawActs;drawActs=function(){o.apply(this,arguments);try{if(!F||DZ)return;const acts=$('acts');if(!acts)return;const order=eqd146();let ch=false;
 acts.querySelectorAll('button[data-sk]').forEach(b=>{const id=b.dataset.sk;if(!isMS146(id))return;const X=MS146[id],c=cfg146(id),cd=F.cd[id]||0;
  b.innerHTML=`${X.E[0]} ${escH(c.n)}<small>${c.mp} MP${cd?' · in '+cd:''} · Lv ${c.l}</small>`;b.classList.add('ms146','r'+X.R.k);b.style.setProperty('--rc',X.R.c);ch=true});
 const skr=acts.querySelector('.skr');if(skr){const bs=[...skr.children].sort((a,b)=>{const ia=order.indexOf(a.dataset.sk),ib=order.indexOf(b.dataset.sk);return (ia<0?99:ia)-(ib<0?99:ib)});bs.forEach(b=>skr.appendChild(b))}
 if(ch){btUpd();if($('bt')&&$('bt').classList.contains('ls141'))lay141()}}catch(e){}}}
/* ---------- 12) Skill-Menü ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.mc146{position:relative;display:grid;grid-template-columns:54px 1fr;gap:4px 12px;padding:12px;border-radius:16px;margin:10px 0;cursor:pointer;
 background:linear-gradient(165deg,rgba(30,44,84,.8),rgba(10,16,36,.92));border:1px solid color-mix(in srgb,var(--rc) 55%,transparent);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 10px 24px rgba(0,0,0,.4)}
.mc146.eq{box-shadow:0 0 0 1.5px var(--rc),0 0 22px color-mix(in srgb,var(--rc) 40%,transparent),inset 0 1px 0 rgba(255,255,255,.1)}
.mc146.ru{background:linear-gradient(165deg,rgba(70,50,10,.55),rgba(16,12,30,.92))}
.mc146 .ic{grid-row:1/4;width:54px;height:54px;border-radius:14px;display:grid;place-items:center;font-size:28px;background:radial-gradient(circle at 50% 35%,color-mix(in srgb,var(--ec) 55%,transparent),rgba(0,0,0,.35));border:2px solid var(--rc);box-shadow:0 0 14px color-mix(in srgb,var(--rc) 55%,transparent)}
.mc146 .nm{font-weight:900;font-size:16px;color:#f4f8ff;line-height:1.2}.mc146 .tg{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}
.mc146 .tg span{font-size:10.5px;font-weight:800;padding:1px 7px;border-radius:8px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#c9d8f2}
.mc146 .tg .r{color:var(--rc);border-color:color-mix(in srgb,var(--rc) 60%,transparent)}.mc146 .tg .e{color:#6ef0b0;border-color:rgba(110,240,176,.4)}
.mc146 .xp{grid-column:1/-1;height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:6px}.mc146 .xp i{display:block;height:100%;background:linear-gradient(90deg,var(--rc),#fff);border-radius:6px}
.mc146 .ln{grid-column:1/-1;font-size:12.5px;color:#9fb6d6;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}.mc146 .ln b{color:#e8f2ff}
.mc146 .bt{grid-column:1/-1;display:flex;gap:8px;margin-top:6px}.mc146 .bt button{flex:1;min-height:38px;font-size:13px}
.md146{position:fixed;inset:0;z-index:9990;background:rgba(2,5,14,.78);backdrop-filter:blur(4px);display:grid;place-items:center;padding:16px}
.md146 .w{width:min(520px,100%);max-height:86vh;overflow:auto;border-radius:20px;padding:16px;background:linear-gradient(170deg,#121c3a,#070b1a);border:1.5px solid var(--rc);box-shadow:0 0 30px color-mix(in srgb,var(--rc) 40%,transparent)}
.md146 .ev{display:grid;grid-template-columns:28px 1fr;gap:2px 10px;padding:8px 10px;border-radius:12px;margin:6px 0;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}
.md146 .ev.ok{border-color:color-mix(in srgb,var(--rc) 70%,transparent);background:color-mix(in srgb,var(--rc) 12%,transparent)}.md146 .ev.cur{box-shadow:0 0 14px color-mix(in srgb,var(--rc) 45%,transparent)}
.md146 .ev .dt{grid-row:1/3;font-size:18px;display:grid;place-items:center}.md146 .ev b{font-size:14px}.md146 .ev small{grid-column:2;color:#9fb6d6;font-size:12px}
.md146 .st{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}.md146 .st div{padding:7px 9px;border-radius:10px;background:rgba(255,255,255,.05);font-size:12px;color:#9fb6d6}.md146 .st b{display:block;color:#fff;font-size:15px}
`;document.head.appendChild(st)})();
const ultEq146=M=>M.eq.filter(id=>MS146[id].r===3).length;
function card146(id){const M=ms146(),X=MS146[id],c=cfg146(id),l=c.l,R=X.R,mx=l>=R.max,nd=need146(id,l),eq=M.eq.includes(id),mast=Math.min(100,Math.floor((M.tx[id]||0)/TOT146[id]*100)),nt=R.ev[c.t+1];
 return `<div class="mc146 ${eq?'eq':''} ${X.r===3?'ru':''}" style="--rc:${R.c};--ec:${X.E[2]}" data-a="ms146d:${id}"><div class="ic">${X.E[0]}</div>
 <div><div class="nm">${escH(c.n)}</div><div class="tg"><span class="r">${R.n}</span><span>${X.E[1]}</span>${eq?'<span class="e">✓ ausgerüstet</span>':''}</div></div>
 <div class="ln" style="grid-column:2"><span>Level <b>${l}</b>/${R.max}</span><span>${TN146[X.r][c.t]}</span></div>
 <div class="xp"><i style="width:${mx?100:Math.min(100,M.xp[id]/nd*100)}%"></i></div>
 <div class="ln"><span>${mx?'<b style="color:#ffd166">Gemeistert</b>':`${fmt(M.xp[id])} / ${fmt(nd)} XP`}</span><span>Meisterschaft <b>${mx?100:mast}%</b></span></div>
 <div class="ln"><span>${eff146(id,c).split(' · ').slice(0,2).join(' · ')}</span><span><b>${c.mp}</b> MP · Abklingzeit <b>${c.cd}</b></span></div>
 <div class="ln"><span>${nt?`Nächste Evolution: Lv ${nt} – <b>${escH(X.names[c.t+1])}</b>`:'<b style="color:#ffd166">Finale Evolution erreicht</b>'}</span><span>${M.uses[id]||0} Einsätze</span></div>
 <div class="bt"><button data-a="ms146e:${id}" class="${eq?'':'pri'}">${eq?'Ablegen':'Ausrüsten'}</button><button data-a="ms146d:${id}">Details</button></div></div>`}
function vMS146(){const M=ms146();if(!M)return '<h2>Skills</h2>';const ue=ultEq146(M),sec=(r,t)=>{const L=M.set.filter(id=>MS146[id].r===r);return L.length?`<h3 style="margin:16px 0 4px;color:${MR146[r].c}">${t}</h3>${L.map(card146).join('')}`:''};
 let h=`<h2>Skills</h2><div class="card sysq"><div class="row"><b>Deine 10 Fähigkeiten</b><span>Ausgerüstet <b style="color:var(--acc)">${M.eq.length}/7</b> · Ultimativ <b style="color:#ffc94a">${ue}/2</b></span></div>
 <p class="mut" style="margin:6px 0 0">Jeder Spieler hat sein eigenes Skill-Set. Fähigkeiten werden durch Benutzen stärker, steigen im Level auf und entwickeln sich automatisch weiter. Du kannst 7 davon im Kampf benutzen, davon höchstens 2 ultimative.</p></div>
 ${sec(3,'👑 Ultimativ')}${sec(2,'🟣 Sehr stark')}${sec(1,'🔷 Stark')}${sec(0,'⚪ Normal')}`;
 const O=OWNSK146();if(O.length){const L=load81().filter(x=>O.includes(x));h+=`<div class="card" style="border-color:#ffd166"><h3 style="margin:0 0 6px">👑 Owner-Skills</h3><p class="mut">Nur du hast diese Fähigkeiten. Tippe zum An- und Abwählen für den Kampf (bis zu 8).</p>
  <div style="display:flex;flex-wrap:wrap;gap:6px">${O.map(id=>{const k=SKM[id],on=L.includes(id);return `<button data-a="lo146:${id}" style="flex:1 1 46%;text-align:left;${on?'border-color:#ffd166;background:rgba(255,209,102,.14)':'opacity:.7'}">${on?'✅':'⬜'} ${escH(skN(k))}<small style="display:block" class="mut">${k.mp||0} MP</small></button>`}).join('')}</div></div>`}
 return h}
vSkills=function(){return vMS146()};
function det146(id){const M=ms146(),X=MS146[id];if(!M||!X)return;const c=cfg146(id),R=X.R,l=c.l,eq=M.eq.includes(id),mast=l>=R.max?100:Math.min(100,Math.floor((M.tx[id]||0)/TOT146[id]*100));
 const old=document.querySelector('.md146');old&&old.remove();const d=document.createElement('div');d.className='md146';d.style.setProperty('--rc',R.c);
 d.innerHTML=`<div class="w"><div style="display:flex;gap:12px;align-items:center"><div style="width:62px;height:62px;border-radius:16px;display:grid;place-items:center;font-size:32px;border:2px solid ${R.c};box-shadow:0 0 18px ${R.c};background:radial-gradient(circle,${X.E[2]}66,transparent)">${X.E[0]}</div>
  <div><div style="font-size:20px;font-weight:900">${escH(c.n)}</div><div class="mut" style="font-size:13px"><b style="color:${R.c}">${R.n}</b> · ${X.E[1]} · ${TN146[X.r][c.t]}</div></div></div>
  <p style="margin:10px 0 4px">${escH(X.d)}</p>
  <div class="st"><div>Level<b>${l} / ${R.max}</b></div><div>Meisterschaft<b>${mast}%</b></div><div>XP<b>${l>=R.max?'max':fmt(M.xp[id])+' / '+fmt(need146(id,l))}</b></div><div>Einsätze<b>${M.uses[id]||0}</b></div><div>Mana<b>${c.mp} MP</b></div><div>Abklingzeit<b>${c.cd}</b></div></div>
  <div style="font-size:13px;color:#cfe0ff;margin:4px 0 10px"><b>Aktuelle Wirkung:</b> ${eff146(id,c)}</div>
  <h3 style="margin:8px 0 2px">Evolutionen</h3>${X.names.map((n,i)=>{const lv=R.ev[i],ok=l>=lv,cur=c.t===i;return `<div class="ev ${ok?'ok':''} ${cur?'cur':''}"><div class="dt">${ok?'✅':'🔒'}</div><b>Lv ${lv} · ${escH(n)}</b><small>${TN146[X.r][i]}${X.td[i]?' – '+escH(X.td[i]):''}</small></div>`}).join('')}
  <div style="display:flex;gap:8px;margin-top:12px"><button data-a="ms146e:${id}" class="${eq?'':'pri'}" style="flex:1">${eq?'Ablegen':'Ausrüsten'}</button><button data-a="ms146x" style="flex:1">Schliessen</button></div></div>`;
 d.addEventListener('click',e=>{if(e.target===d)d.remove()});document.body.appendChild(d)}
{const o=act;act=function(a,x,y){
 if(a==='ms146d'){det146(x);return}
 if(a==='ms146x'){const d=document.querySelector('.md146');d&&d.remove();return}
 if(a==='ms146e'){const M=ms146();if(!M||!MS146[x])return;if(F||dzOn142()){toast('Im Kampf kannst du nicht wechseln');return}
  if(M.eq.includes(x))M.eq=M.eq.filter(i=>i!==x);else{if(M.eq.length>=7){toast('Maximal 7 Fähigkeiten – lege zuerst eine ab');return}if(MS146[x].r===3&&ultEq146(M)>=2){toast('Maximal 2 ultimative Fähigkeiten gleichzeitig');return}M.eq.push(x)}
  save();const md=document.querySelector('.md146');render();if(md)det146(x);return}
 if(a==='lo146'||a==='lo81'){if(isMS146(x))return;const O=OWNSK146();let L=load81().filter(i=>O.includes(i));if(L.includes(x))L=L.filter(i=>i!==x);else{if(L.length>=8){toast('Maximal 8 Owner-Skills im Kampf');return}L.push(x)}S.lo=L;S.lo146=1;save();render();return}
 return o(a,x,y)}}
/* ---------- 13) PvP-Duelle: Knöpfe beschriften, XP für erfolgreiche Einsätze ---------- */
{const o=dzBars;dzBars=function(){o.apply(this,arguments);try{document.querySelectorAll('#acts [data-a^="dzact:sk:ms_"]').forEach(b=>{const id=b.dataset.a.slice(9),X=MS146[id];if(!X)return;const c=cfg146(id),p=PVP10[id]||{};
  const sm=b.querySelector('small');b.firstChild&&b.firstChild.nodeType===3?b.firstChild.textContent=`${X.E[0]} ${c.n}`:b.insertAdjacentText('afterbegin',`${X.E[0]} ${c.n}`);if(sm&&!/Lv/.test(sm.textContent))sm.textContent+=' · Lv '+c.l;
  b.classList.add('ms146','r'+X.R.k);b.style.setProperty('--rc',X.R.c)})}catch(e){}}}
{const o=dzDo;dzDo=async function(a,x,y){const isM=a==='dzact'&&x==='sk'&&isMS146(y);const n0=isM&&DZ&&DZ.r&&Array.isArray(DZ.r.log)?DZ.r.log.length:0;const r=await o.apply(this,arguments);
 try{if(isM&&DZ&&DZ.r&&Array.isArray(DZ.r.log)){const me=String(S.name||'').toLowerCase(),e=DZ.r.log.slice(n0).reverse().find(q=>q&&q.sk===y&&String(q.by||'').toLowerCase()===me);
  if(e&&((+e.dmg||0)>0||(+e.heal||0)>0||e.stun)){const M=ms146();M.uses[y]=(M.uses[y]||0)+1;gain146(y,15+(e.crit?5:0))}}}catch(e){}return r}}
/* ---------- 14) Alte Skill-Quellen abschalten (nur noch die 10 neuen + Owner-Skills) ---------- */
unlockSkills=function(){};
ogGrant=function(){if(S)S.ogGift=true};
reg91=function(){};
/* ---------- 15) Neustart für alle: alles auf null, ausser Name, PIN, Aussehen, Einstellungen ---------- */
const KEEP146=['name','pin','sbOk','joined','look','vil','set','intro','gifts','mailGot','tab','lastSeen','tut89','ann89','ohNote','evSeen','u89','ref89'];
function wipe146(o){const d=def();KEEP146.forEach(k=>{if(o[k]!==undefined&&o[k]!==null)d[k]=o[k]});
 d.gifts=[...new Set([...(Array.isArray(o.gifts)?o.gifts:[]),'mana500k','res500k','pack1912','bil1912'])];d.intro=true;d.ogGift=true;d.ann91=1;d.sk={};d.lo=[];d.skp=0;d.sp=0;d.wear=null;d.eyes143=null;d.psk91=[];d.fus={};d.ske={};d.ms146=null;d.msg146=1;d.tab='home';
 if(String(o.name||'').toLowerCase()==='ayo'&&o.sk&&typeof o.sk==='object')for(const k in o.sk){if(/^(g_|s_iaido$|onehit$)/.test(k)&&!MS146[k])d.sk[k]=o.sk[k]}
 d.resetId=curRid22(o.name);return d}
{const o=load;load=function(obj){const old=!!(obj&&typeof obj==='object'&&obj.intro&&obj.resetId!==curRid22(obj.name));let d=o.apply(this,arguments);if(old&&d&&d.intro)d=wipe146(d);return d}}
function msg146(){const M=ms146();const L=M?[...M.set].sort((a,b)=>MS146[b].r-MS146[a].r).map(id=>{const X=MS146[id];return `<div style="display:flex;justify-content:space-between;gap:8px;margin:3px 0"><span>${X.E[0]} <b style="color:${X.R.c}">${escH(X.names[0])}</b></span><span class="mut" style="font-size:12px">${X.R.n}</span></div>`}).join(''):'';
 sys('🔄 Neustart!',`<p style="text-align:center;font-size:17px"><b>Hallo zusammen!</b></p>
 <p style="text-align:center">Es tut mir leid, dass der Spielstand von allen wieder bei null ist. Da wir das Spiel komplett neu aufgebaut und verbessert haben, dachte ich mir, es wäre schön, gemeinsam mit dem Spiel neu zu starten.</p>
 <p style="text-align:center">✨ <b>Neu:</b> Jeder hat jetzt <b>10 eigene Fähigkeiten</b>, die durch Benutzen stärker werden und sich weiterentwickeln. Deine findest du unter <b>Held → Skills</b>.</p>
 <div style="margin:10px auto;max-width:330px;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.05)">${L}</div>
 <p style="text-align:center">Viel Spass beim Neustart! 💪</p>`,[['Los geht\'s!','close']],'lvl')}
{const o=bigNote22;bigNote22=function(){if(S&&S.msg146===1){S.msg146=2;try{save()}catch(e){}msg146();return}return o.apply(this,arguments)}}
setInterval(()=>{try{if(S&&S.intro&&S.msg146===1&&!F&&!(typeof DZ!=='undefined'&&DZ)&&$('ov')&&$('ov').hidden){S.msg146=2;save();msg146()}}catch(e){}},2500);
/* Bei jedem Anzeigen: Skill-Set sicherstellen, alte Skillpunkte ausblenden */
{const o=render;render=function(){try{if(S&&S.intro){ms146();S.skp=0;if(!S.ann91)S.ann91=1}}catch(e){}return o.apply(this,arguments)}}

/* Level-Up-Meldung: keine alten Skillpunkte mehr erwähnen */
{const o=sys;sys=function(t,body){if(t==='LEVEL UP!'&&typeof body==='string')arguments[1]=body.replace(/ · \+\d+ Skillpunkte/,'');return o.apply(this,arguments)}}

/* ===== Update 167: Tägliche Quest (Liegestütze, Sprints, …) und Strafzone entfernt – die Story-Kapitel bleiben ===== */
{const o=vQuest;vQuest=function(){let h=o.apply(this,arguments);try{h=h.replace(/<h2>(?:Quest #\d+|Tägliche Quest)<\/h2><div class="card sysq">[\s\S]*?Goldenes Siegel\.<\/p>/,'')}catch(e){}return h}}
{const o=render;render=function(){try{if(typeof DOT2!=='undefined'&&DOT2)DOT2.quest=false}catch(e){}return o.apply(this,arguments)}}

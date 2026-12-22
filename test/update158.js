/* ===== Update 158: Sounds angleglichen – jeder Ton gemessen, leise wichtige Töne lauter, laute Zauber leiser ===== */
function gwrap158(fn,k){return function(){if(!AC||!FX||Math.abs(k-1)<.02)return fn.apply(this,arguments);try{rv149()}catch(e){}const g=AC.createGain();g.gain.value=k;g.connect(FX);const sv=FX;FX=g;
 try{return fn.apply(this,arguments)}finally{FX=sv;setTimeout(()=>{try{g.disconnect()}catch(e){}},7000)}}}
(function(){const db=x=>Math.pow(10,x/20);
 const SG={click:4.5,lvl:5,evo:8,lvup:6,skill:9,v_small:11,v_knight:9,v_caster:7,v_brute:-2.5,v_die:-2.6,swish:3.5,clang:2,coin:3};
 for(const k in SG)if(SFX149[k]&&!SFX149[k].g158){const f=gwrap158(SFX149[k],db(SG[k]));f.g158=1;SFX149[k]=f}
 const EG={wind:11.5,licht:4,eis:4,schwert:3.8,wasser:3.5,blitz:1.5,dunkel:-2,erde:-2.7,sand:-3,mond:-3.5,gift:-3.5,seele:-3.5,kristall:-3.4,metall:-3.4,stern:-3.5,natur:-3.8,zeit:-6,klang:-7.6};
 for(const e in EG){const E=ELS149[e];if(!E||E.g158)continue;E.g158=1;const k=db(EG[e]);E.c=gwrap158(E.c,k);E.i=gwrap158(E.i,k)}})();


/* ===== Update 181a: Abstürze im Kampf – Speicher wirklich freigeben =====
   1) Pro Kampf blieben ~48 MB Bilder der 3D-Figur offen (siehe tools/vrm_free.py) – jetzt werden sie kurz nach dem Kampf freigegeben.
   2) Die Kampfmusik wurde genau dann berechnet, wenn die 3D-Figur lädt. Jetzt passiert das vorher in Ruhe im Menü, sonst erst nach dem Laden. */
{let had=null;setInterval(()=>{try{const G=window.GF_3D||null;if(G!==had){had=G;setTimeout(()=>{try{window.GFVRM&&GFVRM.free&&GFVRM.free()}catch(e){}},G?900:500)}}catch(e){}},700)}
const inFight181=()=>!!(F||(typeof DZ!=='undefined'&&DZ)||window.GW65F||(typeof GW65!=='undefined'&&GW65));
{const o=mrender152,run=new Map();mrender152=async function(name){if(MB152.has(name)){const b=MB152.get(name);MB152.delete(name);MB152.set(name,b);return b}if(run.has(name))return run.get(name);
 const p=(async()=>{if(TRACKS[name]&&TRACKS[name].gen&&inFight181()&&localStorage.gfFlat!=='1'){const t0=performance.now();while(performance.now()-t0<7000){const G=window.GF_3D;if(G&&G.l&&G.l[0]&&(G.l[0].__vrm||window.GF_VRMOFF))break;await wait(250)}await wait(1200)}
  return o.call(this,name)})();run.set(name,p);try{return await p}finally{run.delete(name)}}}
/* nächstes Kampf- und Boss-Stück schon im Menü vorbereiten */
setInterval(()=>{try{if(document.hidden||inFight181()||!S||!S.intro||!S.set.mu||!AC||AC.state!=='running'||!mus||!mus.src)return;for(const f in FAM175){const L=FAM175[f],n=L[IX175[f]%L.length];if(!MB152.has(n)){mrender152(n).catch(()=>{});return}}}catch(e){}},9000);

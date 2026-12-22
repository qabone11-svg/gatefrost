/* ===== Update 168: Der Owner bekommt seine eigene Nachricht „an alle“ nicht mehr ===== */
async function skip168(ti,tries){try{const r=await rpc('gf_mail_get',{p_name:S.name,p_pin:S.pin});let hit=0;(r||[]).forEach(m=>{if(String(m.title)===ti&&Date.now()-Date.parse(m.created)<5*60e3&&!S.mailGot.includes(m.id)){S.mailGot.push(m.id);hit=1}});
  if(hit){if(S.mailGot.length>300)S.mailGot=S.mailGot.slice(-300);try{for(let i=MQ.length-1;i>=0;i--)if(MQ[i].mid&&S.mailGot.includes(MQ[i].mid))MQ.splice(i,1)}catch(e){}save()}else if(tries>0)setTimeout(()=>skip168(ti,tries-1),1500)}catch(e){if(tries>0)setTimeout(()=>skip168(ti,tries-1),1500)}}
{const o=act;act=function(a,x,y){let ti='',all=false;try{if(a==='omail'&&isOwnerName()&&$('mti')&&$('mto')){ti=$('mti').value.trim().slice(0,60);all=!$('mto').value.trim()}}catch(e){}
 const r=o(a,x,y);if(ti&&all)setTimeout(()=>skip168(ti,3),700);return r}}
/* Falls die Post gerade abgerufen wird, während der Owner sendet: eigene Rundnachricht nicht anzeigen */
{const o=mailLoad;mailLoad=async function(){const r=await o.apply(this,arguments);try{for(let i=MQ.length-1;i>=0;i--)if(MQ[i].mid&&S.mailGot.includes(MQ[i].mid))MQ.splice(i,1)}catch(e){}return r}}

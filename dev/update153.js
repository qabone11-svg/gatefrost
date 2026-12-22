/* ===== Update 153: Automatische Updates warten auf JEDEN Kampf (auch Raid, Gildenkampf, Duell, Zuschauen) ===== */
const busy153=()=>{try{return !!(F||(typeof DZ!=='undefined'&&DZ)||(typeof dzOn142==='function'&&dzOn142())||(typeof R21!=='undefined'&&R21)||(typeof GW65!=='undefined'&&GW65)||window.GW65F||($('bt')&&!$('bt').hidden)||($('arena')&&$('arena').isConnected&&$('arena').offsetParent))}catch(e){return true}};
{const o=go145;go145=function(){const P=UPD145;if(P&&!P.go&&busy153()){setTimeout(go145,2000);return}return o.apply(this,arguments)}}
{const o=updGo56;updGo56=function(){if(UPV56&&busy153()){clearTimeout(UPT56);UPT56=setTimeout(updGo56,2000);return}return o.apply(this,arguments)}}

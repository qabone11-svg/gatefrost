
/* ===== Update 175: Neue Kampfmusik – ruhiger, länger und abwechslungsreich =====
   Vorher: eine Schleife von nur 7 Sekunden (4 Takte) mit schnellem Schlagzeug, die sich endlos wiederholte.
   Jetzt: Stücke mit 16 Takten (rund 40 Sekunden) und vier Teilen (Auftakt, Melodie, ruhiger Teil, zweite Melodie), warme Trommeln
   statt Schlagzeug. Von Kampf zu Kampf wechselt das Stück; innerhalb eines Kampfes bleibt es dasselbe. */
const CH175={Am:[57,60,64],Bm:[59,62,66],Cm:[60,63,67],Dm:[62,65,69],Em:[52,55,59],Fm:[53,56,60],Gm:[55,58,62],C:[60,64,67],D:[62,66,69],Eb:[51,55,58],F:[53,57,60],G:[55,59,62],Ab:[56,60,63],Bb:[58,62,65]};
/* Melodie: je Takt [Schritt, Ton, Schritt, Ton …]; m1 = Takte 5–8, m2 = Takte 13–16 */
const trk175=(n,bpm,drum,ch,m1,m2)=>({n,bpm,drum,gen:1,bars:16,ch:ch.split(' ').map(c=>CH175[c]),mel:[,,,,...m1,,,,,...m2]});
Object.assign(TRACKS,{
 battle:trk175('Spuren im Eis',92,1,'Dm Bb F C Dm Gm Bb C Bb F Gm Am Dm Bb C Dm',[[0,69,6,72,8,74],[0,74,8,70,12,67],[0,65,6,70,10,69],[0,67,8,64]],[[0,74,4,72,8,69],[0,70,6,74,8,77],[0,76,6,72,10,67],[0,69]]),
 battle2:trk175('Stille Jagd',84,1,'Am F C G Am Em F G F C Dm Em Am F G Am',[[0,64,4,69,8,72],[0,71,8,67],[0,69,6,72],[0,74,8,71]],[[0,76,6,72,10,69],[0,72,8,69],[0,71,4,74,8,79],[0,76,8,72]]),
 battle3:trk175('Nordwind',96,1,'Em C G D Em Am C D C G Am Bm Em C D Em',[[0,71,6,74,8,76],[0,72,8,69],[0,67,4,72,8,76],[0,74,8,69]],[[0,79,8,76],[0,76,6,72,10,67],[0,69,6,74,10,78],[0,76]]),
 boss:trk175('Der Thron erwacht',96,2,'Cm Ab Bb Gm Cm Fm Ab G Ab Eb Fm Gm Cm Ab Bb Cm',[[0,67,6,72,8,75],[0,72,8,68],[0,72,6,75,10,72],[0,71,8,67]],[[0,79,4,77,8,75],[0,75,8,72],[0,74,6,77,10,74],[0,72]]),
 boss2:trk175('Schwarzer Gipfel',88,2,'Gm Eb F Dm Gm Cm Eb D Eb Bb Cm Dm Gm Eb F Gm',[[0,70,6,74,8,79],[0,75,8,72],[0,70,6,75,10,74],[0,74,8,69]],[[0,79,6,82,8,79],[0,79,8,75],[0,77,6,72,10,69],[0,70]]),
 story:trk175('Erinnerung',72,0,'Am Em F C Am G F C F G Am Em Am F G Am',[[0,72,8,71],[0,71,8,67],[0,69,6,72],[0,67]],[[0,76,8,72],[0,72,8,69],[0,71,8,74],[0,69]])});
function beat175(T,s,t){const bar=Math.floor(s/16)%16,st=s%16,sec=bar>>2,c=T.ch[bar],g=mus.g,sp=mus.spb,rvIn=mrv149(),R=v=>({out:g,rv:v,rvIn}),calm=sec===2,big=T.drum===2,root=c[0]-(c[0]>=56?24:12);
 /* weiche Fläche (Streicher), ein langer Atemzug pro Takt */
 if(st===0){const L=sp*16+.7;c.forEach((m,i)=>[-6,6].forEach(dt=>os149(t,mf(m),L,.017,Object.assign(R(.5),{type:'triangle',lp:800,det:dt,att:.5,rel:.9}))));
  os149(t,mf(root),L,.05,Object.assign(R(.15),{att:.12,rel:.7}))}
 /* Bass: wenige, warme Töne */
 if((calm||!T.drum?[0]:bar%2?[0,6,12]:[0,10]).includes(st))os149(t,mf(root),sp*5,.085,{type:'triangle',lp:300,att:.02,out:g});
 /* tiefe Trommeln, in jedem zweiten Takt etwas anders */
 if(T.drum){const big1=calm?(bar%2?[]:[0]):bar%4===3?[0,6,10,14]:bar%2?[0,10]:[0,6];
  if(big1.includes(st)){const v=(st?.15:.21)*(big?1.2:1);os149(t,big?82:92,.5,v,Object.assign(R(.12),{f2:46,fd:.3,att:.006}));nz149(t,.09,v*.35,{type:'lowpass',f:420,f2:140,att:.006,out:g})}
  if(!calm&&(st===4||st===12)&&bar>1)os149(t,170,.2,.045,Object.assign(R(.25),{f2:112,att:.006}))}
 /* leise tiefe Zupfer als Bewegung, Reihenfolge wechselt pro Takt */
 if(T.drum&&!calm&&st%4===2){const o=[[0,1,2,1],[2,1,0,1],[1,2,0,2]][bar%3];pl149(t,mf(c[o[st>>2]]),sp*4,.022,Object.assign(R(.35),{lp:1100}))}
 /* Melodie (Harfe), im ruhigen Teil stattdessen ein langer Cello-Ton */
 const M=T.mel[bar];if(M)for(let i=0;i<M.length;i+=2)if(M[i]===st){pl149(t,mf(M[i+1]),1.7,.06,Object.assign(R(.6),{lp:1500}));if(big)os149(t,mf(M[i+1]-12),sp*6,.02,Object.assign(R(.5),{type:'triangle',lp:700,att:.08,rel:.3}))}
 if(calm&&(st===0||st===8))os149(t+.02,mf(c[st?2:1]),sp*8.5,.04,Object.assign(R(.6),{type:'triangle',lp:750,att:.25,rel:.5}))}
{const o=beat;beat=function(s,t){const T=mus&&mus.T;if(T&&T.gen)return beat175(T,s,t);return o.apply(this,arguments)}}
/* Einmal fertig rechnen; der Nachhall vom Ende klingt in den Anfang hinein, damit man die Schleife nicht hört */
{const o=mrender152;mrender152=async function(name){const T=TRACKS[name];if(!T||!T.gen)return o.apply(this,arguments);if(MB152.has(name))return MB152.get(name);
 const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OC)return null;const spb=60/T.bpm/4,sr=22050,n=Math.ceil(sr*spb*16*T.bars),tail=sr*3,oc=new OC(1,n+tail,sr),sv=[AC,FX,NB,RV149,MRV149,mus];
 try{AC=oc;FX=oc.createGain();FX.connect(oc.destination);NB=oc.createBuffer(1,sr,sr);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;RV149=null;MRV149=null;
  const g=oc.createGain();g.gain.value=.75;g.connect(oc.destination);mus={g,T,spb,step:0,next:0,dl:oc.createDelay()};
  /* eigener kurzer Mono-Hall: rechnet deutlich schneller als der grosse Stereo-Hall der Menü-Musik */
  const L=Math.floor(sr*2),b=oc.createBuffer(1,L,sr),h=b.getChannelData(0);for(let i=0;i<L;i++)h[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.6);const cv=oc.createConvolver(),cg=oc.createGain();cv.channelCount=1;cv.channelCountMode='explicit';cv.buffer=b;cg.gain.value=.55;cv.connect(cg);cg.connect(g);MRV149={a:oc,m:mus,in:cv};
  for(let st=0;st<16*T.bars;st++)beat(st,st*spb)}
 finally{[AC,FX,NB,RV149,MRV149,mus]=sv}
 const x=(await oc.startRendering()).getChannelData(0);for(let i=0;i<tail;i++)x[i]+=x[n+i];
 const out=AC.createBuffer(1,n,sr);out.getChannelData(0).set(x.subarray(0,n));while(MB152.size>=4)MB152.delete(MB152.keys().next().value);MB152.set(name,out);return out}}
/* Stück wechselt von Kampf zu Kampf, nie mitten im Kampf */
const FAM175={battle:['battle','battle2','battle3'],boss:['boss','boss2']},IX175={battle:Math.floor(Math.random()*3),boss:Math.floor(Math.random()*2)};
{const o=setMusic;setMusic=function(name){const L=FAM175[name];if(L){if(L.includes(curTrack)){if(mus)return;name=curTrack}else name=L[IX175[name]++%L.length]}return o.call(this,name)}}

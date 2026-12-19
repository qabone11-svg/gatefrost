import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const roster=[
 ['Ayo','Frostklinge',0xdaf6ff,0x43edff,0x253b63,0xf1b69a],
 ['Ren','Glutwache',0x241e37,0xff543f,0x622439,0xd99472],
 ['Kael','Sonnenlanze',0xf4bc65,0xffcb48,0x384562,0x99563d],
 ['Noan','Nachtjäger',0x464080,0xc584ff,0x3a2757,0xeec4ac],
 ['Tarek','Jadewolf',0x183444,0x37ffb9,0x166065,0x804633],
 ['Yuna','Kirschblüte',0xff9abd,0xff537c,0x762952,0xffc6ab],
 ['Rei','Eismond',0x8edffa,0x58eaff,0x2d5286,0xe6a387],
 ['Mira','Feuerfalke',0xd64021,0xffad33,0x7d2832,0xa96241],
 ['Sora','Dämmerung',0x211735,0xbd83ff,0x543780,0xf1c5ab],
 ['Elin','Waldgeist',0xffedcb,0x48ffcc,0x17545a,0xc18764]]
const enemies={beast:'Frostwolf',dragon:'Eisdrache',spider:'Kristallspinne',caster:'Nebelhexe',knight:'Todesritter',brute:'Oger',small:'Goblin'}
const ink=0x0c1126,steel=0x748db1,snow=0xe2faff,gold=0xffb957,pi=Math.PI,{sin,cos}=Math
const mat=new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide}),lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.18,.47,.78)*pow(1.-abs(dot(normalize(vViewPosition),normal)),3.)*smoothstep(-.5,.6,normal.y);\n#include <opaque_fragment>')}
function group(p,x=0,y=0,z=0){let o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
const V=(...a)=>new T.Vector3(...a)
function part(p,g,c,x,y,z,bright=false){
 if(g.index){let a=g;g=g.toNonIndexed();a.dispose()}
 g.deleteAttribute('uv');g.computeVertexNormals()
 let col=new T.Color(c),n=g.attributes.position.count,arr=new Float32Array(n*3)
 for(let i=0;i<n;i++)col.toArray(arr,3*i)
 g.setAttribute('color',new T.BufferAttribute(arr,3))
 let o=new T.Mesh(g,bright?lit:mat);p.add(o);o.position.set(x,y,z);return o
}
function oval(p,c,x,y,z,w,h,d,b=false){return part(p,new T.SphereGeometry(1,12,9).scale(w,h,d),c,x,y,z,b)}
function bar(p,c,x,y,z,w,h,d,b=false){return part(p,new T.BoxGeometry(w,h,d),c,x,y,z,b)}
function link(p,c,a,b,r,t=r,d=1,gl=false,k=9){
 let u=V(...a),v=V(...b),m=u.clone().lerp(v,.5),o=part(p,new T.CylinderGeometry(t,r,u.distanceTo(v),k).scale(1,1,d),c,...m,gl)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return o
}
function shard(p,c,a,b,r,d=.65,gl=false){return link(p,c,a,b,r,.001,d,gl,5)}
function batch(p){
 const kids=[...p.children]
 for(let o of kids)if(o.isGroup)batch(o)
 for(let m of [mat,lit]){
 let list=kids.filter(o=>o.material===m);if(list.length<2)continue
 let g=mergeGeometries(list.map(o=>{o.updateMatrix();return o.geometry.applyMatrix4(o.matrix)}))
 list.forEach(o=>{p.remove(o);o.geometry.dispose()});p.add(new T.Mesh(g,m))
 }}
function fighter(p,i){
 const monster=typeof i==='string',og=i==='brute',gob=i==='small',witch=i==='caster',kn=i==='knight',girl=witch||i>=5
 let [, ,hair,a,c,skin]=roster[monster?8:i]
 if(monster){a=witch?0xff54ff:0xff5038;c=kn?0x344264:witch?0x542878:0x593041;skin=gob?0x7fa75b:og?0xad6558:kn?ink:0xc0afee}
 let root=group(p),hip=group(root,0,1),body=group(hip),head=group(body,0,.808,.018),arms=[],legs=[],scarf=group(body,0,.62,-.11)
 let width=og?1.48:kn?1.24:gob?.94:girl?.86:i===2?1.14:1
 body.scale.x=width;head.scale.x=1/width*(og?1.3:gob?1.55:1)
 root.scale.setScalar(og?1.24:gob?.72:kn?1.1:girl?.96:1)
 link(body,ink,[0,-.06,0],[0,.57,0],.17,.24,.68)
 link(body,c,[0,.18,0],[0,.55,0],.155,.283,.67)
 link(body,ink,[0,.48,0],[0,.61,0],.269,.18,.7)
 link(body,skin,[0,.57,0],[0,.76,0],.085,.078)
 oval(body,ink,0,.014,0,.2,.135,.146)
 for(let y of [.045,.116])link(body,y>.1?gold:0x422736,[0,y,0],[0,y+.038,0],.197,.194,.8)
 bar(body,gold,0,.085,.157,.086,.075,.016)
 link(body,c,[0,.026,0],[0,witch?-.9:girl?-.25:-.143,0],.19,witch?.47:.269,.8)
 for(let s of [-1,1]){
 shard(body,c,[s*.148,.08,-.072],[s*.34,-(i===3||witch?.86:.53),-.33],.133)
 link(body,gold,[s*.216,.55,.092],[0,.28,.143],.019,.009)
 link(body,ink,[s*.22,.49,.106],[0,.25,.15],.026,.019)
 }
 bar(body,a,0,.401,.17,.074,.074,.025,true).rotation.z=.785
 oval(body,a,0,.621,0,.213,.077,.192)
 oval(body,c,0,.663,-.012,.205,.05,.18)
 for(let s of [-1,1])shard(scarf,s===1?a:c,[0,0,0],[s*.14,s*.14-.1,-(i===1?1.08:.74)],.082,.4)
 // tapered jaw, eyes, lashes and layered fringe
 oval(head,skin,0,.036,0,.166,.184,.159)
 link(head,skin,[0,-.135,.057],[0,.039,0],.052,.167,.96,false,14)
 shard(head,skin,[0,-.027,.139],[0,-.044,.178],.022)
 bar(head,0x642f39,0,-.084,.131,.055,.007,.008)
 for(let s of [-1,1]){
 oval(head,skin,s*.158,-.012,0,.028,.046,.022)
 if(gob||i===9)shard(head,skin,[s*.141,0,0],[s*.31,.11,-.06],.055)
 let eye=group(head,s*.069,.003,.142);eye.rotation.y=s*.41;eye.rotation.z=s*.19
 oval(eye,ink,0,.006,0,.057,.029,.012)
 oval(eye,snow,0,0,.003,.049,.022,.012,true)
 oval(eye,a,-s*.008,0,.015,.018,.023,.005,true)
 oval(eye,ink,-s*.008,.003,.019,.009,.018,.003)
 oval(eye,0xffffff,-s*.012,.011,.022,.005,.005,.002,true)
 shard(eye,ink,[-s*.045,.032,0],[s*.057,.058,-.007],.012)
 shard(eye,ink,[s*.031,.018,.006],[s*.074,.03,-.009],.012)
 if(girl)link(head,gold,[s*.17,-.04,0],[s*.17,-.121,0],.008,.014)
 if(monster||i===4||i===8)shard(head,monster?gold:ink,[s*.115,.144,0],[s*.218,.38,-.052],.063)
 }
 if(kn){oval(head,c,0,.039,0,.202,.214,.195);for(let s of [-1,1])bar(head,a,s*.071,0,.185,.133,.026,.02,true).rotation.z=s*.2;shard(head,steel,[0,.14,.16],[0,-.18,.192],.062)}
 else{
 oval(head,hair,0,.11,-.046,.201,.177,.196)
 for(let j=0;j<17;j++){
 const t=j*2.4,r=.139+.042*sin(j*23),l=girl?.12:.24
 shard(head,hair,[r*.55*cos(t),.172,r*.55*sin(t)-.045],[r*1.52*cos(t),.13+l*(.48+.52*cos(j*8)),r*1.43*sin(t)-.12],.084)
 }
 for(let j=-4;j<=4;j++){
 let x=j*.044,z=.193-x*x*2.5
 shard(head,hair,[x*.69,.178,z-.064],[x+.034,.013+.056*cos(j*3+1)-.011*Math.abs(j),z],.063,.55)
 }
 for(let s of [-1,1]){
 shard(head,hair,[s*.153,.132,.044],[s*.16,girl?-.27:-.089,.105],.068)
 if(girl||i===3)for(let j=0;j<5;j++)shard(head,hair,[s*.03*j,.13,-.12],[s*.055*j,-.32-.16*sin(j+Number(i===5)),-.27],.089)
 if(i===5||i===7||i===1){oval(head,hair,s*.156,.2,-.12,.09,.1,.098);shard(head,a,[s*.162,.19,-.068],[s*.29,.29,-.22],.038)}
 }
 if(i===6||i===4||i===7)shard(head,hair,[0,.21,-.149],[0,-.38,-.61],.146)
 if(i===3||i===4||gob)oval(head,ink,0,-.088,.073,.134,.086,.101)
 if(witch){oval(head,ink,0,.18,0,.45,.043,.43);shard(head,c,[0,.17,0],[.23,.71,-.19],.238);oval(head,a,0,.23,0,.22,.039,.219)}
 if(og)for(let s of [-1,1])shard(head,snow,[s*.074,-.13,.13],[s*.11,.004,.19],.034)
 }
 for(let s of [-1,1]){
 let arm=group(body,s*.265,.526,0),el=group(arm,0,-.329,0),hand=group(el,0,-.322,0)
 arms.push({arm,el,hand,s})
 link(arm,og||gob||i===7?skin:ink,[0,0,0],[0,-.34,0],.091,.064)
 oval(arm,c,0,0,0,.113,.12,.118)
 if(s===-1||kn||i===2){for(let j=0;j<3;j++)link(arm,j===1?a:kn?steel:c,[0,-j*.051,0],[0,.068-j*.051,0],.142-.008*j,.112,.95)
 shard(arm,kn?steel:c,[0,0,0],[s*.21,.14,0],.094)}
 oval(el,ink,0,0,0,.077,.077,.077)
 link(el,c,[0,0,0],[0,-.313,0],.084,.053)
 for(let y of [-.074,-.255])link(el,y<-.1?a:gold,[0,y,0],[0,y-.031,0],y<-.1?.069:.09)
 oval(hand,ink,0,0,0,.068,.084,.075)
 if(s===-1||i===3||i===5){
 const staff=witch||i===2,axe=og||i===4,L=staff?1.05:axe?.64:gob||i===3||i===5?.49:.86
 link(hand,0x412435,[0,staff?-.84:-.18,0],[0,staff||axe?L:.18,0],.023)
 if(axe||staff){oval(hand,gold,0,L,0,.072,.092,.068);for(let d of [-1,1])shard(hand,axe?steel:a,[0,L,d*.09],[0,L+.24,d*.224],.135,.6);shard(hand,a,[0,L,0],[0,L+.31,0],.074,1,true)}
 else{bar(hand,gold,0,.102,0,.056,.042,.265);shard(hand,steel,[0,.119,0],[0,L,.1],.062,.92);shard(hand,a,[0,.117,.046],[0,L,.106],.029,.7,true)}
 }
 let thigh=group(hip,s*.122,0,0),knee=group(thigh,0,-.47,0),foot=group(knee,0,-.455,0)
 legs.push({thigh,knee,foot,s})
 link(thigh,ink,[0,0,0],[0,-.47,0],.115,.073)
 link(thigh,c,[0,-.217,0],[0,-.25,0],.106)
 oval(knee,ink,0,0,0,.083,.086,.082)
 oval(knee,c,0,-.012,.054,.076,.096,.055)
 link(knee,ink,[0,0,0],[0,-.46,0],.093,.058)
 link(knee,c,[0,-.1,0],[0,-.38,0],.099,.069)
 shard(knee,steel,[0,-.09,.08],[0,-.372,.07],.034)
 link(knee,gold,[0,-.39,0],[0,-.412,0],.074)
 oval(foot,ink,0,-.016,.059,.086,.086,.159)
 bar(foot,c,0,-.068,.051,.153,.035,.253)
 }
 batch(root)
 return {root,a,pose(t,f){
 const {reach:r,wind:w,push:q,hurt:h,guard:b,kick:k,cast:v}=f,bob=sin(t*3)*.012
 hip.position.y=.97+bob-.1*w-.045*b-.06*h+.025*k
 body.rotation.set(.11+.27*q-.42*h+.16*b-.35*k,-.39-.53*w+.99*r+.3*b,.08*w-.14*q)
 head.rotation.set(-.035+.08*sin(t*2)-.13*h,.46+.24*w-.53*r,.03)
 scarf.rotation.x=.18*sin(t*5)+.36*q
 arms.forEach(({arm,el,hand,s})=>{
 const main=s<0,sw=main?r:0,bl=main?w:0
 arm.rotation.set((main?.39:.76)+sw*1.23+bl*1.95+(main?0:-1.13*q)+.38*b-.5*h+.53*v+.045*sin(t*3+s),s*(.16-.33*b),s*(.2+.36*bl+.6*k+.3*h))
 el.rotation.x=(main?1.02:1.34)-.89*sw-.46*bl+.68*b-.74*h-.45*v
 arm.rotation.x*=-1;el.rotation.x*=-1;hand.rotation.x=2.23+1.96*sw+.56*bl+.25*b
 })
 legs.forEach(({thigh,knee,foot,s})=>{
 let step=sin(q*pi)*s;let kick=s>0?k:0,flex=.49+w*.35+.17*b+.19*q+.4*Math.max(0,step)
 thigh.rotation.x=flex/2+s*(.23+.23*q)+.45*step+kick*1.06
 thigh.rotation.z=s*(.166+.13*q)
 knee.rotation.x=-flex+kick*.55
 thigh.rotation.x*=-1;knee.rotation.x*=-1;foot.rotation.x=-thigh.rotation.x-knee.rotation.x-kick*1.23
 })
 }}
}
function creature(p,id){
 if(!['dragon','beast','spider'].includes(id))return fighter(p,id)
 let root=group(p),sp=id==='spider',dr=id==='dragon',body=group(root,0,sp?.57:dr?.87:.69),head=group(body,0,sp?.04:dr?.56:.27,sp?.43:.61),jaw=group(head,0,-.116,.073),wings=[],legs=[],tail=group(body,0,.07,-.51)
 let c=sp?0x4d2666:dr?0x254778:0x576ba2,a=sp?0xff3686:dr?0x39ffff:0xff4455
 oval(body,c,0,0,-.11,.35,.35,.69)
 oval(body,ink,0,-.01,.28,.38,.38,.355)
 oval(head,c,0,0,0,.303,.283,.305)
 if(sp){
 oval(body,c,0,.18,-.46,.53,.47,.57)
 for(let i=-2;i<=2;i++)shard(body,a,[i*.14,.53,-.45],[i*.21,.82,-.7],.062)
 }else{
 link(body,c,[0,0,.23],[0,dr?.56:.28,.6],.33,.227)
 oval(head,c,0,-.051,.249,.177,.124,.24)
 oval(head,ink,0,-.014,.438,.115,.071,.069)
 oval(jaw,ink,0,-.038,.171,.143,.071,.191)
 shard(tail,c,[0,0,0],[0,.29,-.8],.188)
 for(let i=0;i<7;i++)shard(body,dr?a:steel,[0,.29,.33-i*.14],[0,.59-i*.035,.11-i*.14],.092)
 }
 for(let s of [-1,1]){
 for(let j=0;j<(sp?3:1);j++)oval(head,a,s*(.118+j*.061),.044+j*.06,.264-j*.053,.072-j*.013,.036,.027,true).rotation.z=s*.39
 if(sp)shard(head,snow,[s*.115,-.116,.2],[s*.07,-.38,.36],.071)
 else{
 shard(head,dr?snow:c,[s*.149,.172,0],[s*.255,.479,dr?-.38:-.08],.126)
 for(let j=0;j<5;j++)shard(head,dr?steel:snow,[s*.2,.105-j*.07,.04],[s*.405,.23-j*.129,-.257],.114)
 for(let j=0;j<4;j++)shard(head,snow,[s*.122,-.112,.359-j*.048],[s*.122,-.21,.36-j*.048],.028)
 }
 if(dr){
 let wing=group(body,s*.16,.19,.11);wings.push({wing,s})
 link(wing,ink,[0,0,0],[s*.52,1.18,-.24],.087,.047)
 for(let j=0;j<5;j++){
 let u=[s*.52,1.18,-.24],v=[s*(1.13-j*.17),1.08-j*.29,-1.23+j*.145],w=[s*.22,.05,-.12]
 let g=new T.BufferGeometry().setFromPoints([V(...u),V(...v),V(...w)])
 part(wing,g,j%2?c:0x316fb1,0,0,0)
 link(wing,steel,u,v,.036,.009);shard(wing,a,v,[v[0],v[1]-.14,v[2]-.08],.032)
 }}
 for(let j=0;j<(sp?4:2);j++){
 const l=group(body,s*.211,0,sp?.37-j*.22:.38-j*.81),y=-body.position.y
 legs.push({l,s,j})
 let m=sp?[s*(.69+.14*sin(j)),.55,.44-j*.31]:[s*.13,-.32,j?-.17:.116],end=sp?[s*1.04,y,.68-j*.47]:[s*.14,y+.086,0]
 link(l,c,[0,0,0],m,sp?.079:.164,.084);link(l,ink,m,end,.093,sp?.004:.07)
 oval(l,c,...m,.104,.106,.107)
 shard(l,sp?a:steel,m,[m[0]+s*.133,m[1]+.172,m[2]-.08],.053)
 if(!sp){oval(l,c,...end,.121,.085,.173);for(let k=-1;k<=1;k++)shard(l,snow,[end[0]+k*.069,y+.09,.083],[end[0]+k*.069,y+.012,.221],.04)}
 }}
 batch(root)
 return {root,a,pose(t,{wind:w,reach:r,push:q,hurt:h}){body.rotation.x=.039*sin(t*3)+.19*r-.29*w-.27*h
 head.rotation.x=-.14*w+.15*r-.23*h;head.position.z=(sp?.43:.61)+r*.16;jaw.rotation.x=.19+.1*sin(t*3)+.56*w
 tail.rotation.y=.47*sin(t*4);wings.forEach(({wing,s})=>wing.rotation.z=s*(.25*sin(t*4)-.4*r))
 legs.forEach(({l,s,j})=>l.rotation.x=(sp?.077:.023)*sin(t*4+j*2+s)+q*.55*sin(t*18+j*3+s))}}
}
function stage(scene){
 scene.fog=new T.FogExp2(0x5276aa,.046)
 scene.add(new T.HemisphereLight(0xe1ecff,0x9886bf,1.55))
 let sun=new T.DirectionalLight(0xffecd9,2.03);sun.position.set(4,7,4);scene.add(sun)
 let decor=group(scene),seed=739,rand=()=> (seed=seed*16807%2147483647)/2147483647
 let sky=new T.Mesh(new T.SphereGeometry(64,42,30),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 dir;void main(){vec3 v=normalize(dir);float h=smoothstep(-.18,.33,v.y);vec3 c=mix(vec3(.53,.36,.6),vec3(.015,.039,.174),h);float d=length(v-normalize(vec3(.0,.021,-1.)));c+=vec3(.25,.56,.76)*exp(-d*10.)+vec3(.8,.88,1.)*(1.-smoothstep(.081,.082,d));gl_FragColor=vec4(c,1.);}`}))
 scene.add(sky)
 for(let i=0;i<57;i++){
 let x=rand()*58-29,z=-9-rand()*17,h=1+rand()*Math.min(6,Math.abs(x)*.65)
 shard(decor,0x293a66,[x,-2,z],[x+1,h-2,z],3.8)
 shard(decor,0x97bde2,[x+.7,h*.69-2,z],[x+1,h-1.98,z],1.22)
 }
 for(let i=0;i<83;i++){
 let x=rand()*38-19,z=-3-rand()*9,h=.61+rand()*Math.min(4,Math.abs(x))
 for(let j=0;j<4;j++)shard(decor,0x112348,[x,j*h*.18-.25,z],[x,j*h*.18+h*.52,z],h*(.24-j*.036),1)
 }
 bar(decor,0x1c2c4b,0,-.24,0,55,.20,55)
 for(let x=-9;x<=9;x++)for(let z=-5;z<12;z++)bar(decor,rand()<.5?0x243355:0x273858,x*1.21,-.066,z*.71,1.199,.12,.701)
 for(let s of [-1,1]){
 for(let i=0;i<6;i++){let x=s*(2.15+i*1.9)
 bar(decor,ink,x,.64,-3,.159,1.28,.16)
 bar(decor,0xff9941,x,1.2,-3,.26,.416,.27,true)
 bar(decor,ink,x,1.43,-3,.46,.085,.46)
 shard(decor,snow,[x,1.46,-3],[x,1.67,-3],.352,1)}
 let x=s*2.38
 link(decor,0x821b37,[x,0,-6],[x*.89,5,-6],.223,.17)
 for(let y of [.31,3.44,4.29])bar(decor,ink,x*(1-y*.021),y,-6,.49,.151,.49)
 }
 for(let y of [.46,.79])bar(decor,0x6f223a,0,y,-3,27,.102,.101)
 for(let y of [3.54,4.41,4.66])bar(decor,y>4.5?ink:0x8e263b,0,y,-6,y>4?6.96:5.71,.209,.36)
 for(let r of [2.28,2.34,2.89])part(decor,new T.RingGeometry(r,r+.017,96),0x5896bc,0,.002,0,true).rotation.x=-pi/2
 for(let j=0;j<48;j++)bar(decor,0x70aacd,2.6*cos(j*pi/24),.004,2.6*sin(j*pi/24),j%4?.109:.406,.005,.022,true).rotation.y=-j*pi/24
 batch(decor)
 let pts=new Float32Array(390*3)
 for(let j=0;j<pts.length;j+=3){pts[j]=rand()*16-8;pts[j+1]=rand()*7;pts[j+2]=rand()*10-8}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pts,3));let flakes=new T.Points(geo,new T.PointsMaterial({size:.023,transparent:true,opacity:.8}));scene.add(flakes)
 return dt=>{for(let j=1;j<pts.length;j+=3)pts[j]=(pts[j]+7-dt*(.4+j%7*.07))%7;geo.attributes.position.needsUpdate=true}
}
const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)}
const pulse=(x,a,b,c,d)=>smooth((x-a)/(b-a))*(1-smooth((x-c)/(d-c)))
let renderer,stop=()=>{}
function mount(host,hero,foe,lab=false){
 stop()
 let R=renderer??=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.05,100),snowfall=stage(scene)
 let canvas=R.domElement;canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;z-index:1'
 host.append(canvas)
 const actors=[fighter(scene,hero),creature(scene,foe)]
 const shades=actors.map(()=>{let o=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x090d21,transparent:true,opacity:.67}));o.rotation.x=-pi/2;o.scale.set(.68,.32,1);scene.add(o);return o})
 let orb=new T.Mesh(new T.IcosahedronGeometry(.15,1),new T.MeshBasicMaterial({color:0x88ffff}));scene.add(orb)
 let sparks=[],ring=new T.Mesh(new T.RingGeometry(.91,1,40),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide}))
 scene.add(ring)
 for(let i=0;i<19;i++){let o=new T.Mesh(new T.OctahedronGeometry(1),ring.material);scene.add(o);sparks.push(o)}
 let frame,last=performance.now(),begin=last,at=-5000,mode='',side=0,contact=400,az=0,close=false,held=false,prev,quality=Math.min(devicePixelRatio,1.65),avg=16,n=0
 function resize(){let w=host.clientWidth||1,h=host.clientHeight||1;camera.aspect=w/h;camera.updateProjectionMatrix();R.setPixelRatio(Math.min(quality,Math.sqrt(1900000/(w*h))));R.setSize(w,h,false)}
 const obs=new ResizeObserver(resize);obs.observe(host);resize()
 if(lab){canvas.onpointerdown=e=>{prev=e.clientX;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(prev!=null){az-=(e.clientX-prev)*.009;prev=e.clientX}};canvas.onpointerup=canvas.onpointercancel=()=>prev=null}
 let dead=false
 stop=()=>{if(dead)return;dead=true;obs.disconnect();cancelAnimationFrame(frame);scene.traverse(o=>{o.geometry?.dispose();if(o.material&&o.material!==mat&&o.material!==lit)o.material.dispose()});canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=null;canvas.remove();host.classList.remove('gf3')}
 function render(now){
 if(!host.isConnected||host.closest('[hidden]')){stop();return}
 let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now
 if(++n>15){avg=avg*.926+dt*74;if(n%45===0&&avg>23&&quality>.82){quality=Math.max(.8,quality*.8);resize()}}
 let t=now*.001,u=(now-at-contact)/1000,phase=u<0?u*400/contact:u,inv=side?-1:1
 const block=mode==='def',cast=mode==='cast',active=!!mode&&!block,hit=active&&!held?pulse(u,-.016,.03,.063,.32):0
 const q=active?pulse(phase,-.286,-.018,.085,.407):0,w=active?pulse(phase,-.4,-.254,-.196,-.043):0,r=active?pulse(phase,-.162,-.006,.055,.251):0
 const gap=foe==='dragon'||foe==='beast'||foe==='spider'?1.53:1.37
 const intro=1-smooth((now-begin)/680)
 actors.forEach((o,j)=>{
 let dir=j?-1:1,go=j===side,guard=block&&go?pulse(u,-.38,-.17,.14,.42):held&&!go?pulse(phase,-.34,-.15,.16,.34):0
 let push=go&&!cast?q:0,k=mode==='kick'&&go?r:0
 o.root.position.set(-dir*(gap+intro*.65-push*(gap*2-(k?1.05:1.33))+(go?w*.12:hit*.18)),0,0)
 o.root.rotation.y=dir*(1.12+.36*push-.15*w*(go?1:0))
 o.pose(t+j,{reach:go&&!k?r:0,push,wind:go?w:0,hurt:go?0:hit,guard,kick:k,cast:cast&&go?q:0})
 shades[j].position.set(o.root.position.x,.013,0)
 })
 const f=Math.max(0,u/.29),fx=active&&u>=0&&f<1
 ring.material.color.set(held?0x99bcff:actors[side].a);ring.material.opacity=1-smooth(f)
 let x=inv*(gap-.35),y=foe==='spider'&&side===0?.7:1.22
 orb.visible=cast&&phase>-.26&&phase<0;orb.position.set(inv*(gap-.34)*(2*smooth((phase+.23)/.23)-1),y,.27);orb.material.color.set(actors[side].a)
 ring.visible=fx;ring.position.set(x,y,.29);ring.scale.setScalar(.14+f*.73)
 sparks.forEach((o,i)=>{o.visible=fx;if(!fx)return;let a=i*2.399,l=(.12+f*(.53+i%5*.18));o.position.set(x+l*cos(a),y+l*sin(a)-f*f*.21,.35);o.rotation.z=a;o.scale.set(.22*(1-f),.022,.022)})
 let dist=Math.max(6.22,10.1/camera.aspect)*(1-.067*q),angle=az+.047*sin(t*.59)+.08*inv*q
 let cx=close?actors[0].root.position.x:inv*q*.44,cy=close?1.56:1.13
 if(close){dist=Math.max(3.04,2.52/camera.aspect);angle=az+1.13}
 camera.position.set(cx+dist*sin(angle),cy+dist*(close?.021:.101)+hit*.065*sin(u*153),dist*cos(angle))
 camera.lookAt(cx,cy,0);snowfall(dt);R.render(scene,camera);frame=requestAnimationFrame(render)
 }
 render(begin);host.classList.add('gf3')
 return {act(m,j=0,ms=400,def=false){mode=m;side=j;at=performance.now();contact=ms;held=def;close=false;az=0},view(){close=!close;az=0;return close}}
}
let current,combo=0
const choice=()=>{try{return Math.max(0,Math.min(9,parseInt(localStorage.getItem('gf3hero'))||0))}catch{return 0}}
let arg=new URLSearchParams(location.search).get('figur')
if(arg&&/^[0-9]$/.test(arg))try{localStorage.setItem('gf3hero',arg);localStorage.gfFlat='0';history.replaceState(null,'',location.pathname)}catch{}
window.frost={choice,begin(host,id){try{current=mount(host,choice(),id)}catch(e){stop();console.warn(e);current=null}},act(m,...args){current?.act(m==='atk'?['blade','kick','blade'][combo++%3]:m,...args)}}
const $=id=>document.getElementById(id)
if($('stage')){
 let h=choice(),e='dragon',timer,lock=0,hp=[100,100]
 const enemy=$('enemy')
 for(let [k,v] of Object.entries(enemies))enemy.add(new Option(v,k))
 for(let [k,v] of roster.entries())enemy.add(new Option(v[0],'p'+k))
 enemy.value=e
 function draw(){
 clearTimeout(timer);lock=0;hp=[100,100];bars()
 $('roster').innerHTML=roster.map(([name,job,hair,a],i)=>'<button style="--a:#'+a.toString(16).padStart(6,'0')+'" aria-pressed="'+(h===i)+'"><small>0'+(i+1+'').slice(-2)+'</small>'+name+'</button>').join('').replace('010<','10<')
 Array.from($('roster').children).forEach((b,i)=>b.onclick=()=>{h=i;draw()})
 $('name').textContent=roster[h][0];$('role').textContent=roster[h][1]
 $('note').textContent='Ziehen zum Drehen';$('view').textContent='Nahansicht'
 try{localStorage.setItem('gf3hero',h)}catch{}
 try{current=mount($('stage'),h,e,true)}catch(err){console.error(err);$('note').textContent='WebGL 2 fehlt. Öffne das Hauptspiel in 2D.'}
 }
 function bars(){for(let i of [0,1])$('hp'+i).style.width=hp[i]+'%'}
 function action(m){
 if(!current||performance.now()<lock)return
 if(!hp[0]||!hp[1]){draw();return}
 $('view').textContent='Nahansicht'
 let def=m==='def',d=def?0:m==='cast'?24:m==='kick'?19:16
 current.act(m);lock=performance.now()+1680
 $('note').textContent=def?'Deckung':m==='cast'?'Frostimpuls':m==='kick'?'Frontkick':'Klingenhieb'
 timer=setTimeout(()=>{hp[1]=Math.max(0,hp[1]-d);bars()
 if(!hp[1]){$('note').textContent='Sieg · Taste für neue Runde';lock=0;return}
 timer=setTimeout(()=>{current.act(e==='dragon'||e==='caster'?'cast':'blade',1,400,def)
 timer=setTimeout(()=>{hp[0]=Math.max(0,hp[0]-(def?0:14));bars();$('note').textContent=hp[0]?(def?'Geblockt':'Konter  −14'):'Niederlage · Taste für neue Runde'},400)},435)},400)
 }
 enemy.onchange=()=>{e=enemy.value.startsWith('p')?+enemy.value.slice(1):enemy.value;draw()}
 $('view').onclick=()=>{if(current&&performance.now()>lock)$('view').textContent=current.view()?'Totalansicht':'Nahansicht'}
 $('reset').onclick=draw
 document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>action(b.dataset.m))
 window.onkeydown=ev=>{if(!ev.repeat&&'1234'.includes(ev.key))action(['blade','kick','cast','def'][+ev.key-1])}
 $('play').onclick=()=>{$('play').href='Gatefrost7.html?figur='+h}
 draw()
}

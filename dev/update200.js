
/* ===== Update 220: 5 Ursprungs-Skills für den Owner – ersetzen alle seine alten Skills (nur Absolute Sovereignty bleibt) =====
   Effekte kommen aus einem eigenen WebGL-Shader (Feuer, Rauch, Plasma, Blitz, schwarzes Loch pro Pixel gerechnet) auf der Ebene #gl220 unter #v148.
   Ohne WebGL laufen nur die Zusatz-Effekte auf #v148. Server fürs Live-Duell: update224.sql. */
const GL220={cv:null,gl:null,pr:{},bad:false,id:0,w:0,h:0};
const VS220='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
/* p: Abstand zum Gegner in Körpergrössen (x weg vom Angreifer, y nach oben), h: Angreifer, gy: Boden, s: Zeit, te: Treffer.
   Ausgabe: col = Licht (wird addiert), al = Deckkraft (Rauch, Schwarz) */
const FS220=`precision highp float;uniform vec2 R,P,H;uniform float U,D,G,S,E,V;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return v;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 bb(float t){t=clamp(t,0.,1.4);return vec3(ss(0.,.45,t)*1.25,pow(max(t,0.),1.9)*.95,pow(max(t,0.),4.6)*.75);}
vec3 bl(float t){t=clamp(t,0.,1.4);return vec3(pow(t,3.2)*.85+.16*t,pow(t,1.9)*.85,ss(0.,.42,t)*1.3);}
/* Explosion: aufquellende Glut, die zu Rauch abkühlt */
void boom(vec2 p,float t,float sz,float cold,float gr,inout vec3 col,inout float al){if(t<=0.)return;float r0=sz*(1.-exp(-7.*t)),r=length(p*vec2(1.,1.12));if(r>r0*1.7)return;vec2 q=p/(r0+.05);
 float w=fb(q*2.2+vec2(3.1,-t*1.3)),n=fb(q*3.4+w*1.7+vec2(0.,-t*2.2)),n2=fb(q*3.4+w*1.7+vec2(.16,-t*2.2+.2));
 float d=ss(.0,.42,n*1.35+.42-r/(r0+.02)*.95);float heat=cold>1.5?0.:(n*1.6+.5-r/r0*.8)*exp(-t*4.)*1.55;float li=clamp((n-n2)*3.2+.55,.12,1.);
 float fade=1.-ss(.45,1.05,t);vec3 sm=mix(vec3(.05,.045,.05),vec3(.34,.31,.31),li)*mix(1.,.8,cold);sm*=cold>1.5?1.9:1.;float hot=ss(.3,.85,heat);
 vec3 f=(cold>.5?bl(heat):bb(heat))*(.25+1.5*hot);float k=d*fade*ss(gr-.14,gr+.12+.12*n,q.y*(r0+.05));col=mix(col,sm*(1.-hot),k)+f*k;al=mix(al,1.-hot*.75,k);}
/* einzelne runde Funken statt Rauschen */
float spk(vec2 p,float th){vec2 i=floor(p),f=fract(p);float v=hs(i);vec2 o=vec2(hs(i+3.1),hs(i+7.7))*.6+.2;float d=length((f-o)*vec2(1.,1.));return step(th,v)*(exp(-d*d*160.)+exp(-d*15.)*.3)*(.4+.6*hs(i+1.3));}
/* Druckwelle am Boden */
vec3 wave(vec2 p,float t,float gy,vec3 c,float sp){if(t<=0.)return vec3(0.);vec2 q=vec2(p.x,(p.y-gy)*4.2);float r=length(q),r0=sp*(1.-exp(-3.4*t));float n=fb(vec2(atan(q.y,q.x)*3.,r*1.5-t*3.));return c*exp(-abs(r-r0)*(9.-5.*t))*(.35+n*1.3)*exp(-t*3.6)*1.5;}
float bolt(vec2 p,float x0,float y0,float y1,float sd,float w){if(p.y<y0||p.y>y1)return 0.;float k=(p.y-y0)/(y1-y0),x=x0+(fb(vec2(p.y*1.1+sd*17.,sd))-.47)*1.7*sin(k*3.14*.9+.16)+(ns(vec2(p.y*7.,sd*9.))-.5)*.2+(ns(vec2(p.y*21.,sd*5.))-.5)*.07;float d=abs(p.x-x);return w/(d+.004)*.018+exp(-d*5.)*.22*w;}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),p=vec2((px.x-P.x)*D,P.y-px.y)/U,h=vec2((H.x-P.x)*D,P.y-H.y)/U;float gy=(P.y-G)/U,top=P.y/U,s=S,t=s-E;vec3 col=vec3(0.);float al=0.;
#if K==0 /* Ereignishorizont */
 vec2 c=vec2(0.,.35);vec2 q=p-c;float g=ss(.02,.3,s),cl=ss(-.12,.0,t),rs=.5*g*(1.-cl)+.001,r=length(q);float dk=ss(0.,.2,s)*(1.-ss(.0,.35,t));
 al=dk*(.55+.35*exp(-r*.55));q=rt(-.16)*q;
 float b=1.+.55*rs*rs/(r*r+.05);vec2 e=vec2(q.x,q.y/.2);float re=length(e)/(rs*2.+.001),an=atan(e.y,e.x);
 float sw=fb(vec2(an*1.6-s*9./(re+.25),re*3.4-s*2.))*.6+fb(vec2(an*5.-s*15./(re+.3),re*9.))*.6;
 float disk=ss(.62,.82,re)*(1.-ss(1.25,2.3,re))*g*(1.-cl);float dop=1.+.75*sin(clamp(q.x/(rs*3.+.01),-1.5,1.5));
 vec3 dc=bb(sw*1.25*dop*(1.35-re*.28))*2.1;
 float rr=r/(rs+.0001),halo=exp(-pow((rr-1.32)*5.2,2.))*(.65+.8*fb(vec2(atan(q.y,q.x)*2.4-s*7.,rr*5.)))+exp(-pow((rr-1.08)*26.,2.))*1.1;
 col+=bb(.92*dop)*halo*1.15*g*(1.-cl);float ho=1.-ss(.96,1.02,rr);col*=1.-ho;al=mix(al,1.,ho*g*(1.-cl));
 float fr=(q.y<0.||rr>1.)?1.:0.;col=mix(col,vec3(0.),disk*fr*.35)+dc*disk*fr;
 float ray=ns(vec2(atan(p.y-c.y,p.x-c.x)*26.,r*1.4+s*13.));col+=vec3(.75,.55,.38)*pow(ray,9.)*ss(4.6,1.,r)*ss(rs*1.5,rs*2.6,r)*g*(1.-cl)*1.5;
 if(t>-.02){float tt=max(t,0.);float je=exp(-abs(p.x)*(3.2+9.*tt))*exp(-tt*4.6)*(.65+.8*fb(vec2(p.x*5.,p.y*1.4-sign(q.y)*s*16.)));col+=vec3(.55,.75,1.25)*je*2.6;float r1=9.*(1.-exp(-3.*tt));float rn=fb(vec2(atan(p.y-c.y,p.x-c.x)*4.,r*2.-s*5.));col+=mix(vec3(.4,.65,1.3),vec3(1.3,.75,.35),rn)*exp(-abs(length(p-c)-r1)*(5.-3.*min(tt*2.,1.)))*rn*2.2*exp(-tt*3.8);col+=vec3(1.1,1.05,1.)*exp(-r*(.7+tt*7.))*exp(-tt*10.)*1.7;float ar=pow(fb(vec2(atan(p.y-c.y,p.x-c.x)*7.,r*.9-s*6.)),3.5);col+=vec3(.5,.7,1.4)*ar*exp(-abs(r-r1*.55)*.9)*exp(-tt*4.)*7.;col+=wave(p,tt,gy,vec3(.55,.75,1.4),7.);boom(p-vec2(0.,gy+.1),tt-.03,1.15,2.,-.1,col,al);}
#elif K==1 /* Herz der Sonne */
 float k=ss(.05,E,s);k=k*k;vec2 c=vec2(.5*(1.-k)*-1.,mix(top+1.2,.1,k));float rad=1.02+.04*V;vec2 q=p-c;float r=length(q)/rad;
 if(t<.03){float on=1.-ss(-.0,.03,t);if(r<1.){float z=sqrt(1.-r*r);vec2 uv=q/rad/(1.+z)*2.;float n=fb(uv*3.+vec2(s*.9,s*2.4)),m=fb(uv*7.+n*2.6-s*2.);float hot=.62+.75*m*n*1.9-.1*(1.-z);col=bb(hot)*(1.25+.5*z);col+=vec3(1.3,.5,.1)*pow(1.-z,2.)*.9;al=1.;}
  float a=atan(q.y,q.x),co=fb(vec2(a*2.6,r*1.5-s*4.5))*fb(vec2(a*6.,r*3.-s*7.))*2.4;col+=vec3(1.35,.52,.13)*exp(-(max(r,1.)-1.)*(2.4-co*1.4))*(r>1.?1.:0.)*(.55+co*.9);
  /* Schweif */float tl=ss(.55,0.,abs(q.x-(.0-.12*q.y))/rad)*ss(0.,.8,q.y)*exp(-q.y*.35);col+=bb(tl*(.45+.8*fb(vec2(q.x*3.,q.y*1.6+s*11.))))*tl*1.3;
  float gl=exp(-abs(p.x-c.x)*.5)*exp(-abs(p.y-gy)*1.6)*k;col+=vec3(1.2,.5,.15)*gl*.85;col*=on;al*=on;al=max(al,ss(0.,.15,s)*.35*on);}
 if(t>0.){boom(p-vec2(0.,.25+t*.9),t,2.35+.16*V,0.,gy-.25-t*.9,col,al);boom(p-vec2(-1.3,gy+.25),t-.05,1.05,0.,-.25,col,al);boom(p-vec2(1.45,gy+.3),t-.08,1.2,0.,-.3,col,al);col+=wave(p,t,gy,vec3(1.4,.65,.22),6.5);col+=vec3(1.4,1.15,.85)*exp(-length(p)*(.35+t*5.))*exp(-t*11.)*1.7;
  float em=spk(p*3.2+vec2(sin(s*3.+p.y)*.4,-s*7.),.62)+spk(p*5.+vec2(sin(s*4.+p.y*2.)*.3+3.,-s*10.),.7);col+=vec3(1.6,.65,.18)*em*exp(-t*1.6)*ss(4.2,1.,length(p))*1.7;}
#elif K==2 /* Himmelszorn */
 float g=ss(0.,.16,s)*(1.-ss(.3,.75,t));float cy=(p.y-top)/(top-gy);float n=fb(vec2(p.x*.42+s*.5,p.y*.75-s*.12)),n2=fb(vec2(p.x*.9-s*.4,p.y*1.3)+n*1.6);float d=ss(.0,.5,n2*.95+cy*1.35+.28)*g;
 float fl=0.,lb=0.;for(int i=0;i<6;i++){float fi=float(i),ts=i<5?.1+fi*(E-.12)/5.:E,dt=s-ts;if(dt<0.||dt>.3)continue;float sd=fi*3.7+floor(dt*30.)*.013,big=i==5?1.:0.,x=i==5?0.:(hs(vec2(fi,2.))-.5)*2.6,fk=(dt<.05?1.:.55+.45*sin(dt*90.))*exp(-dt*(9.-3.*big));
  lb+=bolt(p,x,gy,top,sd,1.+2.6*big)*fk;if(i==5){lb+=bolt(p,x+.9,gy+.6,top,sd+4.,.8)*fk+bolt(p,x-1.1,gy+.3,top,sd+8.,.8)*fk;}
  float hy=mix(top,gy,.35+.3*hs(vec2(fi,7.)));vec2 pb=rt(.75*(hs(vec2(fi,4.))>.5?1.:-1.))*(p-vec2(x,hy));lb+=bolt(pb,0.,-1.6,0.,sd+1.,.45)*fk;fl+=fk*(.55+big*1.3)*exp(-abs(p.x-x)*(.42-.2*big));}
 vec3 cc=mix(vec3(.035,.045,.075),vec3(.21,.23,.31),clamp(n2*1.35-.25,0.,1.))+vec3(.5,.62,1.)*fl*n2*1.2;col=cc*d;al=d*.96;al=max(al,g*.42);
 col+=vec3(.62,.78,1.35)*lb+vec3(1.)*ss(1.2,3.,lb)*1.2;col+=vec3(.4,.55,1.1)*fl*exp(-abs(p.y-gy)*2.4)*.55;
 float rn=pow(ns(vec2(p.x*34.+p.y*5.,p.y*1.6+s*38.)),13.);col+=vec3(.5,.6,.8)*rn*g*.8;
 if(t>0.){boom(p-vec2(0.,gy+.2),t-.02,1.7,2.,-.2,col,al);for(int i=0;i<4;i++){float fi=float(i),sd=floor(s*26.)*.37+fi*5.;vec2 z=rt((fi<2.?1.35:-1.35)+(fi-1.5)*.12)*(p-vec2(0.,gy+.12));col+=vec3(.6,.78,1.4)*bolt(z,0.,0.,2.2+fi*.4,sd,.5)*exp(-t*4.)*step(.35,hs(vec2(sd,fi)));}col+=wave(p,t,gy,vec3(.5,.75,1.5),6.);col+=vec3(.9,1.,1.4)*exp(-length(p)*(.3+t*7.))*exp(-t*12.)*1.7;}
#elif K==3 /* Weltenriss */
 vec2 q=rt(-.42)*p;float L=7.5,pr=ss(.2,.26,s),op=t<0.?0.:(1.-exp(-t*15.))*(1.-ss(.3,.62,t));al=ss(.02,.16,s)*(1.-ss(.05,.5,t))*.5;
 float lx=mix(-L,L,pr);float ln=exp(-abs(q.y)*150.)*step(q.x,lx)*step(.2,s)*(1.-ss(0.,.12,t));col+=vec3(1.1,1.15,1.4)*ln*2.;col+=vec3(.7,.8,1.5)*exp(-length((q-vec2(lx,0.))*vec2(1.,3.))*4.)*(s>.2&&s<.3?1.5:0.);
 if(op>0.){float ed=(fb(vec2(q.x*2.1,s*1.1))-.5)*.42+(ns(vec2(q.x*9.,s*4.))-.5)*.11,w=(.92+.07*V)*op*max(0.,1.-pow(abs(q.x)/5.2,1.6)),d=abs(q.y+ed*op)-w;
  float in1=1.-ss(-.03,.0,d);if(in1>0.){vec2 z=q*.55+vec2(s*.5,0.);float a=fb(z*1.5+fb(z*2.2)*1.5),b=fb(z*2.6-a*2.+4.);vec3 nb=mix(vec3(.02,.01,.07),vec3(.42,.08,.72),ss(.3,.75,a))+vec3(.05,.42,.85)*pow(b,2.4)*1.9+vec3(1.2,.45,.3)*pow(a*b,3.)*9.;vec2 si=floor(q*17.+vec2(s*4.,0.)),sf=fract(q*17.+vec2(s*4.,0.))-.5;float st=hs(si);nb+=vec3(1.)*step(.955,st)*exp(-dot(sf,sf)*42.)*(.5+.5*sin(s*22.+st*90.))*2.2;nb*=.75+.5*ss(-w,0.,d);col=mix(col,nb,in1);al=mix(al,1.,in1);}
  float rim=exp(-abs(d)*20.),rg=exp(-max(d,0.)*3.4);float fn=fb(vec2(q.x*4.,q.y*3.-sign(q.y)*s*8.));col+=(vec3(.75,.55,1.6)*rim*1.7+vec3(.45,.2,1.1)*rg*fn*1.25*(d>0.?1.:0.)+vec3(1.)*exp(-abs(d)*70.))*op;
  float sk=pow(ns(vec2(q.x*11.,q.y*1.5*sign(q.y)+s*15.)),11.);col+=vec3(.8,.7,1.4)*sk*ss(2.6,.1,d)*(d>0.?1.:0.)*op*2.4;}
 if(t>0.){col+=vec3(1.1,1.1,1.4)*exp(-abs(q.y)*(1.+t*26.))*exp(-t*11.)*1.8;col+=wave(p,t,gy,vec3(.7,.5,1.4),6.);float te2=t-.5;if(te2>0.)col+=vec3(.9,.8,1.5)*exp(-abs(q.y)*24.)*exp(-abs(q.x)*(.3+te2*20.))*exp(-te2*8.)*2.;}
#elif K==5 /* Urknall-Faust (Dijari 06): Glut ballt sich um die Faust, dann schiebt der Schlag eine Wand aus Druck und Feuer vor sich her */
 vec2 f=p-vec2(mix(h.x+.3,-.32,ss(E-.2,E-.12,s)),mix(h.y+.1,.05,ss(E-.2,E-.12,s)));float ch=ss(.04,.3,s)*(1.-ss(0.,.05,t)),r=length(f),a=atan(f.y,f.x);al=ss(0.,.15,s)*(1.-ss(0.,.35,t))*.5;
 float sw=fb(vec2(a*1.9+r*5.-s*16.,r*3.+s*7.));float pl=exp(-r*(4.6-1.6*ch))*(.5+1.5*sw)*ch;col+=mix(vec3(1.5,.16,.3),vec3(1.5,1.,.5),ss(.35,1.,pl))*pl*2.1+vec3(1.)*exp(-r*13.)*ch*1.4;
 float inr=pow(ns(vec2(a*13.,r*2.4+s*15.)),7.);col+=vec3(1.4,.4,.35)*inr*ss(2.6,.5,r)*ss(.2,.6,r)*ch*2.;
 if(t>-.02){float tt=max(t,0.),fr=8.5*(1.-exp(-5.*tt)),x=p.x+.35,y=p.y-.02,w=.32+.62*x,v=y/max(w,.05);
  /* Druckfront */float sh=x-fr+abs(v)*abs(v)*(.55+fr*.1);float fn=fb(vec2(v*3.,x*1.4-s*9.));float wal=exp(-abs(sh)*(6.-3.*min(tt*3.,1.)))*ss(1.35,.75,abs(v))*exp(-tt*2.6);col+=mix(vec3(1.5,.3,.35),vec3(1.5,1.1,.75),fn)*wal*(.5+1.5*fn)*1.9;
  /* Strahlen im Kegel */if(x>0.&&sh<0.){float rs=pow(ns(vec2(v*11.,x*.5-s*7.)),3.);col+=vec3(1.5,.42,.3)*rs*ss(1.1,.3,abs(v))*exp(-tt*5.)*2.6;float d=fb(vec2(x*1.1-s*8.,v*2.2+s));float ht=clamp((d*1.7-.28)*(1.3-abs(v))*exp(-tt*2.3)*(1.2-.05*x),0.,1.3),md=ss(.12,.42,d*(1.25-abs(v)*.7))*ss(.0,.5,x)*exp(-max(tt-.3,0.)*3.)*ss(gy-.1,gy+.15,p.y);vec3 smk=mix(vec3(.05,.04,.045),vec3(.27,.23,.23),d);float hot=ss(.22,.75,ht);col=mix(col,smk*(1.-hot),md*.85)+bb(ht)*md*(.2+1.4*hot);al=mix(al,(1.-hot*.7),md*.85);}
  /* Stosswellen-Ringe quer zur Schlagrichtung */for(int i=0;i<3;i++){float fi=float(i),x0=.5+fi*1.35,ti=tt-fi*.05;if(ti<=0.)continue;vec2 e=vec2((p.x-x0)*3.6,y);float R0=(.5+fi*.35)+2.3*(1.-exp(-6.*ti));col+=vec3(1.3,.95,.9)*exp(-abs(length(e)-R0)*11.)*exp(-ti*6.5)*1.1;}
  col+=wave(p,tt,gy,vec3(1.4,.45,.3),7.);col+=vec3(1.5,1.1,.95)*exp(-length(p)*(.4+tt*8.))*exp(-tt*12.)*1.7;float em=spk(p*vec2(2.8,3.6)+vec2(-s*12.,-s*1.5),.6)+spk(p*vec2(4.4,5.)+vec2(-s*17.,3.),.68);col+=vec3(1.6,.6,.25)*em*exp(-tt*2.2)*ss(-.6,.6,p.x)*ss(2.6,.4,abs(y))*1.7;}
#elif K==6 /* Weltenende: Strudel am Himmel, ein gigantisches Schwert aus Licht spaltet die Erde bis zur Lava */
 float g=ss(0.,.22,s)*(1.-ss(.45,.95,t));al=g*.6;
 /* Himmelsstrudel */vec2 v=vec2(p.x*.62,(p.y-top+.5)*2.5);float r=length(v),a=atan(v.y,v.x);float cl=fb(vec2(a*1.27+r*2.6-s*3.2,r*2.2-s*.8)),c2=fb(vec2(a*2.55-r*3.-s*4.6,r*4.1+3.));float ck=ss(2.35,.7,r)*g;float eye=exp(-r*r*7.);
 vec3 cc=mix(vec3(.05,.012,.016),vec3(.42,.1,.055),clamp(c2*1.5-.25,0.,1.))+vec3(1.4,.55,.16)*pow(cl*c2*1.9,3.)*(1.1+2.*exp(-r*1.8));col=cc*ss(.18,.62,cl+ck*.32)*ck;al=max(al,ck*ss(.12,.5,cl+ck*.3)*.95);col+=vec3(1.5,1.15,.7)*eye*g*1.7;
 /* Lichtsäule vor dem Einschlag */col+=vec3(1.3,.85,.42)*exp(-abs(p.x)*(3.2-1.4*ss(.3,E,s)))*ss(.18,.5,s)*(1.-ss(0.,.16,t))*(.28+.4*fb(vec2(p.x*4.,p.y*.8+s*6.)));
 /* Klinge */float fall=ss(.2,E-.3,s)*.46-.05*ss(E-.28,E-.13,s)+.59*pow(ss(E-.14,E,s),2.);float ty=mix(top+.25,gy-.28,fall),W=.43+.02*V,by=p.y-ty,w=W*min(1.,pow(max(by,0.)/1.15,.72)),sway=t>0.?sin(s*95.)*.018*exp(-t*9.):0.,bx=p.x-sway;float dis=ss(.34,.8,t);
 if(by>0.&&s>.2){float e=w-abs(bx),in1=ss(0.,.022,e);if(p.y<gy)in1*=ss(gy-.1,gy+.02,p.y);float bn=fb(vec2(bx*9.+(bx>0.?7.:0.),by*1.1)),dv=ss(dis-.12,dis+.05,fb(vec2(bx*5.,by*2.4+1.))+.18);in1*=dis>0.?dv:1.;float bev=bx>0.?1.:-1.,ed=ss(.13,.0,e),rid=ss(.03,.0,abs(bx));
  vec3 met=mix(vec3(.24,.22,.26),vec3(.98,.93,.86),clamp(.42+bev*.24+(bn-.5)*.85+.24*sin(by*2.6-s*16.),0.,1.));met*=.72+.3*ss(0.,.5,abs(bx)/w);met+=vec3(1.4,.9,.45)*ed*1.05+vec3(1.)*rid*.5;
  vec2 ru=vec2(bx/.17,by*2.4);vec2 ri=floor(ru+vec2(.5,0.)),rf=fract(ru+vec2(.5,0.))-.5;if(ri.x==0.&&by>.9){float h1=hs(vec2(3.,ri.y)),h2=hs(vec2(9.,ri.y));float gl=min(abs(rf.x-(h1-.5)*.5),abs(rf.y-(h2-.5)*.6)+step(.36,abs(rf.x))*.5);gl=min(gl,abs(length(rf)-.2-.12*h1));met=mix(met,vec3(.3,.1,.05),ss(.13,.03,gl)*.7);met+=vec3(1.7,.55,.14)*ss(.1,.0,gl)*step(abs(rf.y),.42)*(1.1+.6*sin(s*20.+ri.y));}
  col=mix(col,met,in1);al=mix(al,1.,in1);}
 float gd=max(abs(bx)-w,0.)+max(-by,0.)*1.5;col+=vec3(1.4,.72,.26)*exp(-gd*5.5)*ss(.2,.34,s)*(1.-dis)*.8*step(gy-.4,p.y);
 float str=pow(ns(vec2(p.x*15.,p.y*.7+s*24.)),6.);col+=vec3(1.4,.85,.4)*str*exp(-abs(p.x)*1.1)*ss(E-.2,E,s)*(1.-ss(0.,.12,t))*2.6;
 if(t>0.){float sp=7.5*(1.-exp(-6.*t)),x=p.x,ax=abs(x),fr=ss(sp,sp-.9,ax),lf=1.-ss(.45,1.,t);
  /* Lavaspalt */float cr=gy+(fb(vec2(x*1.3,2.))-.5)*.34-.02,cw=(.085*ss(6.5,0.,ax)+.02)*fr,dc=abs(p.y-cr-(ns(vec2(x*8.,5.))-.5)*.08);float lv=fb(vec2(x*3.+s,p.y*9.-s*2.));float in2=ss(cw+.03,cw-.02,dc)*lf;col=mix(col,bb(.55+lv*.75)*1.7,in2);al=mix(al,1.,in2);col+=vec3(1.5,.42,.08)*exp(-max(dc-cw,0.)*5.)*fr*lf*.75;
  /* Feuerwand aus dem Spalt */float up=p.y-cr;if(up>-.05){float H=(2.5*exp(-ax*.36)*(.55+.9*fb(vec2(x*1.1,s*1.6))))*(1.-exp(-9.*max(t-ax*.045,0.)))*exp(-max(t-.22,0.)*2.3),k=up/(H+.05);float f1=fb(vec2(x*2.1+fb(vec2(x*2.,up*1.5-s*5.))*1.3,up*1.6-s*7.));float d=ss(.0,.45,f1*1.45+.42-k*1.1)*fr*ss(-.05,.05,up);float ht=clamp((f1*1.5+.35-k*.95)*(1.15-t*.75),0.,1.3),hot=ss(.24,.8,ht);vec3 sm=mix(vec3(.045,.035,.035),vec3(.25,.2,.19),f1);col=mix(col,sm*(1.-hot),d*lf*.92)+bb(ht)*d*lf*(.2+1.4*hot);al=mix(al,1.-hot*.72,d*lf*.92);}
  col+=wave(p,t,gy,vec3(1.5,.8,.35),9.);col+=vec3(1.5,1.2,.85)*exp(-length(p*vec2(1.,.55))*(.38+t*7.))*exp(-t*11.)*1.7;float em=spk(p*3.+vec2(sin(s*3.+p.y)*.35,-s*6.),.58)+spk(p*4.8+vec2(sin(s*4.+p.y*2.)*.3+3.,-s*9.),.66);col+=vec3(1.7,.7,.2)*em*exp(-t*1.1)*ss(5.,1.,length(p))*1.7;}
#elif K==7 /* Ohrfeige (Dijari 06): Luft reisst entlang der Hand, Druckwelle quer durchs Gesicht */
 vec2 c=vec2(-.05,.42),q=p-c;float dk=ss(.02,.12,s)*(1.-ss(0.,.1,t));al=dk*ss(.5,3.2,length(p*vec2(.8,1.)))*.72;
 /* Hand zieht einen Bogen */float k=ss(E-.09,E+.015,s);vec2 o=q-vec2(-.55,-.12);float r=length(o*vec2(1.,1.9)),a=atan(o.y*1.9,o.x);float hd=mix(-2.5,.15,k);float bk=hd-a;float tr=ss(1.75,0.,bk)*step(0.,bk)*step(E-.09,s);float n=fb(vec2(a*2.+s*4.,r*9.));float arc=exp(-pow((r-.62)*(5.5+3.*n),2.))*tr*(1.-ss(.03,.22,t));col+=vec3(1.25,1.15,1.05)*arc*(.5+1.1*n)*1.5;al=max(al,arc*.25);
 if(t>0.){/* Kondenswolke der Druckwelle */vec2 e=vec2((q.x-t*3.2)*2.9,q.y);float R0=2.7*(1.-exp(-6.5*t)),rr=length(e);float nn=fb(vec2(atan(e.y,e.x)*3.2,rr*2.4-s*7.));float ring=exp(-abs(rr-R0)*(7.-4.*min(t*3.,1.)));vec3 wc=mix(vec3(.62,.66,.74),vec3(1.),nn);float kw=ring*nn*exp(-t*4.5)*1.5;col=mix(col,wc*.8,clamp(kw,0.,.9));al=mix(al,.75,clamp(kw,0.,.9));col+=vec3(.9,.95,1.1)*exp(-abs(rr-R0)*26.)*exp(-t*7.)*.9;
  /* Luftstrahlen in Schlagrichtung */float v=q.y/(.35+.5*max(q.x,0.));float st=pow(ns(vec2(v*10.,q.x*.55-s*11.)),4.);col+=vec3(1.1,1.05,1.)*st*ss(1.2,.2,abs(v))*ss(0.,.35,q.x)*exp(-t*8.)*2.2;
  col+=vec3(1.4,1.2,1.05)*exp(-length(q)*(1.1+t*14.))*exp(-t*13.)*2.;float du=fb(vec2(p.x*2.6-t*5.,(p.y-gy)*5.-t*2.));float dm=ss(.32,.8,du)*exp(-max(p.y-gy,0.)*3.6)*ss(gy-.12,gy+.05,p.y)*exp(-abs(p.x-.6-t*3.)*.8)*ss(0.,.08,t)*exp(-t*3.2)*1.2;col=mix(col,vec3(.72,.68,.6)*(.6+.6*du),clamp(dm,0.,.8));al=mix(al,.7,clamp(dm,0.,.8));}
#elif K==8 /* Auge der Trugwelt (Mejisbest): die Welt kippt in Rot und Schwarz, am Himmel öffnet sich ein riesiges Auge mit einer Sanduhr als Pupille */
 float cy=min(1.95,top-1.);vec2 q=p-vec2(0.,cy);float r=length(q),in1=ss(.02,.26,s),ou=1.-ss(.02,.2,t);
 /* Trugwelt: Strudel um das Auge, spiegelnder Boden mit Wellen */vec2 w=rt(1.5*log(r+.3)-s*.9)*q;float n=fb(w*1.15+ns(w*.9+s*.6)*1.5);vec3 wo=mix(vec3(.012,.0,.012),vec3(.5,.012,.05),ss(.34,.82,n))*(1.15-.12*r);
 float fl=ss(gy+.02,gy-.04,p.y);float rr=length(vec2(p.x,(p.y-gy)*3.4));wo=mix(wo,vec3(.03,0.,.012)+vec3(.75,.05,.09)*pow(.5+.5*sin(rr*8.-s*13.),6.)*exp(-rr*.45),fl);
 /* die beiden Kämpfer bleiben sichtbar */float bo=max(exp(-dot(p*vec2(1.5,.95),p*vec2(1.5,.95))),exp(-dot((p-h)*vec2(1.5,.95),(p-h)*vec2(1.5,.95))));
 col+=wo*in1*ou*(1.-.8*bo);al=in1*ou*mix(.93,.2,bo);
 /* kleine Augen gehen ringsum auf */for(int i=0;i<8;i++){float f=float(i);vec2 e0=vec2((hs(vec2(f,2.))-.5)*1.1+(mod(f,2.)<.5?-1.75:1.75),mix(gy+1.1,cy+1.2,fract(f*.29+.1)));vec2 e=rt((hs(vec2(f,7.))-.5)*.9)*(p-e0)/(.75+.5*hs(vec2(f,4.)));float o=ss(.34+f*.06,.46+f*.06,s)*(1.-ss(0.,.1,t));float d=.13*o*(1.-pow(abs(e.x)/.32,2.))-abs(e.y);float m=ss(0.,.02,d)*o;float ir=length(e-vec2(-e0.x*.03,-.02));vec3 ec=mix(vec3(1.7,.12,.12),vec3(.02),ss(.045,.03,ir));ec=mix(ec,vec3(.05,.0,.01),ss(.095,.11,ir));col=mix(col,ec,m);al=mix(al,1.,m);col+=vec3(.8,.03,.06)*exp(-abs(d)*26.)*o*.5*exp(-max(abs(e.x)-.3,0.)*30.);}
 /* das grosse Auge */float k=ss(.12,.36,s)*(1.-.18*exp(-pow((s-.62)*16.,2.)))*(1.-ss(.03,.17,t)),x2=1.-pow(abs(q.x)/1.6,2.);float d=min(.86*k*x2-q.y,q.y+.62*k*x2),m=ss(0.,.035,d);
 float ve=ss(.05,.0,abs(ns(q*vec2(5.,9.)+3.)-.5))*ss(.5,1.3,r);vec3 ey=vec3(.035,.004,.012)+vec3(.55,.02,.04)*ve;
 float R0=.58,iy=r/R0;vec2 un=q/(r+.001);float fi=ns(un*8.+vec2(r*3.,0.))*.6+ns(un*19.+r*5.)*.4;vec3 ir=mix(vec3(2.1,.5,.16),vec3(.95,.02,.05),ss(.2,.75,iy))*(.35+1.1*fi)*(1.-.75*ss(.82,1.,iy));
 /* Sanduhr dreht sich immer schneller, aussen läuft ein Ziffernring */float sp=ss(.3,E,s);vec2 v=rt(6.283*sp*sp*1.5)*q;float hg=ss(.02,.0,abs(v.x)-abs(v.y)*.72-.012)*ss(.02,0.,abs(v.y)-.27);hg=max(hg,ss(.02,0.,abs(abs(v.y)-.29)-.02)*ss(.02,0.,abs(v.x)-.25));
 float ta=atan(v.x,-v.y)/6.283*12.;float tk=ss(.16,.08,abs(fract(ta+.5)-.5))*ss(.03,.01,abs(r-.44)-.03);ir=mix(ir,vec3(.01,0.,.005),max(hg,tk));ir+=vec3(1.8,.35,.15)*exp(-abs(r-R0*.98)*28.)*.8;
 ey=mix(ey,ir,ss(R0+.015,R0-.015,r));ey*=.4+.6*ss(0.,.3,d);ey+=vec3(1.)*exp(-length(q-vec2(-.2,.24))*17.)*1.2;ey*=1.+1.6*ss(E-.16,E,s);col=mix(col,ey,m);al=mix(al,1.,m);
 col+=vec3(1.5,.07,.1)*exp(-abs(d)*13.)*k*exp(-max(abs(q.x)-1.5,0.)*7.)*.75;col+=vec3(1.1,.03,.07)*exp(-r*1.1)*k*.35;
 /* der Blick fällt auf den Gegner */float bh=clamp((cy-p.y)/cy,0.,1.);float be=ss(E-.42,E-.1,s)*(1.-ss(0.,.18,t));float bw=.1+.6*bh;col+=vec3(1.5,.1,.12)*ss(bw,bw*.2,abs(p.x))*step(p.y,cy-.45)*ss(gy-.1,gy+.1,p.y)*be*(.28+.45*ns(vec2(p.x*7.,p.y*1.5+s*8.)));
 if(t>0.){col+=vec3(1.8,.35,.35)*exp(-length(p)*(.35+t*8.))*exp(-t*10.)*1.9;col+=wave(p,t,gy,vec3(1.5,.18,.24),7.);}
#else /* Atem des Urdrachen */
 float x=(p.x-h.x-.35),ln=max(-h.x-.35,.5),y=p.y-mix(h.y+.05,0.,clamp(x/ln,0.,1.));float on=ss(.14,.24,s)*(1.-ss(.12,.34,t)),hd=ss(.14,.32,s)*12.;al=ss(0.,.15,s)*(1.-ss(.1,.6,t))*.52;
 /* Augen im Dunkel */vec2 eb=p-h-vec2(-.35,1.35);float sg=fb(eb*vec2(1.1,1.4)+vec2(s*.5,-s*.6));float sm=ss(.25,.75,sg*1.25+.35-length(eb*vec2(.42,.62)))*ss(0.,.14,s)*(1.-ss(.05,.45,t));al=max(al,sm*.96);col*=1.-sm;col+=vec3(.03,.05,.11)*sm*sg;
 for(int i=0;i<2;i++){float sd=i==0?-1.:1.;vec2 e=rt(sd*.38)*(eb-vec2(sd*.52,.05));float ey=ss(.0,.09,.125*ss(.05,.14,s)*(1.-pow(abs(e.x)/.34,2.))-abs(e.y));float pu=ss(.012,.045,abs(e.x)+abs(e.y)*.12);col+=(vec3(.35,.85,1.5)*ey*pu*1.8+vec3(.2,.5,1.2)*exp(-length(e*vec2(1.,2.))*5.)*.85*ss(.05,.14,s))*(1.-ss(.05,.4,t));}
 if(x>-.1&&x<hd){float w=.13+.27*pow(max(x,0.),.82)*(1.+.08*V);w*=1.+.35*exp(-pow(x-ln,2.)*2.);float v=y/w;float n=fb(vec2(x*1.25-s*12.,v*1.4)),m=fb(vec2(x*2.8-s*19.,v*2.6+n*2.2));float d=1.05-v*v*.85+(m-.5)*1.5+(n-.5)*.9;float ht=clamp(d*.8*(.75+.6*m),0.,1.35)*exp(-max(x-ln,0.)*.11);float md=ss(.0,.42,d)*on*ss(hd,hd-1.5,x);col=mix(col,vec3(.03,.05,.12)*n,md*.5*(1.-ss(.2,.7,ht)))+bl(ht)*md*1.75;al=mix(al,.5*(1.-ss(.2,.6,ht)),md);col+=vec3(.25,.55,1.4)*exp(-max(abs(v)-.9,0.)*1.7)*on*.3;}
 col+=vec3(.25,.55,1.3)*exp(-abs(p.y-gy)*2.6)*on*ss(-.4,.3,x)*(.35+.6*fb(vec2(p.x*2.-s*9.,s*3.)));col+=vec3(.8,1.,1.5)*exp(-length(vec2(x,y))*5.)*on*1.5;
 float em=spk(p*vec2(2.6,3.4)+vec2(-s*13.,-s*2.),.62)+spk(p*vec2(4.,5.5)+vec2(-s*19.,-s*4.+5.),.7);col+=vec3(.5,.85,1.6)*em*ss(.2,.4,s)*(1.-ss(.3,.9,t))*ss(2.4,.3,abs(y))*1.6;
 if(t>0.){vec2 bp=p-vec2(.35+t*2.6,.1+t*.3);boom(bp*vec2(.72,1.),t,1.95+.16*V,1.,gy-.1-t*.3,col,al);col+=wave(p,t,gy,vec3(.4,.75,1.6),6.5);col+=vec3(.9,1.05,1.4)*exp(-length(p)*(.35+t*6.))*exp(-t*11.)*1.6;}
#endif
 col=1.-exp(-col*1.25);float dt=(hs(gl_FragCoord.xy+s)-.5)/160.;al=clamp(al,0.,1.);gl_FragColor=vec4(clamp(col+dt*step(.01,max(col.r,col.b)),0.,1.),clamp(al,0.,1.));}`;
function gl220(){const fx=$('fx');if(!fx||GL220.bad)return null;let c=GL220.cv;
 if(!c){c=document.createElement('canvas');c.id='gl220';c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2';const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl){GL220.bad=true;return null}
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();GL220.cv=null;GL220.gl=null;GL220.pr={};c.remove()});GL220.cv=c;GL220.gl=gl;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)}
 if(c.parentNode!==fx)fx.prepend(c);const q=(window.GF_ECO||LITE165())?.42:.62,w=Math.max(2,Math.round(fx.clientWidth*q)),h=Math.max(2,Math.round(fx.clientHeight*q));if(c.width!==w||c.height!==h){c.width=w;c.height=h}GL220.q=q;return GL220.gl}
function prog220(k){const gl=gl220();if(!gl)return null;if(GL220.pr[k])return GL220.pr[k];try{const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram(),v=mk(gl.VERTEX_SHADER,VS220),f=mk(gl.FRAGMENT_SHADER,'#define K '+k+'\n'+FS220);gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn('Shader',k,gl.getShaderInfoLog(f));GL220.bad=!gl.isContextLost();return null}
  const u={};for(const n of 'R P H U D G S E V'.split(' '))u[n]=gl.getUniformLocation(p,n);return GL220.pr[k]={p,u}}catch(e){GL220.bad=true;return null}}
function clr220(){const gl=GL220.gl;if(gl&&GL220.cv){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);GL220.cv.style.display='none'}}
/* Shader laufen lassen; gleiche Uhr wie die anderen Effekte (Tempo der Aura inbegriffen) */
function run220(k,S,te,C,dur){const Q=prog220(k);if(!Q)return;const me=++GL220.id;GL220.cv.style.display='';let done=false;add148({dur:dur+.5,f:(c,a)=>{if(me!==GL220.id)return false;if(a>=dur){if(!done){done=true;clr220()}return false}const gl=gl220();if(!gl||!GL220.pr[k])return false;const q=GL220.q,z=GL220.cv;GL220.cv.style.display='';gl.viewport(0,0,z.width,z.height);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.useProgram(Q.p);const u=Q.u;
  gl.uniform2f(u.R,z.width,z.height);gl.uniform2f(u.P,S.T.x*q,S.T.y*q);gl.uniform2f(u.H,S.A.x*q,S.A.y*q);gl.uniform1f(u.U,S.u*q);gl.uniform1f(u.D,S.D);gl.uniform1f(u.G,S.gy*q);gl.uniform1f(u.S,a);gl.uniform1f(u.E,te);gl.uniform1f(u.V,C.t);gl.drawArrays(gl.TRIANGLES,0,3)}});setTimeout(()=>{if(me===GL220.id&&!V148.L.length)clr220()},(dur+1.5)*1000)}
/* Kampf vorbei: Ebene leeren. Vor dem Kampf: Shader schon übersetzen, damit der erste Einsatz nicht ruckelt */
setInterval(()=>{try{const on=F||(typeof DZ!=='undefined'&&DZ);if(!on){if(GL220.cv&&GL220.cv.isConnected&&GL220.cv.style.display!=='none')clr220();return}if(V148.L.length||GL220.bad)return;if(dj213()){for(const k of [5,7])if(!GL220.pr[k]){prog220(k);clr220();return}return}if(mj227()&&S.sk[AU227]){if(!GL220.pr[8]){prog220(8);clr220()}return}const M=isOwnerName()&&S.ms146;if(!M||!M.o220)return;for(const k of [0,1,2,3,4,6])if(!GL220.pr[k]){prog220(k);clr220();return}}catch(e){}},900);
/* Umgebung kurz dunkler oder heller, wie eine Kamera, die sich an das Licht anpasst (nur die 3D-Bühne) */
function exp220(L){try{const V=[...document.querySelectorAll('#arena canvas:not(#v148):not(#gl220)')];L.forEach(([s,f])=>AT178(s*1000,()=>V.forEach(e=>{e.style.transition='filter .09s linear';e.style.filter=f})));}catch(e){}}
/* fliegende Brocken und glühende Funken mit Schwerkraft */
function deb220(S,x,y,n,c,v){const u=S.u;for(let i=0;i<n;i++){const an=R148(-2.8,-.34),sp=u*v*R148(.35,1),z=u*R148(.035,.12),w=R148(-9,9),d=R148(.55,1.05),hot=i%3===0,N=[0,1,2,3,4,5].map(k=>[k*1.047+R148(-.3,.3),R148(.6,1.1)]);D178(d,(q,a,p)=>{const X=x+Math.cos(an)*sp*a,Y=Math.min(S.gy+u*.08,y+Math.sin(an)*sp*a+u*4.6*a*a);if(hot){LI178(q);const X2=x+Math.cos(an)*sp*Math.max(0,a-.045),Y2=y+Math.sin(an)*sp*Math.max(0,a-.045)+u*4.6*Math.max(0,a-.045)**2;ln178(q,[[X2,Math.min(S.gy,Y2)],[X,Y]],c,2.6*(1-p),1-p);return}q.save();q.translate(X,Y);q.rotate(w*a);SO178(q);q.globalAlpha=Math.min(1,(1-p)*3);const g=q.createLinearGradient(-z,-z,z,z);g.addColorStop(0,'#8d8478');g.addColorStop(.5,'#4a423c');g.addColorStop(1,'#17130f');q.fillStyle=g;q.beginPath();N.forEach(k=>q.lineTo(Math.cos(k[0])*z*k[1],Math.sin(k[0])*z*k[1]));q.fill();q.restore()})}}
/* verbrannte Stelle am Boden */
const scar220=(S,x,c,w)=>{const u=S.u;D178(1.1,(q,a,p)=>{const al=Math.max(0,Math.min(1,(a-.1)*5))*Math.min(1,(1-p)*2.2)*.85;q.save();q.translate(x,S.gy);q.scale(1,.22);SO178(q);q.globalAlpha=al*.8;const r=u*w,g=q.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#050304');g.addColorStop(.6,'rgba(10,7,8,.75)');g.addColorStop(1,'rgba(10,7,8,0)');q.fillStyle=g;q.beginPath();q.arc(0,0,r,0,6.283);q.fill();LI178(q);q.globalAlpha=al*(1-p)*.75;const k=q.createRadialGradient(0,0,0,0,0,r*.55);k.addColorStop(0,c);k.addColorStop(1,rgba148(c,0));q.fillStyle=k;q.beginPath();q.arc(0,0,r*.55,0,6.283);q.fill();q.restore()})};
const HU220={
 /* Schwarzes Loch frisst Licht und Gegner, fällt in sich zusammen, Strahl nach oben und unten */
 horizont:{te:.82,s:()=>'B s .12 READY POINT|%-.3,.55 g .2 POINT SKY t|%-.3,.6 s .38 SKY SKY t|%-.3,.6 s .1 SKY THR s t|%-.3,.6 s .4 THR THR t|B f .25 THR READY',foe:()=>[[.12,0,0,0],[.32,.05,.35,.5],[.52,-.04,.5,2.6],[.68,.03,.42,7],[.8,0,.4,12.5],[.86,0,.4,12.57],[1.05,.7,.9,14],[1.35,1.0,0,14.13]],
  fx(S,te,C){run220(0,S,te,C,te+.95);exp220([[.02,'brightness(.5) saturate(.7)'],[te,'brightness(1.9)'],[te+.12,'brightness(.8)'],[te+.5,'']]);const {T,u}=S;for(let i=0;i<16;i++){const an=R148(0,6.28),r=u*R148(1.6,3.2),z=u*R148(.04,.1),d=R148(.3,.5);D178(d,(c,a,p)=>{const k=1-E148.i(p),w=an+p*p*4;SO178(c);c.globalAlpha=Math.min(1,p*5);c.fillStyle='#3b342e';c.beginPath();c.ellipse(T.x+Math.cos(w)*r*k,T.y-u*.35+Math.sin(w)*r*k*.7,z*(1+p*2.4),z*(1-p*.6),w,0,6.283);c.fill()},R148(.1,te-.42))}snd210(.1,'swish');C.hit(.4,.6,0,0);AT178(te*1000,()=>{deb220(S,T.x,S.gy,16,'#9ad0ff',5.5);scar220(S,T.x,'#7ab8ff',2);try{sfx('thud')}catch(e){}});shk182(te*1000+90);shk182(te*1000+230)}},
 /* Eine Sonne fällt vom Himmel */
 sonne:{te:.78,s:()=>'B s .1 READY SKY|B s .5 SKY SKY|B s .12 SKY LOWF s|%-.5,.2 g .18 LOWF THR|%-.5,0 f .25 THR CHIB c|B s .3 CHIB READY',foe:()=>[[.3,0,0,0],[.76,0,-.06,.05],[.8,0,-.1,.1],[.98,1.1,1.3,4.6],[1.35,1.7,0,7.85]],
  fx(S,te,C){run220(1,S,te,C,te+1.05);exp220([[.05,'brightness(.8) sepia(.35)'],[.5,'brightness(1.25) sepia(.5)'],[te,'brightness(2.4) sepia(.4)'],[te+.14,'brightness(1.2) sepia(.4)'],[te+.6,'']]);const {T,u}=S;snd210(.15,'swish');for(let i=0;i<4;i++)shk182(420+i*90);AT178(te*1000,()=>{deb220(S,T.x,S.gy,26,'#ffb45a',7);scar220(S,T.x,'#ff7a1a',2.9);RC148._crack(T.x,S.gy,u*3,'#ff8a2a');try{sfx('thud')}catch(e){}});shk182(te*1000+80);shk182(te*1000+200);shk182(te*1000+340)}},
 /* Gewitterfront: fünf echte Blitze, der sechste trifft */
 himmel:{te:.74,s:()=>'%-.2,.5 j .14 READY SKY t|%-.2,.7 s .48 SKY SKY t|%-.2,.7 s .1 SKY LOWF s t|%-.2,.5 s .35 LOWF LOWF t|B f .22 LOWF READY',foe:()=>[[.1,0,0,0],[.16,.05,.05,.15],[.28,-.05,.1,-.2],[.4,.06,.05,.2],[.53,-.05,.12,-.2],[.73,0,.05,0],[.8,.05,-.05,.3],[1.0,.45,.75,3.4],[1.3,.7,0,4.71]],
  fx(S,te,C){run220(2,S,te,C,te+.95);const {T,u}=S,L=[[.02,'brightness(.45) saturate(.6)']];for(let i=0;i<5;i++){const s=.1+i*(te-.12)/5;L.push([s,'brightness(1.5) saturate(.6)'],[s+.05,'brightness(.45) saturate(.6)']);C.hit(s,.7,i%2,i%2?'hit':0);AT178(s*1000,()=>burst148(T.x+R148(-1.2,1.2)*u,S.gy,{n:7,k:'st',c:'#cfe4ff',spd:u*4,ang:-1.57,spread:1.9,r:3,l:.3}))}L.push([te,'brightness(2.6)'],[te+.1,'brightness(.7)'],[te+.55,'']);exp220(L);AT178(te*1000,()=>{deb220(S,T.x,S.gy,18,'#cfe4ff',6);scar220(S,T.x,'#8ab4ff',2.2);RC148._crack(T.x,S.gy,u*2.6,'#a8ccff');try{sfx('thud')}catch(e){}});shk182(te*1000+70);shk182(te*1000+190)}},
 /* Ein Schnitt öffnet den Himmel, dahinter liegt ein anderes Universum */
 riss:{te:.42,s:()=>'B s .16 READY IAID c|@1.25,0 b .07 IAID IAIE s|@1.25,0 s .5 IAIE CHIB|@1.25,0 s .25 CHIB CHIB c|B b .15 CHIB READY',foe:()=>[[.24,0,0,0],[.3,.03,.02,.08],[.42,.03,.05,.08],[.66,-.1,.6,-1.2],[.92,0,.45,-3.4],[1.05,.1,.5,-5.2],[1.3,.2,0,-7.85]],
  fx(S,te,C){run220(3,S,te,C,te+.98);exp220([[.03,'brightness(.42) saturate(.5)'],[te,'brightness(1.7) hue-rotate(20deg)'],[te+.12,'brightness(.75) saturate(.8)'],[te+.55,'']]);const {T,u}=S;snd210(.2,'swish');C.hit(.25,1.2,0,'clang');for(let i=0;i<18;i++){const x=R148(-2.6,2.6)*u,z=u*R148(.03,.1),w=R148(-7,7);D178(R148(.3,.5),(c,a,p)=>{const k=E148.i(p);c.save();c.translate(T.x+x*(1-k*.7),S.gy+(T.y-S.gy)*k);c.rotate(w*a);SO178(c);c.globalAlpha=Math.min(1,p*6)*(1-k*.6);c.fillStyle=i%2?'#4c443d':'#2a2522';c.beginPath();c.moveTo(-z,0);c.lineTo(-z*.2,-z);c.lineTo(z,-z*.3);c.lineTo(z*.5,z*.8);c.closePath();c.fill();c.restore()},te+R148(0,.2))}AT178(te*1000,()=>{burst148(T.x,T.y,{n:26,k:'st',c:'#e6dcff',spd:u*6,ang:-.42*S.D,spread:.5,r:3.4,l:.35});burst148(T.x,T.y,{n:26,k:'st',c:'#e6dcff',spd:u*6,ang:3.14-.42*S.D,spread:.5,r:3.4,l:.35})});shk182(te*1000+90);shk182(te*1000+520)}},
 /* Blaues Urfeuer in einem einzigen Strom */
 atem:{te:.8,s:()=>'B s .14 READY THRB c|B s .08 THRB POINT s|B s .52 POINT THR|B s .12 THR POINT s|B s .4 POINT CHIB c|B s .15 CHIB READY',foe:()=>{const K=[[.3,0,0,0]];for(let i=0;i<9;i++)K.push([.34+i*.05,.06+i*.05,.05+(i%2)*.06,.1+(i%2?.14:-.06)]);K.push([.8,.55,.1,.3],[1.0,1.7,.95,4.4],[1.35,2.1,0,7.85]);return K},
  fx(S,te,C){run220(4,S,te,C,te+1);exp220([[.03,'brightness(.5) hue-rotate(-10deg)'],[.26,'brightness(.85) saturate(.8)'],[te,'brightness(2.1)'],[te+.12,'brightness(.8)'],[te+.55,'']]);const {T,u}=S;snd210(.16,'swish');for(let i=0;i<6;i++)C.hit(.32+i*.075,.7,i%2,i%3===0?'hit':0);AT178(te*1000,()=>{deb220(S,T.x,S.gy,20,'#8ad4ff',6.5);scar220(S,T.x,'#4ab0ff',2.5);RC148._crack(T.x,S.gy,u*2.4,'#7ac8ff');try{sfx('thud')}catch(e){}});shk182(te*1000+80);shk182(te*1000+210)}}
};
const OX220=[];GR183.splice(0,0,['ur','🌠','Ursprung','#ffe9b0',9]);GI183.ur=GR183[0];
const RU220=MR146.push({k:'u',n:'Ursprung',c:'#ffe9b0',max:100,ev:[1,25,50,75,100],cd:3,m:100,xb:15,xa:1.75,b157:1})-1;TN146.push(['Ursprungsform','Erwacht','Entfesselt','Grenzenlos','Der Ursprung']);
[['horizont','raum',42,'Ereignishorizont','Ein schwarzes Loch frisst Licht, Boden und Gegner. Dann fällt es in sich zusammen, und ein Strahl durchschlägt den Himmel.','#ffb45a','#8ab8ff',0,'pix','stun'],
 ['sonne','feuer',42,'Herz der Sonne','Du holst eine Sonne vom Himmel. Wo sie einschlägt, bleibt nur Glut.','#ff8a2a','#fff0b0',0,'fire','crit'],
 ['himmel','blitz',42,'Zorn des Himmels','Eine Gewitterfront zieht auf. Fünf Blitze suchen den Gegner, der sechste findet ihn.','#8ab4ff','#ffffff',0,'bolt','stun'],
 ['riss','schwert',42,'Weltenriss','Ein einziger Schnitt öffnet die Wirklichkeit. Dahinter liegt ein anderes Universum.','#b08aff','#e6dcff',1,'line','crit'],
 ['atem','drache',42,'Atem des Urdrachen','Hinter dir öffnen sich zwei Augen. Dann verschlingt ein Strom aus blauem Urfeuer alles vor dir.','#4ab0ff','#dff4ff',0,'smoke','crit']].forEach(([k,el,mp,n,d,c1,c2,sw,tk,e])=>{const O=HU220[k],id='ms_ow_u_'+k;X178['ow_u_'+k]=S=>play193(Object.assign({},S,{t:S.t||0}),O,tk,c1,c2);
 reg178(['ow_u_'+k,el,Math.round(O.te*1000),mp,n,d,'UG',c1],false,OX220,sw,{id,r:RU220,pvp:{m:12,c:38,cd:5,x:40,e}});const X=MS146[id];X.ur220=1;X.names=[n,n+' · Erwacht',n+' · Entfesselt',n+' · Grenzenlos',n+' · Ursprung']});
/* ---------- Umzug: alle alten Skills des Owners weg (Sicherung in M.alt220), die 5 auf vollem Level ---------- */
function umzug220(M){const old=[...new Set([].concat(M.set||[],M.gift||[],OW147,Object.keys(S.sk||{})))].filter(id=>(MS146[id]||/^ms_/.test(id))&&!OX220.includes(id));
 M.alt220={set:(M.set||[]).slice(),gift:(M.gift||[]).slice(),eq:(M.eq||[]).slice(),lv:{},tx:{},t:Date.now()};old.forEach(id=>{M.alt220.lv[id]=M.lv[id]||1;M.alt220.tx[id]=M.tx[id]||0;for(const k of ['lv','xp','tx','uses','seen'])if(M[k])delete M[k][id];delete S.sk[id]});
 OX220.forEach(id=>{M.lv[id]=MS146[id].R.max;M.xp[id]=0;M.tx[id]=total146(id);M.uses[id]=0;S.sk[id]=1});
 M.set=OX220.slice();M.gift=[];M.eq=OX220.slice();for(const k of ['u194','g215','g216','n201','s10'])M[k]=1;for(const k of ['n194','n215','n216'])delete M[k];S.gp184=0;M.o220=1;M.n220=old.length;return M}
{const o=ms146;ms146=function(){const M=o.apply(this,arguments);try{if(!M||!S||!S.intro||F||(typeof DZ!=='undefined'&&DZ))return M;
 if(isOwnerName()){if(!M.o220&&PULL78.done){umzug220(M);save()}}
 else if(String(S.name||'').toLowerCase()!=='ayo'&&M.gift&&OX220.some(id=>S.sk[id]||M.gift.includes(id))){OX220.forEach(id=>delete S.sk[id]);M.gift=M.gift.filter(id=>!OX220.includes(id));M.eq=M.eq.filter(id=>!OX220.includes(id))}}catch(e){console.warn('umzug220',e)}return M}}
setInterval(()=>{try{if(!S||!S.intro||F||DZ||!isOwnerName())return;const M=ms146();if(!M||!M.n220||!$('ov').hidden)return;delete M.n220;save();
 sys('🌠 DIE 5 DES URSPRUNGS',`${OX220.map(id=>`<p style="margin:9px 0;text-align:center"><b style="color:#ffe9b0">${MS146[id].E[0]} ${escH(MS146[id].names[4])}</b> <small class="mut">Lv 100</small><br><span class="mut" style="font-size:12.5px">${escH(MS146[id].d)}</span></p>`).join('')}<p class="mut" style="text-align:center">Alle fünf sind auf vollem Level und ausgerüstet. Deine alten Skills sind weg, Absolute Sovereignty bleibt.</p>`,null,'evo');try{sbSync(true)}catch(e){}}catch(e){}},3500);
{const o=sql210;sql210=function(){const L=Object.keys(MISS171||{});return L.length&&L.every(k=>/^ms_(gx_[du]|ow_[nu])_/.test(k))?'update224.sql':o()}}

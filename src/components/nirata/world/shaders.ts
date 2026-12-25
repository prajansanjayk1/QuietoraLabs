// The eight worlds of the Nirata app, as fragment shaders. Taken unchanged from the app
// (foccus_now, ui/build/worlds.js), so the site shows what the app shows. Change them there first.
// T seconds, R size in pixels, P progress of the round 0 to 1, B 1 on a break, D detail 0 to 1,
// V the chosen variant, M the pointer. `p` is the point on screen: 0,0 in the middle, 1 unit is the height.

/* prettier-ignore */
export const COMMON = `#version 300 es
precision highp float; out vec4 o; uniform float T,P,B,D; uniform int V; uniform vec2 R,M;
#define S(a,b,x) smoothstep(a,b,x)
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} vec2 h22(vec2 p){float n=h2(p);return vec2(n,h2(p+n*31.7+7.3));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<OCT;i++){v+=a*ns(p);p=rot(.6)*p*2.03+17.1;a*=.5;}return v;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
float disc(vec2 p,float r,float s){return S(r+s,r-s,length(p));}
`;
/* prettier-ignore */
export const END = 'void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y;vec3 c=scene(p);c+=(h2(gl_FragCoord.xy+fract(T))-.5)/160.;o=vec4(clamp(c,0.,1.),1.);}';

/* prettier-ignore */
export const COSMIC = `
vec3 stars(vec2 p,float k,float sp){vec2 g=p*k+vec2(T*sp,0),i=floor(g),f=fract(g)-.5,r=h22(i);if(r.x<.72)return vec3(0);vec2 q=f-(r-.5)*.7;float b=pow(r.y,4.),tw=.75+.25*sin(T*(1.+r.x*2.)+r.y*40.);
 float d=length(q);return mix(vec3(.65,.78,1.),vec3(1.,.86,.68),h1(r.x*9.))*(S(.09*b+.03,0.,d)*tw+b*.03/(d*9.+.12)*S(.5,.1,d));}
vec3 planet(vec2 p,vec2 c,float r,vec3 a,vec3 b,vec3 l,float sc,float seed,inout float hide){vec2 q=(p-c)/r;float d=length(q);vec3 col=vec3(0);float edge=S(1.+.004/r,1.-.004/r,d);
 vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));float lit=dot(n,l);if(d<1.02){vec2 uv=vec2(atan(n.x,n.z)+T*.012,n.y*1.6);float w=fbm(uv*vec2(1.4,sc)+seed+fbm(uv*3.+seed)*.9);vec3 s=mix(a,b,S(.25,.75,w));s*=.75+.5*fbm(uv*vec2(4.,sc*3.));
  col=s*S(-.12,.75,lit)*1.25;col+=mix(b,vec3(.5,.7,1.),.6)*pow(1.-n.z,3.)*S(-.25,.6,lit)*.9;}
 float air=exp(-max(0.,d-1.)*14.)*S(-.35,.8,dot(normalize(q),l.xy)+.25);hide*=1.-edge;return col*edge+mix(b,vec3(.35,.6,1.),.65)*air*(1.-edge)*.4;}
vec3 scene(vec2 p){p+=M*.012;vec3 c=mix(vec3(.012,.016,.045),vec3(.03,.018,.06),p.y+.5);vec2 q=rot(-.42)*p;
 float n=fbm(q*2.1+vec2(T*.006,3.)),m=fbm(q*4.3-n*1.8+9.),bnd=exp(-pow(q.y*2.1+(n-.5)*.9,2.)*2.2);c+=bnd*(vec3(.30,.12,.42)*pow(n,1.6)*1.5+vec3(.06,.26,.42)*pow(m,2.)*1.6+vec3(.75,.34,.24)*pow(n*m,2.6)*3.);c*=1.-.55*bnd*S(.5,.75,fbm(q*6.+30.));
 c+=stars(p,16.,.004)+stars(p+7.,31.,.008)*.7;if(D>.5)c+=stars(p+3.,64.,.012)*.45;
 float A=R.x/R.y*.5,a=mix(-2.5,-.35,P);vec3 l=normalize(vec3(sin(a)*.95,.42,cos(a)));vec2 at=vec2(A*.80,-.27)+M*.02;float r=.36,hide=1.;
 vec3 pl=planet(p,at,r,vec3(.10,.30,.36),vec3(.95,.72,.46),l,3.6,2.,hide);
 vec2 e=rot(.36)*(p-at);e.y*=4.4;float re=length(e)/r,ring=S(1.28,1.34,re)*S(2.12,2.0,re)*(.35+.65*ns(vec2(re*34.,1.)))*(1.-.8*S(.03,.0,abs(re-1.72)));bool front=e.y<0.;float shade=.25+.75*S(-.3,.5,dot(normalize(p-at),l.xy)+.35);
 vec3 rc=vec3(.93,.80,.62)*shade;c=c*hide*(front?1.:1.-ring*.7*hide)+pl;if(!front)c+=rc*ring*.55*hide;else c=mix(c,rc*.8,ring*.8);
 for(int i=0;i<3;i++){float f=float(i),w=T*(.03-.007*f)+f*2.3+P*1.5;vec2 ell=vec2(cos(w),sin(w)*.34)*(.52+f*.13);ell=rot(.36)*ell;vec2 k=rot(-.36)*(p-at);k.y/=.34;float orb=abs(length(k)-(.52+f*.13));c+=vec3(.5,.65,.9)*S(.0022,.0,orb)*.10*hide;
  vec2 mp=at+ell;if(sin(w)<0.||length(ell)>r*1.02){float hh=1.;vec3 mo=planet(p,mp,.018+.012*h1(f+3.),vec3(.42,.42,.5),vec3(.85,.8,.75),l,2.,f*5.,hh);c=c*hh+mo;}}
 float s1=fract(T*.021),vis=S(0.,.02,s1)*S(.09,.05,s1);vec2 st=vec2(-A*.7+s1*9.,.42-s1*2.6)-vec2(1.6*h1(floor(T*.021)),0.);c+=vec3(.8,.9,1.)*vis*S(.004,0.,seg(p,st,st+vec2(-.16,.046)))*S(-.17,.0,p.x-st.x)*.8;return c;}`;

/* prettier-ignore */
export const ZEN = `
float rip(vec2 p){float h=0.;for(int i=0;i<4;i++){float f=float(i),t=T*.16+f*.27,k=floor(t);t=fract(t);vec2 c=(h22(vec2(k,f*7.))-.5)*vec2(R.x/R.y,1.)*.9;float d=length(p-c),r=t*.42;h+=sin((d-r)*90.)*exp(-pow((d-r)*22.,2.))*(1.-t)*S(0.,.1,t);}return h;}
void koi(inout vec3 c,vec2 p,float i){float sp=.055+.02*h1(i),t=T*sp+i*2.1+P*.6;float A=R.x/R.y;
 #define PATH(t) vec2(cos((t)*1.+i)*A*(.30+.13*h1(i+4.)),sin((t)*(1.3+.4*h1(i+2.))+i*1.7)*.34)
 vec2 a=PATH(t),v=normalize(PATH(t+.02)-a);float L=.082+.03*h1(i+8.);vec2 q=p-a;if(length(q)>L*2.3)return;q=vec2(dot(q,v),dot(q,vec2(-v.y,v.x)))/L;float sway=sin(T*2.4+i*3.-q.x*2.4)*.13*S(.7,-1.6,q.x);q.y-=sway;
 float w=.30*sqrt(max(0.,1.-pow(max(q.x,0.)/.95,2.)))*S(-1.5,.1,q.x)+.035,body=S(.035,-.035,abs(q.y)-w)*S(-1.25,-1.15,q.x)*S(.97,.93,q.x);
 float tx=(-q.x-1.1)/.72,tail=S(0.,.08,tx)*S(1.,.7,tx)*S(.05,-.03,abs(q.y)-(.06+.36*tx)+.12*S(.10,.0,abs(q.y))*tx);vec2 fq=vec2(q.x-.28,abs(q.y)-.30);float fin=S(.04,-.04,length(fq*vec2(1.5,1.)*rot(.8))-.17);
 float pt=S(.47,.56,ns(q*vec2(2.2,3.)+i*11.));vec3 col=mix(vec3(.98,.95,.9),h1(i+1.)>.35?vec3(.95,.36,.11):vec3(.96,.62,.18),pt);if(h1(i+5.)>.6)col=mix(col,vec3(.10,.11,.13),S(.62,.68,ns(q*4.+i*3.)));
 vec2 s=p-a+vec2(-.018,.03);s=vec2(dot(s,v),dot(s,vec2(-v.y,v.x)))/L;s.y-=sway;c*=1.-.32*S(.5,.0,length(s*vec2(.62,2.2))-.35);
 col*=.72+.5*S(.32,-.05,abs(q.y));c=mix(c,col*1.02,max(tail,fin)*.62);c=mix(c,col,body);float eye=S(.05,.02,length(vec2(q.x-.72,abs(q.y)-.15)));c=mix(c,vec3(.05),eye*body);}
vec3 scene(vec2 p){p+=M*.01;float A=R.x/R.y*.5,h=rip(p);vec2 w=p+vec2(h)*.007;float deep=fbm(w*2.2+3.);vec3 c=mix(vec3(.07,.22,.20),vec3(.14,.36,.31),deep);
 float peb=0.;vec2 g=w*15.,id=floor(g);float md=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 n=vec2(x,y),r=h22(id+n);md=min(md,length((fract(g)-n-r*.8)));}c*=.82+.34*S(.62,.1,md);
 float ca=0.;vec2 u=w*7.;for(int i=0;i<3;i++){u+=vec2(sin(u.y*1.3+T*.35),cos(u.x*1.2-T*.3))*.55;ca+=pow(1.-abs(sin(u.x+u.y*.6)),6.);}c+=vec3(.42,.52,.34)*ca*.11;
 int nk=D>.5?6:3;for(int i=0;i<nk;i++)koi(c,w,float(i)+1.);c+=h*vec3(.20,.24,.20);c+=vec3(.95,.9,.72)*S(.55,.95,ns(p*3.+T*.05))*.07;
 for(int i=0;i<7;i++){float f=float(i);vec2 a=vec2((h1(f+20.)>.5?1.:-1.)*A*(.52+.42*h1(f*3.+1.)),(h1(f+50.)-.5)*.95)+vec2(sin(T*.1+f),cos(T*.08+f))*.006;vec2 q=rot(f*1.9)*(p-a);float r=.045+.035*h1(f+9.),d=length(q);vec2 sh=q-vec2(.008,-.012);c*=1.-.35*S(r*1.15,r*.8,length(sh));float cut=S(.0,.10,abs(atan(q.y,q.x))-.16);float m=S(r,r-.004,d)*cut;
  vec3 l=mix(vec3(.17,.42,.20),vec3(.38,.60,.27),d/r)*(.86+.2*cos(atan(q.y,q.x)*14.));c=mix(c,l,m);if(h1(f+70.)>.66){float an=atan(q.y,q.x),k=S(.0,.012,.024*(.62+.38*abs(cos(an*3.)))-d);c=mix(c,mix(vec3(1.,.95,.80),vec3(.95,.60,.72),d/.024),k);}}
 int np=D>.5?22:9;for(int i=0;i<np;i++){float f=float(i),t=T*(.022+.012*h1(f))+h1(f+3.);vec2 a=vec2((fract(t*.7+h1(f*7.))-.5)*A*2.3+sin(T*.3+f)*.03,.62-fract(t)*1.24);vec2 q=rot(T*(.2+.4*h1(f+1.))+f*2.)*(p-a);q.y*=1.6+.7*sin(T*.7+f);float r=.011+.007*h1(f+6.);q.x/=1.-.45*S(-r,r,q.y);c*=1.-.18*S(r*1.4,r*.4,length(q-vec2(.006,-.008)));c=mix(c,mix(vec3(1.,.88,.91),vec3(.95,.62,.72),h1(f+8.)),S(r,r*.75,length(q)));}
 float sd=0.;for(int i=0;i<9;i++){float f=float(i);vec2 a=vec2(A*(h1(f+31.)>.5?1.:-1.)*(.70+.4*h1(f+2.)),.58-.25*h1(f+3.));vec2 q=rot(-1.1+1.6*h1(f+4.)+sin(T*.25+f)*.05)*(p-a);sd=max(sd,S(.022,-.012,abs(q.x)-.026*sqrt(max(0.,1.-pow(q.y/.19,2.))))*S(.20,.15,abs(q.y)));}c*=1.-.42*sd;
 for(int k=0;k<2;k++){float f=float(k),x=(k==0?-1.:1.)*(A-.035-.02*f)+sin(T*.12+f)*.004+p.y*(k==0?.05:-.03);float d=abs(p.x-x),r=.030;if(d<r+.01){float z=sqrt(max(0.,1.-pow((p.x-x)/r,2.)));vec3 b=mix(vec3(.18,.32,.10),vec3(.62,.74,.34),z*(.7+.3*S(0.,1.,(p.x-x)/r*.5+.5)));float nd=fract(p.y*2.6+f*.4);b*=.72+.28*S(.0,.05,nd)*S(1.,.93,nd);b+=vec3(.35,.38,.2)*S(.03,.0,abs(nd-.06))*.5;c=mix(c,b,S(r,r-.004,d));}}
 c*=mix(1.,.86,dot(p,p));return mix(c,c*vec3(1.10,1.0,.86),.5+.5*P)*(1.02);}`;

/* prettier-ignore */
export const STUDY = `
vec3 city(vec2 p,float bl){vec3 c=mix(vec3(.17,.17,.25),vec3(.045,.065,.14),S(-.3,.5,p.y));float t=T*.05,k=floor(t);float fl=exp(-fract(t)*22.)*step(.35,h1(k))*(1.+.5*sin(fract(t)*160.*.1));c+=vec3(.34,.40,.62)*fl*S(-.15,.45,p.y+.25*fbm(p*3.+k))*(.35+.65*fbm(p*2.4+k*3.));
 for(int j=0;j<3;j++){float f=float(j),z=6.+f*4.;vec2 q=p*vec2(z,1.)+vec2(f*3.7,0);float i=floor(q.x),hgt=-.13+.32*h1(i+f*31.)-f*.05,b=S(.01+bl*.02,-.01-bl*.02,p.y-hgt);c=mix(c,mix(vec3(.05,.06,.11),vec3(.022,.028,.055),f*.5),b);
  vec2 w=vec2(fract(q.x)*5.,p.y*(38.+f*8.)),wi=floor(w),wf=fract(w)-.5;float on=step(.60,h2(wi+i*13.+f*7.))*step(.12,h1(floor(T*.03+h2(wi+i)*20.)+h2(wi)*9.));float win=S(.36+bl*.2,.22-bl*.2,max(abs(wf.x),abs(wf.y)))*b*on*S(hgt,hgt-.02,p.y);vec3 wc=mix(vec3(1.,.70,.36),vec3(.55,.75,1.),step(.8,h2(wi+5.)));c+=wc*win*.62*(1.-.35*bl);}
 for(int i=0;i<(D>.5?16:8);i++){float f=float(i);vec2 a=vec2((h1(f+2.)-.5)*2.1,-.33+.28*h1(f*3.+1.));float x=fract(h1(f+9.)+T*.004*(h1(f)-.5));a.x+=(x-.5)*.5;float r=.016+.03*h1(f+5.),d=length(p-a);vec3 bc=mix(mix(vec3(1.,.52,.22),vec3(1.,.25,.22),step(.55,h1(f+7.))),vec3(.3,.75,.95),step(.8,h1(f+17.)));c+=bc*(S(r,r*.82,d)*.22+S(r*1.02,r*.9,d)*S(r*.74,r*.96,d)*.12)*(.4+bl*.6);}
 return c;}
vec3 drops(vec2 p,float k,float sp){vec2 g=p*vec2(k*1.9,k*.72);float cx=floor(g.x);g.y+=T*sp*(.6+.8*h1(cx+k))+h1(cx*1.7+k)*9.;vec2 i=floor(g),f=fract(g)-.5;vec2 r=h22(i+k);if(r.x<.35)return vec3(0);float t=fract(T*.13*sp*4.+r.x*7.);float y=-.42+.84*(1.-t)*(1.-t*.3),x=(r.y-.5)*.5+sin(f.y*9.+r.x*20.)*.05;
 vec2 q=(f-vec2(x,y))/vec2(1.9,.72);float d=length(q),m=S(.085,.05,d);vec2 tq=vec2((f.x-x)/1.9,(fract(g.y*5.)-.5)/3.6);float tr=S(.03,.012,length(tq))*S(y,y+.12,f.y)*S(.5,.1,f.y);return vec3(q*m*3.4+tq*tr*5.,max(m,tr*.7));}
vec3 scene(vec2 p){p+=M*.006;float A=R.x/R.y*.5;vec3 r=drops(p,5.,.10)+drops(p+3.1,9.,.07);if(D>.5)r+=drops(p+7.7,15.,.04);vec2 gi=floor(p*46.),gf=fract(p*46.)-.5,hr=h22(gi);float sd=S(.22*hr.x,.05*hr.x,length(gf-(hr-.5)*.6))*step(.62,hr.y);r.xy+=gf*sd*.5;r.z=max(r.z,sd*.6);
 vec2 q=p-r.xy*1.1;vec3 c=mix(city(p,1.),city(-q*vec2(1.,.7)+vec2(p.x*2.,-.08),.4)*1.35+.03,clamp(r.z,0.,1.));c=c*.92+vec3(.05,.06,.09)*(1.-r.z)*(.6+.4*fbm(p*5.));c+=vec3(.6,.7,.85)*pow(clamp(r.z,0.,1.),2.)*S(.02,.16,dot(r.xy,vec2(-.5,.8)))*.55;
 float rl=0.;for(int i=0;i<2;i++){vec2 u=rot(.10)*p*vec2(60.+30.*float(i),2.2);u.y+=T*(3.2+float(i));vec2 ii=floor(u);rl+=step(.93,h2(ii))*S(.5,.0,abs(fract(u.x)-.5))*S(0.,.3,fract(u.y))*S(1.,.6,fract(u.y));}c+=vec3(.5,.6,.8)*rl*.045;
 float fr=0.;fr=max(fr,S(.013,.010,abs(p.x-A*.36)));fr=max(fr,S(.013,.010,abs(p.x+A*.36)));fr=max(fr,S(.010,.007,abs(p.y-.27)));float edge=max(S(A-.075,A-.071,abs(p.x)),S(.455,.459,p.y));fr=max(fr,edge);vec2 lp=vec2(A*.70,-.10);float wl=1./(1.+9.*dot(p-lp,p-lp));c=mix(c,vec3(.055,.04,.032)+vec3(.30,.15,.06)*wl*.9,fr);
 float dk=-.335;if(p.y<dk){float z=(dk-p.y);vec2 rp=vec2(p.x+(ns(vec2(p.x*60.,p.y*9.))-.5)*.02,dk+z*1.2);vec3 wd=mix(vec3(.10,.055,.032),vec3(.17,.095,.052),fbm(vec2(p.x*2.2,p.y*26.)));vec2 ld=(p-vec2(lp.x,dk-.05))*vec2(1.,3.);wd*=.35+2.4/(1.+7.*dot(ld,ld));c=wd+city(rp,1.)*.20*S(.2,.0,z);c+=vec3(1.,.62,.28)*exp(-abs(p.x-lp.x)*9.)*exp(-z*9.)*.22;}
 c*=1.-.75*S(.004,.0,abs(p.y-dk));
 vec2 b=p-vec2(lp.x,dk);float base=S(.003,-.003,max(abs(b.x)-.055,abs(b.y+.004)-.008)),pole=S(.002,-.002,max(abs(b.x)-.0035,abs(b.y-.1)-.1));c=mix(c,vec3(.16,.10,.06),max(base,pole));vec2 s=p-vec2(lp.x,-.115);float sw=mix(.115,.06,S(-.06,.07,s.y)),sh=S(.003,-.003,max(abs(s.x)-sw,abs(s.y)-.062));vec3 lc=mix(vec3(1.,.80,.48),vec3(.95,.50,.20),S(-.05,.07,s.y)+abs(s.x)*2.);c=mix(c,lc*(.93+.02*sin(T*.7)),sh);float gd=length((p-vec2(lp.x,-.14))*vec2(1.,1.15));c+=vec3(1.,.55,.22)*(.050/(gd*gd*6.+.16)-.02)*(1.-sh)*.75;
 vec2 m=p-vec2(-A*.62,dk+.036);float cup=S(.003,-.003,max(abs(m.x)-.042+.10*S(.0,-.06,m.y)*.12,abs(m.y)-.040)),hd=S(.006,.002,abs(length((m-vec2(.047,.002))*vec2(1.,.85))-.020));vec3 cc=mix(vec3(.20,.42,.32),vec3(.10,.24,.18),S(-.03,.045,-m.x))+vec3(.9,.5,.2)*S(.015,.043,m.x)*.28;c=mix(c,cc,max(cup,hd*step(.03,m.x)));
 float sy=m.y-.045;if(sy>0.&&sy<.24){float sx=m.x+(fbm(vec2(sy*7.-T*.22,2.))-.5)*.10*sy*8.;c+=vec3(.75,.78,.85)*exp(-pow(sx/(.012+sy*.13),2.))*S(.24,.02,sy)*S(0.,.03,sy)*fbm(vec2(m.x*28.,sy*15.-T*.55))*.34;}
 vec2 bk=p-vec2(-A*.36,dk+.016);for(int i=0;i<3;i++){float f=float(i);vec2 q2=bk-vec2(.012*sin(f*4.),f*.027);float bb=S(.0025,-.0025,max(abs(q2.x)-.098+f*.008,abs(q2.y)-.0125));vec3 bc=i==0?vec3(.26,.11,.10):i==1?vec3(.13,.20,.25):vec3(.34,.25,.12);c=mix(c,bc*(.6+.5*S(-.1,.1,q2.x)),bb);}
 return c*(1.18-.25*dot(p,p));}`;

/* prettier-ignore */
export const OCEAN = `
vec3 jelly(vec2 p,vec2 a,float s,float i,vec3 col){vec2 q=(p-a)/s;if(abs(q.x)>1.6||q.y>1.5||q.y<-3.6)return vec3(0);float pu=sin(T*1.1+i*2.),w=1.+.12*pu,hh=.82-.10*pu;vec2 b=q/vec2(w,hh);float d=length(b);vec3 c=vec3(0);
 float rim=-.08+.05*cos(b.x*16.+i);if(q.y>rim*hh){float e=S(1.02,.96,d);c+=col*e*(.16+.95*pow(clamp(d,0.,1.),5.)+.32*S(.55,.0,length(b-vec2(0,.25)))*(.7+.3*pu))+col.zyx*e*.12*S(.05,.0,abs(fract(atan(b.x,b.y)*3.)-.5)*d-.02);}
 else{for(int k=0;k<(D>.5?9:5);k++){float f=float(k)/(D>.5?8.:4.)*2.-1.,y=-q.y,x=f*.78*w+sin(y*2.6-T*1.3+f*3.+i)*.13*y+f*y*.05,l=1.7+1.5*h1(float(k)+i*7.);c+=col*S(.045,.0,abs(q.x-x))*S(l,.1,y)*.42;}
  for(int k=0;k<3;k++){float f=float(k)-1.,y=-q.y,x=f*.22+sin(y*3.6-T*1.5+f+i)*.12*y;c+=col.yzx*.55*S(.13*(1.-y/2.2),.0,abs(q.x-x-sin(y*17.+f)*.03))*S(2.,.2,y)*.42+col*.0;}}
 return c+col*.10*exp(-dot(q,q)*1.1);}
vec3 scene(vec2 p){p+=M*.012;float A=R.x/R.y*.5,y=p.y+.5;vec3 c=mix(vec3(.004,.018,.052),vec3(.010,.17,.27),pow(y,1.7));vec2 su=vec2(.12*sin(T*.03),.86);vec2 d=p-su;float an=atan(d.x,-d.y),ry=0.;ry+=fbm(vec2(an*7.+T*.035,T*.04))*.7;ry+=ns(vec2(an*21.-T*.05,3.))*.4;c+=vec3(.16,.62,.70)*pow(ry,3.2)*S(1.45,.15,length(d))*.95;c+=vec3(.25,.7,.75)*exp(-length(d*vec2(.8,1.3))*4.2)*.75;
 float cur=fbm(vec2(p.x*1.5-T*.03,p.y*4.+fbm(p*2.+T*.03)*2.));c+=vec3(.02,.12,.16)*S(.45,.8,cur)*.6;
 for(int l=0;l<(D>.5?4:2);l++){float f=float(l),k=9.+f*8.;vec2 g=(p+vec2(sin(T*.05+f)*.06,-T*(.006+.004*f)))*k,i=floor(g),r=h22(i+f*17.);vec2 q=fract(g)-.5-(r-.5)*.8;float gl=.4+.6*pow(.5+.5*sin(T*(.4+r.x)+r.y*30.),3.);c+=mix(vec3(.25,.95,.85),vec3(.35,.55,1.),r.x)*step(.55,r.y)*S(.10+.03*f,.0,length(q))*gl*.36/(1.+f*.35);}
 float t=T*.012;for(int i=0;i<(D>.5?5:3);i++){float f=float(i);vec3 col=i==0?vec3(.55,.62,1.):i==1?vec3(1.,.48,.72):i==2?vec3(.35,.95,.90):i==3?vec3(.80,.55,1.):vec3(.45,.8,1.);float sd=mod(f,2.)*2.-1.;vec2 a=vec2(sd*A*(.42+.36*h1(f+3.))+sin(T*.07+f*2.)*.05,fract(h1(f+1.)+t*(1.+.5*h1(f)))*1.9-.85);c+=jelly(p,a,.085+.075*h1(f*3.+.5)*(i<2?1.4:.55),f+1.,col)*(i<2?1.:.6);}
 for(int i=0;i<(D>.5?14:7);i++){float f=float(i),sx=(f/(D>.5?13.:6.)*2.-1.)*A*1.05+h1(f)*.06,ht=.16+.30*h1(f+6.)*S(.15,.9,abs(sx)/A)+.04,yy=p.y+.52;if(yy<ht){float x=sx+sin(yy*7.-T*.5+f)*.025*yy*5.,w=.011*(1.-yy/ht)+.002+.010*S(.55,.95,sin(yy*46.+f*3.))*(1.-yy/ht);c=mix(c,vec3(.006,.05,.062)+vec3(.0,.10,.09)*h1(f+2.)*yy,S(w,w-.004,abs(p.x-x)));}}
 float gr=-.455+.035*fbm(vec2(p.x*3.,1.));c=mix(c,vec3(.004,.022,.035),S(gr+.02,gr-.01,p.y));vec2 cg=vec2(p.x*26.,p.y*26.),ci=floor(cg);vec2 cr=h22(ci);float gw=S(.30,.0,length(fract(cg)-.5-(cr-.5)*.6))*step(.55,cr.x)*S(gr+.05,gr-.03,p.y);c+=mix(vec3(.10,.95,.72),vec3(.75,.35,1.),cr.y)*gw*(.35+.65*sin(T*.6+cr.x*40.)*sin(T*.6+cr.x*40.))*(.3+.7*P);return c;}`;

/* prettier-ignore */
export const MOUNTAIN = `
float ridge(float x,float s,float f){float v=0.,a=.5;x=x*f+s;for(int i=0;i<OCT+1;i++){v+=a*(1.-abs(ns(vec2(x,s))*2.-1.));x=x*2.07+3.;a*=.46;}return v;}
vec3 sky(float y,float t){vec3 a=t<.5?mix(vec3(.97,.69,.52),vec3(.75,.88,.95),S(0.,.42,t)):mix(vec3(.75,.88,.95),vec3(.98,.52,.33),S(.55,.93,t)),b=t<.5?mix(vec3(.32,.42,.66),vec3(.24,.52,.82),S(0.,.42,t)):mix(vec3(.24,.52,.82),vec3(.17,.17,.38),S(.55,.98,t));return mix(a,b,S(-.05,.5,y));}
vec3 scene(vec2 p){p+=M*.008;float A=R.x/R.y*.5,t=P;bool wet=V==1,snow=V==2;vec3 c=sky(p.y,t);vec2 su=vec2(mix(-A*.72,A*.74,t),-.02+.40*sin(3.1416*clamp(t*.94+.03,0.,1.)));float d=length(p-su);vec3 sc=mix(vec3(1.,.97,.88),vec3(1.,.70,.42),S(.25,.5,abs(t-.5)));if(!wet)c+=sc*(S(.040,.036,d)*.9+.055/(d*3.+.10)*.55);
 vec2 q=vec2(p.x*1.5+T*.010,p.y*4.2);float cl=fbm(q+fbm(q*1.7+T*.012)*.8);float cv=wet?S(.22,.55,cl):S(.48,.80,cl);vec3 cc=mix(sky(-.05,t)*1.05,vec3(1.),.45);if(wet)cc*=vec3(.60,.64,.70);c=mix(c,cc,cv*S(-.12,.12,p.y)*.88);if(wet)c=mix(c,vec3(.50,.55,.61),.35);
 vec3 hz=mix(sky(.02,t),sc,.12);if(wet)hz=vec3(.60,.65,.70);float ni=S(.80,1.,t)*.35+S(.12,.0,t)*.2;
 for(int i=0;i<5;i++){float f=float(i),k=f/4.,off=M.x*.02*k,hh=.20-.125*f+(.24-.03*f)*(ridge(p.x+off,f*7.3+2.,1.1+f*.42)-.52)*1.5;float m=S(.0018,-.0018,p.y-hh);if(m<=0.&&i<3)continue;float dy=max(0.,hh-p.y);vec3 rc=mix(mix(vec3(.36,.47,.62),vec3(.055,.15,.125),k),hz,(1.-k)*.52);
  float e=.03,sl=ridge(p.x+off+e,f*7.3+2.,1.1+f*.42)-ridge(p.x+off-e,f*7.3+2.,1.1+f*.42);float lit=clamp(.5+sl*clamp((p.x-su.x)*3.,-1.,1.)*4.,0.,1.);float tex=fbm(rot(.7)*vec2(p.x*9.,dy*13.)+f*5.+fbm(p*14.)*.8);rc*=.78+.42*lit*tex*1.4;
  float line=(snow?.32:.07+.03*f)-f*.012;if(i<3||snow){float sn=S(.03,-.03,dy-line*(.35+tex*1.1));rc=mix(rc,mix(hz,vec3(.96,.97,1.),.7)*(.72+.32*lit),sn*(i<2||snow?.92:.5));}
  
  rc=mix(rc,rc*vec3(.42,.46,.72),ni);c=mix(c,rc,m);float mist=fbm(vec2(p.x*2.1-T*.013*(1.+k),p.y*7.+f*3.));c=mix(c,hz,m*S(.05,.26-.02*f,dy)*S(.22,.65,mist)*(wet?.95:.72)*(1.-k*.35));
  if(i>=3){float z=i==3?34.:15.,hs=i==3?.055:.125;for(int j=-1;j<=1;j++){float id=floor((p.x+off)*z)+float(j),r=h1(id*1.37+f*50.);if(r<.22)continue;float bx=(id+.5+(r-.5)*.8)/z,by=.20-.125*f+(.24-.03*f)*(ridge(bx,f*7.3+2.,1.1+f*.42)-.52)*1.5-.012,ht=hs*(.65+.6*r),yy=(p.y-by)/ht;if(yy<-.1||yy>1.)continue;float tier=fract(yy*6.),w=ht*.24*(1.-yy)*(.55+.55*(1.-tier));float sway=sin(T*.6+id)*.0016*yy;float tm=S(.0016,-.0016,abs(p.x+off-bx-sway)-w-.0012);vec3 tc=mix(i==3?vec3(.09,.21,.18):vec3(.028,.085,.068),hz,i==3?.22:.03);if(snow)tc=mix(tc,vec3(.90,.94,1.),S(.55,.9,1.-tier)*.75);tc=mix(tc,tc*vec3(.45,.5,.75),ni);c=mix(c,tc,tm);}}}
 for(int i=0;i<5;i++){float f=float(i);vec2 a=vec2(mod(f*.05+T*.011+.4,A*2.4)-A*1.2,.25+.02*sin(T*.1+f)+f*.012*(mod(f,2.)*2.-1.));vec2 b=(p-a)*70.;float wg=abs(b.y-abs(b.x)*.55*sin(T*2.+f)-.0);if(!wet)c=mix(c,vec3(.10,.12,.18),S(.16,.04,wg)*S(1.,.7,abs(b.x))*.65);}
 if(V>0)for(int l=0;l<(D>.5?3:2);l++){float f=float(l);if(wet){vec2 u=rot(.07)*p*vec2(48.+22.*f,1.7+f*.3);u.y+=T*(2.6+f*.5);vec2 i=floor(u);c+=vec3(.75,.8,.85)*step(.86,h2(i))*S(.35,.0,abs(fract(u.x)-.5))*S(0.,.4,fract(u.y))*S(1.,.5,fract(u.y))*.13;}else{vec2 u=(p+vec2(sin(T*.3+f+p.y*3.)*.02,T*(.035+.015*f)))*(11.+9.*f),i=floor(u),r=h22(i+f*9.);c=mix(c,vec3(1.),S(.12,.02,length(fract(u)-.5-(r-.5)*.7))*step(.4,r.x)*.85);}}
 return c*.94;}`;

/* prettier-ignore */
export const CYBER = `
float line(vec2 p,vec3 a,vec3 b){vec2 u=a.xy/(3.2+a.z),v=b.xy/(3.2+b.z);return seg(p,u*1.6,v*1.6);}
vec3 scene(vec2 p){p+=M*.014;float A=R.x/R.y*.5,hz=-.10;vec3 cy=vec3(.10,.92,.86),mg=vec3(.96,.24,.62),am=vec3(1.,.72,.25);vec3 c=mix(vec3(.010,.030,.050),vec3(.018,.012,.040),S(-.1,.5,p.y));c+=vec3(.02,.20,.22)*exp(-abs(p.y-hz)*7.);
 for(int l=0;l<3;l++){float f=float(l),z=7.+f*4.5,x=p.x*z+f*5.3+M.x*.05*f,i=floor(x),r=h1(i+f*41.),ed=S(.12,.95,abs((i+.5-f*5.3)/z)/A),hh=hz+(.05+.36*r*ed)*(1.-f*.22),b=step(p.y,hh)*step(hz,p.y);if(b>0.){c=mix(c,mix(vec3(.012,.05,.07),vec3(.012,.022,.045),f*.5),.94);vec2 w=vec2(fract(x)*7.,p.y*64.),wi=floor(w);float on=step(.74,h2(wi+i*3.+f*19.));vec3 k=h1(i*3.+f)>.62?mg:h1(i*5.+f)>.8?am:cy;vec2 wf=abs(fract(w)-.5);c+=k*on*step(max(wf.x,wf.y),.30)*.30*(.6+.4*sin(T*.4+h2(wi)*30.));float eg=S(.035,.0,min(fract(x),1.-fract(x)));c+=k*eg*.16*(.4+.6*S(.06,.0,abs(fract(p.y*1.5-T*.10+r)-.5)));c+=k*S(.004,.0,abs(p.y-hh))*.7;}}
 if(p.y<hz){float z=.11/(hz-p.y),x=p.x*z*3.;vec2 g=vec2(x*1.3,z*1.8+T*.16),f=abs(fract(g)-.5);float w=.010+.022*z*.35;float ln=max(S(.5-w-.012*z,.5,f.x),S(.5-w-.03*z,.5,f.y)),fade=exp(-z*.34);c=mix(c,vec3(.008,.022,.036),.86);c+=cy*ln*fade*.50;vec2 gi=floor(g+.5);float ps=fract(z*.30+T*.12*(.5+h1(gi.x*3.))+h1(gi.x)*5.);c+=mix(cy,mg,step(.55,h1(gi.x+9.)))*S(.5-w-.02,.5,f.x)*S(.10,.0,ps)*fade*2.2;vec2 tl=h22(floor(g)+.5);c+=cy*step(.93,tl.x)*fade*.14*(.5+.5*sin(T*.8+tl.y*20.));c+=cy*exp(-(hz-p.y)*26.)*.16;}
 for(int l=0;l<(D>.5?3:1);l++){float f=float(l),z=24.+16.*f,x=p.x*z,i=floor(x),r=h1(i+f*77.);if(r>.80&&abs(p.x)>.30){float sp=.12+.22*h1(i+3.),y=p.y*22.+T*sp*22.*.55,ci=floor(y),fy=fract(y);float hd=fract(p.y*.8+T*sp*.44+r*9.);vec2 b=vec2(fract(x),fy)*vec2(3.,5.);float on=step(.45,h2(floor(b)+ci*7.+i*13.+floor(T*1.2+r*9.)))*step(max(abs(fract(b.x)-.5),abs(fract(b.y)-.5)),.38)*step(.12,fract(x))*step(fract(x),.88)*step(.12,fy);c+=mix(cy,mg,step(.93,r))*on*pow(1.-hd,3.)*S(hz,hz+.14,p.y)*.52/(1.+f*.5);}}
 vec2 q=p-vec2(0,.045);float a=atan(q.y,q.x),d=length(q);for(int i=0;i<4;i++){float f=float(i),r=.335+.030*f,w=a*(i==1?-1.:1.)+T*(.05+.025*f)*(mod(f,2.)*2.-1.)+f;float ds=i==0?1.:i==1?step(.35,fract(w*9./6.2832*2.)):i==2?step(.80,fract(w*60./6.2832)):S(.2,.22,fract(w*3./6.2832));c+=mix(cy,mg,i==3?1.:0.)*S(.0024,.0,abs(d-r)-(i==2?.007:.0008))*ds*(i==2?.22:.42);}
 float pa=mod(1.5708-a,6.2832)/6.2832;c+=am*S(.003,.0,abs(d-.320)-.0012)*step(pa,P)*.85;
 for(int s=0;s<(D>.5?4:2);s++){float f=float(s),sd=mod(f,2.)*2.-1.;vec2 at=vec2(sd*A*(.62+.17*h1(f+2.)),.24-.24*floor(f*.5)+.02*sin(T*.4+f));vec2 k=(p-at)*(s<2?5.2:8.5);if(length(k)<1.1){mat2 r1=rot(T*.21+f),r2=rot(T*.16+f*2.);float m=9.;vec3 v[6];v[0]=vec3(1,0,0);v[1]=vec3(-1,0,0);v[2]=vec3(0,1,0);v[3]=vec3(0,-1,0);v[4]=vec3(0,0,1);v[5]=vec3(0,0,-1);for(int i=0;i<6;i++){v[i].xz=r1*v[i].xz;v[i].yz=r2*v[i].yz;}for(int i=0;i<6;i++)for(int j=i+1;j<6;j++)if(i/2!=j/2)m=min(m,line(k,v[i],v[j]));vec3 kc=s==1?mg:cy;c+=kc*(S(.014,.0,m)*.8+.010/(m+.03)*.32*S(1.1,.6,length(k)));}}
 c*=.95+.05*sin(gl_FragCoord.y*1.6);float sw=fract(T*.045)*1.6-.8;c+=cy*exp(-pow((p.y-sw)*42.,2.))*.022;return c;}`;

/* prettier-ignore */
export const FOREST = `
vec3 leafc(float r){return V==0?mix(vec3(.42,.70,.26),vec3(.96,.70,.80),step(.55,r)):V==1?mix(vec3(.16,.48,.18),vec3(.44,.68,.22),r):V==2?mix(vec3(.88,.36,.10),vec3(.96,.72,.18),r):mix(vec3(.86,.92,.97),vec3(.62,.74,.82),r);}
float crown(vec2 q,float g,float s){float d=9.;for(int i=0;i<7;i++){float f=float(i),a=f*.9+s;vec2 c=vec2(cos(a)*.62*step(.5,f),sin(a)*.42*step(.5,f)+.05*sin(T*.5+f+s)*.3);d=min(d,length(q-c)-(.50+.14*h1(f+s)));}return d+(fbm(q*3.4+s*9.)-.5)*.34;}
void tree(inout vec3 c,vec2 p,vec2 at,float g,float s,float dim){float H=.40*g;vec2 q=p-at;float sw=sin(T*.45+s)*.008*q.y/.4;q.x-=sw+.02*sin(q.y*9.+s)*g;if(q.y>-.02&&q.y<H*1.02){float w=(.017*(1.-q.y/H*.72)+.012*exp(-q.y*38.))*g+.0012;vec3 b=mix(vec3(.14,.085,.055),vec3(.40,.27,.17),S(-w,w,q.x)*.7+.3*ns(vec2(q.x*160.,q.y*28.)));c=mix(c,b*dim,S(.0018,-.0018,abs(q.x)-w));}
 for(int i=0;i<4;i++){float f=float(i),sd=mod(f,2.)*2.-1.;vec2 a=vec2(0,H*(.48+.13*f)),b=a+vec2(sd*.12,.085)*g*(1.-.1*f);c=mix(c,vec3(.22,.14,.09)*dim,S(.004*g+.001,.002*g,seg(q,a,b))*S(.10,.25,g));}
 for(int k=0;k<3;k++){float f=float(k);vec2 u=(q-vec2((f-1.)*.105*g*(f==1.?0.:1.),H*(f==1.?1.13:.90)))/(.155*g*(f==1.?1.12:.86));if(length(u)<1.7){float d=crown(u,g,s+f*3.);vec2 lg=q*62./sqrt(g+.1);float lf=ns(lg)*.6+ns(lg*2.1)*.4;vec3 l=leafc(V==0?S(.62,.70,lf)*.62+.1:h1(floor(lf*7.)+f))*(.40+.62*S(-.7,.8,u.y+u.x*.35)+.30*(lf-.5));float m=S(.03,-.03,d+(lf-.5)*.20)*(V==3?S(.42,.56,lf+.08):1.);c=mix(c,l*dim,m);}}}
vec3 scene(vec2 p){p+=M*.010;float A=R.x/R.y*.5;vec3 hi=V==0?vec3(.93,.95,.78):V==1?vec3(.80,.93,.62):V==2?vec3(.99,.84,.58):vec3(.86,.92,.97),lo=V==0?vec3(.35,.55,.42):V==1?vec3(.14,.38,.26):V==2?vec3(.45,.25,.17):vec3(.42,.53,.64);float ev=S(.55,1.,P);hi=mix(hi,vec3(.98,.66,.42),ev*.65);lo=mix(lo,lo*vec3(.55,.55,.85),ev);
 vec2 su=vec2(-A*.38,.47);vec3 c=mix(lo,hi,exp(-length((p-su)*vec2(.75,1.))*1.75));
 for(int l=0;l<4;l++){float f=float(l),k=f/3.,z=5.5-f*.95,x=p.x*z+f*7.7+M.x*.03*f,fogc=0.;vec3 tc=mix(mix(lo,hi,.62),lo*.42,k);for(int j=-1;j<=1;j++){float i=floor(x)+float(j),r=h1(i+f*31.);float cx=i+.5+(r-.5)*.75,w=(.045+.06*r)*(1.+k*.35)*(1.+.7*S(-.12,-.40,p.y));float bd=.05*sin(p.y*5.+r*20.);fogc=max(fogc,S(.03,-.02,abs(x-cx-bd)-w));}float cn=fbm(vec2(x*1.4+f*3.,p.y*4.+T*.02));fogc=max(fogc,S(.44,.58,cn+(p.y-.30+.04*f)*1.5)*(V==3?.22:.85));c=mix(c,mix(tc,V==3?tc:leafc(V==0?cn*.5:cn)*mix(.95,.42,k),S(.05,.35,p.y)*.55),fogc*(.55+.4*k));float gd=-.17-.075*f+.03*fbm(vec2(x*.9,f));c=mix(c,mix(tc,V==3?vec3(.88,.93,.98):leafc(.2),.42)*(.72+.35*fbm(vec2(x*5.,p.y*30.))),S(.01,-.01,p.y-gd));}
 vec2 d=p-su-vec2(0,.12);float an=atan(d.x,-d.y),ry=ns(vec2(an*11.+T*.03,1.))*.6+ns(vec2(an*27.-T*.04,5.))*.4;c+=hi*pow(ry,3.)*S(1.35,.1,length(d))*(.55-.35*ev);
 {vec2 q=(p-vec2(A*.50+.02*sin(T*.05),-.215))*13.;float hd=.5+.5*sin(T*.16);vec2 hp=mix(vec2(-1.05,-.05),vec2(-.82,.80),S(.35,.65,hd));float m=length(q*vec2(.55,1.25))-.40;m=min(m,seg(q,vec2(-.50,.12),hp)-.12);m=min(m,length(rot(-.35)*(q-hp-vec2(-.12,.0))*vec2(.60,1.))-.115);for(int i=0;i<4;i++){float f=float(i),x=(i<2?-.42:.42)+.14*mod(f,2.);m=min(m,seg(q,vec2(x,-.1),vec2(x+.03,-1.02))-.045);}m=min(m,seg(q,hp+vec2(.04,.1),hp+vec2(.20,.36))-.045);for(int i=0;i<2;i++){float f=float(i);vec2 b=hp+vec2(.02+f*.05,.12);m=min(m,seg(q,b,b+vec2(.14-f*.34,.42))-.022);m=min(m,seg(q,b+vec2(.07-f*.17,.21),b+vec2(-.08-f*.1,.44))-.018);}c=mix(c,mix(lo*.62,vec3(.36,.22,.13),.45),S(.03,-.02,m)*.92);}
 float gl=-.345+.02*sin(p.x*3.+1.);float sh=mix(.30,1.,S(0.,1.,P));tree(c,p,vec2(-A*.60,gl-.01),sh*1.42,2.,.95);if(P>.33)tree(c,p,vec2(A*.80,gl),S(.33,1.15,P)*1.30,5.,.92);if(P>.60)tree(c,p,vec2(-A*.92,gl+.02),S(.60,1.3,P)*1.2,8.,.85);
 if(p.y<gl+.05){float gr=0.;for(int l=0;l<2;l++){float f=float(l),z=95.-30.*f,x=p.x*z+sin(T*.7+p.x*5.)*.6*(p.y-gl+.05)*18.,i=floor(x),r=h1(i+f*9.);gr=max(gr,step(p.y,gl-.03*f+.05*r*(1.-abs(fract(x)-.5)*2.)));}vec3 g=(V==3?vec3(.86,.92,.98):V==2?vec3(.52,.36,.14):vec3(.13,.32,.13))*(.55+.55*fbm(vec2(p.x*13.,p.y*32.)));g*=1.-.45*ev;c=mix(c,g,gr);if(V==0){vec2 fg=p*vec2(24.,30.),fi=floor(fg),fr=h22(fi);c=mix(c,mix(vec3(1.,.85,.35),vec3(.95,.55,.75),fr.y),S(.17,.08,length(fract(fg)-.5-(fr-.5)*.5))*step(.72,fr.x)*step(p.y,gl));}}
 int nl=D>.5?20:8;for(int i=0;i<nl;i++){float f=float(i),t=T*(.030+.02*h1(f))+h1(f+3.);if(V==1&&i>4)break;vec2 a=vec2((h1(f*7.)-.5)*A*2.2+sin(T*.6+f*3.)*.05,.56-fract(t)*1.1);vec2 q=rot(T*.9*(h1(f+4.)-.3)+f)*(p-a);float r=V==3?.0045:.0095;q.y*=V==3?1.:1.9;c=mix(c,leafc(h1(f+9.))*(V==3?1.15:1.05),S(r,r*.6,length(q)));}
 if(V!=3)for(int i=0;i<(D>.5?16:7);i++){float f=float(i);vec2 a=vec2((h1(f+61.)-.5)*A*1.9+sin(T*.21+f*4.)*.09,-.30+.36*h1(f+71.)+cos(T*.27+f*2.)*.04);float b=pow(.5+.5*sin(T*(.7+h1(f))+f*5.),2.),d2=length(p-a);c+=vec3(1.,.90,.42)*b*(S(.005,.0,d2)+.0011/(d2*d2*30.+.004)*S(.08,.0,d2))*(.35+.65*ev);}
 return c*.96;}`;

/* prettier-ignore */
export const FLOW = `
vec3 scene(vec2 p){float br=.5-.5*cos(T*6.2832/11.);vec2 q=p*1.15;q+=.32*vec2(sin(q.y*2.1+T*.09),cos(q.x*1.8-T*.08));q+=.22*vec2(sin(q.y*3.7-T*.07+1.),cos(q.x*3.1+T*.06));float a=.5+.5*sin(q.x*2.2+T*.05),b=.5+.5*sin(q.y*2.6-T*.04+a*2.);vec3 c1=vec3(.055,.25,.17),c2=vec3(.14,.52,.36),c3=vec3(.93,.80,.58),c4=vec3(.10,.23,.33);vec3 c=mix(mix(c1,c2,a),mix(c4,c3,pow(b,2.4)),b*.62);c=mix(c,c*vec3(1.12,.92,.84),P*.6);
 float m=0.;for(int i=0;i<(D>.5?6:4);i++){float f=float(i);vec2 o1=vec2(sin(T*.05*(1.+f*.13)+f*2.1)*.62*R.x/R.y*.6,cos(T*.043*(1.+f*.17)+f*1.7)*.33);m+=(.018+.012*h1(f))*(1.+.35*br)/(dot(p-o1,p-o1)+.004);}float e=S(.30,1.5,m),hl=S(.9,3.4,m);c=mix(c,mix(c2,c3,.30+.55*a)*1.08,e*.55);c+=vec3(1.,.9,.7)*hl*.16;c*=.84+.20*br;return c*(1.05-.35*dot(p,p));}`;

/** `still` is the second that makes the best picture. */
export const CODE = {
  cosmic: { code: COSMIC, still: 30 },
  zen: { code: ZEN, still: 12 },
  study: { code: STUDY, still: 8 },
  ocean: { code: OCEAN, still: 25 },
  mountain: { code: MOUNTAIN, still: 10 },
  cyber: { code: CYBER, still: 18 },
  forest: { code: FOREST, still: 14 },
  flow: { code: FLOW, still: 20 },
};

// One raymarched scene per term. The renderer defines M (term), SC (scene) and FXV (-1: the effect follows the divider).
// R = resolution, T = time, S = divider position, 0 to 1. Pixels right of S are drawn with the effect on.
precision highp float;
uniform vec2 R;
uniform float T,S;
float on,fx,id;
float h1(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+1.7;a*=.5;}return s;}
float bx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float neon(vec3 p){p.y-=1.35;p.z+=.1;float a=length(vec2(length(p.xy)-.72,p.z))-.045;vec2 q=p.xy;float z1=bx(vec3(ro(-.42)*(q-vec2(.07,.2)),p.z),vec3(.045,.3,.04),.03),z2=bx(vec3(ro(-.42)*(q-vec2(-.07,-.2)),p.z),vec3(.045,.3,.04),.03),z3=bx(p,vec3(.2,.045,.04),.03);return min(a,min(z1,min(z2,z3)));}
float head(vec3 p){p.y+=.11;vec3 a=vec3(abs(p.x),p.yz);
 float d=el(p-vec3(0,.92,-.02),vec3(.8,.73,.72));
 d=sm(d,el(a-vec3(.52,.66,.16),vec3(.36,.26,.36)),.18);
 d=sm(d,el(p-vec3(0,.68,.66),vec3(.25,.2,.42)),.2);
 vec3 e=a-vec3(.4,1.4,-.06);e.xy=ro(-.2)*e.xy;
 float k=clamp((e.y+.1)/.92,0.,1.),w=mix(.3,.005,k*k*.45+k*.55)*smoothstep(-.42,-.05,e.y);
 float r=(length(vec2(e.x,e.z*2.1))-w)*.5;r=max(r,abs(e.y-.22)-.62);
 float i=(length(vec2(e.x,(e.z-.17)*1.5))-w*.72)*.6;r=max(r,-max(i,-e.y-.12));
 return sm(d,r-.012,.07);}
float eyes(vec3 p){return length((vec3(abs(p.x),p.yz)-vec3(.33,.97,.6))*vec3(1.,1.08,1.))-.15;}
float nose(vec3 p){return length((p-vec3(0,.76,1.05))*vec3(.8,1.1,1.))-.09;}
vec3 fox(vec3 p,float f){vec3 c=mix(vec3(.36,.085,.035),vec3(.88,.27,.12),f);
 c=mix(c,vec3(.88,.79,.65),smoothstep(.86,.7,p.y+.32*max(abs(p.x)-.3,0.)-.1*smoothstep(.6,1.,p.z))*smoothstep(-.1,.25,p.z));
 return mix(c,vec3(.09,.04,.03),smoothstep(1.8,1.98,p.y));}
// Nearest and second nearest face of an icosahedron.
vec2 ico(vec3 k){vec3 a=abs(k);vec4 f=vec4(dot(a,vec3(.5774)),dot(a,vec3(0.,.3568,.9342)),dot(a,vec3(.9342,0.,.3568)),dot(a,vec3(.3568,.9342,0.)));float m=max(max(f.x,f.y),max(f.z,f.w)),n=-9.;
 n=max(n,f.x<m?f.x:n);n=max(n,f.y<m?f.y:n);n=max(n,f.z<m?f.z:n);n=max(n,f.w<m?f.w:n);n=max(n,max(f.y-.7136*min(a.y,9.),max(f.z-.7136*a.z,f.w-.7136*a.x)));return vec2(m,n);}
float cap(vec3 p,float h,float r){p.y-=clamp(p.y,r,h);return length(p)-r;}
float danger(vec3 q){q.y-=.78;q.xy=ro(.3)*q.xy;vec3 a=abs(q);vec3 v=vec3(0.,.5257,.8507),w=vec3(.5257,.8507,0.),x=vec3(.8507,0.,.5257);if(dot(a,w)>dot(a,v))v=w;if(dot(a,x)>dot(a,v))v=x;float h=dot(a,v),r=length(a-v*h);return min(length(q)-.45,max(dot(vec2(r,h-.86),vec2(.93,.36)),-h)*.85)-.01;}
vec2 post(float k){float s=mod(k,2.)*2.-1.,j=floor(k/2.);return fx>.5?vec2(s*(.62+.3*j),-3.1+1.12*j):vec2((h1(vec3(k,2.,5.))-.5)*4.8,-3.2+h1(vec3(k,7.,1.))*4.6);}
float ledge(vec3 p){float d=bx(p-vec3(-1.25,.55,-.55),vec3(.34,.07,.22),.02);d=min(d,bx(p-vec3(-.45,1.1,-.55),vec3(.34,.07,.22),.02));d=min(d,bx(p-vec3(.4,1.65,-.55),vec3(.34,.07,.22),.02));d=min(d,bx(p-vec3(1.15,2.2,-.55),vec3(.34,.07,.22),.02));return min(d,bx(p-vec3(.35,2.72,-.55),vec3(.34,.07,.22),.02));}
float pickup(vec3 p){p-=vec3(.75,0.,.75);float d=cap(p,.5,.21);return min(d,bx(p-vec3(0,.76,0),vec3(.09,.09,.09),.02));}
vec3 beacon=vec3(.95,4.05,-3.);
float puddle(vec3 p){vec2 q=p.xz+(vec2(ns(p*1.7),ns(p*1.7+7.))-.5)*.75;float d=min(length((q-vec2(.15,1.75))*vec2(.55,1.)),min(length((q-vec2(-1.95,.55))*vec2(.8,1.)),length((q-vec2(2.05,.2))*vec2(.85,1.))));return min(1.,d*.75+.02*ns(p*14.));}
float slam(){return fract(T/1.6-1.07);}
float ob(vec3 p){
 if(SC==0){float d=length(p-vec3(0,1.05,0))-1.;if(d<.5&&fx>.5)d=(d-(fbm(p*1.9+3.)-.47)*.5)*.6;return d;}
 if(SC==1){p.y-=.95;p.xz=ro(.6+.25*sin(T*.35))*p.xz;return bx(p,vec3(.95),.07);}
 if(SC==2)return length(p-vec3(0,1.02,0))-1.;
 if(SC==3){vec3 q=p;q.xz=ro(.35)*q.xz;float d=bx(q-vec3(-.75,.55,-.2),vec3(.55),.05);d=min(d,bx(q-vec3(.5,.75,-.5),vec3(.6,.75,.5),.05));d=min(d,length(p-vec3(.35,.38,.72))-.38);d=min(d,length(p-vec3(-.45,.27,.95))-.27);return min(d,bx(q-vec3(-.7,1.33,-.25),vec3(.33,.24,.33),.04));}
 if(SC==4){float d=1e3;for(int i=0;i<4;i++)d=min(d,bx(p-vec3(-1.75+.12*float(i),1.,-1.15+.62*float(i)),vec3(.085,1.,.085),.03));d=min(d,bx(vec3(ro(-.19)*(p.xz-vec2(-1.57,-.22)),p.y-1.5).xzy,vec3(.05,.07,1.15),.03));return min(d,length(p-vec3(1.15,.4,-1.1))-.4);}
 if(SC==7){float d=length(p-vec3(.1,.45,0))-.75;d=min(d,length(p-vec3(-1.25,.1,.6))-.4);return min(d,length(p-vec3(1.25,.05,.7))-.33);}
 if(SC==9){float d=1e3;for(int i=0;i<3;i++){vec3 q=p-vec3(float(i)*1.5-2.,1.1,-1.4+.35*float(i));d=min(d,bx(q,vec3(.26,1.1,.26),.03));}return min(d,bx(p-vec3(.75,.35,.35),vec3(.42,.35,.35),.04));}
 if(SC==10)return min(neon(p),min(bx(p-vec3(0,1.35,-.5),vec3(1.5,.98,.08),.04),bx(p-vec3(0,.2,-.5),vec3(.1,.4,.08),.02)));
 if(SC==11)return min(length(p-vec3(0,1.02,0))-1.,length(vec2(length(p.xz)-1.25,p.y-.13))-.12);
 if(SC==12){float d=bx(p-vec3(-1.45,1.05,-.1),vec3(.07,1.05,1.2),.02);d=min(d,bx(p-vec3(1.45,1.05,-.1),vec3(.07,1.05,1.2),.02));d=min(d,length(p-vec3(-.45,.52,.2))-.5);return min(d,bx(p-vec3(.6,.6,-.2),vec3(.36,.6,.36),.04));}
 if(SC==13){float d=bx(p-vec3(-1.35,1.5,-.6),vec3(.13,1.5,.13),.04);d=min(d,bx(p-vec3(0.,1.9,-1.1),vec3(.13,1.9,.13),.04));d=min(d,bx(p-vec3(1.35,1.2,-.5),vec3(.13,1.2,.13),.04));return min(d,length(p-vec3(.55,.34,.5))-.34);}
 if(SC==14){float d=length(p-vec3(0,.87,0))-.85;d=min(d,bx(p-vec3(-1.35,.4,.85),vec3(.32,.4,.32),.04));d=min(d,length(p-vec3(1.2,.36,.95))-.36);return min(d,bx(p-vec3(.35,.2,1.35),vec3(.2),.03));}
 if(SC==17){vec3 k=p-vec3(0,1.05,0);if(fx>.5){float m=ico(k).x;return m-.86;}float d=length(k)-1.;return d;}
 if(SC==20||SC==27){float d=1e3;for(int i=0;i<6;i++){float k=float(i),x=p.x+k*.63,c0=floor(x/1.25+.5),s=x>c0*1.25?1.:-1.;for(int j=0;j<2;j++){float c=c0+s*float(j),h=SC==27?.3+h1(vec3(c,k,3.))*.42+k*.05:.55+h1(vec3(c,k,3.))*1.1+k*.42;d=min(d,bx(vec3(x-c*1.25,p.y-h,p.z-1.2+k*2.1),vec3(.4+.12*h1(vec3(k,c,7.)),h,.4),.02));}}if(SC==27&&fx>.5){vec3 q=p-vec3(beacon.x,0,beacon.z);float w=mix(.42,.16,clamp(q.y/3.7,0.,1.));d=min(d,bx(q-vec3(0,1.85,0),vec3(w,1.85,w),.02)*.9);d=min(d,length(p-beacon)-.27);}return d*.9;}
 if(SC==25){float d=bx(p-vec3(0,1.2,-4.3),vec3(.8,1.2,.14),.03);for(int i=0;i<8;i++){vec2 c=post(float(i));d=min(d,bx(p-vec3(c.x,.3,c.y),vec3(.1,.3,.1),.03));}return d;}
 if(SC==26){float d=bx(p-vec3(0,1.75,-1.05),vec3(2.1,1.75,.3),.03);d=min(d,bx(p-vec3(-1.35,2.1,-.75),vec3(.38,.5,.1),.03));d=min(d,bx(p-vec3(1.35,.85,-.75),vec3(.42,.55,.1),.03));d=min(d,bx(p-vec3(-.5,2.75,-.75),vec3(.3,.22,.1),.03));d=min(d,length(vec2(p.x-.25,p.z+.68))-.07);d=max(d,p.y-3.5);return min(d,ledge(p));}
 if(SC==28){float x=p.x-1.55*clamp(floor(p.x/1.55+.5),-1.,1.);float d=max(bx(p-vec3(0,1.4,-1.5),vec3(2.7,1.4,.16),.02),-bx(vec3(x,p.y-.7,p.z+1.5),vec3(.42,.95,.6),.02));d=min(d,bx(p-vec3(.78,1.4,-2.3),vec3(.05,1.4,.7),.01));d=min(d,bx(p-vec3(2.65,1.4,-2.3),vec3(.05,1.4,.7),.01));return min(d,bx(p-vec3(0,1.4,-3.),vec3(2.7,1.4,.1),.02));}
 if(SC==29){vec3 q=p;float i=clamp(floor(p.x/1.5+.5),-1.,1.);q.x-=i*1.5;if(fx<.5)return cap(q,1.05,.44);if(i<-.5){vec3 e=vec3(abs(q.x)-.36,q.y-1.2,q.z);return sm(length(q-vec3(0,.64,0))-.64,length(e)-.2,.08);}if(i<.5)return min(bx(q-vec3(0,.62,0),vec3(.56,.62,.42),.05),bx(q-vec3(0,1.42,0),vec3(.27,.22,.25),.04));return danger(q);}
 if(SC==30){vec3 q=p-vec3(0,2.55+.05*sin(T*3.),0);float d=min(bx(q,vec3(.62,.42,.62),.06),length(p.xz)-.035);d=max(d,-(p.y-2.1));return min(d,cap(p-vec3(.42,0,.55),.5,.2));}
 if(SC==31){vec3 q=p;float h=abs(sin(T*3.1416)),y=1.75*h,k=0.;if(fx>.5){k=h<.24?mix(-.42,.0,h/.24):.26*sin((h-.24)*4.13)*(1.-h*.6);}float a=1.+k;q.y-=y+.62*a;q/=vec3(1./sqrt(a),a,1./sqrt(a));return(length(q)-.62)*.62;}
 if(SC==32){float ph=slam(),y=.5+1.9*smoothstep(.45,.78,ph)*(1.-pow(smoothstep(.86,1.,ph),2.));return length(p-vec3(0,y,0))-.5;}
 if(SC==34){float d=bx(p-vec3(-1.15,.5,-.5),vec3(.5,.5,.5),.04);d=min(d,bx(p-vec3(-1.05,1.25,-.5),vec3(.32,.25,.32),.04));d=min(d,cap(p-vec3(-.15,0,.15),.62,.27));d=min(d,bx(p-vec3(.95,.75,-.8),vec3(.42,.75,.42),.04));d=min(d,length(p-vec3(-.75,.24,.95))-.24);return min(d,pickup(p));}
 return head(p);}
float map(vec3 p){float o=ob(p);id=p.y<o?0.:1.;return min(o,p.y);}
vec3 nor(vec3 p){vec2 e=vec2(1,-1)*.0012;return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float march(vec3 o,vec3 d,float mx){float t=.02;for(int i=0;i<100;i++){float h=map(o+d*t);if(h<.0008*t+.0003||t>mx)break;t+=h;}return t;}
float shad(vec3 p,vec3 l,float k){float r=1.,t=.03;for(int i=0;i<48;i++){float h=map(p+l*t);r=min(r,k*h/t);t+=clamp(h,.012,.22);if(r<.002||t>7.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<6;i++){float h=.09*float(i);s+=(h-map(p+n*h))*w;w*=.72;}return clamp(1.-1.55*s,0.,1.);}
vec3 L(){return SC==5?normalize(vec3(.35,.75,-1.)):SC==4?normalize(vec3(-.8,.72,-.3)):SC==1?normalize(vec3(-.45,.8,.75)):SC==28||SC==26?normalize(vec3(-.45,.8,.9)):SC==25||SC==27?normalize(vec3(-.6,.7,.25)):SC==8?normalize(vec3(-.8,.7,-.5)):normalize(vec3(-.65,.85,.6));}
vec3 env(vec3 d,float r){vec3 c=mix(vec3(.09,.078,.068),vec3(.03,.026,.024),smoothstep(-.1,.7,d.y));float w=mix(.02,.55,r);c+=vec3(.42,.17,.11)*(1.-smoothstep(0.,.1+w,abs(d.y-.07)))*mix(1.,.5,r);
 float g=max(dot(d,normalize(vec3(-.6,.62,.5))),0.);c+=vec3(1.,.86,.66)*pow(g,mix(500.,4.,sqrt(r)))*mix(9.,.35,sqrt(r));float g2=max(dot(d,normalize(vec3(.8,.45,.35))),0.);c+=vec3(1.,.36,.24)*pow(g2,mix(300.,4.,sqrt(r)))*mix(4.,.22,sqrt(r));return c;}
float bh(vec2 u){vec2 g=abs(fract(u*1.05+.5)-.5);float h=smoothstep(.0,.035,min(g.x,g.y));vec2 q=fract(u*1.05+.5)-.5;q=abs(abs(q)-.0)-vec2(.0);vec2 rv=abs(fract(u*1.05+.5)-.5)-.12;h+=.8*(1.-smoothstep(.03,.055,length(rv)));vec2 r2=abs(fract(u*1.05)-.5);h-=.55*smoothstep(.2,.18,max(r2.x,r2.y));return h+.008*ns(vec3(u*vec2(4.,26.),1.));}
float ca(vec2 p){p=mod(p*2.2,6.2832)-250.;vec2 i=p;float c=1.;for(int n=0;n<5;n++){float t=T*.55*(1.-3.5/float(n+1));i=p+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));c+=1./length(vec2(p.x/(sin(i.x+t)/.005),p.y/(cos(i.y+t)/.005)));}c/=5.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}
vec3 lampP=vec3(.45,3.3,.1);
float cone(vec3 p){vec3 d=p-lampP;float a=-d.y/length(d);return smoothstep(.86,.95,a)/(1.+.12*dot(d,d));}
vec3 shade(vec3 p,vec3 rd,float I){vec3 n=nor(p),l=L(),al,v=-rd;float gr=1.-I,rg=.65,me=0.;vec3 lc=vec3(1.5,1.27,.98),am=vec3(.2,.18,.165),em=vec3(0.);
 al=mix(vec3(.12,.11,.1),vec3(.21,.193,.175),fbm(p*2.));if(SC==0||SC==3||SC==4)al=gr>.5?vec3(.14,.128,.118):vec3(.46,.43,.38);
 if(SC==0&&I>.5){al=vec3(.42,.39,.34);if(fx>.5){float a=fbm(p*3.),b=fbm(p*9.+5.);al=mix(vec3(.2,.19,.17),vec3(.45,.42,.37),a*b*2.6);al=mix(al,vec3(.62,.15,.07),smoothstep(.42,.6,n.y*.55+a*.5));rg=.9;}}
 if(SC==3){am=vec3(.7,.65,.58);lc*=.12;if(I>.5)al=vec3(.62,.58,.5);else al=vec3(.4,.37,.33);}
 if(SC==1&&I>.5){al=vec3(.42,.39,.35);rg=.38;me=.6;if(fx>.5){vec3 q=p;q.y-=.95;float a=.6+.25*sin(T*.35);q.xz=ro(a)*q.xz;vec3 m=n;m.xz=ro(a)*m.xz;vec3 am2=abs(m);float e=.004;vec2 u=am2.y>max(am2.x,am2.z)?q.xz:am2.x>am2.z?q.zy:q.xy;float h=bh(u),hx=bh(u+vec2(e,0))-h,hy=bh(u+vec2(0,e))-h;vec2 g=clamp(vec2(hx,hy)/e*.042,-1.,1.);vec3 b=am2.y>max(am2.x,am2.z)?vec3(g.x,0,g.y):am2.x>am2.z?vec3(0,g.y,g.x):vec3(g.x,g.y,0);b.xz=b.xz*ro(a);n=normalize(n-b);
  if(M==15&&on>.5){float wr=smoothstep(.36,.46,fbm(p*vec3(7.,5.,7.)));vec2 d=u;if(am2.y<=max(am2.x,am2.z)){if(abs(d.y+.6)<.15){al=mix(al,fract((d.x+d.y)*3.2)>.5?vec3(.95,.2,.1):vec3(.03),wr);me*=1.-wr;}float k=neon(vec3(d.x*1.75,(d.y-.22)*1.75+1.35,-.1));if(k<.02){al=mix(al,vec3(.92,.88,.78),wr);me*=1.-wr;}float dr=smoothstep(.09,0.,abs(d.x-.62-.03*ns(vec3(d.y*6.,1.,1.))))*smoothstep(-.7,.75,d.y);al=mix(al,vec3(.3,.11,.03),dr*.85*fbm(p*9.)*1.6);}}}}
 if(M==15&&on>.5&&I<.5){float k=smoothstep(.36,.44,fbm(p*6.));if(abs(p.z+p.x*.25-1.75)<.075)al=mix(al,vec3(.95,.22,.12),k);}
 if(SC==2){float w=puddle(p);rg=.42;if(fx>.5)rg=I>.5?.2:mix(.05,.8,smoothstep(.4,.5,w));if(I>.5){al=vec3(.72,.62,.52);me=1.;}else al=mix(vec3(.075,.068,.063),vec3(.2,.183,.165),rg);}
 bool hd=SC==5||SC==6||SC==8;
 if(SC==11&&I>.5){al=vec3(.98,.5,.25);rg=.2;me=fx>.5?1.:0.;}
 if(SC==12){am=vec3(.1,.14,.14);l=normalize(vec3(.05,1.,.45));lc=vec3(.62,.58,.52);am=vec3(.045,.04,.037);al=vec3(.55);if(I>.5&&p.x<-1.3)al=vec3(.95,.16,.09);if(I>.5&&p.x>1.3)al=vec3(.6,.33,.09);if(fx>.5&&(I<.5||abs(p.x)<1.32)){float a=p.x+1.38,b=1.38-p.x,z=max(abs(p.z+.1)-1.1,0.),pa=smoothstep(-.7*z-.03,.7*z+.03,a),pb=smoothstep(-.7*z-.03,.7*z+.03,b);em+=al*vec3(1.5,.2,.1)*(.3+.7*max(-n.x,0.))/(.42+a*a*1.15+z*z*1.6)*1.45*pa+al*vec3(1.,.68,.2)*(.3+.7*max(n.x,0.))/(.42+b*b*1.15+z*z*1.6)*1.3*pb;em+=al*.04;}}
 if(SC==13){am*=.35;lc*=.12;if(I>.5&&length(p-vec3(.55,.34,.5))>.36)return p.x<-.7?vec3(1.,.55,.2)*1.7:p.x<.7?vec3(1.,.82,.6)*1.5:vec3(1.,.16,.1)*1.9;if(I<.5){al=vec3(.05,.045,.042);rg=.3;}else al=vec3(.6);em+=al*(vec3(1.,.4,.1)*1.4/(.4+dot(p-vec3(-1.35,1.,-.6),p-vec3(-1.35,1.,-.6)))+vec3(1.,.16,.1)*1.2/(.4+dot(p-vec3(1.35,.8,-.5),p-vec3(1.35,.8,-.5)))+vec3(1.,.82,.6)/(.5+dot(p-vec3(0,1.,-1.1),p-vec3(0,1.,-1.1))));}
 if(SC==14&&I>.5){if(length(p-vec3(0,.87,0))<.87){al=vec3(.92);me=1.;rg=.03;}else al=p.x<-.7?vec3(.95,.2,.11):p.x>.7?vec3(.62,.34,.1):vec3(.85,.78,.64);}
 if(SC==17&&I>.5){al=mix(vec3(.24,.22,.19),vec3(.5,.46,.4),fx>.5?.55:fbm(p*3.)*1.2);if(M!=17)al=mix(al,vec3(.62,.15,.07),smoothstep(.5,.68,n.y*.62+(fx>.5?.22:fbm(p*3.)*.5)));rg=.9;}
 if(SC==20){al=vec3(.16,.145,.13);lc*=.55;if(I>.5&&abs(n.y)<.5){vec2 w=vec2(abs(n.z)>.5?p.x:p.z,p.y)*vec2(9.,7.);vec2 g=abs(fract(w)-.5);if(max(g.x,g.y)<.27&&h1(vec3(floor(w),floor(p.z*.5)))>.6)em+=vec3(1.,.42,.24)*.75;}}
 if(hd&&I>.5){vec3 w=p;p.y+=.11;float f=ns(p*vec3(38.,9.,38.))*.6+ns(p*vec3(80.,20.,80.))*.4;if(M==33&&on>.5)f=.75;al=fox(p,f);rg=.8;float ey=eyes(p);if(ey<.02){al=vec3(.012);rg=.04;if(length(p.xy-vec2(p.x>0.?.28:-.38,1.03))<.036)return vec3(1.4);}if(nose(p)<0.){al=vec3(.02);rg=.25;}if(p.x>0.&&abs(ey-.03)<.022){al=vec3(.75,.42,.16);me=1.;rg=.3;}p=w;}
 if(SC==8){lc*=.16;am*=.22;}if(SC==5){am*=.55;lc=vec3(2.4,1.85,1.35);}
 if(SC==7){al=I>.5?vec3(.42,.38,.32):mix(vec3(.2,.19,.165),vec3(.29,.27,.235),fbm(p*5.));am=vec3(.13,.19,.2);lc=vec3(.6,.68,.66);}
 if(SC==9){am*=.3;lc*=.05;}
 if(SC==10){am*=.35;lc*=.1;if(I>.5){float d=neon(p);if(d<.012)return vec3(1.,.26,.15)*2.4;al=vec3(.13,.115,.105);}float d=length(p-vec3(0,1.35,.25));em+=al*vec3(1.,.28,.17)*2.2/(.5+d*d);}
 if(M==33&&on>.5&&I<.5)al=vec3(.17,.155,.14);
 if(SC>=25&&I>.5&&!hd){al=vec3(.36,.33,.29);rg=.7;}
 if(SC==25){lc*=.7;if(I>.5&&p.z<-4.&&abs(p.x)<.5&&p.y<1.95)return vec3(1.6,.3,.17);if(I>.5&&fx>.5&&p.z>-4.)al=vec3(.8,.72,.6);if(I<.5&&fx>.5&&p.z>-4.1)al=mix(al,vec3(.95,.09,.05),smoothstep(.05,.035,abs(abs(p.x)-.36-.17*(p.z+3.1))));em+=al*vec3(1.,.27,.15)*1.3/(.5+dot(p-vec3(0,.8,-3.9),p-vec3(0,.8,-3.9)));}
 if(SC==26&&I>.5){al=vec3(.3,.275,.245);if(fx>.5&&ledge(p)<.01)al=vec3(.98,.09,.05);}
 if(SC==27){lc*=.6;if(I>.5){al=vec3(.16,.145,.13);if(length(p-beacon)<.3)return vec3(1.,.27,.15)*2.4;if(fx>.5&&max(abs(p.x-beacon.x),abs(p.z-beacon.z))<.44&&p.y>.8)al=vec3(.62,.55,.46);}if(fx>.5){float d=length(p-beacon);em+=al*vec3(1.,.3,.18)*1.6/(.4+d*d);}}
 if(SC==28){if(I>.5)al=vec3(.34,.31,.27);if(fx>.5){lc*=.13;am*=.3;float g=0.;for(int j=0;j<8;j++){vec3 d=vec3(1.37+.05*float(j),1.5,-2.2)-p;float q=length(d);d/=q;g+=max(dot(n,d),0.)/(.5+q*q)*step(q-.05,march(p+n*.02,d,q));}em+=al*vec3(1.7,.85,.42)*g*(p.z>-1.4?2.2:.8);}}
 if(SC==29&&I>.5){al=vec3(.5,.45,.38);if(fx>.5&&p.x>.75)al=vec3(.13,.115,.105);vec3 q=p;float i=clamp(floor(p.x/1.5+.5),-1.,1.);q.x-=i*1.5;float ey=fx<.5?1.08:i<-.5?.8:i<.5?1.44:.86;vec2 e=vec2(abs(q.x)-(fx>.5&&i>-.5?.1:.15),q.y-ey);if(n.z>.1&&length(e)<(fx>.5&&abs(i)>.5?.08:.05)&&(fx<.5||i<.5||e.y<e.x*.9+.012))return fx>.5&&i>.5?vec3(1.4,.12,.07):vec3(.012);}
 if(SC==30){if(I>.5)al=p.y>1.8?vec3(.07,.064,.06):vec3(.85,.76,.62);else if(fx>.5){float d=length(p.xz),r=1.3*fract(T*.6-.45);al=mix(al,vec3(.95,.07,.04),(1.-smoothstep(1.3,1.33,d))*(d<r?.85:.4));if(abs(d-1.34)<.05)em+=vec3(1.2,.1,.06);}}
 if((SC==31||SC==32)&&I>.5){al=vec3(.95,.1,.055);rg=.35;}
 if(SC==32&&I<.5&&fx>.5){float ag=slam()*1.6;al*=1.-.75*smoothstep(.95,.2,length(p.xz)+.35*ns(p*5.))*smoothstep(1.,.6,ag);}
 if(SC==34){lc*=.75;if(pickup(p)<.01)al=vec3(.5,.45,.38);}
 float k=SC==4?(fx>.5?3.6:300.):14.;float sh=shad(p+n*.004,l,k),ao=SC==3&&fx<.5?1.:occ(p,n);if(SC==3)ao=mix(.12,1.,ao);float df=max(dot(n,l),0.)*sh,fr=pow(1.-max(dot(n,v),0.),5.);
 vec3 c=al*(1.-me)*(df*lc+am*ao*(.65+.35*n.y));vec3 f0=mix(vec3(SC==2&&rg<.3?.22:.04),al,me);c+=env(reflect(rd,n),rg)*(f0+(1.-f0)*fr*(1.-rg))*ao*(SC==11?1.7:SC>=25?.3:SC==8||SC==9||SC==3||SC==12?.25:1.);c+=em*ao;
 if(SC==5&&fx>.5&&I>.5){float th=smoothstep(-.12,.2,map(p+l*.3));th*=smoothstep(1.25,1.95,p.y);c+=vec3(1.7,.2,.07)*th*(.55+.45*max(dot(rd,l),0.));}
 if(SC==7&&fx>.5)c+=al*vec3(1.7,2.3,2.1)*ca(p.xz+p.y*.35)*max(n.y,0.)*sh*1.25;
 if(SC==8&&fx>.5&&I>.5)c+=vec3(1.,.84,.64)*pow(1.-max(dot(n,v),0.),4.2)*(.4+2.1*max(dot(n,normalize(vec3(-.8,.6,-.1))),0.));
 if(SC==9){vec3 d=lampP-p;c+=al*vec3(1.6,1.15,.75)*cone(p)*max(dot(n,normalize(d)),0.)*shad(p+n*.01,normalize(d),14.)*5.;}
 if(M==18&&I>.5){if(on<.5)c=al*vec3(.95,.92,.88);else{vec3 k=normalize(vec3(-.95,.7,.45)),fl=normalize(vec3(.9,.1,.7)),rm=normalize(vec3(.75,.55,-.75));c=al*(vec3(2.9,2.2,1.5)*max(dot(n,k),0.)*shad(p+n*.005,k,12.)+vec3(.1,.115,.14)*(.3+max(dot(n,fl),0.)))+vec3(1.9,1.6,1.25)*pow(max(dot(n,rm),0.),1.2)*pow(1.-max(dot(n,v),0.),2.6)*2.;if(rg<.1)c=vec3(.01);}}
 if(M==33){float d=max(dot(n,l),0.)*mix(1.,sh,.9);if(on>.5){float b=smoothstep(.02,.035,d)*.42+smoothstep(.45,.465,d)*.5;c=al*(vec3(.24,.2,.21)+vec3(1.45,1.3,1.08)*b);if(I>.5&&rg>.5)c+=vec3(.55,.45,.35)*smoothstep(.62,.64,1.-max(dot(n,v),0.))*step(.1,n.y);if(rg<.1)c=vec3(.012);}}
 if(I<.5&&SC!=20&&SC!=25&&SC!=27&&SC!=12&&SC!=7&&SC!=13&&SC!=3)c*=mix(.3,1.,smoothstep(6.2,1.,length(p.xz)));
 return c;}
vec3 bg(vec3 rd){vec3 c=mix(vec3(.036,.031,.028),vec3(.013,.0115,.011),smoothstep(0.,.6,rd.y));if(SC==7)c=vec3(.045,.062,.064);if(SC==5)c+=vec3(.75,.3,.18)*pow(max(dot(rd,normalize(vec3(.2,.2,-1.))),0.),7.);if(SC==8||SC==9||SC==10||SC==13)c*=.45;if(SC==27)c=mix(vec3(.17,.1,.085),vec3(.035,.03,.03),smoothstep(-.05,.45,rd.y));if(SC==31||SC==32)c*=1.2;if(SC==20)c=mix(vec3(.2,.15,.13),vec3(.05,.043,.04),smoothstep(0.,.5,rd.y));if(M==18)c*=.5;return c;}
 vec4 furry(vec3 o,vec3 d){float t=2.5;for(int i=0;i<40;i++){float h=ob(o+d*t)-.11;if(h<.004||t>9.)break;t+=h;}if(t>9.)return vec4(0.);
 for(int i=0;i<46;i++){vec3 p=o+d*t;float h=ob(p);if(h>.125)return vec4(0.);if(h<.004)return vec4(0.);vec3 e=p;e.y+=.11;float ey=min(eyes(e),nose(e));float L=.105*smoothstep(0.,.3,ey)*mix(1.,.5,smoothstep(1.1,1.7,e.y));vec3 q=p-vec3(0,.78,-.05);q.y-=h*1.2;q=q.xzy/dot(abs(q),vec3(1.));vec2 k=q.z>0.?q.xy:(1.-abs(q.yx))*vec2(q.x>0.?1.:-1.,q.y>0.?1.:-1.);k*=72.;vec2 ce=floor(k);float n=h1(vec3(ce,1.));vec2 g=fract(k)-.5-(vec2(h1(vec3(ce,2.)),h1(vec3(ce,3.)))-.5)*.45;float w=h/max(L*(.5+.5*n),.001);if(w<1.&&length(g)<.6*(1.-w*.7)){vec3 m=normalize(nor(p)+(n-.5)*.35);vec3 al=fox(e,.35+.65*n)*(.45+.75*w);float df=max(dot(m,normalize(vec3(-.65,.85,.6))),0.);return vec4(al*(df*vec3(1.5,1.27,.98)+vec3(.2,.18,.165)*1.3)*(.45+.75*w)+vec3(1.,.7,.4)*pow(1.-max(dot(m,-d),0.),3.)*.25*w,1.);}t+=.0065;}return vec4(0.);}
vec3 dof(vec2 u){vec3 c=mix(vec3(.06,.05,.045),vec3(.018,.016,.015),smoothstep(-.6,1.,u.y));float z0=4.4;
 for(int i=0;i<16;i++){float k=float(i);vec2 p=vec2(h1(vec3(k,1.,2.))*4.4-2.2,h1(vec3(k,5.,3.))*1.3-.15);float b=on>.5?.15:.014;float q0=length(u-p)/b,a=on>.5?smoothstep(1.,.8,q0)*(.6+.4*q0*q0):smoothstep(1.,.8,q0);vec3 q=k>10.?vec3(1.,.82,.58):vec3(1.,.32,.2);c+=q*a*(on>.5?.3:2.2);}
 for(int i=0;i<8;i++){float k=float(i),z=8.6-k*.93;bool m=i==4;z=m?z0:z;vec2 p=m?vec2(-.05+.06*sin(T*.5),-.05):vec2((h1(vec3(k,9.,4.))-.5)*(z*.72+.4),-.62+h1(vec3(k,2.,8.))*.35)*2.35*(4./z)*.43;if(i==7)p=vec2(1.25,-.72);if(i==6)p=vec2(-1.3,-.6);float rr=(m?.92:.62)*2.35/z,b=on>.5?abs(1./z-1./z0)*1.75:0.;b=max(b,.006);float dd=length(u-p);float a=smoothstep(rr+b,rr-b,dd);vec2 n2=(u-p)/(rr+b*.6);vec3 n=vec3(n2,sqrt(max(1.-dot(n2,n2),.02)));float df=max(dot(n,normalize(vec3(-.6,.75,.5))),0.);vec3 al=m?vec3(.95,.24,.14):mix(vec3(.16,.145,.13),vec3(.55,.5,.43),h1(vec3(k,3.,3.)));float dt=b<.03?1.:1.;vec3 s=al*dt*(df*vec3(1.4,1.2,.93)+vec3(.13,.115,.105))+vec3(1.,.85,.6)*pow(max(dot(reflect(vec3(0,0,-1),n),normalize(vec3(-.6,.75,.5))),0.),mix(60.,6.,min(b*6.,1.)))*mix(.8,.12,min(b*6.,1.));c=mix(c,s,a);}
 return c;}
void main(){vec2 fc=gl_FragCoord.xy;on=fc.x>S*R.x?1.:0.;fx=FXV<0?on:float(FXV);vec2 u=(2.*fc-R)/min(R.y,R.x*.85);float a=(SC==20?.08:.35)*sin(T*.3)+(SC==5||SC==6||SC==8?.12:SC==20||SC==13?0.:.3);float ds=SC==9?6.2:SC==10?5.:5.2,hh=SC==20?2.4:SC==13?1.5:SC==6?1.5:SC==2||SC==7?2.3:SC==9?1.5:1.9;vec3 tg=vec3(0,SC==9?1.35:SC==20?2.1:SC==13?1.15:M==6?.75:SC==7?.35:1.05,0);
 if(SC==14||SC==3){ds=4.5;hh=1.75;tg.y=.72;}
 if(SC>=25&&!(SC==33)){a=.16*sin(T*.3);ds=5.6;hh=1.9;tg.y=.9;}if(SC==25){a*=.3;hh=2.5;tg=vec3(0,.75,-1.6);}if(SC==26){ds=6.6;hh=2.1;tg.y=1.6;}if(SC==27){a*=.4;ds=5.4;hh=2.5;tg=vec3(0,2.05,-1.);}if(SC==28){ds=6.2;hh=2.;tg=vec3(0,1.05,-.6);}if(SC==30){ds=6.4;hh=2.6;tg.y=1.3;}if(SC==31){ds=6.;hh=1.7;tg.y=1.3;}if(SC==32){ds=5.8;hh=1.8;tg.y=1.05;}if(SC==4){a=.1*sin(T*.3);hh=2.7;ds=5.6;tg.y=.7;}if(SC==29)a*=.6;
 vec3 o=vec3(sin(a)*ds,hh,cos(a)*ds),f=normalize(tg-o),r=normalize(cross(f,vec3(0,1,0))),q=cross(r,f);vec3 rd=normalize(f*2.35+u.x*r+u.y*q);
 float t=.02,gl=0.,ol=9.;for(int i=0;i<110;i++){vec3 p=o+rd*t;float h=map(p);if(SC==34)ol=min(ol,pickup(p)/t);if(SC==27)gl=max(gl,.02/(.02+pow(max(length(p-beacon)-.25,0.),2.)));if(SC==10){float g=neon(p);gl=max(gl,.011/(.012+g*g*1.6));}if(h<.0007*t||t>16.)break;t+=SC==10?min(h,.35):h;}
 t=min(t,16.);vec3 c=bg(rd);if(t<16.){vec3 p=o+rd*t;map(p);float I=id;c=shade(p,rd,I);
  if(M==14&&on>.5&&I>.5&&length(p-vec3(0,.87,0))<.87){vec3 n=nor(p),rr=reflect(rd,n);float t2=march(p+n*.01,rr,14.);vec3 c2=bg(rr);if(t2<14.){vec3 p2=p+n*.01+rr*t2;map(p2);c2=mix(shade(p2,rr,id),bg(rr),1.-exp(-pow(t2/12.,4.)));}c=c2*.92+vec3(1.,.7,.4)*pow(max(dot(rr,normalize(vec3(-.6,.62,.5))),0.),500.)*6.;}
  if(M==13&&I<.5&&on>.5){vec3 s3=vec3(0.);for(int j=0;j<3;j++){float jt=float(j)-1.;vec3 n=normalize(vec3((ns(p*vec3(1.6,1.,2.6))-.5)*.016,1.,jt*.012+(ns(p*vec3(1.6,1.,2.6)+9.)-.5)*.03)),rr=reflect(rd,n);float t2=march(p+vec3(0,.01,0),rr,12.);if(t2<12.){vec3 p2=p+rr*t2,w=p2-o;float z=dot(w,f);vec2 su=vec2(dot(w,r),dot(w,q))*2.35/z,ed=R/min(R.y,R.x*.85);float vis=smoothstep(1.,.8,max(abs(su.x)/ed.x,abs(su.y)/ed.y));map(p2);if(id>.5)s3+=shade(p2,rr,id)*vis/3.;}}c+=s3*(.32+.5*pow(1.-max(-rd.y,0.),3.));}
  if(M==2&&I<.5&&fx>.5){float w=1.-smoothstep(.4,.5,puddle(p));if(w>.01){vec3 rr=reflect(rd,vec3(0,1,0));float t2=march(p+vec3(0,.01,0),rr,10.);vec3 c2=bg(rr)*2.2;if(t2<10.){vec3 p2=p+rr*t2;map(p2);c2=shade(p2,rr,id);}c=mix(c,c*.12+c2*.8,w);}}
  if(SC==6&&M==6&&I<.5){vec3 n=vec3(0,1,0),rr=reflect(rd,n);vec3 b=c;if(fx>.5){float t2=march(p+n*.01,rr,14.);vec3 c2=bg(rr);if(t2<14.){vec3 p2=p+n*.01+rr*t2;map(p2);c2=shade(p2,rr,id);}b=mix(c*.7,c2,.62+.3*pow(1.-max(-rd.y,0.),4.));}c=b;}
  if(SC==17&&I>.5){vec3 k=p-vec3(0,1.05,0);float e;if(fx>.5){vec2 m=ico(k);e=smoothstep(.022,.012,m.x-m.y);}else{vec3 q=normalize(k).xzy;q/=dot(abs(q),vec3(1.));vec2 g=(q.z>0.?q.xy:(1.-abs(q.yx))*vec2(q.x>0.?1.:-1.,q.y>0.?1.:-1.))*13.;vec3 w=abs(fract(vec3(g,g.x+g.y)+.5)-.5);e=smoothstep(.085,.04,min(w.x,min(w.y,w.z*.7)));}c=mix(c,vec3(.95,.09,.05),e*.9);}
  c=mix(c,bg(rd),1.-exp(-pow(t/(SC==7?9.5:SC==20?40.:SC==25?13.:SC==27?17.:SC==28||SC==26?16.:11.),4.)));}
 if(M==19&&on>.5)c=mix(c,vec3(.3,.24,.21),exp(-dot(u-vec2(0.,.1),u-vec2(0.,.1))*.5)*smoothstep(5.,10.,t));
 if(M==20&&on>.5)c=mix(c,vec3(.36,.36,.38),t<16.?1.-exp(-max(t-5.4,0.)*.27):.85*smoothstep(.75,-.1,rd.y));
 if(M==16&&on>.5){vec4 h=furry(o,rd);c=mix(c,h.rgb,h.a);}
 if(M==21)c=dof(u);
 if(SC==9&&fx>.5){float s=0.,m=min(t,11.),st=m/44.;float j=fract(sin(dot(fc,vec2(12.9,78.2)))*43758.5);for(int i=0;i<44;i++){vec3 p=o+rd*st*(float(i)+j);float cn=cone(p);if(cn>.002&&p.y>0.)cn*=.55+.9*ns(p*1.8+vec3(T*.25,0,T*.1));s+=cn*st;}c+=vec3(1.,.72,.44)*s*.62;c+=vec3(.05,.043,.038)*(1.-exp(-t*.12));}
 if(SC==9){vec3 d=lampP-o;float al=dot(d,rd);float dd=length(d-rd*al);if(al<t+.3)c+=vec3(1.,.8,.55)*(smoothstep(.13,.08,dd)*3.+(fx>.5?.03/(dd*dd+.05):0.));}
 if(SC==10&&fx>.5)c+=vec3(1.,.25,.14)*(gl*.75+pow(gl,.45)*.16);
 if(SC==27&&fx>.5)c+=vec3(1.,.25,.14)*gl*.7;
 if(M==34&&on>.5&&ol>.0015)c=mix(c,vec3(1.5,.13,.08),smoothstep(.0125,.0105,ol));
 if(M==32&&on>.5){float ag=slam()*1.6;if(ag<1.1){for(int i=0;i<34;i++){float k=float(i),an=k*2.4+h1(vec3(k,1.,1.))*2.,sp=.5+2.6*h1(vec3(k,2.,4.)),vy=1.4+3.4*h1(vec3(k,5.,2.));bool du=i<14;vec3 dr=vec3(cos(an),0.,sin(an)),q=dr*(du?.5+(1.-exp(-ag*3.5))*(.4+sp*.3):.4+sp*ag);q.y=du?.1+.28*ag*vy*.6:.12+ag*vy-3.4*ag*ag;if(q.y<0.)continue;
  vec3 w=q-o;float z=dot(w,f);if(z>t+.5)continue;vec3 up=cross(r,f);vec2 su=vec2(dot(w,r),dot(w,up))*2.35/z;
  if(du){float rr=(.2+.34*ag)*(.6+.8*h1(vec3(k,9.,3.)))*2.35/z,dd=length((u-su)*vec2(1.,1.25))/rr;c=mix(c,vec3(.4,.35,.3)*(.75+.5*ns(vec3((u-su)*9.,k))),smoothstep(1.,.15,dd+.55*(fbm(vec3(u*7.,k+ag))-.45))*.6*smoothstep(1.1,.15,ag));}
  else{vec3 ve=dr*sp+vec3(0,vy-6.8*ag,0);vec2 tl=vec2(dot(ve,r),dot(ve,up))*2.35/z*.055,pa=u-su;float h=clamp(-dot(pa,tl)/max(dot(tl,tl),1e-5),0.,1.),dd=length(pa+tl*h);c=mix(c,(h1(vec3(k,8.,8.))>.4?vec3(1.,.1,.05):vec3(1.,.55,.25))*2.2,smoothstep(.02,.01,dd+h*.008)*smoothstep(1.,.5,ag));}}}}
 c*=M==22?5.5:1.35;if(M==22&&on>.5){float m=max(c.r,max(c.g,c.b));c*=(1.-exp(-m*.75))/max(m,.001);c=mix(c,vec3(m/(m+1.)),.1*smoothstep(1.,8.,m));}else if(M==22&&on<.5)c=clamp(c,0.,1.);else c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(1./2.2));
 float lu=dot(c,vec3(.25,.65,.1));if(M==23){if(on>.5){c=mix(c*vec3(.62,.92,1.08)+vec3(0.,.012,.02),c*vec3(1.12,.99,.8),smoothstep(.12,.72,lu));c=c*c*(3.-2.*c)*.4+c*.6;lu=dot(c,vec3(.25,.65,.1));c=mix(vec3(lu),c,1.08);}}
 if(M==24&&on>.5){vec2 k=fc/R-.5;c*=1.-smoothstep(.08,.5,dot(k,k)*1.5)*.92;float z=max(1.,floor(R.y/420.));c+=(h1(vec3(floor(fc/z),floor(T*18.)))-.5)*.17*(.35+lu);}c+=(fract(sin(dot(fc,vec2(12.98,78.23)))*43758.5)-.5)/160.;gl_FragColor=vec4(c,1.);}

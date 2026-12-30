// 雪城上空的鲸：雪往上飘
#include "rm.h"
enum{CONC=1,SNOW,LIT,DARK,METAL,WHITE,WOODP,RED,RAILM,BRASS,TREE,SKIN=20,BELLY,EYE,BARN};
static float PH=0;static int BEL;static float WX,WU; // 肚皮、花纹用
static float snowy(float d,V p){return d;}
static void slab(V p,float a,float h,float b,int id){ // 一栋素混凝土的楼：竖肋、挑檐、雪
  float d=bx(sub(p,v3(0,h/2,0)),a,h/2,b);int k=id%5;if(k==0){for(int s=-1;s<=1;s+=2)d=mn(d,bx(sub(p,v3(s*a*1.1f,h*.42f,0)),a*.22f,h*.42f,b*.7f));}
  if(k==1){d=mx(d,-bx(v3(p.x,rep(p.y,9.6f),p.z+b),a*.86f,3.1f,b*.35f));}
  if(k==2){d=mn(d,bx(sub(p,v3(0,h*.80f,-b*.35f)),a*1.35f,h*.10f,b));d=mn(d,bx(sub(p,v3(0,h*.45f,-b*.2f)),a*1.18f,h*.05f,b));}
  if(k==3){float t=cl(p.y/h,0,1);d=bx(sub(p,v3(0,h/2,0)),a*(1.15f-.5f*t),h/2,b*(1.15f-.4f*t))*.8f;d=mx(d,-bx(v3(rep(p.x,a*.42f),p.y-h*.45f,p.z+b),a*.09f,h*.32f,b*.6f));}
  if(k==4){d=mn(d,cyl(sub(p,v3(a*.9f,h*.56f,0)),a*.36f,h*.56f));d=mn(d,bx(sub(p,v3(a*.45f,h*.93f,0)),a*.9f,h*.05f,b*.8f));}
  U(d,CONC);}
static V VW(V p){return L<30?rZ(rY(rX(p,-.62f),-.40f),.02f):rZ(rY(rX(p,-.50f),-.30f),-.02f);} // 人在底下仰着看
void whale(V p){ // 头朝 -x，长约 5.4；从下面一点看
  float w=PH*TAU;float sw=sinf(w),x=p.x;float by=.16f*sinf(w-x*.62f)*sst(-1.6f,2.8f,x)*2.1f+.05f*sinf(w+.6f);p.y-=by;WX=x;
  float R=x<-.6f?.78f*sqrtf(mx(0,1-powf((x+.6f)/2.15f,2))):.78f*powf(mx(0,1-(x+.6f)/3.75f),.82f)+.05f;float rr=h2(p.y*(p.y<0?1.02f:1.16f),p.z*.96f);float d=mx((rr-R)*.72f,mx(-x-2.78f,x-3.05f));
  // 下巴鼓一点，喉部的褶
  d=smin(d,ell(sub(p,v3(-1.55f,-.24f,0)),v3(1.16f,.56f,.66f)),.18f);
  // 尾柄和尾叶
  {V q=sub(p,v3(3.0f,.02f,0));float fl=.42f*cosf(w-2.0f);q=rZ(q,-fl);d=smin(d,cap2(p,v3(2.2f,.0f,0),v3(3.05f,.02f,0),.26f,.11f),.12f);float az=ab(q.z);float le=.10f+az*.62f+.10f*az*az,te=.62f+az*.46f-.20f*expf(-az*9)+.05f*sinf(az*11);float f=mx(mx(le-.12f-q.x,q.x-te),mx(az-1.32f,ab(q.y+.05f*az)-.055f*(1.25f-az*.7f)));d=smin(d,f*.62f,.07f);}
  // 长长的胸鳍，慢慢划
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(-1.05f,-.34f,s*.52f));q.z*=s;float a=-.42f+.36f*sinf(w+.9f);q=rX(q,a);q=rY(q,-.38f);float z=q.z;float c=.05f+.30f*sst(-.2f,.25f,z)*(1-.62f*sst(.5f,2.1f,z));float kn=.035f*ab(sinf(z*7.2f))*sst(.2f,.6f,z);float f=mx(mx(-q.x-c*.42f-kn,q.x-c*.75f),mx(mx(-z-.1f,z-2.05f),ab(q.y)-.060f*(1.3f-z*.45f)));d=smin(d,f*.62f,.07f);}
  // 背鳍很小
  d=smin(d,mx(mx(ab(p.z)-.045f,(p.y-.62f)+ab(x-1.28f-.4f*(p.y-.3f))*.75f),-(p.y-.10f))*.62f,.06f);
  U(d,SKIN);for(int s=-1;s<=1;s+=2)U(sph(sub(p,v3(-1.72f,-.10f,s*.635f)),.050f),EYE);
  // 头上的疙瘩、藤壶
  if(x<-1.4f&&d<.2f)for(int i=0;i<9;i++){float px=-2.5f+.14f*i,pz=.30f*((i%3)-1);float yy=.70f*sqrtf(mx(0,1-powf((px+.6f)/2.15f,2)));U(sph(sub(p,v3(px,yy*sqrtf(mx(0,1-powf(pz/(yy+.05f),2)))*.86f,pz)),.045f),BARN);}}
void map(V p){
  if(L>=11&&L<=22){whale(VW(p));return;}if(L>=31&&L<=42){whale(VW(p));return;}
  if(L==1){float c=40;for(int e=-1;e<=1;e++){int i=roundf(p.x/c)+e;float z=420+170*hs(i,2,3),x=i*c+16*(hs(i,1,3)-.5f),h=22+88*powf(hs(i,3,3),1.7f);slab(sub(p,v3(x,-2,z)),10+7*hs(i,4,3),h,9,i*3+7);}U((p.y-6*fb2(p.x*.02f,p.z*.02f,3,3))*.8f,SNOW);
    {V q=sub(p,v3(-92,0,470));float r=h2(q.x,q.z);U(mx(frus(sub(q,v3(0,80,0)),16,8,80),-1e9f),CONC);U(cyl(sub(q,v3(0,150,0)),20,5),CONC);U(cyl(sub(q,v3(0,163,0)),14,3),CONC);U(cap2(q,v3(0,160,0),v3(0,236,0),2.2f,.5f),METAL);for(int k=0;k<3;k++)U(tor(sub(q,v3(0,180+k*18,0)),4.4f-k,.7f),METAL);(void)r;}
    {V q=sub(p,v3(150,34,440));V a=rX(rY(q,.5f),-.62f);float s=sph(sub(a,v3(0,0,-46)),52);U(mx(ab(s)-.9f,a.z+6.f)*.9f,METAL);U(frus(sub(q,v3(0,-20,6)),18,7,18),CONC);U(cap2(a,v3(0,0,4),v3(0,0,-26),.8f,.8f),METAL);for(int k=0;k<4;k++)U(cap(a,v3(22*cosf(k*PI/2+.7f),22*sinf(k*PI/2+.7f),-7),v3(0,0,-26),.5f),METAL);}return;}
  if(L==2){float g=1.6f*fb2(p.x*.05f,p.z*.05f,3,5);U((p.y-g)*.8f,SNOW);float c=23;for(int e=0;e<4;e++){int i=floorf(p.x/c)+(e&1),j=floorf(p.z/c)+(e>>1);if(j<4||j>12)continue;float x=(i+.35f*(hs(i,j,1)-.5f))*c,z=(j+.3f*(hs(i,j,2)-.5f))*c;float h=9+34*powf(hs(i,j,3),1.8f)*sst(2,9,j+ab(i)*.35f)+(ab(i)>5?9:0);if(hs(i,j,6)>.82f||(ab(x)<16&&z<230))continue;V q=sub(p,v3(x,0,z));slab(q,5.6f+2.4f*hs(i,j,4),h,5+2*hs(i,j,5),i*7+j*3);U(bx(sub(q,v3(0,h+.35f,0)),5.4f+2.2f*hs(i,j,4),.55f,4.8f+1.8f*hs(i,j,5))-.3f,SNOW);}CELL(p.y>58?p.y-52:5.6f,.4f);
    if(p.y<11){float k=9;int i=roundf(p.x/k),j=roundf(p.z/k);if(hs(i,j,21)>.74f&&j*k>74&&j*k<190){V q=sub(p,v3(i*k,g,j*k));float r=h2(q.x,q.z),h=5+4*hs(i,j,22);float t=fr(q.y/h*4);U(mx((r-(1-q.y/h)*1.7f-.35f*(1-t))*.6f,mx(.6f-q.y,q.y-h)),t>.62f?SNOW:TREE);}CELL(k*.5f-mx(ab(p.x-i*k),ab(p.z-j*k)),.4f);}
    for(int s=-1;s<=1;s+=2){float z=rep(p.z,17);if(p.z>70&&p.z<230&&p.y<9){V q=v3(p.x-s*9,p.y-g,z);U(cyl(sub(q,v3(0,3.2f,0)),.16f,3.2f),METAL);U(cap(q,v3(0,6.3f,0),v3(-s*1.9f,6.7f,0),.12f),METAL);U(bx(sub(q,v3(-s*2.2f,6.6f,0)),.7f,.14f,.3f),LIT);}}return;}
  // 前景：站房的屋顶，雪、栏杆、百叶箱、风向标、天线、雪铲
  float sn=.10f*vn2(p.x*.9f,p.z*1.4f,3)+.04f*vn2(p.x*4,p.z*5,5);U(mx((p.y-sn)*.85f,p.z-PZ-2.5f),SNOW);U(bx(sub(p,v3(0,-1.2f,PZ+2.3f)),60,1.2f,.34f),CONC);float z=p.z-PZ-2.2f;
  {float x=rep(p.x,2.6f);U(bx(v3(x,p.y-.55f,z),.045f,.55f,.045f),RAILM);for(int k=0;k<3;k++)U(bx(v3(p.x,p.y-.38f-k*.34f,z),60,.026f,.030f),RAILM);U(mx(ell(v3(p.x*.0f,p.y-1.10f,z),v3(1,.055f+.02f*vn2(p.x*3,1,4),.07f)),-1e9f)*.8f,SNOW);}
  {V q=sub(p,v3(-7.6f,0,PZ+1.1f));for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(bx(sub(q,v3(s*.40f,.62f,e*.30f)),.045f,.62f,.045f),WHITE);V b=sub(q,v3(0,1.62f,0));float d=bx(b,.56f,.42f,.42f);d=mx(d,-mx(bx2(b.x,b.y,.46f,.33f),b.z+.36f));U(d,WHITE);float lv=rep(b.y+b.z*.9f,.095f);U(mx(ab(lv)-.018f,mx(bx2(b.x,b.y,.46f,.33f),ab(b.z+.37f)-.05f))*.7f,WHITE);U(bx(sub(b,v3(0,.49f,0)),.66f,.05f,.52f),WHITE);U(ell(sub(b,v3(0,.55f,0)),v3(.62f,.13f,.48f)),SNOW);}
  {V q=sub(p,v3(7.2f,0,PZ+1.3f));U(cap2(q,v3(0,0,0),v3(0,3.9f,0),.07f,.04f),METAL);V a=rY(sub(q,v3(0,3.95f,0)),.5f);U(cap(a,v3(-.75f,0,0),v3(.70f,0,0),.022f),BRASS);U(mx(mx(ab(a.z)-.016f,ab(a.y)-.20f+.12f*(a.x-.45f)),mx(.42f-a.x,a.x-.85f)),BRASS);U(cap2(a,v3(-.95f,0,0),v3(-.70f,0,0),.004f,.06f),BRASS);V c=sub(q,v3(0,3.35f,0));for(int k=0;k<4;k++){float t=k*PI/2+.4f;U(cap(c,v3(0,0,0),v3(.42f*cosf(t),0,.42f*sinf(t)),.014f),METAL);V h=sub(c,v3(.42f*cosf(t),0,.42f*sinf(t)));U(mx(ab(sph(h,.095f))-.012f,(h.x*sinf(t)-h.z*cosf(t))),METAL);}U(tor(sub(q,v3(0,.1f,0)),.16f,.05f),METAL);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*13.6f,0,PZ+.9f));U(bx(sub(q,v3(0,.85f,0)),1.5f,.85f,.8f),CONC);U(ell(sub(q,v3(0,1.72f,0)),v3(1.62f,.20f,.92f)),SNOW);U(bx(sub(q,v3(-s*.4f,.72f,-.81f)),.44f,.62f,.02f),s>0?LIT:DARK);U(cap2(q,v3(s*.9f,1.7f,.2f),v3(s*.9f,5.0f,.2f),.045f,.02f),METAL);for(int k=0;k<5;k++)U(cap(q,v3(s*.9f-.62f+.06f*k,3.0f+.42f*k,.2f),v3(s*.9f+.62f-.06f*k,3.0f+.42f*k,.2f),.018f),METAL);}
  {V q=sub(p,v3(4.4f,.0f,PZ+2.0f));V a=rZ(q,.16f);U(cap(a,v3(0,.3f,0),v3(0,1.75f,0),.028f),WOODP);U(bx(sub(a,v3(0,.25f,0)),.24f,.26f,.02f)-.01f,RED);}}
int layer(int k){YH=292;F=620;SUN=v3(-.56f,.40f,-.42f);AMB=.50f;KEY=.42f;BOU=.18f;
  if(k==1){W=1240;H=330;X0=-620;Y0=0;CAM=v3(0,34,0);TMAX=900;AOR=7;SHAD=0;STEPS=420;KSTEP=.8f;return 1;}
  if(k==2){W=1500;H=390;X0=-750;Y0=120;CAM=v3(0,21,0);TMAX=360;AOR=1.8f;SHMAX=60;SHK=9;STEPS=520;KSTEP=.8f;return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=320;KSTEP=.8f;AMB=.56f;KEY=.46f;return 1;}
  ORTHO=1;YH=0;TMAX=24;AOR=.36f;SHMAX=4;SHK=9;STEPS=240;KSTEP=.8f;SUN=v3(-.42f,-.30f,-.62f);AMB=.46f;KEY=.50f;RIM=.22f;CAM=v3(0,0,-9);
  if(k>=11&&k<=22){PH=(k-11)/12.f;F=52;W=376;H=236;X0=-166;Y0=-106;return 1;}
  if(k>=31&&k<=42){PH=(k-31)/12.f;F=22;W=160;H=100;X0=-70;Y0=-45;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(*m==SKIN){V q=VW(p);float w=PH*TAU,x=q.x;q.y-=.16f*sinf(w-x*.62f)*sst(-1.6f,2.8f,x)*2.1f+.05f*sinf(w+.6f);float b=-.16f-.10f*sinf(x*1.3f)+.10f*(vn3(mul(q,2.2f),4)-.5f)-.30f*sst(.4f,1.8f,x);if(q.y<b&&x<1.9f&&ab(q.z)<.72f){*m=BELLY;if(x<-.15f){float g=fr((atan2f(q.y,q.z))*7.2f);if(g<.34f)*s*=.52f;}}*s*=.78f+.24f*vn3(v3(q.x*3,q.y*5,q.z*5),3)+.14f*vn3(mul(q,11),7);if(vn3(mul(q,3.1f),19)>.80f)*s+=.12f;return;}
  if(*m==CONC){float u=ab(n.x)>ab(n.z)?p.z:p.x;float k=L==1?3.0f:1.5f;*s*=.76f+.34f*fb2(u*.3f/k,p.y*.05f/k,4,6);if(fr(p.y/(2.4f*k))<.05f)*s*=.84f;if(L<=2&&ab(n.y)<.3f){float a=u/(1.5f*k),v=p.y/(1.9f*k);int i=floorf(a),j=floorf(v);if(fr(a)>.36f&&fr(a)<.72f&&fr(v)>.34f&&fr(v)<.72f){float r=hs(i,j,(int)floorf((p.x+p.z)*.06f/k)+7);if(r>.80f){*m=LIT;*s=.30f+.5f*hs(i,j,9);}else if(r>.18f){*m=DARK;*s=.35f;}}}if(n.y>.72f)*m=SNOW,*s=*s*1.05f+.12f;return;}
  if(*m==SNOW){*s=*s*(.80f+.24f*fb2(p.x*(L==9?1.4f:.12f),p.z*(L==9?2.2f:.12f),4,5))+.05f;if(L==2){float g=0;for(int q=-1;q<=1;q+=2){float dz=rep(p.z,17),dx=p.x-q*6.8f;if(p.z>66&&p.z<236)g+=.42f/(1+(dx*dx+dz*dz)*.16f);}*s+=g*.8f;}return;}
  if(*m==WHITE)*s=*s*1.02f+.04f;}

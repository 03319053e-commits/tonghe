// 天体仪大厅：穹顶、星孔、黄铜的太阳系，少了一颗
#include "rm.h"
enum{MARB=1,MARB2,BRASS,IRON,STAR,GLASS,FLOOR,INLAY,LAMP,SUNM,WOOD,LEATH,PAPER,RED,DARK,DOME,P0=30};
#define CZ 74.f
#define RH 58.f
static float PH=0;static int PL=0;
static float gearz(V p,float R,int n,float h,float a0){float r=h2(p.x,p.y),a=atan2f(p.y,p.x)+a0,s=TAU/n;float t=ab(rep(a,s))*r;float d=mx(r-R,ab(p.z)-h);float tooth=mx(mx(t-R*.62f*PI/n*(1.15f-.5f*cl((r-R)/(R*.13f),0,1)),r-R*1.12f),ab(p.z)-h);d=mn(d,tooth);
  d=mx(d,-(r-R*.80f));float sp=mx(mx(ab(rep(a,TAU/6))*r-R*.055f*(1.6f-.6f*r/R),r-R*.82f),ab(p.z)-h*.7f);d=mn(d,sp);d=mn(d,mx(ab(r-R*.86f)-R*.035f,ab(p.z)-h*1.5f));d=mn(d,mx(r-R*.17f,ab(p.z)-h*2.2f));return d;}
void map(V p){
  if(L==1){ // 圆厅：两层拱廊，上面是带肋的穹顶
    float x=p.x,z=p.z-CZ,r=h2(x,z);float an=atan2f(z,x);float sg=TAU/28;float u=rep(an-sg*.5f,sg)*r;int k=(int)floorf(an/sg);(void)k;
    if(p.y<34){float w=RH-r;float d=w;float a1=arch(u,p.y-.5f,3.6f,8.2f),a2=arch(u,p.y-18.6f,3.1f,6.6f);d=mx(-(-w),-1e9f);float wall=mx(RH-r,-1e9f);wall=mx(-(r-RH),r-RH-9);wall=mx(wall,-mx(a1,r-RH-6.5f));wall=mx(wall,-mx(a2,r-RH-5.0f));U(wall,MARB);(void)d;
      float c=(sg*.5f-ab(rep(an-sg*.5f,sg)))*r;U(mx(h2(c,r-RH+.3f)-1.15f,p.y-15.2f),MARB2);U(mx(h2(c,r-RH+.2f)-.95f,mx(18-p.y,p.y-31.5f)),MARB2);U(mx(ab(p.y-15.8f)-.8f,ab(r-RH-.2f)-1.8f),MARB2);U(mx(ab(p.y-17.4f)-.28f,ab(r-RH-.2f)-2.3f),MARB2);U(mx(ab(p.y-32.4f)-1.0f,ab(r-RH-.2f)-2.1f),MARB2);U(mx(ab(p.y-34.0f)-.35f,ab(r-RH-.2f)-2.8f),BRASS);
      // 二楼的栏杆，拱里挂着灯
      U(mx(mx(ab(rep(u,.9f))-.16f,ab(r-RH+1.6f)-.16f),mx(17.6f-p.y,p.y-19.6f)),BRASS);U(mx(ab(p.y-19.8f)-.16f,ab(r-RH+1.6f)-.24f),BRASS);U(sph(v3(u,p.y-8.9f,r-RH-2.0f),.62f),LAMP);U(mx(h2(u,r-RH-2.0f)-.07f,mx(9.4f-p.y,p.y-13)),BRASS);U(sph(v3(u,p.y-24.8f,r-RH-1.6f),.50f),LAMP);}
    // 穹顶
    {float y=p.y-34;if(y>-2){float R=h2(r,y*1.02f);float w=RH+.5f-R;U(w,DOME);float rb=(sg*.5f-ab(rep(an-sg*.5f,sg)))*r;U(mx(ab(rb)-.62f,mx(w-1.1f,-w-.5f))*.8f,BRASS);for(int j=1;j<5;j++){float el=j*.27f;float q=h2(r-RH*cosf(el),y-RH*sinf(el));U(q-.72f,BRASS);}U(mx(ab(r-9)-1.0f,ab(y-RH*.985f)-1.4f),BRASS);}else CELL(-y,1);}
    U(p.y,FLOOR);return;}
  if(L==2){ // 中央的机器：石座、齿轮、铜柱、太阳
    V q=sub(p,v3(0,0,CZ));float r=h2(q.x,q.z);U(mx(r-12,ab(q.y-.6f)-.6f),MARB);U(mx(r-10.4f,ab(q.y-1.6f)-.5f),MARB2);U(frus(sub(q,v3(0,4.6f,0)),7.6f,5.0f,2.6f),BRASS);for(int j=0;j<3;j++)U(tor(sub(q,v3(0,2.6f+j*2.2f,0)),7.6f-j*1.0f,.34f),BRASS);
    for(int j=0;j<4;j++){V g=sub(q,v3(0,8.1f+j*1.15f,0));float R=6.2f-j*.95f;float a=atan2f(g.z,g.x)+j*.3f,rr=h2(g.x,g.z);int n=40-j*6;float t=ab(rep(a,TAU/n))*rr;float d=mx(rr-R,ab(g.y)-.26f);d=mn(d,mx(mx(t-R*.45f*PI/n,rr-R-.42f),ab(g.y)-.26f));U(d*.8f,j&1?IRON:BRASS);}
    U(cyl(sub(q,v3(0,16,0)),1.15f,5),BRASS);for(int j=0;j<7;j++)U(tor(sub(q,v3(0,12.4f+j*1.25f,0)),1.2f,.22f),j&1?IRON:BRASS);U(sph(sub(q,v3(0,24.6f,0)),3.9f),SUNM);for(int j=0;j<16;j++){float a=j*TAU/16;V d=v3(cosf(a),sinf(a),0);U(cap2(sub(q,v3(0,24.6f,0)),mul(d,4.1f),mul(d,(j&1)?6.4f:7.8f),.34f,.05f),BRASS);}U(torz(sub(q,v3(0,24.6f,0)),4.35f,.24f),BRASS);
    for(int s=-1;s<=1;s+=2){V g=sub(q,v3(s*9.6f,3.0f,-5));U(gearz(g,2.6f,18,.28f,s*.1f)*.8f,IRON);U(cylz(g,.34f,1.2f),BRASS);}
    return;}
  if(L>=11&&L<=26){ // 行星：打光的方向跟着公转走，十六格一圈
    U(sph(p,1),P0);return;}
  if(L>=31&&L<=46){U(sph(p,.62f),P0+1);V q=rZ(rX(p,.42f),.30f);float r=h2(q.x,q.z);U(mx(ab(r-1.08f)-.30f,ab(q.y)-.022f)*.8f,P0+2);return;}
  if(L>=51&&L<=62){U(gearz(p,1.f,28,.055f,(L-51)*TAU/28/12)*.8f,BRASS);U(cylz(p,.07f,.18f),IRON);return;}
  if(L==70||L==71){U(gearz(p,1.f,18,.07f,(L-70)*TAU/36)*.8f,IRON);return;}
  // 前景：环形的廊台，铜栏杆，记录用的斜桌、小望远镜、拉杆、皮椅
  U(bx(sub(p,v3(0,-1,PZ-6)),60,1,8.5f),FLOOR);float z=p.z-PZ-2.25f;U(bx(v3(p.x,p.y-1.02f,z),60,.045f,.09f)-.025f,BRASS);U(bx(v3(p.x,p.y-.16f,z),60,.06f,.07f),BRASS);{float x=rep(p.x,3.1f);U(cyl(v3(x,p.y-.55f,z),.075f,.55f),BRASS);U(sph(v3(x,p.y-1.20f,z),.115f),BRASS);float c=.62f,u=rep(p.x+.31f,c),v=p.y-.58f;U(mx(ab(h2(u,v)-.27f)-.017f,ab(z)-.02f),IRON);U(mx(ab(h2(u,v)-.12f)-.014f,ab(z)-.02f),IRON);for(int k=0;k<2;k++)U(mx(mn(ab(u)-.013f,ab(v)-.013f),mx(h2(u,v)-.27f,ab(z)-.018f)),IRON);}
  {V q=sub(p,v3(-7.4f,0,PZ+1.1f));for(int s=-1;s<=1;s+=2){U(cap2(q,v3(s*.62f,0,.25f),v3(s*.50f,.98f,.2f),.045f,.035f),WOOD);U(cap2(q,v3(s*.62f,0,-.25f),v3(s*.50f,.86f,-.2f),.045f,.035f),WOOD);}V d=rX(sub(q,v3(0,1.02f,0)),-.34f);U(bx(d,.78f,.035f,.46f)-.012f,WOOD);U(bx(sub(d,v3(-.16f,.05f,0)),.42f,.012f,.34f),PAPER);U(bx(sub(d,v3(.46f,.07f,-.05f)),.16f,.035f,.22f),RED);U(cap2(q,v3(.70f,1.05f,.3f),v3(.70f,1.62f,.2f),.02f,.02f),BRASS);U(mx(ab(sph(sub(q,v3(.62f,1.62f,.05f)),.15f))-.02f,-(q.y-1.60f)),RED);U(sph(sub(q,v3(.62f,1.58f,.05f)),.07f),LAMP);}
  {V q=sub(p,v3(7.3f,0,PZ+1.2f));for(int k=0;k<3;k++){float a=k*TAU/3+.4f;U(cap2(q,v3(cosf(a)*.55f,0,sinf(a)*.55f),v3(0,1.18f,0),.04f,.03f),WOOD);}V t=rZ(rY(sub(q,v3(0,1.34f,0)),.7f),.42f);U(cylx(t,.115f,.80f),BRASS);U(cylx(sub(t,v3(.66f,0,0)),.145f,.16f),BRASS);U(cylx(sub(t,v3(-.92f,0,0)),.07f,.16f),IRON);for(int k=-1;k<=1;k++)U(cylx(sub(t,v3(k*.36f,0,0)),.13f,.025f),IRON);U(sph(sub(q,v3(0,1.22f,0)),.10f),BRASS);}
  {V q=sub(p,v3(4.6f,0,PZ+1.5f));U(bx(sub(q,v3(0,.34f,0)),.62f,.34f,.26f)-.02f,IRON);U(bx(sub(q,v3(0,.70f,0)),.66f,.03f,.30f),BRASS);for(int k=-2;k<=2;k++){float a=.34f*(hs(k+5,1,2)-.5f)*2;V l=sub(q,v3(k*.24f,.70f,0));U(cap2(l,v3(0,0,0),v3(0,.50f*cosf(a),.50f*sinf(a)),.022f,.018f),BRASS);U(sph(sub(l,v3(0,.54f*cosf(a),.54f*sinf(a))),.055f),k==0?RED:WOOD);}for(int k=0;k<3;k++)U(cylz(sub(q,v3(-.38f+k*.38f,.38f,-.27f)),.12f,.02f),PAPER);}
  for(int s=-1;s<=1;s+=2)for(int e=0;e<2;e++){V q=sub(p,v3(s*(10.4f+e*5.6f),0,PZ+2.1f));U(cyl(sub(q,v3(0,.28f,0)),.62f,.28f),MARB2);U(cyl(sub(q,v3(0,3.5f,0)),.40f,3.2f),MARB);U(tor(sub(q,v3(0,.62f,0)),.46f,.09f),BRASS);U(frus(sub(q,v3(0,6.8f,0)),.40f,.70f,.30f),MARB2);U(tor(sub(q,v3(0,6.4f,0)),.42f,.07f),BRASS);V l=sub(q,v3(0,2.9f,-.62f));U(cap(q,v3(0,2.6f,-.4f),v3(0,2.7f,-.62f),.03f),BRASS);U(ell(l,v3(.15f,.21f,.15f)),LAMP);U(cyl(sub(l,v3(0,-.22f,0)),.10f,.03f),BRASS);}}
int layer(int k){YH=292;F=620;SUN=v3(-.3f,.7f,-.5f);AMB=.40f;KEY=.10f;SHAD=0;BOU=.12f;
  if(k==1){W=1240;H=640;X0=-620;Y0=0;CAM=v3(0,17,20);TMAX=170;AOR=2.6f;STEPS=360;KSTEP=.75f;F=470;return 1;}
  if(k==2){W=360;H=300;X0=-180;Y0=150;CAM=v3(0,17,14);TMAX=120;AOR=.9f;STEPS=320;KSTEP=.8f;F=470;AMB=.52f;KEY=.42f;SUN=v3(-.5f,.62f,-.6f);return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=320;KSTEP=.8f;AMB=.46f;KEY=.30f;SUN=v3(-.2f,.62f,-.6f);return 1;}
  ORTHO=1;YH=0;TMAX=10;AOR=.2f;STEPS=140;KSTEP=.85f;CAM=v3(0,0,-4);
  if(k>=11&&k<=26){float a=(k-11)*TAU/16;F=30;W=64;H=64;X0=-32;Y0=-32;SUN=v3(cosf(a),.10f,sinf(a));AMB=.16f;KEY=.86f;return 1;}
  if(k>=31&&k<=46){float a=(k-31)*TAU/16;F=30;W=92;H=64;X0=-46;Y0=-32;SUN=v3(cosf(a),.10f,sinf(a));AMB=.18f;KEY=.84f;return 1;}
  if(k>=51&&k<=62){F=104;W=240;H=240;X0=-120;Y0=-120;SUN=v3(-.5f,.62f,-.55f);AMB=.42f;KEY=.56f;SHAD=1;SHMAX=1;return 1;}
  if(k==70||k==71){F=26;W=62;H=62;X0=-31;Y0=-31;SUN=v3(-.5f,.62f,-.55f);AMB=.42f;KEY=.56f;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L==1){float x=p.x,z=p.z-CZ,r=h2(x,z),an=atan2f(z,x);V l=sub(v3(0,24.6f,CZ),p);float d=len(l);float k=mx(0,dot(n,mul(l,1/d)));float g=.62f*k*k/(1+d*d/9000)+.10f;float sg=TAU/28,u=rep(an-sg*.5f,sg)*r;float lm=0;for(int e=0;e<2;e++){float dd=len(v3(u,p.y-(e?24.8f:8.9f),r-RH-1.8f));lm+=.60f/(1+dd*dd*.075f);}
    if(*m==DOME){float y=p.y-34;float el=atan2f(y,r);int i=floorf(an/TAU*140),j=floorf(el*34);float a=fr(an/TAU*140)-.5f,b=fr(el*34)-.5f;float h=hs(i,j,5);float jx=(hs(i,j,6)-.5f)*.6f,jy=(hs(i,j,7)-.5f)*.6f;float rr=h2((a-jx)*cosf(el)*1.35f,b-jy);if(h>.60f&&rr<.10f+.26f*powf(h-.6f,1.3f)*2){*m=STAR;*s=.35f+.65f*(h-.6f)/.4f;return;}*s=*s*.34f+g*.30f+.05f;float gr=mn(ab(fr(an/TAU*28*3)-.5f),ab(fr(el*11.1f)-.5f));if(gr<.03f)*s+=.05f;return;}
    if(*m==FLOOR){float q=fr(r/7.2f);int ring=floorf(r/7.2f);float w=*s*.75f+.25f/(1+r*r/900);if(q<.05f){*m=INLAY;*s=w*1.1f;return;}float st=ab(rep(an,TAU/16))*r;float f=cosf(an*8);if(r<30&&r>12&&f>mixf(-.9f,1,(r-12)/18)){*m=INLAY;w*=.8f;}*s=w*(((ring+(int)floorf(an/TAU*32))&1)?1.0f:.74f);(void)st;return;}
    float b=ab(n.y)>.6f?1:1-.16f*(fr(p.y/1.6f)<.08f);*s=(*s*.62f+g+lm*.55f)*b*(.9f+.16f*fb2(an*30,p.y*.4f,3,4));return;}
  if(L==2){if(*m!=SUNM){V l=sub(v3(0,24.6f,CZ),p);float d=len(l);*s+=.60f*mx(0,dot(n,mul(l,1/d)))/(1+d*d/500);}else{*s=.62f+.38f*cl(-n.z,0,1)+.12f*(fb3(mul(sub(p,v3(0,24.6f,CZ)),.9f),3,4)-.5f);}return;}
  if(*m==P0){float a=PH;(void)a;float b=sinf(p.y*9+2.2f*vn3(mul(p,3),3))*.5f+.5f;float c=fb3(mul(p,2.4f),4,8);*s*=.80f+.22f*b+.20f*(c-.5f);if(c>.56f)*m=P0+3;return;}
  if(*m==P0+1){*s*=.82f+.24f*(sinf(p.y*16)*.5f+.5f);return;}if(*m==P0+2){V q=rZ(rX(p,.42f),.30f);float r=h2(q.x,q.z);*s=(ab(r-1.13f)<.035f)?.12f:.42f+.36f*(fr(r*9)<.6f);V l=v3(SUN.x,SUN.y,SUN.z);float b=-dot(p,l);V c=add(p,mul(l,b));if(b>0&&len(c)<.62f)*s*=.25f;return;}
  if(L==9){if(*m==FLOOR){float q=1.1f;int i=floorf(p.x/q),j=floorf(p.z/q);*s*=((i+j)&1)?.62f:.98f;if(fr(p.x/q)<.03f||fr(p.z/q)<.04f)*s*=.6f;}if(*m==WOOD)*s*=.84f+.26f*vn2(p.x*3,p.y*14+p.z*14,4);if(*m==PAPER){*s=*s*1.1f+.1f;if(n.y>.6f&&fr(p.z*16)<.3f&&vn2(p.x*30,floorf(p.z*16),4)>.4f)*s*=.5f;}
    float g=0;for(int a=-1;a<=1;a+=2)for(int e=0;e<2;e++){V l=sub(v3(a*(10.4f+e*5.6f),2.9f,PZ+1.4f),p);float d=len(l);g+=.60f/(1+d*d*.24f)*cl(.3f+.7f*dot(n,mul(l,1/d)),0,1);}if(*m!=LAMP)*s=*s+g*.6f;}}

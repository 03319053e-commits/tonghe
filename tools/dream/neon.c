// 霓虹游行：一九八一年的人想象出来的以后
#include "rm.h"
enum{CONC=1,CONC2,METAL,LIT,LITB,DARK,PIPE,SIGN,AWN,CABLE,TUBE_R,TUBE_T,TUBE_A,FLOOR,RAIL,BOX,SCREEN,RED,GLASS,WOOD,PAPER=30,PAPER2,GOLD,FIN,EYE,TEETH,HORN,CLOTHR,DRUM,SKIN,WHEEL,CREW,UMB=50};
static float PH=0;
static const float SG[14][5]={ // 招牌：x y 宽 高（画面上的格子，按这一层的坐标），朝外的竖牌还是平贴的横牌
 {-612,168,26,120,0},{-520,226,70,24,1},{-408,120,30,150,0},{-322,238,84,26,1},{-236,176,24,104,0},{-150,212,92,34,1},{-62,190,24,96,0},{74,232,70,24,1},{140,158,26,112,0},{236,206,96,38,1},{330,128,30,146,0},{420,236,72,24,1},{520,172,26,110,0},{610,214,80,30,1}};
#define ZB 62.f
static float bay_(float x,int*i,float*u){float c=13.5f;*i=roundf(x/c);*u=x-*i*c;return c*.5f;}
static void dhead(V p);static void dseg(V p);static void dtail(V p);static void koi(V p);static void man(V p,float o,int kind);static void cart(V p);
void map(V p){
  if(L>=11&&L<=18){dhead(rY(p,-.26f));return;}if(L==19){dseg(rY(p,-.26f));return;}if(L==20){dtail(p);return;}if(L>=21&&L<=28){koi(rY(p,-.24f));return;}if(L>=31&&L<=38){man(p,0,1);return;}if(L>=41&&L<=48){man(p,0,0);return;}if(L>=51&&L<=54){cart(rY(p,-.22f));return;}
  if(L==1){ // 天边的巨塔
    float c=44;for(int e=-1;e<=1;e++){int i=roundf(p.x/c)+e;float z=330+170*hs(i,2,3),x=i*c+14*(hs(i,1,3)-.5f),h=70+150*powf(hs(i,3,3),1.4f),a=11+9*hs(i,4,3);V q=sub(p,v3(x,0,z));float d=bx(sub(q,v3(0,h/2,0)),a,h/2,a);if(i%3==0)d=mn(d,bx(sub(q,v3(0,h*.35f,0)),a*1.35f,h*.35f,a*1.2f));if(i%3==1){d=mx(d,(ab(q.x)*.5f+q.y*.86f-(h+a*.2f)*.86f));}if(i%4==2)d=mn(d,cyl(sub(q,v3(0,h+7,0)),a*.7f,9));U(d,CONC);U(cap2(q,v3(a*.3f,h,0),v3(a*.3f,h+26+20*hs(i,5,3),0),.9f,.2f),METAL);if(i%3!=1)for(int k=0;k<4;k++)U(mx(bx(sub(q,v3(0,h*(.3f+.2f*k),0)),a+.8f,.9f,a+.8f),-1e9f),CONC2);
      if(i%2==0){V g=sub(q,v3(24,h*.55f,0));U(bx(g,22,2.2f,3),CONC2);U(bx(sub(g,v3(0,3,0)),22,.5f,3.4f),TUBE_T);}}
    U(p.y+2,DARK);return;}
  if(L==2){ // 街那头的楼，挤在一起，阳台、管子、雨棚、招牌
    int i;float u;float w=bay_(p.x,&i,&u);float h=11+ab(i)*13.5f*.60f+13*hs(i,1,5),zf=ZB+3.4f*hs(i,2,5);float z=p.z-zf;float d=mx(mx(ab(u)-w+.18f,-z),mx(p.y-h,z-16));if(i==0){d=mx(d,3.6f-ab(u));}U(d,hs(i,3,5)>.5f?CONC:CONC2);
    if(i==0&&ab(u)<3.9f){CELL(z<0?-z:.4f,.4f);}else if(z>-4&&z<3&&p.y<h+3){float fy=3.6f;float v=rep(p.y-7.4f,fy);int j=roundf((p.y-7.4f)/fy);
      if(p.y>5.2f&&j*fy+7.4f<h-1.5f){if(hs(i,j,6)>.35f){float bw=2.1f+1.6f*hs(i,j,7),bxx=(hs(i,j,8)-.5f)*5;U(bx(v3(u-bxx,v+1.2f,z+.75f),bw,.10f,.85f),CONC2);U(mx(bx(v3(u-bxx,v+.65f,z+1.52f),bw,.50f,.05f),.06f-ab(rep(u,.42f))),RAIL);if(hs(i,j,9)>.5f)U(bx(v3(u-bxx+bw*.55f,v+.75f,z+.75f),.46f,.36f,.42f),BOX);}U(mx(ab(v-1.72f)-.06f,ab(z+.05f)-.12f),PIPE);}
      for(int k=0;k<2;k++){float px=(hs(i,k,10)-.5f)*11;U(mx(h2(u-px,z+.30f)-.17f,p.y-h),PIPE);U(mx(h2(u-px,z+.30f)-.24f,ab(rep(p.y,5.1f))-.12f),PIPE);}
      // 底层铺面：亮着灯的橱窗和雨棚
      U(bx(v3(u,p.y-2.3f,z+.02f),w-1.0f,1.7f,.10f),LIT);U(mx(bx(v3(u,p.y-2.3f,z-.02f),w-1.0f,1.75f,.18f),mn(ab(rep(u,1.9f)),ab(p.y-3.2f))-.08f)*.9f,METAL);{float a_=(p.y-4.45f)+.38f*(-z);U(mx(mx(ab(a_)-.06f,ab(u)-w+.7f),mx(z,-2.6f-z))*.8f,AWN);U(mx(mx(ab(z+2.6f)-.05f,ab(u)-w+.7f),mx(3.0f-p.y+.15f*ab(sinf(u*3)),p.y-3.5f))*.8f,AWN);}}
    else CELL(mx(z<-4?-4-z:0,0),.3f);
    if(p.y>h-1){U(bx(v3(u,p.y-h,z-6),w-1.4f,1.2f,4),CONC);if(i%3==0){U(cyl(v3(u-1.5f,p.y-h-3.4f,z-5),1.9f,2.0f),METAL);for(int s=-1;s<=1;s+=2)U(cap(v3(u-1.5f,p.y-h,z-5),v3(s*1.3f,0,0),v3(s*1.3f,2,0),.12f),METAL);}if(i%3==1)U(cap2(v3(u,p.y-h,z-4),v3(0,0,0),v3(0,9,0),.16f,.05f),METAL);}
    CELL(w-ab(u),.25f);
    // 招牌的底板，字留给网页现画
    for(int k=0;k<14;k++){float z0=ZB-3.2f-(SG[k][4]==0?.7f:0),q=z0/F;V c=v3((SG[k][0])*q,CAM.y-(SG[k][1]+SG[k][3]/2-YH)*q,z0);V r=sub(p,c);float a=SG[k][2]/2*q,b=SG[k][3]/2*q;U(bx(r,a+.10f,b+.10f,.22f),SIGN);U(bx(sub(r,v3(0,0,2.2f)),.10f,.10f,2.2f),METAL);U(mx(bx(r,a+.22f,b+.22f,.10f),-bx(r,a+.10f,b+.10f,1)),METAL);}
    U(p.y,FLOOR);
    // 横过街的电线
    for(int k=0;k<5;k++){float y=22+5.5f*k-2.4f*(1-powf(fr(p.x/60+k*.37f)*2-1,2));U(h2(p.y-y,p.z-52-1.6f*k)-.055f,CABLE);}return;}
  // 前景：过街天桥，铁网栏杆，电视墙，电缆，投币机一样的铁箱子
  U(bx(sub(p,v3(0,-1,PZ-6)),60,1,8.4f),FLOOR);float z=p.z-PZ-2.15f;U(bx(v3(p.x,p.y-1.06f,z),60,.05f,.08f)-.02f,RAIL);U(bx(v3(p.x,p.y-.10f,z),60,.08f,.07f),RAIL);{float x=rep(p.x,2.35f);U(bx(v3(x,p.y-.55f,z),.05f,.55f,.06f),RAIL);float c=.17f,a=ab(rep(p.x+p.y,c)),b=ab(rep(p.x-p.y,c));U(mx(mn(a,b)*.7f-.010f,mx(ab(p.y-.58f)-.42f,ab(z)-.012f)),METAL);}
  U(cap(v3(rep(p.x,9.4f),p.y,p.z),v3(-4.7f,1.36f-.0f,PZ+2.3f),v3(4.7f,1.36f,PZ+2.3f),.045f),CABLE);
  {V q=sub(p,v3(-8.3f,0,PZ+1.0f));for(int j=0;j<3;j++)for(int i=0;i<3;i++){if(j==2&&i==0)continue;V c=sub(q,v3(-.98f+i*.98f+.05f*(j&1),.42f+j*.80f,.04f*((i+j)%2)));U(bx(c,.44f,.36f,.42f)-.025f,BOX);U(ell(sub(c,v3(-.05f,.02f,-.40f)),v3(.33f,.28f,.09f)),SCREEN);U(cylz(sub(c,v3(.36f,.16f,-.44f)),.035f,.03f),METAL);U(cylz(sub(c,v3(.36f,.04f,-.44f)),.035f,.03f),METAL);}U(cap(q,v3(-.6f,2.75f,0),v3(-1.0f,3.6f,0),.018f),METAL);U(cap(q,v3(-.6f,2.75f,0),v3(-.2f,3.7f,0),.018f),METAL);}
  {V q=sub(p,v3(7.8f,0,PZ+1.15f));U(bx(sub(q,v3(0,1.05f,0)),.72f,1.05f,.40f)-.02f,RED);U(bx(sub(q,v3(-.10f,1.42f,-.41f)),.50f,.52f,.02f),LIT);for(int i=0;i<4;i++)for(int j=0;j<2;j++)U(cyl(sub(q,v3(-.46f+i*.24f,1.18f+j*.44f,-.40f)),.065f,.12f),(i+j)%3==0?TUBE_A:(i+j)%3==1?TUBE_T:RED);U(bx(sub(q,v3(.54f,1.05f,-.41f)),.10f,.22f,.03f),METAL);U(bx(sub(q,v3(-.05f,.42f,-.41f)),.42f,.12f,.03f),DARK);U(bx(sub(q,v3(0,2.02f,-.41f)),.62f,.06f,.03f),TUBE_R);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*13.4f,0,PZ+1.9f));U(cyl(sub(q,v3(0,2.9f,0)),.11f,2.9f),METAL);U(cap(q,v3(0,5.4f,0),v3(-s*1.9f,5.8f,-.1f),.06f),METAL);U(bx(sub(q,v3(-s*2.2f,5.72f,-.1f)),.62f,.07f,.16f),METAL);U(bx(sub(q,v3(-s*2.2f,5.63f,-.1f)),.55f,.03f,.12f),LIT);}
  {V q=sub(p,v3(4.7f,0,PZ+.9f));U(cyl(sub(q,v3(0,.32f,0)),.30f,.32f),METAL);U(tor(sub(q,v3(0,.62f,0)),.29f,.04f),METAL);U(cyl(sub(q,v3(0,.635f,0)),.24f,.01f),DARK);V b=sub(p,v3(-5.0f,0,PZ+1.4f));U(bx(sub(b,v3(0,.26f,0)),.42f,.26f,.32f),WOOD);U(bx(sub(b,v3(.12f,.70f,.03f)),.32f,.18f,.26f),WOOD);}}
// —— 游行里的东西（平行投影）——
static float scale_(V p,float k){float a=p.x*k,b=p.y*k;int j=floorf(b);float u=fr(a+.5f*(j&1))-.5f,v=fr(b);return ab(h2(u,v)-.62f)-.09f;}
static void dhead(V p){ // 纸龙的头，朝 -x；嘴一开一合
  float op=.30f+.16f*sinf(PH*TAU);float d=ell(p,v3(.62f,.46f,.46f));d=smin(d,ell(sub(p,v3(-.52f,-.02f,0)),v3(.52f,.24f,.32f)),.14f);U(d,PAPER);V j=sub(p,v3(-.05f,-.30f,0));j=rZ(j,-op);U(ell(sub(j,v3(-.42f,-.06f,0)),v3(.50f,.14f,.28f)),PAPER2);
  U(ell(sub(p,v3(-1.0f,.14f,0)),v3(.17f,.14f,.24f)),PAPER2);for(int s=-1;s<=1;s+=2){U(sph(sub(p,v3(-.36f,.28f,s*.30f)),.17f),EYE);U(sph(sub(p,v3(-.45f,.29f,s*.40f)),.065f),GOLD);U(ell(rZ(sub(p,v3(-.34f,.46f,s*.30f)),.3f),v3(.30f,.07f,.12f)),GOLD);U(cap2(p,v3(-.02f,.38f,s*.24f),v3(.40f,.92f,s*.40f),.075f,.05f),HORN);U(cap2(p,v3(.40f,.92f,s*.40f),v3(.88f,1.06f,s*.50f),.05f,.012f),HORN);U(cap2(p,v3(.40f,.92f,s*.40f),v3(.30f,1.26f,s*.44f),.045f,.012f),HORN);
    float w=.10f*sinf(PH*TAU+s);V a=v3(-1.06f,.02f,s*.24f),b=v3(-1.42f,-.10f+w,s*.40f),c=v3(-1.60f,.30f+w*1.6f,s*.50f);U(cap2(p,a,b,.035f,.026f),GOLD);U(cap2(p,b,c,.026f,.008f),GOLD);
    for(int k=0;k<5;k++){U(mx(h2(p.x+.98f-k*.17f,p.z-s*(.20f+.02f*k))-.052f*cl((p.y+.27f)*7,0,1),mx(p.y+.13f,-p.y-.27f))*.7f,TEETH);}}
  for(int k=0;k<9;k++){float a=1.1f+k*.52f,w=.08f*sinf(PH*TAU+k);for(int s=-1;s<=1;s+=2)U(cap2(p,v3(.30f,.32f*sinf(a),.36f*s),v3(.92f+w,.80f*sinf(a)+.05f,.62f*s),.12f,.015f),k&1?FIN:GOLD);}U(ell(sub(p,v3(-.30f,-.62f-.1f*op,0)),v3(.10f,.24f,.07f)),FIN);}
static void dseg(V p){float d=ell(p,v3(.36f,.44f,.44f));U(d,p.y<-.16f?PAPER2:PAPER);U(mx(ab(h2(p.y,p.z)-.45f)-.022f,ab(p.x)-.045f),GOLD);float f=mx(mx(ab(p.z)-.035f,p.y-.74f+.9f*ab(p.x-.06f)),-(p.y-.36f));U(f*.8f,FIN);for(int s=-1;s<=1;s+=2)U(cap2(p,v3(0,-.12f,s*.40f),v3(.18f,-.42f,s*.60f),.05f,.01f),GOLD);}
static void dtail(V p){U(cap2(p,v3(-.4f,0,0),v3(.55f,.06f,0),.40f,.15f),PAPER);for(int k=-2;k<=2;k++)U(cap2(p,v3(.50f,.05f,0),v3(1.25f-.10f*ab(k),.06f+k*.24f+.05f*sinf(PH*TAU+k),.0f),.09f,.012f),k&1?GOLD:FIN);}
static void koi(V p){ // 灯做的锦鲤，身子左右摆
  float w=.16f*sinf(PH*TAU-p.x*2.1f)*sst(-1.0f,1.4f,p.x);p.z-=w;float d=ell(p,v3(1.12f,.42f,.36f));d=smin(d,ell(sub(p,v3(.95f,0,0)),v3(.42f,.16f,.12f)),.18f);U(d,PAPER);float t=mx(ab(p.z)-.030f,0);
  V q=sub(p,v3(1.20f,.0f,0));float an=atan2f(q.y,q.x),r=h2(q.x,q.y);float R=.98f*(.55f+.45f*ab(sinf(an*1.15f)));U(mx(mx(t,r-R),ab(an)-.98f)*.75f,FIN);U(mx(mx(t,(p.y-.78f)+ab(p.x+.08f)*.55f),-(p.y-.28f))*.75f,FIN);for(int s=-1;s<=1;s+=2){V f=sub(p,v3(-.42f,-.22f,s*.30f));f=rX(f,s*(.7f+.25f*sinf(PH*TAU)));U(mx(mx(ab(f.z)-.025f,h2(f.x-.18f,f.y+.12f)-.32f),-(f.x+.12f))*.8f,FIN);U(sph(sub(p,v3(-.86f,.08f,s*.225f)),.085f),EYE);U(cap2(p,v3(-1.08f,-.10f,s*.10f),v3(-1.24f,-.30f,s*.22f),.022f,.006f),GOLD);}U(tor(rZ(sub(p,v3(-1.10f,-.06f,0)),1.57f),.085f,.03f),GOLD);}
static void man(V p,float o,int kind){ // 举灯杆的人，小小一个
  float st=sinf((PH+o)*TAU);U(cap2(p,v3(0,.86f,0),v3(0,1.36f,0),.15f,.17f),CREW);U(sph(sub(p,v3(-.02f,1.62f,0)),.135f),SKIN);for(int s=-1;s<=1;s+=2)U(cap2(p,v3(0,.84f,s*.07f),v3(s*st*.26f,.04f,s*.07f),.085f,.055f),DARK);if(kind){U(cap2(p,v3(0,1.30f,.12f),v3(-.24f,1.52f,.08f),.055f,.045f),CREW);U(cap2(p,v3(0,1.30f,-.12f),v3(-.22f,1.22f,-.10f),.055f,.045f),CREW);U(cap(p,v3(-.24f,.9f,0),v3(-.24f,2.9f,0),.025f),WOOD);}
  else{V u=sub(p,v3(-.10f,1.92f,0));U(mx(mx(ab(len(sub(u,v3(0,-.52f,0)))-.86f)-.02f,-.02f-u.y),0),UMB);U(cap(u,v3(0,-.7f,0),v3(0,.42f,0),.016f),METAL);U(cap2(p,v3(0,1.28f,.10f),v3(-.10f,1.24f,-.1f),.05f,.04f),CREW);}}
static void cart(V p){ // 花车：轮子、台子、霓虹骨架的莲花，中间一面鼓
  U(bx(sub(p,v3(0,.80f,0)),2.1f,.20f,.8f),RED);U(bx(sub(p,v3(0,1.03f,0)),2.2f,.04f,.88f),GOLD);for(int k=-1;k<=1;k+=2)for(int s=-1;s<=1;s+=2){V w=sub(p,v3(k*1.35f,.48f,s*.86f));U(mx(ab(h2(w.x,w.y)-.42f)-.06f,ab(w.z)-.05f),WHEEL);float a=atan2f(w.y,w.x)+PH*TAU/8;U(mx(mx(ab(rep(a,TAU/8))*h2(w.x,w.y)-.03f,h2(w.x,w.y)-.42f),ab(w.z)-.03f),WHEEL);}
  U(mx(mx(ab(p.z)-.92f,ab(p.x)-2.15f),mx(p.y-.72f,.36f+.10f*ab(sinf(p.x*5))-p.y))*.8f,CLOTHR);
  for(int r=0;r<3;r++){V q=sub(p,v3(0,1.08f,0));float a0=r*.26f;V e=q;rot(&e.x,&e.z,a0);pol(&e.x,&e.z,10-r*2);float R=1.75f-.42f*r,H=.55f+.52f*r;V b=v3(.25f,.05f,0),c=v3(R,H*.62f,0),t=v3(R+.12f-.26f*r,H+.45f,0);float w=.30f-.04f*r;float d=smin(cap2(e,b,c,.10f,w*.55f),cap2(e,c,t,w*.55f,.02f),.12f);U(d*.8f,r==1?PAPER2:PAPER);U(cap(e,add(c,v3(.10f,.0f,0)),add(t,v3(.05f,0,0)),.025f),r==1?TUBE_T:TUBE_R);}
  V d=sub(p,v3(0,2.55f,0));U(mx(h2(d.x,d.y)-.62f-.08f*(1-powf(d.z/.45f,2)),ab(d.z)-.45f),DRUM);U(mx(h2(d.x,d.y)-.60f,ab(ab(d.z)-.46f)-.02f),TEETH);U(torz(sub(d,v3(0,0,-.47f)),.40f,.03f),RED);U(torz(d,.95f,.035f),TUBE_A);}
int layer(int k){YH=292;F=620;SUN=v3(-.4f,.6f,-.5f);AMB=.40f;KEY=.20f;SHAD=0;BOU=.16f;
  if(k==1){W=1240;H=400;X0=-620;Y0=0;CAM=v3(0,24,0);TMAX=760;AOR=9;STEPS=420;KSTEP=.8f;return 1;}
  if(k==2){W=1500;H=560;X0=-750;Y0=0;CAM=v3(0,11,0);TMAX=110;AOR=1.1f;STEPS=420;KSTEP=.8f;return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=320;KSTEP=.8f;AMB=.52f;KEY=.34f;return 1;}
  ORTHO=1;YH=0;TMAX=20;AOR=.22f;STEPS=220;KSTEP=.8f;AMB=.46f;KEY=.44f;SUN=v3(-.35f,.6f,-.6f);CAM=v3(0,0,-8);
  if(k>=11&&k<=18){PH=(k-11)/8.f;F=44;W=130;H=96;X0=-74;Y0=-60;return 1;}if(k==19){F=44;W=52;H=64;X0=-24;Y0=-38;return 1;}if(k==20){F=44;W=86;H=60;X0=-32;Y0=-30;return 1;}
  if(k>=21&&k<=28){PH=(k-21)/8.f;F=27;W=96;H=52;X0=-39;Y0=-26;return 1;}
  if(k>=31&&k<=38){PH=(k-31)/8.f;F=17;W=22;H=54;X0=-11;Y0=-52;return 1;}if(k>=41&&k<=48){PH=(k-41)/8.f;F=17;W=30;H=44;X0=-16;Y0=-42;return 1;}
  if(k>=51&&k<=54){PH=(k-51)/4.f;F=27;W=132;H=116;X0=-66;Y0=-114;return 1;}return 0;}
static int KK=0;
void skin(V p,V n,float t,int*m,float*s){
  if(L==1){if(*m==CONC&&ab(n.y)<.3f){float u=(ab(n.x)>ab(n.z)?p.z:p.x)/3.4f,v=p.y/3.6f;int i=floorf(u),j=floorf(v);float r=hs(i,j,(int)(p.z*.02f)+3);if(fr(u)>.3f&&fr(v)>.35f&&r>.60f+.3f*hs((int)floorf(p.x/44+.5f),j/9,4)){*m=r>.93f?LITB:LIT;*s=.25f+.5f*hs(i,j,8);}else *s*=.8f+.25f*fb2(p.x*.05f,p.y*.03f,3,4);}return;}
  if(L==2){if((*m==CONC||*m==CONC2)&&ab(n.z)>.7f&&p.y>5.6f){int i;float u;bay_(p.x,&i,&u);float a=(u+6.7f)/2.24f,v=(p.y-7.4f+1.8f)/3.6f;int q=floorf(a),j=floorf(v);float r=hs(i*8+q,j,12);if(fr(a)>.22f&&fr(a)<.80f&&fr(v)>.34f&&fr(v)<.84f){if(r>.46f){*m=r>.86f?LITB:LIT;*s=.24f+.55f*hs(i*8+q,j,13);if(ab(fr(a)-.51f)<.03f||(hs(q,j,14)>.6f&&fr(fr(v)*9)<.35f))*s*=.45f;}else{*m=DARK;*s=.3f;}return;}}
    if(*m==CONC||*m==CONC2){float st=fb2(p.x*1.4f,p.y*.18f,4,6);*s*=.62f+.55f*st;*s+=.20f*expf(-p.y/6.f);}if(*m==LIT&&p.y<4.6f){*s=.50f+.42f*vn2(p.x*1.1f,p.y*1.6f,5);if(vn2(p.x*2.6f,p.y*2.2f,9)>.66f)*s*=.4f;}
    if(*m==FLOOR){*m=0;return;}if(*m==AWN&&fr(p.x*.55f)<.5f)*s*=.55f;return;}
  if(L==9){if(*m==FLOOR){if(fb2(p.x*.55f,p.z*1.1f,4,8)>.545f&&n.y>.8f){*m=0;return;}*s*=.70f+.4f*fb2(p.x*3,p.z*4,3,5);if(fr(p.x/2.35f)<.02f)*s*=.4f;}if(*m==SCREEN){*m=SCREEN;*s=.35f+.35f*vn2(p.x*7,p.y*30,4)+.2f*(fr(p.y*26)<.5f);}if(*m==WOOD)*s*=.8f+.3f*(fr(p.y*7)<.5f);return;}
  if(*m==PAPER||*m==PAPER2){float r=L>=11&&L<30?scale_(L<=20?v3(p.x,p.y,0):v3(p.x*.9f,p.y*1.2f,0),4.2f):1;*s=.40f+.52f*cl(-n.z,0,1)+.06f*n.y;if(r<0)*s*=.62f;if(L>=21&&L<=28){if(vn2(p.x*1.7f+3,p.y*2.2f,5)>.52f)*m=PAPER2;}}
  if(*m==FIN)*s=.42f+.42f*fr(atan2f(p.y,p.x-.4f)*6)*.6f+.1f;}

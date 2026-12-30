// 第九气象站：石灯路九号楼上的一间小屋，窗外是一条有电车的大街。跟教堂一样，屋里屋外只有一个镜头、一个灭点
#include "rm.h"
enum{WALL=1,WOOD,DARKW,FLOOR,RUG,BRASS,IRON,CLOTH,PAPER,GLOW,GREEN,PLATE,CEIL,GLASSC,COAT,CREAMW,RED,DIAL,MAPM,INKM,SEAM,  STREET=30,PAVE,FAC1,FAC2,FAC3,TRIM,WINL,WIND,SIGN,LAMP,WIRE,DOME,TRACK,SHADE,NEON};
#define G0 (-5.2f)   // 街面在脚下五米二
#define RW 5.0f      // 屋子半宽
#define RZ 14.5f     // 后墙
#define WY0 1.12f
#define WY1 5.05f
#define WHW 3.25f
// 竖着的招牌，正对着我们：左右、远近、宽、下沿、高、底色号
static const float SG[][6]={{-1,45.5f,1.30f,-.3f,5.8f,0},{1,48.5f,1.35f,-.9f,6.0f,1},{-1,55,1.30f,.4f,5.2f,2},{1,59,1.30f,.9f,5.0f,3},{-1,66,1.25f,-.9f,4.7f,1},{1,71,1.25f,-.4f,4.9f,0},{-1,79,1.25f,1.1f,4.6f,3},{1,86,1.2f,-1.f,4.4f,2},{-1,95,1.3f,-.6f,4.6f,0},{1,104,1.3f,.9f,4.6f,1},{-1,116,1.4f,.2f,4.8f,2},{1,128,1.4f,-.8f,4.8f,3},{-1,142,1.5f,-.6f,5,1},{1,158,1.5f,.4f,5,0},{-1,176,1.6f,0,5,3},{1,196,1.6f,0,5,2}};
#define NSG 16
#define SX_(i) (SG[i][0]*(10.75f-SG[i][2]*.5f))
static int SGI=-1;
typedef struct{float z0,w,h;int st,sd;}Lot;static Lot LT[2][40];static int NL[2]={0,0};
static void lots(){if(NL[0])return;for(int s=0;s<2;s++){float z=26;int n=0;while(z<345&&n<40){Lot*l=&LT[s][n];l->z0=z;l->w=10+6*hs(n,s,1);l->h=(int)(3+hs(n,s,2)*3.4f)*3.5f+2.2f;if(n>1&&n%4==(s?2:0))l->h+=4;l->st=(int)(hs(n,s,3)*4)%4;l->sd=n*7+s*3;z+=l->w;n++;}NL[s]=n;}}
static void street(V p){U(p.y-G0,ab(p.x)<7.4f?STREET:PAVE);U(bx(sub(p,v3(p.x>0?9.2f:-9.2f,G0+.07f,200)),1.8f,.09f,190)-.02f,PAVE);
  int s=p.x>0;float x=ab(p.x);lots();
  if(x>6){float dl=1e9f;for(int i=0;i<NL[s];i++){Lot*l=&LT[s][i];float zc=l->z0+l->w*.5f,dz=ab(p.z-zc)-l->w*.5f;if(dz>1.2f){dl=mn(dl,dz-.9f);continue;}float y=p.y-G0,u=x-11.f;int m=l->st==0?FAC1:l->st==1?FAC2:l->st==2?FAC3:FAC1;
      float d=mx(mx(-u,dz+.04f),y-l->h);
      // 底层骑楼：退进去，留一排柱子
      float ar=mx(mx(-u-1,u-2.6f),mx(ab(rep(p.z-l->z0,l->w/3)-0)-l->w/6+.42f,y-3.3f));d=mx(d,-ar);U(d,m);U(mx(mx(-u-.26f,u-.3f),mx(ab(y-3.75f)-.24f,dz)),TRIM);U(mx(mx(-u-.50f,u-.3f),mx(ab(y-l->h+.10f)-.24f,dz-.02f)),TRIM);
      float fl=3.5f;if(l->st==0||l->st==3){float q=rep(y-4.0f,fl);if(y>5&&y<l->h-1)U(mx(mx(-u-.14f,u),mx(ab(q)-.10f,dz)),TRIM);float pz=rep(p.z-l->z0,l->w/4);U(mx(mx(-u-.18f,u),mx(ab(pz)-.20f,mx(4-y,y-l->h))),TRIM);}
      if(l->st==1){float pz=rep(p.z-l->z0,l->w/5);U(mx(mx(-u-.34f,u),mx(ab(pz)-.16f,mx(4-y,y-l->h-1.4f))),TRIM);U(mx(mx(-u,u-3),mx(ab(p.z-zc)-l->w*.22f,y-l->h-3.4f)),m);}
      // 阳台
      if(l->st!=1){float q=rep(y-7.4f,fl*2);float bz=rep(p.z-zc,l->w/2);if(y>5&&y<l->h-1.5f){U(mx(mx(-u-.40f,u),mx(ab(q+.0f)-.07f,ab(bz)-1.5f)),TRIM);U(mx(mx(ab(u+.37f)-.03f,mx(-q,q-.95f)),mx(ab(rep(p.z,.42f))-.05f,ab(bz)-1.5f)),IRON);U(mx(mx(ab(u+.37f)-.05f,ab(q-.98f)-.05f),ab(bz)-1.5f),IRON);}}
      if(l->st==2)U(mx(ab(p.z-zc)*.72f+(y-l->h)*.7f-l->w*.30f,mx(ab(u-.4f)-.4f,l->h-y)),m);
      if(l->st==3){V q=v3(u-1.8f,y-l->h,p.z-zc);U(cyl(sub(q,v3(0,1.4f,0)),2.0f,1.5f),FAC1);U(mx(ell(sub(q,v3(0,2.9f,0)),v3(2.2f,2.4f,2.2f)),2.9f-q.y),DOME);U(cap2(q,v3(0,5.2f,0),v3(0,7.6f,0),.14f,.03f),BRASS);}
    }if(dl<1e8f)CELL(dl,.02f);
    // 招牌
    for(int i=0;i<NSG;i++){if((SG[i][0]>0)!=s)continue;float dz=p.z-SG[i][1];if(ab(dz)>2){CELL(ab(dz)-1.9f,.02f);continue;}V q=sub(p,v3(SX_(i),SG[i][3]+SG[i][4]*.5f,SG[i][1]));float w=SG[i][2]*.5f,hh=SG[i][4]*.5f;U(bx(q,w,hh,.12f)-.02f,SIGN);U(mx(mx(bx2(q.x,q.y,w+.09f,hh+.09f),-bx2(q.x,q.y,w,hh)),ab(q.z)-.17f),NEON);U(cap(p,v3(SG[i][0]*11,SG[i][3]+SG[i][4]+.35f,SG[i][1]),v3(SX_(i),SG[i][3]+SG[i][4]+.1f,SG[i][1]),.05f),IRON);}}
  // 路灯、电线杆、横过街的吊线、电车线
  {float z=p.z-22*roundf(p.z/22);if(p.z>40&&p.z<330){for(int e=-1;e<=1;e+=2){V q=v3(p.x-e*8.3f,p.y-G0,z);if(ab(q.x)<1.6f){U(mx(h2(q.x,q.z)-.085f,mx(-q.y,q.y-6.3f)),IRON);U(cyl(sub(q,v3(0,.4f,0)),.17f,.4f),IRON);for(int k=-1;k<=1;k+=2){U(cap(q,v3(0,5.0f,0),v3(k*.72f,5.35f,0),.05f),IRON);U(sph(sub(q,v3(k*.74f,5.72f,0)),.27f),LAMP);}}else CELL(ab(q.x)-1.5f,.03f);}
      U(h2(z,p.y-G0-6.2f+.10f*(1-powf(p.x/8.3f,2))*4)*.9f-.018f,ab(p.x)<8.4f?WIRE:WIRE);if(ab(p.x)>8.4f)D=D;}}
  for(int e=-1;e<=1;e+=2)U(h2(p.x-e*1.9f,p.y-G0-5.7f)-.016f,WIRE);
  // 街尽头：一座带钟的圆顶楼
  {V q=sub(p,v3(0,G0,338));U(bx(sub(q,v3(0,9,8)),17,9,8),FAC1);U(bx(sub(q,v3(0,18.4f,8)),17.6f,.5f,8.6f),TRIM);U(bx(sub(q,v3(0,22,6)),5,5,5),FAC1);U(bx(sub(q,v3(0,27.2f,6)),5.5f,.45f,5.5f),TRIM);U(cyl(sub(q,v3(0,30,6)),3.9f,3),FAC1);U(mx(ell(sub(q,v3(0,33,6)),v3(4.4f,5.4f,4.4f)),33-q.y),DOME);U(cap2(q,v3(0,38,6),v3(0,44,6),.4f,.08f),BRASS);U(cylz(sub(q,v3(0,22.6f,.9f)),2.6f,.3f),LAMP);for(int i=-3;i<=3;i++)U(cyl(sub(q,v3(i*4.6f,9,-.6f)),.62f,8.4f),TRIM);}}
// —— 屋里 ——
static void tabl(V q,float a,float b,float h){U(bx(sub(q,v3(0,h,0)),a,.045f,b)-.01f,WOOD);}
static void room(V p){float x=p.x,y=p.y,z=p.z,ax=ab(x);if(z>RZ+.36f)return; /* 墙外头什么也没有，街景是另一层 */U(y,FLOOR);U(5.85f-y,CEIL);U(mx(5.85f-.16f-y,mx(mn(ax-RW+.16f,z-RZ+.16f)*-1,-1e9f))*0+1e9f,WOOD);
  // 后墙和窗
  {float hole=bx2(x,y-(WY0+WY1)*.5f,WHW,(WY1-WY0)*.5f);U(mx(mx(RZ-z,z-RZ-.32f),-hole),WALL);U(mx(mx(hole-.17f,-hole),ab(z-RZ+.03f)-.07f),CREAMW);U(mx(ab(y-WY0+.04f)-.05f,mx(ax-WHW-.24f,ab(z-RZ+.05f)-.20f)),CREAMW);
   if(hole<.2f&&z>RZ-.3f){float zz=ab(z-RZ-.14f)-.055f;U(mx(mx(ab(rep(x,2.1666f)-1.0833f*(x>0?1:1))-0,0),0)*0+1e9f,WOOD);for(int k=-1;k<=1;k+=2)U(mx(ab(x-k*1.083f)-.085f,mx(zz,hole)),CREAMW);U(mx(ab(y-3.95f)-.07f,mx(zz,hole)),CREAMW);float cx=x-2.1667f*roundf(x/2.1667f);U(mx(ab(cx)-.026f,mx(zz+.02f,mx(hole,3.95f-y))),CREAMW);U(mx(ab(y-2.02f)-.026f,mx(zz+.02f,mx(hole,y-3.95f))),CREAMW);U(mx(ab(ab(cx)-1.02f)-.045f,mx(zz,hole)),CREAMW);}}
  // 两边的墙、墙裙、踢脚、挂镜线
  U(RW-ax,WALL);{float w=mn(RW-ax,ax<WHW+.3f?1e9f:RZ-z);U(mx(w-.045f,y-1.28f),DARKW);U(mx(w-.085f,ab(y-1.31f)-.045f),WOOD);U(mx(w-.075f,y-.16f),DARKW);w=mn(RW-ax,RZ-z);U(mx(w-.05f,ab(y-5.28f)-.05f),WOOD);U(mx(w-.14f,5.64f-y),CREAMW);}
  // 帘子：两边拢起来，上头一道帷
  for(int s=-1;s<=1;s+=2){float u=s*x-WHW-.02f,t=cl((y-2.1f)/2.9f,0,1),w=y>2.1f?mixf(.24f,.62f,t*t):mixf(.36f,.24f,cl((y-.2f)/1.9f,0,1));if(ab(u)<1.4f&&z>RZ-.9f){float f=.055f*sinf(u*26+y*.6f);U(mx(mx(ab(u+.10f)-w,ab(z-RZ+.26f+f)-.05f),mx(.12f-y,y-5.2f))*.6f,CLOTH);U(mx(ab(y-2.1f)-.05f,mx(ab(u+.10f)-w-.02f,ab(z-RZ+.27f)-.13f)),BRASS);}}
  if(z>RZ-.9f){float f=.045f*sinf(x*19),sc=.14f*ab(cosf(x*1.45f));U(mx(mx(ax-WHW-.72f,ab(z-RZ+.36f+f)-.045f),mx(4.74f+sc-y,y-5.24f))*.6f,CLOTH);U(cap(p,v3(-WHW-.8f,5.22f,RZ-.34f),v3(WHW+.8f,5.22f,RZ-.34f),.045f),BRASS);}else CELL(RZ-.9f-z,.03f);
  // 窗前的长桌
  {V q=sub(p,v3(0,0,13.62f));if(ab(q.x)<4.4f&&ab(q.z)<2.f&&y<3.6f){tabl(q,2.95f,.50f,.98f);for(int s=-1;s<=1;s+=2){U(bx(sub(q,v3(s*2.3f,.50f,.04f)),.60f,.46f,.42f),WOOD);for(int k=0;k<3;k++){U(bx(sub(q,v3(s*2.3f,.24f+k*.29f,-.39f)),.52f,.12f,.02f),DARKW);U(sph(sub(q,v3(s*2.3f,.24f+k*.29f,-.43f)),.035f),BRASS);}}U(bx(sub(q,v3(0,.80f,.06f)),1.7f,.12f,.38f),DARKW);
     // 收报机：木箱，圆盘，两排旋钮，喇叭布
     {V r=sub(q,v3(1.72f,1.02f,.10f));if(len(r)<1.6f){U(bx(sub(r,v3(0,.44f,0)),.66f,.43f,.28f)-.025f,WOOD);U(cylz(sub(r,v3(-.24f,.56f,-.29f)),.22f,.03f),BRASS);U(cylz(sub(r,v3(-.24f,.56f,-.31f)),.185f,.025f),DIAL);U(bx(sub(r,v3(.34f,.50f,-.29f)),.22f,.27f,.015f),CLOTH);U(cylz(sub(r,v3(.34f,.50f,-.31f)),.19f,.01f),DARKW);for(int k=0;k<4;k++)U(cylz(sub(r,v3(-.50f+k*.17f,.16f,-.32f)),.052f,.05f),IRON);for(int k=0;k<2;k++)U(sph(sub(r,v3(-.02f,.70f-k*.12f,-.31f)),.026f),RED);}}
     // 电键、报纸、耳机
     {V r=sub(q,v3(.55f,1.025f,-.18f));U(bx(r,.16f,.02f,.10f),DARKW);U(cap(r,v3(-.12f,.07f,0),v3(.10f,.09f,0),.018f),BRASS);U(cyl(sub(r,v3(-.13f,.10f,0)),.045f,.018f),IRON);U(sph(sub(r,v3(.10f,.09f,0)),.03f),BRASS);}
     U(bx(rY(sub(q,v3(-.10f,1.03f,-.16f)),.22f),.24f,.006f,.17f),PAPER);U(bx(rY(sub(q,v3(.02f,1.045f,-.10f)),-.15f),.22f,.006f,.16f),PAPER);U(bx(sub(q,v3(-1.42f,1.06f,.10f)),.24f,.035f,.17f),GREEN);U(bx(sub(q,v3(-1.40f,1.13f,.10f)),.22f,.032f,.16f),RED);U(bx(sub(q,v3(-1.44f,1.19f,.10f)),.23f,.028f,.165f),PAPER);
     // 绿罩台灯
     {V r=sub(q,v3(-.72f,1.02f,.02f));U(cyl(sub(r,v3(0,.02f,0)),.12f,.022f),BRASS);U(cap2(r,v3(0,.02f,0),v3(0,.46f,0),.022f,.018f),BRASS);{V c=sub(r,v3(0,.55f,0));U(mx(ab(h2(c.y*1.25f,c.z)-.13f)-.014f,mx(ab(c.x)-.27f,-c.y-.02f)),GREEN);U(cylx(sub(c,v3(0,.02f,0)),.045f,.2f),GLOW);}}
     // 自记气压计：玻璃罩里一只鼓
     {V r=sub(q,v3(-2.28f,1.03f,.02f));U(bx(sub(r,v3(0,.05f,0)),.40f,.05f,.22f),WOOD);U(cyl(sub(r,v3(.18f,.24f,0)),.13f,.14f),PAPER);U(cyl(sub(r,v3(-.16f,.22f,0)),.075f,.12f),BRASS);U(cap(r,v3(-.16f,.34f,-.05f),v3(.10f,.28f,-.13f),.010f),IRON);U(mx(ab(bx(sub(r,v3(0,.26f,0)),.38f,.20f,.20f))-.012f,mn(mn(.03f-ab(ab(r.x)-.38f),.03f-ab(ab(r.z)-.20f)),.03f-ab(r.y-.46f))*-1),BRASS);}
     for(int k=0;k<2;k++){V r=sub(q,v3(k?1.0f:-.36f,1.03f,k?-.26f:-.30f));U(mx(ab(h2(r.x,r.z)-.055f-.02f*r.y/.1f)-.010f,mx(-r.y,r.y-.10f)),PLATE);U(cyl(sub(r,v3(0,.005f,0)),.11f,.008f),PLATE);}}
   else{float b=mx(mx(ab(q.x)-4.3f,ab(q.z)-1.9f),y-3.5f);CELL(b,.03f);}}
  // 后墙左边：挂钟、铁皮柜；右边：站牌、炉子
  {V q=sub(p,v3(-4.28f,3.75f,RZ-.12f));U(cylz(q,.44f,.10f),DARKW);U(cylz(sub(q,v3(0,0,-.07f)),.40f,.06f),BRASS);U(cylz(sub(q,v3(0,0,-.10f)),.345f,.05f),DIAL);U(bx(sub(q,v3(0,-.66f,0)),.22f,.30f,.09f),DARKW);U(cylz(sub(q,v3(0,-.72f,-.10f)),.10f,.02f),BRASS);}
  {V q=sub(p,v3(-4.30f,0,14.05f));U(bx(sub(q,v3(0,.95f,0)),.50f,.95f,.36f)-.01f,GREEN);for(int k=0;k<4;k++){U(bx(sub(q,v3(0,.28f+k*.45f,-.37f)),.43f,.19f,.02f),GREEN);U(bx(sub(q,v3(0,.34f+k*.45f,-.41f)),.11f,.022f,.03f),BRASS);U(bx(sub(q,v3(0,.24f+k*.45f,-.395f)),.13f,.05f,.008f),PAPER);}for(int k=0;k<5;k++)U(bx(rZ(sub(q,v3(-.32f+k*.13f,2.13f,.02f)),k==4?-.22f:0),.055f,.21f+.03f*(k%2),.17f),k%3==0?RED:k%3==1?DARKW:PAPER);}
  {V q=sub(p,v3(4.22f,3.42f,RZ-.10f));U(bx(q,.30f,1.12f,.05f)-.01f,CREAMW);U(mx(bx(q,.34f,1.16f,.04f),-bx(q,.28f,1.10f,.2f)),DARKW);U(sph(sub(q,v3(0,1.20f,0)),.04f),BRASS);}
  {V q=sub(p,v3(4.34f,0,13.10f));if(h2(q.x,q.z)<2.2f){for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap(q,v3(s*.22f,0,e*.22f),v3(s*.18f,.3f,e*.18f),.03f),IRON);U(cyl(sub(q,v3(0,.72f,0)),.33f,.42f)-.02f,IRON);U(cyl(sub(q,v3(0,1.17f,0)),.37f,.03f),IRON);U(bx(sub(q,v3(0,.62f,-.34f)),.15f,.10f,.03f),GLOW);U(mx(bx(sub(q,v3(0,.62f,-.36f)),.19f,.14f,.03f),-bx(sub(q,v3(0,.62f,-.36f)),.14f,.09f,.2f)),IRON);U(mx(h2(q.x-.10f,q.z-.14f)-.10f,mx(1.15f-y,y-5.4f)),IRON);U(tor(sub(q,v3(.10f,2.6f,.14f)),.10f,.03f),IRON);U(tor(sub(q,v3(.10f,4.2f,.14f)),.10f,.03f),IRON);V k=sub(q,v3(-.12f,1.33f,-.10f));U(ell(k,v3(.17f,.14f,.17f)),PLATE);U(cap2(k,v3(-.12f,0,0),v3(-.27f,.11f,0),.04f,.022f),PLATE);U(mx(ab(h2(k.x,k.y-.08f)-.15f)-.012f,mx(ab(k.z)-.015f,-k.y+.08f)),IRON);}else CELL(h2(q.x,q.z)-2.1f,.03f);}
  // 左边：留声机
  {V q=sub(p,v3(-4.05f,0,12.35f));if(len(sub(q,v3(.2f,1.2f,0)))<3.3f){for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap2(q,v3(s*.34f,0,e*.30f),v3(s*.28f,.84f,e*.24f),.030f,.040f),DARKW);U(bx(sub(q,v3(0,.88f,0)),.42f,.05f,.38f)-.01f,DARKW);U(bx(sub(q,v3(0,1.05f,0)),.32f,.12f,.30f)-.012f,WOOD);U(cyl(sub(q,v3(0,1.20f,0)),.27f,.012f),IRON);U(cyl(sub(q,v3(0,1.215f,0)),.09f,.006f),RED);U(cap(q,v3(.33f,1.05f,0),v3(.46f,1.05f,0),.018f),BRASS);U(cap(q,v3(.46f,1.05f,0),v3(.46f,.95f,0),.018f),BRASS);
     U(cap2(q,v3(-.20f,1.22f,.20f),v3(-.24f,1.62f,.26f),.03f,.045f),BRASS);{V h_=sub(q,v3(-.24f,1.62f,.26f));V a=nrm(v3(.58f,.40f,-.70f));float t=dot(h_,a);V r=sub(h_,mul(a,t));float rr=len(r),R=.045f+.50f*powf(cl(t/.86f,0,1),2.1f);float an=atan2f(dot(r,nrm(v3(.7f,0,.58f))),r.y);R*=1+.035f*cosf(an*9)*cl(t/.86f,0,1);U(mx(ab(rr-R)-.014f,mx(-t,t-.86f))*.62f,BRASS);}}else CELL(len(sub(q,v3(.2f,1.2f,0)))-3.2f,.04f);}
  // 右墙：衣架，两件一样的大衣
  {V q=sub(p,v3(4.92f,0,10.9f));if(ab(q.z)<2.4f&&q.x>-1.7f){U(bx(sub(q,v3(0,2.62f,0)),.05f,.07f,.95f),DARKW);for(int k=-1;k<=1;k+=2){V c=sub(q,v3(-.20f,0,k*.46f));U(cap(c,v3(.16f,2.62f,0),v3(0,2.70f,0),.025f),BRASS);float yy=c.y,w=mixf(.36f,.21f,sst(.9f,2.45f,yy)),f=.02f*sinf(c.z*30);U(mx(bx2(c.x+.0f,c.z,.10f+f,w)-.05f,mx(.85f-yy,yy-2.50f+ab(c.z)*.30f))*.7f,COAT);U(mx(ell(sub(c,v3(-.02f,2.46f,0)),v3(.13f,.09f,.15f)),-1e9f),CLOTH);U(cap2(c,v3(-.03f,2.30f,k*.30f),v3(-.05f,1.45f,k*.36f),.085f,.07f),COAT);}}else CELL(mx(ab(q.z)-2.3f,-q.x-1.6f),.04f);}
  // 窗框右边那根立柱上钉着一支温度表
  {V q=sub(p,v3(1.083f,2.62f,RZ+.03f));if(len(q)<.7f){U(bx(q,.078f,.40f,.016f)-.008f,PAPER);U(mx(bx(q,.090f,.412f,.012f)-.006f,-1e9f),DARKW);U(cap(q,v3(0,-.27f,-.03f),v3(0,.33f,-.03f),.013f),INKM);U(cap(q,v3(0,-.27f,-.036f),v3(0,.02f,-.036f),.014f),RED);U(sph(sub(q,v3(0,-.31f,-.03f)),.036f),RED);}else CELL(len(q)-.62f,.03f);}
  // 左墙：一张大海图，底下一条搁板，几只瓶子；后墙角上一本日历
  {V q=sub(p,v3(-4.95f,2.86f,10.7f));if(q.x<1.2f&&ab(q.z)<2.6f&&ab(q.y)<2.2f){U(bx(q,.018f,.86f,1.34f),MAPM);U(mx(bx(q,.03f,.93f,1.41f),-bx(q,.2f,.86f,1.34f)),DARKW);for(int k=0;k<7;k++){V r=sub(q,v3(.05f,-.46f+1.0f*hs(k,2,5),-1.0f+2.0f*hs(k,4,5)));U(sph(r,.026f),k%3?RED:BRASS);}
     V r=sub(p,v3(-4.78f,1.70f,10.7f));U(bx(r,.20f,.025f,1.30f),DARKW);for(int k=0;k<8;k++){float h=.10f+.09f*hs(k,1,7),z0=-1.12f+k*.31f+.06f*hs(k,3,7);int m=k%4==0?GREEN:k%4==1?RED:k%4==2?PLATE:PAPER;if(k%3==2)U(bx(sub(r,v3(.0f,.03f+h,z0)),.10f,h,.05f),m);else{U(cyl(sub(r,v3(0,.03f+h,z0)),.062f,h),m);U(cyl(sub(r,v3(0,.05f+h*2,z0)),.026f,.035f),DARKW);}}}
   else CELL(mx(mx(q.x-1.1f,ab(q.z)-2.5f),ab(q.y)-2.1f),.04f);}
  {V q=sub(p,v3(-4.76f,2.72f,RZ-.05f));U(bx(q,.15f,.20f,.03f),PAPER);U(bx(sub(q,v3(0,.17f,-.012f)),.152f,.045f,.03f),RED);}
  // 右墙：一只镜框；墙角一只伞桶，插着两把伞
  {V q=sub(p,v3(4.96f,3.15f,8.6f));U(bx(q,.02f,.36f,.50f),PAPER);U(mx(bx(q,.035f,.42f,.56f),-bx(q,.2f,.35f,.49f)),BRASS);}
  {V q=sub(p,v3(4.52f,0,9.0f));if(h2(q.x,q.z)<1.f&&y<1.7f){U(mx(ab(h2(q.x,q.z)-.17f)-.014f,ab(y-.27f)-.27f),PLATE);U(tor(sub(q,v3(0,.54f,0)),.175f,.018f),BRASS);U(cap2(q,v3(.02f,.06f,.03f),v3(-.10f,1.02f,-.04f),.018f,.055f),COAT);U(cap(q,v3(-.10f,1.02f,-.04f),v3(-.12f,1.20f,-.05f),.014f),WOOD);U(tor(rZ(sub(q,v3(-.07f,1.21f,-.05f)),0),.05f,.014f),WOOD);U(cap2(q,v3(-.03f,.06f,-.04f),v3(.11f,.94f,.06f),.018f,.05f),RED);U(cap(q,v3(.11f,.94f,.06f),v3(.13f,1.14f,.07f),.014f),BRASS);}else CELL(mx(h2(q.x,q.z)-.95f,y-1.6f),.04f);}
  // 桌上：算盘、墨水瓶、一叠电报纸
  {V q=sub(p,v3(-1.02f,1.045f,13.34f));if(len(q)<.6f){V r=rY(q,.12f);U(mx(bx(r,.25f,.020f,.10f),-bx(r,.225f,.2f,.078f)),DARKW);U(mx(ab(r.z+.030f)-.008f,mx(ab(r.x)-.24f,ab(r.y)-.018f)),DARKW);for(int k=0;k<9;k++){float x0=-.20f+k*.05f;U(cap(r,v3(x0,0,-.085f),v3(x0,0,.085f),.004f),BRASS);for(int j=0;j<4;j++)U(ell(sub(r,v3(x0,.004f,.066f-j*.021f-.010f*((k*5+j)%3==0))),v3(.018f,.013f,.010f)),DARKW);U(ell(sub(r,v3(x0,.004f,-.056f-.016f*(k%2))),v3(.018f,.013f,.010f)),DARKW);}}else CELL(len(q)-.55f,.03f);}
  {V q=sub(p,v3(.92f,1.03f,13.30f));U(cyl(sub(q,v3(0,.055f,0)),.055f,.055f)-.008f,INKM);U(cyl(sub(q,v3(0,.13f,0)),.026f,.018f),BRASS);}
  // 地毯、吊灯
  {float r=h2(x/3.0f,(z-11.3f)/1.75f);U(mx((r-1)*1.6f,y-.022f),RUG);}
  {V q=sub(p,v3(0,4.72f,12.7f));U(mx(h2(q.x,q.z)-.014f,mx(.18f-q.y,q.y-1.3f)),IRON);U(frus(sub(q,v3(0,.10f,0)),.34f,.07f,.10f),GREEN);U(sph(sub(q,v3(0,.0f,0)),.105f),GLOW);}}
void map(V p){
  if(L==1){street(p);return;}
  if(L==9){room(p);return;}
  // 电车：正面和背面。单位米，脚下 y=0
  if(L<30){float x=p.x,y=p.y,z=p.z;float d=bx(sub(p,v3(0,1.95f,2.6f)),1.02f,1.35f,2.6f)-.10f;U(d,y<1.55f?GREEN:CREAMW);U(mx(d-.02f,ab(y-1.55f)-.05f),BRASS);U(mx(bx(sub(p,v3(0,3.42f,2.6f)),.92f,.12f,2.5f)-.06f,-1e9f),SHADE);for(int k=-1;k<=1;k++)U(bx(sub(p,v3(k*.66f,2.32f,-.09f)),.27f,.46f,.04f),L%2?WINL:WINL);U(bx(sub(p,v3(0,3.12f,-.10f)),.52f,.12f,.05f),GLOW);if(L%2)U(sph(sub(p,v3(0,1.20f,-.10f)),.16f),LAMP);else for(int k=-1;k<=1;k+=2)U(sph(sub(p,v3(k*.70f,1.12f,-.10f)),.09f),RED);U(bx(sub(p,v3(0,.36f,.0f)),.80f,.16f,.12f),IRON);U(cap(p,v3(0,3.5f,2.4f),v3(0,5.6f,3.4f),.035f),IRON);return;}
  // 人力车：两步，朝里走。车在后头，人在前头，隔着靠背只看得见肩和草帽
  if(L<50){int f=(L-30)&1,to=(L-30)>>1&1;float z=to?-p.z:p.z;V q=v3(p.x,p.y,z);for(int s=-1;s<=1;s+=2)U(mx(ab(h2(q.y-.52f,q.z)-.50f)-.035f,ab(q.x-s*.42f)-.035f),IRON);U(mx(ab(h2(q.y-.52f,q.z)-.02f)-.06f,ab(q.x)-.42f),IRON);U(bx(sub(q,v3(0,.95f,.0f)),.36f,.28f,.26f)-.04f,CLOTH);U(mx(ell(sub(q,v3(0,1.42f,.06f)),v3(.44f,.52f,.42f)),mx(1.40f-q.y,-1e9f)),SHADE);if(to){U(sph(sub(q,v3(0,1.46f,-.0f)),.14f),CREAMW);U(bx(sub(q,v3(0,1.18f,-.05f)),.2f,.16f,.12f)-.03f,COAT);}
    for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*.30f,.78f,.2f),v3(s*.30f,.86f,1.75f),.028f),WOOD);{V m=sub(q,v3(0,0,1.7f));U(cap2(m,v3(0,.82f,0),v3(0,1.34f,.10f),.15f,.19f),COAT);U(sph(sub(m,v3(0,1.58f,.14f)),.12f),CREAMW);U(frus(sub(m,v3(0,1.70f,.14f)),.27f,.03f,.06f),RUG);for(int s=-1;s<=1;s+=2){float a=(s>0)==(f>0)?.30f:-.34f;U(cap2(m,v3(s*.09f,.80f,0),v3(s*.10f,.06f,a),.085f,.05f),IRON);U(cap2(m,v3(s*.20f,1.26f,.06f),v3(s*.29f,.86f,.02f),.055f,.045f),COAT);}}return;}
  // 小汽车：正面、背面
  {int to=(L-50)&1;U(bx(sub(p,v3(0,.78f,1.6f)),.74f,.26f,1.7f)-.12f,IRON);U(bx(sub(p,v3(0,1.38f,1.9f)),.60f,.34f,.9f)-.12f,IRON);U(bx(sub(p,v3(0,1.40f,.86f)),.52f,.20f,.06f),WINL);for(int s=-1;s<=1;s+=2){U(ell(sub(p,v3(s*.86f,.62f,.55f)),v3(.20f,.30f,.62f)),IRON);U(cylx(sub(p,v3(s*.80f,.36f,.4f)),.36f,.10f),IRON);U(sph(sub(p,v3(s*.52f,.92f,-.22f)),to?.17f:.09f),to?LAMP:RED);}U(bx(sub(p,v3(0,.80f,-.20f)),.26f,.30f,.05f),BRASS);}}
int layer(int k){YH=292;F=620;
  if(k==90){for(int i=0;i<NSG;i++)printf("%g %g %g %g %g %g %g\n",SX_(i),SG[i][1],SG[i][2],SG[i][3],SG[i][4],SG[i][5],SG[i][0]);return 0;}
  if(k==1){CAM=v3(0,3.435f,0);W=340;H=300;X0=-170;Y0=110;SUN=v3(-.52f,.34f,.60f);AMB=.44f;KEY=.42f;BOU=.10f;TMIN=22;TMAX=420;AOR=1.2f;AOK=1;SHMAX=60;SHK=9;STEPS=500;KSTEP=.8f;return 1;}
  if(k==9){CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(-.34f,.46f,.80f);AMB=.52f;KEY=.70f;BOU=.14f;TMIN=3;TMAX=22;AOR=.34f;AOK=1;SHMAX=12;SHK=18;STEPS=520;KSTEP=.8f;return 1;}
  if(k>=20&&k<62){static const float S[5]={11.4f,8.2f,5.9f,4.2f,3.0f};ORTHO=1;YH=0;CAM=v3(k<30?.0f:0,0,-4);TMAX=16;AOR=.3f;SHMAX=6;STEPS=220;KSTEP=.8f;SUN=v3(-.5f,.6f,-.3f);AMB=.44f;KEY=.4f;
    int q=k<30?(k-20)/2:k<50?(k-30)/4:(k-50)/2;if(q>4)return 0;F=S[q];if(k<30){W=2*(int)(F*1.35f)+2;H=(int)(F*5.9f)+2;}else if(k<50){W=2*(int)(F*.62f)+2;H=(int)(F*2.1f)+2;}else{W=2*(int)(F*1.2f)+2;H=(int)(F*2.0f)+2;}X0=-W/2;Y0=-H+1;return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L==1){int S_=p.x>0;float hz=1;
    if(*m==STREET){float q=ab(ab(p.x)-1.9f);if(ab(q-.72f)<.09f&&p.z<330){*m=TRACK;*s=.62f;return;}*s*=.90f+.16f*vn2(p.x*1.1f,p.z*.35f,3);float j=fr(p.z*.9f+.5f*((int)floorf(p.x*1.4f)&1));if(p.z<110&&(j<.12f||fr(p.x*1.4f)<.08f))*s*=.84f;*s+=.10f*expf(-powf(fr(p.z/22+.5f)-.5f,2)*30)*cl(ab(p.x)/7,0,1);return;}
    if(*m==PAVE){*s=*s*1.1f+.10f*expf(-powf(fr(p.z/22+.5f)-.5f,2)*30);return;}
    if(*m==FAC1||*m==FAC2||*m==FAC3){float y=p.y-G0;
      if(p.z>330){float w=fr(p.x/2.3f),v=fr(y/3.6f);if(ab(n.z)>.5f&&w>.30f&&w<.70f&&v>.25f&&v<.75f&&y<17&&y>3){int on=hs((int)floorf(p.x/2.3f),(int)floorf(y/3.6f),5)>.4f;*m=on?WINL:WIND;*s=on?.5f:.2f;}return;}
      if(ab(n.x)>.5f){int i=0;lots();while(i<NL[S_]-1&&p.z>LT[S_][i].z0+LT[S_][i].w)i++;Lot*l=&LT[S_][i];
        if(y<3.3f&&ab(p.x)>12){ // 骑楼里的铺面，都亮着
          float q=fr((p.z-l->z0)/2.4f);if(q>.10f&&q<.90f&&y>.35f){*m=WINL;*s=.50f+.34f*hs((int)floorf((p.z-l->z0)/2.4f),l->sd,4)-(ab(q-.5f)<.02f?.3f:0)-.16f*(y>2.5f);}return;}
        float cw=l->st==1?l->w/5:l->w/4,u=fr((p.z-l->z0)/cw),v=fr((y-4.0f)/3.5f);int a=(int)floorf((p.z-l->z0)/cw),b=(int)floorf((y-4)/3.5f);float top=l->st==2&&v>.62f?.24f*sqrtf(mx(0,1-powf((v-.62f)/.2f,2))):.24f;
        if(y>4.4f&&y<l->h-.9f&&ab(u-.5f)<top&&v>.18f&&v<(l->st==2?.82f:.78f)){int on=hs(a,b+l->sd,6)>.50f;*m=on?WINL:WIND;*s=on?.34f+.46f*hs(a,b+l->sd,8):.24f;if(p.z<120&&(ab(u-.5f)<.018f||ab(v-.52f)<.018f))*s*=.55f;return;}
        if(*m==FAC2){float j=fr(y/.42f);if(p.z<100&&j<.16f)*s*=.82f;}}*s*=.90f+.14f*fb2(p.z*.4f,p.y*.4f,3,4);return;}
    if(*m==SIGN){*s=.5f;return;}if(*m==LAMP||*m==NEON){*s=.85f;return;}if(*m==DOME)*s*=.86f+.22f*ab(sinf(atan2f(p.z,p.x)*9));return;}
  if(L!=9){if(*m==WINL)*s=.72f;if(*m==GLOW||*m==LAMP)*s=.9f;return;}
  float x=p.x,y=p.y,z=p.z;int side=ab(n.x)>.7f;float u=side?z:x;
  if(*m==GLOW){*s=.9f;return;}
  if(*m==CREAMW&&z>14.25f&&x>3.9f&&x<4.6f&&y<4.8f){*s=.60f+.06f*vn2(x*3,y*12,3);return;}
  if(*m==CREAMW&&z>RZ-.3f&&y<5.1f)*s=mn(*s,.30f+.08f*cl((y-1)/4,0,1)); // 窗框背着光
  if(*m==WALL){float a=fr(u/.46f);*s*=.94f+.05f*vn2(u*2,y*2,3);if(a<.14f)*s*=.86f;else if(ab(a-.57f)<.10f){float q=rep(y+.31f*((int)floorf(u/.46f)&1),.62f);if(ab(q)*1.2f+ab(a-.57f)*.9f<.10f)*s*=1.16f;}}
  if(*m==FLOOR){float X=x/.62f,Z=z/.62f;int i=floorf(X),j=floorf(Z);float a=fr(X),b=fr(Z);int o=(i+j)&1;float q=o?a:b,r=o?b:a;*s*=.80f+.10f*hs(i,j,3)+.14f*hs(i*3+(int)(q*4),j*3+o,4);if(fr(q*4)<.10f||r<.035f)*s*=.62f;}
  if(*m==DARKW&&y<1.28f&&(side||z>RZ-.3f)){float a=fr(u/.74f);if(a>.10f&&a<.90f&&y>.30f&&y<1.12f){if(a<.14f||a>.86f||y<.35f||y>1.07f)*s*=.62f;else *s*=1.12f;}}
  if(*m==WOOD||*m==DARKW)*s*=.86f+.24f*vn2(x*2.2f+z*2,y*13+z*9,4);
  if(*m==RUG){float r=h2(x/3.0f,(z-11.3f)/1.75f);if(r>.90f&&r<.95f||r>.80f&&r<.82f)*m=BRASS;else if(r<.80f&&ab(sinf(atan2f((z-11.3f)*1.7f,x)*8)*.10f+.55f-r)<.030f)*m=BRASS;*s*=.92f+.1f*vn2(x*20,z*20,3);}
  if(*m==CLOTH&&z>RZ-.9f)*s*=.88f+.12f*cosf(y*1.4f);
  if(*m==DIAL){float cx=-4.28f,cy=3.75f,R=.345f;if(x>-3){cx=1.48f;cy=1.58f;R=.185f;}float dx=x-cx,dy=y-cy,rr=h2(dx,dy),an=atan2f(dx,dy);*s=.62f;if(ab(rep(an,TAU/12))*rr<.013f&&rr>R*.74f&&rr<R*.94f)*s=.12f;return;}
  if(*m==MAPM){ // 海图：近处是陆地，远处是海；经纬线，一圈一圈的等压线围着一个低压
    float a=(z-10.7f)/1.34f,b=(y-2.86f)/.86f,c=a*.95f+1.1f*(fb2(z*1.25f+3,y*1.45f,4,11)-.5f)-.14f*b+.20f,r=h2((a-.42f)*1.34f,(b-.06f)*.86f)+.03f*sinf(a*7);int land=c<0;*s=.30f+.66f**s;if(land){*m=GREEN;*s=*s*1.15f+.10f;}if(ab(c)<.045f){*m=INKM;*s=.34f;return;}
    if(!land&&r<.66f&&ab(rep(r,.150f))<.016f){*m=INKM;*s=.42f;return;}if(r<.050f){*m=RED;*s=.62f;return;}if(fr(z/.335f)<.055f||fr(y/.287f)<.07f)*s*=.78f;if(ab(a)>.955f||ab(b)>.93f)*s*=.72f;return;}
  if(z>14.2f&&x<-4.5f&&y>2.4f&&(*m==PAPER||*m==RED)){*s=mx(*s,.50f);return;}
  if(*m==PAPER&&x>4.85f){float b=(y-3.15f)/.36f,a=(z-8.6f)/.50f;if(b<.45f&&b>-.55f&&ab(a)<.72f-.2f*(fr(y*7.2f+.5f)<.5f)&&fr(y*14.4f)<.42f)*s*=.62f;if(b>.52f&&b<.74f&&ab(a)<.5f)*s*=.5f;if(h2((a-.55f)*.5f,(b+.62f)*.36f)<.07f){*m=RED;*s=.6f;}return;}
  if(*m==PAPER&&y<1.2f&&z<14&&n.y>.5f){if(fr(z*22)<.3f)*s*=.8f;}
  // 灯：台灯照着桌面和墙，炉火从下往上，吊灯在屋子当中
  float g=0;{static const float Q[4][4]={{-.72f,1.52f,13.45f,.50f},{0,4.50f,12.2f,.56f},{4.20f,.62f,12.5f,.46f},{0,2.6f,13.9f,.0f}};for(int i=0;i<4;i++){V l=sub(v3(Q[i][0],Q[i][1],Q[i][2]),p);float d=len(l);g+=Q[i][3]/(1+d*d*(i==1?.12f:.55f))*cl(.30f+.70f*dot(n,mul(l,1/d)),0,1);}}
  if(*m==BRASS&&x<-3&&y>1.3f&&y<3)*s=.14f+.36f*mx(0,dot(n,v3(.55f,.62f,-.56f)))+.34f*powf(mx(0,dot(n,v3(.2f,.75f,-.63f))),9);
  *s=*s*1.12f+.055f+g*1.02f;if(*m==CLOTH)*s*=1.25f;}

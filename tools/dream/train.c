// 海面上的夜车：站在最后一节车厢的露台上，铁轨在水底下
#include "rm.h"
enum{WOOD=1,WOOD2,IRON,BRASS,RED,GLASS,LAMP,FLOOR,ROOF,CLOTH,SAND,STONE,WHITE,TREE,LIT,DARK,LEATH,CREAM,TAIL};
#define HWD 1.45f
static void lampx(V p){U(cyl(sub(p,v3(0,.17f,0)),.13f,.03f),BRASS);U(frus(sub(p,v3(0,.25f,0)),.12f,.03f,.05f),BRASS);U(cyl(sub(p,v3(0,-.17f,0)),.12f,.03f),BRASS);U(ell(p,v3(.115f,.15f,.115f)),LAMP);V q=p;pol(&q.x,&q.z,6);U(cap(q,v3(.13f,-.16f,0),v3(.13f,.16f,0),.012f),BRASS);U(torz(sub(p,v3(0,.36f,0)),.08f,.014f),BRASS);}
void map(V p){
  if(L==9){ // 车尾的露台：两米九宽，站不下三个人。两边是栏杆，栏杆外头就是海
    float x=p.x,y=p.y,z=p.z,ax=ab(x);
    U(bx(sub(p,v3(0,-.10f,10.3f)),HWD+.07f,.10f,6.35f),FLOOR);U(bx(v3(ax-HWD-.05f,y+.06f,z-10.3f),.05f,.09f,6.42f),BRASS);U(bx(sub(p,v3(0,-.08f,16.70f)),HWD+.10f,.13f,.06f),BRASS);U(bx(sub(p,v3(0,-.55f,10.3f)),HWD-.12f,.40f,6.2f),DARK);
    // 栏杆：两边和车尾同一种花样
    {float rx=ax-HWD;if(ab(rx)<.6f){U(mx(h2(rx,y-1.04f)-.042f,z-16.55f),BRASS);U(mx(bx2(rx,y-.10f,.022f,.030f),z-16.55f),IRON);U(mx(bx2(rx,y-.86f,.016f,.020f),z-16.55f),IRON);if(z<16.6f){float q=rep(z-.35f,.70f),v=y-.48f;U(mx(h2(rx,q)-.026f,mx(-y,y-1.04f)),IRON);U(sph(v3(rx,y-1.12f,rep(z-.35f,1.40f)),.055f),BRASS);float w=rep(z,.70f);U(mx(ab(h2(w,v)-.255f)-.018f,ab(rx)-.018f),IRON);U(mx(ab(h2(w,v)-.12f)-.014f,ab(rx)-.018f),IRON);U(sph(v3(rx,v,w),.035f),BRASS);}}else CELL(ab(rx)-.5f,.03f);}
    {float q=z-16.55f;if(ab(q)<.6f&&ax<HWD+.1f){U(mx(h2(q,y-1.04f)-.042f,ax-HWD),BRASS);U(mx(bx2(q,y-.10f,.022f,.030f),ax-HWD),IRON);U(mx(bx2(q,y-.86f,.016f,.020f),ax-HWD),IRON);float c=HWD/2,w=rep(x,c),v=y-.48f,e=rep(x-c/2,c);U(mx(h2(q,e)-.026f,mx(-y,y-1.04f)),IRON);U(mx(ab(h2(w,v)-.255f)-.018f,ab(q)-.018f),IRON);U(mx(ab(h2(w,v)-.12f)-.014f,ab(q)-.018f),IRON);U(sph(v3(w,v,q),.035f),BRASS);}}
    // 三道铁拱，撑着一条窄窄的布篷
    static const float ZA[3]={9.9f,13.2f,16.5f};for(int k=0;k<3;k++){float q=z-ZA[k];if(ab(q)>.9f){CELL(ab(q)-.8f,.05f);continue;}U(mx(h2(ax-HWD,q)-.052f,mx(-y,y-4.05f)),IRON);for(int e=0;e<4;e++)U(tor(v3(ax-HWD,y-(e==0?.12f:e==1?1.25f:e==2?2.6f:3.95f),q),.062f,.028f),BRASS);
      float a=h2(x/HWD,mx(y-4.05f,0)/.80f);if(y>3.95f)U(mx(ab(a-1)*.72f-.040f,mx(ab(q)-.045f,4.0f-y)),IRON);
      {V b=v3(ax-HWD+.36f,y-3.70f,q);U(mx(ab(h2(b.x,b.y)-.30f)-.020f,mx(ab(q)-.022f,mx(b.x-.36f,-b.y-.05f))),IRON);U(mx(ab(h2(b.x-.05f,b.y-.05f)-.13f)-.016f,ab(q)-.02f),IRON);}
      if(k<2||1){V l=v3(ax-HWD-.42f,y-3.05f,q);U(cap(v3(ax-HWD,y-3.62f,q),v3(0,0,0),v3(.42f,.06f,0),.022f),IRON);U(cap(v3(ax-HWD,y-3.35f,q),v3(0,0,0),v3(.30f,.30f,0),.016f),IRON);U(cap(l,v3(0,.34f,0),v3(0,.62f,0),.012f),IRON);lampx(l);}}
    // 布篷：贴着拱顶，边上垂一圈花边
    if(z>9.6f&&z<16.9f&&y>3.4f){float a=h2(x/(HWD+.06f),mx(y-4.05f,0)/.86f);U(mx(mx(ab(a-1)*.75f-.022f,4.02f-y),mx(9.75f-z,z-16.75f)),CLOTH);float sc=.09f*ab(sinf(z*5.4f));U(mx(ab(ax-HWD-.06f)-.018f,mx(mx(y-4.06f,3.70f-sc-y),mx(9.75f-z,z-16.75f)))*.8f,RED);}else if(y<=3.4f)CELL(3.55f-y,.02f);
    // 车尾正中一盏红灯
    {V q=sub(p,v3(0,4.42f,16.5f));U(ell(q,v3(.15f,.17f,.15f)),TAIL);U(tor(sub(q,v3(0,.0f,0)),.155f,.02f),BRASS);U(cap(q,v3(0,.15f,0),v3(0,.45f,0),.02f),IRON);}
    return;}
  // 远处水上的小站、灯塔、孤零零的树和屋子（平行投影，三种大小）
  int k=(L-11)%5;U(mx(ell(sub(p,v3(0,-.35f,0)),v3(k==1?2.6f:4.4f,.62f+.0f,1.6f))-.10f*vn2(p.x*2,p.z*2,3),-p.y),k==1?STONE:SAND);
  if(k==0){U(bx(sub(p,v3(0,.55f,0)),2.7f,.12f,.62f),STONE);for(int s=-1;s<=1;s+=2)U(bx(sub(p,v3(s*1.5f,1.35f,.2f)),.05f,.8f,.05f),WOOD);U(mx(ab(p.z-.1f)*.42f+(p.y-2.15f)*.9f-.34f,mx(ab(p.x)-2.0f,2.02f-p.y)),ROOF);U(bx(sub(p,v3(0,1.0f,.25f)),.7f,.05f,.14f),WOOD);U(bx(sub(p,v3(0,1.65f,.30f)),.62f,.17f,.03f),WHITE);U(cap(p,v3(2.35f,.6f,0),v3(2.35f,2.25f,0),.035f),IRON);U(sph(sub(p,v3(2.35f,2.38f,0)),.17f),LAMP);U(cap(p,v3(-2.35f,.6f,0),v3(-2.35f,2.25f,0),.035f),IRON);U(sph(sub(p,v3(-2.35f,2.38f,0)),.17f),LAMP);}
  if(k==1){U(frus(sub(p,v3(0,2.6f,0)),.72f,.44f,2.4f),WHITE);U(cyl(sub(p,v3(0,5.1f,0)),.62f,.08f),IRON);U(cyl(sub(p,v3(0,5.5f,0)),.32f,.34f),LAMP);U(frus(sub(p,v3(0,6.05f,0)),.46f,.04f,.22f),RED);U(bx(sub(p,v3(1.35f,.85f,.1f)),.7f,.55f,.45f),WHITE);U(mx(ab(p.z-.1f)*.6f+(p.y-1.4f)*.8f-.36f,mx(ab(p.x-1.35f)-.82f,1.35f-p.y)),RED);U(bx(sub(p,v3(1.35f,.90f,-.36f)),.14f,.16f,.03f),LIT);}
  if(k==2){U(cap2(p,v3(-.6f,.2f,0),v3(-.35f,1.9f,0),.14f,.08f),WOOD);float d=1e9f;for(int i=0;i<7;i++)d=mn(d,len(sub(p,v3(-.4f+1.1f*(hs(i,1,3)-.5f)*2,2.5f+.6f*(hs(i,2,3)-.5f)*2,.5f*(hs(i,3,3)-.5f)*2)))-.52f-.2f*hs(i,4,3));U((d-(vn3(mul(p,3.2f),4)-.5f)*.34f)*.7f,TREE);U(cap(p,v3(1.7f,.2f,0),v3(1.7f,1.5f,0),.03f),IRON);U(sph(sub(p,v3(1.7f,1.6f,0)),.13f),LAMP);}
  if(k==3){U(bx(sub(p,v3(0,1.0f,0)),1.25f,.8f,.7f),WOOD2);U(mx(ab(p.z)*.62f+(p.y-1.8f)*.78f-.60f,mx(ab(p.x)-1.5f,1.7f-p.y)),ROOF);U(bx(sub(p,v3(.8f,2.6f,.1f)),.15f,.5f,.15f),STONE);for(int s=-1;s<=1;s+=2)U(bx(sub(p,v3(s*.66f,1.05f,-.71f)),.24f,.22f,.03f),LIT);U(bx(sub(p,v3(0,.75f,-.71f)),.20f,.52f,.03f),DARK);U(cap(p,v3(-2.6f,-.1f,0),v3(-2.6f,1.2f,0),.04f),WOOD);U(cap(p,v3(-2.2f,.9f,0),v3(-3.0f,.9f,0),.03f),WOOD);}
  if(k==4){for(int s=-1;s<=1;s+=2)U(cap(p,v3(s*.55f,0,0),v3(s*.40f,3.4f,0),.05f),IRON);for(int i=0;i<5;i++)U(mn(cap(p,v3(-.5f+.03f*i,.5f+i*.6f,0),v3(.5f-.03f*i,1.0f+i*.6f,0),.022f),cap(p,v3(.5f-.03f*i,.5f+i*.6f,0),v3(-.5f+.03f*i,1.0f+i*.6f,0),.022f)),IRON);U(bx(sub(p,v3(0,3.5f,0)),.62f,.07f,.3f),IRON);U(sph(sub(p,v3(-.32f,3.85f,-.05f)),.19f),LAMP);U(sph(sub(p,v3(.32f,3.85f,-.05f)),.19f),RED);U(cap2(p,v3(.0f,3.0f,-.1f),v3(1.5f,3.5f,-.1f),.09f,.12f),RED);}}
int layer(int k){YH=292;F=620;SUN=v3(-.3f,.6f,-.55f);AMB=.42f;KEY=.34f;BOU=.14f;SHAD=0;
  if(k==9){STAGE W=300;H=520;X0=-150;Y0=0;STEPS=460;KSTEP=.8f;AMB=.46f;KEY=.34f;TMIN=4;TMAX=22;AOR=.22f;AOK=1;return 1;}
  if(k>=11&&k<=25){static const float S[3]={14,7,3.6f};int q=(k-11)/5;ORTHO=1;YH=0;TMAX=30;AOR=.3f;STEPS=200;KSTEP=.8f;CAM=v3(0,0,-12);F=S[q];W=(int)(9.6f*F)+2;H=(int)(7.2f*F)+2;X0=-W/2;Y0=-H+1;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L!=9)return;
  if(*m==FLOOR){float a=fr(p.x/.42f);*s*=.78f+.28f*hs((int)floorf(p.x/.42f),2,3)+.10f*vn2(p.x*14,p.z*1.6f,2);if(a<.06f)*s*=.5f;}if(*m==WOOD){*s*=.80f+.26f*vn2(p.x*18,p.y*1.4f,4);if(fr(p.x/.36f)<.06f)*s*=.6f;}if(*m==LEATH)*s*=.84f+.24f*vn3(mul(p,7),3);if(*m==LIT)*s=.42f+.3f*vn2(p.x*2,p.y*1.4f,4)-.18f*(p.y<2.6f);
  if(*m==CLOTH)*s=*s*(fr(p.z/.66f)<.5f?1.05f:.62f)+(fr(p.z/.66f)<.5f?.16f:.05f);if(*m==RED)*s+=.10f;
  float g=0;for(int k=0;k<3;k++)for(int a=-1;a<=1;a+=2){V l=sub(v3(a*(HWD+.42f),3.05f,9.9f+3.3f*k),p);float d=len(l);g+=.62f/(1+d*d*.30f)*cl(.35f+.65f*dot(n,mul(l,1/d)),0,1);}if(*m!=LAMP&&*m!=LIT&&*m!=TAIL)*s=*s*.80f+g*.52f;else if(*m==TAIL)*s=.7f;}

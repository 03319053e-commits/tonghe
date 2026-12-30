// 起居层的走廊：横着拍的一长条。左头上楼顶，气密门通控制室，一段玻璃连廊，再往右是一扇一扇的门
#include "kit.h"
#define RZ 13.4f
#define XL 0.f
#define XR 38.f
#define GL0 6.7f
#define GL1 13.3f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
// 每扇门：横坐标、半宽、高、材质、样子（0 木板 1 圆窗 2 双开）
static const float DR[][5]={{1.9f,.50f,2.15f,STEEL,1},{16.0f,.86f,2.25f,WOODD,2},{19.4f,.50f,2.15f,CRIM,1},{22.2f,.50f,2.15f,CREAM,1},{25.0f,.50f,2.15f,TEAL,1},{28.0f,.48f,2.12f,WOODD,0},{30.6f,.48f,2.12f,PURPL,0},{33.2f,.48f,2.12f,WOOD,0},{35.8f,.48f,2.12f,OLIVE,0}};
#define ND 9
static const float SC[]={3.35f,14.35f,17.75f,20.8f,23.6f,26.5f,29.3f,31.9f,34.5f,37.2f}; // 壁灯
#define NS 10
static float gl(float x,float y){float d=1e9f;for(int k=0;k<3;k++)d=mn(d,bx2(x-7.85f-2.15f*k,y-2.02f,.92f-.16f,1.08f-.16f)-.16f);return d;}
static float dhole(float x,float y){float d=1e9f;for(int k=0;k<ND;k++)d=mn(d,bx2(x-DR[k][0],y-DR[k][2]*.5f,DR[k][1],DR[k][2]*.5f));return d;}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;DADO=1.30f;DADOM=PAINT;TRIMM=CRIM;if(L==2){ // 近处一层：粗柱子、垂下来的叶子，比人走得快
    float cx=x-9.5f*roundf(x/9.5f);U(mx(h2(cx,z-9.2f)-.34f,-y),CONCD);U(mx(h2(cx,z-9.2f)-.40f,ab(y-.10f)-.10f),CONCD);U(mx(ab(h2(cx,z-9.2f)-.345f)-.012f,ab(y-1.30f)-.030f),CRIM);return;}
  U(y,FLOORW==0?TILEF:TILEF);
  // 筒拱：顶是一段圆弧，每隔三米一道肋
  {float zz=mx(z-11.05f,0),r=h2(y-2.75f,zz),d=2.42f-r;if(y>2.75f){float rx=rep(x-1.6f,3.2f);UT(d,CONC,x,atan2f(zz,y-2.75f)*2.42f+(z<11.05f?z:11.05f),T_CEIL);U(mx(.0f-(r-2.24f),ab(rx)-.15f),CONCD);}}
  float hole=mn(gl(x,y),dhole(x,y));U(mx(mx(RZ-z,z-RZ-.55f),-hole),CONC);U(x-XL,CONC);U(XR-x,CONC);
  U(mx(RZ-.05f-z,ab(y-2.95f)-.045f),CONCD);U(mx(RZ-.03f-z,y-.14f),CONCD);
  // 顶上的管子
  pipex(p,3.28f,13.18f,.055f,XL,XR,CRIM);pipex(p,3.44f,13.12f,.034f,XL,XR,STEEL);pipex(p,3.56f,13.05f,.022f,XL,XR,BRASS);{float cx=rep(x,1.6f);U(mx(bx(v3(cx,y-3.42f,z-13.18f),.022f,.22f,.14f),-1e9f),IRON);}
  // 长条红毯，两道铜边
  {U(mx(bx2(z-11.72f,y,.58f,.016f),mx(XL+.8f-x,x-XR+.8f)),RUG);}
  // —— 门 ——
  for(int k=0;k<ND;k++){float dx=x-DR[k][0];if(ab(dx)>DR[k][1]+.42f){CELL(ab(dx)-DR[k][1]-.36f,.03f);continue;}V q=v3(dx,y,z-RZ-.10f);float a=DR[k][1],h=DR[k][2];int m=(int)DR[k][3],st=(int)DR[k][4];
    U(mx(mx(bx2(q.x,q.y-h*.5f,a+.10f,h*.5f+.10f),-bx2(q.x,q.y-h*.5f,a,h*.5f)),ab(q.z+.08f)-.08f)-.006f,st==0?WOODD:IRON);U(bx(S(0,.012f,-.02f),a,.012f,.12f),BRASS);
    if(st==2){float u=ab(q.x)-a*.5f;UT(bx(v3(u,q.y-h*.5f,q.z),a*.5f-.012f,h*.5f-.01f,.03f),m,u/(a*.5f),(q.y-h*.5f)/(h*.5f),T_CAB);U(mx(ab(h2(u,q.y-1.58f)-.20f)-.026f,ab(q.z+.03f)-.03f),BRASS);U(mx(h2(u,q.y-1.58f)-.18f,ab(q.z+.028f)-.012f),E1);U(cap(q,v3((q.x>0?1:-1)*.09f,.95f,-.06f),v3((q.x>0?1:-1)*.09f,1.25f,-.06f),.014f),BRASS);U(bx(v3(u,q.y-.17f,q.z+.032f),a*.5f-.06f,.12f,.006f),BRASS);}
    else{UT(bx(S(0,h*.5f,0),a-.012f,h*.5f-.01f,.03f),m,q.x/a,(q.y-h*.5f)/(h*.5f),st?T_BLANK:T_CAB);if(st){U(mx(ab(h2(q.x,q.y-1.58f)-.17f)-.026f,ab(q.z+.03f)-.03f),BRASS);U(mx(h2(q.x,q.y-1.58f)-.15f,ab(q.z+.028f)-.012f),k==0?GLASSD:E1);U(bx(S(0,.17f,-.032f),a-.06f,.12f,.006f),BRASS);}U(cap(q,v3(a-.11f,1.02f,-.06f),v3(a-.11f,1.14f,-.06f),.014f),BRASS);U(bx(S(a-.11f,1.05f,-.032f),.026f,.08f,.006f),BRASS);}
    // 门牌、门上一盏小灯
    U(RB(0,h+.34f,-.12f,st==2?.44f:.36f,.15f,.018f,.012f),k==0?CRIM:CREAM);U(bx(S(0,h+.34f,-.11f),(st==2?.44f:.36f)+.022f,.172f,.014f),BRASS);}
  // —— 气密门：跟控制室那扇是一对 ——
  OB(4.75f,1.25f,RZ-.06f,1.0f,1.32f,.30f) float r=bx2(q.x,q.y,.72f-.30f,1.06f-.30f)-.30f;U(mx(mx(r-.17f,-(r)),ab(q.z)-.09f)-.01f,IRON);U(mx(r,ab(q.z-.0f)-.05f)-.01f,GREEN);U(mx(mx(r+.10f,-(r+.14f)),ab(q.z+.055f)-.012f),STEEL);U(mx(ab(h2(q.x,q.y+.02f)-.24f)-.022f,ab(q.z+.15f)-.022f),CRIM);for(int k=0;k<3;k++){float a=k*1.0472f+.5f;U(cap(q,v3(cosf(a)*.24f,-.02f+sinf(a)*.24f,-.15f),v3(-cosf(a)*.24f,-.02f-sinf(a)*.24f,-.15f),.014f),CRIM);}U(cylz(S(0,-.02f,-.10f),.05f,.07f),STEEL);U(mx(ab(h2(q.x,q.y-.62f)-.13f)-.028f,ab(q.z+.06f)-.025f),BRASS);U(cylz(S(0,.62f,-.055f),.11f,.012f),E2);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(RB(s*.80f,e*.62f,-.08f,.09f,.045f,.05f,.012f),STEEL);{float bx_=repn(q.x,.30f,-2,2);(void)bx_;}EN
  OB(4.75f,2.92f,RZ-.08f,.62f,.16f,.12f) U(RB(0,-.06f,0,.46f,.15f,.03f,.012f),CRIM);EN
  // —— 玻璃连廊：三扇大窗，窗下长椅、暖气、花 ——
  if(x>GL0-.3f&&x<GL1+.3f&&z>RZ-.5f){for(int k=0;k<3;k++){V q=sub(p,v3(7.85f+2.15f*k,2.02f,RZ+.22f));if(ab(q.x)>1.05f)continue;float r=bx2(q.x,q.y,.92f-.16f,1.08f-.16f)-.16f;U(mx(mx(r,-(r+.075f)),ab(q.z)-.07f),GREEN);U(mx(ab(q.x)-.026f,mx(ab(q.z)-.05f,r)),GREEN);U(mx(ab(q.y-.42f)-.026f,mx(ab(q.z)-.04f,r)),GREEN);U(bx(S(0,-1.13f,-.36f),.98f,.040f,.24f)-.01f,WOOD);}}
  OB(10.0f,.42f,13.02f,1.55f,.52f,.30f) for(int k=-1;k<=1;k++)U(bx(S(0,.02f,k*.13f),1.42f,.018f,.055f)-.006f,WOOD);for(int k=-1;k<=1;k++){U(bx(S(k*1.18f,-.20f,0),.028f,.20f,.17f),IRON);U(cap(q,v3(k*1.18f,.0f,.18f),v3(k*1.18f,.42f,.24f),.018f),IRON);}for(int k=0;k<2;k++)U(bx(S(0,.22f+.15f*k,.225f+.03f*k),1.42f,.045f,.012f)-.006f,WOOD);U(bx(rY(S(.62f,.055f,.0f),.3f),.13f,.007f,.10f),PAPER);EN
  OB(7.55f,.95f,12.95f,.55f,1.05f,.52f) plant(S(0,-.95f,0),1.45f,.19f,14,4,TERRA);EN
  OB(12.45f,.82f,12.98f,.50f,.92f,.50f) plant(S(0,-.82f,0),1.15f,.18f,12,8,TEAL);EN
  // —— 墙上、墙根的零碎 ——
  for(int k=0;k<NS;k++){OB(SC[k],2.32f,RZ-.02f,.26f,.24f,.26f) walll(q,SH0,BRASS);EN}
  for(int k=0;k<3;k++){float cx=k==0?3.35f:k==1?23.6f:34.5f;OB(cx,.42f,RZ-.14f,.16f,.55f,.18f) exting(S(0,-.40f,0));EN}
  for(int k=0;k<4;k++){float cx=k==0?14.35f:k==1?20.8f:k==2?26.5f:31.9f;OB(cx,.45f,RZ-.12f,.58f,.52f,.16f) radiator(S(0,-.45f,0),5,CREAM);EN}
  OB(17.75f,1.62f,RZ-.04f,.72f,.52f,.10f) frame(q,.60f,.40f,WOODD,WICKER,T_NOTE);EN
  // 信箱：六格，一人一格
  OB(26.5f,1.62f,RZ-.12f,.55f,.36f,.18f) U(mx(bx(q,.46f,.27f,.11f),-bx(v3(repn(q.x-.0f,.30f,-1,1),ab(q.y)-.13f,q.z+.05f),.13f,.11f,.11f)),WOOD);for(int k=0;k<6;k++)if(hs(k,2,7)>.35f)U(bx(rZ(S(-.30f+.30f*(k%3),(k/3?-.13f:.13f)-.05f,-.02f),.3f),.09f,.05f,.02f),k%2?PAPER:YEL);EN
  OB(29.3f,.62f,RZ-.20f,.36f,.72f,.24f) U(mx(ab(h2(q.x,q.z)-.13f)-.012f,mx(-q.y-.62f,q.y+.14f)),BRASS);U(cap2(q,v3(.03f,-.58f,.02f),v3(-.07f,.28f,.05f),.016f,.05f),BLACK);U(cap2(q,v3(-.03f,-.58f,-.02f),v3(.09f,.22f,-.02f),.016f,.05f),CRIM);U(mx(ab(h2(q.x+.10f,q.y-.36f)-.04f)-.011f,mx(ab(q.z-.05f)-.012f,-q.y+.34f)),WOOD);EN
  OB(29.3f,1.75f,RZ-.03f,.40f,.34f,.08f) frame(q,.30f,.22f,BRASS,PAPER,T_PHOTO);EN
  OB(31.9f,1.72f,RZ-.03f,.34f,.42f,.08f) frame(q,.24f,.32f,WOODD,PAPER,T_SCROLL);EN
  OB(20.8f,1.72f,RZ-.03f,.40f,.36f,.08f) frame(q,.30f,.24f,WOODD,PAPER,T_MAP);EN
  OB(23.6f,1.72f,RZ-.05f,.36f,.36f,.12f) clockw(q,.27f,GREEN);EN
  OB(14.35f,1.72f,RZ-.06f,.24f,.32f,.14f) U(RB(0,0,0,.13f,.20f,.055f,.015f),BLACK);U(cap(q,v3(-.17f,.14f,-.06f),v3(-.17f,-.12f,-.06f),.024f),BLACK);U(cylz(S(.02f,.02f,-.06f),.07f,.01f),CREAM);EN
  OB(37.2f,.95f,13.05f,.42f,1.05f,.35f) for(int s=-1;s<=1;s+=2){V r=S(-.05f+s*.08f,-.95f,.24f);U(mx(bx2(r.x,r.z+.05f*cl((r.y-1.5f)/.4f,0,1),.042f,.012f),ab(r.y-.95f)-.95f),s<0?CRIM:YEL);}boots(S(.24f,-.95f,-.06f),LEATHER);EN
  // 每间寝室门口的鞋
  slippers(v3(x-28.72f,y,z-13.18f),CRIM,LEATHER);slippers(v3(x-31.30f,y,z-13.18f),PURPL,WICKER);slippers(v3(x-32.55f,y,z-13.18f),NAVY,WICKER);slippers(v3(x-33.86f,y,z-13.18f),TEAL,WICKER);boots(v3(x-35.10f,y,z-13.20f),BLACK);boots(rY(v3(x-36.48f,y,z-13.18f),.2f),LEATHER);
  // 楼梯间门旁的铁梯影子、消防栓
  OB(3.35f,1.18f,RZ-.10f,.40f,.40f,.16f) U(RB(0,0,0,.30f,.30f,.09f,.015f),CRIM);U(mx(ab(h2(q.x,q.y)-.17f)-.022f,ab(q.z+.095f)-.012f),PAPER);U(cylz(S(0,0,-.09f),.045f,.02f),BRASS);EN
}
int layer(int k){YH=292;F=620;CAM=v3(XL,3.435f,0);PUSH=49.f;W=(int)(XR*PUSH)-10;H=640;X0=5;Y0=0;SUN=v3(-.34f,.42f,.80f);TMIN=3;TMAX=20;STEPS=520;KSTEP=.82f;SHMAX=16;SHK=16;EPS=.0005f;
  if(k==1){for(int i=0;i<3;i++)win(v3(7.85f+2.15f*i,2.02f,RZ),.84f,1.0f,0,.62f);
    for(int i=0;i<NS;i++){lamp(v3(SC[i],2.44f,RZ-.24f),.95f,1.75f,0);soft(.10f,6);}lamp(v3(4.75f,1.95f,RZ-.35f),.30f,.7f,2);soft(.1f,6);lamp(v3(16.0f,1.55f,RZ-.40f),.22f,.8f,1);soft(.1f,6);return 1;}
  if(k==2){lamp(v3(9.5f,2.4f,13.f),.8f,2.f,0);TMAX=13;return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){dst(p);if(*m==RUG){float r=(p.z-11.72f)/.58f;*s*=.92f+.12f*vn2(p.x*26,p.z*26,3);if(ab(ab(r)-.84f)<.055f)*m=BRASS;else if(ab(ab(r)-.66f)<.03f)*m=BRASS;else if(ab(r)<.60f){float q=fr(p.x/1.2f),u=ab(q-.5f)*1.2f/.58f+ab(r)*1.1f;if(ab(u-.52f)<.05f)*m=BRASS;else if(u<.16f)*m=BRASS;}return;}
  if(kitskin(p,n,t,m,s))return;}

// 休息室：左边是厨房，中间一张长桌对着大窗，右边沙发和电视
#include "kit.h"
static int clampi(int v,int a,int b);
#define RW 8.2f
#define RZ 13.8f
#define HH 5.3f
static float whole(float x,float y){return mn(bx2(x-.55f,y-3.02f,2.55f-.45f,1.30f-.45f)-.45f,bx2(x+6.15f,y-2.92f,.62f-.12f,.72f-.12f)-.12f);}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=1;
  shell(p,RW,RZ,HH,whole(x,y),PLAST,FLOORW,CONC);
  if(y>4.6f){float bz=repn(z-13.0f,2.6f,-3,0);U(bx2(bz,y-HH,.17f,.42f),CONCD);duct(p,4.86f,12.35f,.20f,STEEL);pipex(p,4.72f,13.35f,.045f,-RW,RW,CRIM);pipex(p,4.80f,13.52f,.030f,-RW,RW,STEEL);}else CELL(4.6f-y,.05f);
  skirting(p,RW,RZ,WOODD);sdoor(p,RW,1,0,WOODD);
  // 大窗：圆角，厚窗台
  if(z>RZ-.6f){AT(.55f,3.02f,RZ+.24f) float r=bx2(q.x,q.y,2.55f-.45f,1.30f-.45f)-.45f;U(mx(mx(r,-(r+.085f)),ab(q.z)-.07f),GREEN);for(int k=-1;k<=1;k+=2)U(mx(ab(q.x-k*.85f)-.040f,mx(ab(q.z)-.05f,r)),GREEN);U(mx(ab(q.y-.62f)-.030f,mx(ab(q.z)-.04f,r)),GREEN);U(bx(S(0,-1.36f,-.36f),2.55f,.05f,.26f)-.012f,WOOD);FI
    AT(-6.15f,2.92f,RZ+.2f) float r=bx2(q.x,q.y,.50f,.60f)-.12f;U(mx(mx(r,-(r+.07f)),ab(q.z)-.06f),CREAM);U(mx(ab(q.x)-.024f,mx(ab(q.z)-.04f,r)),CREAM);FI}
  // —— 厨房 ——
  OB(-5.15f,1.4f,13.45f,2.75f,1.45f,.75f) SK(1.4f,.35f,.76f)
    // 一排矮柜和台面
    for(int k=0;k<1;k++){V r=S(-.55f,-1.4f,.02f);r=v3(q.x+.35f,q.y+1.4f,q.z-.03f);U(RB(-.35f,-.93f,-.0f,2.35f,.40f,.30f,.01f),GREEN);float cw=.59f,u=q.x+.35f-cw*(clampi(floorf((q.x+.35f)/cw),-4,3)+.5f);UT(bx(v3(u,q.y+.95f,q.z+.30f),cw*.5f-.02f,.33f,.012f)-.004f,GREEN,u/(cw*.5f),(q.y+.95f)/.33f,T_CAB);U(bx(v3(u-.20f,q.y+.80f,q.z+.33f),.010f,.055f,.014f)-.003f,BRASS);U(bx(S(-.35f,-1.35f,.03f),2.35f,.05f,.28f),BLACK);U(mx(bx(S(-.35f,-.50f,-.02f),2.38f,.028f,.34f)-.006f,-bx(S(-1.05f,-.47f,-.03f),.30f,.08f,.20f)),STEEL);}
    U(mx(bx(S(-1.05f,-.60f,-.03f),.32f,.10f,.22f),-bx(S(-1.05f,-.52f,-.03f),.29f,.16f,.19f)),STEEL); // 水槽
    U(cap(q,v3(-1.05f,-.47f,.20f),v3(-1.05f,-.18f,.20f),.016f),CHROME);U(cap(q,v3(-1.05f,-.18f,.20f),v3(-1.05f,-.18f,.02f),.015f),CHROME);U(cap(q,v3(-1.05f,-.18f,.02f),v3(-1.05f,-.25f,.02f),.015f),CHROME);
    // 灶：奶白搪瓷，四个火眼，烤箱门
    {V r=S(.85f,-1.4f,-.03f);U(bx(v3(r.x,r.y-.46f,r.z),.40f,.45f,.32f)-.012f,CREAM);U(bx(v3(r.x,r.y-.93f,r.z),.40f,.014f,.32f),IRON);UT(bx(v3(r.x,r.y-.40f,r.z+.33f),.32f,.24f,.012f)-.006f,CREAM,r.x/.32f,(r.y-.4f)/.24f,T_CAB);U(bx(v3(r.x,r.y-.42f,r.z+.345f),.20f,.12f,.006f),GLASSD);U(cap(r,v3(-.28f,.68f,-.37f),v3(.28f,.68f,-.37f),.012f),CHROME);for(int k=0;k<4;k++)U(cylz(sub(r,v3(-.27f+.18f*k,.82f,-.345f)),.030f,.020f),k==1?CRIM:BLACK);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(tor(sub(r,v3(s*.19f,.955f,e*.15f)),.085f,.010f),BLACK);U(bx(v3(r.x,r.y-1.05f,r.z-.31f),.40f,.12f,.015f),CREAM);
      kettle(sub(r,v3(.20f,.965f,.12f)),TEAL);pot(sub(r,v3(-.19f,.965f,-.10f)),.13f,.17f,COPPER,1);}
    // 罩子和风管
    {V r=S(.85f,.86f,.02f);U(mx(pyr(r,.44f,.16f,.20f),-1e9f),STEEL);U(bx(sub(r,v3(0,-.235f,0)),.45f,.035f,.34f)-.006f,STEEL);U(bx(sub(r,v3(0,-.262f,-.08f)),.22f,.010f,.10f),E1);}
    // 台上的东西：砧板、面包、罐子、饭锅、沥碗架
    U(RB(1.72f,-.455f,-.06f,.20f,.016f,.14f,.01f),WOOD);U(ell(S(1.66f,-.39f,-.06f),v3(.11f,.055f,.065f)),LEATHER);U(cap(q,v3(1.80f,-.43f,-.12f),v3(1.90f,-.43f,.02f),.008f),STEEL);
    {V r=S(-.42f,-.47f,.04f);pot(r,.145f,.17f,CREAM,1);U(bx(sub(r,v3(0,.05f,-.145f)),.03f,.03f,.01f),CRIM);}
    for(int k=0;k<4;k++)U(cyl(S(-.10f+.115f*k,-.40f+.012f*k,.17f),.042f,.068f+.012f*k)-.006f,k%2?TERRA:CREAM);
    {V r=S(-1.62f,-.47f,-.02f);for(int k=0;k<5;k++)U(cylx(sub(r,v3(-.14f+.07f*k,.12f,.02f)),.105f,.006f),k==2?TEAL:WHITE);U(bx(sub(r,v3(0,.015f,0)),.22f,.012f,.13f),CHROME);U(mx(bx(sub(r,v3(0,.08f,0)),.23f,.008f,.14f),-bx(sub(r,v3(0,.08f,0)),.21f,.1f,.12f)),CHROME);}
    // 墙上两道搁板，挂着勺子和平锅
    for(int k=0;k<2;k++){U(bx(S(2.02f,.46f+.44f*k,.16f),.62f,.016f,.16f),WOOD);for(int j=0;j<7;j++){float h=.055f+.03f*hs(j,k,4);int m=(int)(hs(j,k,6)*5);V r=S(1.52f+.165f*j,.48f+.44f*k+h,.17f);if(m==4)U(jar(sub(r,v3(0,-h,0)),h*2.1f),TERRA);else U(cyl(r,.052f,h)-.006f,m==0?CREAM:m==1?TEAL:m==2?YEL:WHITE);}}
    U(cap(q,v3(1.45f,.16f,.27f),v3(2.60f,.16f,.27f),.010f),BRASS);for(int j=0;j<4;j++){V r=S(1.56f+.18f*j,-.02f,.26f);if(j%2)pan(sub(r,v3(0,-.05f,0)),.085f+.015f*j,j==1?IRON:COPPER);else{U(cap(r,v3(0,.16f,0),v3(0,-.08f,0),.008f),WOOD);U(sph(sub(r,v3(0,-.11f,0)),.036f),STEEL);}}
   SY EN
  // 贴砖的后墙
  if(x<-3.1f&&z>13.4f)U(mx(mx(RZ-.02f-z,ab(y-1.30f)-.66f),x+3.2f),TILEW);
  // 冰箱：圆角，搪瓷旧了，门上夹着纸条
  OB(-7.35f,.80f,13.40f,.42f,.98f,.46f) YS(.80f,.86f) U(RB(0,0,0,.38f,.92f,.36f,.09f),CREAM);U(mx(bx(q,.40f,.95f,.38f),ab(q.y-.42f)-.010f)+.022f,BLACK);U(RB(-.27f,.10f,-.40f,.018f,.20f,.018f,.012f),CHROME);U(RB(-.27f,.62f,-.40f,.018f,.09f,.018f,.012f),CHROME);U(bx(rZ(S(.08f,.18f,-.372f),.1f),.075f,.10f,.004f),PAPER);U(bx(rZ(S(.20f,.02f,-.372f),-.12f),.055f,.07f,.004f),YEL);U(sph(S(.075f,.275f,-.375f),.018f),CRIM);U(cyl(S(.10f,1.04f,.05f),.15f,.08f)-.02f,WICKER); SY EN
  // 厨房的日光灯
  OB(-5.1f,3.35f,12.75f,1.3f,.20f,.2f) tubel(q,1.1f,E1);EN if(ab(x+5.1f)<1.f&&ab(z-12.75f)<.2f&&y>3.4f)U(mx(h2(ab(x+5.1f)-.8f,z-12.75f)-.010f,3.38f-y),IRON);
  // —— 长桌 ——
  OB(.35f,.62f,12.42f,2.25f,.72f,.95f) table(S(0,-.62f,0),1.95f,.42f,.58f,WOOD,WOODD);
    for(int k=0;k<4;k++)chairw(v3(q.x+1.44f-.96f*k,q.y+.62f,q.z-.66f),WOODD,k%2?CRIM:OLIVE);
    q.y+=.20f;{V r=S(.10f,.165f,.02f);U(cyl(sub(r,v3(0,.012f,0)),.19f,.012f),WICKER);for(int k=0;k<5;k++)U(sph(sub(r,v3(cosf(k*1.26f)*.085f,.065f,sinf(k*1.26f)*.075f)),.052f),k==3?CRIM:YEL);U(sph(sub(r,v3(.0f,.125f,.0f)),.050f),YEL);}
    U(bx(S(0,.160f,0),.34f,.004f,.44f),CRIM);bottle(S(.62f,.165f,.18f),.26f,GREEN,WOODD);mug(S(-.62f,.165f,-.14f),CREAM);mug(S(1.12f,.165f,.10f),TEAL);{V r=S(-1.10f,.165f,.14f);jar(r,.1f);U(jar(r,.20f),TEAL);for(int k=0;k<4;k++)U(cap(r,v3(0,.18f,0),v3(.09f*cosf(k*1.7f),.40f+.04f*k,.07f*sinf(k*1.7f)),.007f),LEAF);for(int k=0;k<4;k++)U(sph(sub(r,v3(.09f*cosf(k*1.7f),.41f+.04f*k,.07f*sinf(k*1.7f))),.032f),k%2?CRIM:PAPER);}
    U(bx(rY(S(1.50f,.170f,-.08f),.4f),.15f,.006f,.11f),PAPER);U(cyl(S(-.28f,.175f,.16f),.028f,.045f),STEEL);U(cyl(S(-.21f,.175f,.18f),.028f,.045f),BLACK);EN
  for(int s=-1;s<=1;s+=2){OB(.35f+s*2.38f,.5f,12.42f,.34f,.58f,.34f) q=rY(q,s*1.5708f);chairw(S(0,-.5f,0),WOODD,s<0?OLIVE:CRIM);EN}
  // 桌子上方两盏搪瓷灯
  for(int k=-1;k<=1;k+=2){OB(.35f+k*1.0f,2.45f,12.42f,.36f,.30f,.36f) pend(S(0,-.10f,0),.4f,.30f,CRIM,E0);EN if(h2(x-.35f-k*1.0f,z-12.42f)<.06f&&y>2.6f)U(h2(x-.35f-k*1.0f,z-12.42f)-.013f,BLACK);}
  // —— 沙发一角 ——
  rugb(p,5.25f,11.75f,1.95f,1.05f);
  OB(5.15f,.5f,12.92f,1.40f,.60f,.52f) sofa(S(0,-.5f,0),1.28f,CRIM,WOODD);UT(RB(-.98f,.13f,-.02f,.13f,.13f,.06f,.06f),QUILT,q.x,q.y,T_QUILT);U(bx(S(.78f,.36f,.30f),.32f,.05f,.12f)-.03f,OLIVE);UT(bx(S(.78f,.10f,.27f+.12f*(q.y-.1f)),.31f,.26f,.016f)-.02f,OLIVE,q.x,q.y,T_CHECK);EN
  OB(6.92f,1.0f,12.95f,.36f,1.02f,.36f) flamp(S(0,-1.f,0),1.62f,SH2,BRASS);EN
  OB(3.42f,.52f,12.98f,.36f,.56f,.36f) YS(.52f,.86f) {V r=S(0,-.52f,0);U(cyl(sub(r,v3(0,.52f,0)),.28f,.018f)-.006f,WOOD);U(cap(r,v3(0,0,0),v3(0,.5f,0),.026f),WOODD);U(cyl(sub(r,v3(0,.015f,0)),.17f,.016f),WOODD);U(RB(0,.09f,.0f,.13f,.055f,.10f,.02f),BLACK);U(cap(q,v3(-.10f,.17f,-.02f),v3(.10f,.17f,-.02f),.024f),BLACK);U(cylz(S(0,.09f,-.105f),.045f,.008f),CHROME);} SY EN
  // 书架、公告板、钟、喇叭
  OB(7.55f,1.35f,13.52f,.62f,1.42f,.30f) shelf(S(0,-1.35f,0),.58f,2.5f,.24f,6,WOODD,5);{V r=S(-.16f,1.17f,0);fern(r,.0f,3,TERRA);}EN
  OB(5.15f,2.42f,RZ-.03f,1.25f,.72f,.10f) frame(q,1.12f,.58f,WOODD,WICKER,T_NOTE);EN
  OB(3.86f,3.62f,RZ-.05f,.36f,.36f,.12f) clockw(q,.29f,GREEN);EN
  OB(-3.05f,3.70f,RZ-.08f,.22f,.18f,.12f) speaker(q);EN
  OB(7.45f,3.45f,RZ-.02f,.46f,.40f,.08f) frame(q,.40f,.30f,BRASS,PAPER,T_PHOTO);EN
  OB(-2.75f,1.62f,RZ-.10f,.32f,1.0f,.2f) {V r=S(0,-.05f,0);UT(bx(S(0,.55f,.08f),.20f,.26f,.012f),PAPER,q.x/.20f,(q.y-.55f)/.26f,T_CAL);hook(S(-.18f,.05f,.10f),BRASS);hook(S(.02f,.05f,.10f),BRASS);garment(S(-.18f,.03f,-.02f),8,CREAM,CRIM,.86f);garment(S(.06f,.03f,-.01f),4,WHITE,CRIM,.8f);}EN
  // 暖气片在大窗底下，花在窗台上
  OB(.55f,.5f,RZ-.12f,1.7f,.60f,.16f) radiator(S(0,-.5f,0),16,CREAM);EN
  for(int k=0;k<3;k++){OB(-1.25f+k*.42f+(k==2)*2.2f,1.95f,RZ-.10f,.26f,.32f,.24f) V r=S(0,-.23f,0);if(k==1){U(frus(sub(r,v3(0,.06f,0)),.055f,.075f,.06f),TERRA);for(int j=0;j<5;j++)U(ell(sub(r,v3(.05f*cosf(j*1.3f),.18f+.05f*j*.3f,.04f*sinf(j*1.3f))),v3(.035f,.07f,.035f)),LEAF);}else{U(frus(sub(r,v3(0,.07f,0)),.065f,.09f,.07f),k?TEAL:TERRA);for(int j=0;j<9;j++)leaf(r,v3(0,.13f,0),j*.7f,.5f+.5f*hs(j,k,3),.20f+.05f*hs(j,k,5),.030f,LEAF);}EN}
  OB(2.95f,.95f,13.28f,.55f,1.0f,.5f) plant(S(0,-.95f,0),1.35f,.17f,14,4,TERRA);EN
  // —— 近处：电视背对着我们，一张矮几，左边一大盆叶子 ——
  OB(5.35f,.75f,9.75f,.62f,1.1f,.42f) U(bx(S(0,-.52f,0),.50f,.020f,.26f),WOODD);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap2(q,v3(s*.44f,-.54f,e*.20f),v3(s*.50f,-.75f,e*.24f),.022f,.014f),WOODD);U(RB(0,-.18f,.04f,.42f,.31f,.24f,.03f),WOODD);U(RB(0,-.18f,-.24f,.24f,.20f,.10f,.05f),BLACK);{float yy=rep(q.y,.05f);U(mx(bx(v3(q.x,yy,q.z+.21f),.30f,.010f,.010f),ab(q.y+.18f)-.24f),IRON);}UT(bx(S(0,-.16f,.285f),.33f,.24f,.008f),ESCR,q.x,q.y,T_SCREEN);for(int s=-1;s<=1;s+=2)U(cap(q,v3(0,.13f,.02f),v3(s*.42f,.78f,.02f),.009f),CHROME);U(ell(S(0,.14f,.02f),v3(.07f,.035f,.05f)),BLACK);U(bx(S(-.26f,.145f,.05f),.09f,.012f,.06f),PAPER);EN
  OB(-6.9f,.95f,8.7f,.95f,1.35f,.8f) plant(S(0,-.95f,0),2.0f,.26f,18,9,IRON);EN
  // 猫的饭碗和一只垫子
  OB(-2.75f,.06f,12.55f,.3f,.1f,.2f) U(mx(ab(h2(q.x+.10f,q.z)-.075f)-.010f,mx(-q.y-.06f,q.y)),TEAL);U(cyl(S(-.10f,-.04f,0),.07f,.012f),LEATHER);U(mx(ab(h2(q.x-.12f,q.z)-.070f)-.010f,mx(-q.y-.06f,q.y)),CREAM);U(cyl(S(.12f,-.02f,0),.065f,.008f),WATER);EN
}
static int clampi(int v,int a,int b){return v<a?a:v>b?b:v;}
int layer(int k){if(k!=1&&k!=2)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(-.42f,.40f,.80f);TMIN=3;TMAX=20;AOR=.42f;AOK=1;STEPS=420;KSTEP=.86f;SHMAX=16;SHK=16;LSK=10;EPS=.0005f;
  win(v3(.55f,3.02f,RZ),2.45f,1.2f,0,.62f);win(v3(-6.15f,2.92f,RZ),.55f,.65f,0,.8f);
  spot(v3(-.65f,2.33f,12.42f),1.25f,1.5f,0,v3(0,-1,0),1.05f,1.42f);soft(.16f,9);spot(v3(1.35f,2.33f,12.42f),1.25f,1.5f,0,v3(0,-1,0),1.05f,1.42f);soft(.16f,9);lamp(v3(.35f,2.05f,12.2f),.18f,3.2f,0);soft(.16f,9);
  lamp(v3(-5.6f,3.22f,12.72f),.62f,2.4f,1);soft(.10f,9);lamp(v3(-4.6f,3.22f,12.72f),.62f,2.4f,1);soft(.10f,9);spot(v3(-4.50f,1.50f,13.36f),.5f,.7f,1,v3(0,-1,0),.9f,1.4f);soft(.10f,9);
  lamp(v3(6.92f,1.70f,12.88f),1.05f,1.9f,2);soft(.16f,3.5f);
  lamp(v3(5.35f,.66f,10.35f),.95f,2.0f,3);soft(.10f,9);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){if(kitskin(p,n,t,m,s))return;}

// 老秦的屋子：办公桌背对着窗，人坐在后头；左边一张叠得见棱见角的铁床，右边两个人下棋的小桌
#include "kit.h"
#define RW 5.15f
#define RZ 14.0f
#define HH 5.0f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
static float whole(float x,float y){return mn(bx2(x+.05f,y-3.05f,.42f,1.42f),bx2(x-1.35f,y-3.05f,.42f,1.42f));}
static void piece(V q,int m,int k){U(frus(S(0,.02f,0),.024f,.013f,.022f),m);U(sph(S(0,.052f+.012f*k,0),.014f),m);}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=1;
  shell(p,RW,RZ,HH,whole(x,y),y<2.64f?WALLQ:PLAST,FLOORW,CONC);U(mx(mn(RW-ab(x),mx(RZ-z,-whole(x,y)+.12f))-.05f,ab(y-2.67f)-.035f),WOODD);
  if(y>4.2f){float bz=repn(z-12.9f,2.3f,-3,0);U(bx2(bz,y-HH,.20f,.42f),CONCD);pipex(p,4.42f,13.75f,.045f,-RW,RW,CRIM);}else CELL(4.2f-y,.05f);
  skirting(p,RW,RZ,WOODD);sdoor(p,RW,1,0,WOODD);
  for(int k=0;k<2;k++){if(z>RZ-.5f){AT(-.05f+1.40f*k,3.05f,RZ+.24f) wframe(q,.42f,1.42f,1,.62f,WOODD);U(bx(S(0,-1.47f,-.33f),.50f,.035f,.20f)-.01f,WOODD);FI}}
  if(z>RZ-.5f){AT(.65f,3.05f,RZ-.17f) for(int s=-1;s<=1;s+=2){V r=S(s*1.36f,-.10f,0);if(ab(r.x)<.5f)curtain(r,.24f,1.68f,CURT);}{V r=S(0,-.1f,.02f);if(ab(r.x)<.4f)curtain(r,.13f,1.68f,CURT);}U(cylx(S(0,1.66f,0),.030f,1.72f),BRASS);for(int s=-1;s<=1;s+=2)U(sph(S(s*1.74f,1.66f,0),.05f),BRASS);U(mx(mx(ab(q.x)-1.66f,ab(q.z+.05f+.03f*sinf(q.x*17))-.03f),mx(1.42f+.05f*cosf(q.x*5.5f)-q.y,q.y-1.68f))*.6f,CURT);FI}
  // —— 办公桌：正面朝着我们，人坐在后头 ——
  OB(.70f,.48f,12.35f,1.25f,.62f,.55f) YS(.48f,.74f) U(bx(S(0,.30f,0),1.12f,.028f,.44f)-.008f,WOODD);U(bx(S(0,-.10f,-.30f),.98f,.36f,.025f),WOODD);for(int k=-1;k<=1;k++){U(mx(bx2(q.x-k*.63f,q.y+.10f,.27f,.27f),ab(q.z+.33f)-.012f),WOOD);U(mx(bx2(q.x-k*.63f,q.y+.10f,.21f,.21f),ab(q.z+.345f)-.012f),WOODD);}for(int s=-1;s<=1;s+=2)U(bx(S(s*.84f,-.10f,0),.24f,.37f,.36f),WOODD);U(bx(S(0,.332f,-.02f),.50f,.004f,.30f),FELT);
    {V r=S(-.80f,.332f,.05f);banker(r,SH0,E0);}
    // 电话、文件、钢笔架、打字机
    {V r=S(.86f,.332f,.06f);U(RB(.86f,.385f,.06f,.12f,.055f,.10f,.03f),BLACK);U(cap(r,v3(-.12f,.145f,0),v3(.12f,.145f,0),.026f),BLACK);for(int s=-1;s<=1;s+=2)U(sph(sub(r,v3(s*.12f,.13f,0)),.036f),BLACK);U(cylz(sub(r,v3(0,.075f,-.105f)),.05f,.01f),CREAM);}
    for(int k=0;k<4;k++)U(bx(rY(S(.32f,.340f+.012f*k,.02f),.10f*(k-1.5f)),.13f,.005f,.17f),k==2?YEL:PAPER);U(bx(rY(S(-.16f,.338f,-.08f),.08f),.16f,.004f,.12f),PAPER);U(cap(q,v3(-.02f,.35f,-.16f),v3(.10f,.35f,-.05f),.007f),BLACK);U(RB(-.42f,.365f,.14f,.075f,.035f,.055f,.01f),GREEN);U(cyl(S(.58f,.352f,-.15f),.055f,.020f),BRASS);mug(S(-.52f,.332f,-.14f),WHITE); SY EN
  // 桌后的皮椅
  OB(.62f,.66f,13.35f,.45f,.85f,.42f) U(RB(0,.10f,.10f,.31f,.42f,.07f,.06f),LEATHER);U(RB(0,-.28f,-.10f,.30f,.06f,.28f,.05f),LEATHER);for(int s=-1;s<=1;s+=2){U(RB(s*.31f,-.05f,-.08f,.035f,.03f,.22f,.02f),WOODD);U(cap(q,v3(s*.31f,-.05f,-.24f),v3(s*.31f,-.30f,-.24f),.018f),WOODD);}U(cap(q,v3(0,-.32f,-.05f),v3(0,-.62f,-.05f),.04f),IRON);for(int k=0;k<4;k++)U(cap2(q,v3(0,-.62f,-.05f),v3(.28f*cosf(k*1.57f+.78f),-.72f,-.05f+.28f*sinf(k*1.57f+.78f)),.03f,.018f),WOODD);float bu=repn(q.x,.14f,-1,1),bv=repn(q.y-.12f,.16f,-1,2);U(sph(v3(bu,bv,q.z-.036f),.011f),BRASS);EN
  // —— 床：灰绿毯子，豆腐块 ——
  OB(-3.22f,.58f,13.10f,1.12f,.72f,.55f) V r=S(0,-.58f,0);bedbase(r,1.0f,.45f,IRON);U(RB(0,-.18f,0,.97f,.085f,.43f,.05f),WHITE);U(RB(.10f,-.085f,0,.87f,.022f,.445f,.02f),OLIVE);U(bx(S(.10f,-.21f,-.455f),.85f,.12f,.010f)-.006f,OLIVE);U(RB(.66f,.055f,.02f,.24f,.115f,.28f,.03f),OLIVE);float ly=rep(q.y-.055f,.062f);U(mx(ab(ly)-.005f,bx(S(.66f,.055f,.02f),.243f,.10f,.283f)),GREEN);U(RB(-.74f,-.05f,.02f,.18f,.06f,.32f,.05f),WHITE);EN
  // 床头柜、小灯、闹钟；床底一只铁皮箱，床边一双靴子
  OB(-4.62f,.52f,13.45f,.34f,.95f,.36f) YS(.52f,.86f) cabinet(S(0,-.52f,0),.25f,.60f,.22f,WOODD,1,2,T_DRAW);U(cyl(S(-.04f,.10f,.02f),.07f,.018f),BRASS);U(cap(q,v3(-.04f,.10f,.02f),v3(-.04f,.34f,.02f),.012f),BRASS);if(!SHQ)U(frus(S(-.04f,.42f,.02f),.13f,.075f,.09f),SH1);U(cylz(S(.13f,.16f,-.08f),.055f,.03f),BRASS);UT(cylz(S(.13f,.16f,-.115f),.045f,.006f),WHITE,(q.x-.13f)/.045f,(q.y-.16f)/.045f,T_CLOCK); SY EN
  OB(-3.12f,.14f,12.95f,.52f,.2f,.34f) U(RB(0,0,0,.44f,.13f,.26f,.02f),GREEN);U(bx(S(0,.03f,-.265f),.45f,.010f,.006f),BRASS);U(bx(S(0,0,-.27f),.04f,.03f,.008f),BRASS);EN
  boots(rY(v3(x+1.95f,y,z-12.85f),.2f),BLACK);
  // 墙上挂着军大衣和大檐帽
  OB(-1.62f,1.62f,RZ-.18f,.62f,1.15f,.24f) U(bx(S(0,.72f,.12f),.48f,.05f,.025f),WOODD);for(int k=-1;k<=1;k++)hook(S(k*.32f,.72f,.10f),BRASS);garment(S(-.30f,.68f,-.01f),0,GREEN,CRIM,1.05f);{V r=S(.32f,.62f,-.03f);U(ell(sub(r,v3(0,.10f,0)),v3(.16f,.045f,.15f)),GREEN);U(cyl(sub(r,v3(0,.045f,0)),.115f,.035f),CRIM);U(mx(ell(sub(r,v3(0,.01f,-.10f)),v3(.10f,.016f,.08f)),-1e9f),BLACK);U(sph(sub(r,v3(0,.075f,-.12f)),.020f),BRASS);}garment(S(.02f,.70f,0),3,CRIM,BRASS,.9f);EN
  // —— 右边：文件柜、收音机、大地图 ——
  OB(3.35f,.72f,13.62f,.98f,.82f,.40f) YS(.72f,.78f) cabinet(S(0,-.72f,0),.86f,1.02f,.30f,WOODD,3,3,T_DRAW);{V r=S(-.42f,.32f,-.02f);U(RB(-.42f,.52f,-.02f,.29f,.19f,.16f,.04f),WOOD);UT(bx(S(-.52f,.54f,-.184f),.15f,.12f,.004f),OLIVE,q.x,q.y,T_LINES);UT(bx(S(-.26f,.60f,-.184f),.075f,.05f,.004f),E3,q.x,q.y,T_SCREEN);for(int k=0;k<2;k++)U(cylz(sub(r,v3(.12f+.09f*k,.12f,-.18f)),.024f,.016f),BRASS);}
    // 茶炊、茶杯、一盆小松
    {V r=S(.18f,.30f,0);U(cyl(sub(r,v3(0,.03f,0)),.075f,.03f),BRASS);U(ell(sub(r,v3(0,.20f,0)),v3(.115f,.145f,.115f)),COPPER);U(cyl(sub(r,v3(0,.34f,0)),.07f,.02f),BRASS);U(sph(sub(r,v3(0,.39f,0)),.035f),COPPER);U(cap(r,v3(0,.11f,-.10f),v3(0,.09f,-.17f),.014f),BRASS);for(int s=-1;s<=1;s+=2)U(mx(ab(h2(r.x-s*.125f,r.y-.23f)-.045f)-.010f,ab(r.z)-.012f),BRASS);}
    {V r=S(.60f,.30f,0);U(RB(.60f,.335f,0,.15f,.032f,.09f,.01f),TEAL);U(cap2(r,v3(.02f,.06f,0),v3(-.05f,.18f,.01f),.018f,.013f),WOODD);U(cap2(r,v3(-.05f,.18f,.01f),v3(.06f,.30f,0),.013f,.008f),WOODD);U(ell(sub(r,v3(-.10f,.22f,0)),v3(.09f,.035f,.07f)),LEAF);U(ell(sub(r,v3(.07f,.31f,0)),v3(.11f,.045f,.08f)),LEAF);U(ell(sub(r,v3(.09f,.20f,.01f)),v3(.07f,.030f,.06f)),LEAF);} SY EN
  OB(3.35f,2.30f,RZ-.04f,1.02f,.82f,.10f) frame(q,.90f,.66f,WOODD,PAPER,T_MAP);EN
  OB(4.62f,2.35f,RZ-.05f,.32f,.62f,.14f) U(RB(0,.02f,0,.19f,.46f,.055f,.02f),WOODD);UT(cylz(S(0,.22f,-.058f),.135f,.012f),WHITE,q.x/.135f,(q.y-.22f)/.135f,T_CLOCK);U(mx(bx2(q.x,q.y+.20f,.10f,.17f),ab(q.z+.05f)-.02f),BLACK);U(cylz(S(.02f,-.24f,-.07f),.045f,.010f),BRASS);U(cap(q,v3(0,0,-.07f),v3(.02f,-.24f,-.07f),.006f),BRASS);EN
  OB(-2.95f,3.05f,RZ-.02f,.42f,.36f,.08f) frame(q,.34f,.25f,BRASS,PAPER,T_PHOTO);EN
  OB(-3.85f,3.10f,RZ-.02f,.30f,.30f,.08f) U(cylz(q,.20f,.04f),BRASS);UT(cylz(S(0,0,-.035f),.165f,.012f),WHITE,q.x/.165f,q.y/.165f,T_CLOCK);EN
  // 床头上方一道搁板，四十本一模一样的日记；第四十一本在桌上
  OB(-3.42f,2.20f,RZ-.13f,1.22f,.26f,.16f) U(bx(S(0,-.17f,.0f),1.14f,.018f,.12f),WOODD);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*.9f,-.18f,.10f),v3(s*.9f,-.18f,-.06f),.014f),IRON);float bw=.052f;int i=floorf((q.x+1.08f)/bw);if(i>=0&&i<40){float g=.004f*(hs(i,3,2)-.5f);UT(bx(v3(q.x+1.08f-(i+.5f)*bw,q.y-.0f+.0f,q.z-.01f+g*3),bw*.5f-.0045f,.150f+g,.085f)-.003f,i==17?OLIVE:CRIM,(float)i,(q.y+.15f)/.30f,T_BLANK);}else CELL(mx(-1.08f-q.x,q.x-1.0f),.02f);U(RB(1.07f,-.09f,0,.045f,.06f,.05f,.02f),TEAL);EN
  {static const float K[4][4]={{-4.62f,3.34f,.125f,WOODD},{-4.42f,2.93f,.090f,BRASS},{-3.40f,3.52f,.105f,IRON},{-2.30f,3.36f,.115f,WOODD}};for(int k=0;k<4;k++){OB(K[k][0],K[k][1],RZ-.03f,.17f,.17f,.08f) U(cylz(q,K[k][2]*1.2f,.035f),(int)K[k][3]);UT(cylz(S(0,0,-.03f),K[k][2],.012f),WHITE,q.x/K[k][2],q.y/K[k][2],T_CLOCK);EN}}
  // —— 棋桌，两把椅子面对面 ——
  OB(3.45f,.45f,12.30f,.52f,.52f,.45f) YS(.45f,.76f) U(bx(S(0,.22f,0),.36f,.022f,.34f)-.008f,WOODD);UT(bx(S(0,.252f,0),.25f,.010f,.25f),PAPER,q.x/.0625f,q.z/.0625f,T_GRID+100);U(cap(q,v3(0,-.4f,0),v3(0,.2f,0),.035f),WOODD);U(cyl(S(0,-.43f,0),.20f,.02f),WOODD);for(int k=0;k<13;k++){float a=floorf(hs(k,1,3)*8),b=floorf(hs(k,2,3)*8);piece(S(-.219f+.0625f*a,.262f,-.219f+.0625f*b),k&1?CRIM:BLACK,k%3);} SY EN
  for(int s=-1;s<=1;s+=2){OB(3.45f+s*.78f,.5f,12.32f,.36f,.58f,.36f) q=rY(q,s*1.5708f);chairw(S(0,-.5f,0),WOODD,GREEN);EN}
  // 近处：书架的侧影和一只地球仪
  OB(-5.2f,.75f,9.6f,.5f,.95f,.5f) U(cap(q,v3(0,-.7f,0),v3(0,.05f,0),.030f),WOODD);for(int k=0;k<3;k++)U(cap2(q,v3(0,-.55f,0),v3(.26f*cosf(k*2.1f),-.74f,.26f*sinf(k*2.1f)),.026f,.018f),WOODD);UT(sph(S(0,.36f,0),.27f),TEAL,atan2f(q.x,q.z),q.y-.36f,T_GRID+101);U(mx(ab(h2(q.x,q.y-.36f)-.305f)-.012f,ab(q.z)-.014f),BRASS);EN
  rugb(p,.65f,12.45f,2.1f,1.35f);
  // 吊灯
  OB(-.95f,4.0f,11.6f,.36f,.42f,.36f) pend(S(0,-.12f,0),.5f,.31f,GREEN,E2);EN if(h2(x+.95f,z-11.6f)<.05f&&y>4.3f)U(h2(x+.95f,z-11.6f)-.012f,BLACK);
}
int layer(int k){if(k!=1)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(-.36f,.42f,.80f);TMIN=3;TMAX=20;STEPS=520;KSTEP=.82f;SHMAX=16;SHK=16;EPS=.0005f;
  win(v3(-.05f,3.05f,RZ),.40f,1.35f,0,2.1f);win(v3(1.35f,3.05f,RZ),.40f,1.35f,0,2.1f);
  lamp(v3(-.10f,.87f,12.36f),.95f,1.30f,0);soft(.10f,7);lamp(v3(-.10f,1.25f,12.4f),.20f,2.2f,0);soft(.16f,6);
  lamp(v3(-4.66f,.84f,13.42f),.95f,1.35f,1);soft(.10f,5);
  spot(v3(-.95f,3.78f,11.6f),1.15f,2.3f,2,v3(0,-1,0),1.0f,1.42f);soft(.16f,8);
  lamp(v3(2.95f,1.02f,13.2f),.25f,.7f,3);soft(.10f,8);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){dst(p);int ti=TI;float a=TU,b=TV;if(kitskin(p,n,t,m,s))return;if(ti==T_BLANK&&(*m==CRIM||*m==OLIVE)){*s*=.78f+.26f*hs((int)a,7,5);if(ab(b-.80f)<.035f||ab(b-.70f)<.018f){*m=BRASS;*s*=1.1f;}}if(ti==T_GRID+100){if(((int)floorf(a+100)+(int)floorf(b+100))&1)*m=WOODD;}if(ti==T_GRID+101){float c=fb2(a*1.6f+4,b*5,4,3);if(c>.52f)*m=YEL;if(ab(rep(a,.52f))<.02f||ab(rep(b,.09f))<.004f)*s*=.7f;}}

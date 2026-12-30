// 洗衣房：三台滚筒、一只深水槽、锅炉，头顶几道绳子上晾着全站人的衣服
#include "kit.h"
#define RW 5.9f
#define RZ 13.9f
#define HH 5.0f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
static float whole(float x,float y){return bx2(x+.55f,y-3.22f,1.75f-.12f,.72f-.12f)-.12f;}
static void washer(V q,int i){U(RB(0,.47f,0,.36f,.46f,.32f,.03f),CREAM);U(bx(S(0,.80f,-.325f),.33f,.085f,.006f),STEEL);U(cylz(S(.20f,.80f,-.345f),.045f,.022f),BLACK);U(cylz(S(.06f,.80f,-.340f),.022f,.016f),i==1?CRIM:CHROME);U(bx(S(-.18f,.80f,-.334f),.10f,.035f,.006f),PAPER);U(mx(ab(h2(q.x,q.y-.42f)-.215f)-.032f,ab(q.z+.335f)-.030f),CHROME);UT(ell(S(0,.42f,-.31f),v3(.195f,.195f,.045f)),GLASSD,q.x,q.y-.42f,T_BLANK);U(RB(.235f,.42f,-.37f,.022f,.055f,.020f,.01f),CHROME);U(bx(S(0,.045f,.02f),.34f,.045f,.28f),BLACK);if(i!=9)U(bx(S(0,.945f,0),.37f,.012f,.33f)-.005f,WHITE);}
// 埃诺的木船：架在两只马凳上，板子才铺了一半，肋骨露着。原点在船正中的舷边，地面在 -.55
static void boat(V q){float u=q.x/1.50f,au=mn(ab(u),1),bw=.46f*powf(1-au*au,.55f)+.012f,t=.18f*u*u,bt=-.31f+.24f*au*au*au,h=t-bt,v=cl((q.y-bt)/h,0,1),zz=bw*powf(v,.45f),d=(ab(q.z)-zz)*.60f;
  float ed=mx(mx(q.y-t,bt-.01f-q.y),ab(q.x)-1.50f),sk=mx(ab(d)-.011f,ed);float top=t-.27f*sst(-.60f,.55f,q.x);
  UT(mx(sk,q.y-top)*.72f,WOOD,q.x,v*7.f,T_BLANK);float rx=repn(q.x,.25f,-5,5);U(mx(ab(d+.014f)-.016f,mx(ed,ab(rx)-.017f))*.72f,WOODD);U(mx(mx(ab(d)-.020f,ab(q.y-t+.02f)-.022f),ab(q.x)-1.50f)*.72f,LEATHER);
  for(int s=-1;s<=1;s+=2){U(cap2(q,v3(s*1.43f,-.20f,0),v3(s*1.54f,.235f,0),.034f,.028f),WOODD);U(bx(S(s*.42f,-.085f,0),.10f,.013f,.34f),WOOD);}U(cap(q,v3(-1.36f,-.24f,0),v3(1.36f,-.24f,0),.030f)+.0f,WOODD);U(cap(q,v3(-.9f,-.325f,0),v3(.9f,-.325f,0),.028f),WOODD);
  for(int s=-1;s<=1;s+=2){U(bx(S(s*.82f,-.375f,0),.040f,.026f,.44f)-.004f,WOOD);for(int e=-1;e<=1;e+=2)for(int f=-1;f<=1;f+=2)U(cap(q,v3(s*.82f+f*.03f,-.37f,e*.34f),v3(s*.82f+f*.15f,-.545f,e*.40f),.020f),WOOD);}
  // 刨子搁在舷上，一卷图纸，一只漆桶，几卷刨花
  {V r=S(-.55f,.035f,-.42f);U(RB(-.55f,.035f,-.425f,.10f,.026f,.032f,.01f),WOODD);U(sph(sub(r,v3(-.07f,.045f,0)),.022f),WOODD);U(bx(rZ(sub(r,v3(.01f,.04f,0)),.6f),.006f,.045f,.022f),STEEL);}
  U(cap(q,v3(.36f,-.05f,-.12f),v3(.50f,-.05f,.20f),.026f),PAPER);U(cyl(S(1.30f,-.47f,-.52f),.075f,.075f),CRIM);U(tor(S(1.30f,-.395f,-.52f),.075f,.007f),STEEL);
  if(q.y<-.44f)for(int k=0;k<9;k++){V r=S(-1.1f+.26f*k+.10f*hs(k,1,3),-.525f,-.50f+.18f*hs(k,2,3));U(tor(rX(r,1.2f*hs(k,3,3)),.026f,.008f),k%3?CREAM:PAPER);}}
// 绳子上一排衣服
static void lineof(V p,float y,float z,float a,float b,const float G[][6],int n){float x=p.x,t=cl((x-a)/(b-a),0,1),sag=y-.16f*4*t*(1-t);U(mx(h2(p.y-sag,p.z-z)-.009f,mx(a-x,x-b)),ROPE);
  if(ab(p.z-z)<.55f&&p.y<y+.2f){for(int k=0;k<n;k++){float dx=x-G[k][0];if(ab(dx)>.62f)continue;float u=(G[k][0]-a)/(b-a),yy=y-.16f*4*u*(1-u);V q=v3(dx,p.y-yy+.02f,p.z-z);garment(q,(int)G[k][1],(int)G[k][2],(int)G[k][3],G[k][4]);for(int e=-1;e<=1;e+=2)U(bx(S(e*.10f*G[k][5],.012f,0),.010f,.036f,.014f),WOOD);}}else CELL(mx(ab(p.z-z)-.5f,p.y-y-.15f),.04f);}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=1;
  shell(p,RW,RZ,HH,whole(x,y),PLAST,TILEF,CONC);if(y<2.18f){U(mx(RZ-.025f-z,y-2.17f),TILEW);U(mx(x>0?1e9f:RW-.025f+x,y-2.17f),TILEW);U(mx(ab(RZ-.03f-z)-.03f,ab(y-2.19f)-.022f),GREEN);}
  if(y>3.9f){float bz=repn(z-12.9f,2.4f,-3,0);U(bx2(bz,y-HH,.16f,.45f),CONCD);pipex(p,4.28f,13.55f,.085f,-RW,RW,STEEL);pipex(p,4.10f,13.70f,.040f,-RW,RW,CRIM);pipex(p,4.42f,13.18f,.045f,-RW,RW,GREEN);pipex(p,4.15f,11.2f,.060f,-RW,RW,STEEL);}else CELL(3.9f-y,.05f);
  skirting(p,RW,RZ,CONCD);sdoor(p,RW,1,0,GREEN);
  if(z>RZ-.4f){AT(-.55f,3.22f,RZ+.24f) float r=bx2(q.x,q.y,1.75f-.12f,.72f-.12f)-.12f;U(mx(mx(r,-(r+.07f)),ab(q.z)-.06f),GREEN);float sx=repn(q.x,.875f,-1,1);U(mx(ab(sx)-.028f,mx(ab(q.z)-.05f,r)),GREEN);U(mx(ab(q.y+.18f)-.022f,mx(ab(q.z)-.04f,r)),GREEN);U(bx(S(0,-.76f,-.32f),1.82f,.035f,.20f)-.01f,CONCD);FI}
  // —— 机器 ——
  for(int i=0;i<3;i++){OB(-4.55f+.74f*i,.5f,13.46f,.44f,.62f,.44f) SK(.5f,.40f,.80f) washer(S(0,-.5f,0),i);if(i==0)basket(S(0,.46f,0),.20f,.17f,WICKER,1);if(i==1){U(RB(-.12f,.60f,.05f,.09f,.13f,.05f,.01f),TEAL);U(bx(S(-.12f,.60f,-.004f),.07f,.05f,.006f),PAPER);U(RB(.12f,.56f,.02f,.07f,.09f,.045f,.01f),CRIM);}if(i==2){for(int k=0;k<4;k++)U(RB(0,.49f+.05f*k,.0f,.20f-.01f*k,.026f,.14f,.02f),k==1?CRIM:k==3?NAVY:WHITE);} SY EN}
  for(int i=0;i<3;i++)pipey(p,-4.55f+.74f*i+.20f,13.80f,.022f,.9f,2.6f,COPPER);pipex(p,2.6f,13.80f,.030f,-4.9f,-.9f,COPPER);
  // 深水槽、搓衣板、水龙头
  OB(-1.25f,.72f,13.45f,.62f,.80f,.48f) YS(.72f,.70f) V r=S(0,-.72f,0);U(mx(RB(0,.02f,0,.52f,.20f,.36f,.03f),-bx(S(0,.10f,0),.46f,.20f,.30f)),WHITE);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap(r,v3(s*.44f,0,e*.28f),v3(s*.44f,.55f,e*.28f),.026f),IRON);U(cap(q,v3(-.14f,.52f,.36f),v3(-.14f,.52f,.05f),.020f),CHROME);U(cap(q,v3(-.14f,.52f,.05f),v3(-.14f,.42f,.03f),.020f),CHROME);U(cap(q,v3(.14f,.52f,.36f),v3(.14f,.52f,.24f),.018f),CHROME);U(tor(v3(q.x-.14f,q.y-.56f,q.z-.24f),.03f,.008f),CRIM);{V w=rX(S(.22f,.22f,-.12f),-.32f);UT(bx(w,.15f,.30f,.016f)-.006f,WOOD,w.x,w.y,T_LINES);U(mx(bx(w,.12f,.20f,.022f),ab(rep(w.y,.036f))-.009f),STEEL);}U(RB(-.40f,.235f,-.24f,.05f,.022f,.035f,.012f),YEL); SY EN
  OB(-2.90f,.55f,10.86f,1.62f,.62f,.66f) boat(q);EN
  // —— 熨衣板：人站在后面 ——
  OB(2.05f,.62f,12.35f,.98f,.68f,.36f) YS(.62f,.70f) float w=.19f-.13f*sst(.35f,.82f,q.x);U(mx(mx(ab(q.z)-w,ab(q.x)-.80f),ab(q.y-.25f)-.018f)-.012f,CREAM);UT(mx(mx(ab(q.z)-w-.004f,ab(q.x)-.70f),ab(q.y-.27f)-.012f)-.006f,OLIVE,q.x,q.z,T_CHECK);U(cap(q,v3(-.48f,.22f,-.10f),v3(.42f,-.62f,-.16f),.018f),STEEL);U(cap(q,v3(.42f,.22f,.10f),v3(-.48f,-.62f,.16f),.018f),STEEL);{V r=S(-.62f,.30f,0);U(mx(mx(ab(r.z)-.055f+.05f*cl((r.x-.0f)/.11f,0,1),ab(r.x)-.11f),ab(r.y-.018f)-.018f)-.004f,CHROME);U(RB(-.63f,.345f,0,.07f,.022f,.030f,.01f),BLACK);U(mx(ab(h2(r.x+.01f,(r.y-.07f)*1.2f)-.055f)-.012f,mx(ab(r.z)-.013f,-r.y+.06f)),BLACK);} SY EN
  // 锅炉：竖着的大铁罐，表盘，火口
  OB(4.75f,1.55f,13.25f,.66f,1.62f,.62f) U(cyl(S(0,-.05f,0),.50f,1.12f)-.05f,GREEN);U(ell(S(0,1.12f,0),v3(.52f,.24f,.52f)),GREEN);for(int k=0;k<3;k++)U(tor(S(0,-.85f+.82f*k,0),.555f,.026f),BRASS);U(cap(q,v3(0,1.3f,0),v3(0,1.6f,0),.085f),STEEL);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*.32f,-1.2f,-.24f),v3(s*.34f,-1.55f,-.26f),.05f),IRON);UT(cylz(S(-.10f,.46f,-.555f),.115f,.03f),WHITE,(q.x+.10f)/.115f,(q.y-.46f)/.115f,T_CLOCK);U(mx(ab(h2(q.x+.10f,q.y-.46f)-.125f)-.016f,ab(q.z+.56f)-.036f),BRASS);U(RB(-.02f,-.52f,-.50f,.20f,.17f,.08f,.02f),IRON);U(bx(S(-.02f,-.52f,-.585f),.12f,.065f,.012f),E2);U(mx(bx(S(-.02f,-.52f,-.60f),.13f,.075f,.008f),ab(rep(q.x+.02f,.05f))-.010f),IRON);{V r=S(.24f,.10f,-.56f);U(mx(ab(h2(r.x,r.y)-.075f)-.014f,ab(r.z)-.014f),CRIM);U(cap(r,v3(0,0,0),v3(0,0,.12f),.018f),BRASS);}EN
  pipey(p,4.75f,13.25f,.085f,3.0f,4.3f,STEEL);
  // 搁板：肥皂、叠好的床单；墙上的牌子和钟
  OB(1.05f,1.52f,RZ-.20f,.95f,.40f,.26f) U(bx(S(0,-.22f,.02f),.86f,.018f,.17f),WOOD);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*.7f,-.24f,.14f),v3(s*.7f,-.38f,.17f),.014f),IRON);for(int k=0;k<4;k++)U(RB(-.55f,-.17f+.062f*k,.02f,.20f,.028f,.13f,.022f),k==2?TEAL:WHITE);for(int k=0;k<3;k++)U(RB(-.12f,-.17f+.062f*k,.02f,.18f,.028f,.13f,.022f),k==1?CRIM:PAPER);U(RB(.24f,-.08f,.04f,.08f,.115f,.05f,.008f),YEL);bottle(S(.44f,-.20f,.04f),.24f,TEAL,PAPER);bottle(S(.60f,-.20f,.04f),.20f,WHITE,CRIM);U(cyl(S(.76f,-.13f,.04f),.06f,.07f),STEEL);EN
  OB(4.0f,3.05f,RZ-.05f,.36f,.36f,.12f) clockw(q,.27f,IRON);EN
  OB(3.35f,2.35f,RZ-.04f,.50f,.30f,.08f) U(bx(q,.40f,.20f,.012f)-.006f,CREAM);U(mx(bx(q,.42f,.22f,.010f),-bx(q,.385f,.185f,.1f)),CRIM);EN
  // —— 晾着的衣服 —— 位置、哪一种、颜色、镶边、大小、夹子间距
  {static const float A[][6]={{-3.35f,1,CREAM,TEAL,1.02f,1},{-2.62f,6,OLIVE,OLIVE,.86f,1},{-1.95f,7,CRIM,PAPER,1,.3f},{-1.72f,7,CRIM,PAPER,1,.3f},{-1.18f,4,WHITE,CRIM,1,1},{-.62f,5,NAVY,CRIM,.82f,1},{.12f,1,PURPL,PAPER,.92f,1},{.88f,4,PURPL,BRASS,1.1f,1},{1.62f,1,OLIVE,PAPER,1.18f,1.2f},{2.44f,6,LEATHER,LEATHER,1.02f,1.1f},{3.10f,3,CRIM,PAPER,1,.6f}};
   lineof(p,2.10f,13.02f,-3.95f,3.75f,A,11);
   static const float B[][6]={{-5.05f,4,TEAL,PAPER,1.1f,1},{-4.45f,2,GREEN,CRIM,1.0f,1},{4.35f,4,WHITE,TEAL,1.15f,1},{4.95f,1,WHITE,NAVY,.92f,1}};
   if(ab(x)>3.7f)lineof(p,2.98f,10.6f,-RW,RW,B,4);else CELL(3.72f-ab(x),.04f);}
  // 灯、地漏、筐子、一只小凳
  for(int k=-1;k<=1;k+=2){OB(k*2.6f-.3f,3.78f,12.3f,.95f,.18f,.18f) tubel(q,.80f,E0);EN}
  OB(.35f,.28f,12.95f,.34f,.42f,.34f) basket(S(0,-.28f,0),.26f,.34f,WICKER,1);EN
  OB(3.35f,.28f,13.15f,.34f,.42f,.34f) basket(S(0,-.28f,0),.24f,.40f,WICKER,1);EN
  OB(-2.35f,.26f,12.42f,.26f,.32f,.26f) stool(S(0,-.26f,0),.44f,WOOD,WOOD);U(bx(rY(S(0,.205f,0),.4f),.10f,.010f,.075f),PAPER);EN
  OB(-.02f,.14f,12.56f,.36f,.17f,.24f) U(RB(0,0,0,.32f,.13f,.20f,.01f),WOOD);U(mx(bx(q,.33f,.135f,.21f),ab(rep(q.y,.12f))-.014f),WOODD);EN
  U(mx(bx(v3(x-.9f,y,z-11.0f),.20f,.006f,.20f),-1e9f),IRON);
  OB(-5.5f,.6f,10.2f,.35f,.75f,.35f) U(cap(q,v3(0,-.4f,0),v3(.12f,.75f,.15f),.016f),WOOD);U(ell(S(0,-.48f,0),v3(.15f,.13f,.10f)),PAPER);U(mx(ab(h2(q.x+.02f,q.z+.25f)-.14f)-.014f,mx(-.6f-q.y,q.y+.30f)),STEEL);EN
}
int layer(int k){if(k!=1)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(.34f,.42f,.80f);TMIN=3;TMAX=20;STEPS=520;KSTEP=.82f;SHMAX=16;SHK=16;EPS=.0005f;
  win(v3(-.55f,3.22f,RZ),1.65f,.62f,0,.80f);
  lamp(v3(-2.9f,3.62f,12.3f),1.05f,2.5f,0);soft(.10f,7);lamp(v3(2.3f,3.62f,12.3f),1.05f,2.5f,0);soft(.10f,7);
  lamp(v3(4.70f,1.03f,12.50f),.55f,1.1f,2);soft(.10f,8);
  lamp(v3(-1.25f,1.9f,13.2f),.30f,1.2f,1);soft(.10f,6);lamp(v3(5.2f,2.4f,11.4f),.30f,1.6f,3);soft(.16f,6);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){dst(p);int ti=TI;float a=TU,b=TV;if(kitskin(p,n,t,m,s))return;if(*m==WOOD&&ti==T_BLANK){*s*=fr(b)<.13f?.62f:.94f+.12f*hs((int)floorf(b),(int)floorf(a/.9f),4);}if(*m==GLASSD&&ti==T_BLANK){float r=h2(a,b);*s=.55f+.6f*mx(0,1-h2(a+.07f,b-.08f)/.09f);}}

// 小陆和埃诺的屋子：左边上下铺，埃诺睡下铺；右边一张干活的长台，拆开的收音机、一墙工具；屋角一只烧木头的小铁炉
#include "kit.h"
#define RW 5.5f
#define RZ 13.9f
#define HH 4.9f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
static float whole(float x,float y){return bx2(x-.15f,y-2.95f,.98f-.06f,1.05f-.06f)-.06f;}
// 雪板：两块一对
static void skis(V q){for(int s=-1;s<=1;s+=2){V r=S(s*.075f,0,0);float b=.10f*powf(cl((r.y-1.55f)/.35f,0,1),2);U(mx(bx2(r.x,r.z+b,.042f,.010f),ab(r.y-.95f)-.95f)-.004f,s<0?CRIM:YEL);U(bx(sub(r,v3(0,.85f,-.03f)),.045f,.09f,.02f),BLACK);}U(cap(q,v3(.22f,0,.02f),v3(.18f,1.28f,.02f),.011f),WOOD);U(tor(S(.22f,.10f,.02f),.055f,.008f),LEATHER);}
static void bear(V q,float k){q=mul(q,1/k);float d=ell(S(0,.12f,.02f),v3(.12f,.11f,.18f));d=mn(d,sph(S(0,.17f,-.17f),.075f));for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)d=mn(d,cap(q,v3(s*.07f,.08f,e*.10f),v3(s*.07f,.0f,e*.11f),.035f));U(d*k,WOOD);}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=-1;
  shell(p,RW,RZ,HH,whole(x,y),CONC,FLOORW,CONC);
  if(y<2.05f&&z>RZ-.2f){U(mx(RZ-.05f-z,y-2.02f),WOOD);U(mx(RZ-.08f-z,ab(y-2.04f)-.03f),WOODD);}
  if(y>3.9f){float bz=repn(z-12.8f,2.4f,-3,0);U(bx2(bz,y-HH,.18f,.45f),CONCD);duct(p,4.22f,13.45f,.16f,STEEL);pipex(p,4.02f,13.72f,.040f,-RW,RW,CRIM);}else CELL(3.9f-y,.05f);
  skirting(p,RW,RZ,WOODD);sdoor(p,RW,-1,0,WOODD);
  if(z>RZ-.5f){AT(.15f,2.95f,RZ+.24f) wframe(q,.98f,1.05f,2,.45f,WOODD);U(bx(S(0,-1.10f,-.36f),1.12f,.040f,.24f)-.01f,WOOD);FI
    AT(.15f,2.95f,RZ-.14f) for(int s=-1;s<=1;s+=2){V r=S(s*1.18f,-.05f,0);if(ab(r.x)<.45f)curtain(r,.16f,1.22f,OLIVE);}U(cylx(S(0,1.22f,0),.020f,1.42f),IRON);FI}
  // —— 上下铺 ——
  OB(-3.35f,1.15f,13.18f,1.16f,1.30f,.62f) V r=S(0,-1.15f,0);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(bx(sub(r,v3(s*1.06f,1.12f,e*.46f)),.035f,1.12f,.035f)-.006f,WOODD);
    for(int k=0;k<2;k++){float y0=k?1.52f:.38f;U(bx(sub(r,v3(0,y0-.06f,0)),1.05f,.045f,.46f),WOODD);for(int e=-1;e<=1;e+=2)U(bx(sub(r,v3(0,y0-.02f,e*.47f)),1.05f,.075f,.018f)-.004f,WOOD);U(bx(sub(r,v3(0,y0+.10f,0)),1.00f,.075f,.43f)-.02f,WHITE);U(bx(sub(r,v3(-.74f,y0+.22f,.04f)),.17f,.045f,.30f)-.045f,k?CREAM:WHITE);float f=.012f*sinf(r.x*9+r.z*7)+(k?.030f:.012f)*sinf(r.x*6.5f+1)*sinf(r.z*8);UT((bx(sub(r,v3(.24f,y0+.18f,0)),.74f,.030f+f,.435f)-.03f)*.85f,k?CRIM:OLIVE,r.x,r.z,k?T_STRIPE:T_CHECK);if(!k)UT((bx(sub(r,v3(.24f,y0+.05f,-.475f)),.74f,.125f+.02f*sinf(r.x*5),.008f)-.010f)*.8f,OLIVE,r.x,r.y,T_CHECK);}
    U(cap(r,v3(-.30f,2.02f,-.48f),v3(.98f,2.02f,-.48f),.018f),IRON);for(int k=0;k<3;k++)U(cap(r,v3(-.30f+.64f*k,1.6f,-.48f),v3(-.30f+.64f*k,2.02f,-.48f),.014f),IRON);
    // 梯子
    for(int s=-1;s<=1;s+=2)U(cap(r,v3(-.66f+s*.17f,0,-.62f),v3(-.66f+s*.17f,1.78f,-.50f),.020f),WOOD);for(int k=0;k<5;k++){float yy=.30f+.32f*k;U(cap(r,v3(-.83f,yy,-.60f+.02f*k),v3(-.49f,yy,-.60f+.02f*k),.017f),WOOD);}EN
  OB(-3.35f,2.72f,RZ-.12f,1.02f,.34f,.2f) U(bx(S(0,-.18f,.0f),.92f,.018f,.12f),WOOD);bear(S(-.55f,-.16f,.0f),1.0f);bear(rY(S(.02f,-.16f,.02f),.6f),.72f);{V r=S(.52f,-.16f,0);U(ell(sub(r,v3(0,.09f,0)),v3(.05f,.06f,.12f)),WOOD);U(cap2(r,v3(0,.12f,-.09f),v3(0,.24f,-.13f),.028f,.024f),WOOD);U(cap(r,v3(0,.24f,-.13f),v3(0,.235f,-.19f),.014f),YEL);}books(S(.80f,-.16f,0),4,9);EN
  OB(-4.92f,.95f,13.55f,.42f,1.05f,.34f) skis(rZ(S(0,-.95f,.10f),-.06f));EN
  // 鱼竿、一根撬杠、长靴
  {V q=sub(p,v3(-1.92f,0,13.62f));if(ab(q.x)<.6f&&q.z>-.9f){for(int k=0;k<2;k++){U(cap2(q,v3(.05f+.12f*k,.02f,-.10f),v3(-.06f+.20f*k,2.35f,.16f),.016f,.005f),k?WOOD:LEATHER);U(cylx(sub(q,v3(.045f+.125f*k,.42f,-.10f)),.045f,.02f),STEEL);}}}
  boots(rY(v3(x+1.72f,y,z-13.15f),-.2f),LEATHER);boots(rY(v3(x+1.40f,y,z-13.10f),.3f),BLACK);
  // —— 小铁炉 ——
  OB(-.92f,.72f,13.35f,.40f,.80f,.42f) for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap(q,v3(s*.20f,-.72f,e*.18f),v3(s*.18f,-.42f,e*.16f),.026f),IRON);U(RB(0,-.12f,0,.28f,.34f,.26f,.04f),IRON);U(bx(S(0,.24f,0),.32f,.022f,.30f)-.006f,IRON);U(mx(bx(S(0,-.10f,-.27f),.19f,.17f,.02f)-.008f,-bx(S(0,-.10f,-.28f),.13f,.10f,.2f)),IRON);U(bx(S(0,-.10f,-.262f),.135f,.105f,.006f),EFIRE);for(int k=-1;k<=1;k++)U(cap(q,v3(k*.065f,-.20f,-.29f),v3(k*.065f,0,-.29f),.008f),BLACK);U(cyl(S(.02f,.32f,.10f),.085f,.07f),IRON);{V k=S(-.12f,.265f,-.08f);kettle(k,CRIM);}EN
  if(ab(x+.90f)<.3f&&ab(z-13.45f)<.3f&&y>1.f)U(mx(h2(x+.90f,z-13.45f)-.085f,1.02f-y),IRON);
  OB(-.35f,.18f,13.42f,.24f,.26f,.24f) for(int k=0;k<6;k++)U(cylz(S(-.10f+.10f*(k%3)+.05f*(k/3),-.13f+.10f*(k/3),0),.050f,.18f),k%2?WOOD:LEATHER);EN
  // —— 工作台 ——
  OB(3.05f,.62f,13.35f,1.60f,.72f,.48f) YS(.62f,.74f) V r=S(0,-.62f,0);U(bx(sub(r,v3(0,.80f,0)),1.48f,.034f,.38f)-.008f,WOOD);for(int s=-1;s<=1;s+=2)U(bx(sub(r,v3(s*1.36f,.39f,0)),.045f,.39f,.33f),WOODD);cabinet(sub(r,v3(.95f,0,.02f)),.32f,.74f,.32f,GREEN,1,4,T_DRAW);U(bx(sub(r,v3(-.25f,.22f,.02f)),1.02f,.018f,.30f),WOODD);U(RB(-.85f,-.24f,0,.22f,.13f,.20f,.015f),YEL);U(RB(-.30f,-.26f,.02f,.24f,.11f,.18f,.015f),IRON);
    // 拆开的收音机：底板、真空管、喇叭；示波器；台钳；烙铁架；一把绿罩灯
    U(RB(-.38f,.255f,.0f,.26f,.035f,.17f,.008f),STEEL);for(int k=0;k<5;k++){V t=S(-.56f+.09f*k,.29f,.04f*((k%2)*2-1));U(cyl(sub(t,v3(0,.05f,0)),.022f,.045f)-.006f,k==2?E1:GLASSD);U(cyl(sub(t,v3(0,.005f,0)),.028f,.01f),BLACK);}U(mx(ab(cylz(S(-.02f,.33f,.10f),.12f,.03f))-.008f,-1e9f),IRON);U(cylz(S(-.02f,.33f,.08f),.075f,.03f),BLACK);for(int k=0;k<4;k++)U(cap(q,v3(-.14f+.03f*k,.26f,-.17f),v3(.06f+.05f*k,.225f,-.27f+.02f*k),.006f),k%2?CRIM:YEL);
    U(RB(.52f,.40f,.08f,.21f,.17f,.22f,.02f),STEEL);UT(cylz(S(.45f,.44f,-.145f),.085f,.01f),EGRN,(q.x-.45f)/.085f,(q.y-.44f)/.085f,T_PLAN);for(int k=0;k<4;k++)U(cylz(S(.62f+.07f*(k%2),.36f+.09f*(k/2),-.15f),.020f,.016f),k==0?CRIM:BLACK);
    {V l=S(-1.12f,.222f,.12f);anglep(l,1,GREEN,E0);}
    {V t=S(1.22f,.23f,-.18f);U(RB(1.22f,.30f,-.18f,.055f,.06f,.09f,.01f),TEAL);U(bx(sub(t,v3(0,.15f,-.05f)),.065f,.035f,.018f),STEEL);U(bx(sub(t,v3(0,.15f,.03f)),.065f,.035f,.018f),STEEL);U(cylz(sub(t,v3(0,.06f,-.16f)),.014f,.09f),STEEL);U(cap(t,v3(-.07f,.06f,-.24f),v3(.07f,.06f,-.24f),.008f),STEEL);}
    U(cyl(S(-.80f,.245f,-.16f),.045f,.018f),BLACK);U(cap(q,v3(-.80f,.27f,-.16f),v3(-.68f,.36f,-.12f),.012f),STEEL);U(cyl(S(.18f,.262f,-.12f),.055f,.035f)-.004f,BRASS);mug(S(.92f,.228f,-.10f),YEL); SY EN
  // 洞洞板：扳手、钳子、锯子、线圈
  OB(3.05f,1.66f,RZ-.08f,1.36f,.62f,.14f) UT(bx(S(0,0,.05f),1.28f,.52f,.012f),GREEN,q.x*9,q.y*9,T_LACE);U(mx(bx(S(0,0,.05f),1.31f,.55f,.02f),-bx(S(0,0,.05f),1.27f,.51f,.1f)),WOODD);
    for(int k=0;k<4;k++){V r=S(-1.10f+.13f*k,.22f-.02f*k,.0f);float h=.20f-.03f*k;U(cap(r,v3(0,-h,0),v3(0,h,0),.013f),STEEL);U(mx(sph(sub(r,v3(0,h,0)),.032f),-bx(sub(r,v3(0,h+.03f,0)),.012f,.03f,.1f)),STEEL);U(sph(sub(r,v3(0,-h,0)),.026f),STEEL);}
    for(int k=0;k<3;k++){V r=S(-.46f+.17f*k,.22f,.0f);for(int s=-1;s<=1;s+=2){U(cap(r,v3(s*.045f,-.20f,0),v3(0,.05f,0),.013f),k%2?CRIM:BLACK);U(cap(r,v3(0,.05f,0),v3(-s*.02f,.14f,0),.014f),STEEL);}}
    {V r=S(.32f,.20f,.0f);U(mx(mx(ab(r.x)-.24f,ab(r.z)-.005f),mx(r.y-.05f,-r.y-.06f+.12f*(r.x+.24f)/.48f)),STEEL);U(RB(.62f,.20f,0,.055f,.075f,.014f,.02f),WOOD);}
    for(int k=0;k<3;k++)U(torz(S(.88f+.17f*k,.24f,.0f),.055f,.022f),k==0?COPPER:k==1?CRIM:YEL);for(int k=0;k<6;k++)U(cap(q,v3(-.98f+.10f*k,-.12f,0),v3(-.98f+.10f*k,-.30f-.02f*(k%3),0),.010f),k%2?YEL:CRIM);
    {float cx=.115f,cy=.085f,ux=rep(q.x-.45f,cx),uy=rep(q.y+.30f,cy);if(ab(q.x-.45f)<.76f)U(mx(bx(v3(ux,uy,q.z),cx*.46f,cy*.44f,.05f),mx(ab(q.x-.45f)-.74f,ab(q.y+.30f)-.165f)),TEAL);if(ab(q.x-.45f)<.74f&&ab(q.y+.3f)<.16f)U(bx(v3(ux,uy-.0f,q.z+.055f),.014f,.010f,.010f),BRASS);}EN
  // 凳子、哑铃、足球
  OB(2.55f,.32f,12.55f,.26f,.38f,.26f) stool(S(0,-.32f,0),.46f,IRON,LEATHER);EN
  OB(-2.35f,.12f,12.10f,.36f,.18f,.20f) U(cylx(q,.018f,.24f),CHROME);for(int s=-1;s<=1;s+=2){U(cylx(S(s*.22f,0,0),.095f,.030f)-.006f,IRON);U(cylx(S(s*.155f,0,0),.070f,.022f)-.006f,IRON);}EN
  OB(4.72f,.12f,12.55f,.16f,.18f,.16f) UT(sph(q,.115f),CREAM,atan2f(q.x,q.z)*2,q.y*18,T_CHECK);EN
  // 摩托车画报、一幅手画的电路图、毛巾
  OB(1.62f,2.55f,RZ-.02f,.24f,.34f,.06f) frame(q,.19f,.27f,IRON,YEL,T_PHOTO);EN
  OB(4.75f,2.28f,RZ-.10f,.36f,.70f,.20f) hook(S(0,.52f,.08f),BRASS);garment(S(0,.50f,.0f),0,LEATHER,OLIVE,.84f);EN
  OB(3.10f,2.86f,RZ-.05f,1.42f,.34f,.08f) {float sg=.10f*(1-powf(q.x/1.35f,2));U(mx(h2(q.y-.20f+sg,q.z)-.006f,ab(q.x)-1.35f),ROPE);}for(int k=0;k<6;k++){float cx=-1.05f+.42f*k,sg=.10f*(1-powf(cx/1.35f,2));V r=rZ(S(cx,.06f-sg,0),.14f*(hs(k,2,4)-.5f));if(ab(r.x)>.3f)continue;U(bx(r,.150f,.115f,.004f),PAPER);UT(bx(sub(r,v3(0,.004f,-.005f)),.130f,.092f,.004f),NAVY,r.x/.13f+k*1.7f,r.y/.092f,T_BLANK);U(bx(S(cx,.185f-sg,-.012f),.012f,.034f,.010f),WOOD);}EN
  // 近处：一摞木箱和一只摊开的背包
  OB(4.45f,.62f,9.5f,.55f,.80f,.50f) U(RB(0,-.35f,0,.46f,.26f,.36f,.01f),WOOD);U(mx(bx(S(0,-.35f,0),.475f,.27f,.375f),ab(rep(q.y+.35f,.18f))-.020f),WOODD);U(RB(.04f,.14f,.0f,.26f,.23f,.20f,.08f),OLIVE);U(RB(.04f,.10f,-.20f,.15f,.13f,.07f,.04f),OLIVE);U(cap(q,v3(-.10f,.34f,-.10f),v3(.18f,.34f,-.10f),.020f),LEATHER);EN
  rugb(p,-1.05f,12.25f,1.75f,.78f);
  // 吊灯
  OB(.9f,3.92f,11.8f,.36f,.42f,.36f) pend(S(0,-.10f,0),.6f,.31f,CRIM,E2);EN if(h2(x-.9f,z-11.8f)<.05f&&y>4.2f)U(h2(x-.9f,z-11.8f)-.012f,BLACK);
}
int layer(int k){if(k!=1)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(.32f,.42f,.80f);TMIN=3;TMAX=20;STEPS=520;KSTEP=.82f;SHMAX=16;SHK=16;EPS=.0005f;
  win(v3(.15f,2.95f,RZ),.90f,.98f,0,1.45f);
  spot(v3(2.03f,.95f,13.46f),1.25f,1.05f,0,v3(.35f,-1,-.2f),1.0f,1.5f);soft(.10f,8);lamp(v3(2.35f,1.12f,13.2f),.24f,1.9f,0);soft(.16f,6);
  lamp(v3(2.65f,.78f,13.30f),.18f,.7f,1);soft(.10f,8);
  spot(v3(.9f,3.68f,11.8f),1.35f,2.6f,2,v3(0,-1,0),1.12f,1.50f);soft(.16f,8);
  lamp(v3(-.92f,.60f,12.92f),1.0f,1.5f,3);soft(.10f,6);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){dst(p);int ti=TI;float a=TU,b=TV;if(kitskin(p,n,t,m,s)){if(ti==T_PLAN)*s=ab(b-.45f*sinf(a*7))<.16f?1.f:.16f;return;}if(ti==T_BLANK&&*m==NAVY){int k=(int)floorf(a/1.7f+.5f);float u=a-k*1.7f;*s*=.7f;if(k%3==1){float r=h2(u+.2f,b+1.2f);if(ab(fr(r*4.5f)-.5f)<.12f){*m=PAPER;*s*=1.4f;}}else if(k%3==2){if(h2(u-.1f,b-.05f)<.42f){*m=PAPER;*s*=.9f+.7f*(hs((int)floorf(u*6+9),(int)floorf(b*6+9),3)>.3f);}}else{int i=floorf(u*9+20),j=floorf(b*7+20);if(hs(i,j,k+3)>.80f){*m=WHITE;*s*=1.5f;}}}}

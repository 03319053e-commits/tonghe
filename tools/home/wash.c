// 洗漱间：左边两间厕所，中间四只脸盆四面镜子，右边两间淋浴，最里头是埃诺钉的桑拿
#include "kit.h"
#define RW 7.4f
#define RZ 13.8f
#define HH 4.9f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
static float whole(float x,float y){return bx2(x+1.75f,y-3.25f,2.05f-.10f,.46f-.10f)-.10f;}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=1;
  shell(p,RW,RZ,HH,whole(x,y),PLAST,TILEF,CONC);if(y<2.62f){U(mx(RZ-.025f-z,y-2.61f),TILEW);U(mx(RW-.025f+x,y-2.61f),TILEW);U(mx(ab(RZ-.03f-z)-.034f,ab(y-2.63f)-.022f),GREEN);}
  if(y>3.9f){float bz=repn(z-12.8f,2.5f,-3,0);U(bx2(bz,y-HH,.16f,.42f),CONCD);pipex(p,4.22f,13.50f,.060f,-RW,RW,COPPER);pipex(p,4.06f,13.66f,.035f,-RW,RW,CRIM);duct(p,4.36f,12.1f,.16f,STEEL);}else CELL(3.9f-y,.05f);
  skirting(p,RW,RZ,CONCD);sdoor(p,RW,1,0,GREEN);
  if(z>RZ-.4f){AT(-1.75f,3.25f,RZ+.22f) float r=bx2(q.x,q.y,2.05f-.10f,.46f-.10f)-.10f;U(mx(mx(r,-(r+.06f)),ab(q.z)-.06f),CREAM);float sx=repn(q.x,1.02f,-1,1);U(mx(ab(sx)-.026f,mx(ab(q.z)-.05f,r)),CREAM);U(bx(S(0,-.52f,-.30f),2.1f,.03f,.18f)-.01f,TILEW);FI}
  // —— 厕所：两扇门，底下空一截，门上有没有人的牌子 ——
  OB(-5.75f,1.2f,13.05f,1.25f,1.25f,.78f) for(int k=-1;k<=1;k++)U(bx(S(k*1.12f,-.08f,.0f),.045f,1.00f,.70f)-.008f,CREAM);for(int k=0;k<2;k++){V r=S(-.56f+1.12f*k,-.02f,-.62f);UT(bx(r,.455f,.86f,.018f)-.004f,GREEN,r.x/.455f,r.y/.86f,T_CAB);U(bx(sub(r,v3(k?-.34f:.34f,-.02f,-.035f)),.045f,.030f,.014f)-.003f,k?ERED:EGRN);U(cap(r,v3(k?-.34f:.34f,-.10f,-.03f),v3(k?-.34f:.34f,-.18f,-.03f),.012f),CHROME);U(mx(bx2(r.x,r.y-.62f,.13f,.06f),ab(r.z)-.026f),BLACK);}U(bx(S(0,.90f,-.62f),1.16f,.035f,.03f),STEEL);EN
  // —— 脸盆和镜子 ——
  for(int k=0;k<4;k++){float cx=-3.55f+1.20f*k;OB(cx,1.55f,13.52f,.58f,1.02f,.34f) YS(1.55f,.74f) V r=S(0,-.72f,.0f);U(mx(ell(sub(r,v3(0,.02f,-.02f)),v3(.33f,.20f,.27f)),mx(r.y-.06f,-ell(sub(r,v3(0,.07f,-.04f)),v3(.25f,.14f,.19f)))),WHITE);U(mx(ab(ell(sub(r,v3(0,.05f,-.02f)),v3(.34f,.10f,.28f)))-.012f,ab(r.y-.05f)-.016f),WHITE);U(frus(sub(r,v3(0,-.44f,.06f)),.10f,.075f,.38f),WHITE);U(cap(r,v3(0,.10f,.18f),v3(0,.21f,.16f),.018f),CHROME);U(cap(r,v3(0,.21f,.16f),v3(0,.19f,.02f),.015f),CHROME);for(int s=-1;s<=1;s+=2){U(cyl(sub(r,v3(s*.13f,.10f,.17f)),.022f,.03f),CHROME);U(cylx(sub(r,v3(s*.13f,.14f,.17f)),.010f,.04f),s<0?CRIM:TEAL);}
      U(mx(bx(S(0,.20f,.235f),.385f,.485f,.016f)-.004f,-bx(S(0,.20f,.20f),.345f,.445f,.04f)),BRASS);U(bx(S(0,.20f,.243f),.35f,.45f,.006f),MIRR);U(bx(S(0,-.36f,.17f),.40f,.010f,.075f),GLASSD);
      // 搁板上的杯子和牙刷：一人一种颜色
      for(int j=0;j<(k==3?1:2);j++){static const int C1[7]={GREEN,PURPL,CRIM,TEAL,YEL,CREAM,WHITE};int c=C1[k*2+j];V u=S(-.20f+.40f*j,-.345f,.16f);U(mx(ab(h2(u.x,u.z)-.034f)-.007f,mx(-u.y,u.y-.085f)),c);U(cap(u,v3(0,.02f,0),v3(.03f,.17f,0),.007f),c==CRIM?WHITE:CRIM);U(RB(-.20f+.40f*j+.03f,-.17f,.16f,.012f,.020f,.012f,.004f),WHITE);}
      U(RB(.03f,-.335f,.16f,.045f,.016f,.03f,.01f),k%2?YEL:CRIM); SY EN}
  OB(-1.75f,1.86f,13.62f,2.35f,.16f,.2f) U(bx(q,2.25f,.045f,.05f)-.008f,CREAM);U(cylx(S(0,-.02f,-.075f),.024f,2.15f),E0);EN
  // 毛巾架：六条，一人一条
  OB(1.18f,1.12f,RZ-.10f,.40f,.52f,.14f) U(cylx(S(0,.42f,-.02f),.012f,.36f),CHROME);garment(S(-.18f,.44f,-.02f),4,CRIM,WHITE,.92f);garment(S(.17f,.44f,-.02f),4,TEAL,WHITE,1.0f);EN
  // —— 淋浴：两间，帘子一开一合，喷头 ——
  OB(2.95f,1.25f,13.10f,1.30f,1.32f,.75f) for(int k=-1;k<=1;k++)U(bx(S(k*1.18f,-.16f,.06f),.05f,1.02f,.62f)-.008f,TILEW);U(cylx(S(0,.84f,-.52f),.016f,1.2f),CHROME);U(bx(S(0,-1.2f,.05f),1.18f,.05f,.62f),CONCD);for(int k=0;k<2;k++){V r=S(-.59f+1.18f*k,0,-.52f);float hw=k?.22f:.53f,ox=k?.30f:0;float f=.030f*sinf((r.x)*(k?52:30)+.6f*sinf(r.y*2));UT(mx(mx(ab(r.x-ox)-hw,ab(r.z+f)-.014f),mx(-1.02f-r.y,r.y-.82f))*.6f,CURT,r.x*(k?52:30),r.y,T_CURT);U(cap(r,v3(0,.62f,1.08f),v3(0,.70f,.86f),.016f),CHROME);U(frus(rX(sub(r,v3(0,.66f,.82f)),-.5f),.075f,.03f,.03f),CHROME);U(cyl(sub(r,v3(0,-.35f,1.06f)),.03f,.03f),BRASS);}EN
  slippers(v3(x-2.05f,y,z-12.15f),CRIM,WICKER);
  // —— 桑拿：木墙木门，一方小窗透着火光；木桶和长勺 ——
  OB(5.72f,1.42f,13.35f,1.10f,1.48f,.55f) U(bx(S(0,-.02f,.10f),1.02f,1.38f,.36f),WOOD);float bv=rep(q.x,.17f);U(mx(ab(bv)-.006f,mx(ab(q.z+.265f)-.004f,ab(q.y+.02f)-1.38f)),WOODD);U(mx(bx2(q.x+.22f,q.y+.32f,.44f,1.04f),ab(q.z+.27f)-.03f)-.004f,WOODD);U(mx(bx2(q.x+.22f,q.y+.32f,.39f,.99f),ab(q.z+.285f)-.03f)-.004f,LEATHER);U(bx(S(-.22f,.14f,-.318f),.15f,.20f,.008f),E2);U(mx(bx(S(-.22f,.14f,-.325f),.18f,.23f,.010f),-bx(S(-.22f,.14f,-.33f),.145f,.195f,.1f)),WOODD);U(cap(q,v3(.06f,-.42f,-.345f),v3(.06f,-.18f,-.345f),.018f),WOOD);U(bx(S(.62f,.42f,-.28f),.20f,.12f,.012f),WOODD);{V b=S(.66f,-1.26f,-.42f);U(mx(ab(frus(b,.13f,.155f,.13f))-.010f,1e-9f+mx(-b.y-.13f,b.y-.13f)),WOOD);U(tor(sub(b,v3(0,.05f,0)),.150f,.010f),COPPER);U(cap(b,v3(-.02f,.0f,0),v3(.17f,.36f,.04f),.010f),WOOD);}U(cyl(S(.62f,1.18f,-.35f),.0f,.0f),WOOD);for(int k=0;k<9;k++)leaf(q,v3(.30f,.86f,-.32f),k*.7f,-.9f-.2f*hs(k,1,2),.24f,.035f,LEAF);EN
  // 长凳、体重秤、换洗衣服的筐
  OB(4.10f,.25f,12.35f,.62f,.30f,.24f) for(int k=-1;k<=1;k++)U(bx(S(0,.16f,k*.11f),.55f,.018f,.045f)-.006f,WOOD);for(int s=-1;s<=1;s+=2)U(bx(S(s*.44f,-.05f,0),.025f,.20f,.14f),WOODD);U(RB(-.28f,.215f,0,.15f,.035f,.11f,.03f),WHITE);EN
  OB(1.0f,.62f,13.0f,.26f,.68f,.30f) U(RB(0,-.56f,-.05f,.19f,.045f,.20f,.02f),CREAM);U(bx(S(0,0,.17f),.035f,.56f,.022f),CREAM);UT(cylz(S(0,.52f,.12f),.13f,.03f),WHITE,q.x/.13f,(q.y-.52f)/.13f,T_CLOCK);U(mx(ab(h2(q.x,q.y-.52f)-.14f)-.012f,ab(q.z-.12f)-.034f),CHROME);EN
  OB(-6.9f,.3f,11.9f,.32f,.45f,.32f) basket(S(0,-.3f,0),.24f,.44f,WICKER,1);EN
  U(mx(bx(v3(x-2.9f,y,z-11.6f),.16f,.006f,.13f),-1e9f),IRON);U(mx(bx(v3(x+1.75f,y-.012f,z-12.75f),2.1f,.012f,.34f),-1e9f),TEAL);
}
int layer(int k){if(k!=1)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(-.40f,.36f,.80f);TMIN=3;TMAX=20;STEPS=520;KSTEP=.82f;SHMAX=16;SHK=16;EPS=.0005f;
  win(v3(-1.75f,3.25f,RZ),1.95f,.40f,0,.85f);
  for(int k=0;k<3;k++){lamp(v3(-3.35f+1.6f*k,1.78f,13.38f),.62f,2.0f,0);soft(.10f,7);}
  lamp(v3(2.95f,3.35f,12.7f),.95f,2.0f,1);soft(.10f,6);
  lamp(v3(5.50f,1.56f,12.72f),.80f,1.25f,2);soft(.10f,7);
  lamp(v3(-5.75f,3.25f,12.7f),.85f,1.8f,3);soft(.10f,6);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){dst(p);if(kitskin(p,n,t,m,s))return;if(*m==MIRR){*s=.62f+.20f*fr((p.x*1.1f+p.y)*1.3f+.2f);if(fr((p.x+p.y)*1.7f)<.08f)*s+=.25f;}}

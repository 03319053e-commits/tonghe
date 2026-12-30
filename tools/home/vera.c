// 薇拉的屋子：暗玫瑰色的墙纸，铜床和百衲被，梳妆台，唱机，窗前一把摇着织毛线的椅子
#include "kit.h"
#define RW 5.2f
#define RZ 13.9f
#define HH 5.0f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
static float whole(float x,float y){return h2(x-.35f,y-3.02f)-1.18f;}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=-1;DADO=1.02f;DADOM=WOODD;TRIMM=BRASS;
  shell(p,RW,RZ,HH,whole(x,y),WALLP,FLOORW,PLAST);U(mx(mn(RW-ab(x),RZ-z)-.06f,ab(y-4.05f)-.045f),WOODD);
  if(y>4.2f){float bz=repn(z-12.8f,2.3f,-3,0);U(bx2(bz,y-HH,.15f,.34f),WOODD);}else CELL(4.2f-y,.05f);
  skirting(p,RW,RZ,WOODD);sdoor(p,RW,-1,0,WOODD);
  // 圆窗、花边帘子
  if(z>RZ-.5f){AT(.35f,3.02f,RZ+.22f) rframe(q,1.18f,1,WOODD);float r=h2(q.x,q.y);U(mx(ab(r-1.24f)-.075f,ab(q.z+.24f)-.035f),WOODD);for(int k=0;k<4;k++){float a=k*1.5708f+.7854f;U(cap(q,v3(cosf(a)*.55f,sinf(a)*.55f,0),v3(cosf(a)*1.15f,sinf(a)*1.15f,0),.022f),WOODD);}FI
    AT(.35f,2.85f,RZ-.16f) for(int s=-1;s<=1;s+=2){V r=S(s*1.50f,-.25f,0);if(ab(r.x)<.6f){curtain(r,.27f,1.72f,PURPL);U(mx(mx(ab(r.x)-.24f,ab(r.y+.35f)-.04f),ab(r.z)-.08f),BRASS);}}U(cylx(S(0,1.52f,0),.026f,1.9f),BRASS);for(int s=-1;s<=1;s+=2)U(sph(S(s*1.92f,1.52f,0),.045f),BRASS);{float f=.02f*sinf(q.x*28);UT(mx(mx(ab(q.x)-1.24f,ab(q.z-.04f+f)-.010f),mx(1.18f+.07f*ab(sinf(q.x*6.5f))-q.y,q.y-1.50f))*.6f,PAPER,q.x,q.y,T_LACE);}FI}
  OB(.35f,1.66f,RZ-.18f,1.45f,.40f,.26f) U(bx(S(0,-.02f,.04f),1.35f,.030f,.20f)-.01f,WOODD);for(int k=0;k<4;k++){V r=S(-1.05f+.68f*k,.03f,.0f);U(frus(sub(r,v3(0,.07f,0)),.06f,.085f,.07f),k==1?PURPL:k==3?TEAL:TERRA);int n=k==2?7:9;for(int j=0;j<n;j++){if(k==0||k==3)leaf(r,v3(0,.13f,0),j*.7f,.5f+.6f*hs(j,k,3),.20f+.06f*hs(j,k,5),.03f,LEAF);else{V t=v3(.075f*cosf(j*.9f),.20f+.05f*hs(j,k,4),.05f*sinf(j*.9f));U(cap(r,v3(0,.12f,0),t,.006f),LEAF);U(sph(sub(r,t),.030f),k==1?CRIM:PURPL);}}}EN
  // —— 铜床，百衲被，两只枕头 ——
  OB(3.40f,.62f,13.10f,1.12f,.76f,.58f) q=v3(-q.x,q.y+.62f,q.z);bed(q,1.02f,.48f,BRASS,QUILT,T_QUILT,.12f);U(RB(-.62f,.60f,.10f,.13f,.10f,.17f,.06f),PURPL);EN
  OB(2.95f,2.85f,RZ-.03f,.50f,.62f,.08f) UT(mx(ell(q,v3(.36f,.48f,.05f)),-1e9f),PAPER,q.x/.36f,q.y/.48f,T_PHOTO);U(mx(ab(h2(q.x/.36f,q.y/.48f)-1.0f)*.38f-.028f,ab(q.z)-.035f),BRASS);EN
  OB(4.10f,3.05f,RZ-.02f,.32f,.38f,.08f) frame(q,.24f,.30f,WOODD,PAPER,T_PHOTO);EN
  OB(4.12f,2.28f,RZ-.02f,.30f,.26f,.08f) frame(q,.22f,.16f,BRASS,NAVY,T_MAP);EN
  OB(3.10f,1.70f,RZ-.02f,1.06f,.40f,.05f) for(int j=0;j<3;j++)for(int i=0;i<8;i++){if(hs(i,j,3)<.12f)continue;V r=rZ(S(-.86f+.245f*i+.05f*(hs(i,j,5)-.5f),-.24f+.235f*j+.03f*(hs(i,j,6)-.5f),0),.24f*(hs(i,j,7)-.5f));if(ab(r.x)>.2f||ab(r.y)>.2f)continue;int k=(int)(hs(i,j,9)*6);U(bx(r,.098f,.066f,.004f),PAPER);UT(bx(sub(r,v3(0,0,-.005f)),.084f,.052f,.004f),k==0?CRIM:k==1?TEAL:k==2?YEL:k==3?NAVY:k==4?GREEN:CREAM,r.x/.084f,r.y/.052f,T_BLANK);}EN
  OB(4.82f,1.95f,13.62f,.26f,.22f,.26f) walll(q,SH2,BRASS);EN
  // —— 梳妆台：圆镜子，瓶瓶罐罐，一盏小灯 ——
  OB(-3.55f,1.0f,13.48f,.82f,1.05f,.42f) YS(1.0f,.77f) V r=S(0,-1.f,0);U(bx(S(0,-.24f,0),.70f,.026f,.30f)-.008f,WOODD);for(int s=-1;s<=1;s+=2){cabinet(v3(q.x-s*.48f,q.y+.92f,q.z),.20f,.62f,.27f,WOODD,1,3,T_DRAW);for(int e=-1;e<=1;e+=2)U(cap(q,v3(s*.62f,-.92f,e*.22f),v3(s*.62f,-1.f,e*.22f),.02f),WOODD);}U(mx(cylz(S(0,.36f,.20f),.42f,.030f),-cylz(S(0,.36f,.20f),.365f,.1f)),BRASS);U(cylz(S(0,.36f,.205f),.37f,.012f),MIRR);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*.40f,-.22f,.20f),v3(s*.46f,.36f,.20f),.018f),BRASS);
    {V l=S(-.52f,-.21f,.05f);U(cyl(sub(l,v3(0,.02f,0)),.07f,.018f),BRASS);U(cap(l,v3(0,.02f,0),v3(0,.24f,0),.012f),BRASS);if(!SHQ)U(frus(sub(l,v3(0,.33f,0)),.125f,.07f,.09f),SH0);}
    U(cyl(S(.18f,-.14f,-.02f),.035f,.06f)-.006f,PURPL);U(sph(S(.18f,-.05f,-.02f),.022f),BRASS);U(ell(S(.30f,-.15f,.06f),v3(.045f,.06f,.03f)),TEAL);U(cap(q,v3(.30f,-.10f,.06f),v3(.30f,-.03f,.06f),.012f),BRASS);U(RB(-.10f,-.17f,-.08f,.09f,.04f,.06f,.012f),CRIM);U(sph(S(.42f,-.15f,-.08f),.045f),YEL);U(cap(q,v3(.05f,-.20f,-.16f),v3(.24f,-.20f,-.12f),.014f),WHITE);(void)r; SY EN
  OB(-3.78f,.28f,12.72f,.32f,.34f,.30f) U(RB(0,.12f,0,.25f,.06f,.21f,.05f),PURPL);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap(q,v3(s*.18f,.08f,e*.14f),v3(s*.20f,-.28f,e*.16f),.018f),BRASS);{float a=atan2f(q.z,q.x);U(mx(mx(bx2(q.x,q.z,.24f,.20f)-.012f,ab(q.y-.03f)-.045f),-1e9f)+.004f*sinf(a*22),PURPL);}EN
  // 唱机：带喇叭的老唱机放在矮柜上，柜里插着唱片
  OB(-1.95f,.95f,13.52f,.52f,1.02f,.42f) YS(.95f,.80f) {V r=S(0,-.95f,0);U(mx(bx(S(0,-.55f,0),.42f,.40f,.27f)-.01f,-bx(S(0,-.52f,-.10f),.37f,.30f,.27f)),WOODD);float bw=.024f;int i=floorf(q.x/bw);if(ab(q.x)<.34f)UT(bx(v3(q.x-(i+.5f)*bw,q.y+.60f,q.z+.02f),bw*.42f,.21f,.17f),BOOK,(float)(i+70),(q.y+.6f)/.42f+.5f,T_BOOK);U(RB(0,-.03f,0,.30f,.085f,.24f,.015f),WOOD);U(cyl(S(0,.068f,0),.225f,.012f),BLACK);U(cyl(S(0,.083f,0),.08f,.004f),CRIM);U(cap(q,v3(.24f,.10f,.14f),v3(.06f,.11f,-.06f),.012f),BRASS);
     V h_=S(-.16f,.28f,.14f);U(cap2(q,v3(-.18f,.06f,.16f),v3(-.16f,.28f,.14f),.022f,.032f),BRASS);V a=nrm(v3(.30f,.62f,-.72f));float t=dot(h_,a);V g=sub(h_,mul(a,t));float rr=len(g),R=.035f+.34f*powf(cl(t/.62f,0,1),2.f);float an=atan2f(dot(g,nrm(v3(.92f,0,.38f))),g.y);R*=1+.04f*cosf(an*9)*cl(t/.62f,0,1);U(mx(ab(rr-R)-.012f,mx(-t,t-.62f))*.62f,BRASS);(void)r;} SY EN
  // —— 窗前：扶手椅、落地灯、毛线筐 ——
  OB(.25f,.55f,12.72f,.50f,.68f,.50f) armch(S(0,-.55f,0),PURPL,WOODD);UT(bx(rX(S(0,.32f,.20f),.18f),.24f,.10f,.05f)-.02f,PAPER,q.x,q.y,T_LACE);EN
  OB(1.22f,1.05f,13.05f,.32f,1.1f,.32f) flamp(S(0,-1.05f,0),1.58f,SH1,BRASS);EN
  OB(-.62f,.25f,12.45f,.30f,.36f,.30f) basket(S(0,-.25f,0),.20f,.24f,WICKER,0);U(sph(S(-.05f,.0f,-.03f),.10f),CRIM);U(sph(S(.09f,.01f,.04f),.085f),PURPL);U(sph(S(.02f,.06f,.07f),.075f),YEL);U(cap(q,v3(-.05f,.02f,-.02f),v3(.12f,.30f,.02f),.007f),STEEL);U(cap(q,v3(-.02f,.02f,-.02f),v3(-.16f,.28f,.0f),.007f),STEEL);EN
  // 小圆桌：茶具
  OB(1.62f,.42f,12.45f,.36f,.55f,.36f) YS(.42f,.80f) U(cyl(S(0,.20f,0),.27f,.018f)-.006f,WOODD);UT(mx(h2(q.x,q.z)-.285f+.01f*sinf(atan2f(q.z,q.x)*14),ab(q.y-.19f)-.040f)*.8f,PAPER,q.x*2,q.z*2,T_LACE);U(cap(q,v3(0,-.4f,0),v3(0,.2f,0),.026f),WOODD);U(cyl(S(0,-.40f,0),.17f,.018f),WOODD);kettle(S(-.06f,.225f,.05f),WHITE);for(int k=0;k<2;k++)mug(S(.12f-.24f*k,.225f,-.12f+.03f*k),k?PURPL:WHITE); SY EN
  // 屏风：搭着一件睡袍；衣柜在屏风后头
  OB(4.55f,1.0f,11.6f,.62f,1.05f,.70f) for(int k=0;k<3;k++){float a=(k&1)?.62f:-.62f;V r=rY(S(-.05f+.02f*k,0,-.52f+.50f*k),1.5708f+a);UT(bx(r,.29f,.94f,.014f)-.004f,k==1?PURPL:WALLP,r.x/.29f,r.y/.94f,T_CAB);U(mx(bx(r,.31f,.96f,.020f),-bx(r,.265f,.915f,.1f)),WOODD);}garment(rY(S(-.12f,.98f,-.50f),1.2f),4,CRIM,BRASS,1.2f);EN
  rugr(p,.35f,12.35f,2.0f,1.15f);
  slippers(v3(x-2.35f,y,z-12.35f),PURPL,WICKER);
  // 近处：吊着的蕨和一只猫窝
  OB(-4.05f,3.5f,9.4f,.62f,1.6f,.62f) fern(S(0,-.35f,0),2.2f,7,TERRA);EN
  OB(4.6f,.14f,9.5f,.45f,.24f,.40f) U(mx(ab(h2(q.x,q.z*1.15f)-.30f)-.06f,ab(q.y)-.10f)-.02f,WICKER);U(ell(S(0,.0f,0),v3(.27f,.07f,.23f)),CRIM);EN
  // 吊灯：三只灯泡的旧吊灯
  OB(-1.6f,4.0f,12.1f,.5f,.62f,.5f) U(cap(q,v3(0,.05f,0),v3(0,.62f,0),.012f),BRASS);U(sph(S(0,.0f,0),.06f),BRASS);for(int k=0;k<3;k++){float a=k*2.094f+.5f;V t=v3(cosf(a)*.34f,.02f,sinf(a)*.34f);U(cap(q,v3(0,-.02f,0),v3(cosf(a)*.2f,-.10f,sinf(a)*.2f),.012f),BRASS);U(cap(q,v3(cosf(a)*.2f,-.10f,sinf(a)*.2f),t,.012f),BRASS);if(!SHQ)U(sph(sub(q,add(t,v3(0,.08f,0))),.075f),SH3);}EN
}
int layer(int k){if(k!=1)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(.36f,.40f,.80f);TMIN=3;TMAX=20;STEPS=520;KSTEP=.82f;SHMAX=16;SHK=16;EPS=.0005f;
  win(v3(.35f,3.02f,RZ),1.0f,1.0f,0,1.5f);
  lamp(v3(-4.07f,.88f,13.50f),.95f,1.45f,0);soft(.10f,5);
  lamp(v3(1.22f,1.62f,12.98f),1.15f,1.75f,1);soft(.16f,4);
  lamp(v3(4.82f,2.06f,13.45f),.85f,1.40f,2);soft(.10f,5);
  lamp(v3(-1.6f,3.95f,11.9f),.85f,2.4f,3);soft(.16f,5);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){dst(p);int ti=TI;float a=TU,b=TV;if(kitskin(p,n,t,m,s))return;if(ti==T_BLANK){if(ab(a+.35f)<.35f&&ab(b)<.55f)*s*=1.5f;else if(a>.1f&&fr(b*2.2f)<.38f)*m=PAPER;}if(*m==MIRR){*s=.55f+.25f*fr((p.x*1.1f+p.y)*1.1f+.2f);}}

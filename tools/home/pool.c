// 弹子房：一张球台压着三盏灯，左边吧台，右边一台弹珠机，墙上球杆架和记分的黑板
#include "kit.h"
#define RW 6.6f
#define RZ 14.7f
#define HH 5.0f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
static float whole(float x,float y){float d=1e9f;for(int k=0;k<2;k++)d=mn(d,bx2(x-3.05f-k*.0f,y-3.25f,.62f-.3f,1.05f-.3f)-.3f);return d;}
// 弹珠机：本站自己画的一张台子，“锋面”
static void pinball(V q){for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap2(q,v3(s*.27f,0,e*.55f),v3(s*.27f,.70f,e*.52f),.018f,.026f),CHROME);V r=rX(S(0,.86f,0),.085f);U(mx(bx(r,.32f,.14f,.66f)-.012f,-bx(sub(r,v3(0,.13f,0)),.285f,.05f,.62f)),BLACK);UT(bx(sub(r,v3(0,.085f,0)),.285f,.008f,.62f),E2,r.x/.285f,r.z/.62f,T_PLAY);for(int s=-1;s<=1;s+=2){U(bx(sub(r,v3(s*.305f,.145f,0)),.018f,.012f,.66f),CHROME);UT(bx(sub(r,v3(s*.334f,-.02f,0)),.004f,.10f,.60f),CRIM,r.z,r.y,T_STAR+100);}U(cylx(sub(r,v3(0,-.01f,-.62f)),.0f,.0f),BLACK);U(cap(r,v3(.20f,.02f,-.68f),v3(.20f,.02f,-.75f),.018f),CHROME);
  U(RB(0,1.52f,.60f,.35f,.42f,.13f,.02f),BLACK);UT(bx(S(0,1.60f,.468f),.30f,.29f,.006f),E2,q.x/.30f,(q.y-1.60f)/.29f,T_PLAY);U(bx(S(0,1.23f,.468f),.30f,.055f,.006f),EDIM);U(bx(S(0,1.95f,.60f),.37f,.03f,.15f),CRIM);}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=-1;DADO=1.42f;DADOM=GREEN;
  shell(p,RW,RZ,HH,whole(x,y),BRICK,FLOORW,CONC);
  if(y>4.1f){float bz=repn(z-13.4f,2.4f,-3,0);U(bx2(bz,y-HH,.20f,.50f),CONCD);pipex(p,4.30f,14.35f,.060f,-RW,RW,GREEN);pipex(p,4.42f,14.52f,.030f,-RW,RW,CRIM);duct(p,4.52f,11.9f,.17f,STEEL);}else CELL(4.1f-y,.05f);
  skirting(p,RW,RZ,WOODD);sdoor(p,RW,-1,0,WOODD);
  if(z>RZ-.4f){AT(3.05f,3.25f,RZ+.26f) float r=bx2(q.x,q.y,.62f-.3f,1.05f-.3f)-.3f;U(mx(mx(r,-(r+.075f)),ab(q.z)-.07f),IRON);U(mx(ab(q.x)-.022f,mx(ab(q.z)-.04f,r)),IRON);U(mx(ab(q.y-.35f)-.022f,mx(ab(q.z)-.04f,r)),IRON);U(bx(S(0,-1.10f,-.30f),.74f,.045f,.24f)-.01f,CONCD);FI}
  // —— 球台 ——
  OB(.30f,.50f,12.95f,1.62f,.56f,.92f) YS(.50f,.70f) V r=S(0,-.5f,0);
    float o=bx2(r.x,r.z,1.52f,.82f);U(mx(mx(bx2(r.x,r.z,1.50f,.80f)-.02f,-bx2(r.x,r.z,1.34f,.64f)),ab(r.y-.83f)-.045f)-.008f,WOODD);UT(bx(v3(r.x,r.y-.775f,r.z),1.36f,.028f,.66f),FELT,r.x,r.z,T_FELT);U(mx(mx(bx2(r.x,r.z,1.345f,.645f),-bx2(r.x,r.z,1.295f,.595f)),ab(r.y-.83f)-.025f),FELT);U(bx(v3(r.x,r.y-.66f,r.z),1.40f,.09f,.70f),WOOD);U(bx(v3(r.x,r.y-.73f,r.z),1.43f,.014f,.73f),BRASS);
    for(int s=-1;s<=1;s+=2){for(int e=-1;e<=1;e++)U(cyl(v3(r.x-e*1.31f,r.y-.868f,r.z-s*.615f),.062f,.012f),BLACK);for(int e=-1;e<=1;e+=2){V l=sub(r,v3(e*1.18f,0,s*.52f));U(frus(sub(l,v3(0,.30f,0)),.060f,.095f,.28f),WOODD);U(sph(sub(l,v3(0,.36f,0)),.095f),WOOD);U(cyl(sub(l,v3(0,.03f,0)),.075f,.03f),WOODD);}}
    float kx=repn(r.x,.32f,-4,4);if(ab(r.z)>.66f)U(cyl(v3(kx,r.y-.874f,ab(r.z)-.74f),.010f,.006f),PAPER);(void)o; SY EN
  // 台子上头：一根铜杆，三只绿罩
  OB(.30f,2.28f,12.95f,1.25f,.42f,.34f) U(cylx(S(0,.12f,0),.020f,1.15f),BRASS);for(int k=-1;k<=1;k++){V r=S(k*.86f,-.06f,0);if(!SHQ){U(frus(sub(r,v3(0,.03f,0)),.27f,.07f,.10f),FELT);U(cyl(sub(r,v3(0,-.072f,0)),.225f,.010f),E0);U(cyl(sub(r,v3(0,-.066f,0)),.275f,.012f),BRASS);}}EN
  for(int k=-1;k<=1;k+=2)if(h2(x-.30f-k*.6f,z-12.95f)<.08f&&y>2.36f)U(h2(x-.30f-k*.6f,z-12.95f)-.012f,BRASS);
  // —— 吧台 ——
  OB(-4.35f,.62f,13.45f,1.55f,.72f,.42f) YS(.62f,.68f) U(RB(0,-.09f,0,1.40f,.50f,.24f,.01f),WOODD);float u=repn(q.x,.70f,-1,1)*1.f;u=q.x-.70f*ci(roundf(q.x/.70f),-1,1)*1.f;UT(bx(S(q.x-u,-.08f,-.245f),.30f,.36f,.012f)-.004f,WOOD,u/.30f,(q.y+.08f)/.36f,T_CAB);U(RB(0,.46f,-.02f,1.50f,.035f,.34f,.02f),WOOD);U(cylx(S(0,-.42f,-.34f),.020f,1.40f),BRASS);for(int k=-1;k<=1;k++)U(cap(q,v3(k*1.2f,-.42f,-.34f),v3(k*1.2f,-.42f,-.22f),.014f),BRASS);
    bottle(S(-.95f,.495f,.05f),.30f,GREEN,CRIM);bottle(S(-.80f,.495f,.12f),.26f,LEATHER,BLACK);for(int k=0;k<3;k++)U(mx(ab(h2(q.x-.05f-.11f*k,q.z-.06f)-.032f)-.006f,mx(.495f-q.y,q.y-.58f)),CHROME);U(cyl(S(.72f,.51f,-.05f),.11f,.012f),BRASS);U(cyl(S(1.12f,.56f,.05f),.055f,.065f),STEEL);{V r=S(.45f,.50f,.0f);U(RB(1.0f,.0f,0,.01f,.01f,.01f,.004f),BRASS);(void)r;} SY EN
  // 吧台后墙：酒架，底下一道暗灯
  OB(-4.45f,1.98f,RZ-.14f,1.42f,.86f,.2f) U(mx(bx(q,1.34f,.78f,.13f),-bx(S(0,0,-.03f),1.29f,.73f,.13f)),WOODD);for(int k=0;k<3;k++){U(bx(S(0,-.72f+.48f*k,0),1.30f,.016f,.12f),WOODD);float bw=.135f;int i=floorf(q.x/bw);float ux=q.x-(i+.5f)*bw;if(ab((i+.5f)*bw)<1.22f){float g=hs(i,k,4),h=.24f+.12f*g;int m=(int)(hs(i,k,9)*6);if(hs(i,k,12)>.12f)bottle(v3(ux,q.y+.704f-.48f*k,q.z-.01f),h,m==0?GREEN:m==1?LEATHER:m==2?TEAL:m==3?CRIM:m==4?YEL:GLASSD,m&1?BLACK:PAPER);}if(q.z>-.20f)CELL(bw*.5f-ab(ux),.02f);}U(bx(S(0,.755f,-.10f),1.26f,.010f,.02f),E1);EN
  for(int k=0;k<3;k++){OB(-5.35f+1.0f*k,.40f,12.78f,.24f,.46f,.24f) stool(S(0,-.40f,0),.46f,WOODD,CRIM);EN}
  // 收音机、唱机放在吧台里头的矮柜上
  // —— 球杆架、黑板 ——
  OB(.05f,1.72f,RZ-.07f,.55f,.95f,.12f) U(bx(S(0,-.66f,0),.48f,.05f,.06f),WOODD);U(bx(S(0,.62f,0),.48f,.045f,.05f),WOODD);for(int k=0;k<5;k++){float a=-.38f+.19f*k;if(k==3)continue;U(cap2(q,v3(a,-.62f,-.03f),v3(a,.82f,-.02f),.020f,.009f),k%2?WOOD:LEATHER);U(cap(q,v3(a,-.62f,-.03f),v3(a,-.28f,-.028f),.021f),BLACK);}U(sph(S(.34f,-.55f,-.05f),.030f),CRIM);U(sph(S(.27f,-.55f,-.05f),.030f),PAPER);EN
  OB(1.62f,2.12f,RZ-.04f,.86f,.62f,.10f) frame(q,.74f,.50f,WOODD,BLACK,T_BLANK);U(bx(S(0,-.56f,-.05f),.60f,.012f,.04f),WOODD);U(bx(S(.2f,-.54f,-.05f),.05f,.012f,.016f),PAPER);EN
  // —— 弹珠机 ——
  OB(4.95f,1.05f,13.55f,.62f,1.12f,.92f) SK(1.05f,.60f,.78f) RO(-.42f) q=v3(q.x,q.y+1.05f,q.z);pinball(q); SY EN
  // 飞镖盘挂在右墙上，上头一盏小灯；墙上两张镜框
  OB(RW-.06f,1.48f,12.35f,.14f,.34f,.34f) UT(cylx(q,.225f,.035f),WHITE,q.z/.225f,q.y/.225f,T_DART);U(mx(cylx(q,.26f,.025f),-cylx(q,.225f,.2f)),BLACK);EN
  OB(RW-.16f,2.04f,12.35f,.24f,.16f,.16f) U(cap(q,v3(.14f,.06f,0),v3(-.04f,.04f,0),.012f),BRASS);U(frus(S(-.06f,.02f,0),.10f,.04f,.05f),BRASS);U(cyl(S(-.06f,-.035f,0),.075f,.008f),E1);EN
  OB(-1.55f,2.9f,RZ-.02f,.42f,.52f,.08f) frame(q,.32f,.42f,BRASS,NAVY,T_STAR);EN
  // 长椅、小圆桌
  OB(2.95f,.45f,14.25f,1.05f,.55f,.40f) U(RB(0,-.05f,-.02f,.98f,.07f,.27f,.05f),LEATHER);U(RB(0,.27f,.22f,.98f,.20f,.055f,.05f),LEATHER);U(bx(S(0,-.18f,0),.92f,.05f,.22f),WOODD);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap(q,v3(s*.86f,-.2f,e*.18f),v3(s*.88f,-.45f,e*.20f),.022f),WOODD);float bu=rep(q.x,.33f);U(sph(v3(bu,q.y-.28f,q.z-.165f),.014f),BRASS);EN
  OB(-1.95f,.55f,13.75f,.36f,.62f,.36f) YS(.55f,.62f) U(cyl(S(0,.40f,0),.27f,.018f)-.006f,WOOD);U(cap(q,v3(0,-.5f,0),v3(0,.4f,0),.022f),BRASS);U(cyl(S(0,-.53f,0),.18f,.016f),BRASS);mug(S(.08f,.42f,-.05f),CREAM);U(cyl(S(-.09f,.435f,.04f),.055f,.014f),GLASSD);bottle(S(.0f,.42f,.12f),.24f,GREEN,BRASS); SY EN
  // 近处：一把高脚凳的背，一盆叶子
  OB(5.7f,.9f,9.3f,.8f,1.2f,.8f) plant(S(0,-.9f,0),1.7f,.22f,16,5,TERRA);EN
  OB(-4.6f,.45f,9.2f,.42f,.9f,.42f) q=rY(q,2.6f);chairw(S(0,-.45f,0),WOODD,CRIM);EN
  rugb(p,.30f,12.6f,2.35f,1.35f);
}
int layer(int k){if(k!=1)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(-.30f,.42f,.80f);TMIN=3;TMAX=20;STEPS=420;KSTEP=.86f;SHMAX=16;SHK=16;EPS=.0005f;
  win(v3(3.05f,3.25f,RZ),.55f,.95f,0,.80f);
  for(int k=-1;k<=1;k++){spot(v3(.30f+k*.86f,2.08f,12.95f),1.25f,1.45f,0,v3(0,-1,0),.95f,1.36f);soft(.16f,10);}lamp(v3(.3f,1.8f,12.7f),.16f,3.f,0);soft(.16f,9);
  lamp(v3(-4.45f,2.65f,14.36f),.42f,1.15f,1);soft(.10f,5);lamp(v3(-4.45f,1.9f,13.9f),.42f,1.6f,1);soft(.10f,6);spot(v3(RW-.24f,1.96f,12.35f),.75f,1.1f,1,v3(.35f,-1,0),.7f,1.25f);soft(.10f,9);
  lamp(v3(4.86f,1.28f,13.62f),.62f,1.35f,2);soft(.10f,6);lamp(v3(4.80f,1.02f,13.30f),.30f,1.2f,2);soft(.10f,6);
  lamp(v3(-4.45f,3.78f,14.40f),.72f,2.1f,3);soft(.10f,6);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){dst(p);int ti=TI;float a=TU,b=TV;if(kitskin(p,n,t,m,s)){
    if(ti==T_PLAY){ // 背板玻璃：一只气旋，几道闪电；台面：灯珠和弹射圈
      float r=h2(a,b),an=atan2f(b,a);if(p.y>1.25f){float sw=fr((an+7*powf(r,.6f))/TAU*2);*s=r<.16f?1.f:r<.86f?(sw<.42f?.86f:.30f+.2f*r):.22f;if(ab(a+.52f+.12f*sinf(b*8))<.045f&&b<.2f)*s=1.f;if(b>.70f&&ab(a)<.72f)*s=fr(a*5.5f)<.62f?1.f:.3f;if(sw>=.42f&&r<.86f)*m=EDIM;}
      else{*s=.30f+.25f*fr(b*3);if(h2(a,(b-.35f)*2)<.16f||h2(a+.45f,(b-.6f)*2)<.14f||h2(a-.45f,(b-.6f)*2)<.14f)*s=1.f;if(fr(a*4)<.16f&&fr(b*7)<.3f)*s=.95f;}}
    return;}
  if(ti==T_DART){float r=h2(a,b),an=atan2f(b,a);int k=(int)floorf(fr(an/TAU+.025f)*20);*s=mx(*s,.55f);if(r<.09f)*m=CRIM;else if(r<.17f)*m=FELT;else{int o=k&1;*m=o?BLACK:PAPER;if(ab(r-.55f)<.06f||ab(r-.93f)<.06f)*m=o?CRIM:FELT;}}
  if(ti==T_STAR+100){if(ab(fr(a*1.6f)-.5f)<.09f+.1f*b*4)*m=YEL;}}

// 小满和沈砚的屋子：窗下一张长桌两个人用。左边小满的床，墙上挂着耳机和磁带；右边沈砚的床，书架顶到天花板，窗边支着望远镜
#include "kit.h"
#define RW 5.7f
#define RZ 14.0f
#define HH 4.9f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
static float whole(float x,float y){return bx2(x,y-2.98f,1.35f-.18f,1.12f-.18f)-.18f;}
static void phones(V q,int m){U(mx(ab(h2(q.x,q.y)-.115f)-.014f,mx(ab(q.z)-.016f,-q.y-.01f)),STEEL);for(int s=-1;s<=1;s+=2){U(ell(S(s*.112f,-.055f,0),v3(.036f,.060f,.050f)),m);U(ell(S(s*.140f,-.055f,0),v3(.020f,.045f,.040f)),BLACK);}}
void map(V p){if(p.z>RZ+.56f)return;float x=p.x,y=p.y,z=p.z;SDR=1;DADO=1.18f;DADOM=PAINT;TRIMM=WOODD;
  shell(p,RW,RZ,HH,whole(x,y),PLAST,FLOORW,CONC);
  if(y>4.0f){float bz=repn(z-12.9f,2.4f,-3,0);U(bx2(bz,y-HH,.17f,.42f),CONCD);pipex(p,4.28f,13.78f,.050f,-RW,RW,CRIM);pipex(p,4.40f,13.62f,.032f,-RW,RW,STEEL);}else CELL(4.0f-y,.05f);
  skirting(p,RW,RZ,WOODD);sdoor(p,RW,1,0,WOODD);
  if(z>RZ-.5f){AT(0,2.98f,RZ+.24f) float r=bx2(q.x,q.y,1.35f-.18f,1.12f-.18f)-.18f;U(mx(mx(r,-(r+.075f)),ab(q.z)-.06f),WOOD);U(mx(ab(q.x)-.036f,mx(ab(q.z)-.05f,r)),WOOD);U(mx(ab(q.y-.42f)-.026f,mx(ab(q.z)-.04f,r)),WOOD);U(bx(S(0,-1.18f,-.34f),1.42f,.035f,.22f)-.01f,WOOD);FI
    AT(0,2.9f,RZ-.14f) for(int s=-1;s<=1;s+=2){V r=S(s*1.58f,-.10f,0);if(ab(r.x)<.5f)curtain(r,.20f,1.42f,s<0?NAVY:TEAL);}U(cylx(S(0,1.36f,0),.022f,1.85f),IRON);FI}
  // —— 窗下的长桌：左半边磁带机和歌本，右半边字帖和灯 ——
  OB(0,.55f,13.38f,1.55f,.75f,.46f) YS(.55f,.75f) V r=S(0,-.55f,0);U(bx(sub(r,v3(0,.75f,0)),1.45f,.024f,.36f)-.006f,WOOD);for(int s=-1;s<=1;s+=2)cabinet(sub(r,v3(s*1.14f,0,.02f)),.26f,.72f,.30f,WOODD,1,3,T_DRAW);U(bx(sub(r,v3(0,.62f,.28f)),.86f,.10f,.012f),WOODD);
    {V l=S(1.05f,.225f,.12f);anglep(l,-1,CRIM,E0);}
    // 磁带录音机、几盒带子、一副耳机
    U(RB(-.92f,.305f,.10f,.24f,.075f,.15f,.02f),STEEL);U(bx(S(-.92f,.325f,-.052f),.10f,.030f,.004f),GLASSD);for(int k=0;k<4;k++)U(bx(S(-1.08f+.045f*k,.262f,-.055f),.016f,.012f,.008f),k==0?CRIM:BLACK);UT(bx(S(-.76f,.325f,-.052f),.055f,.035f,.004f),IRON,q.x,q.y,T_LINES);for(int k=0;k<5;k++)U(bx(rY(S(-.52f+.02f*(k%2),.238f+.026f*k,.06f),.2f*(k-2)),.055f,.011f,.036f),k%3==0?CRIM:k%3==1?PAPER:TEAL);
    U(RB(-.42f,.250f,-.14f,.13f,.010f,.10f,.004f),PAPER);U(cap(q,v3(-.34f,.270f,-.18f),v3(-.24f,.270f,-.08f),.007f),CRIM);
    // 砚台、笔架、信纸、小闹钟
    U(RB(.42f,.245f,-.06f,.075f,.018f,.055f,.01f),BLACK);U(cyl(S(.62f,.29f,.12f),.045f,.065f),TERRA);for(int k=0;k<4;k++)U(cap(q,v3(.62f,.30f,.12f),v3(.60f+.04f*k,.50f+.02f*(k%2),.12f+.02f*(k-1)),.007f),k%2?WOOD:WOODD);UT(bx(rY(S(.72f,.234f,-.12f),-.12f),.15f,.005f,.19f),PAPER,(q.x-.72f)/.15f,(q.z+.12f)/.19f,T_PAGE);mug(S(.20f,.228f,.08f),TEAL);U(ell(S(.02f,.28f,.14f),v3(.07f,.075f,.05f)),YEL); SY EN
  for(int s=-1;s<=1;s+=2){OB(s*.62f,.5f,12.80f,.34f,.58f,.34f) q=rY(q,PI+s*.18f);chairw(S(0,-.5f,0),WOODD,s<0?NAVY:TEAL);EN}
  // —— 左边：小满 ——
  OB(-3.52f,.6f,13.22f,1.14f,.76f,.56f) q=v3(q.x,q.y+.6f,q.z);bed(q,1.02f,.46f,WOODD,NAVY,T_STRIPE,.55f);U(ell(sub(q,v3(-.38f,.62f,-.10f)),v3(.10f,.11f,.09f)),YEL);U(sph(sub(q,v3(-.40f,.76f,-.12f)),.075f),YEL);for(int e=-1;e<=1;e+=2)U(sph(sub(q,v3(-.40f+e*.055f,.83f,-.12f)),.026f),YEL);EN
  OB(-3.55f,2.34f,RZ-.03f,1.15f,.62f,.10f) frame(S(-.66f,.05f,0),.30f,.42f,WOODD,NAVY,T_STAR);frame(rZ(S(.02f,.16f,0),.03f),.22f,.30f,IRON,CRIM,T_SCROLL+100);frame(S(.66f,.02f,0),.34f,.24f,WOODD,PAPER,T_PHOTO);for(int k=0;k<5;k++)U(bx(rZ(S(-.12f+.14f*k,-.42f+.02f*(k%2),0),.2f*(hs(k,3,3)-.5f)),.055f,.075f,.004f),k%2?PAPER:YEL);EN
  // 一串小灯沿着墙弯下来
  if(z>RZ-.25f&&x<-1.75f&&y>2.6f&&y<3.9f){float u=(x+5.4f)/1.15f,yy=3.62f-.24f*(1-powf(2*fr(u)-1,2));if(x>-5.6f){U(h2(y-yy,z-RZ+.06f)-.010f,BLACK);float cx=.19f*roundf(x/.19f),v=(cx+5.4f)/1.15f,cy=3.62f-.24f*(1-powf(2*fr(v)-1,2));U(sph(sub(p,v3(cx,cy-.04f,RZ-.07f)),.028f),E1);}}
  OB(-2.12f,1.25f,13.72f,.30f,1.32f,.26f) shelf(S(0,-1.25f,0),.26f,1.62f,.18f,4,WOOD,31);phones(S(0,.60f,.02f),PAPER);U(cap(q,v3(0,.37f,.02f),v3(0,.70f,.02f),.012f),WOODD);U(RB(0,.385f,.02f,.07f,.014f,.06f,.008f),WOODD);EN
  // 吉他靠在床脚
  OB(-4.95f,.75f,12.55f,.36f,.85f,.34f) V g=rZ(rX(q,-.16f),.12f);U(mx(ell(sub(g,v3(0,-.42f,0)),v3(.20f,.22f,.4f)),ab(g.z)-.045f)-.004f,WOOD);U(mx(ell(sub(g,v3(0,-.14f,0)),v3(.155f,.17f,.4f)),ab(g.z)-.045f)-.004f,WOOD);U(cylz(sub(g,v3(0,-.24f,-.05f)),.055f,.006f),BLACK);U(bx(sub(g,v3(0,.28f,-.02f)),.024f,.36f,.018f),WOODD);U(bx(sub(g,v3(0,.70f,.0f)),.040f,.08f,.012f),WOODD);U(bx(sub(g,v3(0,-.46f,-.05f)),.06f,.012f,.008f),WOODD);EN
  // —— 右边：沈砚 ——
  OB(3.52f,.6f,13.22f,1.14f,.76f,.56f) q=v3(-q.x,q.y+.6f,q.z);bed(q,1.02f,.46f,WOODD,TEAL,T_CHECK,.10f);U(bx(rY(sub(q,v3(.30f,.555f,-.12f)),.3f),.10f,.016f,.075f),CRIM);EN
  OB(2.12f,1.72f,13.70f,.46f,1.80f,.28f) shelf(S(0,-1.72f,0),.42f,3.30f,.20f,8,WOODD,12);EN
  OB(3.55f,2.40f,RZ-.03f,.34f,.92f,.10f) UT(bx(S(0,0,.01f),.21f,.74f,.008f),PAPER,q.x/.21f,q.y/.74f,T_SCROLL);for(int s=-1;s<=1;s+=2)U(cylx(S(0,s*.76f,0),.020f,.25f),WOODD);U(cap(q,v3(-.2f,.78f,.01f),v3(0,.88f,.01f),.006f),ROPE);U(cap(q,v3(.2f,.78f,.01f),v3(0,.88f,.01f),.006f),ROPE);EN
  OB(4.62f,2.28f,RZ-.03f,.40f,.40f,.10f) frame(q,.28f,.28f,BRASS,NAVY,T_STAR);EN
  OB(4.92f,.52f,13.55f,.32f,.95f,.34f) YS(.52f,.86f) cabinet(S(0,-.52f,0),.24f,.60f,.22f,WOODD,1,2,T_DRAW);U(cyl(S(.02f,.10f,0),.065f,.018f),IRON);U(cap(q,v3(.02f,.10f,0),v3(.02f,.34f,0),.012f),IRON);if(!SHQ)U(frus(S(.02f,.42f,0),.125f,.075f,.09f),SH2);books(S(-.12f,.085f,-.08f),3,4); SY EN
  OB(2.10f,3.58f,13.62f,.55f,.14f,.16f) U(cap2(q,v3(-.40f,0,0),v3(.24f,0,0),.022f,.050f),CRIM);U(cap(q,v3(.22f,0,0),v3(.42f,0,0),.012f),WOODD);U(mx(ab(h2(q.x-.42f,q.y+.045f)-.045f)-.012f,mx(ab(q.z)-.013f,-q.x+.42f)),WOODD);EN
  OB(2.96f,2.42f,RZ-.02f,.32f,.38f,.06f) UT(bx(rZ(q,-.03f),.235f,.30f,.005f),PAPER,q.x/.235f,q.y/.30f,T_LINES+100);for(int s=-1;s<=1;s+=2)U(sph(S(s*.20f,.27f,-.01f),.016f),CRIM);EN
  // 望远镜，三脚架
  OB(1.28f,.85f,12.52f,.55f,.95f,.50f) for(int k=0;k<3;k++){float a=k*2.094f+.4f;U(cap2(q,v3(cosf(a)*.32f,-.85f,sinf(a)*.32f),v3(0,.12f,0),.016f,.024f),WOOD);}U(sph(S(0,.16f,0),.05f),BRASS);V a=v3(-.26f,.02f,-.22f),b=v3(.30f,.60f,.26f);U(cap2(q,a,b,.040f,.058f),CREAM);U(cap(q,v3(.22f,.52f,.19f),b,.068f),BRASS);U(cap(q,a,v3(-.32f,-.04f,-.27f),.028f),BLACK);EN
  // 地上：地毯，一只坐垫，两双拖鞋，几本摊开的书
  rugb(p,0,12.25f,2.2f,.82f);slippers(v3(x+2.75f,y,z-12.55f),NAVY,WICKER);slippers(v3(x-2.75f,y,z-12.55f),TEAL,WICKER);
  OB(-1.55f,.08f,12.10f,.30f,.14f,.26f) U(ell(q,v3(.25f,.075f,.21f)),PURPL);EN
  // 近处：衣架和一只皮箱
  OB(-4.7f,1.05f,9.4f,.50f,1.15f,.50f) U(cap(q,v3(0,-1.f,0),v3(0,.95f,0),.028f),WOODD);for(int k=0;k<4;k++){float a=k*1.57f+.4f;U(cap(q,v3(0,.72f,0),v3(cosf(a)*.24f,.88f,sinf(a)*.24f),.016f),WOODD);U(cap2(q,v3(0,-.85f,0),v3(cosf(a)*.30f,-1.03f,sinf(a)*.30f),.024f,.016f),WOODD);}garment(S(.20f,.80f,.02f),0,NAVY,CRIM,.92f);garment(S(-.22f,.80f,-.06f),3,CRIM,PAPER,1.1f);EN
  // 吊灯
  OB(0,3.98f,11.9f,.36f,.45f,.36f) pend(S(0,-.10f,0),.6f,.33f,CREAM,E3);EN if(h2(x,z-11.9f)<.05f&&y>4.3f)U(h2(x,z-11.9f)-.012f,BLACK);
}
int layer(int k){if(k!=1)return 0;YH=292;F=620;CAM=v3(0,3.435f,0);W=1060;H=640;X0=-530;Y0=0;SUN=v3(-.34f,.42f,.80f);TMIN=3;TMAX=20;STEPS=520;KSTEP=.82f;SHMAX=16;SHK=16;EPS=.0005f;
  win(v3(0,2.98f,RZ),1.25f,1.05f,0,1.25f);
  spot(v3(.93f,.94f,13.42f),1.35f,.95f,0,v3(-.35f,-1,-.25f),1.05f,1.5f);soft(.10f,8);lamp(v3(.75f,1.05f,13.2f),.18f,1.8f,0);soft(.16f,6);
  for(int k=0;k<4;k++){lamp(v3(-5.05f+.95f*k,3.36f,13.82f),.22f,1.1f,1);soft(.10f,5);}
  lamp(v3(4.94f,.86f,13.46f),1.0f,1.45f,2);soft(.10f,5);
  spot(v3(0,3.74f,11.9f),1.35f,2.6f,3,v3(0,-1,0),1.15f,1.50f);soft(.16f,8);
  return 1;}
void skin(V p,V n,float t,int*m,float*s){dst(p);int ti=TI;float a=TU,b=TV;if(kitskin(p,n,t,m,s))return;
  if(ti==T_LINES+100){float r=h2(a-.25f,(b-.2f)*1.1f)+.10f*sinf(a*4+b*3);if(ab(fr(r*4.2f)-.5f)<.10f){*m=NAVY;*s*=.8f;}if(h2(a-.25f,b-.2f)<.10f){*m=CRIM;}if(ab(a)>.92f||ab(b)>.94f)*s*=.86f;}
  if(ti==T_SCROLL+100){float r=h2(a,b+.2f);if(r<.42f)*m=YEL;else if(ab(fr(r*5)-.5f)<.14f&&r<1.f)*m=PAPER;if(b>.66f&&b<.84f&&ab(a)<.7f&&fr(a*6)<.6f)*m=PAPER;}}

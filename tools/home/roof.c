// 楼顶停机坪：矮墙和栏杆外头是现画的天和山；左边楼梯间，右边风向袋、通风帽、油桶。另外几层是直升机
#include "kit.h"
#define PX 2.6f
#define PZ_ 17.2f
#define PR 5.6f
static int ci(int v,int a,int b){return v<a?a:v>b?b:v;}
// —— 直升机：侧面，机头朝左。原点在地上、旋翼轴底下。长约十米，双开门 ——
static void heli(V p){float x=p.x,y=p.y,z=p.z;
  // 机身：前圆后收
  float d=ell(sub(p,v3(-1.35f,1.55f,0)),v3(1.75f,1.02f,1.0f));d=smin(d,RBX(p,.15f,1.62f,0,1.75f,.92f,.92f,.42f),.35f);d=smin(d,cap2(p,v3(1.6f,2.05f,0),v3(6.4f,2.38f,0),.55f,.17f),.45f);
  int m=y<1.18f?CREAM:GREEN;U(d,m);
  // 驾驶舱的玻璃，舷窗，滑门
  {float g=mx(d-.006f,-1.f);float u=x+2.15f;if(x<-.95f&&y>1.42f)U(mx(g,mx(1.46f-y,mx(x+1.02f,-1e9f)))-.0f,GLASSD);if(x<-.8f)U(mx(d-.022f,mn(ab(x+1.98f)-.030f,mn(ab(y-1.46f)-.03f,ab(x+1.02f)-.03f))),GREEN);
   for(int k=0;k<3;k++)U(mx(d-.010f,bx2(x+.25f-.72f*k,y-1.92f,.18f,.17f)-.07f),k==0?E1:E1);U(mx(d-.014f,mx(ab(bx2(x+.25f,y-1.55f,.46f,.72f)-.04f)-.012f,-1e9f)),IRON);U(mx(d-.016f,mx(ab(y-1.18f)-.035f,x-3.f)),CRIM);U(mx(d-.012f,mx(bx2(x-2.35f,y-2.0f,.16f,.30f),-1e9f)),CREAM);}
  // 发动机罩、排气、旋翼轴
  U(RBX(p,.35f,2.78f,0,1.25f,.30f,.48f,.18f),GREEN);U(cylx(sub(p,v3(1.55f,2.80f,-.30f)),.13f,.22f),IRON);U(cylx(sub(p,v3(-.95f,2.80f,-.28f)),.15f,.10f),BLACK);for(int k=0;k<4;k++)U(bx(sub(p,v3(.0f+.22f*k,2.78f,-.485f)),.07f,.12f,.01f),BLACK);U(cap(p,v3(.2f,3.0f,0),v3(.2f,3.46f,0),.07f),STEEL);U(cyl(sub(p,v3(.2f,3.42f,0)),.20f,.05f),IRON);
  // 尾翼、尾桨架、平尾
  U(mx(mx(ab(z)-.055f,-(y-2.2f)),mx(ab(x-6.55f-.42f*(y-2.2f)*.8f)-.34f,y-3.72f))-.02f,GREEN);U(mx(mx(ab(z)-.060f,ab(y-3.5f)-.09f),ab(x-7.05f)-.30f)-.01f,CRIM);U(bx(sub(p,v3(5.35f,2.42f,0)),.26f,.03f,.95f),GREEN);U(cylz(sub(p,v3(7.0f,3.36f,-.14f)),.09f,.10f),IRON);
  // 起落架：三只轮子
  for(int s=-1;s<=1;s+=2){U(cylz(sub(p,v3(.95f,.32f,s*.92f)),.32f,.10f)-.02f,BLACK);U(cylz(sub(p,v3(.95f,.32f,s*.92f)),.14f,.125f),STEEL);U(cap(p,v3(.95f,.34f,s*.85f),v3(.75f,1.05f,s*.62f),.055f),STEEL);U(cap(p,v3(.95f,.34f,s*.85f),v3(1.45f,1.0f,s*.60f),.045f),STEEL);}
  U(cylz(sub(p,v3(-2.05f,.24f,0)),.24f,.08f)-.02f,BLACK);U(cap(p,v3(-2.05f,.26f,0),v3(-1.95f,.80f,0),.05f),STEEL);
  // 舷梯、天线、灯
  U(cap(p,v3(-2.9f,1.1f,0),v3(-3.35f,.98f,0),.03f),IRON);U(sph(sub(p,v3(-2.55f,.72f,-.12f)),.13f),E0);U(sph(sub(p,v3(.2f,.55f,-.2f)),.07f),ERED);U(sph(sub(p,v3(6.75f,3.82f,0)),.06f),ERED);U(cap(p,v3(3.6f,2.6f,0),v3(6.4f,3.6f,0),.010f),IRON);
  if(L==3){U(mx(d-.03f,bx2(x+.25f,y-1.55f,.42f,.68f)),E1);for(int k=0;k<3;k++)U(bx(sub(p,v3(-.25f,.22f+.26f*k,-1.05f-.12f*(2-k))),.34f,.018f,.10f),STEEL);for(int s=-1;s<=1;s+=2)U(cap(p,v3(-.25f+s*.36f,.05f,-1.36f),v3(-.25f+s*.36f,.92f,-.98f),.02f),STEEL);}
}
void map(V p){float x=p.x,y=p.y,z=p.z;if(L>=2){heli(p);return;}
  U(mx(y,z-24.f),CONC);
  // 停机坪：抬高一点的圆台
  U(cyl(v3(x-PX,y-.02f,z-PZ_),PR,.09f)-.02f,CONCD);
  // 四周矮墙、栏杆
  U(mx(mx(24.f-z,z-24.45f),y-.62f),CONC);U(bx(v3(0,y-.66f,z-24.2f),60.f,.05f,.34f),CONCD);{float cx=x-1.6f*roundf(x/1.6f);U(mx(h2(cx,z-24.15f)-.026f,mx(.6f-y,y-1.62f)),STEEL);for(int k=0;k<2;k++)U(mx(h2(y-1.58f+.45f*k,z-24.15f)-.022f,-1.f),k?STEEL:CRIM);}
  // 坪边一圈灯
  {V q=v3(x-PX,y,z-PZ_);int k=pol(&q.x,&q.z,20);q=sub(q,v3(PR+.32f,0,0));U(cyl(sub(q,v3(0,.05f,0)),.11f,.05f),IRON);U(sph(sub(q,v3(0,.13f,0)),.085f),k&1?E0:E3);}
  // —— 左边楼梯间 ——
  OB(-7.0f,1.75f,15.2f,2.15f,1.95f,1.75f) U(bx(S(0,-.15f,0),1.9f,1.62f,1.55f)-.02f,CONC);U(bx(S(0,1.56f,-.08f),2.08f,.13f,1.70f)-.01f,CONCD);V r=S(1.05f,-1.75f,-1.55f);r=v3(q.x-.55f,q.y+1.75f,q.z+1.56f);U(mx(mx(bx2(r.x,r.y-1.08f,.60f,1.18f),-bx2(r.x,r.y-1.08f,.50f,1.08f)),ab(r.z)-.10f),IRON);UT(mx(bx2(r.x,r.y-1.08f,.50f,1.08f),ab(r.z-.02f)-.05f),DOORP,r.x/.5f,(r.y-1.08f)/1.08f,T_CAB);U(mx(ab(h2(r.x,r.y-1.6f)-.17f)-.024f,ab(r.z+.04f)-.03f),BRASS);U(mx(h2(r.x,r.y-1.6f)-.15f,ab(r.z+.035f)-.012f),E1);U(cap(r,v3(-.38f,1.0f,-.07f),v3(-.38f,1.18f,-.07f),.016f),BRASS);
    U(bx(sub(r,v3(0,2.52f,-.16f)),.16f,.045f,.15f),IRON);U(bx(sub(r,v3(0,2.46f,-.18f)),.12f,.020f,.10f),E1);U(RB(-1.05f,.25f,-1.60f,.42f,.26f,.03f,.01f),CRIM);vent(S(-1.0f,-.65f,-1.60f),.34f,.26f);pipey(q,1.98f,-1.2f,.05f,-1.75f,1.6f,STEEL);EN
  OB(-8.2f,4.6f,15.3f,.9f,2.2f,.9f) U(cap(q,v3(0,-1.6f,0),v3(0,2.1f,0),.035f),STEEL);for(int k=0;k<4;k++){float yy=.4f+.42f*k;U(cap(q,v3(-.55f+.08f*k,yy,0),v3(.55f-.08f*k,yy,0),.016f),STEEL);}U(sph(S(0,2.15f,0),.07f),ERED);for(int s=-1;s<=1;s+=2)U(cap(q,v3(0,1.f,0),v3(s*.8f,-1.5f,s*.5f),.008f),IRON);EN
  // —— 右边：风向袋的杆、通风帽、探照灯、油桶、消防推车 ——
  OB(11.4f,2.6f,19.5f,.7f,2.75f,.5f) U(cap(q,v3(0,-2.6f,0),v3(0,2.6f,0),.05f),CREAM);{float yy=rep(q.y,1.0f);U(mx(h2(q.x,q.z)-.055f,ab(yy)-.24f),CRIM);}U(sph(S(0,2.66f,0),.07f),ERED);EN
  for(int k=0;k<2;k++){OB(9.0f+1.7f*k,.75f,15.6f-1.2f*k,.62f,.95f,.62f) U(cyl(S(0,-.15f,0),.28f,.62f),STEEL);U(mx(ell(S(0,.48f,0),v3(.46f,.34f,.46f)),.46f-q.y-.05f),STEEL);U(cyl(S(0,.43f,0),.46f,.035f),STEEL);U(cyl(S(0,-.70f,0),.40f,.06f),CONCD);EN}
  OB(7.55f,1.6f,12.9f,.50f,1.75f,.50f) for(int k=0;k<3;k++)U(cap(q,v3(.40f*cosf(k*2.094f),-1.6f,.40f*sinf(k*2.094f)),v3(0,-.35f,0),.024f),IRON);U(cap(q,v3(0,-.5f,0),v3(0,1.15f,0),.030f),STEEL);V a=rY(S(0,1.35f,0),.75f);a=rX(a,-.55f);if(!SHQ){U(cylz(a,.24f,.17f)-.02f,GREEN);U(cylz(sub(a,v3(0,0,.17f)),.21f,.03f),E2);}EN
  for(int k=0;k<3;k++){OB(-3.5f-.72f*k+(k==2)*.36f,.48f+(k==2)*0,13.9f+(k==2)*.62f,.36f,.55f,.36f) U(cyl(S(0,-.02f,0),.29f,.44f)-.015f,k==1?CRIM:k==2?TEAL:YEL);for(int e=-1;e<=1;e++)U(tor(S(0,.30f*e,0),.305f,.018f),k==1?CRIM:k==2?TEAL:YEL);U(cyl(S(.12f,.45f,.0f),.04f,.02f),IRON);EN}
  // 近处的一截矮墙和栏杆
  OB(-6.2f,.6f,8.6f,3.2f,1.1f,.3f) U(bx(S(0,-.25f,0),3.0f,.36f,.17f),CONC);U(bx(S(0,.13f,0),3.05f,.045f,.23f),CONCD);float cx=repn(q.x,1.2f,-2,2);U(cap(v3(cx,q.y,q.z),v3(0,.1f,0),v3(0,.95f,0),.026f),STEEL);U(cylx(S(0,.95f,0),.026f,2.6f),CRIM);U(cylx(S(0,.55f,0),.020f,2.6f),STEEL);EN
}
int layer(int k){YH=292;F=620;STEPS=700;KSTEP=.82f;SHK=14;EPS=.0004f;
  if(k==1){CAM=v3(0,3.435f,0);W=1240;H=640;X0=-620;Y0=0;SUN=v3(-.42f,.40f,.72f);TMIN=5;TMAX=40;SHMAX=30;NW=0;
    lamp(v3(-6.45f,2.32f,13.2f),1.0f,1.9f,1);soft(.10f,8);spot(v3(7.55f,2.95f,12.9f),3.2f,5.6f,2,v3(-.70f,-.46f,.62f),.34f,.66f);soft(.10f,5);
    for(int i=0;i<10;i++){float a=i*TAU/10;lamp(v3(PX+cosf(a)*(PR+.3f),.30f,PZ_+sinf(a)*(PR+.3f)),.32f,.95f,i&1?0:3);soft(.12f,9);}return 1;}
  // 直升机：2 关着门 3 开着门。平行投影，一米三十六格（在十七米外就是这么大）
  if(k==2||k==3){ORTHO=1;F=36;YH=0;CAM=v3(0,0,-12);W=400;H=152;X0=-134;Y0=-148;SUN=v3(-.42f,.50f,.62f);TMAX=30;SHMAX=14;lamp(v3(-3.2f,.9f,-1.4f),.8f,1.4f,0);lamp(v3(-.25f,1.6f,-2.1f),.9f,1.2f,1);return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){dst(p);if(L>=2){if(*m==GREEN||*m==CREAM){float x=p.x,y=p.y;*s*=.90f+.12f*fb2(x*1.6f,y*1.6f,3,4);if(ab(rep(x,.62f))<.012f||ab(rep(y-.4f,.55f))<.012f)*s*=.80f;}if(*m==GLASSD)*s=.35f+.9f*cl((p.y-1.4f)*.7f+(p.x+2.8f)*.12f,0,1);if(*m>=48)*s=.9f;return;}
  if(kitskin(p,n,t,m,s)&&*m!=CONCD&&*m!=CONC)return;
  if(p.y<.14f&&n.y>.6f){float dx=p.x-PX,dz=p.z-PZ_,r=h2(dx,dz);if(r<PR){*s*=.92f+.14f*fb2(p.x*1.2f,p.z*1.2f,4,5);if(ab(r-PR+.42f)<.16f)*m=YEL;else if(ab(r-3.3f)<.13f)*m=PAPER;if(r<3.1f&&(ab(ab(dx)-1.05f)<.26f&&ab(dz)<1.75f||ab(dx)<1.05f&&ab(dz)<.24f))*m=PAPER;if((*m==PAPER||*m==YEL)&&vn2(p.x*7,p.z*7,3)>.66f)*m=CONCD;}
    else{float a=fr(p.x/2.4f),b=fr(p.z/2.4f);*s=mx(*s,0)*(.88f+.16f*fb2(p.x*.6f,p.z*.6f,4,7));if(a<.012f||b<.018f)*s*=.6f;if(ab(p.x+3.2f-(p.z-12)*.55f)<.09f&&p.z<16.4f&&p.z>12.f)*m=YEL;}}}

// 漫天的双翼飞机：清晨的云海上空
#include "rm.h"
enum{SKIN=1,WING,RED,DARK,WOOD,METAL,CLOUD,HULL,ROPE,GLASS,LAMP,BRASS,CANVAS,WHITE,PROP};
// 一架双翼机：机头朝 -x。翼展 9 米
static void plane(V p,int paint){float x=p.x,y=p.y,z=p.z;float R=x<-2.2f?.52f:mixf(.56f,.13f,sst(-1.2f,3.9f,x));float bd=mx(h2(y,z*1.06f)-R,mx(-2.75f-x,x-3.95f));bd=mn(bd,(h2(y,z)-.62f)*1.f>0?mx(h2(y,z)-.62f,mx(-2.95f-x,x+2.05f)):mx(h2(y,z)-.62f,mx(-2.95f-x,x+2.05f)));U(bd*.85f,x<-2.05f?METAL:SKIN);U(sph(sub(p,v3(-2.95f,0,0)),.24f),RED);
  U(mx(h2(x-.35f,z)-.34f,ab(y-.52f)-.12f),DARK);U(ell(sub(p,v3(.42f,.66f,0)),v3(.17f,.22f,.17f)),WOOD);
  for(int k=0;k<2;k++){float wy=k?1.18f+.018f*z*z*.4f:-.36f+.03f*z*z*.4f,wx=k?-1.35f:-.85f,hl=k?4.6f:4.2f;float c=.78f*(ab(z)>hl-.6f?sqrtf(mx(0,1-powf((ab(z)-hl+.6f)/.62f,2))):1);float w=mx(mx(ab(x-wx)-c,ab(y-wy)-.07f),ab(z)-hl);int st=paint==1&&ab(ab(z)-3.4f)<.55f;int cr=paint==2&&fr(z/2.1f)<.5f;U(w*.8f,st||cr?RED:WING);}
  for(int s=-1;s<=1;s+=2){for(int k=0;k<2;k++){float zz=s*(1.35f+k*1.75f);U(cap(p,v3(-1.75f,-.30f,zz),v3(-1.95f,1.24f,zz),.055f),WOOD);U(cap(p,v3(-.65f,-.30f,zz),v3(-.85f,1.24f,zz),.055f),WOOD);}U(cap(p,v3(-1.6f,.42f,s*.40f),v3(-1.7f,1.18f,s*.62f),.05f),WOOD);U(cap(p,v3(-1.5f,-.45f,s*.3f),v3(-1.7f,-1.18f,s*.85f),.06f),WOOD);U(cylz(sub(p,v3(-1.7f,-1.22f,s*.92f)),.38f,.09f),DARK);}
  U(cylz(sub(p,v3(-1.7f,-1.22f,0)),.05f,.95f),METAL);{float tz=mx(mx(ab(x-3.5f)-.55f+.12f*z*z,ab(y-.12f)-.05f),ab(z)-1.5f);U(tz*.8f,WING);float tv=mx(ell(sub(p,v3(3.75f,.55f,0)),v3(.62f,.72f,.20f)),ab(z)-.05f);U(tv,paint?RED:WING);}U(cap(p,v3(3.6f,-.1f,0),v3(3.95f,-.42f,0),.05f),WOOD);}
// 硬壳飞艇：侧影
static void ship(V p){float x=p.x/62,R=11*powf(mx(1e-3f,1-powf(ab(x),2.6f)),.62f);float a=h2(p.y,p.z);float an=atan2f(p.z,p.y),k=TAU/14;float rb=ab(an-k*roundf(an/k))*a;U(mx(a-R,ab(p.x)-62)*.6f,HULL);U(mx(mx(a-R-.25f,rb-.16f),ab(p.x)-60)*.6f,ROPE);
  for(int s=0;s<4;s++){float g=s*PI/2;V q=p;rot(&q.y,&q.z,g);float f=mx(mx(ab(q.z)-.35f,mx(38-q.x+q.y*.45f,q.x-57)),mx(-q.y,q.y-14.5f));U(f*.7f,s%2?HULL:RED);}
  U(bx(sub(p,v3(-26,-11.4f,0)),9,1.6f,1.7f)-.3f,WOOD);U(mx(ab(rep(p.x+26,2.4f))-.8f,mx(ab(p.y+11.1f)-.55f,mx(ab(p.z)-2.05f,ab(p.x+26)-8))),LAMP);for(int s=-1;s<=1;s++){U(ell(sub(p,v3(4+s*17,-9.6f,s?-7.5f:-3)),v3(2.6f,1.15f,1.15f)),METAL);}
  U(cap(p,v3(-34,-9.6f,0),v3(30,-10.8f,0),.22f),ROPE);}
static float top(float x,float z,float a){ // 云顶：一团一团鼓起来
  float r=0,k=1,n=0;x*=a;z*=a;for(int i=0;i<5;i++){float q=1-ab(vn2(x,z,30+i*9)*2-1);q=sqrtf(mx(q,0));r+=(i<2?vn2(x,z,30+i*9)*1.2f:q*.8f)*k;n+=k;k*=.52f;float u=x*1.7f-z*1.1f;z=x*1.1f+z*1.7f;x=u+5.3f;}return r/n;}
static float puff(V p,V c,float r,int s){V q=sub(p,c);float d=len(v3(q.x,q.y*1.15f,q.z))-r;if(d>r*.8f)return d;for(int i=0;i<7;i++){float a=hs(i,s,1)*TAU,e=hs(i,s,2);V o=v3(cosf(a)*r*.75f,(e-.25f)*r*.9f,sinf(a)*r*.6f);d=smin(d,len(sub(q,o))-r*(.42f+.3f*hs(i,s,3)),r*.12f);}float f=0,k=1,w=3.2f/r;V v=q;for(int i=0;i<4;i++){f+=k*sqrtf(1-ab(vn3(mul(v,w),s+i)*2-1)+1e-3f);k*=.5f;w*=2.1f;}return d-(f-1.0f)*r*.16f;}
void map(V p){
  if(L==1){float h=(top(p.x,p.z,.0032f)-.55f)*150;U((p.y-h)*.55f,CLOUD);return;}
  if(L==2){float h=(top(p.x+900,p.z,.0060f)-.55f)*78-22;U((p.y-h)*.55f,CLOUD);static const float C[6][5]={{-250,40,330,58,1},{-330,20,350,50,2},{205,66,360,66,3},{262,28,340,54,4},{330,10,330,46,5},{-150,-6,300,34,6}};for(int i=0;i<6;i++)U(puff(p,v3(C[i][0],C[i][1],C[i][2]),C[i][3],(int)C[i][4])*.7f,CLOUD);return;}
  if(L==9){ // 飞艇顶上的瞭望台：木甲板、绳网栏杆、铜话筒、探照灯
    float cz=p.z-(PZ-6);U(bx(sub(p,v3(0,-.35f,PZ-6)),60,.35f,8.5f),WOOD);{float r=9.5f;float y=p.y+r+.55f;U(mx(h2(y,(p.z-PZ+1)*.62f)-r-.5f,-(p.z-PZ-2.2f))*.6f,HULL);}
    float z=p.z-PZ-2.15f;{float x=rep(p.x,2.3f);U(cap(v3(x,p.y,z),v3(0,0,0),v3(0,1.18f,0),.05f),METAL);U(sph(v3(x,p.y-1.22f,z),.085f),BRASS);for(int k=1;k<4;k++){float sg=.045f*(1-powf(x/1.15f,2));U(h2(p.y-k*.37f+sg,z)-.024f,ROPE);}}
    for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*8.2f,0,PZ+1.3f));if(len(sub(q,v3(0,1.1f,0)))>1.9f)U(len(sub(q,v3(0,1.1f,0)))-1.7f,METAL);else{U(cyl(sub(q,v3(0,.45f,0)),.10f,.45f),METAL);U(cyl(sub(q,v3(0,.05f,0)),.36f,.05f),METAL);for(int e=-1;e<=1;e+=2)U(cap(q,v3(e*.52f,.95f,0),v3(e*.52f,1.55f,0),.05f),METAL);U(cap(q,v3(-.52f,.95f,0),v3(.52f,.95f,0),.05f),METAL);V l=sub(q,v3(0,1.5f,0));l=rY(l,s*.5f);l=rX(l,-.35f);U(mx(ab(h2(l.x,l.y)-.44f)-.04f,ab(l.z)-.34f),METAL);U(mx(h2(l.x,l.y)-.42f,ab(l.z-.2f)-.03f),METAL);U(mx(h2(l.x,l.y)-.41f,ab(l.z-.30f)-.02f),GLASS);U(torz(sub(l,v3(0,0,.34f)),.44f,.045f),BRASS);}}
    {V q=sub(p,v3(-5.3f,0,PZ+1.7f));U(cap(q,v3(0,0,0),v3(0,1.05f,0),.05f),BRASS);U(cap2(q,v3(0,1.05f,0),v3(.10f,1.28f,-.22f),.05f,.17f),BRASS);}
    {V q=sub(p,v3(5.2f,0,PZ+1.4f));U(cap(q,v3(0,0,0),v3(0,1.0f,0),.07f),WOOD);U(cyl(sub(q,v3(0,1.08f,0)),.26f,.10f),BRASS);U(cyl(sub(q,v3(0,1.17f,0)),.22f,.02f),GLASS);}
    for(int s=-1;s<=1;s+=2)for(int k=0;k<3;k++){float X=s*(12.6f+k*2.0f);U(cap(p,v3(X,0,PZ+1.9f),v3(X+s*3.2f,8,PZ+3.5f),.03f),ROPE);}
    {V q=sub(p,v3(12.4f,0,PZ+.6f));for(int k=0;k<3;k++)U(cylx(sub(q,v3(k%2*.25f,.32f+(k==2?.58f:0),k==2?0:(k-.5f)*.72f)),.33f,.9f),CANVAS);}
    return;}
  // 动作图：11.. 双翼机，31 飞艇
  if(L>=31){ship(p);return;}
  int i=L-11;static const float A[10][4]={{PI/2,0,0,0},{1.2f,.12f,.05f,1},{.9f,-.10f,.06f,2},{.55f,.30f,.04f,0},{.2f,0,.05f,1},{-.5f,-.35f,.06f,2},{2.2f,.42f,.10f,0},{2.75f,.10f,.06f,1},{PI/2,.55f,.16f,2},{1.75f,-.5f,-.10f,1}};
  V q=rX(p,-A[i][2]);q=rY(q,A[i][0]-PI/2);q=rX(q,A[i][1]);plane(q,(int)A[i][3]);}
int layer(int k){YH=300;F=620;SUN=v3(.62f,.20f,.55f);AMB=.42f;KEY=.62f;BOU=.16f;
  if(k==1){W=1240;H=250;X0=-620;Y0=270;CAM=v3(0,150,0);TMAX=9000;AOR=26;SHMAX=700;SHK=5;STEPS=300;EPS=.0012f;return 1;}
  if(k==2){W=1500;H=420;X0=-750;Y0=130;CAM=v3(0,72,0);TMAX=900;AOR=12;SHMAX=240;SHK=4;STEPS=300;EPS=.001f;return 1;}
  if(k==9){STAGE AMB=.46f;KEY=.62f;W=1700;H=640;X0=-850;Y0=0;STEPS=260;KSTEP=.8f;return 1;}
  if(k>=11&&k<=20){ORTHO=1;F=9.2f;W=100;H=64;X0=-50;Y0=-32;YH=0;CAM=v3(0,0,-20);TMAX=60;AOR=.8f;SHMAX=9;SHK=14;SUN=v3(.55f,.62f,-.45f);AMB=.36f;return 1;}
  if(k==31){ORTHO=1;F=2.7f;W=352;H=100;X0=-176;Y0=-52;YH=0;CAM=v3(0,0,-60);TMAX=160;AOR=4;SHMAX=40;SUN=v3(.62f,.35f,-.35f);AMB=.34f;return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(*m==CLOUD){float w=dot(n,SUN);float b=cl(.5f+.5f*w,0,1);*s=.16f+.30f*cl(n.y*.5f+.5f,0,1)+*s*.46f+.20f*b*b;return;}
  if(*m==HULL&&L==31)*s*=.93f+.07f*(ab(rep(p.x,8))<.5f?-2:1);
  if(L==9){if(*m==WOOD){float a=fr(p.x/.52f);*s*=.84f+.22f*hs((int)floorf(p.x/.52f),(int)floorf(p.z/3.1f+hs((int)floorf(p.x/.52f),1,1)),3)+.08f*vn2(p.x*7,p.z*.8f,2);if(a<.06f)*s*=.5f;}if(*m==HULL){float a=fr(p.x/3.2f);if(a<.03f)*s*=.6f;*s*=.92f+.1f*vn2(p.x,p.z,3);}if(*m==CANVAS)*s*=.9f+.15f*vn2(p.x*6,p.y*6,3);}}

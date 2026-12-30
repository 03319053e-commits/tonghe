// 无畏舰林立的海面
#include "rm.h"
enum{HULL=1,DECK,GUN,DARK,FUN,MAST,LAMP,RED,BRASS,CANVAS,GLASS,WOOD,STEEL,PORT,WHITE};
// 双联炮塔：a 朝向（0 朝舰首 +x）
static void turret(V p,float a){p=rY(p,-a);if(len(p)>24){U(len(p)-20,GUN);return;}float d=mx(bx(sub(p,v3(-.6f,1.5f,0)),4.6f,1.5f,3.9f),-(-p.x*.55f-p.y*.8f+6.2f)*0-9);d=smax(d,(p.x*.5f+p.y*.86f-3.6f),.2f);U(d-.15f,GUN);U(cyl(sub(p,v3(-.4f,-1.2f,0)),4.4f,1.6f),GUN);for(int s=-1;s<=1;s+=2)U(cap2(p,v3(3,1.7f,s*1.5f),v3(17,2.9f,s*1.5f),.62f,.40f),GUN);U(bx(sub(p,v3(-2.2f,3.3f,0)),1.1f,.5f,4.4f),GUN);}
static void tripod(V p,float h){for(int k=0;k<3;k++){float a=k*TAU/3;U(cap2(p,v3(cosf(a)*4.6f,0,sinf(a)*4.6f),v3(0,h*.80f,0),.62f,.42f),MAST);}U(cap2(p,v3(0,0,0),v3(0,h*1.42f,0),.75f,.20f),MAST);U(cyl(sub(p,v3(0,h*.82f,0)),3.1f,1.3f),MAST);U(cyl(sub(p,v3(0,h*.82f+1.9f,0)),3.4f,.25f),DECK);U(cyl(sub(p,v3(0,h*.55f,0)),2.2f,.5f),MAST);U(cap(p,v3(0,h*1.18f,-7),v3(0,h*1.18f,7),.24f),MAST);U(cap(p,v3(0,h*1.02f,-4.5f),v3(0,h*1.02f,4.5f),.2f),MAST);}
// 一艘无畏舰：长 170 米，舰首 +x，水线 y=0
static void ship(V p){float x=p.x,y=p.y,z=p.z;if(y>62||ab(z)>32){U(mx(y-58,ab(z)-28)+2,MAST);}
  float u=cl((x+85)/170,0,1);float bw=13.4f*powf(cl(1-powf(ab(u-.46f)/.56f,2.7f),0,1),.62f);float fl=1+.13f*sst(0,9,y)*sst(.55f,1,u);float dk=8.2f+2.6f*sst(.55f,1,u)+.4f*sst(.2f,0,u);float hd=mx(ab(z)-bw*fl*(.84f+.16f*sst(-3,5,y)),mx(y-dk,mx(x-85-y*.30f,-85-x)));U(hd*.72f,HULL);U(mx(mx(ab(z)-bw*fl-.45f,ab(y-dk+.6f)-.4f),mx(x-84,-84-x))*.7f,HULL);U(mx(mx(ab(z)-bw*fl-.5f,ab(y-2.6f)-1.5f),ab(x+4)-56)*.7f,HULL); // 防雷凸
  float Y=y-dk;turret(v3(x-52,Y-1.4f,z),0);turret(v3(x-37,Y-5.4f,z),0);U(cyl(v3(x-37,Y-1.6f,z),4.9f,2.6f),GUN);turret(v3(x+30,Y-4.6f,z),PI);U(cyl(v3(x+30,Y-1.2f,z),4.9f,2.4f),GUN);turret(v3(x+46,Y-1.0f,z),PI);
  // 舰桥、上层建筑、烟囱、前后三脚桅
  U(bx(v3(x-16,Y-2.6f,z),13,2.6f,8.2f),HULL);U(bx(v3(x-20,Y-7.2f,z),6.4f,2.2f,6.2f),HULL);U(bx(v3(x-22,Y-11.4f,z),4.4f,2.1f,5.2f),HULL);U(bx(v3(x-23,Y-13.9f,z),5.2f,.35f,7.6f),DECK);U(bx(v3(x+8,Y-2.2f,z),12,2.2f,7.4f),HULL);
  static const float FU[2]={2,-12};for(int k=0;k<2;k++){V q=v3(x-FU[k],Y-13,z);float R=2.9f;float a=h2(q.x*.82f,q.z)-R;U(mx(mx(a,-a-.5f),ab(q.y)-10)*.8f,FUN);U(mx(mx(a-.35f,-a-.8f),ab(q.y-8.6f)-.6f)*.8f,DARK);U(mx(a+.5f,ab(q.y+.6f)-9.4f),DARK);}
  tripod(v3(x-17,Y-4,z),25);tripod(v3(x+17,Y-1,z),21);for(int s=-1;s<=1;s+=2)for(int k=0;k<5;k++){float X=x-22+k*10;U(cap2(v3(X,Y+2.2f,z),v3(0,0,s*(bw-1.4f)),v3(3.6f,.4f,s*(bw+2.2f)),.42f,.26f),GUN);U(bx(v3(X,Y+2.2f,z-s*(bw-.4f)),1.9f,1.3f,.9f),HULL);}
  for(int s=-1;s<=1;s+=2)for(int k=0;k<3;k++)U(ell(v3(x+4-k*9+2,Y-5.2f,z-s*9.4f),v3(3.6f,.8f,1.1f)),CANVAS);
  U(cap(p,v3(84,dk,0),v3(86,dk+6,0),.16f),MAST);U(cap(p,v3(-84,dk,0),v3(-87,dk+7,0),.16f),MAST);U(bx(v3(x+90.5f,Y-5.6f,z),3.4f,1.6f,.12f),RED);
  U(cylz(v3(x-24,Y-14.9f,z+5.8f),.95f,.6f),LAMP);U(cylz(v3(x+14,Y-9,z+4),.9f,.6f),LAMP);}
void map(V p){
  if(L>=11&&L<=16){static const float A[6]={.0f,.42f,.95f,-.38f,2.55f,1.50f};ship(rY(p,A[L-11]));return;}
  // 前景：自己这艘的舰桥翼：钢板、帆布围栏、车钟、磁罗经、信号灯
  U(bx(sub(p,v3(0,-1,PZ-6)),60,1,8.4f),DECK);float z=p.z-PZ-2.1f;{float x=rep(p.x,1.9f);U(cap(v3(x,p.y,z),v3(0,0,0),v3(0,1.16f,0),.04f),STEEL);for(int k=1;k<=2;k++)U(h2(p.y-k*.56f,z)-.030f,STEEL);float bil=.035f*sinf(p.x*3.3f+p.y*2);U(mx(mx(ab(z+.05f+bil)-.02f,ab(p.y-.60f)-.44f),0)*.7f,CANVAS);}
  {V q=sub(p,v3(-5.6f,0,PZ+1.1f));U(cap2(q,v3(0,0,0),v3(0,.95f,0),.17f,.10f),BRASS);U(cyl(sub(q,v3(0,.05f,0)),.27f,.05f),BRASS);V d=sub(q,v3(0,1.27f,0));U(cylx(d,.34f,.10f)>0?mx(h2(d.y,d.x)-.35f,ab(d.z)-.13f):mx(h2(d.y,d.x)-.35f,ab(d.z)-.13f),BRASS);U(mx(h2(d.x,d.y)-.30f,ab(d.z+.13f)-.02f),WHITE);V h=d;h=rZ(h,.7f);U(cap(h,v3(0,0,-.19f),v3(0,.50f,-.19f),.028f),BRASS);U(sph(sub(h,v3(0,.54f,-.19f)),.055f),RED);}
  {V q=sub(p,v3(5.4f,0,PZ+1.2f));float y=q.y,r=h2(q.x,q.z);int k=0;V e=q;pol(&e.x,&e.z,8);U(mx(e.x-(.24f+.07f*sst(.9f,1.1f,y)+.05f*sst(.12f,0,y)),mx(-y,y-1.12f)),WOOD);U(mx(sph(sub(q,v3(0,1.14f,0)),.27f),-(y-1.12f)),BRASS);U(mx(ab(sph(sub(q,v3(0,1.16f,0)),.20f)),-(q.z+.12f)-.0f)-.0f<0?1e3f:1e3f,GLASS);for(int s=-1;s<=1;s+=2)U(sph(sub(q,v3(s*.42f,1.08f,0)),.12f),s<0?RED:LAMP);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*.24f,1.06f,0),v3(s*.40f,1.08f,0),.03f),BRASS);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*10.4f,0,PZ+1.2f));U(cap(q,v3(0,0,0),v3(0,1.15f,0),.07f),STEEL);for(int e=-1;e<=1;e+=2)U(cap(q,v3(e*.42f,1.1f,0),v3(e*.42f,1.62f,0),.04f),STEEL);U(cap(q,v3(-.42f,1.12f,0),v3(.42f,1.12f,0),.04f),STEEL);V l=sub(q,v3(0,1.58f,0));l=rY(l,s*.55f);U(mx(ab(h2(l.x,l.y)-.36f)-.03f,ab(l.z)-.27f),STEEL);U(mx(h2(l.x,l.y)-.35f,ab(l.z-.20f)-.02f),LAMP);U(mx(h2(l.x,l.y)-.35f,ab(l.z+.25f)-.03f),STEEL);for(int k=-3;k<=3;k++)U(mx(bx(sub(l,v3(0,k*.10f,.29f)),.34f,.008f,.05f),h2(l.x,l.y)-.36f),STEEL);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*15.2f,0,PZ+.8f));U(bx(sub(q,v3(0,3,0)),1.9f,4.6f,1.3f)-.05f,HULL);for(int k=0;k<2;k++)U(mx(h2(ab(q.x)-.75f,q.y-1.6f-k*1.6f)-.27f,ab(q.z+1.36f)-.05f),PORT);}
  for(int k=0;k<4;k++){U(cap2(p,v3(-8.1f+k*.42f,0,PZ+1.5f),v3(-8.1f+k*.42f,1.02f,PZ+1.5f),.055f,.055f),BRASS);U(cap2(p,v3(-8.1f+k*.42f,1.02f,PZ+1.5f),v3(-8.1f+k*.42f,1.17f,PZ+1.32f),.055f,.13f),BRASS);}}
int layer(int k){YH=292;F=620;SUN=v3(-.60f,.40f,-.42f);AMB=.50f;KEY=.62f;BOU=.16f;
  static const float S[6][3]={{470,178,2.62f},{246,100,1.42f},{170,92,1.28f},{132,54,.74f},{78,34,.44f},{46,22,.27f}};
  if(k>=11&&k<=16){int i=k-11;W=S[i][0];H=S[i][1];F=S[i][2];X0=-W/2;Y0=-H+(int)(1.2f*F);YH=0;ORTHO=1;CAM=v3(0,0,-160);TMAX=420;AOR=3;SHMAX=60;SHK=10;STEPS=400;KSTEP=.8f;EPS=.0004f;return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=260;KSTEP=.8f;AMB=.62f;KEY=.60f;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L>=11&&L<=16){static const float A[6]={.0f,.42f,.95f,-.38f,2.55f,1.50f};V q=rY(p,A[L-11]);float px=1/F;if(*m==HULL&&ab(n.y)<.5f){float u=q.x;if(q.y>3.4f&&q.y<7.6f&&ab(u)<74&&ab(rep(u,4.4f))<mx(.45f,px*.6f)&&ab(rep(q.y-5.2f,2.6f))<mx(.42f,px*.6f)){*m=PORT;*s=hs((int)roundf(u/4.4f),(int)roundf(q.y/2.6f),3)>.42f?.9f:.1f;}else if(q.y>10&&ab(rep(u,2.6f))<mx(.6f,px*.6f)&&ab(rep(q.y,4.2f))<mx(.5f,px*.6f)){*m=PORT;*s=.8f;}*s*=.86f+.2f*fb2(u*.12f,q.y*.5f,3,4);if(q.y<1.3f)*s*=.55f;}return;}
  if(*m==DECK){float a=fr(p.x/2.6f),b=fr(p.z/1.9f);*s*=.90f+.12f*fb2(p.x*2,p.z*2,3,4);if(a<.012f||b<.016f)*s*=.55f;float x=ab(rep(p.x,2.6f)),zz=rep(p.z,.21f);if(ab(x-.09f)<.025f&&ab(zz)<.028f)*s*=1.35f;}
  if(*m==WHITE){V d=sub(p,v3(-5.6f,1.27f,0));float a=atan2f(d.y,d.x),r=h2(d.x,d.y);if(r>.24f&&fr(a/TAU*12)<.12f||r<.03f||ab(r-.20f)<.012f)*s*=.25f;}
  if(*m==CANVAS&&L==9)*s*=.82f+.25f*vn2(p.x*4,p.y*5,3)-.12f*(ab(rep(p.x,1.9f))<.05f);if(*m==WOOD)*s*=.8f+.3f*vn2(p.x*30,p.y*3,3);}

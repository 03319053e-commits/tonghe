// 骑着巨象的古代文明：象背上驮着一座庙
#include "rm.h"
enum{HIDE=1,HIDE2,TUSK,CLOTH,GOLD,STONE,ROOF,LAMP,WOOD,LEAF,GRASS,WATER,DARK,ROPE,EYE,FLAG};
static float PH=0; // 步子走到哪儿，0..1
// 一条腿：hx,hz 胯的位置，o 相位；fr=1 前腿
static float leg(V p,float hx,float hz,float o,int front){float t=fr(PH+o),fx,ly=0;if(t<.68f)fx=mixf(-.46f,.46f,t/.68f);else{float u=(t-.68f)/.32f;fx=mixf(.46f,-.46f,u*u*(3-2*u));ly=.24f*sinf(u*PI);} // x 朝后为正，着地时往后
  V H=v3(hx,1.72f,hz),A=v3(hx+fx,.20f+ly,hz);V K=mul(add(H,A),.5f);K.x+=(front?-.10f:.09f)-(ly>0?.16f*ly/.24f:0)*(front?1:-.4f);K.y+=.06f;float d=cap2(p,H,K,front?.31f:.36f,.235f);d=smin(d,cap2(p,K,A,.235f,.205f),.09f);V f=sub(p,v3(A.x-.03f,A.y-.08f,A.z));d=smin(d,cyl(f,.235f,.11f)-.02f,.06f);return d;}
static void beast(V p,int deco){ // 头朝 -x，肩高约 3
  float bob=.035f*sinf(PH*TAU*2);V q=p;q.y-=bob;
  float d=ell(sub(q,v3(.05f,2.12f,0)),v3(1.42f,.90f,.80f));d=smin(d,ell(sub(q,v3(-.86f,2.20f,0)),v3(.72f,.90f,.66f)),.25f);d=smin(d,ell(sub(q,v3(1.02f,1.98f,0)),v3(.66f,.82f,.66f)),.25f);
  float hs_=.05f*sinf(PH*TAU*2+.8f);V h=sub(q,v3(-1.86f,2.46f+hs_,0));d=smin(d,ell(h,v3(.52f,.60f,.47f)),.22f);for(int s=-1;s<=1;s+=2)d=smin(d,sph(sub(h,v3(-.02f,.42f,s*.20f)),.27f),.12f);
  // 象鼻：一节一节往下，末端卷一点，左右甩
  {float sw=.22f*sinf(PH*TAU),pz=0;V a=add(v3(-1.86f,2.46f+hs_,0),v3(-.40f,-.12f,0));static const float T[8][3]={{-.24f,-.30f,.235f},{-.16f,-.34f,.205f},{-.07f,-.34f,.175f},{.00f,-.32f,.150f},{.03f,-.30f,.130f},{-.05f,-.22f,.112f},{-.15f,-.10f,.095f},{-.15f,.06f,.080f}};float r=.29f;for(int i=0;i<8;i++){V b=add(a,v3(T[i][0]+sw*.10f*i*.3f,T[i][1],sw*.12f*i*.6f));d=smin(d,cap2(q,a,b,r,T[i][2]),.05f);a=b;r=T[i][2];}}
  d=mn(d,1e8f);U(d-.012f*sinf(q.x*26)*sst(-2.3f,-2.6f,q.x),HIDE);
  for(int s=-1;s<=1;s+=2){U(leg(q,-.80f,s*.40f,s>0?.25f:.75f,1),HIDE);U(leg(q,1.02f,s*.40f,s>0?0:.5f,0),HIDE);
    // 耳朵：一片，慢慢扇
    {V e=sub(q,v3(-1.60f,2.58f+hs_,s*.44f));float fa=.35f+.22f*sinf(PH*TAU+s*.5f);e.z*=s;rot(&e.x,&e.z,-fa);float w=len(v3((e.x-.32f)/.46f,(e.y+.10f)/.62f,0))-1;float th=ab(e.z-.05f*sinf(e.y*5))-.035f;U(mx(w*.42f,th)*.8f,HIDE2);if(deco)U(mx(mx(ab(w)-.07f,0)*.42f,th-.012f)*.8f,GOLD);}
    // 象牙
    {V a=v3(-2.14f,2.18f+hs_,s*.26f),b=v3(-2.62f,1.80f+hs_,s*.36f),c=v3(-3.02f,1.92f+hs_,s*.34f);U(cap2(q,a,b,.085f,.07f),TUSK);U(cap2(q,b,c,.07f,.022f),TUSK);if(deco)U(cap2(q,mul(add(a,b),.5f),add(mul(a,.42f),mul(b,.58f)),.098f,.098f),GOLD);}
    U(sph(sub(q,v3(-2.22f,2.52f+hs_,s*.36f)),.035f),EYE);}
  U(cap2(q,v3(1.64f,2.30f,0),v3(1.92f,1.30f,.10f*sinf(PH*TAU*1)),.06f,.028f),HIDE);U(ell(sub(q,v3(1.94f,1.20f,.10f*sinf(PH*TAU))),v3(.05f,.13f,.05f)),DARK);
  if(!deco)return;
  // 披挂：藏红的大毯子，金边、流苏；额饰
  {float b=ell(sub(q,v3(.05f,2.12f,0)),v3(1.42f,.90f,.80f));b=smin(b,ell(sub(q,v3(-.86f,2.20f,0)),v3(.72f,.90f,.66f)),.25f);b=smin(b,ell(sub(q,v3(1.02f,1.98f,0)),v3(.66f,.82f,.66f)),.25f);float lo=1.42f-.05f*sinf(PH*TAU*2+q.x*2);float r=mx(ab(b-.05f)-.035f,mx(ab(q.x-.08f)-1.02f,lo-q.y));U(r*.8f,CLOTH);float e=mn(ab(ab(q.x-.08f)-.98f)-.045f,ab(q.y-lo-.06f)-.05f);U(mx(ab(b-.06f)-.045f,mx(e,mx(ab(q.x-.08f)-1.04f,lo-q.y-.02f)))*.8f,GOLD);float ts=mx(mx(ab(rep(q.x,.16f))-.035f,ab(b-.05f)-.035f),mx(ab(q.x-.08f)-1.0f,ab(q.y-lo+.11f)-.12f));U(ts*.8f,GOLD);
   V f=sub(h,v3(-.40f,.14f,0));U(mx(ell(h,v3(.555f,.635f,.505f)),mx(ab(f.z)-.15f-.10f*sst(-.3f,.5f,f.y),mx(-f.y-.42f,h.x)))*.8f,GOLD);U(ell(sub(h,v3(-.05f,.66f,0)),v3(.30f,.09f,.30f)),CLOTH);}
  // 象背上的庙：台基、柱廊、三重檐、宝顶，边上几座小塔
  {V t=sub(q,v3(.05f,2.98f,0));t.x+=t.y*.012f*sinf(PH*TAU);U(bx(sub(t,v3(0,.06f,0)),.98f,.10f,.66f),WOOD);U(bx(sub(t,v3(0,.20f,0)),.90f,.05f,.60f),GOLD);
   float yy=.24f;static const float R[4][4]={{.74f,.50f,.50f,.22f},{.52f,.37f,.42f,.19f},{.34f,.26f,.36f,.16f},{.19f,.16f,.30f,.13f}};for(int i=0;i<4;i++){float a=R[i][0],b=R[i][1],hh=R[i][2],ov=R[i][3];V r=sub(t,v3(0,yy,0));float cx=ab(rep(r.x+a,a*2/(5-i))),cz=ab(rep(r.z+b,b*2/(4-(i>1)-(i>2))));float col=mx(mx(mx(cx-.032f,ab(r.x)-a-.035f),ab(ab(r.z)-b)-.032f),ab(r.y-hh/2)-hh/2);float col2=mx(mx(mx(cz-.032f,ab(r.z)-b-.035f),ab(ab(r.x)-a)-.032f),ab(r.y-hh/2)-hh/2);U(mn(col,col2)*.9f,CLOTH);U(bx(sub(r,v3(0,hh/2,0)),a*.70f,hh/2,b*.66f),STONE);U(bx(sub(r,v3(0,hh*.46f,0)),a*.72f,hh*.24f,b*.36f),LAMP);U(bx(sub(r,v3(0,hh*.46f,0)),a*.34f,hh*.24f,b*.68f),LAMP);U(bx(sub(r,v3(0,.09f,0)),a+.03f,.03f,b+.03f),GOLD);
     float ry=r.y-hh;float ex=ab(r.x)-(a+ov),ez=ab(r.z)-(b+ov);float up=.10f*sst(-.5f,.05f,mx(ex,-9)+mx(ez,-9)+.10f)+.06f*(sst(-.30f,0,ex)+sst(-.30f,0,ez));float sl=mx(ex+ (ry-up)*1.05f*(a+ov)/.55f*.62f,ez+(ry-up)*1.05f*(b+ov)/.45f*.62f);float ro=mx(sl*.62f,mx(-(ry-up),ry-.34f));U(ro*.72f,ROOF);U(mx(mx(ab(mx(ex,ez))-.028f,ab(ry-up)-.030f),mx(ex,ez)-.03f)*.8f,GOLD);yy+=hh+.20f;}
   U(cap2(t,v3(0,yy-.02f,0),v3(0,yy+.55f,0),.055f,.012f),GOLD);for(int k=0;k<4;k++)U(tor(sub(t,v3(0,yy+.10f+k*.09f,0)),.085f-.016f*k,.016f),GOLD);
   for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2){V r=sub(t,v3(s*.86f,.24f,e*.50f));U(bx(sub(r,v3(0,.18f,0)),.085f,.18f,.085f),STONE);U(bx(sub(r,v3(0,.22f,0)),.092f,.07f,.05f),LAMP);U(pyr(sub(r,v3(0,.47f,0)),.16f,.01f,.11f),ROOF);U(cap(r,v3(0,.55f,0),v3(0,1.15f,0),.012f),GOLD);float fx=r.x-.012f;U(mx(ab(r.z-.03f*sinf(fx*14+PH*TAU))-.012f,mx(mx(-fx,fx-.34f),ab(r.y-1.0f+fx*.12f)-.10f*(1-fx*1.6f)))*.7f,FLAG);}
   for(int s=-1;s<=1;s+=2)for(int k=-1;k<=1;k+=2)U(cap(q,v3(.05f+k*.92f,3.02f,s*.62f),v3(.05f+k*.80f,2.0f,s*.88f),.022f),ROPE);}
  // 赶象的人
  {V m=sub(h,v3(.18f,.70f,0));U(cap2(m,v3(0,0,0),v3(-.02f,.20f,0),.085f,.06f),CLOTH);U(sph(sub(m,v3(-.03f,.30f,0)),.06f),HIDE2);U(ell(sub(m,v3(-.03f,.35f,0)),v3(.085f,.05f,.085f)),TUSK);U(cap(m,v3(-.02f,.16f,.05f),v3(-.28f,.52f,.08f),.012f),GOLD);}
}
static float land(float x,float z){return 9*fb2(x*.02f,z*.02f,5,4)-5;}
static void bush(V p,float h,int s){V c=sub(p,v3(0,h*.62f,0));float R=h*.45f;float l=len(c);if(l>R*1.8f){U(l-R*1.4f,LEAF);return;}float d=1e9f;for(int i=0;i<5;i++){float a=hs(s,i,2)*TAU;d=mn(d,len(sub(c,v3(cosf(a)*R*.55f,(hs(s,i,3)-.4f)*R*.9f,sinf(a)*R*.55f)))-R*(.45f+.2f*hs(s,i,4)));}d-=(vn3(mul(c,9/h),s)-.5f)*R*.34f+(vn3(mul(c,22/h),s+3)-.5f)*R*.18f;U(d*.62f,LEAF);U(cap(p,v3(0,0,0),v3(0,h*.5f,0),h*.03f),WOOD);}
// 阶梯金字塔庙
static void step_(V p,float a,int n,float dy){float d=1e9f;for(int i=0;i<n;i++){float k=1-(float)i/n*.86f;d=mn(d,bx(sub(p,v3(0,dy*(i+.5f),0)),a*k,dy*.5f,a*k));}d=mn(d,mx(mx(ab(p.x)-a*.14f,p.y-dy*n-(ab(p.x)>a*.11f?1.2f:0)),mx(mx((-p.z-a)*.7f+p.y*a*.86f/(dy*n)*.7f-1.5f,p.z),-p.y)));V t=sub(p,v3(0,dy*n,0));d=mn(d,mx(bx(sub(t,v3(0,dy*.7f,0)),a*.12f,dy*.7f,a*.12f),-mx(ab(t.x)-a*.05f,mx(t.y-dy,-a*.02f-t.z-0))));d=mn(d,pyr(sub(t,v3(0,dy*2.0f,0)),a*.15f,a*.03f,dy*.65f));U(d,STONE);}
// 太阳门：两座塔夹着一道横梁，梁上立着石头日轮，挂着褪色的长幡
static void gate(V p){float d=1e9f;for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*17,0,0));d=mn(d,pyr(sub(q,v3(0,24,0)),9.2f,6.2f,24));for(int k=0;k<5;k++){float y=9+k*9.2f,r=9.2f-3.0f*y/48;d=mn(d,bx(sub(q,v3(0,y,0)),r+.9f,.75f,r+.9f)-.2f);}d=mn(d,bx(sub(q,v3(0,49.4f,0)),7.4f,1.5f,7.4f));d=mn(d,pyr(sub(q,v3(0,55,0)),5.4f,2.0f,4.4f));for(int k=0;k<4;k++)d=mx(d,-bx(sub(q,v3(0,14.2f+k*9.2f,-9)),1.7f,2.5f,2.6f));U(sph(sub(q,v3(0,60.5f,0)),1.5f),GOLD);
   float bw=ab(q.x)-1.9f-.2f*sinf(p.y*.3f);U(mx(mx(bw,ab(q.z+9.6f-.06f*p.y-.5f*sinf(p.y*.22f+s))-.25f),mx(16-p.y,p.y-46.5f))*.6f,CLOTH);}
  d=mn(d,bx(sub(p,v3(0,43,0)),15,2.8f,5.2f));d=mn(d,bx(sub(p,v3(0,46.6f,0)),13,1.0f,6.2f));V c=sub(p,v3(0,60,0));float r=h2(c.x,c.y),an=atan2f(c.y,c.x);d=mn(d,mx(ab(r-9)-1.25f,ab(c.z)-1.5f));d=mn(d,mx(r-3.4f,ab(c.z)-2));d=mn(d,mx(mx(ab(rep(an,TAU/12))*r-.62f,r-9),ab(c.z)-.9f));d=mn(d,mx(mx(ab(rep(an,TAU/12))*r-(13.4f-r)*.55f,10-r),ab(c.z)-.8f));d=mn(d,bx(sub(p,v3(0,48.6f,0)),4.6f,1.4f,3));U(d*.85f,STONE);}
void map(V p){
  if(L>=11&&L<=22){PH=(L-11)/12.f;V q=rY(p,-.30f);beast(q,1);return;}
  if(L>=31&&L<=42){PH=(L-31)/12.f;V q=rY(p,.42f);beast(q,1);return;}
  if(L==1){U(mx((p.y-40-190*powf(fb2(p.x*.0032f+4,p.z*.0032f,6,4),1.7f)*sst(500,1100,p.z)-(vn2(p.x*.05f,p.z*.05f,7)-.5f)*14)*.6f,500-p.z),LEAF);static const float S[4][4]={{-300,900,120,9},{190,1050,140,10},{430,860,92,8},{-70,1300,170,11}};for(int i=0;i<4;i++)step_(sub(p,v3(S[i][0],30,S[i][1])),S[i][2]*.72f,(int)S[i][3],15);return;}
  if(L==2){float g=land(p.x,p.z),rv=ab(p.x+30-34*sinf(p.z*.021f+1.2f))-(16+p.z*.05f);U((p.y-g+ (g+3.4f)*sst(12,-4,rv))*.7f,rv<-1?WATER:GRASS);if(rv<4)U(p.y+2.2f,WATER);step_(sub(p,v3(-150,-2,250)),54,7,8.4f);step_(sub(p,v3(205,-2,300)),46,6,8);{V q=sub(p,v3(112,-3,226));if(len(sub(q,v3(0,34,0)))<62)gate(rY(q,-.42f));else U(len(sub(q,v3(0,34,0)))-56,STONE);}
    if(p.y<34)for(int e=0;e<4;e++){float c=15;int i=floorf(p.x/c)+(e&1),j=floorf(p.z/c)+(e>>1);float ox=(i+.8f*(hs(i,j,1)-.5f))*c,oz=(j+.8f*(hs(i,j,2)-.5f))*c;if(oz<76||oz>330||hs(i,j,3)>.34f+.5f*sst(140,300,oz)||ab(ox+30-34*sinf(oz*.021f+1.2f))-(16+oz*.05f)<9||(h2(ox+150,oz-250)<78)||(h2(ox-205,oz-300)<68)||(ab(ox-110)<34&&oz<236&&oz>150)||(ab(ox)<70&&oz<120))continue;bush(sub(p,v3(ox,land(ox,oz)-1,oz)),9+12*hs(i,j,4),i*31+j);}CELL(p.y<34?7:p.y-32,.5f);return;}
  if(L==8){ // 自己骑的这头：从背后看它的头和耳朵
    V q=sub(p,v3(0,.62f,PZ+5.6f));float d=ell(q,v3(1.75f,1.55f,1.7f));for(int s=-1;s<=1;s+=2)d=smin(d,sph(sub(q,v3(s*.62f,.92f,.1f)),.92f),.35f);d=smin(d,ell(sub(q,v3(0,-1.6f,-1.2f)),v3(2.3f,1.5f,1.9f)),.5f);U(d,HIDE);
    for(int s=-1;s<=1;s+=2){V e=sub(q,v3(s*1.35f,.40f,-.2f));e.x*=s;rot(&e.x,&e.z,.34f);float an=atan2f(e.y+.35f,e.x-1.25f),R=1+.045f*sinf(an*9)+.03f*sinf(an*17+2);float w=len(v3((e.x-1.30f)/(1.55f*R),(e.y+.35f)/(1.75f*R),0))-1;float th=ab(e.z-.16f*sinf(e.y*1.7f+e.x)-.06f*sinf(e.x*5))-.07f;U(mx(w*1.2f,th)*.6f,HIDE2);U(mx(ab(w+.045f)*1.2f-.045f,th-.02f)*.6f,GOLD);U(torz(sub(e,v3(2.25f,-1.55f,0)),.22f,.035f),GOLD);}
    U(mx(d-.06f,mx(ab(p.x)-.62f-.35f*sst(1.0f,2.4f,p.y),1.0f-p.y))*.8f,CLOTH);U(mx(d-.09f,mx(ab(ab(p.x)-.62f-.35f*sst(1.0f,2.4f,p.y))-.05f,1.0f-p.y))*.8f,GOLD);U(ell(sub(q,v3(0,1.78f,0)),v3(.40f,.16f,.40f)),GOLD);U(cap2(q,v3(0,1.8f,0),v3(0,2.5f,0),.08f,.02f),GOLD);return;}
  // 前景：象轿的平台，朱漆栏杆，四角的柱子和流苏
  U(bx(sub(p,v3(0,-.35f,PZ-6)),60,.35f,8.35f),WOOD);float z=p.z-PZ-2.1f;{float x=rep(p.x,2.9f);U(bx(v3(p.x,p.y-.98f,z),60,.055f,.07f)-.02f,CLOTH);U(bx(v3(p.x,p.y-.62f,z),60,.03f,.04f),CLOTH);U(bx(v3(p.x,p.y-.10f,z),60,.05f,.06f),CLOTH);U(cyl(v3(x,p.y-.60f,z),.085f,.60f),CLOTH);U(sph(v3(x,p.y-1.30f,z),.11f),GOLD);U(cyl(v3(x,p.y-1.18f,z),.12f,.03f),GOLD);float u=rep(p.x,.58f);float w=mx(mn(ab(u+(p.y-.36f)*1.1f),ab(u-(p.y-.36f)*1.1f))*.7f-.022f,mx(ab(p.y-.36f)-.26f,ab(z)-.03f));U(w,GOLD);}
  for(int s=-1;s<=1;s+=2)for(int e=0;e<2;e++){V q=sub(p,v3(s*(8.7f+e*6.5f),0,PZ+1.7f));U(cyl(sub(q,v3(0,2.6f,0)),.15f,2.6f),CLOTH);U(cyl(sub(q,v3(0,.14f,0)),.24f,.14f),GOLD);for(int k=0;k<3;k++)U(cyl(sub(q,v3(0,1.6f+k*1.3f,0)),.175f,.05f),GOLD);}
  {float y=p.y-5.02f,x=ab(p.x)-11.95f;float r=mx(mx(ab(x)-4.4f,ab(p.z-PZ-1.7f)-.12f),ab(y)-.12f);U(r,WOOD);float t=mx(mx(ab(x)-4.3f,ab(p.z-PZ-1.55f)-.03f),mx(y,-y-.46f-.14f*ab(sinf(x*2.4f))));U(t*.7f,CLOTH);float g=mx(mx(ab(rep(x,.19f))-.035f,ab(p.z-PZ-1.55f)-.035f),mx(ab(x)-4.3f,ab(y+.66f+.12f*ab(sinf(x*2.4f)))-.15f));U(g*.7f,GOLD);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*6.2f,0,PZ+1.25f));U(cyl(sub(q,v3(0,.08f,0)),.32f,.08f),GOLD);U(ell(sub(q,v3(0,.34f,0)),v3(.34f,.24f,.34f)),GOLD);U(cyl(sub(q,v3(0,.60f,0)),.20f,.05f),GOLD);U(ell(sub(q,v3(0,.66f,0)),v3(.15f,.06f,.15f)),LAMP);}}
int layer(int k){YH=292;F=620;SUN=v3(.70f,.42f,.12f);AMB=.44f;KEY=.68f;BOU=.16f;
  if(k==1){W=1240;H=300;X0=-620;Y0=60;CAM=v3(0,64,0);TMAX=2600;AOR=14;SHMAX=320;SHK=8;STEPS=300;KSTEP=.8f;return 1;}
  if(k==2){W=1500;H=370;X0=-750;Y0=140;CAM=v3(0,30,0);TMAX=520;AOR=3;SHMAX=110;SHK=8;STEPS=420;KSTEP=.8f;return 1;}
  if(k==8){STAGE W=720;H=330;X0=-360;Y0=250;AOR=.5f;STEPS=260;KSTEP=.8f;AMB=.80f;KEY=.80f;SUN=v3(.55f,.55f,-.70f);return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=260;KSTEP=.8f;AMB=.52f;KEY=.62f;return 1;}
  if(k>=11&&k<=22){ORTHO=1;F=44;W=300;H=320;X0=-162;Y0=-310;YH=0;CAM=v3(-.35f,.02f,-12);TMAX=30;AOR=.30f;SHMAX=5;SHK=12;STEPS=260;KSTEP=.8f;SUN=v3(.45f,.62f,-.45f);AMB=.40f;return 1;}
  if(k>=31&&k<=42){ORTHO=1;F=18;W=126;H=132;X0=-68;Y0=-128;YH=0;CAM=v3(-.35f,.02f,-12);TMAX=30;AOR=.30f;SHMAX=5;SHK=12;STEPS=260;KSTEP=.8f;SUN=v3(.45f,.62f,-.45f);AMB=.40f;return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(*m==HIDE||*m==HIDE2){float k=L==8?2.2f:4.6f;float w=vn3(v3(p.x*k,p.y*k*1.7f,p.z*k),3),v=vn3(v3(p.x*k*2.4f,p.y*k*3.6f,p.z*k*2.4f),8);*s*=.78f+.26f*w+.16f*v;return;}
  if(*m==CLOTH&&L>=11){float a=ab(rep(p.x*3.1f+p.y*3.1f,1)),b=ab(rep(p.x*3.1f-p.y*3.1f,1));if(a+b<.34f&&a<.2f&&b<.2f)*m=GOLD;return;}
  if(*m==ROOF)*s*=.80f+.34f*(fr((p.x+p.z)*9)<.5f);
  if(L==1){if(*m==LEAF)*s*=.70f+.55f*vn3(mul(p,.12f),5);if(*m==STONE){*s*=.8f+.3f*vn3(mul(p,.2f),4);if(vn3(mul(p,.045f),9)>.60f)*m=LEAF;}return;}
  if(L==2){if(*m==LEAF)*s*=.62f+.72f*vn3(mul(p,.9f),5);if(*m==GRASS){*s*=.72f+.5f*vn2(p.x*.7f,p.z*.4f,5);}if(*m==STONE){*s*=.78f+.34f*fb2(p.x*.5f+p.z*.5f,p.y*.7f,4,3);if(fb3(mul(p,.10f),4,9)>.56f-.10f*cl(n.y,0,1))*m=LEAF,*s*=.6f+.7f*vn3(mul(p,.9f),5);}if(*m==WATER)*s=.4f;return;}
  if(L==9){if(*m==WOOD){float a=fr(p.x/.74f);*s*=.82f+.24f*hs((int)floorf(p.x/.74f),1,3)+.10f*vn2(p.x*12,p.z*1.4f,2);if(a<.04f)*s*=.5f;}if(*m==CLOTH)*s=*s*.92f+.05f*powf(cl(-n.z,0,1),8);}
  if(L==8&&*m==CLOTH){float a=ab(rep(p.x*1.6f+p.y*1.6f,1)),b=ab(rep(p.x*1.6f-p.y*1.6f,1));if(a+b<.3f)*m=GOLD;}}

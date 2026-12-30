// 巴别塔的建造
#include "rm.h"
enum{STONE=1,BRICK,DARK,WOOD,SAND,ROAD,HOUSE,ROOF,WATER,PALM,FIRE,CLOTH,ROCK,ROPE,WET};
#define DZ 33.f
static const V TC={64,0,800};
static inline float Rf(float h){return 262*powf(cl(1-h/640,0.02f,1),1.12f);}
// 各个方向砌到多高：正面偏右那一块还敞着，露出里头的芯子
static float top(float th){float a=fr((th+PI)/TAU)*26;int i=floorf(a);float b=292+26*hs(i,3,1);float g=ab(remainderf(th+1.12f,TAU));if(g<.62f)b=132+30*floorf(g*9)+14*hs(i,4,1);return b;}
static void tower(V p){float rho=h2(p.x,p.z),th=atan2f(p.z,p.x),R=Rf(mx(p.y,0));if(p.y>380||rho>330){U(mx(rho-290,p.y-370)+20,STONE);return;}
  float s=p.y/DZ+th/TAU,Ht=top(th);int k0=floorf(s);float best=1e9f;int bm=STONE;
  for(int k=k0-1;k<=k0+1;k++){float hb=(k-th/TAU)*DZ,ht=hb+DZ;if(ht<2)continue;float r=Rf(mx(hb,0)),tp=mn(ht,Ht+4*hs((int)floorf(th*14),k,9));float d=mx(rho-r,p.y-tp);
    // 檐口和护栏
    d=mn(d,mx(ab(rho-r-1.1f)-1.5f,ab(p.y-(tp-2.4f))-1.1f));if(tp>=ht-1)d=mn(d,mx(ab(rho-r+.6f)-.7f,ab(p.y-tp-1)-1.4f));
    // 拱洞：大拱一排，上头小窗一排；拱间立扶壁
    float y=p.y-hb-1.5f,w=13.2f*r/250+3,n=roundf(TAU*r/w),a=th*n/TAU,u=(a-roundf(a))*w;int id=(int)roundf(a);
    float c=arch(u,y,w*.30f,13.5f);c=mn(c,arch(u,y-22.5f,w*.14f,3.6f));float dep=(r-rho)-(hs(id,k,5)<.16f?14:5.5f);d=mx(d,-mx(c,dep));
    float but=mx(mx(ab(ab(u)-w*.5f)-w*.10f,rho-r-1.7f),mx(p.y-(hb+22),hb-p.y));d=mn(d,mx(but,p.y-tp));if(d<best){best=d;bm=STONE;}}
  U(best,bm);
  // 芯子：砖砌的内圈，一圈一圈拱
  float hc=mn(top(th+.35f)+44,330)+8*hs((int)floorf(th*9),1,2),rc=Rf(mx(p.y,0))-34;if(rc>20){int k=floorf(p.y/24.f);float y=p.y-k*24.f,n=floorf(TAU*rc/15.f),a=th*n/TAU+.5f*(k&1),u=(a-roundf(a))*15;rc=Rf(k*24.f)-34;float d=mx(rho-rc,p.y-hc);float c=arch(u,y-1,4.6f,11);d=mx(d,-mx(c,(rc-rho)-9));d=mn(d,mx(ab(rho-rc-.6f)-1.4f,mx(ab(y-23)-1,p.y-hc)));U(d*.9f,BRICK);}
  // 塔门：正面底下一座大门
  {float a=remainderf(th+PI/2-.10f,TAU)*262;V q=v3(a,p.y,rho-262);float d=bx(v3(q.x,q.y-22,q.z),19,24,9);d=mx(d,-mx(arch(q.x,q.y,10,22),-(q.z+40)));U(d*.85f,STONE);}
}
// 吊车：木头架子，一根斜臂，踩轮
static void crane(V p,float s,float a){p=mul(p,1/s);p=rY(p,a);float d=1e9f;for(int i=-1;i<=1;i+=2){d=mn(d,cap(p,v3(i*4,0,-3),v3(i*.8f,17,0),.55f));d=mn(d,cap(p,v3(i*4,0,5),v3(i*.8f,17,0),.55f));}d=mn(d,cap2(p,v3(-7,11,0),v3(19,29,0),.9f,.5f));d=mn(d,cap(p,v3(-7,11,0),v3(0,24,0),.3f));d=mn(d,cap(p,v3(0,24,0),v3(19,29,0),.25f));d=mn(d,cap(p,v3(0,17,0),v3(0,24,0),.5f));
  {V q=sub(p,v3(0,6,0));float r=h2(q.x,q.y);float w=mx(ab(r-5)-.4f,ab(q.z)-1.8f);float an=atan2f(q.y,q.x),k=TAU/10;an-=k*roundf(an/k);w=mn(w,mx(mx(ab(r*sinf(an))-.3f,r-5),ab(ab(q.z)-1.6f)-.2f));d=mn(d,w);}U(d*s*.9f,WOOD);U((cap(p,v3(19,29,0),v3(19,17,0),.16f))*s,ROPE);U(bx(sub(p,v3(19,15.4f,0)),1.9f,1.4f,1.9f)*s,STONE);}
static void scaffold(V p,float w,float h,float dep){float x=repn(p.x,9,-roundf(w/9),roundf(w/9)),z=ab(p.z)-dep,y=rep(p.y,10);float b=bx(sub(p,v3(0,h/2,0)),w+3,h/2,dep+1.5f);if(b>8){U(b,WOOD);return;}float d=h2(x,z)-.62f;d=mn(d,mx(ab(y+.6f)-.62f,ab(p.z)-dep));U(mx(d,b)*.8f,WOOD);}
static float hill(float x,float z){return 7*fb2(x*.006f,z*.006f,4,3)-3;}
static float river(float x,float z){return ab(x+330-90*sinf(z/210+.4f)-40*sinf(z/77))-(34+z*.012f);}
static void palm(V p,float h,int s){float lean=.12f*(hs(s,1,3)-.5f)*2;V q=p;q.x-=lean*q.y*q.y/h;float d=mx(h2(q.x,q.z)-(.34f-.10f*q.y/h)-.05f*sinf(q.y*9),ab(q.y-h/2)-h/2);if(len(sub(q,v3(0,h,0)))<h*.55f){V c=sub(q,v3(0,h,0));int k=pol(&c.x,&c.z,9);float x=c.x,y=c.y-.9f*x+ .40f*x*x*(1+.3f*hs(k,s,4));float w=.62f*sinf(cl(x/3.4f,0,1)*PI)*(.55f+.45f*(fr(x*3.4f)>.35f));d=mn(d,mx(mx(ab(y)-.07f,ab(c.z)-w),mx(-x,x-3.4f))*.45f);}else d=mn(d,len(sub(q,v3(0,h,0)))-h*.5f);U(d,PALM);}
static void yard(V p){ // 第二层：离镜头一百米上下
  int i=roundf(p.x/15),j=roundf(p.z/15);float g=0;U(p.y-g,SAND);if(p.y<16){float qx=p.x-i*15,qz=p.z-j*15;if(hs(i,j,21)<.80f&&j*15>62&&j*15<150&&ab(i*15+16)>17){float a=4.3f+2.2f*hs(i,j,22),b=4.2f+2.2f*hs(i,j,23),h=4.6f+4.4f*hs(i,j,24);V q=v3(qx,p.y-h/2,qz);float d=bx(q,a,h/2+.6f,b);d=mx(d,-bx(v3(q.x,q.y-h/2-.6f,q.z),a-.5f,.7f,b-.5f));float n=2.6f,u=q.x-n*roundf(q.x/n);d=mx(d,-mx(arch(u,p.y-.2f-(ab(roundf(q.x/n))==1?1.4f:0),.55f,1.3f),-(q.z+b-.7f)));
      if(hs(i,j,25)>.55f)d=mn(d,bx(v3(q.x+a*.4f,q.y-h/2-1.2f,q.z-b*.3f),a*.5f,1.4f,b*.55f));for(int k=0;k<4;k++)d=mn(d,cylz(v3(q.x-(k-1.5f)*a*.5f,q.y-h/2+.5f,q.z+b),.16f,.5f));U(d,HOUSE);
      if(hs(i,j,26)>.60f){V e=v3(q.x,q.y-h/2-2.3f+.16f*q.z,q.z);float c=mx(ab(e.y+.10f*(1-powf(q.x/a,2)))-.07f,mx(ab(q.x)-a*.8f,ab(q.z+b*.2f)-b*.7f));U(c*.7f,hs(i,j,27)>.4f?CLOTH:ROPE);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*a*.78f,h/2,-b*.85f),v3(s*a*.78f,h/2+2.4f,-b*.85f),.09f),WOOD);}
      else if(hs(i,j,28)>.5f)for(int k=0;k<3;k++)U(jar(v3(q.x-(k-1)*1.3f,q.y-h/2-.0f,q.z+b*.4f),1.3f),BRICK);}CELL(7.5f-mx(ab(qx),ab(qz)),.25f);}else CELL(p.y-14,.5f);
  // 两座砖窑，冒烟；一架大吊车，吊着刻好的石头
  for(int s=0;s<3;s++){V q=sub(p,s==0?v3(-78,0,118):s==1?v3(-63,0,124):v3(96,0,128));float h=13+s*2.5f;float d=frus(sub(q,v3(0,h/2,0)),5.2f,1.8f,h/2);float y=q.y-h*.28f;d=smin(d,ell(sub(q,v3(0,1.5f,0)),v3(6.4f,5.2f,6.4f)),1.4f);d=mx(d,-cyl(sub(q,v3(0,h,0)),1.1f,3));d=mx(d,-mx(arch(q.x,q.y,1.5f,1.5f),q.z+2));U(d*.8f,BRICK);U(mx(sph(sub(q,v3(0,1.2f,-3)),1.7f),0),FIRE);}
  {V q=sub(p,v3(44,0,92));if(len(sub(q,v3(4,14,0)))<30)crane(q,1.02f,.35f);else U(len(sub(q,v3(4,14,0)))-27,WOOD);}
  static const float T[9][3]={{-33,84,11},{-29,88,8.5f},{-37,90,9},{66,100,12},{71,96,9},{29,112,10},{-104,104,12},{-99,100,9},{122,108,11}};for(int k=0;k<9;k++){V q=sub(p,v3(T[k][0],0,T[k][1]));if(h2(q.x,q.z)<5&&q.y<T[k][2]+3)palm(q,T[k][2],k);else U(mx(h2(q.x,q.z)-4.2f,q.y-T[k][2]-2.4f),PALM);}}
// 前景：监工台。土坯矮墙，陶罐、石料、绳子，两头撑着遮阳布
static void terrace(V p){U(bx(sub(p,v3(0,-1,PZ-6)),60,1,8.4f),ROAD);float w=bx(sub(p,v3(0,.36f,PZ+2.1f)),40,.36f,.34f);{float x=rep(p.x,3.4f);w=mn(w,bx(v3(x,p.y-.44f,p.z-PZ-2.1f),.44f,.50f,.42f));}w=mx(w,-mx(mx(ab(rep(p.x+1.7f,1.13f))-.16f,ab(p.y-.38f)-.15f),ab(p.z-PZ-2.1f)-.6f));U(w-.03f,HOUSE);
  static const float J[7][3]={{-6.6f,1.15f,1.25f},{-7.5f,.75f,1.5f},{-8.3f,1.3f,1.05f},{7.3f,1.0f,1.35f},{8.2f,1.35f,1.1f},{-13.5f,1.0f,1.4f},{13.9f,.9f,1.5f}};for(int i=0;i<7;i++)U(jar(sub(p,v3(J[i][0],0,PZ+J[i][1])),J[i][2]),i%3?BRICK:ROPE);
  for(int i=0;i<5;i++){V q=sub(p,v3(9.9f+i*1.25f-(i>2?3.1f:0),i>2?1.05f:.36f,PZ+.9f+.2f*(i&1)));q=rY(q,.12f*(i-2));U(bx(q,.55f,.33f,.42f)-.03f,STONE);}
  for(int s=-1;s<=1;s+=2){V q=v3(p.x*s-10.6f,p.y,p.z-PZ-1.2f);for(int k=0;k<2;k++)U(cap(q,v3(k*5.4f,0,0),v3(k*5.4f,4.9f,0),.085f),WOOD);U(cap(q,v3(-.6f,4.75f,0),v3(6.2f,4.75f,0),.07f),WOOD);float sag=.34f*sinf(cl((q.x+.4f)/6.2f,0,1)*PI)+.10f*sinf(q.x*3.1f);float e=mx(ab(p.y-(4.72f-sag-.28f*(PZ+1.2f-p.z)))-.03f,mx(ab(q.x-2.7f)-3.1f,mx(p.z-PZ-1.3f,PZ-1.6f-p.z)));U(e*.6f,CLOTH);
    float fx=q.x,fy=p.y-(4.72f-sag);float fr_=mx(ab(p.z-PZ-1.25f)-.03f,mx(ab(fx-2.7f)-3.1f,mx(fy,-fy-.42f-.16f*(sinf(fx*5.2f)>0))));U(fr_*.6f,CLOTH);}
  // 一盘绳子、一只铅锤架
  for(int k=0;k<4;k++)U(tor(sub(p,v3(4.9f,.07f+k*.11f,PZ+1.1f)),.42f-.02f*k,.065f),ROPE);
  {V q=sub(p,v3(-4.9f,0,PZ+1.25f));for(int k=0;k<3;k++){float a=k*TAU/3+.4f;U(cap(q,v3(cosf(a)*.55f,0,sinf(a)*.55f),v3(0,1.75f,0),.035f),WOOD);}U(cap(q,v3(0,1.7f,0),v3(0,.55f,0),.02f),ROPE);U(cap2(q,v3(0,.62f,0),v3(0,.40f,0),.09f,.01f),BRICK);}}
void map(V p){
  if(L==2){yard(p);return;}if(L==9){terrace(p);return;}
  if(L==1){V q=sub(p,TC);tower(q);
    // 塔身上的脚手架和吊车
    {V e=q;rot(&e.x,&e.z,1.12f+PI/2);scaffold(sub(e,v3(-34,128,-176)),36,120,5);}{V e=q;rot(&e.x,&e.z,.2f+PI/2);scaffold(sub(e,v3(10,232,-150)),27,70,5);}
    static const float C[7][4]={{-1.5f,300,118,1.1f},{-2.4f,306,120,1.0f},{-.35f,312,116,1.2f},{-1.12f,214,150,1.35f},{-2.1f,168,196,1.0f},{-.7f,132,214,1.1f},{-2.75f,100,226,1.05f}};
    for(int i=0;i<7;i++){V e=q;float a=C[i][0];V o=v3(cosf(a)*C[i][2],C[i][1],sinf(a)*C[i][2]);e=sub(e,o);if(len(e)<62)crane(e,C[i][3],a*1.7f+i);else U(len(e)-45,WOOD);}}
  // 地面、河、城
  float g=L==1?hill(p.x,p.z):0;float rv=river(p.x,p.z);
  if(L==1){float gy=g-6*sst(14,-6,rv);U((p.y-gy)*.8f,rv<0?WATER:SAND);if(rv<0)U(p.y+2.5f,WATER);
    float tr=h2(p.x-TC.x,p.z-TC.z);
    if(p.y>30){CELL(p.y-28,1);}else{float c=19;int i=roundf(p.x/c),j=roundf(p.z/c);float qx=p.x-i*c,qz=p.z-j*c,hx=i*c,hz=j*c,R2=h2(hx-TC.x,hz-TC.z);float den=sst(640,300,R2)*.9f+.08f;if(R2>288&&river(hx,hz)>14&&hs(i,j,1)<den&&hz>150){float a=5.2f+3.6f*hs(i,j,2),b=5.2f+3.6f*hs(i,j,3),h=4+8*hs(i,j,4)+(hs(i,j,8)>.93f?11:0),gy2=hill(hx,hz);V q=v3(qx,p.y-gy2-h/2,qz);float d=bx(q,a,h/2+1,b);d=mx(d,-bx(v3(q.x,q.y-h/2-1,q.z),a-1,1.1f,b-1));if(hs(i,j,6)>.6f)d=mn(d,bx(v3(q.x-a*.35f,q.y-h/2-2,q.z+b*.3f),a*.5f,2.6f,b*.5f));if(hs(i,j,7)>.86f)d=mn(d,mx(sph(v3(q.x,q.y-h/2+.5f,q.z),a*.72f),-(q.y-h/2)));U(d,HOUSE);}
      CELL(c*.5f-mx(ab(qx),ab(qz)),.6f);}}
}
int layer(int k){YH=300;F=620;CAM=v3(0,52,0);SUN=v3(-.80f,.40f,-.12f);
  if(k==1){W=1300;H=420;X0=-650;Y0=60;TMAX=2600;AOR=6;SHMAX=420;SHK=10;STEPS=700;KSTEP=.8f;return 1;}
  if(k==2){W=1500;H=330;X0=-750;Y0=230;CAM=v3(0,13,0);TMAX=420;AOR=1.2f;SHMAX=60;SHK=10;STEPS=420;KSTEP=.8f;return 1;}
  if(k==9){STAGE AMB=.50f;KEY=.66f;W=1700;H=640;X0=-850;Y0=0;STEPS=240;KSTEP=.8f;return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(*m==STONE||*m==BRICK){V q=sub(p,TC);float th=atan2f(q.z,q.x),r=h2(q.x,q.z);float c=*m==BRICK?2.2f:3.4f;int j=floorf(p.y/c);float u=th*r/(c*2.4f)+.5f*(j&1);*s*=.90f+.17f*hs((int)floorf(u),j,2);*s*=.86f+.24f*fb2(th*9,p.y*.05f,4,7);if(*m==STONE&&hs((int)floorf(u/3),j/3,12)>.93f)*m=BRICK;}
  if(L==2){if(*m==SAND){if(p.z>150){*m=0;return;}*s*=.8f+.35f*fb2(p.x*.2f,p.z*.2f,4,5);}if(*m==HOUSE){*s*=.84f+.22f*fb2(p.x*.7f+p.z*.7f,p.y*.8f,3,6);if(fb2(p.x*.35f+p.z*.4f,p.y*.4f,3,9)>.62f)*m=BRICK;}if(*m==BRICK){float v=p.y/.42f;*s*=.80f+.3f*hs((int)floorf(atan2f(p.z-120,p.x)*160+.5f*((int)floorf(v)&1)),(int)floorf(v),3);}return;}
  if(L==9){float e=fb2(p.x*2.1f,(p.z+p.y)*2.1f,4,5);*s*=.84f+.3f*e;if(*m==ROAD){float a=fr(p.x/.9f+.5f*((int)floorf(p.z/.62f)&1)),b=fr(p.z/.62f);*s*=.86f+.2f*hs((int)floorf(p.x/.9f+.5f*((int)floorf(p.z/.62f)&1)),(int)floorf(p.z/.62f),4);if(a<.05f||b<.07f)*s*=.62f;}if(*m==HOUSE&&ab(n.y)<.5f){float b=fr(p.y/.2f),a=fr(p.x/.46f+.5f*((int)floorf(p.y/.2f)&1));if(b<.14f||a<.06f)*s*=.72f;}if(*m==SAND)*m=0;if(*m==CLOTH){if(fr(p.x/1.24f)<.34f)*m=ROPE;*s=*s*.8f+.12f;}return;}
  if(*m==SAND){*s*=.86f+.26f*fb2(p.x*.03f,p.z*.03f,4,5);float tr=h2(p.x-TC.x,p.z-TC.z);if(ab(p.x+20-60*sinf(p.z/160))<7&&p.z<650)*m=ROAD;}
  if(*m==HOUSE){int i=roundf(p.x/19),j=roundf(p.z/19);*s*=.82f+.3f*hs(i,j,11);if(ab(n.y)<.4f){float u=ab(n.x)>.5f?p.z:p.x;if(hs((int)floorf(u/2.6f),(int)floorf(p.y/3.2f),i*7+j)>.72f&&fr(u/2.6f)>.35f&&fr(p.y/3.2f)>.45f)*m=DARK,*s*=.4f;}}
}

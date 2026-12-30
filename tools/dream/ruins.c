// 末世的绿地：长满草木的断楼，倒下的大天线
#include "rm.h"
enum{CONC=1,DARK,LEAF,LEAF2,GRASS,RUST,STEEL,WATER,MOSS,WHITEP,BARK,FLOWER,GLASS,GREENP,SCREEN};
static float vines(V p,V n){return fb3(v3(p.x*.12f,p.y*.05f,p.z*.12f),4,11);}
// 断楼：楼板一层一层，柱子露在外头，顶上被啃掉一块
static void block(V p,float a,float b,float h,int s,float lean){p.x-=p.y*lean;float y=p.y;if(mx(mx(ab(p.x)-a,ab(p.z)-b),y-h)>14){U(mx(mx(ab(p.x)-a,ab(p.z)-b),y-h)-6,CONC);return;}
  float bite=h-(h*.42f)*powf(vn2(p.x*.045f+s*3.1f,p.z*.045f+s,s),1.5f)-h*.16f*vn2(p.x*.16f,p.z*.16f,s+4);float fl=4.2f,yy=y-fl*roundf(y/fl);
  float env=mx(mx(ab(p.x)-a,ab(p.z)-b),mx(y-bite,-y));float slab=mx(env,ab(yy)-.42f);float cx=ab(rep(p.x+a,a*2/roundf(a*2/7.5f))),cz=ab(rep(p.z+b,b*2/roundf(b*2/7.5f)));float col=mx(env,mx(cx,cz)-.52f);float core=mx(mx(ab(p.x-a*.2f)-a*.30f,ab(p.z)-b*.42f),mx(y-bite-5,-y));float d=mn(slab,mn(col,core));
  int ix=floorf((p.x+a)/3.75f),iz=floorf((p.z+b)/3.75f),iy=floorf(y/fl+.5f);float pan=hs(ab(p.x)>a-1?iz:ix+50,iy,s);if(pan<.46f)d=mn(d,mx(env,mx(mx(a-.5f-ab(p.x),b-.5f-ab(p.z))>0?1:-1,ab(yy-2.1f)-(pan<.2f?1.7f:.9f)+0)));
  U(d*.8f,CONC);U(mx(env+1.6f,0)*.8f+.02f,DARK);}
static void tree(V p,float h,int s){float R=h*.42f;V c=sub(p,v3(0,h*.72f,0));float l=len(v3(c.x,c.y*1.1f,c.z));if(l>R*2){U(l-R*1.5f,LEAF);return;}U(cap2(p,v3(0,0,0),v3((hs(s,1,1)-.5f)*h*.2f,h*.62f,0),h*.035f,h*.02f),BARK);float d=1e9f;for(int i=0;i<6;i++){float a=hs(s,i,2)*TAU,e=hs(s,i,3);V o=v3(cosf(a)*R*.62f,(e-.35f)*R*.95f,sinf(a)*R*.62f);d=mn(d,len(sub(c,o))-R*(.42f+.24f*hs(s,i,4)));}
  float w=6.5f/h;d-=(vn3(mul(c,w*1.7f),s)-.5f)*R*.34f+(vn3(mul(c,w*4.1f),s+3)-.5f)*R*.17f;U(d*.62f,hs(s,9,1)>.5f?LEAF:LEAF2);}
static float gnd(float x,float z){return 3.2f*fb2(x*.03f,z*.03f,4,6)-1.6f+7*sst(60,150,ab(x-8*sinf(z*.02f)))*fb2(x*.014f,z*.014f,3,8);}
static void forest(V p,float c,float dens,float hmin,float hv,float z0,float z1,float clear){float g=gnd(p.x,p.z);if(p.y>hmin+hv+8){CELL(p.y-hmin-hv-6,1);return;}for(int e=0;e<4;e++){int i=floorf(p.x/c)+(e&1),j=floorf(p.z/c)+(e>>1);float ox=(i+.5f*(hs(i,j,1)-.5f)*1.5f)*c,oz=(j+.5f*(hs(i,j,2)-.5f)*1.5f)*c;if(oz<z0||oz>z1||ab(ox-10*sinf(oz*.02f))<clear||hs(i,j,3)>dens)continue;V q=v3(p.x-ox,p.y-gnd(ox,oz),p.z-oz);tree(q,hmin+hv*hs(i,j,4),i*31+j);}CELL(c*.55f,.5f);}
// 大天线：反射面朝天歪着，破了洞，长出树来
static void dish(V p){V q=sub(p,v3(52,17,168));q=rZ(q,-.52f);q=rX(q,.62f);float r=h2(q.x,q.z),R=40;if(len(q)>R*1.5f){U(len(q)-R*1.35f,WHITEP);return;}float y=q.y-r*r/(R*1.75f)+6;float an=atan2f(q.z,q.x);float d=mx(ab(y)*.72f-.35f,r-R);float ho=fb2(q.x*.075f+3,q.z*.075f,4,21);float hole=mx(d,-(.585f-ho)*9);float sg=ab(rep(an,TAU/24))*r;U(mx(hole,-(sg-.16f)*(r>6?1:-1)+0*r)*.8f<1e8f?hole*.8f:0,WHITEP);
  float rib=mx(mx(sg-.38f,ab(y+.9f)*.7f-.85f),r-R-.4f);U(rib*.7f,STEEL);for(int k=1;k<5;k++)U(h2(r-k*R/4.f,y+1.3f)*.8f-.36f,STEEL);U(h2(r-R,y)*.8f-.62f,RUST);
  for(int k=0;k<3;k++){float a=k*TAU/3+.3f;U(cap(q,v3(cosf(a)*R*.92f,R*.40f,sinf(a)*R*.92f),v3(0,27,0),.42f),STEEL);}U(cyl(sub(q,v3(0,27,0)),2.1f,2.6f),RUST);U(cyl(sub(q,v3(0,-9.5f,0)),6,4),CONC);}
static void viaduct(V p){V q=sub(p,v3(-64,0,150));rot(&q.x,&q.z,.42f);float brk=mx(-(q.x-34+3*vn2(q.z*.5f,q.y*.4f,3)),0);float X=q.x;float deck=bx(sub(q,v3(-70,21,0)),104,1.3f,7);deck=mx(deck,X-30-3*vn2(q.z*.6f,q.y*.8f,3));float par=mx(mx(ab(ab(q.z)-6.8f)-.28f,ab(q.y-23)-1),X-29-2*vn2(q.z,q.y*.8f,5));U(mn(deck,par)*.8f,CONC);float x=rep(X,27);if(X<24)U(mx(mx(ab(x)-1.7f,ab(q.z)-3.8f),mx(q.y-20,-q.y-2)),CONC);if(X<24)U(bx(sub(v3(x,q.y,q.z),v3(0,19,0)),2.6f,1.2f,6.6f),CONC);V e=sub(q,v3(47,3,1));e=rZ(e,-.62f);U(bx(e,15,1.3f,7),CONC);U(brk*0+1e8f,CONC);}
void map(V p){
  if(L==1){static const float T[13][6]={{-330,520,30,24,150,.02f},{-245,470,22,22,205,-.03f},{-170,560,26,22,120,.01f},{-96,600,20,20,240,.045f},{-20,640,30,24,172,-.02f},{66,590,18,18,128,.0f},{132,540,24,22,218,-.05f},{215,560,26,20,150,.03f},{300,500,22,22,190,-.02f},{390,540,30,24,132,.03f},{-420,560,26,24,180,-.04f},{480,560,26,24,210,.02f},{12,820,26,26,300,.0f}};
    for(int i=0;i<13;i++)block(sub(p,v3(T[i][0],0,T[i][1])),T[i][2],T[i][3],T[i][4],i+1,T[i][5]);U(mx((p.y-10-24*fb2(p.x*.012f,p.z*.012f,5,4)*sst(400,560,p.z)+(vn2(p.x*.09f,p.z*.09f,7)-.5f)*7)*.6f,400-p.z),LEAF);return;}
  if(L==2){float g=gnd(p.x,p.z);float pool=h2((p.x+14)*.62f,(p.z-92)*1.0f)-17-4*vn2(p.x*.1f,p.z*.1f,3);U((p.y-g+2.6f*sst(3,-4,pool))*.75f,GRASS);if(pool<4)U(p.y+.95f-0,WATER);viaduct(p);dish(p);static const float T[5][6]={{-128,206,17,14,64,.03f},{118,232,16,15,82,-.05f},{168,190,15,13,52,.06f},{-186,186,17,15,88,-.02f},{6,300,20,16,58,.02f}};for(int i=0;i<5;i++)block(sub(p,v3(T[i][0],-1,T[i][1])),T[i][2],T[i][3],T[i][4],i+21,T[i][5]);forest(p,17,.62f,7,9,70,300,26);
    {V q=sub(p,v3(52,17,168));q=rZ(q,-.52f);tree(sub(p,v3(58,14,166)),24,77);tree(sub(p,v3(38,6,150)),13,78);}return;}
  // 前景：裂开的水泥台，长草，一台埋了半截的旧仪器，一块站牌
  float cr=fb2(p.x*1.1f,p.z*1.1f,4,5);float slab=bx(sub(p,v3(0,-1,PZ-6)),60,1,8.0f+.5f*vn2(p.x*1.3f,2,3));float ck=ab(rid(p.x*.42f,p.z*.62f,3,9)-.86f)*1.2f;slab=mx(slab,-mx(.022f-ck,-p.y-.12f));U(slab*.8f,CONC);
  {float x=p.x,z=p.z-PZ-1.6f;float moss=.05f+.30f*fb2(x*1.4f,z*2.2f,4,12)-.22f-.10f*ab(z)*0;float edge=sst(-3.2f,.6f,z)*.9f;U(mx((p.y-moss*edge-.02f*edge)*.7f,z-.9f),mx(moss,0)>.03f?MOSS:CONC);}
  // 草叶：一簇一簇
  if(p.y<1.05f&&p.z>PZ-1.6f){for(int e=0;e<4;e++){float c=.30f;int i=floorf(p.x/c)+(e&1),j=floorf(p.z/c)+(e>>1);float ox=(i+.7f*(hs(i,j,1)-.5f))*c,oz=(j+.7f*(hs(i,j,2)-.5f))*c;float den=sst(PZ-1.2f,PZ+1.7f,oz)*(.30f+.75f*sst(3,9,ab(ox)));if(hs(i,j,3)>den||oz>PZ+2.1f)continue;float h=.26f+.60f*hs(i,j,4)*(.5f+.5f*sst(2,8,ab(ox)));for(int b=0;b<6;b++){float a=hs(i*5+b,j,5)*TAU,l=h*(.6f+.5f*hs(i*5+b,j,6)),w=.30f*l;V r0=v3(ox+.05f*cosf(a*3),0,oz),r1=v3(ox+cosf(a)*w*.35f,l*.62f,oz+sinf(a)*w*.35f),r2=v3(ox+cosf(a)*w,l,oz+sinf(a)*w);U(mn(cap2(p,r0,r1,.022f,.018f),cap2(p,r1,r2,.018f,.004f))*.8f,GRASS);}if(hs(i,j,7)>.93f)U(sph(sub(p,v3(ox,h+.05f,oz)),.05f),FLOWER);}CELL(.16f,.02f);}else if(p.z>PZ-1.6f)CELL(p.y-1.05f,.05f);else CELL(PZ-1.6f-p.z,.05f);
  {V q=sub(p,v3(-6.6f,0,PZ+1.1f));q=rZ(q,.13f);q=rY(q,.32f);float d=bx(sub(q,v3(0,.55f,0)),.95f,.75f,.55f)-.03f;U(d,GREENP);U(cylz(sub(q,v3(-.32f,.74f,-.57f)),.36f,.07f),STEEL);U(cylz(sub(q,v3(-.32f,.74f,-.62f)),.30f,.04f),SCREEN);for(int k=0;k<4;k++)U(cylz(sub(q,v3(.30f+.2f*(k&1)*1.4f,.98f-.3f*(k>>1),-.58f)),.075f,.05f),DARK);U(bx(sub(q,v3(.44f,.42f,-.57f)),.30f,.09f,.03f),RUST);}
  {V q=sub(p,v3(6.9f,0,PZ+1.5f));q=rZ(q,-.10f);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*.85f,-.2f,0),v3(s*.85f,1.75f,0),.06f),RUST);U(bx(sub(q,v3(0,1.38f,-.04f)),1.05f,.40f,.03f),GREENP);}
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*12.6f,0,PZ+.9f));float d=bx(rZ(q,s*.05f),1.25f,5.6f,.9f);d-=.10f*vn3(mul(p,2),4);d=mx(d,p.y-4.6f-1.1f*vn2(p.x*1.2f,p.z,s+4)*2);U(d*.8f,CONC);for(int k=0;k<5;k++)U(cap(q,v3((k-2)*.45f,4,-.5f+.1f*k),v3((k-2)*.45f+.25f*sinf(k*2.1f),6.2f+.4f*k*(k&1),-.5f+.1f*k),.035f),RUST);}}
int layer(int k){YH=292;F=620;SUN=v3(-.74f,.52f,.10f);AMB=.50f;KEY=.70f;BOU=.18f;
  if(k==1){W=1240;H=330;X0=-620;Y0=0;CAM=v3(0,24,0);TMAX=1500;AOR=8;SHMAX=220;SHK=7;STEPS=420;KSTEP=.8f;return 1;}
  if(k==2){W=1500;H=420;X0=-750;Y0=100;CAM=v3(0,12.5f,0);TMAX=520;AOR=2.6f;SHMAX=90;SHK=8;STEPS=460;KSTEP=.8f;return 1;}
  if(k==9){STAGE AMB=.60f;KEY=.62f;W=1700;H=640;X0=-850;Y0=0;STEPS=460;KSTEP=.8f;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L<3&&(*m==CONC||*m==WHITEP)){float v=fb3(v3(p.x*.11f,p.y*.045f,p.z*.11f),4,11),up=cl(n.y,0,1);float th=.545f-.22f*up-.10f*sst(60,0,p.y);if(*m==WHITEP)th=.60f-.10f*up;if(v>th){*m=v>th+.07f?LEAF:LEAF2;*s=*s*(.72f+.7f*vn3(mul(p,L==1?.35f:1.1f),5))+.02f;return;}*s*=.80f+.30f*fb2(p.x*.2f+p.z*.2f,p.y*.35f,4,3);if(*m==CONC&&fb2(p.x*.5f+p.z*.5f,p.y*.06f,3,19)>.66f)*m=RUST;}
  if(*m==LEAF||*m==LEAF2){float w=L==1?.30f:1.0f;*s*=.66f+.72f*vn3(mul(p,w),5);}
  if(*m==GRASS&&L==2){*s*=.70f+.55f*vn2(p.x*.9f,p.z*.5f,5);if(vn2(p.x*.12f,p.z*.12f,15)>.62f&&hs((int)floorf(p.x*1.6f),(int)floorf(p.z*1.1f),6)>.86f)*m=FLOWER;}
  if(*m==WATER)*s=.30f;
  if(L==9){if(*m==CONC){float e=fb2(p.x*2.4f+p.y,p.z*2.4f+p.y*2,4,5);*s*=.78f+.42f*e;if(fb2(p.x*.8f,p.z*.8f+p.y,3,31)>.60f&&n.y>.6f)*m=MOSS;}if(*m==MOSS)*s*=.7f+.6f*vn2(p.x*9,p.z*9,4);if(*m==GREENP){*s*=.86f+.25f*fb2(p.x*3,p.y*3,3,3);if(fb2(p.x*2.2f+4,p.y*2.6f,4,8)>.60f)*m=RUST;}if(*m==SCREEN)*s=.2f+.5f*cl(n.y*.5f+.5f,0,1);}}

// 冰湖上的流星雨：黑冰、裂纹、冻在里头的气泡，四面雪山
#include "rm.h"
enum{SNOW=1,ROCK,CRACK,CRACK2,BUB,PINE,WOOD,LAMP,DARK,IRON,ICE,CLOTH,BARK};
static float mt(float x,float z){float r=rid(x*.00042f+3.1f,z*.00042f+1.7f,7,3);float e=sst(2300,5200,z)*(.55f+.75f*sst(500,3600,ab(x+200)));return 40+2050*r*r*e-120+90*fb2(x*.004f,z*.004f,3,9)*e;}
static float pine(V p,float h,int s){float r=h2(p.x,p.z),y=p.y/h;float k=5.5f;float t=fr(y*k),w=(1-y)*h*.20f*(.62f+.55f*(1-t));float an=atan2f(p.z,p.x);w*=.86f+.22f*sinf(an*7+s+floorf(y*k)*2.1f);return mx((r-w)*.6f,mx(h*.10f-p.y,p.y-h));}
// 二维沃罗诺伊边：到最近格边的距离
static float edge(float x,float y,int s,float*id){int I=floorf(x),J=floorf(y);float b1=9,b2=9;float bx_=0,by_=0;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float u=I+i+.5f+.86f*(hs(I+i,J+j,s)-.5f),v=J+j+.5f+.86f*(hs(I+i,J+j,s+1)-.5f);float d=h2(x-u,y-v);if(d<b1){b2=b1;b1=d;bx_=I+i;by_=J+j;}else if(d<b2)b2=d;}*id=hs((int)bx_,(int)by_,s+5);return b2-b1;}
void map(V p){
  if(L==1){U((p.y-mt(p.x,p.z))*.42f,SNOW);return;}
  if(L==2){ // 对岸：雪坡、松林、一间亮灯的小屋
    float g=-1.5f+13*sst(210,330,p.z+26*vn2(p.x*.02f,1,3))+4*fb2(p.x*.03f,p.z*.03f,4,6)*sst(200,260,p.z);U((p.y-g)*.7f,SNOW);if(p.y<g+24){for(int e=0;e<4;e++){float c=9.5f;int i=floorf(p.x/c)+(e&1),j=floorf(p.z/c)+(e>>1);float ox=(i+.6f*(hs(i,j,1)-.5f))*c,oz=(j+.6f*(hs(i,j,2)-.5f))*c;if(oz<236||oz>330||hs(i,j,3)>.30f+.55f*vn2(ox*.012f,oz*.02f,8)||h2(ox-118,oz-240)<20)continue;float gy=-1.5f+13*sst(210,330,oz+26*vn2(ox*.02f,1,3));float h=9+11*hs(i,j,4);U(pine(sub(p,v3(ox,gy,oz)),h,i*7+j),PINE);}CELL(4.6f,.2f);}else CELL(p.y-g-23,.5f);
    {V q=sub(p,v3(118,-1.0f,226));U(bx(sub(q,v3(0,2.4f,0)),4.6f,2.6f,3.4f),WOOD);{V r=sub(q,v3(0,5,0));float a=mx(ab(r.z)*.78f+r.y*.72f-2.9f,mx(-r.y-.2f,ab(r.x)-5.3f));U(a*.8f,WOOD);float b=mx(ab(ab(r.z)*.78f+r.y*.72f-3.3f)-.42f,mx(-r.y-.7f,ab(r.x)-5.5f));U(b*.8f,SNOW);}U(bx(sub(q,v3(-1.6f,2.6f,-3.4f)),.85f,.85f,.12f),LAMP);U(bx(sub(q,v3(1.7f,2.0f,-3.4f)),.75f,1.5f,.12f),DARK);U(bx(sub(q,v3(2.6f,8.4f,1)),.5f,1.9f,.5f),ROCK);}return;}
  if(L==3){U(p.y,ICE);return;}
  // 前景：小雪橇、马灯、冰窟窿旁边的铁钎
  {V q=sub(p,v3(-5.6f,0,PZ+.6f));q=rY(q,.32f);for(int s=-1;s<=1;s+=2){U(mx(bx(sub(q,v3(0,.05f,s*.34f)),.95f,.03f,.035f),0),IRON);U(cap(q,v3(-.95f,.05f,s*.34f),v3(-1.18f,.30f,s*.34f),.035f),IRON);for(int k=-1;k<=1;k++)U(cap(q,v3(k*.6f,.05f,s*.34f),v3(k*.6f,.30f,s*.34f),.03f),WOOD);}for(int k=-2;k<=2;k++)U(bx(sub(q,v3(0,.33f,k*.17f)),.95f,.025f,.07f),WOOD);U(bx(sub(q,v3(.35f,.56f,0)),.42f,.22f,.30f)-.03f,CLOTH);
    V l=sub(q,v3(-.52f,.36f,0));U(cyl(sub(l,v3(0,.05f,0)),.13f,.05f),IRON);U(cyl(sub(l,v3(0,.24f,0)),.095f,.13f),LAMP);U(cyl(sub(l,v3(0,.41f,0)),.11f,.035f),IRON);for(int k=0;k<4;k++){float a=k*PI/2+.5f;U(cap(l,v3(cosf(a)*.12f,.08f,sinf(a)*.12f),v3(cosf(a)*.11f,.40f,sinf(a)*.11f),.016f),IRON);}U(torz(sub(l,v3(0,.54f,0)),.10f,.014f),IRON);}
  {V q=sub(p,v3(5.9f,0,PZ+.9f));U(cap(q,v3(0,0,0),v3(.24f,1.55f,0),.032f),IRON);U(cap(q,v3(.17f,1.52f,0),v3(.33f,1.60f,0),.05f),WOOD);for(int k=0;k<6;k++)U(bx(rY(sub(q,v3(-.9f+.32f*cosf(k*1.1f),.06f,.1f+.3f*sinf(k*1.1f))),k*.9f),.13f,.09f,.11f)-.02f,SNOW);}
  for(int s=-1;s<=1;s+=2)for(int k=0;k<6;k++){float a=hs(k,s+3,1),b=hs(k,s+3,2),c=hs(k,s+3,3);V q=sub(p,v3(s*(8.6f+a*6.4f),.10f,PZ+1.7f+b*1.6f));q=rZ(q,(c-.5f)*1.1f);q=rY(q,a*3);U(bx(q,.55f+.5f*b,.16f+.62f*c*a,.45f)-.04f,CRACK2);}}
int layer(int k){YH=292;F=620;SUN=v3(.35f,.62f,-.35f);AMB=.42f;KEY=.5f;
  if(k==1){W=1240;H=230;X0=-620;Y0=70;CAM=v3(0,30,0);TMIN=1800;TMAX=11000;SHMAX=2600;SHK=9;AOR=90;STEPS=420;EPS=.001f;SUN=v3(.70f,.40f,-.30f);AMB=.36f;KEY=.80f;return 1;}
  if(k==2){W=1400;H=120;X0=-700;Y0=200;CAM=v3(0,3.4f,0);TMAX=520;SHMAX=60;AOR=2;STEPS=460;return 1;}
  if(k==3){STAGE W=1760;H=348;X0=-880;Y0=292;TMAX=1200;STEPS=300;SHAD=0;return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=260;KSTEP=.85f;AMB=.34f;KEY=.42f;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L==1){float v=fb2(p.x*.0022f,p.z*.0022f+p.y*.003f,5,12);if(n.y<.60f+.22f*v)*m=ROCK;*s*=.86f+.24f*v;return;}
  if(L==2){if(*m==PINE){if(n.y>.25f&&vn3(mul(p,1.3f),4)>.36f){*m=SNOW;}*s*=.8f+.3f*vn3(mul(p,2),6);}if(*m==WOOD&&fr(p.y/.7f)<.16f)*s*=.6f;if(*m==SNOW&&p.y<-.9f)*m=0;return;}
  if(L==3){ // 冰面：没有东西的地方留空，好映出天空
    float px=t/F*1.1f,x=p.x,z=p.z,e=.55f*(fb2(x*.5f,z*.5f,3,4)-.5f);*m=0;*s=0;float id,a;
    // 雪：风吹成一条条
    float w=fb2(x*.10f+z*.05f,z*.32f,5,21)+.20f*(fb2(x*.8f,z*1.6f,3,8)-.5f);float th=.605f-.05f*sst(20,120,z);if(w>th){*m=SNOW;*s=.36f+.5f*cl((w-th)*7,0,1)+.12f*(vn2(x*3,z*5,2)-.5f);return;}
    // 三种粗细的裂纹；粗的往下看得到一片白墙
    a=edge(x*.115f+e*.4f,z*.115f+e*.3f,31,&id);float q=mx(.013f,px*.115f*1.05f);if(a<q){*m=CRACK;*s=.95f;return;}
    {float a2=edge((x+x/z*.7f)*.115f+e*.4f,(z+.7f)*.115f+e*.3f,31,&id);if(a2<.035f&&z<60){float k=cl(a/.09f,0,1);*m=CRACK2;*s=.62f-.42f*k+.1f*vn2(x*6,z*2,3);if(k<1&&hs((int)floorf(x*9),(int)floorf(z*5),2)>k*.7f)return;*m=0;}}
    a=edge(x*.40f+e*1.3f,z*.40f-e*1.1f,51,&id);if(a<mx(.011f,px*.40f*.80f)&&id>.40f&&z<60){*m=CRACK2;*s=.66f;return;}
    a=edge(x*1.15f+e*2,z*1.15f+e,71,&id);if(a<mx(.016f,px*1.15f*.32f)&&id>.66f&&z<26&&vn2(x*.35f,z*.35f,6)>.52f){*m=CRACK2;*s=.44f;return;}
    // 气泡：一摞一摞的白圆片
    if(z<34){for(int k=0;k<4;k++){float c=.62f,dy=.10f*k;float X=x+x/z*0+dy*.6f*(x/z),Z=z+dy*2.6f;int i=floorf(X/c),j=floorf(Z/c);if(hs(i,j,91)>.30f*sst(.40f,.66f,vn2(x*.16f+3,z*.16f,14)))continue;float r=(.07f+.17f*hs(i,j,92))*(1-.13f*k),u=X-(i+.5f+.4f*(hs(i,j,93)-.5f))*c,v=Z-(j+.5f+.4f*(hs(i,j,94)-.5f))*c,d=h2(u,v);if(d<r){*m=BUB;*s=(.86f-.17f*k)*(d>r*.78f?1:.62f);return;}}}
    return;}
  if(*m==WOOD)*s*=.8f+.3f*vn2(p.x*3,p.y*20+p.z*20,3);}

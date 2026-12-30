// 一万盏河灯：石峰、雾、河，灯往上游漂
#include "rm.h"
enum{ROCK=1,TREE,STONE,WOOD,PAPER,RED,ROPE,BARK,LEAF,BAMB,LIT,INK,DARK,HATS,SKINM,CLOTH,MOSS,LA=30,LB};
static float PH=0;
static float peak(V p,float h,float r,int s){ // 一座石峰：直上直下，顶上圆，腰里有沟
  float y=p.y/h;float an=atan2f(p.z,p.x);float R=r*(1.02f-.30f*y-.52f*powf(cl(y,0,1),6))*(1+.16f*sinf(an*2+s)+.08f*sinf(an*5+s*2.3f));float d=mx(h2(p.x,p.z)-R,p.y-h);d=smax(d,ell(v3(p.x,p.y-h*.30f,p.z),v3(r*1.8f,h*.72f,r*1.8f)),r*.3f);
  return d-(fb3(v3(p.x*.10f,p.y*.055f,p.z*.10f),4,s)-.5f)*r*.62f;}
void map(V p){
  if(L==1||L==2){float c=L==1?86:58;for(int e=-1;e<=1;e++){int i=roundf(p.x/c)+e;if(L==2&&ab(i)<2)continue;float z=L==1?640+190*hs(i,2,3):250+60*hs(i,2,9),x=i*c+c*.4f*(hs(i,1,L)-.5f)+(L==2?(i>0?-14:14):0);float h=(L==1?90+130*hs(i,3,3):58+54*hs(i,3,9)),r=(L==1?26+15*hs(i,4,3):17+8*hs(i,4,9));V q=sub(p,v3(x,-3,z));float b=mx(h2(q.x,q.z)-r*2.1f,q.y-h*1.2f);if(b>r*.5f)CELL(b,.5f);else U(peak(q,h,r,i*7+L)*.55f,ROCK);
      V w=sub(p,v3(x+c*.45f,-3,z+30));float h_=h*.42f;float b2=mx(h2(w.x,w.z)-r*1.9f,w.y-h_*1.2f);if(b2>r*.5f)CELL(b2,.5f);else U(peak(w,h_,r*.9f,i*11+L)*.55f,ROCK);}
    if(L==2){float bank=6+5*fb2(p.x*.03f,p.z*.05f,3,2);U((p.y-(ab(p.x)>70+30*vn2(p.z*.02f,1,3)?bank*sst(70,100,ab(p.x)):-3))*.6f,TREE);
      for(int k=0;k<7;k++){static const float X[7]={-104,-92,-118,98,112,126,-134};V q=sub(p,v3(X[k],5,205+12*(k%3)));if(h2(q.x,q.z)<10){float a=3.6f,b=2.8f,h=2.7f;U(bx(sub(q,v3(0,h/2,0)),a,h/2,b),WOOD);U(bx(sub(q,v3((k%2)*1.2f-.6f,1.3f,-b)),.62f,.7f,.08f),LIT);float t=mx(ab(q.z)*.62f+(q.y-h)*.78f-(b+.9f)*.62f,mx(ab(q.x)-a-.8f,h-.2f-q.y));U(t,DARK);}else CELL(h2(q.x,q.z)-9,.3f);}}
    return;}
  if(L>=11&&L<=14){ // 乌篷船，船头挂灯，撑篙的人
    V q=rY(p,-.18f);float x=q.x;float hl=mx(ell(sub(q,v3(0,.62f,0)),v3(3.3f,.70f+.05f*x*x*.35f,.62f)),q.y-.52f-.055f*x*x);U(hl*.7f,WOOD);U(mx(ab(q.y-.52f-.055f*x*x)-.03f,ell(sub(q,v3(0,.62f,0)),v3(3.35f,1.4f,.66f)))*.7f,DARK);float cv=mx(ab(h2(q.y-.50f,q.z)-.68f)-.035f,mx(ab(x-.35f)-1.05f,.5f-q.y));U(cv,BAMB);U(mx(h2(q.y-.5f,q.z)-.62f,ab(x-.35f)-.9f),DARK);
    float st=.10f*sinf(PH*TAU);V m=sub(q,v3(2.15f,.78f,0));U(cap2(m,v3(0,0,0),v3(-.08f+st*.5f,.52f,0),.15f,.13f),CLOTH);U(cap2(m,v3(-.08f+st*.5f,.52f,0),v3(-.14f+st,.98f,0),.15f,.14f),CLOTH);U(sph(sub(m,v3(-.16f+st,1.22f,0)),.12f),SKINM);U(frus(sub(m,v3(-.16f+st,1.33f,0)),.30f,.02f,.08f),HATS);U(cap2(m,v3(-.14f+st,.95f,-.1f),v3(.18f+st*.6f,1.10f,-.2f),.05f,.04f),CLOTH);U(cap2(m,v3(-.14f+st,.95f,.1f),v3(.24f+st*.4f,.72f,-.1f),.05f,.04f),CLOTH);U(cap(m,v3(.04f+st*1.6f,2.5f,-.2f),v3(.62f-st*.6f,-1.2f,-.2f),.022f),BAMB);
    U(cap(q,v3(-2.5f,.8f,0),v3(-2.62f,1.72f,0),.025f),WOOD);U(cap(q,v3(-2.62f,1.72f,0),v3(-2.98f,1.76f,0),.018f),WOOD);U(ell(sub(q,v3(-2.98f,1.48f,0)),v3(.15f,.19f,.15f)),LA);return;}
  if(L>=21&&L<=26){ // 河灯：莲花的和方的
    float k=(L-21)/2;(void)k;if(L&1){U(mx(ab(p.y-.05f)-.03f,h2(p.x,p.z)-.46f),LEAF);for(int r=0;r<2;r++){V e=p;rot(&e.x,&e.z,r*.32f);pol(&e.x,&e.z,9-r*2);float R=.46f-.13f*r,H=.24f+.16f*r;float d=smin(cap2(e,v3(.08f,.06f,0),v3(R,.10f+H*.4f,0),.05f,.11f),cap2(e,v3(R,.10f+H*.4f,0),v3(R+.05f-.08f*r,.10f+H,0),.11f,.01f),.05f);U(d*.8f,LB);}U(ell(sub(p,v3(0,.36f,0)),v3(.07f,.15f,.07f)),LIT);}
    else{V q=rY(p,.5f);U(bx(sub(q,v3(0,.05f,0)),.36f,.04f,.36f),WOOD);U(pyr(sub(q,v3(0,.38f,0)),.24f,.31f,.29f),LA);for(int a=0;a<4;a++){V e=rY(q,a*PI/2+PI/4);U(cap(e,v3(.24f*1.414f,.09f,0),v3(.31f*1.414f,.67f,0),.022f),WOOD);}}return;}
  // 前景：码头的石阶、系船的木桩、柳树、写字的小案、一摞还没点的灯
  U(bx(sub(p,v3(0,-1,PZ-6)),60,1,7.7f),STONE);for(int i=0;i<3;i++)U(bx(sub(p,v3(0,-.16f-.17f*i,PZ+1.9f+.34f*i)),60,.10f,.24f)-.01f,STONE);
  for(int i=0;i<7;i++){static const float X[7]={-12.4f,-6.2f,-5.7f,4.9f,9.1f,9.7f,15.3f};V q=sub(p,v3(X[i],0,PZ+1.55f));float h=.62f+.3f*hs(i,1,3);U(cap2(q,v3(0,-.4f,0),v3(.03f,h,0),.105f,.09f),WOOD);U(tor(sub(q,v3(0,h*.62f,0)),.11f,.035f),ROPE);}
  {float x=cl((p.x-4.9f)/4.2f,0,1);U(len(sub(p,v3(4.9f+4.2f*x,.52f-.42f*4*x*(1-x),PZ+1.55f)))-.028f,ROPE);x=cl((p.x+12.4f)/6.2f,0,1);U(len(sub(p,v3(-12.4f+6.2f*x,.55f-.46f*4*x*(1-x),PZ+1.55f)))-.028f,ROPE);}
  {V q=sub(p,v3(7.1f,0,PZ+.75f));U(bx(sub(q,v3(0,.46f,0)),.92f,.035f,.40f)-.012f,WOOD);for(int s=-1;s<=1;s+=2)U(bx(sub(q,v3(s*.76f,.22f,0)),.05f,.22f,.32f),WOOD);for(int i=0;i<3;i++)U(bx(rY(sub(q,v3(-.42f+.36f*i,.505f,-.04f)),.14f*(i-1)),.11f,.008f,.24f),PAPER);U(bx(sub(q,v3(.62f,.53f,.02f)),.12f,.025f,.17f),INK);U(cap2(q,v3(.52f,.56f,-.12f),v3(.74f,.60f,.16f),.016f,.012f),BAMB);U(ell(sub(q,v3(-.76f,.66f,.12f)),v3(.12f,.16f,.12f)),LA);}
  {V q=sub(p,v3(-7.9f,0,PZ+.9f));for(int i=0;i<9;i++){int r=i/3;V b=sub(q,v3(-.72f+(i%3)*.62f+.10f*(r&1),.22f+r*.44f,.05f*((i*7)%3-1)));U(pyr(rY(b,.2f*((i*5)%3-1)),.20f,.25f,.20f),i==4||i==8?LA:PAPER);}}
  // 柳：左右各一棵，枝条垂下来
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*11.6f,0,PZ+.4f));q.x*=s;float d=cap2(q,v3(0,-.1f,0),v3(-.35f,2.6f,.1f),.34f,.24f);d=smin(d,cap2(q,v3(-.35f,2.6f,.1f),v3(-1.6f,5.6f,0),.24f,.13f),.15f);d=smin(d,cap2(q,v3(-.35f,2.6f,.1f),v3(.9f,5.8f,.3f),.22f,.12f),.15f);U(d-.03f*vn3(v3(q.x*6,q.y*2,q.z*6),3),BARK);
    if(p.y>1.0f&&ab(q.x+.6f)<5.4f){float c=.27f;for(int e=0;e<3;e++){float u=q.x+e*c*.333f;int i=roundf(u/c);float hx=i*c-e*c*.333f;float len_=1.7f+2.9f*powf(hs(i,e,s+4),1.3f),top=6.75f-.024f*(hx+.6f)*(hx+.6f),zz=(hs(i,e,s+9)-.5f)*1.7f;float t=cl((top-q.y)/len_,0,1);float sw=.10f*sinf(t*4+i)*t;float r=h2(q.x-hx-sw,q.z-zz);float lf=.010f+.036f*ab(sinf(q.y*13+i*2.1f+e))*(1-t*.5f);U(mx(r-lf,mx(q.y-top,top-len_-q.y))*.7f,LEAF);}CELL(.07f,.02f);U(ell(sub(q,v3(-.6f,6.9f,0)),v3(5.0f,.95f,1.5f))+.5f*(vn3(mul(q,2.6f),5)-.2f),LEAF);}else CELL(mx(ab(q.x+.6f)-5.4f,1.0f-p.y),.1f);}}
int layer(int k){YH=292;F=620;SUN=v3(.42f,.50f,-.30f);AMB=.44f;KEY=.36f;BOU=.16f;SHAD=0;
  if(k==1){W=1240;H=330;X0=-620;Y0=0;CAM=v3(0,9,0);TMAX=1000;AOR=12;STEPS=360;KSTEP=.8f;return 1;}
  if(k==2){W=1500;H=340;X0=-750;Y0=0;CAM=v3(0,9,0);TMAX=360;AOR=6;STEPS=460;KSTEP=.8f;return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=560;KSTEP=.8f;AMB=.50f;KEY=.34f;SUN=v3(-.3f,.6f,-.5f);return 1;}
  ORTHO=1;YH=0;TMAX=20;AOR=.2f;STEPS=180;KSTEP=.8f;AMB=.42f;KEY=.42f;CAM=v3(0,0,-8);
  if(k>=11&&k<=14){PH=(k-11)/4.f;F=19;W=140;H=80;X0=-68;Y0=-68;return 1;}
  if(k==21||k==22){F=22;W=28;H=20;X0=-14;Y0=-18;return 1;}if(k==23||k==24){F=13;W=18;H=13;X0=-9;Y0=-11;return 1;}if(k==25||k==26){F=7;W=10;H=8;X0=-5;Y0=-6;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L<=2){if(*m==ROCK){float k=L==1?.10f:.17f;float g=fb3(v3(p.x*k,p.y*k*.42f,p.z*k),4,11);float v=fb3(mul(p,k*2.2f),3,5);*s*=.62f+.62f*fb3(v3(p.x*k*3,p.y*k*.7f,p.z*k*3),3,7);if(n.y>.42f||v>.52f-.10f*g+ (n.y<0?.3f:0)){*m=TREE;*s=*s*.7f+.10f*v;}}
    if(*m==TREE)*s*=.60f+.7f*vn3(mul(p,L==1?.30f:.55f),6);*s+=(L==1?.10f:.34f)*expf(-mx(p.y,0)/(L==1?16:9.f));return;}
  if(*m==LA){*s=.42f+.42f*expf(-powf((L==9?fr(p.y*3):p.y-.3f)*1.4f,2))+.12f*cl(-n.z,0,1);return;}if(*m==LB){*s=.34f+.62f*cl(1-p.y*1.35f,0,1);return;}
  if(L==9){if(*m==STONE){float q=1.35f;int j=floorf(p.z/.62f);float u=p.x/q+.5f*(j&1);*s*=.72f+.30f*hs((int)floorf(u),j,4)+.16f*(fb2(p.x*3,p.z*4,3,5)-.5f);if(n.y>.7f&&(fr(u)<.03f||fr(p.z/.62f)<.06f))*s*=.5f;if(p.y<-.05f)*s+=.10f;if(fb2(p.x*1.3f,p.z*2+p.y*3,4,9)>.60f)*m=MOSS;}if(*m==WOOD||*m==BARK)*s*=.76f+.34f*vn3(v3(p.x*9,p.y*2,p.z*9),4);if(*m==LEAF)*s*=.62f+.62f*vn3(mul(p,5),4);if(*m==PAPER){*s=*s*1.05f+.06f;if(p.y>.49f&&p.y<.53f&&ab(rep(p.x,.075f))<.016f&&vn2(p.z*26,floorf(p.x/.075f),4)>.42f)*s*=.35f;}
    float g=0;static const float G[3][3]={{-7.2f,.9f,PZ+.6f},{6.3f,.7f,PZ+.6f},{0,-.2f,PZ+4}};for(int i=0;i<3;i++){V l=sub(v3(G[i][0],G[i][1],G[i][2]),p);float d=len(l);g+=(i==2?.0f:.62f)/(1+d*d*.42f)*cl(.3f+.7f*dot(n,mul(l,1/d)),0,1);}*s+=g*.7f+.16f*cl(n.z,0,1);}}

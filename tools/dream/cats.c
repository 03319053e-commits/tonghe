// 全世界猫的夜行：同一条路，从近处的女儿墙拐上屋脊，横过月亮前面，再顺着长墙一直走到山顶。
// 整幅画只有一个镜头；路上每一点的远近都是真的，猫有多大由它算出来
#include "rm.h"
enum{TILE=1,WALL,BRICK,COPPER,LIT,DARK,WOOD,IRON,GOLD,SNOWY,CLAY,LEAF,LAMP,CLOTH,FLOOR,MILK,EYE=20,NOSE,LAN,ROPE,GROUND,STONE,COPE,FUR=32}; // FUR+位：1 条纹 2 肚白 4 重点色 8 花斑一 16 花斑二
static float PH=0,HD=0;static int POSE=0;
static float seg3(V p,V a,V b,V c,V d,float r0,float r1,float r2,float r3){float q=cap2(p,a,b,r0,r1);q=smin(q,cap2(p,b,c,r1,r2),.03f);return smin(q,cap2(p,c,d,r2,r3),.02f);}
static float paw(V p,float hx,float hz,float o,int fore){float t=fr(PH+o),fx,ly=0;if(t<.64f)fx=mixf(-.17f,.19f,t/.64f);else{float u=(t-.64f)/.36f;fx=mixf(.19f,-.17f,u*u*(3-2*u));ly=.10f*sinf(u*PI);}
  V A=v3(hx+fx,.045f+ly,hz);if(fore){V H=v3(hx+.04f,.56f,hz*.9f),E=v3(hx+.08f+fx*.35f,.33f+ly*.3f,hz),W=v3(hx+fx*.92f+.03f,.12f+ly,hz);return smin(seg3(p,H,E,W,A,.105f,.068f,.050f,.050f),ell(sub(p,v3(A.x-.035f,A.y-.005f,hz)),v3(.075f,.043f,.05f)),.02f);}
  V H=v3(hx,.58f,hz*.9f),E=v3(hx-.09f+fx*.45f,.37f+ly*.4f,hz),W=v3(hx+.10f+fx*.85f,.20f+ly*.9f,hz);return smin(seg3(p,H,E,W,A,.155f,.085f,.048f,.048f),ell(sub(p,v3(A.x-.03f,A.y-.005f,hz)),v3(.08f,.043f,.05f)),.02f);}
static int BIT;static float TK; // 记下在猫身上哪里，好画花纹
static void cat(V p){float bob=.012f*sinf(PH*TAU*2);V q=p;q.y-=bob;float d;
  if(POSE==0){d=cap2(q,v3(-.36f,.60f,0),v3(.36f,.61f,0),.165f,.175f);d=smin(d,ell(sub(q,v3(-.36f,.56f,0)),v3(.20f,.19f,.145f)),.08f);d=smin(d,cap2(q,v3(-.42f,.66f,0),v3(-.60f,.84f,0),.15f,.125f),.08f);
    for(int s=-1;s<=1;s+=2){d=smin(d,paw(p,-.36f,s*.095f,s>0?.25f:.75f,1),.045f);d=smin(d,paw(p,.40f,s*.10f,s>0?0:.5f,0),.05f);}
    // 尾巴竖着，尖上吊一盏灯
    float w=.05f*sinf(PH*TAU);V a=v3(.50f,.68f,0),b=v3(.70f,.84f,w*.3f),c=v3(.76f,1.12f,w*.7f),e=v3(.70f+w,1.38f,w),f=v3(.84f+w,1.52f,w);float t=cap2(q,a,b,.07f,.058f);t=smin(t,cap2(q,b,c,.058f,.050f),.04f);t=smin(t,cap2(q,c,e,.05f,.045f),.03f);t=smin(t,cap2(q,e,f,.045f,.035f),.03f);if(t<d&&q.x>.55f)TK=1;d=smin(d,t,.05f);
    V l=sub(q,v3(.86f+w*1.6f,1.36f,w));U(cap(q,f,v3(.86f+w*1.6f,1.48f,w),.010f),ROPE);if(L>=100){U(ell(l,v3(.090f,.115f,.090f)),LAN);U(cyl(sub(l,v3(0,.115f,0)),.05f,.014f),ROPE);U(cyl(sub(l,v3(0,-.115f,0)),.05f,.014f),ROPE);}
  }else{ // 坐着，背对月亮，回过头来看人
    d=ell(sub(q,v3(.06f,.30f,0)),v3(.27f,.30f,.22f));d=smin(d,ell(sub(q,v3(-.05f,.58f,0)),v3(.18f,.27f,.155f)),.12f);d=smin(d,cap2(q,v3(-.08f,.74f,0),v3(-.14f,.90f,0),.12f,.10f),.06f);for(int s=-1;s<=1;s+=2){d=smin(d,cap2(p,v3(-.13f,.52f,s*.08f),v3(-.18f,.05f,s*.075f),.075f,.045f),.05f);d=smin(d,ell(sub(p,v3(.02f,.07f,s*.16f)),v3(.17f,.07f,.08f)),.05f);}
    float t=1e9f;V a=v3(.28f,.08f,.02f);for(int i=1;i<7;i++){float an=i*.45f;V b=v3(.28f+.20f*sinf(an),.07f+.012f*i,-.36f*(1-cosf(an))*.8f);t=mn(t,cap2(p,a,b,.062f-.004f*i,.058f-.004f*i));a=b;}if(t<d)TK=1;d=smin(d,t,.04f);}
  V h=POSE?v3(-.17f,1.03f,0):v3(-.75f,.93f+.008f*sinf(PH*TAU*2+1),0);float hk=1.46f;V k=mul(sub(q,h),1/hk);if(POSE)k=rY(k,-1.02f);else k=rY(k,.20f);float hd=ell(k,v3(.158f,.142f,.162f));hd=smin(hd,ell(sub(k,v3(-.128f,-.048f,0)),v3(.070f,.052f,.085f)),.05f);for(int s=-1;s<=1;s+=2)hd=smin(hd,sph(sub(k,v3(-.07f,-.045f,s*.085f)),.070f),.04f);
  for(int s=-1;s<=1;s+=2){V e=sub(k,v3(.02f,.095f,s*.088f));e=rX(e,s*.22f);e=rY(e,s*.95f);float ty=cl(e.y/.165f,0,1),w=.108f*(1-ty)+.010f;float er=mx(h2(e.x*1.55f,e.z)-w,mx(-e.y-.05f,e.y-.165f));er=mx(er,-ell(sub(e,v3(-.062f,.05f,0)),v3(.040f,.074f,.056f)));hd=smin(hd,er*.6f,.022f);}hd*=hk;
  if(hd<d&&TK==0)TK=2;d=smin(d,hd,.045f);U(d,FUR);
  for(int s=-1;s<=1;s+=2){V e=sub(k,v3(-.128f,.020f,s*.074f));U(ell(e,v3(.032f,.036f,.042f))*hk,EYE);}U(ell(sub(k,v3(-.194f,-.030f,0)),v3(.014f,.012f,.018f))*hk,NOSE);if(!POSE)U(mx(tor(rZ(sub(q,v3(-.56f,.765f,0)),.80f),.118f,.022f),0),CLOTH);else U(tor(sub(q,v3(-.11f,.83f,0)),.115f,.022f),CLOTH);}
// —— 屋顶 ——
static int NOB=0; // 正脊两头要不要圆球
static void hip(V p,float a,float b,float h,float up){ // 飞檐：四面坡，檐角翘起来，正脊压着瓦
  float ex=ab(p.x)-a,ez=ab(p.z)-b;float cr=up*powf(cl(ab(p.x)/a,0,1.05f),6)*powf(cl(ab(p.z)/b,0,1.05f),6)+up*.35f*powf(cl(ab(p.x)/a,0,1.05f),6);float y=p.y-cr;float t=cl(y/h,0,1);float in=t*(1.35f-.35f*t);float dx=ex+in*b*.82f,dz=ez+in*b*.96f;float d=mx(mx(dx,dz),mx(-y,y-h));d=mx(d,-mx(mx(dx,dz)+.5f,y-.0f));U(d*.55f,TILE);U(mx(mx(ab(p.z)-.34f,ab(p.x)-(a-b*.80f)),ab(p.y-h-.2f-.25f*powf(cl(ab(p.x)/(a-b*.8f),0,1),4))-.42f)*.8f,TILE);if(!NOB)for(int s=-1;s<=1;s+=2)U(sph(sub(p,v3(s*(a-b*.8f),h+.9f,0)),.55f),TILE);}
static void house(V p,float a,float b,float h,int id,int kind){V q=sub(p,v3(0,h/2-8,0));U(bx(q,a,h/2+8,b),kind==1?BRICK:WALL);V r=sub(p,v3(0,h,0));
  if(kind==0)hip(r,a+1.6f,b+1.6f,3.6f,1.5f);
  else if(kind==1){float t=mx(ab(r.z)*.80f+r.y*.60f-(b+.4f)*.80f,mx(ab(r.x)-a-.4f,-r.y));U(t,TILE);for(int k=-1;k<=1;k++){V c=sub(r,v3(k*a*.66f,b*.55f,-b*.52f));U(bx(c,.9f,1.0f,1.3f),WALL);U(bx(sub(c,v3(0,-.05f,-1.3f)),.55f,.62f,.06f),LIT);U(mx(ab(c.x)*.7f+(c.y-1.0f)*.7f-.95f,mx(ab(c.z)-1.5f,.9f-c.y)),TILE);}for(int s=-1;s<=1;s+=2){V c=sub(r,v3(s*a*.80f,b*1.15f,.4f));U(bx(c,.85f,2.1f,.6f),BRICK);for(int e=-1;e<=1;e++)U(cyl(sub(c,v3(e*.52f,2.5f,0)),.18f,.45f),CLAY);}}
  else if(kind==2){U(mx(bx(sub(r,v3(0,.4f,0)),a+.1f,.5f,b+.1f),-bx(sub(r,v3(0,.8f,0)),a-.5f,.6f,b-.5f)),WALL);V c=sub(r,v3(a*.2f,.4f,0));U(mx(sph(c,b*.78f),-c.y),WALL);U(cap2(c,v3(0,b*.76f,0),v3(0,b*.76f+1.6f,0),.14f,.03f),GOLD);}
  else if(kind==3){V c=r;U(cyl(sub(c,v3(0,2.6f,0)),2.5f,2.8f),WALL);V o=sub(c,v3(0,7.4f,0));float yy=o.y,rr=h2(o.x,o.z),R=yy<0?2.9f*sqrtf(mx(0,1-powf(yy/2.9f,2))):2.9f*powf(mx(0,1-yy/5.4f),1.25f)+.0f;float fl=.08f*ab(sinf(atan2f(o.z,o.x)*6+yy*.6f));U(mx((rr-R-fl)*.55f,mx(-2.2f-yy,yy-5.6f)),COPPER);U(cap2(o,v3(0,5,0),v3(0,7.6f,0),.12f,.03f),GOLD);U(sph(sub(o,v3(0,6.1f,0)),.28f),GOLD);U(tor(sub(o,v3(0,-2.2f,0)),2.5f,.25f),GOLD);for(int k=0;k<8;k++){float an=k*TAU/8+.4f;U(bx(sub(rY(sub(c,v3(0,2.8f,0)),-an),v3(0,0,-2.5f)),.42f,1.1f,.08f),LIT);}}
  else if(kind==4){for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap(r,v3(s*1.5f,0,e*1.5f),v3(s*1.3f,3.6f,e*1.3f),.13f),WOOD);U(cyl(sub(r,v3(0,5.2f,0)),2.0f,1.7f),WOOD);U(frus(sub(r,v3(0,7.6f,0)),2.3f,.15f,.75f),TILE);for(int k=0;k<4;k++)U(tor(sub(r,v3(0,3.9f+k*.8f,0)),2.02f,.05f),IRON);U(mx(bx(sub(r,v3(0,.3f,0)),a+.1f,.4f,b+.1f),-bx(sub(r,v3(0,.8f,0)),a-.4f,.8f,b-.4f)),BRICK);}
  else{ // 三层塔
    float y=0;for(int k=0;k<3;k++){float w=a*(.80f-.17f*k);U(bx(sub(r,v3(0,y+1.3f,0)),w*.80f,1.5f,w*.80f),WALL);for(int s=-1;s<=1;s+=2)U(bx(sub(r,v3(s*w*.36f,y+1.1f,-w*.80f)),w*.18f,.6f,.05f),LIT);V o=sub(r,v3(0,y+2.7f,0));hip(o,w+1.0f,w+1.0f,1.5f,.9f);y+=3.7f;}U(cap2(r,v3(0,y-.6f,0),v3(0,y+3.4f,0),.16f,.04f),GOLD);for(int k=0;k<4;k++)U(tor(sub(r,v3(0,y+.8f+k*.5f,0)),.42f-.07f*k,.07f),GOLD);}}
// —— 山和路 ——
static float hill(float x,float z){float u=x/(z+30),h=-9+7*sst(60,115,z)+24*sst(95,230,z)+42*sst(180,390,z)+44*sst(320,500,z);if(h>0)h*=1-.80f*sst(.10f,.34f,u)-.40f*sst(.24f,.70f,-u);h+=5*(vn2(x*.022f+9,z*.022f,7)-.5f)*sst(80,170,z);return h-70*sst(485,640,z);}
// 猫走的路：x、y、离镜头多远。y 写 99 的地方，路面高出山坡八米
static const float CP[][3]={{-30,1.06f,13.9f},{-20,1.06f,13.9f},{-10,1.06f,13.9f},{0,1.06f,13.9f},{8,1.06f,13.9f},{12.4f,1.06f,13.9f},{13.7f,1.08f,14.2f},{14.2f,1.20f,15.2f},{13.6f,2.00f,16.8f},{12.35f,3.75f,18.4f},{11.0f,5.40f,19.8f},{9.8f,5.44f,20},{7.2f,5.42f,20},{4.6f,5.44f,20},{3.4f,5.40f,20.2f},{2.0f,3.70f,21.8f},{.6f,2.05f,23.5f},{-.5f,1.35f,27},{-2.2f,1.0f,34},{-6.6f,.75f,43},{-14.4f,.6f,54},{-21.5f,.8f,68},{-20.3f,2.4f,84},{-8,99,100},{4.8f,99,118},{8.5f,99,138},{-5.2f,99,162},{-31.8f,99,188},{-46.6f,99,214},{-33,99,240},{0,99,270},{28,99,300},{33,99,330},{8.7f,99,360},{-14,99,392},{-6.9f,99,425},{10.3f,99,452},{17,99,470},{18,99,476}};
#define NCP ((int)(sizeof CP/sizeof CP[0]))
#define SUBD 10
#define NP ((NCP-3)*SUBD+1)
#define CH 8
static V RP[NP];static float RS[NP];static int RN=0;static float BC[NP/CH+2][3];
static void road(){if(RN)return;for(int i=1;i<NCP-2;i++)for(int k=0;k<SUBD+(i==NCP-3);k++){float t=k/(float)SUBD,o[3];for(int a=0;a<3;a++){float q[4];for(int e=0;e<4;e++){const float*c=CP[i-1+e];q[e]=a==1&&c[1]>90?hill(c[0],c[2])+8:c[a];}float m1=(q[2]-q[0])*.5f,m2=(q[3]-q[1])*.5f,d=q[2]-q[1];if(i<14){if(fabsf(m1)>2*fabsf(d))m1=2*d;if(fabsf(m2)>2*fabsf(d))m2=2*d;}float t2=t*t,t3=t2*t;o[a]=q[1]*(2*t3-3*t2+1)+m1*(t3-2*t2+t)+q[2]*(-2*t3+3*t2)+m2*(t3-t2);}RP[RN]=v3(o[0],o[1],o[2]);RS[RN]=RN?RS[RN-1]+len(sub(RP[RN],RP[RN-1])):0;RN++;}
  for(int c=0;c*CH<RN-1;c++){float x=0,z=0,r=0;int n=0;for(int i=c*CH;i<=c*CH+CH&&i<RN;i++){x+=RP[i].x;z+=RP[i].z;n++;}x/=n;z/=n;for(int i=c*CH;i<=c*CH+CH&&i<RN;i++)r=mx(r,h2(RP[i].x-x,RP[i].z-z));BC[c][0]=x;BC[c][1]=z;BC[c][2]=r;}}
// 离路的水平距离，顺便给出路面高度和走了多远
static float near_(float x,float z,float lim,int a,int b,float*hy,float*hs_){float best=lim;for(int c=a/CH;c*CH<b;c++){if(h2(x-BC[c][0],z-BC[c][1])-BC[c][2]>best)continue;for(int i=c*CH;i<c*CH+CH&&i<b;i++){V A=RP[i],B=RP[i+1];float dx=B.x-A.x,dz=B.z-A.z,t=cl(((x-A.x)*dx+(z-A.z)*dz)/(dx*dx+dz*dz+1e-9f),0,1),d=h2(x-A.x-dx*t,z-A.z-dz*t);if(d<best){best=d;*hy=mixf(A.y,B.y,t);*hs_=RS[i]+t*(RS[i+1]-RS[i]);}}}return best;}
#define ID0 159 // 从屋檐角下来以后，路是一道有拱洞的长墙
#define CELLW 18.f
typedef struct{signed char on,k;float x,z,a,b,h,y,yaw;}Hs;static Hs HT[90][30];static int HI=0;
static void town(){if(HI)return;HI=1;road();for(int i=0;i<90;i++)for(int j=0;j<30;j++){Hs*q=&HT[i][j];int I=i-45;float cx=(I+.5f)*CELLW,cz=(j+.5f)*CELLW;q->on=0;if(cz<34||cz>500)continue;q->x=cx+3.0f*(hs(i,j,1)-.5f);q->z=cz+3.0f*(hs(i,j,2)-.5f);q->a=4.6f+1.6f*hs(i,j,3);q->b=4.0f+1.4f*hs(i,j,4);q->yaw=.5f*(hs(i,j,5)-.5f);float r=hs(i,j,6);q->k=r<.34f?0:r<.56f?1:r<.70f?2:r<.78f?3:r<.84f?4:r<.92f?5:6;q->h=5+4*hs(i,j,7);q->y=hill(q->x,q->z);q->on=1;
    float hy=0,hq=0,d=near_(q->x,q->z,200,150,RN-1,&hy,&hq),top=q->y+q->h+(q->k==3?16:q->k==5?14:q->k==4?10:4);if(d<9.5f){q->on=0;continue;}
    // 挡住长墙的，换矮房子；再挡就不盖
    for(int e=150;e<RN;e++){V R=RP[e];if(R.z<q->z)continue;float f=q->z/R.z;if(ab(R.x*f-q->x)<9&&3.435f+(R.y-3.435f)*f<top+1){float lim=3.435f+(R.y-3.435f)*f-1-q->y;if(lim<7){q->on=0;break;}q->k=q->k>2?0:q->k;q->h=mn(q->h,lim-4);top=q->y+q->h+4;if(q->h<3){q->on=0;break;}}}
    // 月亮前面不放高的
    if(q->on&&q->x/q->z>.14f&&q->x/q->z<.55f&&q->k>2)q->k=hs(i,j,9)<.5f?0:1;if(cz<70&&q->k>2)q->k=1;if(cz<70)q->h=mn(q->h,5.2f);}}
static void tree(V p,int id){float d=1e9f;for(int i=0;i<5;i++)d=mn(d,len(sub(p,v3(4.4f*(hs(id,i,1)-.5f)*2,3.0f+2.2f*hs(id,i,2),4.4f*(hs(id,i,3)-.5f)*2)))-2.2f-1.1f*hs(id,i,4));U((d-(vn3(mul(p,.9f),4)-.5f)*1.6f)*.6f,LEAF);}
void map(V p){
  if(L>=100){PH=((L-100)%8)/8.f;POSE=L>=400;TK=0;cat(rY(p,HD));return;}
  if(p.z>14.6f||p.x>12){ // 路、大屋、城和山
    float T=hill(p.x,p.z),u=p.y-T;U(u*.75f,GROUND);
    if(p.z<=26)CELL(26-p.z,.1f);
    if(p.z>26){int i=(int)floorf(p.x/CELLW),j=(int)floorf(p.z/CELLW);float fx=p.x-i*CELLW,fz=p.z-j*CELLW;float bd=mn(mn(fx,CELLW-fx),mn(fz,CELLW-fz));if(u<26){if(i>=-45&&i<45&&j>=0&&j<30){Hs*q=&HT[i+45][j];if(q->on){V o=sub(p,v3(q->x,q->y,q->z));if(q->k==6)tree(o,i*31+j);else house(rY(o,q->yaw),q->a,q->b,q->h,i*31+j,q->k);}
          V l=v3(rep(p.x-7,CELLW),u-4.2f,rep(p.z,CELLW));if(p.z>60){U(sph(l,.34f),LAMP);U(mx(h2(l.x,l.z)-.09f,mx(l.y,-l.y-4.4f)),IRON);}}CELL(bd,.35f);}else CELL(u-24,0);
      static const float S[5][7]={{-29,-9,50,6.0f,6.0f,9.5f,3},{-22,-9,37,6.4f,4.6f,6.4f,1},{-62,-7,84,7,6,10,5},{44,-9,60,6,6,9,3},{31,-9,42,6.5f,5,6.2f,1}};for(int e=0;e<5;e++){V o=sub(p,v3(S[e][0],S[e][1],S[e][2]));float b=h2(o.x,o.z)-11;if(b>2){CELL(b,.4f);continue;}house(rY(o,.12f*(e%3-1)),S[e][3],S[e][4],S[e][5],e,(int)S[e][6]);}
      {V o=sub(p,v3(-74,-4,118));float b=h2(o.x,o.z)-8;if(b>2)CELL(b,.4f);else{U(pyr(sub(o,v3(0,19,0)),4.6f,3.8f,19),BRICK);U(pyr(sub(o,v3(0,43,0)),4.6f,.25f,5),COPPER);U(cylz(sub(o,v3(0,33,-4.1f)),2.5f,.25f),LIT);U(torz(sub(o,v3(0,33,-4.4f)),2.6f,.25f),GOLD);U(cap(o,v3(0,33,-4.6f),v3(1.1f,34.4f,-4.6f),.20f),DARK);U(cap(o,v3(0,33,-4.6f),v3(-.4f,35.1f,-4.6f),.14f),DARK);}}
      // 山顶的塔，路走到这里为止
      {V o=sub(p,v3(22,hill(18,476)+2,486));float b=h2(o.x,o.z)-17;if(b>3)CELL(b,.5f);else{float y=0;U(bx(sub(o,v3(0,-6,0)),12,6.4f,9),BRICK);for(int k=0;k<5;k++){float w=6.6f-1.0f*k;U(bx(sub(o,v3(0,y+2.2f,0)),w*.72f,2.6f,w*.72f),WALL);for(int s=-1;s<=1;s++)U(bx(sub(o,v3(s*w*.42f,y+2.0f,-w*.72f)),w*.13f,1.1f,.1f),LIT);hip(sub(o,v3(0,y+4.5f,0)),w+1.2f,w+1.2f,1.9f,1.3f);y+=5.4f;}U(cap2(o,v3(0,y-.8f,0),v3(0,y+6,0),.34f,.08f),GOLD);for(int k=0;k<4;k++)U(tor(sub(o,v3(0,y+1.2f+k*.9f,0)),.95f-.16f*k,.16f),GOLD);}}
      }
    // 有拱洞的长墙
    if(p.z>21){float hy=0,s=0,w=mixf(.55f,1.15f,sst(40,140,p.z));float b=near_(p.x,p.z,mn(40,D+w+.6f),ID0,RN-1,&hy,&s);if(b<39){float d=mx(b-w,(p.y-hy)*.9f);d=mx(d,-mx(arch(rep(s,8.2f),p.y-hy+7.4f,2.55f,2.9f),b-w-.5f));U(d*.85f,STONE);U(mx(ab(b-w-.02f)-.16f,ab(p.y-hy+.42f)-.18f)*.8f,COPE);U(mx(b-w-.10f,ab(p.y-hy+.08f)-.09f)*.85f,COPE);}}else CELL(21-p.z,.1f);
    // 右边的大屋：猫从檐角上来，走过正脊，再从那一头下去
    {V o=sub(p,v3(7.2f,1.40f,20));float b=len(v3(mx(ab(o.x)-7.6f,0),mx(ab(o.y+3)-8,0),mx(ab(o.z)-4.4f,0)));if(b>1.2f)CELL(b,.2f);else{U(bx(sub(o,v3(0,-6,.1f)),5.5f,6.1f,2.3f),WALL);NOB=1;hip(o,6.55f,3.42f,3.42f,.75f);NOB=0;for(int k=0;k<9;k++){V q=sub(o,v3(-4.6f+k*1.15f,-.30f,-3.05f));U(cap(q,v3(0,0,0),v3(0,-.30f,0),.015f),ROPE);if(k%2==0){V l=sub(q,v3(0,-.52f,0));U(ell(l,v3(.17f,.20f,.17f)),LAN);U(cyl(sub(l,v3(0,.20f,0)),.09f,.025f),GOLD);U(cyl(sub(l,v3(0,-.20f,0)),.09f,.025f),GOLD);U(cap(l,v3(0,-.22f,0),v3(0,-.40f,0),.025f),CLOTH);}}}}
    // 从女儿墙拐到檐角的那一截墙，和戗脊
    if(p.z<25){float hy=0,s=0,b=near_(p.x,p.z,9,40,ID0+4,&hy,&s);if(b<8.9f){U(mx(b-.20f,mx(p.y-hy+.02f,-(p.y-hy)-(p.z<17?9:p.z<19.5f||p.z>20.4f?1.7f:.5f)))*.72f,p.z<17?BRICK:TILE);U(mx(b-.27f,ab(p.y-hy+.03f)-.05f)*.72f,p.z<17?SNOWY:TILE);}}
    if(p.z>17)return;}
  // 前景：平屋顶，女儿墙上铺着石板，烟囱、天窗、花盆、天线、一碗奶
  U(bx(sub(p,v3(-46,-1,PZ-6)),60.1f,1,8.5f),FLOOR);float z=p.z-PZ-2.2f;U(bx(v3(p.x+46.2f,p.y-.48f,z),59.9f,.48f,.22f),BRICK);U(bx(v3(p.x+46.2f,p.y-1.0f,z),60.0f,.05f,.32f)-.012f,SNOWY);U(bx(sub(p,v3(14.05f,.55f,PZ+2.2f)),.34f,.62f,.34f),BRICK);U(bx(sub(p,v3(14.05f,1.0f,PZ+2.2f)),.42f,.05f,.42f)-.012f,SNOWY);
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*8.4f,0,PZ+1.0f));if(s<0){U(bx(sub(q,v3(0,1.15f,0)),.95f,1.15f,.48f),BRICK);U(bx(sub(q,v3(0,2.36f,0)),1.08f,.10f,.60f),SNOWY);for(int e=-1;e<=1;e++)U(mx(frus(sub(q,v3(e*.62f,2.80f,0)),.23f,.17f,.36f),-cyl(sub(q,v3(e*.62f,3.1f,0)),.12f,.2f)),CLAY);}
    else{V r=q;U(bx(sub(r,v3(0,.30f,0)),1.35f,.30f,.70f),WOOD);float t=mx(ab(r.z)*.62f+(r.y-.6f)*.78f-.50f,mx(ab(r.x)-1.35f,.58f-r.y));U(t,LIT);U(mx(mx(ab(t)-.035f,mn(ab(rep(r.x,.675f))-.045f,ab(r.z)-.05f)),mx(ab(r.x)-1.42f,.55f-r.y)),IRON);}
    V a=sub(p,v3(s<0?-15.2f:13.2f,0,PZ+1.4f));U(cap2(a,v3(0,0,0),v3(0,4.4f,0),.05f,.03f),IRON);for(int k=0;k<4;k++)U(cap(a,v3(-.55f+.08f*k,3.0f+k*.34f,0),v3(.55f-.08f*k,3.0f+k*.34f,0),.022f),IRON);}
  for(int i=0;i<6;i++){static const float X[6]={-5.6f,-5.0f,5.3f,11.3f,11.95f,-12.2f};V q=sub(p,v3(X[i],0,PZ+1.55f-.2f*(i%2)));float k=.8f+.3f*hs(i,2,4);q=mul(q,1/k);U(frus(sub(q,v3(0,.20f,0)),.15f,.23f,.20f)*k,CLAY);float d=1e9f;for(int j=0;j<6;j++){float an=j*1.1f+i;d=mn(d,cap2(q,v3(0,.38f,0),v3(cosf(an)*.26f,.78f+.16f*hs(i,j,5),sinf(an)*.22f),.03f,.012f));d=mn(d,ell(sub(q,v3(cosf(an)*.26f,.80f+.16f*hs(i,j,5),sinf(an)*.22f)),v3(.10f,.07f,.10f)));}U(d*k*.8f,LEAF);}
  {V q=sub(p,v3(3.4f,0,PZ+.7f));U(mx(ell(sub(q,v3(0,.13f,0)),v3(.24f,.13f,.24f)),q.y-.13f),CLAY);U(cyl(sub(q,v3(0,.125f,0)),.20f,.008f),MILK);}}
int layer(int k){YH=292;F=620;SUN=v3(.42f,.52f,.62f);AMB=.42f;KEY=.70f;BOU=.10f;
  if(k==90){road();for(int i=0;i<RN;i++)printf("%.3f %.3f %.3f %.3f\n",RP[i].x,RP[i].y,RP[i].z,RS[i]);return 0;} // 路的样点，给网页用
  if(k==1){town();CAM=v3(0,3.435f,0);W=1560;H=640;X0=-780;Y0=0;TMAX=640;AOR=.8f;SHMAX=36;SHK=9;STEPS=700;KSTEP=.8f;TMIN=3;AOK=1;return 1;}
  if(k>=100&&k<440){ORTHO=1;YH=0;CAM=v3(.05f,.0f,-6);TMAX=14;AOR=.14f;SHMAX=2;SHK=10;STEPS=200;KSTEP=.8f;SUN=v3(.30f,.72f,-.42f);AMB=.42f;KEY=.62f;
    if(k>=400){HD=k==400?-.5f:.4f;F=27.5f;W=43;H=48;X0=-20;Y0=-44;return 1;}
    static const float S[6]={24,20,16.7f,12,9,6.4f},Y[4]={-.10f,.52f,1.05f,1.50f};int q=(k-100)/32,e=((k-100)%32)/8;if(q>5)return 0;HD=Y[e];F=S[q];W=2*(int)(F*1.16f)+2;H=(int)(F*1.88f)+2;X0=-W/2;Y0=-(int)(F*1.76f);SUN=v3(.30f*cosf(HD)+.42f*sinf(HD),.72f,-.42f*cosf(HD)+.30f*sinf(HD));SUN=v3(.30f,.72f,-.42f);return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(*m==FUR){V q=rY(p,HD);int b=0;TK=0;dst(p);int tk=TK;V r=q;float st=POSE?sinf(r.y*34+r.x*8):sinf(r.x*30+r.y*9+sinf(r.y*14)*.8f);if(st>.35f&&(tk!=2||r.y>.9f)&&r.y>.30f)b|=1;if(tk==1&&fr(r.y*5.5f)<.45f)b|=1;
    if((!POSE&&((r.y<.50f&&tk==0)||(tk==2&&r.x<-.83f&&r.y<.93f)))||(POSE&&((r.x<-.12f&&r.y<.80f&&tk==0)||r.y<.12f)))b|=2;if(tk==1||tk==2&&(r.x<-.80f||r.y>1.04f)||r.y<.22f)b|=4;float v=vn3(v3(q.x*3.1f,q.y*3.1f,q.z*3.1f),6),w=vn3(v3(q.x*2.7f+5,q.y*2.7f,q.z*2.7f),12);if(v>.56f)b|=8;if(w>.60f)b|=16;*m=FUR+b;*s*=.92f+.14f*vn3(mul(q,14),3);return;}
  if(*m==EYE){*s=1;return;}if(*m==LAN){*s=L>=100?.55f+.5f*ab(sinf(p.y*46)):.50f+.4f*ab(sinf(p.x*22));return;}if(*m==LAMP){*s=.9f;return;}
  int near=p.z<15.2f&&p.x<13.6f,hall=!near&&p.z<27;float far=sst(60,200,p.z);
  // 天光：近处的平台和大屋朝着我们的一面，月亮照不到，补一点
  if(near)*s=*s*1.15f+.035f+.20f*mx(0,dot(n,v3(.47f,.72f,-.51f)));else if(hall&&*m==TILE&&n.z<.2f)*s=.10f+.24f*cl(n.y*.80f-n.z*.42f-n.x*.15f,0,1)+.10f*cl((2.6f-p.y)/1.4f,0,1);else if(hall)*s=*s*1.1f+.045f+.17f*cl(n.y*.75f-n.z*.45f+n.x*-.12f,0,1);else *s+=.02f;
  if(*m==GROUND){*s*=.55f+.3f*vn2(p.x*.2f,p.z*.2f,5);return;}
  if(*m==STONE||*m==COPE){float hy=0,q=0;near_(p.x,p.z,9,ID0,RN-1,&hy,&q);int j=floorf(p.y/.62f);float bu=q/1.5f+.5f*(j&1);if(*m==STONE)*s*=.84f+.24f*hs((int)floorf(bu),j,3)*(1-far)+.10f*far;if(*m==STONE&&p.z<80&&(fr(p.y/.62f)<.12f||fr(bu)<.05f))*s*=.78f;if(*m==COPE)*s=*s*1.1f+.08f;return;}
  if(*m==TILE){float u=ab(n.x)>ab(n.z)?p.z:p.x;*s*=.80f+.36f*powf(ab(sinf(u*(hall?9.4f:near?5:3.0f))),.7f)*(1-.5f*far);if(hall)*s*=.90f+.16f*fr(p.y*2.4f);return;}
  if(*m==BRICK){float u=ab(n.x)>ab(n.z)?p.z:p.x;float k=near||hall?1:3;if(p.z<130){int j=floorf(p.y/(.16f*k));float bu=u/(.44f*k)+.5f*(j&1);*s*=.80f+.30f*hs((int)floorf(bu),j,3);if(fr(p.y/(.16f*k))<.14f||fr(bu)<.06f)*s*=.72f;}if(!near&&!hall&&ab(n.y)<.3f&&p.z>30){float w=u/2.6f,v=p.y/3.2f;if(fr(w)>.36f&&fr(w)<.68f&&fr(v)>.3f&&fr(v)<.72f&&hs((int)floorf(w),(int)floorf(v),5)>.55f){*m=LIT;*s=.4f;}}return;}
  if(*m==WALL){if(hall){ // 檐下一排格子窗，里头亮着
      if(ab(n.z)>.5f){float u=p.x/1.15f,q=fr(u),v=p.y;if(q>.10f&&q<.90f&&v<.70f&&v>-2.4f){int la=mn(ab(fr(p.x*5.2f)-.5f),ab(fr(p.y*5.2f)-.5f))>.40f||0;*m=LIT;*s=.46f+.25f*vn2(p.x*1.3f,p.y*.8f,3)-(mx(ab(fr(p.x*5.2f)-.5f),ab(fr(p.y*4.4f)-.5f))>.38f?.30f:0);}else if(v<.95f&&v>-2.6f)*m=WOOD;}return;}
    *s*=.86f+.22f*fb2(p.x*.5f+p.z*.5f,p.y*.5f,3,4);if(ab(n.y)<.3f){float k=p.z<120?1.5f:1.9f;float u=(ab(n.x)>ab(n.z)?p.z:p.x)/k,v=p.y/(k*1.25f);int i=floorf(u),j=floorf(v);if(fr(u)>.34f&&fr(u)<.70f&&fr(v)>.28f&&fr(v)<.72f){int on=hs(i,j,(int)(p.z*.1f)+7)>.46f;*m=on?LIT:DARK;*s=on?.35f+.5f*hs(i,j,9):.2f;if(p.z<90&&ab(fr(u)-.52f)<.035f)*s*=.5f;}}return;}
  if(near){if(*m==FLOOR){float q=1.0f;*s*=.78f+.26f*hs((int)floorf(p.x/q),(int)floorf(p.z/q),4)+.10f*vn2(p.x*9,p.z*9,5);if(fr(p.x/q)<.03f||fr(p.z/q)<.045f)*s*=.55f;}if(*m==LIT)*s=.55f+.3f*vn2(p.x*2,p.z*3,4);}}

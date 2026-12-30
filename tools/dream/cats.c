// 全世界猫的夜行：近处的猫走女儿墙，中间的走屋脊，最远的比楼还高
#include "rm.h"
enum{TILE=1,WALL,BRICK,COPPER,LIT,DARK,WOOD,IRON,GOLD,SNOWY,CLAY,LEAF,LAMP,CLOTH,FLOOR,MILK,EYE=20,NOSE,LAN,ROPE,FUR=32}; // FUR+位：1 条纹 2 肚白 4 重点色 8 花斑一 16 花斑二
static float PH=0;static int POSE=0;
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
    V l=sub(q,v3(.86f+w*1.6f,1.36f,w));U(cap(q,f,v3(.86f+w*1.6f,1.48f,w),.010f),ROPE);if(L>=40){U(ell(l,v3(.090f,.115f,.090f)),LAN);U(cyl(sub(l,v3(0,.115f,0)),.05f,.014f),ROPE);U(cyl(sub(l,v3(0,-.115f,0)),.05f,.014f),ROPE);}
  }else{ // 坐着，背对月亮，回过头来看人
    d=ell(sub(q,v3(.06f,.30f,0)),v3(.27f,.30f,.22f));d=smin(d,ell(sub(q,v3(-.05f,.58f,0)),v3(.18f,.27f,.155f)),.12f);d=smin(d,cap2(q,v3(-.08f,.74f,0),v3(-.14f,.90f,0),.12f,.10f),.06f);for(int s=-1;s<=1;s+=2){d=smin(d,cap2(p,v3(-.13f,.52f,s*.08f),v3(-.18f,.05f,s*.075f),.075f,.045f),.05f);d=smin(d,ell(sub(p,v3(.02f,.07f,s*.16f)),v3(.17f,.07f,.08f)),.05f);}
    float t=1e9f;V a=v3(.28f,.08f,.02f);for(int i=1;i<7;i++){float an=i*.45f;V b=v3(.28f+.20f*sinf(an),.07f+.012f*i,-.36f*(1-cosf(an))*.8f);t=mn(t,cap2(p,a,b,.062f-.004f*i,.058f-.004f*i));a=b;}if(t<d)TK=1;d=smin(d,t,.04f);}
  V h=POSE?v3(-.17f,1.03f,0):v3(-.75f,.93f+.008f*sinf(PH*TAU*2+1),0);float hk=L<60?1.24f:1.46f;V k=mul(sub(q,h),1/hk);if(POSE)k=rY(k,-1.02f);else k=rY(k,.20f);float hd=ell(k,v3(.158f,.142f,.162f));hd=smin(hd,ell(sub(k,v3(-.128f,-.048f,0)),v3(.070f,.052f,.085f)),.05f);for(int s=-1;s<=1;s+=2)hd=smin(hd,sph(sub(k,v3(-.07f,-.045f,s*.085f)),.070f),.04f);
  for(int s=-1;s<=1;s+=2){V e=sub(k,v3(.02f,.095f,s*.088f));e=rX(e,s*.22f);e=rY(e,s*.95f);float ty=cl(e.y/.165f,0,1),w=.108f*(1-ty)+.010f;float er=mx(h2(e.x*1.55f,e.z)-w,mx(-e.y-.05f,e.y-.165f));er=mx(er,-ell(sub(e,v3(-.062f,.05f,0)),v3(.040f,.074f,.056f)));hd=smin(hd,er*.6f,.022f);}hd*=hk;
  if(hd<d&&TK==0)TK=2;d=smin(d,hd,.045f);U(d,FUR);
  for(int s=-1;s<=1;s+=2){V e=sub(k,v3(-.128f,.020f,s*.074f));U(ell(e,v3(.032f,.036f,.042f))*hk,EYE);if(L<60)U(ell(sub(e,v3(-.026f,0,s*.012f)),v3(.012f,.030f,.009f))*hk,NOSE);}U(ell(sub(k,v3(-.194f,-.030f,0)),v3(.014f,.012f,.018f))*hk,NOSE);if(!POSE)U(mx(tor(rZ(sub(q,v3(-.56f,.765f,0)),.80f),.118f,.022f),0),CLOTH);else U(tor(sub(q,v3(-.11f,.83f,0)),.115f,.022f),CLOTH);}
// —— 屋顶 ——
static void hip(V p,float a,float b,float h,float up){ // 飞檐：四面坡，檐角翘起来，正脊压着瓦
  float ex=ab(p.x)-a,ez=ab(p.z)-b;float cr=up*powf(cl(ab(p.x)/a,0,1.05f),6)*powf(cl(ab(p.z)/b,0,1.05f),6)+up*.35f*powf(cl(ab(p.x)/a,0,1.05f),6);float y=p.y-cr;float t=cl(y/h,0,1);float in=t*(1.35f-.35f*t);float dx=ex+in*b*.82f,dz=ez+in*b*.96f;float d=mx(mx(dx,dz),mx(-y,y-h));d=mx(d,-mx(mx(dx,dz)+.5f,y-.0f));U(d*.55f,TILE);U(mx(mx(ab(p.z)-.34f,ab(p.x)-(a-b*.80f)),ab(p.y-h-.2f-.25f*powf(cl(ab(p.x)/(a-b*.8f),0,1),4))-.42f)*.8f,TILE);for(int s=-1;s<=1;s+=2)U(sph(sub(p,v3(s*(a-b*.8f),h+.9f,0)),.55f),TILE);}
static void house(V p,float a,float b,float h,int id,int kind){V q=sub(p,v3(0,h/2-8,0));U(bx(q,a,h/2+8,b),kind==1?BRICK:WALL);V r=sub(p,v3(0,h,0));
  if(kind==0)hip(r,a+1.6f,b+1.6f,3.6f,1.5f);
  else if(kind==1){float t=mx(ab(r.z)*.80f+r.y*.60f-(b+.4f)*.80f,mx(ab(r.x)-a-.4f,-r.y));U(t,TILE);for(int k=-1;k<=1;k++){V c=sub(r,v3(k*a*.66f,b*.55f,-b*.52f));U(bx(c,.9f,1.0f,1.3f),WALL);U(bx(sub(c,v3(0,-.05f,-1.3f)),.55f,.62f,.06f),LIT);U(mx(ab(c.x)*.7f+(c.y-1.0f)*.7f-.95f,mx(ab(c.z)-1.5f,.9f-c.y)),TILE);}for(int s=-1;s<=1;s+=2){V c=sub(r,v3(s*a*.80f,b*1.15f,.4f));U(bx(c,.85f,2.1f,.6f),BRICK);for(int e=-1;e<=1;e++)U(cyl(sub(c,v3(e*.52f,2.5f,0)),.18f,.45f),CLAY);}}
  else if(kind==2){U(mx(bx(sub(r,v3(0,.4f,0)),a+.1f,.5f,b+.1f),-bx(sub(r,v3(0,.8f,0)),a-.5f,.6f,b-.5f)),WALL);V c=sub(r,v3(a*.2f,.4f,0));U(mx(sph(c,b*.78f),-c.y),WALL);U(cap2(c,v3(0,b*.76f,0),v3(0,b*.76f+1.6f,0),.14f,.03f),GOLD);}
  else if(kind==3){V c=r;U(cyl(sub(c,v3(0,2.6f,0)),2.5f,2.8f),WALL);V o=sub(c,v3(0,7.4f,0));float yy=o.y,rr=h2(o.x,o.z),R=yy<0?2.9f*sqrtf(mx(0,1-powf(yy/2.9f,2))):2.9f*powf(mx(0,1-yy/5.4f),1.25f)+.0f;float fl=.08f*ab(sinf(atan2f(o.z,o.x)*6+yy*.6f));U(mx((rr-R-fl)*.55f,mx(-2.2f-yy,yy-5.6f)),COPPER);U(cap2(o,v3(0,5,0),v3(0,7.6f,0),.12f,.03f),GOLD);U(sph(sub(o,v3(0,6.1f,0)),.28f),GOLD);U(tor(sub(o,v3(0,-2.2f,0)),2.5f,.25f),GOLD);for(int k=0;k<8;k++){float an=k*TAU/8+.4f;U(bx(sub(rY(sub(c,v3(0,2.8f,0)),-an),v3(0,0,-2.5f)),.42f,1.1f,.08f),LIT);}}
  else if(kind==4){for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap(r,v3(s*1.5f,0,e*1.5f),v3(s*1.3f,3.6f,e*1.3f),.13f),WOOD);U(cyl(sub(r,v3(0,5.2f,0)),2.0f,1.7f),WOOD);U(frus(sub(r,v3(0,7.6f,0)),2.3f,.15f,.75f),TILE);for(int k=0;k<4;k++)U(tor(sub(r,v3(0,3.9f+k*.8f,0)),2.02f,.05f),IRON);U(mx(bx(sub(r,v3(0,.3f,0)),a+.1f,.4f,b+.1f),-bx(sub(r,v3(0,.8f,0)),a-.4f,.8f,b-.4f)),BRICK);}
  else{ // 三层塔
    float y=0;for(int k=0;k<3;k++){float w=a*(.80f-.17f*k);U(bx(sub(r,v3(0,y+1.3f,0)),w*.80f,1.5f,w*.80f),WALL);for(int s=-1;s<=1;s+=2)U(bx(sub(r,v3(s*w*.36f,y+1.1f,-w*.80f)),w*.18f,.6f,.05f),LIT);V o=sub(r,v3(0,y+2.7f,0));hip(o,w+1.0f,w+1.0f,1.5f,.9f);y+=3.7f;}U(cap2(r,v3(0,y-.6f,0),v3(0,y+3.4f,0),.16f,.04f),GOLD);for(int k=0;k<4;k++)U(tor(sub(r,v3(0,y+.8f+k*.5f,0)),.42f-.07f*k,.07f),GOLD);}}
static float road(float x){return 4.7f+.85f*sinf(x*.085f+.6f)+.42f*sinf(x*.21f+2);} // 猫走的墙头有多高
void map(V p){
  if(L>=40&&L<80){PH=((L-40)%12)/12.f;POSE=0;TK=0;cat(rY(p,L<60?-.42f:-.30f));return;}
  if(L==80||L==81){POSE=1;PH=0;TK=0;cat(rY(p,L==80?-.5f:.4f));return;}
  if(L==1){ // 天边一排全世界的屋顶
    float c=26;for(int e=-1;e<=1;e++){int i=roundf(p.x/c)+e;float hx=i*c+8*(hs(i,1,3)-.5f),z=240+70*hs(i,2,3);V q=sub(p,v3(hx,0,z));int k=(int)(hs(i,4,3)*6);float h=11+16*hs(i,5,3)+(i%4==0?8:0);float a=7+4*hs(i,6,3);V m=q;float s=1.5f;m=mul(m,1/s);house(m,a/s,a*.8f/s,h/s,i,k);}
    {V q=sub(p,v3(-62,0,300));U(pyr(sub(q,v3(0,28,0)),9,7,28),BRICK);U(pyr(sub(q,v3(0,62,0)),8,.4f,8),COPPER);U(cylz(sub(q,v3(0,49,-7.8f)),4.2f,.4f),LIT);U(cap(q,v3(0,49,-8.4f),v3(1.8f,51.4f,-8.4f),.32f),DARK);U(cap(q,v3(0,49,-8.4f),v3(-.6f,52.6f,-8.4f),.22f),DARK);}
    {V q=sub(p,v3(196,0,280));U(frus(sub(q,v3(0,16,0)),7,4.6f,16),SNOWY);U(mx(sph(sub(q,v3(0,32,0)),4.9f),32-p.y),TILE);V w=sub(q,v3(0,31,-6));for(int k=0;k<4;k++){V b=rZ(w,k*PI/2+.35f);U(bx(sub(b,v3(0,8.5f,0)),.25f,8.5f,.25f),WOOD);if(ab(b.x-1.4f)<1.6f&&b.y>2&&b.y<17)U(mx(bx(sub(b,v3(1.3f,9.5f,0)),1.3f,7,.08f),mx(.22f-ab(rep(b.x,.9f)),.22f-ab(rep(b.y,1.4f)))*0)*.7f,CLOTH);}}
    U(p.y+2,DARK);return;}
  if(L==2){ // 猫走的长墙在前，各国的房子在后
    float h=road(p.x);{float z=p.z-34;float d=mx((p.y-h)*.94f,ab(z)-.62f);float ux=rep(p.x,5.2f);d=mx(d,-mx(arch(ux,p.y-h+4.3f,1.55f,1.3f),ab(z)-1));U(d,BRICK);U(mx((ab(p.y-h-.05f)-.17f)*.94f,ab(z)-.95f),TILE);U(mx((p.y-h-.52f+.36f*ab(z)/.9f*1.2f)*.8f,mx(ab(z)-.9f,h-p.y)),TILE);}
    static const float S[11][7]={{-52,66,8,6,5.5f,0,.2f},{-35,58,6,5,7.5f,1,-.15f},{-22.5f,72,6.5f,6,9.5f,3,0},{-11,60,6,5,4.5f,2,.1f},{2,76,6.5f,6.5f,5.8f,5,.12f},{15,58,7.5f,5,5.2f,1,.1f},{29,70,7,6,8.6f,0,-.2f},{41,60,4.6f,4.6f,6.2f,4,.2f},{53,66,7,6,8,2,-.1f},{67,74,8,7,9,5,0},{-68,78,8,6,10,1,.2f}};
    for(int i=0;i<11;i++){V q=sub(p,v3(S[i][0],0,S[i][1]));if(len(v3(q.x,(q.y-6)*.6f,q.z))<19)house(rY(q,S[i][6]),S[i][2],S[i][3],S[i][4],i,(int)S[i][5]);else CELL(len(v3(q.x,(q.y-6)*.6f,q.z))-17,.5f);}
    return;}
  // 前景：平屋顶，女儿墙上铺着石板，烟囱、天窗、花盆、天线、一碗奶
  U(bx(sub(p,v3(0,-1,PZ-6)),60,1,8.5f),FLOOR);float z=p.z-PZ-2.2f;U(bx(v3(p.x,p.y-.42f,z),60,.42f,.22f),BRICK);U(bx(v3(p.x,p.y-.89f,z),60,.065f,.34f)-.015f,SNOWY);
  for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*8.4f,0,PZ+1.0f));if(s<0){U(bx(sub(q,v3(0,1.15f,0)),.95f,1.15f,.48f),BRICK);U(bx(sub(q,v3(0,2.36f,0)),1.08f,.10f,.60f),SNOWY);for(int e=-1;e<=1;e++)U(mx(frus(sub(q,v3(e*.62f,2.80f,0)),.23f,.17f,.36f),-cyl(sub(q,v3(e*.62f,3.1f,0)),.12f,.2f)),CLAY);}
    else{V r=q;U(bx(sub(r,v3(0,.30f,0)),1.35f,.30f,.70f),WOOD);float t=mx(ab(r.z)*.62f+(r.y-.6f)*.78f-.50f,mx(ab(r.x)-1.35f,.58f-r.y));U(t,LIT);U(mx(mx(ab(t)-.035f,mn(ab(rep(r.x,.675f))-.045f,ab(r.z)-.05f)),mx(ab(r.x)-1.42f,.55f-r.y)),IRON);}
    V a=sub(p,v3(s*15.2f,0,PZ+1.2f));U(cap2(a,v3(0,0,0),v3(0,4.4f,0),.05f,.03f),IRON);for(int k=0;k<4;k++)U(cap(a,v3(-.55f+.08f*k,3.0f+k*.34f,0),v3(.55f-.08f*k,3.0f+k*.34f,0),.022f),IRON);}
  for(int i=0;i<6;i++){static const float X[6]={-5.6f,-5.0f,5.3f,11.9f,12.6f,-12.2f};V q=sub(p,v3(X[i],0,PZ+1.55f-.2f*(i%2)));float k=.8f+.3f*hs(i,2,4);q=mul(q,1/k);U(frus(sub(q,v3(0,.20f,0)),.15f,.23f,.20f)*k,CLAY);float d=1e9f;for(int j=0;j<6;j++){float an=j*1.1f+i;d=mn(d,cap2(q,v3(0,.38f,0),v3(cosf(an)*.26f,.78f+.16f*hs(i,j,5),sinf(an)*.22f),.03f,.012f));d=mn(d,ell(sub(q,v3(cosf(an)*.26f,.80f+.16f*hs(i,j,5),sinf(an)*.22f)),v3(.10f,.07f,.10f)));}U(d*k*.8f,LEAF);}
  {V q=sub(p,v3(3.4f,0,PZ+.7f));U(mx(ell(sub(q,v3(0,.13f,0)),v3(.24f,.13f,.24f)),q.y-.13f),CLAY);U(cyl(sub(q,v3(0,.125f,0)),.20f,.008f),MILK);}}
int layer(int k){YH=292;F=620;SUN=v3(.42f,.52f,.62f);AMB=.42f;KEY=.70f;BOU=.10f;
  if(k==1){W=1240;H=330;X0=-620;Y0=60;CAM=v3(0,14,0);TMAX=700;AOR=4;SHAD=0;STEPS=420;KSTEP=.8f;return 1;}
  if(k==2){W=1500;H=400;X0=-750;Y0=100;CAM=v3(0,9,0);TMAX=150;AOR=1.2f;SHMAX=40;SHK=9;STEPS=460;KSTEP=.8f;return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=280;KSTEP=.8f;SUN=v3(.40f,.62f,-.44f);AMB=.62f;KEY=.40f;return 1;}
  if(k>=40&&k<82){ORTHO=1;YH=0;CAM=v3(.05f,.0f,-6);TMAX=14;AOR=.14f;SHMAX=2;SHK=10;STEPS=200;KSTEP=.8f;SUN=v3(.30f,.72f,-.42f);AMB=.42f;KEY=.62f;
    if(k<60){F=150;W=330;H=260;X0=-165;Y0=-252;SUN=v3(.30f,.70f,.30f);AMB=.40f;RIM=.55f;return 1;}
    F=26;W=62;H=50;X0=-31;Y0=-46;if(k<72)return 1;if(k>=80){F=30;W=46;H=52;X0=-21;Y0=-48;return 1;}return 0;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(*m==FUR){V q=rY(p,L<60?-.42f:L<80?-.30f:L==80?-.5f:.4f);int b=0;TK=0;dst(p);int tk=TK;V r=q;float st=POSE?sinf(r.y*34+r.x*8):sinf(r.x*30+r.y*9+sinf(r.y*14)*.8f);if(st>.35f&&(tk!=2||r.y>.9f)&&r.y>.30f)b|=1;if(tk==1&&fr(r.y*5.5f)<.45f)b|=1;
    if((!POSE&&((r.y<.50f&&tk==0)||(tk==2&&r.x<-.83f&&r.y<.93f)))||(POSE&&((r.x<-.12f&&r.y<.80f&&tk==0)||r.y<.12f)))b|=2;if(tk==1||tk==2&&(r.x<-.80f||r.y>1.04f)||r.y<.22f)b|=4;float v=vn3(v3(p.x*3.1f,p.y*3.1f,p.z*3.1f),6),w=vn3(v3(p.x*2.7f+5,p.y*2.7f,p.z*2.7f),12);if(v>.56f)b|=8;if(w>.60f)b|=16;*m=FUR+b;*s*=L<60?.80f+.22f*vn3(v3(p.x*18,p.y*34,p.z*18),3)+.14f*vn3(mul(p,60),9):.92f+.14f*vn3(mul(p,14),3);return;}
  if(*m==EYE){V q=rY(p,L<60?-.42f:-.30f);*s=1;return;}if(*m==LAN){*s=.55f+.5f*ab(sinf(p.y*46));return;}
  if(*m==TILE){float u=ab(n.x)>ab(n.z)?p.z:p.x;*s*=.80f+.36f*powf(ab(sinf(u*(L==1?1.6f:L==9?5:3.4f))),.7f);}
  if(*m==BRICK){float u=ab(n.x)>ab(n.z)?p.z:p.x;float k=L==9?1:L==2?1.3f:4;int j=floorf(p.y/(.16f*k));float bu=u/(.44f*k)+.5f*(j&1);*s*=.80f+.30f*hs((int)floorf(bu),j,3);if(fr(p.y/(.16f*k))<.14f||fr(bu)<.06f)*s*=.72f;}
  if(*m==WALL&&L<=2){*s*=.86f+.22f*fb2(p.x*.5f+p.z*.5f,p.y*.5f,3,4);if(ab(n.y)<.3f){float k=L==1?2.6f:1.5f;float u=(ab(n.x)>ab(n.z)?p.z:p.x)/k,v=p.y/(k*1.25f);int i=floorf(u),j=floorf(v);if(fr(u)>.34f&&fr(u)<.70f&&fr(v)>.28f&&fr(v)<.72f&&p.y>-1){int on=hs(i,j,(int)(p.z*.1f)+7)>.46f;*m=on?LIT:DARK;*s=on?.35f+.5f*hs(i,j,9):.2f;if(ab(fr(u)-.52f)<.035f)*s*=.5f;}}}
  if(*m==BRICK&&L==1&&ab(n.y)<.3f){float u=(ab(n.x)>ab(n.z)?p.z:p.x)/3,v=p.y/3.8f;if(fr(u)>.36f&&fr(u)<.68f&&fr(v)>.3f&&fr(v)<.72f&&hs((int)floorf(u),(int)floorf(v),5)>.55f){*m=LIT;*s=.4f;}}
  if(L==9){if(*m==FLOOR){float q=1.0f;*s*=.78f+.26f*hs((int)floorf(p.x/q),(int)floorf(p.z/q),4)+.10f*vn2(p.x*9,p.z*9,5);if(fr(p.x/q)<.03f||fr(p.z/q)<.045f)*s*=.55f;}if(*m==LIT)*s=.55f+.3f*vn2(p.x*2,p.z*3,4);}}

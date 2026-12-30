// 十九世纪末的世博会：夜里，大水池两边是白色的宫殿，灯泡把每一道边都描了出来
#include "rm.h"
enum{WHITE=1,WARM,DARK,IRON,BULB,GOLD,GLASS,PAVE,WATER,CLOTH,GREEN,STONE,GLOBE,BRASS,FACE};
// 雕像：一个小人影，举着火炬
static float statue(V p,float h){p=mul(p,1/h);float d=cap2(p,v3(0,0,0),v3(0,.62f,0),.15f,.10f);d=smin(d,sph(sub(p,v3(0,.80f,0)),.085f),.05f);d=smin(d,cap2(p,v3(.05f,.62f,0),v3(.26f,.98f,0),.045f,.03f),.04f);return d*h;}
// 宫殿的一面长墙：底层大拱廊，上层柱列，檐口，女儿墙上站着雕像。u 沿墙，v 离墙面多远（外侧为负），h 总高
static void facade(float u,float y,float v,float half,float h,float bay,int seed){
  if(v<-14){U(mx(ab(u)-half,mx(-v-9.f+0,y-h-6))+0*bay,WHITE);} 
  float k=roundf(u/bay),w=u-bay*cl(k,-floorf(half/bay-.5f),floorf(half/bay-.5f));float d=mx(mx(ab(u)-half,y-h),-v);d=mx(d,v-26);
  float hh=h*.56f;float a=arch(w,y-1.2f,bay*.30f,hh*.60f);d=mx(d,-mx(a,v-5));float b=mx(ab(w)-bay*.27f,ab(y-h*.75f)-h*.105f);d=mx(d,-mx(b,v-2.2f));
  // 半圆柱、腰线、檐口
  float cw=ab(w)-bay*.5f,c=mx(h2(cw,v+.4f)-bay*.075f,mx(y-h*.90f,-y));d=mn(d,c*.8f);d=mn(d,bx2(y-h*.60f,v+.6f,.9f,1.3f));d=mn(d,mx(bx2(y-h*.93f,v+1.0f,1.1f,1.9f),ab(u)-half-1.5f));d=mn(d,mx(bx2(y-h*1.02f,v-.2f,1.6f,.5f),ab(u)-half));d=mx(d,ab(u)-half-1.8f);U(d*.85f,WHITE);
  if(y>h)U(statue(v3(w-bay*.5f*(w>0?1:-1),y-h-1.6f,v-.3f),6.2f),GOLD);
  float g=mx(ab(v-5.2f)-.3f,mx(ab(u)-half+1,ab(y-h*.4f)-h*.42f));U(g,hs((int)k,seed,3)>.12f?WARM:DARK);}
// 小穹顶亭子
static void pavilion(V p,float r,float h){float R=h2(p.x,p.z);if(R>r*2.2f&&p.y<h*2.4f){U(R-r*1.5f,WHITE);return;}V q=p;int k=pol(&q.x,&q.z,8);float d=mx(q.x-r,p.y-h);d=mx(d,-mx(arch(q.z,p.y-1,r*.24f,h*.55f),-(q.x-r*.62f)));d=mn(d,mx(mx(q.x-r-1.2f,ab(p.y-h*.94f)-1.1f),0));V e=p;pol(&e.x,&e.z,16);d=mn(d,mx(h2(e.x-r-.6f,e.z)-.62f,p.y-h*.9f));U(d*.85f,WHITE);U(mx(q.x-r*.6f,p.y-h*.8f),WARM);
  float dm=ell(sub(p,v3(0,h,0)),v3(r*.98f,r*1.25f,r*.98f));dm=mx(dm,-(p.y-h));V g=p;pol(&g.x,&g.z,16);float rb=ab(g.z)-.35f;U(mx(dm,0)+0,GREEN);U(mx(dm-.45f,rb)*.8f,GOLD);U(cyl(sub(p,v3(0,h+r*1.4f,0)),r*.17f,r*.28f),WHITE);U(sph(sub(p,v3(0,h+r*1.76f,0)),r*.17f),GOLD);U(cap(p,v3(0,h+r*1.7f,0),v3(0,h+r*2.5f,0),.22f),GOLD);}
// 尽头的主馆：大门洞、八角鼓座、长穹顶
static void hall(V p){float h=46;facade(p.x,p.y,p.z,118,30,11.8f,5);
  V q=p;q.z-=20;float d=bx(sub(q,v3(0,h/2,0)),34,h/2,30);float ar=arch(q.x,q.y-2,15,21);d=mx(d,-mx(ar,q.z+12));d=mn(d,mx(mx(ab(ar)-1.5f,q.z+29.5f),-(q.z+32)));d=mn(d,bx(sub(q,v3(0,h-1,0)),36,1.6f,32));for(int s=-1;s<=1;s+=2){d=mn(d,cyl(sub(q,v3(s*26,h/2,-31.5f)),2.1f,h/2));d=mn(d,cyl(sub(q,v3(s*20.5f,h/2,-31.5f)),1.9f,h/2));}U(d*.85f,WHITE);U(mx(ar,ab(q.z+11)-.4f),GLASS);
  V e=q;pol(&e.x,&e.z,8);float dr=mx(e.x-27,ab(q.y-h-11)-11);dr=mx(dr,-mx(arch(rep(e.z,7.2f),q.y-h-3,2.2f,9),-(e.x-23)));dr=mn(dr,mx(e.x-29,ab(q.y-h-21.5f)-1.3f));U(dr*.85f,WHITE);U(mx(e.x-22,ab(q.y-h-10)-10),WARM);
  float dm=ell(sub(q,v3(0,h+22,0)),v3(26.5f,42,26.5f));dm=mx(dm,-(q.y-h-22));U(dm,GREEN);V g=q;pol(&g.x,&g.z,16);U(mx(dm-.9f,ab(g.z)-.75f)*.8f,GOLD);float ln=mx(h2(q.x,q.z)-5,ab(q.y-h-68)-7);V a=q;pol(&a.x,&a.z,8);ln=mx(ln,-mx(arch(a.z,q.y-h-62,1.2f,7),-(a.x-3)));U(ln,WHITE);U(mx(h2(q.x,q.z)-3,ab(q.y-h-68)-6),BULB);U(ell(sub(q,v3(0,h+75,0)),v3(5,6,5)),GOLD);U(statue(sub(q,v3(0,h+80,0)),13),GOLD);
  for(int s=-1;s<=1;s+=2){U(statue(sub(q,v3(s*30,h,-26)),11),GOLD);}
  // 门前的大瀑布：一级一级的水阶
  {V w=sub(p,v3(0,0,-34));float st=ceilf(cl((w.z+22)/5.5f,0,6));float y=st*2.0f;float c=mx(mx(ab(w.x)-24+st*1.6f,w.y-y),mx(-w.z-24,w.z-16));U(c*.7f,WATER);for(int s=-1;s<=1;s+=2){float b=mx(mx(ab(w.x-s*(26-st*1.6f))-2.2f,w.y-y-2.2f),mx(-w.z-24,w.z-16));U(b*.7f,WHITE);}}}
// 铁塔：四条腿收拢，三层平台，顶上一只浑天仪一样的球
static void tower(V p){float H=236;if(h2(p.x,p.z)>70&&p.y<120){U(h2(p.x,p.z)-60,IRON);return;}float y=p.y,r=3.2f+44*powf(cl(1-y/H,0,1),2.3f);float X=ab(p.x),Z=ab(p.z);if(Z>X){float t=X;X=Z;Z=t;}float lw=mx(1.5f,r*.17f);float dl=mx(ab(X-r)-lw,ab(Z-r)-lw);float k=mx(5,lw*3.1f),u=y/k;float lat=mn(ab(rep((X+Z)-u*k,k*.9f)),ab(rep((X+Z)+u*k,k*.9f)))*.6f-.42f;float leg=mx(dl,mn(lat,mx(-ab(ab(X-r)-lw)+0,-9)));leg=mx(dl,mn(lat,mn(ab(ab(X-r)-lw)-.5f,ab(ab(Z-r)-lw)-.5f)));leg=mx(leg,mx(-y,y-H));U(leg*.42f,IRON);
  // 横梁、平台
  float bl=mx(mx(ab(X-r)-.8f,Z-r),mn(ab(rep(y,k*2))-.5f,mn(ab(rep(Z-y,k*1.6f)),ab(rep(Z+y,k*1.6f)))-.35f));U(mx(bl,mx(46-y,y-H))*.42f,IRON);static const float P[3][2]={{44,33},{98,17},{196,7.5f}};for(int i=0;i<3;i++){U(bx(sub(p,v3(0,P[i][0],0)),P[i][1],2.4f,P[i][1]),IRON);U(bx(sub(p,v3(0,P[i][0]-3.4f,0)),P[i][1]-2,1.6f,P[i][1]-2),WARM);}
  // 底下的大拱
  {float a=h2(p.x,y-4)-31;float t=mx(ab(a)-1.6f,ab(ab(p.z)-r)-1.2f);U(mx(t,4-y)*.7f,IRON);}
  V g=sub(p,v3(0,H+9,0));U(ab(len(g)-9)>.0f?mx(ab(len(g)-9)-.35f,mn(ab(rep(atan2f(g.z,g.x),TAU/8))*h2(g.x,g.z)-.45f,ab(rep(g.y,5.2f))-.4f)):0,GOLD);U(sph(g,3.4f),BULB);}
void map(V p){
  if(L==1){ // 远处：铁塔、几座尖塔、气球棚
    U(p.y+.2f,DARK);V t=sub(p,v3(-236,0,760));tower(t);
    for(int i=0;i<9;i++){float x=-640+i*165+40*hs(i,1,2),z=660+80*hs(i,2,2),h=34+46*hs(i,3,2),w=8+8*hs(i,4,2);V q=sub(p,v3(x,0,z));if(ab(x+236)<70||ab(x-262)<120)continue;if(h2(q.x,q.z)>w*3+20){U(h2(q.x,q.z)-w*2.4f,WHITE);continue;}if(i%3==0)pavilion(mul(q,.55f),13,30);else{U(bx(sub(q,v3(0,h/2,0)),w,h/2,w),WHITE);U(pyr(sub(q,v3(0,h+w*1.3f,0)),w*1.05f,.3f,w*1.3f),GREEN);U(bx(sub(q,v3(0,h*.8f,0)),w+.15f,2,w*.6f),BULB);}}
    U(bx(sub(p,v3(330,14,700)),210,14,30),WHITE);U(mx(cylx(sub(p,v3(330,26,700)),33,206),-(p.y-24)),GLASS);U(bx(sub(p,v3(-560,12,690)),150,12,30),WHITE);return;}
  if(L==2){ // 大水池与两边的宫殿
    float wx=ab(p.x)-46;U(mx(p.y-0,0)+0*wx,wx<0&&p.z<392?WATER:PAVE);{float cb=mx(mx(ab(wx-1)-1,p.y-1.6f),p.z-394);U(cb,STONE);U(mx(mx(ab(p.z-394)-1,p.y-1.6f),ab(p.x)-48),STONE);}
    hall(sub(p,v3(0,0,452)));
    for(int s=-1;s<=1;s+=2){float u=p.z-255,v=s*p.x-88;if(v<-30){U(-v-18,WHITE);}else{facade(u,p.y,v,122,29,12.2f,s+7);}
      for(int e=0;e<3;e++)pavilion(sub(p,v3(s*96,0,133+e*122)),13.5f,37);}
    // 池子两岸的灯柱、像柱
    if(ab(ab(p.x)-52)<9&&p.y<26){float z=p.z-22*cl(roundf(p.z/22),2,17);V q=v3(ab(p.x)-52,p.y,z);U(cyl(sub(q,v3(0,4,0)),.32f,4),IRON);for(int k=-1;k<=1;k++)U(sph(sub(q,v3(0,8.4f-ab(k)*.9f,k*1.5f)),.85f),BULB);}else if(p.y<26)U(ab(ab(p.x)-52)-7,IRON);
    {V q=sub(p,v3(0,0,208));U(cyl(sub(q,v3(0,1.0f,0)),11,1.3f),STONE);U(cyl(sub(q,v3(0,3.6f,0)),2.6f,3.6f),STONE);U(cyl(sub(q,v3(0,7.4f,0)),3.5f,.6f),STONE);U(statue(sub(q,v3(0,8,0)),13),GOLD);}
    return;}
  // 前景：石栏杆平台，两盏玉兰灯，一架手摇风琴
  U(bx(sub(p,v3(0,-1,PZ-6)),60,1,8.7f),PAVE);float z=p.z-PZ-2.3f;U(bx(v3(p.x,p.y-.10f,z),60,.10f,.24f),STONE);U(bx(v3(p.x,p.y-.99f,z),60,.09f,.23f)-.02f,STONE);{float x=rep(p.x,4.2f);U(bx(v3(x,p.y-.55f,z),.30f,.60f,.28f),STONE);U(bx(v3(x,p.y-1.17f,z),.35f,.06f,.33f),STONE);if(ab(x)>.34f)U(balu(v3(rep(p.x,.30f),p.y-.18f,z)),STONE);U(sph(v3(x,p.y-1.42f,z),.21f),STONE);}
  for(int s=-1;s<=1;s+=2)for(int e=0;e<2;e++){V q=sub(p,v3(s*(6.3f+e*7.8f),0,PZ+2.3f));if(h2(q.x,q.z)>1.4f){U(h2(q.x,q.z)-1.2f,IRON);continue;}float y=q.y;U(mx(h2(q.x,q.z)-(.10f+.10f*sst(1.7f,1.2f,y)+.03f*(ab(rep(y,.8f))<.05f)),mx(1.1f-y,y-4.3f))*.7f,IRON);for(int k=0;k<4;k++){float a=k*PI/2+.4f;V o=v3(cosf(a)*.62f,4.05f,sinf(a)*.62f);U(cap(q,v3(0,3.7f,0),v3(o.x,3.86f,o.z),.035f),IRON);U(sph(sub(q,o),.23f),GLOBE);}U(sph(sub(q,v3(0,4.72f,0)),.33f),GLOBE);}
  {V q=sub(p,v3(-9.9f,0,PZ+1.3f));if(len(sub(q,v3(0,1,0)))>2.4f)U(len(sub(q,v3(0,1,0)))-2.1f,BRASS);else{U(bx(sub(q,v3(0,1.0f,0)),.92f,.52f,.40f)-.03f,CLOTH);U(bx(sub(q,v3(0,1.0f,-.42f)),.78f,.40f,.02f),GOLD);for(int k=-5;k<=5;k++)U(mx(h2(q.x-k*.145f,q.z+.45f)-.052f,ab(q.y-1.1f)-.30f-.02f*(5-ab(k))),BRASS);for(int k=-1;k<=1;k+=2){V w=sub(q,v3(k*.72f,.36f,0));U(mx(ab(h2(w.x,w.y)-.34f)-.035f,ab(w.z+.36f)-.04f),IRON);U(mx(mx(h2(w.x,w.y)-.34f,ab(w.z+.36f)-.02f),ab(rep(atan2f(w.y,w.x),PI/4))*h2(w.x,w.y)-.02f),IRON);}U(torz(sub(q,v3(1.12f,1.0f,0)),.2f,.03f),BRASS);}}
  {V q=sub(p,v3(10.0f,0,PZ+1.2f));float y=q.y,r=h2(q.x,q.z);if(r>1.6f)U(r-1.4f,STONE);else{U(mx(r-(.30f+.10f*sst(.3f,0,y)),y-.7f)*.7f,STONE);U(mx(r-.34f-.42f*sst(.6f,1.25f,y),mx(.6f-y,y-1.25f))*.6f,STONE);V l=sub(q,v3(0,1.5f,0));U((len(l)-.52f-.16f*vn3(mul(l,6),4))*.6f,GREEN);U((len(sub(l,v3(0,.1f,0)))-.50f-.20f*vn3(mul(l,6),9))*.6f,CLOTH);}}}
int layer(int k){YH=292;F=620;SUN=v3(.35f,.75f,-.5f);AMB=.30f;KEY=.22f;
  if(k==1){W=1240;H=360;X0=-620;Y0=0;CAM=v3(0,11,0);TMAX=1500;AOR=5;SHAD=0;STEPS=420;KSTEP=.75f;return 1;}
  if(k==2){W=1400;H=420;X0=-700;Y0=40;CAM=v3(0,11,0);TMAX=700;AOR=3;SHAD=0;STEPS=420;KSTEP=.8f;return 1;}
  if(k==9){STAGE AMB=.40f;KEY=.30f;W=1700;H=640;X0=-850;Y0=0;STEPS=260;KSTEP=.8f;return 1;}return 0;}
// 灯泡沿着每道边一颗颗点过去；离灯近的墙给照亮
static float beads(float u,float st,float w){return ab(rep(u,st))<w;}
void skin(V p,V n,float t,int*m,float*s){
  if(L==2&&(*m==WHITE||*m==GOLD)){float y=p.y;int hallz=p.z>400;float px=t/F; // 一格合多少米
    float u=hallz?p.x:p.z,h=hallz?30:29,glow=0;int side=!hallz&&ab(p.x)>70;
    if(*m==WHITE){float up=cl(n.y,0,1);
      // 檐口、腰线两条灯带
      float bs=mx(2.6f,px*3.1f);if(side||hallz){float a=ab(y-h*.955f),b=ab(y-h*.625f);if((a<px*.62f||b<px*.62f)&&beads(u,bs,px*.62f)&&ab(n.y)<.7f){*m=BULB;*s=1;return;}glow=mx(.55f*expf(-ab(y-h*.95f)/2.6f),.42f*expf(-ab(y-h*.62f)/2.4f));float bay=hallz?11.8f:12.2f,w=(hallz?p.x:p.z-255);w-=bay*roundf(w/bay);float hh=h*.56f,ar=ab(arch(w,y-1.2f,bay*.30f,hh*.60f)-.5f);if(ar<px*.55f&&fr((y+w*1.3f)/bs)<.42f&&ab(n.y)<.5f){*m=BULB;*s=.9f;return;}glow+=.30f*expf(-ar/1.6f)+.26f*expf(-y/7);float v=hallz?p.z-452:ab(p.x)-88;if(v>.3f&&v<8&&y<hh*1.12f)glow+=.62f*sst(.3f,4.5f,v)*(.8f+.2f*vn2(u,y,5));}
      *s=*s*.55f+glow*(.75f+.25f*vn2(u*.4f,y*.4f,3))+.04f;*s*=.9f+.16f*fb2(u*.15f,y*.2f,3,4);}
    else *s=*s*.8f+.34f;}
  if((*m==WHITE)&&L==2&&p.y>31&&p.z>400){float px=t/F;V q=sub(p,v3(0,0,472));if(ab(p.y-45.4f)<px*.6f&&beads(p.x,3.4f,px*.6f)){*m=BULB;*s=1;return;}if(ab(p.y-67.5f)<px*.6f&&beads(atan2f(q.z,q.x)*28,3.4f,px*.7f)){*m=BULB;*s=1;return;}float ar=ab(arch(p.x,p.y-2,15,21)+.6f);if(ar<px*.6f&&fr((p.y+p.x)/4)<.45f){*m=BULB;*s=1;return;}*s+=.34f*expf(-ab(p.y-45)/3)+.34f*expf(-ab(p.y-67)/3)+.4f*expf(-ar/2.5f);}
  if(L==2&&*m==GOLD){float px=t/F;if(p.z>400&&p.y>68&&p.y<108&&beads(p.y,3.6f,px*.7f)){*m=BULB;*s=1;return;}}
  if(L==2&&*m==WARM){float u=p.z>400?p.x:p.z;*s=.50f+.42f*vn2(u*.5f,p.y*.35f,8)-.16f*(ab(rep(u,3))<.35f)-.1f*(ab(rep(p.y,4))<.3f);}
  if(*m==GLASS)*s=.55f+.4f*vn2(p.x*.3f,p.y*.3f,8)-.35f*(ab(rep(p.x,L==1?9:4))<(L==1?.8f:.4f)||ab(rep(p.y,L==1?6:4))<(L==1?.7f:.4f));
  if(L==2&&*m==PAVE){float a=ab(p.x)-52,z=rep(p.z,22);*s=.10f+.5f*expf(-h2(a,z)/7)+.20f*expf(-ab(ab(p.x)-86)/9);}
  if(L==2&&*m==STONE)*s=*s*.7f+.18f;
  if(L==1){float px=t/F;if(*m==IRON){*s=.16f+.4f*(*s);float y=p.y;if(ab(y-44)<2.4f||ab(y-98)<2||ab(y-196)<2){if(beads(p.x,4.6f,1.3f)&&ab(rep(y,4.8f))<1.2f){*m=BULB;*s=.9f;return;}*s+=.25f;}V q=sub(p,v3(-236,0,760));float r=3.2f+44*powf(cl(1-y/236,0,1),2.3f);if(ab(ab(q.x)-r)<1.4f&&beads(y,6,1.1f)){*m=BULB;*s=.8f;return;}}
    if(*m==WHITE){*s=*s*.6f+.12f+.22f*expf(-ab(rep(p.y,13))/2);if(ab(rep(p.y-3,9))<1.1f&&beads(p.x,5.4f,1.1f)&&hs((int)roundf(p.x/5.4f),(int)roundf(p.y/9),3)>.25f){*m=BULB;*s=.6f;}}if(*m==DARK)*m=p.z>1200?0:DARK;}
  if(L==9){if(*m==PAVE){float a=ab(rep(p.x+p.z,1.5f)),b=ab(rep(p.x-p.z,1.5f));int c=((int)floorf((p.x+p.z)/1.5f+.5f)+(int)floorf((p.x-p.z)/1.5f+.5f))&1;*s*=c?1.05f:.66f;if(a<.03f||b<.03f)*s*=.6f;}
    float g=0;for(int s_=-1;s_<=1;s_+=2)for(int e=0;e<2;e++){V q=sub(p,v3(s_*(6.3f+e*7.8f),4.0f,PZ+2.3f-.4f));float d=len(q);g+=1.9f/(1+d*d*.55f)*cl(.35f-.65f*dot(n,mul(q,1/d)),0,1);}*s=*s*.62f+g*.62f;*s*=.92f+.14f*fb2(p.x*3,p.z*3+p.y*3,3,4);if(*m==GOLD){float u=fr((p.x+9.9f)*3.2f),v=fr(p.y*3.2f);*s+=h2(u-.5f,v-.5f)<.2f?.25f:0;}}}

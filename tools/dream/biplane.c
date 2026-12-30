// 漫天的双翼飞机：清晨的云海上空
#include "rm.h"
enum{SKIN=1,WING,RED,DARK,WOOD,METAL,CLOUD,HULL,ROPE,GLASS,LAMP,BRASS,CANVAS,WHITE,PROP,STEEL,STEEL2,TRIM,CLOTH,PANEL,DIAL,FLOOR};
#define WZ (PZ+2.75f) // 窗墙离镜头多远
#define SWX 11.6f // 两边的墙
#define PW 2.9f   // 一格窗多宽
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
  if(L==9){ // 飞艇的驾驶舱：一整面圆角的舷窗，窗下是仪表台，头顶是打了孔的轻梁
    float x=p.x,y=p.y,z=p.z-WZ,ax=ab(x);
    U(bx(sub(p,v3(0,-.25f,WZ-6)),SWX+.3f,.25f,6.5f),FLOOR);U(bx(sub(p,v3(0,9.0f,WZ-6)),SWX+.3f,.25f,6.5f),STEEL);
    // 前墙和两边的墙：同一种窗，一格一格
    for(int w=0;w<2;w++){float u=w?p.z-(WZ-PW*.5f):x,v=w?ax-SWX:z;if(w&&p.z>WZ+.5f){CELL(p.z-WZ-.4f,.02f);continue;}if(v>1||v<-1.6f){CELL(v<0?-v-1.5f:v-.9f,.05f);continue;}float q=rep(u,PW),lim=w?(p.z>WZ?p.z-WZ:0):mx(ax-SWX,0);
      float low=bx2(q,y-3.52f,PW*.5f-.20f-.62f,2.56f-.62f)-.62f,up=bx2(q,y-7.30f,PW*.5f-.20f-.40f,.78f-.40f)-.40f,hole=mn(low,up);
      U(mx(mx(ab(v-.06f)-.06f,-hole),lim-.1f),STEEL);U(mx(mx(ab(hole-.035f)-.055f,ab(v+.02f)-.07f),lim),TRIM);
      // 铆钉
      if(v<.05f&&hole>.10f&&hole<.34f){float s=.34f;V k=v3(rep(q,s),rep(y,s),v);float e=len(v3(mx(ab(k.x)-.0f,0),k.y,k.z))-.030f;if(ab(hole-.20f)<.06f)U(e,STEEL2);}
      // 竖梁：两片夹一串圆孔
      {float m=rep(u-PW*.5f,PW);if(ab(m)<.5f){float g=bx2(m,v+.26f,.055f,.24f);g=mx(g,-(h2(rep(y,.62f),v+.28f)-.13f));U(mx(g,-1e9f),STEEL2);U(bx2(m,v+.50f,.15f,.025f),STEEL2);}else CELL(ab(m)-.45f,.02f);}
      // 腰线和窗台
      U(bx2(y-6.28f,v+.05f,.10f,.13f),TRIM);U(bx2(y-.90f,v+.10f,.045f,.20f),TRIM);
      // 卷起来的红帘子
      if((((int)roundf(u/PW)+40)%2)==0||w){U(mx(h2(y-5.92f,v+.17f)-.105f,ab(q)-PW*.5f+.34f),CLOTH);U(mx(mx(ab(v+.13f)-.012f,ab(q)-PW*.5f+.38f),mx(5.62f+.05f*cosf(q*9)-y,y-5.92f)),CLOTH);U(sph(v3(q,y-5.50f,v+.13f),.05f),BRASS);U(cap(v3(q,y,v+.13f),v3(0,5.52f,0),v3(0,5.70f,0),.012f),ROPE);}else{U(mx(h2(y-6.00f,v+.15f)-.07f,ab(q)-PW*.5f+.34f),CLOTH);}}
    // 仪表台：斜面上一排表
    if(z>-1.1f&&z<.1f&&y<1.6f){V c=v3(x,y,z);float d=mx(mx(ab(x)-SWX,ab(z+.34f)-.34f),mx((y-.80f-.80f*(z+.34f))*.78f,-y));U(d*.9f,PANEL);float q=rep(x,.80f);int id=(int)roundf(x/.80f);V n_=v3(q,(y-.80f)*.78f-(z+.34f)*.625f,(z+.34f)*.78f+(y-.80f)*.625f);float s_=n_.y-.012f;if(hs(id,3,5)<.86f){float R=.16f+.09f*hs(id,1,5);float rr=h2(n_.x,n_.z);U(mx(rr-R,ab(s_)-.035f)*.8f,BRASS);U(mx(rr-R+.035f,ab(s_-.02f)-.028f)*.8f,DIAL);}
      for(int k=-1;k<=1;k+=2){V l=sub(c,v3(id*.80f+k*.24f,1.06f,-.10f));U(sph(l,.026f),hs(id,k,9)<.4f?LAMP:RED);}}
    // 梁：横过头顶，三角格子
    for(int k=0;k<3;k++){float bz=z+1.2f+k*3.0f,by=y-8.35f;if(ab(bz)<.7f&&ab(by)<.7f){U(mx(bx2(bz,by-.34f,.17f,.035f),ax-SWX),STEEL2);U(mx(bx2(bz,by+.34f,.17f,.035f),ax-SWX),STEEL2);float t=ab(rep(x,1.1f))/.55f;float g=ab(by-(.34f-.68f*t))*.62f-.032f;U(mx(mx(g,ab(bz)-.05f),mx(ab(by)-.36f,ax-SWX)),STEEL2);}else CELL(h2(bz,by)-.6f,.04f);}
    // 舵轮自己在转（另画），这里只有它的架子；右手是车钟，左手是罗盘
    {V q=sub(p,v3(1.44f,0,WZ-1.35f));if(h2(q.x,q.z)<.7f&&y<2.4f){U(cap2(q,v3(0,0,.02f),v3(0,1.32f,.02f),.10f,.055f),BRASS);U(cyl(sub(q,v3(0,.05f,.02f)),.26f,.05f),BRASS);U(cylz(sub(q,v3(0,1.36f,-.02f)),.085f,.12f),BRASS);}else CELL(mx(h2(q.x,q.z)-.6f,y-2.4f+.1f),.03f);}
    {V q=sub(p,v3(5.35f,0,WZ-1.5f));if(h2(q.x,q.z)<.9f&&y<2.4f){U(cyl(sub(q,v3(0,.50f,0)),.085f,.50f),BRASS);U(cyl(sub(q,v3(0,.05f,0)),.27f,.05f),BRASS);U(cylz(sub(q,v3(0,1.26f,0)),.36f,.14f),BRASS);U(cylz(sub(q,v3(0,1.26f,-.05f)),.29f,.11f),DIAL);V a=rZ(sub(q,v3(0,1.26f,-.20f)),-.6f);U(cap(a,v3(0,0,0),v3(0,.52f,0),.028f),STEEL2);U(sph(sub(a,v3(0,.55f,0)),.06f),RED);U(sph(sub(q,v3(0,1.26f,-.20f)),.05f),BRASS);}else CELL(mx(h2(q.x,q.z)-.8f,y-2.4f+.1f),.03f);}
    {V q=sub(p,v3(-5.9f,0,WZ-1.4f));if(h2(q.x,q.z)<.8f&&y<2.2f){U(frus(sub(q,v3(0,.50f,0)),.26f,.18f,.50f),WOOD);U(cyl(sub(q,v3(0,1.04f,0)),.27f,.05f),BRASS);U(mx(sph(sub(q,v3(0,1.06f,0)),.25f),1.06f-y),GLASS);for(int s=-1;s<=1;s+=2){U(cap(q,v3(s*.25f,1.10f,0),v3(s*.40f,1.16f,0),.022f),BRASS);U(sph(sub(q,v3(s*.46f,1.16f,0)),.085f),s>0?RED:SKIN);}}else CELL(mx(h2(q.x,q.z)-.7f,y-2.2f+.1f),.03f);}
    // 传声筒、吊灯
    for(int s=-1;s<=1;s+=2){V q=sub(p,v3(s*3.62f+(s>0?.0f:-.0f),0,WZ-.42f));if(h2(q.x,q.z)<.4f&&y<2.6f){U(cap(q,v3(0,.8f,0),v3(0,1.9f,0),.045f),BRASS);U(cap2(q,v3(0,1.9f,0),v3(0,2.08f,-.20f),.05f,.13f),BRASS);}else CELL(mx(h2(q.x,q.z)-.35f,y-2.5f),.02f);V l=sub(p,v3(s*5.0f,6.9f,WZ-2.6f));if(len(l)<1.6f){U(mx(ab(len(l)-.30f)-.02f,-l.y-.02f),BRASS);U(sph(sub(l,v3(0,.02f,0)),.13f),LAMP);U(cap(l,v3(0,.3f,0),v3(0,1.4f,0),.018f),ROPE);}else CELL(len(l)-1.5f,.05f);}
    return;}
  if(L>=41&&L<=46){V q=rZ(p,(L-41)*TAU/8/6);U(torz(q,.58f,.050f),WOOD);U(torz(q,.58f,.022f)-.012f,BRASS);U(cylz(q,.12f,.09f),BRASS);V s=q;pol(&s.x,&s.y,8);U(cap2(s,v3(.05f,0,0),v3(.60f,0,0),.040f,.034f),WOOD);U(ell(sub(s,v3(.75f,0,0)),v3(.13f,.045f,.045f)),WOOD);U(cylx(sub(s,v3(.42f,0,0)),.046f,.05f),BRASS);U(cylx(sub(s,v3(.645f,0,0)),.05f,.018f),BRASS);return;}
  // 动作图：11.. 双翼机，31 飞艇
  if(L>=31){ship(p);return;}
  int i=L-11;static const float A[10][4]={{PI/2,0,0,0},{1.2f,.12f,.05f,1},{.9f,-.10f,.06f,2},{.55f,.30f,.04f,0},{.2f,0,.05f,1},{-.5f,-.35f,.06f,2},{2.2f,.42f,.10f,0},{2.75f,.10f,.06f,1},{PI/2,.55f,.16f,2},{1.75f,-.5f,-.10f,1}};
  V q=rX(p,-A[i][2]);q=rY(q,A[i][0]-PI/2);q=rX(q,A[i][1]);plane(q,(int)A[i][3]);}
int layer(int k){YH=300;F=620;SUN=v3(.62f,.20f,.55f);AMB=.42f;KEY=.62f;BOU=.16f;
  if(k==1){W=1240;H=250;X0=-620;Y0=270;CAM=v3(0,150,0);TMAX=9000;AOR=26;SHMAX=700;SHK=5;STEPS=300;EPS=.0012f;return 1;}
  if(k==2){W=1500;H=420;X0=-750;Y0=130;CAM=v3(0,72,0);TMAX=900;AOR=12;SHMAX=240;SHK=4;STEPS=300;EPS=.001f;return 1;}
  if(k==9){STAGE AMB=.40f;KEY=.95f;BOU=.14f;W=1560;H=520;X0=-780;Y0=0;STEPS=1400;KSTEP=.9f;TMIN=4;AOR=.34f;AOK=1;SUN=v3(.50f,.36f,.72f);SHMAX=24;SHK=22;return 1;}
  if(k>=41&&k<=46){ORTHO=1;F=47.4f;W=88;H=88;X0=-44;Y0=-44;YH=0;CAM=v3(0,0,-6);TMAX=12;AOR=.12f;SHMAX=2;SHK=10;SUN=v3(.55f,.55f,-.45f);AMB=.34f;KEY=.55f;return 1;}
  if(k>=11&&k<=20){ORTHO=1;F=9.2f;W=100;H=64;X0=-50;Y0=-32;YH=0;CAM=v3(0,0,-20);TMAX=60;AOR=.8f;SHMAX=9;SHK=14;SUN=v3(.55f,.62f,-.45f);AMB=.36f;return 1;}
  if(k==31){ORTHO=1;F=2.7f;W=352;H=100;X0=-176;Y0=-52;YH=0;CAM=v3(0,0,-60);TMAX=160;AOR=4;SHMAX=40;SUN=v3(.62f,.35f,-.35f);AMB=.34f;return 1;}
  return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(*m==CLOUD){float w=dot(n,SUN);float b=cl(.5f+.5f*w,0,1);*s=.16f+.30f*cl(n.y*.5f+.5f,0,1)+*s*.46f+.20f*b*b;return;}
  if(*m==HULL&&L==31)*s*=.93f+.07f*(ab(rep(p.x,8))<.5f?-2:1);
  if(L==9){float u=ab(n.x)>.7f?p.z:p.x;
    if(*m==FLOOR){float w=.42f,a=fr(p.x/w);int i=floorf(p.x/w);*s*=.80f+.24f*hs(i,(int)floorf(p.z/3.1f+hs(i,1,1)),3)+.08f*vn2(p.x*11,p.z*1.1f,2);if(a<.06f)*s*=.55f;if(ab(p.x)<9&&p.z<WZ-1.95f&&p.z>WZ-5.4f){*m=CLOTH;*s*=.62f;float e=mn(9-ab(p.x),mn(WZ-1.95f-p.z,p.z-WZ+5.4f));*s*=.92f;if(e>.10f&&e<.20f||e>.30f&&e<.34f)*m=BRASS,*s*=.8f;else if(e<.10f)*s*=.8f;else if(e>.5f){float a_=ab(rep(p.x,1.1f)),b_=ab(rep(p.z-WZ+3.67f,1.1f));if(ab(a_+b_-.38f)<.035f)*s*=1.5f;}}}
    if(*m==STEEL){*s*=.92f+.14f*vn2(p.x*1.4f+p.z,p.y*1.2f,3);if(fr(p.y/1.45f+.4f)<.012f)*s*=.6f;}
    if(*m==CLOTH&&p.y>1)*s*=.86f+.3f*ab(sinf(u*11));if(*m==PANEL)*s*=.88f+.14f*vn2(p.x*3,p.y*8,3);
    if(*m==DIAL){float q=rep(p.x,.80f);int id=(int)roundf(p.x/.80f);if(p.y<1.12f&&p.z>WZ-1.0f){float zz=(p.z-WZ+.34f)*.78f+(p.y-.80f)*.625f,an=atan2f(q,zz),rr=h2(q,zz),R=.125f+.09f*hs(id,1,5);float th=TAU*hs(id,7,5);*s=.58f;if(rr>R*.72f&&fr(an/TAU*12)<.22f)*s=.12f;V d=v3(sinf(th),0,cosf(th)*1.f);float t_=q*d.x+zz*d.z,o=ab(q*d.z-zz*d.x);if(t_>-.02f&&t_<R*.8f&&o<.014f)*s=.05f;}else{float dx=p.x-5.35f,dy=p.y-1.26f,an=atan2f(dx,dy),rr=h2(dx,dy);*s=.62f;if(ab(rep(an,TAU/8))*rr<.012f&&rr>.08f)*s=.12f;if(ab(rr-.19f)<.008f)*s=.3f;}return;}
    // 灯和天光：朝里的一面照不到太阳，补一点
    *s=*s*1.06f+.10f*cl(-n.z,0,1)+.05f*cl(n.y,0,1);return;}}

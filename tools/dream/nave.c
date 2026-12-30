// 中世纪的教堂：长长的中殿，两排束柱撑着尖拱，彩窗，玫瑰窗，烛火
#include "rm.h"
enum{STONE=1,STONE2,GLASS,LEAD,FLOOR,WOOD,GOLD,CANDLE,FLAME,CLOTH,DARK,IRON,ROSE,WAX};
#define HWN 7.2f   // 中殿半宽
#define BAY 7.6f   // 一间的进深
#define AH 7.4f    // 底层拱起拱高
#define TR 14.6f   // 连拱廊
#define CL_ 18.6f   // 高窗起
#define VS 21.5f   // 拱顶起拱
#define ZE 96.f    // 尽头
static float ZA=0,ZB=200; // 这一层画哪一段
static void lancet(float u,float y,float w,float h,float dep,float v,int id){float g=gothic(u,y,w,h);U(mx(mx(g,ab(v-dep)-.05f),0),GLASS);float mul_=mn(ab(u)-.09f,mn(ab(ab(u)-w*.5f)-.06f,ab(rep(y,1.35f))-.05f));U(mx(mx(g,mul_),ab(v-dep+.10f)-.10f)*.8f,LEAD);}
void map(V p){
  if(L<=3){float z=p.z,x=ab(p.x),y=p.y,v=x-HWN;float zz=z-BAY*floorf(z/BAY)-BAY*.5f; // zz 离一间正中多远；柱子在 ±BAY/2
    float cz=BAY*.5f-ab(zz);int k=floorf(z/BAY),side=p.x>0;
    U(y,FLOOR);
    // 墙：底层拱廊、连拱廊、高窗
    float w=mx(-v,v-1.7f);w=mx(w,y-VS-9);w=mx(w,-gothic(zz,y,2.55f,AH));{float d=w;d=mx(d,-mx(mx(gothic(rep(zz,1.55f),y-TR,.52f,1.9f),ab(zz)-3.05f),v-.95f));d=mx(d,-gothic(zz,y-CL_,2.0f,4.6f));U(d,STONE);}
    // 拱券上的线脚
    {float g=gothic(zz,y,2.55f,AH);U(mx(ab(g-.30f)-.14f,mx(v-.02f,-v-.20f))*.8f,STONE2);U(mx(ab(g-.72f)-.10f,mx(v-.02f,-v-.12f))*.8f,STONE2);float g2=gothic(rep(zz,1.55f),y-TR,.52f,1.9f);U(mx(mx(ab(g2-.14f)-.08f,ab(zz)-3.1f),mx(v-.02f,-v-.12f))*.8f,STONE2);}
    lancet(zz,y-CL_,2.0f,4.6f,.55f,v,k);
    for(int e=0;e<2;e++)U(mx(ab(y-(e?CL_-.55f:TR-.75f))-.16f,mx(v-.02f,-v-.26f)),STONE2);
    // 束柱：中间一根粗的，四面贴着细柱，正面三根一直升到拱顶
    {float r=h2(cz,v-.70f);U(mx(r-.80f,y-VS),STONE);for(int a=0;a<8;a++){float an=a*PI/4;U(mx(h2(cz-.80f*cosf(an),v-.70f-.80f*sinf(an))-.17f,y-AH-1.2f),STONE2);}
     U(mx(h2(cz,v+.22f)-.24f,y-VS-1),STONE2);for(int s=-1;s<=1;s+=2)U(mx(h2(cz-s*.40f,v+.06f)-.15f,y-VS-1),STONE2);U(mx(ab(r-.92f)-.20f,ab(y-AH-.75f)-.34f)*.8f,STONE2);U(mx(r-1.22f,ab(y-.35f)-.35f),STONE);U(mx(h2(cz,v+.22f)-.44f,ab(y-VS+.1f)-.26f),STONE2);}
    // 侧廊的外墙和窗
    {float vv=v-6.6f;float d=mx(-vv,vv-1.5f);d=mx(d,-gothic(zz,y-3.2f,1.5f,4.4f));if(v>1.2f){U(d,STONE);lancet(zz,y-3.2f,1.5f,4.4f,7.05f,v,k+50);float s=9.6f-y+(-.12f)*powf(ab(v-3.8f),2)+.0f;U(mx(s,.0f-v+1.2f)*.7f,STONE);}}
    // 肋拱顶：尖筒拱横竖相交
    {float R=HWN*1.42f,c=HWN*.42f;float tx=x+c;float yy=y-VS;float b1=R-h2(tx,yy);float R2=BAY*.5f*1.9f,c2=BAY*.5f*.9f,sc=1.22f;float tz=ab(zz)+c2;float b2=(R2-h2(tz,yy/sc*.78f))*1.0f;float vault=mn(b1,1e9f);float cross_=mx(b1,b2);if(y>VS-1){float d=mn(b1>0?b1:b1,1e9f);d=b1;d=mx(d,b2*.8f)>0&&b2<b1?d:d;float sh=smax(b1,-b2*.0f-1e3f,.1f);U(mn(b1,9)*.7f,STONE);
        // 肋：对角两根，横一根，脊一根
        float yr=sqrtf(mx(0,R*R-tx*tx));float dg=ab(ab(zz)*HWN/(BAY*.5f)-x)*.52f;U(mx(ab(dg)-.17f,mx(ab(b1-.12f)-.24f,VS-y))*.7f,STONE2);U(mx(ab(cz)-.24f,mx(ab(b1-.14f)-.30f,VS-y))*.7f,STONE2);U(mx(ab(p.x)-.13f,mx(ab(b1-.10f)-.20f,VS-y))*.7f,STONE2);U(sph(v3(p.x,y-VS-R*.905f+.25f,zz),.46f),GOLD);}}
    // 尽头：玫瑰窗，底下五扇尖窗，祭坛
    if(L==1){float e=z-ZE;float d=mx(-e,e-2);float r=h2(p.x,y-21.2f);d=mx(d,-mx(r-5.6f,e-1.0f));for(int i=-2;i<=2;i++)d=mx(d,-mx(gothic(p.x-i*2.55f,y-5.6f,.95f,6.0f),e-1.0f));U(d,STONE);U(mx(r-5.6f,ab(e-.9f)-.05f),ROSE);{float an=atan2f(p.x,y-21.2f);float sp=ab(rep(an,TAU/16))*r;float ld=mn(mn(ab(r-1.25f)-.14f,ab(r-3.4f)-.12f),mn(mx(sp-.10f,1.2f-r),ab(h2(r-4.45f,rep(an,TAU/16)*r)-.80f)-.10f));U(mx(mx(ld,r-5.6f),ab(e-.6f)-.2f)*.7f,LEAD);U(mx(ab(r-5.9f)-.32f,ab(e+.05f)-.30f)*.8f,STONE2);}
      for(int i=-2;i<=2;i++){lancet(p.x-i*2.55f,y-5.6f,.95f,6.0f,.9f,e,i+20);U(mx(ab(gothic(p.x-i*2.55f,y-5.6f,.95f,6.0f)-.16f)-.10f,ab(e)-.2f)*.8f,STONE2);}
      V a=sub(p,v3(0,0,ZE-7));for(int i=0;i<4;i++)U(bx(sub(a,v3(0,.12f+.24f*i,i*.5f)),6.4f-i*.6f,.13f,5-i*.55f),STONE2);U(bx(sub(a,v3(0,1.55f,2)),2.3f,.62f,.7f),CLOTH);U(bx(sub(a,v3(0,2.2f,2)),2.6f,.09f,.85f),GOLD);for(int i=-4;i<=4;i++)if(i){U(cyl(sub(a,v3(i*.5f,2.62f+.10f*(4-ab(i)),2.1f)),.055f,.34f),WAX);U(ell(sub(a,v3(i*.5f,3.10f+.10f*(4-ab(i)),2.1f)),v3(.07f,.14f,.07f)),FLAME);}U(bx(sub(a,v3(0,3.7f,2.4f)),.10f,1.4f,.07f),GOLD);U(bx(sub(a,v3(0,4.1f,2.4f)),.62f,.10f,.07f),GOLD);}
    // 只留这一段
    {float d_=mx(ZA-z,z-ZB);if(d_>D)D=d_;}
    // 烛圈吊灯
    {V l=v3(x-5.1f,y-5.3f,zz);if(z<ZE-10){if(h2(l.x,l.z)<1.6f){U(mx(ell(l,v3(.26f,.20f,.26f)),l.y-.08f)*.8f,GOLD);U(ell(sub(l,v3(0,.24f,0)),v3(.075f,.17f,.075f)),FLAME);U(mx(h2(l.x,l.z)-.022f,mx(.4f-l.y,l.y-14)),IRON);U(tor(sub(l,v3(0,.10f,0)),.28f,.035f),GOLD);}else CELL(h2(l.x,l.z)-1.2f,.1f);}}
    for(int i=0;i<1;i++){V q=sub(p,v3(0,11.4f,22+i*23.f));if(q.z+11.5f<0||22+i*23.f<ZA||22+i*23.f>ZB)continue;if(len(q)<4){U(torz(v3(q.x,q.z,q.y),2.1f,.10f),IRON);U(tor(q,2.1f,.10f),IRON);U(tor(sub(q,v3(0,1.4f,0)),1.05f,.07f),IRON);for(int k=0;k<4;k++){float a=k*PI/2;U(cap(q,v3(cosf(a)*2.1f,0,sinf(a)*2.1f),v3(0,3.6f,0),.035f),IRON);}V e=q;pol(&e.x,&e.z,14);U(cyl(sub(e,v3(2.1f,.24f,0)),.06f,.18f),WAX);U(ell(sub(e,v3(2.1f,.54f,0)),v3(.075f,.15f,.075f)),FLAME);V f=sub(q,v3(0,1.4f,0));pol(&f.x,&f.z,8);U(ell(sub(f,v3(1.05f,.42f,0)),v3(.075f,.15f,.075f)),FLAME);U(cyl(sub(f,v3(1.05f,.18f,0)),.05f,.14f),WAX);}else CELL(len(q)-3.4f,.1f);U(mx(h2(p.x,p.z-22-i*23.f)-.05f,mx(15-y,y-34)),IRON);}
    return;}
  // 前景：石台阶边上，跪凳、成排的烛架、香炉
  U(bx(sub(p,v3(0,-1,PZ-6)),60,1,8.6f),FLOOR);U(bx(sub(p,v3(0,-.35f,PZ+2.75f)),60,.30f,.35f),STONE);
  for(int s=-1;s<=1;s+=2){for(int e=0;e<2;e++){V q=sub(p,v3(s*(7.4f+e*4.6f),0,PZ+1.4f));for(int t_=0;t_<3;t_++){float yy=.55f+t_*.34f,zq=q.z-(t_-1)*.34f;U(mx(ab(q.x)-1.55f,mx(ab(p.y-yy)-.03f,ab(zq)-.09f)),IRON);float x=repn(q.x,.30f,-5,5);int id=(int)roundf(q.x/.30f);float hh=.10f+.15f*hs(id+e*20,t_,s+3);if(hs(id+e*20,t_,s+8)<.90f){U(cyl(v3(x,p.y-yy-.03f-hh,zq),.050f,hh),WAX);U(ell(v3(x,p.y-yy-.13f-hh*2,zq),v3(.032f,.085f,.032f)),FLAME);}}for(int a=-1;a<=1;a+=2)U(cap(q,v3(a*1.45f,0,.1f),v3(a*1.45f,1.25f,.1f),.045f),IRON);}
    V q=sub(p,v3(s*(17.4f),0,PZ+1));float r=h2(q.x,q.z);U(mx(r-1.05f,-1e3f),STONE);for(int a=0;a<10;a++){float an=a*TAU/10;U(h2(q.x-1.05f*cosf(an),q.z-1.05f*sinf(an))-.22f,STONE2);}U(mx(r-1.5f,p.y-.55f),STONE);
    V b=sub(p,v3(s*4.7f,0,PZ+1.1f));U(bx(sub(b,v3(0,.20f,-.18f)),.62f,.06f,.22f)-.02f,CLOTH);U(bx(sub(b,v3(0,.10f,.0f)),.66f,.10f,.42f),WOOD);{V c_=sub(b,v3(0,.62f,.36f));float g=bx(c_,.62f,.44f,.05f);g=mx(g,-mx(gothic(repn(c_.x,.38f,-1,1),c_.y+.30f,.13f,.34f),c_.z+.02f));U(g,WOOD);}{V t_=rX(sub(b,v3(0,1.10f,.26f)),-.42f);U(bx(t_,.68f,.035f,.26f),WOOD);U(bx(sub(t_,v3(0,.06f,-.01f)),.30f,.025f,.20f),WAX);}}
  {V q=sub(p,v3(0,0,PZ+1.9f));(void)q;}}
int layer(int k){YH=292;F=470;SUN=v3(-.62f,.55f,.18f);AMB=.86f;KEY=.0f;SHAD=0;CAM=v3(0,3.435f,0);
  if(k>=1&&k<=3){W=k==1?900:k==2?1120:1500;H=640;X0=-W/2;Y0=0;TMAX=130;AOR=.75f;STEPS=420;KSTEP=.75f;TMIN=k==1?44:k==2?18:3;ZA=k==1?50:k==2?22.8f:4;ZB=k==1?120:k==2?55:26;return 1;}
  if(k==9){STAGE W=1700;H=640;X0=-850;Y0=0;STEPS=260;KSTEP=.8f;AMB=.40f;KEY=.18f;SHAD=0;return 1;}return 0;}
void skin(V p,V n,float t,int*m,float*s){
  if(L<=3){if(ab(p.z-ZA)<.06f){*s=.05f;*m=STONE;return;}float z=p.z,x=ab(p.x),y=p.y,v=x-HWN;int k=floorf(z/BAY);float zz=z-BAY*(k+.5f);
    if(*m==GLASS){float u=(z>ZE-1&&x<HWN)?p.x:zz;int a=floorf(u/.42f),b=floorf(y/.55f+.5f*(a&1));float c=hs(a*3+k*17+(p.x>0?500:0),b,7);*s=c;return;}
    if(*m==ROSE){float r=h2(p.x,y-21.2f),an=atan2f(p.x,y-21.2f);int b=r<1.25f?0:r<3.4f?1:2,a=floorf(an/TAU*(b==0?6:b==1?16:32)+.5f);float c=hs(a,b*7+(int)floorf(r*1.6f),3);*s=c;return;}
    float w=*s;{V l=nrm(v3(-p.x*1.1f,9.5f-y,-7.5f));float k_=mx(0,dot(n,l));w*=.40f+1.05f*k_*k_+.25f*k_;}
    if(*m==STONE||*m==STONE2){float u=ab(n.x)>.5f?z:p.x;float by=y/.62f;int j=floorf(by);float bu=u/1.15f+.5f*(j&1);w*=.93f+.11f*hs((int)floorf(bu),j,3);if(*m==STONE&&(fr(by)<.09f||fr(bu)<.05f)&&y<VS)w*=.80f;w*=.88f+.2f*fb2(u*.6f,y*.6f,3,5);}
    if(*m==FLOOR){int a=floorf((p.x+z)*.62f),b=floorf((p.x-z)*.62f);w*=((a+b)&1)?.56f:.27f;float l=fr((p.x+z)*.62f),q=fr((p.x-z)*.62f);if(l<.04f||q<.04f)w*=.6f;}
    // 烛光从下往上照，高窗附近亮，拱顶深处暗
    float up=expf(-y/9.f)*.30f+.22f*expf(-ab(y-CL_-3)/4.5f)*(v>-1.2f?1:.4f)+.16f*expf(-powf((z-(ZE-8))/14,2));float ch=0;{float d=len(sub(p,v3(0,11.8f,22)));ch+=.34f/(1+d*d*.018f);}{V l=v3(x-5.1f,y-5.5f,zz);float d=len(l);ch+=.62f/(1+d*d*.30f)*cl(.55f-.55f*(n.x*(p.x>0?1:-1)*l.x+n.y*l.y+n.z*l.z)/(d+.01f),0,1);}if(L==3)for(int e=0;e<2;e++){float d=len(v3(x-7.4f-e*4.6f,y-1.4f,z-13));ch+=.50f/(1+d*d*.055f);}float sc=0;{float d=h2(cl(ab(BAY*.5f-ab(zz)),0,9),y-4.2f);if(v>-1&&v<1.4f)sc=.30f*expf(-d/1.5f);}
    *s=w*(.52f+1.35f*(up+ch*.85f+sc))+(up+ch+sc)*.24f;return;}
  if(*m==FLOOR){int a=floorf(p.x*.9f),b=floorf(p.z*.9f);*s*=((a+b)&1)?1.04f:.62f;float l=fr(p.x*.9f),q=fr(p.z*.9f);if(l<.03f||q<.04f)*s*=.6f;}
  float g=0;for(int s_=-1;s_<=1;s_+=2)for(int e=0;e<2;e++){V q=sub(p,v3(s_*(7.4f+e*4.6f),1.35f,PZ+1.3f));float d=len(q);g+=1.0f/(1+d*d*.5f)*cl(.5f-.5f*dot(n,mul(q,1/d)),0,1);}
  if(*m!=FLAME&&*m!=WAX)*s=*s*.72f+g*.70f;else if(*m==WAX)*s=.45f+g*.5f;if(*m==WOOD)*s=*s*(1.05f+.3f*vn2(p.x*3,p.y*16+p.z*16,3))+.10f;}

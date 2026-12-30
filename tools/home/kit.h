// 家当：一件一件的家具。q 是局部坐标，原点多半在脚下正中，正面朝着镜头（-z），背面靠墙（+z）
#include "hm.h"
enum{CONC=1,CONCD,PLAST,PAINT,FLOORW,TILEF,TILEW,WOOD,WOODD,STEEL,IRON,BRASS,CRIM,GREEN,OLIVE,CREAM,WHITE,PAPER,NAVY,RUG,GLASSD,LEATHER,LEAF,TERRA,BLACK,FELT,WICKER,TEAL,PURPL,WALLP,WALLQ,COPPER,ROPE,YEL,CURT,QUILT,CHROME,BOOK,MIRR,WATER,BRICK,SNOWP,DOORP,
 E0=48,E1,E2,E3,SH0,SH1,SH2,SH3,ESCR,ERED,EGRN,EFIRE,EDIM};
static float TU,TV;static int TI; // 最近那一面的贴图坐标和花样号，画花纹时用
#undef U
#define U(d,m) do{float d_=(d);if(d_<D){D=d_;M=(m);TI=0;}}while(0)
#define UT(d,m,u_,v_,i_) do{float d_=(d);if(d_<D){D=d_;M=(m);TU=(u_);TV=(v_);TI=(i_);}}while(0)
#define RBX(p_,x_,y_,z_,a_,b_,c_,r_) (bx(sub(p_,v3(x_,y_,z_)),(a_)-(r_),(b_)-(r_),(c_)-(r_))-(r_))
#define RB(x_,y_,z_,a_,b_,c_,r_) (bx(S(x_,y_,z_),(a_)-(r_),(b_)-(r_),(c_)-(r_))-(r_)) // 圆角方块
enum{T_BOOK=1,T_CAB,T_DRAW,T_QUILT,T_TOWEL,T_POSTER,T_MAP,T_CLOCK,T_NOTE,T_PHOTO,T_SCREEN,T_SCORE,T_SIGN,T_BLANK,T_LACE,T_CAL,T_STRIPE,T_CHECK,T_GRID,T_DIAL,T_SCROLL,T_KEYS,T_FACE,T_PLAY,T_DART,T_CEIL,T_FELT,T_PAGE,T_STAR,T_LINES,T_RUGR,T_RUGB,T_CURT,T_DUCT,T_PLAN,T_ROOF};
// 小人是 Q 版的，腿短：桌面、台面这类东西照着压低。YS 只压高度，SK 连长宽一起缩（贴着地和 z=zb 那面缩）
#define YS(cy,k) {float k_=(k);D/=k_;LIM/=k_;q.y=(q.y+(cy))/k_-(cy);
#define SK(cy,zb,k) {float k_=(k);D/=k_;LIM/=k_;q=v3(q.x/k_,(q.y+(cy))/k_-(cy),(q.z-(zb))/k_+(zb));
#define SY D*=k_;LIM*=k_;}
// —— 屋壳 ——
static float DADO=0;static int SDR=0;static float sdhole(V p,float w,int sd);static int DADOM=PAINT,TRIMM=CRIM;
static void shell(V p,float w,float rz,float h,float hole,int wm,int fm,int cm){U(p.y,fm);UT(h-p.y,cm,p.x,p.z,T_CEIL);{float d=w-ab(p.x);if(SDR)d=mx(d,-sdhole(p,w,SDR));U(d,wm);}U(mx(mx(rz-p.z,p.z-rz-.55f),-hole),wm);}
static void beams(V p,float h,float z0,float st,float hw,float dr){float z=repn(p.z-z0,st,0,6);U(bx2(z,p.y-h,hw,dr),CONCD);}
static void skirting(V p,float w,float rz,int m){float d=mn(w-ab(p.x),rz-p.z);U(mx(d-.03f,p.y-.13f),m);}
// 窗框：半宽 a 半高 b，竖梃 n 道，横档在 yy；round 是圆窗
static void wframe(V q,float a,float b,int n,float yy,int m){float r=bx2(q.x,q.y,a,b),zz=ab(q.z)-.05f;U(mx(mx(r,-(r+.07f)),zz),m);if(r<.1f){float st=2*a/(n+1),x=q.x-st*cl(roundf((q.x)/st+(n&1?0:.5f))-(n&1?0:.5f),-(n-1)*.5f,(n-1)*.5f);if(n)U(mx(ab(x)-.028f,mx(zz,r)),m);if(yy>-9)U(mx(ab(q.y-yy)-.028f,mx(zz,r)),m);}}
static void rframe(V q,float r,int n,int m){float d=h2(q.x,q.y),zz=ab(q.z)-.05f;U(mx(ab(d-r+.035f)-.035f,zz),m);if(d<r){float x=q.x,y=q.y;if(n)U(mx(mn(ab(x),ab(y))-.026f,mx(zz,d-r)),m);}}
static void curtain(V q,float w,float h,int m){float f=.045f*sinf(q.x*21+q.y*.5f)+.02f*sinf(q.x*47);UT(mx(mx(ab(q.x)-w*(.86f+.14f*cl(ab(q.y)/h,0,1)),ab(q.z+f)-.03f),ab(q.y)-h)*.62f,m,q.x*21+q.y*.5f,q.y,T_CURT);} // 拢起来的一幅
// —— 灯具 ——
static void pend(V q,float up,float r,int sh,int bulb){if(SHQ)return;U(mx(h2(q.x,q.z)-.013f,mx(.15f-q.y,q.y-up)),BLACK);U(frus(S(0,.10f,0),r,.05f,.085f),sh);U(cyl(S(0,.205f,0),.045f,.035f),BRASS);U(cyl(S(0,.008f,0),r*.80f,.014f),bulb);}
static void tubel(V q,float len_,int bulb){if(SHQ)return;U(RB(0,.05f,0,len_,.035f,.10f,.01f),CREAM);U(cylx(S(0,-.015f,-.04f),.024f,len_*.94f),bulb);U(cylx(S(0,-.015f,.04f),.024f,len_*.94f),bulb);for(int k=-1;k<=1;k+=2)U(mx(h2(q.x-k*len_*.7f,q.z)-.010f,mx(.08f-q.y,q.y-2.4f)),IRON);}
static void banker(V q,int sh,int bulb){if(SHQ)return;U(cyl(S(0,.015f,0),.085f,.016f),BRASS);U(cap(q,v3(0,.02f,0),v3(0,.34f,0),.013f),BRASS);V c=S(0,.40f,0);U(mx(ab(h2(c.y*1.2f,c.z)-.10f)-.012f,mx(ab(c.x)-.19f,-c.y-.02f)),sh);U(cylx(S(0,.415f,0),.034f,.14f),bulb);}
static void anglep(V q,float s,int m,int bulb){U(cyl(S(0,.015f,0),.075f,.016f),m);U(cap(q,v3(0,.02f,0),v3(-s*.14f,.30f,0),.012f),STEEL);U(cap(q,v3(-s*.14f,.30f,0),v3(s*.10f,.50f,0),.012f),STEEL);if(SHQ)return;V a=S(s*.10f,.50f,0);a=rZ(a,-s*.7f);U(frus(v3(a.x,a.y+.06f,a.z),.085f,.030f,.06f),m);U(cyl(v3(a.x,a.y+.125f,a.z),.062f,.008f),bulb);}
static void flamp(V q,float h,int sh,int m){if(SHQ)return;U(cyl(S(0,.02f,0),.15f,.022f),m);U(cap(q,v3(0,.02f,0),v3(0,h,0),.015f),m);U(frus(S(0,h+.02f,0),.21f,.13f,.14f),sh);}
static void walll(V q,int sh,int m){if(SHQ)return;U(cylz(S(0,0,0),.06f,.02f),m);U(cap(q,v3(0,0,-.02f),v3(0,.05f,-.13f),.012f),m);U(sph(S(0,.11f,-.14f),.075f),sh);}
// —— 坐的、放东西的 ——
static void chairw(V q,int w,int c){for(int s=-1;s<=1;s+=2){U(cap2(q,v3(s*.18f,0,-.17f),v3(s*.17f,.44f,-.16f),.017f,.021f),w);U(cap2(q,v3(s*.18f,0,.19f),v3(s*.18f,.93f,.24f),.019f,.019f),w);U(cap(q,v3(s*.18f,.18f,-.17f),v3(s*.18f,.18f,.19f),.012f),w);}U(RB(0,.455f,0,.215f,.026f,.205f,.018f),c);U(bx(S(0,.86f,.232f),.165f,.045f,.013f)-.006f,w);U(bx(S(0,.70f,.222f),.165f,.026f,.011f)-.006f,w);}
static void stool(V q,float h,int w,int c){for(int k=0;k<4;k++){float a=k*1.5708f+.78f;U(cap2(q,v3(cosf(a)*.19f,0,sinf(a)*.19f),v3(cosf(a)*.12f,h-.03f,sinf(a)*.12f),.014f,.016f),w);}U(tor(S(0,h*.42f,0),.155f,.010f),w);U(cyl(S(0,h,0),.165f,.028f)-.012f,c);}
static void table(V q,float a,float b,float h,int m,int leg){U(bx(S(0,h-.02f,0),a,.022f,b)-.008f,m);U(bx(S(0,h-.09f,0),a-.07f,.045f,b-.07f),leg);float x=ab(q.x)-a+.08f,z=ab(q.z)-b+.08f;U(mx(bx2(x,z,.028f,.028f),ab(q.y-h*.5f)-h*.5f),leg);}
static void sofa(V q,float w,int m,int wd){U(RB(0,.24f,.06f,w,.12f,.36f,.03f),m);U(bx(S(0,.09f,.06f),w-.06f,.04f,.32f),wd);float st=2*(w-.13f)/roundf(2*(w-.13f)/.62f),x=repn(q.x-(fmodf(roundf(2*(w-.13f)/st),2)>.5f?0:st*.5f),st,-3,2);if(ab(q.x)<w-.10f){U(bx(v3(x,q.y-.40f,q.z+.02f),st*.5f-.045f,.055f,.27f)-.04f,m);U(bx(rX(v3(x,q.y-.66f,q.z-.27f),.16f),st*.5f-.045f,.20f,.055f)-.045f,m);}U(RB(0,.56f,.38f,w,.30f,.07f,.05f),m);for(int s=-1;s<=1;s+=2)U(RB(s*(w-.05f),.36f,.05f,.085f,.24f,.36f,.06f),m);}
static void armch(V q,int m,int wd){U(RB(0,.26f,.04f,.36f,.10f,.32f,.03f),m);U(RB(0,.40f,-.02f,.25f,.07f,.27f,.05f),m);U(bx(rX(S(0,.68f,.28f),.18f),.25f,.24f,.045f)-.05f,m);for(int s=-1;s<=1;s+=2){U(RB(s*.33f,.44f,.02f,.065f,.16f,.32f,.05f),m);U(cap2(q,v3(s*.28f,.16f,-.22f),v3(s*.30f,0,-.25f),.026f,.016f),wd);}}
static void shelf(V q,float w,float h,float d,int n,int wood,int seed){U(mx(bx(S(0,h*.5f,0),w,h*.5f,d),-bx(S(0,h*.5f,-.03f),w-.03f,h*.5f-.03f,d)),wood);float rh=(h-.06f)/n,y=q.y-.03f;int r=cl(floorf(y/rh),0,n-1);float ry=y-r*rh;U(mx(mx(ab(y-rh*roundf(y/rh))-.013f,q.y-h),mx(ab(q.x)-w+.03f,ab(q.z)-d+.01f)),wood);
  float bw=.056f;int i=floorf(q.x/bw);float u=q.x-(i+.5f)*bw,g=hs(i,r,seed);if(ab((i+.5f)*bw)<w-.05f){int gap=hs((int)floorf(i/4.f),r,seed+9)>.80f;if(!gap){float bh=rh*(.60f+.28f*g),dd=d*(.58f+.22f*hs(i,r,seed+2));UT(bx(v3(u,ry-.013f-bh*.5f,q.z-d*.94f+dd),bw*.5f-.005f,bh*.5f,dd)-.002f,BOOK,(float)(i+r*37+seed*11),ry/bh,T_BOOK);}else{float cx=q.x-(floorf(i/4.f)*4+2)*bw;int k=(int)(hs((int)floorf(i/4.f),r,seed+3)*4);V c=v3(cx,ry-.013f,q.z);if(k==0)U(jar(c,rh*.62f),TERRA);else if(k==1){U(bx(sub(c,v3(0,.035f,0)),.085f,.035f,d*.6f)-.004f,PAPER);U(bx(sub(c,v3(.01f,.085f,0)),.075f,.012f,d*.5f)-.004f,CRIM);}else if(k==2){U(cyl(sub(c,v3(0,.012f,0)),.05f,.012f),BRASS);U(sph(sub(c,v3(0,.12f,0)),.075f),TEAL);}else U(cyl(sub(c,v3(0,.07f,0)),.05f,.07f)-.006f,CREAM);}}
  if(q.z>-d-.05f)CELL(bw*.5f-ab(u),.016f);}
static void cabinet(V q,float w,float h,float d,int m,int cols,int rows,int kind){U(RB(0,h*.5f,0,w,h*.5f,d,.012f),m);float cw=2*w/cols,rh=(h-.10f)/rows;float x=q.x+w,yy=q.y-.05f;int i=cl(floorf(x/cw),0,cols-1),j=cl(floorf(yy/rh),0,rows-1);float u=x-(i+.5f)*cw,v=yy-(j+.5f)*rh;UT(bx(v3(u,v,q.z+d+.006f),cw*.5f-.014f,rh*.5f-.012f,.012f)-.004f,m,u/(cw*.5f),v/(rh*.5f),kind);if(kind==T_DRAW)U(bx(v3(u,v-.005f,q.z+d+.034f),mn(.055f,cw*.25f),.010f,.012f)-.003f,BRASS);else U(sph(v3(u-(i&1?-1:1)*(cw*.5f-.05f),v,q.z+d+.032f),.016f),BRASS);}
static void desk(V q,float a,float b,float h,int m,int md){U(bx(S(0,h-.02f,0),a,.024f,b)-.006f,m);V r=S(a-.25f,0,.02f);cabinet(r,.22f,h-.05f,b-.05f,md,1,3,T_DRAW);U(bx(S(-a+.05f,h*.5f-.02f,0),.03f,h*.5f-.02f,b-.05f),md);U(bx(S(-.12f,h-.12f,b-.10f),a-.2f,.08f,.012f),md);}
static void wardrobe(V q,float w,float h,float d,int m,int k){U(RB(0,h*.5f,0,w,h*.5f,d,.012f),m);U(bx(S(0,h-.02f,-.01f),w+.03f,.030f,d+.03f)-.006f,m);U(bx(S(0,.05f,-.01f),w+.02f,.05f,d+.02f),m);float x=ab(q.x)-w*.5f;UT(bx(v3(x,q.y-h*.52f,q.z+d+.004f),w*.5f-.02f,h*.5f-.12f,.012f)-.004f,m,x/(w*.5f),(q.y-h*.52f)/(h*.5f-.12f),T_CAB);if(k)U(bx(v3(x,q.y-h*.55f,q.z+d+.018f),w*.5f-.10f,h*.28f,.006f),MIRR);U(sph(v3(ab(q.x)-.045f,q.y-h*.48f,q.z+d+.035f),.018f),BRASS);}
// —— 床 ——  a 半长 c 半宽；头在 -x
static void bedbase(V q,float a,float c,int fr_){for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2){float H=s<0?1.02f:.76f;U(cap(q,v3(s*a,0,e*c),v3(s*a,H,e*c),.022f),fr_);U(sph(S(s*a,H+.03f,e*c),.036f),BRASS);}for(int s=-1;s<=1;s+=2){float H=s<0?1.0f:.72f;U(cap(q,v3(s*a,H,-c),v3(s*a,H,c),.018f),fr_);U(cap(q,v3(s*a,.52f,-c),v3(s*a,.52f,c),.014f),fr_);float z=repn(q.z,c*.4f,-2,2);U(cap(v3(q.x,q.y,z),v3(s*a,.52f,0),v3(s*a,H,0),.010f),fr_);}U(bx(S(0,.30f,0),a,.035f,c),fr_);}
static void bedding(V q,float a,float c,int sheet,int cover,int tx,float mess){U(RB(0,.40f,0,a-.03f,.085f,c-.02f,.05f),sheet);U(RB(-a+.26f,.515f,.02f,.19f,.075f,c*.72f,.065f),WHITE);float f=.012f*sinf(q.x*9+q.z*7)+mess*.05f*sinf(q.x*6.5f+1)*sinf(q.z*8+q.x*3);V r=S(a*.24f,.475f,0);UT((bx(r,a*.74f-.05f,.045f+mx(f,-.02f),c-.02f)-.035f)*.85f,cover,q.x,q.z,tx);UT((bx(S(a*.24f,.33f+.02f*sinf(q.x*5+1),-c-.012f+.010f*sinf(q.x*17)),a*.74f-.03f,.155f,.010f)-.012f)*.8f,cover,q.x,q.y,tx);}
static void bed(V q,float a,float c,int fr_,int cover,int tx,float mess){bedbase(q,a,c,fr_);bedding(q,a,c,WHITE,cover,tx,mess);}
// —— 摆设 ——
static void books(V q,int n,int seed){float y=0;for(int k=0;k<n;k++){float h=.018f+.012f*hs(k,seed,3);V r=rY(S(.012f*(hs(k,seed,5)-.5f),y+h,0),.5f*(hs(k,seed,6)-.5f));U(bx(r,.11f-.02f*hs(k,seed,7),h-.003f,.08f),hs(k,seed,8)<.3f?CRIM:hs(k,seed,8)<.5f?GREEN:hs(k,seed,8)<.7f?NAVY:PAPER);y+=2*h;}}
static void mug(V q,int m){U(mx(ab(h2(q.x,q.z)-.036f)-.007f,mx(-q.y,q.y-.085f)),m);U(cyl(S(0,.01f,0),.036f,.008f),m);U(mx(ab(h2(q.x-.045f,q.y-.045f)-.022f)-.006f,ab(q.z)-.007f),m);}
static void bottle(V q,float h,int m,int cp){U(cyl(S(0,h*.32f,0),h*.13f,h*.32f)-.006f,m);U(cap2(q,v3(0,h*.62f,0),v3(0,h*.90f,0),h*.12f,h*.045f),m);U(cyl(S(0,h*.94f,0),h*.05f,h*.05f),cp);}
static void kettle(V q,int m){U(ell(S(0,.085f,0),v3(.115f,.095f,.115f)),m);U(cap2(q,v3(-.08f,.08f,0),v3(-.19f,.155f,0),.028f,.014f),m);U(mx(ab(h2(q.x,q.y-.15f)-.085f)-.009f,mx(ab(q.z)-.011f,-q.y+.15f)),BLACK);U(sph(S(0,.185f,0),.016f),BLACK);}
static void pot(V q,float r,float h,int m,int lid){U(cyl(S(0,h*.5f,0),r,h*.5f)-.006f,m);if(lid){U(cyl(S(0,h+.008f,0),r+.008f,.008f),m);U(sph(S(0,h+.03f,0),.016f),BLACK);}for(int s=-1;s<=1;s+=2)U(bx(S(s*(r+.02f),h*.78f,0),.025f,.008f,.022f),BLACK);}
static void pan(V q,float r,int m){U(cylz(q,r,.014f),m);U(cap(q,v3(0,r,0),v3(0,r+.17f,0),.012f),m);} // 挂着的平锅
static void leaf(V p,V b,float yaw,float pit,float l,float w,int m){V q=rY(sub(p,b),yaw);q=rZ(q,-pit);float t=cl(q.x/l,0,1),ww=w*sinf(PI*powf(t,.75f))+.004f;float dx=mx(-q.x,q.x-l),dz=ab(q.z)-ww,dy=ab(q.y+.18f*l*t*t)-.007f;U(mx(mx(dx,dz),dy)*.72f,m);}
static void plant(V q,float h,float pr,int n,int seed,int pm){U(frus(S(0,pr*.8f,0),pr*.72f,pr,pr*.8f),pm);U(cyl(S(0,pr*1.56f,0),pr*1.06f,pr*.12f),pm);V r=S(0,pr*1.6f,0);if(len(sub(r,v3(0,h*.45f,0)))<h*.95f)for(int k=0;k<n;k++){float a=k*2.399f+hs(k,seed,1),y=h*(k/(float)n)*.62f,l=h*(.30f+.26f*hs(k,seed,2)),pt=.25f+.95f*(k/(float)n);U(cap(r,v3(0,0,0),v3(0,y,0),.012f),LEAF);leaf(r,v3(0,y,0),a,pt,l,l*.24f,LEAF);}}
static void fern(V q,float h,int seed,int pm){U(mx(h2(q.x,q.z)-.008f,mx(-q.y,q.y-h)),ROPE);U(ell(S(0,-.02f,0),v3(.13f,.10f,.13f)),pm);for(int k=0;k<11;k++)leaf(q,v3(0,.05f,0),k*2.399f,.35f-1.35f*hs(k,seed,2),.34f+.18f*hs(k,seed,4),.045f,LEAF);}
static void frame(V q,float a,float b,int m,int face,int tx){U(mx(bx(q,a+.03f,b+.03f,.018f),-bx(q,a,b,.1f)),m);UT(bx(S(0,0,.006f),a,b,.010f),face,q.x/a,q.y/b,tx);}
static void clockw(V q,float r,int m){U(cylz(q,r,.045f),m);UT(cylz(S(0,0,-.04f),r*.88f,.012f),WHITE,q.x/r,q.y/r,T_CLOCK);}
static void speaker(V q){U(RB(0,0,0,.17f,.13f,.06f,.012f),GREEN);UT(bx(S(0,.01f,-.062f),.13f,.09f,.004f),IRON,q.x,q.y,T_LINES);}
static void radiator(V q,int n,int m){U(bx(v3(repn(q.x,.088f,-n,n),q.y-.42f,q.z),.026f,.27f,.045f)-.014f,m);U(cylx(S(0,.18f,0),.020f,n*.088f+.10f),m);U(cylx(S(0,.66f,0),.020f,n*.088f+.06f),m);for(int s=-1;s<=1;s+=2)U(cap(q,v3(s*(n*.088f+.10f),.18f,0),v3(s*(n*.088f+.10f),0,.04f),.018f),m);}
static void duct(V p,float y,float z,float r,int m){UT(h2(p.y-y,p.z-z)-r,m,p.x,0,T_DUCT);float x=rep(p.x,1.6f);U(mx(ab(h2(p.y-y,p.z-z)-r-.012f)-.012f,ab(x)-.03f),m);}
static void pipex(V p,float y,float z,float r,float a,float b,int m){U(cap(p,v3(a,y,z),v3(b,y,z),r),m);}
static void pipey(V p,float x,float z,float r,float a,float b,int m){U(cap(p,v3(x,a,z),v3(x,b,z),r),m);}
static void exting(V q){U(cyl(S(0,.24f,0),.062f,.19f)-.018f,CRIM);U(cap(q,v3(0,.45f,0),v3(0,.52f,0),.020f),BLACK);U(cap(q,v3(.02f,.50f,0),v3(.09f,.28f,-.02f),.010f),BLACK);}
static void vent(V q,float a,float b){U(mx(bx(q,a,b,.02f),-bx(q,a-.03f,b-.03f,.1f)),STEEL);float y=rep(q.y,.055f);U(mx(bx(v3(q.x,y,q.z),a-.02f,.014f,.014f),ab(q.y)-b+.02f),STEEL);U(bx(S(0,0,.02f),a-.02f,b-.02f,.004f),BLACK);}
// 门：嵌在后墙里。a 半宽 h 高；k 0 木板门 1 铁门带圆窗 2 杂物门
static void door(V q,float a,float h,int m,int fr_,int k,int gl){U(mx(mx(bx2(q.x,q.y-h*.5f,a+.09f,h*.5f+.09f),-bx2(q.x,q.y-h*.5f,a,h*.5f)),ab(q.z)-.07f),fr_);UT(bx(S(0,h*.5f,.05f),a-.01f,h*.5f-.01f,.025f),m,q.x/a,(q.y-h*.5f)/(h*.5f),k==0?T_CAB:T_BLANK);if(k==1){U(mx(ab(h2(q.x,q.y-h*.74f)-.17f)-.026f,ab(q.z-.02f)-.03f),BRASS);U(cylz(S(0,h*.74f,.022f),.15f,.008f),gl);U(bx(S(0,.14f,.02f),a-.06f,.12f,.008f),BRASS);}U(cap(q,v3(a-.10f,h*.46f,-.02f),v3(a-.10f,h*.46f+.11f,-.02f),.013f),BRASS);U(bx(S(a-.10f,h*.48f,.02f),.028f,.075f,.008f),BRASS);}
#define DZ 11.7f
static float sdhole(V p,float w,int sd){float x=sd*p.x-w;return mx(-x-.05f,bx2(p.z-DZ,p.y-1.06f,.50f,1.06f));} // 负的在门洞里
static void sdoor(V p,float w,int sd,int m,int fr_){float x=sd*p.x-w,z=p.z-DZ,y=p.y-1.06f,r=bx2(z,y,.50f,1.06f);U(mx(mx(r-.09f,-r),mx(-x-.07f,x-.3f)),fr_);UT(mx(r,mx(.10f-x,x-.16f)),m==0?DOORP:m,z/.5f,y/1.06f,T_CAB);U(bx(v3(x-.08f,y+.06f,z+.34f),.012f,.11f,.022f)-.004f,BRASS);if(h2(z,y-.52f)<.3f){U(mx(ab(h2(z,y-.52f)-.15f)-.022f,mx(.075f-x,x-.12f)),BRASS);}}
static void rugr(V p,float x,float z,float a,float c){float r=h2((p.x-x)/a,(p.z-z)/c);UT(mx((r-1)*mn(a,c),p.y-.018f),RUG,(p.x-x)/a,(p.z-z)/c,T_RUGR);}
static void rugb(V p,float x,float z,float a,float c){V q=v3(p.x-x,p.y,p.z-z);UT(bx(q,a,.016f,c),RUG,q.x/a,q.z/c,T_RUGB);}
static void hook(V q,int m){U(cap(q,v3(0,0,0),v3(0,.02f,-.09f),.012f),m);U(sph(S(0,.03f,-.10f),.018f),m);}
// 挂着的衣服：k 0 大衣 1 衬衫 2 披风 3 围巾 4 毛巾 5 裙子 6 裤子 7 袜子 8 围裙；y 从挂点往下
static void garment(V q,int k,int m,int m2,float s){float y=-q.y,x=q.x,z=q.z;if(k==0){float w=mixf(.17f,.27f,sst(.05f,1.05f,y))*s;U(mx(bx2(x,z,w,.075f+.012f*sinf(x*38))-.03f,mx(-y+ab(x)*.42f,y-1.12f*s))*.7f,m);for(int e=-1;e<=1;e+=2)U(cap2(q,v3(e*.19f*s,-.13f,0),v3(e*.27f*s,-.74f*s,-.02f),.062f,.050f),m);U(mx(ell(S(0,-.03f,0),v3(.12f,.07f,.09f)),-1e9f),m2);U(bx(S(0,-.52f*s,-.085f),.012f,.42f*s,.012f),m2);}
  else if(k==1){U(mx(bx2(x,z,.19f*s,.012f+.008f*sinf(x*30))-.014f,mx(-y+ab(x)*.32f,y-.62f*s))*.8f,m);for(int e=-1;e<=1;e+=2)U(cap2(q,v3(e*.18f*s,-.09f,0),v3(e*.33f*s,-.36f*s,-.01f),.055f,.045f),m);UT(bx(S(0,-.30f*s,-.030f),.010f,.28f*s,.004f),m2,x,y,0);}
  else if(k==2){float w=mixf(.12f,.36f,sst(0,.9f,y))*s;U(mx(bx2(x,z,w,.05f+.02f*sinf(x*26))-.025f,mx(-y+ab(x)*.3f,y-.98f*s))*.65f,m);U(mx(bx2(x,z,w+.008f,.055f+.02f*sinf(x*26))-.027f,ab(y-.93f*s)-.035f)*.65f,m2);U(ell(S(0,-.05f,0),v3(.15f,.08f,.10f)),m2);}
  else if(k==3){U(bx(S(-.05f,-.42f*s,0),.055f,.40f*s,.014f)-.012f,m);U(bx(S(.06f,-.34f*s,-.02f),.055f,.32f*s,.014f)-.012f,m);U(bx(S(-.05f,-.80f*s,0),.055f,.03f,.012f)-.010f,m2);}
  else if(k==4){UT(bx(S(0,-.30f*s,.0f+.010f*sinf(x*22)),.17f*s,.30f*s,.010f)-.012f,m,x/.17f,y/.6f,T_TOWEL);}
  else if(k==5){float w=mixf(.13f,.31f,sst(.36f,.95f,y))*s;U(mx(bx2(x,z,y<.40f*s?.15f*s:w,.035f+.018f*sinf(x*34))-.02f,mx(-y+ab(x)*.25f,y-.95f*s))*.65f,m);U(mx(bx2(x,z,w+.004f,.04f+.018f*sinf(x*34))-.022f,ab(y-.90f*s)-.028f)*.65f,m2);}
  else if(k==6){for(int e=-1;e<=1;e+=2)U(cap2(q,v3(e*.07f*s,-.10f,0),v3(e*.10f*s,-.88f*s,0),.075f,.060f),m);U(RB(0,-.05f,0,.15f*s,.06f,.05f,.03f),m);}
  else if(k==7){U(cap2(q,v3(0,-.02f,0),v3(0,-.20f,0),.032f,.028f),m);U(cap(q,v3(0,-.21f,0),v3(-.075f,-.235f,0),.030f),m);U(mx(h2(x,z)-.038f,ab(y-.04f)-.025f),m2);}
  else{U(mx(bx2(x,z,.17f*s,.012f)-.012f,mx(-y+.16f*(ab(x)<.09f?0:1),y-.72f*s)),m);U(bx(S(0,-.46f*s,-.022f),.09f,.07f,.006f),m2);}}
static void hangr(V q){U(cap(q,v3(-.19f,-.11f,0),v3(0,-.02f,0),.010f),WOOD);U(cap(q,v3(.19f,-.11f,0),v3(0,-.02f,0),.010f),WOOD);U(cap(q,v3(0,-.02f,0),v3(0,.07f,0),.006f),STEEL);}
static void boots(V q,int m){for(int s=-1;s<=1;s+=2){V r=S(s*.065f,0,.012f*s);U(cap2(r,v3(0,.05f,.03f),v3(0,.30f,.04f),.046f,.052f),m);U(cap2(r,v3(0,.04f,.03f),v3(0,.035f,-.12f),.045f,.038f),m);}}
static void slippers(V q,int m,int m2){for(int s=-1;s<=1;s+=2){V r=rY(S(s*.07f,.02f,0),.12f*s);U(ell(r,v3(.045f,.018f,.12f)),m2);U(ell(sub(r,v3(0,.02f,-.05f)),v3(.048f,.030f,.065f)),m);}}
static void basket(V q,float r,float h,int m,int full){U(mx(ab(h2(q.x,q.z)-r*(.86f+.14f*q.y/h))-.014f,mx(-q.y,q.y-h)),m);U(tor(S(0,h,0),r,.018f),m);U(cyl(S(0,.02f,0),r*.85f,.02f),m);if(full){float y=q.y-h*.9f+.05f*sinf(q.x*19)*cosf(q.z*17);UT(mx(h2(q.x,q.z)-r*.92f,mx(y-.05f,-q.y))*.6f,q.x+q.z*.5f>.04f?WHITE:q.x<-.05f?CRIM:NAVY,0,0,0);}}
// —— 花纹 ——
static const int BK[8]={CRIM,GREEN,WOODD,NAVY,PAPER,OLIVE,LEATHER,TEAL};
static void conc(float u,float v,float*s){float a=fr(u/1.2f),b=fr(v/.6f);*s*=.90f+.13f*fb2(u*1.6f,v*1.9f,4,3);int i=floorf(v/.15f);*s*=.965f+.055f*hs(i,(int)floorf(u/1.2f),5);if(fr(v/.15f)<.10f)*s*=.93f;if(a<.018f||b<.030f)*s*=.80f;float x=(ab(a-.5f)-.30f)*1.2f,y=(b-.5f)*.6f;float r=h2(x,y);if(r<.032f)*s*=.55f;else if(r<.045f)*s*=1.10f;float w=vn2(u*2.6f,v*.35f,9);if(w>.70f)*s*=1-.45f*(w-.70f);}
static int kitskin(V p,V n,float t,int*m,float*s){dst(p);float u=ab(n.x)>.7f?p.z:p.x,v=p.y;int ti=TI;float a=TU,b=TV;
  if(*m>=48){*s=.9f;if(*m>=SH0&&*m<=SH3)*s=.55f+.40f*cl(-n.y*.4f+.6f+.3f*n.y*0,0,1)*(.8f+.2f*(1-mx(-n.z,0)));if(ti==T_SCREEN)*s=.5f+.4f*vn2(a*9,b*9,4);return 1;}
  if(ti==T_CEIL){conc(a,b,s);return 1;}
  if(*m==CONC||*m==PLAST||*m==WALLP||*m==WALLQ||*m==TILEW||*m==BRICK){int wall=ab(n.y)<.5f;
    if(wall&&DADO>0&&v<DADO&&*m!=TILEW){if(v>DADO-.055f){*m=TRIMM;*s*=1.05f;return 1;}*m=DADOM;*s*=.93f+.10f*fb2(u*1.3f,v*2,3,8);if(v<.35f)*s*=.80f+.57f*v;return 1;}
    if(*m==CONC)conc(u,v,s);else if(*m==PLAST){*s*=.92f+.13f*fb2(u*1.1f,v*1.5f,4,6);if(vn2(u*3,v*.5f,8)>.80f)*s*=.95f;}
    else if(*m==WALLP){float q=fr(u/.36f),w=fr(v/.46f+.5f*((int)floorf(u/.36f)&1));if(q<.06f)*s*=.88f;float r=h2((q-.53f)*.36f,(w-.5f)*.46f),an=atan2f(w-.5f,q-.53f);if(r<.085f*(.75f+.25f*cosf(an*4)))*s*=r<.026f?1.24f:1.15f;else if(ab(r-.125f)<.010f)*s*=.92f;*s*=.95f+.08f*vn2(u*2,v*2,3);}
    else if(*m==WALLQ){float q=fr(u/.62f);*s*=.90f+.14f*vn2(u*3,v*.7f,3);if(q<.035f)*s*=.62f;else if(q<.07f)*s*=1.12f;if(ab(v-2.62f)<.03f)*s*=1.25f;}
    else if(*m==TILEW){float q=fr(u/.155f),w=fr(v/.155f);int i=floorf(u/.155f),j=floorf(v/.155f);*s*=.94f+.09f*hs(i,j,4);if(q<.10f||w<.10f)*s*=.78f;if(j==10)*m=GREEN;if(hs(i,j,17)>.985f)*s*=.72f;}
    else if(*m==BRICK){float w=fr(v/.085f);int j=floorf(v/.085f);float q=fr(u/.24f+.5f*(j&1));int i=floorf(u/.24f+.5f*(j&1));*s*=.80f+.28f*hs(i,j,4);if(q<.06f||w<.17f)*s*=.64f;}
    return 1;}
  if(*m==FLOORW){float X=u/.13f*0+p.z/.135f;int j=floorf(X);float Z=p.x/1.7f+hs(j,0,3)*3;int i=floorf(Z);*s*=.78f+.26f*hs(i,j,4);*s*=.90f+.18f*vn2(p.x*2.2f,p.z*19,5);if(fr(X)<.09f||fr(Z)<.008f)*s*=.60f;return 1;}
  if(*m==TILEF){float g=.42f;int i=floorf(p.x/g),j=floorf(p.z/g);float q=fr(p.x/g),w=fr(p.z/g);*s*=((i+j)&1?.62f:1.f)*(.92f+.12f*hs(i,j,4));if(q<.035f||w<.05f)*s*=.72f;*s*=.93f+.10f*fb2(p.x*1.3f,p.z*1.3f,3,6);return 1;}
  if(*m==WOOD||*m==WOODD){float q=ab(n.y)>.7f?p.z:p.y,w=ab(n.x)>.7f?p.z:p.x;*s*=.84f+.26f*vn2(w*2.4f+q*1.5f,q*21,4);}
  if(ti==T_BOOK){int i=(int)a;*m=BK[(int)(hs(i,3,5)*8)&7];*s*=.80f+.32f*hs(i,7,5);if(ab(b-.78f)<.04f||ab(b-.22f)<.03f){*s*=1.35f;if(hs(i,9,2)>.6f)*m=BRASS;}else if(b>.42f&&b<.62f&&hs(i,5,5)>.45f)*s*=1.25f;return 1;}
  if(ti==T_CAB){if(ab(a)>.80f||ab(b)>.90f)*s*=1.10f;else if(ab(a)>.70f||ab(b)>.86f)*s*=.70f;}
  if(ti==T_DRAW){if(ab(a)>.93f||ab(b)>.86f)*s*=.72f;else *s*=1.05f;}
  if(ti==T_CURT)*s*=.72f+.42f*(.5f+.5f*cosf(a))*(.9f+.1f*sinf(a*.37f));
  if(ti==T_TOWEL){if(ab(b-.80f)<.05f||ab(b-.90f)<.02f)*m=*m==CRIM?WHITE:CRIM;*s*=.92f+.12f*fr(a*4+b*9);}
  if(ti==T_QUILT){int i=floorf(a/.20f),j=floorf(b/.20f);float q=fr(a/.20f),w=fr(b/.20f);static const int Q[7]={CRIM,PURPL,CREAM,GREEN,YEL,NAVY,PAPER};*m=Q[(int)(hs(i,j,6)*7)%7];if(hs(i,j,8)>.5f&&(q>w)==(hs(i,j,9)>.5f))*m=Q[(int)(hs(i,j,16)*7)%7];if(q<.07f||w<.07f)*s*=.74f;return 1;}
  if(ti==T_STRIPE){float q=fr(a/.28f);if(q<.16f)*m=CRIM;else if(q<.22f||q>.94f)*m=PAPER;}
  if(ti==T_CHECK){int q=fr(a/.26f)<.45f,w=fr(b/.26f)<.45f;if(q&&w)*s*=.55f;else if(q||w)*s*=.78f;if(ab(fr(a/.26f)-.72f)<.05f||ab(fr(b/.26f)-.72f)<.05f)*m=PAPER;}
  if(ti==T_RUGR||ti==T_RUGB){float r=ti==T_RUGR?h2(a,b):mx(ab(a),ab(b)),an=atan2f(b,a);*s*=.90f+.14f*vn2(p.x*26,p.z*26,3);if(r>.88f&&r<.93f||r>.74f&&r<.76f)*m=BRASS;else if(r>.93f)*m=NAVY;else if(r>.76f){if(fr((ti==T_RUGR?an*6.f/PI:(ab(a)>ab(b)?b:a)*7))<.42f)*m=PAPER;}else if(r<.74f){float g=ab(fr(a*3.5f)-.5f)+ab(fr(b*2.6f)-.5f);if(g<.16f)*m=BRASS;else if(g>.44f&&g<.52f)*s*=.72f;}if(r>.985f)*s*=.7f;return 1;}
  if(ti==T_CLOCK){float r=h2(a,b),an=atan2f(a,b);*s=mx(*s,.62f);if(r>.70f&&r<.82f&&ab(rep(an,TAU/12))*r<.045f){*m=BLACK;*s=.5f;}return 1;}
  if(ti==T_LINES){if(fr(b/.030f)<.42f)*s*=1.9f;}
  if(ti==T_DUCT){*s*=.94f+.08f*hs((int)floorf(a/1.6f),1,3);}
  if(ti==T_NOTE){ // 软木板上钉的纸
    int i=floorf(a*3.1f+3),j=floorf(b*2+2);float q=fr(a*3.1f),w=fr(b*2);float ox=.08f*hs(i,j,5),oy=.10f*hs(i,j,6);if(q>.10f+ox&&q<.86f&&w>.12f+oy&&w<.90f&&hs(i,j,3)>.16f){*m=hs(i,j,4)<.14f?YEL:hs(i,j,4)<.26f?CRIM:PAPER;*s*=.92f+.12f*hs(i,j,7);if(*m==PAPER&&fr(w*9)<.42f&&q>.20f+ox&&q<.76f-.2f*hs(j*9+(int)(w*9),i,5))*s*=.58f;if(h2(q-.48f,(w-.86f)*1.4f)<.05f){*m=CRIM;*s*=1.2f;}}else{*m=WICKER;*s*=.80f+.2f*vn2(p.x*40,p.y*40,3);}return 1;}
  if(ti==T_PAGE){if(fr(b*7)<.42f&&ab(a)<.78f)*s*=.62f;}
  if(ti==T_SCROLL){ // 一幅字
    float c=ab(a),k=fr(b*2.0f+2);if(c>.86f||ab(b)>.92f){*m=OLIVE;return 1;}float q=vn2(a*5+3*floorf(b*2+2),k*5,21)+.5f*vn2(a*11,k*11+7,5);if(c<.52f&&k>.14f&&k<.86f&&q>.86f){*m=BLACK;*s*=.9f;}if(a>.42f&&a<.66f&&b<-.62f&&b>-.80f){*m=CRIM;*s*=1.2f;}return 1;}
  if(ti==T_PHOTO){float g=.35f+.5f*vn2(a*2.2f+7,b*2.2f+3,9);if(b<-.15f+.2f*sinf(a*3)) g*=.55f;if(ab(a+.28f)<.13f&&b<.18f&&b>-.8f||ab(a-.22f)<.12f&&b<.10f&&b>-.8f)g=.16f;if(h2(a+.28f,(b-.30f)*.9f)<.11f||h2(a-.22f,(b-.22f)*.9f)<.10f)g=.86f;if(mx(ab(a),ab(b))>.84f)g=1.02f;*m=PAPER;*s*=.35f+.75f*g;return 1;}
  if(ti==T_MAP){float c=fb2(a*1.7f+3,b*1.5f+1,4,11)-.5f+.10f*a;int land=c<0;if(land){*m=OLIVE;*s*=1.10f;}else *m=TEAL;if(ab(c)<.022f){*m=BLACK;*s*=.8f;return 1;}if(!land&&ab(rep(h2(a-.35f,b-.1f)+.05f*sinf(a*7),.17f))<.016f){*m=PAPER;*s*=.9f;}if(fr(a*3)<.03f||fr(b*2.4f)<.04f)*s*=.78f;if(mx(ab(a),ab(b))>.94f)*m=PAPER;return 1;}
  if(ti==T_STAR){*m=NAVY;*s*=.8f;float r=h2(a,b*1.25f);if(ab(r-.82f)<.02f||ab(r-.45f)<.012f)*m=BRASS;int i=floorf(a*12),j=floorf(b*15);if(r<.8f&&hs(i,j,3)>.86f&&h2(fr(a*12)-.5f,fr(b*15)-.5f)<.30f){*m=WHITE;*s*=1.3f;}return 1;}
  if(ti==T_CAL){if(b>.62f){*m=CRIM;*s*=1.05f;}else if(fr(a*3.4f+.5f)<.45f&&fr(b*3.6f)<.40f)*s*=.55f;return 1;}
  if(ti==T_FELT){*s*=.94f+.08f*vn2(p.x*30,p.z*30,5);}
  if(ti==T_GRID){if(fr(a*4)<.12f||fr(b*4)<.12f)*s*=.6f;}
  if(ti==T_KEYS){if(fr(a*7)<.28f||fr(b*2.6f)<.30f)*s*=.45f;}
  if(ti==T_LACE){float q=fr(a*9),w=fr(b*9);if(h2(q-.5f,w-.5f)<.24f)*s*=.68f;}
  return 0;}

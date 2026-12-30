// 给梦境画底图用的小渲染器：用距离函数搭景，算出每格的材质、明暗、远近，再交给 paint.py 按像素画的办法上色。
// 每个场景一个 .c 文件，写三样东西：layer(k) 定这一层的画幅和镜头，map(p) 搭景，skin(...) 画花纹。
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <unistd.h>
#include <sys/wait.h>
#include <sys/mman.h>
typedef struct{float x,y,z;}V;
#define v3(a,b,c) ((V){(a),(b),(c)})
#define PI 3.14159265f
#define TAU 6.2831853f
static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}static inline V sub(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);}static inline V mul(V a,float k){return v3(a.x*k,a.y*k,a.z*k);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline float len(V a){return sqrtf(dot(a,a));}static inline V nrm(V a){float l=len(a);return mul(a,1/(l+1e-9f));}
static inline float cl(float v,float a,float b){return v<a?a:v>b?b:v;}static inline float mixf(float a,float b,float t){return a+(b-a)*t;}static inline float sst(float a,float b,float x){float t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float fr(float x){return x-floorf(x);}static inline float mn(float a,float b){return a<b?a:b;}static inline float mx(float a,float b){return a>b?a:b;}static inline float ab(float a){return fabsf(a);}static inline float h2(float x,float y){return sqrtf(x*x+y*y);}
static inline void rot(float*x,float*y,float a){float c=cosf(a),s=sinf(a),u=*x*c-*y*s;*y=*x*s+*y*c;*x=u;}
static inline V rX(V p,float a){rot(&p.y,&p.z,a);return p;}static inline V rY(V p,float a){rot(&p.x,&p.z,a);return p;}static inline V rZ(V p,float a){rot(&p.x,&p.y,a);return p;}
// —— 随机与噪声 ——
static inline float hs(int x,int y,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)s*1274126177u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&0xffffff)/16777216.f;}
static inline float hs3(int x,int y,int z,int s){return hs(x+z*7919,y+z*104729,s);}
static inline float vn2(float x,float y,int s){int i=floorf(x),j=floorf(y);float a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mixf(mixf(hs(i,j,s),hs(i+1,j,s),a),mixf(hs(i,j+1,s),hs(i+1,j+1,s),a),b);}
static inline float vn3(V p,int s){int i=floorf(p.x),j=floorf(p.y),k=floorf(p.z);float a=p.x-i,b=p.y-j,c=p.z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  #define Q(u,v,w) hs3(i+u,j+v,k+w,s)
  return mixf(mixf(mixf(Q(0,0,0),Q(1,0,0),a),mixf(Q(0,1,0),Q(1,1,0),a),b),mixf(mixf(Q(0,0,1),Q(1,0,1),a),mixf(Q(0,1,1),Q(1,1,1),a),b),c);}
static float fb2(float x,float y,int o,int s){float a=.5f,r=0,n=0;for(int i=0;i<o;i++){r+=a*vn2(x,y,s+i*17);n+=a;a*=.5f;float u=x*1.6f-y*1.2f;y=x*1.2f+y*1.6f;x=u+3.1f;}return r/n;}
static float fb3(V p,int o,int s){float a=.5f,r=0,n=0;for(int i=0;i<o;i++){r+=a*vn3(p,s+i*17);n+=a;a*=.5f;p=v3(p.x*2.03f+1.7f,p.y*2.01f+9.2f,p.z*2.02f+4.4f);}return r/n;}
static float rid(float x,float y,int o,int s){float a=.5f,r=0,n=0;for(int i=0;i<o;i++){float q=1-ab(vn2(x,y,s+i*17)*2-1);r+=a*q*q;n+=a;a*=.5f;float u=x*1.6f-y*1.2f;y=x*1.2f+y*1.6f;x=u+3.1f;}return r/n;}
// —— 形状（负的在里面）——
static inline float sph(V p,float r){return len(p)-r;}
static inline float ell(V p,V r){V q=v3(p.x/r.x,p.y/r.y,p.z/r.z);float k=len(q);if(k<1e-4f)return-mn(r.x,mn(r.y,r.z));V g=v3(q.x/r.x,q.y/r.y,q.z/r.z);return k*(k-1)/len(g);}
static inline float bx(V p,float a,float b,float c){float x=ab(p.x)-a,y=ab(p.y)-b,z=ab(p.z)-c,X=mx(x,0),Y=mx(y,0),Z=mx(z,0);return sqrtf(X*X+Y*Y+Z*Z)+mn(mx(x,mx(y,z)),0);}
static inline float bx2(float x,float y,float a,float b){x=ab(x)-a;y=ab(y)-b;return h2(mx(x,0),mx(y,0))+mn(mx(x,y),0);}
static inline float cyl(V p,float r,float h){float a=h2(p.x,p.z)-r,b=ab(p.y)-h;return h2(mx(a,0),mx(b,0))+mn(mx(a,b),0);} // 竖着，半高 h
static inline float cylx(V p,float r,float h){return cyl(v3(p.y,p.x,p.z),r,h);}static inline float cylz(V p,float r,float h){return cyl(v3(p.x,p.z,p.y),r,h);}
static inline float cap(V p,V a,V b,float r){V q=sub(p,a),d=sub(b,a);float t=cl(dot(q,d)/dot(d,d),0,1);return len(sub(q,mul(d,t)))-r;}
static inline float cap2(V p,V a,V b,float r0,float r1){V q=sub(p,a),d=sub(b,a);float t=cl(dot(q,d)/dot(d,d),0,1);return len(sub(q,mul(d,t)))-mixf(r0,r1,t);}
static inline float frus(V p,float r0,float r1,float h){float t=cl(p.y/(2*h)+.5f,0,1),r=mixf(r0,r1,t),a=(h2(p.x,p.z)-r)*(2*h)/h2(2*h,r0-r1),b=ab(p.y)-h;return mx(a,b);} // 底 r0 顶 r1
static inline float tor(V p,float R,float r){return h2(h2(p.x,p.z)-R,p.y)-r;}static inline float torz(V p,float R,float r){return h2(h2(p.x,p.y)-R,p.z)-r;}
static inline float pyr(V p,float b,float t,float h){float u=cl(p.y/(2*h)+.5f,0,1),r=mixf(b,t,u),a=mx(ab(p.x),ab(p.z))-r,k=(2*h)/h2(2*h,b-t);return mx(a*k,ab(p.y)-h);} // 方锥台
static inline float arch(float x,float y,float w,float h){return y>h?h2(x,y-h)-w:mx(ab(x)-w,-y);} // 圆拱门洞，y 从 0 起，h 是起拱高
static inline float gothic(float x,float y,float w,float h){if(y<h)return mx(ab(x)-w,-y);float u=ab(x)+w*.55f;return h2(u,y-h)-w*1.55f;} // 尖拱
static inline float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return mixf(b,a,h)-k*h*(1-h);}static inline float smax(float a,float b,float k){return-smin(-a,-b,k);}
static inline float rep(float x,float c){return x-c*roundf(x/c);}static inline float repn(float x,float c,float a,float b){return x-c*cl(roundf(x/c),a,b);}
static inline int pol(float*x,float*z,float n){float a=atan2f(*z,*x),s=TAU/n,k=roundf(a/s);rot(x,z,-k*s);return(int)k;} // 绕竖轴等分，转到 +x 那一份
// 人物脚下的前景统一用这个镜头：1.7 米的人高九十格，站在离镜头 11.7 米的地方，脚踩在 Y=474
#define STAGE {F=620;YH=292;CAM=v3(0,3.435f,0);TMAX=60;AOR=.35f;SHMAX=14;SHK=12;EPS=.0005f;}
#define PZ 11.7f
// 宝瓶栏杆的一根、灯柱、陶罐
static inline float balu(V p){float y=p.y,r=h2(p.x,p.z);float a=.035f+.055f*expf(-powf((y-.26f)/.13f,2))+.02f*expf(-powf((y-.62f)/.05f,2));return mx((r-a)*.7f,ab(y-.40f)-.40f);}
static inline float jar(V p,float h){p=v3(p.x/h,p.y/h,p.z/h);float y=p.y,r=h2(p.x,p.z),a=y<.62f?.06f+.27f*sqrtf(mx(0,1-powf((y-.60f)/.60f,2))):y<.80f?.33f-.24f*sst(.62f,.80f,y):.09f+.06f*sst(.88f,1.f,y);return mx((r-a)*.6f,mx(-y,y-1))*h;}
// —— 当前点的距离与材质 ——
static float D,LIM;static int M,L; // LIM：这一步最多走多远（一格一格随机摆的东西，别跨过邻格）
#define U(d,m) do{float d_=(d);if(d_<D){D=d_;M=(m);}}while(0)
#define CELL(d,e) do{float d_=(d)+(e);if(d_<LIM)LIM=d_;}while(0)
#define CUT(d) do{float d_=-(d);if(d_>D)D=d_;}while(0)
void map(V p);
// —— 画幅与镜头，由 layer(k) 填 ——
static int W=1200,H=400,X0=-600,Y0=0,SS=3,STEPS=160,CYLP=0,ORTHO=0,SHAD=1,AOS=5,AOK=0; /* AOK：先量一下贴着面的距离打了几折，再算遮蔽 */ // ORTHO：平行投影，F 是每单位几格，画动作图用
static float F=620,YH=292,TMAX=4000,TMIN=.1f,EPS=.0006f,KSTEP=.9f,AOR=1.f,SHK=14,SHMAX=600;
static V CAM={0,0,0},SUN={-.6f,.5f,-.4f};static float AMB=.34f,KEY=.62f,RIM=.0f,BOU=.10f;
int layer(int k);                                   // 返回 0 表示没有这一层
void skin(V p,V n,float t,int*m,float*tone);        // 花纹：改材质或明暗
static V ray(float x,float y){float u=x/F,w=(YH-y)/F;return nrm(CYLP?v3(sinf(u),w,cosf(u)):v3(u,w,1));}
static inline float dst(V p){D=1e9f;LIM=1e9f;M=0;map(p);return D;}
static float march(V o,V d,int*mt){float t=TMIN;for(int i=0;i<STEPS;i++){V p=add(o,mul(d,t));float q=dst(p);if(q<EPS*t+1e-4f){*mt=M;return t;}t+=mn(q*KSTEP,LIM);if(t>TMAX)break;}*mt=0;return TMAX;}
static V grad(V p,float t){float e=mx(.001f,EPS*t*1.4f);V a=v3(1,-1,-1),b=v3(-1,-1,1),c=v3(-1,1,-1),d=v3(1,1,1);return nrm(add(add(mul(a,dst(add(p,mul(a,e)))),mul(b,dst(add(p,mul(b,e))))),add(mul(c,dst(add(p,mul(c,e)))),mul(d,dst(add(p,mul(d,e)))))));}
static float shadow(V p,V n,float t){float r=1,s=mx(.02f,t*.004f);p=add(p,mul(n,s*.6f));for(int i=0;i<70;i++){float q=dst(add(p,mul(SUN,s)));if(q<.0004f*t)return 0;r=mn(r,SHK*q/s);s+=cl(mn(q*.95f,LIM),t*.003f,SHMAX*.12f);if(s>SHMAX)break;}return r*r*(3-2*r);}
static float occl(V p,V n){float o=0,k=1,z=1;if(AOK){float e=.06f*AOR;z=cl(dst(add(p,mul(n,e)))/e,.35f,1);}for(int i=1;i<=AOS;i++){float h=AOR*i*i*.16f,q=dst(add(p,mul(n,h)))/z;o+=mx(h-q,0)*k/AOR;k*=.62f;}return cl(1-1.5f*o,0,1);}
#ifndef RM_LIB // 只借形状和噪声用的话（tools/home/hm.h），下面这段不要
typedef struct{uint8_t m;float s,z;}Px;
static void shot(float x,float y,Px*o){V d=ray(x,y),E=CAM;if(ORTHO){d=v3(0,0,1);E=v3(CAM.x+x/F,CAM.y+(YH-y)/F,CAM.z);}int m;float t=march(E,d,&m);o->m=0;o->z=TMAX;o->s=0;if(!m)return;V p=add(E,mul(d,t)),n=grad(p,t);float a=occl(p,n),nl=mx(dot(n,SUN),0),sh=nl>0&&SHAD?shadow(p,n,t):nl>0;
  float s=AMB*a*(.62f+.38f*n.y)+KEY*nl*sh*(.55f+.45f*a)+BOU*a*mx(-n.y,0)+RIM*powf(1-mx(-dot(n,d),0),3)*a;skin(p,n,t,&m,&s);o->m=m;o->s=s;o->z=t*(CYLP?1:d.z);}
int main(int c,char**v){int k=c>1?atoi(v[1]):0,ss=c>3?atoi(v[3]):0;L=k;if(!layer(k))return 3;SUN=nrm(SUN);if(ss)SS=ss;size_t n=(size_t)W*H;Px*B=mmap(0,n*sizeof(Px),PROT_READ|PROT_WRITE,MAP_SHARED|MAP_ANONYMOUS,-1,0);int np=sysconf(_SC_NPROCESSORS_ONLN);if(np>8)np=8;
  for(int q=0;q<np;q++)if(!fork()){for(int j=q;j<H;j+=np)for(int i=0;i<W;i++){Px s[25];int N=SS*SS;for(int a=0;a<N;a++)shot(X0+i+(a%SS+.5f)/SS,Y0+j+(a/SS+.5f)/SS,s+a);
      int b=0,bc=0;for(int a=0;a<N;a++){int e=0;for(int u=0;u<N;u++)e+=s[u].m==s[a].m;if(e>bc){bc=e;b=a;}}
      int hit=0;for(int a=0;a<N;a++)hit+=s[a].m>0;if(hit*2>N&&!s[b].m){bc=0;for(int a=0;a<N;a++){if(!s[a].m)continue;int e=0;for(int u=0;u<N;u++)e+=s[u].m==s[a].m;if(e>bc){bc=e;b=a;}}} // 多数命中就算有
      Px*o=B+j*W+i;if(hit*2<=N){o->m=0;continue;}float S=0,Z=0;int e=0;for(int a=0;a<N;a++)if(s[a].m==s[b].m){S+=s[a].s;Z+=s[a].z;e++;}o->m=s[b].m;o->s=S/e;o->z=Z/e;}_exit(0);}
  while(wait(0)>0);FILE*f=fopen(v[2],"wb");int hd[8]={W,H,X0,Y0,(int)YH,(int)F,0,0};fwrite(hd,4,8,f);for(size_t i=0;i<n;i++)fputc(B[i].m,f);for(size_t i=0;i<n;i++)fwrite(&B[i].s,4,1,f);for(size_t i=0;i<n;i++)fwrite(&B[i].z,4,1,f);fclose(f);return 0;}
#endif

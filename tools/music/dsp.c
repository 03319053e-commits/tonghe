// 离线合成用的底层 DSP。编译：gcc -O3 -march=native -ffast-math -shared -fPIC -o dsp.so dsp.c -lm
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define PI 3.14159265358979323846
// 衰减正弦组（钢琴、钟、金属）：每个分音双段衰减，左右声道不同增益与相位
void partials(float*L,float*R,int n,float sr,int np,const float*f,const float*aL,const float*aR,const float*t1,const float*t2,const float*mx,const float*phL,const float*phR){
  #define MP 160
  if(np>MP)np=MP;float c[MP],s[MP],xr[MP],xi[MP],yr[MP],yi[MP],e1[MP],e2[MP],d1[MP],d2[MP],gl[MP],gr[MP],m[MP];int K=0;
  for(int k=0;k<np;k++){if(f[k]>=sr*.47f)continue;double w=2*PI*f[k]/sr;c[K]=cos(w);s[K]=sin(w);xr[K]=cos(phL[k]);xi[K]=sin(phL[k]);yr[K]=cos(phR[k]);yi[K]=sin(phR[k]);e1[K]=1;e2[K]=1;d1[K]=exp(-1.0/(t1[k]*sr));d2[K]=exp(-1.0/(t2[k]*sr));gl[K]=aL[k];gr[K]=aR[k];m[K]=mx[k];K++;}
  for(int i=0;i<n;i++){float l=0,r=0;for(int k=0;k<K;k++){float e=m[k]*e1[k]+(1-m[k])*e2[k];l+=xi[k]*e*gl[k];r+=yi[k]*e*gr[k];float t=xr[k]*c[k]-xi[k]*s[k];xi[k]=xr[k]*s[k]+xi[k]*c[k];xr[k]=t;t=yr[k]*c[k]-yi[k]*s[k];yi[k]=yr[k]*s[k]+yi[k]*c[k];yr[k]=t;e1[k]*=d1[k];e2[k]*=d2[k];}
    L[i]+=l;R[i]+=r;if((i&4095)==4095)for(int k=0;k<K;k++){float q=1/sqrtf(xr[k]*xr[k]+xi[k]*xi[k]);xr[k]*=q;xi[k]*=q;q=1/sqrtf(yr[k]*yr[k]+yi[k]*yi[k]);yr[k]*=q;yi[k]*=q;}}}
static inline double blep(double t,double dt){if(t<dt){t/=dt;return t+t-t*t-1;}if(t>1-dt){t=(t-1)/dt;return t*t+t+t+1;}return 0;}
// type 0 锯齿 1 脉冲 2 三角 3 正弦；freq 为逐样本频率
void osc(float*o,int n,float sr,const float*fr,int type,float pw,double ph,float g){double tri=0;for(int i=0;i<n;i++){double dt=fr[i]/sr;if(dt>.45)dt=.45;double v;switch(type){case 0:v=2*ph-1-blep(ph,dt);break;case 1:{v=ph<pw?1:-1;v+=blep(ph,dt);double q=ph-pw;if(q<0)q+=1;v-=blep(q,dt);v-=(2*pw-1);break;}case 2:{double q=ph<.5?1:-1;q+=blep(ph,dt);double z=ph-.5;if(z<0)z+=1;q-=blep(z,dt);tri=tri*(1-dt*.25)+q*dt*4;v=tri;break;}default:v=sin(2*PI*ph);}o[i]+=g*v;ph+=dt;if(ph>=1)ph-=1;}}
// 状态变量滤波（TPT），fc、q 逐样本；mode 0 低通 1 带通 2 高通
void svf(float*x,int n,float sr,const float*fc,float q,int mode){double a=0,b=0,k=1/q;double g=0,a1=0,a2=0,a3=0;float lf=-1;for(int i=0;i<n;i++){if(fc[i]!=lf){lf=fc[i];double f=lf;if(f>sr*.45)f=sr*.45;if(f<10)f=10;g=tan(PI*f/sr);a1=1/(1+g*(g+k));a2=g*a1;a3=g*a2;}double v3=x[i]-b,v1=a1*a+a2*v3,v2=b+a2*a+a3*v3;a=2*v1-a;b=2*v2-b;x[i]=mode==0?v2:mode==1?v1*k:x[i]-k*v1-v2;}}
// 四极点梯形低通
void ladder(float*x,int n,float sr,const float*fc,float res,float drive){double s[4]={0,0,0,0};for(int i=0;i<n;i++){double f=fc[i];if(f>sr*.42)f=sr*.42;double g=tan(PI*f/sr),G=g/(1+g);double S=G*G*G*s[0]/(1+g)+G*G*s[1]/(1+g)+G*s[2]/(1+g)+s[3]/(1+g);double u=(x[i]*drive-res*S)/(1+res*G*G*G*G);u=tanh(u);double v,y=u;for(int k=0;k<4;k++){v=(y-s[k])*G;y=v+s[k];s[k]=y+v;}x[i]=y*(1+res*.45)/drive;}}
void biquad(float*x,int n,double b0,double b1,double b2,double a1,double a2){double z1=0,z2=0;for(int i=0;i<n;i++){double y=b0*x[i]+z1;z1=b1*x[i]-a1*y+z2;z2=b2*x[i]-a2*y;x[i]=y;}}
// 共振峰：带通叠加
void reson(const float*x,float*y,int n,float sr,float f,float bw,double g){double r=exp(-PI*bw/sr),c=2*r*cos(2*PI*f/sr),r2=r*r,a=(1-r2)*.5*g,y1=0,y2=0,x1=0,x2=0;for(int i=0;i<n;i++){double v=a*(x[i]-x2)+c*y1-r2*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]+=v;}}
// 16 路反馈延迟网络混响
void fdn(const float*L,const float*R,float*oL,float*oR,int n,float sr,float rt,float damp,float size,float pre,float lowcut,float mod){
  const int P[16]={1021,1151,1279,1423,1553,1697,1831,1979,2113,2269,2411,2557,2707,2851,3001,3163};float*b[16];int len[16],p[16];float g[16],lp[16],hp[16];double ph[16];float dk[16];for(int k=0;k<16;k++){len[k]=(int)(P[k]*size*sr/44100.f);b[k]=calloc(len[k]+64,4);p[k]=0;g[k]=powf(10,-3.f*len[k]/(rt*sr));lp[k]=hp[k]=0;ph[k]=k*.61;dk[k]=damp;}
  int pd=(int)(pre*sr)+1;float*q=calloc(pd*2,4);int qp=0;float hc=1-exp(-2*PI*lowcut/sr);
  // 入口扩散
  const int AP[4]={142,379,107,277};float*ap[8];int apl[8],app[8];for(int k=0;k<8;k++){apl[k]=(int)(AP[k&3]*sr/44100.f*(k>3?1.09f:1));ap[k]=calloc(apl[k],4);app[k]=0;}
  for(int i=0;i<n;i++){float l=q[qp*2],r=q[qp*2+1];q[qp*2]=L[i];q[qp*2+1]=R[i];if(++qp>=pd)qp=0;for(int k=0;k<4;k++){float*a=ap[k]+app[k],d=*a,v=l-.62f*d;*a=v;l=d+.62f*v;if(++app[k]>=apl[k])app[k]=0;int m=k+4;a=ap[m]+app[m];d=*a;v=r-.62f*d;*a=v;r=d+.62f*v;if(++app[m]>=apl[m])app[m]=0;}
    float x[16],sl=0,sr2=0;for(int k=0;k<16;k++){int L0=len[k];float dl=L0-14+(mod>0?mod*(1+sinf(ph[k])):0);if(dl>L0-1)dl=L0-1;float rp=p[k]-dl;while(rp<0)rp+=L0;int a=(int)rp;float fr=rp-a;int a2=a+1>=L0?0:a+1;float v=b[k][a]*(1-fr)+b[k][a2]*fr;lp[k]+=(v-lp[k])*(1-dk[k]);v=lp[k];hp[k]+=(v-hp[k])*hc;v-=hp[k];x[k]=v*g[k];if(k&1)sr2+=v*((k&2)?1:-1);else sl+=v*((k&2)?1:-1);if((i&15)==0)ph[k]+=16*2*PI*(.11+.037*k)/sr;}
    // Hadamard 混合
    for(int h=1;h<16;h<<=1)for(int a=0;a<16;a+=h*2)for(int c=a;c<a+h;c++){float u=x[c],v=x[c+h];x[c]=u+v;x[c+h]=u-v;}
    for(int k=0;k<16;k++){b[k][p[k]]=x[k]*.25f+((k&1)?r:l)*.5f;if(++p[k]>=len[k])p[k]=0;}
    oL[i]+=sl*.36f;oR[i]+=sr2*.36f;}
  for(int k=0;k<16;k++)free(b[k]);for(int k=0;k<8;k++)free(ap[k]);free(q);}
void pingpong(const float*L,const float*R,float*oL,float*oR,int n,float sr,int dl,float fb,float lpf,float hpf){float*a=calloc(dl,4),*b=calloc(dl,4);int p=0;float la=0,lb=0,ha=0,hb=0,kl=1-exp(-2*PI*lpf/sr),kh=1-exp(-2*PI*hpf/sr);for(int i=0;i<n;i++){float x=a[p],y=b[p];la+=(x-la)*kl;lb+=(y-lb)*kl;ha+=(la-ha)*kh;hb+=(lb-hb)*kh;x=la-ha;y=lb-hb;oL[i]+=x;oR[i]+=y;a[p]=(L[i]+R[i])*.5f+y*fb;b[p]=x*fb;if(++p>=dl)p=0;}free(a);free(b);}
void chorus(float*L,float*R,int n,float sr,float rate,float dep,float base,float mix){int M=(int)(sr*.06);float*a=calloc(M,4),*b=calloc(M,4);int p=0;double ph=0;for(int i=0;i<n;i++){a[p]=L[i];b[p]=R[i];float ol=0,or=0;for(int k=0;k<3;k++){double q=ph+k*2.0944;float d1=(base+dep*(1+sin(q)))*sr*.001f,d2=(base+dep*(1+sin(q+1.6)))*sr*.001f;float r1=p-d1,r2=p-d2;while(r1<0)r1+=M;while(r2<0)r2+=M;int i1=r1,i2=r2;float f1=r1-i1,f2=r2-i2;ol+=a[i1]*(1-f1)+a[(i1+1)%M]*f1;or+=b[i2]*(1-f2)+b[(i2+1)%M]*f2;}L[i]=L[i]*(1-mix)+ol*.42f*mix;R[i]=R[i]*(1-mix)+or*.42f*mix;ph+=2*PI*rate/sr;if(ph>2*PI)ph-=2*PI;if(++p>=M)p=0;}free(a);free(b);}
// 可变延迟（抖晃）：d 为逐样本延迟（样本）
void warp(const float*x,float*o,int n,const float*d){for(int i=0;i<n;i++){float r=i-d[i];int a=floorf(r);float f=r-a;float y0=a-1>=0&&a-1<n?x[a-1]:0,y1=a>=0&&a<n?x[a]:0,y2=a+1>=0&&a+1<n?x[a+1]:0,y3=a+2>=0&&a+2<n?x[a+2]:0;float c1=.5f*(y2-y0),c2=y0-2.5f*y1+2*y2-.5f*y3,c3=.5f*(y3-y0)+1.5f*(y1-y2);o[i]=((c3*f+c2)*f+c1)*f+y1;}}
void comp(float*L,float*R,int n,float sr,float thr,float ratio,float at,float re,float mk){float e=0,ka=exp(-1/(at*sr)),kr=exp(-1/(re*sr)),g=powf(10,mk/20);for(int i=0;i<n;i++){float x=fmaxf(fabsf(L[i]),fabsf(R[i]));e=x>e?ka*e+(1-ka)*x:kr*e+(1-kr)*x;float db=20*log10f(e+1e-9f),r=db>thr?(thr-db)*(1-1/ratio):0;float q=powf(10,r/20)*g;L[i]*=q;R[i]*=q;}}
void limiter(float*L,float*R,int n,float sr,float ce,int la,float re){float*g=malloc(n*4);for(int i=0;i<n;i++){float x=fmaxf(fabsf(L[i]),fabsf(R[i]));g[i]=x>ce?ce/x:1;}float*m=malloc(n*4);float cur=1;float kr=1-exp(-1/(re*sr));
  // 向前看的最小值，再平滑
  int*dq=malloc(n*4);int h=0,t=0;for(int i=0;i<n+la;i++){if(i<n){while(t>h&&g[dq[t-1]]>=g[i])t--;dq[t++]=i;}int o=i-la;if(o>=0){while(h<t&&dq[h]<o)h++;m[o]=h<t?g[dq[h]]:1;}}
  float ka=1-exp(-4.0/la);for(int i=0;i<n;i++){cur+=(m[i]-cur)*(m[i]<cur?ka:kr);float q=cur;L[i]*=q;R[i]*=q;if(L[i]>ce)L[i]=ce;if(L[i]<-ce)L[i]=-ce;if(R[i]>ce)R[i]=ce;if(R[i]<-ce)R[i]=-ce;}free(g);free(m);free(dq);}
// 拨弦：分数延迟 Karplus-Strong
void pluck(float*o,int n,float sr,float f,float dec,float bright,unsigned seed,float g){double per=sr/f-.5*(1-.42*bright);int N=(int)ceil(per);float fr=N-per; /* 减去回路滤波器的延迟，保证音准 */ float*b=calloc(N+4,4);unsigned s=seed*2654435761u+1;float lp=0;for(int i=0;i<N;i++){s^=s<<13;s^=s>>17;s^=s<<5;float w=(s/4294967296.f)*2-1;lp+=(w-lp)*bright;b[i]=lp;}float m=0;for(int i=0;i<N;i++)m+=b[i];m/=N;for(int i=0;i<N;i++)b[i]-=m;int p=0;float y1=0;float k=powf(.001f,1/(f*dec));float pl=0;for(int i=0;i<n;i++){int q=p+1>=N?0:p+1;float v=b[p]*(1-fr)+b[q]*fr;float w=.5f*(v+y1)*(1-.42f*bright)+v*.42f*bright;y1=v;b[p]=w*k;pl+=(v-pl)*.9f;o[i]+=pl*g;if(++p>=N)p=0;}free(b);}

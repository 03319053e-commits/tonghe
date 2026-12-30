// 站里起居房间用的渲染器。形状、噪声、镜头都借 ../dream/rm.h 的；不同的是光：
// 窗外的天光、太阳直射、四组灯各算各的，一格存下好几张明暗，网页里按钟点、天气和谁开了灯现合成
#define RM_LIB
#include "../dream/rm.h"
// —— 灯：位置、强弱、照多远、归哪一组开关；d 非零是有方向的灯罩，ca、cb 是光锥里外的余弦 ——
typedef struct{V p;float I,r;int g;V d;float ca,cb,rad,k;}Lamp;static Lamp LM[16];static int NL=0;
static void lamp(V p,float I,float r,int g){LM[NL++]=(Lamp){p,I,r,g,v3(0,0,0),0,0,.07f,9};}
static void spot(V p,float I,float r,int g,V d,float a,float b){LM[NL++]=(Lamp){p,I,r,g,nrm(d),cosf(a),cosf(b),.07f,9};} // 半角 a 以内全亮，b 以外没有
static void soft(float r,float k){LM[NL-1].rad=r;LM[NL-1].k=k;} // 灯前面这么远以内的东西不挡它（灯罩自己）；k 小影子就软
// —— 窗：中心、半宽、半高、朝哪边开（0 后墙 1 右墙 -1 左墙）、几个取样点 ——
typedef struct{V c;float a,b;int s;float k;}Win;static Win WN[8];static int NW=0;
static void win(V c,float a,float b,int s,float k){WN[NW++]=(Win){c,a,b,s,k};}
static int SHQ=0; // 正在算灯影：灯罩自己不挡自己的光
static float PUSH=0,LSK=9,SKYK=8.f,SUNK=1.25f,LAMK=2.7f,AOP=1.f; // PUSH：一条长走廊横着拍，每格都正对着墙，数是每米几格
int layer(int k);void skin(V p,V n,float t,int*m,float*s);
// 软影：离挡光的东西越近步子越碎，影子边上才不会一圈一圈的
static float lsh(V p,V n,V q,float rx,float k){V d=sub(q,p);float R=len(d);if(R<rx+.03f)return 1;d=mul(d,1/R);p=add(p,mul(n,.022f));float s=.03f,r=1;R-=rx;for(int i=0;i<150;i++){if(s>=R)break;float h=dst(add(p,mul(d,s)));if(h<.0012f)return 0;float q_=k*h/s;r=mn(r,q_);s+=cl(mn(h*(q_<1.6f?.42f:.85f),LIM),.014f,.8f);}r=cl(r,0,1);return r*r*(3-2*r);}
static float sunsh(V p,V n,float t){float r=1,s=.03f;p=add(p,mul(n,.022f));for(int i=0;i<150;i++){float h=dst(add(p,mul(SUN,s)));if(h<.0012f)return 0;float q_=SHK*h/s;r=mn(r,q_);s+=cl(mn(h*(q_<1.6f?.42f:.85f),LIM),.014f,.8f);if(s>SHMAX)break;}r=cl(r,0,1);return r*r*(3-2*r);}
// 角落里的暗：贴着面往外量四段，看各被挡掉几成
static float ao4(V p,V n){static const float Hh[4]={.05f,.14f,.32f,.70f},Wt[4]={.30f,.28f,.26f,.16f};float o=0,z=cl(dst(add(p,mul(n,.03f)))/.03f,.40f,1);for(int i=0;i<4;i++)o+=cl(1-dst(add(p,mul(n,Hh[i])))/(z*Hh[i]),0,1)*Wt[i];return 1-.86f*o;}
typedef struct{uint8_t m;float s,z,a,u,l[4];}Px;
static void shot(float x,float y,Px*o){V d,E=CAM;if(ORTHO){d=v3(0,0,1);E=v3(CAM.x+x/F,CAM.y+(YH-y)/F,CAM.z);}else if(PUSH>0){d=nrm(v3(0,(YH-y)/F,1));E.x+=x/PUSH;}else d=ray(x,y);
  int m;float t=march(E,d,&m);memset(o,0,sizeof*o);o->z=TMAX;if(!m)return;V p=add(E,mul(d,t)),n=grad(p,t);float ao=ao4(p,n);
  float s=powf(ao,AOP)*(.80f+.20f*n.y)*(.90f+.10f*mx(-n.z,0));skin(p,n,t,&m,&s);o->m=m;o->s=s;o->z=t*d.z;
  float lf=.45f+.55f*ao;
  for(int i=0;i<NW;i++){Win*w=&WN[i];V nw=w->s==0?v3(0,0,-1):v3(-w->s,0,0);float e=0;for(int k=0;k<3;k++){float u=(k-1)*.62f,v=k==1?.35f:-.25f;V q=w->s==0?v3(w->c.x+u*w->a,w->c.y+v*w->b,w->c.z-.12f):v3(w->c.x-w->s*.12f,w->c.y+v*w->b,w->c.z+u*w->a);V l=sub(q,p);float r=len(l);l=mul(l,1/(r+1e-5f));float c=cl(.14f+.86f*dot(n,l),0,1)*cl(-dot(l,nw)*1.15f+.08f,0,1);if(c<.004f)continue;float g=w->a*w->b*4/(1.6f+r*r)*c;if(SHAD)g*=.22f+.78f*lsh(p,n,q,.85f,LSK*.6f);e+=g/3;}o->a+=e*w->k*SKYK*lf;}
  if(NW)o->a+=.17f*ao*(1-.45f*n.y);
  if(!NW)o->a=ao*(.52f+.40f*n.y+.16f*mx(n.z,0));
  if(SUNK>0){float c=dot(n,SUN);if(c>0){float sh=SHAD?sunsh(p,n,t):1;if(sh>0)o->u=sh*c*SUNK*lf;}}
  for(int i=0;i<NL;i++){Lamp*q=&LM[i];V l=sub(q->p,p);float r=len(l);l=mul(l,1/(r+1e-5f));float c=cl(.10f+.90f*dot(n,l),0,1);if(len(q->d)>.5f){float k=-dot(l,q->d);c*=sst(q->cb,q->ca,k)+.05f;}float g=q->I*LAMK*c/(1+r*r/(q->r*q->r));if(g>=.004f&&r<q->r*5.f){g*=1-sst(q->r*3.6f,q->r*5.f,r);if(SHAD){SHQ=1;g*=.04f+.96f*lsh(p,n,q->p,q->rad,q->k);SHQ=0;}o->l[q->g]+=g*lf;}o->l[q->g]+=.034f*q->I*LAMK*ao*(1-.6f*n.y)/(1+r*r/40);}}
// 站在屋里某处的人受多少光：横向每隔四分之一米取一个点
static void probes(FILE*f){for(float z=10.7f;z<13.f;z+=1.f)for(int i=-48;i<=48;i++){float A[6]={0};for(int k=0;k<2;k++){V p=v3(PUSH>0?i*.5f:i*.25f,k?1.35f:.7f,z);if(dst(p)<.05f)p.y+=.5f;for(int j=0;j<3;j++){V n=nrm(j==0?v3(0,.35f,-1):j==1?v3(-.8f,.5f,-.3f):v3(.8f,.5f,-.3f));for(int w=0;w<NW;w++){Win*W_=&WN[w];V q=W_->s==0?v3(W_->c.x,W_->c.y,W_->c.z-.12f):v3(W_->c.x-W_->s*.12f,W_->c.y,W_->c.z);V l=sub(q,p);float r=len(l);l=mul(l,1/r);A[0]+=W_->a*W_->b*4/(1.6f+r*r)*cl(.42f+.58f*dot(n,l),0,1)*W_->k*SKYK;}
        {float sh=sunsh(p,v3(0,0,0),10);A[1]+=sh*SUNK*.5f;}if(!NW)A[0]+=.8f;
        for(int q=0;q<NL;q++){V l=sub(LM[q].p,p);float r=len(l);l=mul(l,1/r);float c=cl(.35f+.65f*dot(n,l),0,1);if(len(LM[q].d)>.5f)c*=sst(LM[q].cb,LM[q].ca,-dot(l,LM[q].d))+.05f;A[2+LM[q].g]+=LM[q].I*LAMK*c/(1+r*r/(LM[q].r*LM[q].r))*(.15f+.85f*lsh(p,v3(0,0,0),LM[q].p,LM[q].rad,LM[q].k*.5f));}}}
    for(int k=0;k<6;k++)fprintf(f,"%.3f ",A[k]/6);fprintf(f,"\n");}}
int main(int c,char**v){int k=c>1?atoi(v[1]):0,ss=c>3?atoi(v[3]):0;L=k;if(!layer(k))return 3;SUN=nrm(SUN);if(ss)SS=ss;
  if(c>4&&!strcmp(v[4],"p")){FILE*f=fopen(v[2],"w");for(int i=0;i<NL;i++)fprintf(f,"L %g %g %g %d %g %g %g %g\n",LM[i].p.x,LM[i].p.y,LM[i].p.z,LM[i].g,LM[i].I,LM[i].r,LM[i].d.x,LM[i].d.y);for(int i=0;i<NW;i++)fprintf(f,"W %g %g %g %g %g %d\n",WN[i].c.x,WN[i].c.y,WN[i].c.z,WN[i].a,WN[i].b,WN[i].s);fprintf(f,"P\n");probes(f);fclose(f);return 0;}
  size_t n=(size_t)W*H;Px*B=mmap(0,n*sizeof(Px),PROT_READ|PROT_WRITE,MAP_SHARED|MAP_ANONYMOUS,-1,0);int np=sysconf(_SC_NPROCESSORS_ONLN);if(np>8)np=8;
  for(int q=0;q<np;q++)if(!fork()){for(int j=q;j<H;j+=np)for(int i=0;i<W;i++){Px s[25];int N=SS*SS;for(int a=0;a<N;a++)shot(X0+i+(a%SS+.5f)/SS,Y0+j+(a/SS+.5f)/SS,s+a);
      int b=0,bc=0;for(int a=0;a<N;a++){int e=0;for(int u=0;u<N;u++)e+=s[u].m==s[a].m;if(e>bc){bc=e;b=a;}}
      int hit=0;for(int a=0;a<N;a++)hit+=s[a].m>0;if(hit*2>N&&!s[b].m){bc=0;for(int a=0;a<N;a++){if(!s[a].m)continue;int e=0;for(int u=0;u<N;u++)e+=s[u].m==s[a].m;if(e>bc){bc=e;b=a;}}}
      Px*o=B+j*W+i;if(hit*2<=N){memset(o,0,sizeof*o);continue;}Px S;memset(&S,0,sizeof S);int e=0;for(int a=0;a<N;a++)if(s[a].m==s[b].m){S.s+=s[a].s;S.z+=s[a].z;S.a+=s[a].a;S.u+=s[a].u;for(int g=0;g<4;g++)S.l[g]+=s[a].l[g];e++;}
      o->m=s[b].m;o->s=S.s/e;o->z=S.z/e;o->a=S.a/e;o->u=S.u/e;for(int g=0;g<4;g++)o->l[g]=S.l[g]/e;}_exit(0);}
  while(wait(0)>0);FILE*f=fopen(v[2],"wb");int hd[8]={W,H,X0,Y0,(int)YH,(int)F,(int)(PUSH*100),0};fwrite(hd,4,8,f);for(size_t i=0;i<n;i++)fputc(B[i].m,f);
  #define OUT(e) for(size_t i=0;i<n;i++)fwrite(&B[i].e,4,1,f);
  OUT(s)OUT(z)OUT(a)OUT(u)OUT(l[0])OUT(l[1])OUT(l[2])OUT(l[3])fclose(f);return 0;}
// —— 搭东西的时候：离得远就只报一个大概的距离，省得每次都细算 ——
// OB(中心, 半长) 里面用 q 作局部坐标，EN 收尾
#define OB(cx,cy,cz,a,b,c) {V q=v3(p.x-(cx),p.y-(cy),p.z-(cz));float b_=bx(q,a,b,c);if(b_>.30f)CELL(b_,.015f);else{
#define EN }}
#define AT(cx,cy,cz) {V q=v3(p.x-(cx),p.y-(cy),p.z-(cz));
#define RO(a) q=rY(q,a);
#define FI }
#define S(x_,y_,z_) sub(q,v3(x_,y_,z_))

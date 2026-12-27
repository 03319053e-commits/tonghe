// Q 版人物的“摄影棚”：用简单的立体形状搭出人，按固定角度拍成像素小图——PS1 年代预渲染小人的做法。
// 形状在镜头坐标里求距离场，三倍采样后按多数票落到一格，再上色阶、描边、补脸。
import {BAYER4} from './lib.mjs';
const {sin,cos,sqrt,abs,min,max,floor,round,hypot,PI}=Math;
export const rad=d=>d*PI/180,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
// —— 3×4 变换 ——
export const ID=[1,0,0,0, 0,1,0,0, 0,0,1,0];
const mul=(A,B)=>{const o=new Array(12);for(let i=0;i<3;i++)for(let j=0;j<4;j++)o[i*4+j]=A[i*4]*B[j]+A[i*4+1]*B[4+j]+A[i*4+2]*B[8+j]+(j===3?A[i*4+3]:0);return o};
const pt=(A,p)=>[A[0]*p[0]+A[1]*p[1]+A[2]*p[2]+A[3],A[4]*p[0]+A[5]*p[1]+A[6]*p[2]+A[7],A[8]*p[0]+A[9]*p[1]+A[10]*p[2]+A[11]];
const T=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],RX=a=>[1,0,0,0,0,cos(a),-sin(a),0,0,sin(a),cos(a),0],RY=a=>[cos(a),0,sin(a),0,0,1,0,0,-sin(a),0,cos(a),0],RZ=a=>[cos(a),-sin(a),0,0,sin(a),cos(a),0,0,0,0,1,0],SC=k=>[k,0,0,0,0,k,0,0,0,0,k,0];
const rot=(rx=0,ry=0,rz=0)=>mul(mul(RY(rad(ry)),RX(rad(rx))),RZ(rad(rz)));

export class Rig{
  // yaw：0 正对镜头，90 朝右；pitch：俯角；k：缩放
  constructor({yaw=0,pitch=11,k=1}={}){this.P=[];this.G=[];this.k=k;this.M=mul(mul(RX(rad(pitch)),RY(rad(yaw))),SC(k));this.st=[];this.g=-1;this.marks={};this.yaw=yaw}
  push(t=[0,0,0],r=[0,0,0]){this.st.push(this.M);this.M=mul(this.M,mul(T(...t),rot(...r)));return this}
  pop(){this.M=this.st.pop();return this}
  // 一个部件：k 圆角融合；ol 描边（2 深线 1 浅线 0 不描）；cr 褶线阈值；c 一起画的部位；nm 把明暗往大球面上靠
  part(name,{k=0,ol=2,cr=2.2,c='body',nm=0,nc=null,cast=1,sh=0}={}){this.g=this.G.length;this.G.push({name,k:k*this.k,ol,cr,c,nm,nc:nc?pt(this.M,nc):null,cast,sh,inv:null,A:this.M});return this}
  mark(n,p,nrm){const q=pt(this.M,p),z=pt(this.M,[0,0,0]);this.marks[n]={p:q,n:nrm?(()=>{const e=pt(this.M,nrm);const v=[e[0]-z[0],e[1]-z[1],e[2]-z[2]],l=hypot(...v)||1;return v.map(x=>x/l)})():null};return this}
  add(o){o.g=this.g;o.A=this.M;this.P.push(o);return this}
  cone(a,b,r1,r2,pn,op){const A=pt(this.M,a),B=pt(this.M,b),s=this.k;r1*=s;r2*=s;const ba=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l2=ba[0]**2+ba[1]**2+ba[2]**2,rr=r1-r2;if(l2<=rr*rr+1e-6){const u=r1>=r2;return this.add({t:0,c:u?A:B,r:u?r1:r2,pn,op,bb:bbS([u?A:B],[u?r1:r2])})}
    return this.add({t:1,a:A,ba,l2,rr,a2:l2-rr*rr,il2:1/l2,r1,r2,pn,op,bb:bbS([A,B],[r1,r2])})}
  ball(c,r,pn,op){const C=pt(this.M,c);return this.add({t:0,c:C,r:r*this.k,pn,op,bb:bbS([C],[r*this.k])})}
  // 一串逐渐变细的球：头发、围巾、尾巴
  chain(pts,rs,pn,op){for(let i=0;i+1<pts.length;i++)this.cone(pts[i],pts[i+1],rs[i],rs[i+1],pn,op);return this}
  // 顺着二次曲线走的发束
  lock(a,b,c,r0,r1,pn,n=4,pw=1){const p=[],r=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;p.push([0,1,2].map(j=>u*u*a[j]+2*u*t*b[j]+t*t*c[j]));r.push(mix(r0,r1,Math.pow(t,pw)))}return this.chain(p,r,pn)}
  ell(c,r,pn,rr=[0,0,0],op){const m=mul(this.M,mul(T(...c),rot(...rr))),s=this.k,R=[m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]].map(v=>v/s),q=r.map(v=>v*s),C=[m[3],m[7],m[11]];
    const e=[0,1,2].map(i=>hypot(R[i]*q[0],R[3+i]*q[1],R[6+i]*q[2]));return this.add({t:2,c:C,R,r:q,ir:q.map(v=>1/v),i2:q.map(v=>1/(v*v)),mr:min(...q),pn,op,bb:[C[0]-e[0],C[0]+e[0],C[1]-e[1],C[1]+e[1],C[2]-e[2],C[2]+e[2]]})}
  box(c,h,rd,pn,rr=[0,0,0],op){const m=mul(this.M,mul(T(...c),rot(...rr))),s=this.k,R=[m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]].map(v=>v/s),q=h.map(v=>v*s),C=[m[3],m[7],m[11]],rs=rd*s;
    const e=[0,1,2].map(i=>abs(R[i])*q[0]+abs(R[3+i])*q[1]+abs(R[6+i])*q[2]);return this.add({t:3,c:C,R,h:q.map(v=>v-rs),rd:rs,pn,op,bb:[C[0]-e[0],C[0]+e[0],C[1]-e[1],C[1]+e[1],C[2]-e[2],C[2]+e[2]]})}
  // 圆柱：杯子、灯座
  cyl(c,r,h,rd,pn,rr=[0,0,0],op){const m=mul(this.M,mul(T(...c),rot(...rr))),s=this.k,R=[m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]].map(v=>v/s),C=[m[3],m[7],m[11]];r*=s;h*=s;rd*=s;
    const e=[0,1,2].map(i=>abs(R[3+i])*h+r*sqrt(max(0,1-R[3+i]**2)));return this.add({t:4,c:C,R,r:r-rd,hy:h-rd,rd,pn,op,bb:[C[0]-e[0],C[0]+e[0],C[1]-e[1],C[1]+e[1],C[2]-e[2],C[2]+e[2]]})}
  // 圆环：耳机头梁、项圈、杯口
  ring(c,R,r,pn,rr=[0,0,0],a0=0,a1=360,n=14,sq=1){const m=mul(T(...c),rot(...rr)),p=[];for(let i=0;i<=n;i++){const a=rad(mix(a0,a1,i/n));p.push(pt(m,[cos(a)*R,sin(a)*R*sq,0]))}return this.chain(p,p.map(()=>r),pn)}
}
const bbS=(C,r)=>{const b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];C.forEach((c,i)=>{for(let j=0;j<3;j++){b[j*2]=min(b[j*2],c[j]-r[i]);b[j*2+1]=max(b[j*2+1],c[j]+r[i])}});return b};

const sgn=v=>v<0?-1:v>0?1:0;
function dist(o,x,y,z){
  if(o.t===0){const u=x-o.c[0],v=y-o.c[1],w=z-o.c[2];return sqrt(u*u+v*v+w*w)-o.r}
  if(o.t===1){const pa0=x-o.a[0],pa1=y-o.a[1],pa2=z-o.a[2],ba=o.ba,l2=o.l2,yy=pa0*ba[0]+pa1*ba[1]+pa2*ba[2],zz=yy-l2,a0=pa0*l2-ba[0]*yy,a1=pa1*l2-ba[1]*yy,a2=pa2*l2-ba[2]*yy,x2=a0*a0+a1*a1+a2*a2,y2=yy*yy*l2,z2=zz*zz*l2,k=sgn(o.rr)*o.rr*o.rr*x2;
    if(sgn(zz)*o.a2*z2>k)return sqrt(x2+z2)*o.il2-o.r2;if(sgn(yy)*o.a2*y2<k)return sqrt(x2+y2)*o.il2-o.r1;return(sqrt(x2*o.a2*o.il2)+yy*o.rr)*o.il2-o.r1}
  const u=x-o.c[0],v=y-o.c[1],w=z-o.c[2],R=o.R,p=R[0]*u+R[1]*v+R[2]*w,q=R[3]*u+R[4]*v+R[5]*w,r=R[6]*u+R[7]*v+R[8]*w;
  if(o.t===2){const a=p*o.ir[0],b=q*o.ir[1],c=r*o.ir[2],k0=sqrt(a*a+b*b+c*c);if(k0<1e-4)return-o.mr;const d=p*o.i2[0],e=q*o.i2[1],f=r*o.i2[2];return k0*(k0-1)/sqrt(d*d+e*e+f*f)}
  if(o.t===4){const a=sqrt(p*p+r*r)-o.r,b=abs(q)-o.hy,A=a>0?a:0,B=b>0?b:0,m=max(a,b);return sqrt(A*A+B*B)+(m<0?m:0)-o.rd}
  const a=abs(p)-o.h[0],b=abs(q)-o.h[1],c=abs(r)-o.h[2],A=a>0?a:0,B=b>0?b:0,C=c>0?c:0,m=max(a,b,c);return sqrt(A*A+B*B+C*C)+(m<0?m:0)-o.rd}

// 一组候选形状在某点的距离；hG/hP 记下是谁
let hG=-1,hP=null;
function field(L,G,x,y,z){let best=1e9;hG=-1;hP=null;let i=0;const n=L.length;while(i<n){const g=L[i].g,k=G[g].k;let d=1e9,pr=1e9,pp=null;
    for(;i<n&&L[i].g===g;i++){const o=L[i],e=dist(o,x,y,z);if(o.op==='cut'){if(-e>d){d=-e;if(o.pn)pp=o}continue}if(d>1e8)d=e;else if(k>0&&!o.op){const h=cl(.5+.5*(d-e)/k,0,1);d=d+(e-d)*h-k*h*(1-h)}else d=min(d,e);if(e<pr){pr=e;pp=o}}
    if(d<best){best=d;hG=g;hP=pp}}
  return best}

const norm=v=>{const l=hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
const KEY=norm([-.52,.74,.56]);

// 拍一张。show：只画哪些部位（其余仍会投影子）；返回按格子存的结果
export function shoot(rig,{w,h,ox,oy,show=null,ss=3,dith=.10,key=KEY}){
  const G=rig.G,all=rig.P,vis=all.filter(o=>!show||show.includes(G[o.g].c)),cas=all.filter(o=>G[o.g].cast),K=max(...G.map(g=>g.k),.5)+.6;
  const n=w*h,O={w,h,ox,oy,pn:new Array(n).fill(null),tone:new Int8Array(n).fill(-1),z:new Float32Array(n).fill(-1e9),g:new Int16Array(n).fill(-1),nx:new Float32Array(n),ny:new Float32Array(n),nz:new Float32Array(n),lx:new Float32Array(n),ly:new Float32Array(n),lz:new Float32Array(n),rig,L:new Float32Array(n)};
  if(!vis.length)return O;
  const S=ss*ss,sg=new Int16Array(S),sp=new Array(S),sz=new Float32Array(S);
  // 按 8 格一块先筛一遍形状
  for(let ty=0;ty<h;ty+=8)for(let tx=0;tx<w;tx+=8){const X0=tx-ox-K,X1=tx+8-ox+K,Y1=oy-ty+K,Y0=oy-ty-8-K,L=vis.filter(o=>o.bb[0]<X1&&o.bb[1]>X0&&o.bb[2]<Y1&&o.bb[3]>Y0);if(!L.length)continue;const zt=max(...L.map(o=>o.bb[5]))+.5,zb=min(...L.map(o=>o.bb[4]));
    for(let y=ty;y<min(h,ty+8);y++)for(let x=tx;x<min(w,tx+8);x++){let hit=0;
      for(let j=0;j<ss;j++)for(let i=0;i<ss;i++){const q=j*ss+i,X=x-ox+(i+.5)/ss,Y=oy-y-(j+.5)/ss;let z=zt,d=0,ok=false;for(let s=0;s<60;s++){d=field(L,G,X,Y,z);if(d<.04){ok=true;break}z-=max(d*.92,.06);if(z<zb)break}
        if(ok){hit++;sg[q]=hG;sp[q]=hP.pn;sz[q]=z}else sg[q]=-1}
      if(hit*2<=S)continue;
      // 多数票：哪个部件的哪种颜色
      let bk=-1,bc=0;for(let a=0;a<S;a++){if(sg[a]<0)continue;let c=0;for(let b=0;b<S;b++)if(sg[b]===sg[a]&&sp[b]===sp[a])c++;if(c>bc){bc=c;bk=a}}
      let X=0,Y=0,Z=0,c=0;for(let a=0;a<S;a++)if(sg[a]===sg[bk]&&sp[a]===sp[bk]){X+=x-ox+(a%ss+.5)/ss;Y+=oy-y-(floor(a/ss)+.5)/ss;Z+=sz[a];c++}X/=c;Y/=c;Z/=c;
      const g=G[sg[bk]],e=.22,L2=L.filter(o=>o.g===sg[bk]),f=(a,b,c)=>field(L2,G,a,b,c);
      let d0=f(X,Y,Z);Z-=d0*.8;const a1=f(X+e,Y-e,Z-e),a2=f(X-e,Y-e,Z+e),a3=f(X-e,Y+e,Z-e),a4=f(X+e,Y+e,Z+e);let N=norm([a1-a2-a3+a4,-a1-a2+a3+a4,-a1+a2-a3+a4]);
      if(g.nm&&g.nc){const s=norm([X-g.nc[0],Y-g.nc[1],Z-g.nc[2]]);N=norm([mix(N[0],s[0],g.nm),mix(N[1],s[1],g.nm),mix(N[2],s[2],g.nm)])}
      const i=y*w+x;O.pn[i]=sp[bk];O.g[i]=sg[bk];O.z[i]=Z;O.nx[i]=N[0];O.ny[i]=N[1];O.nz[i]=N[2];
      // 部件自己的坐标，画花纹用
      const A=g.A,u=X-A[3],v=Y-A[7],t=Z-A[11],k2=rig.k*rig.k;O.lx[i]=(A[0]*u+A[4]*v+A[8]*t)/k2;O.ly[i]=(A[1]*u+A[5]*v+A[9]*t)/k2;O.lz[i]=(A[2]*u+A[6]*v+A[10]*t)/k2;
      let l=N[0]*key[0]+N[1]*key[1]+N[2]*key[2];
      // 近处遮挡：缝里、下巴底下暗一点
      const r=3.2*rig.k,ao=cl(field(L,G,X+N[0]*r,Y+N[1]*r,Z+N[2]*r)/r,0,1);l-=(1-ao)*.55;
      if(g.sh){let t2=1.2,s=1;for(let q=0;q<22&&t2<34*rig.k;q++){const d=field(cas,G,X+N[0]*.7+key[0]*t2,Y+N[1]*.7+key[1]*t2,Z+N[2]*.7+key[2]*t2);if(d<.12){s=0;break}t2+=max(d,.5)}if(!s)l=min(l-.35,g.sh===2?-.02:.12)}
      O.L[i]=l+(BAYER4[(y&3)*4+(x&3)]-.5)*dith}}
  return O}

// —— 从形状到像素：分色阶、描边、清杂点 ——
// pal：颜色名 → 五阶 [线, 暗, 中, 亮, 高光]；tex：按部件坐标改颜色或色阶
export const TH=[-.02,.44,.93];
export function ink(O,{th={},tex=null,hi=null}={}){const {w,h,rig}=O,G=rig.G,n=w*h;
  const tn=O.tone;for(let i=0;i<n;i++){if(!O.pn[i])continue;const T0=th[O.pn[i]]||TH,l=O.L[i];let t=l<T0[0]?1:l<T0[1]?2:l<T0[2]?3:4;const g=G[O.g[i]];if(tex){const r=tex(g.name,O.pn[i],O.lx[i],O.ly[i],O.lz[i],t,[O.nx[i],O.ny[i],O.nz[i]],l);if(r){if(r.pn)O.pn[i]=r.pn;if(r.t!=null)t=r.t}}tn[i]=cl(t,1,4)}
  // 孤立的一格并进邻居
  for(let r=0;r<2;r++){const c=tn.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!O.pn[i]||O.fix?.[i])continue;let same=0,cnt=[0,0,0,0,0],m=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(O.pn[j]!==O.pn[i]||O.g[j]!==O.g[i])continue;m++;if(c[j]===c[i])same++;cnt[c[j]]++}if(m>=2&&!same)tn[i]=cnt.indexOf(max(...cnt))}}
  // 描边：前面的东西把线描在后面的东西上；轮廓外再包一圈
  const pn=O.pn.slice(),t2=tn.slice(),ln=new Uint8Array(n);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let best=-1,bz=-1e9,kind=0;for(const [a,b] of [[0,1],[1,0],[-1,0],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=w||Y>=h)continue;const j=Y*w+X;if(!O.pn[j])continue;const g=G[O.g[j]];
        if(!O.pn[i]){if(!g.ol)continue;if(O.z[j]>bz){bz=O.z[j];best=j;kind=3}}
        else if(O.g[j]!==O.g[i]){const dz=O.z[j]-O.z[i];if(dz>.6*rig.k&&g.ol&&O.z[j]>bz){bz=O.z[j];best=j;kind=g.ol===2?2:1}}
        else if(O.z[j]-O.z[i]>g.cr*rig.k&&O.z[j]>bz){bz=O.z[j];best=j;kind=O.z[j]-O.z[i]>g.cr*2.4*rig.k?2:1}}
    if(best<0)continue;if(kind===3||kind===2){pn[i]=O.pn[best];t2[i]=0;ln[i]=kind}else{t2[i]=max(0,min(t2[i],2)-1);ln[i]=1}}
  O.pn=pn;O.tone=t2;O.ln=ln;return O}

// Q 版人物的画案：用简单形状定下每个部件的轮廓和前后，再按二维赛璐珞的画法上色——
// 平涂一个底色、一层影子、一圈线，不算光照，也没有渐变。眼睛、嘴、手是一格一格点上去的。
const {sin,cos,sqrt,abs,min,max,floor,round,hypot,PI}=Math;
export const rad=d=>d*PI/180,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
// —— 3×4 变换 ——
const mul=(A,B)=>{const o=new Array(12);for(let i=0;i<3;i++)for(let j=0;j<4;j++)o[i*4+j]=A[i*4]*B[j]+A[i*4+1]*B[4+j]+A[i*4+2]*B[8+j]+(j===3?A[i*4+3]:0);return o};
const pt=(A,p)=>[A[0]*p[0]+A[1]*p[1]+A[2]*p[2]+A[3],A[4]*p[0]+A[5]*p[1]+A[6]*p[2]+A[7],A[8]*p[0]+A[9]*p[1]+A[10]*p[2]+A[11]];
const T=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z],RX=a=>[1,0,0,0,0,cos(a),-sin(a),0,0,sin(a),cos(a),0],RY=a=>[cos(a),0,sin(a),0,0,1,0,0,-sin(a),0,cos(a),0],RZ=a=>[cos(a),-sin(a),0,0,sin(a),cos(a),0,0,0,0,1,0],SC=k=>[k,0,0,0,0,k,0,0,0,0,k,0];
const rot=(rx=0,ry=0,rz=0)=>mul(mul(RY(rad(ry)),RX(rad(rx))),RZ(rad(rz)));

export class Rig{
  // yaw：0 正面，90 朝右，180 背面；k：缩放。几乎平视，头顶和椅面都不露出来，看着才像画的
  constructor({yaw=0,pitch=1.5,k=1}={}){this.P=[];this.G=[];this.S=[];this.k=k;this.M=mul(mul(RX(rad(pitch)),RY(rad(yaw))),SC(k));this.st=[];this.g=-1;this.marks={};this.yaw=yaw}
  push(t=[0,0,0],r=[0,0,0]){this.st.push(this.M);this.M=mul(this.M,mul(T(...t),rot(...r)));return this}
  // 转成“纸面”坐标：原点不动，x 向右、y 向上、z 朝外，不随人转身
  flat(){this.st.push(this.M);const m=this.M;this.M=[this.k,0,0,m[3],0,this.k,0,m[7],0,0,this.k,m[11]];return this}
  pop(){this.M=this.st.pop();return this}
  // 一个部件：k 圆角融合；ol 描边（2 深线 1 浅线 0 不描）；cr 褶线阈值；c 一起画的部位；sd 影子往右下错几格；edge 和邻居之间总要有线
  part(name,{k=0,ol=2,cr=2.2,c='body',sd=[2,2],edge=0}={}){this.g=this.G.length;this.G.push({name,k:k*this.k,ol,cr,c,sd,edge,A:this.M});return this}
  mark(n,p,nrm){const q=pt(this.M,p),z=pt(this.M,[0,0,0]);this.marks[n]={p:q,n:nrm?(()=>{const e=pt(this.M,nrm),v=[e[0]-z[0],e[1]-z[1],e[2]-z[2]],l=hypot(...v)||1;return v.map(x=>x/l)})():null};return this}
  // 某点在纸面上的位置（以当前原点为准）
  at(p){const q=pt(this.M,p),k=this.k;return[(q[0]-this.M[3])/k,(q[1]-this.M[7])/k,(q[2]-this.M[11])/k]}
  // 点阵小图：手、铅笔这类。rows 里的数字是色阶，字母查 key；锚点 ax,ay 落在 p
  stamp(rows,p,pn,{ax=null,ay=null,flip=false,key={}}={}){const q=pt(this.M,p),W=rows[0].length;this.S.push({rows:flip?rows.map(r=>[...r].reverse().join('')):rows,p:q,pn,ax:ax==null?W/2:flip?W-ax:ax,ay:ay==null?rows.length/2:ay,key,g:this.g});return this}
  add(o){o.g=this.g;this.P.push(o);return this}
  cone(a,b,r1,r2,pn,op){const A=pt(this.M,a),B=pt(this.M,b),s=this.k;r1*=s;r2*=s;const ba=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l2=ba[0]**2+ba[1]**2+ba[2]**2,rr=r1-r2;if(l2<=rr*rr+1e-6){const u=r1>=r2;return this.add({t:0,c:u?A:B,r:u?r1:r2,pn,op,bb:bbS([u?A:B],[u?r1:r2])})}
    return this.add({t:1,a:A,ba,l2,rr,a2:l2-rr*rr,il2:1/l2,r1,r2,pn,op,bb:bbS([A,B],[r1,r2])})}
  ball(c,r,pn,op){const C=pt(this.M,c);return this.add({t:0,c:C,r:r*this.k,pn,op,bb:bbS([C],[r*this.k])})}
  // 一串逐渐变细的球：头发、围巾、尾巴
  chain(pts,rs,pn,op){for(let i=0;i+1<pts.length;i++)this.cone(pts[i],pts[i+1],rs[i],rs[i+1],pn,op);return this}
  // 顺着二次曲线走的发束
  lock(a,b,c,r0,r1,pn,n=4,pw=1){const p=[],r=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;p.push([0,1,2].map(j=>u*u*a[j]+2*u*t*b[j]+t*t*c[j]));r.push(mix(r0,r1,Math.pow(t,pw)))}return this.chain(p,r,pn)}
  #solid(t,c,rr,o,ext){const m=mul(this.M,mul(T(...c),rot(...rr))),s=this.k,R=[m[0],m[4],m[8],m[1],m[5],m[9],m[2],m[6],m[10]].map(v=>v/s),C=[m[3],m[7],m[11]],e=[0,1,2].map(i=>ext(R,i));return this.add({t,c:C,R,...o,bb:[C[0]-e[0],C[0]+e[0],C[1]-e[1],C[1]+e[1],C[2]-e[2],C[2]+e[2]]})}
  ell(c,r,pn,rr=[0,0,0],op){const q=r.map(v=>v*this.k);return this.#solid(2,c,rr,{r:q,ir:q.map(v=>1/v),i2:q.map(v=>1/(v*v)),mr:min(...q),pn,op},(R,i)=>hypot(R[i]*q[0],R[3+i]*q[1],R[6+i]*q[2]))}
  box(c,h,rd,pn,rr=[0,0,0],op){const q=h.map(v=>v*this.k),rs=rd*this.k;return this.#solid(3,c,rr,{h:q.map(v=>v-rs),rd:rs,pn,op},(R,i)=>abs(R[i])*q[0]+abs(R[3+i])*q[1]+abs(R[6+i])*q[2])}
  cyl(c,r,h,rd,pn,rr=[0,0,0],op){r*=this.k;h*=this.k;rd*=this.k;return this.#solid(4,c,rr,{r:r-rd,hy:h-rd,rd,pn,op},(R,i)=>abs(R[3+i])*h+r*sqrt(max(0,1-R[3+i]**2)))}
  // 两点之间的直筒，两头是平的：袖口、裤脚
  tube(a,b,r,rd,pn){const A=pt(this.M,a),B=pt(this.M,b),d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],l=hypot(...d)||1,u=d.map(v=>v/l),n=norm(abs(u[2])<.9?[u[1],-u[0],0]:[1,0,0]),q=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]],s=this.k,R=[...n,...u,...q],C=A.map((v,i)=>(v+B[i])/2);r*=s;rd*=s;
    const e=[0,1,2].map(i=>abs(u[i])*l/2+r*sqrt(max(0,1-u[i]**2)));return this.add({t:4,c:C,R,r:r-rd,hy:max(.01,l/2-rd),rd,pn,bb:[C[0]-e[0],C[0]+e[0],C[1]-e[1],C[1]+e[1],C[2]-e[2],C[2]+e[2]]})}
  // 圆环：耳机头梁、项圈
  ring(c,R,r,pn,rr=[0,0,0],a0=0,a1=360,n=14,sq=1){const m=mul(T(...c),rot(...rr)),p=[];for(let i=0;i<=n;i++){const a=rad(mix(a0,a1,i/n));p.push(pt(m,[cos(a)*R,sin(a)*R*sq,0]))}return this.chain(p,p.map(()=>r),pn)}
}
const norm=v=>{const l=hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l]};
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
    for(;i<n&&L[i].g===g;i++){const o=L[i],e=dist(o,x,y,z);if(o.op==='cut'){if(-e>d)d=-e;continue}if(d>1e8)d=e;else if(k>0){const h=cl(.5+.5*(d-e)/k,0,1);d=d+(e-d)*h-k*h*(1-h)}else d=min(d,e);if(e<pr){pr=e;pp=o}}
    if(d<best){best=d;hG=g;hP=pp}}
  return best}

// 第一步，占格子：每一格归哪个部件、什么颜色、多靠前。show 只画哪些部位
export function shoot(rig,{w,h,ox,oy,show=null,ss=3}){
  const G=rig.G,on=o=>!show||show.includes(G[o.g].c),vis=rig.P.filter(on),K=max(...G.map(g=>g.k),.5)+.6;
  const n=w*h,O={w,h,ox,oy,pn:new Array(n).fill(null),tone:new Int8Array(n),fix:new Uint8Array(n),z:new Float32Array(n).fill(-1e9),g:new Int16Array(n).fill(-1),lx:new Float32Array(n),ly:new Float32Array(n),lz:new Float32Array(n),rig};
  const S=ss*ss,sg=new Int16Array(S),sp=new Array(S),sz=new Float32Array(S);
  // 按 8 格一块先筛一遍形状
  if(vis.length)for(let ty=0;ty<h;ty+=8)for(let tx=0;tx<w;tx+=8){const X0=tx-ox-K,X1=tx+8-ox+K,Y1=oy-ty+K,Y0=oy-ty-8-K,L=vis.filter(o=>o.bb[0]<X1&&o.bb[1]>X0&&o.bb[2]<Y1&&o.bb[3]>Y0);if(!L.length)continue;const zt=max(...L.map(o=>o.bb[5]))+.5,zb=min(...L.map(o=>o.bb[4]));
    for(let y=ty;y<min(h,ty+8);y++)for(let x=tx;x<min(w,tx+8);x++){let hit=0;
      for(let j=0;j<ss;j++)for(let i=0;i<ss;i++){const q=j*ss+i,X=x-ox+(i+.5)/ss,Y=oy-y-(j+.5)/ss;let z=zt,ok=false;for(let s=0;s<60;s++){const d=field(L,G,X,Y,z);if(d<.04){ok=true;break}z-=max(d*.92,.06);if(z<zb)break}
        if(ok){hit++;sg[q]=hG;sp[q]=hP.pn;sz[q]=z}else sg[q]=-1}
      if(hit*2<=S)continue;
      let bk=-1,bc=0;for(let a=0;a<S;a++){if(sg[a]<0)continue;let c=0;for(let b=0;b<S;b++)if(sg[b]===sg[a]&&sp[b]===sp[a])c++;if(c>bc){bc=c;bk=a}}
      let X=0,Y=0,Z=0,c=0;for(let a=0;a<S;a++)if(sg[a]===sg[bk]&&sp[a]===sp[bk]){X+=x-ox+(a%ss+.5)/ss;Y+=oy-y-(floor(a/ss)+.5)/ss;Z+=sz[a];c++}X/=c;Y/=c;Z/=c;
      const i=y*w+x,A=G[sg[bk]].A,u=X-A[3],v=Y-A[7],t=Z-A[11],k2=rig.k*rig.k;O.pn[i]=sp[bk];O.g[i]=sg[bk];O.z[i]=Z;
      // 部件自己的坐标，画花纹用
      O.lx[i]=(A[0]*u+A[4]*v+A[8]*t)/k2;O.ly[i]=(A[1]*u+A[5]*v+A[9]*t)/k2;O.lz[i]=(A[2]*u+A[6]*v+A[10]*t)/k2}}
  tidy(O);
  // 手和小东西直接按格子贴上去
  for(const s of rig.S){if(!on(s))continue;const x0=round(s.p[0]+ox-s.ax),y0=round(oy-s.p[1]-s.ay),put=[];let all=0;s.rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c==='.')continue;all++;const x=x0+i,y=y0+j;if(x<0||y<0||x>=w||y>=h)continue;const q=y*w+x;if(!(O.z[q]>s.p[2]+.2&&O.g[q]!==s.g))put.push([q,c])}});
    if(put.length<all*.25)continue; // 只露出一两格的手看着像脏点，干脆不画
    for(const [q,c]of put){const k=s.key[c];O.pn[q]=k?k[0]:s.pn;O.tone[q]=k?k[1]:+c;O.fix[q]=1;O.g[q]=s.g;O.z[q]=s.p[2]}}
  return O}
// 清毛刺：只有一边连着的格子去掉，三面围住的空格补上
function tidy(O){const {w,h}=O,at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:y*w+x;for(let r=0;r<2;r++){const g=O.g.slice(),p=O.pn.slice(),key=j=>p[j]?g[j]+'|'+p[j]:'';for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,nb=[at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)].filter(j=>j>=0),me=key(i);let same=0;const cnt={};for(const j of nb){const k=key(j);if(k===me)same++;cnt[k]=(cnt[k]||0)+1}if(same>1)continue;
    const b=Object.entries(cnt).find(e=>e[1]>=3);if(!b||b[0]===me)continue;if(b[0]===''){O.pn[i]=null;O.g[i]=-1;O.z[i]=-1e9}else{const j=nb.find(j=>key(j)===b[0]);O.pn[i]=p[j];O.g[i]=g[j];for(const k of['z','lx','ly','lz'])O[k][i]=O[k][j]}}}}

// 第二步，上色和描线。五阶：0 线 1 衣褶、发丝 2 影 3 底色 4 高光
// tex：按部件坐标加花纹；ring：头发上那道光；cast：压在身子上的影子（头的位置）
export function ink(O,{tex=null,ring=null,cast=null,dither=0}={}){const {w,h,rig}=O,G=rig.G,n=w*h,tn=O.tone,at=(x,y)=>x<0||y<0||x>=w||y>=h?-1:y*w+x;
  const same=(x,y,i)=>{const j=at(x,y);return j>=0&&O.g[j]===O.g[i]&&O.pn[j]===O.pn[i]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!O.pn[i]||O.fix[i])continue;const g=G[O.g[i]],[a,b]=g.sd;let t=3;
    if(g.name==='face'){for(let k=1;k<=3;k++){const j=at(x,y-k);if(j>=0&&O.pn[j]&&O.g[j]!==O.g[i]&&O.z[j]>O.z[i]&&(k<3||!dither||(x+y)&1))t=2}
      // 脸的右边和下巴收一道影子，边上抖开
      if(dither){const e=k=>!same(x+k,y,i)||!same(x+(k>>1),y+k,i);if(e(2)||e(4)&&(x+y)&1)t=2}}
    else if(!same(x+a,y+b,i))t=2;else if(dither&&(a||b)&&(x+y)&1&&!same(x+a+(a?1:0),y+b+(b?1:0),i))t=2;
    if(cast){const j=at(x-1,y-3);if(j>=0&&cast[j]&&g.c==='body')t=2}
    tn[i]=t}
  if(tex)for(let i=0;i<n;i++){if(!O.pn[i]||O.fix[i])continue;const r=tex(G[O.g[i]].name,O.pn[i],O.lx[i],O.ly[i],O.lz[i],tn[i]);if(r){if(r.pn)O.pn[i]=r.pn;if(r.t!=null)tn[i]=cl(r.t,0,4)}}
  if(ring&&rig.marks.hd){const c=rig.marks.hd.p,s=rig.k*1.09;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!O.pn[i]||G[O.g[i]].name!=='hair'||tn[i]!==3)continue;if(ring((x+.5-O.ox-c[0])/s,(O.oy-y-.5-c[1])/s,x))tn[i]=4}}
  // 描线：前面的东西把线描在后面的东西上，同色的用浅一号的线；最外面再包一圈
  const pn=O.pn.slice(),t2=tn.slice(),ln=new Uint8Array(n),who=O.g.slice();
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let best=-1,bz=-1e9,kind=0;for(const [a,b]of[[0,1],[1,0],[-1,0],[0,-1]]){const j=at(x+a,y+b);if(j<0||!O.pn[j]||O.z[j]<=bz)continue;const g=G[O.g[j]];
        if(!O.pn[i]){if(g.ol){bz=O.z[j];best=j;kind=3}}
        else if(O.g[j]!==O.g[i]){if((O.z[j]-O.z[i]>.5*rig.k||g.edge&&!G[O.g[i]].edge&&O.z[j]>O.z[i]-2)&&g.ol){bz=O.z[j];best=j;kind=O.pn[j]===O.pn[i]?1:g.ol===2?2:1}}
        else if(O.z[j]-O.z[i]>g.cr*rig.k){bz=O.z[j];best=j;kind=1}}
    if(best<0)continue;ln[i]=kind;who[i]=O.g[best];if(kind>1){pn[i]=O.pn[best];t2[i]=0}else t2[i]=1}
  O.pn=pn;O.tone=t2;O.ln=ln;O.who=who;return O}
// 从整张画里只留下某个部位（连同它描出去的线）：要叠在脸前面的手、杯子、纸箱
export function only(O,c){const G=O.rig.G;for(let i=0;i<O.pn.length;i++)if(O.pn[i]&&G[O.who[i]]?.c!==c)O.pn[i]=null;return O}

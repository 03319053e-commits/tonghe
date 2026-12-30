// 起居层里的小人：身子、头、挡在脸前的东西一格一格叠好，按他站的地方受多少光上色，再跟屋子比一比远近，被挡住的格子不画
import {loadFolk} from '../scene/assets.js';
import {B4} from '../scene/shade.js';
import {hex} from '../scene/env.js';
import {mk} from '../scene/fx.js';
import {SHAD} from './room.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,F=Math.floor,R=Math.round,W=200,H=176,OX=100,OY=150,DIM=6;
const got={};let uid=0;
// 每人一份：h 家常 p 睡衣 r 浴袍；值班和出门的衣服按冷热另成四份，跟控制室里穿的一样
export const need=k=>got[k]??=loadFolk(`assets/home/${k}.bin?v=2`).then(L=>got[k].v=L).catch(e=>{delete got[k];throw e});
export const have=k=>got[k]?.v;
const q=v=>{v=cl(v,0,255);const s=v<72?2:v<140?4:6;return Math.min(255,R(v/s)*s)};
export class Dolls{
  constructor(){[this.c,this.g]=mk(W,H);this.im=this.g.createImageData(W,H);this.u=new Uint32Array(this.im.data.buffer);this.b=new Uint8Array(W*H);this.lut=new Map()}
  // 一套颜色在这样的光下是什么样：头顶亮，脚底暗，分六级
  pal(l,L,dim=1){const [t,r,g,b]=L,k=[l.uid??=++uid,R(t*20),R(r/t*12),R(g/t*12),R(b/t*12),R(dim*8)].join();let p=this.lut.get(k);if(p)return p;const P=l.rgb??=l.pal.map(v=>hex(v).map(x=>x/255)),n=P.length+1;p=new Uint32Array(n*DIM);const T=Math.min(1,Math.pow(Math.min(4,t),.8)*.92*1.02)*dim,h=[r/t,g/t,b/t];
    for(let j=0;j<DIM;j++){const v=cl(T*(.62+.42*j/(DIM-1)),.04,1);P.forEach((a,i)=>{const c=[0,1,2].map(m=>q(a[m]*255*Math.pow(v,1.22)*(h[m]*v+SHAD[m]*(1-v)*.42)*1.42+[4,8,9][m]*(1-v)));p[j*n+i+1]=0xff000000|c[2]<<16|c[1]<<8|c[0]})}
    if(this.lut.size>90)this.lut.clear();this.lut.set(k,p);p.n=n;return p}
  // parts：[图集, 张名, dx, dy, 翻不翻]…；X,Y 脚下在房间图里的格子；z 离我们多远；fade 0..1 抖着化开
  draw(ctx,room,parts,X,Y,z,L,{mat=0,clip=null,fade=1,dim=1,span=84,rim=null,sx,sy}={}){const {u,b}=this;u.fill(0);let x0=W,x1=0,y0=H,y1=0;
    for(const [l,name,dx=0,dy=0,fl=false]of parts){const f=l?.fr[name];if(!f)continue;const [a,c,w,h,ox,oy]=f,p=this.pal(l,L,dim),n=p.n,M=l.m,S=l.w,bx=OX+dx-(fl?w-1-ox:ox),by=OY+dy-oy;for(let y=0;y<h;y++){const Yy=by+y;if(Yy<0||Yy>=H)continue;const v=cl((OY-Yy)/span,0,1)*(DIM-1),e=F(v),fr=v-e,r=(Yy&3)*4,o=(c+y)*S+a;for(let x=0;x<w;x++){const s=M[o+(fl?w-1-x:x)];if(!s)continue;const Xx=bx+x;if(Xx<0||Xx>=W)continue;const j=Math.min(DIM-1,e+(fr>B4[r+(Xx&3)]?1:0));u[Yy*W+Xx]=p[j*n+s]}}
      x0=Math.min(x0,bx);x1=Math.max(x1,bx+w);y0=Math.min(y0,by);y1=Math.max(y1,by+h)}
    x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(W,x1);y1=Math.min(H,y1);if(x1<=x0||y1<=y0)return;
    // 头顶和肩上一道细光
    if(rim){const [rr,rg,rb,k]=rim;for(let y=Math.max(2,y0);y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x,c=u[i];if(!c||u[i-2*W]||!u[i-W])continue;const a=c&255,d=c>>8&255,e=c>>16&255;if(a+d+e<70)continue;b[i]=1}for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=y*W+x;if(!b[i])continue;b[i]=0;const c=u[i],a=c&255,d=c>>8&255,e=c>>16&255;u[i]=0xff000000|q(e+(rb-e)*k)<<16|q(d+(rg-d)*k)<<8|q(a+(rr-a)*k)}}
    // 比远近
    if(room&&!mat){const zq=z-.04,rz=room.z,zv=room.zv,rw=room.w,rh=room.h,M=room.pl.m,op=room.open,X0=X-room.x0-OX,Y0=Y-room.y0-OY;for(let y=y0;y<y1;y++){const Ry=Y0+y;if(Ry<0||Ry>=rh)continue;for(let x=x0;x<x1;x++){const i=y*W+x;if(!u[i])continue;const Rx=X0+x;if(Rx<0||Rx>=rw)continue;const j=Ry*rw+Rx;if(M[j]&&zv[rz[j]]<zq&&!(op&&M[j]===43))u[i]=0}}}
    if(mat){const rw=room.w,M=room.pl.m,X0=X-room.x0-OX,Y0=Y-room.y0-OY;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(u[y*W+x]&&M[(Y0+y)*rw+X0+x]!==mat)u[y*W+x]=0}
    if(clip)for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const Rx=X-OX+x,Ry=Y-OY+y;if(Rx<clip[0]||Rx>=clip[0]+clip[2]||Ry<clip[1]||Ry>=clip[1]+clip[3])u[y*W+x]=0}
    if(fade<1)for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(B4[(y&3)*4+(x&3)]>=fade)u[y*W+x]=0;
    this.g.putImageData(this.im,0,0,x0,y0,x1-x0,y1-y0);ctx.drawImage(this.c,x0,y0,x1-x0,y1-y0,sx+x0-OX,sy+y0-OY,x1-x0,y1-y0)}
}

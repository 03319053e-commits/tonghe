// 起居层的一间屋：预先画好形状，光分成几张存着（窗外的天光、直射、四组灯），进屋时按此刻的天色和谁开了灯合成颜色。
// 每一格还记着离我们多远，人走到桌子后头、柱子后头，自然就给挡住
import {gunzip} from '../scene/assets.js';
import {B4} from '../scene/shade.js';
import {hex} from '../scene/env.js';
import {mk} from '../scene/fx.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,F=Math.floor,R=Math.round;
export const EYE=3.435,YH=292,WALK=11.7;
// 材质本来的颜色，跟 tools/home/home.py 里的编号一致；个别房间另换几样
const BASE=['','#8f948b','#5d635e','#8d9384','#4c6153','#6d5038','#85897d','#a9b3a2','#7a5636','#4b3425','#7c8583','#343b3b','#9a7c40','#8a2428','#47604f','#6a6848','#b9b196','#c2c6bb','#bdb498','#33404e','#6e2428','#1b2626','#6a4228','#4c6c42','#8d4c30','#22272a','#2f6a48','#957a4c','#3d6863','#6b5570','#6d3f46','#3f5044','#a05c38','#a08c60','#a5823a','#6e2428','#8a2428','#98a29f','#6a4a34','#6f8480','#6f9490','#8a4a3c','#c8cfca','#4b5a50'];
export const DOOR=43,SHAD=[.13,.21,.21];
// 自己发亮的：[归哪组灯（-1 常亮），颜色（空着就用灯色），底亮]
const EM={48:[0],49:[1],50:[2],51:[3],52:[0,'',.8],53:[1,'',.8],54:[2,'',.8],55:[3,'',.8],56:[3,'#9cb8cc'],57:[-1,'#c8362c'],58:[-1,'#74c08a'],59:[3,'#ff9a48'],60:[2,'#6a5a34'],61:[3,'#ffc8b0']};
const Q=new Uint8Array(1024);for(let v=0;v<1024;v++){const s=v<72?2:v<140?4:6;Q[v]=Math.min(255,R(v/s)*s)}
const PW=new Float32Array(1025);for(let i=0;i<1025;i++)PW[i]=Math.pow(i/256,.80)*.92*14; // 0..4 的光照折成十四级
const PT=new Float32Array(15);for(let i=0;i<15;i++)PT[i]=Math.pow(i/14,1.22);
const got=new Map();
function unpaeth(d,w,h,o){const p=new Uint8Array(w*h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const a=x?p[i-1]:0,b=y?p[i-w]:0,c=x&&y?p[i-w-1]:0,t=a+b-c,u=Math.abs(t-a),v=Math.abs(t-b),z=Math.abs(t-c);p[i]=d[o+i]+(u<=v&&u<=z?a:v<=z?b:c)&255}return p}
export async function loadRoom(id){if(got.has(id)){const p=got.get(id);got.delete(id);got.set(id,p);return p}
  const p=(async()=>{const r=await fetch(`assets/home/${id}.bin?v=2`);if(!r.ok)throw Error('room '+r.status);const raw=await gunzip(await r.arrayBuffer()),n=new DataView(raw.buffer,raw.byteOffset).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+n))),b=4+n,P={};for(const [k,f,o]of H.pl)P[k]=f?unpaeth(raw,H.w,H.h,b+o):raw.slice(b+o,b+o+H.w*H.h);return new Room(H,P)})();
  got.set(id,p);p.catch(()=>got.delete(id));while(got.size>5){const k=got.keys().next().value;got.delete(k)}return p}
export class Room{
  constructor(H,P){Object.assign(this,H);this.pl=P;const n=H.w*H.h,z=new Float32Array(256),far=H.far;for(let i=0;i<256;i++)z[i]=i/(far?6:12)+5;this.zv=z;this.z=P.z;const Z=new Uint8Array(n);P.none=Z;for(const k of['a','u','l0','l1','l2','l3'])P[k]??=Z;
    this.A=BASE.map((c,i)=>hex(H.alb?.[i]||c||'#000000').map(v=>v/255));this.lc=H.lc.map(c=>hex(c).map(v=>v/255));[this.c,this.g]=mk(H.w,H.h);this.im=this.g.createImageData(H.w,H.h);this.u=new Uint32Array(this.im.data.buffer);this.on=[1,1,1,1];this.key='';this.open=0;
    // 门扇所在的格子
    this.dp=[];for(let i=0;i<n;i++)if(P.m[i]===DOOR)this.dp.push(i);let x0=1e9,x1=-1,y0=1e9,y1=-1;for(const i of this.dp){const x=i%H.w,y=i/H.w|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}this.db=this.dp.length?[x0+H.x0,y0+H.y0,x1-x0+1,y1-y0+1]:null}
  // 屋里的米换成画面的格
  sx(x,z=WALK){return this.push?x*this.push:x*this.f/z}
  sy(y,z=WALK){return YH+(EYE-y)*this.f/z}
  // 合光。E 是窗外的光照环境，on 四组灯各开几成，sun 太阳直射进来几成，gain 天光加成
  set(E,on,sun=0,gain=1){const w=E.win,k=[w.map(v=>v>>3).join(),R(E.wi*24),R(sun*8),on.map(v=>R(v*12)).join(),R(gain*8)].join('|');if(k===this.want)return;this.want=k;this.E={win:w.map(v=>v/255),wi:E.wi*1.08*gain,sun:sun*.95*(E.wi+.1),amb:.062+.080*E.wi*gain,on:[...on],warm:E.elev<9&&E.elev>-2};this.row=0;this.lut()}
  lut(){const {win,wi,sun,on}=this.E,sc=this.E.warm?[1.12,.90,.66]:[1.06,1,.86],K=[[64,1.6,47,wi,win],[64,1.3,31,sun,sc]];for(let i=0;i<4;i++)K.push([64,2.2,47,on[i]*1.06,this.lc[i]]);this.T=K.map(([n,mx,q,k,c])=>{const t=new Float32Array(n*4);for(let i=0;i<n;i++){const v=Math.pow(Math.min(i,q)/q,2)*mx*k;t[i*4]=v;t[i*4+1]=v*c[0];t[i*4+2]=v*c[1];t[i*4+3]=v*c[2]}return t});
    this.em=new Uint32Array(65*32);for(const m in EM){const [g,c,b=.10]=EM[m],I=g<0?1:on[g],C=c?hex(c):this.lc[g].map(v=>Math.min(255,v*268));for(let s=0;s<32;s++){const u=(b*.12+.06+(.94-b*.02)*I)*(.30+.72*Math.min(1,s/22)),q=(b*0+1)*u;this.em[m*32+s]=0xff000000|Q[Math.min(1023,C[2]*q|0)]<<16|Q[Math.min(1023,C[1]*q|0)]<<8|Q[Math.min(1023,C[0]*q|0)]}}}
  // 一块一块地算：先算看得见的，剩下的分几帧补完
  tint(y0,y1,x0=0,x1=this.w){const {w,u,A,pl:{m,s,a,u:U,l0,l1,l2,l3},T:[ta,tu,t0,t1,t2,t3],em}=this,amb=this.E.amb,ar=amb*.62,ag=amb*.80,ab=amb*.78,op=this.open;
    for(let y=y0;y<y1;y++){const r=(y&3)*4;for(let x=x0,i=y*w+x0;x<x1;x++,i++){const mt=m[i];if(!mt){u[i]=0;continue}if(mt>=48){u[i]=em[mt*32+s[i]];continue}if(op&&mt===DOOR){u[i]=this.dl(i,x,y);continue}
      let t=amb,cr=ar,cg=ag,cb=ab,j;if(j=a[i]){j*=4;t+=ta[j];cr+=ta[j+1];cg+=ta[j+2];cb+=ta[j+3]}if(j=U[i]){j*=4;t+=tu[j];cr+=tu[j+1];cg+=tu[j+2];cb+=tu[j+3]}if(j=l0[i]){j*=4;t+=t0[j];cr+=t0[j+1];cg+=t0[j+2];cb+=t0[j+3]}if(j=l1[i]){j*=4;t+=t1[j];cr+=t1[j+1];cg+=t1[j+2];cb+=t1[j+3]}if(j=l2[i]){j*=4;t+=t2[j];cr+=t2[j+1];cg+=t2[j+2];cb+=t2[j+3]}if(j=l3[i]){j*=4;t+=t3[j];cr+=t3[j+1];cg+=t3[j+2];cb+=t3[j+3]}
      let v=PW[t>=4?1024:t*256|0]*s[i]*.04277+(B4[r+(x&3)]-.5)*.62+.5|0;if(v>14)v=14;const q=v/14,e=1-q,k=q/t,p=PT[v]*362,c=A[mt],l=e*.42;
      u[i]=0xff000000|Q[c[2]*p*(cb*k+.21*l)+9*e|0]<<16|Q[c[1]*p*(cg*k+.21*l)+8*e|0]<<8|Q[c[0]*p*(cr*k+.13*l)+4*e|0]}}}
  // 门开着：外头走廊里的灯光，下面亮些
  dl(i,x,y){const [bx,by,bw,bh]=this.db,v=(y+this.y0-by)/bh,k=.32+.5*v*v+((x+y)&1?.02:0),c=this.dc||[196,160,104];return 0xff000000|Q[c[2]*k|0]<<16|Q[c[1]*k|0]<<8|Q[c[0]*k|0]}
  door(v){if(this.open===v)return;this.open=v;if(!this.db||!this.E)return;const [x,y,w,h]=this.db;this.tint(y-this.y0,y-this.y0+h,x-this.x0,x-this.x0+w);this.g.putImageData(this.im,0,0,x-this.x0,y-this.y0,w,h)}
  // 每帧推进一点。V 是画面左右两边看得到的格子
  step(vx0,vx1,vy0,vy1,ms=7){if(this.row==null)return;const t0=performance.now();if(this.row===0){const a=cl(vx0-this.x0-8,0,this.w),b=cl(vx1-this.x0+8,0,this.w),c=cl(vy0-this.y0,0,this.h),d=cl(vy1-this.y0,0,this.h);if(b>a&&d>c){this.tint(c,d,a,b);this.g.putImageData(this.im,0,0,a,c,b-a,d-c)}this.row=1;return}
    let y=this.row-1;while(y<this.h&&performance.now()-t0<ms){const e=Math.min(this.h,y+16);this.tint(y,e);y=e}if(y>=this.h){this.g.putImageData(this.im,0,0);this.row=null}else this.row=y+1}
  // 站在 (x,z) 的人受多少光：[总亮度, 红, 绿, 蓝]
  probe(x,z=WALK){const P=this.P,sx=this.push?.5:.25,n=97,iz=cl(z-10.7,0,2),k=cl(x/sx+48,0,n-1),i=F(k),f=k-i,j=F(iz),g=iz-j,G=(a,b)=>P[Math.min(2,b)*n+Math.min(n-1,a)],V=[0,0,0,0,0,0];for(let q=0;q<6;q++)V[q]=(G(i,j)[q]*(1-f)+G(i+1,j)[q]*f)*(1-g)+(G(i,j+1)[q]*(1-f)+G(i+1,j+1)[q]*f)*g;const E=this.E,C=[E.win,[1.06,1,.86],...this.lc],I=[E.wi,E.sun,...E.on];let t=E.amb*1.5+.08,c=[t*.62,t*.8,t*.78];for(let q=0;q<6;q++){const v=V[q]*I[q]*(q?.62:.70);t+=v;for(let a=0;a<3;a++)c[a]+=v*C[q][a]}
    // 再暗的角落也留一点光，看得清是谁
    const m=this.low??.44;if(t<m){const k=(m*.72+t*.28)/t;t*=k;for(let a=0;a<3;a++)c[a]*=k}return[t,...c]}
}

// 屏保上的翻页钟：两张大翻牌报时，大号的装在混凝土机座里，底下一排小翻牌报日期
import {text} from '../scene/devices.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),pack=c=>(255<<24)|((cl(c[2],0,255)|0)<<16)|((cl(c[1],0,255)|0)<<8)|(cl(c[0],0,255)|0);
const h2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]};

// —— 数字：粗笔画、圆转角，先按曲线画，再逐格取舍成像素 ——
const G=new Map();
function glyph(n,w,h){const key=n+'|'+w+'|'+h;let m=G.get(key);if(m)return m;const [c,g]=mk(w,h),t=Math.max(2,h*.168),L=t/2,R=w-t/2,T=t/2,B=h-t/2,X=w/2,M=h*.485,r=Math.min((R-L)/2,h*.26);
  g.lineWidth=t;g.lineCap='butt';g.lineJoin='round';g.strokeStyle=g.fillStyle='#fff';
  const box=(a,b,c1,d,q)=>{g.beginPath();g.moveTo((a+c1)/2,b);g.arcTo(c1,b,c1,d,q);g.arcTo(c1,d,a,d,q);g.arcTo(a,d,a,b,q);g.arcTo(a,b,c1,b,q);g.closePath();g.stroke()};
  const go=f=>{g.beginPath();f();g.stroke()};
  // 6 和倒过来的 9：长弧从右上起笔，绕下来收成一个圈
  const six=()=>{box(L,h*.43,R,B,r*.98);go(()=>{g.moveTo(L,h*.72);g.lineTo(L,h*.33);g.bezierCurveTo(L,h*.15,w*.30,T,w*.535,T);g.bezierCurveTo(w*.74,T,R-t*.05,h*.13,R-t*.02,h*.245)})};
  switch(n){
    case'0':box(L,T,R,B,r);break;
    case'1':{const x=w*.60;g.fillRect(x-t/2,0,t,h);g.beginPath();g.moveTo(x-t/2,0);g.lineTo(x-t/2+1,h*.17);g.lineTo(w*.12,h*.325);g.lineTo(w*.12,h*.185);g.lineTo(x-t*.38,0);g.fill();break}
    case'2':go(()=>{g.moveTo(L,h*.315);g.lineTo(L,T+r);g.arcTo(L,T,X,T,r);g.arcTo(R,T,R,h*.3,r);g.lineTo(R,h*.33);g.bezierCurveTo(R,h*.50,L+t*.1,h*.62,L+t*.22,B)});g.fillRect(0,h-t,w,t);break;
    case'3':go(()=>{g.moveTo(L,h*.285);g.arcTo(L,T,X,T,r);g.arcTo(R-t*.12,T,R-t*.12,h*.25,r);g.arcTo(R-t*.12,M,X,M,h*.19);g.lineTo(w*.40,M)});go(()=>{g.moveTo(w*.40,M);g.lineTo(X,M);g.arcTo(R,M,R,h*.7,r);g.arcTo(R,B,X,B,r);g.arcTo(L,B,L,h*.6,r);g.lineTo(L,h*.705)});break;
    case'4':{const x=w*.70,y=h*.70;g.fillRect(x-t/2,0,t,h);g.fillRect(0,y-t/2,w,t);g.beginPath();g.moveTo(x-t/2,0);g.lineTo(x+t*.2,0);g.lineTo(t*.92,y+t/2);g.lineTo(0,y+t/2);g.lineTo(0,y-t*.5);g.fill();break}
    case'5':g.fillRect(w*.10,0,w*.86,t);g.fillRect(w*.10,0,t,h*.50);go(()=>{g.moveTo(w*.10+t*.5,h*.475);g.quadraticCurveTo(w*.34,h*.395,X,h*.395);g.arcTo(R,h*.395,R,h*.66,r);g.arcTo(R,B,X,B,r);g.arcTo(L,B,L,h*.6,r);g.lineTo(L,h*.715)});break;
    case'6':six();break;
    case'7':g.fillRect(0,0,w,t);go(()=>{g.moveTo(R-t*.05,t*.6);g.bezierCurveTo(w*.62,h*.36,w*.42,h*.60,w*.38,h)});break;
    case'8':box(L+t*.12,T,R-t*.12,M,Math.min(r,h*.18));box(L,M,R,B,r*.96);break;
    case'9':g.translate(w,h);g.rotate(Math.PI);six();break}
  const d=g.getImageData(0,0,w,h).data;m=new Uint8Array(w*h);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]>127?1:0;G.set(key,m);return m}

// —— 一张翻牌的整面。s 是两位数字，或者日期用的短字；night 0 白天 1 夜里 ——
function face(s,w,h,o){const [c,g]=mk(w,h),im=g.createImageData(w,h),d=new Uint32Array(im.data.buffer),m=h>>1,ink=new Uint8Array(w*h),q=o.big?3:o.dh?2:1;
  if(o.dh){const {dw,dh,gap}=o,x0=Math.round((w-dw*2-gap)/2),y0=(h-dh)>>1;[...s].forEach((ch,i)=>{const G0=glyph(ch,dw,dh),X=x0+i*(dw+gap);for(let y=0;y<dh;y++)for(let x=0;x<dw;x++)if(G0[y*dw+x])ink[(y0+y)*w+X+x]=1})}
  else{const [,k]=mk(w,h);text(k,s,w/2,(h-12>>1),'#fff',12,'center');const p=k.getImageData(0,0,w,h).data;for(let i=0;i<ink.length;i++)if(p[i*4+3]>120)ink[i]=1}
  const n=o.night,dim=1-.24*n;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ex=Math.min(x,w-1-x),ey=Math.min(y,h-1-y);if(ex+ey<q)continue;const up=y<m,v=up?y/m:(y-m)/m;
    let b=up?mix([60,65,66],[41,45,47],v):mix([31,34,36],[45,49,50],v),f=up?mix([247,240,219],[228,220,198],v):mix([205,197,176],[232,224,203],v);
    if(y===0||ex+ey===q&&y<q+1)b=b.map(a=>a+30);else if(x===0)b=b.map(a=>a+12);else if(x===w-1)b=b.map(a=>a-12);if(y===h-1)b=b.map(a=>a-16);
    const z=h2(x+w,y+(o.seed||0));let a=(z-.5)*(ink[y*w+x]?7:5);if(h2(x>>2,(y>>1)+91)>.985)a-=5;
    d[y*w+x]=pack((ink[y*w+x]?f:b).map(k=>(k+a)*dim))}
  // 中缝
  for(let x=0;x<w;x++){if(o.big)d[(m-1)*w+x]=pack([7,8,9]);d[m*w+x]=o.dh?pack(o.big?[7,8,9]:[10,11,12]):pack(ink[m*w+x]?[128,123,110].map(k=>k*dim):[16,18,19]);const i=(m+1)*w+x;if(!ink[i])d[i]=pack(mix([58,63,64],[44,48,49],n))}
  g.putImageData(im,0,0);return c}

// —— 会翻的一张牌：上半叶落下来，盖住下半叶 ——
class Leaf{
  constructor(x,y,w,h,o){Object.assign(this,{x,y,w,h,o});this.v=null;this.A=null;this.B=null;this.q=[];this.t=1;this.T=1;this.C=new Map()}
  face(v){let c=this.C.get(v);if(!c){if(this.C.size>14)this.C.clear();this.C.set(v,c=face(v,this.w,this.h,this.o))}return c}
  set(v,run,lag){if(v===this.v)return false;if(this.v===null&&!run?.length){this.v=v;this.A=this.face(v);return true}this.v=v;const L=[...(run||[]),v];if(!this.A)this.A=this.face(L.shift()??v);this.q=L;if(this.t>=1)this.next(lag);return true}
  next(lag=0){if(!this.q.length)return;const v=this.q.shift();this.B=this.face(v);this.T=this.q.length?.085+.05/(this.q.length+1):this.o.dh?this.o.big?.62:.5:.42;this.t=-lag/this.T;this.hit=0}
  get busy(){return this.t<1}
  // 返回 1 表示刚刚拍到底
  step(dt){if(this.t>=1)return 0;let k=0;const last=!this.q.length;this.t=Math.min(1,this.t+dt/this.T);if(!this.hit&&this.t>=(last?.8:1)){this.hit=1;k=1}if(this.t>=1){this.A=this.B;this.B=null;this.next()}return k}
  draw(g){const {x,y,w,h,A,B,t}=this,m=h>>1;if(!A)return;if(!B||t>=1||t<=0){g.drawImage(A,x,y);return}
    g.drawImage(B,0,0,w,m,x,y,w,m);g.drawImage(A,0,m,w,h-m,x,y+m,w,h-m);
    // 前八成时间翻下来，越翻越快；剩下的时间轻轻弹一下
    const last=!this.q.length,u=last?t/.8:t,p=u<1?.5*u*(.55+.45*u)+.5*Math.pow(u,2.4):1-.045*Math.sin(Math.PI*cl((t-.8)/.2,0,1)),c=Math.cos(Math.PI*p),s=Math.sin(Math.PI*p),W=this.o.big?5:this.o.dh?2.4:1;
    if(p>.18){g.fillStyle=`rgba(0,0,0,${(.42*cl((p-.18)/.4,0,1)*(p<.97?1:0)).toFixed(3)})`;g.fillRect(x,y+m+1,w,h-m-1)}
    const S=c>0?A:B,n=Math.max(1,Math.round(m*Math.abs(c)));for(let i=0;i<n;i++){const e=(i+.5)/n,k=Math.round(W*s*e),r=Math.min(m-1,Math.floor(e*m)),Y=c>0?y+m-1-i:y+m+i,R=c>0?m-1-r:m+r;g.drawImage(S,0,R,w,1,x-k,Y,w+k*2,1);const a=c>0?.50*s:.34*s-.10*(1-Math.abs(c));if(a>.01){g.fillStyle=`rgba(0,0,0,${a.toFixed(3)})`;g.fillRect(x-k,Y,w+k*2,1)}}
    // 叶片的边
    const k=Math.round(W*s);g.fillStyle=c>0?'#7b8283':'#8d9493';g.globalAlpha=.35+.5*s;g.fillRect(x-k,c>0?y+m-n:y+m+n-1,w+k*2,1);g.globalAlpha=1}
}

// —— 混凝土机座 ——
function housing(w,h,e,slots,n){const [c,g]=mk(w+e,h+e),im=g.createImageData(w+e,h+e),W=w+e,d=new Uint32Array(im.data.buffer),F=mix([171,167,154],[90,92,90],n),S=mix([84,83,77],[39,41,42],n),O=[9,11,12];
  for(let y=0;y<h+e;y++)for(let x=0;x<W;x++){const inF=x<w&&y<h;if(!inF){const k=Math.max(x-w+1,y-h+1);if(x-k<0&&x<k||y<k&&y<k)continue;if(x<k||y<k)continue;const z=h2(x,y),bot=y-h>=x-w;d[y*W+x]=pack(mix(S,O,(bot?.42:.12)+.3*k/e+z*.12));continue}
    let v=1;const yy=(y+3)%11;if(yy===0)v-=.13;else if(yy===1)v+=.05;v+=(h2(x,y)-.5)*.10+(h2(x>>2,y>>1)-.5)*.07;const po=h2((x>>1)+7,(y>>1)+3);if(po>.985)v-=.26;else if(po>.975)v+=.08;v-=.13*y/h;if(y===0)v+=.30;else if(x===0)v+=.20;else if(y===1||x===1)v+=.07;if(y===h-1)v-=.26;else if(x===w-1)v-=.16;d[y*W+x]=pack(F.map(q=>q*v))}
  const px=(x,y,c2)=>{if(x>=0&&y>=0&&x<W&&y<h+e)d[y*W+x]=pack(c2)};
  // 对拉螺栓孔
  for(const [X,Y] of[[5,5],[w-6,5],[5,h-6],[w-6,h-6]])for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const q=i*i+j*j;if(q>5)continue;px(X+i,Y+j,q>2?(i+j<0?S.map(a=>a*.55):F.map(a=>a*1.06)):[14,16,17])}
  // 嵌翻牌的凹槽：上沿和左沿落影，下沿和右沿受光
  for(const [X,Y,A,B,b] of slots)for(let y=-b;y<B+b;y++)for(let x=-b;x<A+b;x++){const o=Math.max(-x,-y,x-A+1,y-B+1);if(o<=0){px(X+x,Y+y,[12,14,15]);continue}const lt=y<0||x<0&&y<B;px(X+x,Y+y,o===b?(lt?F.map(a=>a*.62):F.map(a=>a*1.22)):lt?[10,12,13]:S.map(a=>a*.72))}
  g.putImageData(im,0,0);return[c,g]}

const WEEK='日一二三四五六',two=n=>String(n).padStart(2,'0');
export class FlipClock{
  constructor(){[this.c,this.g]=mk(4,4);this.key='';this.L=null}
  // big 大小；room 能用的宽度（像素格）；night 四分之一一档
  layout(big,room,night){const key=[big,room,night].join();if(key===this.key)return;const same=this.key&&this.big===big&&this.room===room;this.key=key;Object.assign(this,{big,room,night});
    const dh=big?Math.round(cl(room*.36,150,300)/3.86)&~1:26,dw=Math.round(dh*.60),gap=Math.max(2,Math.round(dh*.115)),w=dw*2+gap+Math.round(dh*.17)*2,h=(dh+Math.round(dh*.17)*2)&~1,o={dw,dh,gap,big,night,seed:3},old=same?this.L:null;
    if(big){const b=Math.max(2,Math.round(dh*.045)),M=Math.round(dh*.15)+b,sp=Math.round(dh*.16)+b,W=M*2+w*2+sp,Y2=M+h+b+Math.round(dh*.13)+1,H=Y2+16+1+Math.round(dh*.12),e=Math.max(3,Math.round(dh*.08)),pin=Math.max(3,Math.round(dh*.11));this.pin=pin;
      this.L=[new Leaf(M,M,w,h,o),new Leaf(M+w+sp,M,w,h,o)];let x=M;for(const q of[32,32,44]){this.L.push(new Leaf(x,Y2,q,16,{night,seed:x}));x+=q+5}
      const [c]=housing(W,H,e,[[M,M,w,h,b],[M+w+sp,M,w,h,b],...this.L.slice(2).map(l=>[l.x,l.y,l.w,l.h,1])],night);this.base=c;const g=c.getContext('2d');if(x+36+M<=W+4)text(g,'第七站',W-M,Y2+2,night>.5?'#7a3a30':'#a34a3c',12,'right');this.w=W+e;this.h=H+e}
    else{this.L=[new Leaf(1,1,w,h,o),new Leaf(w+5,1,w,h,o)];this.w=w*2+8;this.h=h+4;this.pin=3;const [c,g]=mk(this.w,this.h);g.fillStyle='rgba(6,8,9,.55)';for(const l of this.L){g.fillRect(l.x-1,l.y+1,l.w+2,l.h);g.fillRect(l.x+1,l.y+l.h,l.w,2)}this.base=c}
    if(old)this.L.forEach((l,i)=>{if(old[i]?.v!=null)l.set(old[i].v)});this.c.width=this.w;this.c.height=this.h;this.g.imageSmoothingEnabled=false;this.draw()}
  // 把钟拨到这个时刻。run 为真时先哗啦啦翻几张再停
  time(D,run){const H=D.getHours(),M=D.getMinutes(),V=[two(H),two(M),D.getMonth()+1+'月',D.getDate()+'日','星期'+WEEK[D.getDay()]],back=(n,m,k)=>Array.from({length:k},(_,i)=>two((n-k+i+m)%m));let ch=0;
    this.L.forEach((l,i)=>{if(l.set(V[i],run&&i<2?back(i?M:H,i?60:24,i?7:4):null,run?0:i===1?0:i?.10+i*.05:.07))ch++});if(ch&&!this.busy)this.draw();return ch}
  get busy(){return!!this.L?.some(l=>l.busy)}
  // 返回这一帧拍到底的张数
  step(dt){if(!this.busy)return 0;let k=0;for(const l of this.L)k+=l.step(dt);this.draw();return k}
  draw(){const g=this.g;g.clearRect(0,0,this.w,this.h);g.drawImage(this.base,0,0);for(const l of this.L)l.draw(g);
    // 两侧的轴销
    const p=this.pin;for(const l of this.L.slice(0,2)){const y=l.y+(l.h>>1);for(const x of this.big?[l.x-1,l.x+l.w-p+2]:[l.x,l.x+l.w-2]){const W=this.big?p-1:2,H=this.big?p+1:4,Y=y-(H>>1);g.fillStyle='#0a0c0d';g.fillRect(x,Y-1,W,H+2);g.fillStyle=this.night>.5?'#7d8583':'#a9b0ab';g.fillRect(x,Y,W,H);g.fillStyle=this.night>.5?'#aab2ae':'#dfe4dc';g.fillRect(x,Y,W,1);g.fillStyle='#4b5250';g.fillRect(x,Y+H-1,W,1)}}}
}

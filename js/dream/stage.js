// 梦的舞台：几层预先画好的景，随镜头各走各的；水面、灯火、烟、鸟和人，都是当场画上去的。
// 用控制室的同一块画布和同一只镜头，只是换了一套东西来画
import {glow,mk,rgba,rng} from '../scene/fx.js';
import {B4} from '../scene/shade.js';
import {PC} from '../scene/room.js';
export const HZ=292,FOOT=474,WIDE=1150; // 地平线、人脚下、景最宽能铺多少格
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
export {cl,lerp,TAU,glow,mk,rgba,rng};
const V='?v=2',got=new Map();
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));i.onerror=()=>no(Error('读不到 '+src));i.src=src});
// 一个梦要用的图：自己的一套，外加零碎里挑几样
export function load(id,bits=[]){const k=id;if(got.has(k))return got.get(k);const one=async(id,only)=>{const r=await fetch(`assets/dream/${id}.json${V}`);if(!r.ok)throw Error('dream '+r.status);const j=await r.json(),L=j.layers;for(const n in L)if(only&&!only.includes(n))delete L[n];await Promise.all(Object.keys(L).map(async n=>{L[n].im=await img(`assets/dream/${id}-${n}.webp${V}`)}));if(!only)Object.defineProperty(L,'$',{value:j});return L};
  const p=Promise.all([one(id),bits.length?one('bits',bits):{}]).then(([a,b])=>Object.defineProperty({...a,...b},'$',{value:a.$}));got.set(k,p);p.catch(()=>got.delete(k));while(got.size>2)got.delete(got.keys().next().value);return p}
export const drop=id=>{for(const k of[...got.keys()])if(k!==id)got.delete(k)};
export class Stage{
  constructor(S){this.S=S;this.t=0;this.dt=0;this.L={};this.C=null;this.bob=0;this.R=rng(9);this.lift=this.liftT=0}
  set(C,L,cast){this.lift=this.liftT=C.door?0:Math.min(150,Math.max(0,500-this.S.H));this.C=C;this.L=L;this.cast=cast;this.t=0;this.bob=0;this.m={};this.R=rng(C.no*97+5);this.smk=[];cast?.enter(C,this);C.init?.(this)}
  get g(){return this.S.ctx}get W(){return this.S.V}get H(){return this.S.H}get top(){return this.S.top}get cam(){return this.S.cam}
  // 镜头最多走多远：前景那一层的边不能露出来
  // 有的画只画了那么宽（half 是画的半宽），屏幕再宽就在两边落幕
  get wide(){return Math.min(WIDE,(this.C?.half||1e3)*2-60)}
  max(){return cl((this.C?.half||844)-Math.min(this.S.V,this.wide)/2,0,this.C?.max||430)}
  // —— 每帧 ——
  frame(dt){const S=this.S,g=S.ctx;dt=Math.min(dt,.1);this.dt=dt;this.t+=dt;const d=S.camT-S.cam;if(S.drag)S.cam=S.camT;else{S.cam+=d*(1-Math.exp(-dt*(S.glide?3:7)));if(Math.abs(d)<.04)S.cam=S.camT}
    if(!S.glide){const mv=S.drag||Math.abs(S.camT-S.cam)>.04;S.fk=cl(S.fk+(mv?dt/.1:-dt/.3),0,1)}else S.fk=1;S.grain(S.fk>0?S.finest():1);S.home(1);const m=this.max();S.camMax=m;S.cam=cl(S.cam,-m,m);S.camT=cl(S.camT,-m,m);
    // 抬头低头：画面矮的时候，先从天上慢慢看下来；拖动时也能自己抬头
    this.lift+=(this.liftT-this.lift)*(1-Math.exp(-dt*(S.drag?18:1.1)));const base=Math.max(0,500-S.H);S.top=Math.round(base-cl(this.lift,0,base));
    g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=this.C.bg||'#070b0e';g.fillRect(0,0,S.V+1,S.H);this.C.draw(this);S.home(1);g.globalAlpha=1;g.globalCompositeOperation='source-over';if(S.V>this.wide)this.wings((S.V-this.wide)/2)}
  // 屏幕太宽，画没有那么宽：两边落幕
  wings(n){const {S,g}=this,V=S.V,H=S.H,c='#04070a',w=Math.ceil(n);g.fillStyle=c;g.fillRect(0,0,w,H);g.fillRect(V-w,0,w+1,H);[12,8,4].forEach((k,i)=>{const p=(this.wp??={})[k]??=(()=>{const [q,x]=mk(4,4);x.fillStyle=c;for(let j=0;j<16;j++)if(B4[j]*16<k)x.fillRect(j&3,j>>2,1,1);return g.createPattern(q,'repeat')})();g.fillStyle=p;g.fillRect(w+i*7,0,7,H);g.fillRect(V-w-(i+1)*7,0,7,H)})}
  // —— 坐标：x 以画面正中为零，p 是远近（人站的地方是 1），y 是绝对高度 ——
  // flat：整个梦只有一个镜头、一个灭点，平移就是在一张宽画上挪窗子，各层不再各走各的
  X(x,p){return this.S.at((this.C.flat?1:p)*PC)+Math.round(x)}
  M(x,p){return this.S.at((this.C.flat?1:p)*PC)+this.S.rq(x)}
  Y(y){return this.S.rq(y-this.S.top)}
  // —— 图层 ——
  lay(n,{dy=0,a=1,dx=0}={}){const l=this.L[n];if(!l)return;const g=this.g;if(a<1)g.globalAlpha=a;g.drawImage(l.im,this.M(l.x+dx,l.p),Math.round(l.y+dy-this.top));if(a<1)g.globalAlpha=1}
  // 地面、水面：一行一个远近
  rows(n,{dx=0,a=1,y0=0,y1=999}={}){const l=this.L[n];if(!l)return;const g=this.g,S=this.S,top=this.top,w=l.im.width,h=l.im.height;if(a<1)g.globalAlpha=a;for(let j=0;j<h;j++){const Y=l.y+j,y=Y-top;if(y<0||y>=S.H||Y<y0||Y>y1)continue;const p=(Y-HZ)/(FOOT-HZ);if(!l.wrap){g.drawImage(l.im,0,j,w,1,this.X(l.x,p),y,w,1);continue}
      const W=l.wrap;let x=this.M(((l.x+dx*p+W/2)%W+W)%W-W/2,p);while(x>0)x-=W;for(;x<S.V+1;x+=W)g.drawImage(l.im,0,j,w,1,x,y,w,1)}if(a<1)g.globalAlpha=1}
  // 动作图里的一格，以锚点为准
  spr(n,i,x,y,p,{flip=0,a=1,k=1}={}){const l=this.L[n];if(!l)return;const g=this.g,w=l.w,h=l.h,ax=l.ax??w/2,ay=l.ay??h/2,X=this.M(x,p),Y=this.Y(y);if(X<-w*k-4||X>this.W+w*k+4)return;i=((i|0)%l.n+l.n)%l.n;if(a<1)g.globalAlpha=a;const c=l.c||l.n,sx=i%c*w,sy=(i/c|0)*h;if(flip){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(l.im,sx,sy,w,h,-ax*k,Y-ay*k,w*k,h*k);g.restore()}else g.drawImage(l.im,sx,sy,w,h,X-ax*k,Y-ay*k,w*k,h*k);if(a<1)g.globalAlpha=1}
  dot(c,x,y,p,w=1,h=1){this.g.fillStyle=c;this.g.fillRect(this.M(x,p),this.Y(y),w,h)}
  glow(x,y,p,r,c,a=.5,pow=1.6,ry=r){const g=this.g,X=this.M(x,p);if(X<-r||X>this.W+r)return;g.globalCompositeOperation='lighter';g.globalAlpha=cl(Math.round(a*12)/12,0,1);g.drawImage(glow(r,c,pow,.6,ry),X-r,Math.round(y-this.top)-ry);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  // 直线，一格一格点
  line(c,x0,y0,x1,y1,p,w=1){const g=this.g,X=this.M(0,p);g.fillStyle=c;const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)g.fillRect(X+Math.round(lerp(x0,x1,i/n)),Math.round(lerp(y0,y1,i/n)-this.top),w,w)}
  // 光束：给几个角，叠三层
  beam(x,y,p,ang,wid,len,c,a){const S=this.S,X=this.M(x,p),Y=y-this.top,[r,g_,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));S.beam(this.g,g=>{for(const [k,q]of[[1,.4],[.66,.5],[.34,.7]]){g.fillStyle=`rgba(${r},${g_},${b},${(a*q).toFixed(3)})`;const A=ang-wid*k,B=ang+wid*k;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.sin(A)*len,Y-Math.cos(A)*len);g.lineTo(X+Math.sin(B)*len,Y-Math.cos(B)*len);g.fill()}});this.g.globalCompositeOperation='source-over'}
  // 任意四边形的光：窗子投进来的光柱
  shaft(P,p,c,a){const S=this.S,X=this.M(0,p),t=this.top,[r,g_,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));S.beam(this.g,g=>{g.fillStyle=`rgba(${r},${g_},${b},${a.toFixed(3)})`;g.beginPath();P.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](X+x,y-t));g.fill()});this.g.globalCompositeOperation='source-over'}
  // 水里的倒影：把 y0 以上已经画好的翻下来，越近晃得越厉害
  mirror(y0,y1,{a=.62,tint='#0b161b',amp=1,k=1,sp=1,far=1}={}){const {S,g,top,t}=this,q=S.q,Vw=S.V,y=Math.max(0,Math.round(y0-top)),h=Math.min(S.H,Math.round(y1-top))-y;if(h<=0)return;const src=Math.min(y,Math.ceil(h*k)+2);S.home(1);const w=(Vw+1)*q;if(!this.mc||this.mc[0].width!==w||this.mc[0].height<src*q)this.mc=mk(w,Math.max(src*q,this.mc?.[0].width===w?this.mc[0].height:0));const [c,m]=this.mc;m.globalCompositeOperation='copy';m.drawImage(S.cv,0,(y-src)*q,Vw*q,src*q,0,0,Vw*q,src*q);m.globalCompositeOperation='source-over';
    g.fillStyle=tint;g.fillRect(0,y,Vw+1,h);for(let j=0;j<h;j++){const s=src-1-Math.floor(j*k);if(s<0)break;const u=(j+y+top-HZ)/(FOOT-HZ),e=(.25+u*2.2)*amp,dx=Math.round(Math.sin(t*1.9*sp+j*.71)*e+Math.sin(t*1.1*sp+j*.27+1)*e*.7);g.globalAlpha=a*(1-.35*j/h)*(far<1?lerp(far,1,Math.min(1,j/24)):1)*Math.min(1,(s+1)/44);g.drawImage(c,0,s*q,Vw*q,q,dx,y+j,Vw,1)}g.globalAlpha=1}
  // 图层里最亮的那些点：灯泡、窗子、烛火。闪烁时只挑这些地方
  bright(n,test,max=90){const l=this.L[n];if(!l)return[];const k='b'+n+max;if(l[k])return l[k];const w=l.im.width,h=l.im.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(l.im,0,0);const d=g.getImageData(0,0,w,h).data,A=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;if(d[i+3]&&test(d[i],d[i+1],d[i+2],x+l.x,y+l.y))A.push([x+l.x,y+l.y])}const R=rng(3+A.length);for(let i=A.length-1;i>0;i--){const j=R()*(i+1)|0;[A[i],A[j]]=[A[j],A[i]]}return l[k]=A.slice(0,max).map((q,i)=>[...q,i*2.399])}
  // 灯火轻轻跳。A 是上面挑出来的点
  flick(A,p,r,c,a=.4,sp=1){for(const [x,y,f]of A){const X=this.M(x,p);if(X<-r||X>this.W+r)continue;const v=.72+.18*Math.sin(this.t*7.1*sp+f*5)+.10*Math.sin(this.t*12.7*sp+f*9);this.glow(x,y,p,r,c,a*v)}}
  // 一点一点亮灭的灯泡
  twinkle(A,p,c,n=.12){const g=this.g;g.fillStyle=c;for(const [x,y,f]of A){const v=Math.sin(this.t*1.7+f*7)*Math.sin(this.t*.73+f*3);if(v<1-n*2)continue;const X=this.X(x,p);if(X<0||X>this.W)continue;g.fillRect(X,y-this.top,1,1);g.globalAlpha=.4;g.fillRect(X-1,y-this.top,3,1);g.fillRect(X,y-1-this.top,1,3);g.globalAlpha=1}}
  // 烟、雾气：一团团网点，边升边散
  puff(r,c){const k='p'+r+c;this.pf??={};if(this.pf[k])return this.pf[k];const [cv,g]=mk(r*2+1,r*2+1);g.fillStyle=c;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y)/(r+.4);if(d<1&&(1-d)*1.5>B4[((y+64)&3)*4+((x+64)&3)])g.fillRect(x+r,y+r,1,1)}return this.pf[k]=cv}
  smoke(id,x,y,p,{c='#5a625c',every=.3,up=7,wind=3,r=1.5,grow=2.2,life=7,a=.5,w=1}={}){const A=this.smk[id]??=[];A.n=(A.n||0)-this.dt;if(A.n<0){A.n+=every*(A.length?1:0)+(A.n<-every?every:0);A.push({x:(this.R()-.5)*w,y:0,t:0,s:this.R()});if(!A.warm){A.warm=1;for(let i=1;i<life/every;i++)A.push({x:(this.R()-.5)*w,y:0,t:i*every,s:this.R()})}}
    const g=this.g,X=this.M(x,p),Y=this.Y(y);for(const q of A)q.t+=this.dt;while(A.length&&A.some(q=>q.t>life))A.splice(A.findIndex(q=>q.t>life),1);if(X<-90||X>this.W+90)return;for(const q of A){const u=q.t/life,R=Math.round(r+grow*Math.sqrt(q.t)*1.4),k=Math.round(a*(1-u)*Math.min(1,u*8)*8)/8;if(k<=0)continue;g.globalAlpha=k;g.drawImage(this.puff(Math.max(1,R),c),Math.round(X+q.x+wind*q.t*(.7+.6*q.s)+Math.sin(q.t*1.1+q.s*9)*1.5)-R,Math.round(Y-up*q.t*(.85+.3*q.s))-R)}g.globalAlpha=1}
  // 远处的鸟：几格，扇翅膀
  bird(x,y,p,f,s=1,c='#12181a'){const g=this.g,X=Math.round(this.M(x,p)),Y=Math.round(y-this.top),k=Math.sin(f);if(X<-8||X>this.W+8)return;g.fillStyle=c;const d=k>.4?-1:k<-.4?1:0;g.fillRect(X,Y,1,1);for(let i=1;i<=1+s;i++){g.fillRect(X-i,Y+(i>s?d*2:d),1,1);g.fillRect(X+i,Y+(i>s?d*2:d),1,1)}}
  flock(id,{n=9,p=.06,y=150,v=9,s=1,c,sp=8,dir=1,gap=9,span=520}={}){const A=this.m[id]??=Array.from({length:n},(_,i)=>({x:-(Math.ceil(i/2))*gap*(.8+this.R()*.4),y:(i&1?1:-1)*Math.ceil(i/2)*gap*.42+this.R()*3,f:this.R()*6}));const u=((this.t*v+(this.m[id+'o']??=this.R()*span))%(span*1.6))-span*.8;A.forEach(b=>this.bird(dir*(u+b.x),y+b.y+Math.sin(this.t*.5+b.f)*3,p,this.t*sp+b.f,s,c))}
  // 站着的人群：远看只是几格。k 0 戴礼帽的 1 裙子和阳伞 2 裙子 3 光头
  man(x,y,p,k,s,c,f=0){const X=Math.round(this.M(x,p)),Y=Math.round(y-this.top),g=this.g;if(X<-6||X>this.W+6)return;const [a,b,h]=c,q=(C,i,j,w,e)=>{g.fillStyle=C;g.fillRect(X+i,Y+j,w,e)};if(s<2){q(a,0,-3,1,3);q(h,0,-4,1,1);return}
    const w=s>2?3:2,H=s>2?6:4,l=Math.sin(f)>0;q(a,0,-H,w,H-(k===1||k===2?0:2));if(k===1||k===2)q(b,-1,-Math.ceil(H/2),w+2,Math.ceil(H/2));else{q(a,l?0:1,-2,1,2);q(a,w-1,-2,1,l?1:2)}q(h,(w-2)>>1,-H-2,2,2);if(k===0){q('#101416',(w-2)>>1,-H-4,2,2);q('#101416',((w-2)>>1)-1,-H-2,4,1)}if(k===1){q(b,-2,-H-5,w+4,1);q(b,-1,-H-6,w+2,1);q(a,w,-H-4,1,3)}}
  folk(){this.cast?.draw(this)}
  // 飘着的小点：灰尘、花粉、萤火
  dust(id,{n=60,c='#e8d8a8',a=.5,y0=120,y1=470,vx=2,vy=-1,p=.8,sz=1,sway=4,span=900,tw=1,pv=.6}={}){const A=this.m[id]??=Array.from({length:n},()=>[this.R()*span,this.R(),this.R()*6.3,this.R()]);const g=this.g,h=y1-y0;g.fillStyle=c;for(const q of A){const k=.6+.8*q[3],x=(((q[0]+this.t*vx*k)%span)+span)%span-span/2,y=y0+((((q[1]*h+this.t*vy*k)%h)+h)%h),al=a*(tw?(.35+.65*Math.max(0,Math.sin(this.t*(.6+q[3])+q[2]))):1)*Math.min(1,(y-y0)/18,(y1-y)/18);if(al<.06)continue;const X=this.M(x+Math.sin(this.t*.6+q[2])*sway,p*(1-pv/2+pv*q[3]));if(X<0||X>this.W)continue;g.globalAlpha=Math.round(al*8)/8;g.fillRect(X,this.Y(y),sz>1&&q[3]>.7?sz:1,sz>1&&q[3]>.7?sz:1)}g.globalAlpha=1}
  // 四边压暗，像眼睛的边
  edge(){const {W,H}=this;if(!this.vg||this.vg.width!==W||this.vg.height!==H){const [c,g]=mk(W,H),im=g.createImageData(W,H),d=new Uint32Array(im.data.buffer);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=Math.abs(x/W-.5)*2,v=Math.abs(y/H-.5)*2;let k=(Math.pow(u,3.2)*.46+Math.pow(v,3)*.34)*16;const f=Math.floor(k),q=(f+((k-f)>B4[(y&3)*4+(x&3)]?1:0))/16;if(q>0)d[y*W+x]=(Math.round(Math.min(.8,q)*255)<<24)|0x0a0706}g.putImageData(im,0,0);this.vg=c}this.S.home(1);this.g.drawImage(this.vg,0,0)}
}

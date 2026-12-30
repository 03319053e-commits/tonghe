// 场景引擎：分层合成、视差、昼夜与天气、仪器上的实时画面
import {M} from './materials.js';
import {makeEnv} from './env.js';
import {shadeExterior,shadeInterior,shadeSprite,shadeSky,interiorCtx,pick,extRamp,pack,B4,skyRow} from './shade.js';
import {Clouds,FogBank,Aurora,Precip,Steam,Dish,glow,mk,rgba,rng} from './fx.js';
import {Devices} from './devices.js';
import {Life} from './life.js';
import {Pulse} from './pulse.js';
import {Rays} from './rays.js';
import {Folk,PC,PW,SET} from './folk.js';
import {setExterior} from './shade.js';
import {ORDER,LP,DISH} from '../view/base.js';import {ANT} from '../view/mega.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
import {YH,HE,CT,TOP,BOT,BASE,KG,WW,BAYS,PANES,LAMPS as LX,LPAR,LY} from './room.js';
export {YH,HE,TOP,BOT,BASE,KG};export const RH=640;
const DT=Math.round((YH-TOP)*(1-KG)),DB=Math.round((BOT-YH)*(1-KG)); // 窗框比墙面缩进去多少
const css=u=>`rgb(${u&255},${u>>8&255},${u>>16&255})`;

const PIC=[-680,232,44,32]; // 照片挂在哪儿（墙上的坐标、宽、高）
export class Scene{
  constructor(canvas){this.cv=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.cam=0;this.camT=0;this.vel=0;this.time=0;this.power=1;this.lampI=1;this.level=0;this.playing=false;this.hover=null;this.quality=1;
    this.want={elev:-20,cloud:.8,vis:18,precip:.2,moon:0};this.cur={...this.want};this.wx={wind:3,n:260,kind:'snow',aurora:0};this.live={};this.dirty=[];this.R=rng(77);this.q=1;this.tf=0;this.fk=0;this.qk=1;this.glide=false}
  init(data){this.L=data.layers;this.A=data.anchors;for(const k in this.L){const l=this.L[k];const [c,g]=mk(l.w,l.h);l.c=c;l.g=g;l.im=g.createImageData(l.w,l.h);l.u=new Uint32Array(l.im.data.buffer)}
    this.ext=[...ORDER];this.int=Object.keys(this.L).filter(k=>!this.ext.includes(k));this.shut=1;this.shutTo=1;this.S=null;this.nx=null;this.air={};this.life=new Life(this);this.pulse=new Pulse(this);this.rays=new Rays(this);this.veil=0;
    this.sky=mk(16,262);this.clouds=new Clouds();this.fog=new FogBank();this.aur=new Aurora();this.pre=new Precip();this.dish=new Dish(DISH.r);this.dishA=.6;
    this.steam=new Steam([]);
    this.stars=[];const R=rng(5);for(let i=0;i<230;i++)this.stars.push([R()*1000,50+Math.pow(R(),1.3)*200,R(),R()*6.28]);
    this.folk=new Folk(this);for(const k of['ops','pt','wk','kitty'])this[k]=this.folk[k];this.flock=null;this.truck=null;this.nextTruck=14;this.nextFlock=9;
    this.dev=new Devices(this);this.shadeAll()}
  // —— 尺寸 ——
  resize(cssW,cssH,dpr,bar=0,shot=null){const dw=Math.round(cssW*dpr),dh=Math.round(cssH*dpr);let s=Math.max(Math.round(Math.sqrt(dw*dh/430000)),Math.ceil(dh/RH),Math.ceil(dw/1040),1);if(dw/s<250)s=Math.max(1,Math.floor(dw/250));if(dh/s>RH)s=Math.ceil(dh/RH);this.s0=s;if(shot?.s)s=shot.s;const pd=shot?.pad||0; // 四边多画 pad 格，留给防烧屏的挪动
    this.s=s;this.V=Math.ceil(dw/s)+pd*2;this.H=Math.min(RH,Math.ceil(dh/s)+pd*2);this.pd=pd;this.cv.style.width=this.V*s/dpr+'px';this.cv.style.height=this.H*s/dpr+'px';this.px=s/dpr;this.shift(this.sf||[0,0]);
    this.top=this.H>=560?0:Math.max(0,Math.min(Math.max(466,444+Math.round(bar/this.px))-this.H,106)); // 工具栏上沿以上，至少看得到人的身子
    if(this.H<360)this.top=466-this.H;if(cssH<480)this.top=446-this.H+Math.round(bar/this.px);if(shot?.top)this.top=Math.round(cl(shot.top(this.H,this.V),0,Math.max(0,540-this.H)));this.boardDy=shot?.s?0:Math.max(0,this.top-26); // 画面较矮时翻牌屏往下挪，保证看得全
    
    this.q=0;this.grain(this.glide||this.fk>0?this.finest():1);this.floKey='';this.vig=null;this.camMax=Math.max(40,PC*(WW-this.V)/2-4);this.cam=cl(this.cam,-this.camMax,this.camMax);this.camT=cl(this.camT,-this.camMax,this.camMax);this.shadeSkyNow()}
  // 平移时一格分成几份：尽量细到一个屏幕点；屏幕本来就粗，就再细一倍，交给浏览器抹匀。qk 是机器跟不上时的折扣
  finest(){const {s,V,H}=this,m=Math.sqrt((this.touch?1.9e6:4.2e6)*this.qk/(V*H));return m<s?Math.max(1,Math.floor(m)):m*1.18>=s*2?s*2:s}
  grain(q){if(q===this.q)return;this.q=q;const c=this.cv;c.width=this.V*q;c.height=this.H*q;c.style.imageRendering=q>this.s?'auto':'';this.ctx.imageSmoothingEnabled=false;[this.tmp,this.tg]=mk(this.V*q,Math.max(1,this.H-(BASE-this.top))*q);this.home(1)}
  shift(p){this.sf=p;const c=this.cv.style,d=this.pd||0;c.left=(p[0]*(d?1:0)-d)*this.px+'px';c.top=(p[1]*(d?1:0)-d)*this.px+'px'}
  // —— 坐标 ——
  // 每层有自己的视差 p。整格走坐标，不满一格的零头走画布平移，所以同一层里的东西永远对得齐
  sub(E){const I=Math.round(E);return I+(this.fk?Math.round((E-I)*this.fk*this.q)/this.q:0)}
  at(p){const E=this.V/2-this.camW*p,I=Math.round(E),t=this.fk?Math.round((E-I)*this.fk*this.q):0;if(t!==this.tf){this.tf=t;this.ctx.setTransform(this.q,0,0,this.q,t,0)}return I}
  home(f){if(f||this.tf){this.tf=0;this.ctx.setTransform(this.q,0,0,this.q,0,0)}}
  rq(v){return this.q>1?Math.round(v*this.q)/this.q:Math.round(v)}
  sx(X,p){return this.at(p)+Math.round(X)} // 固定的东西
  mx(X,p){return this.at(p)+this.rq(X)} // 会动的东西
  camX(X,p){return this.V/2-this.camW*p+X} // 大致在画面哪里，不动画布
  get camW(){return this.cam/PC}
  // —— 着色 ——
  shadeSkyNow(){if(!this.env)return;const w=this.V||640;if(this.sky[0].width!==w||this.sky[0].height!==330)this.sky=mk(w,330);const g=this.sky[1],im=g.createImageData(w,330);shadeSky(w,330,40,this.env,new Uint32Array(im.data.buffer));g.putImageData(im,0,0)}
  shadeOne(k){const l=this.L[k];if(!l)return;if(this.ext.includes(k))shadeExterior(l,this.env,l.u,{litFrac:this.litFrac??.8,sg:this.S?.sg??0,st:this.S?.st??0});else if(l.pal)shadeSprite(l,this.env,l.u,this.ic);else{shadeInterior(l,this.env,l.u,this.lampI,this.ic);if(k==='frame')this.sills(l)}l.g.putImageData(l.im,0,0)}
  // 窗台积雪随雪深增减：frame 层里的白色像素就是雪
  sills(l){if(!l.hh){const {w,h,m}=l,q=l.hh=new Uint8Array(w*h);for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]===M.WHITEP)q[i]=y<h-1&&q[i+w]?q[i+w]+1:1}}const k=(this.S?.sg??0)*.5;if(k>=6)return;for(let i=0;i<l.hh.length;i++)if(l.hh[i]>k)l.u[i]=0}
  shadeAll(only){this.env=makeEnv(this.cur,this.air);this.ic=interiorCtx(this.env,this.lampI);this.shadeSkyNow();this.clouds.shade(this.env);this.fog.shade(this.env);for(const k of only||[...this.ext,...this.int])this.shadeOne(k);this.derive();this.dirty=[]}
  derive(){const e=this.env,L4=this.L.mid4||LP.mid4;this.dw=extRamp(e,L4,ANT.y,M.WHITE);this.ds=extRamp(e,L4,ANT.y,M.STEEL);this.n5=m=>extRamp(e,this.L.near5||LP.near5,336,m);this.life.relight();this.pulse.relight();
    const P=(m,s,a,b)=>css(pick(this.ic,m,s,a,b));this.P=P;this.floKey='';this.cSh=null;this.cReveal=[];for(let i=0;i<16;i++)this.cReveal.push(css(pick(this.ic,M.WALLC,9,cl(5+i*.7,0,15)|0,cl(7-i*.3,0,15)|0)));this.vig=null;this.dev&&this.dev.relight()}
  setEnv(o,instant){Object.assign(this.want,o);if(instant){this.cur={...this.want};this.shadeAll()}}
  // 光照向目标过渡：每步重算一部分图层，避免卡顿
  stepEnv(dt){const c=this.cur,w=this.want;let far=Math.abs(c.elev-w.elev)/6+Math.abs(c.cloud-w.cloud)*2+Math.abs(Math.log(c.vis/w.vis))+Math.abs(c.precip-w.precip)*2+Math.abs(c.moon-w.moon);
    if(this.dirty.length){const t0=performance.now();while(this.dirty.length&&performance.now()-t0<7)this.shadeOne(this.dirty.shift());if(!this.dirty.length)this.derive();return}
    if(far<.004&&!this.relamp)return;this.relamp=false;const k=far<.05?1:cl(.10+.05/far,.10,.5);c.elev=lerp(c.elev,w.elev,k);c.cloud=lerp(c.cloud,w.cloud,k);c.vis=Math.exp(lerp(Math.log(c.vis),Math.log(w.vis),k));c.precip=lerp(c.precip,w.precip,k);c.moon=lerp(c.moon,w.moon,k);
    this.env=makeEnv(c,this.air);this.ic=interiorCtx(this.env,this.lampI);this.shadeSkyNow();this.clouds.shade(this.env);this.fog.shade(this.env);this.dirty=[...this.ext,...this.int]}
  setLamp(v){this.lampI=v;this.ic=interiorCtx(this.env,v);for(const k of ['wall','cons','frame','lamp','board'])this.shadeOne(k);this.derive();this.dirty=this.int.filter(k=>!['wall','cons','frame','lamp','board'].includes(k))}
  // —— 换景：放下卷帘，在后面换好，再升起来 ——
  // v 来自 view/gen.js；S 是景观说明；pal 是这个季节的配色；air 是当地空气
  setView(v,S,pal,air){const N={};for(const k of this.ext){const l=v.layers[k],[c,g]=mk(l.w,l.h);l.c=c;l.g=g;l.im=g.createImageData(l.w,l.h);l.u=new Uint32Array(l.im.data.buffer);N[k]=l}this.nx={N,S,pal,air,life:v.life};this.wait=0;if(this.shutTo!==1)this.shutter(1)}
  shutter(to){if(this.shutTo===to)return;this.shutTo=to;if(this.power>.5&&Math.abs(this.shut-to)>.05)this.onShut?.(to)}
  // 换一套衣服：图集先备着，卷帘放到底再换。L 是新的图集，T 是冷热档
  dress(L,T){this.nd={L,T};if(this.shutTo!==1){this.shutter(1);this.own=1}}
  redress(){const n=this.nd;this.nd=null;for(const k in n.L){const l=n.L[k],[c,g]=mk(l.w,l.h);l.c=c;l.g=g;l.im=g.createImageData(l.w,l.h);l.u=new Uint32Array(l.im.data.buffer);this.L[k]=this.folk.L[k.slice(2)]=l;this.shadeOne(k)}this.wearing=n.T;if(this.own){this.own=0;this.fresh=1}}
  // 半路上添几张图：气密门跟前的老秦
  join(L){for(const k in L){const l=L[k],[c,g]=mk(l.w,l.h);l.c=c;l.g=g;l.im=g.createImageData(l.w,l.h);l.u=new Uint32Array(l.im.data.buffer);this.L[k]=this.folk.L[k.slice(2)]=l;if(!this.int.includes(k))this.int.push(k);this.shadeOne(k)}}
  // 只有积雪、干湿、配色变了，不用重画
  tint(S,pal,air){this.S=S;setExterior(pal);this.air=air;this.env=makeEnv(this.cur,air);this.shadeSkyNow();this.clouds.shade(this.env);this.fog.shade(this.env);this.dirty=[...new Set([...this.dirty,...this.ext,'frame'])]}
  swap(){const n=this.nx;this.nx=null;for(const k in n.N)this.L[k]=n.N[k];
    // 灯和烟囱口底下得真有东西，才亮、才冒
    const on=(X,Y,p,h=7)=>{const k=ORDER.find(k=>Math.abs(LP[k].p-p)<.003),l=n.N[k];if(!l)return true;const x0=Math.round(X+l.ox),y0=Math.round(Y-l.y0);for(let y=y0;y<=y0+h;y++)for(let x=x0-3;x<=x0+3;x++)if(x>=0&&y>=0&&x<l.w&&y<l.h&&l.m[y*l.w+x])return true;return y0<4};n.life.beacons=n.life.beacons?.map(L=>L.filter(q=>on(...q)));n.life.steam=n.life.steam?.filter(([x,y,p])=>on(x,y,p,12));
this.lifeD=n.life;this.life.set(n.life,n.S);for(const k of['far1','far2','mid3','mid4'])this.pulse.scan(k);
    this.steam=new Steam((n.life.steam||[]).map(([x,y,p,w])=>w>=14?{x,y,p,w:w*.8,every:.55,life:11,r:p<.08?8:7,grow:p<.08?20:18,up:6.4,dx:1,amp:.78}:p>=.19?{x,y,p,w,every:.8,life:3.6,r:1,grow:7,up:7,dx:1,amp:.7}:{x,y,p,w:Math.min(3,w),every:.75,life:8,r:2,grow:w>=10?16:11,up:5,dx:3,amp:.6}));this.tint(n.S,n.pal,n.air);this.fresh=1}
  // —— 主循环 ——
  frame(dt){dt=Math.min(dt,.1);this.time+=dt;const t=this.time;
    // 镜头：弹簧跟随
    const d=this.camT-this.cam;if(this.drag){this.cam=this.camT}else{this.cam+=d*(1-Math.exp(-dt*7));if(Math.abs(d)<.04)this.cam=this.camT}
    // 动起来才把格子分细；停稳后零头收回去，各层重新对齐到整格
    if(!this.glide){const mv=this.drag||Math.abs(this.camT-this.cam)>.04;this.fk=cl(this.fk+(mv?dt/.1:-dt/.3),0,1)}else this.fk=1;this.grain(this.fk>0?this.finest():1);this.home(1);
    this.cam=cl(this.cam,-this.camMax,this.camMax);if(this.nx&&this.shut>=1)this.swap();if(this.nd&&this.shut>=1)this.redress();this.stepEnv(dt);if(this.fresh&&!this.dirty.length&&!this.nx&&!this.nd&&!this.wait){this.fresh=0;this.shutter(0)}if(this.shut!==this.shutTo){const q=this.shutTo?dt/.95:-dt/1.7;this.shut=this.still?this.shutTo:cl(this.shut+q,0,1)}this.pulse.step(dt);this.folk.act(dt);this.door?.step(dt);
    const {ctx,V,H,top,env}=this,cw=this.camW;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(this.shut<1)this.outside(ctx,dt,t);this.windowWall(ctx,t,dt);this.floorAndCeiling(ctx);this.rays.step(t);this.rays.lay(ctx,1);this.banners(ctx,.62);this.folk.patrol(ctx,1);this.near(ctx,t,dt);
    this.home();if(this.veil>0)this.dissolve(ctx,this.veil)}
  // 藏红的旗不给光柱冲成粉色：按原样再盖一层，底边是尖的，逐行收窄
  banners(ctx,a){if(!this.rays.any)return;const W=this.L.wall,B=this.A.bays,y0=TOP+34,h=142,top=this.top;this.home();ctx.globalAlpha=a;for(const X of[B[0][1]+5,B[1][1]+5]){const x=this.sx(X,1),w=22,q=(i,y,n,k)=>ctx.drawImage(W.c,X+W.ox+i,y0+y-W.y0,n,k,x+i,y0+y-top,n,k);if(x<-w||x>this.V)continue;q(0,0,w,h+1);for(let k=1;k<8;k++)q(k,h+k,w-k*2,1)}ctx.globalAlpha=1}
  // 换镜头：按抖动点阵逐级盖黑
  dissolve(ctx,v){const n=Math.min(16,Math.ceil(v*16));this.dz??=[];let p=this.dz[n];if(!p){const [c,g]=mk(4,4);g.fillStyle='#030506';for(let i=0;i<16;i++)if(B4[i]*16<n)g.fillRect(i&3,i>>2,1,1);p=this.dz[n]=ctx.createPattern(c,'repeat')}ctx.fillStyle=p;ctx.fillRect(0,0,this.V,this.H)}
  // —— 窗外 ——
  outside(ctx,dt,t){const {V,H,top,env,A,L}=this,cw=this.camW,wx=this.wx;ctx.drawImage(this.sky[0],0,40-top);
    const clear=1-env.cloud;if(env.star*clear>.06){const s=env.star*clear;for(const q of this.stars){const x=this.rq(q[0]-cw*.01-(1000-V)/2),y=Math.round(q[1]-top);if(x<0||x>=V)continue;const a=s*(.35+.65*q[2])*(.75+.25*Math.sin(t*2.3+q[3]));if(a<.12)continue;ctx.fillStyle=`rgba(214,226,246,${(Math.round(a*6)/6).toFixed(2)})`;ctx.fillRect(x,y,1,1);if(q[2]>.96){ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}}}
    this.celestial(ctx,clear);this.aur.draw(ctx,V,top,cw,t,wx.aurora*env.night*cl(clear*1.7,0,1));
    const wind=wx.wind;this.fog.x+=dt*(1.2+wind*.5);
    const rq=v=>this.rq(v),fog=(y,p,k)=>{this.home();this.fog.draw(ctx,V,y,cw,p,k,rq)};this.clouds.draw(ctx,V,top,cw,dt,wind,rq);
    const LF=this.life,nt=this.S,boat=k=>LF.bt?.layer===k&&LF.boat(ctx,dt,t),put=k=>{const l=L[k];if(l)ctx.drawImage(l.c,this.sx(-l.ox,l.p),l.y0-top);if(LF.D.train?.layer===k)LF.train(ctx,dt);boat(k)},P=(L2)=>{this.home();this.pre.draw(ctx,V,top,cw,dt,t,{...wx,wind,env,rq},L2)},St=(a,b)=>this.steam.draw(ctx,(x,p)=>this.mx(x,p),top,wind,env,a,b,rq);
    this.steam.step(dt,wind);LF.step(dt);
    put('far1');this.pulse.city(ctx,'far1');this.beacons(ctx,t,0);St(0,.05);this.searchlights(ctx,t);fog(246-top,.05,.4);put('far2');this.pulse.city(ctx,'far2');this.beacons(ctx,t,1);St(.05,.08);LF.lamps(ctx,t);fog(262-top,.09,.7);
    if(nt&&nt.T>30&&env.night<.2&&env.cloud<.6){this.home();this.shimmer(ctx,t,cl((nt.T-30)/8,.3,1))}
    put('ridge');LF.cable(ctx,t);if(LF.D.mist&&(env.cloud>.5||env.haze>1))fog(270-top,.13,1.6);put('mid3');this.pulse.city(ctx,'mid3');St(.08,.19);this.beacons(ctx,t,2);fog(276-top,.18,1);LF.birds(ctx,dt,t);P([0]);
    // 转台天线
    this.antenna(ctx,dt,t);
    put('mid4');this.pulse.city(ctx,'mid4');St(.19,1);LF.herd(ctx,'mid4',t);P([1,2]);this.traffic(ctx,dt,t);put('near5');LF.herd(ctx,'near5',t);this.streetlamps(ctx,t);
    if((wind>7||wind<-7)&&(this.S?.sg>4||wx.kind==='snow'&&wx.n>300))this.drift(ctx,t,wind);P([3]);put('close6');LF.air(ctx,dt,t);P([4])}
  // 站里的天线：转台抛物面，或者海岸上那种转动的横杆；拉线塔顶上有一盏红灯
  antenna(ctx,dt,t){const cf=this.S?.cf,k=cf?.ant,top=this.top,p=LP.mid4.p;this.dishA+=dt*.42;if(k==='dish'){const dk=Math.floor(t*12);if(dk!==this.dk){this.dk=dk;this.dish.render(this.dishA,.30,this.dw,this.ds)}ctx.drawImage(this.dish.c,this.sx(cf.ax,p)-this.dish.n/2|0,ANT.y-top-this.dish.n/2|0)}
    else if(k==='bar'){const x=this.sx(cf.ax,p),y=270-top,w=Math.max(2,Math.round(Math.abs(Math.cos(this.dishA*2.2))*17)),f=Math.sin(this.dishA*2.2)>0;ctx.fillStyle=css(this.dw[f?11:7]);ctx.fillRect(x-w,y,w*2+1,4);ctx.fillStyle=css(this.dw[f?14:9]);ctx.fillRect(x-w,y,w*2+1,1);ctx.fillStyle=css(this.ds[4]);ctx.fillRect(x-1,y+4,3,4)}
    else if(k==='mast'){const a=Math.sin(((t*.5)%2.2)*2.86);if(a>.1&&((t*.5)%2.2)<1.1){const x=this.sx(cf.ax,p),y=192-top;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.round(a*4)/4;ctx.drawImage(glow(10,'#d8302a',1.7,.25+.4*this.env.night),x-10,y-10);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#d8402f';ctx.fillRect(x,y,1,2)}}}
  // 热浪：地平线附近逐行轻轻错动
  shimmer(ctx,t,k){const {V,top,q}=this,y0=268-top;for(let j=0;j<26;j++){const dx=Math.round(Math.sin(t*3.1+j*1.9)*1.3*k*Math.sin(Math.PI*j/26));if(dx)ctx.drawImage(this.cv,0,(y0+j)*q,V*q,q,dx,y0+j,V,1)}}
  // 方位和高度落在画面哪里：朝赤道那一侧的天空在窗外
  skyAt(alt,az){const south=(this.live.place?.lat??60)>=0;let d=az-(south?180:0);d=((d+540)%360)-180;if(!south)d=-d;return[this.V/2+d*4.6-this.camW*.01,YH-alt*(alt>8?4.4:5)-(alt>8?5:0)-this.top,Math.abs(d)<106]}
  sunAt(){const {env,live}=this,q=this.manual?this.manualSun:live.sun;if(!q||q.elev<-1.5)return null;const [x,y,v]=this.skyAt(q.elev,q.az),vis=cl(1.15-env.cloud*1.05,0,1)*Math.exp(-Math.max(0,env.haze-1)*.8);return v&&vis>.04?[x,y,vis,q.elev]:null}
  moonAt(){const {env,live}=this,m=live.moon;if(!m||m.alt<=-1||this.manual||env.night<=.05)return null;const [x,y,v]=this.skyAt(m.alt,m.az),vis=cl(1.1-env.cloud,0,1)*(.4+.6*env.night);return v&&vis>.05?[x,y,vis*m.illum,vis,m]:null}
  celestial(ctx,clear){const {V,env}=this,s=this.sunAt();
    if(s){const [x,y,vis,el]=s,low=cl(1-el/12,0,1),c=[lerp(236,232,low),lerp(224,150,low),lerp(186,96,low)],X=this.rq(x),Y=Math.round(y),r=Math.round(lerp(9,15,low));ctx.globalCompositeOperation='lighter';ctx.drawImage(glow(96,c,2.3,.40*vis,84),X-96,Y-84);ctx.drawImage(glow(40,c,1.8,.36*vis),X-40,Y-40);ctx.globalCompositeOperation='source-over';
      // 日面：一枚扁平的圆，低的时候被雾切成几道
      ctx.fillStyle=rgba(c.map(v=>Math.min(255,v+14)),cl(vis*1.2,0,.96));for(let j=-r;j<=r;j++){if(low>.35&&j>r*.05&&((j+r)%5===0||j>r*.6&&(j&1)))continue;const w=Math.floor(Math.sqrt(r*r+r*.8-j*j));ctx.fillRect(X-w,Y+j,w*2+1,1)}}
    const q=this.moonAt();if(q){const [x,y,lit0,vis,m]=q,R=8,X=this.rq(x),Y=Math.round(y);ctx.globalCompositeOperation='lighter';ctx.drawImage(glow(46,[140,172,184],2,.34*lit0),X-46,Y-46);ctx.globalCompositeOperation='source-over';for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){if(i*i+j*j>R*R+3)continue;const w=Math.sqrt(R*R+3-j*j);const k=Math.cos(m.phase*2*Math.PI);const lit=m.phase<.5?i>w*k:i<-w*k;const cr=((i+2)*(i+2)+(j+3)*(j+3)<7)||((i-3)*(i-3)+(j-2)*(j-2)<5)||((i+3)**2+(j-4)**2<3);ctx.fillStyle=lit?rgba(cr?[170,182,180]:[214,220,208],vis):rgba([28,40,46],vis*.55);ctx.fillRect(X+i,Y+j,1,1)}}}
  pxDisc(ctx,x,y,r){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r+r*.8-j*j));ctx.fillRect(x-w,y+j,w*2+1,1)}}
  beacons(ctx,t,g){const B=this.lifeD?.beacons?.[g]||[];const U=this.pulse,wh=U.on&&this.env.night<.25,n=wh?1.7:.25+.75*this.env.night;let j=0;for(const [X,Y,p,ph] of B){j++;let a;if(U.on){a=(U.n+j)&1?0:U.hit;if(a<.1)continue}else{const k=(t*.55+ph)%2.4;if(k>1.15)continue;a=Math.sin(k/1.15*Math.PI)}const x=this.sx(X,p),y=Y-this.top;if(x<-20||x>this.V+20)continue;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.round(a*4)/4;const R=wh?13:9;ctx.drawImage(glow(R,wh?'#f4f8ff':'#ff3a22',1.8,.5*n),x-R,y-R);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(a>.3){ctx.fillStyle=wh?'#ffffff':a>.7?'#ff7a5a':'#d63a26';ctx.fillRect(x,y,g===2?2:1,g===2?2:1)}}}
  // 探照灯：夜里在雾中缓慢扫过
  searchlights(ctx,t){const n=this.env.night;if(n<.35||!this.lifeD?.search)return;const K=(n-.35)/.65*cl(.55+this.env.haze*.35,.5,1.25);const U=this.pulse,P2=LP.far2.p,B=[[-58,300,P2,-.30,.34,.11,0],[168,300,P2,.22,.30,.083,2]];if(U.k>0)B.push([-190,300,P2,-.12,.42,.09,1.2],[292,300,P2,.10,.42,.1,3.4]);let bi=0;for(const [X,Y,p,a0,am,sp,ph] of B){const own=bi++<2,k=K*(own?1+U.k*(U.ear?.level||0)*.5:U.k*cl(((U.ear?.level||0)-.35)*2,0,1));if(k<.02)continue;const a=lerp(a0+Math.sin(t*sp+ph)*am,a0*.5+Math.sin(U.sw*6.2832+ph*(own?1:1.6))*am*1.35,U.k),x=this.sx(X,p),y=Y-this.top,c=Math.sin(a),s=-Math.cos(a),L=250;this.beam(ctx,g=>{for(let i=0;i<4;i++){const w=[.075,.052,.032,.014][i];g.fillStyle=`rgba(150,186,214,${(.030*k).toFixed(3)})`;g.beginPath();g.moveTo(x-1,y);g.lineTo(x+(c*Math.cos(w)-s*Math.sin(w))*L,y+(s*Math.cos(w)+c*Math.sin(w))*L);g.lineTo(x+(c*Math.cos(w)+s*Math.sin(w))*L,y+(s*Math.cos(w)-c*Math.sin(w))*L);g.lineTo(x+1,y);g.fill()}});ctx.globalCompositeOperation='lighter';ctx.drawImage(glow(12,'#bcd4e6',1.5,.4*k),x-12,y-12);ctx.globalCompositeOperation='source-over'}}
  // 斜边的光束总在整格上画，再按细格贴过去，免得边缘比别处细
  beam(ctx,f){ctx.globalCompositeOperation='lighter';if(this.q===1)f(ctx);else{const {V,H}=this;if(!this.bm||this.bm[0].width!==V||this.bm[0].height!==H)this.bm=mk(V,H);const [c,g]=this.bm;g.clearRect(0,0,V,H);g.globalCompositeOperation='lighter';f(g);ctx.drawImage(c,0,0)}ctx.globalCompositeOperation='source-over'}
  streetlamps(ctx,t){const n0=this.env.night;if(n0<.12)return;ctx.globalCompositeOperation='lighter';const U=this.pulse,A=this.S?.cf?.lamps||[],p=LP.near5.p;for(let i=0;i<A.length;i++){const [X,Y]=A[i],x=this.sx(X+6,p),y=Y-27-this.top;if(x<-40||x>this.V+40)continue;const n=n0*U.lamp(i,A.length);ctx.globalAlpha=n;ctx.drawImage(glow(13,'#ffc070',1.5,.5),x-13,y-13);ctx.drawImage(glow(20,'#e09a50',1.2,.34,5),x-20,y+22);ctx.globalAlpha=n*.5;ctx.drawImage(this.cone(9,26,3,'#ffc070',.30),x-9,y+1)}if(this.S?.cf?.yard>0){ctx.globalAlpha=n0*.8;const gx=this.sx(-36,p);ctx.drawImage(glow(18,'#ffb050',1.5,.42),gx-18,332-18-this.top)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  cone(w,h,w0,color,amp){const k='c'+[w,h,w0,color,amp];this.cones??={};if(this.cones[k])return this.cones[k];const [c,g]=mk(w*2+1,h);const im=g.createImageData(c.width,h),d=new Uint32Array(im.data.buffer);const r=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));for(let y=0;y<h;y++){const hw=lerp(w0,w,y/h);for(let x=0;x<c.width;x++){const u=Math.abs(x-w)/hw;if(u>1)continue;const v=(1-u*u)*(1-y/h*.72)*amp*40,f=Math.floor(v),q=(f+((v-f)>B4[(y&3)*4+(x&3)]?1:0))/40;if(q>0)d[y*c.width+x]=(Math.round(q*255)<<24)|(r[2]<<16)|(r[1]<<8)|r[0]}}g.putImageData(im,0,0);return this.cones[k]=c}
  traffic(ctx,dt,t){ // 围墙后驶过的卡车
    this.nextTruck-=dt;if(!this.truck&&this.nextTruck<0&&this.S?.cf?.truck){const r=this.R()<.5;this.truck={x:r?-420:420,d:r?1:-1,v:13+this.R()*7};this.nextTruck=38+this.R()*50}
    const T=this.truck;if(T){T.x+=T.d*T.v*dt;if(Math.abs(T.x)>440)this.truck=null;const x=this.mx(T.x,LP.near5.p-.01),y=333-this.top+(Math.floor(t*7)%2&&Math.abs(T.x)%30<8?1:0);const o=this.n5(M.OLIVE),k=this.n5(M.STEEL),w=(this.S?.sg??0)>4?this.n5(M.SNOW):this.n5(M.OLIVE);const f=(c,X,Y,W,Hh)=>{ctx.fillStyle=css(c);ctx.fillRect(T.d>0?x+X:x-X-W,y+Y,W,Hh)};
      f(o[7],-13,-10,15,9);f(o[11],-13,-10,15,1);f(w[13],-13,-11,15,1);f(o[8],3,-8,7,7);f(o[12],3,-8,7,1);f(k[9],6,-7,3,3);f(k[2],-14,-1,25,1);for(const q of [-11,-6,6]){f(k[1],q-1,-1,4,3);f(k[6],q,0,2,1)}
      if(this.env.night>.2){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=this.env.night;const gx=T.d>0?x+10:x-10;ctx.drawImage(glow(8,'#ffe6b0',1.5,.7),gx-8,y-12);const c=glow(34,'#c9b98a',1.3,.30,7);ctx.drawImage(c,T.d>0?gx:gx-68,y-10);ctx.drawImage(glow(4,'#ff3a22',1.4,.7),(T.d>0?x-14:x+14)-4,y-8);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}}
  drift(ctx,t,wind){this.home();const a=cl((Math.abs(wind)-7)/12,0,1);const c=this.env.fog.map((v,i)=>lerp(v,[236,242,250][i]*(1-.5*this.env.night),.5));ctx.fillStyle=rgba(c,.42);for(let i=0;i<70*a+16;i++){const r=(i*97.13)%1,y=332+((i*37.7)%26);const sp=(22+((i*13)%17))*Math.sign(wind)*(1+Math.abs(wind)*.09);let x=((i*61.8+t*sp)%940+940)%940-60;x=this.rq(x-this.camW*.4%940);const l=4+(i*7)%13;if(x<-20||x>this.V+20)continue;ctx.fillRect(x,this.rq(y-this.top+Math.sin(t*2+i)*1.2),l,1)}}
  // —— 窗墙 ——
  windowWall(ctx,t,dt){const {V,top,A,L,q,env}=this;if(this.shut>0)this.shutters(ctx);const F=L.frame,K=this.at(KG),fx=K+this.tf/q;ctx.drawImage(F.c,K-F.ox,F.y0-top);
    if(this.shut<1)this.glass(ctx,t,dt);
    // 窗洞侧壁、过梁底、窗台面：两头直接接在画出来的墙沿和窗框上，镜头怎么动都不留缝
    const I=this.at(1),k=fx-this.tf/q;
    for(const [a,b] of A.bays){const F1=I+a,F2=I+b,B1=k+Math.round(a*KG),B2=k+Math.round(b*KG);if(F2<-20||F1>V+20)continue;
      const col=(x0,x1,inv)=>{const n=x1-x0;for(let i=0;i<n;i++){const w=Math.min(1,n-i),u0=(i+w/2)/n,u=inv?1-u0:u0;ctx.fillStyle=this.cReveal[cl(Math.floor(u*15+(i&1)*.6),0,15)];const y0=Math.round(TOP+DT*u),y1=Math.round(BOT-DB*u);ctx.fillRect(x0+i,y0-top,w,y1-y0)}};
      if(B1>F1)col(F1,B1,false);if(B2<F2)col(B2,F2,true);
      for(let j=0;j<DT;j++){const u=(j+.5)/DT,x0=Math.min(F1,this.rq(lerp(F1,B1,u))),x1=Math.max(F2,this.rq(lerp(F2,B2,u)));ctx.fillStyle=this.cReveal[cl(4+Math.floor(u*9),0,15)];ctx.fillRect(x0,TOP+j-top,x1-x0,1)}
      for(let j=0;j<DB;j++){const u=(j+.5)/DB,x0=Math.min(F1,this.rq(lerp(B1,F1,u))),x1=Math.max(F2,this.rq(lerp(B2,F2,u)));ctx.fillStyle=this.cReveal[15-(j>DB-2?3:0)];ctx.fillRect(x0,BOT-DB+j-top,x1-x0,1)}}
    const W=L.wall;ctx.drawImage(W.c,this.sx(-W.ox,1),W.y0-top);this.dev.wall(ctx,t,dt);this.door?.draw(ctx);if(this.pic){const x=this.sx(PIC[0],1),y=PIC[1]-top;if(x>-40&&x<V){ctx.fillStyle='rgba(0,0,0,.42)';ctx.fillRect(x+2,y+2,PIC[2],PIC[3]+1);ctx.drawImage(this.pic,x,y);ctx.fillStyle=`rgba(7,11,10,${(.26+.34*env.night*(1-.55*env.lampOn*this.lampI)).toFixed(2)})`;ctx.fillRect(x,y,PIC[2],PIC[3])}}
    // 壁灯和图上方的灯
    const la=env.lampOn*this.lampI;if(la>.05){ctx.globalCompositeOperation='lighter';for(const [X,Y]of A.sconces){const x=this.sx(X,1),y=Y-top;if(x<-70||x>V+70)continue;ctx.globalAlpha=la*(.4+.6*env.night);ctx.drawImage(glow(60,'#c08a48',2,.40),x-60,y-60);ctx.drawImage(glow(13,'#ffd9a0',1.5,.62),x-13,y-13)}const [mx,my,st,n]=A.maplamps;for(let i=0;i<n;i++){const x=this.sx(mx+i*st,1),y=my-top;if(x<-60||x>V+60)continue;ctx.globalAlpha=la*(.4+.6*env.night);ctx.drawImage(this.cone(30,92,7,'#c9a868',.24),x-30,y);ctx.drawImage(glow(13,'#ffd9a0',1.6,.5,6),x-13,y-6)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    // 巡视的人：这一遍留给地面的倒影，画完地面再画一遍，靴子才踩在地上
    this.folk.patrol(ctx)}
  // 窗外的钢卷帘
  shutters(ctx){const {V,top,A}=this,K=this.at(KG),e=this.shut,k=e*e*(3-2*e),h=Math.round((BOT-TOP-DT+2)*k);if(!this.cSh){const P=this.P;this.cSh=[13,10,9,8,7,6,4,2].map((s,i)=>P(M.DARKM,s,3,i<2?8:6));this.cHz=[P(M.SIGNY,10,3,8),P(M.BLACK,5,3,6),P(M.DARKM,3,2,5)]}
    for(const [p,q]of A.bays){const x0=K+Math.round(p*KG),x1=K+Math.round(q*KG);if(x1<0||x0>V)continue;const a=Math.max(-1,x0),w=Math.min(V+1,x1)-a;for(let j=0;j<h;j++){const r=(h-1-j);if(r<5)continue;ctx.fillStyle=this.cSh[(r-5)&7];ctx.fillRect(a,TOP+DT-1+j-top,w,1)}const y=TOP+DT-1+h-5-top;if(h>5){ctx.fillStyle=this.cHz[0];ctx.fillRect(a,y,w,4);ctx.fillStyle=this.cHz[1];for(let x=x0-4;x<x1;x+=12)for(let j=0;j<4;j++){const X0=Math.max(a,x+j),X1=Math.min(a+w,x+j+6);if(X1>X0)ctx.fillRect(X0,y+j,X1-X0,1)}ctx.fillStyle=this.cHz[2];ctx.fillRect(a,y+4,w,1)}}}
  spr(ctx,l,x,y,flip){if(x>this.V||x+l.w<0)return;if(!flip)ctx.drawImage(l.c,x,y);else{ctx.save();ctx.translate(x+l.w,y);ctx.scale(-1,1);ctx.drawImage(l.c,0,0);ctx.restore()}}
  glass(ctx,t,dt){const {V,top,env,A,wx}=this,K=this.at(KG),h=BOT-TOP;
    // 斜向反光：每扇窗各有各的走向
    if(!this.streak)this.streak=A.bays.map(([p,q],n)=>{const w=Math.round((q-p)*KG),[c,g]=mk(w,h),R=rng(40+n),L=[];for(let i=0;i<3;i++)L.push([R()*w*1.3,14+R()*34,.05+R()*.05]);for(let y=0;y<h;y++)for(const [x0,bw,al]of L){const x=x0-y*.46;for(let i=0;i<bw;i++){const X=Math.round(x+i);if(X<0||X>=w)continue;const e=Math.min(i,bw-i)/6;if(B4[(y&3)*4+(X&3)]<al*9*Math.min(1,e)){g.fillStyle=`rgba(214,226,214,${al.toFixed(2)})`;g.fillRect(X,y,1,1)}}}return c});
    // 结霜：从窗角往里长
    if(!this.frost){const mkf=(fx,fy)=>{const [c,g]=mk(74,64);const R=rng(3+fx*2+fy);for(let i=0;i<74;i++){let x=R()*7,y=R()*7,a=R()*1.57,l=10+R()*48;for(let k=0;k<l;k++){x+=Math.cos(a);y+=Math.sin(a);a+=(R()-.5)*.3;const fd=1-k/l;if(R()<fd){g.fillStyle=`rgba(204,218,216,${(.12+.38*fd).toFixed(2)})`;g.fillRect(fx?73-x|0:x|0,fy?63-y|0:y|0,1,1);if(R()<.35)g.fillRect((fx?73-x|0:x|0)+(R()<.5?1:-1),(fy?63-y|0:y|0)+1,1,1)}}}return c};this.frost=[mkf(0,1),mkf(1,1),mkf(0,0),mkf(1,0)]}
    const cold=cl((3-(this.S?.T??5))/13,0,1),yb=BOT-DB-6-top,yt=TOP+DT+5-top;
    for(let i=0;i<A.bays.length;i++){const [p,q]=A.bays[i];const x0=K+Math.round(p*KG)+6,x1=K+Math.round(q*KG)-6;if(x1<0||x0>V)continue;ctx.globalAlpha=.4+.5*(1-env.night);ctx.drawImage(this.streak[i],x0-6,TOP-top);
      if(cold>.02){ctx.globalAlpha=cold*(.45+.4*(1-env.night*.6));ctx.drawImage(this.frost[0],x0,yb-64);ctx.drawImage(this.frost[1],x1-74,yb-64);if(cold>.5){ctx.drawImage(this.frost[2],x0,yt);ctx.drawImage(this.frost[3],x1-74,yt);for(const v of PANES[i].slice(1,-1)){const m=K+Math.round(v*KG);ctx.globalAlpha=cold*.4;ctx.drawImage(this.frost[0],m+3,yb-64);ctx.drawImage(this.frost[1],m-76,yb-64)}}}}
    ctx.globalAlpha=1;
    // 夜里玻璃映出屋里的灯和绿屏
    if(env.lampOn*this.lampI>.3){this.home();ctx.globalCompositeOperation='lighter';const a=.55*env.lampOn*this.lampI*env.night;if(a>.03)for(const X of LX){const x=this.rq(V/2+(X*.9-this.camW*1.35)*.62-this.camW*.3);if(x<-30||x>V+30)continue;ctx.globalAlpha=a;ctx.drawImage(glow(17,'#c09a58',1.5,.34,5),x-17,150-top)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    // 雨滴
    if(wx.kind!=='snow'&&wx.n>120){const nd=()=>{const [p,q]=A.bays[this.R()*3|0];return p+10+this.R()*(q-p-20)},K=this.at(KG);this.drops??=[];while(this.drops.length<130)this.drops.push({x:nd(),y:TOP+22+this.R()*(h-36),v:0,w:this.R()*8});ctx.fillStyle=rgba(env.fog.map(v=>Math.min(255,v+56)),.5);for(const d of this.drops){d.w-=dt;if(d.w<0&&!d.v)d.v=14+this.R()*30;d.y+=d.v*dt;if(d.v&&this.R()<dt*1.5)d.v=0,d.w=this.R()*3;if(d.y>BOT-12){d.y=TOP+22;d.x=nd();d.v=0;d.w=this.R()*9}const x=K+Math.round(d.x*KG),y=this.rq(d.y-top);if(x<0||x>V)continue;ctx.fillRect(x,y,1,2);if(d.v)ctx.fillRect(x,y-3,1,2)}}}
  // —— 地面与天花板 ——
  // 每一行远近不同。整行先按世界坐标画宽一些，镜头平移时每行各按自己的速度挪，不用重算，花纹也不会爬
  floorAndCeiling(ctx){const {V,H,top,q}=this,cw=this.camW,fy=BASE-top,fh=H-fy;this.home();if(!this.floKey||Math.abs(cw-this.bkc)>this.bkm)this.bake(cw);
    if(fh>0){
      // 倒影
      const T=this.tg,sh=Math.min(fh,fy);T.setTransform(1,0,0,-1,0,0);T.globalCompositeOperation='copy';T.drawImage(this.cv,0,(fy-sh)*q,V*q,sh*q,0,-sh*q,V*q,sh*q);T.globalCompositeOperation='source-over';
      const C=this.L.cons,off=432-top-fy,I=this.at(PC);T.setTransform(q,0,0,-q,this.tf,0);T.drawImage(C.c,I-C.ox,-(off+(432-C.y0)));this.home();
      this.rows(ctx,this.flo,0,fy,0,V);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.20+.10*(1-this.env.night);ctx.drawImage(this.tmp,0,0,V*q,fh*q,0,fy,V,fh);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    if(top<CT){this.rows(ctx,this.cei,0,0,0,V/2);this.rows(ctx,this.cei,this.cei.h,0,V/2,V)}}
  // W：画宽的图。o 从第几行取；[a,b) 是画面上的范围
  rows(ctx,W,o,y,a,b){const {V,q}=this,cw=this.camW;for(let j=0;j<W.h;j++){const E=this.sub(V/2-cw*W.s[j])+W.k[j],c=Math.max(0,a?Math.round(a-E):Math.floor(-E)),e=Math.min(W.n[j],b<V?Math.round(b-E):Math.ceil(V-E));if(e>c)ctx.drawImage(W.c,c,o+j,e-c,1,c+E,y+j,e-c,1)}}
  wide(h,m,sOf){const {V}=this,s=new Float64Array(h),k=new Int32Array(h),n=new Int32Array(h);let w=1;for(let j=0;j<h;j++){s[j]=sOf(j);const r=Math.ceil(V/2+(m+3)*s[j])+1;k[j]=Math.round(this.bkc*s[j])-r;n[j]=r*2;w=Math.max(w,r*2)}return{h,s,k,n,w}}
  bake(cw){const {V,H,top}=this,m=this.bkm=130;this.bkc=cw;this.floKey=1;const hf=H-(BASE-top),hc=CT+2-top;if(hf>0)this.bakeFloor(this.wide(hf,m,j=>(BASE+j+.5-YH)/HE));if(hc>0)this.bakeCeil(this.wide(hc,m,j=>(YH-(j+top+.5))/(YH-CT)))}
  bakeFloor(W){const {h,s,k:K0,n,w}=W,ic=this.ic,lut=ic.lut[M.FLOOR],T=40,bays=this.A.bays;[W.c,W.g]=mk(w,h);const im=W.g.createImageData(w,h),d=new Uint32Array(im.data.buffer),A=new Float32Array(w);let pv=null;
    if(!this.pool){this.pool=new Float32Array(2400);for(let i=0;i<2400;i++){let b=0;for(const L of [-600,-450,-300,-150,0,150,300,450,600]){const u=(i-1200-L)/62;b+=Math.exp(-u*u)}this.pool[i]=b}}const pool=this.pool;
    for(let j=0;j<h;j++){const S=s[j],dz=500/S,row=Math.floor(dz/T),hj=pv!==null&&row!==pv;pv=row;const f1=10.5*Math.exp(-(500-dz)/210),fb=5.6*Math.exp(-(((dz-360)/150)**2))+3.4*Math.exp(-(((dz-200)/90)**2)),so=6+(500-dz)*.10,N=n[j],k0=K0[j];
      // 窗光：每扇窗投下一块，边缘越近越散
      A.fill(0,0,N);for(const [p,q] of bays){const a=Math.max(0,Math.floor((p-so/2)*S-k0)),b=Math.min(N,Math.ceil((q+so/2)*S-k0));for(let x=a;x<b;x++){const X=(x+k0+.5)/S,v=Math.min(X-p,q-X)/so+.5;if(v>A[x])A[x]=v>1?1:v}}
      for(let x=0;x<N;x++){const k=x+k0,X=(k+.5)/S,ti=Math.floor(X/T),fr=(X-ti*T)*S;let si=((ti+row)&1)?8.2:6.6,hh=Math.imul(k,374761393)+Math.imul(j,668265263);hh=Math.imul(hh^hh>>>13,1274126177);const z=((hh^hh>>>16)>>>0)&1023;if(z<51)si-=2.6;else if(z>977)si+=2.8;if(fr<1)si-=3;else if(fr<2)si+=.9;if(hj)si-=3;
        const la=1.6+f1*A[x],P=X+1200|0,lb=1.6+(P>=0&&P<2400?pool[P]:0)*fb,ka=(la>15?15:la|0)<<4|(lb>15?15:lb|0),bb=B4[(j&3)*4+(k&3)]-.5;let vi=Math.floor((.22+si/15*1.02)*ic.tp[ka]+bb*.75+.5);vi=vi<0?0:vi>14?14:vi;let wi=Math.floor(ic.wm[ka]+bb*.9+.5);wi=wi<0?0:wi>4?4:wi;d[j*w+x]=lut[wi*15+vi]}}
    W.g.putImageData(im,0,0);this.flo=W}
  // 天花板的井格，左半边露出左侧壁，右半边露出右侧壁，所以画两份
  bakeCeil(W){const {h,s,k:K0,n,w}=W,ic=this.ic,lut=ic.lut[M.WALLC],T=58,RB=11;[W.c,W.g]=mk(w,h*2);const im=W.g.createImageData(w,h*2),d=new Uint32Array(im.data.buffer);
    for(let j=0;j<h;j++){const S=s[j],dz=500/S,vz=dz/T,row=Math.floor(vz),fz=(vz-row)*T,near=1-(500-dz)/150,N=n[j],k0=K0[j],rz=fz>T-RB,back=fz>T-RB-12;
      for(let x=0;x<N;x++){const k=x+k0,X=(k+.5)/S,ti=Math.floor(X/T),fx=X-ti*T,rib=fx<RB||rz,z=((Math.imul(k*73856093^j*19349663,1274126177)>>>16)&255)/255,nz=z<.06?-1.2:z>.95?1.1:0,bb=B4[(j&3)*4+(k&3)]-.5;let c0=0;
        for(let r=0;r<2;r++){let si,a,b;if(rib){if(r){d[(h+j)*w+x]=c0;break}si=8.4+((Math.floor(X/9)*7+Math.floor(dz/9)*3)%5)*.22;a=2.5+3.4*near;b=2.6;if(fx<1||fx>RB-1.2)si+=1.6;if(rz&&fz<T-RB+1.4)si+=1.4}
          else if(back){if(r){d[(h+j)*w+x]=c0;break}si=7;a=6.5*near+2;b=2.2}else if(r?(T-fx)<7:(fx-RB)<7){si=6;a=3*near+1.4;b=1.6}else{si=3.6;a=1.6;b=1.1}
          si+=nz;const ka=cl(a|0,0,15)<<4|cl(b|0,0,15);let vi=Math.floor((.22+si/15*1.02)*ic.tp[ka]+bb*.5+.5);vi=vi<0?0:vi>14?14:vi;let wi=Math.floor(ic.wm[ka]+bb*.8+.5);wi=wi<0?0:wi>4?4:wi;d[(r*h+j)*w+x]=c0=lut[wi*15+vi]}}}
    W.g.putImageData(im,0,0);this.cei=W}
  // —— 近处：吊灯、翻牌屏、控制台、值班员 ——
  near(ctx,t,dt){const {V,H,top,L,env}=this;
    const U=this.pulse,lampA=env.lampOn*this.lampI*(1-.26*U.k*U.hit*(U.ear?.level||0));
    // 灯光锥
    if(lampA>.05){ctx.globalCompositeOperation='lighter';for(const X of LX){const x=this.sx(X,LPAR);if(x<-96||x>V+96)continue;ctx.globalAlpha=lampA*(.30+.70*env.night);ctx.drawImage(this.cone(92,300,15,'#b99a60',.21),x-92,LY+1-top);ctx.drawImage(this.cone(46,300,11,'#c8a868',.12),x-46,LY+1-top);ctx.drawImage(glow(64,'#c79a58',2,.34,48),x-64,LY-48-top);ctx.drawImage(glow(24,'#ffdca0',1.6,.62,15),x-24,LY-15-top)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    for(const X of LX){const l=L.lamp;this.spr(ctx,l,this.sx(X,LPAR)-l.ox,-top)}
    // 关着灯放音乐：每盏吊灯的灯丝管一段频率，暗暗地亮
    const fil=U.k*(1-Math.min(1,lampA*3));if(fil>.05)LX.forEach((X,i)=>{const x=this.sx(X,LPAR),y=LY+1-top;if(x<-70||x>V+70)return;const v=U.band(i,8);if(v<.1)return;const a=Math.round(fil*v*8)/8;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(glow(19,'#ff9c44',1.7,.62),x-19,y-19);ctx.globalAlpha=a*(.25+.45*env.night);ctx.drawImage(this.cone(40,120,12,'#d08a48',.13),x-40,y+1);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle=a>.7?'#ffe0a0':a>.35?'#ffb45c':'#c8702c';ctx.fillRect(x-5,y-1,10,1);if(a>.5)ctx.fillRect(x-3,y,6,1)});
    if(!this.noBoard)this.dev.board(ctx,t,dt);
    const C=L.cons;ctx.drawImage(C.c,this.sx(-C.ox,PC),C.y0-top);this.dev.cons(ctx,t,dt);this.bits?.draw(ctx,t,dt);this.folk.set(ctx);
    // 台灯光
    {ctx.globalCompositeOperation='lighter';for(const [X,Y,r] of this.A.desklamps){const x=this.sx(X,PC),y=Y-top,dl=Math.max(lampA,X<0?(this.desk||0)*.95:0);if(dl<.05||x<-60||x>V+60)continue;ctx.globalAlpha=dl*(.3+.7*env.night);ctx.drawImage(glow(r/2|0,'#ffcf80',1.5,.42),x-(r/2|0),y-(r/2|0)+6);ctx.drawImage(this.cone(r*.62|0,44,9,'#ffc878',.26),x-(r*.62|0),y+1)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    if(H>500){const r=L.rail,p=3.4;const y=Math.max(518,H-78)-top;for(let X=-1680;X<1700;X+=420){const x=this.sx(X,p);if(x>V||x+420<0)continue;ctx.drawImage(r.c,x,y)}}
    // 四角压暗，然后才画人：猫、小陆、值班员是平涂的，不沾压暗的网点
    this.rays.lay(ctx,.5);this.home();if(!this.vig)this.makeVig();ctx.drawImage(this.vig,0,0);this.folk.draw(ctx,dt);
    this.dev.glows(ctx,t);
    this.rays.lay(ctx,.22);this.rays.dust(ctx,t,lampA)}
  walkTo(x){this.folk.walkTo(x)}
  walkStop(){this.folk.walkStop()}
  person(id){return this.folk?.person(id)??null}
  get catAt(){return this.folk.catAt}
  makeVig(){const {V,H}=this;const [c,g]=mk(V,H);const im=g.createImageData(V,H),d=new Uint32Array(im.data.buffer);for(let y=0;y<H;y++)for(let x=0;x<V;x++){const u=Math.abs(x/V-.5)*2,v=y/H;let k=Math.pow(u,2.8)*.40+Math.pow(cl((v-.72)/.28,0,1),1.7)*.34+Math.pow(cl((.16-v)/.16,0,1),1.4)*.26;k*=20;const f=Math.floor(k),q=(f+((k-f)>B4[(y&3)*4+(x&3)]?1:0))/20;if(q>0)d[y*V+x]=(Math.round(q*255)<<24)|(0x08<<16)|(0x08<<8)|0x04}g.putImageData(im,0,0);this.vig=c}
  // —— 点击判定 ——
  // 第九站带回来的照片：配一只旧木框，挂在气密门右手边的墙上
  hang(img){const [w,h]=PIC.slice(2),[c,g]=mk(w,h),F=(x,y,a,b,q)=>{g.fillStyle=q;g.fillRect(x,y,a,b)};F(0,0,w,h,'#160e08');F(1,1,w-2,h-2,'#5a3a20');F(1,1,w-2,1,'#9a6a3c');F(1,1,1,h-2,'#7a5430');F(2,h-2,w-3,1,'#38220f');F(w-2,2,1,h-3,'#38220f');F(3,3,w-6,h-6,'#d2c7a4');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,0,0,img.width,img.height,5,5,w-10,h-10);this.pic=c}
  hit(cssX,cssY){const x=cssX/this.px,y=cssY/this.px+this.top,A=this.A,V=this.V;const X=x-V/2+this.cam;if(this.door?.at(x-V/2+this.camW,y)){if(this.door.gone)return null;if(this.door.g)return'door'} // 老秦挡在门前，敲的还是门
    if(Math.abs(X-this.catAt[0])<15&&y>this.catAt[1]-20&&y<this.catAt[1]+2)return'cat';
    {const b=this.folk.bowl;if(Math.abs(X-b.x)<11&&y>b.y-11&&y<b.y+4)return'bowl'}
    for(const id of['qin','lin','shen','vera','lu','eino']){const p=this.person(id);if(!p||Math.abs(x-p.x)>p.w)continue;const yy=y-this.top;if(yy<p.y||yy>p.y+p.h)continue;if(id==='eino'&&y>356)continue;return'p:'+id}
    if(Math.abs(X-SET[0])<30&&y>SET[1]-68&&y<SET[1]+4)return'set';
    {const k=this.bits?.at(x,y,'c');if(k)return'b:'+k}
    {const [a,b,w,h]=A.crew;if(X>=a-3&&X<=a+w+3&&y>=b-3&&y<=b+h+2)return'crew'}
    for(const k in A.dev){const [a,b,w,h]=A.dev[k];if(X>=a-3&&X<=a+w+3&&y>=b&&y<=b+h+6)return k}
    const B=x-V/2+this.camW*1.25;if(Math.abs(B)<101&&y>28+this.boardDy&&y<78+this.boardDy)return'board';
    {const k=this.bits?.at(x,y,'l')||this.bits?.at(x,y,'w');if(k)return'b:'+k}
    const W=x-V/2+this.camW,mp=A.map;if(W>=mp[0]-6&&W<=mp[0]+mp[2]+6&&y>=mp[1]-8&&y<=mp[1]+mp[3]+24)return'map';
    if(W>-700&&W<-612&&y>78&&y<176)return'clocks';if(this.pic&&W>PIC[0]-5&&W<PIC[0]+PIC[2]+5&&y>PIC[1]-5&&y<PIC[1]+PIC[3]+5)return'photo';if(this.door?.at(W,y))return'door';
    if(y>TOP&&y<BOT)for(const [p,q] of A.bays)if(W>p&&W<q)return'window';
    return null}
  devRect(k){const A=this.A,V=this.V;if(k.startsWith('b:'))return this.bits.rect(k.slice(2));if(k.startsWith('p:')||k==='cat'){const p=this.person(k==='cat'?k:k.slice(2));return p?[Math.round(p.x-p.w),p.y,p.w*2,Math.min(p.h,k==='p:eino'?36:p.h)]:null}if(k==='bowl'){const b=this.folk.bowl;return[this.sx(b.x-8,PC),b.y-9-this.top,16,10]}if(k==='set')return[this.sx(SET[0]-26,PC),SET[1]-65-this.top,52,64];if(A.dev[k]){const [a,b,w,h]=A.dev[k];return[this.sx(a,PC),b-this.top,w,h]}if(k==='crew'){const [a,b,w,h]=A.crew;return[this.sx(a,PC),b-this.top,w,h]}if(k==='map'){const m=A.map;return[this.sx(m[0]-6,1),m[1]-8-this.top,m[2]+12,m[3]+30]}if(k==='board')return[this.sx(-101,1.25),30-this.top+this.boardDy,202,46];if(k==='clocks')return[this.sx(-699,1),78-this.top,86,98];if(k==='door')return this.door.rect();if(k==='photo')return[this.sx(PIC[0],1),PIC[1]-this.top,PIC[2],PIC[3]];return null}
  // 让某台仪器进入画面中央
  // d：面板靠边停时让出的半宽（场景像素）；side：面板已经停在左边（true）或右边（false），不给就自己定。返回面板该不该停在左边
  focus(k,d=0,side){const A=this.A;let X=null,q=1;if(A.dev[k]){const [a,,w]=A.dev[k];X=a+w/2}else if(k==='map'){X=(A.map[0]+A.map[2]/2)*PC;q=PC}else if(k==='clocks'||k==='photo'){X=-656*PC;q=PC}else if(k==='board')X=0;else if(k==='crew')X=A.crew[0]+17;else if(k==='set')X=SET[0];else if(k==='window'){this.camT=d?cl(this.camT,-120,560):cl(this.camT,-420,420);return false}if(X===null)return false;const L=side??(d>0&&X+d*q>this.camMax);this.camT=cl(X+(L?-d:d)*q,-this.camMax,this.camMax);return L}
}

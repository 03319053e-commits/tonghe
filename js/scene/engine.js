// 场景引擎：分层合成、视差、昼夜与天气、仪器上的实时画面
import {M} from './materials.js';
import {makeEnv} from './env.js';
import {shadeExterior,shadeInterior,shadeSky,interiorCtx,pick,extRamp,pack,B4,skyRow} from './shade.js';
import {Clouds,FogBank,Aurora,Precip,Steam,Dish,glow,mk,rgba,rng} from './fx.js';
import {Devices} from './devices.js';
import {Life} from './life.js';
import {Pulse} from './pulse.js';
import {setExterior} from './shade.js';
import {ORDER,LP,DISH} from '../view/base.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const YH=292,HE=74,TOP=112,BOT=352,BASE=366,KG=.955,PC=1.9,PW=2.25,POP=2.46,RH=640;
const css=u=>`rgb(${u&255},${u>>8&255},${u>>16&255})`;

export class Scene{
  constructor(canvas){this.cv=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.cam=0;this.camT=0;this.vel=0;this.time=0;this.power=1;this.lampI=1;this.level=0;this.playing=false;this.hover=null;this.quality=1;
    this.want={elev:-20,cloud:.8,vis:18,precip:.2,moon:0};this.cur={...this.want};this.wx={wind:3,n:260,kind:'snow',aurora:0};this.live={};this.dirty=[];this.R=rng(77);this.q=1;this.tf=0;this.fk=0;this.qk=1;this.glide=false}
  init(data){this.L=data.layers;this.A=data.anchors;for(const k in this.L){const l=this.L[k];const [c,g]=mk(l.w,l.h);l.c=c;l.g=g;l.im=g.createImageData(l.w,l.h);l.u=new Uint32Array(l.im.data.buffer)}
    this.ext=[...ORDER];this.int=Object.keys(this.L).filter(k=>!this.ext.includes(k));this.shut=1;this.shutTo=1;this.S=null;this.nx=null;this.air={};this.life=new Life(this);this.pulse=new Pulse(this);this.veil=0;
    this.sky=mk(16,262);this.clouds=new Clouds();this.fog=new FogBank();this.aur=new Aurora();this.pre=new Precip();this.dish=new Dish(DISH.r);this.dishA=.6;
    this.steam=new Steam([]);
    this.stars=[];const R=rng(5);for(let i=0;i<150;i++)this.stars.push([R()*900,96+Math.pow(R(),1.4)*150,R(),R()*6.28]);
    this.ops=[{id:'qin',n:'op1',off:-52,at:-230},{id:'lin',n:'op2',off:-66,at:0},{id:'shen',n:'op3',off:86,at:375},{id:'vera',n:'op4',off:-74,at:-428}].map((o,i)=>({...o,h:'head0',l:0,r:0,t:1+i*1.7,ta:2+i*2.1}));
    this.pt={x:-120,dir:1,st:'walk',t:9,f:0};this.kitty={st:'sleep',t:22,mv:90};this.spots=[this.A.cat,[8,332],[-244,360]];this.catAt=this.A.cat;
    this.wk={x:-90,to:-90,st:'stand',pose:'clip',t:7,f:0,dir:1,box:false,bl:2,talk:0};this.flock=null;this.truck=null;this.nextTruck=14;this.nextFlock=9;
    this.dev=new Devices(this);this.shadeAll()}
  // —— 尺寸 ——
  resize(cssW,cssH,dpr,bar=0,shot=null){const dw=Math.round(cssW*dpr),dh=Math.round(cssH*dpr);let s=Math.max(Math.round(Math.sqrt(dw*dh/215000)),Math.ceil(dh/RH),Math.ceil(dw/1000),1);if(dw/s<250)s=Math.max(1,Math.floor(dw/250));if(dh/s>RH)s=Math.ceil(dh/RH);this.s0=s;if(shot?.s)s=shot.s;const pd=shot?.pad||0; // 四边多画 pad 格，留给防烧屏的挪动
    this.s=s;this.V=Math.ceil(dw/s)+pd*2;this.H=Math.min(RH,Math.ceil(dh/s)+pd*2);this.pd=pd;this.cv.style.width=this.V*s/dpr+'px';this.cv.style.height=this.H*s/dpr+'px';this.px=s/dpr;this.shift(this.sf||[0,0]);
    this.top=this.H>=560?0:Math.max(0,Math.min(466-this.H,106));if(this.H<360)this.top=466-this.H;if(cssH<480)this.top=446-this.H+Math.round(bar/this.px);if(shot?.top)this.top=Math.round(cl(shot.top(this.H,this.V),0,Math.max(0,540-this.H)));this.boardDy=shot?.s?0:Math.max(0,this.top-84); // 画面较矮时翻牌屏往下挪，保证看得全
    
    this.q=0;this.grain(this.glide||this.fk>0?this.finest():1);this.floKey='';this.vig=null;this.camMax=(2000-this.V)/2-Math.max(0,(this.V-640)*.1);this.cam=cl(this.cam,-this.camMax,this.camMax);this.camT=cl(this.camT,-this.camMax,this.camMax);this.shadeSkyNow()}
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
  get camW(){return this.cam/PC}
  // —— 着色 ——
  shadeSkyNow(){if(!this.env)return;const w=this.V||640;if(this.sky[0].width!==w)this.sky=mk(w,300);const g=this.sky[1],im=g.createImageData(w,300);shadeSky(w,300,80,this.env,new Uint32Array(im.data.buffer));g.putImageData(im,0,0)}
  shadeOne(k){const l=this.L[k];if(!l)return;if(this.ext.includes(k))shadeExterior(l,this.env,l.u,{litFrac:this.litFrac??.8,sg:this.S?.sg??0,st:this.S?.st??0});else{shadeInterior(l,this.env,l.u,this.lampI,this.ic);if(k==='frame')this.sills(l)}l.g.putImageData(l.im,0,0)}
  // 窗台积雪随雪深增减：frame 层里的白色像素就是雪
  sills(l){if(!l.hh){const {w,h,m}=l,q=l.hh=new Uint8Array(w*h);for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){const i=y*w+x;if(m[i]===M.WHITEP)q[i]=y<h-1&&q[i+w]?q[i+w]+1:1}}const k=(this.S?.sg??0)*.5;if(k>=6)return;for(let i=0;i<l.hh.length;i++)if(l.hh[i]>k)l.u[i]=0}
  shadeAll(only){this.env=makeEnv(this.cur,this.air);this.ic=interiorCtx(this.env,this.lampI);this.shadeSkyNow();this.clouds.shade(this.env);this.fog.shade(this.env);for(const k of only||[...this.ext,...this.int])this.shadeOne(k);this.derive();this.dirty=[]}
  derive(){const e=this.env,L4=this.L.mid4||LP.mid4;this.dw=extRamp(e,L4,DISH.y,M.WHITE);this.ds=extRamp(e,L4,DISH.y,M.STEEL);this.n5=m=>extRamp(e,this.L.near5||LP.near5,336,m);this.life.relight();this.pulse.relight();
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
  setView(v,S,pal,air){const N={};for(const k of this.ext){const l=v.layers[k],[c,g]=mk(l.w,l.h);l.c=c;l.g=g;l.im=g.createImageData(l.w,l.h);l.u=new Uint32Array(l.im.data.buffer);N[k]=l}this.nx={N,S,pal,air,life:v.life};if(this.shutTo!==1)this.shutter(1)}
  shutter(to){if(this.shutTo===to)return;this.shutTo=to;if(this.power>.5&&Math.abs(this.shut-to)>.05)this.onShut?.(to)}
  // 只有积雪、干湿、配色变了，不用重画
  tint(S,pal,air){this.S=S;setExterior(pal);this.air=air;this.env=makeEnv(this.cur,air);this.shadeSkyNow();this.clouds.shade(this.env);this.fog.shade(this.env);this.dirty=[...new Set([...this.dirty,...this.ext,'frame'])]}
  swap(){const n=this.nx;this.nx=null;for(const k in n.N)this.L[k]=n.N[k];this.lifeD=n.life;this.life.set(n.life,n.S);for(const k of['far1','far2','mid3','mid4'])this.pulse.scan(k);
    this.steam=new Steam((n.life.steam||[]).map(([x,y,p,w])=>w>=14?{x,y,p,w:w*.8,every:.55,life:11,r:p<.1?8:7,grow:p<.1?20:18,up:6.4,dx:1,amp:.78}:p>=.2?{x,y,p,w,every:.8,life:3.6,r:1,grow:7,up:7,dx:1,amp:.7}:{x,y,p,w:Math.min(3,w),every:.75,life:8,r:2,grow:w>=10?16:11,up:5,dx:3,amp:.6}));this.tint(n.S,n.pal,n.air);this.fresh=1}
  // —— 主循环 ——
  frame(dt){dt=Math.min(dt,.1);this.time+=dt;const t=this.time;
    // 镜头：弹簧跟随
    const d=this.camT-this.cam;if(this.drag){this.cam=this.camT}else{this.cam+=d*(1-Math.exp(-dt*7));if(Math.abs(d)<.04)this.cam=this.camT}
    // 动起来才把格子分细；停稳后零头收回去，各层重新对齐到整格
    if(!this.glide){const mv=this.drag||Math.abs(this.camT-this.cam)>.04;this.fk=cl(this.fk+(mv?dt/.1:-dt/.3),0,1)}else this.fk=1;this.grain(this.fk>0?this.finest():1);this.home(1);
    this.cam=cl(this.cam,-this.camMax,this.camMax);if(this.nx&&this.shut>=1)this.swap();this.stepEnv(dt);if(this.fresh&&!this.dirty.length&&!this.nx){this.fresh=0;this.shutter(0)}if(this.shut!==this.shutTo){const q=this.shutTo?dt/.95:-dt/1.7;this.shut=this.still?this.shutTo:cl(this.shut+q,0,1)}this.pulse.step(dt);this.act(dt);
    const {ctx,V,H,top,env}=this,cw=this.camW;ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(this.shut<1)this.outside(ctx,dt,t);this.windowWall(ctx,t,dt);this.floorAndCeiling(ctx);this.near(ctx,t,dt);
    this.home();if(!this.vig)this.makeVig();ctx.drawImage(this.vig,0,0);this.crew?.draw(ctx);this.home();if(this.veil>0)this.dissolve(ctx,this.veil)}
  // 换镜头：按抖动点阵逐级盖黑
  dissolve(ctx,v){const n=Math.min(16,Math.ceil(v*16));this.dz??=[];let p=this.dz[n];if(!p){const [c,g]=mk(4,4);g.fillStyle='#030506';for(let i=0;i<16;i++)if(B4[i]*16<n)g.fillRect(i&3,i>>2,1,1);p=this.dz[n]=ctx.createPattern(c,'repeat')}ctx.fillStyle=p;ctx.fillRect(0,0,this.V,this.H)}
  // —— 窗外 ——
  outside(ctx,dt,t){const {V,H,top,env,A,L}=this,cw=this.camW,wx=this.wx;ctx.drawImage(this.sky[0],0,80-top);
    const clear=1-env.cloud;if(env.star*clear>.06){const s=env.star*clear;for(const q of this.stars){const x=this.rq(q[0]-cw*.01-(900-V)/2),y=Math.round(q[1]-top);if(x<0||x>=V)continue;const a=s*(.35+.65*q[2])*(.75+.25*Math.sin(t*2.3+q[3]));if(a<.12)continue;ctx.fillStyle=`rgba(214,226,246,${(Math.round(a*6)/6).toFixed(2)})`;ctx.fillRect(x,y,1,1);if(q[2]>.96){ctx.fillRect(x-1,y,3,1);ctx.fillRect(x,y-1,1,3)}}}
    this.celestial(ctx,clear);this.aur.draw(ctx,V,top,cw,t,wx.aurora*env.night*cl(clear*1.7,0,1));
    const wind=wx.wind;this.fog.x+=dt*(1.2+wind*.5);
    const rq=v=>this.rq(v),fog=(y,p,k)=>{this.home();this.fog.draw(ctx,V,y,cw,p,k,rq)};this.clouds.draw(ctx,V,top,cw,dt,wind,rq);
    const LF=this.life,nt=this.S,boat=k=>LF.bt?.layer===k&&LF.boat(ctx,dt,t),put=k=>{const l=L[k];if(l)ctx.drawImage(l.c,this.sx(-l.ox,l.p),l.y0-top);if(LF.D.train?.layer===k)LF.train(ctx,dt);boat(k)},P=(L2)=>{this.home();this.pre.draw(ctx,V,top,cw,dt,t,{...wx,wind,env,rq},L2)},St=(a,b)=>this.steam.draw(ctx,(x,p)=>this.mx(x,p),top,wind,env,a,b,rq);
    this.steam.step(dt,wind);LF.step(dt);
    put('far1');this.pulse.city(ctx,'far1');this.beacons(ctx,t,0);St(0,.05);this.searchlights(ctx,t);fog(246-top,.05,.4);put('far2');this.pulse.city(ctx,'far2');this.beacons(ctx,t,1);St(.05,.1);LF.lamps(ctx,t);fog(262-top,.09,.7);
    if(nt&&nt.T>30&&env.night<.2&&env.cloud<.6){this.home();this.shimmer(ctx,t,cl((nt.T-30)/8,.3,1))}
    put('ridge');LF.cable(ctx,t);if(LF.D.mist&&(env.cloud>.5||env.haze>1))fog(270-top,.13,1.6);put('mid3');this.pulse.city(ctx,'mid3');St(.1,.2);this.beacons(ctx,t,2);fog(276-top,.18,1);LF.birds(ctx,dt,t);P([0]);
    // 转台天线
    const D=DISH;this.dishA+=dt*.42;const dk=Math.floor(t*12);if(dk!==this.dk){this.dk=dk;this.dish.render(this.dishA,.30,this.dw,this.ds)}ctx.drawImage(this.dish.c,this.sx(D.x,.22)-this.dish.n/2|0,D.y-top-this.dish.n/2|0);
    put('mid4');this.pulse.city(ctx,'mid4');St(.2,1);LF.herd(ctx,'mid4',t);P([1,2]);this.traffic(ctx,dt,t);put('near5');LF.herd(ctx,'near5',t);this.streetlamps(ctx,t);
    if((wind>7||wind<-7)&&(this.S?.sg>4||wx.kind==='snow'&&wx.n>300))this.drift(ctx,t,wind);P([3]);put('close6');LF.air(ctx,dt,t);P([4])}
  // 热浪：地平线附近逐行轻轻错动
  shimmer(ctx,t,k){const {V,top,q}=this,y0=268-top;for(let j=0;j<26;j++){const dx=Math.round(Math.sin(t*3.1+j*1.9)*1.3*k*Math.sin(Math.PI*j/26));if(dx)ctx.drawImage(this.cv,0,(y0+j)*q,V*q,q,dx,y0+j,V,1)}}
  celestial(ctx,clear){const {V,top,env,live}=this;const f=(alt,az)=>{const south=(live.place?.lat??60)>=0;let d=az-(south?180:0);d=((d+540)%360)-180;if(!south)d=-d;return[this.V/2+d*4.2-this.camW*.01,YH-alt*4.6-top,Math.abs(d)<100]};
    const s=live.sun;const day=this.manual?this.manualSun:s;if(day&&day.elev>-1.5){const [x,y,v]=f(day.elev,day.az);const vis=cl(1.15-env.cloud*1.05,0,1)*Math.exp(-Math.max(0,env.haze-1)*.8);if(v&&vis>.04){const low=cl(1-day.elev/10,0,1);const c=[255,lerp(246,196,low),lerp(222,132,low)];ctx.globalCompositeOperation='lighter';const X=this.rq(x),Y=Math.round(y);ctx.drawImage(glow(54,c,2.1,.5*vis),X-54,Y-54);ctx.globalCompositeOperation='source-over';ctx.fillStyle=rgba(c.map(v=>Math.min(255,v+18)),cl(vis*1.3,0,1));this.pxDisc(ctx,X,Y,6)}}
    const m=live.moon;if(m&&m.alt>-1&&!this.manual&&env.night>.05){const [x,y,v]=f(m.alt,m.az);const vis=cl(1.1-env.cloud,0,1)*(.4+.6*env.night);if(v&&vis>.05){const R=6,X=this.rq(x),Y=Math.round(y);ctx.drawImage(glow(30,[170,196,232],2,.34*vis*m.illum),X-30,Y-30);for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){if(i*i+j*j>R*R+2)continue;const w=Math.sqrt(R*R+2-j*j);const k=Math.cos(m.phase*2*Math.PI);const lit=m.phase<.5?i>w*k:i<-w*k;const cr=((i+1)*(i+1)+(j+2)*(j+2)<5)||((i-3)*(i-3)+(j-2)*(j-2)<3);ctx.fillStyle=lit?rgba(cr?[196,204,214]:[232,236,238],vis):rgba([40,54,78],vis*.5);ctx.fillRect(X+i,Y+j,1,1)}}}}
  pxDisc(ctx,x,y,r){for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r+r*.8-j*j));ctx.fillRect(x-w,y+j,w*2+1,1)}}
  beacons(ctx,t,g){const B=this.lifeD?.beacons?.[g]||[];const U=this.pulse,wh=U.on&&this.env.night<.25,n=wh?1.7:.25+.75*this.env.night;let j=0;for(const [X,Y,p,ph] of B){j++;let a;if(U.on){a=(U.n+j)&1?0:U.hit;if(a<.1)continue}else{const k=(t*.55+ph)%2.4;if(k>1.15)continue;a=Math.sin(k/1.15*Math.PI)}const x=this.sx(X,p),y=Y-this.top;if(x<-20||x>this.V+20)continue;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.round(a*4)/4;const R=wh?13:9;ctx.drawImage(glow(R,wh?'#f4f8ff':'#ff3a22',1.8,.5*n),x-R,y-R);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(a>.3){ctx.fillStyle=wh?'#ffffff':a>.7?'#ff7a5a':'#d63a26';ctx.fillRect(x,y,g===2?2:1,g===2?2:1)}}}
  // 探照灯：夜里在雾中缓慢扫过
  searchlights(ctx,t){const n=this.env.night;if(n<.35||!this.lifeD?.search)return;const K=(n-.35)/.65*cl(.55+this.env.haze*.35,.5,1.25);const U=this.pulse,B=[[-58,300,.07,-.30,.34,.11,0],[168,300,.07,.22,.30,.083,2]];if(U.k>0)B.push([-190,300,.07,-.12,.42,.09,1.2],[292,300,.07,.10,.42,.1,3.4]);let bi=0;for(const [X,Y,p,a0,am,sp,ph] of B){const own=bi++<2,k=K*(own?1+U.k*(U.ear?.level||0)*.5:U.k*cl(((U.ear?.level||0)-.35)*2,0,1));if(k<.02)continue;const a=lerp(a0+Math.sin(t*sp+ph)*am,a0*.5+Math.sin(U.sw*6.2832+ph*(own?1:1.6))*am*1.35,U.k),x=this.sx(X,p),y=Y-this.top,c=Math.sin(a),s=-Math.cos(a),L=250;this.beam(ctx,g=>{for(let i=0;i<4;i++){const w=[.075,.052,.032,.014][i];g.fillStyle=`rgba(150,186,214,${(.030*k).toFixed(3)})`;g.beginPath();g.moveTo(x-1,y);g.lineTo(x+(c*Math.cos(w)-s*Math.sin(w))*L,y+(s*Math.cos(w)+c*Math.sin(w))*L);g.lineTo(x+(c*Math.cos(w)+s*Math.sin(w))*L,y+(s*Math.cos(w)-c*Math.sin(w))*L);g.lineTo(x+1,y);g.fill()}});ctx.globalCompositeOperation='lighter';ctx.drawImage(glow(12,'#bcd4e6',1.5,.4*k),x-12,y-12);ctx.globalCompositeOperation='source-over'}}
  // 斜边的光束总在整格上画，再按细格贴过去，免得边缘比别处细
  beam(ctx,f){ctx.globalCompositeOperation='lighter';if(this.q===1)f(ctx);else{const {V,H}=this;if(!this.bm||this.bm[0].width!==V||this.bm[0].height!==H)this.bm=mk(V,H);const [c,g]=this.bm;g.clearRect(0,0,V,H);g.globalCompositeOperation='lighter';f(g);ctx.drawImage(c,0,0)}ctx.globalCompositeOperation='source-over'}
  streetlamps(ctx,t){const n0=this.env.night;if(n0<.12)return;ctx.globalCompositeOperation='lighter';const U=this.pulse,A=this.A.lamps;for(let i=0;i<A.length;i++){const [X,Y]=A[i],x=this.sx(X+6,.36),y=Y-27-this.top;if(x<-40||x>this.V+40)continue;const n=n0*U.lamp(i,A.length);ctx.globalAlpha=n;ctx.drawImage(glow(13,'#ffc070',1.5,.5),x-13,y-13);ctx.drawImage(glow(20,'#e09a50',1.2,.34,5),x-20,y+22);ctx.globalAlpha=n*.5;ctx.drawImage(this.cone(9,26,3,'#ffc070',.30),x-9,y+1)}ctx.globalAlpha=n0*.8;const gx=this.sx(-36,.36);ctx.drawImage(glow(18,'#ffb050',1.5,.42),gx-18,332-18-this.top);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
  cone(w,h,w0,color,amp){const k='c'+[w,h,w0,color,amp];this.cones??={};if(this.cones[k])return this.cones[k];const [c,g]=mk(w*2+1,h);const im=g.createImageData(c.width,h),d=new Uint32Array(im.data.buffer);const r=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));for(let y=0;y<h;y++){const hw=lerp(w0,w,y/h);for(let x=0;x<c.width;x++){const u=Math.abs(x-w)/hw;if(u>1)continue;const v=(1-u*u)*(1-y/h*.72)*amp*40,f=Math.floor(v),q=(f+((v-f)>B4[(y&3)*4+(x&3)]?1:0))/40;if(q>0)d[y*c.width+x]=(Math.round(q*255)<<24)|(r[2]<<16)|(r[1]<<8)|r[0]}}g.putImageData(im,0,0);return this.cones[k]=c}
  traffic(ctx,dt,t){ // 围墙后驶过的卡车
    this.nextTruck-=dt;if(!this.truck&&this.nextTruck<0){const r=this.R()<.5;this.truck={x:r?-420:420,d:r?1:-1,v:13+this.R()*7};this.nextTruck=38+this.R()*50}
    const T=this.truck;if(T){T.x+=T.d*T.v*dt;if(Math.abs(T.x)>440)this.truck=null;const x=this.mx(T.x,.33),y=333-this.top+(Math.floor(t*7)%2&&Math.abs(T.x)%30<8?1:0);const o=this.n5(M.OLIVE),k=this.n5(M.STEEL),w=(this.S?.sg??0)>4?this.n5(M.SNOW):this.n5(M.OLIVE);const f=(c,X,Y,W,Hh)=>{ctx.fillStyle=css(c);ctx.fillRect(T.d>0?x+X:x-X-W,y+Y,W,Hh)};
      f(o[7],-13,-10,15,9);f(o[11],-13,-10,15,1);f(w[13],-13,-11,15,1);f(o[8],3,-8,7,7);f(o[12],3,-8,7,1);f(k[9],6,-7,3,3);f(k[2],-14,-1,25,1);for(const q of [-11,-6,6]){f(k[1],q-1,-1,4,3);f(k[6],q,0,2,1)}
      if(this.env.night>.2){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=this.env.night;const gx=T.d>0?x+10:x-10;ctx.drawImage(glow(8,'#ffe6b0',1.5,.7),gx-8,y-12);const c=glow(34,'#c9b98a',1.3,.30,7);ctx.drawImage(c,T.d>0?gx:gx-68,y-10);ctx.drawImage(glow(4,'#ff3a22',1.4,.7),(T.d>0?x-14:x+14)-4,y-8);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}}
  drift(ctx,t,wind){this.home();const a=cl((Math.abs(wind)-7)/12,0,1);const c=this.env.fog.map((v,i)=>lerp(v,[236,242,250][i]*(1-.5*this.env.night),.5));ctx.fillStyle=rgba(c,.42);for(let i=0;i<70*a+16;i++){const r=(i*97.13)%1,y=332+((i*37.7)%26);const sp=(22+((i*13)%17))*Math.sign(wind)*(1+Math.abs(wind)*.09);let x=((i*61.8+t*sp)%940+940)%940-60;x=this.rq(x-this.camW*.4%940);const l=4+(i*7)%13;if(x<-20||x>this.V+20)continue;ctx.fillRect(x,this.rq(y-this.top+Math.sin(t*2+i)*1.2),l,1)}}
  // —— 窗墙 ——
  windowWall(ctx,t,dt){const {V,top,A,L,q}=this;if(this.shut>0)this.shutters(ctx);const F=L.frame,K=this.at(KG),fx=K+this.tf/q;ctx.drawImage(F.c,K-F.ox,F.y0-top);
    if(this.shut<1)this.glass(ctx,t,dt);
    // 窗洞侧壁、过梁底、窗台面：两头直接接在画出来的墙沿和窗框上，镜头怎么动都不留缝
    const I=this.at(1),k=fx-this.tf/q;
    for(const [a,b] of A.bays){const F1=I+a,F2=I+b,B1=k+Math.round(a*KG),B2=k+Math.round(b*KG);if(F2<-20||F1>V+20)continue;
      const col=(x0,x1,inv)=>{const n=x1-x0;for(let i=0;i<n;i++){const w=Math.min(1,n-i),u0=(i+w/2)/n,u=inv?1-u0:u0;ctx.fillStyle=this.cReveal[cl(Math.floor(u*15+(i&1)*.6),0,15)];const y0=Math.round(TOP+8*u),y1=Math.round(BOT-3*u);ctx.fillRect(x0+i,y0-top,w,y1-y0)}};
      if(B1>F1)col(F1,B1,false);if(B2<F2)col(B2,F2,true);
      for(let j=0;j<8;j++){const u=(j+.5)/8,x0=Math.min(F1,this.rq(lerp(F1,B1,u))),x1=Math.max(F2,this.rq(lerp(F2,B2,u)));ctx.fillStyle=this.cReveal[cl(4+Math.floor(u*9),0,15)];ctx.fillRect(x0,TOP+j-top,x1-x0,1)}
      for(let j=0;j<4;j++){ctx.fillStyle=this.cReveal[15-(j>2?3:0)];ctx.fillRect(F1,BOT-4+j-top,F2-F1,1)}}
    const W=L.wall;ctx.drawImage(W.c,this.sx(-W.ox,1),W.y0-top);this.dev.wall(ctx,t,dt);
    // 巡视的人
    const p=this.pt,wk=p.st==='walk'&&!p.talk,sp=L['pt_'+(p.talk?'front'+(p.talk===1&&Math.floor(t*7)%2?'t':t%3.7<.14?'b':Math.floor(t*.6)%2):wk?'walk'+(Math.floor(p.f)%8):'stand'+(Math.floor(t*.6)%2))];const x=this.mx(p.x,1.05);this.spr(ctx,sp,x-(p.dir<0&&wk?sp.w-sp.ox:sp.ox),370-sp.oy-top,p.dir<0&&wk)}
  // 窗外的钢卷帘
  shutters(ctx){const {V,top,A}=this,K=this.at(KG),e=this.shut,k=e*e*(3-2*e),h=Math.round((BOT-TOP+2)*k);if(!this.cSh){const P=this.P;this.cSh=[13,10,9,8,7,6,4,2].map((s,i)=>P(M.DARKM,s,3,i<2?8:6));this.cHz=[P(M.SIGNY,10,3,8),P(M.BLACK,5,3,6),P(M.DARKM,3,2,5)]}
    for(const [p,q]of A.bays){const x0=K+Math.round(p*KG),x1=K+Math.round(q*KG);if(x1<0||x0>V)continue;const a=Math.max(-1,x0),w=Math.min(V+1,x1)-a;for(let j=0;j<h;j++){const r=(h-1-j);if(r<5)continue;ctx.fillStyle=this.cSh[(r-5)&7];ctx.fillRect(a,TOP+j-top,w,1)}const y=TOP+h-5-top;if(h>5){ctx.fillStyle=this.cHz[0];ctx.fillRect(a,y,w,4);ctx.fillStyle=this.cHz[1];for(let x=x0-4;x<x1;x+=12)for(let j=0;j<4;j++){const X0=Math.max(a,x+j),X1=Math.min(a+w,x+j+6);if(X1>X0)ctx.fillRect(X0,y+j,X1-X0,1)}ctx.fillStyle=this.cHz[2];ctx.fillRect(a,y+4,w,1)}}}
  spr(ctx,l,x,y,flip){if(x>this.V||x+l.w<0)return;if(!flip)ctx.drawImage(l.c,x,y);else{ctx.save();ctx.translate(x+l.w,y);ctx.scale(-1,1);ctx.drawImage(l.c,0,0);ctx.restore()}}
  glass(ctx,t,dt){const {V,top,env,A,wx}=this,cw=this.camW;
    // 斜向反光
    if(!this.streak){const [c,g]=mk(120,232);for(let y=0;y<232;y++)for(let x=0;x<120;x++){const d=(x+y*.42);const k=(d%150);let a=0;if(k>30&&k<58)a=.10;else if(k>66&&k<74)a=.08;if(a&&(B4[(y&3)*4+(x&3)]<a*5)){g.fillStyle=`rgba(255,255,255,${a})`;g.fillRect(x,y,1,1)}}this.streak=c}
    // 结霜
    if(!this.frost){const mkf=(fx,fy)=>{const [c,g]=mk(46,40);const R=rng(3+fx*2+fy);for(let i=0;i<40;i++){let x=R()*5,y=R()*5,a=R()*1.57,l=8+R()*26;for(let k=0;k<l;k++){x+=Math.cos(a);y+=Math.sin(a);a+=(R()-.5)*.3;const fd=1-k/l;if(R()<fd){g.fillStyle=`rgba(226,238,250,${(.16+.42*fd).toFixed(2)})`;g.fillRect(fx?45-x|0:x|0,fy?39-y|0:y|0,1,1);if(R()<.35)g.fillRect((fx?45-x|0:x|0)+(R()<.5?1:-1),(fy?39-y|0:y|0)+1,1,1)}}}return c};this.frost=[mkf(0,1),mkf(1,1),mkf(0,0),mkf(1,0)]}
    const cold=cl((3-(this.S?.T??5))/13,0,1),K=this.at(KG);
    for(let i=0;i<A.bays.length;i++){const [p,q]=A.bays[i];const x0=K+Math.round(p*KG)+4,x1=K+Math.round(q*KG)-4;if(x1<0||x0>V)continue;ctx.globalAlpha=.5+.5*(1-env.night);ctx.drawImage(this.streak,0,0,x1-x0,232,x0,120-top,x1-x0,232);ctx.globalAlpha=cold*(.45+.4*(1-env.night*.6));if(cold>.02){ctx.drawImage(this.frost[0],x0,304-top);ctx.drawImage(this.frost[1],x1-46,304-top)}if(cold>.5){ctx.drawImage(this.frost[2],x0,123-top);ctx.drawImage(this.frost[3],x1-46,123-top)}}
    ctx.globalAlpha=1;
    // 夜里玻璃映出室内的灯
    if(env.lampOn*this.lampI>.3){this.home();ctx.globalCompositeOperation='lighter';const a=.5*env.lampOn*this.lampI*env.night;for(const X of [-490,-320,-150,150,320,490]){const x=this.rq(V/2+(X*.9-cw*1.35)*.62-cw*.3);if(x<-30||x>V+30)continue;ctx.globalAlpha=a;ctx.drawImage(glow(13,'#d8b070',1.5,.34,4),x-13,176-top)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    // 雨滴
    if(wx.kind!=='snow'&&wx.n>120){this.drops??=[];while(this.drops.length<70)this.drops.push({x:this.R()*760-380,y:122+this.R()*226,v:0,w:this.R()*8});ctx.fillStyle=rgba(env.fog.map(v=>Math.min(255,v+70)),.5);const K=this.at(KG);for(const d of this.drops){d.w-=dt;if(d.w<0&&!d.v)d.v=14+this.R()*30;d.y+=d.v*dt;if(d.v&&this.R()<dt*1.5)d.v=0,d.w=this.R()*3;if(d.y>346){d.y=122;d.x=this.R()*760-380;d.v=0;d.w=this.R()*9}const x=K+Math.round(d.x*KG),y=this.rq(d.y-top);if(x<0||x>V)continue;ctx.fillRect(x,y,1,2);if(d.v)ctx.fillRect(x,y-3,1,2)}}}
  // —— 地面与天花板 ——
  // 每一行远近不同。整行先按世界坐标画宽一些，镜头平移时每行各按自己的速度挪，不用重算，花纹也不会爬
  floorAndCeiling(ctx){const {V,H,top,q}=this,cw=this.camW,fy=BASE-top,fh=H-fy;this.home();if(!this.floKey||Math.abs(cw-this.bkc)>this.bkm)this.bake(cw);
    if(fh>0){
      // 倒影
      const T=this.tg,sh=Math.min(fh,fy);T.setTransform(1,0,0,-1,0,0);T.globalCompositeOperation='copy';T.drawImage(this.cv,0,(fy-sh)*q,V*q,sh*q,0,-sh*q,V*q,sh*q);T.globalCompositeOperation='source-over';
      const C=this.L.cons,off=432-top-fy,I=this.at(PC);T.setTransform(q,0,0,-q,this.tf,0);T.drawImage(C.c,I-C.ox,-(off+(432-C.y0)));this.home();
      this.rows(ctx,this.flo,0,fy,0,V);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.20+.10*(1-this.env.night);ctx.drawImage(this.tmp,0,0,V*q,fh*q,0,fy,V,fh);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    if(top<80){this.rows(ctx,this.cei,0,0,0,V/2);this.rows(ctx,this.cei,this.cei.h,0,V/2,V)}}
  // W：画宽的图。o 从第几行取；[a,b) 是画面上的范围
  rows(ctx,W,o,y,a,b){const {V,q}=this,cw=this.camW;for(let j=0;j<W.h;j++){const E=this.sub(V/2-cw*W.s[j])+W.k[j],c=Math.max(0,a?Math.round(a-E):Math.floor(-E)),e=Math.min(W.n[j],b<V?Math.round(b-E):Math.ceil(V-E));if(e>c)ctx.drawImage(W.c,c,o+j,e-c,1,c+E,y+j,e-c,1)}}
  wide(h,m,sOf){const {V}=this,s=new Float64Array(h),k=new Int32Array(h),n=new Int32Array(h);let w=1;for(let j=0;j<h;j++){s[j]=sOf(j);const r=Math.ceil(V/2+(m+3)*s[j])+1;k[j]=Math.round(this.bkc*s[j])-r;n[j]=r*2;w=Math.max(w,r*2)}return{h,s,k,n,w}}
  bake(cw){const {V,H,top}=this,m=this.bkm=130;this.bkc=cw;this.floKey=1;const hf=H-(BASE-top),hc=82-top;if(hf>0)this.bakeFloor(this.wide(hf,m,j=>(BASE+j+.5-YH)/HE));if(hc>0)this.bakeCeil(this.wide(hc,m,j=>(YH-(j+top+.5))/212))}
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
    const LX=[-660,-490,-320,-150,150,320,490,660];
    if(lampA>.05){ctx.globalCompositeOperation='lighter';for(const X of LX){const x=this.sx(X,1.35);if(x<-90||x>V+90)continue;ctx.globalAlpha=lampA*(.35+.65*env.night);ctx.drawImage(this.cone(58,232,15,'#c8a468',.13),x-58,133-top);ctx.drawImage(glow(24,'#ffdca0',1.7,.5,16),x-24,132-16-top)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    for(const X of LX){const l=L.lamp;this.spr(ctx,l,this.sx(X,1.35)-l.ox,-top)}
    // 关着灯放音乐：每盏吊灯的灯丝管一段频率，暗暗地亮
    const fil=U.k*(1-Math.min(1,lampA*3));if(fil>.05)LX.forEach((X,i)=>{const x=this.sx(X,1.35),y=133-top;if(x<-70||x>V+70)return;const v=U.band(i,8);if(v<.1)return;const a=Math.round(fil*v*8)/8;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(glow(19,'#ff9c44',1.7,.62),x-19,y-19);ctx.globalAlpha=a*(.25+.45*env.night);ctx.drawImage(this.cone(40,120,12,'#d08a48',.13),x-40,y+1);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle=a>.7?'#ffe0a0':a>.35?'#ffb45c':'#c8702c';ctx.fillRect(x-5,y-1,10,1);if(a>.5)ctx.fillRect(x-3,y,6,1)});
    if(!this.noBoard)this.dev.board(ctx,t,dt);
    const C=L.cons;ctx.drawImage(C.c,this.sx(-C.ox,PC),C.y0-top);this.dev.cons(ctx,t,dt);
    // 台灯光
    {ctx.globalCompositeOperation='lighter';for(const [X,Y,r] of this.A.desklamps){const x=this.sx(X,PC),y=Y-top,dl=Math.max(lampA,X<0?(this.desk||0)*.95:0);if(dl<.05||x<-60||x>V+60)continue;ctx.globalAlpha=dl*(.3+.7*env.night);ctx.drawImage(glow(r/2|0,'#ffcf80',1.5,.42),x-(r/2|0),y-(r/2|0)+6);ctx.drawImage(this.cone(r*.62|0,44,9,'#ffc878',.26),x-(r*.62|0),y+1)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    // 猫
    const k=this.kitty,cs=L['cat_'+(k.st==='sleep'?'sleep'+(Math.floor(t*.75)%2):(t%3.4<.16?'up1':'up0'))];this.spr(ctx,cs,this.sx(this.catAt[0],PC)-13,this.catAt[1]-cs.h+1-top);
    if(k.st==='sleep'&&!(k.love>0)){const u=(t*.42)%3;if(u<2.2){ctx.fillStyle=`rgba(236,230,206,${(.75*Math.min(1,(2.2-u)*1.4)).toFixed(2)})`;const x=this.sx(this.catAt[0],PC)-3+Math.round(u*4+Math.sin(u*4)*1.5),y=Math.round(this.catAt[1]-13-u*7-top),n=u>1.1?4:3;ctx.fillRect(x,y,n,1);ctx.fillRect(x,y+n-1,n,1);for(let i=1;i<n-1;i++)ctx.fillRect(x+n-1-i,y+i,1,1)}}
    if(k.love>0){k.love-=dt;ctx.fillStyle='#e0563f';const x=this.sx(this.catAt[0],PC)-8,y=Math.round(this.catAt[1]-20-(2.2-k.love)*7-top);for(const [i,j,w] of [[0,0,2],[3,0,2],[0,1,5],[1,2,3],[2,3,1]])ctx.fillRect(x+i,y+j,w,1)}
    this.drawWalker(ctx,t);
    // 值班员
    for(const o of this.ops)this.drawOp(ctx,o);
    this.dev.glows(ctx,t);
    if(H>500){const r=L.rail,p=3.4;const y=Math.max(518,H-78)-top;for(let X=-1680;X<1700;X+=420){const x=this.sx(X,p);if(x>V||x+420<0)continue;ctx.drawImage(r.c,x,y)}}
    // 浮尘
    this.home();if(!this.motes){const R=rng(12);this.motes=Array.from({length:46},()=>[R()*900,120+R()*320,R()*6.28,.4+R()])}ctx.fillStyle=rgba([255,236,200],.10+.16*lampA*env.night+.10*(1-env.night));for(const m of this.motes){const x=this.rq(((m[0]+Math.sin(t*.12*m[3]+m[2])*20-this.cam*1.1)%900+900)%900-20),y=this.rq(m[1]+Math.sin(t*.2*m[3]+m[2]*2)*9-top);if(x<V)ctx.fillRect(x,y,1,1)}}
  opX(o){return this.at(POP)+Math.round(o.off+o.at/PC*POP)}
  drawOp(ctx,o){const L=this.L,B=L[o.n+'_body'],hd=L[o.n+'_'+o.h],x=this.opX(o),y=474-this.top;if(x<-50||x>this.V+50)return;
    const br=Math.sin(this.time*1.3+o.at)>.4?1:0,U=this.pulse,nod=o.talk?(Math.floor(this.time*6.5)%2):U.on?U.nod(o.id):o.id==='lin'&&this.playing&&o.h==='head0'?(Math.sin(this.time*3.6)>.55?1:0):0;
    const al=L[o.n+'_arm'+o.l],ar=L[o.n+'_arm'+o.r];this.spr(ctx,ar,x+13-ar.ox,y-26-br-ar.oy);this.spr(ctx,al,x-13-(al.w-al.ox),y-26-br-al.oy,true);
    ctx.drawImage(B.c,x-B.ox,y-B.oy-br+1);ctx.drawImage(hd.c,x-hd.ox,y-57-hd.oy-br+1+nod)}
  // 实习生：在控制台前走来走去
  drawWalker(ctx,t){const w=this.wk,x=this.mx(w.x,PW),y=458-this.top;if(x<-40||x>this.V+40)return;const L=this.L,side=w.st==='walk',k=side?'wk_'+(w.box?'box':'walk')+(Math.floor(w.f)&7):'wk_'+w.pose+(w.talk===1?(Math.floor(t*7.3)%3===0?'u':Math.floor(t*7.3)%3===1?'t':'0'):w.bl<.13?'b':Math.floor(t*.7)%2),s=L[k];if(!s)return;
    const f=side&&w.dir<0,bob=!side&&!w.talk&&this.pulse.on&&this.pulse.hit>.45?1:0;ctx.fillStyle='rgba(6,9,10,.34)';for(let j=-2;j<=3;j++){const q=Math.round(Math.sqrt(1-(j-.5)*(j-.5)/12)*17);ctx.fillRect(x-q,y+j,q*2,1)}this.spr(ctx,s,x-(f?s.w-s.ox:s.ox),y-s.oy+bob,f)}
  walkTo(sx){const w=this.wk;w.to=cl(sx-this.V/2+this.camW*PW,-1010,1010);w.st='walk'}
  walkStop(){const w=this.wk;if(w.st==='walk'){w.st='stand';w.pose=w.box?'st':w.pose;w.box=false}w.t=Math.max(w.t,4)}
  // 某个人在画面里的位置：头顶、半宽、身高
  person(id){const o=this.ops?.find(o=>o.id===id),f=x=>x+this.tf/(this.q||1);if(o)return{x:f(this.opX(o)),y:391-this.top,w:19,h:62};if(id==='eino')return{x:f(this.mx(this.pt.x,1.05)),y:320-this.top,w:9,h:46};if(id==='lu')return{x:f(this.mx(this.wk.x,PW)),y:356-this.top,w:14,h:98};if(id==='cat')return{x:f(this.sx(this.catAt[0],PC)),y:this.catAt[1]-13-this.top,w:14,h:13};return null}
  // —— 角色行为 ——
  act(dt){const U=this.pulse;if(U.on&&U.tick)for(const o of this.ops){if(o.talk)continue;const n=U.n;if(o.id==='lin'||o.id==='vera'){o.l=n&1;o.r=1-(n&1);o.ta=1.1}else if(o.id==='qin'&&!(n&1)){o.r=o.r?0:1;o.l=0;o.ta=2}}if(U.k>0&&!this.wasU&&this.kitty.st==='sleep'){this.kitty.st='up';this.kitty.t=7}this.wasU=U.k>0;
    for(const o of this.ops){o.t-=dt;if(o.t<0){const r=this.R();o.h=r<.5?'head0':r<.75?'headL':'headR';o.t=o.h==='head0'?3+this.R()*6:1+this.R()*2.5}o.ta-=dt;if(o.ta<0){if(o.l||o.r){o.l=o.r=0;o.ta=3+this.R()*7}else{if(this.R()<.5)o.l=1;else o.r=1;o.ta=.8+this.R()*1.8}}}
    const w=this.wk;w.bl-=dt;if(w.bl<0)w.bl=2.4+this.R()*3.6;if(w.st==='walk'){const d=w.to-w.x,v=Math.min(Math.abs(d),62*dt);w.dir=d<0?-1:1;w.x+=v*w.dir;w.f+=v/10.2;if(Math.abs(d)<1){w.st='stand';w.t=6+this.R()*11;w.pose=w.box?'st':['st','mug','clip'][this.R()*3|0];w.box=false}}else{w.t-=dt;if(w.t<0&&!w.talk){const c=this.camW*PW;let q;for(let i=0;i<6;i++){q=cl(c+(this.R()-.5)*this.V*1.5,-1010,1010);if(Math.abs(q-w.x)>70)break}w.to=q;w.st='walk';w.box=this.R()<.3}}
    const p=this.pt;p.t-=dt;if(p.talk)p.t=Math.max(p.t,1.5);else if(p.st==='walk'){p.f+=dt*7.2;p.x+=p.dir*dt*11.5;if(p.x>330){p.x=330;p.dir=-1}if(p.x<-330){p.x=-330;p.dir=1}if(p.t<0){p.st='look';p.t=9+this.R()*15}}else if(p.t<0){p.st='walk';p.t=7+this.R()*16;if(this.R()<.4)p.dir*=-1}
    const k=this.kitty;k.mv-=dt;if(k.mv<0&&!(k.love>0)){k.mv=60+this.R()*90;const seen=c=>{const x=this.sx(c[0],PC);return x>-20&&x<this.V+20};const n=this.spots[this.R()*this.spots.length|0];if(!seen(this.catAt)&&!seen(n))this.catAt=n}k.t-=dt;if(k.t<0){k.st=k.st==='sleep'?'up':'sleep';k.t=k.st==='sleep'?26+this.R()*40:6+this.R()*8}}
  makeVig(){const {V,H}=this;const [c,g]=mk(V,H);const im=g.createImageData(V,H),d=new Uint32Array(im.data.buffer);for(let y=0;y<H;y++)for(let x=0;x<V;x++){const u=Math.abs(x/V-.5)*2,v=y/H;let k=Math.pow(u,3.6)*.26+Math.pow(cl((v-.78)/.22,0,1),1.8)*.26+Math.pow(cl((.08-v)/.08,0,1),1.5)*.12;k*=20;const f=Math.floor(k),q=(f+((k-f)>B4[(y&3)*4+(x&3)]?1:0))/20;if(q>0)d[y*V+x]=(Math.round(q*255)<<24)|(0x0c<<16)|(0x08<<8)|0x05}g.putImageData(im,0,0);this.vig=c}
  // —— 点击判定 ——
  hit(cssX,cssY){const x=cssX/this.px,y=cssY/this.px+this.top,A=this.A,V=this.V;const X=x-V/2+this.cam;
    if(Math.abs(X-this.catAt[0])<15&&y>this.catAt[1]-15&&y<this.catAt[1]+2)return'cat';
    for(const id of['qin','lin','shen','vera','lu','eino']){const p=this.person(id);if(!p||Math.abs(x-p.x)>p.w)continue;const yy=y-this.top;if(yy<p.y||yy>p.y+p.h)continue;if(id==='eino'&&y>356)continue;return'p:'+id}
    if(X>=-211&&X<=-171&&y>=338&&y<=354)return'crew';
    for(const k in A.dev){const [a,b,w,h]=A.dev[k];if(X>=a-3&&X<=a+w+3&&y>=b&&y<=b+h+6)return k}
    const B=x-V/2+this.camW*1.25;if(Math.abs(B)<101&&y>86+this.boardDy&&y<136+this.boardDy)return'board';
    const W=x-V/2+this.camW,mp=A.map;if(W>=mp[0]-6&&W<=mp[0]+mp[2]+6&&y>=mp[1]-8&&y<=mp[1]+mp[3]+24)return'map';
    if(W>-570&&W<-380&&y>150&&y<206)return'clocks';
    if(y>TOP&&y<BOT)for(const [p,q] of A.bays)if(W>p&&W<q)return'window';
    return null}
  devRect(k){const A=this.A,V=this.V;if(k.startsWith('p:')||k==='cat'){const p=this.person(k==='cat'?k:k.slice(2));return p?[Math.round(p.x-p.w),p.y,p.w*2,Math.min(p.h,k==='p:eino'?36:p.h)]:null}if(A.dev[k]){const [a,b,w,h]=A.dev[k];return[this.sx(a,PC),b-this.top,w,h]}if(k==='crew')return[this.sx(-208,PC),341-this.top,34,12];if(k==='map'){const m=A.map;return[this.sx(m[0]-6,1),m[1]-8-this.top,m[2]+12,m[3]+30]}if(k==='board')return[this.sx(-101,1.25),88-this.top+this.boardDy,202,46];if(k==='clocks')return[this.sx(-568,1),152-this.top,184,54];return null}
  // 让某台仪器进入画面中央
  // d：面板靠边停时让出的半宽（场景像素）；side：面板已经停在左边（true）或右边（false），不给就自己定。返回面板该不该停在左边
  focus(k,d=0,side){const A=this.A;let X=null,q=1;if(A.dev[k]){const [a,,w]=A.dev[k];X=a+w/2}else if(k==='map'){X=(A.map[0]+A.map[2]/2)*PC;q=PC}else if(k==='clocks'){X=-476*PC;q=PC}else if(k==='board')X=0;else if(k==='crew')X=-190;else if(k==='window'){this.camT=d?cl(this.camT,-60,520):cl(this.camT,-380,380);return false}if(X===null)return false;const L=side??(d>0&&X+d*q>this.camMax);this.camT=cl(X+(L?-d:d)*q,-this.camMax,this.camMax);return L}
}

// 窗墙：混凝土墩柱、过梁、端墙与墙上固定物。墙面尺度 1 米 = 25 像素。
import {Buf,rng,clamp,lerp,smooth,vnoise,fbm,hash2,bay} from './lib.mjs';
import {M} from '../../js/scene/materials.js';
const {WALLC,GREENP,DARKM,CREAM,WOODB,BRASS,BLACK,PAPER,REDP,DIAL,WHITEP,SIGNY,CHROME,CARD,TEAL,SNOW}=M;
export const WW=1440,WY0=60,WH=320;                     // 墙层画布：y 60..380
export const TOP=112,BOT=352,BASE=366;                   // 窗洞上下沿、墙脚
export const BAYS=[[-350,-230],[-214,-90],[-74,74],[90,214],[230,350]];
export const LAMPX=[-600,-450,-300,-150,0,150,300,450,600];

// 模板混凝土：板缝、对拉螺栓孔、流痕、麻面
export function concrete(b,x,y,w,h,{s=8,seed=1,bw=9,ph=30,pw=60,holes=true,streak=1,vert=true,mat=WALLC}={}){
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=x+i,Y=y+j;
    const bi=vert?Math.floor(X/bw):Math.floor(Y/bw);let l=s+(hash2(bi,vert?Math.floor(Y/ph):Math.floor(X/pw),seed)*2-1)*.85;
    if(vert?((X%bw+bw)%bw===0):((Y%bw+bw)%bw===0))l-=.9;
    l+=(fbm(X/26,Y/20,seed+3,3)-.5)*2.6;
    const n=hash2(X>>1,Y,seed+9);if(n<.035)l-=1.4;else if(n>.975)l+=1.2;
    if(streak){const r=vnoise(X/3.1,seed,seed+5);if(r>.63){const len=h*(.25+.9*vnoise(X/2,9,seed));if(j<len)l-=(r-.63)*7*(1-j/len)*streak}}
    b.set(X,Y,mat,Math.round(l))}
  if(ph)for(let Y=Math.ceil(y/ph)*ph;Y<y+h;Y+=ph){for(let i=0;i<w;i++){b.shade(x+i,Y,-2);b.shade(x+i,Y+1,1)}}
  if(pw)for(let X=Math.ceil(x/pw)*pw;X<x+w;X+=pw)for(let j=0;j<h;j++){b.shade(X,y+j,-2);b.shade(X+1,y+j,1)}
  if(holes&&ph&&pw)for(let Y=Math.ceil(y/ph)*ph;Y<y+h+ph;Y+=ph)for(let X=Math.ceil(x/pw)*pw-pw;X<x+w+pw;X+=pw)for(const dx of [pw*.25,pw*.75]){const px=Math.round(X+dx),py=Math.round(Y-ph/2);if(px>x+1&&px<x+w-2&&py>y+1&&py<y+h-2){b.set(px,py,mat,2);b.set(px+1,py,mat,3);b.set(px,py+1,mat,4);b.set(px+1,py+1,mat,11)}}
}
const paint=(b,x,y,w,h,mat,s,{seed=1,wear=.10}={})=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const n=fbm((x+i)/7,(y+j)/5,seed,3);if(n<.30+wear*.4&&hash2((x+i)>>1,(y+j)>>1,seed)<wear*3.4)continue;const cur=b.getS(x+i,y+j);b.set(x+i,y+j,mat,Math.round(s+(cur-8)*.55))}};
const bolt=(b,x,y,m=DARKM)=>{b.set(x,y,m,12);b.set(x+1,y,m,7);b.set(x,y+1,m,7);b.set(x+1,y+1,m,3)};
export function pipe(b,x0,y0,x1,y1,r,mat,s=8){const v=x0===x1;const L=v?Math.abs(y1-y0):Math.abs(x1-x0);for(let i=0;i<=L;i++)for(let k=0;k<r;k++){const t=k/(r-1||1);const l=s+3.4-Math.abs(t-.28)*8.4;v?b.set(x0+k,Math.min(y0,y1)+i,mat,Math.round(l)):b.set(Math.min(x0,x1)+i,y0+k,mat,Math.round(l))}}
const flange=(b,x,y,r,mat,v,s=8)=>{v?b.panel(x-1,y,r+2,3,mat,s,3):b.panel(x,y-1,3,r+2,mat,s,3)};
const valve=(b,x,y)=>{b.ring(x,y,2.6,4.4,REDP,(u,v)=>9-u*2-v*3);b.set(x-1,y-1,REDP,8);b.set(x,y,REDP,6);b.hl(x-3,y,6,REDP,8);b.vl(x,y-3,6,REDP,7)};

export function wall(anch){
  const b=new Buf(WW,WH,true).at(WW/2,-WY0);const R=rng(3);
  // —— 过梁 ——
  concrete(b,-720,80,1440,32,{s:9,seed:11,bw:8,ph:0,pw:148,holes:false,vert:false,streak:.8});
  for(let x=-720;x<720;x++){b.set(x,80,WALLC,3);b.set(x,81,WALLC,5);b.set(x,110,WALLC,5);b.set(x,111,WALLC,3)}
  // 梁底线脚
  for(let x=-370;x<370;x++){b.set(x,109,WALLC,12)}
  // —— 端墙 ——
  concrete(b,-720,112,350,254,{s:8,seed:21});concrete(b,370,112,350,254,{s:8,seed:22});
  // —— 墩柱 ——
  const piers=[[-370,20],[-230,16],[-90,16],[74,16],[214,16],[350,20]];
  for(const [x,w] of piers){concrete(b,x,112,w,254,{s:9,seed:31+x,bw:4,ph:40,pw:0,holes:false,streak:.7});for(let y=112;y<366;y++){b.set(x,y,WALLC,12);b.set(x+w-1,y,WALLC,4)}for(const y of [140,220,300]){bolt(b,x+3,y,WALLC);bolt(b,x+w-6,y,WALLC)}}
  // —— 窗台墙与暖气片 ——
  for(const [x0,x1] of BAYS){concrete(b,x0,352,x1-x0,14,{s:7,seed:41+x0,bw:8,ph:0,pw:0,holes:false,streak:.3});
    for(let x=x0;x<x1;x++){b.set(x,352,WALLC,14);b.set(x,353,WALLC,10);b.set(x,354,WALLC,4)}
    const n=Math.floor((x1-x0-24)/4);const sx=x0+Math.floor((x1-x0-n*4)/2);
    for(let i=0;i<n;i++){b.vl(sx+i*4,356,9,CREAM,10);b.vl(sx+i*4+1,356,9,CREAM,7);b.vl(sx+i*4+2,356,9,CREAM,3);b.set(sx+i*4+3,356,DARKM,2);b.set(sx+i*4,355,CREAM,12);b.set(sx+i*4+1,355,CREAM,11)}
    b.hl(sx-6,357,6,CREAM,8);b.hl(sx+n*4,363,6,CREAM,7);b.set(sx-3,356,REDP,9);b.set(sx-3,355,REDP,10)}
  // 踢脚
  for(let x=-720;x<720;x++){b.set(x,365,DARKM,3);b.set(x,364,DARKM,5)}
  // —— 墙裙油漆 ——
  const wains=(x,w)=>{paint(b,x,306,w,58,GREENP,8,{seed:7,wear:.08});for(let i=0;i<w;i++){b.set(x+i,304,GREENP,4);b.set(x+i,305,GREENP,10);if(hash2(x+i,2,3)<.94)b.set(x+i,301,REDP,7)}};
  wains(-720,350);wains(370,350);
  // —— 标语（过梁）——
  const slog=(t,x)=>b.text(t,x,81,REDP,(px,py)=>clamp(b.getS(px,py)-1,3,10),{size:12,scale:2,gap:1,fn:(px,py)=>fbm(px/5,py/4,77,3)>.34||hash2(px>>1,py>>1,5)>.36});
  // 气象观测的"三性"
  slog('代表性',-335);slog('准确性',-196);slog('比较性',112);slog('第七站',248);
  // —— 左端墙：防爆门 ——
  const dx=-566,dy=258,dw=82,dh=108;
  for(let j=-8;j<dh;j++)for(let i=-8;i<dw+8;i++)if(i<0||j<0||i>=dw){const st=(((i+j)%12)+12)%12<6;b.set(dx+i,dy+j,st?SIGNY:BLACK,(st?9:5)-(i>=dw?2:0)+(hash2(i>>1,j>>1,8)<.14?-3:0))}
  b.panel(dx,dy,dw,dh,GREENP,7,3);b.inset(dx+6,dy+6,dw-12,dh-14,GREENP,7,2);
  for(const y of [22,54,84])b.panel(dx+4,dy+y,dw-8,6,DARKM,8,3);
  for(let y=10;y<dh-6;y+=12){bolt(b,dx+3,dy+y);bolt(b,dx+dw-5,dy+y)}
  b.ring(dx+dw/2,dy+45,11,15,DARKM,(u,v)=>9-u*3-v*4);for(let a=0;a<3;a++){const t=a*Math.PI/3+.3;b.line(dx+dw/2-Math.cos(t)*12,dy+45-Math.sin(t)*12,dx+dw/2+Math.cos(t)*12,dy+45+Math.sin(t)*12,DARKM,10)}b.disc(dx+dw/2,dy+45,3.5,3.5,REDP,(u,v)=>9-u*2-v*3);
  b.disc(dx+dw/2,dy+15,6,6,DARKM,(u,v)=>8-u*3-v*3);b.disc(dx+dw/2,dy+15,4,4,DIAL,3);b.set(dx+dw/2-2,dy+13,WHITEP,13);
  b.rect(dx-14,dy+18,6,14,DARKM,5);b.rect(dx-14,dy+64,6,14,DARKM,5);b.hl(dx-14,dy+18,6,DARKM,10);b.hl(dx-14,dy+64,6,DARKM,10);
  b.text('气密门',dx+23,dy+90,WHITEP,11,{size:12});
  anch.doorLamp=[dx+dw/2|0,dy-18];b.panel(dx+dw/2-9,dy-16,18,6,DARKM,7,2);
  // 大号编号
  b.text('07',-470,206,WHITEP,(x,y)=>clamp(b.getS(x,y)+1,5,11),{size:12,scale:5,fn:(px,py)=>fbm(px/7,py/6,31,3)>.37});
  // 风管
  const duct=(x0,x1,y,h)=>{for(let j=0;j<h;j++)for(let x=x0;x<x1;x++){let l=9.5-j/h*5.5+(j===0?4:0)+(j===h-1?-2:0);if(((x%46)+46)%46<3)l+=((x%46+46)%46===1)?2.4:-1.6;l+=(fbm(x/9,j/4,17,2)-.5)*2;b.set(x,y+j,CHROME,Math.round(l)-1)}for(let x=x0;x<x1;x++){b.shade(x,y+h,-3);b.shade(x,y+h+1,-2);b.shade(x,y+h+2,-1)}for(let X=Math.ceil((x0+20)/92)*92;X<x1-30;X+=92){b.panel(X,y+5,26,h-9,DARKM,5,2);for(let k=2;k<24;k+=3)b.vl(X+k,y+7,h-13,BLACK,2)}for(let X=Math.ceil(x0/92)*92+46;X<x1;X+=92){b.vl(X,y-5,5,DARKM,5);b.vl(X+1,y-5,5,DARKM,8)}};
  duct(-720,-392,118,20);duct(392,720,114,12);
  // 时钟排（指针由网页实时画）
  anch.clocks=[];const cl=['协调世界时','本站','北京','莫斯科'];
  cl.forEach((t,i)=>{const cx=-548+i*46,cy=172;b.disc(cx+1,cy+2,16,16,WALLC,3);b.disc(cx,cy,15,15,DARKM,(u,v)=>9-u*3-v*4);b.disc(cx,cy,13,13,CREAM,(u,v)=>12+u*.6+v*.6);for(let k=0;k<12;k++){const a=k*Math.PI/6;b.set(cx+Math.round(Math.sin(a)*10.6),cy-Math.round(Math.cos(a)*10.6),BLACK,k%3?6:1)}
    const w=b.textW(t,8);b.panel(cx-w/2-3,cy+20,w+6,11,DARKM,5,2);b.text(t,Math.round(cx-w/2),cy+18,CREAM,12,{size:8});anch.clocks.push([cx,cy,11])});
  // 管线、阀门、配电箱、消火栓、告示
  pipe(b,-640,142,-640,364,6,GREENP,8);pipe(b,-630,142,-630,364,4,REDP,8);for(const y of [170,230,300]){flange(b,-640,y,6,GREENP,true);flange(b,-630,y+8,4,REDP,true)}valve(b,-628,262);valve(b,-637,284);
  pipe(b,-720,150,-641,150,5,CREAM,7);pipe(b,-382,142,-382,364,5,CREAM,8);flange(b,-382,240,5,CREAM,true);valve(b,-380,270);
  b.panel(-470,300,40,44,GREENP,9,3);b.inset(-466,304,32,36,GREENP,9,1);b.poly([[-450,310],[-443,323],[-457,323]],SIGNY,11);b.vl(-450,314,5,BLACK,1);b.set(-450,320,BLACK,1);b.text('配电',-460,322,WHITEP,12,{size:10});b.set(-436,322,DARKM,12);b.set(-436,323,DARKM,4);
  b.panel(-420,308,28,36,REDP,9,3);b.inset(-417,311,22,30,REDP,8,1);b.text('消',-412,309,WHITEP,13,{size:12});b.text('火',-412,323,WHITEP,13,{size:12});
  // 公告板
  b.panel(-700,196,50,62,WOODB,8,3);b.rect(-697,199,44,56,CARD,7);for(const [x,y,w,h] of [[-694,202,16,20],[-675,204,18,14],[-692,226,20,12],[-670,222,14,22],[-694,242,17,10]]){b.rect(x,y,w,h,PAPER,12);for(let k=3;k<h-1;k+=2)b.hl(x+2,y+k,w-4-(hash2(k,x,1)*5|0),BLACK,8);b.set(x+(w>>1),y,REDP,10)}
  // —— 右端墙：全球站网图 ——
  const mx=390,my=132,mw=200,mh=112;
  b.rect(mx+3,my+4,mw+2,mh+2,WALLC,3);b.panel(mx,my,mw,mh,DARKM,7,3);b.panel(mx+3,my+3,mw-6,mh-6,DARKM,5,-2);b.rect(mx+5,my+5,mw-10,mh-10,DIAL,3);
  for(const [x,y] of [[mx+1,my+1],[mx+mw-3,my+1],[mx+1,my+mh-3],[mx+mw-3,my+mh-3]])bolt(b,x,y);
  anch.map=[mx+6,my+6,mw-12,mh-12];
  b.panel(mx+60,my+mh+3,80,14,CREAM,10,2);b.text('全球站网实况',mx+64,my+mh+2,BLACK,2,{size:12});
  // 图上方的灯罩
  for(let i=0;i<4;i++){const x=mx+18+i*48;b.vl(x+8,124,5,DARKM,8);b.panel(x,128,17,4,GREENP,8,3);b.hl(x+2,132,13,M.E_WARM,12)}
  // 扬声器
  for(const [x,y] of [[606,150],[606,186]]){b.panel(x,y,34,30,DARKM,6,3);b.disc(x+17,y+15,11,11,BLACK,(u,v)=>5-u*2-v*2);b.disc(x+17,y+15,5,5,DARKM,(u,v)=>8-u*3-v*3)}
  // 大功率喇叭
  b.poly([[378,132],[386,128],[386,146],[378,142]],GREENP,9);b.vl(386,127,20,GREENP,12);
  pipe(b,662,128,662,364,6,CREAM,8);pipe(b,672,128,672,364,4,GREENP,8);for(const y of [180,252,310]){flange(b,662,y,6,CREAM,true);flange(b,672,y+6,4,GREENP,true)}valve(b,665,226);
  // 电缆桥架
  for(let x=370;x<720;x++){b.set(x,262,DARKM,9);b.set(x,263,DARKM,5);b.set(x,271,DARKM,8);b.set(x,272,DARKM,4);if(x%8<1)b.vl(x,264,7,DARKM,6);else for(let k=0;k<4;k++)b.set(x,265+k,[BLACK,REDP,DARKM,BLACK][k],[5,7,6,3][k]+(Math.sin(x/9+k)>0?1:0))}
  for(const x of [420,510,600,690]){for(let y=273;y<364;y++){b.set(x,y,BLACK,4);b.set(x+1,y,DARKM,7);b.set(x+2,y,BLACK,3)}}
  b.text('信息无误差',430,282,REDP,(px,py)=>clamp(b.getS(px,py),4,10),{size:12,scale:1,gap:3,fn:(px,py)=>fbm(px/4,py/3,55,2)>.34});
  // —— 光照：窗光 a，灯光 b ——
  for(let y=WY0;y<WY0+WH;y++)for(let x=-WW/2;x<WW/2;x++){
    let a=2.6,l=0;
    // 洞口附近的反射光
    let near=99;for(const [p,q] of BAYS){const d=x<p?p-x:x>=q?x-q+1:0;near=Math.min(near,d)}
    a+=4.2*Math.exp(-near/26)*(y>104&&y<360?1:.5);if(y>=352&&near===0)a=y<353?15:y<355?8:4.4;
    if(y<112&&near===0)a=3.2+(y-80)/32*2.4;
    if(y===109&&near===0)a=9;
    for(const L of LAMPX){const u=(x-L)/74,v=(y-160)/(y>160?210:90);const d=u*u+v*v;l+=8.2*Math.exp(-d*.95)}
    // 灯罩以上较暗
    if(y<128)l*=.42+.58*smooth(88,128,y);
    b.light(x,y,a,Math.min(12,l+1.4))}
  return b}

// 玻璃平面：钢窗框（比墙面略远）
export const GW=760;
export function glassFrame(){const b=new Buf(GW,WH,true).at(GW/2,-WY0);const K=.955,yt=Math.round(292-(292-TOP)*K),yb=Math.round(292+(BOT-292)*K);
  const V=(x,w=3)=>{for(let y=yt;y<yb;y++){b.set(x,y,DARKM,11);for(let k=1;k<w-1;k++)b.set(x+k,y,DARKM,6);b.set(x+w-1,y,DARKM,3)}};
  const Hh=(x0,x1,y,w=3)=>{for(let x=x0;x<x1;x++){b.set(x,y,DARKM,12);for(let k=1;k<w-1;k++)b.set(x,y+k,DARKM,6);b.set(x,y+w-1,DARKM,2)}};
  BAYS.forEach(([p,q],i)=>{const x0=Math.round(p*K)-10,x1=Math.round(q*K)+10; // 两侧多画一些，藏在墩柱后面
    const l=Math.round(p*K),r=Math.round(q*K);Hh(x0,x1,yt,4);Hh(x0,x1,yb-4,4);V(l,4);V(r-4,4);
    const n=i===2?3:2;for(let k=1;k<n;k++)V(Math.round(lerp(l,r,k/n))-1,3);Hh(l,r,318,3);
    // 开启扇把手与铰链
    for(let k=0;k<n;k++){const c=Math.round(lerp(l,r,(k+.5)/n));b.rect(c-3,322,6,2,CHROME,11);b.set(c+2,324,CHROME,6)}
    // 外窗台积雪
    for(let x=l+4;x<r-4;x++){const hgt=2.2+3.4*vnoise(x/9,3,i)+2.4*Math.pow(Math.abs((x-(l+r)/2)/((r-l)/2)),6);for(let k=0;k<hgt;k++)if(!b.getM(x,yb-5-k))b.set(x,yb-5-k,WHITEP,k>hgt-1.4?15:12-(hgt-k)*.4)}
    for(let x=l+4;x<r-4;x++){const hh=1.2*vnoise(x/6,8,i)+.3;for(let k=0;k<hh;k++)if(!b.getM(x,317-k))b.set(x,317-k,WHITEP,14)}
  });
  for(let i=0;i<b.a.length;i++){b.a[i]=b.m[i]===WHITEP?15:9;b.b[i]=b.m[i]===WHITEP?3:6}
  return b}

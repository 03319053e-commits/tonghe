// 窗墙：混凝土墩柱、过梁、端墙与墙上固定物。墙面尺度 1 米 = 25 像素。
import {Buf,rng,clamp,lerp,smooth,vnoise,fbm,hash2,bay} from './lib.mjs';
import {M} from '../../js/scene/materials.js';
const {WALLC,GREENP,DARKM,CREAM,WOODB,BRASS,BLACK,PAPER,REDP,DIAL,WHITEP,SIGNY,CHROME,CARD,TEAL,SNOW}=M;
import {WW,CT,TOP,BOT,BASE,KG,BAYS,PANES,RAIL,LAMPS,LPAR} from '../../js/scene/room.js';
export {WW,TOP,BOT,BASE,BAYS};
export const WY0=16,WH=364;                             // 墙层画布：y 16..380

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
  const b=new Buf(WW,WH,true).at(WW/2,-WY0),X0=-WW/2,X1=WW/2,A=BAYS[0][0]-30,Z=BAYS[2][1]+30;anch.sconces=[];
  // —— 过梁：一根很深的大梁，每隔一段露出梁头 ——
  concrete(b,X0,CT,WW,TOP-CT,{s:7.4,seed:11,bw:7,ph:0,pw:0,holes:false,vert:false,streak:1.1});
  for(let x=X0;x<X1;x++){b.set(x,CT,WALLC,2);b.set(x,CT+1,WALLC,4);b.set(x,TOP-1,WALLC,2);b.set(x,TOP-2,WALLC,4);b.set(x,TOP-3,WALLC,11)}
  for(let x=X0+18;x<X1;x+=74){for(let y=CT+2;y<TOP-3;y++){b.set(x,y,WALLC,3);b.set(x+1,y,WALLC,10)}}
  // —— 端墙 ——
  concrete(b,X0,TOP,A-X0,BASE-TOP,{s:8,seed:21,ph:44,pw:86});concrete(b,Z,TOP,X1-Z,BASE-TOP,{s:8,seed:22,ph:44,pw:86});
  // —— 墩柱：上宽下窄，托着大梁 ——
  const piers=[[A,30],[BAYS[0][1],32],[BAYS[1][1],32],[BAYS[2][1],30]];
  for(const [x,w] of piers){const fl=y=>Math.round(15*Math.pow(Math.max(0,1-(y-TOP)/44),2.1));
    for(let y=TOP;y<BASE;y++){const f=fl(y);for(let X=x-f;X<x+w+f;X++){const u=(X-x+f)/(w+f*2),rib=((X-x)%8+8)%8;let l=8.6-u*2.4+(fbm(X/9,y/26,31+x,3)-.5)*2.8+(hash2(X>>1,y,33)<.04?-1.4:0);if(rib===0)l-=2.4;else if(rib===1)l+=1.2;if(((y-TOP)%58)<1)l-=2;const r=vnoise(X/2.6,x,35);if(r>.66)l-=(r-.66)*8*(1-(y-TOP)/300);b.set(X,y,WALLC,Math.round(clamp(l,2,13)))}
      b.set(x-f,y,WALLC,11);b.set(x-f+1,y,WALLC,10);b.set(x+w+f-1,y,WALLC,3);b.set(x+w+f-2,y,WALLC,5)}
    for(let X=x-15;X<x+w+15;X++){b.set(X,TOP,WALLC,3);b.set(X,TOP+1,WALLC,5)}}
  // —— 旗：藏红，站徽是一只风杯和一圈风向 ——
  for(const [x,w] of [piers[1],piers[2]]){const X=x+5,W=w-10,y0=TOP+34,h=150;for(let y=0;y<h;y++){for(let i=0;i<W;i++){const v=Math.min(i,W-1-i);if(y>h-8&&v<y-h+8)continue;const fold=Math.sin(i/W*9.4+y*.018)*1.5;let l=7.6+fold-(y/h)*1.4+(hash2(i>>1,y>>1,71)<.07?-1:0);if(i===0)l+=2;if(i===W-1)l-=2.4;b.set(X+i,y0+y,REDP,Math.round(l))}}
    b.panel(X-3,y0-4,W+6,4,DARKM,8,3);for(const s of[3,W-4])for(let y=0;y<h-9;y++)b.set(X+s,y0+y,BRASS,y%2?7:9);
    const cx=X+W/2,cy=y0+40;b.ring(cx,cy,6.2,7.4,CREAM,9);for(let k=0;k<3;k++){const a=k*2.094-1.571;for(let q=1;q<5;q++)b.set(cx+Math.cos(a)*q-.5,cy+Math.sin(a)*q-.5,CREAM,10);b.disc(cx+Math.cos(a)*5-.2,cy+Math.sin(a)*5-.2,1.7,1.7,CREAM,11)}
    '第七站'.split('').forEach((c,i)=>b.text(c,Math.round(cx-6),y0+58+i*15,CREAM,(px,py)=>9,{size:12}))}
  // —— 窗台墙：一段暖气片，一段管子，一段光墙 ——
  BAYS.forEach(([x0,x1],i)=>{concrete(b,x0,BOT,x1-x0,14,{s:6.4,seed:41+x0,bw:8,ph:0,pw:0,holes:false,streak:.3});
    for(let x=x0;x<x1;x++){b.set(x,BOT,WALLC,14);b.set(x,BOT+1,WALLC,10);b.set(x,BOT+2,WALLC,3)}
    for(const [f,n]of[[[.10,22]],[[.07,20],[.62,26]],[[.52,24]]][i]){const sx=Math.round(lerp(x0,x1,f));for(let k=0;k<n;k++){b.vl(sx+k*4,BOT+4,9,GREENP,10);b.vl(sx+k*4+1,BOT+4,9,GREENP,7);b.vl(sx+k*4+2,BOT+4,9,GREENP,3);b.set(sx+k*4+3,BOT+4,DARKM,2);b.set(sx+k*4,BOT+3,GREENP,12);b.set(sx+k*4+1,BOT+3,GREENP,11)}b.set(sx-3,BOT+4,REDP,9);b.set(sx-3,BOT+3,REDP,10);b.hl(sx-7,BOT+5,7,GREENP,8)}
    pipe(b,x0,BOT+9,x1,BOT+9,3,GREENP,5)});
  // 踢脚
  for(let x=X0;x<X1;x++){b.set(x,BASE-1,DARKM,2);b.set(x,BASE-2,DARKM,4)}
  // —— 墙裙油漆 ——
  const wains=(x,w)=>{paint(b,x,300,w,64,GREENP,7,{seed:7,wear:.08});for(let i=0;i<w;i++){b.set(x+i,298,GREENP,3);b.set(x+i,299,GREENP,9);if(hash2(x+i,2,3)<.95){b.set(x+i,294,REDP,7);b.set(x+i,295,REDP,6)}}};
  wains(X0,A-X0);wains(Z,X1-Z);
  // —— 标语（过梁）：气象观测的“三性” ——
  const slog=(t,x,y,k=2,m=REDP,th=.34,ds=-1)=>b.text(t,x,y,m,(px,py)=>clamp(b.getS(px,py)+ds,3,12),{size:12,scale:k,gap:1,fn:(px,py)=>fbm(px/5,py/4,77,3)>th||hash2(px>>1,py>>1,5)>.36});
  slog('代表性',-438,28);slog('准确性',-198,28);slog('比较性',360,28);
  // —— 左端墙：防爆门、大号编号 ——
  slog('07',-902,62,9,WHITEP,.36,1);
  const dx=-812,dy=246,dw=94,dh=120;
  for(let j=-9;j<dh;j++)for(let i=-9;i<dw+9;i++)if(i<0||j<0||i>=dw){const st=(((i+j)%14)+14)%14<7;b.set(dx+i,dy+j,st?REDP:DARKM,(st?8:4)-(i>=dw?2:0)+(hash2(i>>1,j>>1,8)<.14?-3:0))}
  b.panel(dx,dy,dw,dh,GREENP,7,3);b.inset(dx+7,dy+7,dw-14,dh-16,GREENP,6,2);
  for(const y of [24,60,94])b.panel(dx+4,dy+y,dw-8,7,DARKM,8,3);
  for(let y=10;y<dh-6;y+=12){bolt(b,dx+3,dy+y);bolt(b,dx+dw-5,dy+y)}
  b.ring(dx+dw/2,dy+50,12,16,DARKM,(u,v)=>9-u*3-v*4);for(let a=0;a<3;a++){const t=a*Math.PI/3+.3;b.line(dx+dw/2-Math.cos(t)*13,dy+50-Math.sin(t)*13,dx+dw/2+Math.cos(t)*13,dy+50+Math.sin(t)*13,DARKM,10)}b.disc(dx+dw/2,dy+50,4,4,REDP,(u,v)=>9-u*2-v*3);
  b.disc(dx+dw/2,dy+15,7,6,DARKM,(u,v)=>8-u*3-v*3);b.disc(dx+dw/2,dy+15,5,4,DIAL,3);b.set(dx+dw/2-2,dy+13,WHITEP,13);
  b.rect(dx-15,dy+20,6,15,DARKM,5);b.rect(dx-15,dy+72,6,15,DARKM,5);b.hl(dx-15,dy+20,6,DARKM,10);b.hl(dx-15,dy+72,6,DARKM,10);
  b.text('气密门',dx+29,dy+100,WHITEP,10,{size:12});
  anch.doorLamp=[dx+dw/2|0,dy-20];b.panel(dx+dw/2-9,dy-18,18,6,DARKM,7,2);
  // 风管
  const duct=(x0,x1,y,h)=>{for(let j=0;j<h;j++)for(let x=x0;x<x1;x++){let l=8.6-j/h*5.6+(j===0?4:0)+(j===h-1?-2:0);if(((x%58)+58)%58<3)l+=((x%58+58)%58===1)?2.4:-1.6;l+=(fbm(x/9,j/4,17,2)-.5)*2;b.set(x,y+j,CHROME,Math.round(l)-1)}for(let x=x0;x<x1;x++){b.shade(x,y+h,-3);b.shade(x,y+h+1,-2);b.shade(x,y+h+2,-1)}for(let X=Math.ceil((x0+20)/116)*116;X<x1-30;X+=116){b.panel(X,y+5,30,h-9,DARKM,5,2);for(let k=2;k<28;k+=3)b.vl(X+k,y+7,h-13,BLACK,2)}};
  duct(X0,A-22,184,17);duct(Z+20,X1,70,20);
  // 时钟排（指针由网页实时画）
  anch.clocks=[];['协调世界时','本站','北京','莫斯科'].forEach((t,i)=>{const cx=i&1?-632:-680,cy=i<2?96:146;b.disc(cx+1,cy+2,16,16,WALLC,3);b.disc(cx,cy,15,15,DARKM,(u,v)=>9-u*3-v*4);b.disc(cx,cy,13,13,CREAM,(u,v)=>11.4+u*.6+v*.6);for(let k=0;k<12;k++){const a=k*Math.PI/6;b.set(cx+Math.round(Math.sin(a)*10.6),cy-Math.round(Math.cos(a)*10.6),BLACK,k%3?6:1)}
    const w=b.textW(t,8);b.panel(cx-w/2-3,cy+17,w+6,11,DARKM,5,2);b.text(t,Math.round(cx-w/2),cy+15,CREAM,12,{size:8});anch.clocks.push([cx,cy,11])});
  // 管线、阀门、配电箱、消火栓、告示
  pipe(b,-914,84,-914,364,7,GREENP,8);pipe(b,-903,84,-903,364,4,REDP,8);for(const y of [120,230,300]){flange(b,-914,y,7,GREENP,true);flange(b,-903,y+8,4,REDP,true)}valve(b,-901,262);valve(b,-911,284);
  pipe(b,-604,92,-604,364,5,GREENP,8);flange(b,-604,240,5,GREENP,true);valve(b,-602,274);
  b.panel(-700,300,42,46,GREENP,9,3);b.inset(-696,304,34,38,GREENP,9,1);b.poly([[-679,310],[-672,323],[-686,323]],SIGNY,10);b.vl(-679,314,5,BLACK,1);b.set(-679,320,BLACK,1);b.text('配电',-689,324,WHITEP,11,{size:10});b.set(-665,322,DARKM,12);b.set(-665,323,DARKM,4);
  b.panel(-646,310,28,36,REDP,9,3);b.inset(-643,313,22,30,REDP,8,1);b.text('消',-638,311,WHITEP,12,{size:12});b.text('火',-638,325,WHITEP,12,{size:12});
  // 公告板
  b.panel(-886,206,56,66,WOODB,8,3);b.rect(-883,209,50,60,CARD,6);for(const [x,y,w,h] of [[-880,212,16,20],[-861,214,20,14],[-878,236,22,12],[-854,232,16,24],[-880,252,19,12]]){b.rect(x,y,w,h,PAPER,11);for(let k=3;k<h-1;k+=2)b.hl(x+2,y+k,w-4-(hash2(k,x,1)*5|0),BLACK,8);b.set(x+(w>>1),y,REDP,10)}
  // —— 右端墙：全球站网图 ——
  slog('气象',802,40,5,REDP,.38);
  const mx=628,my=124,mw=200,mh=112;
  b.rect(mx+3,my+4,mw+2,mh+2,WALLC,3);b.panel(mx-4,my-4,mw+8,mh+8,DARKM,7,3);b.panel(mx+3,my+3,mw-6,mh-6,DARKM,5,-2);b.rect(mx+5,my+5,mw-10,mh-10,DIAL,3);
  for(const [x,y] of [[mx-1,my-1],[mx+mw-1,my-1],[mx-1,my+mh-1],[mx+mw-1,my+mh-1]])bolt(b,x,y);
  anch.map=[mx+6,my+6,mw-12,mh-12];
  b.panel(mx+60,my+mh+8,80,14,CREAM,11,2);b.text('全球站网实况',mx+64,my+mh+7,BLACK,2,{size:12});
  for(let i=0;i<4;i++){const x=mx+18+i*48;b.vl(x+8,my-18,8,DARKM,8);b.panel(x,my-11,17,4,GREENP,8,3);b.hl(x+2,my-7,13,M.E_WARM,11)}anch.maplamps=[mx+26,my-6,48,4];
  // 扬声器
  for(const [x,y] of [[858,150],[858,188]]){b.panel(x,y,34,32,DARKM,6,3);b.disc(x+17,y+16,12,12,BLACK,(u,v)=>5-u*2-v*2);b.disc(x+17,y+16,5,5,DARKM,(u,v)=>8-u*3-v*3)}
  pipe(b,906,92,906,364,7,GREENP,8);pipe(b,917,92,917,364,4,CREAM,7);for(const y of [180,252,310]){flange(b,906,y,7,GREENP,true);flange(b,917,y+6,4,CREAM,true)}valve(b,909,226);
  // 电缆桥架
  for(let x=Z+2;x<X1;x++){b.set(x,262,DARKM,9);b.set(x,263,DARKM,5);b.set(x,271,DARKM,8);b.set(x,272,DARKM,4);if(((x%8)+8)%8<1)b.vl(x,264,7,DARKM,6);else for(let k=0;k<4;k++)b.set(x,265+k,[BLACK,REDP,DARKM,BLACK][k],[5,6,6,3][k]+(Math.sin(x/9+k)>0?1:0))}
  for(const x of [640,752,840]){for(let y=273;y<364;y++){b.set(x,y,BLACK,4);b.set(x+1,y,DARKM,7);b.set(x+2,y,BLACK,3)}}
  slog('信息无误差',676,276,1,CREAM,.26,3);
  // 壁灯：罩着铁丝笼的小灯
  for(const [x,y] of [[-598,186],[-716,236],[610,250],[884,244]]){b.panel(x-4,y-3,9,4,DARKM,8,3);b.rect(x-3,y+1,7,6,M.E_WARM,11);b.vl(x-1,y+1,6,DARKM,6);b.vl(x+2,y+1,6,DARKM,6);b.hl(x-3,y+7,7,DARKM,5);anch.sconces.push([x,y+4])}
  // —— 光照：窗光 a，灯光 b。灯下一团亮，灯与灯之间真的暗下去 ——
  for(let y=WY0;y<WY0+WH;y++)for(let x=X0;x<X1;x++){let near=99;for(const [p,q] of BAYS){const d=x<p?p-x:x>=q?x-q+1:0;near=Math.min(near,d)}
    let a=1+6.4*Math.exp(-near/11)+2.2*Math.exp(-near/46)+2*Math.exp(-Math.max(0,near===99?Math.max(BAYS[0][0]-x,x-BAYS[2][1]):near)/210)*(y>TOP?1:.4);if(y<TOP-4)a=near===0?1.2+(y-CT)/36*1.6:.8;if(y>=TOP-4&&y<TOP&&near===0)a=8;if(y>=BOT&&near===0)a=y<BOT+1?15:y<BOT+3?8:3.4;
    let l=0;for(const L of LAMPS){const X=L/LPAR*(1.02+Math.max(0,Math.abs(L)-575)/575*.09),u=(x-X)/(y>150?64+(y-150)*.16:46),v=(y-158)/(y>158?170:54);l+=9.6*Math.exp(-(u*u+v*v)*1.15)}
    for(const [sx,sy] of anch.sconces){const d=Math.hypot(x-sx,(y-sy-10)*.72);l+=9*Math.exp(-d*d/520)}
    // 编号、标牌、气密门各补一点光，免得认不出字
    for(const [cx,cy,rx,ry,k]of[[-846,118,62,58,5],[mx+100,my+mh+15,58,13,6.5],[712,284,52,12,5],[dx+47,dy+44,58,66,5],[dx+47,dy+107,34,12,3.4]]){const q=((x-cx)/rx)**2+((y-cy)/ry)**2;if(q<6)l+=k*Math.exp(-q)}
    if(x>mx-14&&x<mx+mw+14&&y>my-10&&y<my+mh+30)l+=6.4*Math.exp(-Math.pow((y-my)/60,2))*(.72+.28*Math.cos((x-mx-26)/48*6.283));
    b.light(x,y,a,Math.min(14,l+.4))}
  return b}

// 玻璃平面：钢窗框（比墙面略远）
export const GW=1140;
export function glassFrame(){const b=new Buf(GW,WH,true).at(GW/2,-WY0),K=KG,Y=y=>Math.round(292+(y-292)*K),yt=Y(TOP),yb=Y(BOT);
  const V=(x,w)=>{for(let y=yt;y<yb;y++){b.set(x,y,DARKM,11);for(let k=1;k<w-1;k++)b.set(x+k,y,DARKM,k===1?7:5);b.set(x+w-1,y,DARKM,2);if((y-yt)%46===20){b.set(x+(w>>1),y,DARKM,12);b.set(x+(w>>1),y+1,DARKM,3)}}};
  const Hh=(x0,x1,y,w)=>{for(let x=x0;x<x1;x++){b.set(x,y,DARKM,12);for(let k=1;k<w-1;k++)b.set(x,y+k,DARKM,k===1?7:5);b.set(x,y+w-1,DARKM,2)}};
  BAYS.forEach(([p,q],i)=>{const l=Math.round(p*K),r=Math.round(q*K),P=PANES[i].map(v=>Math.round(v*K));Hh(l-30,r+30,yt-2,7);Hh(l-30,r+30,yb-5,5);V(l,6);V(r-6,6);for(let k=1;k<P.length-1;k++)V(P[k]-2,5);
    for(const y of RAIL)Hh(l,r,Y(y),y===RAIL[0]?4:3);
    for(let k=0;k+1<P.length;k++){const a=P[k]+4,c=P[k+1]-4,w=c-a,m=(a+c)/2|0;
      if(w<56){// 通往外廊的窄门
        const y0=Y(RAIL[0])+5;b.rect(P[k]+3,y0,2,yb-y0-4,DARKM,6);b.rect(c-1,y0,3,yb-y0-4,DARKM,4);b.box(a+1,y0+2,w-2,yb-y0-8,DARKM,7);b.rect(a+2,yb-34,w-4,28,GREENP,5);b.panel(a+4,yb-32,w-8,24,GREENP,6,2);b.rect(a+w-9,Y(238),3,9,CHROME,9);b.set(a+w-8,Y(238)+3,CHROME,13);b.text('外廊',m-11,yb-28,CREAM,8,{size:10})}
      else{b.rect(m-4,Y(RAIL[1])+4,8,2,CHROME,9);b.set(m+3,Y(RAIL[1])+6,CHROME,6);if((k+i)%2===0){b.line(m,Y(RAIL[0])-2,m,Y(RAIL[0])-7,CHROME,8);b.rect(m-3,Y(RAIL[0])-9,7,2,CHROME,7)}}}
    // 外窗台积雪
    for(let x=l+6;x<r-6;x++){const hgt=2.4+3.8*vnoise(x/11,3,i)+3*Math.pow(Math.abs((x-(l+r)/2)/((r-l)/2)),6);for(let k=0;k<hgt;k++)if(!b.getM(x,yb-6-k))b.set(x,yb-6-k,WHITEP,k>hgt-1.4?15:12-(hgt-k)*.4)}
    for(let x=l+6;x<r-6;x++){const hh=1.2*vnoise(x/6,8,i)+.3;for(let k=0;k<hh;k++)if(!b.getM(x,Y(RAIL[1])-1-k))b.set(x,Y(RAIL[1])-1-k,WHITEP,14)}});
  for(let i=0;i<b.a.length;i++){b.a[i]=b.m[i]===WHITEP?14:6;b.b[i]=b.m[i]===WHITEP?2:3}
  return b}

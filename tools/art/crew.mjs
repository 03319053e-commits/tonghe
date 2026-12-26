// 会走动的人：实习生（控制台前，侧面行走八帧、正面站立、端茶、抱箱子），以及机务转过身来的正面
import {Buf,clamp,lerp,vnoise,hash2} from './lib.mjs';
import {M} from '../../js/scene/materials.js';
const {TEAL,NAVY,SKIN,HAIR,REDP,BLACK,DARKM,WHITEP,CARD,CHROME,CREAM,PAPER,KHAKI,WOODB,SIGNY}=M;
class LB extends Buf{constructor(w,h){super(w,h,true);this.ca=6;this.cb=8}
  set(x,y,m,s){const i=this.idx(x,y);if(i<0)return;this.m[i]=m;this.s[i]=clamp(Math.round(s),0,15);const A=typeof this.ca==='function'?this.ca(x,y):this.ca,B=typeof this.cb==='function'?this.cb(x,y):this.cb;this.a[i]=clamp(Math.round(A),0,15);this.b[i]=clamp(Math.round(B),0,15)}
  lit(a,b){this.ca=a;this.cb=b;return this}}
// 轮廓光：上缘受窗光和顶灯，两侧受窗光
function rim(b,top=12,side=9){const w=b.w,h=b.h,m=b.m;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i])continue;const up=y===0||!m[i-w],lf=x===0||!m[i-1],rt=x===w-1||!m[i+1];if(up){b.a[i]=Math.max(b.a[i],top);b.b[i]=Math.max(b.b[i],12)}else if(lf||rt)b.a[i]=Math.max(b.a[i],side)}}
// 有粗细的肢体：两端半径不同的胶囊，左上受光
function limb(b,x0,y0,x1,y1,r0,r1,m,s,k=2.2){const R=Math.max(r0,r1)+1,dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1;for(let y=Math.floor(Math.min(y0,y1)-R);y<=Math.max(y0,y1)+R;y++)for(let x=Math.floor(Math.min(x0,x1)-R);x<=Math.max(x0,x1)+R;x++){const t=clamp(((x+.5-x0)*dx+(y+.5-y0)*dy)/L,0,1),px=x0+dx*t,py=y0+dy*t,r=lerp(r0,r1,t),ux=(x+.5-px)/r,uy=(y+.5-py)/r,d=ux*ux+uy*uy;if(d>1)continue;b.set(x,y,m,s-ux*k-uy*k*.55-(d>.8?.8:0))}}

const COAT=TEAL,PANT=NAVY;
// 头，侧面朝右
function headSide(b,cx,cy,talk){b.rect(cx-3,cy+6,6,6,SKIN,6);
  for(let y=-9;y<=9;y++)for(let x=-8;x<=8;x++){const w=y<3?7.6:7.6-(y-3)*.62;const u=(x-(y>3?1:0))/w,v=y/9.4;if(u*u+v*v>1)continue;b.set(cx+x,cy+y,SKIN,9.6-u*1.4-v*2.2)}
  b.rect(cx+8,cy,1,3,SKIN,11);b.set(cx+8,cy+3,SKIN,7);b.rect(cx+7,cy-1,1,1,SKIN,10);
  // 头发：后脑、鬓角、翘起来的一撮
  for(let y=-11;y<=4;y++)for(let x=-10;x<=8;x++){const u=(x+.6)/8.9,v=(y+1.2)/9.8;if(u*u+v*v>1)continue;if(x>2.5&&y>-4.6)continue;if(x>-1.5&&y>-2.5)continue;b.set(cx+x,cy+y,HAIR,7.5-u*1.6-v*2.6+(hash2(x>>1,y,3)<.25?1.6:0))}
  for(const [x,y] of [[-3,-11],[-2,-11],[-1,-11],[-3,-12],[-2,-12],[-4,-11],[-4,-12],[-5,-12],[-2,-13]])b.set(cx+x,cy+y,HAIR,9);
  b.rect(cx-2,cy,3,4,SKIN,8);b.set(cx-1,cy+1,SKIN,5); // 耳朵
  // 眼镜
  b.rect(cx+4,cy-1,2,2,BLACK,2);b.hl(cx+2,cy-2,6,BLACK,5);b.hl(cx+3,cy+2,5,BLACK,5);b.vl(cx+2,cy-1,3,BLACK,5);b.set(cx+5,cy-1,WHITEP,14);
  if(talk){b.rect(cx+5,cy+5,3,2,BLACK,3)}else b.hl(cx+5,cy+5,3,SKIN,4)}
// 头，正面
function headFront(b,cx,cy,{talk=0,blink=0,look=0}={}){b.rect(cx-3,cy+7,7,6,SKIN,6);b.rect(cx-3,cy+7,7,2,SKIN,4);
  for(let y=-10;y<=10;y++)for(let x=-8;x<=8;x++){const w=y<2?7.8:7.8-(y-2)*.50;const u=x/w,v=y/10;if(u*u*.92+v*v>1)continue;b.set(cx+x,cy+y,SKIN,10-u*1.7-v*1.6-(y>7?1:0))}
  b.rect(cx-9,cy-1,2,4,SKIN,9);b.rect(cx+8,cy-1,2,4,SKIN,7);
  for(let y=-13;y<=-1;y++)for(let x=-10;x<=10;x++){const u=x/9.2,v=(y+1.4)/10.4;if(u*u+v*v>1)continue;const fr=-5.6+Math.abs(Math.sin((x+3)*.7))*1.7;if(y>fr&&Math.abs(x)<7)continue;if(y>-3&&Math.abs(x)<8)continue;b.set(cx+x,cy+y,HAIR,7.8-u*1.8-v*2.4+(hash2(x>>1,y,5)<.22?1.6:0))}
  for(const [x,y] of [[0,-12],[1,-12],[2,-12],[1,-13],[2,-13],[3,-12],[3,-13],[3,-14],[4,-14]])b.set(cx+x,cy+y,HAIR,9);
  for(const s of [-1,1]){const x=cx+(s<0?-6:2);b.box(x,cy-2,5,5,BLACK,5);if(blink)b.hl(x+1,cy+1,3,SKIN,4);else{b.rect(x+1,cy-1,3,3,SKIN,12);b.rect(x+2+look,cy-1,1,3,BLACK,2);b.rect(x+1+(look>0?1:look<0?0:1),cy-1,2,2,BLACK,2);b.set(x+1+(look>0?1:0),cy-1,WHITEP,14)}b.hl(x+(s<0?0:1),cy-4,4,HAIR,5)}
  b.set(cx,cy-1,BLACK,5);b.set(cx+1,cy-1,BLACK,5);b.vl(cx+1,cy+1,2,SKIN,6);b.set(cx,cy+3,SKIN,7);
  if(talk===1)b.rect(cx-1,cy+5,4,2,BLACK,3);else if(talk===2){b.rect(cx-1,cy+5,3,3,BLACK,3);b.hl(cx-1,cy+5,3,WHITEP,11)}else{b.hl(cx-2,cy+6,5,SKIN,4);b.set(cx+3,cy+5,SKIN,5)}}
const scarf=(b,x,y,w)=>{b.rect(x,y,w,5,REDP,9);b.hl(x,y,w,REDP,12);b.hl(x,y+4,w,REDP,5);for(let i=0;i<w;i+=3)b.vl(x+i,y+1,3,REDP,7)};
// 棉外套：横向绗缝
const quilt=(b,pts,s,sway=0)=>b.poly(pts,COAT,(x,y)=>s-(x>3?(x-3)*.32:0)-(((y+200)%7)===0?2.6:((y+200)%7)===1?-1:0)+(vnoise(x/2.4,y/3,4)-.5)*1.4);

export function walker(){const fr={};
  const leg=(b,ph,l,bob)=>{const a=Math.sin(ph)*.52,kn=Math.max(0,Math.cos(ph))*.86+.06,hx=-.5,hy=-45-bob,kx=hx+Math.sin(a)*21,ky=hy+Math.cos(a)*21,a2=a-kn,fx=kx+Math.sin(a2)*20,fy=Math.min(-4,ky+Math.cos(a2)*20);limb(b,hx,hy,kx,ky,5.2,4.2,PANT,l);limb(b,kx,ky,fx,fy,4.0,3.1,PANT,l-.6);
    const tilt=kn>.45?2:0;b.poly([[fx-4,fy-3],[fx+3,fy-3],[fx+9,fy+1+tilt*.4],[fx+9,fy+4],[fx-4,fy+4-tilt]],BLACK,(x,y)=>y>fy+2.4?3:8-(x-fx)*.12)};
  const armS=(b,ph,l,bob)=>{const a=Math.sin(ph)*.52,sx=-1,sy=-71-bob,ex=sx+Math.sin(a)*13,ey=sy+Math.cos(a)*13,a2=a+.42,hx=ex+Math.sin(a2)*12,hy=ey+Math.cos(a2)*12;limb(b,sx,sy,ex,ey,4.0,3.6,COAT,l);limb(b,ex,ey,hx,hy,3.5,3.0,COAT,l-.3);limb(b,hx,hy,hx+Math.sin(a2)*2.4,hy+2.4,2.3,2.2,SKIN,9)};
  const trunk=(b,bob)=>{quilt(b,[[-7,-76-bob],[5,-76-bob],[8,-68-bob],[8.5,-50-bob],[8,-39-bob],[-8,-39-bob],[-9,-52-bob],[-9,-68-bob]],9);b.hl(-8,-40-bob,16,COAT,4);b.vl(6,-70-bob,28,COAT,12)};
  for(let f=0;f<8;f++){const p=f/8*Math.PI*2,bob=Math.abs(Math.sin(p))*2.1;
    for(const box of [0,1]){const b=new LB(60,108).at(28,103);b.lit(6,8);if(!box)armS(b,p,5.5,bob);leg(b,p+Math.PI,5.4,bob);leg(b,p,7.4,bob);trunk(b,bob);
      const tx=-10-Math.sin(p)*1.5;limb(b,-6,-74-bob,tx,-62-bob+Math.cos(p*2)*1.5,2.6,2.2,REDP,8);scarf(b,-6,-78-bob,12);headSide(b,2,-88-bob,0);
      if(box){b.panel(8,-66-bob,17,17,CARD,9,2);b.rect(8,-59-bob,17,2,CARD,6);b.hl(14,-66-bob,4,CARD,13);limb(b,-1,-71-bob,4,-58-bob,4,3.6,COAT,9);limb(b,4,-58-bob,14,-53-bob,3.5,3,COAT,9);limb(b,14,-52-bob,17,-51-bob,2.4,2.2,SKIN,10)}else armS(b,p+Math.PI,9.2,bob);
      rim(b);fr[(box?'box':'walk')+f]=b}}
  // 正面：呼吸两帧、眨眼、说话两帧；端茶一套
  const front=(o)=>{const b=new LB(60,108).at(28,103);b.lit(6,8);const br=o.br?1:0;
    for(const s of [-1,1]){limb(b,s*4.6,-44,s*4.8,-22,5.0,4.2,PANT,s<0?7.4:5.6);limb(b,s*4.8,-22,s*5,-5,4.0,3.4,PANT,s<0?6.8:5);b.poly([[s*5-4,-6],[s*5+4,-6],[s*5+4.6,0],[s*5-4.6,0]],BLACK,(x,y)=>y>-2?3:7)}
    quilt(b,[[-8,-75-br],[8,-75-br],[12,-70-br],[11.5,-50],[11,-39],[-11,-39],[-11.5,-50],[-12,-70-br]],9.4);b.vl(0,-72,33,COAT,4);b.vl(1,-72,33,COAT,12);b.hl(-11,-40,22,COAT,4);for(const s of [-1,1]){b.hl(s<0?-9:4,-50,6,COAT,4);b.hl(s<0?-9:4,-51,6,COAT,12)}
    if(o.mug){limb(b,-11,-70-br,-13,-57,4,3.6,COAT,9.4);limb(b,-13,-57,-4,-59-br,3.5,3,COAT,9.6);limb(b,11,-70-br,13,-57,4,3.6,COAT,6.8);limb(b,13,-57,5,-59-br,3.5,3,COAT,7);b.rect(-3,-66-br,7,8,CREAM,11);b.hl(-3,-66-br,7,CREAM,14);b.hl(-3,-60-br,7,REDP,9);b.vl(4,-64-br,4,CREAM,8);limb(b,-3,-60-br,-2,-59-br,2.3,2.3,SKIN,10);limb(b,4,-60-br,5,-59-br,2.3,2.3,SKIN,8)}
    else if(o.clip){limb(b,11,-70-br,13,-56,4,3.6,COAT,6.8);limb(b,13,-56,14,-45,3.4,3,COAT,6.4);limb(b,14,-43,14,-42,2.4,2.3,SKIN,8);limb(b,-11,-70-br,-13,-57,4,3.6,COAT,9.4);limb(b,-13,-57,-7,-53,3.5,3,COAT,9.6);b.panel(-10,-64,13,17,WOODB,9,2);b.rect(-9,-62,11,14,PAPER,12);b.rect(-6,-65,5,3,CHROME,10);for(let i=0;i<5;i++)b.hl(-8,-60+i*2,5+(i*3)%5,BLACK,7);limb(b,-6,-49,-5,-48,2.3,2.2,SKIN,10)}
    else for(const s of [-1,1]){limb(b,s*11,-70-br,s*13,-57,4,3.6,COAT,s<0?9.4:6.8);limb(b,s*13,-57,s*12.5,-45,3.5,3,COAT,s<0?9:6.4);limb(b,s*12.5,-43,s*12.4,-42,2.4,2.3,SKIN,s<0?10:8)}
    limb(b,4,-73-br,6,-60,2.8,2.4,REDP,8);scarf(b,-7,-78-br,14);headFront(b,0,-89-br,o);rim(b);return b};
  const F=(n,o)=>{fr[n+'0']=front({...o});fr[n+'1']=front({...o,br:1});fr[n+'b']=front({...o,blink:1});fr[n+'t']=front({...o,talk:1});fr[n+'u']=front({...o,talk:2,br:1})};
  F('st',{});F('mug',{mug:1});F('clip',{clip:1});return fr}

// 机务：转过身来的正面（墙面尺度，高 46），护耳皮帽、大胡子
export function eino(){const fr={};
  for(const [k,o] of [['front0',{}],['front1',{br:1}],['frontb',{blink:1}],['frontt',{talk:1}]]){const b=new LB(26,50).at(13,48),br=o.br?1:0;b.lit(6,8);
    b.rect(-5,-7,4,7,BLACK,6);b.rect(1,-7,4,7,BLACK,5);b.poly([[-7,-33],[7,-33],[8,-6],[-8,-6]],KHAKI,(x,y)=>8.4-(x>4?2.2:0)-(x===0?2.4:0)+(vnoise(x/2,y/5,1)-.5)*2);b.vl(0,-32,26,KHAKI,4);
    b.poly([[-7,-35-br],[7,-35-br],[9,-31-br],[9,-17],[-9,-17],[-9,-31-br]],KHAKI,(x,y)=>8.6-(x>5?2:0)-(x<-6?1:0)-(x===0?2.5:0));b.hl(-7,-22,14,BLACK,6);b.rect(-1,-23,3,3,M.BRASS,11);b.rect(-9,-17,3,3,SKIN,9);b.rect(6,-17,3,3,SKIN,7);
    for(const y of [-30,-27])b.set(1,y,M.BRASS,12);b.rect(5,-20,3,5,CHROME,8);
    b.rect(-2,-37-br,5,3,SKIN,6);b.disc(.5,-40.5-br,5,5.4,SKIN,(u,v)=>10-u*1.6-v*1.4);
    // 胡子
    for(let y=-39;y<=-35;y++)for(let x=-5;x<=5;x++){const w=y<-37?5:4-(y+37)*.9;if(Math.abs(x)>w)continue;if(y===-39&&Math.abs(x)<3)continue;b.set(x,y-br,HAIR,8.6-(x>2?2:0)+(hash2(x,y,2)<.3?1.6:0))}
    if(o.talk)b.rect(-1,-38-br,3,2,BLACK,3);else b.hl(-1,-38-br,3,SKIN,5);
    for(const x of [-3,2]){if(o.blink)b.hl(x,-41-br,2,SKIN,5);else{b.set(x+(x<0?1:0),-41-br,BLACK,2);b.set(x+(x<0?0:1),-41-br,WHITEP,13)}b.hl(x,-43-br,2,HAIR,7)}b.set(0,-40-br,SKIN,12);b.set(0,-39-br,SKIN,7);
    b.rect(-6,-48-br,13,5,NAVY,7);b.hl(-5,-49-br,11,NAVY,10);b.rect(-6,-45-br,13,2,NAVY,10);b.rect(-7,-44-br,2,7,NAVY,8);b.rect(6,-44-br,2,7,NAVY,5);b.rect(0,-46-br,2,2,M.BRASS,12);rim(b,13,10);fr[k]=b}
  return fr}

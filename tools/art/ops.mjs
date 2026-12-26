// 人物、猫、吊灯、探空气球等独立小图。每个返回带光照平面的缓冲与锚点。
import {Buf,rng,clamp,lerp,vnoise,fbm,hash2} from './lib.mjs';
import {M} from '../../js/scene/materials.js';
const {GREENP,DARKM,CREAM,WOODB,BRASS,BLACK,PAPER,REDP,WHITEP,CHROME,NAVY,KHAKI,FELT,SKIN,HAIR,FUR,TEAL,CARD}=M;
class LB extends Buf{constructor(w,h){super(w,h,true);this.ca=6;this.cb=8}
  set(x,y,m,s){const i=this.idx(x,y);if(i<0)return;this.m[i]=m;this.s[i]=clamp(Math.round(s),0,15);const A=typeof this.ca==='function'?this.ca(x,y):this.ca,B=typeof this.cb==='function'?this.cb(x,y):this.cb;this.a[i]=clamp(Math.round(A),0,15);this.b[i]=clamp(Math.round(B),0,15)}
  lit(a,b){this.ca=a;this.cb=b;return this}}
// 轮廓光：上缘与两侧边缘受窗光
function rim(b,top=13,side=9){const w=b.w,h=b.h,m=b.m;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!m[i])continue;const up=y===0||!m[i-w],lf=x===0||!m[i-1],rt=x===w-1||!m[i+1];if(up){b.a[i]=Math.max(b.a[i],top);b.b[i]=Math.max(b.b[i],12)}else if(lf||rt)b.a[i]=Math.max(b.a[i],side)}}

// —— 坐着的值班员（背影），分部件 ——
// pony 马尾；bun 发髻；knit 毛衣花纹；scarf 围巾颜色
export function operatorParts({coat=NAVY,hair=HAIR,phones=true,seat=FELT,cap=null,pony=false,bun=false,knit=0,collar=0}={}){
  const out={};
  // 椅子 + 躯干：基线 y=0 为地面，向上为负
  const B=new LB(56,74).at(28,73);
  B.lit(3,(x,y)=>5+clamp((-y-20)/40,0,1)*5);
  for(const [dx,dy] of [[-13,-1],[-8,1],[0,1],[8,1],[13,-1]]){B.line(0,-6,dx,dy-2,DARKM,7);B.line(0,-5,dx,dy-1,DARKM,4);B.rect(dx-1,dy-2,3,2,BLACK,4)}
  B.rect(-2,-21,4,16,CHROME,8);B.vl(-2,-21,16,CHROME,11);
  B.rect(-14,-25,28,5,seat,5);B.hl(-14,-25,28,seat,8);
  // 躯干
  B.lit((x,y)=>5+(Math.abs(x)>14?3:0),(x,y)=>6+clamp((-y-26)/34,0,1)*6);
  const sh=y=>{const t=clamp((-y-26)/30,0,1);return 13+t*4.5-(t>.86?(t-.86)*46:0)};
  for(let y=-58;y<=-24;y++){const w=Math.round(sh(y));for(let x=-w;x<=w;x++){let l=8.5-Math.abs(x)/w*2.6+(vnoise(x/4,y/6,3)-.5)*3.2;if(!knit&&Math.abs(x)<1&&y>-52)l-=1.6;if(y<-54)l+=2.5;let m=coat;if(knit&&y<-49){const r=(-y)%6,q=((x%6)+6)%6;if(r===0&&q%2===0)m=knit;else if((r===2||r===4)&&(q===1||q===5))m=knit;else if(r===3&&(q===0||q===2||q===4))m=knit;if(m===knit)l=10.5-Math.abs(x)/w*2}B.set(x,y,m,l)}}
  B.rect(-6,-60,12,4,collar||coat,10);B.hl(-6,-60,12,collar||coat,12);
  // 椅背盖住下半身
  B.lit(4,(x,y)=>6+clamp((-y-26)/24,0,1)*4);
  for(let y=-50;y<=-24;y++){const w=y<-47?12-(-47-y)*1.6:13;for(let x=-w;x<=w;x++){let l=7.5-Math.abs(x)/w*2+(vnoise(x/3,y/3,9)-.5)*2;if(y===-50||y<-47&&Math.abs(x)>=w-1)l+=4;if((y+50)%8===7)l-=2;if(Math.abs(x)>=w)l-=2;B.set(x,y,seat,l)}}
  B.rect(-1,-24,3,4,DARKM,5);if(pony){for(let y=-60;y<=-43;y++){const w=y<-57?2:y>-47?2.4-(y+47)*.5:3.4;for(let x=-w;x<=w;x++)B.set(x+Math.sin(y*.25)*.8,y,hair,8-x*.8+(hash2(x|0,y>>1,4)<.3?-1.6:0))}B.rect(-2,-60,5,2,REDP,10)}
  rim(B,12,7);out.body=B;
  // 手臂：小臂向前伸进操作台，背后只看得见上臂；抬起时露出手
  for(const [k,up] of [['arm0',0],['arm1',1]]){const A=new LB(18,34).at(4,32);A.lit((x)=>x>4?9:6,(x,y)=>9+y*.12);
    if(!up){for(let y=-28;y<=-9;y++){const t=(y+28)/19,c=-1+Math.sin(t*2.3)*3.2;for(let i=0;i<5;i++)A.set(c+i,y,coat,9.4-i*.9+(i===4?1.6:0))}A.rect(-1,-10,4,3,coat,6)}
    else{for(let y=-28;y<=-17;y++){const t=(y+28)/11,c=-1+t*4.6;for(let i=0;i<5;i++)A.set(c+i,y,coat,9.4-i*.8)}for(let k=0;k<10;k++)for(let i=0;i<4;i++)A.set(4+k*.25+i,-17-k,coat,10-i*1.1);A.rect(7,-30,4,4,SKIN,10);A.hl(8,-31,3,SKIN,12)}
    rim(A,12,8);out[k]=A}
  // 头：正、左转、右转
  for(const [k,t] of [['head0',0],['headL',-1],['headR',1]]){const H=new LB(26,26).at(13,24);H.lit(6,10);
    H.rect(-3+t,-6,7,6,SKIN,7);H.rect(-3+t,-6,7,2,SKIN,5);
    for(let y=-22;y<=-4;y++)for(let x=-9;x<=9;x++){const u=x/7.6,v=(y+13.4)/9.2;if(u*u+v*v>1)continue;let l=8-u*1.4-v*2.6+(hash2(x,y>>1,5)<.3?-1.4:0);let m=hair;if(t&&x*t>3.2&&y>-14){m=SKIN;l=9-v*2}H.set(x,y,m,l)}
    if(!t){H.rect(-9,-14,2,5,SKIN,9);H.rect(8,-14,2,5,SKIN,8)}else H.rect(t>0?-3:2,-13,2,4,SKIN,9);
    if(bun){for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const r=Math.hypot(x,y);if(r>5.2)continue;H.set(x-t*3,y-13,hair,10-x*.4-y*.4-(Math.floor(r)%2?2.4:0)-(r>4.4?2:0))}H.line(-7-t*3,-16,7-t*3,-10,WOODB,11);H.set(-8-t*3,-16,REDP,11)}
    if(cap){for(let y=-23;y<=-14;y++)for(let x=-9;x<=9;x++){const u=x/8.6,v=(y+14)/9.4;if(u*u+v*v>1)continue;H.set(x,y,cap,9-u*2-v*2)}H.rect(-9,-15,18,3,cap,6);H.hl(-9,-15,18,cap,10)}
    if(phones){for(let x=-9;x<=9;x++){const y=-13.5-Math.sqrt(Math.max(0,1-(x/9.4)**2))*10.4;H.set(x,y,DARKM,11);H.set(x,y+1,DARKM,6)}for(const s of (t?[-t]:[-1,1])){H.rect(s>0?8:-11,-16,4,8,BLACK,7);H.vl(s>0?11:-11,-15,6,DARKM,10)}if(t){H.rect(t>0?-5:2,-16,5,8,BLACK,8);H.rect(t>0?-4:3,-15,3,6,DARKM,9)}}
    rim(H,13,9);out[k]=H}
  return out}

// —— 窗边巡视的人：背影站立两帧 + 侧面行走八帧（墙面尺度，高 44） ——
export function patrol(){const fr={};
  const coat=(b,pts,l)=>b.poly(pts,KHAKI,l);
  for(let f=0;f<2;f++){const b=new LB(24,48).at(12,46);b.lit(6,8);
    b.rect(-5,-7,4,7,BLACK,5);b.rect(1,-7,4,7,BLACK,4);b.poly([[-7,-33],[7,-33],[8+f*.4,-6],[-8,-6]],KHAKI,(x,y)=>7.5-(Math.abs(x+.5)<1?2:0)-(x>4?2:0)+(vnoise(x/2,y/5,1)-.5)*2);
    b.poly([[-7,-35],[7,-35],[9,-31],[9,-19],[-9,-19],[-9,-31]],KHAKI,(x,y)=>8-(x>5?2:0)-(x<-6?1:0));b.hl(-7,-22,14,BLACK,6);b.rect(-3,-21,6,3,SKIN,9);b.hl(-4,-19,8,KHAKI,5);
    b.rect(-2,-37,4,2,SKIN,6);b.disc(0,-40,4.4,4.6,HAIR,(u,v)=>7-u-v*2);b.rect(-5,-45,10,5,NAVY,7);b.hl(-4,-46,8,NAVY,10);b.rect(-6,-42,2,4,NAVY,6);b.rect(4,-42,2,4,NAVY,5);rim(b,13,10);fr['stand'+f]=b}
  for(let f=0;f<8;f++){const p=f/8*Math.PI*2;const b=new LB(30,48).at(14,46);b.lit(6,8);const bob=Math.abs(Math.sin(p))*1.2;
    const leg=(ph,l)=>{const a=Math.sin(ph)*.50,kn=Math.max(0,Math.cos(ph))*.75;const hx=0,hy=-20-bob,kx=hx+Math.sin(a)*10,ky=hy+Math.cos(a)*10;const a2=a-kn;const fx=kx+Math.sin(a2)*10,fy=Math.min(-1,ky+Math.cos(a2)*10);for(let w=-1;w<=1;w++){b.line(hx+w,hy,kx+w,ky,NAVY,l);b.line(kx+w,ky,fx+w,fy,BLACK,l)}b.rect(fx-1,fy-1,5,2,BLACK,l+1)};
    const arm=(ph,l,m=KHAKI)=>{const a=Math.sin(ph)*.45;for(let w=0;w<3;w++)b.line(-1+w,-32-bob,-1+w+Math.sin(a)*12,-32-bob+Math.cos(a)*12,m,l-(w===2?2:0));b.rect(Math.sin(a)*12-1,-20-bob+Math.cos(a)*1-1,3,3,SKIN,8)};
    arm(p,5);leg(p+Math.PI,4);leg(p,6);const sw=Math.sin(p)*2;b.poly([[-5,-34-bob],[5,-34-bob],[6+Math.abs(sw),-9-bob],[-6-Math.abs(sw)*.6,-9-bob]],KHAKI,(x,y)=>8-(x>3?2.4:0)+(vnoise(x/2,y/4,2)-.5)*2);b.hl(-5,-21-bob,11,BLACK,5);arm(p+Math.PI,9);
    b.rect(-1,-37-bob,4,3,SKIN,7);b.disc(1,-40-bob,4.2,4.6,SKIN,(u,v)=>10-u-v*2);b.rect(-4,-43-bob,4,6,HAIR,6);b.set(5,-39-bob,SKIN,11);b.rect(-5,-45-bob,10,4,NAVY,8);b.hl(-4,-46-bob,8,NAVY,11);b.rect(-3,-42-bob,3,5,NAVY,6);rim(b,13,10);fr['walk'+f]=b}
  return fr}

// —— 猫 ——
const CATMAP={o:[FUR,9],O:[FUR,12],d:[FUR,6],D:[FUR,3],w:[WHITEP,12],k:[BLACK,2],p:[SKIN,10],g:[M.LEAF,13],'.':null};
const CATS={
 sleep0:[
'....d.....................',
'...dOd..do................',
'...oOOooOod....oooooo.....',
'..oOOOOOOOo..oOOOOOOOoo...',
'..oOkOOOkOoooOOdOOdOOOOo..',
'..owwppwwOOOOOOdOOdOOdOOo.',
'..owwwwwwoOOOOOOdOOdOOdOo.',
'...owwwwoooOOOOOOOOOOOdOod',
'...oooooowwoooOOOOOOOOOOod',
'..owwwwwwwwwoodddddOOOoood',
'...ddddddddddDDDDDddddddd.'],
 sleep1:[
'....d.....................',
'...dOd..do....oooooo......',
'...oOOooOod.ooOOOOOOoo....',
'..oOOOOOOOo.oOOOOOOOOOo...',
'..oOkOOOkOooOOOdOOdOOOOo..',
'..owwppwwOOOOOOdOOdOOdOOo.',
'..owwwwwwoOOOOOOdOOdOOdOo.',
'...owwwwoooOOOOOOOOOOOdOod',
'...oooooowwoooOOOOOOOOOOod',
'..owwwwwwwwwoodddddOOOoood',
'...ddddddddddDDDDDddddddd.'],
 up0:[
'..d.....d.................',
'.dOd...dOd................',
'.oOOoooOOo................',
'.oOOOOOOOo.....ooooo......',
'.oOgkOgkOo..ooOOOOOOoo....',
'.oOwwpwwOo.oOOOdOOdOOOo...',
'..owwwwwoooOOOOdOOdOOdOo..',
'..oowwwooOOOOOOOdOOdOOOo..',
'...oOOOOOOOOOOOOOOOOOOOod.',
'..owwwwwwwoooodddddOOooodd',
'...ddddddddddDDDDDdddddDd.'],
 up1:[
'..d.....d.................',
'.dOd...dOd................',
'.oOOoooOOo................',
'.oOOOOOOOo.....ooooo......',
'.oOddOddOo..ooOOOOOOoo....',
'.oOwwpwwOo.oOOOdOOdOOOo...',
'..owwwwwoooOOOOdOOdOOdOod.',
'..oowwwooOOOOOOOdOOdOOOodd',
'...oOOOOOOOOOOOOOOOOOOOo.d',
'..owwwwwwwoooodddddOOooo..',
'...ddddddddddDDDDDdddddd..']};
export function cat(){const o={};for(const k in CATS){const r=CATS[k],b=new LB(r[0].length,r.length);b.lit((x,y)=>12-y*.7,(x,y)=>12-y*.5);r.forEach((ln,y)=>[...ln].forEach((c,x)=>{const v=CATMAP[c];if(v)b.set(x,y,v[0],v[1])}));o[k]=b}return o}

// —— 吊灯（珐琅灯罩） ——
export function lamp(){const b=new LB(40,150).at(20,0);b.lit(7,9);
  for(let y=0;y<116;y++){b.set(0,y,BLACK,6);if(y%14===0)b.set(1,y,DARKM,9)}
  b.rect(-3,112,7,5,DARKM,8);b.hl(-3,112,7,DARKM,12);b.poly([[-5,117],[6,117],[9,121],[17,126],[17,129],[-16,129],[-16,126],[-8,121]],GREENP,(x,y)=>10-x*.22-(y-117)*.25);b.hl(-16,128,33,GREENP,13);b.hl(-14,129,29,WHITEP,12);b.rect(-9,130,19,2,M.E_WARM,15);b.rect(-5,132,11,1,M.E_WARM,15);return b}

// —— 探空气球 ——
export function balloon(){const b=new LB(48,60).at(24,24);b.lit((x,y)=>12-y*.12-Math.max(0,x)*.10,(x,y)=>9-y*.05);
  for(let y=-22;y<=30;y++)for(let x=-22;x<=22;x++){const t=y<4?0:(y-4)/26;const r=y<4?Math.sqrt(Math.max(0,1-((y-4)/26)**2))*21:21*Math.pow(1-t,.72);if(Math.abs(x)>r)continue;const u=x/Math.max(r,1);let l=11.5-u*2.6-(y+4)*.06+(Math.abs(u)>.86?1.4:0);if(Math.hypot(x+8,y+9)<4)l=15;b.set(x,y,WHITEP,l)}
  b.rect(-2,29,4,4,WHITEP,8);b.hl(-3,33,6,REDP,9);return b}

// —— 翻牌屏外框（字由网页实时画） ——
export function board(){const w=202,h=46,b=new LB(w,h+26).at(0,26);b.lit(7,(x,y)=>12-y*.05);
  for(const x of [22,w-24]){for(let y=-26;y<0;y++){b.set(x,y,CHROME,9);b.set(x+1,y,DARKM,5)}b.panel(x-3,-4,8,5,DARKM,8,3)}
  b.panel(0,0,w,h,DARKM,7,3);b.panel(3,3,w-6,h-6,BLACK,4,-1);b.rect(5,5,w-10,h-10,BLACK,2);
  for(const [x,y] of [[1,1],[w-3,1],[1,h-3],[w-3,h-3]]){b.set(x,y,CHROME,12);b.set(x+1,y+1,CHROME,5)}
  return b}

// —— 前景栏杆（竖屏时压住画面底边） ——
export function rail(){const w=420,h=150,b=new LB(w,h);b.lit(6,(x,y)=>6-y*.03);
  const bar=(y,t)=>{for(let x=0;x<w;x++)for(let k=0;k<t;k++)b.set(x,y+k,DARKM,k===0?10:k<t*.4?7:k===t-1?2:4)};
  // 网片
  for(let y=16;y<h;y++)for(let x=0;x<w;x++)if(((x+y)%12===0)||((x-y+1200)%12===0))b.set(x,y,DARKM,4);
  for(const x of [30,240]){for(let y=0;y<h;y++)for(let k=0;k<9;k++)b.set(x+k,y,DARKM,k===0?9:k<4?6:k===8?1:3);b.rect(x-2,6,13,5,DARKM,6);b.hl(x-2,6,13,DARKM,9)}
  bar(0,8);bar(56,4);
  b.lit(5,8);b.panel(96,17,74,32,M.SIGNY,8,2);b.text('雷达发射中',101,18,BLACK,2,{size:12});b.text('禁止登塔',106,32,BLACK,2,{size:12});return b}

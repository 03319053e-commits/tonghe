// 吊灯、探空气球、翻牌屏、栏杆等独立小图。每个返回带光照平面的缓冲与锚点。人物在 people.mjs
import {Buf,rng,clamp,lerp,vnoise,fbm,hash2} from './lib.mjs';
import {M} from '../../js/scene/materials.js';
const {GREENP,DARKM,CREAM,WOODB,BRASS,BLACK,PAPER,REDP,WHITEP,CHROME,NAVY,KHAKI,FELT,SKIN,HAIR,FUR,TEAL,CARD}=M;
class LB extends Buf{constructor(w,h){super(w,h,true);this.ca=6;this.cb=8}
  set(x,y,m,s){const i=this.idx(x,y);if(i<0)return;this.m[i]=m;this.s[i]=clamp(Math.round(s),0,15);const A=typeof this.ca==='function'?this.ca(x,y):this.ca,B=typeof this.cb==='function'?this.cb(x,y):this.cb;this.a[i]=clamp(Math.round(A),0,15);this.b[i]=clamp(Math.round(B),0,15)}
  lit(a,b){this.ca=a;this.cb=b;return this}}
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

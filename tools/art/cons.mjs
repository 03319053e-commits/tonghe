// 控制台一排：每台仪器在场景里的样子。控制台尺度 1 米 ≈ 48 像素，地面线 y=432。
import {Buf,rng,clamp,lerp,smooth,vnoise,fbm,hash2} from './lib.mjs';
import {M} from '../../js/scene/materials.js';import {CW} from '../../js/scene/room.js';
const {WALLC,GREENP,DARKM,CREAM,WOODB,BRASS,BLACK,PAPER,REDP,DIAL,WHITEP,SIGNY,CHROME,CARD,TEAL,NAVY,LEAF,FELT,SKIN,KHAKI}=M;
export const CY0=276,CH=166,FL=432;
// 带光照状态的缓冲：画的时候顺手记下受光
class LB extends Buf{constructor(w,h){super(w,h,true);this.ca=4;this.cb=8}
  set(x,y,m,s){const i=this.idx(x,y);if(i<0)return;this.m[i]=m;this.s[i]=s<0?0:s>15?15:s;const A=typeof this.ca==='function'?this.ca(x,y):this.ca,B=typeof this.cb==='function'?this.cb(x,y):this.cb;this.a[i]=clamp(Math.round(A),0,15);this.b[i]=clamp(Math.round(B),0,15)}
  lit(a,b){this.ca=a;this.cb=b;return this}
  front(top,ka=1,kb=1){this.ca=(x,y)=>(5.4-(y-top)/(FL-top)*3)*ka;this.cb=(x,y)=>(10.2-(y-top)/(FL-top)*5.6)*kb;return this}
  topLit(){this.ca=14;this.cb=12.6;return this}}

export function consoles(anch){
  const b=new LB(CW,CH).at(CW/2,-CY0);const R=rng(12);
  // —— 通用部件 ——
  const body=(x,w,top,{mat=GREENP,s=8,depth=8,base=FL,plinth=5,inset=2}={})=>{
    b.topLit();for(let j=0;j<depth;j++){const k=Math.round((depth-1-j)/depth*inset);b.hl(x+k,top-depth+j,w-2*k,mat,s+1);b.set(x+k,top-depth+j,mat,s+4)}
    b.front(top);b.rect(x,top,w,base-top,mat,(i,j)=>s+(fbm((x+i)/15,(top+j)/11,w,2)-.5)*2.4);b.hl(x,top,w,mat,s+5);b.vl(x,top,base-top,mat,s+3);b.vl(x+w-1,top,base-top,mat,s-3);b.vl(x+w-2,top,base-top,mat,s-1);
    if(plinth){b.rect(x+2,base-plinth,w-4,plinth,BLACK,4);b.hl(x+2,base-plinth,w-4,BLACK,1)}
    for(let i=0;i<w/9;i++){const px=x+2+R()*(w-4),py=top+6+R()*(base-top-14);b.set(px,py,mat,s-3);if(R()<.4)b.set(px+1,py,mat,s-2)}};
  const seam=(x,y,h,mat=GREENP,s=8)=>{b.vl(x,y,h,mat,s-4);b.vl(x+1,y,h,mat,s+2)};
  const scr=(x,y)=>{b.set(x,y,CHROME,11);b.set(x+1,y,CHROME,6)};
  const knob=(x,y,r=2)=>{b.disc(x+.5,y+.8,r+.6,r+.6,BLACK,2);b.disc(x,y,r,r,BLACK,(u,v)=>8-u*2.4-v*3);b.set(x,y-r+1,WHITEP,14)};
  const btn=(x,y,m,w=3,h=2)=>{b.rect(x,y,w,h,m,9);b.hl(x,y,w,m,12);b.hl(x,y+h,w,BLACK,2)};
  const lens=(x,y,m)=>{b.set(x-1,y,CHROME,9);b.set(x+2,y,CHROME,4);b.rect(x,y,2,2,m,6);b.set(x,y,m,12)};
  const tog=(x,y,up)=>{b.rect(x-1,y,3,2,CHROME,7);b.vl(x,up?y-3:y+1,3,CHROME,13)};
  const vent=(x,y,w,h,gap=2)=>{for(let j=0;j<h;j+=gap){b.hl(x,y+j,w,BLACK,2);b.hl(x,y+j+1,w,GREENP,10)}};
  const plate=(t,x,y,{size=10,m=CREAM,s=11,ink=BLACK,is=2,pad=2}={})=>{const w=b.textW(t,size);const h=size===8?10:size===10?12:14;b.rect(x,y,w+pad*2,h,m,s);b.hl(x,y,w+pad*2,m,s+3);b.hl(x,y+h-1,w+pad*2,m,s-4);const oy=size===8?y-2:size===10?y-2:y-2;b.text(t,x+pad,oy,ink,is,{size});return w+pad*2};
  const gauge=(cx,cy,r,{name,face=CREAM,arc=[-135,135],red=null}={})=>{b.disc(cx+1,cy+1,r+2,r+2,BLACK,2);b.disc(cx,cy,r+1.4,r+1.4,CHROME,(u,v)=>10-u*3-v*4);b.disc(cx,cy,r,r,BLACK,3);b.disc(cx,cy,r-1,r-1,face,(u,v)=>12-u-v*1.5);const n=r>14?16:8;for(let i=0;i<=n;i++){const a=(arc[0]+(arc[1]-arc[0])*i/n)*Math.PI/180;const R1=r-2.2;b.set(cx+Math.round(Math.sin(a)*R1),cy-Math.round(Math.cos(a)*R1),(red&&i>=red*n)?REDP:BLACK,(red&&i>=red*n)?9:3)}if(name)anch.gauges.push({name,cx,cy,r:r-3,arc})};
  const crt=(x,y,w,h,name,{bz=4,m=DARKM}={})=>{b.panel(x-bz,y-bz,w+2*bz,h+2*bz,m,7,3);b.rect(x-1,y-1,w+2,h+2,BLACK,1);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=(i<2&&j<1)||(i<1&&j<2)||(i>w-3&&j<1)||(i>w-2&&j<2)||(i<2&&j>h-2)||(i<1&&j>h-3)||(i>w-3&&j>h-2)||(i>w-2&&j>h-3);b.set(x+i,y+j,c?BLACK:DIAL,c?1:3)}scr(x-bz+1,y-bz+1);scr(x+w+bz-3,y-bz+1);scr(x-bz+1,y+h+bz-2);scr(x+w+bz-3,y+h+bz-2);anch.screens[name]=[x,y,w,h]};
  const ledge=(x,w,y,{mat=GREENP,s=8,d=6}={})=>{b.topLit();b.rect(x-2,y,w+4,d,mat,s+1);b.hl(x-2,y,w+4,mat,s+3);b.front(340);b.hl(x-2,y+d,w+4,mat,s+4);b.hl(x-2,y+d+1,w+4,mat,s-2);b.lit(2,2.5);b.rect(x,y+d+2,w,3,mat,s-3);b.front(340)};
  // 各台按自己原来的坐标画，再整台挪开；画的时候记下的锚点跟着挪
  const sh=(dx,fn)=>{const o=b.ox,n0=Object.fromEntries(Object.entries(anch).map(([k,v])=>[k,Array.isArray(v)?v.length:v&&typeof v==='object'?new Set(Object.keys(v)):0]));b.ox=o+dx;fn();b.ox=o;const mv=(v,k)=>{if(!Array.isArray(v)){if(v&&typeof v==='object'&&'cx'in v)v.cx+=dx;else if(v&&typeof v==='object')for(const q in v)mv(v[q])}else if(typeof v[0]==='number')v[0]+=dx;else v.forEach(q=>mv(q))};
    for(const k in anch){const v=anch[k],q=n0[k];if(q===undefined||q===0&&Array.isArray(v)&&typeof v[0]!=='number'){mv(v)}else if(Array.isArray(v)){if(typeof v[0]!=='number')for(let i=q;i<v.length;i++)mv(v[i])}else if(q instanceof Set)for(const z in v)if(!q.has(z))mv(v[z])}};

  // ============ 1 历史同日：目录卡片柜 ============
  sh(-270,()=>{const x=-950,w=140,top=332;body(x,w,top,{mat:WOODB,s:8,depth:9});
    const cw=17,ch=11;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const px=x+3+c*cw,py=top+4+r*(ch+0);const out=(r===5&&c===2);b.panel(px,py,cw-1,ch-1,WOODB,9+((c*3+r)%3===0?1:0),2);b.rect(px+4,py+2,8,3,BRASS,8);b.rect(px+5,py+2,6,3,PAPER,12);b.hl(px+6,py+3,3,BLACK,5);b.hl(px+6,py+6,4,BRASS,11);b.hl(px+6,py+7,4,BRASS,4)}
    // 拉开的抽屉
    b.topLit();b.rect(x+3+2*cw-1,top+4+5*ch-3,cw+1,5,PAPER,11);for(let i=0;i<cw;i+=2)b.vl(x+3+2*cw+i,top+4+5*ch-3,4,CARD,i%3?8:12);b.front(top);b.panel(x+2+2*cw,top+5+5*ch+1,cw+2,ch,WOODB,11,3);b.rect(x+7+2*cw,top+5+5*ch+4,8,3,PAPER,13);
    plate('历史同日',x+50-4,top-1-1);
    // 柜顶：文件盒、地球仪、台灯
    b.lit(7,9);for(const [px,h,m,s] of [[-946,18,REDP,7],[-940,20,NAVY,8],[-934,17,KHAKI,8],[-928,20,TEAL,7],[-922,16,REDP,6]]){b.rect(px,top-9-h,5,h,m,s);b.vl(px,top-9-h,h,m,s+3);b.rect(px+1,top-9-h+4,3,5,PAPER,11)}
    b.panel(-914,top-18,24,10,CARD,8,2);b.panel(-912,top-26,20,8,CARD,7,2);b.rect(-906,top-15,8,4,PAPER,12);b.rect(-905,top-23,8,3,PAPER,12);
    b.disc(-838,top-26,12,12,TEAL,(u,v,px,py)=>{const land=fbm(px/5,py/4,8,3)>.52;return (land?11:7)-u*3-v*3});for(let yy=-12;yy<=12;yy++)for(let xx=-12;xx<=12;xx++){if(xx*xx+yy*yy>140)continue;if(fbm((-838+xx)/5,(top-26+yy)/4,8,3)>.52)b.set(-838+xx,top-26+yy,KHAKI,Math.round(10-xx/12*3-yy/12*3))}
    b.ring(-838,top-26,13,14.4,BRASS,(u,v)=>10-u*3-v*3);b.vl(-838,top-12,4,BRASS,9);b.rect(-845,top-10,14,2,WOODB,10);
    anch.dev.history=[x,300,w,132];});

  // ============ 2 日月钟 ============
  sh(-210,()=>{const cx=-725,cy=366,x=-782,w=114;body(x,w,404,{mat:WOODB,s:7,depth:7});
    b.front(320);b.poly([[cx-46,404],[cx-34,392],[cx+34,392],[cx+46,404]],WOODB,9);
    b.disc(cx+2,cy+2,45,45,BLACK,2);b.disc(cx,cy,44,44,BRASS,(u,v)=>9-u*4-v*5);b.disc(cx,cy,41,41,WOODB,(u,v)=>5-u-v);b.ring(cx,cy,33,40,CREAM,(u,v)=>12-u-v*1.4);
    for(let i=0;i<24;i++){const a=i*Math.PI/12;b.set(cx+Math.round(Math.sin(a)*38.4),cy-Math.round(Math.cos(a)*38.4),BLACK,2);if(i%6===0)for(const d of [35,36,37])b.set(cx+Math.round(Math.sin(a)*d),cy-Math.round(Math.cos(a)*d),REDP,8)}
    b.ring(cx,cy,31.4,33.4,BRASS,(u,v)=>10-u*3-v*4);b.disc(cx,cy,31,31,DIAL,3);anch.screens.astro=[cx-31,cy-31,62,62];
    for(const a of [45,135,225,315]){const t=a*Math.PI/180;scr(Math.round(cx+Math.cos(t)*42.4),Math.round(cy+Math.sin(t)*42.4))}
    plate('日月钟',cx-14-3,410-1,{m:BRASS,s:9});b.panel(x+6,410,26,14,WOODB,8,2);b.panel(x+w-32,410,26,14,WOODB,8,2);b.hl(x+15,416,8,BRASS,12);b.hl(x+w-23,416,8,BRASS,12);
    // 顶上的小天球仪
    b.lit(8,9);b.vl(cx,cy-56,12,BRASS,10);b.ring(cx,cy-57,6,7.2,BRASS,(u,v)=>11-u*3-v*3);b.hl(cx-7,cy-57,15,BRASS,9);b.disc(cx,cy-57,2.2,2.2,SIGNY,11);
    anch.dev.astro=[x,300,w,132];});

  // —— 专业器材上的零件 ——
  // 机架面板：四角螺丝，hd 两边带把手
  const unit=(x,y,w,h,{mat=GREENP,s=9,hd=0}={})=>{b.rect(x,y,w,h,mat,(i,j)=>s+(fbm((x+i)/9,(y+j)/7,31,2)-.5)*1.8);b.hl(x,y,w,mat,s+4);b.vl(x,y,h,mat,s+2);b.hl(x,y+h-1,w,BLACK,3);b.vl(x+w-1,y,h,mat,s-4);for(const [u,v]of[[1,1],[w-3,1],[1,h-3],[w-3,h-3]]){b.set(x+u,y+v,CHROME,13);b.set(x+u+1,y+v,CHROME,6)}
    if(hd)for(const u of[3,w-5]){b.vl(x+u+1,y+3,h-6,BLACK,1);b.vl(x+u,y+3,h-6,CHROME,12);b.set(x+u,y+3,CHROME,15);b.set(x+u,y+h-4,CHROME,7)}};
  // 刻在面板上的字：小得只剩一截一截的浅痕
  const lab=(x,y,w,s=9)=>{for(let i=0;i<w;i++)if((i*7+(x&15))%5!==2)b.set(x+i,y,CREAM,s)};
  // 围一组旋钮的细框
  const group=(x,y,w,h)=>{b.hl(x,y,w,CREAM,6);b.hl(x,y+h-1,w,CREAM,6);b.vl(x,y,h,CREAM,6);b.vl(x+w-1,y,h,CREAM,6)};
  // 带指示线的旋钮；a 指到几度
  const kn=(x,y,r=2.4,a=0)=>{b.disc(x+.6,y+1,r+1,r+1,BLACK,1);b.disc(x,y,r+.6,r+.6,DARKM,(u,v)=>8-u*2-v*3);b.disc(x,y,r-.5,r-.5,BLACK,(u,v)=>9-u*2.4-v*3);const t=a*Math.PI/180;for(let k=1;k<=r;k++)b.set(Math.floor(x+Math.sin(t)*k),Math.floor(y-Math.cos(t)*k),WHITEP,14)};
  // 调谐大旋钮：滚花边、指窝、反光
  const tune=(x,y,r)=>{b.disc(x+1,y+1.4,r+.8,r+.8,BLACK,1);b.disc(x,y,r,r,BLACK,(u,v)=>{const d=u*u+v*v;return d>.58?((Math.floor((Math.atan2(v,u)+7)*r*.9)&1)?10-v*3-u*2:4):7-u*3-v*3.6});b.disc(x+r*.34,y-r*.30,1,1,BLACK,0);b.set(Math.floor(x-r*.4),Math.floor(y-r*.5),WHITEP,12)};
  // 带灯的按键
  const key=(x,y,w,h,m,on=0)=>{b.rect(x-1,y-1,w+2,h+2,BLACK,1);b.rect(x,y,w,h,m,on?12:7);b.hl(x,y,w,m,on?15:11);b.hl(x,y+h-1,w,m,on?9:5)};
  // 黑面板表：白刻度，方座子，四角螺丝。指针由网页按实况画
  const inst=(cx,cy,r,{name,arc=[-135,135],red=null,sq=1,n=null}={})=>{const R1=Math.ceil(r)+2;if(sq){b.rect(cx-R1,cy-R1,R1*2+1,R1*2+1,BLACK,3);b.hl(cx-R1,cy-R1,R1*2+1,BLACK,9);b.vl(cx-R1,cy-R1,R1*2+1,BLACK,7);b.hl(cx-R1,cy+R1,R1*2+1,BLACK,0);for(const [u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]])b.set(cx+u*(R1-1),cy+v*(R1-1),CHROME,11)}
    b.disc(cx+.5,cy+.5,r+1.2,r+1.2,CHROME,(u,v)=>9-u*3-v*4);b.disc(cx+.5,cy+.5,r,r,BLACK,(u,v)=>4-u*.8-v*1.4);n??=r>14?24:r>8?10:6;for(let i=0;i<=n;i++){const a=(arc[0]+(arc[1]-arc[0])*i/n)*Math.PI/180,hot=red&&i>=red*n;for(let k=0;k<(r>14&&i%6===0?3:i%(n>8?5:3)===0?2:1);k++)b.set(cx+Math.round(Math.sin(a)*(r-1-k)),cy-Math.round(Math.cos(a)*(r-1-k)),hot?REDP:CREAM,hot?11:12)}if(name)anch.gauges.push({name,cx,cy,r:r-1,arc,dark:1})};
  // 小方表头，指针画死
  const meter=(x,y,w,h,q=.4)=>{b.rect(x-1,y-1,w+2,h+3,BLACK,2);b.hl(x-1,y-1,w+2,BLACK,9);b.rect(x,y,w,h,CREAM,12);for(let i=1;i<w-1;i+=2)b.set(x+i,y+1+Math.round(Math.abs(i/(w-1)-.5)*3),i>w*.7?REDP:BLACK,i>w*.7?10:4);b.line(x+w/2,y+h-1,x+1+q*(w-2),y+2,BLACK,3)};
  // 扬声器网
  const grille=(x,y,w,h,{rd=0}={})=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(rd&&Math.hypot((i+.5)/w*2-1,(j+.5)/h*2-1)>1)continue;b.set(x+i,y+j,BLACK,(i+j)&1?7:1)}};
  // 滚轮计数器
  const D3=['75557','26227','71747','71717','55711','74717','74757','71122','75757','75717'];
  const digits=(x,y,str,m=CREAM)=>{b.rect(x-1,y-1,str.length*4+1,7,BLACK,1);b.hl(x-1,y-1,str.length*4+1,CHROME,7);[...str].forEach((c,i)=>{b.rect(x+i*4,y,3,5,BLACK,4);[...D3[+c]].forEach((v,j)=>{for(let k=0;k<3;k++)if(+v>>(2-k)&1)b.set(x+i*4+k,y+j,m,13)})})};
  // 插孔一排
  const jacks=(x,y,n,gap=4)=>{for(let i=0;i<n;i++){b.rect(x+i*gap,y,2,2,CHROME,8);b.set(x+i*gap+1,y+1,BLACK,0)}};
  // 带护盖的红开关
  const guard=(x,y)=>{b.rect(x,y,6,8,BLACK,2);b.rect(x+1,y,4,5,REDP,8);b.hl(x+1,y,4,REDP,13);b.set(x+2,y+6,CHROME,13);b.set(x+3,y+6,CHROME,9)};

  // ============ 3 高空探测台：探空讯号接收机、测风经纬仪 ============
  sh(-150,()=>{const x=-640,w=84,top=330;body(x,w,top,{s:8,depth:8});
    // 接收机：频率窗、调谐、信号表
    unit(x+3,top+3,w-6,17,{s:9,hd:1});plate('高空探测',x+12,top+6-1);b.rect(x+56,top+6,14,6,BLACK,1);b.rect(x+57,top+7,12,4,M.E_AMBER,8);for(let i=0;i<12;i+=2)b.set(x+57+i,top+7+(i%4?1:0),BLACK,3);b.vl(x+63,top+7,4,REDP,13);lab(x+56,top+15,13);
    crt(x+9,top+26,66,46,'upper');
    // 方位、仰角两块随动表，中间是讯号计数
    inst(x+15,top+85,6,{name:'az',arc:[0,360],sq:0});inst(x+69,top+85,6,{name:'el',arc:[-90,90],sq:0});digits(x+32,top+80,'01947');lab(x+33,top+88,16);for(let i=0;i<3;i++)lens(x+34+i*7,top+91,[REDP,SIGNY,LEAF][i]);vent(x+28,top+96,28,3,2);
    // 台顶：线圈架和一副耳机
    b.lit(8,9);b.panel(x+8,top-15,20,7,DARKM,7,2);lab(x+11,top-12,12);b.ring(x+58,top-13,5,7,BLACK,(u,v)=>7-v*4);b.rect(x+50,top-14,5,6,BLACK,5);b.rect(x+62,top-14,5,6,BLACK,5);b.vl(x+50,top-14,6,CHROME,9);b.vl(x+66,top-14,6,CHROME,7);
    // 小台：探空仪。白盒子，伸出去的感应元件
    const tx=-552;b.topLit();b.rect(tx,392,38,7,WOODB,10);b.front(380);b.hl(tx,399,38,WOODB,12);b.rect(tx,400,38,3,WOODB,6);b.rect(tx+2,403,3,29,DARKM,7);b.rect(tx+33,403,3,29,DARKM,6);b.hl(tx+3,418,32,DARKM,7);b.lit(3,5);b.panel(tx+7,408,24,10,CARD,8,2);b.hl(tx+10,411,12,REDP,7);
    b.lit(9,11);b.panel(tx+7,376,16,18,WHITEP,11,2);b.hl(tx+8,382,14,REDP,9);b.hl(tx+8,385,14,WHITEP,6);b.vl(tx+12,386,7,WHITEP,8);for(let i=0;i<3;i++)b.set(tx+16+i*2,389,BLACK,4);b.line(tx+23,379,tx+31,372,CHROME,11);b.line(tx+31,372,tx+34,372,CHROME,13);b.set(tx+34,371,WHITEP,14);b.vl(tx+15,372,5,CHROME,9);b.line(tx+22,392,tx+29,390,BLACK,5);anch.balloon=[tx+15,372];
    // 氦气瓶：减压阀、两块小表
    b.front(350);const hx=-512;for(let y=352;y<431;y++)for(let i=0;i<12;i++){if(y<358&&Math.hypot((i-5.5)/6,(y-358)/6)>1)continue;b.set(hx+i,y,TEAL,Math.round(10-Math.abs(i-3.4)*1.05))}b.rect(hx+4,345,4,7,BRASS,9);b.hl(hx+2,346,9,BRASS,11);b.hl(hx+8,348,6,BRASS,10);b.disc(hx+13,343,2.6,2.6,CREAM,(u,v)=>12-v*3);b.set(hx+13,342,BLACK,3);b.disc(hx+16,348,2,2,CREAM,(u,v)=>11-v*3);b.hl(hx,370,12,WHITEP,10);b.hl(hx,371,12,WHITEP,8);b.text('He',hx+2,372,WHITEP,13,{size:8});
    // 光学测风经纬仪：三脚架、水平度盘、叉架、折轴目镜
    {const cx=-470,ty=386;b.front(350);for(const [a,s]of[[-12,8],[13,6],[1,4]]){b.line(cx+a*.18,ty,cx+a,431,WOODB,s+3);b.line(cx+a*.18+1,ty,cx+a+1,431,WOODB,s)}b.hl(cx-6,408,13,BRASS,7);
      b.lit(8,11);b.rect(cx-5,ty-4,11,4,DARKM,9);b.hl(cx-5,ty-4,11,DARKM,13);b.rect(cx-6,ty-8,13,4,BRASS,9);b.hl(cx-6,ty-8,13,BRASS,14);for(let i=0;i<13;i+=2)b.set(cx-6+i,ty-6,BLACK,4);b.rect(cx-5,ty-20,3,12,GREENP,10);b.rect(cx+3,ty-20,3,12,GREENP,7);b.vl(cx-5,ty-20,12,GREENP,14);
      b.disc(cx+.5,ty-18,4.6,4.6,BRASS,(u,v)=>10-u*3-v*4);b.disc(cx+.5,ty-18,2.6,2.6,DARKM,(u,v)=>9-v*3);for(let k=-6;k<14;k++)for(let q=0;q<3;q++)b.set(Math.round(cx+k*.86),Math.round(ty-17-k*.72+q),GREENP,[13,9,5][q]);b.disc(cx+13,ty-27,2.4,2.4,BLACK,(u,v)=>8-v*4);b.set(cx+13,ty-28,TEAL,13);b.line(cx-5,ty-12,cx-9,ty-13,CHROME,11);b.rect(cx-11,ty-15,3,4,BLACK,6)}
    anch.dev.upper=[x,304,w+56,128];});

  // ============ 4 空间天气机架，下面是短波接收机和电键 ============
  sh(-90,()=>{const x=-480,w=104,top=330;body(x,w,top,{mat:GREENP,s:7,depth:8});
    unit(x+3,top+3,64,45,{s:8});plate('空间天气',x+6,top+5-1);crt(x+10,top+18-1,52,26,'space',{bz:3});
    unit(x+69,top+3,32,62,{mat:DARKM,s:7});anch.kp=[x+75,top+8,8,46];for(let i=0;i<9;i++)b.rect(x+75,top+8+i*5,8,4,BLACK,2);for(let i=0;i<9;i++)b.hl(x+86,top+10+i*5,i%3===0?8:4,CREAM,11);lab(x+76,top+58,18);
    // 短波接收机：胶片刻度窗、两只调谐大旋钮、信号表
    unit(x+3,top+49,64,31,{mat:DARKM,s:8,hd:1});b.rect(x+10,top+52,38,9,BLACK,1);b.hl(x+10,top+52,38,CHROME,11);b.vl(x+10,top+52,9,CHROME,9);anch.radioDial=[x+12,top+54,34,6];meter(x+52,top+53,10,7,.35);tune(x+18,top+71,6);tune(x+38,top+71,6);for(const [k,a]of[[50,-60],[57,40]])kn(x+k,top+68,1.8,a);for(let i=0;i<3;i++)lens(x+49+i*5,top+75,[M.E_GREEN,SIGNY,REDP][i]);lab(x+25,top+78,8);
    b.rect(x+68,top+67,33,13,BLACK,3);b.hl(x+68,top+67,33,BLACK,8);anch.kpd=[x+69,top+68,30,10];
    // 台面和电键
    ledge(x,w,top+82,{s:8,d:5});b.lit(9,12);b.rect(x+46,top+80,17,3,WOODB,9);b.hl(x+46,top+80,17,WOODB,13);b.line(x+48,top+77,x+60,top+76,BRASS,13);b.rect(x+52,top+76,3,4,BRASS,9);b.disc(x+61.5,top+75.6,2,1.6,BLACK,(u,v)=>9-v*4);b.rect(x+74,top+80,20,4,PAPER,13);b.hl(x+76,top+81,12,BLACK,8);b.hl(x+76,top+83,9,BLACK,8);b.line(x+90,top+79,x+97,top+83,REDP,10);
    b.front(340);vent(x+8,top+93,w-16,5,2);
    // 顶上：扬声器箱、天线调谐器、鞭状天线
    b.lit(8,9);b.panel(x+8,top-27,26,20,WOODB,8,2);grille(x+11,top-24,20,14,{rd:1});b.panel(x+38,top-21,34,14,DARKM,7,3);digits(x+41,top-17,'731');kn(x+58,top-14,2.4,-40);kn(x+66,top-14,2.4,70);b.vl(x+69,top-52,31,CHROME,9);b.rect(x+68,top-24,3,4,BLACK,6);b.set(x+69,top-53,REDP,12);b.panel(x+76,top-18,22,11,GREENP,8,2);vent(x+79,top-15,16,6,2);
    anch.dev.space=[x,300,w,132];});

  // ============ 5 综合实况主控台 ============
  sh(-34,()=>{const x=-350,w=240,top=352;body(x,w,top,{s:9,depth:9});
    unit(x+3,top+3,86,54,{s:9});unit(x+90,top+3,88,54,{s:8});unit(x+179,top+3,58,54,{s:9});b.front(top);
    // 黑面板表六块
    const g=[['temp',-333,367],['rh',-305,367],['pres',-277,367],['vis',-333,393],['cloud',-305,393],['rain',-277,393]];for(const [n,cx,cy] of g)inst(cx,cy,9.4,{name:n,red:n==='temp'||n==='rain'?.8:null});for(const cx of[-333,-305,-277])lab(cx-5,380,11,8);
    crt(-254,362,76,40,'main');plate('综合实况',-262,top-9);
    // 风：大盘带三十六刻度，旁边是风速、阵风
    inst(-149,384,19,{name:'wdir',arc:[0,360],sq:0,n:36});for(const [t,a] of [['N',0],['E',90],['S',180],['W',270]]){const r=12,A=a*Math.PI/180;b.text(t,Math.round(-149+Math.sin(A)*r)-2,Math.round(384-Math.cos(A)*r)-7,t==='N'?REDP:CREAM,t==='N'?11:11,{size:8})}
    lab(-161,363,24,8);inst(-121,370,7.4,{name:'wspd',red:.7,sq:0});inst(-121,392,7.4,{name:'gust',red:.7,sq:0});lab(-126,381,11,8);
    ledge(x,w,411,{s:9});
    // 台面：键盘、带灯按键、文件、茶杯
    b.topLit();b.panel(-250,410,62,7,DARKM,7,1);for(let r=0;r<2;r++)for(let i=0;i<14-r;i++)b.rect(-247+i*4+r*2,411+r*3,3,2,CREAM,12-r*2);
    b.rect(-330,411,22,5,PAPER,13);b.hl(-327,413,14,BLACK,8);b.rect(-302,412,16,4,PAPER,11);b.line(-308,411,-301,415,REDP,10);
    for(let i=0;i<7;i++)key(-183+i*5,412,4,3,[REDP,SIGNY,LEAF,CREAM,CREAM,CREAM,REDP][i],i===2);
    b.lit(9,10);b.rect(-140,404,8,8,CHROME,9);b.vl(-140,404,8,CHROME,13);b.rect(-139,402,6,5,M.WOODB,9);b.hl(-139,402,6,WOODB,12);b.set(-132,406,CHROME,11);b.set(-131,407,CHROME,9);b.set(-132,409,CHROME,8);anch.tea=[-136,400];
    // 鹅颈话筒
    b.rect(-276,409,10,3,BLACK,5);b.hl(-276,409,10,BLACK,10);for(let k=0;k<22;k++){const u=k/21;b.set(Math.round(-271+Math.sin(u*2.2)*9),Math.round(409-u*19),CHROME,8+((k&1)?3:0))}b.disc(-262.5,388,2.8,3.4,BLACK,(u,v)=>((Math.round(u*6)+Math.round(v*6))&1?9:4)-v*2);
    // 台灯
    b.lit(8,12);b.rect(-346,top-10,12,3,DARKM,8);b.vl(-341,top-30,20,CHROME,9);b.line(-341,top-30,-334,top-36,CHROME,9);b.poly([[-340,top-40],[-326,top-40],[-321,top-31],[-343,top-31]],GREENP,9);b.hl(-339,top-40,13,GREENP,13);b.hl(-341,top-31,19,M.E_WARM,14);anch.desklamps.push([-332,top-29,62]);
    // 台顶：对讲机、文件、值班灯牌、小风扇
    b.lit(10,11);b.panel(-312,top-20,40,13,DARKM,7,2);grille(-310,top-18,12,9);for(let r=0;r<2;r++)for(let i=0;i<5;i++)key(-295+i*4,top-17+r*5,3,2,(i+r*2)%5===1?M.E_AMBER:CREAM,(i+r*2)%5===1);b.rect(-266,top-12,20,5,PAPER,12);b.hl(-266,top-12,20,PAPER,14);b.hl(-266,top-9,20,CARD,8);b.panel(-208,top-19,34,12,WOODB,8,2);b.text('值班',-205,top-21,M.E_RED,13,{size:12});anch.crew=[-208,top-19,34,12];
    b.disc(-128,top-20,9,9,CHROME,5);b.ring(-128,top-20,8,9.4,CHROME,(u,v)=>10-u*3-v*3);for(let a=0;a<4;a++){const t=a*Math.PI/4;b.line(-128-Math.cos(t)*8,top-20-Math.sin(t)*8,-128+Math.cos(t)*8,top-20+Math.sin(t)*8,CHROME,8)}b.disc(-128,top-20,2,2,REDP,9);b.vl(-128,top-11,3,DARKM,8);b.rect(-133,top-9,10,2,DARKM,8);
    b.front(340);for(let i=0;i<4;i++){b.panel(x+10+i*58,421,46,8,GREENP,7,2);b.hl(x+28+i*58,424,10,CHROME,12)}
    anch.dev.main=[x,312,w,120];});

  // ============ 6 气象雷达：平面位置、距离、距离高度三只示波管 ============
  sh(0,()=>{const x=-80,w=160;body(x,w,352,{s:8,depth:8});ledge(x,w,410,{s:8});
    b.topLit();b.poly([[-40,328],[40,328],[47,336],[-47,336]],GREENP,10);b.front(330);b.rect(-47,336,94,96,GREENP,(i,j)=>9+(fbm(i/13,j/9,3,2)-.5)*2);b.hl(-47,336,94,GREENP,14);b.vl(-47,336,96,GREENP,12);b.vl(46,336,96,GREENP,4);b.vl(45,336,96,GREENP,6);
    for(const [px,py] of [[-45,339],[43,339],[-45,428],[43,428]])scr(px,py);
    // 方位环：每五度一格，三十度一长格；外面一圈照明罩
    const cy=386;b.disc(1,cy+2,39.6,39.6,BLACK,1);b.disc(0,cy,38.6,38.6,DARKM,(u,v)=>9-u*3.4-v*4.6);b.ring(0,cy,37.4,38.8,CHROME,(u,v)=>11-u*4-v*5);b.ring(0,cy,31.6,36.6,BLACK,(u,v)=>5-u-v*2);
    for(let i=0;i<72;i++){const a=i*Math.PI/36,L=i%6===0?4:i%2===0?2:1;for(let k=0;k<L;k++)b.set(Math.round(-.5+Math.sin(a)*(35.6-k)),Math.round(cy-.5-Math.cos(a)*(35.6-k)),i%18===0?REDP:CREAM,i%18===0?12:i%6===0?13:9)}
    b.ring(0,cy,30,31.8,CHROME,(u,v)=>4+u*2+v*3);b.disc(0,cy,30,30,DIAL,2);anch.screens.radar=[-30,cy-30,60,60];
    plate('气象雷达',-18-4,337-1);
    // 面板四角：聚焦、亮度、增益；右下是方位游标的摇把
    for(const [px,py,a]of[[-39,350,-50],[-39,422,30],[39,350,60]])kn(px,py,2.6,a);lab(-43,355,8,8);lab(35,355,8,8);b.disc(39,421,4,4,CHROME,(u,v)=>9-u*3-v*4);b.line(39,421,42,417,CHROME,13);b.rect(41,413,3,4,BLACK,7);b.set(41,413,BLACK,12);
    // 左翼：距离显示器、读距计数器、量程
    crt(-76,358,28,17,'ascope',{bz:2});digits(-74,382,'0400');lab(-57,384,8);group(-77,390,30,12);kn(-70,396,2.4,-70);kn(-62,396,2.4,10);kn(-54,396,2.4,80);for(let i=0;i<4;i++)key(-76+i*7,405,5,2,[REDP,SIGNY,LEAF,LEAF][i],i>1);
    // 右翼：距离高度显示器、天线方位和仰角、发射开关
    crt(49,358,28,17,'rhi',{bz:2});inst(56,389,6,{name:'rmin',arc:[0,360],sq:0});inst(71,389,6,{name:'rmax',arc:[-90,90],sq:0});lab(52,398,8);lab(67,398,8);for(let i=0;i<5;i++)key(49+i*4,402,3,2,[CREAM,CREAM,SIGNY,CREAM,CREAM][i],i===2);guard(71,400);
    // 台面：仰角手摇轮、记录本
    b.topLit();b.rect(-73,411,20,4,PAPER,13);b.hl(-71,412,13,BLACK,8);b.lit(8,10);b.disc(61,406,4.4,4.4,CHROME,(u,v)=>{const d=u*u+v*v;return d>.55||Math.abs(u)<.2||Math.abs(v)<.2?10-u*3-v*3:3});b.rect(63,400,2,4,BLACK,8);
    b.front(330);vent(-74,421,24,8,2);vent(50,421,24,8,2);
    // 台顶：对着荧光屏的记录照相机，旋转警示灯
    b.lit(8,10);b.vl(-60,322,24,CHROME,9);b.vl(-59,322,24,CHROME,6);b.line(-60,322,-52,319,CHROME,10);b.panel(-66,309,20,13,BLACK,6,3);b.disc(-46,315.5,3.4,4.2,BLACK,(u,v)=>8-v*4);b.disc(-45,315.5,2,2.6,TEAL,(u,v)=>9-v*4);b.disc(-61,308,3.4,3.4,CHROME,(u,v)=>9-u*2-v*4);b.disc(-52,308,3.4,3.4,CHROME,(u,v)=>8-u*2-v*4);b.set(-64,317,M.E_RED,13);b.rect(-66,342,12,2,DARKM,8);
    b.rect(58,341,12,3,DARKM,7);b.rect(60,333,8,8,REDP,8);b.vl(60,333,8,REDP,12);b.hl(60,332,8,REDP,11);anch.beacon=[64,336];
    anch.dev.radar=[x,312,w,120];});

  // ============ 7 自记仪器：一只长玻璃罩里，温度、气压、雨量三台钟筒 ============
  sh(34,()=>{const x=110,w=172,top=360,D=[1,1,1];body(x,w,404,{mat:WOODB,s:8,depth:6,plinth:5});anch.strips=[];anch.pens=[];
    // 罩子：顶板、四根铜柱、暗里子
    b.topLit();for(let j=0;j<8;j++)b.hl(x+Math.round((7-j)/8*2),352+j,w-2*Math.round((7-j)/8*2),WOODB,9+(j===0?3:0));b.front(top);b.rect(x+1,top,w-2,38,BLACK,(i,j)=>3+(j>30?2:0));b.hl(x,top,w,WOODB,13);
    for(let i=0;i<3;i++){const px=x+7+i*55,sy=top+4;
      // 钟筒：上下铜箍，纸面中间亮两边暗
      b.rect(px,sy-2,38,3,BRASS,9);b.hl(px,sy-2,38,BRASS,14);for(let u=0;u<36;u++){const q=1-((u-17.5)/19)**2;b.vl(px+1+u,sy+1,27,PAPER,Math.round(7+q*7))}for(let k=4;k<36;k+=5)for(let j=0;j<27;j++)b.set(px+1+k+(Math.abs(j-13)>8?-1:0),sy+1+j,LEAF,13);for(let k=4;k<27;k+=5)b.hl(px+1,sy+1+k,36,LEAF,13);b.rect(px,sy+28,38,3,BRASS,8);b.hl(px,sy+28,38,BRASS,13);b.rect(px+14,sy+31,10,2,BRASS,6);anch.strips.push([px+1,sy+1,36,27]);
      // 感应的那一头
      const q=px+40;if(i===0){b.vl(q+6,sy+2,26,BRASS,12);for(let k=0;k<30;k++){const a=k/30*4.4;b.set(Math.round(q+4+Math.cos(a)*(2+k*.09)),Math.round(sy+20+Math.sin(a)*(2+k*.09)),BRASS,15-(k&1)*3)}b.rect(q+5,sy+27,3,3,BRASS,11)}else if(i===1){for(let k=0;k<7;k++){b.hl(q+1,sy+12+k*2,8,BRASS,13-k%2*2);b.hl(q+2,sy+13+k*2,6,BRASS,5)}b.vl(q+5,sy+4,8,CHROME,11)}else{b.rect(q+1,sy+10,8,18,WHITEP,5);b.vl(q+1,sy+10,18,WHITEP,13);b.vl(q+8,sy+10,18,WHITEP,9);b.rect(q+2,sy+18,6,9,TEAL,9);b.hl(q+2,sy+18,6,TEAL,13);b.vl(q+4,sy+4,14,CHROME,11)}
      anch.pens.push([q+5,sy+(i===0?4:i===1?5:6)]);
      // 玻璃上的反光
      for(let k=0;k<3;k++)for(let j=0;j<30;j++)if((j+k)%3===0)b.shade(px+30-j*.5+k*2,sy+j,1)}
    for(const cx of[x,x+56,x+111,x+w-2]){b.vl(cx,top+1,37,BRASS,12);b.vl(cx+1,top+1,37,BRASS,6)}b.rect(x,398,w,3,BRASS,8);b.hl(x,398,w,BRASS,13);
    b.front(top);for(let i=0;i<3;i++){b.panel(x+5+i*55,407,52,17,WOODB,8,2);plate(['气温','气压','降水'][i],x+21+i*55,410,{size:8,m:BRASS,s:9});b.set(x+11+i*55,414,BRASS,12);b.set(x+50+i*55,414,BRASS,12)}
    // 台顶：记录纸卷、墨水瓶
    b.lit(10,11);for(const [px,l] of [[x+8,30],[x+44,24]]){for(let i=0;i<l;i++)for(let k=0;k<8;k++)b.set(px+i,top-17+k,PAPER,Math.round(14-Math.abs(k-2)*1.4));b.disc(px,top-13,3,4,CARD,(u)=>9);b.set(px,top-13,BLACK,3)}b.rect(x+78,top-15,6,6,TEAL,8);b.vl(x+78,top-15,6,TEAL,12);b.rect(x+79,top-17,4,2,BLACK,6);
    anch.cat=[x+118,top-8];
    anch.dev.recorder=[x,326,w,106];});

  // ============ 8 天气图传真记录机 ============
  sh(84,()=>{const x=300,w=150;b.front(340);
    // 两边的铸铁墙板
    for(const lx of [x,x+w-14]){b.rect(lx,344,14,88,GREENP,(i,j)=>9+(fbm((lx+i)/6,j/8,7,2)-.5)*2);b.vl(lx,344,88,GREENP,13);b.vl(lx+13,344,88,GREENP,4);b.hl(lx,344,14,GREENP,14);for(const y of[348,392,426]){b.set(lx+2,y,CHROME,13);b.set(lx+10,y,CHROME,11)}b.rect(lx+2,429,10,3,BLACK,3)}
    // 纸仓：圆鼓鼓的盖子，里头是潮纸卷
    b.lit(9,13);for(let y=326;y<346;y++){const t=(y-326)/19;for(let i=0;i<w-16;i++)b.set(x+8+i,y,GREENP,Math.round(13-t*7-(i<2||i>w-19?2:0)))}b.hl(x+8,345,w-16,BLACK,2);b.rect(x+18,331,24,8,BLACK,2);b.rect(x+19,332,22,6,PAPER,12);b.hl(x+19,332,22,PAPER,15);b.hl(x+19,337,22,PAPER,8);b.rect(x+w-34,334,14,3,CHROME,10);b.hl(x+w-34,334,14,CHROME,14);
    // 记录杆：一条钢刀，三根针挂在皮带上转圈
    b.topLit();b.rect(x+14,346,w-28,3,CHROME,11);b.hl(x+14,346,w-28,CHROME,15);b.front(340);b.rect(x+14,349,w-28,5,BLACK,3);for(let i=0;i<w-30;i+=3)b.set(x+15+i,350+((i/3)%3),CHROME,8);b.hl(x+14,354,w-28,CHROME,7);for(const c of[x+17,x+w-18])b.disc(c,351.5,3,3,CHROME,(u,v)=>9-u*3-v*3);anch.plotter=[x+20,349,110];
    // 走出来的图，底下透光
    b.lit((px,py)=>12-Math.abs(py-372)/34*7,(px,py)=>13-Math.abs(py-374)/34*6);b.rect(x+17,355,116,47,PAPER,13);b.vl(x+17,355,47,PAPER,9);b.vl(x+132,355,47,PAPER,9);anch.chart=[x+18,357,114,44];
    // 控制面板：转速、合作系数、相位、走纸、计时
    b.front(350);unit(x+14,402,w-28,12,{mat:DARKM,s:8});for(let i=0;i<3;i++)kn(x+24+i*9,408,2.2,[-50,20,70][i]);for(let i=0;i<4;i++)key(x+50+i*8,406,6,4,[M.E_GREEN,CREAM,CREAM,REDP][i],i===0);digits(x+86,405,'60288');meter(x+112,405,11,6,.6);
    // 垂下去的图纸和接纸盘
    b.lit(3,5);b.poly([[x+20,414],[x+130,414],[x+126,428],[x+26,428]],PAPER,(px,py)=>12-(py-414)*.4);for(let k=0;k<18;k++)b.set(x+30+k*5,421+Math.round(Math.sin(k*.7)*3),NAVY,6);b.lit(6,8);b.rect(x+22,427,108,4,CHROME,7);b.hl(x+22,427,108,CHROME,12);
    b.lit(10,12);plate('天气图传真',x+w-86,328-1);b.front(340);lens(x+6,350,M.E_RED);lens(x+w-8,350,M.E_GREEN);
    anch.dev.chart=[x,322,w,110];});

  // ============ 9 电传打字机与预警专线 ============
  sh(150,()=>{const x=472,w=146,dt=386;b.topLit();b.rect(x+2,dt-7,w-4,7,WOODB,11);b.front(370);b.hl(x,dt,w,WOODB,13);b.rect(x,dt+1,w,4,WOODB,8);b.lit(2.5,3);b.rect(x+4,dt+5,w-8,41,DARKM,3);
    b.front(370);for(const px of [x+3,x+w-45]){b.panel(px,dt+5,42,41,GREENP,8,2);for(let k=0;k<3;k++){b.panel(px+3,dt+7+k*13,36,12,GREENP,9,2);b.hl(px+15,dt+12+k*13,12,CHROME,12);b.hl(px+15,dt+13+k*13,12,CHROME,5)}}
    // 主机：纸卷在后，打字机构在窗里，四排键，左边是纸带凿孔器，右边是拨号盘
    const tx=x+16;b.lit(9,11);b.disc(tx+13,341,3.4,5,CARD,(u,v)=>9-v*3);b.disc(tx+60,341,3.4,5,CARD,(u,v)=>8-v*3);b.rect(tx+14,337,46,8,PAPER,11);b.hl(tx+14,337,46,PAPER,14);
    b.lit(11,13);b.rect(tx+18,320,38,30,PAPER,13);b.vl(tx+18,320,30,PAPER,15);b.vl(tx+55,320,30,PAPER,10);b.hl(tx+18,320,38,PAPER,11);for(let k=0;k<30;k+=3){b.set(tx+19,321+k,CARD,7);b.set(tx+54,321+k,CARD,7)}anch.telex=[tx+21,323,32,22];
    b.lit(10,12);b.poly([[tx+6,350],[tx+68,350],[tx+74,358],[tx,358]],GREENP,11);b.hl(tx+6,350,62,GREENP,14);b.rect(tx+10,349,54,5,BLACK,3);b.hl(tx+10,349,54,CHROME,9);b.disc(tx+7,351,3,3.4,BLACK,(u,v)=>9-v*4);b.disc(tx+67,351,3,3.4,BLACK,(u,v)=>8-v*4);
    b.front(345);b.rect(tx,358,74,18,GREENP,(i,j)=>10+(fbm(i/9,j/6,5,2)-.5)*2);b.hl(tx,358,74,GREENP,14);b.vl(tx,358,18,GREENP,13);b.vl(tx+73,358,18,GREENP,4);b.rect(tx+30,361,30,7,BLACK,1);b.hl(tx+30,361,30,CHROME,8);for(let i=0;i<13;i++)b.line(tx+45,369,tx+32+i*2.1,363+Math.abs(i-6)*.3,CHROME,5+(i&1)*4);plate('电传',tx+4-2,361);b.disc(tx+66.5,366.5,4,4,BLACK,(u,v)=>7-v*3);for(let a=0;a<7;a++)b.set(Math.floor(tx+66.5+Math.cos(a*.8+.4)*2.6),Math.floor(366.5+Math.sin(a*.8+.4)*2.6),CREAM,11);lens(tx+30,371,M.E_AMBER);lens(tx+35,371,M.E_GREEN);lab(tx+41,372,16);
    b.topLit();b.poly([[tx+1,376],[tx+73,376],[tx+78,388],[tx-3,388]],DARKM,9);for(let r=0;r<4;r++)for(let c=0;c<13;c++){if(r===3&&(c<3||c>9))continue;const kx=tx+6+c*5+r*1.2,ky=377+r*2.7;b.rect(kx,ky,3,2,(c===0||c===12)?GREENP:CREAM,r===3?12:11);b.hl(kx,ky+2,3,BLACK,3)}
    // 凿孔器和垂下来的五单位纸带
    b.front(345);b.panel(tx-14,364,13,18,GREENP,8,2);b.rect(tx-12,367,9,4,BLACK,2);b.hl(tx-12,371,9,CHROME,10);b.disc(tx-8,360,6,6,CARD,(u,v)=>Math.hypot(u,v)<.35?3:10-u*2-v*3);for(let k=0;k<34;k++){const qx=tx-13+Math.round(Math.sin(k*.16)*2.4),qy=382+k*1.3;b.rect(qx,qy,5,2,M.PAPER,12-(k>14?4:0));b.set(qx+1+(k*3)%4,qy,BLACK,4);if(k&1)b.set(qx+(k*5)%5,qy,BLACK,4)}
    // 红色专线电话：不带拨号盘，八个线路键
    const px=x+106;b.lit(9,12);b.poly([[px+3,371],[px+23,371],[px+28,384],[px-2,384]],REDP,9);b.hl(px+3,371,20,REDP,13);for(let r=0;r<2;r++)for(let c=0;c<4;c++)key(px+5+c*4.6,374+r*5,3,3,c===1&&r===0?M.E_RED:CREAM,c===1&&r===0);b.rect(px-1,365,28,4,REDP,10);b.hl(px-1,365,28,REDP,14);b.rect(px-2,366,6,5,REDP,8);b.rect(px+22,366,6,5,REDP,7);b.hl(px-2,384,30,BLACK,2);
    for(let k=0;k<22;k++)b.set(px-3-Math.round(Math.abs(Math.sin(k*.9))*2)-(k>10?1:0),370+k*.8,REDP,k&1?6:11);plate('预警',px+2-2,388-1,{m:SIGNY,s:10});
    // 台灯
    b.lit(8,12);const lx=x+139;b.rect(lx-6,dt-7,11,2,DARKM,8);b.vl(lx,dt-36,29,CHROME,9);b.line(lx,dt-36,lx-7,dt-42,CHROME,9);b.poly([[lx-14,dt-46],[lx-2,dt-46],[lx+2,dt-38],[lx-19,dt-38]],REDP,8);b.hl(lx-13,dt-46,11,REDP,13);b.hl(lx-17,dt-38,17,M.E_WARM,14);anch.desklamps.push([lx-8,dt-36,50]);
    anch.dev.telex=[x,316,98,116];anch.dev.alert=[x+99,340,47,92];});

  // ============ 10 大气采样仪：滤膜夹、冲击式吸收瓶、转子流量计、抽气泵 ============
  sh(200,()=>{const x=640,w=88,top=386;body(x,w,top,{mat:CREAM,s:9,depth:8});plate('大气采样',x+24-4,top+3-1,{m:GREENP,s:8,ink:WHITEP,is:13});
    inst(x+12,top+20,7.4,{name:'aqi',red:.6,sq:0});digits(x+27,top+18,'0024');lab(x+27,top+26,15,3);for(let i=0;i<3;i++)kn(x+52+i*11,top+21,3,[-60,0,50][i]);for(let i=0;i<4;i++)key(x+28+i*7,top+30,5,3,[LEAF,LEAF,SIGNY,REDP][i],i===0);guard(x+76,top+28);vent(x+4,top+33,18,5,2);
    // 滤膜夹：不锈钢圆夹，白膜，螺旋扣
    b.lit(10,12);b.vl(x+11,top-40,32,CHROME,10);b.vl(x+12,top-40,32,CHROME,6);b.rect(x+5,top-10,14,3,DARKM,8);b.disc(x+12,top-34,11,11,CHROME,(u,v)=>9-u*3-v*4);b.disc(x+12,top-34,8.4,8.4,PAPER,(u,v)=>13-u-v*2);for(let i=0;i<36;i++){const a=R()*6.3,q=R()*7;b.set(Math.floor(x+12+Math.cos(a)*q),Math.floor(top-34+Math.sin(a)*q),PAPER,9)}for(const a of[.5,2.6,4.7])b.disc(x+12+Math.cos(a)*10,top-34+Math.sin(a)*10,1.8,1.8,BRASS,11);
    // 铁架上三只吸收瓶：内管插到底，胶管一只接一只
    b.vl(x+27,top-46,38,CHROME,9);b.vl(x+66,top-46,38,CHROME,7);b.hl(x+27,top-38,40,CHROME,11);b.hl(x+27,top-37,40,CHROME,5);[[x+31,TEAL],[x+43,SIGNY],[x+55,REDP]].forEach(([px,m],i)=>{b.rect(px,top-37,8,28,WHITEP,4);b.vl(px,top-37,28,WHITEP,13);b.vl(px+7,top-37,28,WHITEP,8);b.hl(px+1,top-9,6,WHITEP,10);b.rect(px+1,top-24,6,15,m,8);b.hl(px+1,top-24,6,m,12);b.vl(px+3,top-42,31,WHITEP,13);b.set(px+2,top-12,WHITEP,14);b.set(px+5,top-16,WHITEP,13);b.rect(px+1,top-39,6,3,BLACK,6);for(let k=0;k<12;k++)b.set(px+4+k,Math.round(top-42-Math.sin(k/11*3.14)*4),BLACK,7)});
    // 转子流量计，浮子由网页画
    anch.flow=[x+74,top-47,4,38];b.rect(x+72,top-49,7,41,WHITEP,4);b.vl(x+72,top-49,41,WHITEP,13);b.vl(x+78,top-49,41,WHITEP,8);b.rect(x+71,top-51,9,3,BRASS,10);b.rect(x+71,top-10,9,3,BRASS,9);for(let k=0;k<9;k++)b.hl(x+79,top-46+k*4,k%2?1:3,BLACK,5);
    // 抽气泵
    b.lit(6,8);b.panel(x+w-8,404,12,22,DARKM,7,2);for(let k=0;k<6;k++)b.hl(x+w-6,407+k*3,8,BLACK,2);
    anch.dev.air=[x,322,w,110];});

  // ============ 11 数据链路机柜：调制解调器、跳线盘 ============
  sh(250,()=>{const x=748,w=58,top=310;body(x,w,top,{mat:DARKM,s:7,depth:7});b.rect(x+3,top+2,w-6,11,BLACK,2);plate('数据链路',x+10-4,top+2-1);anch.leds=[];
    for(let r=0;r<6;r++){const y=top+15+r*12;unit(x+3,y,w-6,11,{mat:r%2?GREENP:DARKM,s:r%2?7:9,hd:1});const row=[];for(let c=0;c<8;c++){b.rect(x+10+c*4,y+3,2,2,BLACK,2);row.push([x+10+c*4,y+3])}anch.leds.push(row);b.hl(x+10,y+7,18,BLACK,3);lab(x+30,y+7,8,7);b.rect(x+43,y+3,5,5,BLACK,3);b.set(x+45,y+4,CHROME,12)}
    // 跳线盘：两排插孔，四根跳线垂着
    unit(x+3,top+88,w-6,13,{s:8});jacks(x+9,top+91,10);jacks(x+9,top+96,10);for(const [a,c,m,d]of[[0,4,REDP,10],[2,7,SIGNY,14],[3,9,NAVY,8],[6,8,REDP,6]]){const x0=x+10+a*4,x1=x+10+c*4;for(let k=0;k<=24;k++){const u=k/24;b.set(Math.round(x0+(x1-x0)*u),Math.round(top+92+Math.sin(u*3.14)*d),m,k<13?11:8)}}
    b.front(330);grille(x+8,top+105,w-16,9);
    anch.dev.link=[x,300,w,132];});

  // ============ 12 录音棚磁带机（配乐） ============
  sh(290,()=>{const x=824,w=146,top=312;body(x,w,top,{mat:GREENP,s:8,depth:7});
    // 表头桥
    b.lit(8,11);b.panel(x+16,top-26,w-32,20,GREENP,9,3);b.hl(x+16,top-26,w-32,GREENP,14);for(const u of[x+18,x+w-21]){b.vl(u,top-7,4,DARKM,7);b.vl(u+1,top-7,4,DARKM,5)}anch.vu=[];for(const px of [x+22,x+w-52]){const y=top-24;b.panel(px,y,30,17,BLACK,4,2);b.rect(px+2,y+2,26,13,M.CREAM,12);for(let k=0;k<9;k++)b.set(px+4+k*2.7,y+5-Math.round(Math.sin(k/8*Math.PI)*2),k>5?REDP:BLACK,k>5?10:4);anch.vu.push([px+15,y+14,11]);b.set(px+25,y+11,M.E_RED,9)}
    plate('磁带机',x+w/2-20,top-22,{m:GREENP,s:7,ink:WHITEP,is:13});for(let i=0;i<5;i++)lens(x+w/2-13+i*6,top-9,[M.E_GREEN,LEAF,SIGNY,REDP,REDP][i]);
    // 铝面板、两只带盘
    b.front(top);b.panel(x+4,top+3,w-8,76,CHROME,7,2);for(let j=0;j<74;j++)if(hash2(0,j,9)<.42)for(let i=0;i<w-10;i++)if(hash2(i>>3,j,4)<.8)b.shade(x+5+i,top+4+j,-1);for(const [u,v]of[[6,5],[w-9,5],[6,75],[w-9,75]])scr(x+u,top+v);anch.reels=[];
    for(const cx of [x+38,x+108]){const cy=top+30;b.disc(cx+1.5,cy+2.5,26,26,BLACK,3);b.disc(cx+.5,cy+.5,25,25,BLACK,2);anch.reels.push([cx,cy,24])}
    // 计时器在两盘之间
    b.rect(x+61,top+7,24,11,BLACK,2);b.hl(x+61,top+7,24,CHROME,12);anch.counter=[x+62,top+8,22,9];lab(x+66,top+21,14,2);
    // 带路：两只张力臂、导轮、磁头组（消、录、放）、主导轴和压带轮
    const Y=top+66;for(const s of[-1,1]){const ax=x+73+s*50,rx=x+73+s*40;b.disc(ax,Y-3,3,3,DARKM,(u,v)=>9-v*3);b.line(ax,Y-3,rx,Y+3,CHROME,13);b.line(ax,Y-2,rx,Y+4,CHROME,7);b.disc(rx+.5,Y+3.5,3,3,CHROME,(u,v)=>{const d=u*u+v*v;return d<.2?3:11-u*3-v*4});b.line(x+73+s*59,top+42,rx+s*2,Y+1,WOODB,4);b.line(rx-s*2,Y+5,x+73+s*20,Y,WOODB,4);b.disc(x+73+s*21.5,Y,2.2,2.2,CHROME,(u,v)=>10-u*3-v*4)}
    b.panel(x+56,Y-9,34,14,DARKM,8,3);b.hl(x+57,Y-9,32,DARKM,13);for(const [u,m]of[[4,CHROME],[14,CHROME],[24,CHROME]]){b.rect(x+56+u,Y-6,7,8,m,9);b.vl(x+56+u,Y-6,8,m,14);b.vl(x+59+u,Y-6,8,BLACK,2)}b.hl(x+52,Y+3,42,WOODB,4);b.vl(x+97,Y-5,9,CHROME,14);b.vl(x+98,Y-5,9,CHROME,6);b.disc(x+103,Y+1,4,4,BLACK,(u,v)=>{const d=u*u+v*v;return d<.18?12:7-u*2-v*3});
    b.rect(x+57,Y+8,32,2,CHROME,12);b.set(x+70,Y+8,BLACK,2);b.set(x+76,Y+8,BLACK,2); // 接带槽
    // 走带按键、速度、手动转盘
    b.front(top);unit(x+4,top+80,w-8,15,{mat:DARKM,s:8});for(let i=0;i<5;i++)key(x+50+i*10,top+84,8,6,[CREAM,CREAM,M.E_GREEN,CREAM,REDP][i],i===2);tune(x+16,top+88,5);kn(x+31,top+88,2.6,-45);lab(x+25,top+93,12,8);kn(x+112,top+88,2.6,30);kn(x+122,top+88,2.6,60);guard(x+131,top+83);
    // 推子和插孔
    unit(x+4,top+96,w-8,13,{s:7});for(let i=0;i<8;i++){const px=x+12+i*8,k=[4,2,6,3,7,5,2,6][i];b.vl(px,top+98,9,BLACK,1);b.rect(px-2,top+98+k-1,5,3,CHROME,12);b.hl(px-2,top+98+k,5,BLACK,3)}jacks(x+80,top+99,14);jacks(x+80,top+104,14);b.set(x+84,top+99,REDP,12);b.set(x+96,top+104,SIGNY,12);
    // 带盒
    b.lit(3,5);b.rect(x+5,top+110,w-10,6,BLACK,3);for(let i=0;i<24;i++){const m=[REDP,CARD,NAVY,CREAM,TEAL,KHAKI][(i*7+((i/3)|0))%6];b.rect(x+7+i*5.6,top+110,5,6,m,8);b.vl(x+7+i*5.6,top+110,6,m,11);b.hl(x+8+i*5.6,top+112,3,PAPER,12)}
    anch.dev.tape=[x,286,w,146];});
  // —— 两端的零碎 ——
  b.front(370);{const px=-1036;b.poly([[px-9,410],[px+13,410],[px+9,431],[px-5,431]],WOODB,8);b.hl(px-9,410,22,WOODB,12);b.lit(9,9);const RR=rng(8);for(let i=0;i<34;i++){const a=-Math.PI/2+(RR()-.5)*2.3,L=22+RR()*40;let ex=px+2+Math.cos(a)*L*.62,ey=409+Math.sin(a)*L;b.line(px+2,409,ex,ey,LEAF,5);b.disc(ex,ey,3.4+RR()*2.4,2+RR()*1.4,LEAF,(u,v)=>8-u*2-v*4)}}
  {const px=960;b.front(370);for(let y=392;y<431;y++)for(let i=0;i<11;i++){if(y<397&&Math.hypot((i-5)/5.6,(y-397)/5)>1)continue;b.set(px+i,y,REDP,Math.round(11-Math.abs(i-3)*1.1))}b.rect(px+3,386,5,6,DARKM,8);b.line(px+7,387,px+13,392,BLACK,5);b.vl(px+13,392,16,BLACK,5);b.rect(px+1,406,9,9,WHITEP,11);b.hl(px+2,409,6,REDP,8)}
  // —— 左头：衣帽架。大衣、围巾、皮帽 ——
  {const x=-1366;b.front(330);b.vl(x,322,110,WOODB,10);b.vl(x+1,322,110,WOODB,8);b.vl(x+2,322,110,WOODB,5);for(const s of[-1,1]){b.line(x+1,424,x+1+s*11,431,WOODB,7);b.line(x+1,425,x+1+s*11,432,WOODB,4)}b.lit(6,10);b.disc(x+1,320,2.4,2.4,WOODB,(u,v)=>10-u*3-v*3);
    for(const [s,y]of[[-1,329],[1,329],[-1,336],[1,336]]){b.line(x+1,y,x+1+s*8,y-4,BRASS,9);b.set(x+1+s*8,y-5,BRASS,12)}
    // 皮帽
    b.disc(x+10,324,7,4.6,M.FUR,(u,v)=>8-u*2-v*3);b.disc(x+10,320,5.4,3.6,WOODB,(u,v)=>8-u*2-v*3);
    // 大衣：肩、敞开的襟、扣子、下摆的褶
    b.front(334);for(let y=334;y<400;y++){const t=(y-334)/66,w=t<.1?6+t*60:12+t*5;for(let i=-w;i<=w;i++){const u=i/w,f=Math.sin(u*7+t*2)*.9;b.set(x-9+i,y,KHAKI,Math.round(6.6-u*2.4+f-(y>396?2:0)))}}for(let y=338;y<399;y++){b.set(x-9,y,BLACK,3);b.set(x-8,y,GREENP,9)}for(const y of[346,355,364,373]){b.set(x-6,y,BRASS,12);b.set(x-12,y,BRASS,10)}b.rect(x-15,338,5,3,REDP,8);b.rect(x-7,338,5,3,REDP,8);b.hl(x-22,368,8,BLACK,3);b.hl(x-4,368,8,BLACK,3);
    // 围巾
    b.lit(5,9);for(let k=0;k<44;k++){const q=x+13+Math.round(Math.sin(k*.22)*1.2);b.rect(q,333+k,5,1,REDP,k%6<1?5:8+(k&1))}for(let k=0;k<5;k++)b.vl(x+13+k,377,3+(k&1),REDP,7)}
  // —— 右头：铁炉子，坐着一把水壶；旁边是煤斗 ——
  {const x=1306,w=46,t=382;b.front(t,1,1.1);for(const q of[x+3,x+w-7]){b.rect(q,424,4,8,DARKM,5);b.vl(q,424,8,DARKM,8)}b.panel(x,t+4,w,42,DARKM,6,3);for(let j=0;j<42;j+=2)for(let i=1;i<w-1;i++)if(hash2(x+i,j,3)<.10)b.shade(x+i,t+4+j,hash2(i,j,5)<.5?-1:1);
    b.panel(x+9,t+11,28,19,DARKM,5,3);b.rect(x+12,t+15,22,11,BLACK,2);for(const j of[0,4,8])b.rect(x+13,t+16+j,20,2,M.E_AMBER,j===8?13:9);b.rect(x+36,t+19,3,3,BRASS,9);b.panel(x+12,t+34,22,7,DARKM,4,2);b.hl(x+15,t+37,16,BLACK,1);anch.stove=[x+23,t+20];
    b.topLit();b.rect(x-3,t,w+6,4,DARKM,7);b.hl(x-3,t,w+6,DARKM,12);b.front(t);b.hl(x-3,t+4,w+6,BLACK,2);
    // 烟囱：直着上去，拐进墙里
    b.lit((a,y)=>5-(y-300)*.01,(a,y)=>7);for(let y=300;y<t;y++)for(let k=0;k<9;k++)b.set(x+30+k,y,DARKM,Math.round(8.4-Math.abs(k-2.4)*1.1+(y%22===0?-2:y%22===1?2:0)));b.disc(x+34.5,297,9,9,DARKM,(u,v)=>9-u*2-v*4);b.disc(x+34.5,297,6.4,6.4,DARKM,(u,v)=>5-u*2-v*2);b.disc(x+34.5,298,4.6,4.6,DARKM,(u,v)=>7-u*3-v*3);
    // 水壶
    b.lit(8,11);b.disc(x+13,t-6,9,6.4,CHROME,(u,v)=>8.6-u*3-v*3);b.rect(x+5,t-2,17,2,CHROME,5);b.disc(x+13,t-12,4,2,CHROME,9);b.set(x+13,t-15,BLACK,6);b.set(x+12,t-15,BLACK,6);b.line(x+21,t-6,x+26,t-11,CHROME,9);b.line(x+21,t-5,x+26,t-10,CHROME,6);for(let a=0;a<14;a++){const q=Math.PI*(a/13);b.set(Math.round(x+13-Math.cos(q)*8),Math.round(t-11-Math.sin(q)*8),BLACK,7)}anch.kettle=[x+27,t-12];
    // 煤斗和铲子
    b.front(410);const c=x+58;b.poly([[c,412],[c+24,408],[c+20,431],[c+4,431]],DARKM,(i,j)=>8-(i-c)/5);b.line(c,412,c+24,408,DARKM,12);for(let i=0;i<16;i++)b.disc(c+4+i*1.1,410-(i%3)*1.4-Math.sin(i/5)*2,2.2,1.8,BLACK,(u,v)=>5-u*2-v*3);b.line(c+18,410,c+30,392,WOODB,9);b.line(c+19,410,c+31,392,WOODB,6)}
  return b}

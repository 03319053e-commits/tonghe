// 窗外景物：由远到近六层
import {Buf,rng,clamp,lerp,smooth,vnoise,fbm,hash2,bay} from './lib.mjs';
import {M} from '../../js/scene/materials.js';
import {spruce,scots,tiny} from './trees.mjs';
export const EW=1100,EY0=96,EH=262,YH=292;
const mk=()=>new Buf(EW,EH).at(EW/2,-EY0);
const {CONC,CONC2,SNOW,NEEDLE,TRUNK,STEEL,WINL,GLASS,RUST,ROAD,LAMPX,WHITE,WOOD,OLIVE}=M;

// 混凝土立面：竖向模板纹 + 雨痕
function slab(b,x,y,w,h,{m=CONC,s=9,seed=1,board=5,joint=16,streak=.5}={}){
  for(let i=0;i<w;i++){const bd=hash2(Math.floor((x+i)/board),7,seed)*2-1,st=vnoise((x+i)/2.2,seed*3.1,seed);
    for(let j=0;j<h;j++){let l=s+bd*.7;if(joint&&(j%joint)===0)l-=1.2;const run=Math.max(0,st-.55)*3*streak*(1-j/(h*1.1));l-=run*2.2;l+=(fbm((x+i)/19,(y+j)/13,seed,2)-.5)*1.6;b.set(x+i,y+j,m,Math.round(l))}}}
function windows(b,x,y,cols,rows,dx,dy,{w=1,h=1,lit=.4,seed=1,skip=0}={}){for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const q=hash2(c,r,seed);if(q<skip)continue;const on=hash2(c+91,r+17,seed)<lit;const g=Math.floor(hash2(c,r,seed+5)*16);for(let j=0;j<h;j++)for(let i=0;i<w;i++)b.set(x+c*dx+i,y+r*dy+j,on?WINL:GLASS,on?g:4)}}
const cap=(b,x,y,w,t=1)=>{for(let i=0;i<w;i++){const k=t+(hash2(x+i,3,9)<.3?1:0);for(let j=0;j<k;j++)b.set(x+i,y-1-j,SNOW,13-j)}};

// —— 第一层：最远的巨构 ——
export function far1(){const b=mk();
  // 通天塔 A（顶部看不见）
  const tx=-104,tw=46,ty=96;
  slab(b,tx+tw,ty,13,206,{m:CONC2,s:4,seed:4,board:4,joint:12});
  slab(b,tx,ty,tw,206,{s:9,seed:3,board:4,joint:12});
  for(let i=0;i<tw;i+=6)for(let y=ty;y<302;y++){b.shade(tx+i,y,2);b.shade(tx+i+1,y,-1)}
  // 中央竖缝与灯
  b.rect(tx+19,ty,7,206,CONC2,3);windows(b,tx+20,ty+2,3,66,2,3,{lit:.55,seed:11});
  windows(b,tx+3,ty+4,3,25,5,8,{w:2,lit:.22,seed:12,skip:.25});windows(b,tx+30,ty+4,3,25,5,8,{w:2,lit:.22,seed:13,skip:.25});
  // 悬挑体块
  const canti=(x,y,w,h,side)=>{slab(b,x,y,w,h,{s:10,seed:21+y,board:3,joint:0});b.hl(x,y,w,CONC,13);for(let i=0;i<w;i++)for(let k=0;k<6;k++)if(k<6-(side<0?i:w-1-i)*.35)b.set(x+i,y+h+k,CONC2,2);windows(b,x+2,y+3,Math.floor((w-3)/3),Math.floor((h-4)/4),3,4,{w:2,lit:.35,seed:y});cap(b,x,y,w)};
  canti(tx-16,142,20,22,-1);canti(tx+tw-2,186,27,20,1);canti(tx-22,226,30,17,-1);
  // 副塔 B 与空中连廊
  const bx=-166;slab(b,bx+26,136,9,166,{m:CONC2,s:4,seed:6,board:4});slab(b,bx,136,26,166,{s:8,seed:5,board:4,joint:10});
  b.poly([[bx,136],[bx+26,126],[bx+35,130],[bx+35,137],[bx,137]],CONC,11);b.vl(bx+20,106,22,STEEL,6);b.vl(bx+23,114,14,STEEL,6);b.hl(bx+18,112,6,STEEL,6);b.hl(bx+18,117,5,STEEL,6);
  windows(b,bx+4,144,5,30,4,5,{w:2,lit:.30,seed:15,skip:.2});
  slab(b,bx+35,170,27,9,{s:8,seed:8,board:3,joint:0});b.hl(bx+35,170,27,CONC,13);b.hl(bx+35,178,27,CONC2,2);windows(b,bx+37,174,8,1,3,1,{w:2,lit:.7,seed:3});
  slab(b,bx+35,214,27,7,{s:7,seed:9,board:3,joint:0});b.hl(bx+35,214,27,CONC,12);b.hl(bx+35,220,27,CONC2,2);
  // 未完工的巨环
  ring(b,66,206,84,59);
  // 左远端：长条住宅墙
  for(const [x,y,w,sd] of [[-352,244,64,31],[-290,232,58,32],[-234,250,46,33]]){slab(b,x+w,y,6,300-y,{m:CONC2,s:4,seed:sd,board:3});slab(b,x,y,w,300-y,{s:8,seed:sd,board:6,joint:5});windows(b,x+3,y+4,Math.floor((w-4)/3),Math.floor((296-y)/5),3,5,{w:2,h:2,lit:.36,seed:sd,skip:.06});cap(b,x,y,w);for(let i=0;i<3;i++)b.rect(x+8+i*18,y-5,5,5,CONC2,6)}
  // 右远端：山顶碟形大厅与立柱塔
  for(let x=186;x<420;x++){const yy=292-26*Math.exp(-(((x-282)/58)**2))-6*vnoise(x/14,4,2);for(let y=yy;y<304;y++)b.set(x,y,y<yy+3?SNOW:NEEDLE,y<yy+3?11:5)}
  slab(b,322,148,15,122,{s:8,seed:41,board:3,joint:9});slab(b,337,150,6,120,{m:CONC2,s:4,seed:42,board:3});b.rect(326,152,3,104,CONC2,3);windows(b,327,154,1,34,1,3,{lit:.5,seed:44});b.rect(318,142,28,7,CONC,10);b.hl(318,148,28,CONC2,3);b.vl(329,118,24,STEEL,6);b.vl(334,128,14,STEEL,6);
  b.disc(276,246,52,8,CONC2,(u,v)=>v>0?4-v*2:6);for(let x=-52;x<=52;x++){const e=Math.sqrt(1-(x/52)**2);b.set(276+x,246-e*8-0,CONC,12);b.set(276+x,246-e*8+1,CONC,10)}
  b.disc(276,240,40,10,CONC,(u,v)=>11-u*3-v*3);b.disc(276,234,20,6,CONC,(u,v)=>12-u*3-v*2);for(let x=-46;x<47;x+=3){const e=Math.sqrt(1-(x/50)**2);b.set(276+x,247+e*2.4,WINL,(x+50)%16);b.set(277+x,247+e*2.4,WINL,(x+50)%16)}
  b.poly([[252,253],[300,253],[290,270],[262,270]],CONC2,5);for(let i=0;i<5;i++)b.line(254+i*11,253,263+i*6.4,270,CONC,8);
  return b}
function ring(b,cx,cy,R1,R0){
  const dx=9,dy=-1; // 厚度方向
  const inGap=(a)=>a>-1.32&&a<-.34; // 右上角缺口
  const ang=(u,v)=>Math.atan2(v,u);
  // 背面（厚度）
  for(let k=dx;k>0;k--)b.ring(cx+k,cy+dy*k/dx,R0,R1,CONC2,(u,v,t,x,y)=>{const a=ang(u,v);if(inGap(a+.02))return b.getS(x,y)||0;return 3+(u<-.2&&t<.2?3:0)});
  // 清掉缺口处误画
  b.ring(cx,cy,R0,R1,CONC,(u,v,t,x,y)=>{const a=ang(u,v);const seg=(a+Math.PI)/(Math.PI*2)*56,fs=seg-Math.floor(seg);let l=8.4-u*2.4-v*2.0;if(fs<.10)l-=2.6;if(t>.90)l+=2.2;if(t<.09)l-=2.4;if(t>.44&&t<.60)l-=2.2;if((Math.floor(seg)%7)===0&&t>.12&&t<.88)l-=1.1;l+=(vnoise(x/7,y/7,3)-.5)*1.5;return Math.round(l)});
  // 环带窗口
  for(let i=0;i<112;i++){const a=i/112*Math.PI*2-Math.PI;if(inGap(a))continue;const r=lerp(R0,R1,.52);b.set(cx+Math.cos(a)*r,cy+Math.sin(a)*r,(i%3)?WINL:GLASS,(i*7)%16)}
  // 缺口：清空后补钢筋
  for(let y=cy-R1-3;y<cy;y++)for(let x=cx-20;x<cx+R1+dx+4;x++){const u=x+.5-cx,v=y+.5-cy,d=Math.hypot(u,v),a=ang(u,v);const jag=(hash2(Math.floor(d/4),3,1)-.5)*.10;if(a>-1.32+jag&&a<-.34+jag&&d<R1+dx+3&&d>R0-3)b.clear(x,y)}
  for(let i=0;i<7;i++){const r=lerp(R0+2,R1-2,i/6);for(let k=0;k<9+hash2(i,1,2)*9;k++){const a=-1.32+k*.012;b.set(cx+Math.cos(a)*r,cy+Math.sin(a)*r,STEEL,5)}for(let k=0;k<7+hash2(i,2,2)*8;k++){const a=-.34-k*.012;b.set(cx+Math.cos(a)*r,cy+Math.sin(a)*r,STEEL,5)}}
  // 脚手架
  for(let x=cx+R0-6;x<cx+R1+12;x+=6)b.vl(x,cy-58,40,STEEL,6);for(let y=cy-58;y<cy-18;y+=6)b.hl(cx+R0-6,y,31,STEEL,6);
  // 塔吊
  const px=cx+30;b.vl(px,cy-R1-14,34,STEEL,5);b.vl(px+3,cy-R1-14,34,STEEL,5);for(let y=0;y<34;y+=3)b.set(px+1+(y%2),cy-R1-14+y,STEEL,6);
  b.hl(px-20,cy-R1-12,74,STEEL,5);for(let x=0;x<74;x+=3)b.set(px-20+x,cy-R1-14,STEEL,6);b.hl(px-20,cy-R1-15,74,STEEL,5);b.rect(px-20,cy-R1-13,6,5,CONC2,4);b.line(px+1,cy-R1-22,px+50,cy-R1-15,STEEL,5);b.line(px+1,cy-R1-22,px-18,cy-R1-15,STEEL,5);b.vl(px+44,cy-R1-11,24,STEEL,5);b.rect(px+42,cy-R1+12,5,3,CONC2,6);
  // 基座
  for(const [x,y,w] of [[cx-52,276,112],[cx-64,284,136],[cx-78,291,164]]){slab(b,x,y,w,12,{s:9,seed:y,board:5,joint:0});b.hl(x,y,w,SNOW,12);b.rect(x+w,y+1,5,11,CONC2,4)}
  windows(b,cx-46,280,17,1,6,1,{w:2,lit:.6,seed:71});
}

// —— 第二层：超视距天线阵 ——
export function far2(){const b=mk();
  const arr=(x0,x1,top,base,step,s)=>{
    for(let x=x0,i=0;x<=x1;x+=step,i++){ // 桅杆：桁架
      for(let y=top-5;y<base;y++){b.set(x,y,STEEL,s);b.set(x+3,y,STEEL,s-2);const k=(y-top)%6;b.set(x+(k<3?k:6-k),y,STEEL,s-1)}
      b.set(x+1,top-7,STEEL,s);b.set(x+1,top-6,STEEL,s);
      if(x+step<=x1){ // 偶极子笼：每层一对纺锤形振子，外加竖直的反射帘
        for(let y=top;y<base-8;y+=7){for(const c of [x+4+Math.floor((step-4)*.27),x+4+Math.floor((step-4)*.78)]){b.hl(c-2,y,4,STEEL,s+3);b.hl(c-1,y-1,2,STEEL,s+4);b.hl(c-2,y+1,4,STEEL,s-2);b.set(c-3,y,STEEL,s);b.set(c+2,y,STEEL,s)}}
        for(let y=top;y<base-6;y++)if((y%3)!==0)b.set(x+4+((step-4)>>1),y,STEEL,s+1)}
    }
    b.hl(x0,top-2,x1-x0+4,STEEL,s);b.hl(x0,top-5,x1-x0+4,STEEL,s-1);for(let x=x0;x<x1+3;x+=2)b.set(x,top-3-((x>>1)&1),STEEL,s-1);
    for(let y=top+22;y<base-8;y+=28)b.hl(x0,y,x1-x0+4,STEEL,s-1);
    // 走道与雪
    for(let x=x0;x<=x1+3;x++)if(hash2(x,1,4)<.7)b.set(x,top-6,SNOW,11);
  };
  arr(-196,-16,214,304,15,6);arr(2,96,246,304,12,6);
  // 拉索
  for(let i=0;i<7;i++){const x=-190+i*28;for(let k=0;k<40;k++)if(k%2)b.set(x+k*.5,218+k*2.1,STEEL,8)}
  // 地面控制楼
  slab(b,-128,284,58,20,{s:9,seed:51,board:4,joint:6});cap(b,-128,284,58);windows(b,-124,289,13,2,4,6,{w:2,h:2,lit:.6,seed:52});slab(b,-70,288,7,16,{m:CONC2,s:4,seed:53});
  return b}

// —— 第三层：低山、远林、输电线 ——
export function ridge(){const b=mk();const R=rng(5);
  const hy=x=>300-7*Math.sin((x+80)/96)-5*vnoise(x/38,2,3)-3*vnoise(x/11,5,3);
  for(let x=-EW/2;x<EW/2;x++){const h=hy(x);for(let y=Math.floor(h);y<340;y++)b.set(x,y,SNOW,Math.round(9.5-(y-h)*.10+(vnoise(x/9,y/3,2)-.5)*2))}
  const ts=[];for(let i=0;i<1500;i++){const x=(R()-.5)*EW,d=R();const dens=fbm(x/46,d*3,9,3);if(dens<.42)continue;ts.push([hy(x)+d*22-1,x,5+d*5+R()*4])}
  ts.sort((a,b)=>a[0]-b[0]);ts.forEach((t,i)=>tiny(b,t[1],t[0],t[2],i));
  // 输电塔
  const tw=[[-318,300,40],[-214,298,34],[-128,297,28]];
  const pyl=(x,y,h)=>{b.line(x-h*.13,y,x-1,y-h*.55,STEEL,4);b.line(x+h*.13,y,x+1,y-h*.55,STEEL,3);b.vl(x-1,y-h,h*.46,STEEL,4);b.vl(x+1,y-h,h*.46,STEEL,3);for(let k=0;k<h*.5;k+=3){const w=h*.13*(1-k/(h*.55));b.line(x-w,y-k,x+w,y-k-3,STEEL,4)}for(const [k,w] of [[.62,.26],[.78,.20],[.94,.13]]){b.hl(x-h*w,y-h*k,h*w*2+1,STEEL,4)}};
  tw.forEach(t=>pyl(...t));
  for(let i=0;i+1<tw.length;i++)for(const [k,w] of [[.62,.26],[.62,-.26],[.78,.20],[.94,-.13]]){const A=tw[i],B=tw[i+1],x0=A[0]+A[2]*w,y0=A[1]-A[2]*k,x1=B[0]+B[2]*w,y1=B[1]-B[2]*k;for(let x=x0;x<x1;x++){const u=(x-x0)/(x1-x0);b.set(x,y0+(y1-y0)*u+Math.sin(u*Math.PI)*7,STEEL,4)}}
  return b}

// —— 第四层：金字塔雷达、冷却塔、散射通信天线 ——
export function mid3(){const b=mk();const R=rng(77);
  const g=x=>312-4*Math.sin((x-60)/88)-3*vnoise(x/30,1,8);
  for(let x=-EW/2;x<EW/2;x++){const h=g(x);for(let y=Math.floor(h);y<350;y++)b.set(x,y,SNOW,Math.round(10-(y-h)*.10+(vnoise(x/12,y/3,6)-.5)*2))}
  // 冷却塔
  const cool=(cx,top,base,r)=>{for(let y=top;y<base;y++){const t=(y-top)/(base-top),rr=r*(.66+.10*Math.pow(1-t,3)+.34*t*t*.98+.0);for(let x=-rr;x<=rr;x++){const u=x/rr;let l=10-u*4.2-(u>.5?(u-.5)*3:0)+(((Math.floor(Math.asin(clamp(u,-1,1))*14))%3)===0?-.8:0);if(((y-top)%11)===0)l-=1;l-=Math.max(0,vnoise((cx+x)/3,2,cx)-.6)*5*(1-t);b.set(cx+x,y,CONC,Math.round(l))}}
    for(let x=-r*.76;x<=r*.76;x++){const u=x/(r*.76),e=Math.sqrt(1-u*u)*3;b.set(cx+x,top-e*.6,CONC,13);b.set(cx+x,top,CONC2,3);b.set(cx+x,top-1,CONC2,2)}
    for(let x=-r;x<=r;x+=4){b.line(cx+x,base-7,cx+x+2,base,CONC2,3);b.line(cx+x+4,base-7,cx+x+2,base,CONC2,3)}
    for(let i=-2;i<=2;i++)b.set(cx+i*r*.3,top-2,RUST,9)};
  cool(-286,224,314,27);cool(-222,236,316,24);
  // 红白烟囱
  for(const [x,t,w] of [[-252,184,5],[-178,206,4]]){for(let y=t;y<314;y++){const st=Math.floor((y-t)/9)%2===0&&y<t+54;for(let k=0;k<w;k++)b.set(x+k,y,st?RUST:CONC,(k===0?11:k===w-1?4:8))}b.hl(x-1,t+18,w+2,STEEL,3);b.hl(x-1,t+45,w+2,STEEL,3)}
  slab(b,-206,296,72,22,{s:9,seed:61,board:5,joint:7});cap(b,-206,296,72,2);windows(b,-202,302,17,2,4,6,{w:2,h:3,lit:.55,seed:62});slab(b,-134,300,8,18,{m:CONC2,s:4,seed:63});
  // 截顶金字塔（四面相控阵）
  const F=[[152,322],[300,322],[277,238],[183,238]],S=[[300,322],[346,314],[312,240],[277,238]];
  b.poly(S,CONC2,(x,y)=>Math.round(4.6+(vnoise(x/6,y/9,5)-.5)*1.6-((y-238)%12===0?1:0)));
  b.poly(F,CONC,(x,y)=>{let l=9.4+(vnoise(x/5,y/12,4)-.5)*1.8;if((y-238)%12===0)l-=1.4;if(((x-230)%10)===0)l-=.6;l-=Math.max(0,vnoise(x/2.4,1,7)-.62)*6*smooth(238,322,y)*.6;return Math.round(l)});
  b.line(183,238,152,322,CONC,13);b.line(277,238,300,322,CONC,12);
  // 圆形阵面
  b.disc(224,281,31,29,CONC2,5);b.disc(223,280,29,27,CONC,(u,v,x,y)=>{const d=u*u+v*v;let l=11-u*1.6-v*1.6;if(d>.86)l-=3;else if((x%3===0)||(y%3===0))l-=1.6;return Math.round(l)});
  b.rect(262,292,16,16,CONC2,4);for(let y=0;y<14;y++)for(let x=0;x<14;x++)b.set(263+x,293+y,CONC,(x%3===0||y%3===0)?8:11);
  b.poly([[318,262],[331,259],[336,296],[322,300]],CONC2,(x,y)=>(x%3===0||y%3===0)?6:8);
  b.rect(181,232,98,7,CONC,11);b.hl(181,238,98,CONC2,3);b.poly([[279,232],[314,234],[314,240],[279,239]],CONC2,5);cap(b,181,232,98,2);
  for(const [x,w,h] of [[190,12,8],[212,20,12],[246,9,16],[262,10,7]]){slab(b,x,232-h,w,h,{s:9,seed:x,board:3,joint:0});b.rect(x+w,233-h,3,h-1,CONC2,4);cap(b,x,232-h,w)}
  b.disc(222,216,8,7,CONC,(u,v)=>12-u*3-v*3);b.vl(250,196,20,STEEL,5);b.vl(253,204,12,STEEL,5);
  for(let x=187;x<276;x+=6)b.set(x,235,WINL,x%16);windows(b,168,314,20,1,6,1,{w:3,h:2,lit:.7,seed:66,skip:.2});b.rect(206,310,26,13,CONC2,2);b.rect(208,312,22,11,GLASS,2);
  // 对流层散射天线（弧面板）
  const tropo=(x,y,w,h,fl)=>{for(let j=0;j<h;j++){const bow=Math.sin(j/h*Math.PI)*4*(fl?-1:1);for(let i=0;i<w;i++){const u=i/w;let l=9.5-(fl?1-u:u)*3.5+(((j%5)===0||(i%6)===0)?-1.5:0);b.set(x+i+bow,y+j,STEEL,Math.round(l)+2)}}for(let i=0;i<4;i++)b.line(x+(fl?w:0)+i*2*(fl?1:-1),y+6+i*7,x+(fl?w+16:-16),y+h+4,STEEL,3);b.vl(x+(fl?-13:w+13),y+16,h-10,STEEL,4);b.line(x+(fl?-13:w+13),y+16,x+w/2,y+h-2,STEEL,4)};
  tropo(-66,276,26,40,false);tropo(-22,280,24,36,true);
  // 压住底边的树
  const ts=[];for(let i=0;i<620;i++){const x=(R()-.5)*EW,d=R();if(fbm(x/52,d*2,21,3)<.44)continue;ts.push([g(x)+4+d*20,x,8+d*8+R()*5])}
  ts.sort((a,b)=>a[0]-b[0]);ts.forEach((t,i)=>tiny(b,t[1],t[0],t[2],i+3));
  return b}

// —— 第五层：中景林带与转台天线楼 ——
export const DISH={x:106,y:222,r:35};
export function mid4(){const b=mk();const R=rng(31);
  const g=x=>326-3*Math.sin((x+40)/70)-3*vnoise(x/26,4,4);
  for(let x=-EW/2;x<EW/2;x++){const h=g(x);for(let y=Math.floor(h);y<358;y++)b.set(x,y,SNOW,Math.round(11-(y-h)*.12+(vnoise(x/10,y/3,4)-.5)*2))}
  // 天线基座：双层筒体
  const cx=DISH.x;const drum=(y0,y1,r)=>{for(let y=y0;y<y1;y++)for(let x=-r;x<=r;x++){const u=x/r;let l=10.5-u*5+(((y-y0)%9)===0?-1.2:0)+(vnoise((cx+x)/2.4,y/14,2)-.5)*1.6;b.set(cx+x,y,CONC,Math.round(l))}};
  drum(262,332,15);for(let i=-1;i<2;i++)b.rect(cx-1+i*9,268,2,52,CONC2,4);
  for(let k=0;k<9;k++){b.hl(cx-15-k,254+k,31+k*2,CONC,11-(k>6?3:0))}b.hl(cx-23,262,47,CONC2,3);for(let x=-24;x<=24;x+=4)b.vl(cx+x,249,6,STEEL,4);b.hl(cx-24,249,49,STEEL,6);
  windows(b,cx-19,258,10,1,4,1,{w:2,lit:.8,seed:81});b.rect(cx-6,240,13,14,STEEL,6);b.vl(cx-6,240,14,STEEL,9);
  // 附属楼
  slab(b,cx-66,316,50,20,{s:9,seed:82,board:5,joint:7});cap(b,cx-66,316,50,2);windows(b,cx-62,322,8,1,6,1,{w:4,h:4,lit:.75,seed:83});slab(b,cx+15,320,40,15,{s:7,seed:84,board:5,joint:6});cap(b,cx+15,320,40,2);windows(b,cx+20,324,6,1,6,1,{w:3,h:4,lit:.6,seed:85});
  b.rect(cx-24,322,9,12,RUST,6);b.vl(cx-20,322,12,RUST,3);
  const ts=[];for(let i=0;i<330;i++){const x=(R()-.5)*EW,d=R();if(Math.abs(x-cx+6)<62&&d<.8)continue;if(fbm(x/60,d*2,41,3)<.45)continue;ts.push([g(x)+5+d*22,x,17+d*14+R()*12])}
  for(let i=0;i<90;i++){const x=(R()-.5)*EW;if(Math.abs(x-cx+6)<62)continue;ts.push([g(x)+2,x,20+R()*14])}
  ts.sort((a,b)=>a[0]-b[0]);ts.forEach((t,i)=>spruce(b,Math.round(t[1]),Math.round(t[0]),t[2],i+1,{wid:.34+R()*.08,snow:.55}));
  return b}

// —— 第六层：雪原、围墙、道路、岗亭 ——
export const LAMPS=[[-196,349],[-112,346],[-34,343],[34,340],[86,338]];
export function near5(){const b=mk();const R=rng(91);
  const g=x=>337-4*Math.sin((x-30)/90)-3*vnoise(x/34,8,5);
  const road=y=>{const t=(y-332)/26;return[lerp(66,-60,Math.pow(t,1.2)),lerp(4,34,t)]};
  for(let x=-EW/2;x<EW/2;x++){const h=g(x);for(let y=Math.floor(h);y<358;y++){let l=13.4-(y-h)*.16+(fbm(x/22,y/5,5,3)-.5)*6;b.set(x,y,SNOW,Math.round(l))}}
  for(let y=334;y<358;y++){const [c,w]=road(y);for(let x=-w/2-2;x<w/2+2;x++){const e=Math.abs(x)>w/2-1;b.set(c+x,y,e?SNOW:ROAD,e?14:Math.round(9+(Math.abs(Math.abs(x)-w*.22)<w*.07?-3:0)+(hash2(x+c|0,y,2)-.5)*2))}}
  // 菱形浮雕水泥围墙
  for(let i=0;i<13;i++){const x=-318+i*22,y=334+Math.round(Math.sin(i*.6)*1.2)+(i>8?1:0);if(i===6)continue;b.panel(x,y,21,13,CONC,8,2);for(let c=0;c<3;c++)for(let r=0;r<2;r++){const px=x+3+c*6,py=y+2+r*5;for(let k=0;k<5;k++){const wv=2-Math.abs(k-2);for(let q=-wv;q<=wv;q++)b.set(px+2+q,py+k-(r?0:0),CONC,q+k-2<0?11:6)}}cap(b,x,y,21,1);b.rect(x+20,y-1,2,15,CONC2,5)}
  // 岗亭与道闸
  b.panel(-44,325,17,18,OLIVE,8,2);b.rect(-41,329,11,6,WINL,3);b.vl(-36,329,6,OLIVE,5);b.rect(-47,322,23,3,CONC,8);cap(b,-47,322,23,2);b.rect(-26,336,2,8,CONC2,4);
  for(let k=0;k<32;k++)for(let j=0;j<2;j++)b.set(-25+k,335+j-Math.round(k*.06),(k>>2)&1?RUST:WHITE,10-j*3);
  // 履带车
  const v=[176,336];b.rect(v[0],v[1]-7,30,9,OLIVE,8);b.hl(v[0],v[1]-7,30,OLIVE,11);b.rect(v[0]+3,v[1]-14,13,8,OLIVE,9);b.hl(v[0]+3,v[1]-14,13,OLIVE,12);b.rect(v[0]+5,v[1]-12,4,4,GLASS,5);b.rect(v[0]+11,v[1]-12,4,4,GLASS,5);cap(b,v[0]+3,v[1]-14,13,1);cap(b,v[0]+17,v[1]-7,12,2);b.rect(v[0]-1,v[1]+2,32,5,STEEL,2);for(let i=0;i<5;i++)b.disc(v[0]+3+i*6,v[1]+4,2.4,2.4,STEEL,5);b.vl(v[0]+24,v[1]-22,15,STEEL,5);
  // 油桶、电缆盘、木箱
  for(const [x,y] of [[232,341],[238,342],[244,340]]){b.rect(x,y-7,5,8,RUST,7);b.vl(x,y-7,8,RUST,10);b.hl(x,y-4,5,RUST,4);cap(b,x,y-7,5,1)}
  b.disc(262,341,6,6,WOOD,(u,v)=>9-u*3);b.disc(262,341,2,2,WOOD,3);cap(b,258,336,8,1);
  // 路灯杆
  for(const [x,y] of LAMPS){b.vl(x,y-27,27,STEEL,6);b.vl(x+1,y-27,27,STEEL,3);b.hl(x,y-28,7,STEEL,5);b.rect(x+4,y-28,5,2,LAMPX,12);cap(b,x+3,y-28,6,1)}
  // 脚印
  for(let i=0;i<46;i++){const x=120+i*2.6,y=350-Math.sin(i/9)*4+(i&1);b.set(x,y,SNOW,8)}
  const ts=[];for(const [x,y,h] of [[-372,344,64],[-352,346,48],[-330,350,70],[-282,350,44],[-246,352,58],[-160,352,38],[-84,350,30],[-66,352,42],[18,350,24],[140,346,46],[156,350,60],[216,350,40],[290,348,66],[306,352,50],[330,350,74],[362,352,58],[398,348,70],[-420,350,60],[-460,350,72],[450,350,62]])ts.push([x,y,h]);
  ts.sort((a,b)=>a[1]-b[1]);ts.forEach((t,i)=>(i%4===2?scots(b,t[0],t[1],t[2]*1.05,i+3):spruce(b,t[0],t[1],t[2],i+50,{wid:.38,snow:.6})));
  return b}

// —— 第七层：贴近窗户的大树 ——
export function close6(){const b=mk();
  spruce(b,-150,368,118,501,{wid:.40,snow:.60});
  scots(b,-322,372,214,503);spruce(b,-268,372,150,504,{wid:.42});spruce(b,-216,374,92,505,{wid:.44});
  spruce(b,-400,372,170,506,{wid:.40});spruce(b,-452,372,130,508);
  scots(b,226,372,206,511);spruce(b,178,374,104,512,{wid:.42});spruce(b,282,372,164,513,{wid:.42});spruce(b,332,374,112,514,{wid:.44});
  scots(b,392,372,220,515);spruce(b,444,372,150,516);spruce(b,-20,378,54,517,{wid:.5});spruce(b,22,380,44,518,{wid:.5});spruce(b,66,378,66,519,{wid:.46});
  return b}

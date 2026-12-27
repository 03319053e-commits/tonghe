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

  // ============ 3 高空探测台 ============
  sh(-150,()=>{const x=-640,w=84,top=338;body(x,w,top,{s:8,depth:8});
    plate('高空探测',x+22-4,top+2-1);crt(x+9,top+16,66,46,'upper');
    for(let i=0;i<5;i++)knob(x+13+i*9,top+73,2.4);for(let i=0;i<3;i++)lens(x+62+i*5,top+72,[M.REDP,SIGNY,LEAF][i]);vent(x+10,top+80,64,7,2);
    // 旁边的小台与探空仪
    const tx=-552;b.topLit();b.rect(tx,392,52,7,WOODB,10);b.front(380);b.hl(tx,399,52,WOODB,12);b.rect(tx,400,52,3,WOODB,6);b.rect(tx+2,403,3,29,DARKM,7);b.rect(tx+47,403,3,29,DARKM,6);b.hl(tx+3,418,46,DARKM,7);b.lit(3,5);b.panel(tx+8,408,30,10,CARD,8,2);
    b.lit(9,11);b.panel(tx+7,378,18,16,WHITEP,11,2);b.rect(tx+10,382,12,7,M.SIGNY,9);b.text('探',tx+11,378,BLACK,2,{size:8});b.line(tx+25,381,tx+36,374,CHROME,10);b.set(tx+36,373,WHITEP,14);b.set(tx+37,374,WHITEP,14);b.vl(tx+16,372,6,CHROME,9);
    b.disc(tx+36,390,4,4,KHAKI,(u,v)=>9-u*3-v*3);anch.balloon=[tx+16,372];
    // 氦气瓶
    b.front(350);const hx=-512;for(let y=352;y<431;y++)for(let i=0;i<12;i++){if(y<358&&Math.hypot((i-5.5)/6,(y-358)/6)>1)continue;b.set(hx+i,y,TEAL,Math.round(10-Math.abs(i-3.4)*1.05))}b.rect(hx+4,345,4,7,BRASS,9);b.hl(hx+2,346,9,BRASS,11);b.hl(hx,370,12,WHITEP,10);b.hl(hx,371,12,WHITEP,8);b.text('氦',hx+2,372,WHITEP,13,{size:8});
    anch.dev.upper=[x,304,w+56,128];});

  // ============ 4 空间天气机架 ============
  sh(-90,()=>{const x=-480,w=104,top=342;body(x,w,top,{mat:GREENP,s:7,depth:8});
    plate('空间天气',x+4-4,top+2-1);crt(x+8,top+17,52,34,'space');
    b.panel(x+70,top+4,28,58,DARKM,6,3);anch.kp=[x+75,top+8,8,46];for(let i=0;i<9;i++)b.rect(x+75,top+8+i*5,8,4,BLACK,2);for(let i=0;i<9;i++)b.hl(x+86,top+10+i*5,i%3===0?6:3,CREAM,10);
    for(let i=0;i<4;i++)knob(x+13+i*13,top+62,3);for(let i=0;i<6;i++)tog(x+10+i*9,top+74,i%2);b.panel(x+66,top+66,34,14,BLACK,3,1);anch.kpd=[x+68,top+68,30,10];vent(x+8,top+80,88,5,2);
    // 顶上：小电台与天线
    b.lit(8,9);b.panel(x+12,top-22,40,15,DARKM,7,3);b.rect(x+15,top-19,18,8,M.DIAL,4);anch.radioDial=[x+15,top-19,18,8];knob(x+38,top-14,2.4);knob(x+46,top-14,2);b.vl(x+50,top-52,30,CHROME,9);b.set(x+50,top-53,REDP,11);b.panel(x+62,top-18,26,11,GREENP,8,2);vent(x+65,top-15,20,6,2);
    anch.dev.space=[x,300,w,132];});

  // ============ 5 综合实况主控台 ============
  sh(-34,()=>{const x=-350,w=240,top=360;body(x,w,top,{s:9,depth:9});seam(x+88,top+1,50);seam(x+176,top+1,50);
    b.front(top);
    const g=[['temp',-332,375],['rh',-305,375],['pres',-278,375],['vis',-332,398],['cloud',-305,398],['rain',-278,398]];for(const [n,cx,cy] of g)gauge(cx,cy,10,{name:n,red:n==='temp'||n==='rain'?.82:null});
    crt(-255,367,76,40,'main');plate('综合实况',-262,top-9);
    gauge(-150,386,20,{name:'wdir',arc:[0,360]});for(const [t,a] of [['N',0],['E',90],['S',180],['W',270]]){const r=13.5,A=a*Math.PI/180;const tx=Math.round(-150+Math.sin(A)*r),ty=Math.round(386-Math.cos(A)*r);b.text(t,tx-2,ty-7,t==='N'?REDP:BLACK,t==='N'?8:3,{size:8})}
    gauge(-121,374,8,{name:'wspd',red:.7});gauge(-121,398,8,{name:'gust',red:.7});
    ledge(x,w,411,{s:9});
    // 台面：键盘、按钮、文件、茶杯、台灯、小风扇
    b.topLit();b.panel(-246,411,56,5,DARKM,7,1);for(let i=0;i<13;i++)b.set(-243+i*4,413,CREAM,12);for(let i=0;i<12;i++)b.set(-241+i*4,414,CREAM,9);
    b.rect(-330,411,22,5,PAPER,13);b.hl(-327,413,14,BLACK,8);b.rect(-300,412,16,4,PAPER,11);b.line(-306,411,-299,415,REDP,10);
    for(let i=0;i<6;i++)btn(-182+i*6,412,[REDP,SIGNY,LEAF,CREAM,CREAM,REDP][i],4,2);
    b.lit(9,10);b.rect(-140,404,8,8,CHROME,9);b.vl(-140,404,8,CHROME,13);b.rect(-139,402,6,5,M.WOODB,9);b.hl(-139,402,6,WOODB,12);b.set(-132,406,CHROME,11);b.set(-131,407,CHROME,9);b.set(-132,409,CHROME,8);anch.tea=[-136,400];
    // 台灯
    b.lit(8,12);b.rect(-346,top-10,12,3,DARKM,8);b.vl(-341,top-30,20,CHROME,9);b.line(-341,top-30,-334,top-36,CHROME,9);b.poly([[-340,top-40],[-326,top-40],[-321,top-31],[-343,top-31]],GREENP,9);b.hl(-339,top-40,13,GREENP,13);b.hl(-341,top-31,19,M.E_WARM,14);anch.desklamps.push([-332,top-29,62]);
    // 台顶文件与值班牌
    b.lit(10,11);b.rect(-306,top-13,26,6,PAPER,12);b.hl(-306,top-13,26,PAPER,14);b.hl(-306,top-9,26,CARD,8);b.panel(-208,top-19,34,12,WOODB,8,2);b.text('值班',-205,top-21,M.E_RED,13,{size:12});anch.crew=[-208,top-19,34,12];
    b.disc(-128,top-20,9,9,CHROME,5);b.ring(-128,top-20,8,9.4,CHROME,(u,v)=>10-u*3-v*3);for(let a=0;a<4;a++){const t=a*Math.PI/4;b.line(-128-Math.cos(t)*8,top-20-Math.sin(t)*8,-128+Math.cos(t)*8,top-20+Math.sin(t)*8,CHROME,8)}b.disc(-128,top-20,2,2,REDP,9);b.vl(-128,top-11,3,DARKM,8);b.rect(-133,top-9,10,2,DARKM,8);
    b.front(340);for(let i=0;i<4;i++){b.panel(x+10+i*58,421,46,8,GREENP,7,2);b.hl(x+28+i*58,424,10,CHROME,12)}
    anch.dev.main=[x,316,w,116];});

  // ============ 6 气象雷达平面位置显示器 ============
  sh(0,()=>{const x=-80,w=160;body(x,w,360,{s:8,depth:8});ledge(x,w,410,{s:8});
    b.topLit();b.poly([[-40,332],[40,332],[47,340],[-47,340]],GREENP,10);b.front(330);b.rect(-47,340,94,92,GREENP,(i,j)=>9+(fbm(i/13,j/9,3,2)-.5)*2);b.hl(-47,340,94,GREENP,14);b.vl(-47,340,92,GREENP,12);b.vl(46,340,92,GREENP,4);b.vl(45,340,92,GREENP,6);
    for(const [px,py] of [[-44,343],[42,343],[-44,427],[42,427]])scr(px,py);
    const cy=387;b.disc(1,cy+2,39,39,BLACK,2);b.disc(0,cy,38,38,DARKM,(u,v)=>9-u*3.4-v*4.6);b.ring(0,cy,31.6,36,CHROME,(u,v)=>8-u*3-v*4);
    for(let i=0;i<36;i++){const a=i*Math.PI/18;const L=i%3===0?3:1;for(let k=0;k<L;k++)b.set(Math.round(Math.sin(a)*(35-k)),cy-Math.round(Math.cos(a)*(35-k)),i%9===0?REDP:BLACK,i%9===0?10:1)}
    b.ring(0,cy,30,32,BLACK,2);b.disc(0,cy,30,30,DIAL,2);anch.screens.radar=[-30,cy-30,60,60];
    plate('气象雷达',-18-4,339-1);
    // 左翼：距离显示器与旋钮
    crt(-75,366,24,15,'ascope',{bz:3});knob(-72,392,2.6);knob(-62,392,2.6);knob(-53,392,2);for(let i=0;i<4;i++)lens(-74+i*6,401,[REDP,SIGNY,LEAF,LEAF][i]);
    // 右翼：表与按钮阵
    gauge(57,372,7,{name:'rmin'});gauge(72,372,5.6,{name:'rmax'});for(let r=0;r<3;r++)for(let c=0;c<5;c++)btn(50+c*5,385+r*5,(r*5+c)%7===0?REDP:(r+c)%4===0?SIGNY:CREAM,3,2);tog(54,404,1);tog(62,404,0);tog(70,404,1);
    b.topLit();b.rect(-72,411,18,4,BLACK,5);for(let i=0;i<5;i++)b.set(-70+i*3,412,CREAM,11);b.lit(8,10);b.vl(63,402,9,CHROME,10);b.disc(63,402,2.4,2.4,REDP,(u,v)=>10-u*2-v*3);b.disc(63,411,4,2,BLACK,5);
    b.front(330);vent(-74,421,24,8,2);vent(50,421,24,8,2);
    // 台顶：旋转警示灯座
    b.lit(8,9);b.rect(58,349,12,3,DARKM,7);b.rect(60,341,8,8,REDP,8);b.vl(60,341,8,REDP,12);b.hl(60,340,8,REDP,11);anch.beacon=[64,344];b.panel(-76,344,22,9,DARKM,6,2);for(let i=0;i<6;i++)b.set(-73+i*3,348,i%2?M.E_GREEN:M.E_AMBER,9);
    anch.dev.radar=[x,322,w,110];});

  // ============ 7 自记仪器台 ============
  sh(34,()=>{const x=110,w=172,top=360;body(x,w,top,{s:9,depth:9});anch.strips=[];
    for(let i=0;i<3;i++){const px=x+7+i*55;b.panel(px,top+5,48,42,DARKM,6,3);b.rect(px+3,top+8,42,33,PAPER,12);b.hl(px+3,top+8,42,PAPER,7);b.hl(px+3,top+40,42,PAPER,8);for(let k=4;k<42;k+=6)b.vl(px+3+k,top+9,31,LEAF,13);for(let k=5;k<32;k+=6)b.hl(px+3,top+8+k,42,LEAF,13);b.rect(px+1,top+8,2,33,CHROME,8);b.rect(px+45,top+8,2,33,CHROME,6);anch.strips.push([px+3,top+9,42,31]);plate(['气温','气压','降水'][i],px+14,top+49,{size:8});knob(px+5,top+54,2);knob(px+42,top+54,2)}
    // 台顶：记录纸卷
    b.lit(10,11);for(const [px,l] of [[x+8,30],[x+44,24]]){for(let i=0;i<l;i++)for(let k=0;k<8;k++)b.set(px+i,top-17+k,PAPER,Math.round(14-Math.abs(k-2)*1.4));b.disc(px,top-13,3,4,CARD,(u)=>9);b.set(px,top-13,BLACK,3)}
    anch.cat=[x+118,top-8];
    b.front(top);for(let i=0;i<3;i++){b.panel(x+6+i*55,top+61,50,8,GREENP,8,2);b.hl(x+26+i*55,top+64,10,CHROME,12)}
    anch.dev.recorder=[x,326,w,106];});

  // ============ 8 天气图绘制机 ============
  sh(84,()=>{const x=300,w=150;b.front(350);for(const lx of [x+6,x+w-16]){b.rect(lx,352,10,80,GREENP,8);b.vl(lx,352,80,GREENP,12);b.vl(lx+9,352,80,GREENP,4)}b.rect(x+16,418,w-32,5,DARKM,6);b.hl(x+16,418,w-32,DARKM,10);
    // 滚筒
    for(let y=356;y<404;y++)for(let i=0;i<w-20;i++){const t=(y-356)/47;b.set(x+10+i,y,DARKM,Math.round(4+7*Math.sin(Math.PI*Math.pow(t,.8))-(t>.7?3:0)))}
    b.lit((px,py)=>12-Math.abs(py-370)/34*9,(px,py)=>13-Math.abs(py-372)/34*8);b.rect(x+17,358,116,44,PAPER,13);anch.chart=[x+18,358,114,44];
    // 垂下的图纸
    b.lit(3,5);b.poly([[x+20,403],[x+130,403],[x+126,428],[x+26,428]],PAPER,(px,py)=>12-(py-403)*.2);for(let k=0;k<18;k++)b.set(x+30+k*5,414+Math.round(Math.sin(k*.7)*3),NAVY,6);b.lit(6,8);b.rect(x+24,427,106,3,PAPER,14);
    b.front(350);for(const ex of [x+8,x+w-14]){b.disc(ex+3,380,9,25,CHROME,(u,v)=>8-u*3-v*3);b.disc(ex+3,380,3,8,DARKM,8)}
    // 横梁
    b.topLit();b.rect(x+4,346,w-8,4,CHROME,11);b.front(340);b.hl(x+4,350,w-8,CHROME,6);b.panel(x,342,16,14,GREENP,9,3);b.panel(x+w-16,342,16,14,GREENP,9,3);anch.plotter=[x+20,350,108];
    plate('天气图绘制机',x+48-6,336-1);lens(x+5,346,M.E_RED);lens(x+w-9,346,M.E_GREEN);
    anch.dev.chart=[x,326,w,106];});

  // ============ 9 电传打字机与预警电话 ============
  sh(150,()=>{const x=472,w=146,dt=386;b.topLit();b.rect(x+2,dt-7,w-4,7,WOODB,11);b.front(370);b.hl(x,dt,w,WOODB,13);b.rect(x,dt+1,w,4,WOODB,8);b.lit(2.5,3);b.rect(x+4,dt+5,w-8,41,DARKM,3);
    b.front(370);for(const px of [x+3,x+w-45]){b.panel(px,dt+5,42,41,GREENP,8,2);for(let k=0;k<3;k++){b.panel(px+3,dt+7+k*13,36,12,GREENP,9,2);b.hl(px+15,dt+12+k*13,12,CHROME,12);b.hl(px+15,dt+13+k*13,12,CHROME,5)}}
    // 主机
    const tx=x+12;b.lit(10,12);b.poly([[tx+4,352],[tx+70,352],[tx+74,360],[tx,360]],GREENP,10);b.front(345);b.rect(tx,360,74,18,GREENP,9);b.hl(tx,360,74,GREENP,13);b.vl(tx,360,18,GREENP,12);b.vl(tx+73,360,18,GREENP,4);
    b.rect(tx+14,346,46,8,BLACK,4);b.hl(tx+14,346,46,BLACK,8);b.disc(tx+13,350,3,4,CHROME,9);b.disc(tx+61,350,3,4,CHROME,7);b.lit(11,13);b.rect(tx+18,322,38,27,PAPER,13);b.vl(tx+18,322,27,PAPER,15);b.vl(tx+55,322,27,PAPER,10);b.hl(tx+18,322,38,PAPER,11);anch.telex=[tx+20,324,34,22];
    b.front(345);plate('电传',tx+4-2,364-1);b.topLit();b.poly([[tx+2,378],[tx+72,378],[tx+76,388],[tx-2,388]],GREENP,9);for(let r=0;r<3;r++)for(let c=0;c<14;c++){b.rect(tx+6+c*4.6+r,379+r*3,3,2,BLACK,7);b.set(tx+6+c*4.6+r,379+r*3,CREAM,12)}
    b.front(345);lens(tx+62,365,M.E_AMBER);lens(tx+67,365,M.E_GREEN);
    // 红电话
    const px=x+100;b.lit(9,12);b.poly([[px+4,372],[px+22,372],[px+27,384],[px-1,384]],REDP,9);b.disc(px+13,378,5,4,CREAM,10);b.disc(px+13,378,2,1.6,BLACK,3);b.rect(px,366,26,4,REDP,10);b.hl(px,366,26,REDP,14);b.rect(px-1,367,5,5,REDP,8);b.rect(px+22,367,5,5,REDP,7);b.hl(px-1,384,28,BLACK,2);
    for(let k=0;k<8;k++)b.set(px+28+k*.8,376+Math.round(Math.sin(k*1.6)*2)+k,BLACK,6);plate('预警',px+1-2,388-1,{m:SIGNY,s:10});
    // 台灯
    b.lit(8,12);const lx=x+134;b.rect(lx-6,dt-7,12,2,DARKM,8);b.vl(lx,dt-36,29,CHROME,9);b.line(lx,dt-36,lx-7,dt-42,CHROME,9);b.poly([[lx-14,dt-46],[lx-2,dt-46],[lx+2,dt-38],[lx-19,dt-38]],REDP,8);b.hl(lx-13,dt-46,11,REDP,13);b.hl(lx-17,dt-38,17,M.E_WARM,14);anch.desklamps.push([lx-8,dt-36,50]);
    anch.dev.telex=[x,316,96,116];anch.dev.alert=[x+96,340,50,92];});

  // ============ 10 大气采样仪 ============
  sh(200,()=>{const x=640,w=88,top=386;body(x,w,top,{mat:CREAM,s:9,depth:8});plate('大气采样',x+24-4,top+3-1,{m:GREENP,s:8,ink:WHITEP,is:13});
    gauge(x+15,top+19,8,{name:'aqi',red:.6});for(let i=0;i<4;i++)knob(x+34+i*10,top+20,2.6);for(let i=0;i<5;i++)lens(x+31+i*9,top+30,[LEAF,LEAF,SIGNY,REDP,REDP][i]);b.panel(x+4,top+31,20,8,CREAM,9,2);
    // 玻璃钟罩、滤膜转盘
    b.lit(10,11);b.rect(x+6,top-11,34,4,DARKM,8);b.disc(x+23,top-26,14,15,WHITEP,(u,v)=>{const d=u*u+v*v;return d>.80?12-u*2:d>.62?6:4});b.rect(x+9,top-26,28,15,WHITEP,(i,j)=>i<2||i>25?11:5);b.vl(x+13,top-32,18,WHITEP,14);b.disc(x+23,top-18,9,3.4,PAPER,(u,v)=>13-u*2);b.disc(x+23,top-18,3,1.3,DARKM,7);b.disc(x+23,top-42,2,2,WHITEP,13);b.vl(x+23,top-36,16,CHROME,8);
    // 流量计与洗气瓶
    for(const [px,h,m] of [[x+48,38,TEAL],[x+58,32,SIGNY],[x+68,26,REDP]]){b.rect(px,top-8-h,7,h,WHITEP,5);b.vl(px,top-8-h,h,WHITEP,13);b.vl(px+6,top-8-h,h,WHITEP,8);b.rect(px+1,top-8-h*.55,5,h*.55,m,8);b.vl(px+1,top-8-h*.55,h*.55,m,11);b.rect(px+2,top-11-h,3,3,BLACK,5)}
    anch.flow=[x+80,top-46,4,38];b.rect(x+78,top-48,7,41,WHITEP,4);b.vl(x+78,top-48,41,WHITEP,13);b.vl(x+84,top-48,41,WHITEP,8);b.hl(x+77,top-49,9,CHROME,10);
    for(let k=0;k<22;k++)b.set(x+38+k,top-50+Math.round(Math.sin(k*.35)*2),BLACK,6);
    anch.dev.air=[x,322,w,110];});

  // ============ 11 数据链路机柜 ============
  sh(250,()=>{const x=748,w=58,top=318;body(x,w,top,{mat:DARKM,s:7,depth:7});plate('数据链路',x+10-4,top+2-1);anch.leds=[];
    for(let r=0;r<6;r++){const y=top+15+r*13;b.panel(x+4,y,w-8,11,r%2?GREENP:DARKM,r%2?7:8,2);const row=[];for(let c=0;c<8;c++){b.rect(x+8+c*4,y+3,2,2,BLACK,2);row.push([x+8+c*4,y+3])}anch.leds.push(row);for(let k=0;k<3;k++)b.hl(x+42,y+3+k*2,9,BLACK,2);b.hl(x+8,y+7,30,BLACK,3);scr(x+5,y+1);scr(x+w-7,y+1)}
    for(let i=0;i<5;i++){let px=x+8+i*9,py=top+92;const m=[REDP,SIGNY,NAVY,REDP,TEAL][i];b.set(px,py,CHROME,11);for(let k=0;k<14;k++)b.set(px+Math.round(Math.sin(k*.5+i)*2),py+k,m,8)}
    anch.dev.link=[x,300,w,132];});

  // ============ 12 磁带机（配乐） ============
  sh(290,()=>{const x=824,w=146,top=314;body(x,w,top,{mat:GREENP,s:8,depth:8});b.front(top);b.panel(x+4,top+4,w-8,78,CREAM,9,2);anch.reels=[];
    for(const cx of [x+40,x+106]){const cy=top+34;b.disc(cx+1,cy+2,27,27,BLACK,3);b.disc(cx,cy,26,26,CREAM,7);b.disc(cx,cy,25,25,BLACK,3);anch.reels.push([cx,cy,24])}
    // 磁头组
    b.panel(x+56,top+56,34,16,DARKM,7,3);b.rect(x+60,top+60,6,8,CHROME,9);b.rect(x+70,top+59,6,9,CHROME,10);b.rect(x+80,top+60,6,8,CHROME,8);b.line(x+18,top+50,x+34,top+66,BLACK,5);b.line(x+34,top+66,x+56,top+63,BLACK,5);b.line(x+90,top+63,x+112,top+66,BLACK,5);b.line(x+112,top+66,x+128,top+50,BLACK,5);b.disc(x+34,top+66,3,3,CHROME,9);b.disc(x+112,top+66,3,3,CHROME,9);
    plate('磁带机',x+59-3,top+5-1,{m:GREENP,s:8,ink:WHITEP,is:13});anch.counter=[x+62,top+17,22,9];b.rect(x+61,top+16,24,11,BLACK,2);
    for(let i=0;i<5;i++)btn(x+60+i*6,top+75,i===2?REDP:BLACK,5,4);
    anch.vu=[];for(const px of [x+6,x+w-36]){const y=top+85;b.panel(px,y,30,17,BLACK,4,2);b.rect(px+2,y+2,26,13,M.CREAM,12);for(let k=0;k<9;k++)b.set(px+4+k*2.7,y+5-Math.round(Math.sin(k/8*Math.PI)*2),k>5?REDP:BLACK,k>5?10:4);anch.vu.push([px+15,y+14,11])}
    for(let i=0;i<8;i++){const px=x+42+i*8;b.vl(px,top+86,15,BLACK,2);b.rect(px-2,top+86+[4,8,2,6,9,5,3,7][i],5,3,CHROME,11);b.hl(px-2,top+87+[4,8,2,6,9,5,3,7][i],5,BLACK,3)}
    b.lit(3,5);b.rect(x+5,top+105,w-10,9,BLACK,3);for(let i=0;i<24;i++){const m=[REDP,CARD,NAVY,CREAM,TEAL,KHAKI][(i*7+((i/3)|0))%6];b.rect(x+7+i*5.6,top+106,5,8,m,8);b.vl(x+7+i*5.6,top+106,8,m,11);b.hl(x+8+i*5.6,top+109,3,PAPER,12)}
    anch.dev.tape=[x,298,w,134];});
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

// 地形：地面、群山、火山、岩丘、沙丘、水面、田地
import {EW,clamp,lerp,smooth,rng,h2,vn,fbm,rid,M,salt} from './base.js';
const {SNOW,GRASS,DRY,SOIL,ROCK,ROCK2,SAND,WATER,ICE,CROP,STRAW,EVER,GLAC,FOAM,LAVA,MOSS,FLOW}=M,X0=-EW/2,X1=EW/2;

// 地面：从 fn(x) 填到 yb。m 可以是函数 (x,y,离地表多深)；thin 越大雪越难盖住（草高、石多）
export function ground(b,fn,yb,{m=GRASS,l=10,grad=-.10,amp=5,sx=22,sy=5,seed=5,thin=0,sl=13.4,x0=X0,x1=X1}={}){
  for(let x=x0;x<x1;x++){const h=fn(x);for(let y=Math.floor(h);y<yb;y++){const q=fbm(x/sx,y/sy,seed,3),d=y-h,mt=typeof m==='function'?m(x,y,d):m;if(!mt)continue;b.set(x,y,mt,Math.round(l+d*grad+(q-.5)*amp+(h2(x,y,seed)-.5)*1.4));if(mt!==WATER)b.sno(x,y,1+thin+(1-q)*9*(.6+.4*h2(x>>1,y,seed+1)),Math.round(sl+Math.max(-4,d*-.12)+(q-.5)*5))}}}

// 群山：h(x) 给出山高（像素），坡面明暗来自脊状噪声；snow 为常年雪线（占 amp 的比例），veg 为林线
export function peaks(b,{base=300,h,amp=40,m=ROCK,m2=ROCK2,snow=9,veg=0,vm=EVER,seed=1,k=26,sc=16,x0=X0,x1=X1,l=8,yb=320,edge=.18}={}){
  for(let x=x0;x<x1;x++){const H=h(x);if(H<=0)continue;const top=base-H;for(let y=Math.floor(top);y<yb;y++){const al=(base-y)/amp,f=(u,v)=>rid(u/sc+3,v/(sc*1.25)+seed,seed,4),g=f(x-1.2,y)-f(x+1.2,y),v=f(x,y),slope=(h(x+2)-h(x-2))*.25;
      let L=l+g*k+slope*1.5+(v-.4)*5-(y-top<1.5?-1.8:0);const nz=vn(x/3.1,y/2.3,seed)-.5,cv=al+nz*edge+(v-.4)*.34;
      if(cv>snow){b.set(x,y,GLAC,clamp(Math.round(9.6+g*k*.9+slope*1.2),3,15))}
      else if(al+nz*.22<veg){b.set(x,y,vm,clamp(Math.round(L-1+(h2(x,y,seed)-.5)*3),1,13));b.sno(x,y,8-al*4+nz*8,clamp(10+g*k*.6,4,14))}
      else{b.set(x,y,g+nz*.05<-.02?m2:m,clamp(Math.round(L),1,15));b.sno(x,y,clamp(7.5-al*6+nz*9-(v-.4)*7,1,15),clamp(10.5+g*k*.8+slope,4,15))}}}}
// 常用山形
export const alp=(seed,amp,wl=90,sharp=1)=>x=>amp*(.30+.95*Math.pow(rid(x/wl+seed*3.1,seed*.37,seed,5),sharp)-.12*vn(x/7,seed,seed));
export const hill=(seed,amp,wl=110)=>x=>amp*(.35+.75*vn(x/wl+seed*1.7,seed,seed)+.18*vn(x/(wl*.31),seed*2,seed)-.05);

// 火山锥：两翼内凹。cap 常年雪盖住的比例
export function volcano(b,cx,base,H,W,{m=ROCK,m2=ROCK2,cap=.3,crater=.09,seed=3,yb=320,l=8,wild=1,vm=0,veg=0}={}){const f=x=>{const d=Math.abs(x-cx)/W;if(d>1.6)return 0;const c=crater;return d<c?H*(1-(c<.08?.014:.030)*(1+Math.cos(d/c*3.14))*.5):H*Math.pow(Math.max(0,1-(d-c)/1.5),2.05)*(1+.02*Math.sin(x/5))};
  for(let x=Math.floor(cx-W*1.5);x<cx+W*1.5;x++){const t=f(x);if(t<1)continue;for(let y=Math.floor(base-t);y<yb;y++){const al=(base-y)/H,u=(x-cx)/W,fan=Math.sin((x-cx)/(1.6+(1-al)*9)+seed)*.5+vn((x-cx)/(1+(1-al)*8),2,seed)-.5;let L=l+(u<0?2.6:-2)*Math.min(1,Math.abs(u)*3)+fan*2.4*wild;const e=al+fan*.13*(1.2-al);
      if(cap>0&&e>1-cap)b.set(x,y,GLAC,clamp(Math.round(11.4+(u<0?2:-2.6)*Math.min(1,Math.abs(u)*4)+fan*2),4,15));else if(al<veg+fan*.08&&vm){b.set(x,y,vm,clamp(Math.round(L-1),1,12));b.sno(x,y,9-al*3+h2(x,y,3)*4,11)}else{b.set(x,y,fan<-.18?m2:m,clamp(Math.round(L),1,14));b.sno(x,y,clamp(9-al*9+fan*7,1,15),clamp(11+(u<0?2:-2)+fan*2,4,15))}}}}

// 平顶山、孤峰：层状岩壁
export function mesa(b,x,w,top,base,{seed=1,m=ROCK,m2=ROCK2,tal=.42,l=9,yb=320}={}){for(let y=top;y<yb;y++){const t=(y-top)/(base-top),wall=1-tal,sp=t<wall?t*2.2:2.2*wall+(t-wall)/tal*w*.42,j=(vn(y/3.2,seed,seed)-.5)*3+(vn(y/9,seed*2,seed)-.5)*4;const a=x-w/2-sp+j,c=x+w/2+sp-j;for(let X=Math.floor(a);X<c;X++){const u=(X-x)/(w/2+sp);const st=Math.floor((y-top)/3.4+vn(X/30,1,seed)*1.4);let L=l-u*2.4+(h2(st,1,seed)-.5)*3+(vn(X/2.1,y/9,seed)-.5)*(t<wall?3.2:1.2);if(t<wall&&vn(X/3,2,seed+4)<.22)L-=2.4;if(y-top<2)L+=2.4;b.set(X,y,t<wall&&h2(st,3,seed)<.32?m2:m,clamp(Math.round(L),1,15));b.sno(X,y,y-top<2?3:6+h2(X>>1,y,seed)*8,12-u*2)}}}

// 喀斯特峰林：圆头石柱，顶上和背阴处长满树
export function karst(b,x,w,H,base,{seed=1,l=7,yb=320,vm=EVER,m=ROCK}={}){for(let h=0;h<H;h++){const t=h/H,p=Math.pow(Math.max(0,1-Math.pow(t,3.4)),.5)*(1+.14*Math.sin(t*5+seed)),a=-w/2*p*(1+.20*(vn(t*5,1,seed)-.5)),c=w/2*p*(1+.20*(vn(t*5,7,seed)-.5));for(let X=Math.floor(a);X<c;X++){const u=X/(w/2*p+.01),y=base-h,q=vn((x+X)/3.4,y/6,seed),st=vn((x+X)/1.8,y/15,seed+3);const green=q+.34*t+(u>.2?.1:0)>.56||t>.93;let L=l-u*2.6+(green?(h2(x+X|0,y,seed)-.5)*2.6:(st-.5)*4);b.set(x+X,y,green?vm:m,clamp(Math.round(L+(green?-1:1.6)),1,14));b.sno(x+X,y,7+h2(X|0,h,seed)*8,11)}}for(let y=base;y<yb;y++)for(let X=Math.floor(-w/2);X<w/2;X++)if(!b.getM(x+X,y))b.set(x+X,y,vm,4)}

// 沙丘：迎光面亮、背光面暗，脊线清楚
export function dunes(b,{n=9,base=318,h=26,w=150,seed=1,m=SAND,l=10,yb=340,x0=X0,x1=X1,rip=1}={}){const R=rng(seed*71+5),D=[];for(let i=0;i<n;i++)D.push([lerp(x0,x1,(i+.5)/n)+(R()-.5)*w*.6,h*(.55+R()*.7),w*(.7+R()*.6),R()*9]);D.sort((p,q)=>q[1]-p[1]);
  for(const [cx,H,W,ph] of D){for(let X=Math.floor(cx-W*1.1);X<cx+W*.9;X++){const u=(X-cx)/W,t=u<0?Math.pow(Math.max(0,1+u/1.1),1.7):Math.pow(Math.max(0,1-u/.9),1.35);const top=base-H*t;for(let y=Math.floor(top);y<yb;y++){const cr=cx+(y-(base-H))*.62+Math.sin(y/5+ph)*3.4,lit=X<cr;let L=lit?l+2.6-(y-top)*.035+(rip?Math.sin((y*1.9+X*.35))*.7:0):l-3.6+(y-top)*.05;L+=(vn(X/5,y/3,seed)-.5)*1.1;if(y-top<1)L+=1.4;b.set(X,y,m,clamp(Math.round(L),2,15));b.sno(X,y,(lit?6:3)+h2(X,y,seed)*6,lit?13:8)}}}}

// 水面：横向波纹；ice 0–1 结冰；glint 反光
export function water(b,y0,y1,{x0=X0,x1=X1,ice=0,seed=1,fn=null,l=7,calm=0,m=WATER}={}){for(let x=x0;x<x1;x++){const t=fn?fn(x):y0,e=y1;for(let y=Math.floor(t);y<e;y++){const d=(y-y0)/Math.max(1,y1-y0),w=vn(x/(4+d*16),y*1.25,seed),w2=vn(x/(2+d*7),y*2.1,seed+4);const fl=vn(x/(9+d*22),y/(1.4+d*2.6),seed+9)*.72+vn(x/3.6,y/1.6,seed+11)*.28;
    if(ice>0&&fl<ice*1.06){const ed=fl>ice*1.06-.05;b.set(x,y,ICE,ed&&ice<.98?7:Math.round(11+(w-.5)*3+(fl>.6?-1:0)));b.sno(x,y,4+h2(x>>2,y,seed)*5+(ed?5:0),13+(w-.5)*3)}
    else{let L=l+(w-.5)*(calm?1.5:6)+(w2>.80?2.6:0);if(y-t<1)L+=1.4;b.set(x,y,m,clamp(Math.round(L),1,15))}}}}
// 浪花、岸线
export function surf(b,fn,{x0=X0,x1=X1,seed=2,n=3}={}){for(let i=0;i<n;i++)for(let x=x0;x<x1;x++){if(vn(x/11,i*3.1,seed)<.42)continue;b.set(x,fn(x)-i*3-1+Math.sin(x/17+i)*1.1,FOAM,12-i*2)}}

// 田：st 为 young 青苗 / green / gold / stubble / flood 灌水 / bare
export function field(b,fn,yb,{x0,x1,st='green',seed=1,l=9,slope=.35}={}){const mt={young:CROP,green:CROP,gold:STRAW,stubble:DRY,bare:SOIL,flower:FLOW,flood:WATER}[st]||CROP;for(let x=x0;x<x1;x++){const h=fn(x);for(let y=Math.floor(h);y<yb;y++){const row=Math.floor((x+(y-h)*slope*6)/2.6),on=((row%2)+2)%2===0;let m=mt,L=l+(on?1.4:-1.2)+(h2(x,y,seed)-.5)*1.8;if(st==='young'&&!on){m=SOIL;L=8}if(st==='stubble'&&!on)m=SOIL;if(st==='flood'){L=8.5+(vn(x/9,y*1.4,seed)-.5)*4;if(on&&(y+row)%2===0&&h2(x,y,seed)<.5){m=CROP;L=8}}b.set(x,y,m,clamp(Math.round(L),1,15));b.sno(x,y,(on&&st!=='bare'?6:2)+h2(x>>1,y,seed)*5,12+(on?1:-1))}}}
// 梯田：一级一级的水平台
export function terraces(b,fn,yb,{x0,x1,step=5,st='green',seed=1}={}){const mt={young:CROP,green:CROP,gold:STRAW,stubble:DRY,bare:SOIL,flood:WATER}[st]||CROP;for(let x=x0;x<x1;x++){const h=fn(x);for(let y=Math.floor(h);y<yb;y++){const lv=y+Math.sin(x/23+seed)*3+vn(x/31,1,seed)*7,k=((lv%step)+step)%step;if(k<1){b.set(x,y,GRASS,9);b.sno(x,y,5,13)}else if(k<2){b.set(x,y,SOIL,5);b.sno(x,y,9,8)}else{let L=st==='flood'?10+(vn(x/8,y,seed)-.5)*3:8+(h2(x,y,seed)-.5)*3;b.set(x,y,mt,Math.round(L));if(mt===WATER&&h2(x,y,seed)<.14)b.set(x,y,CROP,8);b.sno(x,y,2+h2(x>>1,y,seed)*4,12)}}}}
// 树篱、石墙沿着地形走
export function wallrow(b,fn,x0,x1,{m=ROCK,h=3,l=9,seed=1,slope=0}={}){for(let x=x0;x<x1;x++){const y=Math.round(fn(x)+(x-x0)*slope);for(let k=0;k<h;k++)b.set(x,y-k,m,clamp(Math.round(l+(h2(x>>1,k,seed)-.5)*5+(k===h-1?2:0)),1,14));b.sno(x,y-h+1,3,13);b.sno(x,y-h,4,13)}}

// 群峰：每座山有主脊、支脊，左坡受光右坡背光。list: [x, 高, 半宽, 种子]，由远到近排
export function massif(b,list,{base=302,m=ROCK,m2=ROCK2,snow=.6,veg=0,vm=EVER,yb=306,e=1.12,pale=0,crag=1,l=0,spur=3.1,th=0}={}){for(const [x0,H,W,sd0]of list){const sd=sd0+salt()%89*7,hw=al=>W*(1-Math.pow(clamp(al,0,1),1/e));for(let x=Math.floor(x0-W);x<x0+W;x++){const d=Math.abs(x-x0)/W;if(d>=1)continue;const env=Math.pow(1-d,.55);const h=H*(Math.pow(1-d,e)+crag*env*((vn(x/9,sd,sd)-.5)*.15+(vn(x/3.4,sd+3,sd)-.5)*.055)*(d<.03?.3:1));for(let y=Math.floor(base-h);y<yb;y++){const al=(base-y)/H,dn=1-al,xr=x0+W*.42*dn*(vn(dn*2.7+3,sd,sd)-.5)*2+(vn(y/4.4,sd+5,sd)-.5)*5*Math.min(1,dn*4),lit=x<xr,v=(x-xr)/(hw(al)*.92+5),nz=vn(x/4.6,y/3.6,sd+7)-.5,s=Math.sin((v*spur+dn*2.1*(lit?-1:1))*Math.PI+(vn(x/13,y/11,sd+9)-.5)*3.4);
      let L=(lit?10.6:4.8)+s*(lit?1.5:1.1)*Math.min(1,dn*5)+nz*2.4;if(lit&&s<-.58)L-=3.4;if(!lit&&s>.66)L+=3;if(y<base-h+1.4)L+=lit?1.6:.6;L+=l;
      const cv=al+nz*.17+(lit?-.02:.035)+s*.05;let mt,Q=L;if(cv>snow){const st=vn((x+(lit?-.62:.62)*(base-y))/2.1,y/11,sd+11)*.72+vn(x/9,y/8,sd+13)*.28;if(st>.60+(al>.86?.14:0)+(lit?.03:0)-(s<-.5?.07:0)){mt=m2;Q=L-1}else{mt=GLAC;Q=(lit?13:7.4)+s*(lit?1.2:1.5)+nz*1.4;if(lit&&s<-.58)Q-=3.6}}else if(al+nz*.20+(vn(x/2,1,sd)-.5)*.05<veg){mt=vm;Q=(lit?7.6:4)+(h2(x,y,sd)-.5)*3.4+s}else mt=nz>.12?m2:m;
      if(pale)Q=9.4+(Q-9.4)*(1-pale);b.set(x,y,mt,clamp(Math.round(Q),1,15));if(mt!==GLAC)b.sno(x,y,clamp(9-al*8+nz*9-s*2+th+(mt===vm?2:0),1,15),clamp((lit?13:7.6)+s*1.3+nz*2,3,15))}}}}

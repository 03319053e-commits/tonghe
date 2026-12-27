// 各地共用的布景手法：成片的树、观测站的院子、旗绳、石头
import {EW,YH,clamp,lerp,smooth,srng as rng,h2,vn,fbm,M,LAMPS} from './base.js';
import * as F from './flora.js';
import * as L from './land.js';
import {slab,wins} from './mega.js';
const {CONC,CONC2,STEEL,RUST,WHITE,WOOD,OLIVE,GLASS,WINL,LAMPX,ROAD,GRASS,DRY,SOIL,ROCK,ROCK2,SAND,NEEDLE,LEAF,LEAF2,LEAF3,EVER,TRUNK,MOSS,BLOOM,RED,YEL,BLUE,FLOW,CROP,SNOW,PT1,PT2,PT3}=M;

export const G={ridge:x=>300-7*Math.sin((x+80)/96)-5*vn(x/38,2,3)-3*vn(x/11,5,3),mid3:x=>312-4*Math.sin((x-60)/88)-3*vn(x/30,1,8),mid4:x=>326-3*Math.sin((x+40)/70)-3*vn(x/26,4,4),near5:x=>337-4*Math.sin((x-30)/90)-3*vn(x/34,8,5)};

// 成片的树。h: [底高, 随远近增加, 随机]；thr 越大越稀
export function wood(b,g,{n=600,seed=1,h=[5,5,4],dep=22,dy=0,sx=46,sd=3,thr=.42,avoid=null,x0=-550,x1=550,draw}){const R=rng(seed),T=[];for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),d=R(),r=R(),q=R();if(avoid&&avoid(x,d))continue;if(thr>0&&fbm(x/sx,d*sd,seed+9,3)<thr)continue;T.push([g(x)+dy+d*dep,x,h[0]+d*h[1]+r*h[2],q])}T.sort((a,c)=>a[0]-c[0]);T.forEach((t,i)=>draw(t[1],t[0],t[2],seed*50+i,t[3]))}
// 按权重挑一种远树
export function tinies(b,S,list){const W=list.reduce((a,c)=>a+c[0],0);return(x,y,H,sd,q)=>{let r=q*W;for(const [w,kind,m,k=1,lf]of list){if((r-=w)<=0)return F.tiny(b,x,y,H*k,sd,{kind:lf==='c'&&S.leaf<.12?'pop':kind,m:Array.isArray(m)?m[sd%m.length]:m,leaf:lf?S.leaf:1})}}}
export function mixed(list){const W=list.reduce((a,c)=>a+c[0],0);return(x,y,H,sd,q)=>{let r=q*W;for(const [w,f]of list)if((r-=w)<=0)return f(x,y,H,sd,q)}}
export const row=(L0,f)=>[...L0].sort((a,c)=>a[1]-c[1]).forEach((t,i)=>f(t[0],t[1],t[2],i+1,t[3]));
export const LV=[LEAF,LEAF2,LEAF3];
// 随季节长叶、变色的阔叶树
export const tree=(b,S,o={})=>(x,y,H,sd)=>F.broad(b,x,y,H,sd,{leaf:S.leaf,mats:LV,...o,...(o.pick?{mats:[LV[sd%3]]}:{})});

export function rocks(b,g,n,seed,{x0=-550,x1=550,r=[2,6],m=ROCK,m2=ROCK2,dep=12,moss=0,l=9}={}){const R=rng(seed*19+1),T=[];for(let i=0;i<n;i++){const x=x0+R()*(x1-x0);T.push([g(x)+R()*dep,x,r[0]+R()*(r[1]-r[0]),R()])}T.sort((a,c)=>a[0]-c[0]);for(const [y,x,q,t]of T)rock(b,x,y,q*(1.2+t*.6),q*(.7+t*.4),t*99|0,{m:t<.3?m2:m,moss,l})}
export function rock(b,x,y,rx,ry,sd,{m=ROCK,moss=0,l=9}={}){for(let j=-Math.ceil(ry*1.3);j<=2;j++)for(let i=-Math.ceil(rx*1.2);i<=rx*1.2;i++){const u=i/rx,v=j/ry,d=u*u+(v>0?v*v*4:v*v)+(vn((x+i)/3,(y+j)/2.4,sd)-.5)*.5;if(d>1)continue;const f=vn((x+i)/2.6+v,(y+j)/3.3,sd+4)-.5;const g=moss&&v<-.1&&vn((x+i)/3,(y+j)/2,sd+8)<moss;b.set(x+i,y+j,g?MOSS:m,clamp(Math.round(l-u*3.4-v*2.4+f*5-(v>-.05?2:0)),1,14));if(v<-.25)b.sno(x+i,y+j,3+(v+1)*7+f*4,13-u*2)}}
// 花、碎草
export function specks(b,g,n,seed,m,{x0=-550,x1=550,dep=12,l=11,h=2,stem=GRASS,sx=30,thr=.45,dy=0}={}){const R=rng(seed*23+5);for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),d=R(),y=g(x)+dy+d*dep;if(fbm(x/sx,d*2,seed,2)<thr)continue;if(stem)for(let k=0;k<h;k++)b.set(x,y-k,stem,7);b.set(x,y-h,m,l+R()*3);if(R()<.4)b.set(x+1,y-h,m,l-2)}}
export function tufts(b,g,n,seed,{x0=-550,x1=550,dep=12,h=[3,7],m=GRASS,sp=.55,thr=0,k=6,dy=0,avoid=null}={}){const R=rng(seed*29+3),T=[];for(let i=0;i<n;i++){const x=x0+R()*(x1-x0),d=R();if(avoid&&avoid(x))continue;if(thr&&fbm(x/34,d*2,seed,2)<thr)continue;T.push([g(x)+dy+d*dep,x,h[0]+R()*(h[1]-h[0])])}T.sort((a,c)=>a[0]-c[0]);T.forEach((t,i)=>F.tuft(b,t[1],t[0],t[2],i+seed,{m,n:k,sp}))}
// 旗绳：两端之间垂下的彩色小旗
export function flags(b,x0,y0,x1,y1,sag,cols=[BLUE,WHITE,RED,CROP,YEL],{step=5,w=3,h=3}={}){const n=Math.hypot(x1-x0,y1-y0);let i=0;for(let k=0;k<=n;k++){const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u+Math.sin(u*Math.PI)*sag;b.set(x,y,STEEL,4);if(k%step===1){const c=cols[i++%cols.length];for(let q=0;q<w;q++)for(let j=0;j<h;j++)b.set(x+q,y+1+j+(h2(k,q,3)<.3?1:0),c,10-j+(q?0:1))}}}
export function fence(b,g,x0,x1,{step=7,h=5,m=WOOD,rails=2,l=8}={}){for(let x=x0;x<=x1;x+=step){const y=Math.round(g(x));b.vl(x,y-h,h+1,m,l);b.vl(x+1,y-h,h+1,m,l-3);b.sno(x,y-h-1,3,13);if(x+step<=x1)for(let r=0;r<rails;r++)b.line(x,y-h+1+r*2,x+step,Math.round(g(x+step))-h+1+r*2,m,l-1-r)}}
export function pole(b,x,y,h,{arm=6}={}){b.vl(x,Math.round(y-h),h,WOOD,7);b.vl(x+1,Math.round(y-h),h,WOOD,4);b.hl(x-arm/2,Math.round(y-h+3),arm+1,WOOD,6);b.hl(x-arm/2+1,Math.round(y-h+6),arm-1,WOOD,5)}
export function wires(b,P,h,{sag=5,arm=3}={}){for(let i=0;i+1<P.length;i++)for(const s of[-arm,arm]){const[a,c]=[P[i],P[i+1]];const n=c[0]-a[0];for(let x=0;x<n;x++){const u=x/n;b.set(a[0]+s+x,a[1]-h+3+(c[1]-a[1])*u+Math.sin(u*Math.PI)*sag,STEEL,4)}}}

// 观测站的院子：路、菱纹围墙、岗亭道闸、油桶、履带车、路灯。各地地面不同，站房不变
export function yard(b,S,{g=G.near5,m=GRASS,l=10,amp=5,thin=2,gx=22,gy=5,road=ROAD,rl=9,wall=CONC,snowy=0,track=1,drums=1,post=1}={}){
  L.ground(b,g,358,{m,l,amp,sx:gx,sy:gy,seed:5,thin,grad:-.12,sl:13.6});
  const cf=b.cf||{yard:1,lamps:LAMPS};if(road&&cf.yard>=0)for(let y=334;y<358;y++){const t=(y-332)/26,c=lerp(66,-60,Math.pow(t,1.2)),w=lerp(4,34,t);for(let x=-w/2-2;x<w/2+2;x++){const e=Math.abs(x)>w/2-1;if(e){b.set(c+x,y,SOIL,8);b.sno(c+x,y,2,14)}else{const rut=Math.abs(Math.abs(x)-w*.22)<w*.07;b.set(c+x,y,road,Math.round(rl+(rut?-2:0)+(h2(x+c|0,y,2)-.5)*2));if(road===ROAD&&Math.abs(x)<w*.018+.6&&((y*3.1/(1+t*2))|0)%3)b.set(c+x,y,WHITE,9);b.sno(c+x,y,rut?9:5,Math.round(9+(rut?-3:0)+(h2(x+c|0,y,2)-.5)*2))}}}
  if(cf.yard>0)for(let i=0;i<13;i++){const x=-318+i*22,y=334+Math.round(Math.sin(i*.6)*1.2)+(i>8?1:0);if(i===6)continue;b.panel(x,y,21,13,wall,8,2);for(let c=0;c<3;c++)for(let r=0;r<2;r++){const px=x+3+c*6,py=y+2+r*5;for(let k=0;k<5;k++){const wv=2-Math.abs(k-2);for(let q=-wv;q<=wv;q++)b.set(px+2+q,py+k,wall,q+k-2<0?11:6)}}b.cap(x,y,21,1);b.rect(x+20,y-1,2,15,CONC2,5)}
  if(cf.yard>0){b.panel(-44,325,17,18,OLIVE,8,2);b.rect(-41,329,11,6,WINL,3);b.vl(-36,329,6,OLIVE,5);b.rect(-47,322,23,3,CONC,8);b.cap(-47,322,23,2);b.rect(-26,336,2,8,CONC2,4);for(let k=0;k<32;k++)for(let j=0;j<2;j++)b.set(-25+k,335+j-Math.round(k*.06),(k>>2)&1?RUST:WHITE,10-j*3)}
  if(track&&cf.yard>0){const v=[176,336];b.rect(v[0],v[1]-7,30,9,OLIVE,8);b.hl(v[0],v[1]-7,30,OLIVE,11);b.rect(v[0]+3,v[1]-14,13,8,OLIVE,9);b.hl(v[0]+3,v[1]-14,13,OLIVE,12);b.rect(v[0]+5,v[1]-12,4,4,GLASS,5);b.rect(v[0]+11,v[1]-12,4,4,GLASS,5);b.cap(v[0]+3,v[1]-14,13,1);b.cap(v[0]+17,v[1]-7,12,2);b.rect(v[0]-1,v[1]+2,32,5,STEEL,2);for(let i=0;i<5;i++)b.disc(v[0]+3+i*6,v[1]+4,2.4,2.4,STEEL,5);b.vl(v[0]+24,v[1]-22,15,STEEL,5)}
  if(drums&&cf.yard>0){for(const [x,y] of [[232,341],[238,342],[244,340]]){b.rect(x,y-7,5,8,RUST,7);b.vl(x,y-7,8,RUST,10);b.hl(x,y-4,5,RUST,4);b.cap(x,y-7,5,1)}b.disc(262,341,6,6,WOOD,(u)=>9-u*3);b.disc(262,341,2,2,WOOD,3);b.cap(258,336,8,1)}
  if(post)for(const [x,y] of cf.lamps||[]){b.vl(x,y-27,27,STEEL,6);b.vl(x+1,y-27,27,STEEL,3);b.hl(x,y-28,7,STEEL,5);b.rect(x+4,y-28,5,2,LAMPX,12);b.cap(x+3,y-28,6,1)}
  for(let i=0;i<46;i++)b.sno(120+i*2.6,350-Math.sin(i/9)*4+(i&1),4,8)}
// 三四层基本地面
export const base=(b,S,k,o={})=>L.ground(b,o.g||G[k],{ridge:340,mid3:350,mid4:358,near5:358}[k],{seed:{ridge:2,mid3:6,mid4:4}[k]||5,amp:3.4,sx:12,sy:3.4,l:9.5,thin:1,...o});

// 从树冠底下垂挂：气根、藤、苔
export function hang(b,cx,w,n,seed,{len=[20,70],m=TRUNK,yb=378,full=.2,top=110,sway=17,cov=[EVER,LEAF3,LEAF,LEAF2],thick=1}={}){for(let k=0;k<n;k++){const X=Math.round(cx+(h2(k,seed)-.5)*w);let y0=-1;for(let y=top;y<yb-30;y++)if(cov.includes(b.getM(X,y)))y0=y;else if(y0>0&&y>y0+14)break;if(y0<0)continue;const to=h2(k,3,seed)<full,l=to?yb-y0:len[0]+h2(k,4,seed)*(len[1]-len[0]);for(let j=-2;j<l;j++){const x=X+Math.sin(j/sway+k)*(to?1.4:1);b.set(x,y0+j,m,(k&1?6:8)+(to&&j>l-8?1:0));if(to&&thick)b.set(x+1,y0+j,m,4)}}}

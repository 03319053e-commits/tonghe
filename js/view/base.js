// 窗外景物的画布与图元。网页的后台线程和命令行预览共用，不依赖浏览器接口
export const EW=1120,EY0=46,EH=314,YH=292;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 各站点自己的随机种子：同一景观区里，每个地方的树和山都不一样
let Z=0;export const setSalt=n=>{Z=(n|0)%9973};export const salt=()=>Z;export const srng=seed=>rng((seed|0)+Z*1013);
export function h2(x,y,s=0){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147482647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export function vn(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return lerp(lerp(h2(xi,yi,s),h2(xi+1,yi,s),u),lerp(h2(xi,yi+1,s),h2(xi+1,yi+1,s),u),v)}
export function fbm(x,y,s=0,o=4){let a=.5,f=1,r=0,n=0;for(let i=0;i<o;i++){r+=a*vn(x*f,y*f,s+i*17);n+=a;a*=.5;f*=2}return r/n}
// 山脊噪声：尖脊、宽谷
export function rid(x,y,s=0,o=5){let a=.5,f=1,r=0,n=0,w=1;for(let i=0;i<o;i++){let v=1-Math.abs(vn(x*f,y*f,s+i*23)*2-1);v*=v;r+=a*v*w;w=clamp(v*1.6,0,1);n+=a;a*=.5;f*=2.03}return r/n}

// 材质。1–15 与室内共用一张表，64 起是窗外专用
export const M={CONC:1,CONC2:2,SNOW:3,NEEDLE:4,TRUNK:5,STEEL:6,WINL:7,GLASS:8,RUST:9,ROAD:10,LAMPX:11,BARK:12,WHITE:13,WOOD:14,OLIVE:15,
  GRASS:64,DRY:65,SOIL:66,ROCK:67,ROCK2:68,SAND:69,WATER:70,ICE:71,LEAF:72,LEAF2:73,LEAF3:74,BLOOM:75,EVER:76,PALM:77,BAMB:78,PALE:79,TILE:80,BRICK:81,WALLP:82,PT1:83,PT2:84,PT3:85,CROP:86,STRAW:87,RED:88,BLUE:89,YEL:90,GLAC:91,LAVA:92,MOSS:93,FOAM:94,VOID:95,FLOW:96};
// 每个像素：m 材质，s 明暗，n 积雪（高四位：积到第几级时盖住这里，0 为从不；低四位：雪的明暗）
export class Ext{
  constructor(){const n=EW*EH;this.w=EW;this.h=EH;this.m=new Uint8Array(n);this.s=new Uint8Array(n);this.n=new Uint8Array(n);this.sn=null}
  idx(x,y){x=Math.floor(x+EW/2);y=Math.floor(y-EY0);return x<0||y<0||x>=EW||y>=EH?-1:y*EW+x}
  set(x,y,m,s){const i=this.idx(x,y);if(i<0)return;this.m[i]=m;this.s[i]=s<0?0:s>15?15:s;this.n[i]=0}
  // 盖雪：th 1 最先积上，15 要很厚才盖得住
  sno(x,y,th,l){const i=this.idx(x,y);if(i<0)return;this.n[i]=clamp(Math.round(th),1,15)<<4|clamp(Math.round(l),0,15)}
  shade(x,y,d){const i=this.idx(x,y);if(i<0||!this.m[i])return;this.s[i]=clamp(this.s[i]+d,0,15)}
  getM(x,y){const i=this.idx(x,y);return i<0?0:this.m[i]}
  getS(x,y){const i=this.idx(x,y);return i<0?0:this.s[i]}
  clear(x,y){const i=this.idx(x,y);if(i>=0){this.m[i]=0;this.s[i]=0;this.n[i]=0}}
  rect(x,y,w,h,m,s){for(let j=0;j<h;j++)for(let k=0;k<w;k++)this.set(x+k,y+j,m,typeof s==='function'?s(k,j):s)}
  hl(x,y,w,m,s){for(let k=0;k<w;k++)this.set(x+k,y,m,s)}
  vl(x,y,h,m,s){for(let k=0;k<h;k++)this.set(x,y+k,m,s)}
  box(x,y,w,h,m,s){this.hl(x,y,w,m,s);this.hl(x,y+h-1,w,m,s);this.vl(x,y,h,m,s);this.vl(x+w-1,y,h,m,s)}
  panel(x,y,w,h,m,s,d=2){this.rect(x,y,w,h,m,s);this.hl(x,y,w,m,s+d);this.vl(x,y,h,m,s+d);this.hl(x,y+h-1,w,m,s-d);this.vl(x+w-1,y,h,m,s-d)}
  line(x0,y0,x1,y1,m,s){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(;;){this.set(x0,y0,m,s);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
  poly(p,m,s){let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const c=y+.5,xs=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=c)!==(b[1]<=c))xs.push(a[0]+(c-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<Math.round(xs[i+1]);x++)this.set(x,y,m,typeof s==='function'?s(x,y):s)}}
  disc(cx,cy,rx,ry,m,s){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(u*u+v*v<=1)this.set(x,y,m,typeof s==='function'?s(u,v,x,y):s)}}
  ring(cx,cy,r0,r1,m,s){for(let y=Math.floor(cy-r1);y<=cy+r1;y++)for(let x=Math.floor(cx-r1);x<=cx+r1;x++){const u=x+.5-cx,v=y+.5-cy,d=Math.hypot(u,v);if(d<=r1&&d>=r0)this.set(x,y,m,typeof s==='function'?s(u/d,v/d,(d-r0)/(r1-r0),x,y):s)}}
  // 屋顶、墙头积雪：高出原物一两格
  cap(x,y,w,t=1){for(let i=0;i<w;i++){const k=t+(h2(x+i,3,9)<.3?1:0);for(let j=0;j<k;j++)this.sno(x+i,y-1-j,j?6:2,13-j);this.sno(x+i,y,3,11)}}
}
// 每层的视差、雾参数；转台天线与路灯的位置（站房在各地都一样）
export const ORDER=['far1','far2','ridge','mid3','mid4','near5','close6'];
export const LP={far1:{p:.03,depth:1.62,ground:[226,304,1.9],top:[70,170,1.5],maxFog:.90},far2:{p:.055,depth:1.28,ground:[244,306,1.5],maxFog:.91},ridge:{p:.09,depth:1.06,ground:[286,322,.7]},mid3:{p:.13,depth:.76,ground:[268,324,.9]},mid4:{p:.20,depth:.38,ground:[300,340,.34]},near5:{p:.34,depth:.13},close6:{p:.55,depth:.03}};
export const DISH={x:106,y:222,r:22},LAMPS=[[-196,349],[-112,346],[-34,343],[34,340],[86,338]];

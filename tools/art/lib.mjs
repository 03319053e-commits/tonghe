// 像素画基础库：索引缓冲、随机数、噪声、图元、点阵字、PNG 输出
import fs from 'node:fs';
import zlib from 'node:zlib';

export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function rng(seed){let a=seed>>>0;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function hash2(x,y,s=0){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647-1000);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296}
export function vnoise(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),u),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),u),v)}
export function fbm(x,y,s=0,o=4){let a=.5,f=1,r=0,n=0;for(let i=0;i<o;i++){r+=a*vnoise(x*f,y*f,s+i*17);n+=a;a*=.5;f*=2}return r/n}
export const BAYER4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
export const BAYER8=(()=>{const b=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21];return b.map(v=>(v+.5)/64)})();
export const bay=(x,y)=>BAYER4[(y&3)*4+(x&3)];
export const bay8=(x,y)=>BAYER8[(y&7)*8+(x&7)];

let GL=null;
export const glyphs=()=>GL||(GL=JSON.parse(fs.readFileSync(new URL('./glyphs.json',import.meta.url),'utf8')));

export class Buf{
  constructor(w,h,lit=false){this.w=w;this.h=h;const n=w*h;this.m=new Uint8Array(n);this.s=new Uint8Array(n);this.hasLight=lit;if(lit){this.a=new Uint8Array(n);this.b=new Uint8Array(n)}this.ox=0;this.oy=0}
  // 坐标原点可平移
  at(ox,oy){this.ox=ox;this.oy=oy;return this}
  idx(x,y){x=Math.floor(x+this.ox);y=Math.floor(y+this.oy);return(x<0||y<0||x>=this.w||y>=this.h)?-1:y*this.w+x}
  set(x,y,m,s){const i=this.idx(x,y);if(i<0)return;this.m[i]=m;this.s[i]=s<0?0:s>15?15:s}
  shade(x,y,d){const i=this.idx(x,y);if(i<0||!this.m[i])return;this.s[i]=clamp(this.s[i]+d,0,15)}
  getM(x,y){const i=this.idx(x,y);return i<0?0:this.m[i]}
  getS(x,y){const i=this.idx(x,y);return i<0?0:this.s[i]}
  clear(x,y,w=1,h=1){for(let j=0;j<h;j++)for(let k=0;k<w;k++){const i=this.idx(x+k,y+j);if(i>=0){this.m[i]=0;this.s[i]=0}}}
  rect(x,y,w,h,m,s){for(let j=0;j<h;j++)for(let k=0;k<w;k++)this.set(x+k,y+j,m,typeof s==='function'?s(k,j):s)}
  hl(x,y,w,m,s){for(let k=0;k<w;k++)this.set(x+k,y,m,s)}
  vl(x,y,h,m,s){for(let k=0;k<h;k++)this.set(x,y+k,m,s)}
  box(x,y,w,h,m,s){this.hl(x,y,w,m,s);this.hl(x,y+h-1,w,m,s);this.vl(x,y,h,m,s);this.vl(x+w-1,y,h,m,s)}
  // 有厚度的面板：左上亮、右下暗
  panel(x,y,w,h,m,s,d=2){this.rect(x,y,w,h,m,s);this.hl(x,y,w,m,s+d);this.vl(x,y,h,m,s+d);this.hl(x,y+h-1,w,m,s-d);this.vl(x+w-1,y,h,m,s-d);this.set(x+w-1,y,m,s);this.set(x,y+h-1,m,s)}
  // 凹槽：左上暗、右下亮
  inset(x,y,w,h,m,s,d=2){this.panel(x,y,w,h,m,s,-d)}
  line(x0,y0,x1,y1,m,s){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(;;){this.set(x0,y0,m,s);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
  poly(p,m,s){let y0=1e9,y1=-1e9;for(const q of p){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
    for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const c=y+.5,xs=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=c)!==(b[1]<=c))xs.push(a[0]+(c-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
      xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let x=Math.round(xs[i]);x<Math.round(xs[i+1]);x++)this.set(x,y,m,typeof s==='function'?s(x,y):s)}}
  disc(cx,cy,rx,ry,m,s){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(u*u+v*v<=1)this.set(x,y,m,typeof s==='function'?s(u,v,x,y):s)}}
  ring(cx,cy,r0,r1,m,s){for(let y=Math.floor(cy-r1);y<=cy+r1;y++)for(let x=Math.floor(cx-r1);x<=cx+r1;x++){const u=x+.5-cx,v=y+.5-cy,d=Math.hypot(u,v);if(d<=r1&&d>=r0)this.set(x,y,m,typeof s==='function'?s(u/d,v/d,(d-r0)/(r1-r0),x,y):s)}}
  textW(str,size=12,sc=1,gap=0){let w=0;const g=glyphs()[size];for(const c of str)w+=((g[c]?.[0]??(c===' '?size/2:size))+gap)*sc;return w-gap*sc}
  text(str,x,y,m,s,{size=12,scale=1,gap=0,fn=null,vertical=false,only=null}={}){const g=glyphs()[size];let cx=x,cy=y;for(const c of str){const r=g[c];if(r){for(let j=1;j<r.length;j++){let v=r[j];for(let k=0;v;k++,v>>>=1)if(v&1)for(let a=0;a<scale;a++)for(let b=0;b<scale;b++){const px=cx+k*scale+a,py=cy+(j-1)*scale+b;if(fn&&!fn(px,py))continue;if(only&&!this.getM(px,py))continue;this.set(px,py,m,typeof s==='function'?s(px,py):s)}}}
      const adv=((r?r[0]:(c===' '?size/2:size))+gap)*scale;if(vertical)cy+=(size+gap)*scale;else cx+=adv}return cx-x}
  // 叠加另一块缓冲
  blit(o,x,y,{flip=false,ds=0}={}){for(let j=0;j<o.h;j++)for(let k=0;k<o.w;k++){const i=j*o.w+(flip?o.w-1-k:k);if(!o.m[i])continue;const t=this.idx(x+k,y+j);if(t<0)continue;this.m[t]=o.m[i];this.s[t]=clamp(o.s[i]+ds,0,15);if(this.hasLight&&o.hasLight){this.a[t]=o.a[i];this.b[t]=o.b[i]}}}
  light(x,y,a,b){const i=this.idx(x,y);if(i<0)return;if(a!=null)this.a[i]=clamp(Math.round(a),0,15);if(b!=null)this.b[i]=clamp(Math.round(b),0,15)}
}

const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^c>>>1:c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=~0;for(const x of b)c=CRC[(c^x)&255]^c>>>8;return~c>>>0};
export function savePNG(file,w,h,rgba,scale=1){if(scale>1){const W=w*scale,H=h*scale,o=new Uint8Array(W*H*4);const s32=new Uint32Array(rgba.buffer,rgba.byteOffset,w*h),d32=new Uint32Array(o.buffer);for(let y=0;y<H;y++){const sy=(y/scale|0)*w;for(let x=0;x<W;x++)d32[y*W+x]=s32[sy+(x/scale|0)]}w=W;h=H;rgba=o}
  const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++){raw[y*(w*4+1)]=0;Buffer.from(rgba.buffer,rgba.byteOffset+y*w*4,w*4).copy(raw,y*(w*4+1)+1)}
  const ch=(t,d)=>{const b=Buffer.alloc(12+d.length);b.writeUInt32BE(d.length,0);b.write(t,4,'latin1');d.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,8+d.length)),8+d.length);return b};
  const ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;
  fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw,{level:3})),ch('IEND',Buffer.alloc(0))]))}

// 屏保上的钟：混凝土浇的数字，板模留下的横纹，左上受光、右下落影
const D=['01110 10001 10001 10001 10001 10001 01110','00100 01100 00100 00100 00100 00100 01110','01110 10001 00001 00110 01000 10000 11111','11110 00001 00001 01110 00001 00001 11110','00010 00110 01010 10010 11111 00010 00010','11111 10000 11110 00001 00001 10001 01110','00110 01000 10000 11110 10001 10001 01110','11111 00001 00010 00100 01000 01000 01000','01110 10001 10001 01110 10001 10001 01110','01110 10001 10001 01111 00001 00010 01100'].map(s=>s.split(' '));
const h2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),pack=c=>(255<<24)|((c[2]|0)<<16)|((c[1]|0)<<8)|(c[0]|0);
// 钟面大小（像素格）：k 是每个小方块的边长，e 是凸出来的厚度
export const size=k=>{const e=Math.max(2,Math.round(k*.6));return{w:k*23+e+2,h:k*7+e+2,e}};
// t 形如 20:05；dot 决定冒号亮不亮；night 0 白天 1 夜里
export function paint(c,t,k,{dot=true,night=1}={}){const {w,h,e}=size(k);if(c.width!==w||c.height!==h){c.width=w;c.height=h}const g=c.getContext('2d'),im=g.createImageData(w,h),d=new Uint32Array(im.data.buffer),m=new Uint8Array(w*h);
  const block=(X,Y)=>{for(let j=0;j<k;j++)for(let i=0;i<k;i++)m[(Y+j+1)*w+X+i+1]=1};
  let x=0;for(const ch of t){if(ch===':'){if(dot)for(const y of[2,4])block(x,y*k);x+=k*2;continue}const R=D[+ch];if(R)R.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='1')block(x+i*k,j*k)});x+=k*(5+.5)|0}
  const F=mix([216,210,192],[196,192,178],night),S=mix([92,92,86],[52,55,56],night),O=[9,11,12],at=(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&m[Y*w+X];
  // 先铺侧面和描边，再盖正面
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){if(m[Y*w+X])continue;let s=0;for(let q=1;q<=e&&!s;q++)if(at(X-q,Y-q))s=q;if(s){const n=h2(X,Y);d[Y*w+X]=pack(mix(S,O,.12+.5*s/e+n*.12));continue}
    let o=0;for(let q=0;q<=e+1&&!o;q++)for(const [a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(at(X-q+a,Y-q+b)&&(q===0||q>=e))o=1;if(o)d[Y*w+X]=pack(O)}
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){if(!m[Y*w+X])continue;let v=1;const y=Y-1;if((y%Math.max(3,k-1))===0)v-=.10;v+=(h2(X,Y)-.5)*.10;if(h2(X>>1,Y>>1)>.97)v-=.16;if(!at(X,Y-1))v+=.17;else if(!at(X-1,Y))v+=.09;if(!at(X,Y+1))v-=.20;else if(!at(X+1,Y))v-=.13;v-=.10*(y/(7*k));d[Y*w+X]=pack(F.map(q=>Math.max(0,Math.min(255,q*v))))}
  g.putImageData(im,0,0)}

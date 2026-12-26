// 跟着声音动的东西：远处楼房的灯窗、探照灯、航标灯、示波器、机柜灯，还有人的点头。
// 气象仪表、雷达、翻牌屏只听天气的，一律不在这里。
import {M} from './materials.js';
import {mk,glow} from './fx.js';
import {winRamp} from './shade.js';
import {NB} from '../audio/ear.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const h2=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export class Pulse{
  constructor(sc){this.sc=sc;this.ear=null;this.k=0;this.C={};this.ph=0;this.n=0;this.hit=0;this.tick=false;this.sw=0}
  // 场景里要不要跟着动
  get on(){return this.k>.5}
  // —— 找窗：把每扇窗认出来，再归到各自的楼 ——
  scan(key){const l=this.sc.L[key];this.C[key]=null;if(!l)return;const {w,h,m}=l,seen=new Uint8Array(w*h),W=[];
    for(let i=0;i<w*h;i++){const mt=m[i];if(mt!==M.WINL&&mt!==M.GLASS||seen[i])continue;let x0=w,x1=0,y0=h,y1=0;const q=[i];seen[i]=1;while(q.length){const j=q.pop(),x=j%w,y=(j/w)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;for(const [a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,z=Y*w+X;if(X>=0&&X<w&&Y>=0&&Y<h&&!seen[z]&&m[z]===mt){seen[z]=1;q.push(z)}}}
      if((x1-x0)*(y1-y0)>120)continue; // 整面玻璃幕墙不算窗
      // 通长的带窗切成几段
      const n=Math.max(1,Math.round((x1-x0+1)/5));for(let k=0;k<n;k++){const a=x0+Math.round((x1-x0+1)*k/n),b=x0+Math.round((x1-x0+1)*(k+1)/n)-1,R=[];for(let y=y0;y<=y1;y++){let s=-1;for(let x=a;x<=b+1;x++){const on=x<=b&&m[y*w+x]===mt;if(on&&s<0)s=x;if(!on&&s>=0){const p=R.find(r=>r[0]===s&&r[2]===x-s&&r[1]+r[3]===y);if(p)p[3]++;else R.push([s,y,x-s,1]);s=-1}}}if(R.length)W.push({x:(a+b)/2,y:(y0+y1)/2,R,st:-1})}}
    if(!W.length)return;
    // 相邻的窗属于同一栋楼
    const p=W.map((_,i)=>i),f=i=>{while(p[i]!==i)i=p[i]=p[p[i]];return i};W.sort((a,b)=>a.x-b.x);for(let i=0;i<W.length;i++)for(let j=i+1;j<W.length&&W[j].x-W[i].x<11;j++)if(Math.abs(W[j].y-W[i].y)<13)p[f(i)]=f(j);
    const G=new Map();W.forEach((v,i)=>{const r=f(i);G.has(r)?G.get(r).push(v):G.set(r,[v])});const B=[];
    for(const g of G.values()){const xs=[...new Set(g.map(v=>Math.round(v.x)))].sort((a,b)=>a-b),col=[];for(const x of xs)if(!col.length||x-col.at(-1)>2)col.push(x);const ys=g.map(v=>v.y),a=Math.min(...ys),z=Math.max(...ys),id=Math.round(xs[0]*7+a*13),nb=col.length<4?1:cl(Math.round(col.length/(col.length>15?3:col.length>9?2:1)),3,12);
      const rows=Math.max(1,new Set(g.map(v=>Math.round(v.y/2))).size);for(const v of g){let c=0;while(c<col.length-1&&col[c+1]<=v.x+1)c++;v.b=Math.min(nb-1,Math.floor(c/col.length*nb));v.f=z-a<3?.4:(z-v.y)/(z-a);v.q=h2(Math.round(v.x),Math.round(v.y)+id)}
      B.push({g,nb,rows,rev:h2(id,3)<.4,lo:h2(id,5)*.12,flat:z-a<10&&col.length>5,cx:(xs[0]+xs.at(-1))/2,cy:(a+z)/2,r:cl(Math.round(Math.max(xs.at(-1)-xs[0],z-a)*.62),14,64),e:0});const b=B.at(-1);b.halo=g.length>=14&&g.filter(v=>Math.hypot(v.x-b.cx,v.y-b.cy)<b.r*.45).length>g.length*.12}
    const [c,g]=mk(w,h);this.C[key]={B,c,g,y0:l.y0,col:new Map()}}
  relight(){for(const k in this.C)if(this.C[k]){this.C[k].col.clear();for(const b of this.C[k].B)for(const w of b.g)w.st=-2}}
  colors(C,key,Y){const y=Math.round(Y/8)*8;let c=C.col.get(y);if(!c){const l=this.sc.L[key];C.col.set(y,c=winRamp(this.sc.env,l,y+l.y0))}return c}
  // —— 每帧 ——
  step(dt){const e=this.ear,s=this.sc,go=e&&!s.still&&s.power>.6&&e.live>.08;this.k=cl(this.k+(go?dt/1.5:-dt/2.2),0,1);this.tick=false;if(!e||this.k<=0){this.hit=0;return}
    const b=e.now();this.b=b;if(b.ok){this.tick=b.k!==this.n;this.n=b.k;this.ph=b.ph;this.hit=Math.max(0,1-b.ph*2.6)}else{const k=e.kick;this.tick=k>.95&&this.hit<.5;if(this.tick)this.n++;this.hit=k;this.ph=1-k}
    this.sw+=dt*(b.ok?b.bpm/60/16:.03+.09*e.level)}
  city(ctx,key){const C=this.C[key];if(!C||this.k<=0&&!C.dirty)return;const {sc,ear:e,k}=this,l=sc.L[key],v=e?.v,pk=e?.pk;C.dirty=k>0;
    const night=sc.env.night;for(const b of C.B){const n=b.nb;let lit=0;for(const w of b.g){let st;if(w.q>k*1.02||!v)st=-1;else{let L,P=-1;if(b.flat){const i=Math.floor(w.q*NB);L=v[i]>.35+w.f*.2?1:0;st=L?1:0}else{if(n===1){L=e.level*.62+this.hit*.38*e.level}else{const i=b.rev?n-1-w.b:w.b,a=Math.floor(i/n*(NB-1)),z=Math.max(a+1,Math.floor((i+1)/n*(NB-1)));let s=0,q=0;for(let j=a;j<z;j++){s+=v[j];q=Math.max(q,pk[j])}L=s/(z-a);P=q}L=b.lo+L*(1.04-b.lo);st=w.f<L?1:P>0&&Math.abs(w.f-P)<.55/b.rows?2:0}}
        if(st>0)lit++;if(st===w.st)continue;w.st=st;const g=C.g;if(st<0){for(const r of w.R)g.clearRect(r[0],r[1],r[2],r[3]);continue}g.fillStyle=this.colors(C,key,w.y)[st===0?0:st===2?3:w.q*7%1<.24?2:1];for(const r of w.R)g.fillRect(r[0],r[1],r[2],r[3])}
      b.e+=(lit/b.g.length-b.e)*.35}
    const X0=sc.sx(-l.ox,l.p),Y0=l.y0-sc.top;ctx.drawImage(C.c,X0,Y0);if(night>.3&&k>.2){ctx.globalCompositeOperation='lighter';for(const b of C.B){if(!b.halo)continue;const a=Math.round(b.e*k*night*10)/10;if(a<.1)continue;const x=X0+Math.round(b.cx),y=Y0+Math.round(b.cy);if(x+b.r<0||x-b.r>sc.V)continue;ctx.globalAlpha=a;ctx.drawImage(glow(b.r,'#c8843c',1.7,.34),x-b.r,y-b.r)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}
  // 路灯一字排开，每盏管一段频率：左边是低音，右边是高音
  band(i,N){const v=this.ear?.v;if(!v||this.k<=0)return 0;const a=Math.floor(i/N*(NB-3));return Math.max(v[a],v[a+1],v[a+2],v[a+3])}
  lamp(i,N){return this.k<=0?1:1+(.28+.82*this.band(i,N)-1)*this.k}
  // 各人各的点头法：小满拍拍都点，薇拉点后半拍，老秦两拍一下，沈砚四拍一下
  nod(id){if(!this.on)return 0;const B=this.b;if(B?.poly){const q=B.poly[id];if(!q)return 0;const [L,o,from,re]=q;if(B.b<from)return 0;const x=(re?B.b%re:B.b)-o;return x>=0&&x%L<.34?1:0} // 几个圈同时转：各数各的
    if(this.hit<.42)return 0;let n=this.n;if(B?.bpm>132){if(n&1)return 0;n>>=1}return id==='lin'||id==='vera'&&n&1||id==='qin'&&!(n&1)||id==='shen'&&!(n&3)?1:0}
}

// 天气与窗外活动：云、极光、雪、雨、蒸汽、转台天线、航标灯
import {pack,B4,skyRow} from './shade.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const rgba=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
export const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]};
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// 横向可循环的噪声
function tnoise(x,y,P,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=k=>((k%P)+P)%P;return lerp(lerp(hash(w(xi),yi,s),hash(w(xi+1),yi,s),u),lerp(hash(w(xi),yi+1,s),hash(w(xi+1),yi+1,s),u),v)}
function tfbm(x,y,P,s,o){let a=.5,f=1,r=0,n=0;for(let i=0;i<o;i++){r+=a*tnoise(x*f,y*f,P*f,s+i*13);n+=a;a*=.52;f*=2}return r/n}

// 抖动光晕：把径向渐变量化成几级透明度，叠加时仍是像素画
const gcache=new Map();
export function glow(r,color,pow=1.6,amp=.5,ry=r){const k=r+'|'+ry+'|'+color+'|'+pow+'|'+amp;let c=gcache.get(k);if(c)return c;const [cv,g]=mk(r*2+1,ry*2+1);const im=g.createImageData(cv.width,cv.height),d=new Uint32Array(im.data.buffer);const rgb=typeof color==='string'?[parseInt(color.slice(1,3),16),parseInt(color.slice(3,5),16),parseInt(color.slice(5,7),16)]:color;
  for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++){const q=Math.hypot((x-r)/(r+.5),(y-ry)/(ry+.5));if(q>=1)continue;const v=Math.pow(1-q,pow)*amp*20,f=Math.floor(v),a=(f+((v-f)>B4[(y&3)*4+(x&3)]?1:0))/20;if(a>0)d[y*cv.width+x]=(Math.round(cl(a,0,1)*255)<<24)|(rgb[2]<<16)|(rgb[1]<<8)|rgb[0]}
  g.putImageData(im,0,0);if(gcache.size>160)gcache.clear();gcache.set(k,cv);return cv}

// 云：横着铺开的层云。越靠近地平线，纹路越扁越密，看着才远
export class Clouds{
  constructor(){this.W=1024;this.H=236;this.Y0=48;this.f=[];const N=[6,9,14,22,34];for(let k=0;k<2;k++){const a=new Float32Array(this.W*this.H);for(let y=0;y<this.H;y++){const d=1-y/(this.H+6),v=Math.log(1/Math.max(.02,d))*1.15,i=Math.min(N.length-2,Math.floor(v)),u=Math.min(1,v-i),w=u*u*(3-2*u),gy=5/Math.max(.07,d);for(let x=0;x<this.W;x++){const A=tfbm(x/this.W*N[i],gy*(1+k*.2)+i*7,N[i],31+k*50+i,4),B=w>.02?tfbm(x/this.W*N[i+1],gy*(1+k*.2)+(i+1)*7,N[i+1],32+k*50+i,4):0;a[y*this.W+x]=lerp(A,B,w>.02?w:0)}}this.f.push(a)}
    this.c=this.f.map(()=>mk(this.W,this.H));this.x=[0,300]}
  shade(env){const {W,H}=this;this.f.forEach((f,k)=>{const g=this.c[k][1],im=g.createImageData(W,H),d=new Uint32Array(im.data.buffer),cov=env.cloud,th=lerp(.78,.27,Math.pow(cov,.85))+(k?.05:0);
      for(let y=0;y<H;y++){const Y=this.Y0+y,sky=skyRow(env,Y),fade=cl(y/10,0,1)*cl((H-y)/40,0,1),far=y/H,cols=[];
        // 四级：云底暗，云边亮，远处并进天色里
        for(let i=0;i<4;i++){const t=i/3;cols.push([0,1,2].map(j=>{const lo=sky[j]*.66+env.fog[j]*.10,hi=sky[j]*.55+env.key[j]*.34*(1-env.night*.75)+env.fog[j]*.22+(env.glow?[20,13,5][j]*env.glow:0);return lerp(lerp(lo,hi,t),sky[j],far*far*.55)}))}
        for(let x=0;x<W;x++){const q=f[y*W+x],v=(q-th)*5.2*fade;if(v<=0)continue;const b=B4[(y&3)*4+(x&3)],al=cl(v,0,1)*(.50+.40*cov),st=Math.floor(al*7+b*.999)/7;if(st<=0)continue;const up=f[Math.max(0,y-2)*W+x],t=cl(.42+(q-up)*9+(1-cl(v,0,1))*.4,0,1)*3,c=cols[cl(Math.floor(t+b*.9),0,3)];d[y*W+x]=(Math.round(st*255)<<24)|(cl(c[2]|0,0,255)<<16)|(cl(c[1]|0,0,255)<<8)|cl(c[0]|0,0,255)}}
      g.putImageData(im,0,0)})}
  draw(ctx,V,top,camW,dt,wind,rq=Math.round){this.x[0]+=dt*(.35+Math.abs(wind)*.10);this.x[1]+=dt*(.7+Math.abs(wind)*.21);[[0,.008],[1,.014]].forEach(([k,p])=>{let x=-(((this.x[k]+camW*p)%this.W)+this.W)%this.W;x=rq(x);for(;x<V;x+=this.W)ctx.drawImage(this.c[k][0],x,this.Y0-top)})}
}
export class FogBank{
  constructor(){this.W=512;this.H=64;const a=this.f=new Float32Array(this.W*this.H);for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++)a[y*this.W+x]=tfbm(x/this.W*7,y/22,7,77,4);[this.c,this.g]=mk(this.W,this.H);this.x=0}
  shade(env){const {W,H}=this,im=this.g.createImageData(W,H),d=new Uint32Array(im.data.buffer);const amp=cl(.10+env.haze*.15,0,.8);for(let y=0;y<H;y++){const e=Math.sin(Math.PI*y/(H-1));const c=skyRow(env,250+y*.8).map((v,i)=>v*.5+env.fog[i]*.5);for(let x=0;x<W;x++){const v=cl((this.f[y*W+x]-.34)*2.4,0,1)*e*amp*14,f=Math.floor(v),q=(f+((v-f)>B4[(y&3)*4+(x&3)]?1:0))/14;if(q>0)d[y*W+x]=(Math.round(q*255)<<24)|(cl(c[2]|0,0,255)<<16)|(cl(c[1]|0,0,255)<<8)|cl(c[0]|0,0,255)}}this.g.putImageData(im,0,0)}
  draw(ctx,V,y,camW,p,k,rq=Math.round){let x=-(((this.x*k+camW*p+k*137)%this.W)+this.W)%this.W;x=rq(x);for(;x<V;x+=this.W)ctx.drawImage(this.c,x,y)}
}
export class Aurora{
  constructor(){this.t=0;this.last=-1}
  draw(ctx,V,top,camW,time,amt){if(amt<=.02)return;const fr=Math.floor(time*7);if(!this.c||this.c.width!==V){[this.c,this.g]=mk(V,190);this.last=-1}
    if(fr!==this.last){this.last=fr;const im=this.g.createImageData(V,190),d=new Uint32Array(im.data.buffer),t=fr/7;for(let k=0;k<2;k++){for(let x=0;x<V;x++){const X=x+camW*.03+k*300;const base=126+k*14+Math.sin(X/71+t*.10+k)*15+Math.sin(X/29-t*.17)*6+Math.sin(X/173+t*.05)*14;const ray=.45+.55*Math.pow(.5+.5*Math.sin(X/5.3+Math.sin(X/37+t*.23)*4+t*.7),2);const env=.5+.5*Math.sin(X/110-t*.13+k*2);const h=52+46*ray;const I=amt*ray*(.25+.75*env)*(k?.55:1);for(let j=0;j<h+8;j++){const y=Math.round(base-j+6);if(y<0||y>=190)continue;const u=j<6?j/6:1-(j-6)/h;const v=cl(I*Math.pow(cl(u,0,1),1.4),0,1)*.72*7,f=Math.floor(v),q=(f+((v-f)>B4[(y&3)*4+(x&3)]?1:0))/7;if(q<=0)continue;const m=cl((j-6)/h,0,1);const c=[lerp(84,130,m*m)+(m>.6?(m-.6)*170:0),lerp(214,84,m),lerp(150,110,m)];d[y*V+x]=(Math.round(q*255)<<24)|((c[2]|0)<<16)|((c[1]|0)<<8)|(c[0]|0)}}}
      this.g.putImageData(im,0,0)}
    ctx.globalCompositeOperation='lighter';ctx.drawImage(this.c,0,52-top);ctx.globalCompositeOperation='source-over'}
}
// 降水粒子：分五个深度，p 为视差系数
export class Precip{
  constructor(){this.R=rng(9);this.fl=[];for(let i=0;i<1900;i++)this.fl.push({x:this.R()*1100,y:this.R()*340,d:Math.floor(this.R()*5),v:.8+this.R()*.5,w:this.R()*6.28,q:this.R()});this.fl.sort((a,b)=>a.q-b.q);
    this.P=[.12,.2,.34,.5,.8];this.S=[9,14,22,33,52]}
  // n: 可见粒子数；wind: 有符号横风 m/s；kind: snow/rain/sleet
  draw(ctx,V,top,camW,dt,time,o,layers){const {n,wind,kind,env,rq}=o;const W=1100,H=314,Y0=46;const N=Math.min(this.fl.length,n|0);
    const base=[0,1,2].map(i=>cl(env.fog[i]*.42+[206,214,206][i]*(.32+.62*(1-env.night*.66)),0,255));
    for(const L of layers){const p=this.P[L];const c=base.map((v,i)=>lerp(env.fog[i],v,.42+L*.145));const rain=kind==='rain'||(kind==='sleet'&&L%2===0);
      ctx.fillStyle=rain?rgba(c,.30+L*.07):rgba(c,.62+L*.09);
      for(let i=0;i<N;i++){const f=this.fl[i];if(f.d!==L)continue;const sp=this.S[L]*f.v*(rain?7.5:1);f.y+=sp*dt;f.x+=(wind*(rain?5.5:3.4)*(.35+p)+(rain?0:Math.sin(time*1.1+f.w)*3.5))*dt;if(f.y>H){f.y-=H;f.x=this.R()*W}
        const x=rq(((f.x-camW*p)%W+W)%W-40),y=rq(f.y+Y0-top);if(x>=V||x<-8)continue;
        if(rain){const l=3+L;const sl=cl(wind*.09,-1.2,1.2);for(let k=0;k<l;k++)ctx.fillRect(x+Math.round(sl*k),y+k,1,1)}
        else{const st=Math.abs(wind)>9&&L>1?2+(L>3?1:0):1,sz=L>3?(f.q*97%1<.5?3:2):L>2?2:1;ctx.fillRect(x,y,sz+st-1,sz);if(sz===3){ctx.clearRect}}}}
  }
}
export class Steam{
  constructor(src){this.src=src;this.p=[];this.R=rng(4)}
  step(dt,wind){for(const s of this.src){s.t=(s.t||0)-dt;if(s.t<=0){s.t=s.every*(.8+this.R()*.4);this.p.push({s,x:s.x+(this.R()-.5)*s.w,y:s.y,a:0,l:s.life*(.8+this.R()*.4),r:s.r})}}
    this.p=this.p.filter(q=>q.a<q.l);for(const q of this.p){q.a+=dt;const u=q.a/q.l;q.y-=dt*q.s.up*(1-u*.55);q.x+=dt*(wind*.55*(.25+u)+q.s.dx)}}
  draw(ctx,toX,top,wind,env,p0=0,p1=1,rq=Math.round){if(!this.p.length)return;
    const c=[0,1,2].map(i=>cl(env.fog[i]*.62+(env.key[i]*.24+env.amb[i]*.26)*(1-env.night*.3)+(env.night>.5?[14,9,3][i]:0),0,255));const cs=c.map(v=>Math.min(255,Math.round(v/8)*8));
    for(const q of this.p){if(q.s.p<p0||q.s.p>=p1)continue;const u=q.a/q.l;const r=Math.max(2,Math.round((q.r+u*q.s.grow)/2)*2);const amp=Math.round((q.s.amp*(1-u)*Math.min(1,u*6+.25))*8)/8;if(amp<=0)continue;const im=glow(r,cs,.75,amp);ctx.drawImage(im,toX(q.x,q.s.p)-r,rq(q.y-top)-r)}}
}
// 转台抛物面天线：每像素解析求交，平滑转动
export class Dish{
  constructor(r){this.r=r;const n=this.n=r*2+22;[this.c,this.g]=mk(n,n);this.im=this.g.createImageData(n,n);this.d=new Uint32Array(this.im.data.buffer);this.last=null}
  render(th,el,white,steel){const {r,n,d}=this,c=n/2;d.fill(0);const f=r*.80,f4=4*f;const ax=Math.sin(th)*Math.cos(el),ay=Math.sin(el),az=Math.cos(th)*Math.cos(el);const L=[-.52,.66,.54];
    const u=[Math.cos(th),0,-Math.sin(th)],v=[-Math.sin(th)*Math.sin(el),Math.cos(el),-Math.cos(th)*Math.sin(el)];
    const depth=r*r/f4,back=depth*.45;
    const put=(x,y,col)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<n&&y<n)d[y*n+x]=col};
    const P3=(rr,ph,h)=>{const a=Math.cos(ph)*rr,b=Math.sin(ph)*rr;return[c+a*u[0]+b*v[0]+h*ax,c-(a*u[1]+b*v[1]+h*ay),a*u[2]+b*v[2]+h*az]};
    const line=(p,q,col)=>{const m=Math.ceil(Math.max(Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1])))||1;for(let i=0;i<=m;i++)put(p[0]+(q[0]-p[0])*i/m,p[1]+(q[1]-p[1])*i/m,col)};
    const feed=()=>{const F=P3(0,0,f*.92);for(let k=0;k<3;k++)line(P3(r*.94,k*2.094+.52,depth*.9),F,steel[az>0?4:7]);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(i*i+j*j<6)put(F[0]+i,F[1]+j,i+j<0?white[13]:steel[6])};
    if(az<=0)feed();
    // 背架轮毂
    {const H0=P3(0,0,-back);for(let k=0;k<8;k++)line(P3(r*.66,k*.785,depth*.36),H0,steel[5])}
    for(let py=0;py<n;py++)for(let px=0;px<n;px++){const x=px+.5-c,y=c-py-.5;const cc=x*ax+y*ay,q=x*x+y*y;const A=1-az*az,B=-(2*cc*az+f4*az),C=q-cc*cc-f4*cc;let zs;if(Math.abs(A)<1e-4)zs=[-C/B];else{const D=B*B-4*A*C;if(D<0)continue;const s=Math.sqrt(D);zs=[(-B+s)/(2*A),(-B-s)/(2*A)].sort((a,b)=>b-a)}
      for(const z of zs){const h=cc+z*az,rho2=q+z*z-h*h;if(rho2>r*r)continue;let nx=2*x-(2*h+f4)*ax,ny=2*y-(2*h+f4)*ay,nz=2*z-(2*h+f4)*az;const front=nz<0;const m=Math.hypot(nx,ny,nz)*(front?-1:1);nx/=m;ny/=m;nz/=m;const li=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);const rho=Math.sqrt(rho2),ph=Math.atan2(x*v[0]+y*v[1]+z*v[2],x*u[0]+y*u[1]+z*u[2]);const seg=((ph/(Math.PI/8))%1+1)%1;const rib=seg<.10||seg>.93;
        let l;if(front){l=5+li*9;if(rib&&rho>5)l-=1.6;if(rho>r*.94)l+=2.4;else if(Math.abs(rho-r*.6)<.6||Math.abs(rho-r*.32)<.5)l-=1.4;d[py*n+px]=white[cl(Math.round(l),0,15)]}
        else{l=3.4+li*6.4;const g2=Math.abs(rho-r*.66)<1||Math.abs(rho-r*.36)<1||rho>r*.94;if(rib||g2)l+=2.6;d[py*n+px]=(rib||g2?steel:white)[cl(Math.round(l),0,15)]}break}}
    if(az>0)feed();this.g.putImageData(this.im,0,0);return this.c}
}

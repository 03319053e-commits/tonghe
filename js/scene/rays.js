// 光：从窗子斜照进屋的光柱、灯下的光锥、照见的浮尘、夜里扫进来的探照灯。先在整格画布上画好，再叠到屋里
import {mk,glow,rgba,rng} from './fx.js';import {B4} from './shade.js';
import {YH,TOP,BOT,BASE,KG,BAYS,PANES,RAIL,LAMPS,LPAR,LY,PC} from './room.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const hull=P=>{P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const f=Q=>{const h=[];for(const p of Q){while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(p[1]-h.at(-2)[1])-(h.at(-1)[1]-h.at(-2)[1])*(p[0]-h.at(-2)[0])<=0)h.pop();h.push(p)}h.pop();return h};return[...f(P),...f(P.reverse())]};
const Y=y=>Math.round(YH+(y-YH)*KG);
const M0=72; // 画布两边各多画这么宽
export class Rays{
  constructor(sc){this.sc=sc;const R=rng(12);this.motes=Array.from({length:120},()=>[R()*1000,60+R()*400,R()*6.28,.4+R(),R()]);this.sw=14+R()*20;this.k=[]}
  // 此刻的光源：[画面 x, 画面 y, 强度, 颜色, 散开多远]
  sources(t){const S=this.sc,{env,V,top}=S,L=[],cw=S.camW,day=1-env.night,win=env.win;
    const sun=S.sunAt();if(sun){const [x,y,vis,el]=sun,k=vis*smooth(-1,4,el)*(.5+.5*smooth(40,10,el));if(k>.04)L.push([x,y,.30*k,[255,lerp(196,236,cl(el/18,0,1)),lerp(138,196,cl(el/18,0,1))],1.5,1])}
    // 阴天、背阴：整片天光斜着落进来
    const dif=.062*Math.pow(env.wi,1.2)*(1-.35*(L[0]?.[2]||0)*2);if(day>.05&&dif>.02)L.push([V/2-cw*.34-V*.16,-330-top*.5,dif,win.map(v=>Math.min(255,v*1.08+10)),1.35]);
    const m=S.moonAt();if(m&&m[2]>.12)L.push([m[0],m[1],.10*m[2],[150,184,196],1.3]);
    // 厂区的探照灯隔一阵从窗外扫过
    if(env.night>.5&&!S.still){const T=9,g=(t+this.sw)%46;if(g<T){const u=g/T,e=Math.sin(u*Math.PI);L.push([lerp(-V*.9,V*1.9,u),YH-46-top,.20*e*env.night*cl(.7+env.haze*.2,.7,1.1),[178,206,196],1.7,0,1])}}
    return L}
  // 窗格在画布里的位置：以窗框那一层的原点为准，不随镜头动
  panes(cw){const S=this.sc,I=Math.round(S.V/2-cw*KG)+M0,yb=Y(BOT)-6-S.top,yt=Y(TOP)+5-S.top,yr=Y(RAIL[0])-S.top,o=[];for(const P of PANES)for(let i=0;i+1<P.length;i++){const a=I+Math.round(P[i]*KG)+3,b=I+Math.round(P[i+1]*KG)-2;if(b<-160||a>S.V+M0*2+160)continue;o.push([a,b,yr+4,yb],[a,b,yt,yr-1])}return o}
  // 光柱很费工夫，所以先画到比屏幕宽一圈的画布上，镜头挪动时跟着窗框平移，隔四分之一秒才重画一次
  step(t){const S=this.sc,{V,H}=S,open=1-S.shut,w=V+M0*2;if(!this.c||this.c.width!==w||this.c.height!==H){[this.c,this.g]=mk(w,H);[this.hc,this.hg]=mk(Math.ceil(w/2),Math.ceil(H/2));this.bt=-9}
    this.dx=Math.round((this.bc??0)*KG-S.camW*KG);
    const far=Math.abs(this.dx)>M0-6,mv=open!==this.bo,sw=this.src?.some(q=>q[6]);if(!far&&!mv&&t-this.bt<(sw?.07:.25)&&t>=this.bt)return;
    this.bt=t;this.bo=open;this.bc=S.camW;this.dx=0;this.bake(t,open,w)}
  bake(t,open,w){const S=this.sc,{V,H}=S,L=this.src=this.sources(t).map(([x,...r])=>[x+M0,...r]),h=this.hg;this.any=0;h.setTransform(1,0,0,1,0,0);h.globalCompositeOperation='source-over';h.globalAlpha=1;h.clearRect(0,0,this.hc.width,this.hc.height);if(open<=0||!L.length)return;
    // 先在一半大的画布上铺每块玻璃的光，放大时边缘自然化开
    const P=this.P=this.panes(S.camW);h.setTransform(.5,0,0,.5,0,0);h.globalCompositeOperation='lighter';
    // 太阳直射时玻璃上的雪、水痕把光又割成几缕
    const R=rng(77),slit=P.map(()=>[R()*.5,.16+R()*.2,.55+R()*.3,.08+R()*.14]);
    for(const [sx,sy,k,c,far,dir]of L){const A=k*open;if(A<.008)continue;this.any=1;const reach=Math.max(200,H*.6)*far*.85;P.forEach(([a,b,y0,y1],n)=>{const cast=(a,b,al)=>{const near=Math.hypot(cl(sx,a,b)-sx,cl(sy,y0,y1)-sy),r0=Math.max(1,near+(y1-y0)*.5),r1=r0+reach,C=[[a,y0],[b,y0],[b,y1],[a,y1]],D=p=>{const d=Math.hypot(p[0]-sx,p[1]-sy)||1,f=1+reach/d;return[sx+(p[0]-sx)*f,sy+(p[1]-sy)*f]},q=hull([...C,...C.map(D)]),G=h.createRadialGradient(sx,sy,r0,sx,sy,r1),col=x=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${(A*al*x).toFixed(3)})`;G.addColorStop(0,col(1));G.addColorStop(.3,col(.54));G.addColorStop(.65,col(.18));G.addColorStop(1,col(0));h.fillStyle=G;h.beginPath();q.forEach((p,i)=>i?h.lineTo(p[0],p[1]):h.moveTo(p[0],p[1]));h.closePath();h.fill()};
        const w=b-a;if(dir){for(const e of[-3,2,7])cast(a+e,b-e,.20);const [p,q,u,v]=slit[n];cast(a+w*p,a+w*(p+q),.26);cast(a+w*u,a+w*(u+v),.32)}else for(const e of[-5,5])cast(a+e,b-e,.5)})}
    const g=this.g;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='copy';g.imageSmoothingEnabled=true;g.drawImage(this.hc,0,0,this.hc.width*2,this.hc.height*2);
    // 玻璃那一块本来就亮，只留一点
    g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.82)';{const I=Math.round(V/2-S.camW*KG)+M0,y0=Y(TOP)-S.top,y1=Y(BOT)-S.top;for(const [p,q]of BAYS)g.fillRect(I+Math.round(p*KG),y0,Math.round((q-p)*KG),y1-y0)}
    // 光柱里有烟尘，浓淡慢慢地飘；再压一层网点
    g.globalAlpha=.55;const F=S.fog.c;for(let j=0;j<3;j++){const W=F.width*1.6,x=-((t*(3+j*2)+j*210)%W);for(let X=x;X<w;X+=W)g.drawImage(F,X,j*H*.33-20,W,H*.42)}
    g.globalAlpha=1;if(!this.dot){const [c,q]=mk(4,4);for(let i=0;i<16;i++){q.fillStyle=`rgba(0,0,0,${(B4[i]*.34).toFixed(3)})`;q.fillRect(i&3,i>>2,1,1)}this.dot=g.createPattern(c,'repeat')}g.fillStyle=this.dot;g.fillRect(0,0,w,H)}
  lay(ctx,a){if(!this.any)return;const S=this.sc,I=S.at(KG);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(this.c,I-Math.round(S.V/2-(this.bc??0)*KG)-M0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';S.home()}
  // 某一点有没有被光照到，0..1
  at(x,y){let m=0;const P=this.P;if(!P||!this.any)return 0;x+=M0-this.dx;for(const [sx,sy,k]of this.src){for(const [a,b,y0,y1]of P){if(x>=a&&x<=b&&y>=y0&&y<=y1){m=Math.max(m,k*.7);continue}
        // 从这一点往光源走，看会不会穿过这块玻璃
        const dx=sx-x,dy=sy-y;let t0=0,t1=1;const ax=(p,d,lo,hi)=>{if(Math.abs(d)<1e-6)return p>=lo&&p<=hi;let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);return t0<=t1};if(ax(x,dx,a,b)&&ax(y,dy,y0,y1)&&t0<=t1)m=Math.max(m,k)}}return m}
  // 浮尘：平时几乎看不见，飘进光里才亮
  dust(ctx,t,lampA){const S=this.sc,{V,top,env}=S;S.home();const base=.05+.05*(1-env.night);for(const m of this.motes){const x=S.rq(((m[0]+Math.sin(t*.12*m[3]+m[2])*26+t*1.6*m[3]-S.cam*1.1)%1000+1000)%1000-30),y=S.rq(m[1]+Math.sin(t*.2*m[3]+m[2]*2)*11-top);if(x<0||x>=V||y<0||y>S.H)continue;const b=this.at(x,y);let c=0;if(lampA>.1)for(const X of LAMPS){const lx=S.camX(X,LPAR),d=y+top-LY;if(d>0&&d<230&&Math.abs(x-lx)<14+d*.24)c=.55*lampA*(1-d/260)}const a=base+b*1.7+c*.55*(.35+.65*env.night);if(a<.07)continue;const w=b>c*.5?'228,232,208':'255,222,164';ctx.fillStyle=`rgba(${w},${Math.min(.85,a*(.6+.4*Math.sin(t*1.7+m[2]*5))).toFixed(2)})`;ctx.fillRect(x,y,m[4]>.93&&a>.3?2:1,1)}}
}

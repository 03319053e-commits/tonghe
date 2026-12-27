// 植物。o.leaf 叶量 0–1，o.mats 叶子用的材质（按季节染色），雪由 n 平面单独记
import {clamp,lerp,srng as rng,h2,vn,fbm,M} from './base.js';
const {NEEDLE,TRUNK,BARK,PALE,LEAF,LEAF2,LEAF3,BLOOM,EVER,PALM,BAMB,GRASS,DRY,STRAW,FLOW,ROCK}=M;

// 云杉一类：窄锥形、垂枝。wid 冠幅，m 针叶材质，thin 枝叶稀疏度
export function spruce(b,x,yb,H,seed,{wid=.36,dl=0,lean=0,m=NEEDLE,thin=0,tr=TRUNK,snow=1}={}){if(b.skip?.(x,H))return;
  x=Math.round(x);yb=Math.round(yb);const R=rng(seed*7919+13),W=H*wid/2,tw=H>90?3:H>45?2:1;
  for(let y=0;y<H*(thin?.96:.16);y++)for(let k=0;k<(y>H*.6?1:tw);k++)b.set(x-(tw>>1)+k+lean*y/H,yb-y,tr,(k===0?7:4)+dl);
  const tiers=[];let y=H*.07,st=Math.max(1.7,H*.075);while(y<H-1.5){tiers.push([y,st]);y+=st*(.72+R()*.46);st=Math.max(1.6,st*.955)}
  for(const [h,step] of tiers){const t=h/H,half=W*Math.pow(1-t,.86)*(.84+R()*.3)+.8,cy=yb-h,lx=x+lean*t;
    for(const side of [-1,1]){const len=half*(.80+R()*.36),droop=len*(.34+R()*.22),th=Math.max(1.6,step*1.35),lob=2.2+R()*2.2,ph=R()*6.28,sy=.5*snow*(.75+R()*.5);
      for(let dx=0;dx<=len;dx++){const u=dx/Math.max(1,len),yt=cy-step*.75+droop*Math.pow(u,1.35)+Math.sin(dx/lob+ph)*.45,thick=th*(1-u*.62)+(Math.sin(dx/lob*1.3+ph)*.5),sn=thick*sy*(.8+.35*Math.sin(dx/lob+ph+1));
        for(let k=0;k<thick;k++){if(thin&&h2(x+dx*side,Math.round(yt+k),seed)<thin)continue;const X=lx+side*dx,Y=Math.round(yt+k);let l=(side<0?7:4.2)-k*.95+(u>.72?1.6:0)+(R()<.16?1.6:0);b.set(X,Y,m,Math.round(l)+dl);
          if(k<sn){let q=side<0?14.6-k*1.5-u*1.2:11.6-k*1.5-u*.6;if(k>=sn-1&&sn>1.6)q-=2.6;b.sno(X,Y,3+k*2.2+R()*4,q+dl)}}
        if(H>26&&R()<.42&&!thin){const Y=Math.round(yt+thick);b.set(lx+side*dx,Y,m,(side<0?4:2)+dl);if(H>70&&R()<.4)b.set(lx+side*dx,Y+1,m,(side<0?3:1)+dl)}}
      if(H>60&&R()<.5)b.set(lx+side*(len+1),Math.round(cy-step*.75+droop+1),m,5+dl)}}
  const tip=H>60?5:H>24?3:2;for(let k=0;k<tip;k++){b.set(x+lean,yb-H-1+k,m,6+dl);if(k)b.sno(x+lean,yb-H-1+k,4,13)}}

// 欧洲赤松：高裸干，橙褐色上段，云团状树冠
export function scots(b,x,yb,H,seed,{dl=0,crown=.46,m=NEEDLE,flat=0,tr=BARK}={}){if(b.skip?.(x,H))return;
  x=Math.round(x);yb=Math.round(yb);const R=rng(seed*104729+7),bend=(R()-.5)*H*.10,tw=H>110?4:H>60?3:2,tx=h=>x+bend*Math.sin(h/H*2.2)*.9,top=H*.93;
  for(let h=0;h<top;h++){const w=Math.max(1,Math.round(tw*(1-h/H*.62))),cx=Math.round(tx(h)),up=h>H*.38;for(let k=0;k<w;k++){let l=k===0?11:k===w-1?4:7;if(!up)l-=2;if(R()<.18)l-=2;b.set(cx-(w>>1)+k,yb-h,up?tr:TRUNK,l+dl)}if(R()<.10)b.sno(cx-(w>>1),yb-h,6,12+dl)}
  for(let i=0;i<5;i++){const h=H*(.22+R()*.3),s=R()<.5?-1:1,L=2+R()*H*.05;for(let k=0;k<L;k++)b.set(tx(h)+s*(k+tw/2),yb-h+k*.25,TRUNK,5+dl)}
  const cl=[],n=H>100?11:H>60?8:6;for(let i=0;i<n;i++){const t=i/(n-1),h=lerp(H*(1-crown),H*.99,Math.pow(t,.9)),sp=Math.sin(Math.PI*(.18+t*.74))*H*.19*(1+flat),s=i%2?1:-1,off=s*sp*(.35+R()*.6);cl.push([tx(h)+off,yb-h+(R()-.5)*H*.03,H*(.085+R()*.05)*(1.15-t*.35),H*(.040+R()*.018),h,off])}
  for(const c of cl){const h=c[4],x0=tx(h-Math.abs(c[5])*.35),y0=yb-(h-Math.abs(c[5])*.35);b.line(x0,y0,c[0],c[1]+c[3]*.5,tr,6+dl);if(H>90)b.line(x0,y0+1,c[0],c[1]+c[3]*.5+1,tr,4+dl)}
  cl.sort((p,q)=>q[1]-p[1]);for(const c of cl)clump(b,c[0],c[1],c[2],c[3],[m],{dl,sd:R()*99|0,R,hang:.35,l0:5.8})}

// 一团枝叶：左上受光，边缘参差。dens 叶量，snow 上半部可积雪
export function clump(b,cx,cy,rx,ry,mats,{dl=0,sd=1,R=Math.random,dens=1,hang=0,l0=6.4,snow=1,rag=.75,k=2.1}={}){const mt=mats[Math.floor(h2(cx|0,cy|0,sd)*mats.length)];
  for(let j=Math.floor(-ry-2);j<=ry+3;j++)for(let i=Math.floor(-rx-2);i<=rx+2;i++){const u=i/rx,v=j/ry,n=vn((cx+i)/2.3,(cy+j)/1.7,sd)*rag-rag*.4,d=u*u+v*v*(v>0?1.15:.9)+n;if(d>1)continue;const X=cx+i,Y=cy+j,r=h2(X,Y,sd);if(dens<1&&r>dens*(1.15-d*.35))continue;
    const m2=mats.length>1&&r*7%1<.22?mats[Math.floor(r*31%1*mats.length)]:mt;b.set(X,Y,m2,Math.round(l0-u*k-v*(k*.8)+(r<.18?2:0)+(r>.9?-1.4:0))+dl);const sl=v+.35+(vn((cx+i)/2.6,3,sd)-.5)*1.1;if(snow&&sl<.02)b.sno(X,Y,3+(sl+1.1)*4+r*4,14.4-u*1.6-v*.6-(sl>-.22?2.6:0)+dl)}
  if(hang)for(let i=-rx;i<=rx;i++)if(R()<hang){const v=Math.sqrt(Math.max(0,1-(i/rx)**2))*ry;b.set(cx+i,cy+v+1,mt,3+dl)}}

// 骨架：递归分叉的枝条；返回末梢位置，供挂叶
function limbs(b,x,y,a,L,w,d,R,m,o,out){const n=Math.max(2,Math.round(L)),cv=(R()-.5)*(o.curl??.5);let cx=x,cy=y;for(let i=0;i<n;i++){const A=a+cv*i/n;cx+=Math.cos(A);cy+=Math.sin(A);const ww=Math.max(1,Math.round(w*(1-i/n*.45)));for(let k=0;k<ww;k++){b.set(cx+k-(ww>>1),cy,m,(k===0?9:k===ww-1&&ww>1?4:6)+(o.dl||0));if(k===0&&R()<.5)b.sno(cx-(ww>>1),cy,5+R()*6,13)}}
  if(d<=0||L<2.4){out.push([cx,cy,L,a+cv]);return}const f=o.fork||2,k=R()<.35&&f<3?f+1:f;for(let i=0;i<k;i++){const s=k===1?0:(i/(k-1)-.5)*2;limbs(b,cx,cy,a+cv+s*(o.sp??.55)*(.75+R()*.5)+(o.up??-.08)*Math.cos(a),L*(.64+R()*.18),w*.62,d-1,R,m,o,out)}if(R()<.5)out.push([cx,cy,L*.7,a])}
// 冬天的细梢
function twigs(b,tips,H,R,m,dl){const l=Math.max(2,H*.052);for(const [x,y,,a]of tips){const n=H>90?4:H>40?3:2;for(let i=0;i<n;i++){const A=(a??-1.57)+(R()-.5)*1.5,q=l*(.6+R()*.8);for(let k=0;k<q;k++)b.set(x+Math.cos(A)*k,y+Math.sin(A)*k-k*k/q*.10,m,6+dl)}}}

// 阔叶树。shape: round 圆冠，oval 高冠，spread 阔展，pop 钻天杨，weep 垂枝
export function broad(b,x,yb,H,seed,{leaf=1,mats=[LEAF],shape='round',m=TRUNK,dl=0,bloom=0,snow=1,dens=1}={}){if(b.skip?.(x,H))return;
  x=Math.round(x);yb=Math.round(yb);const R=rng(seed*6151+3),P={round:[.30,.60,.52,2],oval:[.27,.42,.32,2],spread:[.24,.80,.70,2],pop:[.10,.20,.16,2],weep:[.34,.70,.58,2]}[shape];const tips=[];
  const tw=Math.max(1,H*(shape==='pop'?.030:.052)),D=H<22?2:H<48?3:H<100?4:5;
  if(shape==='pop'){for(let h=0;h<H*.97;h++){const w=Math.max(1,Math.round(tw*(1-h/H)));for(let k=0;k<w;k++)b.set(x+k,yb-h,m,(k?4:8)+dl)}for(let i=0;i<H*.62;i++){const h=H*(.09+.86*Math.pow(R(),.9)),s=R()<.5?1:-1,L=H*.17*Math.sin(Math.PI*(.14+.78*h/H))*(.5+R()*.7),sl=.30+R()*.26;let X=x,Y=yb-h;for(let k=0;k<L;k++){X+=s*sl*(1-k/L*.5);Y-=1;b.set(X,Y,m,(s<0?7:5)+dl);if(k%4===3&&R()<.6)b.set(X+s,Y-1,m,5+dl)}tips.push([X-s*L*.12,Y+L*.35,L,-1.4])}}
  else limbs(b,x,yb,-Math.PI/2+(R()-.5)*.14,H*P[0],Math.max(1.2,tw),D,R,m,{sp:P[2],up:shape==='weep'?.10:-.06,dl,fork:P[3]},tips);
  const col=bloom?[BLOOM]:mats;
  if(leaf<.35&&!bloom&&shape!=='pop')twigs(b,tips,H,R,m,dl);
  if(leaf>.02||bloom){const rr=H*(shape==='pop'?.046:{2:.125,3:.115,4:.098,5:.084}[D]*(shape==='oval'?.9:1));tips.sort((p,q)=>q[1]-p[1]);
    if(shape!=='pop'&&leaf>.45){const c=tips.reduce((s,t)=>[s[0]+t[0]/tips.length,s[1]+t[1]/tips.length],[0,0]);clump(b,c[0],c[1]+H*.03,H*P[1]*.46,H*(shape==='oval'?.24:.17),col,{dl:dl-2,sd:seed,R,dens:Math.min(1,leaf*1.05)*dens,snow:0})}
    for(const [tx,ty] of tips)clump(b,tx+(R()-.5)*2,ty,rr*(.8+R()*.6),rr*(.62+R()*.4),col,{dl,sd:R()*99|0,R,dens:Math.max(bloom?.72:0,leaf)*dens,hang:shape==='weep'?0:.12*leaf,snow})}
  if(shape==='weep')for(const [tx,ty] of tips)for(let k=-2;k<=2;k++){const L=H*(.22+R()*.26),X=tx+k*H*.030,on=leaf>.05;if(!on&&R()<.45)continue;for(let j=0;j<L;j++)if(on?R()<.9*leaf:h2(j>>1,k,seed)<.8)b.set(X+Math.sin(j/9+k)*1.1,ty+j,on?col[0]:m,on?(k<0?8:5)-j/L*2+dl+(R()<.2?1:0):6+dl)}}

// 曲干平顶的松：层层横展的云片
export function pine(b,x,yb,H,seed,{dl=0,m=NEEDLE,wid=.95,lean=0}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const R=rng(seed*8191+5),tw=Math.max(1.4,H*.062),ph=R()*6.28,am=H*.07,sd=lean||(R()<.5?-1:1),tx=h=>x+Math.sin(h/H*4.4+ph)*am-Math.sin(ph)*am+sd*H*.10*Math.pow(h/H,1.5);
  for(let h=0;h<H*.94;h++){const w=Math.max(1,Math.round(tw*(1-h/H*.72)+(h<H*.05?1.4:0))),c=Math.round(tx(h)-w/2);for(let k=0;k<w;k++)b.set(c+k,yb-h,BARK,(k===0?9:k===w-1?3:6)+((h*3+k)%5===0?-1.6:0)+dl)}
  const P=[],n=H<40?5:H<90?7:9;for(let i=0;i<n;i++){const t=i/(n-1),h=H*lerp(.40,.99,t),s=i===n-1?0:(i%2?1:-1)*sd,L=H*wid*.42*(1-t*.62)*(.72+R()*.5)*(s?1:0);P.push([h,s,L,H*wid*(.24-.10*t)*(.85+R()*.4),H*(.036+R()*.014)])}
  for(const [h,s,L,rx,ry]of P){const x0=tx(h-L*.10),y0=yb-h+L*.10,x1=tx(h)+s*L,y1=yb-h-ry*.2;const q=Math.max(1,tw*.42);for(let k=0;k<=L;k++){const u=k/Math.max(1,L);for(let j=0;j<q*(1-u*.6);j++)b.set(x0+(x1-x0)*u,y0+(y1-y0)*u+Math.sin(u*5+h)*1.1+j,BARK,j?4+dl:8+dl)}}
  for(const [h,s,L,rx,ry]of P){const cx=tx(h)+s*L*.80,cy=yb-h-ry*.7;for(let q=0;q<3;q++)clump(b,cx+(q-1)*rx*.52,cy-(q===1?ry*.5:0)+(R()-.5)*ry*.4,rx*.62,ry*(.9+R()*.3),[m],{dl,sd:R()*99|0,R,hang:.25,l0:6,rag:.55})}}

// 白桦：白干黑斑，枝条斜上再垂梢
export function birch(b,x,yb,H,seed,{leaf=1,mats=[LEAF2],dl=0}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const R=rng(seed*3571+11),lean=(R()-.5)*H*.08,tw=H>70?3:H>30?2:1,tx=h=>x+lean*h/H;const tips=[];
  for(let i=0;i<H*.30+6;i++){const h=H*(.26+.70*Math.pow(R(),.85)),s=R()<.5?1:-1,t=h/H,L=H*.24*(1-Math.pow(Math.abs(t-.46)*1.7,1.4)*.8)*(.45+R()*.7),up=.95+R()*.45;let X=tx(h),Y=yb-h;for(let k=0;k<L;k++){const u=k/L;X+=s*(.42+.40*u);Y+=-up*(1-u*u*1.35);b.set(X,Y,TRUNK,(s<0?6:5)+dl);if(leaf<.4&&k>2&&R()<.30){const q=2+R()*H*.045,d=R()<.5?-1:1;for(let j=1;j<q;j++)b.set(X+d*j*.55,Y+(R()<.5?-j*.6:j*.75),TRUNK,5+dl)}}tips.push([X,Y])}
  for(let h=0;h<H*.96;h++){const w=Math.max(1,Math.round(tw*(1-h/H*.7))),c=Math.round(tx(h));for(let k=0;k<w;k++)b.set(c+k,yb-h,h2(h>>1,k,seed)<.17||h<H*.06||h>H*.9?TRUNK:PALE,(k===0?13:k===w-1&&w>1?7:10)+dl)}
  if(leaf>.02)for(const [X,Y] of tips){clump(b,X,Y,H*.055+1,H*.045+1,mats,{dl,sd:R()*99|0,R,dens:leaf*.8,snow:0});for(let j=0;j<H*.07;j++)if(R()<leaf*.7)b.set(X+(R()-.5)*3,Y+j+2,mats[0],5+dl)}}

// 落叶松：夏绿秋金冬裸，枝条平展稀疏
export const larch=(b,x,yb,H,seed,{leaf=1,dl=0,m=LEAF}={})=>{if(b.skip?.(x,H))return;if(leaf>.05)return spruce(b,x,yb,H,seed,{wid:.38,dl:dl+1,m,thin:.55-.22*leaf,snow:.6});x=Math.round(x);yb=Math.round(yb);const R=rng(seed*977+5),tw=H>70?3:H>36?2:1;for(let h=0;h<H;h++){const w=Math.max(1,Math.round(tw*(1-h/H)));for(let k=0;k<w;k++)b.set(x+k,yb-h,TRUNK,(k?4:8)+dl)}const gp=Math.max(1.8,H*.024);for(let h=H*.13;h<H*.97;h+=gp*(.8+R()*.9)){for(const s of [-1,1]){const L=H*.17*(1-h/H*.9)*(.45+R()*.75),dy=(R()-.4)*1.6,ld=R()<.5;for(let k=0;k<L;k++){const u=k/L,X=x+s*k,Y=yb-h+dy+k*.22-Math.sin(u*2.6)*1.6;b.set(X,Y,TRUNK,(s<0?7:5)+dl);if(ld&&u>.12&&u<.85)b.sno(X,Y,5+R()*3,13);if(H>60&&k%5===3&&R()<.5)b.set(X,Y+1,TRUNK,4+dl)}}}};

// 棕榈。kind: coco 椰子（弯干），date 海枣（粗干密羽），royal 王棕（直干）
export function palm(b,x,yb,H,seed,{kind='coco',dl=0,m=PALM}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const R=rng(seed*4447+9),bend=kind==='coco'?(R()<.5?-1:1)*H*(.14+R()*.16):0,tw=(kind==='date'?.055:.034)*H+1,tx=h=>x+bend*Math.pow(h/H,1.7),top=H*.86;
  for(let h=0;h<top;h++){const w=Math.max(1,Math.round(tw*(kind==='royal'?(1-.25*Math.abs(h/top-.45)):(1-h/H*.4)))),c=Math.round(tx(h)-w/2);for(let k=0;k<w;k++)b.set(c+k,yb-h,kind==='royal'?PALE:TRUNK,(k===0?10:k===w-1?4:7)-((h%(kind==='date'?3:4))===0?2:0)+dl)}
  if(kind==='royal')for(let h=0;h<H*.12;h++)b.rect(Math.round(tx(top)-tw*.4),yb-top-h,Math.max(1,Math.round(tw*.8)),1,m,9+dl);
  const cx=tx(top),cy=yb-top-(kind==='royal'?H*.12:0),dt=kind==='date',n=dt?21:13,L0=H*(dt?.25:.31),fr=[];for(let i=0;i<n;i++){const a=dt?Math.PI*.16-Math.PI*1.32*(i+.5)/n:-Math.PI*(.02+.96*(i+.5)/n);fr.push([a+(R()-.5)*.16,L0*(.84+R()*.34)])}if(kind==='coco')for(let i=0;i<5;i++)fr.push([-.1-Math.PI*(i%2)*.93+(i%2?1:-1)*.42*R(),L0*.72]);
  fr.sort((p,q)=>Math.sin(q[0])-Math.sin(p[0])||Math.abs(Math.cos(q[0]))-Math.abs(Math.cos(p[0])));
  for(const [a,L] of fr){let px=cx,py=cy;const dr=(1.15+R()*.5)*(dt?.42:1);for(let k=0;k<L;k++){const u=k/L;px+=Math.cos(a);py+=Math.sin(a)+dr*u*u*1.55;const lit=Math.cos(a)<0?9:6;b.set(px,py,m,lit+1+dl);const lf=Math.sin(Math.PI*Math.min(1,u*.86+.14))*H*(dt?.040:.062);for(let q=1;q<=lf;q++){if(q>1&&h2(px|0,q,seed)<.16)continue;b.set(px+Math.cos(a)*q*.35,py+q,m,lit-1.4-q*.35+dl);if(u<.7&&q<lf*(dt?.7:.4))b.set(px+Math.cos(a)*q*.4,py-q*.8,m,lit+1.4+dl)}}}
  if(kind==='coco')for(let i=0;i<4;i++)b.set(cx-2+i,cy+2+(i&1),TRUNK,5+dl);if(dt)for(let i=0;i<9;i++)b.set(cx-3+i*.8,cy+4+(i%3),M.RUST,8+dl)}

// 伞形：金合欢、地中海伞松、热带巨树共用。lay 冠层数
export function umbrella(b,x,yb,H,seed,{m=EVER,mats=null,lay=2,wid=.55,tr=TRUNK,dl=0,dens=1,fork=.45,thick=.055,but=0}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const R=rng(seed*2203+17),tw=Math.max(1,H*thick),fy=yb-H*fork;
  for(let h=0;h<H*fork;h++){const w=Math.max(1,Math.round(tw*(1-h/H*.5)+(but?Math.pow(1-h/(H*.22),2)*(h<H*.22?1:0)*H*but:0)));for(let k=0;k<w;k++)b.set(x-(w>>1)+k,yb-h,tr,(k<w*.3?9:k>w*.7?4:6)+(but&&k%4===0?-2:0)+dl)}
  const pads=[];for(let l=0;l<lay;l++){const n=l===lay-1?3:4,Y=yb-H*(.72+.24*(l+1)/lay),W=H*wid*(l===lay-1?.62:1);for(let i=0;i<n;i++){const u=(i+.5)/n-.5;pads.push([x+u*W*1.5+(R()-.5)*W*.12,Y+Math.abs(u)*H*.07+(R()-.5)*2,W*(.30+R()*.12),H*(.040+R()*.018)])}}
  for(const p of pads){const mx=(x+p[0])/2+(p[0]-x)*.10,my=lerp(fy,p[1],.55);b.line(x,fy+1,mx,my,tr,6+dl);b.line(mx,my,p[0],p[1]+p[3]*.4,tr,6+dl);if(H>60)b.line(x+1,fy+1,mx+1,my,tr,4+dl)}
  pads.sort((p,q)=>q[1]-p[1]);for(const p of pads)clump(b,p[0],p[1],p[2],p[3],mats||[m],{dl,sd:R()*99|0,R,dens,hang:.1,l0:6.6,rag:.6})}

export function baobab(b,x,yb,H,seed,{leaf=0,dl=0}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const R=rng(seed*919+3),W=H*.20;for(let h=0;h<H*.62;h++){const t=h/(H*.62),w=W*(1.12-.42*t+.22*Math.pow(1-t,5)+.06*Math.sin(t*7));for(let k=-w/2;k<w/2;k++){const u=k/(w/2);b.set(x+k,yb-h,BARK,9.4-u*3-(Math.abs(Math.sin(k*1.1))<.24?1.6:0)-(vn(k/2,h/7,seed)-.5)*2+dl)}}
  const tips=[];for(let i=0;i<9;i++){const u=i/8-.5;limbs(b,x+u*W*.8,yb-H*.60,-Math.PI/2+u*2.1,H*(.15+R()*.05),Math.max(1.4,H*.045),2,R,BARK,{sp:.62,up:0,dl},tips)}if(leaf>.05)for(const [X,Y] of tips)clump(b,X,Y,H*.05,H*.035,[LEAF],{dl,sd:R()*99|0,R,dens:leaf*.8})}

// 桉树：白干，稀疏的叶团
export function euca(b,x,yb,H,seed,{dl=0,m=EVER}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const R=rng(seed*1301+7),tips=[];limbs(b,x,yb,-Math.PI/2+(R()-.5)*.2,H*.40,Math.max(1.4,H*.045),3,R,PALE,{sp:.50,up:-.05,dl:dl+2,curl:.8},tips);tips.sort((p,q)=>q[1]-p[1]);for(const [X,Y] of tips){clump(b,X,Y-1,H*.085,H*.050,[m],{dl,sd:R()*99|0,R,dens:.72,hang:.3})}}

// 柏：火焰形
export function cypress(b,x,yb,H,seed,{dl=0,wid=.15,m=EVER}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const W=H*wid/2;for(let h=0;h<H;h++){const t=h/H,w=W*Math.sin(Math.PI*Math.pow(clamp(t*.93+.07,0,1),.62))*(1+.16*(h2(h,1,seed)-.5))+.5;for(let k=-Math.round(w);k<=w;k++){const u=k/Math.max(.6,w);b.set(x+k,yb-h,m,Math.round(6-u*2.4+(vn((x+k)/1.6,h/3.4,seed)-.5)*3)+dl);if(u<.3&&h2(k,h,seed)<.3)b.sno(x+k,yb-h,5+h2(h,k,2)*6,13)}}b.set(x,yb-H,m,6+dl)}

export function olive(b,x,yb,H,seed,{dl=0}={}){if(b.skip?.(x,H))return;const R=rng(seed*733+1),tips=[];limbs(b,x,yb,-Math.PI/2+(R()-.5)*.5,H*.30,Math.max(1.4,H*.09),2,R,TRUNK,{sp:.7,up:-.04,dl,curl:1.2},tips);for(const [X,Y] of tips)clump(b,X,Y,H*.19,H*.13,[M.MOSS],{dl:dl+2,sd:R()*99|0,R,dens:.86})}

export function bamboo(b,x,yb,H,seed,{dl=0,n=9}={}){if(b.skip?.(x,H))return;const R=rng(seed*601+5);for(let i=0;i<n;i++){const X0=x+(i-n/2)*H*.045+(R()-.5)*2,Hh=H*(.72+R()*.3),bd=(R()-.4)*H*.26,s=R()<.5?-1:1;let lx=X0;for(let h=0;h<Hh;h++){lx=X0+bd*Math.pow(h/Hh,2.4);b.set(lx,yb-h,BAMB,(h%6===0?12:8)+(i&1)-1+dl)}for(let k=0;k<H*.30;k++){const h=Hh*(.42+.60*R()),X=X0+bd*Math.pow(Math.min(1,h/Hh),2.4),L=2+R()*H*.055,d=R()<.5?-1:1;for(let q=0;q<L;q++)b.set(X+d*q,yb-h+q*(.5+R()*.4),BAMB,(d<0?9:6)-q*.5+dl);if(R()<.3)b.sno(X+d,yb-h,5,13)}}}

export function saguaro(b,x,yb,H,seed,{dl=0}={}){if(b.skip?.(x,H))return;x=Math.round(x);yb=Math.round(yb);const R=rng(seed*83+1),w=Math.max(2,H*(H>120?.074:.095)),rib=(k,ww)=>ww>6?(Math.floor((k+99*4)%4)===0?-2.4:Math.floor((k+99*4)%4)===2?1:0):ww>3?(Math.round(k)&1?-1.4:0):0;
  const col=(cx,y0,h,ww)=>{for(let y=0;y<h;y++){const t=h-y,q=t<ww*.7?Math.sqrt(Math.max(0,1-(1-t/(ww*.7))**2)):1,k0=ww/2*q;for(let k=-k0;k<k0;k++){b.set(cx+k,y0-y,M.CROP,9.4-(k/k0)*3-(k>k0-1?1.6:0)+rib(k,ww)+dl);if(t<2.4)b.sno(cx+k,y0-y,4,13)}}};
  const arms=[];const n=H<24?R()*2|0:1+(R()*3|0);for(let i=0;i<n;i++){const s=(i+(seed&1))%2?1:-1;arms.push([s,H*(.36+R()*.20),w/2+H*(.055+R()*.045),H*(.20+R()*.26),w*(.62+R()*.16)])}
  for(const [s,h,d,L,aw]of arms){const r=d*.9;for(let a=0;a<=1.57;a+=.5/Math.max(2,r+aw)){for(let q=-aw/2;q<aw/2;q+=.7){const rr=r+q,X=x+s*(d-r)+s*Math.sin(a)*rr*1,Y=yb-h-r+Math.cos(a)*rr;b.set(X,Y,M.CROP,(q<0?10:5)-(s>0?0:1)+rib(q,aw)+dl)}}col(x+s*d,yb-h-r,L,aw)}
  col(x,yb,H,w)}

// 贴地的：灌丛、草丛、花
export function bush(b,x,yb,r,seed,{mats=[LEAF],dens=1,dl=0,snow=1}={}){if(b.skip?.(x,r))return;const R=rng(seed*57+3);for(let i=0;i<3;i++)clump(b,x+(R()-.5)*r*1.2,yb-r*(.35+R()*.3),r*(.6+R()*.4),r*(.40+R()*.2),mats,{dl,sd:R()*99|0,R,dens,snow})}
export function tuft(b,x,yb,h,seed,{m=GRASS,dl=0,n=6,sp=.5}={}){const R=rng(seed*41+7);if(h>12){const N=Math.round(n*1.9);for(let i=0;i<N;i++){const a=(R()-.5)*2*sp,H=h*(.45+R()*.6),cu=a*(1.2+R()*1.4),x0=(R()-.5)*h*.22,lt=a<0?9.5:6.5;for(let k=0;k<H;k++){const u=k/H;b.set(x+x0+a*k*.35+cu*H*.34*u*u*u,yb-k*(1-.12*Math.abs(cu)*u*u),m,lt+(u>.55?1.4:0)-(u<.2?1.5:0)+dl)}}return}for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*2*sp,H=h*(.6+R()*.5);for(let k=0;k<H;k++)b.set(x+a*k*(.4+k/H*.8),yb-k+(k/H)**2*H*.14,m,(a<0?10:6)+(k>H*.6?1.6:0)+dl)}}
export function agave(b,x,yb,r,seed,{dl=0,m=M.MOSS,stalk=0}={}){if(b.skip?.(x,r))return;for(let i=0;i<9;i++){const a=-Math.PI*(.06+.88*i/8);for(let k=0;k<r;k++){const w=Math.max(1,Math.round((1-k/r)*r*.24));for(let q=0;q<w;q++)b.set(x+Math.cos(a)*k,yb-1+Math.sin(a)*k*.86+q,m,(Math.cos(a)<0?11:7)-q*1.6+dl)}}if(stalk)for(let k=0;k<stalk;k++){b.set(x,yb-r*.6-k,m,8+dl);if(k>stalk*.55&&k%3===0){const L=(1-(k-stalk*.55)/(stalk*.5))*5+1;b.hl(Math.round(x-L),Math.round(yb-r*.6-k),Math.round(L*2+1),M.YEL,9+dl)}}}
export function fern(b,x,yb,H,seed,{dl=0}={}){if(b.skip?.(x,H))return;const R=rng(seed*211+3);for(let h=0;h<H*.72;h++)for(let k=0;k<Math.max(1,H*.05);k++)b.set(x+k,yb-h,TRUNK,(k?4:7)+dl);const cy=yb-H*.72;for(let i=0;i<11;i++){const a=-Math.PI*(.02+.96*i/10);let X=x,Y=cy;const L=H*(.40+R()*.08);for(let k=0;k<L;k++){const u=k/L;X+=Math.cos(a);Y+=Math.sin(a)*.8+u*u*1.5;const w=Math.sin(Math.PI*(u*.8+.2))*H*.05;for(let q=-w;q<=w;q++)b.set(X,Y+q,PALM,(Math.cos(a)<0?9:6)-Math.abs(q)*.8+(q<0?1:-1)+dl)}}}

// 远处小树，4–20 像素。kind: cone 针叶，round 阔叶，palm，flat 伞形，pop 杨，cyp 柏
export function tiny(b,x,yb,H,seed,{dl=0,kind='cone',m=NEEDLE,leaf=1}={}){x=Math.round(x);yb=Math.round(yb);const R=rng(seed*31+5);
  if(kind==='cone'){const W=Math.max(1,H*(.17+R()*.07));for(let h=0;h<H;h++){const t=h/H;let w=W*(1-t);const zig=((h+(seed&1))%3===0)?.9:-.1;w=Math.max(0,Math.round(w+zig*(1-t)));for(let k=-w;k<=w;k++){b.set(x+k,yb-h,m,(k<0?6.4:3.4)+dl+(R()<.2?1:0));const on=(h+(seed&1))%3===0;if(on&&R()<.85)b.sno(x+k,yb-h,4+R()*6,(k<=0?12:9)+dl);else if(R()<.25)b.sno(x+k,yb-h,10+R()*5,(k<=0?10:7)+dl)}}return}
  if(kind==='palm'){for(let h=0;h<H*.8;h++)b.set(x+(h>H*.5&&seed&1?1:0),yb-h,TRUNK,6+dl);const cy=yb-H*.8;for(let i=0;i<7;i++){const a=-Math.PI*i/6;let X=x,Y=cy;for(let k=0;k<H*.34;k++){X+=Math.cos(a);Y+=Math.sin(a)*.7+k/H*2.2;b.set(X,Y,m,(Math.cos(a)<0?8:5)+dl)}}return}
  const [rx,ry,tr]={round:[.36,.36,.24],flat:[.62,.13,.70],pop:[.12,.48,.08],cyp:[.10,.50,.02]}[kind];
  for(let h=0;h<H*(leaf>.1?tr+.1:.9);h++)b.set(x,yb-h,TRUNK,6+dl);if(leaf<=.1){if(kind!=='pop')for(let i=0;i<5;i++){const s=i%2?1:-1,h=H*(.35+.11*i);for(let k=0;k<H*.22;k++)b.set(x+s*k*.7,yb-h-k*.7,TRUNK,5+dl)}else for(let h=H*.2;h<H*.9;h+=2){b.set(x-1,yb-h-1,TRUNK,5+dl);b.set(x+1,yb-h-2,TRUNK,4+dl)}return}
  const cy=yb-H*(kind==='flat'?.86:tr+ry);for(let j=-H*ry;j<=H*ry;j++)for(let i=-H*rx;i<=H*rx;i++){const u=i/(H*rx),v=j/(H*ry);if(u*u+v*v+h2(x+i|0,j|0,seed)*.42>1.1)continue;if(leaf<1&&h2(i|0,j|0,seed+3)>leaf*1.1)continue;b.set(x+i,cy+j,m,6.4-u*2-v*1.8+(R()<.2?1:0)+dl);if(v<-.25)b.sno(x+i,cy+j,5+R()*7,12)}}

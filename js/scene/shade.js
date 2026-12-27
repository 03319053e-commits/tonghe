// 把索引平面 + 光照环境变成颜色。生成预览图和网页端用同一份代码。
import {ALB,M} from './materials.js';
import {hex} from './env.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const pack=c=>(255<<24)|(cl(c[2]|0,0,255)<<16)|(cl(c[1]|0,0,255)<<8)|cl(c[0]|0,0,255);
// 轻微收敛到较少的色阶，保持像素画的整块感
const q=v=>{v=cl(v,0,255);const st=v<72?2:v<140?4:6;return Math.round(v/st)*st};
const alb=Object.fromEntries(Object.entries(ALB).map(([k,v])=>[k,hex(v).map(x=>x/255)]));

// —— 室外层 ——
// layer: {w,h,m,s,y0,depth,ground:[yTop,yBot,amt],top:[yTop,yBot,amt],maxFog}
// 雾色随高度取自同一高度的天空，远处建筑因此"化"进天里
export const YT=52,YHOR=298;
export function skyRow(env,Y,yTop=YT,yHor=YHOR){const t=cl((Y-yTop)/(yHor-yTop),0,1);const a=env.zen,b=env.mid,c=env.hor;const o=t<.55?a.map((v,i)=>v+(b[i]-v)*(t/.55)):b.map((v,i)=>v+(c[i]-v)*((t-.55)/.45));
  if(env.glow){const g=env.glow*Math.pow(t,3);o[0]+=46*g;o[1]+=26*g;o[2]+=6*g}return o}
const BAND=4,XM=128;
// 窗外景物的反照率：随地区和季节整套换；默认沿用共用材质表
let XA=alb;
export function setExterior(p){XA=p?{...alb,...p}:alb}
// 植物的枝叶：树上的雪比地上的先化
const VEG=new Uint8Array(XM);for(const i of[4,5,12,72,73,74,75,76,77,78,79])VEG[i]=1;
// 雾最浓能盖住几成：能见度还有几公里时，远处的巨构总留一道剪影；真正的大雾才几乎全盖住
const cap=(env,l)=>Math.min(.97,(l.maxFog??.94)-.075+.13*cl((3/Math.max(env.vis,.15)-.6)/2.4,0,1));
export function shadeExterior(layer,env,out,opt={}){
  const {w,h,m,s,n,y0}=layer,lit=opt.litFrac??1,sg=opt.sg??15,st=opt.st??15,used=layer.used?.includes(3)?layer.used:[3,...(layer.used||Array.from({length:XM-4},(_,i)=>i+4)),...(layer.used?[]:[1,2])];
  // 先算各材质在无雾时的颜色
  const base=new Float32Array(XM*16*3),kind=new Uint8Array(XM),U=used.filter(i=>XA[i]);
  for(const mt of U){const a=XA[mt];for(let lv=0;lv<16;lv++){const t=lv/15,o=(mt*16+lv)*3;let c;
    if(mt===M.WINL){kind[mt]=1;const on=env.night>.22&&(lv/16)<lit;const warm=lv%5===0?[196,224,214]:lv%3===0?[255,206,132]:[255,184,96];const dk=[env.amb[0]*.36,env.amb[1]*.38,env.amb[2]*.42];c=on?warm.map((v,i)=>v*(.35+.65*env.night)+dk[i]*(1-env.night)*.6):dk}
    else if(mt===M.LAMPX){kind[mt]=1;c=[255,214,150].map((v,i)=>v*env.night+env.amb[i]*.8*(1-env.night))}
    else c=[0,1,2].map(i=>a[i]*(env.amb[i]*(.30+.78*t)+env.key[i]*Math.pow(t,1.7)*.62));
    base[o]=c[0];base[o+1]=c[1];base[o+2]=c[2]}}
  // 夜里保留更多剪影，远处巨构以暗色轮廓浮在亮雾前
  const D=layer.depth*env.haze*(1-.44*env.night),g=layer.ground,tp=layer.top,maxF=cap(env,layer)-.19*env.night;
  const lutA=new Uint32Array(XM*16),lutB=new Uint32Array(XM*16);const STEP=1/13;
  const fill=(lut,f,ft)=>{for(const mt of U)for(let lv=0;lv<16;lv++){const i=mt*16+lv,o=i*3,ff=kind[mt]?ft*.66:ft;lut[i]=pack([q(base[o]+(f[0]-base[o])*ff),q(base[o+1]+(f[1]-base[o+1])*ff),q(base[o+2]+(f[2]-base[o+2])*ff)])}};
  for(let yb=0;yb<h;yb+=BAND){
    const Y=yb+y0+BAND/2;let d=D;
    if(g){const u=cl((Y-g[0])/(g[1]-g[0]),0,1);d+=g[2]*u*u*(3-2*u)*(.5+.5*env.haze)}
    if(tp){const u=cl((tp[1]-Y)/(tp[1]-tp[0]),0,1);d+=tp[2]*u*u*(.4+.6*env.cloud)}
    const F=Math.min(maxF,1-Math.exp(-d)),fl=Math.floor(F/STEP),fr=F/STEP-fl;
    const sky=skyRow(env,Y),f=[0,1,2].map(i=>sky[i]*.68+env.fog[i]*.32);
    fill(lutA,f,fl*STEP);fill(lutB,f,Math.min(1,(fl+1)*STEP));
    for(let y=yb;y<Math.min(h,yb+BAND);y++)for(let x=0,i=y*w;x<w;x++,i++){let mt=m[i],sv=s[i];if(n){const v=n[i];if(v&&(v>>4)<=(VEG[mt]?st:sg)){mt=3;sv=v&15}}out[i]=mt?(fr>B4[(y&3)*4+(x&3)]?lutB:lutA)[mt*16+sv]:0}}
  return out}

// 室外某一高度、某一层深度处的单色阶（给转动天线、车辆等实时小物件用）
export function extRamp(env,layer,Y,mt){const a=XA[mt];let d=layer.depth*env.haze;const g=layer.ground;if(g){const u=cl((Y-g[0])/(g[1]-g[0]),0,1);d+=g[2]*u*u*(3-2*u)*(.5+.5*env.haze)}
  const F=Math.min(cap(env,layer),1-Math.exp(-d)),sky=skyRow(env,Y),f=[0,1,2].map(i=>sky[i]*.68+env.fog[i]*.32),r=new Uint32Array(16);
  for(let lv=0;lv<16;lv++){const t=lv/15;r[lv]=pack([0,1,2].map(i=>{const c=a[i]*(env.amb[i]*(.30+.78*t)+env.key[i]*Math.pow(t,1.7)*.62);return q(c+(f[i]-c)*F)}))}return r}

// 远处一扇窗在这个高度、这时的光线里是什么颜色：[灭, 亮, 冷光, 最亮]。白天的“亮”是玻璃反光
export function winRamp(env,layer,Y){let d=layer.depth*env.haze*(1-.44*env.night);const g=layer.ground,tp=layer.top,n=env.night;if(g){const u=cl((Y-g[0])/(g[1]-g[0]),0,1);d+=g[2]*u*u*(3-2*u)*(.5+.5*env.haze)}if(tp){const u=cl((tp[1]-Y)/(tp[1]-tp[0]),0,1);d+=tp[2]*u*u*(.4+.6*env.cloud)}
  const F=Math.min(cap(env,layer)-.19*n,1-Math.exp(-d)),sky=skyRow(env,Y),f=[0,1,2].map(i=>sky[i]*.68+env.fog[i]*.32),dk=[env.amb[0]*.36,env.amb[1]*.38,env.amb[2]*.42],wm=cl(Math.max((env.haze-.75)/.5,(env.cloud-.3)/.4),0,1),day=[[255,250,232],[255,204,124]]; // 晴天是玻璃反光，阴天雪天是屋里开着灯
  return[[dk,.66],[[255,196,112],.40],[[206,226,214],.44],[[255,236,190],.26]].map(([c,k],j)=>{const q0=j?c.map((v,i)=>v*n+(day[0][i]+(day[1][i]-day[0][i])*wm*(j===2?.55:1))*(1-n)):c,k0=k*n+(1-n)*[.5,.4,.4,.26][j];return'rgb('+[0,1,2].map(i=>q(q0[i]+(f[i]-q0[i])*F*k0)).join()+')'})}

// —— 室内层 ——
// 每像素：材质 m、固有明暗 s、窗光 a、灯光 b
const LV=14,WM=4;
// 一种反照率在某个亮度 t、冷暖比例 wt 下的颜色：暗部偏蓝，亮部偏光源色
function lit(env){const win=env.win,la=[250,206,146],lc=[214,226,200],lampC=[0,1,2].map(i=>la[i]*.55+lc[i]*.45),sh=[.13,.21,.21];
  return(a,t,wt)=>pack([0,1,2].map(i=>{const col=((win[i]/255)*(1-wt)+(lampC[i]/255)*wt)*t+sh[i]*(1-t)*.42;return a[i]*255*Math.pow(t,1.22)*col*1.42+[4,8,9][i]*(1-t)}).map(q))}
export function interiorLUT(env,lampI=1){
  const lut=new Array(64),mk=lit(env);
  for(let mt=20;mt<64;mt++){const a=alb[mt];if(!a)continue;const row=new Uint32Array((LV+1)*(WM+1));
    if(mt<50){for(let w=0;w<=WM;w++)for(let v=0;v<=LV;v++)row[w*(LV+1)+v]=mk(a,v/LV,w/WM)}else{const o=mt===M.E_WARM?.07+.93*Math.min(1,lampI):1;for(let v=0;v<=LV;v++){const t=v/LV,c=pack([0,1,2].map(i=>(a[i]*255*(.12+.88*t)+(t>.8?(t-.8)*160:0))*o).map(q));for(let w=0;w<=WM;w++)row[w*(LV+1)+v]=c}}
    lut[mt]=row}
  return lut}
// 大面积粗糙表面抖动多一点，表盘、纸张、铭牌少抖动
const DA=new Float32Array(64).fill(.16);DA[20]=.42;DA[21]=.34;DA[24]=.6;DA[25]=.3;DA[22]=.26;
export function interiorCtx(env,lampI=1){ // 供逐像素与单点取色共用
  const WI=env.wi*1.08,LI=lampI*(.50+.62*env.lampOn),AMB=.055+.06*env.wi+.07*(1-Math.min(1,lampI)); // 关了灯，眼睛适应以后多看见一点
  const tp=new Float32Array(256),wm=new Float32Array(256),sh=new Float32Array(16);
  for(let a=0;a<16;a++)for(let b=0;b<16;b++){const lw=a/15*WI,ll=b/15*LI,t=lw+ll+AMB;tp[a<<4|b]=Math.pow(t,.80)*LV*.92;wm[a<<4|b]=(ll+AMB*.35)/t*WM}
  for(let i=0;i<16;i++)sh[i]=.22+i/15*1.02;
  return{lut:interiorLUT(env,lampI),tp,wm,sh,WI,LI,AMB}}
export function pick(c,mt,s,a,b,bb=.5){ // 单点颜色
  if(mt>=50)return c.lut[mt][Math.min(LV,Math.round(s/15*LV))];
  const k=(a|0)<<4|(b|0);let vi=Math.floor(c.sh[cl(s|0,0,15)]*c.tp[k]+(bb-.5)*DA[mt]+.5);vi=vi<0?0:vi>LV?LV:vi;let wi=Math.floor(c.wm[k]+(bb-.5)*DA[mt]*1.6+.5);wi=wi<0?0:wi>WM?WM:wi;return c.lut[mt][wi*(LV+1)+vi]}
export function shadeInterior(L,env,out,lampI=1,ctx=null){
  const {w,h,m,s,a,b}=L,c=ctx||interiorCtx(env,lampI),{lut,tp,wm,sh}=c;
  for(let y=0,i=0;y<h;y++){const r=(y&3)*4;for(let x=0;x<w;x++,i++){const mt=m[i];if(!mt){out[i]=0;continue}
    if(mt>=50){out[i]=lut[mt][Math.min(LV,Math.round(s[i]/15*LV))];continue}
    const bb=(B4[r+(x&3)]-.5)*DA[mt],k=a[i]<<4|b[i];
    let vi=Math.floor(sh[s[i]]*tp[k]+bb+.5);vi=vi<0?0:vi>LV?LV:vi;
    let wi=Math.floor(wm[k]+bb*1.6+.5);wi=wi<0?0:wi>WM?WM:wi;
    out[i]=lut[mt][wi*(LV+1)+vi]}}
  return out}

// 人物：颜色是画好的平涂，只按屋里此刻的光整体调一遍。灯在头顶，所以头亮、脚暗，分六级抖开。每人用自己的颜色表
const DIM=6;
export function shadeSprite(L,env,out,c){const {m,w:W}=L,P=L.rgb??=L.pal.map(v=>hex(v).map(x=>x/255)),mk=lit(env),k=6<<4|9,t0=c.tp[k]/LV,w=cl(c.wm[k]/WM,0,1),n=P.length+1,pal=new Uint32Array(n*DIM);
  for(let q=0;q<DIM;q++){const t=cl(t0*(.64+.40*q/(DIM-1)),0,1);P.forEach((p,i)=>pal[q*n+i+1]=mk(p,t,w))}out.fill(0);
  // 头顶和肩上一道细细的轮廓光：白天是身后的窗，夜里是头上的灯
  const nt=env.night,rc=[0,1,2].map(i=>env.win[i]*(1-nt)+[226,184,120][i]*nt),rk=.20*(1-nt)+.17*nt*env.lampOn*Math.min(1,t0*2.4),rim=new Uint32Array(n);P.forEach((p,i)=>{const c=pal[(DIM-1)*n+i+1],l=p[0]*.3+p[1]*.5+p[2]*.2,k=l<.13?0:rk*(1+l);rim[i+1]=pack([0,8,16].map((h,j)=>q((c>>h&255)+(rc[j]-(c>>h&255))*k)))});
  const cat=L.name==='f_cat',span=L.name==='f_eino'?46:82;for(const f in L.fr){const [a,b,fw,fh,,oy]=L.fr[f];if(f.startsWith('pic'))continue;for(let y=0;y<fh;y++){const v=(cat?.72:cl((oy-y)/span,0,1))*(DIM-1),r=(y&3)*4;for(let x=0;x<fw;x++){const i=(b+y)*W+a+x,s=m[i];if(!s)continue;if(y&&(y<2||!m[i-2*W])&&m[i-W]){out[i]=rim[s];continue}const e=Math.floor(v),q=Math.min(DIM-1,e+(v-e>B4[r+(x&3)]?1:0));out[i]=pal[q*n+s]}}}return out}

// —— 天空（逐行渐变 + 抖动）——
export function shadeSky(w,h,y0,env,out){
  const N=18;const cols=[];for(let i=0;i<=N;i++)cols.push(pack(skyRow(env,YT+(YHOR-YT)*i/N).map(q)));
  for(let y=0;y<h;y++){const Y=y+y0;const t=cl((Y-YT)/(YHOR-YT),0,1)*N,fl=Math.floor(t),fr=t-fl;for(let x=0;x<w;x++)out[y*w+x]=(fr>B4[(y&3)*4+(x&3)])?cols[Math.min(N,fl+1)]:cols[fl]}
  return out}
export {pack,B4,q};

// 仪器面板的外框：停在哪边、多宽多高、字多大。都能拖、能调，选择记在本机
import {$,h,U,PU,setPU,Px} from './dom.js';
import {store} from '../data/api.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),R=Math.round;
const S={size:{},font:null,...store.get('frame',{})};
const save=()=>store.set('frame',{size:S.size,font:S.font});
const DPR=()=>window.devicePixelRatio||1;
// 四种版式：dock 宽屏停在一侧；mid 居中；sheet 手机贴底；flat 横放的手机，上下占满
export const mode=()=>innerHeight<=480?'flat':innerWidth<=700?'sheet':innerWidth>=1000&&innerHeight>=560?'dock':'mid';
const MINW=300,MINH=230;
let cur={m:'dock',w:0},onsize=()=>{};

// —— 字号 ——
// 一格占几个物理像素必须是整数，点阵字才清楚。正文高 12 格，每行至少留 165 格宽
const range=w=>{const d=DPR(),a=Math.max(1,Math.floor(1.3*d+.01));return[a,Math.max(a,Math.min(Math.floor(w*d/165),Math.ceil(4.5*d)))]};
const auto=w=>{const d=DPR();return innerWidth>700&&innerHeight>480?R(2*d):Math.floor(Math.min(w*d/210,1.92*d))};
const level=w=>{const [a,b]=range(w);return cl(S.font?R(S.font*DPR()):auto(w),a,b)};
function applyFont(w){const d=DPR(),v=level(w)/d,ch=v!==PU;if(ch)setPU(v);
  // 标题栏的按钮不必跟着放到最大，放得下五个按钮和标题就行
  const P=$('#panel'),n=w/v;P.dataset.n=n<206?'xs':n<262?'s':'';P.style.setProperty('--hu',Math.max(U,Math.min(v,Math.floor(w/292*d)/d))+'px');return ch}
export const fontState=()=>{const [a,b]=range(cur.w),k=level(cur.w);return{small:k<=a,big:k>=b,px:R(12*PU)}};
export function font(step){const d=DPR(),[a,b]=range(cur.w),k=cl(level(cur.w)+step,a,b);if(k===level(cur.w))return;S.font=k/d;save();
  const B=$('#body'),y=B.scrollTop/Math.max(1,B.scrollHeight);applyFont(cur.w);Px.refit();B.dispatchEvent(new Event('refit'));B.scrollTop=y*B.scrollHeight;mark()}
export function reset(){S.size={};S.font=null;save();layout();Px.refit();$('#body').dispatchEvent(new Event('refit'));mark();onsize()}

// —— 位置与大小 ——
// 返回停靠时占去的宽度（含边距），供镜头让位；其他版式返回 0
export function layout(){const m=mode(),P=$('#panel'),W=innerWidth,top=$('#stage').offsetTop,H=innerHeight,g=R((m==='flat'?8:12)*U),v=R((m==='flat'?4:14)*U),s=S.size[m]||{},st=P.style;
  P.dataset.m=m;const av=H-top-2*v;
  if(m==='sheet'){const gap=cl(s.gap?R(s.gap*H):R(96*U),R(14*U),R(H*.62));cur={m,w:W,gap};st.setProperty('--gap',gap+'px')}
  else{const mw=W-2*g,w=R(cl(s.w||(m==='dock'?Math.min(960,W*.56):m==='mid'?860:840),Math.min(MINW,mw),mw));let t=v,b=v;
    if(m!=='flat'){const d=Math.max(0,av-960)/2;t=s.t??R(v+d);b=s.b??R(v+d);t=cl(t,v,H-top-v-MINH);b=cl(b,v,H-top-t-Math.min(MINH,av))}
    cur={m,w,t,b,g,v,top};st.setProperty('--pw',w+'px');st.setProperty('--pt',top+t+'px');st.setProperty('--pb',b+'px')}
  applyFont(cur.w);return m==='dock'?cur.w+g:0}
const put=(k,v)=>{(S.size[cur.m]??={})[k]=v};

export const docked=()=>cur.m==='dock'?cur.w+cur.g:0;

// —— 拖边框 ——
function resize(e0,x,y,s0,e){const m=cur.m,W=innerWidth,H=innerHeight,mid=m==='mid'||m==='flat',{g,v,top}=cur;
  if(e.includes('l'))put('w',cl(s0.w-x*(mid?2:1),MINW,W-2*g));if(e.includes('r'))put('w',cl(s0.w+x*(mid?2:1),MINW,W-2*g));
  if(e.includes('t'))put('t',cl(s0.t+y,v,H-top-s0.b-MINH));if(e.includes('b'))put('b',cl(s0.b-y,v,H-top-s0.t-MINH))}
let rf=0;const later=()=>{if(!rf)rf=requestAnimationFrame(()=>{rf=0;const u=PU;layout();if(u!==PU){Px.refit();$('#body').dispatchEvent(new Event('refit'))}onsize();mark()})};
let mark=()=>{};
export function initFrame(o){onsize=o.onsize;mark=o.onfont||mark;const P=$('#panel');
  const N={l:'面板宽度',r:'面板宽度',t:'面板高度',b:'面板高度'};
  for(const e of['l','r','t','b','tl','tr','bl','br']){const z=h('i.rz',{'data-e':e,title:'拖动改大小，双击恢复'});
    if(N[e]){z.tabIndex=e==='t'?-1:0;z.setAttribute('role','separator');z.setAttribute('aria-orientation',e==='l'||e==='r'?'vertical':'horizontal');z.setAttribute('aria-label',N[e]);
      z.addEventListener('keydown',k=>{const d={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[k.key];if(!d)return;k.preventDefault();k.stopPropagation();resize(k,...d,{...cur},e);save();later()})}
    let d=null;z.addEventListener('pointerdown',k=>{if(k.button)return;d={x:k.clientX,y:k.clientY,s:{...cur},m:0};z.setPointerCapture(k.pointerId);document.body.classList.add('sizing');k.preventDefault()});
    z.addEventListener('pointermove',k=>{if(!d)return;const x=k.clientX-d.x,y=k.clientY-d.y;d.m=Math.max(d.m,Math.hypot(x,y));if(d.m<3)return;resize(k,x,y,d.s,e);later()});
    const up=()=>{if(!d)return;const mv=d.m;d=null;document.body.classList.remove('sizing');if(mv>=3)save()};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
    z.addEventListener('dblclick',()=>{delete S.size[cur.m];save();later()});P.append(z)}
  // 手机：按住标题栏上下拖，改露出窗景的高度；拖到底就收起
  const Hd=$('#phead');let q=null;Hd.addEventListener('pointerdown',k=>{if(cur.m!=='sheet'||k.button||k.target.closest('button'))return;q={y:k.clientY,g:cur.gap,m:0,v:cur.gap};Hd.setPointerCapture(k.pointerId);document.body.classList.add('sizing')});
  Hd.addEventListener('pointermove',k=>{if(!q)return;const y=k.clientY-q.y;q.m=Math.max(q.m,Math.abs(y));if(q.m<3)return;q.v=cl(q.g+y,R(14*U),innerHeight-R(60*U));P.style.setProperty('--gap',q.v+'px')});
  const up=()=>{if(!q)return;const t=q;q=null;document.body.classList.remove('sizing');if(t.m<3)return;if(t.v>innerHeight*.72){layout();o.onclose();return}put('gap',cl(t.v/innerHeight,.02,.62));save();layout()};Hd.addEventListener('pointerup',up);Hd.addEventListener('pointercancel',up)}

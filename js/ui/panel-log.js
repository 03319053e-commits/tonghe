// 面板：值班记录。面板里是纸，屏保里是一块暗屏，内容是同一份
import {h,put,add,btn} from './dom.js';
import {BY} from '../crew/cast.js';
import {Log} from '../crew/log.js';
import {hm} from '../data/words.js';
import {here} from '../crew/era.js';
const KIND={all:()=>true,say:e=>e.k==='say',wx:e=>'wx go on warn cat duty obs'.includes(e.k),dream:e=>e.k==='dream'||e.k==='door'||e.k==='dsay'};
// 一页一页往下排：日子和地方变了起一行题头，同一分钟的只写一次钟点
export function sheet(el,{kind='all',max=240}={}){let off=null,f=kind,stuck=true;const near=()=>el.scrollHeight-el.scrollTop-el.clientHeight<40;
  const draw=()=>{stuck=near()||!el.childElementCount;const L=Log.A.filter(KIND[f]).slice(-max),R=[];let D='',T='',dm='';for(const e of L){const d=here(e.t,e.o||0).text+'　'+(e.p||''),t=hm(e.t,e.o||0);if(d!==D){D=d;T='';dm='';R.push(h('div.dt',d))}const tc=h('span.tm',t===T?'':t);T=t;
      if(e.k==='dream'||e.k==='door'){dm=e.s;R.push(h('div.ln.dr',tc,h('span',(e.k==='door'?'门 · ':'梦 · ')+e.s)));continue}
      const say=e.k==='say'||e.k==='dsay';R.push(h('div.ln'+(e.k==='dsay'?'.dr':'')+(e.k==='warn'?'.wa':'')+(say?'':'.nt'),tc,h('span',say&&BY[e.w]?h('b',{style:'--c:'+BY[e.w].c},BY[e.w].call):null,e.r?h('i.rm',e.r):null,e.s)))}
    if(!R.length)R.push(h('div.nt',f==='dream'?'还没有记过梦。':'还没有记什么。天气每到整点和半点抄一次，人说的话随说随记。'));put(el,...R);if(stuck)el.scrollTop=el.scrollHeight};
  off=Log.on(draw);draw();return{draw,kind(k){f=k;el.replaceChildren();draw()},end(){el.scrollTop=el.scrollHeight},stop(){off?.()}}}
export const logPanel={id:'log',title:'值班记录',build(app,ui){const el=h('div');el.style.display='contents';const seg=h('div.seg'),pg=h('div.paper.duty',{role:'log','aria-live':'off',tabIndex:0});let k='all',sure=0;const S=sheet(pg);
  const tabs=()=>put(seg,...[['all','全部'],['say','说过的话'],['wx','天气和杂事'],['dream','梦里的']].map(([v,n])=>btn(n,()=>{k=v;S.kind(v);S.end();tabs()},{cls:'dk',pressed:k===v,data:'k'+v})));
  const wipe=btn('换一本新的',()=>{if(!sure){sure=1;wipe.lastChild.textContent='再点一次，旧的就不留了';setTimeout(()=>{sure=0;wipe.lastChild.textContent='换一本新的'},4000);return}sure=0;Log.clear();wipe.lastChild.textContent='换一本新的'},{cls:'dk'});
  tabs();add(el,seg,pg,h('div.row',wipe),h('div.note.s','每到整点和半点抄一次天气，人说的话随说随记。沈砚翻过这本子，说整点以后总有一两分钟谁也没写字；薇拉说写了，用的是另一种颜色的笔。只存在这台设备上，留最近两百多条。屏保里动一下鼠标或者点一下屏幕，也能翻开它。'));requestAnimationFrame(()=>S.end());return{el,update(){},close(){S.stop()}}}};

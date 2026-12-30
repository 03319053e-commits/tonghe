// 站里的人说话：先挑一类话，再按当时的地点、天气、钟点、节令挑一段，一句一句排队。画面由 window.js 管
// 话分几类：p 本地掌故  a 机构与年代  b 拌嘴  n 站里这一头的新闻  v 窗外的景  w 天气、钟点、节令、曲子  d 平常。数字是说到它的机会
const MIX={p:36,a:13,b:17,n:10,v:9,w:14,d:10};
import {TALKS,PLACES,OPEN,MOVE,SOLO} from './lines.js';
import {store} from '../data/api.js';
// 每人说话有多快（字/秒）：话痨最快，寡言的一个字一个字往外掉
const RATE={lu:20,vera:14,shen:13,lin:12,qin:8,eino:6,cat:12,qy:9,vy:10};
const cl=(v,a,b)=>v<a?a:v>b?b:v,NOHEAD='，。：；、）！？”…》';
export class Crew{
  // ctx() 给出当时的实况；blip(人) 发出说话声
  constructor(S,ctx,blip){this.S=S;this.ctx=ctx;this.blip=blip;this.on=store.get('chat',true);this.q=[];this.cur=null;this.gap=9;this.said=store.get('said',[]);this.log=[];this.solo={};this.fast=matchMedia('(prefers-reduced-motion:reduce)').matches;this.onlog=null;
    this.deck={d:TALKS.filter(t=>t.any),w:TALKS.filter(t=>!t.any),v:PLACES,p:[],a:[],b:[],n:[]};this.lg=this.lk='';this.local=0}
  // 各地掌故和机构里的事另外成册，场景画好以后才送来
  load(d){Object.assign(this.deck,d)}
  set(v){this.on=v;this.pend=null;store.set('chat',v);if(!v)this.stop()}
  stop(){this.q=[];this.cur=null;this.wait=null;this.free()}
  free(){const S=this.S;for(const o of S.ops||[]){if(o.talk)o.lis=.8;o.talk=0}if(S.pt)S.pt.talk=0;if(S.wk)S.wk.talk=0}
  fill(s,c){return s.replace(/\{(\w+)\}/g,(m,k)=>({T:()=>String(Math.round(c.T)).replace('-','零下'),F:()=>String(Math.round(c.F)).replace('-','零下'),vis:()=>c.vis<1?Math.round(c.vis*100)*10+'米':(c.vis<10?c.vis.toFixed(1):Math.round(c.vis))+'公里',sd:()=>Math.round(c.sd),pm:()=>Math.round(c.pm),kp:()=>c.kp.toFixed(1),dp:()=>Math.abs(c.dp).toFixed(1),p:()=>Math.round(c.p),cloud:()=>Math.round(c.cloud),clear:()=>100-Math.round(c.cloud),wind:()=>c.wind.toFixed(1),to:()=>c.to,from:()=>c.from,place:()=>c.place,hm:()=>c.hm,wx:()=>c.wx,term:()=>c.term,bpm:()=>c.bpm,n:()=>c.n,jiu:()=>c.jiu,left50:()=>2050-c.y}[k]?.()??m))}
  start(t,c=this.ctx()){this.free();this.cur=null;this.q=t.t.map(([w,s])=>({w,s:this.fill(s,c),k:t}));this.who=[...new Set(t.t.map(x=>x[0]))];
    // 实习生要是不在画面里，先走过来再说
    const S=this.S,w=S.wk;this.wait=null;if(this.who.includes('lu')&&this.here('lu')&&w&&S.person('lu')){const o=this.who.find(i=>i!=='lu'&&this.seen(i)),p=S.person('lu');if(p.x<14||p.x>S.V-14||(o&&Math.abs(S.person(o).x-p.x)>S.V*.6)){const a=o?S.person(o).x:S.V/2;S.walkTo(cl(a+(a<S.V/2?1:-1)*(54+Math.random()*30),24,S.V-24));this.wait=5}else S.walkStop()}
    this.gap=.3}
  // 轮班以后不是人人都在屋里。不在的人醒着，就从内线的喇叭里插话；睡着的、洗澡的不行
  here(w){return w==='cat'||!this.S.folk?.off?.[w]}
  can(t){let n=0;for(const [w]of t.t){if(this.here(w)){if(w!=='cat')n++}else if(!this.wire?.(w))return false}return n>0}
  seen(id){const p=this.S.person(id);return!!p&&p.x>-8&&p.x<this.S.V+8}
  remember(id){this.said=[id,...this.said.filter(x=>x!==id)].slice(0,420);store.set('said',this.said)}
  pick(){const c=this.ctx();if(!c)return null;const S=this.said,old=new Set(S),G={},hot=[];
    for(const g in this.deck){const A=this.deck[g].filter(t=>!old.has(t.id)&&this.can(t)&&t.when(c));if(A.length)G[g]=A;for(const t of A)if(t.w>=20)hot.push(t)}
    // 这个地方的掌故说完一遍，隔得够久了可以再说
    if(!G.p){const A=this.deck.p.filter(t=>S.indexOf(t.id)>80&&this.can(t)&&t.when(c));if(A.length)G.p=A}
    if(!Object.keys(G).length){const A=Object.values(this.deck).flat().filter(t=>S.indexOf(t.id)>40&&this.can(t)&&t.when(c));if(A.length)G.d=A}
    const K=Object.keys(G);if(!K.length)return null;
    const roll=(L,w)=>{const q=L.map(w);let r=Math.random()*q.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++)if((r-=q[i])<0)return L[i];return L[0]};
    // 过节、交节气这样只有一天的话，先说
    let A=null;if(hot.length&&Math.random()<.6)A=hot;else{let g='p';if(this.local>0&&G.p)this.local--;else{this.local=0;g=roll(K,k=>MIX[k]*(k===this.lg?.35:1))}this.lg=g;A=G[g]}
    // 说话的人在画面里的优先；掌故换着门类说
    const t=roll(A,t=>{const w=[...new Set(t.t.map(x=>x[0]))],n=w.filter(i=>i==='lu'&&this.here(i)||this.seen(i)).length;return t.w*(n===w.length?2.4:n?1:.12)*(w.every(i=>this.here(i))?1:.62)*(t.k&&t.k===this.lk?.35:1)});if(t.k)this.lk=t.k;return t}
  event(kind){if(!this.on)return;if(!this.ctx()){this.pend=kind;return} // 资料还没到，先不开口
    this.pend=null;const L=(kind==='open'?OPEN:MOVE).filter(t=>this.can(t));let t=L[Math.random()*L.length|0];if(kind==='open'&&!store.get('met81')){if(this.can(OPEN[0]))t=OPEN[0];store.set('met81',1)}if(!t){this.gap=2.5;return}this.start(t);this.gap=kind==='open'?1.2:.8;this.local=kind==='open'?1:2} // 刚到一个地方，先聊聊它
  // 开饭了：by 是谁喂的，n 是今天第几顿。正说着话就不插嘴
  feed(L,by,n){if(!this.on||this.busy()||!this.ctx())return;const c={...this.ctx(),by,n},A=L.filter(t=>t.when(c)&&this.can(t)&&!this.said.includes(t.id));if(!A.length){this.said=this.said.filter(i=>!i.startsWith('fd-'));return}this.start(A[Math.random()*A.length|0],c);this.gap=1.1}
  // 点到某个人
  poke(id){const c=this.ctx()||{};const A=SOLO[id];if(!A)return null;const P=this.solo[id]??=[];let L=A.map((x,i)=>[...x,i]).filter(([w,,i])=>(!w||w(c))&&!P.includes(i));if(!L.length){P.length=0;L=A.map((x,i)=>[...x,i]).filter(([w])=>!w||w(c))}const S1=L.filter(x=>x[0]),X=S1.length&&Math.random()<.55?S1:L,x=X[Math.random()*X.length|0];P.push(x[2]);if(P.length>8)P.shift();return this.fill(x[1],c)}
  // 马上说几句（谁:说什么），打断正在说的
  now(A){this.free();this.cur=null;this.wait=null;this.q=A.map(s=>{const i=s.indexOf(':');return{w:s.slice(0,i),s:s.slice(i+1)}});this.who=[...new Set(this.q.map(x=>x.w))];this.gap=.05;if(this.who.includes('lu'))this.S.walkStop()}
  tap(id){const s=this.poke(id);if(!s)return;this.free();this.q=[{w:id,s}];this.who=[id];this.cur=null;this.wait=null;this.gap=.05;if(id==='lu')this.S.walkStop()}
  busy(){return!!(this.cur||this.q.length)}
  // 说话的人把椅子转过来，朝着对方；在场的也转过来听。带感叹号的话笑着说
  face(id){const S=this.S,o=this.who.find(i=>i!==id&&i!=='cat')||null,a=S.person(id),side=(p,q)=>p&&q?(q.x<p.x?-1:1):0,mood=this.cur?.s.includes('！')?1:0;for(const p of S.ops)p.talk=0;S.pt.talk=0;S.wk.talk=0;
    const w=S.ops.find(p=>p.id===id)||(id==='eino'?S.pt:id==='lu'?S.wk:null);if(w){w.talk=1;w.mood=mood;w.face=side(a,o&&S.person(o))}if(id==='lu')S.walkStop();if(w===S.wk&&w.face)w.dir=w.face;if(w===S.pt&&w.face)w.dir=w.face;
    for(const p of S.ops)if(p.id!==id&&this.who.includes(p.id)){p.lis=2.5;p.face=side(S.person(p.id),a)}}
  update(dt,ok){this.ok=ok;if(!ok){if(this.cur||this.q.length)this.stop();return}
    if(this.pend&&!this.busy())this.event(this.pend);
    if(this.wait!=null){this.wait-=dt;if(this.S.wk.st!=='walk'||this.wait<0)this.wait=null;else return}
    const c=this.cur;if(c){for(const p of this.S.ops)if(p.id!==c.w&&this.who.includes(p.id))p.lis=Math.max(p.lis,.5);if(c.n<c.len){const a=Math.floor(c.n);c.n=this.fast?c.len:Math.min(c.len,c.n+dt*(RATE[c.w]||14)*(this.pace||1));if(Math.floor(c.n)>a&&Math.floor(c.n)%2===1&&!NOHEAD.includes(c.s[Math.floor(c.n)-1]))this.blip(c.w,c.s.join(''),Math.floor(c.n))}else{c.hold-=dt;const S=this.S,op=S.ops.find(p=>p.id===c.w);if(op)op.talk=2;if(c.w==='eino')S.pt.talk=2;if(c.w==='lu')S.wk.talk=2;if(c.hold<0){this.cur=null;this.gap=this.q.length?(c.cut?.05:c.w==='eino'||this.q[0].w==='eino'?.5:.24):this.quick?2.2+Math.random()*1.6:this.local>0?8+Math.random()*6:18+Math.random()*20;if(!this.q.length){this.free();this.who=[]}}}return}
    this.gap-=dt;if(this.gap>0)return;
    if(this.q.length){const l=this.q.shift(),n=[...l.s].length,cut=l.s.endsWith('——');
      // 边打字边能读，长的打完再留一会儿
      this.cur={...l,n:0,len:n,cut,hold:cut?.12:.9+Math.min(n,46)*.075+Math.max(0,n-46)*.05};this.cur.s=[...l.s];if(l.k)this.remember(l.k.id);this.face(l.w);if(l.w==='cat'){const k=this.S.kitty;if(/喵|咪/.test(l.s)&&k.st==='sleep'&&k.go==null){k.st='up';k.t=8}}this.log.push({w:l.w,s:l.s,t:Date.now()});if(this.log.length>40)this.log.shift();this.rec?.(l.w,l.s);this.onlog?.();return}
    if(this.on){const t=this.pick();if(t)this.start(t);else this.gap=20}}
}

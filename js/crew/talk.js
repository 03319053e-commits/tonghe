// 站里的人说话：按当时的天气、钟点、节令挑话题，一句一句排队，画成气泡
import {BY} from './cast.js';
import {TALKS,OPEN,MOVE,SOLO} from './lines.js';
import {store} from '../data/api.js';
import {text} from '../scene/devices.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,LH=15,NOHEAD='，。：；、）！？”…》';
const wrap=(g,s,max)=>{g.font='12px FP12,FP12X,monospace';const L=[''];for(const ch of s){const k=L.length-1;if(L[k]&&Math.round(g.measureText(L[k]+ch).width)>max&&!NOHEAD.includes(ch))L.push(ch);else L[k]+=ch}return L};
export class Crew{
  // ctx() 给出当时的实况；blip(人) 发出说话声
  constructor(S,ctx,blip){this.S=S;this.ctx=ctx;this.blip=blip;this.on=store.get('chat',true);this.q=[];this.cur=null;this.gap=9;this.said=store.get('said',[]);this.log=[];this.solo={};this.view=null;this.fast=matchMedia('(prefers-reduced-motion:reduce)').matches;this.onlog=null}
  set(v){this.on=v;this.pend=null;store.set('chat',v);if(!v)this.stop()}
  stop(){this.q=[];this.cur=null;this.wait=null;this.free()}
  free(){const S=this.S;for(const o of S.ops||[]){if(o.talk)o.lis=.8;o.talk=0}if(S.pt)S.pt.talk=0;if(S.wk)S.wk.talk=0}
  fill(s,c){return s.replace(/\{(\w+)\}/g,(m,k)=>({T:()=>String(Math.round(c.T)).replace('-','零下'),F:()=>String(Math.round(c.F)).replace('-','零下'),vis:()=>c.vis<1?Math.round(c.vis*100)*10+'米':(c.vis<10?c.vis.toFixed(1):Math.round(c.vis))+'公里',sd:()=>Math.round(c.sd),pm:()=>Math.round(c.pm),kp:()=>c.kp.toFixed(1),dp:()=>Math.abs(c.dp).toFixed(1),p:()=>Math.round(c.p),cloud:()=>Math.round(c.cloud),clear:()=>100-Math.round(c.cloud),wind:()=>c.wind.toFixed(1),to:()=>c.to,from:()=>c.from,place:()=>c.place,hm:()=>c.hm,wx:()=>c.wx,term:()=>c.term,bpm:()=>c.bpm}[k]?.()??m))}
  start(t,c=this.ctx()){this.free();this.cur=null;this.q=t.t.map(([w,s])=>({w,s:this.fill(s,c),k:t}));this.who=[...new Set(t.t.map(x=>x[0]))];
    // 实习生要是不在画面里，先走过来再说
    const S=this.S,w=S.wk;this.wait=null;if(this.who.includes('lu')&&w){const o=this.who.find(i=>i!=='lu'&&this.seen(i)),p=S.person('lu');if(p.x<14||p.x>S.V-14||(o&&Math.abs(S.person(o).x-p.x)>S.V*.6)){const a=o?S.person(o).x:S.V/2;S.walkTo(cl(a+(a<S.V/2?1:-1)*(54+Math.random()*30),24,S.V-24));this.wait=5}else S.walkStop()}
    this.gap=.3}
  seen(id){const p=this.S.person(id);return!!p&&p.x>-8&&p.x<this.S.V+8}
  remember(id){this.said=[id,...this.said.filter(x=>x!==id)].slice(0,60);store.set('said',this.said)}
  pick(){const c=this.ctx();if(!c)return null;const L=TALKS.filter(t=>!this.said.includes(t.id)&&t.when(c));if(!L.length){this.said=this.said.slice(0,20);return null}
    const sc=L.map(t=>{const w=[...new Set(t.t.map(x=>x[0]))],n=w.filter(i=>i==='lu'||this.seen(i)).length;return t.w*(t.any?1:1.5)*(n===w.length?2.4:n?1:.12)});let r=Math.random()*sc.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++)if((r-=sc[i])<0)return L[i];return L[0]}
  event(kind){if(!this.on)return;if(!this.ctx()){this.pend=kind;return} // 资料还没到，先不开口
    this.pend=null;const L=kind==='open'?OPEN:MOVE;let t=L[Math.random()*L.length|0];if(kind==='open'&&!store.get('met')){t=OPEN[0];store.set('met',1)}this.start(t);this.gap=kind==='open'?1.2:.8}
  // 点到某个人
  poke(id){const c=this.ctx()||{};const A=SOLO[id];if(!A)return null;const P=this.solo[id]??=[];let L=A.map((x,i)=>[...x,i]).filter(([w,,i])=>(!w||w(c))&&!P.includes(i));if(!L.length){P.length=0;L=A.map((x,i)=>[...x,i]).filter(([w])=>!w||w(c))}const S1=L.filter(x=>x[0]),X=S1.length&&Math.random()<.55?S1:L,x=X[Math.random()*X.length|0];P.push(x[2]);if(P.length>8)P.shift();return this.fill(x[1],c)}
  tap(id){const s=this.poke(id);if(!s)return;this.free();this.q=[{w:id,s}];this.who=[id];this.cur=null;this.wait=null;this.gap=.05;if(id==='lu')this.S.walkStop()}
  busy(){return!!(this.cur||this.q.length)}
  // 说话的人把椅子转过来，朝着对方；在场的也转过来听。带感叹号的话笑着说
  face(id){const S=this.S,o=this.who.find(i=>i!==id&&i!=='cat')||null,a=S.person(id),side=(p,q)=>p&&q?(q.x<p.x?-1:1):0,mood=this.cur?.s.includes('！')?1:0;for(const p of S.ops)p.talk=0;S.pt.talk=0;S.wk.talk=0;
    const w=S.ops.find(p=>p.id===id)||(id==='eino'?S.pt:id==='lu'?S.wk:null);if(w){w.talk=1;w.mood=mood;w.face=side(a,o&&S.person(o))}if(id==='lu')S.walkStop();if(w===S.wk&&w.face)w.dir=w.face;if(w===S.pt&&w.face)w.dir=w.face;
    for(const p of S.ops)if(p.id!==id&&this.who.includes(p.id)){p.lis=2.5;p.face=side(S.person(p.id),a)}}
  update(dt,ok){this.ok=ok;if(!ok){if(this.cur||this.q.length)this.stop();return}
    if(this.pend&&!this.busy())this.event(this.pend);
    if(this.wait!=null){this.wait-=dt;if(this.S.wk.st!=='walk'||this.wait<0)this.wait=null;else return}
    const c=this.cur;if(c){for(const p of this.S.ops)if(p.id!==c.w&&this.who.includes(p.id))p.lis=Math.max(p.lis,.5);if(c.n<c.len){const a=Math.floor(c.n);c.n=this.fast?c.len:Math.min(c.len,c.n+dt*21);if(Math.floor(c.n)>a&&Math.floor(c.n)%2===1&&!NOHEAD.includes(c.s[Math.floor(c.n)-1]))this.blip(c.w,c.s.join(''),Math.floor(c.n))}else{c.hold-=dt;const S=this.S,op=S.ops.find(p=>p.id===c.w);if(op)op.talk=2;if(c.w==='eino')S.pt.talk=2;if(c.w==='lu')S.wk.talk=2;if(c.hold<0){this.cur=null;this.gap=this.q.length?.22:26+Math.random()*26;if(!this.q.length){this.free();this.who=[]}}}return}
    this.gap-=dt;if(this.gap>0)return;
    if(this.q.length){const l=this.q.shift();const g=this.S.ctx;const V=this.view?this.view[1]-this.view[0]:this.S.V;const L=wrap(g,l.s,Math.min(V-34,172));this.cur={...l,L,n:0,len:[...l.s].length,hold:.9+[...l.s].length*.075};this.cur.s=[...l.s];if(l.k)this.remember(l.k.id);this.face(l.w);if(l.w==='cat'){const k=this.S.kitty;if(/喵|咪/.test(l.s)){k.st='up';k.t=8}}this.log.push({w:l.w,s:l.s,t:Date.now()});if(this.log.length>40)this.log.shift();this.onlog?.();return}
    if(this.on){const t=this.pick();if(t)this.start(t);else this.gap=20}}
  draw(g){const c=this.cur;if(!c)return;const S=this.S,a=S.person(c.w),P=BY[c.w];if(!a)return;S.home();const [L,R]=this.view||[0,S.V];g.font='12px FP12,FP12X,monospace';const nm=P.call,W=Math.max(...c.L.map(s=>Math.round(g.measureText(s).width)));g.font='10px FP10,FP12,FP12X,monospace';const nw=Math.round(g.measureText(nm).width)+8,w=Math.max(W+13,nw+14),h=c.L.length*LH+8;
    const off=a.x<L+4?-1:a.x>R-4?1:0;let x=off<0?L+9:off>0?R-w-9:S.rq(cl(a.x-w*.42,L+5,R-w-5)),y=Math.round(off?S.H*.5-h/2:a.y-h-8);y=Math.max(y,14);
    const F=(c2,X,Y,A,B)=>{g.fillStyle=c2;g.fillRect(X,Y,A,B)};
    F('rgba(6,8,9,.38)',x+2,y+3,w,h);F('#16130e',x-1,y,w+2,h);F('#16130e',x,y-1,w,h+2);F('#efe7d0',x,y,w,h);F('#fffaea',x+1,y,w-2,1);F('#fffaea',x,y+1,1,h-2);F('#c6bb98',x+1,y+h-1,w-2,1);F('#c6bb98',x+w-1,y+1,1,h-2);
    // 尾巴：指向说话的人；人在画面外时指向那一侧
    if(off){for(let i=0;i<6;i++){const k=6-i,X=off<0?x-2-i:x+w+1+i,Y=y+(h>>1);F('#16130e',X,Y-k,1,k*2+1);if(k>1)F(i?'#efe7d0':'#efe7d0',X,Y-k+1,1,k*2-1)}F('#efe7d0',off<0?x-1:x+w,y+(h>>1)-5,1,11)}
    else{const tx=x+Math.round(cl(a.x-x,9,w-10)),d=cl(a.x-tx,-6,6);for(let i=0;i<7;i++){const k=6-i,X=tx+Math.round(d*i/7);F('#16130e',X-k-1,y+h+i,k*2+3,1);F('#efe7d0',X-k,y+h+i-1,k*2+1,1)}}
    // 名牌
    F('#16130e',x+5,y-9,nw+2,13);F(P.c,x+6,y-8,nw,11);F('rgba(255,255,255,.28)',x+6,y-8,nw,1);text(g,nm,x+10,y-8,'#fff8e6',10);
    let n=Math.floor(c.n);c.L.forEach((s,i)=>{const q=[...s],t=q.slice(0,Math.max(0,n)).join('');n-=q.length;if(t)text(g,t,x+7,y+5+i*LH,'#231d14',12)})}
}

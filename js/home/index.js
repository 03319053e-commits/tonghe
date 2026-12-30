// 起居层：下了班的人在哪儿、在做什么，镜头跟着谁走。
// 用控制室的同一块画布和同一只镜头；窗外就是控制室窗外那片景，天气、钟点都是真的
import {mk,glow} from '../scene/fx.js';
import {B4} from '../scene/shade.js';
import {PC} from '../scene/room.js';
import {h,btn,iconCanvas} from '../ui/dom.js';
import {store} from '../data/api.js';
import {Crew} from '../crew/talk.js';
import {BY} from '../crew/cast.js';
import {loadRoom,YH,WALK} from './room.js';
import {Dolls,need,have} from './doll.js';
import {Life,IDS,rota,SHIFT} from './life.js';
import {Heli,PAD} from './roof.js';
import {ROOMS,ORDER,HOMEOF} from './places.js';
import {ACT,lip} from './acts.js';
import {props} from './props.js';
export {rota,SHIFT,ROOMS,ORDER,IDS,ACT};
// 做什么事出什么声：[声音, 隔多久, 再加多少, 什么时候才响]
const SND={chop:['chop',.17,0,t=>t%4<3],sweep:['sweep',.9,.1],boat:['plane',.67,.1,t=>t%7<4.8],carve:['scrape',.55,.7],bench:['tok',1.8,3],desk:['scrape',.9,1.6],letter:['scrape',.5,.6,t=>t%8<5.6],qdesk:['needle2',.4,.5],eat:['clink',2.4,3.6],tea:['clink',7,8],dish:['clink',.8,1.4],cook:['clink',1.5,2.5],noodle:['clink',2,3],rinse:['splash',1.1,.8],brush:['scrub',.21,.04,t=>t%30<20],shave:['scrub',.8,.7],news:['page',9,7],read0:['page',14,9],sofa:['page',13,9],sbed:['page',13,9],vread:['page',12,8],lubed:['page',10,8],qpaper:['page',9,6],knit:['needle2',.6,.1],vknit:['needle2',.6,.1],guitar:['pluck',.32,.5],lbed:['pluck',.38,.6],chess:['tok',6,7],pin:['pinb',.28,.7],hang:['tok',2.4,2],load:['splash',1.6,1.2],iron:['puff',4.6,0],toilet:['splash',16,20],shower:['splash',2.2,2],warm:['coal',7,6],visit:['clink',8,9],barman:['clink',2.4,2.8],bar:['clink',5,7]};
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,F=Math.floor,R=Math.round,NIGHT=['sleep'];
class Talk extends Crew{
  constructor(S,ctx,blip){super(S,ctx,blip);this.said=store.get('hsaid',[]);this.pace=.94;this.deck={p:[],d:[],w:[],v:[],a:[],b:[],n:[]};this.quick=true}
  remember(id){this.said=[id,...this.said.filter(x=>x!==id)].slice(0,300);store.set('hsaid',this.said)}
  pick(){const c=this.ctx();if(!c||!this.words||!c.in.length&&!c.zz.length)return null;const W=this.words.filter(t=>t.t.every(([w])=>c.in.includes(w)||t.z&&c.zz.includes(w))&&t.when(c)),N=W.filter(t=>!this.said.includes(t.id)),L=N.length?N:W.filter(t=>this.said.indexOf(t.id)>36);if(!L.length)return null;let r=Math.random()*L.reduce((s,t)=>s+t.w*(t.t.some(([w])=>w===c.me)?2:1),0);for(const t of L)if((r-=t.w*(t.t.some(([w])=>w===c.me)?2:1))<0)return t;return L[0]}
  poke(id){const c=this.ctx();if(!c)return null;c.who=id;const A=(this.solo_?.[id]||[]).filter(([w])=>!w||w(c));if(!A.length)return null;const P=this.solo[id]??=[];let L=A.filter(x=>!P.includes(x[1]));if(!L.length){P.length=0;L=A}const S=L.filter(x=>x[0]),X=S.length&&Math.random()<.7?S:L,x=X[Math.random()*X.length|0];P.push(x[1]);if(P.length>8)P.shift();return this.fill(x[1],c)}
}
export class Home{
  constructor(H){this.H=H;this.S=H.scene;this.on=false;this.me=null;this.room=null;this.id='';this.tr=null;this.D=new Dolls();this.sw={};this.idle=9;this.t=0;this.em=[];this.pf={};
    const self=this;this.heli=new Heli({wx:()=>H.wx(),busy:()=>this.talk.busy(),on:(k,v)=>this.ev(k,v)});
    this.life=new Life({hour:()=>H.hour(),day:()=>H.day(),wx:()=>H.wx(),heli:()=>this.heli.due(),on:(k,...a)=>this.ev(k,...a),gone:id=>this.S.folk?.gone(id)??true});
    // 说话的人在哪儿、头朝哪边，交给说话的那一套
    this.cast={get V(){return self.S.V},get ops(){return self.life.L.filter(a=>a.room===self.id&&a.st==='do'&&!a.act?.hide).concat(self.heli.g&&self.id==='roof'?[self.gs]:[])},pt:{},wk:{st:'stand'},kitty:{st:'up',go:null},walkTo(){},walkStop(){},person:id=>this.person(id)};this.gs={id:'guest',talk:0,lis:0,bl:1};
    this.talk=new Talk(this.cast,()=>this.ctx(),H.voice);this.talk.rec=(w,s)=>H.log(w,s,ROOMS[this.id]?.name);this.build();this.duty(1)}
  lines(){return this.wp??=import('./lines.js').then(m=>{this.talk.words=m.WORDS;this.talk.solo_=m.SOLO;this.MEET=m.MEET;this.HI=m.HELLO;this.HR=m.HEAR;this.ST=m.STRANGER;return m}).catch(e=>{this.wp=null;throw e})}
  ctx(){const c=this.H.crewCtx();if(!c)return null;const Z=this.life.who(this.id).filter(a=>a.st==='do'&&!a.act?.hide),A=Z.filter(a=>a.act?.id!=='sleep');c.in=A.map(a=>a.id);c.zz=Z.filter(a=>a.act?.id==='sleep').map(a=>a.id);if(this.id==='roof'&&this.heli.st==='talk')c.in.push('guest');c.room=this.id;c.me=this.me;c.act=Object.fromEntries(Z.map(a=>[a.id,a.act?.id]));c.fit=Object.fromEntries(A.map(a=>[a.id,a.fit]));c.any=(...L)=>A.some(a=>L.includes(a.act?.id));c.all=(...L)=>A.length>0&&A.every(a=>L.includes(a.act?.id));c.n=A.length;c.shift=Object.fromEntries(IDS.map(i=>[i,this.life.shiftOf(i)]));c.heli=this.flown?(this.t-this.flown)/60:1e9;return c}
  // —— 谁在控制室 ——
  duty(now){const f=this.S.folk,w=this.wear;if(!f)return;if(f.dT!==w)need('d-'+w).then(L=>{if(this.wear===w)f.suit(L,w)}).catch(()=>{});f.here(this.life.onDuty(),now||this.on||this.H.away())}
  // 不在控制室的人能不能从内线里插话：睡着的、在洗澡的、在路上的不行
  wire(id){const a=this.life.A[id];if(!a||a.room==='ctrl'||a.st!=='do'||a.act?.hide||['sleep','wakeup','change','brush','shave','doze','scope','stars','meet','balloon'].includes(a.act?.id)||a.room==='roof')return'';return'内线　'+(a.room===HOMEOF[id]?'自己屋里':ROOMS[a.room].name)}
  // 有人敲气密门，老秦不管在哪儿都来
  summon(id){const a=this.life.A[id];if(a.room==='ctrl'&&a.st==='do')return;Object.assign(a,{room:'ctrl',at:'ctrl',fit:'d',st:'do',path:[],q:[],next:null,act:ACT.duty,left:240,t:0,sp:'',y:0,fade:1,meet:null});if(a.mate){a.mate.mate=null;a.mate=null}this.duty(1)}
  // 起居层里发生的事
  ev(k,a,b,c){const s=(n,v)=>this.on&&!this.tr&&this.H.sfx(n,v);
    if(k==='leave'&&a.room==='ctrl'){this.duty();if(this.S.crew?.who?.includes(a.id)&&this.S.crew.busy())this.S.crew.stop()}if(k==='duty')this.duty(a.id===this.me&&this.on);
    if(k==='pop'){if(a.room===this.id||a.id===this.me)s('door2');if(a.id===this.me)this.late=1}
    // 没在屋里看着，就直接换到新的钟点；正看着的时候让他们自己走过去
    if(k==='jump'&&!this.on){if(this.heli.st)this.heli.end();this.life.reseed();if(!this.H.away())this.duty(1);this.H.refresh();if(this.me){this.me=null;this.bar(1)}}
    if(k==='shift'){this.H.note('duty',`${SHIFT[b]}接班：${c.map(i=>BY[i].call).join('、')}`);this.H.refresh()}
    if(k==='leave'&&a.id===this.me){if(this.talk.who?.includes(a.id))this.talk.stop();const g=a.goal;loadRoom('hall').catch(()=>{});if(g&&g!=='ctrl'&&g!=='hall')loadRoom(g).catch(()=>{});this.dress(a)}
    if(k==='act'&&a.id===this.me)this.cap(1);
    if(k==='act'&&a.act.id==='meet')this.heli.start(a);
    if(this.id==='pool'&&(k==='click'||k==='cue'||k==='rail'||k==='pot'))s('ball',k==='click'?.4+.6*(c||.5):k==='cue'?1:k==='pot'?-1:.25);
    if(k==='meet'){const L=this.MEET;if(!L?.length)return false;const t=L[store.get('meet',0)%L.length];store.set('meet',store.get('meet',0)+1);if(this.id!=='roof')return false;this.talk.start({t:t,id:'meet',w:1});return true}
    if(k==='duty'&&!this.on&&a.id!==this.me)this.hi=[a.id,1.6];
    if(k==='heli'){if(a==='gone')this.flown=this.t;if(a==='in'&&!this.on)this.hear=5;if(a==='in')this.H.note('duty','楼顶有架直升机落下，没有登记');}}
  // 控制室里：来接班的人说一句，在场的人应一句；天上有动静，也有人说一句
  greet(dt){const C=this.S.crew;if(!C?.on||this.on||this.H.away()||!this.H.talkOk())return;const ok=L=>L.every(s=>C.here(s.slice(0,s.indexOf(':'))));if(this.hi){this.hi[1]-=dt;if(this.hi[1]<0){const [id]=this.hi;this.hi=null;if(!C.busy()&&C.here(id))this.lines().then(()=>{const L=(this.HI[id]||[]).filter(ok);if(L.length&&!C.busy())C.now(L[Math.random()*L.length|0])}).catch(()=>{})}}
    if(this.hear>0&&(this.hear-=dt)<=0&&!C.busy())this.lines().then(()=>{const L=this.HR.filter(ok);if(L.length)C.now(L[Math.random()*L.length|0])}).catch(()=>{})}
  // 大家穿的衣服先备好
  dress(a){need('f-'+a.id).catch(()=>{});need('d-'+this.wear).catch(()=>{})}
  get wear(){return this.S.wearing??1}
  // —— 进来、出去、换房间 ——
  async go(id,me=this.me,by=0){if(id==='ctrl'){this.me=me;this.leave();return}this.me=me;const k=this.want={id};if(by)this.H.close?.();const A=this.life.who(id);try{const L=[loadRoom(id),this.lines(),need('d-'+this.wear),...IDS.filter(i=>A.some(a=>a.id===i)).map(i=>need('f-'+i))];if(id==='hall')L.push(loadRoom('hallfg'));if(id==='roof'&&this.heli.st)L.push(this.heli.load());for(const i of IDS)need('f-'+i).catch(()=>{});this.shade(1);const [r]=await Promise.all([Promise.all(L),new Promise(ok=>setTimeout(ok,200))]);if(this.want!==k)return;this.enter(id,r[0],id==='hall'?r[3+A.length]:null)}catch(e){console.error(e);this.shade(0);if(this.want===k)this.H.toast('这扇门卡住了，过一会儿再试')}}
  shade(v){this.tr={v}}
  enter(id,r,fg){if(this.H.away()){this.tr=null;if(this.me)this.late=1;else this.wait=id;return}const S=this.S,was=this.on;if(!was){this.keep=S.cam;this.H.halt?.()}this.on=true;this.id=id;this.room=r;this.fg=fg||(id==='hall'?this.fg:null);this.cx=id==='hall'?R(r.w/2)+r.x0:0;this.talk.stop();this.talk.gap=2.4+Math.random()*2;document.body.classList.add('home');if(!was)this.H.fit();S.camMax=this.max();const a=this.fol();S.cam=S.camT=cl(a?this.px(a)-this.cx:id==='hall'?this.hx??0:0,-S.camMax,S.camMax);S.drag=false;S.fk=0;this.idle=9;r.key='';r.want='';this.lightKey='';this.light(1);r.step(this.vx(0),this.vx(S.V),S.top,S.top+S.H,60);this.tr={v:0,k:1};this.cap(1);this.bar(1);this.H.enter?.(id);store.set('home',{id,me:this.me})}
  leave(){this.want=null;if(!this.on){this.cap(1);this.bar(1);return}this.shade(1);setTimeout(()=>{if(!this.on)return;this.on=false;this.talk.stop();this.id='';this.room=null;document.body.classList.remove('home');const S=this.S,f=S.folk,m=this.me;S.glide=false;S.fk=0;this.H.fit();
    // 跟着的人刚进来：镜头对着他的位子，等他从旁边走过来坐下
    const o=m&&f.ops.find(o=>o.id===m),A=m&&this.life.A[m];S.cam=S.camT=cl(o?o.at:this.keep||0,-S.camMax,S.camMax);f.here(this.life.onDuty().filter(i=>i!==m),true);if(A?.room==='ctrl'){f.come(m);delete f.off[m]}this.idle=9;this.H.resume?.();this.tr={v:0,k:1};this.cap(1);this.bar(1)},210)}
  back(){this.me=null;this.go('ctrl',null)}
  // 控制室和屋里取景的高低：脚要露在工具条上头
  shot(bar){return{top:H=>Math.max(506,484+R(bar/this.S.px))-H}}
  max(){const w=this.room?.w||1060;return Math.max(0,(w-this.S.V)/2-3)}
  fol(){const a=this.me&&this.life.A[this.me];return a&&a.room===this.id?a:null}
  // 跟着谁：他走到哪间，镜头就换到哪间
  follow(id,by=1){if(by)this.H.close?.();this.me=id;const a=this.life.A[id];this.idle=9;if(!id){this.bar(1);return}this.dress(a);if(a.room==='ctrl'){if(this.on)this.leave();else{this.cap(1);this.bar(1)}return}if(a.room===this.id&&this.on){this.cap(1);this.bar(1);return}this.go(a.room,id)}
  follow1(){const a=this.life.A[this.me];if(!a||a.room===this.id&&this.on)return;if(a.room==='ctrl'){if(this.on)this.leave();return}if(this.on||!this.H.busy())this.go(a.room,this.me)}
  // —— 光：谁在用哪盏灯 ——
  light(now){const r=this.room;if(!r)return;const S=this.S,E=S.env,id=this.id,A=this.life.L.filter(a=>(a.room===id||a.act?.room===id&&a.st==='do')&&a.st==='do'),use=k=>A.some(a=>a.act?.lamp===k),is=(...n)=>A.some(a=>n.includes(a.act?.id)),up=A.filter(a=>a.act?.id!=='sleep').length,sl=is('sleep'),dk=E.wi<.55?1:E.wi<.74?.6:.12,m=up&&!sl?1:0;let on;
    const bed=up&&A.every(a=>['sleep','read0','edge','wakeup'].includes(a.act?.id)),main=m&&!is('scope')?(dk>.5?bed?.28:.92:dk*.9):0,walk=this.life.L.some(a=>a.room===id&&a.st==='go');
    switch(id){case'lounge':on=[use('main')||walk&&dk>.5?1:main*.9,use('kit')?1:dk>.5?.34:0,use('floor')||use('tv')?.95:dk>.5&&up?.55:0,use('tv')?1:0];break;
      case'pool':on=[use('main')?1:up?.5:.16,use('bar')?1:.62,1,up||dk>.5?1:.35];break;case'wash':on=[up||walk?1:.14,is('shower')?1:.10,is('sauna')?1:.30,is('toilet')?1:.10];break;
      case'laundry':on=[up||walk?1:.12,is('rinse')?1:.2,1,.7];break;case'qin':on=[use('desk')?1:0,use('bed')?1:0,main||(walk&&dk>.5&&!sl?.9:0),up?.9:.25];break;
      case'vera':on=[use('desk')?1:0,use('floor')?1:main*.6,use('wall')||use('bed')?1:0,main||(walk&&dk>.5&&!sl?.9:0)];break;case'ls':on=[use('desk')?1:0,use('fairy')||up&&dk>.5&&!is('scope')?1:0,use('bed')?1:0,is('scope')||use('fairy')?0:main];break;
      case'le':on=[use('desk')?1:0,use('desk')?1:.15,main||(walk&&dk>.5&&!sl?.9:0),.85];break;case'hall':{const n=this.life.h;on=[n<5.5||n>=23?.72:.95,this.life.who('lounge').length?1:.35,1,0];break}
      case'roof':on=[this.heli.st?1:E.night>.2?.42:.1,E.night>.1?1:.25,this.heli.st&&!['in','gone'].includes(this.heli.st)?1:0,this.heli.st?1:E.night>.2?.3:.1];break;default:on=[1,1,1,1]}
    // 有人睡着：大灯都关了，留一盏小的
    if(sl){const k={qin:[1,.22],vera:[2,.20],ls:[1,.42],le:[2,.10]}[id];if(k)on[k[0]]=Math.max(on[k[0]],k[1]);if(id==='qin')on[3]=.9}
    const sw=this.sw[id];if(sw)for(const k in sw)on[k]=sw[k];this.lp??=[...on];if(now)this.lp=[...on];
    const s=S.sunAt?.(),sun=s?cl(s[2]*1.5,0,1)*(s[3]>0?1:0):0;this.sun=sun;r.set(E,on,sun,{roof:1.2,vera:2.3,qin:2.2,le:2.2,ls:2.1,wash:2,laundry:2,pool:2,hall:1.1,lounge:1.5}[id]||1.3);this.lon=on;r.low={hall:.56,roof:.50}[id]||.46}
  // —— 坐标 ——
  px(a){const r=this.room;return this.id==='hall'?a.x*r.push:a.x*r.f/a.z}
  X(p){return this.S.at(PC)+R(p-this.cx)}
  Y(p){return R(p-this.S.top)}
  vx(s){return s-this.S.V/2+this.S.cam+this.cx}
  // —— 每帧 ——
  // 屏保里跟着人走：隔几分钟换一个人；睡着了的，看一会儿就换
  show(v){if(!v){const w=this.was;this.sv=0;this.was=null;if(w&&!w.on){this.me=w.me;if(this.on)this.leave()}else{this.bar(1);this.cap(1)}return}this.sv=1;this.was={me:this.me,on:this.on};this.nx=200+Math.random()*160;if(!this.me)this.follow(this.other(),0);else this.cap(1)}
  other(){const A=IDS.filter(i=>i!==this.me),B=A.filter(i=>this.life.A[i].act?.id!=='sleep'),C=B.filter(i=>this.life.A[i].room!=='ctrl'),L=C.length&&Math.random()<.75?C:B.length?B:A;return L[Math.random()*L.length|0]}
  tick(dt){if(this.sv&&!this.H.away()&&(this.nx-=dt*(this.life.A[this.me]?.act?.id==='sleep'?3:1))<0&&!this.tr&&!this.talk.busy()){this.nx=200+Math.random()*200;this.follow(this.other(),0)}this.life.step(dt);this.greet(dt);this.heli.tick(dt,this.me==='qin'||this.id==='roof');this.t+=dt;this.vol();if(this.wait&&!this.H.away()){const w=this.wait;this.wait=0;if(!this.on)this.go(w,null)}if(this.late&&!this.H.away()&&!(this.tr?.v)){this.late=0;this.follow1()}if(this.dw!==this.wear){this.dw=this.wear;this.duty()}if(this.tr){const T=this.tr;T.a??=T.k?1:0;T.a+=(T.v?1:-1)*dt/(T.v?.18:.26);if(T.a<=0&&!T.v)this.tr=null;else T.a=cl(T.a,0,1)}
    if(this.shown>0&&(this.shown-=dt)<=0)this.el.classList.remove('cp');const S=this.S;if(S.drag)this.idle=0;else this.idle+=dt;
    if((this.ct=(this.ct||0)-dt)<0){this.ct=.6;this.cap()}
    if(!this.on){ // 控制室里跟着谁：镜头慢慢转过去
      const a=this.me&&this.life.A[this.me];if(a&&a.room==='ctrl'&&a.st==='do'&&this.idle>4&&!this.H.open()&&!this.H.busy()&&!this.H.away()&&!this.H.saving()){const p=S.folk?.person(this.me);if(p){const d=p.x-S.V/2;if(Math.abs(d)>S.V*.16){S.camT=cl(S.camT+Math.sign(d)*dt*90,-S.camMax,S.camMax)}}}return}
    if(!this.tr)this.snd(dt);this.light();const a=this.fol();if(a&&this.idle>4&&!S.drag){const lead=a.st==='go'?a.dir*18:0,X=cl(this.px(a)-this.cx+lead,-S.camMax,S.camMax);S.camT=X}
    this.talk.update(dt,!this.tr&&!document.hidden&&this.H.talkOk()&&!this.H.away())}
  // 屋里的声音：各屋有各屋的底噪；直升机近了，隔着墙也听得见
  vol(){const v=this.H.away()?0:this.heli.loud()*(this.id==='roof'?1:this.on?.22:.12),q=this.on&&!this.H.away()?this.id:'';if(q!==this.q0){this.q0=q;this.H.hum('air',q)}const r=R(v*20)/20;if(r!==this.r0){this.r0=r;this.H.hum('rotor',r)}const w=q==='laundry'?+(this.life.wash.t>0):0;if(w!==this.w0){this.w0=w;this.H.hum('wash',w)}const p=q==='wash'?+this.life.who('wash').some(a=>a.st==='do'&&a.act?.id==='shower'):0;if(p!==this.p0){this.p0=p;this.H.hum('pour',p)}}
  // 手上的动静
  snd(dt){for(const a of this.life.L){if(a.room!==this.id||a.st!=='do')continue;const S=SND[a.act?.id];if(!S)continue;a.sn=(a.sn??.4)-dt;if(a.sn>0)continue;const [n,w,r,f]=S;a.sn=w+Math.random()*r;if(!f||f(a.t))this.H.sfx(n)}}
  frame(dt){const S=this.S,g=S.ctx,r=this.room;dt=Math.min(dt,.1);S.time+=dt;const t=S.time;
    // 外头的天气照样在变
    if(S.nx&&S.shut>=1)S.swap();if(S.nd&&S.shut>=1)S.redress();S.stepEnv(dt);if(S.fresh&&!S.dirty.length&&!S.nx&&!S.nd&&!S.wait){S.fresh=0;S.shutTo=0}if(S.shut!==S.shutTo)S.shut=cl(S.shut+(S.shutTo?dt/.95:-dt/1.7),0,1);S.pulse.step(dt);
    const d=S.camT-S.cam;if(S.drag)S.cam=S.camT;else{S.cam+=d*(1-Math.exp(-dt*(this.idle<4?7:3.4)));if(Math.abs(d)<.04)S.cam=S.camT}if(!S.glide){const mv=S.drag||Math.abs(S.camT-S.cam)>.04;S.fk=cl(S.fk+(mv?dt/.1:-dt/.3),0,1)}else S.fk=1;S.grain(S.fk>0?S.finest():1);S.home(1);const m=this.max();S.camMax=m;S.cam=cl(S.cam,-m,m);S.camT=cl(S.camT,-m,m);
    g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#05080a';g.fillRect(0,0,S.V+1,S.H);
    if(this.id==='roof'||r.W.length&&S.shut<1&&r.W.some(([x,,z,a])=>{const q=this.X(r.sx(x-a,z)),p=this.X(r.sx(x+a,z));return p>0&&q<S.V}))S.outside(g,dt,t);if(this.heli.st&&this.id!=='roof'&&r.W.length){S.home(1);this.heli.far(g,S.V,S.top,t)}
    if(r.W.length&&S.shut>0)this.blinds(g);
    r.step(this.vx(0),this.vx(S.V),S.top,S.top+S.H);const x0=this.X(r.x0);g.drawImage(r.c,x0,this.Y(r.y0));
    this.em=[];this.props(g,dt,t,0);this.folk(g,dt,t);this.props(g,dt,t,1);
    if(this.fg)this.near(g);for(const e of this.em)S.folk.emote(g,...e);S.home(1);this.edge(g);
    if(this.id==='roof'){S.home();S.pre.draw(g,S.V,S.top,S.camW,dt,t,{...S.wx,env:S.env,rq:v=>S.rq(v)},[3]);S.pre.draw(g,S.V,S.top,S.camW,dt,t,{...S.wx,env:S.env,rq:v=>S.rq(v)},[4])}
    if(this.tr)S.dissolve(g,cl(this.tr.a,0,1))}
  blinds(g){const S=this.S,k=S.shut;S.home(1);g.fillStyle='#0b1211';const h=R(S.H*k);g.fillRect(0,0,S.V+1,h);g.fillStyle='#141d1b';for(let y=2;y<h;y+=5)g.fillRect(0,y,S.V+1,2)}
  // 走廊近处的柱子：比人走得快
  // 停下来的人要是正好给柱子挡住，那根柱子就淡掉
  near(g){const f=this.fg,S=this.S;f.set(S.env,[.3,0,0,0],0,.6);f.step(-9e9,9e9,0,9e9,30);if(!f.co){f.co=[];const M=f.pl.m,y=R(f.h*.5)*f.w;let a=-1;for(let x=0;x<=f.w;x++){const v=x<f.w&&M[y+x];if(v&&a<0)a=x;if(!v&&a>=0){f.co.push([a-10,x+10,1]);a=-1}}}const X=S.rq(S.V/2-S.cam*1.34+f.x0-this.cx),y=R(f.y0-S.top),p=this.fol(),q=p&&p.st==='do'&&p._?p._[0]:null;S.home(1);for(const c of f.co){const [a,b]=c,x=X+a,w=b-a;if(x>S.V||x+w<0)continue;const to=q!=null&&q>x-24&&q<x+w+24?.12:1;c[2]+=(to-c[2])*.12;g.globalAlpha=R(c[2]*16)/16;g.drawImage(f.c,a,0,w,f.h,x,y,w,f.h)}g.globalAlpha=1}
  // 四边压暗
  edge(g){const {V,H}=this.S;if(!this.vg||this.vg.width!==V||this.vg.height!==H){const [c,q]=mk(V,H),im=q.createImageData(V,H),d=new Uint32Array(im.data.buffer);for(let y=0;y<H;y++)for(let x=0;x<V;x++){const u=Math.abs(x/V-.5)*2,v=Math.abs(y/H-.5)*2,k=(Math.pow(u,3.4)*.34+Math.pow(v,3.2)*.30)*16,f=F(k),e=(f+((k-f)>B4[(y&3)*4+(x&3)]?1:0))/16;if(e>0)d[y*V+x]=(R(Math.min(.7,e)*255)<<24)|0x0a0706}q.putImageData(im,0,0);this.vg=c}g.drawImage(this.vg,0,0)}
  // —— 人 ——
  look(a){const t=a.t,bl=a.bl<0?'b':'n';if(a.st==='go'){if(a.face==='out')return['b'+(F(a.f*.5)&1),'hb'];if(a.face==='in')return['f'+(F(a.f*.5)&1),'hf'+bl];if(!a.path.length)return['t0','hs'+bl];return['w'+(F(a.f)&7),'hs'+bl]}return a.act?.an?.(a,t,this)||(a.act?.hide?null:['f'+(F(a.s*.7)&1),lip(a)])}
  get pool(){return this.life.pool}get h(){return this.life.h}
  layer(a,f){return f==='d'?have('d-'+this.wear)?.[a.id]:have('f-'+a.id)?.[f]}
  folk(g,dt,t){const L=this.life.L.filter(a=>a.room===this.id).sort((p,q)=>q.z-p.z),r=this.room,E=this.S.env,rim=E.night>.5?[226,184,120,.16]:[...E.win,.18];if(this.id==='roof'&&this.heli.g)L.push(this.gst(dt));for(const a of L){if(a.id!=='guest'&&a.act?.hide&&a.st==='do')continue;const v=a.id==='guest'?a.v:this.look(a);if(!v)continue;let [b,hd,fit,o={}]=v;const l=a.id==='guest'?have('f-guest')?.g:this.layer(a,o.swap&&a.newfit&&F(t*9)%5<F(a.t*1.2)?a.newfit:fit||a.fit);if(!l)continue;
      const X=R(this.px(a)),Y=R(r.sy(a.y||0,a.z)),sx=this.X(X),sy=this.Y(Y);if(sx<-90||sx>this.S.V+90)continue;const P=r.probe(a.x,a.z);if(this.fl&&a.act?.lamp==='tv'){const k=this.fl;for(let i=0;i<4;i++)P[i]*=1+(k-1)*.55}const fl=(a.dir<0)!==!!o.flip,opt={sx,sy,rim,fade:a.fade};a._=[sx,sy];
      if(o.lie){const D=a.dir,z=a.z;const k=o.lie===2?[[l,'M'+(F(t*.45)&1),D*17,1,D<0]]:[[l,b,D*14,1,D<0]];if(o.lie===2){const m=l.fr[b],q=D*9;this.D.draw(g,r,[[l,b,q,24,D<0],[l,hd,q+(D<0?-m[6]:m[6]),24+m[7],D<0],...k,[l,'+'+b,q,24,D<0]],X,Y,z,P,opt)}else this.D.draw(g,r,[[l,hd,D*2,-13,D<0],...k],X,Y,z,P,opt);if(o.zzz)this.zzz(g,sx+D*4,sy-26,t+a.k);a._=[sx,sy-10];continue}
      const m=l.fr[b]||l.fr[b=b[0]==='q'?'q0':b[0]==='c'?'c0':'f0'];if(!m)continue;const dx=fl?-m[6]:m[6],parts=[[l,b,0,0,fl],[l,hd,dx,m[7],fl]];const ov=l.fr['+'+b]&&[l,'+'+b,0,0,fl];if(ov&&!o.top)parts.push(ov);
      if(o.mir)this.mirror(g,a,l,o.mir,X,P);
      if(!a.y&&r.z)this.shadow(g,r,X,Y,sx,sy,a);this.D.draw(g,r,parts,X,Y,a.z,P,opt);if(ov&&o.top)this.D.draw(g,r,[ov],X,Y,a.z-1.4,P,opt);this.fx(g,a,o,sx,sy,fl,t,l,m)}}
  shadow(g,r,X,Y,sx,sy,a){const j=(Y-r.y0-1)*r.w+X-r.x0;if(r.zv[r.z[j]]<a.z-.35)return;g.fillStyle='rgba(4,7,9,.34)';for(let j=-2;j<=3;j++){const q=R(Math.sqrt(1-(j-.5)*(j-.5)/12)*(a.sp&&a.st==='do'&&/^(s\d|t\d|e\d|q)/.test(a.sp)?12:16));g.fillRect(sx-q,sy+j,q*2,1)}}
  // 手上的动静：热气、水、毛线头冒出来的小气泡
  fx(g,a,o,sx,sy,fl,t,l,m){const S=this.S,e=k=>{const top=sy-l.fr['hfn'][5]+(m?m[7]:0);this.em.push([k,sx+(fl?-19:19),top+8,(a.s+a.k)%7-.6])};if(o.steam)S.folk.steam(g,sx+(fl?-1:1)*o.steam[0],sy+o.steam[1]);if(o.steamy)for(const q of[-10,0,9])S.folk.steam(g,sx+q,sy-80);if(o.drip){g.fillStyle='rgba(188,216,222,.66)';for(let i=0;i<6;i++){const p=(t*1.7+i/6)%1;g.fillRect(sx+(fl?-1:1)*R(35+p*4+(i&1)),sy-36+R(p*p*13),1,p>.4?2:1)}}if(o.mist&&t%1.6<.8){const q=t%1.6/.8;g.fillStyle='rgba(208,228,230,.46)';for(let i=0;i<16;i++){const p=q*(.35+i%5*.16),s=(i*7%5-2)*.5;g.fillRect(sx+(fl?-1:1)*R(27+p*24+s*p*3),sy-58-R(p*30-p*p*8)+R(s*p*9),1,1)}}if(o.note)e('note');if(o.zzz)this.zzz(g,sx+(fl?-12:12),sy-74,t+a.k);if(a.act?.em)e(a.act.em)}
  zzz(g,x,y,t){const u=(t*.42)%3;if(u>=2.2)return;g.fillStyle=`rgba(214,210,186,${(.7*Math.min(1,(2.2-u)*1.4)).toFixed(2)})`;const X=x+R(u*4+Math.sin(u*4)*1.5),Y=R(y-u*7),q=u>1.1?4:3;g.fillRect(X,Y,q,1);g.fillRect(X,Y+q-1,q,1);for(let i=1;i<q-1;i++)g.fillRect(X+q-1-i,Y+i,1,1)}
  // 镜子里那个人：在镜面后头同样远的地方，只画镜框里头的
  mirror(g,a,l,n,X,P){const r=this.room,c=this.id==='wash'?{z:14.67}:{z:14.8,dy:9};if(!l.fr[n])return;const x=R(a.x*r.f/c.z),y=R(r.sy(0,c.z))+(c.dy||0);this.D.draw(g,r,[[l,n,0,0,a.dir<0]],x,y,c.z,P,{sx:this.X(x),sy:this.Y(y),mat:39,dim:.80,span:72})}
  // 来客
  gst(dt){const G=this.heli.g,q=this.gs;Object.assign(q,{x:G.x,z:G.z,dir:G.dir,y:0,fade:1,st:'do',act:null,k:0});q.bl-=dt;if(q.bl<-.14)q.bl=2+Math.random()*4;const s=this.heli.st,u=this.heli.t;q.v=G.w&&s!=='talk'?['w'+(F(G.f)&7),'hsn']:s==='talk'&&u<1.5?['sal','hsn']:s==='talk'&&u<3.2?['sh','hsn']:['t0',q.talk===1?'hs'+['n','t','u'][F(this.t*6)%3]:'hsn'];return q}
  person(id){const a=id==='guest'?this.gs:this.life.A[id];if(!a||a.room!==this.id&&id!=='guest'||!a._)return null;return{x:a._[0]+this.S.tf/(this.S.q||1),y:a._[1]-92,w:18,h:92}}
  // —— 点 ——
  hit(cx,cy){if(!this.room||this.tr)return null;const S=this.S,x=cx/S.px,y=cy/S.px;let b=null;for(const a of this.life.L){if(a.room!==this.id||a.act?.hide&&a.st==='do'||!a._)continue;const low=a.act?.id==='sleep'||a.act?.id==='read0',dx=Math.abs(x-a._[0]);if(dx<(low?30:19)&&y>a._[1]-(low?34:94)&&y<a._[1]+5&&(!b||dx<b[1]))b=[a.id,dx]}if(b)return'p:'+b[0];if(this.id==='roof'&&this.heli.g&&this.gs._&&Math.abs(x-this.gs._[0])<20&&y>this.gs._[1]-96&&y<this.gs._[1]+4)return'g';const p=props.hit?.(this,x-S.V/2+S.camW*PC+this.cx,y+S.top);return p||null}
  tap(cx,cy){if(this.tr)return;const k=this.hit(cx,cy);if(!k){this.cap(1);return}if(k[0]==='p'){const id=k.slice(2);if(this.me!==id&&this.me){this.me=id;this.bar(1);this.cap(1);this.idle=9}else if(!this.me){this.me=id;this.bar(1)}this.talk.tap(id);return}if(k==='g'){if(!this.talk.busy())this.lines().then(()=>this.talk.now(['guest:'+this.ST[Math.random()*this.ST.length|0]]));return}if(k[0]==='r'){this.H.sfx('door2');this.go(k.slice(2),null);return}props.use?.(this,k)}
  props(g,dt,t,k){(k?props.over:props.under)(this,g,dt,t)}
  // —— 画面上的字 ——
  build(){this.nm=h('b');this.ac=h('span');this.wh=h('i');this.c1=h('div.hc',this.nm,this.ac,this.wh);this.b1=btn('换一个人',()=>this.nextOne(),{cls:'dk'});this.b2=btn('回控制室',()=>this.back(),{cls:'dk'});this.b3=btn('不跟了',()=>{this.me=null;this.bar(1);this.cap(1)},{cls:'dk'});this.hb=h('div.hb',this.b1,this.b3,this.b2);this.el=h('div#home',this.c1,this.hb);document.body.append(this.el)}
  nextOne(){const L=IDS.filter(i=>i!==this.me),k=IDS.indexOf(this.me);const awake=i=>this.life.A[i].act?.id!=='sleep';for(let j=1;j<=6;j++){const i=IDS[(k+j+6)%6];if(i!==this.me&&awake(i)){this.follow(i);return}}this.follow(L[0])}
  doing(id){const a=this.life.A[id];if(a.room==='ctrl')return this.life.kind(id)==='duty'?'当班':'在控制室里待着';if(a.st==='go'){const g=a.next;return g?g.room===a.room?'走过去'+(g.act.cap?'':''):'去'+(g.room===HOMEOF[id]?'自己屋':ROOMS[g.room].name):'走着'}return a.act?.cap?.(a,{h:this.life.h})||''}
  // 一句话说清某个人此刻：在哪儿，做什么
  now(id){const a=this.life.A[id];return[a.room==='ctrl'?'控制室':a.room===HOMEOF[id]?'自己屋里':ROOMS[a.room].name,this.doing(id)]}
  cap(show){const a=this.me&&this.life.A[this.me],r=a?ROOMS[a.room]:this.on?ROOMS[this.id]:null,act=!!(this.on||this.me)&&!this.H.away();this.el.classList.toggle('on',act);if(!act)return;const S=this.S,nm=a?BY[a.id].call:r?.name||'',ac=a?this.doing(a.id):this.life.who(this.id).map(b=>BY[b.id].call).join('、')||'没有人',wh=a?r?.name||'':'';
    if(nm!==this.nm.textContent)this.nm.textContent=nm;this.nm.style.setProperty('--c',a?BY[a.id].c:'#3a4a42');if(ac!==this.ac.textContent)this.ac.textContent=ac;if(wh!==this.wh.textContent)this.wh.textContent=wh;
    // 控制室里让开顶上那块翻牌屏
    this.el.style.top=!this.on&&S.V<460?R((84+(S.boardDy||0)-S.top)*S.px)+'px':'';if(show){this.el.classList.add('cp');this.shown=7;if(this.sv&&a){const k=nm+ac+wh;if(k!==this.sk&&!/^走过去/.test(ac)){this.sk=k;this.H.say(nm+'　'+ac,wh)}}}}
  bar(){this.b1.style.display=this.me?'':'none';this.b3.style.display=this.me?'':'none';this.b2.style.display=this.on?'':'none'}
}

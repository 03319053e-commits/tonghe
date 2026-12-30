// 每到整点，全站一起做一个梦。
// 入梦：眼皮合上，再睁开已经在别处；留下：不留的话，开场曲放完再过二十秒自己醒；醒来：眼皮再合一次。
// 主界面上去梦里的门是炉子边那台老收音机（radio.js）
import {Stage,load,cl,lerp} from './stage.js';
import {Cast,loadCast} from './cast.js';
import {A} from './scenes-a.js';
import {B} from './scenes-b.js';
import {STATION,visit,more,bye,SOLO as YOUNG,after} from './first.js';
import {Nine} from './nine.js';
import {Crew} from '../crew/talk.js';
import {store} from '../data/api.js';
import {mk} from '../scene/fx.js';
import {PC} from '../scene/room.js';
import {h,btn,iconCanvas} from '../ui/dom.js';
import {DREAM} from '../audio/tracks.js';
import {Log} from '../crew/log.js';
export const DREAMS=[...A,...B],BY=Object.fromEntries(DREAMS.map(d=>[d.id,d]));
BY[STATION.id]=STATION; // 气密门后面那一站。不算梦，不进收音机，也不会在整点轮到
export const src=id=>`assets/audio/d-${id}.mp3`;
const TAIL=20,HOUR=36e5,L=(a,b,t,u,v)=>lerp(u,v,cl((t-a)/(b-a),0,1)),ease=u=>u*u*(3-2*u);
// 眼皮合到几分：一段段走。合眼时先沉一下，挣扎着睁开一点，再合死；睁眼反过来
const LID={close:t=>t<.55?.62*ease(t/.55):t<1?L(.55,1,t,.62,.30):lerp(.30,1,ease(cl((t-1)/1.05,0,1))),open:t=>t<.7?lerp(1,.56,ease(t/.7)):t<1.05?L(.7,1.05,t,.56,.80):lerp(.80,0,ease(cl((t-1.05)/1.35,0,1)))};
class Talk extends Crew{
  constructor(S,ctx,blip){super(S,ctx,blip);this.said=store.get('dsaid',[]);this.pace=.82}
  remember(id){this.said=[id,...this.said.filter(x=>x!==id)].slice(0,240);store.set('dsaid',this.said)}
  // 先认出这是哪儿，再慢慢看。第九站不一样：几段话是排好的，说完就静着，走的时候再说一段
  open(id,W,n=0){this.stop();this.solo={};this.words=W;this.script=null;this.quick=false;if(BY[id].door){this.deck={p:[],d:[],w:[],v:[],a:[],b:[],n:[]};this.first=null;this.script=visit(n,this.said);this.quick=true;this.gap=2.6;this.local=0;return}this.deck={p:W.DREAM[id]||[],d:W.ANY,w:[],v:[],a:[],b:[],n:[]};const F=(W.FIRST[id]||[]).filter(t=>!this.said.includes(t.id));this.first=F[Math.random()*F.length|0]||null;this.gap=5.2;this.local=2}
  part(){this.script=[bye(this.said,this.sky?.())];if(!this.busy())this.gap=Math.min(this.gap,.8)}
  pick(){if(this.script){const t=this.script.shift();if(t||!this.stay?.())return t||null;return more(this.said)}if(this.first){const t=this.first;this.first=null;return t}return super.pick()}
  poke(id){const A=[...((this.script?YOUNG:this.words?.SOLO)?.[id]||[])];if(!A.length)return null;const P=this.solo[id]??=[];let L=A.map((s,i)=>[s,i]).filter(([,i])=>!P.includes(i));if(!L.length){P.length=0;L=A.map((s,i)=>[s,i])}const x=L[Math.random()*L.length|0];P.push(x[1]);if(P.length>A.length-1)P.shift();return x[0]}
}
export class Dreams{
  constructor(H){this.H=H;this.S=H.scene;this.o={auto:true,seen:[],bag:[],n:0,...store.get('dream',{})};this.stage=new Stage(this.S);this.cast=new Cast(this.S);this.view=false;this.on=false;this.ph=null;this.near=0;this.key=this.hour();this.pend=0;this.lid=0;this.mos=1;this.idle=0;this.words=null;
    this.talk=new Talk(this.cast,()=>({y:1981,hm:'',place:''}),H.voice);this.talk.rec=(w,s)=>Log.put('dsay',s,w);this.talk.stay=()=>this.stay;this.talk.sky=()=>this.nine.sent?this.nine.wk:'';this.stage.sfx=(n,v)=>H.sound.sfx(n,v);H.sound.onsong=()=>{if(this.view)this.last20()};this.build();this.nine=this.stage.nine=new Nine(this);this.preload=setTimeout(()=>{loadCast().catch(()=>{});this.lines()},2500)}
  save(){store.set('dream',{auto:this.o.auto,seen:this.o.seen,bag:this.o.bag,n:this.o.n})}
  lines(){return this.wp??=import('./lines.js').then(m=>this.words=m).catch(e=>{this.wp=null;throw e})}
  hour(n=Date.now()){const d=new Date(n);return Math.floor((n-d.getTimezoneOffset()*6e4)/HOUR)}
  // —— 钟 ——
  clock(){if(!this.pw&&this.H.powered())this.pw=performance.now();const n=Date.now(),d=new Date(n),ms=d.getMinutes()*6e4+d.getSeconds()*1e3+d.getMilliseconds(),left=HOUR-ms;this.near=this.o.auto&&left<6e4?1-left/6e4:0;const k=this.hour(n);
    if(k!==this.key){this.key=k;this.pip=0;if(this.o.auto&&ms<9e4&&!this.on&&!this.ph)this.pend=n+12e4}
    if(!this.o.auto){this.pend=0;return}
    // 报时：五短一长。先把要去的那个梦备好
    if(left<5600&&!this.pip&&this.free()){this.pip=1;this.nextId=this.draw();load(this.nextId,BY[this.nextId].bits).catch(()=>{});this.H.sound.pips?.(left)}
    if(this.pend){if(n>this.pend||document.hidden&&n>this.pend-6e4)this.pend=0;else if(this.free())this.fall(this.nextId||this.draw(),'clock')}}
  free(){return this.pw&&performance.now()-this.pw>2e4&&!document.hidden&&!this.H.open()&&!this.on&&!this.ph&&!this.H.saver.asleep}
  // 刚进门的头二十秒先让人看看屋子。下一个梦：十六张牌发完再洗，不连着重复
  draw(){let B=(this.o.bag||[]).filter(i=>BY[i]);if(!B.length){B=DREAMS.map(d=>d.id);for(let i=B.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[B[i],B[j]]=[B[j],B[i]]}if(B.at(-1)===this.last)B.unshift(B.pop())}const id=B.pop();this.o.bag=B;this.save();return id}
  // —— 入梦、换梦、醒来 ——
  fall(id,by='hand'){if(this.ph||!BY[id])return;const again=this.view,W=BY[id].door?1:0;this.pend=0;this.nextId=null;this.by=by;this.to=id;this.out=false;const C=BY[id];this.pack=Promise.all([load(id,C.bits),this.cast.ready(C.folk),this.lines()]);this.pack.catch(()=>{});this.H.close();document.body.classList.remove('quiet');document.body.classList.add('dreaming');this.card(false);this.ctl(false);this.on=true;if(!again)this.stay=by==='url';if(!W)this.H.sound.sfx('sleep');this.H.sound.sink?.();this.talk.stop();this.ph={k:'close',t:W?0:again||this.S.still?.9:0,w:W}}
  wake(){if(!this.view||this.ph)return;this.out=true;this.nine.close(1);this.card(false);this.ctl(false);this.talk.stop();this.H.sound.sink?.();this.ph=BY[this.id].door?{k:'close',t:0,w:2}:{k:'close',t:.75}}
  next(){const id=this.draw();this.fall(id===this.id?this.draw():id,'hand')}
  async land(){const k=this.ph;try{if(!this.out){const [L]=await this.pack;if(this.ph!==k)return;this.arrive(L)}else this.back();this.ph={k:'open',t:0,w:k.w}}catch(e){console.error(e);this.out=true;if(this.view)this.back();else{this.on=false;document.body.classList.remove('dreaming');this.H.sound.surface?.()}this.H.toast(k.w?'门后面没有声音。过一会儿再敲':'信号没有收清，梦断在半路上了',4200);if(k.w)this.H.door?.shut();this.ph={k:'open',t:.5,w:k.w}}}
  arrive(L){const S=this.S,H=this.H,C=BY[this.to];if(!this.view){this.keep={cam:S.cam,glide:S.glide};H.halt()}this.view=true;this.id=this.last=C.id;H.fit();S.camMax=this.stage.max();this.dir=Math.random()<.5?-1:1;S.cam=S.camT=C.door?0:-this.dir*Math.min(S.camMax*.42,120);S.drag=false;S.fk=0;this.idle=9;this.stage.set(C,L,this.cast);const n=C.door?store.get('first',0):0;this.talk.on=!!C.door||store.get('chat',true);this.talk.open(C.id,this.words,n);this.t0=0;this.down=0;this.hold=false;Log.put(C.door?'door':'dream',C.door?`${C.name}，${C.when}`:C.name);H.sound.dive?.(src(C.id),C.air,C.name,H.ear?.src==='sys');this.end=null;this.star();this.nine.leave();if(C.door){this.nine.enter(n);store.set('first',n+1)}else{if(!this.o.seen.includes(C.id))this.o.seen.push(C.id);this.o.n++;this.save()}document.body.classList.toggle('nine',!!C.door);this.names(C);this.shown=0;H.wakelock()}
  back(){const S=this.S,H=this.H;this.view=false;this.on=false;this.nine.leave();this.talk.stop();document.body.classList.remove('dreaming','nine');S.glide=H.saver.on&&!!this.keep?.glide;S.fk=0;H.fit();S.cam=S.camT=cl(this.keep?.cam||0,-S.camMax,S.camMax);H.resume();H.sound.surface?.();H.wakelock();this.woke=2.6;if(BY[this.last]?.door||H.door?.st==='in')H.door?.shut()}
  // —— 每帧 ——
  tick(dt){this.clock();const S=this.S,p=this.ph;if(p){p.t+=dt;if(p.w&&p.k!=='dark'){const u=p.k==='close'?cl(p.t/1.05,0,1):1-cl(p.t/1.5,0,1);this.lid=ease(u);this.mos=1;if(p.k==='close'&&p.t>=1.15){this.lid=1;p.k='dark';p.t=0}else if(p.k==='open'&&p.t>=1.5){this.ph=null;this.lid=0;if(this.view){this.t0=0;this.card(true)}}}else if(p.k==='close'){this.lid=S.still?cl((p.t-.9)/.9,0,1):LID.close(p.t);if(p.t>=2.05){this.lid=1;p.k='dark';p.t=0}}else if(p.k==='dark'){this.lid=1;if(p.t>(this.out?.25:.7)&&!p.go){p.go=1;this.land()}}
      else{const q=this.out?1.35:1;this.lid=S.still?1-cl(p.t/1.2,0,1):LID.open(p.t*q);this.mos=S.still?1:Math.max(1,Math.round(9-p.t*q*3.8));if(p.t*q>=2.4){this.ph=null;this.lid=0;this.mos=1;if(this.view){this.t0=0;this.card(true)}}}}
    if(this.woke>0&&!this.ph&&(this.woke-=dt)<=0)this.H.woke(BY[this.last]?.door?after(this.nine.o,store.get('sign','')):this.words?.WAKE,this.last);
    if(!this.view)return;this.t0+=dt;if(!this.ph)this.nine.tick(dt);if(this.nine.busy)this.idle=0;const auto=this.H.saver.on;this.cast.kitty.said=this.talk.cur?.w==='cat'?1:0;
    // 没人动就慢慢平移，像眼睛自己在看；说话的人不在画面里，就转过去看他
    if(S.drag){this.idle=0;S.glide=false}else this.idle+=dt;let turn=0;const w=!this.ph&&!S.drag&&!S.still&&this.idle>1.5&&this.talk.cur?.w,o=w&&(w==='cat'?this.cast.cat:this.cast.ops.find(o=>o.id===w));if(o){const m=Math.max(12,S.V/2-(S.V<330?68:46)),d=o.x-S.camT;if(Math.abs(d)>m){turn=1;this.dir=Math.sign(d);S.glide=true;S.camT=cl(S.camT+this.dir*dt*44,-S.camMax,S.camMax)}}
    if(!turn&&(this.idle>7||auto)&&!S.still&&!this.H.open()){S.glide=true;const m=Math.min(S.camMax,S.V<300?230:300)*(S.V<300?.9:.72);S.camT+=this.dir*dt*(S.V<300?5.2:6.2);if(S.camT>m){S.camT=Math.min(S.camT,S.camMax);this.dir=-1}if(S.camT<-m)this.dir=1}
    // 先看天，再看人；闲着的时候隔一阵又抬一次头
    const G=this.stage;if(!this.ph&&!this.hold&&!BY[this.id].door){if(this.t0>3.6&&!this.down){this.down=1;G.liftT=0;this.upAt=this.t0+34}if(this.down&&this.t0>this.upAt){const up=G.liftT<1&&!this.talk.busy();G.liftT=up?Math.min(110,Math.max(0,500-S.H)):0;this.upAt=this.t0+(up?13:36)}}
    if(!this.ph)this.talk.update(dt,!document.hidden);if(!this.ph)this.ending();
    if(this.shown>0&&(this.shown-=dt)<=0)this.ctl(false)}
  frame(dt){if(this.view){this.stage.frame(dt);this.S.home(1)}else this.S.frame(dt);if(this.mos>1)this.mosaic(this.mos);if(this.lid>0)this.ph?.w?this.wash(this.lid,this.ph.w,this.ph.k==='close'&&!this.out):this.lids(this.lid)}
  // 从门里走过去：那一头的光漫过来，盖满，再退下去。回来的时候是暗的。from：从门那儿漫开
  wash(v,w,from){const S=this.S,g=S.ctx,V=S.V+1,Hh=S.H,c=w===1?'#d9ab68':'#0a100f',E=8;S.home(1);const [dx,dy,dw,dh]=from&&this.H.door?this.H.door.rect():[V/2,Hh/2,0,0],X=dx+dw/2,Y=dy+dh/2,far=Math.hypot(Math.max(X,V-X),Math.max(Y,Hh-Y))||1,s=from?1.5:.25;const pt=n=>{this.wz??={};return this.wz[c+n]??=(()=>{const [q,x]=mk(4,4),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];x.fillStyle=c;for(let i=0;i<16;i++)if(B[i]<n)x.fillRect(i&3,i>>2,1,1);return g.createPattern(q,'repeat')})()};
    for(let y=0;y<Hh;y+=E){let x0=0,n0=-1;for(let x=0;x<=V+E;x+=E){const d=Math.hypot(x+E/2-X,y+E/2-Y)/far,n=x>V?-2:cl(Math.round((v*(1+s)-s*d)*16),0,16);if(n!==n0){if(n0>0){g.fillStyle=n0>15?c:pt(n0);g.fillRect(x0,y,x-x0,E)}x0=x;n0=n}}}}
  // 刚睁眼时看不清：先是大格子，再一级一级变细
  mosaic(n){const S=this.S,q=S.q,w=Math.ceil(S.V/n),k=Math.ceil(S.H/n);if(!this.mz||this.mz[0].width<w||this.mz[0].height<k)this.mz=mk(Math.ceil(S.V/2)+1,Math.ceil(S.H/2)+1);const [c,g]=this.mz;g.globalCompositeOperation='copy';g.drawImage(S.cv,0,0,S.V*q,S.H*q,0,0,w,k);S.home(1);S.ctx.drawImage(c,0,0,w,k,0,0,w*n,k*n)}
  lids(v){const S=this.S,g=S.ctx,W=S.V+1,Hh=S.H;S.home(1);if(v>=.995){g.fillStyle='#030506';g.fillRect(0,0,W,Hh);return}const e=1-v,mid=Hh*.56,up=mid*1.25*e,dn=(Hh-mid)*1.3*e,st=S.V>500?4:2,pt=n=>{this.dz??=[];return this.dz[n]??=(()=>{const [c,x]=mk(4,4),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];x.fillStyle='#030506';for(let i=0;i<16;i++)if(B[i]<n)x.fillRect(i&3,i>>2,1,1);return g.createPattern(c,'repeat')})()};
    const cv=x=>{const u=(x/W-.5)*2;return 1-u*u*(.62+.2*v)},bands=[['#030506',0],[pt(12),5],[pt(8),10],[pt(4),16]];for(const [f,o]of[...bands].reverse()){g.fillStyle=f;g.beginPath();for(let x=0;x<W;x+=st){const k=cv(x),a=Math.round(mid-up*k-6+o),b=Math.round(mid+dn*k+6-o);if(b<=a){g.rect(x,0,st,Hh);continue}if(a>0)g.rect(x,0,st,a);if(b<Hh)g.rect(x,b,st,Hh-b)}g.fill()}}
  // 曲子放完了：再待二十秒就醒。这二十秒里按钮留在画面上，想留下来得及
  last20(){if(this.stay||this.ph&&this.ph.k==='close')return;this.end=this.t0+TAIL;if(BY[this.id].door)this.talk.part();this.poke(TAIL+2)}
  // 没有声音的时候（不出声进来的、手机不让放、电脑里正放着别的），照曲子的长短估
  ending(){if(this.stay)return;if(this.end==null){const S=this.H.sound,d=(DREAM.find(t=>t.id==='d-'+this.id)?.dur||70)+1;if(this.t0>d&&!(S.on&&S.dream&&!S.dream.quiet&&S.playing&&S.ctx.state==='running'&&S.time()[0]>1))this.last20()}else if(this.t0>this.end&&!(BY[this.id].door&&this.talk.busy()&&this.t0<this.end+16))this.wake()}
  shot(){return{top:H=>Math.max(0,500-H)}}
  // 拖动时上下也能看
  look(dy,from){const m=Math.max(0,500-this.S.H);this.hold=true;this.stage.lift=this.stage.liftT=cl(from+dy,0,m)}
  // —— 画面上的字 ——
  build(){this.t1=h('div.no.s');this.t2=h('div.nm');this.t3=h('div.cp');this.cd=h('div.ttl',this.t1,this.t2,this.t3);this.bs=btn('留在梦里',()=>this.keepOn(),{cls:'dk'});this.sb=h('button.btn.dk.ic.star',{type:'button',onclick:()=>{const on=this.H.sound.star('d-'+this.id);this.star();this.poke(5);this.H.toast(on?'这首收进磁带了，在“配乐 → 收藏”里':'从收藏里拿掉了',2600)}});this.bn=btn('换一个梦',()=>{if(!this.ph)this.next()},{cls:'dk'});this.bb=btn('观测簿',()=>{if(!this.ph){this.nine.show(!this.nine.book);this.poke(6)}},{cls:'dk'});this.bw=btn('醒来',()=>this.wake(),{cls:'rd'});this.ct=h('div.ctl',this.bb,this.bs,this.bn,this.sb,this.bw);this.el=h('div#dream',this.cd,this.ct);document.body.append(this.el)}
  // 第九站没有“换一个梦”，也不叫醒来；多一本观测簿
  names(C){const d=!!C.door;this.bn.style.display=d?'none':'';this.bb.style.display=d?'':'none';this.bw.replaceChildren(d?'回去':'醒来');this.NM=d?['再坐一会儿','坐下了']:['留在梦里','留下了'];this.bs.replaceChildren(this.NM[+!!this.stay])}
  star(){const on=this.H.sound.fav.has('d-'+this.id),b=this.sb;b.replaceChildren(iconCanvas(on?'star':'star0',on?'#e8c272':'#b0a88e'));b.classList.toggle('on',on);b.title=on?'取消收藏这首曲子':'收藏这首曲子';b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(on))}
  keepOn(v=!this.stay){this.stay=v;this.bs.setAttribute('aria-pressed',v);this.bs.replaceChildren(this.NM[+!!v]);this.end=null;if(!v&&!this.H.sound.playing)this.end=this.t0+TAIL;this.H.wakelock();this.poke(v?2.6:5);if(v)this.H.toast(BY[this.id].door?'那就再坐一会儿。想走就点画面，再点“回去”':'那就待着。想回来就点画面，再点“醒来”',3200)}
  // 动了手，就当坐下了：不再到点就走
  sit(){this.stay=true;this.end=null;this.bs.setAttribute('aria-pressed','true');this.bs.replaceChildren(this.NM[1])}
  card(v){clearTimeout(this.ch);if(!v){this.cd.classList.remove('on');return}const C=BY[this.id];this.t1.textContent=C.when||`${C.kc} 千周`;this.t2.textContent=C.name;this.t3.textContent=C.cap;this.cd.classList.add('on');this.ch=setTimeout(()=>this.cd.classList.remove('on'),8500);this.bs.setAttribute('aria-pressed',!!this.stay);this.names(C);if(!this.H.saver.on)this.poke(9)}
  ctl(v){this.ct.classList.toggle('on',v);this.ct.inert=!v;if(!v)this.shown=0}
  poke(s=6){if(!this.view||this.ph&&this.ph.k!=='open')return;this.ctl(true);this.shown=s}
  // 点人说话，点别处叫出按钮
  hit(cx,cy){const S=this.S,x=cx/S.px,y=cy/S.px;if(this.nine.busy)return null;for(const id of this.cast.cat?['cat','lu','vera','lin','shen','qin','eino']:this.cast.ids){const p=this.cast.person(id);if(p&&Math.abs(x-p.x)<p.w&&y>p.y-2&&y<p.y+p.h+4)return id}const k=this.nine.hit(x-S.V/2+S.camW*PC,y+S.top);return k&&'n:'+k}
  // 鼠标停在什么上头：第九站里的东西会亮起名字
  hover(cx,cy){const id=this.view&&!this.ph?this.hit(cx,cy):null;this.nine.hl=id?.startsWith('n:')?id.slice(2):null;return id}
  tap(cx,cy){if(!this.view||this.ph)return;if(this.nine.close())return;const id=this.hit(cx,cy);if(id?.startsWith('n:')){this.nine.use(id.slice(2));return}if(id){this.talk.tap(id);if(id==='cat')this.H.sound.sfx('meow');return}if(this.shown>0&&!this.cd.classList.contains('on'))this.ctl(false);else this.poke()}
}

// 屏保：收起界面、关灯，自己换镜头，到点换站点；有人动一下就回来。
import {$,h,U,btn} from '../ui/dom.js';
import {store,prune} from '../data/api.js';
import {hm,loc,pad,sgn,wx,wxs,dir8,bft,coord} from '../data/words.js';
import {FlipClock} from './clock.js';
import {nextStop} from './tour.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
// shots 镜头；lamp 室内灯；clock 时钟；tour 巡回，every 每站几分钟；hear 跟着什么声音动；idle 几分钟没人动就开始（0 不自动）
// sleep 开始几分钟后熄灯（0 不熄）；dim 夜里调暗；move 鼠标一动就退出（不开的话，动一下先出两个按钮：翻值班记录、回控制室）；full 开始时进全屏
export const DEF={shots:'auto',lamp:'off',clock:'small',tour:'none',every:15,hear:'own',idle:5,sleep:0,dim:true,move:false,full:true,v:2};
const WEEK='日一二三四五六';
export class Saver{
  constructor(H){this.H=H;{const o=store.get('saver',{});if(o.v!==2)delete o.move;this.o={...DEF,...o,v:2}}this.on=false;this.asleep=false;this.last=Date.now();this.eat=0;this.shot=null;this.mv=[];
    for(const k of['pointermove','pointerdown','pointerup','click','keydown','wheel'])addEventListener(k,e=>this.input(k,e),{capture:true,passive:false});
    setInterval(()=>this.watch(),4000)}
  save(){store.set('saver',this.o)}
  // —— 进与出 ——
  watch(){const m=this.o.idle;if(m&&!this.on&&!document.hidden&&this.H.ready()&&Date.now()-this.last>m*6e4)this.start({by:'idle'})}
  input(k,e){const t=performance.now();this.last=Date.now();if(!this.on){if(t<this.eat&&k!=='pointermove'&&k!=='keydown'){e.stopPropagation();e.preventDefault()}return}
    if(t-this.t0<700)return;
    // 按钮和值班记录上的操作放过去
    const on=e.target?.closest?.('#svb,#svl');if(on&&!this.asleep){this.peek(k==='pointermove'?4:6);if(k==='keydown'&&e.key==='Escape'){e.stopPropagation();e.preventDefault();this.book(false)}return}
    if(k==='pointermove'){if(e.pointerType==='touch')return;const p=this.mp;this.mp=[e.screenX,e.screenY];if(!p)return;const d=Math.hypot(e.screenX-p[0],e.screenY-p[1]);this.mv=this.mv.filter(x=>t-x[0]<600);this.mv.push([t,d]);if(this.mv.reduce((a,x)=>a+x[1],0)>22){if(this.o.move&&!this.lg||this.asleep)this.stop();else this.peek(3.5)}return}
    if(k==='wheel'){if(this.o.move&&!this.lg||this.asleep)this.stop();else this.peek(3.5);return}
    if(k==='keydown'){if(/^(Shift|Control|Alt|Meta|CapsLock|Fn|Media|Audio|Brightness|Launch|Unidentified|Dead)/.test(e.key))return;e.stopPropagation();e.preventDefault();if(e.key==='f'||e.key==='F'){this.own=false;this.H.full.toggle();return}if(e.repeat)return;if((e.key==='l'||e.key==='L')&&!this.asleep){this.book();return}if(this.lg&&e.key==='Escape'){this.book(false);return}if(e.key==='Tab'&&!this.asleep){this.peek(8);this.bar.querySelector('button').focus();return}this.stop();return}
    // 点一下：开着记录就合上；手机上头一下先出按钮，再点别处才回去
    if(k==='pointerdown'){e.stopPropagation();e.preventDefault();this.eat=t+600;if(this.lg&&!this.asleep){this.book(false);this.peek(3);return}if(e.pointerType==='touch'&&!this.up&&!this.asleep){this.peek(5);return}this.stop()}else if(k==='click'||k==='pointerup'){e.stopPropagation();e.preventDefault()}}
  // —— 按钮和值班记录 ——  不退出屏保也能翻
  peek(s){if(!this.on||!this.bar)return;this.bar.classList.add('on');this.bar.inert=false;this.up=true;document.body.classList.add('peek');clearTimeout(this.pt);this.pt=setTimeout(()=>{this.up=false;this.bar?.classList.remove('on');if(this.bar)this.bar.inert=true;document.body.classList.remove('peek')},s*1000)}
  book(v=!this.lg){if(!this.on)return;if(!v){this.sh?.stop();this.sh=null;this.lg?.remove();this.lg=null}else if(!this.lg){const pg=h('div.duty.nite',{role:'log','aria-live':'off',tabIndex:0});this.lg=h('div#svl',h('header',h('span','值班记录'),btn('',()=>this.book(false),{cls:'dk ic',icon:'x',title:'合上'})),pg);document.body.append(this.lg);this.sh=this.H.sheet(pg,{max:120});requestAnimationFrame(()=>this.sh?.end())}this.bk?.setAttribute('aria-pressed',!!this.lg);document.body.classList.toggle('book',!!this.lg);this.place()}
  start({by='hand',full}={}){const H=this.H,S=H.scene;if(this.on||!H.ready(true))return;H.close();this.on=true;this.by=by;this.t0=performance.now();this.asleep=false;this.mp=null;this.mv=[];
    this.keep={cam:S.cam,lamp:S.lampI,place:H.app.place,view:{...H.app.view},quiet:document.body.classList.contains('quiet')};
    const c=document.body.classList;c.remove('quiet');c.add('saver');const want=full??(by==='hand'&&this.o.full);this.own=false;if(want&&!H.full.el()&&H.full.can()){this.own=true;Promise.resolve(H.full.enter()).catch(()=>{this.own=false})}
    if(this.o.hear!=='off'&&H.ear.kind==='off')H.ear.open('own'); // 选了电脑里的声音但还没接上，就先跟站内配乐
    this.build();this.lamps(this.o.lamp);this.seen=[H.app.place?.name];this.hopAt=this.t0+this.o.every*6e4*(this.o.tour==='none'?1/0:by==='url'?.02:.12);this.bag={};this.wt=0;const hm=H.home?.();this.life=!!hm&&(this.o.shots==='life'||hm.on);if(this.life){this.shot=null;H.fit();hm.show(true)}else this.cut(this.pick('open'),true);H.wake();H.onstart?.()}
  stop(){if(!this.on)return;const H=this.H,S=H.scene,K=this.keep;this.book(false);this.on=false;const lf=this.life;this.life=false;clearTimeout(this.pt);this.up=false;document.body.classList.remove('peek');this.bar?.remove();this.bar=null;this.last=Date.now();this.shot=null;this.tr=null;S.veil=0;S.noBoard=false;S.pad=null;S.glide=false;S.fk=0;this.sp=null;document.body.classList.remove('saver');if(this.asleep){this.asleep=false;H.sound.wake();H.sound.fade(1)}
    this.el?.remove();this.el=null;clearTimeout(this.lt);S.desk=S.bits?.dark?1:0;if(S.lampI!==K.lamp)this.light([[.4,60],[.1,90],[K.lamp,0]]);
    if(H.ear.kind==='own')H.ear.open('off');if(this.touring){this.touring=false;Object.assign(H.app.view,K.view);H.setPlace(K.place,true)}
    H.fit();if(!H.dreaming?.()&&!lf)S.cam=S.camT=K.cam;if(lf)H.home().show(false);if(this.own&&H.full.el())H.full.leave();this.own=false;H.wake();H.onstop?.()}
  // —— 灯 ——
  light(L){clearTimeout(this.lt);const S=this.H.scene,[v,w]=L[0];S.setLamp(v);this.H.sound.sfx('tube');if(L.length>1)this.lt=setTimeout(()=>this.light(L.slice(1)),w)}
  dark(){const o=this.o.lamp;return o==='off'||o==='night'&&(this.H.scene.env?.night??1)>.5}
  lamps(){const S=this.H.scene,d=this.dark();this.isDark=d;S.desk=d?1:0;if(d&&S.lampI>.05)this.light([[.55,140],[.75,90],[.2,170],[0,0]]);else if(!d&&S.lampI<.95)this.light([[.4,60],[.1,90],[1,0]])}
  // —— 镜头 ——
  // 近景：放大到窗子或一台仪器占满画面。返回交给引擎的取景参数
  frame(){const s=this.shot;return s?{s:s.s,top:s.top,pad:2,hide:s.hide}:null}
  list(){const S=this.H.scene,st=$('#stage'),d=devicePixelRatio||1,dw=st.clientWidth*d,dh=st.clientHeight*d,s0=S.s0||S.s,tall=dh>dw*1.05,zoom=r=>cl(Math.round(dh/r),s0,Math.max(s0,Math.floor(dw/(tall?172:250))));
    const near=zoom(tall?330:226),mid=zoom(tall?420:300),at=y=>H=>y-H/2,L=[],o=this.o.shots,mus=this.H.scene.pulse.on,dk=this.dark(),add=(id,w,x)=>L.push({id,w,...x});
    const room=(id,w,a,b,t)=>add(id,w,{s:0,top:H=>H>=560?0:H>=400?Math.max(0,Math.min(466-H,60)):466-H,cam:[a,b],dur:t,talk:1});
    if(o==='still')return[{id:'still',w:1,s:0,top:null,cam:[S.cam,S.cam],dur:1e9,talk:1}];
    if(o!=='win'){room('room',3,-420,240,[52,72]);room('room2',2,560,40,[44,60]);room('room3',1.4,-760,-240,[44,60])}
    if(o!=='room'){const c=tall?[-820,-170,170,820]:[-760,-130,130,760];c.forEach((x,i)=>add('win'+i,o==='win'?1:mus?1.5:1.1,{s:near,top:at(tall?204:212),cam:[x-120*(i%2?-1:1),x+120*(i%2?-1:1)],dur:[36,54],hide:1,out:1}));if(mid<near||o==='win'){const m=(id,w,a,b)=>add(id,w,{s:mid,top:at(tall?252:264),cam:[a,b],dur:[40,58],hide:1,talk:1});m('mid',2,-150,230);if(o!=='win'){m('mid2',1.2,-620,-330);m('mid3',1.2,360,640)}}}
    if(o==='auto'){const v=(id,w,x,y=386,k={})=>add(id,w,{s:near,top:at(tall?y-20:y),cam:[x-9,x+9],dur:[15,24],talk:1,hide:1,dev:1,...k});v('radar',1.3,0);v('main',1,-262);v('space',.8,-518);v('upper',.6,-716);v('astro',.5,-935,362);v('paper',dk?.5:1,232);v('cat',1.1,278,362);if(this.H.scene.live.chartMini)v('chart',dk?.4:.9,460);v('air',.5,886);if(mus)v('tape',1.6,1187,380);v('stove',1,1322,380);if(!dk)v('door',.5,-1300,330,{talk:0});v('map',.8,1383,196,{talk:0})}
    return L}
  pick(why){const L=this.list(),B=this.bag,p=this.shot;for(const s of L){let w=s.w/(1+(B[s.id]||0)*1.6);if(p&&s.id===p.id)w=L.length>1?0:1;if(p?.dev&&s.dev)w*=.25;if(why==='open'||why==='hop')w=/room$|room2|win1|win2|still/.test(s.id)?w:0;s.q=w}
    let r=Math.random()*L.reduce((a,s)=>a+s.q,0),x=L.find(s=>(r-=s.q)<0)||L[0];B[x.id]=(B[x.id]||0)+1;if(Object.values(B).reduce((a,b)=>a+b,0)>14)for(const k in B)B[k]*=.4;const T=Array.isArray(x.dur)?rnd(...x.dur):x.dur;return{...x,T,t:0,flip:Math.random()<.5&&!x.dev}}
  cut(s,now){if(now){this.set(s);return}this.tr={to:s,t:0,a:1}}
  set(s){const S=this.H.scene;this.shot=s;if(s.flip)s.cam=[s.cam[1],s.cam[0]];S.noBoard=!!s.hide;S.glide=s.id!=='still'&&!S.still;this.H.fit();const m=S.camMax;s.c=s.cam.map(x=>cl(x,-m,m));S.cam=S.camT=s.c[0];
    // 匀速平移，并把速度凑成窗墙隔整数帧挪一步，步子才均匀；多留几秒，换镜头时不会先停住
    const n=Math.abs(s.c[1]-s.c[0])/1.9*S.q,r=n/(s.T+3),R=[60,30,20,15,12,10,7.5,6,5,4,3].reduce((a,b)=>Math.abs(Math.log(b/r))<Math.abs(Math.log(a/r))?b:a);s.pan=s.id==='still'||n<1?1e9:n/R;if(s.pan<1e8)s.T=Math.max(8,s.pan-3)}
  // 梦醒了，从头挑一个镜头
  again(){if(!this.on||this.life)return;this.tr=null;this.set(this.pick('open'))}
  refit(){if(this.shot){const u=this.shot;this.list().forEach(s=>{if(s.id===u.id){u.s=s.s;u.top=s.top}})}}
  // —— 每帧 ——
  tick(dt){if(!this.on)return;const S=this.H.scene,s=this.shot,t=performance.now(),dm=this.H.dreaming?.();
    // 防烧屏的挪动也慢慢来：大约一秒挪一个屏幕点
    if(this.goal&&t>(this.spAt||0)){const c=this.sp||=[0,0],u=1/S.s;let m=0;for(const i of[0,1]){const d=this.goal[i]-c[i];if(d){m=1;c[i]=Math.abs(d)<=u*1.01?this.goal[i]:c[i]+Math.sign(d)*u}}if(m){this.spAt=t+800;S.shift(c);if(this.lg)this.lg.style.transform=`translate(${(c[0]*S.px).toFixed(1)}px,${(c[1]*S.px).toFixed(1)}px)`}}
    if(dm){S.veil=0;this.tr=null;if(t>this.nextUi){this.nextUi=t+Math.min(500,6e4-Date.now()%6e4+8);this.ui(t)}if(this.fc?.busy&&this.o.clock!=='off')this.fc.step(dt);return}
    if(this.tr){const q=this.tr;q.t+=dt;if(q.a){S.veil=cl(q.t/.42,0,1);if(q.t>=.46){q.a=0;q.t=0;this.set(q.to)}}else{S.veil=1-cl(q.t/.7,0,1);if(q.t>=.7){this.tr=null;S.veil=0}}}
    if(s){s.t+=dt;if(s.c&&s.id!=='still')S.cam=S.camT=lerp(s.c[0],s.c[1],S.still?.5:cl(s.t/s.pan,0,1));
      // 有拍子就等到拍子上再切
      if(s.t>s.T&&!this.tr&&(!S.pulse.b?.ok||S.pulse.tick||s.t>s.T+2))this.cut(this.pick())}
    if(this.isDark!==this.dark())this.lamps();
    if(t>this.nextUi){this.nextUi=t+Math.min(500,6e4-Date.now()%6e4+8);this.ui(t)}
    // 翻页钟：拍到底时轻轻一响；正听着电脑里的音乐就不出声
    if(this.fc?.busy&&this.o.clock!=='off'){const k=this.fc.step(dt);if(k&&!this.H.ear.ext)this.H.sound.sfx('flip',this.o.clock==='big'?1:.7)}
    if(t>this.hopAt)this.hop(t)}
  // —— 巡回 ——
  // 追雨雪要先有全球站网的资料：没到就等，等一分半钟还没有，先按各地轮流
  hop(t){const H=this.H,a=H.app;if(this.o.tour==='wet'&&!a.wd?.v&&this.wt++<6){H.world?.();this.hopAt=t+15e3;return}this.wt=0;this.hopAt=t+this.o.every*6e4;const p=nextStop(this.o.tour,a.wd?.v,this.seen);if(!p)return;if(!this.touring){this.touring=true;Object.assign(a.view,{time:'live',wx:'live',aurora:'live',rg:'auto',rv:'',se:-1})}
    this.seen=[p.name,...this.seen].slice(0,40);prune(30);if(!this.life)this.cut(this.pick('hop'));H.setPlace(p,true);this.wantCap=p.name}
  // —— 画面上的字 ——
  build(){this.el?.remove();this.fc=new FlipClock();this.fc1=true;const c=this.cv=this.fc.c,d=this.ln=h('div'),k=this.ck=h('div.ck',c,d),m=this.cap=h('div.cap');this.el=h('div#sv',{'aria-hidden':'true'},h('div.dim'),m,k);this.bar?.remove();this.bk=btn('值班记录',()=>this.book(),{cls:'dk',icon:'log',pressed:false,title:'值班记录（L）'});this.bar=h('div#svb',this.bk,btn('回控制室',()=>{const d=this.H.dreaming?.();this.stop();if(d)this.H.rouse?.()},{cls:'rd'}));this.bar.inert=true;document.body.append(this.el,this.bar);this.nextUi=0;this.corner=this.H.scene.crew?.on?3:0;this.zz=false;this.moveAt=performance.now()+rnd(3,4.5)*6e4;this.track=null;this.key='';this.place()}
  place(){const k=this.ck,c4=this.corner%4,i=this.lg?innerWidth<innerHeight?c4<2?5-c4-2:c4:c4===1?0:c4===2?3:c4:c4,x=Math.round(rnd(0,10)),y=Math.round(rnd(0,10));if(!k)return;const m=(v,q)=>`calc(max(var(--u)*${v},${q}) + var(--u)*${i?x:0})`;k.style.cssText=(i===0||i===3?'left:':'right:')+m(16,'5vw')+';'+(i<2?'bottom:':'top:')+`calc(max(var(--u)*16,5.5vh) + env(safe-area-inset-${i<2?'bottom':'top'},0px) + var(--u)*${i?y:0})`;k.classList.toggle('r',i===1||i===2);this.cap.classList.toggle('top',i<2)}
  say(a,b,ms=8000){const c=this.cap;if(!c)return;c.replaceChildren(h('div',a),b?h('div.s',b):'');c.classList.add('on');clearTimeout(this.ct);this.ct=setTimeout(()=>c.classList.remove('on'),ms)}
  ui(t){const H=this.H,a=H.app,o=this.o,n=a.now,p=a.place,now=Date.now(),D=new Date(now),off=-D.getTimezoneOffset()*60,T=hm(now,off),night=H.scene.env?.night??1;
    // 防烧屏：钟隔几分钟换个角，整幅画面每分钟挪一个像素
    const zz=!!this.H.dreaming?.(),mv=(ms,f)=>{this.moveAt=t+rnd(3.5,5)*6e4;clearTimeout(this.mt);this.ck.classList.add('off');this.mt=setTimeout(()=>{if(!this.on)return;f();this.place();this.ck.classList.remove('off')},ms)};
    // 站里人会说话，梦里人站在下面，钟都只待在上面两个角；入梦时等梦的名字淡掉再出来
    const hi=zz||!!H.scene.crew?.on;if(zz!==this.zz){this.zz=zz;mv(zz?14500:900,()=>{this.corner=hi?3:0})}else if(t>this.moveAt)mv(900,()=>{this.corner=hi?this.corner%4===3?2:3:this.corner+1})
    const m=Math.floor((t-this.t0)/6e4);if(m!==this.pm){this.pm=m;const P=[[0,0],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[2,-1],[2,0],[2,1],[2,2],[1,2],[0,2],[-1,2],[-2,2],[-2,1],[-2,0],[-2,-1],[-2,-2],[-1,-2],[0,-2],[1,-2],[2,-2]],L=P.length,i=m%(2*L-2);this.goal=P[i<L?i:2*L-2-i]}
    const big=o.clock==='big';this.ck.style.display=o.clock==='off'?'none':'';
    if(o.clock!=='off'){const c=this.fc;c.layout(big,Math.floor(innerWidth/U),Math.round(night*4)/4);const q=c.w+'x'+c.h+'x'+U;if(q!==this.key){this.key=q;this.cv.style.width=c.w*U+'px';this.cv.style.height=c.h*U+'px'}if(c.time(D,this.fc1&&!H.scene.still)&&!this.fc1)H.flaps();this.fc1=false;if(H.scene.still)while(c.busy)c.step(1)
      const other=n&&Math.abs(a.off-off)>=900?'　当地 '+hm(now,a.off):'';const L1=`${D.getMonth()+1}月${D.getDate()}日 星期${WEEK[D.getDay()]}`,L2=p?p.name+(n?`　${sgn(n.temp)}℃　${wxs(n.code)}`:'')+other:'';const s=this.zz?[L1]:big?[L2]:[L1+(p&&n&&!other?'　'+sgn(n.temp)+'℃ '+wxs(n.code):''),other?L2:''];const j=s.join('|');if(j!==this.lk){this.lk=j;this.ln.replaceChildren(...s.filter(Boolean).map(x=>h('div',x)))}}
    // 曲名、到站
    const tr=H.sound.playing&&!H.dreaming?.()?H.sound.track:null;if(tr?.id!==this.track){this.track=tr?.id;if(tr&&!this.wantCap)this.say('♪ '+tr.name,tr.note)}
    if(this.wantCap&&n&&p?.name===this.wantCap&&H.scene.shut<.4){this.wantCap='';this.say(p.name+'　'+hm(now,a.off),`${wx(n.code)}　${sgn(n.temp)} ℃　${n.wspd<.3?'静风':dir8(n.wdir)+'风 '+bft(n.wspd)+' 级'}　${coord(p.lat,p.lon)}`,11000)}
    // 夜里调暗：看本机时间
    const hr=D.getHours()+D.getMinutes()/60,dm=o.dim&&(hr>=22.5||hr<6.5);this.el.firstChild.style.opacity=dm?.2:0;
    if(o.sleep&&!this.asleep&&t-this.t0>o.sleep*6e4)this.rest()}
  // 定时熄灯：画面全黑、声音淡出、放开屏幕常亮，让系统自己关屏
  rest(){this.asleep=true;this.el.classList.add('gone');this.H.sound.fade(0);this.H.wake();setTimeout(()=>{if(this.asleep)this.H.ear.kind==='own'&&this.H.sound.hush()},7000)}
}
// —— 直接打开就是屏保的网址 ——
const KEYS={shots:'auto',lamp:'off',clock:'small',tour:'none',every:15,dim:true};
export function link(o,place,view){const u=new URL(location.href);u.search='';u.hash='';const q=u.searchParams;q.set('saver','1');for(const k in KEYS){const v=o[k];if(v!==KEYS[k])q.set(k,v===true?1:v===false?0:v)}if(place)q.set('at',[place.lat.toFixed(3),place.lon.toFixed(3),place.name,place.cc||''].join(','));if(view&&view.rg!=='auto'){q.set('rg',view.rg+(view.rv?'.'+view.rv:''));if(view.se>=0)q.set('se',view.se)}return u.href}
export function parse(){const q=new URLSearchParams(location.search);if(!q.has('saver'))return null;const o={};for(const k in KEYS)if(q.has(k)){const v=q.get(k),d=KEYS[k];o[k]=typeof d==='number'?cl(+v||d,2,240):typeof d==='boolean'?v!=='0':v}const a=(q.get('at')||'').split(','),la=+a[0],lo=+a[1],r=(q.get('rg')||'').split('.');
  return{o,place:a.length>=3&&isFinite(la)&&isFinite(lo)&&Math.abs(la)<=90&&Math.abs(lo)<=180?{lat:la,lon:lo,name:a[2].slice(0,20)||'站点',cc:/^[A-Z]{2}$/.test(a[3]||'')?a[3]:''}:null,rg:r[0]||'',rv:r[1]||'',se:q.has('se')?+q.get('se'):-1}}

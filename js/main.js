// 第七测候所：启动、数据调度、场景与界面的连接
import {loadScene,loadFolk} from './scene/assets.js';
import {Scene} from './scene/engine.js';
import {NAMES} from './scene/devices.js';
import {$,h,setU,U,btn,toast,iconCanvas,Px} from './ui/dom.js';
import * as FR from './ui/frame.js';
import * as PA from './ui/panels-a.js';
import * as PB from './ui/panels-b.js';
import * as PC from './ui/panels-c.js';
import {crew as crewPanel} from './ui/panel-crew.js';
import {Crew} from './crew/talk.js';
import {Win} from './crew/window.js';
import {BY} from './crew/cast.js';
import * as D from './data/api.js';
import * as RD from './data/radar.js';
import * as A from './data/astro.js';
import {wx,wxs,isRain,isSnow,isSleet,wxAmt,dir8,bft,hm,loc,pad,sgn} from './data/words.js';
import {guess,tzOf,tzOff} from './data/zones.js';
import {Sound} from './audio/sound.js';
import {Ear} from './audio/ear.js';
import {Saver,parse as saverUrl} from './saver/saver.js';
import {saverPanel} from './ui/panel-saver.js';
import {logPanel,sheet} from './ui/panel-log.js';
import {photoPanel} from './ui/panel-photo.js';
import {Log} from './crew/log.js';
import {describe,palette,TINT,HAZE} from './view/where.js';
import {MEALS} from './scene/folk.js';
import {FEED} from './crew/lines.js';
import {here} from './crew/era.js';
import {paint} from './view/client.js';
import {Dreams} from './dream/index.js';
import {radio} from './dream/radio.js';
import {Door} from './scene/door.js';
import {Home} from './home/index.js';
import {homePanel} from './ui/panel-home.js';
import {Obs} from './obs/index.js';
import {Bits} from './obs/bits.js';

const P={};for(const p of [PA.main,PA.recorder,PA.telex,PA.alert,PB.radar,PB.chart,PB.upper,PC.space,PC.astro,PC.air,PC.history,PC.map,PC.link,PC.tape,PC.window_,PC.station,PC.dir,crewPanel,logPanel,photoPanel,saverPanel,radio,homePanel])P[p.id]=p;
const app={place:null,now:null,
  // 站点时区（秒）。预报还没到时先估：和本机所在时区相近就用本机的，否则按经度
  get off(){const p=this.place;if(this.now)return this.now.off;const z=tzOff(tzOf(p));if(z!=null)return z;if(p?.off!=null)return p.off;const b=-new Date().getTimezoneOffset()*60;return!p||Math.abs(p.lon/15-b/3600)<2.6?b:Math.round(p.lon/15)*3600},get offSure(){return!!(this.now&&!this.fcAlt||tzOf(this.place)||this.place?.off!=null)},
  view:{time:'live',wx:'live',aurora:'live',rg:'auto',rv:'',se:-1,...D.store.get('view',{})},rdR:D.store.get('rdR',150)};
Log.now=()=>({t:Date.now(),o:app.off,p:app.place?.name||''});
const sound=new Sound(),scene=new Scene($('#scene')),ear=new Ear(sound);sound.auto=D.store.get('auto',true);
let open=null,openId=null,powered=false,back=null,home=null,obs=null;
const inert=v=>{const b=$('#bar');b.inert=v;for(const x of b.children)if(x.id!=='tab')x.inert=Fold.on;const g=$('#gate');if(g)g.inert=!!openId};
// 底下的工具条可以收起来：点它上沿的小把手，或者按 M。收着的时候把手留在画面底边上，下次来还是收着
const Fold={on:D.store.get('fold',false),show(){const b=$('#tab'),v=Fold.on;document.body.classList.toggle('fold',v);b.replaceChildren(iconCanvas(v?'up':'down'),v?h('span','菜单'):'');b.title=v?'打开菜单（M）':'收起菜单（M）';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',String(!v));inert(!powered||!!openId)},
  set(v=!Fold.on){Fold.on=v;D.store.set('fold',v);Fold.show();sound.sfx('btn');if(scene.L){fit();lt=-1e9}}};

// ================= 界面 =================
const ui={scene,sound,ear,toast,get dreams(){return dream},get home(){return home},get obs(){return obs},
  save(){D.store.set('view',app.view);D.store.set('rdR',app.rdR);D.store.set('mix',sound.mix);D.store.set('auto',sound.auto)},
  sfx:(n,v)=>sound.sfx(n,v),
  open(id,again){if(!openId)back=document.activeElement;if(id==='board')id='station';if(id==='clocks')id='astro';const p=P[id];if(!p)return;if(id==='cat')return;open?.close?.();openId=id;scene.hl=null;const dock=FR.layout();$('#panel').classList.toggle('left',!home?.on&&!!scene.focus(id,dock/2/scene.px));fontBtns();if(!again)sound.sfx('open');const b=$('#body');b.replaceChildren();b.scrollTop=0;$('#ptitle').textContent=p.title;const nav=PC.ORDER.includes(id);$('#pprev').style.display=$('#pnext').style.display=nav?'':'none';$('#veil').classList.add('on');{const c=$('#panel').classList;if(!c.contains('on')){c.add('in');setTimeout(()=>c.remove('in'),320)}c.add('on')}document.body.classList.add('paneled');inert(true);open=p.build(app,ui);b.append(open.el);Px.settle();if(!again)$('#pclose').focus({preventScroll:true})},
  close(){if(!openId)return;open?.close?.();open=null;openId=null;$('#veil').classList.remove('on');$('#panel').classList.remove('on');document.body.classList.remove('paneled');$('#body').replaceChildren();inert(!powered);if(back?.isConnected&&back!==document.body)back.focus({preventScroll:true});back=null;sound.sfx('close');if(fitH!==innerHeight)fit()},
  step(d){const i=PC.ORDER.indexOf(openId);if(i>=0)ui.open(PC.ORDER[(i+d+PC.ORDER.length)%PC.ORDER.length])},
  quiet(){document.body.classList.add('quiet');toast('点一下画面恢复界面',2600)},
  setPlace(p){setPlace(p);ui.close()},need:k=>need(k),refresh:f=>refresh(f),applyView,scenery:()=>View.sync(),full:()=>Full.toggle(),canFull:()=>Full.can(),get saver(){return saver},voice:(w,s,n)=>voice(w,s,n),cat:{list:()=>Meals.list(),feed:()=>feed(),wear:()=>Wear.t},mini(){app.mini=PB.mini(app);live()}};
const update=()=>{try{open?.update?.()}catch(e){console.error(e)}live()};

// ================= 全屏 =================
// 标准接口之外兼顾 iPad 的 webkit 前缀；iPhone 的浏览器不给网页全屏，只能从主屏幕图标打开
const Full={el:()=>document.fullscreenElement||document.webkitFullscreenElement||null,app:()=>navigator.standalone===true||matchMedia('(display-mode:standalone)').matches&&!Full.can(),can(){const e=document.documentElement;return!!(e.requestFullscreen||e.webkitRequestFullscreen)&&(document.fullscreenEnabled??document.webkitFullscreenEnabled??true)},
  enter(){const e=document.documentElement;return e.requestFullscreen?e.requestFullscreen({navigationUI:'hide'}):e.webkitRequestFullscreen()},leave(){try{return(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}},
  async toggle(){if(!Full.can()){toast(/iPhone|iPod/.test(navigator.userAgent)?'iPhone 的浏览器不允许网页全屏。点“分享”，选“添加到主屏幕”，从桌面图标打开就是全屏':'这个浏览器或窗口不允许网页全屏',7000);return}
    try{await(Full.el()?Full.leave():Full.enter())}catch{toast('没能进入全屏，再点一次试试')}},
  lock:null,async wake(){try{if((Full.el()||saver.on||dream.on)&&!saver.asleep&&!document.hidden){if(!Full.lock||Full.lock.released)Full.lock=await navigator.wakeLock?.request('screen')}else{const l=Full.lock;Full.lock=null;await l?.release()}}catch{}},
  t:0,stir(){const c=document.body.classList;c.remove('idle');clearTimeout(Full.t);if(Full.el())Full.t=setTimeout(()=>{if(!document.activeElement?.matches('#bar :focus-visible'))c.add('idle')},4200)},
  change(){const on=!!Full.el();document.body.classList.toggle('fs',on);const b=$('#bfs');if(b){b.replaceChildren(iconCanvas(on?'unfull':'full'),h('span',on?'退出':'全屏'));b.title=on?'退出全屏（F）':'全屏（F）';b.setAttribute('aria-label',b.title)}Full.stir();Full.wake();if(scene.L)fit();if(!on&&saver.on&&saver.own)saver.stop()}};
for(const k of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(k,()=>Full.change());
for(const k of['pointermove','pointerdown','keydown'])addEventListener(k,()=>{if(document.body.classList.contains('fs'))Full.stir()},{capture:true,passive:true});

function buildChrome(){const bar=$('#bar');const st=btn('',()=>ui.open('station'),{icon:'station'});st.id='bst';const mu=btn('配乐',()=>{if(!sound.on){sound.start();sound.first()}ui.open('tape')},{icon:'note'});bar.append(st,btn('仪器',()=>ui.open('dir'),{icon:'list'}),Object.assign(btn('起居',()=>ui.open('home'),{icon:'bed',title:'起居：谁在哪儿，跟着谁走（H）'}),{id:'bhm'}),mu,btn('窗景',()=>ui.open('window'),{icon:'win'}),Object.assign(btn('屏保',()=>ui.open('saver'),{icon:'moon',title:'屏保（S 直接开始）'}),{id:'bsv'}));bar.prepend(h('button#tab',{type:'button',onclick:()=>Fold.set()}));if(!Full.app())bar.append(Object.assign(btn('全屏',Full.toggle,{icon:'full',title:'全屏（F）'}),{id:'bfs'}));
  const fb=(id,t,l,s)=>Object.assign(btn(t,()=>FR.font(s),{cls:'dk',title:l}),{id});FR.initFrame({onsize:()=>{if(openId&&!home?.on)scene.focus(openId,FR.layout()/2/scene.px,$('#panel').classList.contains('left'))},onfont:fontBtns,onclose:ui.close});
  $('#phead').append(h('h2',h('span#ptitle')),fb('psml','字-','字小一点',-1),fb('pbig','字+','字大一点',1),Object.assign(btn('',()=>ui.step(-1),{cls:'dk ic',icon:'left',title:'上一台仪器'}),{id:'pprev'}),Object.assign(btn('',()=>ui.step(1),{cls:'dk ic',icon:'right',title:'下一台仪器'}),{id:'pnext'}),Object.assign(btn('',ui.close,{cls:'rd ic',icon:'x',title:'关闭'}),{id:'pclose'}));$('#veil').addEventListener('click',ui.close);Fold.show()}
const fontBtns=()=>{const f=FR.fontState();$('#psml').setAttribute('aria-disabled',f.small);$('#pbig').setAttribute('aria-disabled',f.big)};
const barName=()=>{const b=$('#bst span');if(b)b.textContent=app.place.name;else $('#bst').append(h('span',app.place.name))};

// ================= 站点与数据 =================
function setPlace(p,tour){const c={name:p.name,lat:+(+p.lat).toFixed(4),lon:+(+p.lon).toFixed(4),cc:p.cc||'',country:p.country||'',admin:p.admin||'',off:p.off,tz:p.tz||tzOf(p)||undefined};const same=app.place&&app.place.lat===c.lat&&app.place.lon===c.lon;if(app.place&&!same&&!tour){const r=[app.place,...(D.store.get('recent')||[])].filter((x,i,a)=>x.name!==c.name&&a.findIndex(y=>y.name===x.name)===i).slice(0,8);D.store.set('recent',r)}app.place=c;if(!tour)D.store.set('place',c);if(!same)for(const k of['fc','now','obs','met','air','up','fd','ov2','hist','mini'])app[k]=null;if(!same){app.fcAlt=app.fcStale=false;app.fcWhy='';for(const k of['err','upErr','airErr','histErr','fdErr'])app[k]='';scene.live.radar=null;scopeK=''}barName();flaps();live();if(!same){View.hold();refresh(true);if(powered){if(!tour)toast('正在切换到'+c.name);moved=true;Log.put('go','转到'+c.name+'守听')}}else applyView()}
let moved=false;const tasks={};
const run=(k,fn,ms)=>{const t=tasks[k];const key=app.place.lat+','+app.place.lon;if(t&&t.key===key&&t.busy)return t.p;if(t&&t.key===key&&t.at&&ms&&Date.now()-t.at<(typeof ms==='function'?ms():ms))return t.p;const pl=app.place;const o=tasks[k]={key,busy:true,at:Date.now()};o.p=(async()=>{try{await fn(pl,()=>app.place===pl)}catch(e){if(app.place===pl)o.at=0}finally{o.busy=false}if(app.place===pl)update()})();return o.p};
const T={
  // 主来源不可用、存档又超过一个半小时，就换 MET Norway 顶上
  fc:async(p,ok)=>{let r,why='';try{r=await D.forecast(p);if(r.stale){why=r.err;if(Date.now()-r.t>54e5)throw Error(why)}}catch(e){why=e.message;const v=await D.standby(p,app.off).catch(()=>null);if(v)r={v,t:Date.now(),alt:true};else if(!r){if(ok())app.err=why;throw e}}
    if(!ok())return;app.fc=r.v;app.now=D.nowFrom(r.v);app.fcAlt=!!r.alt;app.fcStale=!!r.stale;app.fcWhy=why;app.fcAt=r.t;app.err='';applyView();flaps();if(moved){moved=false;jot();setTimeout(()=>scene.crew.event('move'),1500)}else if(jot.on&&!jot.k)jot()},
  obs:(p,ok)=>D.observe(p).then(r=>{if(!ok())return;app.obs=r;if(r?.aws?.sn)View.sync()}),met:(p,ok)=>D.metNo(p).then(r=>{if(ok())app.met=r}),
  air:(p,ok)=>D.air(p).then(r=>{if(ok()){app.air=r;app.airErr=''}}).catch(e=>{if(ok())app.airErr=e.message;throw e}),
  upper:(p,ok)=>D.upper(p).then(r=>{if(ok()){app.up=r;app.upErr=''}}).catch(e=>{if(ok())app.upErr=e.message;throw e}),
  field:(p,ok)=>D.field(p).then(r=>{if(ok()){app.fd=r;app.fdErr='';app.mini=PB.mini(app)}}).catch(e=>{if(ok())app.fdErr=e.message;throw e}),
  history:(p,ok)=>D.history(p,Date.now(),app.off).then(r=>{if(ok()){app.hist=r;app.histErr=''}}).catch(e=>{if(ok())app.histErr=e.message;throw e}),
  space:()=>D.space().then(r=>{app.sp=r;app.spErr=''}).catch(e=>{app.spErr=e.message;throw e}),ovation:()=>D.ovation().then(r=>{app.ov=r}),
  world:()=>D.world(wdGap()).then(r=>{app.wd=r;app.wdErr=''}).catch(e=>{app.wdErr=e.message;throw e}),
  scope:(p,ok)=>scope(ok)};
// 每项资料多久才值得再取一次。全球站网一次算 67 次请求，平时一小时一次，打开那张图时才按一刻钟更新
const wdGap=()=>openId==='map'?87e4:36e5;
const GAP={fc:()=>app.fcAlt||app.fcStale?28e4:app.fc&&D.sameQuarter(app.fcAt)?1/0:5e4,obs:28e4,met:18e5,air:18e5,upper:36e5,field:108e5,history:6*36e5,space:58e4,ovation:85e4,world:wdGap,scope:28e4};
const need=k=>run(k,T[k],GAP[k]);
function refresh(force){if(force==='hard')D.expire(app.place);if(force)for(const k in tasks)tasks[k].at=0;need('fc').then(()=>{if(!app.fcAlt&&!saver.touring)need('met');need('obs')});need('scope');need('space').then(()=>need('ovation'));need('world');clearTimeout(refresh.t);refresh.t=setTimeout(()=>{if(saver.touring)return;need('air');need('upper');setTimeout(()=>need('field'),2500);if(openId==='history')need('history')},force?1800:0)}
// 雷达示波管（60×60 像素）
let scopeK='';
async function scope(ok=()=>true){const p=app.place;try{await RD.manifest();const f=RD.frames().at(-1);if(!f)return;const k=[p.lat,p.lon,app.rdR,f.path].join();if(k===scopeK)return;const g=await RD.frame(f,p.lat,p.lon,app.rdR,60);if(!ok())return;scopeK=k;let n=0,m=0;for(let j=0;j<60;j++)for(let i=0;i<60;i++){if(Math.hypot(i-29.5,j-29.5)>29)continue;m++;if(g[j*60+i]===255)n++}const o=new Uint8Array(3600);for(let i=0;i<3600;i++){const v=g[i];o[i]=v===255?255:v&127}scene.live.radar={scope:o,t:f.time*1000,cov:1-n/m}}catch(e){if(ok()&&!scene.live.radar)scene.live.radar={none:'无信号'};throw e}}

// ================= 场景联动 =================
function flaps(){const p=app.place,n=app.now;if(!p)return;const off=app.off,t=hm(Date.now(),off);const nm=[...p.name].slice(0,8);const a=[...nm,...Array(8-nm.length).fill(' '),' ',...t];while(a.length<14)a.push(' ');let b=Array(14).fill(' ');if(n){const s=[...sgn(n.temp)];if(s.length<5)s.push('℃');s.slice(0,5).forEach((c,i)=>b[i]=c);const w=[...wxs(n.code)].slice(0,3);w.forEach((c,i)=>b[6+i]=c);const d=n.wspd<.3?[...'静风']:[...dir8(n.wdir),...String(bft(n.wspd)),'级'];d.slice(-4).forEach((c,i)=>b[14-d.slice(-4).length+i]=c)}else[...'接收资料'].forEach((c,i)=>b[5+i]=c);scene.dev?.setBoard(a,b)}
function live(){const L=scene.live,p=app.place,n=app.now;if(!p)return;const now=Date.now(),off=app.off;L.place=p;L.tzOffset=off;L.clock=hm(now,off);L.now=n?{...n,text:wxs(n.code),windText:n.wspd<.3?'静风':dir8(n.wdir)+bft(n.wspd)+'级'}:null;L.kp=app.sp?.last?.k;L.kpHist=app.sp?.hist?.map(x=>x.k);L.aqi=app.air?.v?.current?.european_aqi;L.pm25=app.air?.v?.current?.pm2_5;L.feeds=D.FEEDS.map(f=>f.ok);L.cities=app.wd?D.CITIES.map((c,i)=>({...c,T:app.wd.v[i]?.T})):[];L.chartMini=app.mini||null;L.upper=app.up?D.sounding(app.up.v,0):null;L.alertLevel=n?Math.max(0,...PA.screen(app).map(a=>a.lv))-0:0;if(L.alertLevel===1)L.alertLevel=1;
  if(app.fc){const h=app.fc.hourly,i=h.time.findIndex(t=>t>now/1000),a=Math.max(0,i-25);const g=k=>h[k].slice(a,i);L.strip=[g('temperature_2m'),g('pressure_msl'),g('precipitation')]}
  sky()}
function sky(){const L=scene.live,p=app.place,now=Date.now();const s=A.sun(now,p.lat,p.lon),m=A.moon(now,p.lat,p.lon);L.sun={elev:s.elev,az:s.az};L.moon=m;const d=loc(now,L.tzOffset);L.localHour=d.getUTCHours()+d.getUTCMinutes()/60;L.moonHour=((m.H/15+12)%24+24)%24;const d0=Math.floor((now+L.tzOffset*1000)/864e5)*864e5-L.tzOffset*1000;L.sunElevAt=h=>A.sun(d0+h*36e5,p.lat,p.lon).elev;return s}
function applyView(){const v=app.view,n=app.now,p=app.place;if(!p||!scene.L)return;View.sync();const vs=View.S,tv=vs&&(!vs.own||vs.se>=0)?vs.T:n?.temp??5; // 手动布景时，雨还是雪按窗外那个季节的气温算
  const s=sky(),m=scene.live.moon;const T={dawn:-3.2,day:18,dusk:-1.5,night:-22}[v.time];const e={elev:T??s.elev,cloud:n?n.cloud/100:.7,vis:n?.vis??(n?.code===45?.8:15),precip:0,moon:Math.max(0,Math.sin(Math.max(0,m.alt)*Math.PI/180))*m.illum};scene.manual=v.time!=='live';scene.manualSun=v.time==='day'?{elev:14,az:p.lat>=0?192:12}:v.time==='dawn'?{elev:-.6,az:p.lat>=0?152:28}:v.time==='dusk'?{elev:1.2,az:p.lat>=0?212:-32}:null;
  const F=p.lat>=0?180:0;let wind=n?n.wspd*Math.cos(((n.wdir??0)+180-(F+90))*Math.PI/180):2,kind='snow',N=tv<0?70:0,am=0;if(n){am=wxAmt(n.code)||(n.precip>.15?1:0);const wet=tv>1.8,mn=tv!==n.temp;kind=mn?(wet?'rain':tv>.2?'sleet':'snow'):isSleet(n.code)?'sleet':isSnow(n.code)?(n.temp>1.2?'sleet':'snow'):isRain(n.code)||am?(n.temp<=.2?'snow':wet?'rain':'sleet'):'snow';N=am?[0,330,680,1150][am]:tv<-4?60:0}
  const W={clear:{cloud:.08,vis:45,am:0,kind:'snow',N:tv<-4?26:0},snow:{cloud:.9,vis:12,am:1,kind:'snow',N:380},heavy:{cloud:1,vis:4,am:2,kind:'snow',N:950},storm:{cloud:1,vis:1.6,am:3,kind:'snow',N:1500,wind:(Math.sign(wind)||-1)*17},fog:{cloud:1,vis:.7,am:0,kind:'snow',N:0},rain:{cloud:1,vis:7,am:2,kind:'rain',N:620}}[v.wx];if(W){e.cloud=W.cloud;e.vis=W.vis;am=W.am;kind=W.kind;N=W.N;if(W.wind)wind=W.wind}
  app.show={kind:am?kind:'none',amt:am,cloud:e.cloud,vis:e.vis,wind:v.wx==='storm'?17:n?.wspd??3};
  e.precip=am/3;let au=0;if(v.aurora==='on')au=.9;else if(v.aurora==='live'&&app.ov){const q=D.ovAt(app.ov,p.lat,p.lon);au=Math.min(1,Math.max(q.here,q.best*.6)/38);if(au<.05)au=0}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)N=Math.min(N,120);Object.assign(scene.wx,{wind,n:N,kind,aurora:au});scene.setEnv(e,!powered&&!applyView.done);applyView.done=1;if(n||vs&&(!vs.own||vs.se>=0))Wear.want(tv);
  const ws=v.wx==='storm'?17:v.wx==='live'?(n?.wspd??3):n?.wspd??3;const tg=new Set();const el=e.elev;tg.add(el<-7?'night':el<4?(d12(p)?'dawn':'dusk'):'day');if(kind==='snow'&&am)tg.add('snow');if(kind==='rain'&&am)tg.add('rain');if(ws>10||am>2)tg.add('storm');if(e.vis<2)tg.add('fog');if(au>.15)tg.add('aurora');if(e.cloud<.3)tg.add('clear');if(ws<4&&!am)tg.add('calm');if(n&&n.temp<-15)tg.add('cold');if(n&&n.temp>25)tg.add('hot');const hr=d12.h(p);if(hr<5)tg.add('small');sound.tags=tg;sound.weather({wind:ws,kind:am?kind:'none',amt:am/3});if(n){const mt=app.obs?.metar;sound.morseText=`VVV DE STN7 ${mt?.id||''} T ${n.temp<0?'M':''}${Math.abs(Math.round(n.temp))} QNH ${Math.round(n.pmsl)} AR`}}
const d12=p=>d12.h()<12;d12.h=()=>loc(Date.now(),scene.live.tzOffset||0).getUTCHours();

// ================= 窗外的景 =================
// 地点定景观区，日期定物候，近两日均温和实测雪深定冰雪；变了就放下卷帘重画
const View={key:'',tk:'',id:0,until:0,S:null,
  // 换了地方：先放下卷帘，等实况（最多五秒）
  hold(){if(this.S&&app.view.rg!=='auto'&&app.view.se>=0)return;this.until=Date.now()+5000;this.key='';this.id++;if(scene.L){scene.wait=1;scene.shutter(1)}clearTimeout(this.tm);this.tm=setTimeout(()=>this.sync(),5100)},
  spec(){const p=app.place,v=app.view,n=app.now,d=loc(Date.now(),app.off),doy=Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,1))/864e5)+1;let T=n?.temp??null,rain=null;const H=app.fc?.hourly;
    if(H?.time){let b=H.time.findIndex(t=>t>Date.now()/1000);if(b<0)b=H.time.length;const cut=(a,k)=>(a||[]).slice(Math.max(0,b-k),b).filter(x=>x!=null),t=cut(H.temperature_2m,48),q=cut(H.precipitation,18);if(t.length>5)T=t.reduce((a,c)=>a+c,0)/t.length;if(q.length)rain=q.reduce((a,c)=>a+c,0)}
    return describe({lat:p.lat,lon:p.lon,cc:p.cc,elev:n?.elev??null},{doy,T,rain,sd:app.obs?.aws?.sn?.cm??(n?.snowDepth!=null?n.snowDepth*100:null),rh:n?.rh},{rg:v.rg,v:v.rv,se:v.se})},
  sync(){if(!app.place||!scene.L)return;const v=app.view;if(!app.now&&Date.now()<this.until&&!(v.rg!=='auto'&&v.se>=0))return;const S=this.spec(),f=x=>x.toFixed(1);this.S=app.scn=S;
    const key=[S.rg,S.v,S.own?S.seed:0,f(S.leaf),f(S.turn),f(S.fresh),f(S.green),f(S.bloom),f(S.plum),S.crop,f(S.ice),f(S.wet),Math.round(S.dN/10)].join(),pal=()=>palette(S.rg,S.v,S,{wet:S.wetg}),air={tint:TINT[S.rg],hz:HAZE[S.rg]},tk=[S.sg,S.st,f(S.wetg)].join();
    if(key===this.key){if(tk!==this.tk&&scene.S&&!scene.nx){this.tk=tk;scene.tint(S,pal(),air)}else if(scene.S)scene.S.T=S.T;return}
    this.key=key;this.tk=tk;const id=++this.id;scene.wait=1;scene.shutter(1);paint(S).then(g=>{if(id===this.id)scene.setView(g,S,pal(),air)}).catch(e=>{console.error(e);if(id===this.id){this.key='';scene.wait=0;if(scene.S)scene.shutter(0)}})}};

// ================= 衣着 =================
// 站里只烧到十几度，大家跟着外面的气温穿衣服：四套图集，用到哪套才下载哪套，趁卷帘放下时换
const Wear={t:null,id:0,of(T){const t=T>=24?0:T>=10?1:T>=-8?2:3,c=this.t;return c!=null&&Math.abs(c-t)===1&&Math.abs(T-[24,10,-8][Math.min(c,t)])<.8?c:t}, // 在边上来回时不折腾
  url:t=>`assets/folk-${t}.bin?v=6`,
  async want(T){const t=this.of(T),old=this.t;if(t===old)return;this.t=t;const id=++this.id;try{const L=await loadFolk(this.url(t));if(id===this.id)scene.dress(L,t)}catch{if(id===this.id)this.t=old}}};

// ================= 猫的三顿饭 =================
// 到点由站里的人喂；你也可以点碗，或者在名册里喂。当天喂过几次记在本机
const Meals={who:['lu','vera','lu'],day:()=>{const d=loc(Date.now(),app.off);return d.toISOString().slice(0,10)},raw(){const s=D.store.get('cat'),d=this.day();return s?.d===d?s.a:[]},add(by){const a=[...this.raw(),[hm(Date.now(),app.off),by]].slice(-40);D.store.set('cat',{d:this.day(),a})},
  // 到此刻为止今天吃了几顿：没赶上看的正餐按值班表补上
  list(){const now=hm(Date.now(),app.off),m=t=>+t.slice(0,2)*60+ +t.slice(3),a=this.raw();for(let i=0;i<3;i++){const t=MEALS[i];if(m(t)<=m(now)-1&&!a.some(x=>x[1]!=='you'&&Math.abs(m(x[0])-m(t))<15))a.push([t,this.who[i]])}return a.sort((x,y)=>m(x[0])-m(y[0]))},
  // 加餐：一天不超过五顿，离上一顿至少四十分钟
  snack(){const L=this.list(),m=t=>+t.slice(0,2)*60+ +t.slice(3);return L.length<5&&(!L.length||m(hm(Date.now(),app.off))-m(L.at(-1)[0])>=40)}};
function feed(){const n=Meals.list().length,F=scene.folk;if(F.bowl.amt>.05||F.meal.job){toast(F.meal.job?'小陆正端过来':'碗里还有，它正在吃');return false}
  if(n>=7){F.send(F.bowl.x-20,()=>{F.kitty.st='up';F.kitty.t=4});toast('百帕过来闻了闻，走开了。今天已经吃了'+n+'顿');sound.sfx('meow');return false}
  F.fill();sound.sfx('bowl');Meals.add('you');Log.put('cat','你给百帕添了一碗，今天第'+(n+1)+'顿');if(powered)scene.crew.feed(FEED,'you',n+1);return true}
let chew=0;

// ================= 值班记录 =================
// 抄天气：整点、半点、刚接班、刚换了地方。筛到要紧的预警，同一天同一条只写一次
function jot(){const n=app.now;if(!n)return;jot.k=1;const wd=n.wspd<.3?'静风':dir8(n.wdir)+'风 '+bft(n.wspd)+' 级';Log.put('wx',`${wx(n.code)}，${sgn(n.temp)} ℃，${wd}，${Math.round(n.pmsl)} 百帕`+(n.vis!=null&&n.vis<5?`，能见度 ${n.vis<1?Math.round(n.vis*100)*10+' 米':n.vis.toFixed(1)+' 公里'}`:''));
  if(app.fc)for(const a of PA.screen(app).filter(a=>a.lv>=2)){const k=app.place.name+a.t+new Date().getDate();if(!jot.w.has(k)){jot.w.add(k);Log.put('warn',`筛查到${a.t}：${a.d}`)}}}jot.w=new Set();

// ================= 站里的人 =================
const voice=(w,s,n)=>{if(w!=='cat')sound.sfx('talk',BY[w].v);else if(n<=2)sound.sfx(/喵|咪/.test(s)?'meow':'purr')};
// 2026 至 2040 年的春节、端午、中秋（公历月日）。浏览器自带的农历在个别年份会差一天，所以查表
const FEST='021706190925 020606090915 012605281003 021306160922 020306050912 012306241001 021106120919 013106010908 021906200927 020806100916 012805301004 021506180924 020406070913 012405271002 021206140920'.split(' '),fest=ms=>{const d=new Date(ms),r=FEST[d.getUTCFullYear()-2026];if(!r)return'';const k=pad(d.getUTCMonth()+1)+pad(d.getUTCDate());return['春节','端午','中秋'][[0,4,8].findIndex(i=>r.slice(i,i+4)===k)]||''};
// 数九：冬至那天算头一天
const jiu=L=>{const y=L.getUTCFullYear(),D=y=>Date.UTC(y,11,y%4>1?22:21),t=Date.UTC(y,L.getUTCMonth(),L.getUTCDate()),k=Math.round((t-(t>=D(y)?D(y):D(y-1)))/864e5),N='一二三四五六七八九';return k<81?N[k/9|0]+'九第'+N[k%9]+'天':''};
// 起居层里的钟点：平时就是当地此刻；窗景里把天色定死了，就取那个时候，分钟照走
const lifeHour=()=>{const h=((Date.now()/36e5+app.off/3600)%24+24)%24,b={dawn:6,day:14,dusk:18,night:23}[app.view.time];return b==null?h:b+h%1};
// 聊天用的实况：天气随窗景（手动布景时跟着布景），其余都是真的
function crewCtx(){const n=app.now,p=app.place;if(!n||!p)return null;const off=app.off,now=Date.now(),L=loc(now,off),s=A.sun(now,p.lat,p.lon),S=A.sunTimes(now,p.lat,p.lon,off),m=A.moon(now,p.lat,p.lon),w=app.show||{},T={dawn:-3.2,day:18,dusk:-1.5,night:-22}[app.view.time],el=T??s.elev;const q=app.ov?D.ovAt(app.ov,p.lat,p.lon):null;
  return{T:n.temp,F:n.feels??n.temp,code:app.view.wx==='live'?n.code:-1,rain:w.kind==='rain',snow:w.kind==='snow',sleet:w.kind==='sleet',wet:w.kind&&w.kind!=='none',amt:w.amt||0,th:app.view.wx==='live'&&n.code>=95,wind:w.wind??n.wspd,vis:w.vis??n.vis??20,cloud:w.cloud==null?n.cloud:w.cloud*100,sd:(n.snowDepth||0)*100,p:n.pmsl,dp:n.dp3,rh:n.rh,pm:app.air?.v?.current?.pm2_5??null,kp:app.sp?.last?.k??null,au:app.view.aurora==='on'?50:app.view.aurora==='off'||!q?0:Math.max(q.here,q.best*.6),
    night:el<-7,day:el>2,twi:el<=2&&el>=-6,pn:S.polar==='night',pd:S.polar==='day',mi:m.illum,h:L.getUTCHours(),mo:L.getUTCMonth()+1,d:L.getUTCDate(),wd:L.getUTCDay(),y:L.getUTCFullYear(),sn:here(now,off).n,jiu:jiu(L),md:pad(L.getUTCMonth()+1)+'-'+pad(L.getUTCDate()),lat:p.lat,lon:p.lon,cc:p.cc,place:p.name,hm:hm(now,off),wx:wx(n.code),term:A.solarTerm(now,off),wear:scene.wearing??1,meals:Meals.list().length,fest:fest(now+off*1000),nyeve:fest(now+off*1000+864e5)==='春节',trk:sound.playing?sound.track.id:null,vw:app.scn||null,sv:saver.on,dark:saver.on&&!!saver.isDark||!!scene.bits?.dark,tour:saver.on&&!!saver.touring,ext:ear.ext&&ear.live>.6,bpm:ear.ext&&ear.now().ok&&ear.core.beat.conf>.42?Math.round(ear.now().bpm):0,from:n.wdir==null?'':dir8(n.wdir),to:n.wdir==null?'':dir8((n.wdir+180)%360)}}
// 手机上面板盖住画面时不说话；屏保只在带人的镜头里说
function crewView(){if(dream?.on||home?.on)return false;if(saver.on)return saver.life||!!saver.shot?.talk&&!saver.tr;return!openId||!!FR.docked()}
// 说话的窗：贴着工具条的上沿；面板停在一侧时只占露出来的那半边；屏保里翻着值班记录时让开它
let barH=0;const dialog=new Win({src:()=>!powered?null:dream?.on?dream.view&&!dream.ph?dream.talk:null:home?.on?home.talk:scene.crew,eye:()=>scene.cv,px:()=>scene.px,thru:e=>{const r=$('#stage').getBoundingClientRect();tap(e.clientX-r.left,e.clientY-r.top)},
  box(){const c=document.body.classList,d=openId?FR.docked():0,L=$('#panel').classList.contains('left'),free=saver.on||dream?.on,bar=!free&&!Fold.on&&!c.contains('quiet')&&!(c.contains('fs')&&c.contains('idle')&&!openId),lg=saver.lg&&innerWidth>=innerHeight?innerWidth-saver.lg.offsetLeft:0;return[L?d:0,(L?0:d)+lg,bar?barH:0,free?0:Math.round((Fold.on?27:bar?19:0)*U)]},
  // 屏保对着一台仪器时，话里的人都不在画面里就不出窗；竖屏翻着记录时，话已经写在记录里了
  mute:S=>saver.on&&(!!saver.lg&&innerWidth<innerHeight||S===scene.crew&&!!saver.shot?.dev&&!S.who.some(i=>S.seen(i)))});

// ================= 操作 =================
function input(){const st=$('#stage');let d=null;const XY=e=>{const r=st.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  addEventListener('pointerup',()=>sound.nudge(),true);st.addEventListener('pointerdown',e=>{if(e.button)return;d={x:e.clientX,y:e.clientY,c:scene.cam,f:dream?.view?dream.stage.lift:0,t:performance.now(),m:0,v:0,lx:e.clientX,lt:performance.now()};scene.drag=true;scene.camT=scene.cam;st.setPointerCapture?.(e.pointerId)});
  st.addEventListener('pointermove',e=>{if(!d){if(e.pointerType==='mouse'){if(dream?.on){const k=dream.hover(...XY(e));st.classList.toggle('hot',!!k);scene.hl=null;if(dream.view&&(e.movementX||e.movementY)&&!dream.shown)dream.poke(3.5);return}const k=powered&&!document.body.classList.contains('quiet')?home?.on?home.hit(...XY(e)):scene.hit(...XY(e)):null;scene.hl=k&&k!=='window'&&!home?.on?k:null;st.classList.toggle('hot',!!k)}return}const dx=e.clientX-d.x;d.m=Math.max(d.m,Math.hypot(dx,e.clientY-d.y));if(d.m>5){st.classList.add('drag');scene.hl=null;const n=performance.now();if(n-d.lt>8){d.v=lerp(d.v,-(e.clientX-d.lx)/(n-d.lt)/scene.px*1000,.4);d.lx=e.clientX;d.lt=n}scene.camT=Math.max(-scene.camMax,Math.min(scene.camMax,d.c-dx/scene.px*1.25));if(dream?.view)dream.look((e.clientY-d.y)/scene.px,d.f)}});
  const up=e=>{if(!d)return;scene.drag=false;st.classList.remove('drag');const t=d;d=null;if(t.m<=7&&performance.now()-t.t<600){tap(...XY(e));return}if(performance.now()-t.lt<80)scene.camT=Math.max(-scene.camMax,Math.min(scene.camMax,scene.cam+t.v*.22))};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',()=>{d=null;scene.drag=false;st.classList.remove('drag')});st.addEventListener('pointerleave',()=>{if(!d){scene.hl=null;if(dream)dream.nine.hl=null}});
  st.addEventListener('wheel',e=>{e.preventDefault();scene.camT=Math.max(-scene.camMax,Math.min(scene.camMax,scene.camT+(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)/scene.px*.9))},{passive:false});
  addEventListener('keydown',e=>{if(!saver.on&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){if((e.key==='Enter'||e.key===' ')&&(document.activeElement||document.body)===document.body&&dialog.next()||e.key==='Escape'&&dialog.open&&dialog.next()){e.preventDefault();return}}
    if(dream?.on){if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){if(!dream.nine.close())dream.wake();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){dream.idle=0;scene.camT=Math.max(-scene.camMax,Math.min(scene.camMax,scene.camT+(e.key==='ArrowLeft'?-90:90)));e.preventDefault()}else if(e.key==='f'||e.key==='F'){if(!e.repeat)Full.toggle()}else if(e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ')dream.poke();return}if((e.key==='d'||e.key==='D')&&powered&&!openId&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){ui.open('set');return}if((e.key==='b'||e.key==='B')&&obs?.vz&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){obs.show();return}if((e.key==='h'||e.key==='H')&&powered&&!openId&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){ui.open('home');return}if((e.key==='m'||e.key==='M')&&powered&&!openId&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){Fold.set();return}if((e.key==='s'||e.key==='S')&&powered&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){saver.start();return}if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){Full.toggle();return}if(openId&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT/.test(e.target.tagName)&&['+','=','-','_'].includes(e.key)){FR.font('+='.includes(e.key)?1:-1);return}if(!powered)return;if(e.key==='Escape'){if(openId)ui.close();else if(home?.on&&!document.body.classList.contains('quiet'))home.back();else document.body.classList.remove('quiet');return}if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;if(!openId&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){if(home)home.idle=0;scene.camT=Math.max(-scene.camMax,Math.min(scene.camMax,scene.camT+(e.key==='ArrowLeft'?-90:90)));e.preventDefault()}});
  // 面板打开时焦点留在面板里
  $('#panel').addEventListener('keydown',e=>{if(e.key!=='Tab')return;const f=[...$('#panel').querySelectorAll('button:not(:disabled),a[href],input,[tabindex="0"]')].filter(x=>x.offsetParent);if(!f.length)return;if(e.shiftKey&&document.activeElement===f[0]){f.at(-1).focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){f[0].focus();e.preventDefault()}})}
const lerp=(a,b,t)=>a+(b-a)*t;
function tap(x,y){if(dream?.on){dream.tap(x,y);return}if(document.body.classList.contains('quiet')){document.body.classList.remove('quiet');return}if(!powered)return;if(home?.on){home.tap(x,y);return}const k=scene.hit(x,y);if(k==='door'||scene.door.near(x,y)){scene.door.knock(x,y);return}if(k==='bowl'){feed();return}if(k==='cat'){const c=scene.kitty;if(c.st==='eat'||c.go!=null){sound.sfx('purr');return}c.st='up';c.t=9;c.love=2.2;sound.sfx('meow');scene.crew.tap('cat');return}if(k?.startsWith('p:')){scene.crew.tap(k.slice(2));return}if(k?.startsWith('b:')){scene.hl=k;setTimeout(()=>{scene.hl=null},260);scene.bits.use(k.slice(2));return}if(k){scene.hl=k;setTimeout(()=>{scene.hl=null},260);setTimeout(()=>ui.open(k),110)}}

// ================= 主循环 =================
// 此刻画哪一处：控制室，或者起居层的某间屋
const base=dt=>home?.on?home.frame(dt):scene.frame(dt);
let lt=0,acc=0,slow=0,lag=1,lagT=0,lag0=0;
// 平移时跟不上就把格子画粗一点；画粗了也没变快，说明屏幕本来就只刷这么快，恢复原样，不再试
function pace(t,dt,want){if(scene.q<2||dt>200){lag=1;lagT=t;return}lag=lerp(lag,dt/want,.05);if(t-lagT<2600)return;if(lag0){if(lag>lag0*.85){scene.qk=pace.k;pace.off=true}lag0=0;lag=1;lagT=t;return}
  if(!pace.off&&(lag>1.6||slow>26)&&scene.qk>.03){pace.k=scene.qk;lag0=slow>26?9:lag;scene.qk*=.4;lag=1;lagT=t}}
function loop(t){requestAnimationFrame(loop);ear.tick(t);if(saver.asleep&&t-lt<1000)return;const dt=t-lt;const busy=scene.drag||Math.abs(scene.camT-scene.cam)>.04;const small=innerWidth<=700&&openId;const glide=scene.glide&&!saver.asleep,gap=busy||glide&&slow<7&&!scene.touch||scene.fk>0&&!scene.glide?14:small?95:slow>40?62:glide||slow<14&&scene.pulse.on?30:40;if(dt<gap)return;pace(t,dt,gap<20?16.7:33.4);lt=t;acc+=dt;scene.playing=sound.playing;if(sound.on){scene.vu=sound.vu();const e=sound.time();scene.progress=e[1]?e[0]/e[1]:0;scene.counter=Math.floor(e[0]/60)+':'+pad(Math.floor(e[0]%60))}const a=performance.now();saver.tick(Math.min(.12,dt/1000));if(dream){dream.tick(Math.min(.12,dt/1000));scene.omen=dream.near}const ps=scene.dev.sweep;home?.tick(Math.min(.12,dt/1000));obs?.tick(Math.min(.12,dt/1000));if(powered&&scene.crew)scene.crew.update(Math.min(.12,dt/1000),crewView()&&!document.body.classList.contains('quiet'));if(dream?.on)dream.frame(Math.min(.12,dt/1000));else if(dream?.ph)dream.frame(Math.min(.12,dt/1000));else base(Math.min(.12,dt/1000));dialog.tick(Math.min(.12,dt/1000));if(scene.hl&&powered&&!dream?.on&&!home?.on)scene.dev.mark(scene.ctx,scene.hl,scene.time);const c=performance.now()-a;slow=lerp(slow,c,.05);if(powered&&!dream?.view&&ps>6&&scene.dev.sweep<1)sound.sfx('ping',.7)}
let fitH=0;
function fit(){fitH=innerHeight;setU();{const b=$('#bar').classList,n=innerWidth/U;b.toggle('tight',n<388);b.toggle('tiny',n<276)}const g=$('#gate'),wu=innerWidth/U;if(g){g.classList.toggle('wide',innerHeight/U<385&&wu>370);g.classList.toggle('sm',wu<440)}barH=$('#bar').offsetHeight;const s=$('#stage');if(saver.on)saver.refit();scene.resize(s.clientWidth,s.clientHeight,window.devicePixelRatio||1,saver.on||dream?.view||Fold.on?0:barH,dream?.view?dream.shot():home?.on?home.shot(saver.on||Fold.on?0:barH):saver.frame())}

// ================= 屏保 =================
const saver=new Saver({scene,sound,ear,app,sheet,dreaming:()=>!!dream?.on,home:()=>home,rouse:()=>dream.wake(),close:()=>ui.close(),ready:m=>powered&&(m||!openId)&&!dream?.on,fit:()=>fit(),wake:()=>Full.wake(),full:Full,setPlace,world:()=>need('world'),flaps:()=>flaps(),onstop(){applyView();if(openId)ui.open(openId,true)}});
ear.onchange=lost=>{if(lost)toast(ear.err,5000);if(openId==='saver')open?.update?.(true)};

// ================= 做梦 =================
// 整点一起入梦；平时从老收音机进。醒来以后，有人会说起它
const door=scene.door=new Door(scene,{say:A=>{const c=scene.crew,B=A.filter(s=>s.startsWith('qin:')||c.here(s.slice(0,s.indexOf(':'))));if(B.length)c.now(B)},here:id=>!home||scene.crew.here(id),call:()=>home?.summon('qin'),sfx:(n,v)=>powered&&sound.sfx(n,v),found:()=>D.store.get('first',0),enter:()=>dream.fall('first','door')});
const dream=new Dreams({scene,sound,ear,saver,toast,door,voice:(w,s,n)=>voice(w,s,n),powered:()=>powered&&!!scene.L,open:()=>!!openId,close:()=>ui.close(),fit:()=>fit(),wakelock:()=>Full.wake(),
  // 第九站要用的：那边今天几号、值守的是哪儿、一九四七年的今天那儿什么天；抄完的报记一笔，照的相带回来挂上
  date:()=>loc(Date.now(),app.off),place:()=>app.place,log:s=>Log.put('dsay',s),photo:()=>hang(),
  async day47(){const v=await D.thatDay(app.place,1947,Date.now(),app.off),c=x=>{const n=Math.round(x);return(n<0?'零下':'')+cn(Math.abs(n))};return{t:`${wx(v.c)}，${c(v.lo)}度到${c(v.hi)}度`,L:[wx(v.c),`最高 ${sgn(v.hi)} ℃　最低 ${sgn(v.lo)} ℃`,(v.r>0?`降水 ${v.r.toFixed(1)} 毫米`:'没有降水')+`　风 ${v.w.toFixed(0)} 米`]}},
  base:dt=>base(dt),halt(){scene.crew.stop();home?.talk.stop();scene.hl=null},resume(){scene.crew.stop();scene.crew.gap=Math.max(scene.crew.gap,9);applyView();flaps();if(saver.on)saver.again()},
  woke(W,id){const c=scene.crew;if(!W?.length||!c.on||!c.ctx()||openId||saver.on&&!saver.shot?.talk)return;const A=W.filter(t=>(!t.d||t.d===id)&&!c.said.includes(t.id)),B=A.filter(t=>t.d===id),L=B.length&&Math.random()<.7?B:A;if(L.length)c.start(L[id==='first'?0:Math.random()*L.length|0])}});

// 一位两位数念成汉字
const cn=n=>{const D='零一二三四五六七八九';return n<10?D[n]:n<20?'十'+(n%10?D[n%10]:''):D[n/10|0]+'十'+(n%10?D[n%10]:'')};
// 第九站照的那张相，洗出来挂在气密门旁边
function hang(){const q=D.store.get('nine')?.photo;if(!q)return;const i=new Image();i.onload=()=>scene.hang(i);i.src=q}
hang();

// ================= 合闸 =================
async function powerUp(audio,fast){if(powered)return;const g=$('#gate');if(audio){sound.start();sound.sfx('breaker')}g.classList.add('go');setTimeout(()=>g.remove(),700);document.body.classList.remove('off');inert(!!openId);const Z=ms=>new Promise(r=>setTimeout(r,ms));const rm=fast||matchMedia('(prefers-reduced-motion:reduce)').matches;powered=true;
  if(!rm){await Z(260);for(const[v,w]of[[.5,70],[.08,90],[.7,60],[.2,140],[.85,60],[.55,70]]){scene.setLamp(v);sound.sfx('tube');await Z(w)}sound.sfx('spin')}scene.setLamp(1);for(let i=0;i<=10;i++){scene.power=i/10;await Z(rm?0:90)}scene.power=1;flaps();Log.put('on','合闸，接班');jot.on=1;jot();setTimeout(()=>{if(!saver.on)scene.crew.event('open')},rm?600:1700);if(audio){await Z(500);sound.first()}if(boot.go){const q=boot.go;boot.go=null;setTimeout(()=>dream.fall(q,'url'),700)}if(!fast&&!D.store.get('seen')){toast(matchMedia('(pointer:coarse)').matches?'左右拖动环视，点仪器查看，点人聊天':'拖动或按方向键环视，点仪器查看，点人聊天',5200);D.store.set('seen',1)}else if(!fast&&!D.store.get('seen2')){toast('右上角的簿子：自己动手抄一份报。工具条上的“起居”：跟着一个人过日子',7200);D.store.set('seen2',1)}}

async function boot(){setU();buildChrome();const log=$('#log'),say=s=>{log.append(h('div',s));while(log.children.length>3)log.firstElementChild.remove()},tell=()=>say(app.now?`${app.place.name}　${sgn(app.now.temp)} ℃　${wx(app.now.code)}`:'收不到那一头的天气：'+(app.err||'未知原因')),
  // 闸门上三行：站里是哪天，那一头是哪天，那一头什么天
  days=()=>{const t=Date.now(),D=loc(t,app.off);log.replaceChildren();say('本站　'+here(t,app.off).text);say(`观测　${D.getUTCFullYear()}年${D.getUTCMonth()+1}月${D.getUTCDate()}日 ${hm(t,app.off)}`);say('接收那一头的天气……')};app.place=null;
  const SU=saverUrl();const sv=SU?.place||D.store.get('place');const p0=sv||guess();if(SU){Object.assign(saver.o,SU.o);if(SU.rg){app.view.rg=SU.rg;app.view.rv=SU.rv}app.view.se=SU.se}D.prune();say('预热机器……');
  const fonts=Promise.all(['12px FP12','10px FP10','8px FP8'].map(f=>document.fonts.load(f,'雷达07'))).catch(()=>{});
  // 先按当地这个季节的常年气温挑衣服，实况到了再说
  {const d=new Date(),v=app.view;let T=5;try{T=describe({lat:p0.lat,lon:p0.lon,cc:p0.cc,elev:null},{doy:Math.floor((d-new Date(d.getFullYear(),0,1))/864e5)+1},{rg:v.rg,v:v.rv,se:v.se}).T}catch{}Wear.t=Wear.of(T)}
  let d;try{const [a,b,r]=await Promise.all([loadScene('assets/scene.bin?v=5'),loadFolk(Wear.url(Wear.t)),loadFolk('assets/radio.bin?v=1').catch(()=>({}))]);d=a;Object.assign(d.layers,b,r);scene.wearing=Wear.t}catch(e){say('场景文件没有读到，请刷新重试。');throw e}await fonts;
  scene.power=0;scene.lampI=.04;const s0=A.sun(Date.now(),p0.lat,p0.lon);scene.cur={elev:s0.elev,cloud:.8,vis:16,precip:.1,moon:0};scene.want={...scene.cur};scene.now=()=>Date.now();scene.init(d);scene.pulse.ear=ear;scene.onShut=to=>powered&&!dream.view&&sound.sfx('shutter',to);scene.still=matchMedia('(prefers-reduced-motion:reduce)').matches;scene.touch=matchMedia('(pointer:coarse)').matches;scene.crew=new Crew(scene,crewCtx,voice);scene.crew.rec=(w,s)=>Log.put('say',s,w);home=new Home({scene,toast,hour:lifeHour,day:()=>Math.floor((Date.now()/1000+app.off)/86400),wx:()=>{const w=app.show;return w&&app.now?{wet:w.kind!=='none',T:app.now.temp,wind:w.wind,cloud:w.cloud,vis:w.vis}:null},crewCtx,voice:(w,s,n)=>voice(w,s,n),log:(w,s,r)=>Log.put('say',s,w,{r}),note:(k,s)=>Log.put(k,s),sfx:(n,v)=>powered&&!dream.on&&sound.sfx(n,v),hum:(k,v)=>powered&&sound.room?.(k,v),fit:()=>fit(),open:()=>!!openId,talkOk:()=>!openId||!!FR.docked(),close:()=>ui.close(),panel:()=>ui.open('home'),refresh:()=>{if(openId==='home')open?.update?.()},away:()=>!powered||!!dream.on||!!dream.ph,busy:()=>!!scene.door?.busy||saver.on&&!saver.life,saving:()=>saver.on&&!saver.life,say:(a,b)=>saver.on&&saver.say(a,b,7000),halt(){scene.crew.stop();scene.hl=null},resume(){scene.crew.gap=Math.max(3,Math.min(scene.crew.gap,7))}});scene.crew.wire=w=>home.wire(w);const talk=A=>{if(scene.crew.on&&crewView())scene.crew.now(A)},HK={sfx:(n,v)=>powered&&sound.sfx(n,v),toast,talk,here:w=>scene.crew.here(w),place:()=>app.place};
  obs=new Obs({...HK,keyer:(v,f)=>sound.keyer(v,f),now:()=>app.now,show:()=>app.show,hour:()=>app.place.name+loc(Date.now(),app.off).toISOString().slice(0,13),vis:()=>{const n=app.now,o=app.obs,f=x=>x&&x.vis!=null&&Date.now()-x.t<54e5;return n?.vis!=null?[n.vis]:f(o?.aws)?[o.aws.vis]:f(o?.metar)?[o.metar.vis,!!o.metar.visMin]:null},date:()=>{const d=loc(Date.now(),app.off);return`${d.getUTCMonth()+1}月${d.getUTCDate()}日 ${d.getUTCHours()}时`},sn:()=>here(Date.now(),app.off).n,night:()=>scene.env.night>.5,seed:()=>Math.floor(Date.now()/36e5)%997,bar:()=>Fold.on?0:barH,log:s=>Log.put('obs',s),ok:()=>powered&&!!scene.L&&!openId&&!home?.on&&!saver.on&&!dream.on&&!dream.ph&&!document.body.classList.contains('quiet')});
  scene.bits=new Bits(scene,{...HK,open:id=>ui.open(id),book:()=>obs.show(),inked:()=>obs.got.s?6:Object.keys(obs.got).length,lamp:on=>{const L=on?[[.4,60],[.1,90],[1,0]]:[[.55,120],[.75,80],[.2,150],[0,0]],go=i=>{scene.setLamp(L[i][0]);sound.sfx('tube');if(i<L.length-1)setTimeout(()=>go(i+1),L[i][1])};scene.desk=on?0:1;go(0)}});Promise.all([import('./crew/world/index.js'),import('./crew/agency.js')]).then(([w,a])=>scene.crew.load({p:w.WORLD,a:a.AGENCY,b:a.BICKER,n:a.NEWS})).catch(()=>{});scene.dev.onFlap=n=>powered&&!dream.view&&sound.sfx('flap',n);scene.maySnack=()=>Meals.snack();scene.onFeed=(by,seen)=>{Meals.add(by);if(powered)Log.put('cat',BY[by].call+'喂了百帕，今天第'+Meals.list().length+'顿');if(seen){sound.sfx('bowl');scene.crew.feed(FEED,by,Meals.list().length)}};scene.onChew=dt=>{chew-=dt;if(chew<0){chew=.22+Math.random()*.3;const x=scene.camX(scene.folk.bowl.x,1.9);if(powered&&x>-10&&x<scene.V+10)sound.sfx('chew')}};fit();input();dialog.load();setPlace(p0,!!SU);
  $('#gname').textContent=p0.name;$('#gate').classList.add('ok');$('#knife').disabled=false;$('#mute').disabled=false;requestAnimationFrame(loop);window.ready=1;{const q=new URLSearchParams(location.search).get('dream');if(q)boot.go=q}if(SU){powerUp(false,1);saver.start({by:'url',full:false})}
  const show=async()=>{days();await need('fc').catch(()=>{});if(powered)return;days();log.lastElementChild.remove();tell()};boot.tell=()=>{if(!powered)show()};await show()}
$('#knife').onclick=()=>powerUp(true);$('#mute').onclick=()=>powerUp(false);$('#gchg').onclick=()=>{ui.open('station')};
D.bus.addEventListener('feed',()=>{scene.live.feeds=D.FEEDS.map(f=>f.ok);if(openId==='link')open?.update?.()});
// 手机弹出键盘只改变高度，这时不重排；关面板时再补一次
let rz=0,lw=innerWidth;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const w=innerWidth!==lw;if(!w&&openId==='station')return;lw=innerWidth;fit();if(openId&&w&&openId!=='station'){const y=$('#body').scrollTop;ui.open(openId,true);$('#body').scrollTop=y}},120)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!sound.playing)sound.hush()}else{sound.wake();Full.wake();if(app.place)refresh()}});
{const beat=()=>{setTimeout(beat,3e4-Date.now()%3e4+30);if(document.hidden||!app.place)return;flaps();applyView();live();if(powered){const m=loc(Date.now(),app.off);if(m.getUTCMinutes()%30===0&&m.getUTCSeconds()<30)jot()}};setTimeout(beat,3e4-Date.now()%3e4+30)} // 对着整分走，翻牌屏和钟一起翻
setInterval(()=>{if(!document.hidden&&app.place)refresh()},6e4);
const oldSet=ui.setPlace;ui.setPlace=p=>{oldSet(p);const g=$('#gname');if(g){g.textContent=p.name;boot.tell?.()}};
window.__st={app,scene,sound,ui,ear,saver,dream,dialog};
boot();

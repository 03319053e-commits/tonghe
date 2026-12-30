// 面板：屏保
import {h,put,add,Px,tx,btn,head,toast} from './dom.js';
import {Ear,NB} from '../audio/ear.js';
import {TOURS} from '../saver/tour.js';
import {link} from '../saver/saver.js';
const HEAR=[['off','不跟'],['own','站内配乐'],['sys','电脑里的声音']];
export const saverPanel={id:'saver',title:'屏保',build(app,ui){const el=h('div');el.style.display='contents';const V=ui.saver,E=ui.ear,o=V.o,C=Ear.can();let dead=false,raf=0,last=0;
  const st=h('div.crt.g'),S={};for(const k of['shots','lamp','clock','hear','tour','every','idle','sleep','etc'])S[k]=h('div.wrapb');const touch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-hover:hover)').matches,HR=touch?HEAR.filter(x=>x[0]!=='sys'):HEAR;const tip=h('div.note.s'),adr=h('div.note.s'),dv=h('div'),ev=h('div');
  // 正在听到什么：频带和拍速
  const px=new Px(40,(g,W,H)=>{g.fillStyle='#07120c';g.fillRect(0,0,W,H);const w=Math.floor(W/NB),x0=Math.floor((W-w*NB)/2);for(let i=0;i<NB;i++){const v=E.v[i]*(E.live>.05?1:0),n=Math.round(v*9),p=Math.round(E.pk[i]*9);for(let j=0;j<9;j++){g.fillStyle=j<n?(j>7?'#c9b074':'#90d2a2'):j===p-1&&p>n?'#4f7b5e':'#142119';g.fillRect(x0+i*w,H-4-j*4,Math.max(1,w-1),3)}}},{label:'听到的声音，从低音到高音'});px.el.style.cssText='margin:calc(var(--u)*3);box-shadow:0 0 0 calc(var(--u)*2) #181c1b,0 0 0 calc(var(--u)*3) #58605c';
  const pick=(e,k,L,f)=>put(e,...L.map(([v,n,x])=>btn(n,()=>{o[k]=v;V.save();f?.(v);draw()},{cls:'dk',pressed:o[k]===v,data:k+v,title:x})));
  const say=()=>{const b=E.now(),lv=E.live,on=E.kind!=='off';const t=E.busy?'等你在浏览器的弹窗里选……':!on?(o.hear==='own'?'屏保开始后，灯窗和人跟着站内配乐动':o.hear==='off'?'画面不跟声音动':'还没有接上电脑里的声音'):lv<.1?`接上了${E.name}，现在没有东西在放`:`正在听${E.name}`+(b.ok?`，每分钟约 ${Math.round(b.bpm)} 拍`:'，没有明显的拍子');put(st,h('div.l',t),h('div.s.d',E.ext?'只在这台设备上分析，不录音，不上传。画面一帧也不取。':'气温、气压这些仪表和雷达只听天气的，不会跟着音乐动。'))};
  const connect=async k=>{o.hear=k;V.save();if(k!=='sys'&&E.ext)await E.open('off');draw()},plug=async()=>{if(E.ext)await E.open('off');else await E.open('sys');if(!dead)draw()};
  const draw=()=>{const F=document.activeElement?.dataset?.k;
    pick(S.shots,'shots',[['auto','自动换镜头'],['win','只看窗外'],['room','全景慢移'],['life','跟着一个人'],['still','停在原处']]);pick(S.lamp,'lamp',[['off','关灯'],['night','天黑才关'],['on','开着']]);pick(S.clock,'clock',[['small','小号'],['big','大号，带日期'],['off','不显示']]);
    put(S.hear,...HR.map(([v,n])=>btn(n,()=>connect(v),{cls:'dk',pressed:o.hear===v,data:'hear'+v})));
    // 接电脑里的声音：先把步骤写清楚，再让人点
    const sys=o.hear==='sys',li=(...a)=>h('ol.steps',...a.filter(Boolean).map(x=>h('li',x)));dv.style.display=sys?'':'none';
    if(sys)put(dv,...(!C.sys?[h('div.note','这个浏览器不把电脑里的声音交给网页，要用电脑上的 Chrome 或 Edge 打开本站。')]:C.old?[h('div.note',`这个 Chrome 是 ${C.ver} 版。在 Mac 上要 141 版以上才听得到电脑里的声音，更新后再来。`)]:[h('div.row',btn(E.busy?'等你在弹窗里选……':E.ext?'断开':'接上电脑里的声音',plug,{cls:E.ext?'dk':'rd'})),E.err&&!E.ext?h('div.note.wn',E.err):'',E.ext?h('div.note.s','接着的时候，本站自己的风声和机房声先静下来。屏幕上多出的“正在共享”小条点“隐藏”就不挡画面；点“停止分享”或关掉本页，就断开。'):
      li('点上面的按钮，浏览器会弹出一个窗口，问你要分享什么。','选“整个屏幕”，打开“同时分享系统音频”，再点“分享”。只想跟某个网页的声音，就选“标签页”里的那一页。',C.mac?'Mac 第一次用，要在“系统设置 → 隐私与安全性 → 录屏与系统录音”里允许这个浏览器，再把浏览器退出重开。macOS 要 14.2 以上。':'','回来点“开始屏保”。浏览器不会记住这个选择，下次打开本站要再接一次。')]));
    px.el.style.display=E.kind==='off'?'none':'';tip.textContent=o.hear==='own'?'站内每首曲子的拍子都是写好的：八分之七、八分之十一拍也点得准，“轨道”里四个人各数各的圈。'+(touch?'用电脑打开本站，还能跟着电脑里别的软件放的音乐动。':''):'';
    pick(S.tour,'tour',TOURS);ev.style.display=o.tour==='none'?'none':'';pick(S.every,'every',[[5,'5 分钟'],[15,'15 分钟'],[30,'30 分钟'],[60,'1 小时']]);
    pick(S.idle,'idle',[[0,'不自动'],[2,'2 分钟'],[5,'5 分钟'],[10,'10 分钟'],[30,'30 分钟']]);pick(S.sleep,'sleep',[[0,'一直亮'],[30,'30 分钟'],[60,'1 小时'],[120,'2 小时']]);
    put(S.etc,...[['full','全屏开始'],['dim','夜里调暗'],...(touch?[]:[['move','鼠标一动就退出']])].filter(([k])=>k!=='full'||ui.canFull()).map(([k,n])=>btn(n,()=>{o[k]=!o[k];V.save();draw()},{cls:'dk',pressed:o[k],data:'t'+k})));say();if(F)el.querySelector(`[data-k="${F}"]`)?.focus({preventScroll:true})};
  const loop=t=>{if(dead)return;raf=requestAnimationFrame(loop);if(t-last<70)return;last=t;px.draw();if((loop.n=(loop.n||0)+1)%7===0)say()};
  const copy=async()=>{const u=link(o,app.place,app.view);adr.textContent=u;try{await navigator.clipboard.writeText(u);toast('屏保网址已复制')}catch{toast('没能自动复制，网址在下面，可以手动选取')}};
  add(el,st,h('div.row',btn('开始屏保',()=>V.start(),{cls:'rd',icon:'moon'}),touch?null:btn('复制屏保网址',copy,{cls:'dk'})),head('跟着声音动'),S.hear,dv,px.el,tip,head('镜头'),S.shots,h('div.note.s','“跟着一个人”：镜头跟着站里的某个人过日子，他值班、吃饭、洗衣服、睡觉，都跟着看，隔几分钟换一个人。'),head('室内灯'),S.lamp,head('翻页钟'),S.clock,head('巡回值守'),S.tour,ev,h('div.note.s','“追黄昏”总去太阳正在地平线附近的地方，“追雨雪”去此刻正在下的地方，都按真实资料挑；一时取不到全球资料，就先各地轮流。退出后回到你自己的站点。'),head('没人动多久自动开始'),S.idle,head('开始后多久熄灯'),S.sleep,head('其他'),S.etc,
    ...(touch?[h('div.note.s',(ui.canFull()?'':'这个浏览器不让网页全屏，把本站添加到主屏幕，从图标打开就是全屏。')+'开着屏保时会请系统别关屏幕；整幅画面每分钟挪一个像素，钟隔几分钟换个角，免得留下残影。点一下屏幕，底下出来“值班记录”和“回控制室”两个按钮；再点别处也回来。')]:[head('当成电脑的屏保'),h('div.note','点“复制屏保网址”得到的地址，打开就直接是屏保，镜头、灯、时钟和站点都照现在的设置。放进能显示网页的屏保或壁纸软件里就能用。'),adr,
    h('div.note.s',C.mac?h('div','Mac 可以用开源的 WebViewScreenSaver。它没有苹果的公证，装的时候要自己在“隐私与安全性”里放行，介意就不要装。',h('a',{href:'https://github.com/liquidx/webviewscreensaver/releases',target:'_blank',rel:'noopener'},'下载页'),'。这样打开的屏保听不到电脑里的声音，要跟着音乐动，还是在 Chrome 里开。'):h('div','Windows 可以用 Lively Wallpaper 一类的软件。'),h('div','开着屏保时会请系统别关屏幕；整幅画面每分钟挪一个像素，钟隔几分钟换个角，免得留下残影。按 S 可以随时开始。动一下鼠标，底下出来“值班记录”和“回控制室”两个按钮；点别处、按别的键就回来，按 L 直接翻开值班记录。'))]));
  ev.append(S.every);draw();raf=requestAnimationFrame(loop);return{el,update(f){if(f)draw()},close(){dead=true;cancelAnimationFrame(raf);px.stop()}}}};

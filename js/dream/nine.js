// 第九站里能动手的东西。一份观测簿，傍晚要抄五样：气压、气温、风、云，最后发报；屋里屋外还有些零碎，点了都有反应。
// 画在景里的（钟针、风杯、鸽子、雨雪、灯）由 first.js 的 draw 来叫；凑近看的仪器是一块单独的小画布
import {h,btn,tx,tw,U} from '../ui/dom.js';
import {text} from '../scene/devices.js';
import {store} from '../data/api.js';
import {HZ,glow} from './stage.js';
const {sin,cos,abs,floor,round,max,min,PI,atan2,hypot}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
// 屋里能点的地方：[名字, x, y, 宽, 高]，x 以画面正中为零。小的排前面
export const SPOT={
 bird:['鸽子',0,372,24,18],temp:['温度表',38,304,18,46],baro:['气压表',-56,316,23,25],key:['电键',12,389,27,17],lamp:['台灯',-48,366,32,32],radio:['收报机',46,360,66,42],cup:['风杯',70,240,38,26],cal:['日历',-215,309,20,26],pen:['笔筒',-116,378,34,26],
 clock:['挂钟',-206,258,40,62],gram:['留声机',-228,340,64,130],sign:['站牌',168,242,30,100],stove:['炉子',186,376,38,82],cert:['镜框',332,280,56,68],umb:['伞桶',294,444,34,90],shelf:['搁板',-328,366,94,46],coat:['大衣',242,342,62,112],map:['海图',-334,266,84,98],
 dl:['抽屉',-136,408,56,46],dr:['抽屉',76,408,62,46],sky:['天',-46,226,92,42],tram:['街上',-46,300,92,82]};
const CLOUD={ci:['卷云','一丝一丝的，挂得最高'],ac:['高积云','一小块一小块，排着队'],sc:['层积云','大块大条，底下发灰'],ns:['雨层云','灰成一整片，没有边']};
// 五种天。P 气压（毫米），d 比三小时前，v 风速，dir 风向，c 云
const SKY={rain:{P:751.2,d:-2.6,v:4.2,dir:'东南',c:'ns',f:'今夜有雨'},snow:{P:757.4,d:-1.9,v:3.6,dir:'东北',c:'ns',f:'今夜有雪'},clear:{P:765.1,d:1.7,v:2.4,dir:'西北',c:'ci',f:'今夜晴'},gale:{P:748.3,d:-4.4,v:9.6,dir:'北',c:'sc',f:'今夜大风'},fair:{P:761.4,d:.6,v:3,dir:'东',c:'ac',f:'明早多云'}};
const MON=[4,5,9,15,20,24,28,28,24,18,12,6],REC=[['first','石灯路'],['tram','末班三路'],['waltz','少一拍']];
// 念数：气压一位一位报，气温和风按平常的念法
const cn=v=>[...String(v)].map(c=>'零一二三四五六七八九'[+c]??c).join(''),zh=n=>n<10?cn(n):(n<20?'十':cn(floor(n/10))+'十')+(n%10?cn(n%10):''),dot=x=>{const [a,b]=abs(x).toFixed(1).split('.');return zh(+a)+(b==='0'?'':'点'+cn(b))},mins=v=>{const n=max(1,floor(v));return n===2?'两':zh(n)},one=x=>x.toFixed(1),S5=['p','t','w','c'];
// —— 点了以后说什么 ——  一样东西几段话，轮着来
const TALK={
 pen:[['qy:红蓝铅笔。红的画雨，蓝的画晴。'],['vy:钢笔是我的。他借去，还回来，墨水总是满的。','qy:……顺手。']],
 clock:[['qy:快半分钟。我每天拨一回。'],['vy:它打点的时候，他就站直。','qy:……习惯。'],['qy:走得比我准。']],
 sign:[['qy:第九站。前头没有八个，门牌是九号。'],['vy:字是他写的。写了七张。','qy:……六张。']],
 stove:[['qy:谢谢。我正要加。'],['vy:煤要省着点。','vy:……再加一铲吧。'],['qy:从我来那天到现在，没灭过。']],
 coat:[['vy:左边那件，口袋里有两张票。电影的。','qy:……过期了。','vy:上礼拜六的。您没说。'],['qy:那件是她的。扣子我缝过。','vy:缝歪了。','vy:……没舍得拆。']],
 umb:[['qy:两把。一把是我的。','vy:他那把从来不带。','qy:谁没带的时候，就有得给。'],['vy:今天要带吗？','qy:等您抄完了，我才敢说。']],
 map:[['qy:图钉是各站来的报。红的，在下雨。'],['vy:这条细线是三路车。他画上去的。','qy:……方便。'],['qy:海那边还是空的。以后总要钉满。']],
 shelf:[['vy:那瓶是墨水，那瓶是止咳水。他拿错过。','qy:一回。'],['qy:干湿表的纱布，每礼拜三换。','vy:今天礼拜几，看他手上湿不湿就知道。']],
 cert:[['vy:他的结业证书。挂歪了，他不许人扶。','qy:……那是您挂的。'],['qy:上头印错了一个字。','vy:哪个？','qy:“一”。少一横也看不出来。']],
 tram:[['qy:三路。晚了二十秒。'],['vy:拉车的那位，天天这个时候过。','qy:他在等雨。下雨生意好。'],['vy:您数过吗？从这儿看得见多少盏灯。','qy:三十四盏。','vy:……我数的也是。']],
 lampoff:[['vy:关了也好，街上够亮。'],['qy:……省电。']],lampon:[['qy:还是开着。她要看字。'],['vy:谢谢。']],
 radio:[['vy:这一格是气象台。','qy:雨声？','vy:是天电。'],['vy:有人在唱。听不清词。','vy:……好听。'],['vy:这一格什么也没有。','qy:换一格？','vy:再听一会儿。']],
 gram:[['vy:还是这张。','qy:……嗯。'],['vy:换这张。三路车。','qy:有词吗？','vy:没有。您听轮子。'],['qy:这张划了。每四小节，少一拍。','vy:跳惯了，就照着少的跳。','qy:……您跟谁跳的。','vy:跟唱片。']],
 bird:[['vy:它不怕您。','qy:它怕我。'],['vy:谁喂它，它就朝谁那边落。'],['qy:……它从来没往我这边落过。','vy:您没喂过。','qy:我怕它胖。'],['vy:它不送信。它就是来吃的。']],
 cup:[['qy:原来的风杯掉过一只。红的那只，是搪瓷碗改的。'],['vy:风大的晚上，它在外头响。响惯了，就睡得着。']],
 again:[['qy:抄过了。一天一份。']]};
// 抽屉六只：里头搁着什么，谁接一句
const DRAW=[['一截铅笔，两头都削了','qy:短的那头画晴天。'],['一张三路车票，末班，打了两个洞','vy:那天说着话，坐过了站。'],['半排织好的毛线，灰绿的','vy:……那是要拆的。别看。'],['一块水果糖，糖纸折成了一只船','qy:糖是化了的。船是好的。'],['一张没寄的明信片：“此地无雨，勿念。”','qy:写完那天，就下雨了。'],['一只空表壳，垫着剪下来的报纸，上头只有一个“晴”字','vy:他说是防潮的。']];

export class Nine{
  constructor(D){this.D=D;this.S=D.S;this.on=false;this.o={sent:0,got:[],fed:0,rec:0,...store.get('nine',{})};
    // 观测簿
    const row=(k,n)=>{const v=h('span.v'),b=h('button.r',{type:'button',onclick:()=>this.ask(k)},h('span.n',n),v);this.rows[k]=[b,v];return b};this.rows={};
    this.bk=h('div.bk',{role:'group','aria-label':'观测簿'},h('div.t',h('span','观测簿'),this.dt=h('span.s')),row('p','气压'),row('t','气温'),row('w','风'),row('c','云'),row('s','发报'),row('f','照相'));
    // 凑近看的仪器
    this.cv=h('canvas',{role:'img'});this.cv.width=208;this.cv.height=132;this.g=this.cv.getContext('2d',{willReadFrequently:true});this.g.imageSmoothingEnabled=false;this.tt=h('span.t');this.hi=h('p.s',{role:'status'});this.ct=h('div.row');
    this.bx=h('section.ins',{role:'dialog'},h('header',this.tt,btn('',()=>this.close(),{cls:'dk ic',icon:'x',title:'放下'})),this.cv,this.hi,this.ct);this.el=h('div#nine',this.bk,this.bx);document.body.append(this.el);this.show();
    const at=e=>{const r=this.cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*208,(e.clientY-r.top)/r.height*132]};this.cv.addEventListener('pointerdown',e=>{if(!this.k)return;this.cv.setPointerCapture?.(e.pointerId);this.dn=1;this.pt?.(...at(e),0);e.preventDefault()});this.cv.addEventListener('pointermove',e=>{if(this.dn)this.pt?.(...at(e),1)});for(const k of['pointerup','pointercancel'])this.cv.addEventListener(k,e=>{if(!this.dn)return;this.dn=0;this.pt?.(...at(e),2)});
    // 空格当电键；别的键照旧
    addEventListener('keydown',e=>{if(this.k&&this.sp&&e.key===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)this.sp(1)}},true);addEventListener('keyup',e=>{if(this.k&&this.sp&&e.key===' '){e.preventDefault();this.sp(0)}},true)}
  save(){store.set('nine',this.o)}
  sfx(n,v){this.D.H.sound.sfx(n,v)}
  // 插进来说几句；凑近看东西的时候，他们自己的闲话先停一停
  say(A,ms=0){if(!A?.length)return;clearTimeout(this.st);const go=()=>{if(!this.on)return;this.D.talk.now(A)};ms?this.st=setTimeout(go,ms):go()}
  line(k){const A=TALK[k],i=(this.ix[k]??=-1)+1;this.ix[k]=i;return A[i%A.length]}

  // —— 进来、出去 ——
  enter(n){const d=this.d0=this.D.H.date?.()||new Date(),m=d.getUTCMonth(),wet=MON[m]<=6?'snow':'rain',O=[wet,'clear','gale','fair'];this.n=n;this.on=true;this.touched=0;this.idle=0;this.ix={};this.wk=O[this.o.sent%4];this.w={...SKY[this.wk]};{const e=[.5,0,1,.5][(d.getUTCDate()+n)%4];this.w.T=this.wk==='snow'?min(MON[m]-1,.5)+e-.5:MON[m]+({clear:-1.5,gale:-3,fair:2}[this.wk]??-.5)+e}
    this.got={};this.sent=0;this.cam=this.o.photo?1:0;this.wt=0;this.fallT=this.gustT=this.moonT=0;this.asked=this.hint=0;this.rk=0;this.bd={t:0,st:n||this.o.fed?1:0,p:0,f:0};this.lamp=1;this.heat=0;this.fall=0;this.gust=0;this.moon=0;this.cupA=0;this.clk=46*60;this.hop=0;this.drw=0;this.ding=0;this.dial=.7;this.dialT=.7;this.hl=null;this.book=false;this.dt.textContent=`${m+1}月${d.getUTCDate()}日　傍晚`;for(const k in this.rows)this.fill(k);if(this.o.photo){this.near(-62,66);for(const o of this.D.cast.ops)o.x=o.tx}this.el.classList.add('on');this.show()}
  leave(){if(!this.on)return;this.on=false;this.close();clearTimeout(this.st);clearTimeout(this.s2);this.D.H.sound.keyer?.(0);this.el.classList.remove('on','bkon')}
  get busy(){return!!this.k}
  // 观测簿：抄过的一格写上数，没轮到的发灰
  fill(k){const [b,v]=this.rows[k],G=this.got,all=S5.every(q=>q in G),w=this.w;v.textContent=k in G?{p:()=>one(w.P)+' 毫米',t:()=>one(w.T)+' ℃',w:()=>w.dir+' '+one(w.v)+' 米',c:()=>CLOUD[w.c][0],s:()=>'收到',f:()=>'一张'}[k]():k==='s'&&!all?'——':'　';b.classList.toggle('ok',k in G);b.classList.toggle('no',k==='s'&&!all);b.style.display=k==='f'&&!this.cam?'none':''}
  show(v=this.book){this.book=v;this.el.classList.toggle('bkon',v);this.D.bb?.setAttribute('aria-pressed',String(!!v))}
  // 从观测簿上点，或者点屋里的东西，都到这儿
  ask(k){this.touch();if(k==='s'&&!S5.every(q=>q in this.got)){this.say(['vy:还没齐。',`qy:还差${S5.filter(q=>!(q in this.got)).map(q=>({p:'气压',t:'气温',w:'风',c:'云'})[q]).join('、')}。`]);return}if(k in this.got&&k!=='f'){this.say(this.line('again'));return}this[{p:'baro',t:'temp',w:'wind',c:'sky',s:'key',f:'photo'}[k]]()}
  touch(){this.touched=1;this.idle=0;if(!this.D.stay)this.D.sit()}
  use(id){this.touch();const D=this.D;switch(id){
    case'baro':return this.ask('p');case'temp':return this.ask('t');case'sky':return this.ask('c');case'key':return this.ask('s');
    case'cup':if('w'in this.got)return this.say(this.line('cup'));return this.ask('w');
    case'clock':this.sfx('key');return this.say(this.line(id));
    case'lamp':this.lamp=this.lamp?0:1;this.sfx('btn');return this.say(this.line(this.lamp?'lampon':'lampoff'));
    case'stove':this.heat=1;this.sfx('coal');return this.say(this.line(id));
    case'gram':this.rk=(this.rk+1)%3;this.sfx('needle');D.H.sound.record?.(REC[this.rk][0],REC[this.rk][1]);D.star();return this.say(TALK.gram[this.rk]);
    case'radio':this.dialT=.12+((this.dialT+.37)%1)*.86;this.sfx('static');return this.say(this.line(id));
    case'bird':this.feed();return;
    case'tram':this.ding=1.6;this.sfx('ding');return this.say(this.line(id));
    case'cal':return this.page();
    case'dl':case'dr':return this.drawer();
    default:this.sfx('key');return this.say(this.line(id))}}
  feed(){const b=this.bd;if(!b.st)return;this.o.fed++;this.save();this.sfx('coo');b.near=1;b.hop=1;b.p=2.4;this.say(this.line('bird'))}
  // 抽屉：一只一只往下翻，翻过的记着
  drawer(){const G=this.o.got,i=DRAW.findIndex((_,k)=>!G.includes(k)),k=i<0?this.drw++%6:i,A=DRAW[k];this.sfx('open');if(i>=0){G.push(k);this.save()}this.D.H.toast(`抽屉里：${A[0]}　${G.length}/6`,5200);const L=[A[1]];if(i>=0&&G.length===6)L.push('qy:……都让您翻遍了。','vy:还有一只，锁着。','qy:那只没有东西。','vy:有。');this.say(L,260)}

  // —— 凑近看 ——
  open(k,title,{w=208,hh=132,label=title}={}){this.close(1);this.k=k;this.tt.textContent=title;this.bx.setAttribute('aria-label',label);this.cv.setAttribute('aria-label',label);this.ct.replaceChildren();this.hi.textContent='';this.pt=this.sp=this.pic=null;this.t=0;this.el.classList.add('ino');this.fit();this.D.ctl(false)}
  // 横屏：仪器在左，字和按钮在右；竖屏：上下排。一格取整数个物理像素，才清楚
  fit(){const d=devicePixelRatio||1,W=innerWidth,H=innerHeight,wide=W>H*1.15,say=min(H*.42,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--say'))||H*.33),touch=matchMedia('(pointer:coarse)').matches,side=wide?124*U:0,pad=wide?17*U:(touch?40:24*U)+30*U+max(30*U,42)+35*U,k=max(1,floor(min((W-side-24*U)/208,wide?3.2:2.6,(H-say-pad-10)/132)*d))/d,q=132*k+pad;
    this.bx.classList.toggle('wide',wide);this.cv.style.width=208*k+'px';this.cv.style.height=132*k+'px';this.bx.style.width=(wide?208*k+side+22*U:max(208*k,min(W-28*U,190*U))+16*U)+'px';this.bx.style.top=max(6,round((H-say-q)/2.2))+'px'}
  close(q){if(!this.k)return false;this.k=null;this.el.classList.remove('ino');this.pt=this.sp=this.pic=null;this.pose=0;this.D.H.sound.keyer?.(0);if(!q)this.sfx('close');return true}
  btns(...B){this.ct.replaceChildren(...B)}
  done(k,A){this.got[k]=1;this.fill(k);this.sfx('pen');clearTimeout(this.s2);this.s2=setTimeout(()=>{if(this.on)this.close(1)},620);const all=S5.every(q=>q in this.got);if(all&&S5.includes(k)){this.fill('s');A=[...A,'vy:齐了。',`qy:还有${mins((3600-this.clk)/60)}分钟。`]}this.say(A,300)}
  // 气压：先敲两下让针松开，再把铜针拨到跟它重合
  baro(){const w=this.w,P0=w.P-w.d;let v=w.P+(w.d<0?1.5:-1.4),s=0,set=P0,k=0,tap=0;const A=q=>(-135+(q-730)*4.5)*PI/180,from=(x,y)=>cl(730+(atan2(x-104,68-y)*180/PI+135)/4.5,730,790);this.open('p','盒式气压表');
    const knock=()=>{tap=min(9,tap+1);this.sfx('tap');v+=(w.P-v)*(tap>1?1:.55);s=1;k=0;this.hi.textContent=tap<2?'再敲一下。':'针松开了。把铜针拨过去，跟它重合。'},mv=d=>{set=cl(set+d,730,790);k=1};
    this.hi.textContent='隔着玻璃，轻轻敲两下。';let m=0,x0=0,y0=0;this.pt=(x,y,p)=>{if(!p){m=0;x0=x;y0=y}else if(p===1){if(hypot(x-x0,y-y0)>4)m=1;if(m)set=from(x,y)}else if(!m)knock()};
    this.btns(btn('敲一下',knock,{cls:'dk'}),btn('◂',()=>mv(-.5),{cls:'dk ic',title:'铜针往回拨'}),btn('▸',()=>mv(.5),{cls:'dk ic',title:'铜针往前拨'}),btn('记下',()=>{if(tap<2){this.hi.textContent='先敲两下。针会粘住。';return this.say(['qy:先敲两下。针会粘住。'])}if(abs(set-w.P)>.9){this.hi.textContent='铜针还没对上。';return this.sfx('key')}const d=abs(w.d);this.done('p',[`qy:${cn(one(w.P)).replace('.','点')}。比三点那回，${w.d<0?'低':'高'}了${dot(d)}。`,w.d<-3?'vy:……掉得好快。':w.d<0?'qy:还在降。':'vy:在往上走。'])},{cls:'rd'}));
    this.pic=(g,t,dt)=>{s*=Math.exp(-dt*3.2);const q=v+sin(t*38)*s*1.6;R(g,0,0,208,132,'#17120d');D(g,104,68,63,'#3a2614');D(g,104,68,61,'#5a3c20');D(g,104,68,57,'#7a5a2c');O(g,104,68,57,55,'#e0c078',-2.4,.4);D(g,104,68,53,'#cfc29a');for(let i=0;i<=60;i++){const a=A(730+i),L=i%10===0?7:i%5===0?5:3;L_(g,104+sin(a)*(51-L),68-cos(a)*(51-L),104+sin(a)*51,68-cos(a)*51,'#2a2420');if(i%10===0)tx(g,String(730+i),104+sin(a)*36,64-cos(a)*36,'#2a2420',8,'center')}
      tx(g,'雨',85,51,'#5a4630',10,'center');tx(g,'变',104,40,'#5a4630',10,'center');tx(g,'晴',124,51,'#5a4630',10,'center');tx(g,'毫米',104,94,'#7a6a4c',8,'center');
      const nd=(a,l,b,c,w2)=>{for(const o of w2?[-.6,0,.6]:[0])L_(g,104-sin(a)*b+cos(a)*o,68+cos(a)*b+sin(a)*o,104+sin(a)*l+cos(a)*o*.3,68-cos(a)*l+sin(a)*o*.3,c)};nd(A(set),42,8,'#a87a30',1);nd(A(q),46,14,'#1c2830',1);D(g,104,68,4,'#8a6a36');D(g,103,67,2,'#e8d09a');for(let i=0;i<26;i++){g.fillStyle='rgba(255,252,230,.13)';g.fillRect(66+i,58-i,9,1)}}}
  // 气温：眼睛要跟液面放平。看高了看低了，读出来都不对
  temp(){const T=this.w.T,T0=round(T),Y=66-(T-T0)*15;let e=Y>66?28:104,k=0;const mv=d=>{e=cl(e+d,14,118)};this.open('t','窗外的温度表');this.hi.textContent='上下挪眼睛，挪到视线跟红柱的顶端一样平。';this.pt=(x,y,p)=>{if(p<2)e=cl(y,14,118)};const read=()=>T+(e-Y)*.25/15;
    this.btns(btn('▴',()=>mv(-3),{cls:'dk ic',title:'眼睛往上'}),btn('▾',()=>mv(3),{cls:'dk ic',title:'眼睛往下'}),btn('记下',()=>{const o=e-Y;if(abs(o)>2.6){this.hi.textContent=o>0?'眼睛低了，刻度在后头，读出来就偏高。':'眼睛高了，读出来就偏低。';this.sfx('key');if(!k++)this.say(['vy:'+(o>0?'您蹲低了。':'您踮着脚呢。')]);return}this.done('t',[`vy:${T<0?'零下':''}${dot(T)}度。我记。`,T<8?'qy:……手冷吗。':'qy:比昨天暖。'])},{cls:'rd'}));
    this.pic=g=>{R(g,0,0,208,132,'#141a1c');for(let y=0;y<132;y+=2)R(g,0,y,208,1,'#182022');R(g,84,0,52,132,'#4a3a26');R(g,86,0,48,132,'#d2c8a4');R(g,86,0,2,132,'#e8dfbe');for(let i=-12;i<=12;i++){const y=round(66-i*7.5);if(y<2||y>130)continue;const f=i%2===0;R(g,112,y,f?9:5,1,'#2a2420');if(f)tx(g,String(T0+i/2),131,y-4,'#2a2420',8,'right')}
      R(g,103,0,6,132,'#a8a48c');R(g,104,0,4,132,'#efe9d0');R(g,105,round(Y),2,132,'#a83436');R(g,104,round(Y),4,1,'#c85a50');R(g,104,0,1,132,'#ffffff');
      const o=e-Y,ok=abs(o)<=2.6,c=ok?'#9ad6aa':'#c4a468',y1=Y-o*.16;for(let x=30;x<120;x+=ok?1:3)R(g,x,round(lerp(e,y1,(x-30)/90)),ok?1:2,1,c);R(g,118,round(y1)-1,4,3,c);
      const E=[[8,-4,12],[5,-3,18],[3,-2,22],[2,-1,24],[2,0,24],[3,1,22],[5,2,18],[8,3,12]];for(const [x,y,w] of E)R(g,x,round(e)+y,w,1,'#e8dcc0');D(g,17,e,4,'#3d6474');D(g,17,e,2,'#0c1114');R(g,18,round(e)-2,1,1,'#ffffff');for(let i=0;i<24;i++)R(g,2+i,round(e-5+abs(i-12)*.28),1,1,'#2a1c16');
      tx(g,'读作',164,46,'#8c9690',10,'center');tx(g,one(read()),164,60,ok?'#cbead3':'#d3ba92',12,'center',2)}}
  // 风：十秒里红杯子过了几回
  wind(){const w=this.w,rps=w.v/6;let run=-1,n=0,real=0,a=0,hit=0;this.open('w','风杯');this.hi.textContent='四只杯子，一只是红的。红的转到箭头那儿，就数一下。数十秒。';
    const go=()=>{if(run>=0&&run<10)return;run=0;n=real=0;this.sfx('btn');this.hi.textContent='数着……'},tap=()=>{if(run<0||run>=10)return go();n++;hit=1;this.sfx('tap')};this.sp=v=>v&&tap();this.pt=(x,y,p)=>{if(!p)tap()};
    const b1=btn('开始数',tap,{cls:'rd'});this.btns(b1);
    this.pic=(g,t,dt)=>{const f=rps*(1+.10*sin(t*.9)),a0=a;a+=dt*f*2*PI;hit=max(0,hit-dt*5);if(run>=0&&run<10){run+=dt;if(floor(a/(2*PI))>floor(a0/(2*PI)))real++;b1.replaceChildren('数一下');if(run>=10){run=10;b1.replaceChildren('再数一回');this.sfx('bell');const o=abs(n-real);if(o<=1){this.sp=null;w.v=real*.6;this.done('w',[`vy:${n}圈。`,`qy:一圈算零点六米。${w.dir}风，${dot(real*.6)}米。`,w.v>7?'vy:招牌都在晃。':'qy:不算大。'])}else{this.hi.textContent=n?`您数了 ${n} 圈，他数了 ${real} 圈。再来一回。`:'一圈也没数上。再来一回。';this.say([n<real?'qy:……漏了几圈。':'qy:多数了。','vy:不急。风又不走。'])}}}
      R(g,0,0,208,132,'#12191b');for(let i=0;i<60;i++)R(g,(i*37+floor(t*26*(1+i%3)))%208,(i*53)%132,3+i%4,1,'#1b2527');const X=66,Y=66;D(g,X,Y,5,'#3a4448');const Q=[0,1,2,3].map(i=>{const b=a+i*PI/2;return[cos(b),sin(b),i]}).sort((p,q)=>p[1]-q[1]);for(const [c,s] of Q)for(const o of[0,1])L_(g,X,Y+o,X+c*42,Y+o+s*42,o?'#2c3438':'#8a9698');for(const [c,s,i] of Q){const x=X+c*42,y=Y+s*42,k=i?['#7c8a88','#b4beb4','#3c484a']:['#a83436','#e07a64','#4a1418'];D(g,x,y,10,k[2]);D(g,x-1,y-1,9,k[0]);D(g,x+s*3-1,y-c*3-1,5,k[2]);R(g,round(x-5),round(y-6),4,1,k[1])}D(g,X,Y,4,'#c0c8bc');
      const hot=hit>0;for(let i=0;i<7;i++)R(g,121+i,66-i,1,i*2+1,hot?'#9ad6aa':'#c4a468');const u=cl(run,0,10);D(g,168,54,28,'#5a4426');D(g,168,54,26,'#b8924e');D(g,168,54,23,'#dcd2b0');for(let i=0;i<10;i++){const b=i/10*2*PI;L_(g,168+sin(b)*19,54-cos(b)*19,168+sin(b)*22,54-cos(b)*22,'#2a2420');if(i%5===0)tx(g,String(i||10),168+sin(b)*13,50-cos(b)*13,'#2a2420',8,'center')}{const b=u/10*2*PI;for(let i=0;i<20;i++)R(g,round(168+sin(b)*i),round(54-cos(b)*i),1,1,'#8a2a2a')}D(g,168,54,2,'#2a2420');R(g,165,22,7,4,'#b8924e');tx(g,String(n),168,92,'#d3ba92',12,'center',2)}}
  // 云：拿天上的跟图谱比。拿不准就伸直胳膊，用三根手指量
  sky(){const c=this.w.c,K=Object.keys(CLOUD),M=clouds(c,122,124,7),P=K.map((k,i)=>clouds(k,38,42,20+i));let hand=0,k=0;this.open('c','云');this.hi.textContent='左边是窗外的天，右边是图谱。拿不准，伸直胳膊用三根手指量。';
    const pick=q=>{if(q===c){this.done('c',[{ns:'qy:雨层云。太阳在后头，看不见。',ci:'qy:卷云。最高的一种，都是冰。',ac:'qy:高积云。一块比三根手指窄。',sc:'qy:层积云。一块比三根手指宽。'}[c],'vy:……跟图上一样。'])}else{this.hi.textContent=q==='ac'&&c==='sc'?'伸手量量：一块比三根手指还宽。':q==='sc'&&c==='ac'?'伸手量量：一块还没有三根手指宽。':`${CLOUD[q][0]}是${CLOUD[q][1]}。`;this.sfx('key');if(!k++)this.say(['qy:我头一年，也常认错。'])}};
    this.pt=(x,y,p)=>{if(p)return;if(x>128){const i=(y>66?2:0)+(x>168?1:0);pick(K[i])}else hand=hand?0:1};
    this.btns(...K.map(q=>btn(CLOUD[q][0],()=>pick(q),{cls:'dk'})),btn('伸手量',()=>{hand=hand?0:1},{cls:'dk'}));
    this.pic=g=>{R(g,0,0,208,132,'#17120d');R(g,3,3,124,126,'#6a4e26');g.drawImage(M,4,4);if(hand)for(let i=0;i<3;i++){const x=54+i*9,y=[50,44,49][i];R(g,x,y+3,8,90,'#5a3c2c');R(g,x+1,y,6,90,'#c89a78');R(g,x,y+3,1,90,'#8a6048');R(g,x+2,y+1,4,5,'#e0bc9c');R(g,x+2,y+22,5,1,'#8a6048')}
      K.forEach((q,i)=>{const x=130+(i&1)*39,y=3+(i>>1)*64;R(g,x,y,38,62,'#d2c8a4');g.drawImage(P[i],0,0,36,42,x+1,y+1,36,42);tx(g,CLOUD[q][0],x+19,y+47,'#2a2420',10,'center')})}}
  // 电键：九，四长一短
  key(){const W='----.';let seq='',on=0,t0=0,lim=0,note='',tape=[],now=0,rep=null,win=0;this.open('s','电键');this.hi.textContent='数字她已经发完了。最后是站号：九，四长一短。按住是长，点一下是短。空格也行。';
    const dn=v=>{if(win||!!v===!!on)return;on=v?1:0;this.D.H.sound.keyer?.(on);this.sfx('tap');if(on){t0=now;return}const L=now-t0,c=L>.20?'-':'.';tape.push([t0,now]);seq+=c;lim=now+1.5;if(seq.length===5){if(seq===W){win=1;this.hi.textContent='……';ok()}else{const b=[...seq].findIndex((q,i)=>q!==W[i]);this.hi.textContent=b===4?'最后那一下要短。再来一遍。':'前头四下都要长，按住了再放。再来一遍。';if(!rep++)this.say(['vy:我头一回，也按成了别的站。'])}setTimeout(()=>{if(!win)seq=''},500)}};
    const ok=()=>{const T=this;this.sent=1;this.say(['vy:……对方抄收。','vy:您的手，很稳。'],500);this.s2=setTimeout(()=>{if(!T.on)return;T.hi.textContent='有人回了。';let t=0;const Q='--...';for(const c of Q){const L=c==='-'?.42:.14;setTimeout(()=>{if(!T.on)return;T.D.H.sound.keyer?.(1,520);T.lit=1},t*1e3);setTimeout(()=>{T.D.H.sound.keyer?.(0);T.lit=0;if(T.on)tape.push([now-L,now])},(t+L)*1e3);t+=L+.16}T.s2=setTimeout(()=>T.after(),t*1e3+700)},5200)};
    this.sp=dn;this.pt=(x,y,p)=>{if(p===0)dn(1);else if(p===2)dn(0)};const b=h('button.btn.rd',{type:'button'},'按住');b.addEventListener('pointerdown',e=>{b.setPointerCapture?.(e.pointerId);dn(1)});for(const k of['pointerup','pointercancel'])b.addEventListener(k,()=>dn(0));this.btns(b);
    this.pic=(g,t,dt)=>{now+=dt;if(!on&&seq&&!win&&now>lim){seq='';this.hi.textContent='停久了，那边以为是别的字。从头来。'}const d=on?3:0;R(g,0,0,208,132,'#17120d');for(let i=0;i<14;i++)R(g,0,40+i*5,208,1,'#1a140f');R(g,0,10,208,20,'#8a7a54');R(g,0,11,208,18,'#d2c8a4');for(const [a,b2]of[...tape,...(on?[[t0,now]]:[])]){const x1=170-(now-b2)*46,x0=170-(now-a)*46;if(x1<0)continue;R(g,round(max(0,x0)),18,max(2,round(x1-max(0,x0))),4,'#2a2f4a')}R(g,170,6,3,28,'#5a4426');R(g,171,16+d,1,8,'#c0c8bc');
      tx(g,'九',22,38,'#d3ba92',12);[...W].forEach((c,i)=>{const x=40+i*18,on2=i<seq.length;R(g,x,43,c==='-'?13:4,4,on2?(seq[i]===c?'#9ad6aa':'#ca6661'):'#5a4c34')});
      brassKey(g,on);
      const L=on||this.lit;D(g,186,54,8,'#3a2e1c');D(g,186,54,6,L?'#ffd888':'#5a3c20');R(g,183,50,3,2,L?'#fff6dc':'#8a6a48');if(this.lit)tx(g,'来报',186,66,'#d3ba92',10,'center')}}
  // 发出去以后：那边回了一个七；他写的预报应验；她想照一张相
  after(){if(!this.on)return;this.got.s=1;this.fill('s');this.o.sent++;this.o.last={k:this.wk,...this.w};this.save();this.D.H.log?.(`第九站，傍晚的报发出去了：气压 ${one(this.w.P)} 毫米，气温 ${one(this.w.T)} ℃，${this.w.dir}风 ${one(this.w.v)} 米，${CLOUD[this.w.c][0]}。那边回了一个“七”`);this.close(1);this.clk=3600;this.sfx('strike');const F=this.w.f,first=this.o.sent===1;
    this.say([...(first?['vy:有人回了。……七。','qy:没有七站。','vy:前头也没有八个呀。','qy:……抄上吧。']:['vy:回了。还是那个七。','qy:每回都是他。','vy:手法也一样。……有点像我。']),`qy:我写的是，${F}。`,...(first?['vy:大概？',`qy:……${F}。不写“大概”。`]:[])],700);this.wt=first?15:9}
  weather(){const k=this.wk,Z=this.D.H.sound;if(Z.on&&Z.dream)Z.breeze({wind:k==='gale'?12:this.w.v,kind:k==='rain'||k==='snow'?k:'none',amt:.6});if(k==='rain'||k==='snow'){this.fallT=1;this.say([k==='snow'?'vy:下了。':'vy:您听。','vy:……您报对了。','qy:（往窗边走了半步）'])}else if(k==='gale'){this.gustT=1;this.say(['vy:招牌响了。','qy:窗子我都插上了。','vy:您报对了。'])}else if(k==='clear'){this.moonT=1;this.say(['vy:月亮出来了。','qy:……嗯。晴。'])}else this.say(['qy:明早才知道。','vy:那您明早告诉我。']);
    this.ct2=setTimeout(()=>{if(!this.on)return;this.cam=1;this.fill('f');this.show(true);this.say(['vy:站里新到一只照相机，还没有人会用。','qy:薇拉小姐，别麻烦人家。','vy:……就一张。'])},11e3)}
  // 照相：毛玻璃上的人是倒着的。照不进两个人，得站近一点；照完谁也没有往回挪
  near(a,b){const k=this.S.V<260?.74:1,O=this.D.cast.ops;O[0].tx=a*k;O[1].tx=b*k}
  photo(){const S=this.S,PW=168,PH=112,PX=20,PY=10;S.camT=0;S.glide=false;let fl=0,im=null,dev=0;this.open('f','照相机');this.hi.textContent='毛玻璃上的人是倒着的，洗出来就正过来了。等他们站好，按快门。';this.pose=1;this.pk=-1;this.pz=5;this.near(-26,28);if(!this.got.f)this.say(['vy:站近一点，照不进去。','qy:……这样？','vy:再近一点。'],500);
    // 从画面上取下这一块，一格对一格；按下去那一刻，镁光把人照亮
    const grab=lit=>{S.home(1);const q=S.q,x=round((S.V/2-S.cam-PW/2+1)*q),y=(362-S.top)*q,[c,g]=mk2(PW,PH);g.drawImage(S.cv,x,y,PW*q,PH*q,0,0,PW,PH);if(lit){g.globalCompositeOperation='color-dodge';const z=g.createRadialGradient(PW/2,62,8,PW/2,62,96);z.addColorStop(0,'rgb(150,144,132)');z.addColorStop(.6,'rgb(104,98,88)');z.addColorStop(1,'rgb(20,18,16)');g.fillStyle=z;g.fillRect(0,0,PW,PH)}return c};
    const snap=()=>{if(im)return;fl=1;this.sfx('cam');im=sepia(grab(1));dev=.01;this.o.photo=im.toDataURL('image/png');this.o.pd=this.d0.getTime();this.save();this.pose=0;this.hi.textContent='显影……';this.btns(btn('再照一张',()=>{im=null;dev=0;this.pose=1;this.hi.textContent='等他们站好，按快门。';this.btns(b0)},{cls:'dk'}),btn('就这张',()=>{this.got.f=1;this.fill('f');this.close(1);this.D.H.photo?.();this.say(['vy:洗好了，给您留一张。','qy:照相的人，没有照进去。','vy:那就写在背面。','qy:……写什么？','vy:写“天气很好”。'])},{cls:'rd'}))};
    const b0=btn('按快门',snap,{cls:'rd'});this.btns(b0);this.sp=v=>v&&snap();
    this.pic=(g,t,dt)=>{R(g,0,0,208,132,'#0c0a08');R(g,2,2,204,128,'#2a1a0e');R(g,2,2,204,1,'#5a3c20');for(let i=0;i<5;i++)B_(g,4+i*2,4+i,200-i*4,124-i*2,i&1?'#1a110a':'#241710');for(const [x,y]of[[5,5],[197,5],[5,121],[197,121]]){R(g,x,y,6,6,'#8a6a36');R(g,x,y,6,1,'#e0c078');R(g,x+2,y+2,2,2,'#3a2614')}
      if(im){dev=min(1,dev+dt*.34);R(g,PX-5,PY-5,PW+10,PH+10,'#e4dabc');for(let i=0;i<PW+10;i+=3){R(g,PX-5+i,PY-6,2,1,'#e4dabc');R(g,PX-5+i,PY+PH+5,2,1,'#e4dabc')}R(g,PX,PY,PW,PH,'#d6c69e');g.globalAlpha=round(dev*10)/10;g.drawImage(im,PX,PY);g.globalAlpha=1;if(dev>=1&&this.hi.textContent==='显影……')this.hi.textContent='……照相的人没有照进去。'}
      else{const c=grab();g.save();g.translate(PX+PW,PY+PH);g.rotate(PI);g.drawImage(c,0,0);g.restore();g.fillStyle='rgba(206,222,212,.12)';g.fillRect(PX,PY,PW,PH);g.fillStyle='rgba(16,20,18,.4)';for(let i=1;i<3;i++){g.fillRect(PX,PY+round(i*PH/3),PW,1);g.fillRect(PX+round(i*PW/3),PY,1,PH)}B_(g,PX-2,PY-2,PW+4,PH+4,'#0c0a08')}
      if(fl>0){g.fillStyle=`rgba(255,250,230,${fl.toFixed(2)})`;g.fillRect(0,0,208,132);fl=max(0,fl-dt*2.6)}}}
  // 日历：那一年的今天，值守的地方是什么天（ERA5 再分析，一九四〇年起有）
  page(){this.open('cal','日历');const p=this.D.H.place?.(),d=this.d0,m=d.getUTCMonth()+1,D0=m===2?min(28,d.getUTCDate()):d.getUTCDate(),wd=new Date(Date.UTC(1947,m-1,D0)).getUTCDay();let r=null,er=0;this.hi.textContent='那一年的今天，您那边是什么天。';this.sfx('flip');this.btns(btn('放下',()=>this.close(),{cls:'dk'}));this.D.H.day47?.().then(v=>{r=v;if(this.k==='cal'&&v){this.hi.textContent='资料是后来的人往回算的：ERA5 再分析，一九四〇年起。';this.say([`vy:${p?.name||'那边'}。${v.t}。`,'qy:您那边的？','vy:今早抄收的，顺手记了一笔。'])}}).catch(()=>{er=1});
    this.pic=(g,t)=>{R(g,0,0,208,132,'#17120d');R(g,34,6,140,120,'#8a7a54');R(g,36,4,140,120,'#dcd2b0');R(g,36,4,140,16,'#9a3436');tx(g,'一九四七年',106,6,'#f0e6ca',12,'center');tx(g,String(m)+' 月',62,26,'#4a3a2a',12,'center');tx(g,String(D0),106,24,'#9a3436',12,'center',3);tx(g,'星期'+'日一二三四五六'[wd],150,26,'#4a3a2a',12,'center');R(g,44,66,124,1,'#a89a74');tx(g,p?.name||'',106,72,'#2a2420',12,'center');if(r)r.L.forEach((s,i)=>tx(g,s,106,88+i*12,'#2a2420',10,'center'));else tx(g,er?'这一页还没抄回来':'抄着'+'.'.repeat(1+floor(t*2)%3),106,94,'#7a6a4c',10,'center')}}

  // —— 每帧 ——
  tick(dt){if(!this.on)return;this.idle+=dt;const D=this.D,w=this.w;this.t=(this.t||0)+dt;if(this.k&&!D.talk.busy())D.talk.gap=max(D.talk.gap,2.4);if(!this.asked&&D.talk.cur?.k?.id?.startsWith('f1-ask')){this.asked=1;this.show(true)}
    if(this.clk<3540||this.sent)this.clk+=dt;this.dial+=(this.dialT-this.dial)*(1-Math.exp(-dt*5));this.heat=max(0,this.heat-dt/26);this.ding=max(0,this.ding-dt);
    for(const [a,b]of[['fall','fallT'],['gust','gustT'],['moon','moonT']])if(this[b]&&this[a]<1)this[a]=min(1,this[a]+dt/7);
    this.cupA+=dt*(w.v/6)*(1+this.gust*.8)*2*PI*(1+.10*sin(this.t*.9));if(this.wt>0&&(this.wt-=dt)<=0)this.weather();
    // 鸽子：先在窗外头，喂过就落到桌子这一边来
    const b=this.bd;b.t+=dt;if(!b.st&&b.t>14){b.st=1;b.t=0;b.fly=1;this.sfx('coo')}if(b.fly>0)b.fly=max(0,b.fly-dt/1.3);if(b.hop>0)b.hop=max(0,b.hop-dt/.8);if(b.p>0)b.p-=dt;else if(Math.random()<dt*.12)b.p=1.1;
    // 照相时他们要摆样子：站直、互相看一眼、低头，几秒换一回
    if(this.pose){this.pz=(this.pz??0)-dt;if(this.pz<0){this.pz=2.6;const [a,c]=D.cast.ops,k=this.pk=((this.pk??-1)+1)%4;for(const o of D.cast.ops){o.shy=0;o.lis=0}if(k===0){a.sal=2.4}else if(k===1){c.lis=2.4}else if(k===2){a.lis=2.4;c.lis=2.4}else{a.shy=2.4;c.shy=2}}}
    // 久坐不动，教一句怎么开头
    if(!this.touched&&this.idle>26&&!D.talk.busy()&&!this.hint){this.hint=1;this.show(true);this.say(['qy:……那只圆盒子，您敲两下看。'])}
    if(this.k&&this.pic){this.pic(this.g,this.t,min(.1,dt))}}
  // 点到什么了
  hit(x,y){if(!this.on||this.k)return null;for(const k in SPOT){const [,a,b,w,q]=SPOT[k];if(k==='bird'){const B=this.bd;if(!B.st)continue;const X=B.near?-4:12,Y=B.near?398:388;if(abs(x-X)<14&&y>Y-20&&y<Y+4)return k;continue}if(x>=a-3&&x<=a+w+3&&y>=b-3&&y<=b+q+3)return k}return null}
  box(k){if(k==='bird'){const B=this.bd;return B.near?[-18,380,28,20]:[0,374,24,16]}return SPOT[k].slice(1)}

  // —— 画在街和屋子之间：风杯、鸽子、雨雪 ——
  under(G){if(!this.w)return;const g=G.g,t=this.t,X=G.M(0,1),top=G.top,wet=this.fall,k=this.wk;g.save();g.beginPath();g.rect(X-126,226-top,252,164);g.clip();
    if(this.gust>0||wet>0){g.globalAlpha=.20*max(wet,this.gust*.7);g.fillStyle='#0c1418';g.fillRect(X-126,226-top,252,164);g.globalAlpha=1}
    if(this.moon>0){const y=258-top+(1-this.moon)*16;G.glow(-30,258+(1-this.moon)*16,1,34,'#f0e4b8',.5*this.moon,1.6);g.globalAlpha=this.moon;D(g,X-30,y,6,'#f4ecc8');D(g,X-31,y-1,2,'#d8cca0');g.globalAlpha=1}
    if(wet>0&&k==='rain'){ // 路面湿了：灯在地上拖出一道一道的影子
      for(const [x,y]of(G.m.s||[]).slice(0,40)){const L=(372-y)*.5+18;g.fillStyle='#ffb860';for(let j=0;j<L;j+=2){g.globalAlpha=.16*wet*(1-j/L)*(.6+.4*sin(t*3+j*.7+x));g.fillRect(X+x+round(sin(j*.9+t*2)*1.2),336+j-top,2,1)}}g.globalAlpha=1;g.fillStyle='#b8ccd0';for(let i=0;i<150*wet;i++){const z=.4+(i*.618%1)*.9,x=((i*47.3+t*22*z)%268)-134,y=((i*31.7+t*330*z)%176);g.globalAlpha=.16+.26*z;g.fillRect(X+round(x),226+round(y)-top,1,round(4+6*z))}g.globalAlpha=1}
    if(wet>0&&k==='snow'){g.fillStyle='#e6ece8';for(let i=0;i<170*wet;i++){const z=.35+(i*.618%1)*.9,x=((i*47.3+t*9*z+sin(t*.8+i)*7)%268+268)%268-134,y=((i*31.7+t*27*z)%176);g.globalAlpha=.35+.5*z;g.fillRect(X+round(x),226+round(y)-top,z>.95?2:1,z>.95?2:1)}g.globalAlpha=1}
    if(this.gust>0){g.fillStyle='#c8b890';for(let i=0;i<14;i++){const x=((i*61+t*(90+i*7))%300)-150,y=300+i*5+sin(t*3+i)*9;g.globalAlpha=.7*this.gust;g.fillRect(X+round(x),round(y)-top,2,1)}g.globalAlpha=1}
    // 风杯：伸在窗外的一根铁杆上，四只杯子，一只红的
    {const cx=X+89,cy=254-top;R(g,cx-1,cy,2,140,'#1a2224');R(g,cx-1,cy,1,140,'#3c484a');const Q=[0,1,2,3].map(i=>{const a=this.cupA+i*PI/2;return[cos(a),sin(a),i]}).sort((a,b)=>a[1]-b[1]);for(const [c,s,i]of Q){const x=cx+c*13,y=cy-2+s*3.4;L_(g,cx,cy-2,x,y,'#5a686a');const K=i?['#8c9a96','#3c484a']:['#c04a42','#4a1418'];D(g,x,y,3,K[1]);D(g,x-(s>0?.5:0),y-.5,2.4,K[0])}D(g,cx,cy-2,1.6,'#a8b4ac');R(g,cx-3,cy+4,6,3,'#2a3436')}
    this.pigeon(g,X,top,0);g.restore()}
  pigeon(g,X,top,near){const b=this.bd;if(!b.st||!!b.near!==!!near)return;const k=near?2:1,x=X+(near?-4:12),y=(near?401:389)-top,t=this.t;let dx=0,dy=0;if(b.fly>0){dx=-60*b.fly;dy=-50*b.fly}if(near&&b.hop>0){dx=-50*b.hop;dy=-22*sin(b.hop*PI)}const fl=b.fly>0||b.hop>0,F=fl?(floor(t*12)&1?BIRD.up:BIRD.dn):b.p>0&&floor(t*5)&1?BIRD.peck:BIRD.sit;F.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=BC[r[i]];if(c){g.fillStyle=c;g.fillRect(round(x+dx)+(i-6)*k,round(y+dy)+(j-F.length)*k,k,k)}}})}
  // —— 画在屋子上：钟针、气压表、日历、指针、灯、炉火、桌上的鸽子 ——
  over(G){if(!this.w)return;const g=G.g,X=G.M(0,1),top=G.top,t=this.t,H=(cx,cy,a,l,c,b=0)=>{g.fillStyle=c;for(let k=-b;k<=l;k++)g.fillRect(X+round(cx+sin(a)*k),round(cy-cos(a)*k-top),1,1)};
    const s=17*3600+min(this.clk,3540+(this.sent?1e9:59)),m=s/60;H(-186.5,278.3,m/720*2*PI,7.4,'#1c1814');H(-186.5,278.3,m/60*2*PI,11.6,'#1c1814');H(-186.5,278.3,floor(s)/60*2*PI,10.6,'#8a2a2a',3);
    {const a=sin(t*3.14)*3.2;g.fillStyle='#120c08';g.fillRect(X-194,304-top,15,11);g.fillStyle='#c49a50';D(g,X-186.5+a,310-top,2.6,'#b8904a');g.fillRect(X-187+round(a),308-top,1,1)}
    // 窗框上那只盒式气压表：针一直指着此刻的气压，铜针停在上一回
    {const x=X-44,y=328-top,a=(-135+(this.w.P-730)*4.5)*PI/180,b=a-this.w.d*.0785;D(g,x+1,y+1,10,'#0c0a08');D(g,x,y,10,'#4a3218');D(g,x,y,9,'#a07a40');D(g,x-1,y-1,8,'#c8a060');D(g,x,y,7,'#8f8a70');D(g,x,y,6.4,'#b9b294');for(let i=0;i<9;i++){const q=(-135+i*33.75)*PI/180;R(g,round(x+sin(q)*6),round(y-cos(q)*6),1,1,'#3a3024')}L_(g,x,y,x+sin(b)*4,y-cos(b)*4,'#a87a30');L_(g,x-sin(a)*2,y+cos(a)*2,x+sin(a)*5,y-cos(a)*5,'#1c2024');R(g,x-1,y-11,2,2,'#c8a060')}
    text(g,String(this.d0.getUTCDate()),X-204,318-top,'#4a2a24',8,'center');
    H(68.4,377.7,-2.1+this.dial*4.2,6.6,'#2a1c14');
    if(!this.lamp){const v=this.dk??=dark();g.drawImage(v,X-33-90,378-top-46)}
    if(this.heat>0)G.glow(206,429,1,54,'#ff9a48',.42*this.heat,1.5);
    if(this.ding>0)G.glow(-12,330,1,round(16+8*sin(t*20)),'#ffe8b0',.5*min(1,this.ding),1.5);
    this.pigeon(g,X,top,1)}
  // 提示：动过鼠标或点过画面以后，能点的东西上闪一粒光；鼠标停在上头，写出名字
  marks(G){if(!this.w)return;const g=G.g,X=G.M(0,1),top=G.top,t=this.t;if(this.D.shown>0&&!this.k&&!this.hl){let i=0;for(const k in SPOT){if(k==='bird'&&!this.bd.st)continue;const [a,b,w]=this.box(k),x=X+a+(w>>1),y=b-3-top+round(sin(t*3+i)*.8),v=.35+.4*sin(t*4+i++*1.3);if(x<4||x>G.W-4)continue;g.globalAlpha=cl(v,.15,.8);g.fillStyle='#ffe4a8';g.fillRect(x,y-1,1,3);g.fillRect(x-1,y,3,1)}g.globalAlpha=1}
    const k=this.hl;if(k&&!this.k){const [a,b,w,q]=this.box(k),x0=X+a-2,y0=b-2-top,x1=x0+w+3,y1=y0+q+3,C=(x,y,u,v)=>{g.fillRect(u>0?x:x-4,y,5,1);g.fillRect(x,v>0?y:y-4,1,5)};g.fillStyle='#d8cfa8';C(x0,y0,1,1);C(x1,y0,-1,1);C(x0,y1,1,-1);C(x1,y1,-1,-1);const s=SPOT[k][0],n=[...s].length*12+10,tx0=round(cl(x0+(w>>1)-(n>>1),2,G.W-n-2)),ty=max(2,y0-18);g.fillStyle='#0b0d0f';g.fillRect(tx0-1,ty-1,n+2,17);g.fillStyle='#6e2426';g.fillRect(tx0,ty,n,15);g.fillStyle='#8f3533';g.fillRect(tx0,ty,n,1);text(g,s,tx0+5,ty+2,'#ece4c8',12)}}
}
// —— 小画布上的几样笔 ——
const R=(g,x,y,w,q,c)=>{g.fillStyle=c;g.fillRect(x,y,w,q)};
function D(g,x,y,r,c){g.fillStyle=c;const n=Math.ceil(r);for(let j=-n;j<=n;j++){const w=Math.sqrt(max(0,r*r+r*.6-j*j));if(w>0)g.fillRect(round(x-w),round(y+j),max(1,round(w*2)),1)}}
function L_(g,x0,y0,x1,y1,c){g.fillStyle=c;const n=max(1,Math.ceil(max(abs(x1-x0),abs(y1-y0))));for(let i=0;i<=n;i++)g.fillRect(round(lerp(x0,x1,i/n)),round(lerp(y0,y1,i/n)),1,1)}
const O=(g,x,y,r,r0,c,a0,a1)=>{g.fillStyle=c;for(let a=a0;a<a1;a+=.012)for(let q=r0;q<=r;q+=.8)g.fillRect(round(x+sin(a)*q),round(y-cos(a)*q),1,1)};
const B_=(g,x,y,w,q,c)=>{x=round(x);y=round(y);w=round(w);q=round(q);g.fillStyle=c;g.fillRect(x,y,w,2);g.fillRect(x,y+q-2,w,2);g.fillRect(x,y,2,q);g.fillRect(x+w-2,y,2,q)};
const mk2=(w,q)=>{const c=document.createElement('canvas');c.width=w;c.height=q;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]};
const B8=[0,32,8,40,2,34,10,42,48,16,56,24,50,18,58,26,12,44,4,36,14,46,6,38,60,28,52,20,62,30,54,22,3,35,11,43,1,33,9,41,51,19,59,27,49,17,57,25,15,47,7,39,13,45,5,37,63,31,55,23,61,29,53,21].map(v=>(v+.5)/64);
// 洗成棕色的老照片：拉开反差，八档颜色，只在两档交界处用网点；四角暗一点，纸上有两道细划痕
function sepia(c){const w=c.width,q=c.height,g=c.getContext('2d'),I=g.getImageData(0,0,w,q),d=I.data,L=new Float32Array(w*q);for(let i=0;i<w*q;i++)L[i]=d[i*4]*.34+d[i*4+1]*.5+d[i*4+2]*.16;const s=[...L].sort((a,b)=>a-b),lo=s[floor(s.length*.03)],hi=s[floor(s.length*.975)],C=[[34,24,17],[58,42,28],[86,64,42],[116,89,59],[148,117,80],[180,150,107],[210,184,140],[234,216,178]],n=C.length-1;for(let y=0;y<q;y++)for(let x=0;x<w;x++){const i=y*w+x,u=x/w*2-1,v=y/q*2-1;let k=Math.pow(cl((L[i]-lo)/(hi-lo||1),0,1),.70)*(1-.16*(u*u+v*v))+.03;if(x===41&&y%7<5||x===122&&y>30&&y%9<6)k+=.10;k=cl(k,0,.999)*n;const f=floor(k),e=cl((k-f-.5)*2.6+.5,0,1),m=min(n,f+(e>B8[(y&7)*8+(x&7)]?1:0)),p=C[m];d[i*4]=p[0];d[i*4+1]=p[1];d[i*4+2]=p[2];d[i*4+3]=255}g.putImageData(I,0,0);return c}
// 台灯灭了：桌子这一块暗下来
function dark(){const [c,g]=mk2(180,96),I=g.createImageData(180,96);for(let y=0;y<96;y++)for(let x=0;x<180;x++){const u=(x-90)/90,v=(y-46)/48,k=cl(1-hypot(u,v),0,1)*.62;if(k*1.0>B8[(y&7)*8+(x&7)]*.62){const i=(y*180+x)*4;I.data[i]=8;I.data[i+1]=12;I.data[i+2]=14;I.data[i+3]=150}}g.putImageData(I,0,0);return c}
// 四种云。一格一格按噪声点出来，傍晚的光从底下打上去
const h2=(x,y,s)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147482647);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},vn=(x,y,s)=>{const a=floor(x),b=floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v);return lerp(lerp(h2(a,b,s),h2(a+1,b,s),p),lerp(h2(a,b+1,s),h2(a+1,b+1,s),p),q)},fb=(x,y,s,o=4)=>{let r=0,a=.5,n=0;for(let i=0;i<o;i++){r+=a*vn(x,y,s+i*17);n+=a;a*=.5;x*=2;y*=2}return r/n};
function clouds(k,w,q,s){const [c,g]=mk2(w,q),I=g.createImageData(w,q),d=I.data,z=w/122,zz=z<.5?.52:1;for(let y=0;y<q;y++)for(let x=0;x<w;x++){const X=x/z*zz,Y=y/z*zz,e=y/q;let sk=[lerp(38,176,e),lerp(56,138,e),lerp(64,108,e)],v=0,lit=.6;
    if(k==='ci'){const f=fb(X*.018+Y*.03+fb(X*.02,Y*.02,s+3)*1.6,Y*.17-X*.05,s,5);v=cl((f-.47)*4.6,0,1)*(1-e*.35);lit=.92}
    else if(k==='ac'||k==='sc'){const A=k==='ac',P=A?lerp(15,7,e*e):lerp(46,26,e*e),Q=P*(A?.62:.46),wb=fb(X*.03,Y*.03,s+5)-.5,U=X+wb*(A?16:34)+Y*(A?.5:.2),W=Y+wb*(A?8:16),j=floor(W/Q);let b=0,lt=0;for(let a=-1;a<2;a++){const jj=j+a,of=h2(jj,1,s)*P,i0=floor((U+of)/P);for(let c2=-1;c2<2;c2++){const ii=i0+c2,cx=(ii+.5+(h2(ii,jj,s+2)-.5)*.5)*P-of,cy=(jj+.5+(h2(ii,jj,s+3)-.5)*.4)*Q,r=P*(A?.40+.16*h2(ii,jj,s+4):.52+.18*h2(ii,jj,s+4)),dx=(U-cx)/r,dy=(W-cy)/(r*(A?.66:.52)),q=1-dx*dx-dy*dy;if(q>b){b=q;lt=-dy*.5-dx*.25+q*.25}}}
      v=cl(b*(A?3.4:4.2)+(fb(X*(A?.16:.10),Y*(A?.16:.15),s)-.5)*(A?1.1:2.6),0,1);if(A)v*=cl((fb(X*.02,Y*.025,s+8)-.30)*7,0,1);lit=A?cl(.70+lt*.42+(fb(X*.2,Y*.2,s+6)-.5)*.16,0,1):cl(.80-.52*Math.min(1,b*1.15)+lt*.10+(fb(X*.09,Y*.14,s+6,4)-.5)*.55,.16,1)}
    else{v=.94+.06*fb(X*.02,Y*.05,s);lit=.30+.26*fb(X*.016,Y*.06,s+2)-.10*(1-e);if(e>.62&&h2(floor(X*.8+Y*.12),0,s)<.34)lit+=.07}
    const C=[lerp(52,238,lit),lerp(60,206,lit),lerp(66,164,lit)],n=8,o=[0,1,2].map(i=>{const m=lerp(sk[i],C[i],v)/255*n*2;return min(255,(floor(m)+((m%1)>B8[(y&7)*8+(x&7)]?1:0))/(n*2)*255)}),i=(y*w+x)*4;
    // 底下留一条屋顶
    const xx=x/z,rf=q-9*z-7*z*floor(3*h2(floor(xx/13),1,s+9))/2-(abs(xx-61)<8?16*z*Math.sqrt(max(0,1-((xx-61)/8)**2)):0);if(y>rf){d[i]=20;d[i+1]=26;d[i+2]=28}else{d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2]}d[i+3]=255}g.putImageData(I,0,0);return c}
// 电键：木座、铜底板、支架和铜臂、黑胶木钮，右边两只接线柱。第七站的那只也是这一种
export function brassKey(g,on){R(g,26,110,156,12,'#3a2614');R(g,26,110,156,1,'#7a5832');R(g,26,111,156,1,'#54381c');for(let i=0;i<9;i++)R(g,30+i*17,114+i*5%7,11,1,'#2c1c0e');R(g,28,122,152,3,'#160e08');R(g,40,106,124,4,'#6a4e26');R(g,40,106,124,1,'#c49a50');for(const x of[44,157])R(g,x,107,3,1,'#f0dca0');
  const Dy=on?4:0,ly=x=>round(86+Dy*(100-x)/52);R(g,50,100,14,6,'#7a5a2c');R(g,50,100,14,1,'#c49a50');R(g,54,97,6,3,'#d8dcd0');R(g,138,99,12,7,'#7a5a2c');R(g,138,99,12,1,'#c49a50'); // 前后两个触点座
  R(g,92,90,4,16,'#a07a3c');R(g,110,90,4,16,'#7a5a2c');R(g,92,90,1,16,'#e8cc88');R(g,95,102,16,4,'#8a6a36');for(let y=94;y<102;y+=2)R(g,121,y,5,1,'#b4beb4'); // 支架、弹簧
  for(let x=48;x<152;x++){const y=ly(x);R(g,x,y,1,6,'#b8924e');R(g,x,y,1,1,'#fbe9b8');R(g,x,y+1,1,1,'#d8b468');R(g,x,y+5,1,1,'#5a4220')}R(g,55,ly(56)+6,4,2,'#d8dcd0');D(g,102.5,ly(102)+3,3,'#6a4e26');D(g,102,ly(102)+2.5,2,'#e8cc88');for(const x of[122,143]){R(g,x,ly(x)-5,3,5,'#a07a3c');R(g,x-2,ly(x)-7,7,2,'#e0c078')}
  {const y=ly(56);R(g,53,y-4,7,4,'#8a6a36');R(g,44,y-7,25,3,'#0e0b0a');R(g,42,y-10,29,3,'#1c1816');R(g,46,y-14,21,4,'#262020');R(g,48,y-16,17,2,'#3a3230');R(g,49,y-15,8,1,'#8a8078')}
  for(const x of[160,170]){R(g,x,100,5,10,'#8a6a36');R(g,x,100,1,10,'#e0c078');R(g,x-1,98,7,3,'#c49a50')}for(let i=0;i<40;i++){R(g,round(163+i*.95),round(97-sin(i/40*PI)*10+i*.2),1,1,'#7a2c2c');R(g,round(173+i*.9),round(97-sin(i/36*PI)*6+i*.3),1,1,'#3c5a50')}
  if(on){R(g,55,95,5,3,'#fff0c0');R(g,52,96,11,1,'#ffd070')}}
export {R as box,D as disc,L_ as seg,O as arc,B_ as rim,clouds,B8,fb,h2,mk2};
const BC={a:'#6c7c84',b:'#4c5a64',c:'#8c9a9c',g:'#3c6454',e:'#e08a3c',k:'#2a3238',f:'#b0584a',w:'#b8c4c0'};
const BIRD={sit:['.........bb..','........bbeb.','........ggbk.','......cagg...','...caaaaa....','.caabbaaa....','kbbbaaaa.....','.kk.aaa......','.....f.f.....'],peck:['.............','.............','......ca.....','...caaaaa....','.caabbaaagg..','kbbbaaaa.gbb.','.kk.aaa...ebk','.....f.f.....','.....f.f.....'],
 up:['....cc.......','....ccb..bb..','....cbb.bbeb.','.....bb.ggbk.','......bagg...','...caaaaa....','.caaaaaa.....','kbb.aaa......','.............'],dn:['.........bb..','........bbeb.','........ggbk.','......cagg...','...caaaaa....','.caabbaaa....','kbb.cbbb.....','.....cbb.....','......cc.....']};

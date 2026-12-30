// 面板：老收音机。刻度盘上的电台早就不播了，两格之间偶尔有别的——每个梦守着一个频率，拧准了才听得见
import {h,put,add,btn,head,Px,tx,tw,disc} from '../ui/dom.js';
import {DREAMS,BY,src} from './index.js';
import {store} from '../data/api.js';
import {unlock} from '../audio/sound.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,LO=530,HI=1500,TW=120,TH=64;
let pic=null;const pics=()=>pic??=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='assets/dream/thumbs.webp?v=2'});
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// 离得越近信号越强；半个频道宽以内算锁住
const near=f=>{let b=DREAMS[0];for(const d of DREAMS)if(Math.abs(d.kc-f)<Math.abs(b.kc-f))b=d;const k=Math.abs(b.kc-f);return[b,cl(1-(k-1.2)/12,0,1)]};
export const radio={id:'set',title:'老收音机',build(app,ui){const el=h('div');el.style.display='contents';const S=ui.sound,D=ui.dreams,seen=()=>D?.o.seen||[];let f=store.get('kc',700),to=null,dead=false,drag=false,im=null,t=0,lastK=0,noiseT=0;pics().then(i=>{im=i});
  // —— 声音：沙沙的底噪；够近了，那边的曲子从很窄的喇叭里漏出来 ——
  let nd=null,au=null,want='',cur='',wt=0;const start=()=>{if(nd||!S.on)return;const c=S.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),w=c.createOscillator(),wg=c.createGain(),bp=c.createBiquadFilter(),hp=c.createBiquadFilter(),mg=c.createGain();s.buffer=S.noise;s.loop=true;s.playbackRate.value=.8;b.type='bandpass';b.frequency.value=1500;b.Q.value=.7;g.gain.value=0;s.connect(b);b.connect(g);g.connect(S.out);s.start(0,Math.random()*3);w.frequency.value=900;wg.gain.value=0;w.connect(wg);wg.connect(S.out);w.start();bp.type='lowpass';bp.frequency.value=2700;hp.type='highpass';hp.frequency.value=260;mg.gain.value=0;hp.connect(bp);bp.connect(mg);mg.connect(S.out);nd={s,g,w,wg,bp,hp,mg};cur='';au=new Audio();au.loop=true;au.addEventListener('loadedmetadata',()=>{if(cur&&au?.duration>30&&!au.currentTime)au.currentTime=6+Math.random()*14});try{c.createMediaElementSource(au).connect(hp)}catch{}unlock(au);S.bus.music.gain.setTargetAtTime(S.mix.music*.12,c.currentTime,.3)};
  const press=()=>{start();if(au&&!cur&&au.paused)unlock(au)};
  const tune=()=>{if(!nd)return;const c=S.ctx,n=c.currentTime,[d,k]=near(f),v=S.still?0:1;nd.g.gain.setTargetAtTime(v*(.030+.030*Math.sin(t*1.7)*Math.sin(t*.6))*(1-k*.86)+.004,n,.05);const off=Math.abs(d.kc-f);nd.wg.gain.setTargetAtTime(k>.15&&k<.93?.010*(1-k):0,n,.05);nd.w.frequency.setTargetAtTime(220+off*170,n,.04);nd.mg.gain.setTargetAtTime(cur===d.id?v*S.mix.music*Math.pow(k,1.6)*1.1:0,n,.08);nd.bp.frequency.setTargetAtTime(1500+2600*k,n,.1);
    if(k>.12&&want!==d.id){want=d.id;wt=n+.25}if(k<=.12&&want){want='';if(cur)au.pause()}if(!want||n<wt)return;if(cur!==want){cur=want;au.src=src(want);au.play().catch(()=>{})}else if(au.paused)au.play().catch(()=>{})};
  const stop=()=>{au?.pause();au=null;if(!nd)return;const c=S.ctx,n=c.currentTime;for(const g of[nd.g,nd.wg,nd.mg])g.gain.setTargetAtTime(0,n,.08);const q=nd;nd=null;setTimeout(()=>{try{q.s.stop();q.w.stop()}catch{}},600);S.bus.music.gain.setTargetAtTime(S.mix.music,n,.4)};
  // —— 刻度盘 ——
  const X=(v,W)=>14+(v-LO)/(HI-LO)*(W-28),F=(x,W)=>LO+(x-14)/(W-28)*(HI-LO);
  const dial=new Px(W=>W>300?100:96,(g,W,H)=>{const [d,k]=near(f);g.fillStyle='#120d08';g.fillRect(0,0,W,H);g.fillStyle='#2a2012';g.fillRect(3,3,W-6,H-6);g.fillStyle='#17120a';g.fillRect(5,5,W-10,H-10);
      // 背光：从中间往两边暗
      for(let x=5;x<W-5;x+=2){const u=Math.abs(x/W-.5)*2,a=(.16-.10*u)*(1+.04*Math.sin(t*9));g.fillStyle=`rgba(216,164,84,${a.toFixed(3)})`;g.fillRect(x,5,2,H-10)}
      const y0=30,y1=H-26;for(let v=LO;v<=HI;v+=10){const x=Math.round(X(v,W)),b=v%100===0,m=v%50===0;if(!b&&!m&&W<300&&v%20)continue;g.fillStyle=b?'#e6cf96':m?'#b89a5c':'#7a6438';g.fillRect(x,y0,1,b?12:m?8:5);g.fillRect(x,y1-(b?12:m?8:5),1,b?12:m?8:5);if(b&&(W>300||v%200===0))tx(g,String(v),x,y0-13,'#e6cf96',8,'center')}
      // 听过的台贴一小条纸
      for(const id of seen()){const q=BY[id];if(!q)continue;const x=Math.round(X(q.kc,W));g.fillStyle='#cfc4a0';g.fillRect(x-1,y1+3,3,7);g.fillStyle='#8a3434';g.fillRect(x-1,y1+3,3,1)}
      const N=['第三站','海事','天文台报时','气象'],P=[606,826,980,1240];if(W>300)N.forEach((s,i)=>tx(g,s,X(P[i],W),(y0+y1)/2-4,'#8a7244',8,'center'));
      const x=Math.round(X(f,W));g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x+1,9,2,H-18);g.fillStyle='#c8403a';g.fillRect(x-1,8,2,H-16);g.fillStyle='#f08a70';g.fillRect(x-1,8,1,H-16);tx(g,f.toFixed(1)+' 千周',W-10,H-16,'#c8a868',8,'right');
      // 调谐指示管：信号越强，绿光合得越拢
      const cx=24,cy=H-21,r=11;disc(g,cx,cy,r+3,'#0a0806');disc(g,cx,cy,r+1,'#4a3a20');for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=Math.hypot(i,j);if(q>r)continue;const a=Math.abs(Math.atan2(i,j)),gap=(1-k)*1.15+.04+.03*Math.sin(t*23);const on=a>gap;g.fillStyle=q<3.4?'#0c1410':on?(q>r-1?'#3c8a54':(i+j)&1?'#8cf0a4':'#74d890'):'#1c4a2c';g.fillRect(cx+i,cy+j,1,1)}},{cls:'crt.a.flat',label:'收音机刻度盘，左右拖动调台'});
  dial.c.style.cssText+=';cursor:ew-resize;touch-action:none';dial.c.tabIndex=0;
  // —— 小窗：雪花里慢慢显出那边的样子 ——
  const win=new Px(W=>Math.round(Math.min(W,300)*TH/TW)+8,(g,W,H)=>{const [d,k]=near(f),n=DREAMS.indexOf(d),w=Math.min(W-8,Math.round((H-8)*TW/TH)),hh=H-8,x0=(W-w)>>1;g.fillStyle='#07090a';g.fillRect(0,0,W,H);const q=k>.02&&im;if(q){g.globalAlpha=1;g.drawImage(im,(n%4)*TW,(n>>2)*TH,TW,TH,x0,4,w,hh)}const s=noiseT*7919|0,c=k>.9?2:k>.6?2:3;for(let y=0;y<hh;y+=c)for(let x=0;x<w;x+=c){const r=((x*73856093^y*19349663^s*83492791)>>>0)%1000/1000;if(r>k*1.12-.08){const v=20+(r*7919%1)*92;g.fillStyle=`rgb(${v*.8|0},${v*.95|0},${v*.86|0})`;g.fillRect(x0+x,4+y,Math.min(c,w-x),Math.min(c,hh-y))}}g.fillStyle='rgba(0,0,0,.22)';for(let y=4;y<4+hh;y+=2)g.fillRect(x0,y,w,1)},{cls:'crt.g.flat',label:'那边的画面'});
  const nm=h('div.x2'),cp=h('div.s'),say=h('div.kcs',nm,cp),go=btn('闭上眼睛',()=>{const [d,k]=near(f);if(k>.55){stop();D.stay=false;D.fall(d.id,'hand')}},{cls:'rd'}),tag=h('div.wrapb'),sw=h('div.row');
  const labels=()=>{const s=new Set(seen());put(tag,...DREAMS.map(d=>btn(s.has(d.id)?d.name:'？？？',()=>{if(s.has(d.id))to=d.kc;else ui.toast('这个台还没听到过。慢慢拧，指示管合拢的时候就是它',3000)},{cls:'dk'+(s.has(d.id)?'':' un')})));cnt.textContent=`听到过 ${s.size} 个，一共 ${DREAMS.length} 个`};const cnt=h('div.s.d');
  const auto=()=>put(sw,btn(D.o.auto?'整点、半点自己入梦：开':'整点、半点自己入梦：关',()=>{D.o.auto=!D.o.auto;D.save();auto()},{cls:'dk',pressed:D.o.auto}));
  const show=()=>{const [d,k]=near(f),s=seen().includes(d.id);if(k>.93){nm.textContent=s?d.name:d.name;cp.textContent=d.cap}else if(k>.55){nm.textContent='……';cp.textContent='有人在说话，也可能是风。再拧一点点。'}else if(k>.1){nm.textContent='　';cp.textContent='很远的地方有曲子。'}else{nm.textContent='　';cp.textContent=['沙沙声。','两个台中间，什么也没有。','像雪落在雪上。'][Math.floor(f/37)%3]}go.disabled=k<=.55};
  const set=v=>{f=cl(v,LO,HI);const [,k]=near(f),q=k>.93?1:0;if(q&&!lastK)S.sfx('key');lastK=q;show()};
  const at=e=>F(dial.at(e)[0],dial.W);dial.c.addEventListener('pointerdown',e=>{drag=true;to=null;press();dial.c.setPointerCapture(e.pointerId);set(at(e))});dial.c.addEventListener('pointermove',e=>{if(drag){const v=at(e),[d,k]=near(v);set(k>.97?d.kc+(v-d.kc)*.3:v)}});const up=()=>{if(!drag)return;drag=false;press();const [d,k]=near(f);if(k>.55)to=d.kc;store.set('kc',f)};dial.c.addEventListener('pointerup',up);dial.c.addEventListener('pointercancel',up);
  dial.c.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1,PageDown:-10,PageUp:10}[e.key];if(!k)return;e.preventDefault();e.stopPropagation();to=null;press();set(f+k*(e.shiftKey?.2:1))});
  const seek=d=>{press();const L=DREAMS.map(x=>x.kc).filter(v=>d>0?v>f+3:v<f-3);to=L.length?(d>0?Math.min(...L):Math.max(...L)):d>0?DREAMS[0].kc:DREAMS.at(-1).kc};
  let raf=0,pt=0;const tick=n=>{if(dead)return;raf=requestAnimationFrame(tick);if(n-pt<45)return;const dt=Math.min(.1,(n-pt)/1000);pt=n;t+=dt;noiseT=(noiseT+1)%997;if(to!=null&&!drag){const e=to-f,v=Math.sign(e)*Math.max(24*dt,Math.min(Math.abs(e)*3.2*dt,240*dt));if(Math.abs(e)<=Math.abs(v)){set(to);to=null;store.set('kc',f)}else set(f+v)}dial.draw();win.draw();tune()};
  start();labels();auto();show();raf=requestAnimationFrame(tick);
  add(el,dial.el,h('div.row.nw',btn('◂ 往前找',()=>seek(-1),{cls:'dk grow'}),btn('往后找 ▸',()=>seek(1),{cls:'dk grow'})),h('div.tun',win.el,h('div.tr',say,go)),head('听到过的台'),cnt,tag,sw,h('div.note.s','薇拉说好电台都藏在两格之间。每到整点和半点，全站的人会一起睡过去一会儿；想自己去，就在这里拧。梦里什么也不用管，那边的曲子放完，再过二十秒自己会醒，也可以留下。'));
  return{el,update(){},close(){dead=true;cancelAnimationFrame(raf);stop();dial.stop();win.stop();store.set('kc',f)}}}};

// 说话的窗：没有框。画面底下暗下去，说话的人在左边，听的人在右边暗处；台词一个字一个字打出来。
// 屋里、气密门、梦里、第九站都用这一个窗。头像和字的大小分开调，记在本机
import {h,btn} from '../ui/dom.js';
import {store} from '../data/api.js';
import {BY} from './cast.js';
// 头像由 tools/say 画好：一人一行，一格 128×100，横着四帧是闭嘴、半张、张开、眨眼
const PW=128,PH=100,ROW=['qin','lu','shen','lin','vera','eino','cat','qy','vy','guest'];
const R=Math.round,F=Math.floor,cl=(v,a,b)=>v<a?a:v>b?b:v,dpr=()=>window.devicePixelRatio||1,REST='，。…？！：；、—“”（） ';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.setAttribute('aria-hidden','true');return[c,c.getContext('2d')]};
// 往下一条一条暗下去，条与条之间两行网点过渡。[占全高的几分之一, 多暗]
const DARK=[[.067,.10],[.073,.22],[.08,.35],[.087,.48],[.093,.60],[.10,.71],[.107,.80],[1,.87]];
function shade(n){const [c,g]=mk(8,n),I=g.createImageData(8,n),A=new Float32Array(n),E=[];let y=0,p=0;for(const [f,a] of DARK){p+=f*n;for(const e=Math.min(n,R(p));y<e;y++)A[y]=a;E.push(y)}
  for(let j=0;j<n;j++)for(let i=0;i<8;i++){let a=A[j];if(E.includes(j+1)&&i%4===0||E.includes(j+2)&&i===2)a=A[Math.min(n-1,j+2)];else if(E.includes(j)&&i%4===2)a=A[Math.max(0,j-1)];if(!j&&i%4)a=0;const k=(j*8+i)*4;I.data[k]=6;I.data[k+1]=10;I.data[k+2]=11;I.data[k+3]=R(a*255)}g.putImageData(I,0,0);return c.toDataURL()}
export class Win{
  // H.src() 此刻谁在管说话；H.box() 左、右、下各让出多少，字离底边至少多远；H.eye() 屋里的画布，拿来量亮度；H.px() 画面一格多大；H.thru(e) 点穿到画面上
  constructor(H){this.H=H;this.o={p:null,t:null,...store.get('sayz',{})};this.on=this.open=false;this.key=this.w=this.peer='';this.f=['',''];this.bl=[2.4,3.4];this.T=0;this.g=.585;this.tn=[1,1,1];this.pics={};this.still=matchMedia('(prefers-reduced-motion:reduce)').matches;
    [this.a,this.ga]=mk(PW,PH);[this.b,this.gb]=mk(PW,PH);this.ge=mk(24,14)[1];
    const m=mk(5,5);m[1].fillStyle='#a8363f';[[2,1],[1,3],[0,5],[1,3],[2,1]].forEach(([x,w],y)=>m[1].fillRect(x,y,w,1));this.cs=m[0];this.cs.className='cs';
    this.nm=h('span.nm');this.rl=h('span.rl');this.t1=h('span');this.mk=h('i');this.t2=h('span.no',{'aria-hidden':'true'});this.tx=h('p',this.t1,this.mk,this.cs,this.t2);
    this.sz=h('button.sz',{type:'button',title:'调整头像和对话框的大小','aria-expanded':'false',onclick:()=>this.menu()},'大小');
    const row=(k,n)=>{const v=h('span.v.s');this['v'+k]=v;return h('div.row.nw',h('span.grow',n),btn('－',()=>this.step(k,-1),{cls:'dk ic',title:n+'小一点'}),v,btn('＋',()=>this.step(k,1),{cls:'dk ic',title:n+'大一点'}))};
    this.pp=h('div.pp',{role:'group','aria-label':'头像和对话框的大小'},row('p','头像'),row('t','对话框'),h('div.row.nw',btn('恢复',()=>this.step(),{cls:'dk',title:'恢复原来的大小'}),h('span.grow'),btn('好了',()=>this.menu(false),{cls:'dk'})));this.pp.hidden=true;
    const nx=()=>this.next(),on=(c,g)=>{c.onclick=e=>g.getImageData(cl(F(e.offsetX/c.clientWidth*PW),0,PW-1),cl(F(e.offsetY/c.clientHeight*PH),0,PH-1),1,1).data[3]?nx():this.H.thru?.(e)};on(this.a,this.ga);on(this.b,this.gb); // 点在像外头的空处，算点在画面上
    this.bx=h('div.bx',h('div.hd',this.nm,this.rl,this.sz),h('i.ln'),h('div.tx',{onclick:nx},this.tx),this.pp);
    this.el=h('div#say',h('i.vl'),h('div.st',this.b,this.a),this.bx);document.body.append(this.el)}
  // 头像没下载到也照样说话，只是没有像
  load(){return this.im??=new Promise(ok=>{const i=new Image();i.onload=()=>{this.src=i;ok()};i.onerror=()=>{this.src=null;ok();setTimeout(()=>{this.im=null},2e4)};i.src='assets/say/cast.png?v=2'})}

  // —— 大小 ——  头像一格、字一格各占几个物理像素，都取整，才清楚
  range(k){const d=dpr(),{W,H}=this.geo;return k==='p'?[Math.max(1,Math.ceil(1.3*d)),Math.max(2,F(Math.min(5.5,H*.66/PH,W*.8/PW)*d))]:[Math.max(1,Math.ceil(1.15*d)),Math.max(2,F(Math.min(4.5,W/132)*d))]}
  auto(k){const {W,H,tall}=this.geo;return R(dpr()*(k==='p'?tall?Math.min(W/195,H*.0030):cl(H*.0043,1.3,4.5):tall?cl(W/240,1.34,2.5):cl(H*.0028,1.34,3)))}
  size(k){const [a,b]=this.range(k),u=this.o[k];return cl(u?R(u*dpr()):this.auto(k),a,b)}
  grain(k){return Math.max(1,R(dpr()*(k==='p'?.34:.25)))}
  step(k,s){if(!k)this.o={p:null,t:null};else{const [a,b]=this.range(k);this.o[k]=cl(this.size(k)+s*this.grain(k),a,b)/dpr()}store.set('sayz',this.o);this.key='';this.place()}
  menu(v=!this.open){this.open=v;this.pp.hidden=!v;this.sz.setAttribute('aria-expanded',String(v))}

  // —— 摆位置 ——  竖屏把人放在字的上面，横屏放在字的两边；两个人挤不下时，右边那位往外让
  place(){const [l,r,b,pad=0]=this.H.box(),d=dpr(),c=this.H.px()||2,two=this.peer?1:0,key=[l,r,b,pad,innerWidth,innerHeight,d,two,c].join();if(key===this.key)return;this.key=key;this.ins=b;
    const W=innerWidth-l-r,H=innerHeight-b,G=this.geo={W,H,tall:W<700&&H>W*.8},sn=v=>R(v*d)/d,set=(k,v)=>this.el.style.setProperty('--'+k,v);let z,t,tx=0,tw=W,out=0;
    const size=()=>{z=this.size('p')/d;t=this.size('t')/d};size();if(!G.tall&&W-122*z-14<150*t&&H>300){G.tall=true;size()}
    if(G.tall)z=Math.max(1,F(Math.min(z,(H-100*t)/PH)*d)/d);else{tx=sn(122*z+14);const need=Math.min(228*t,W-tx-14),room=W-tx-20-(two?122*z:0);tw=cl(room,need,300*t);out=two?Math.max(0,tw-room):0}
    this.el.classList.toggle('tall',G.tall);this.b.style.visibility=out>84*z?'hidden':'';this.z=z;this.t=t;
    const n1=R(t*d*(G.tall?1.34:1.5))/d,hd=sn(18*n1),lh=this.lh=sn(19*t),bot=Math.max(pad,sn((G.tall?9:13)*t)),v=G.tall?PH*z:Math.max(PH*z,sn(hd+lh*3+bot+20*t));
    this.max=G.tall?H>560?4:3:cl(F((PH*z-hd-bot-6*t)/lh),2,4);this.fix=hd+bot+sn((G.tall?6:9)*t);
    set('sl',l+'px');set('sr',r+'px');set('sb',b+'px');set('sa',b?'0px':'env(safe-area-inset-bottom,0px)');set('pw',PW*z+'px');set('ph',PH*z+'px');set('pl',(G.tall?sn(-11*z):2)+'px');set('po',(G.tall?sn(-25*z):sn(2-out))+'px');set('tl',tx+'px');set('tw',tw+'px');set('tz',t+'px');set('nz',n1+'px');set('lh',lh+'px');set('pb',bot+'px');
    // 暗下去的底：一格和画面的一格一样大
    const n=Math.max(24,Math.ceil(v/c)),k=n+'x'+c;if(k!==this.vk){this.vk=k;set('vh',n*c+'px');set('vs',8*c+'px '+n*c+'px');set('vi',`url(${shade(n)})`)}
    for(const q of['p','t']){const [a,b]=this.range(q),g=this.grain(q);this['v'+q].textContent=`${Math.ceil((this.size(q)-a)/g)+1}/${Math.ceil((b-a)/g)+1}`}
    this.nl=0;this.lines();this.f=['','']}
  // 平常两行（手机三行），长的多给一行，再长就往上卷。一段话里只加高，不来回跳
  lines(){if(!this.lh)return;const n=R(this.tx.offsetHeight/this.lh);this.tot=n;this.nl=cl(n,Math.max(this.nl||0,this.geo.tall?3:2),this.max);this.el.style.setProperty('--nl',this.nl);
    const top=(this.geo.tall?PH*this.z:0)+this.fix+this.nl*this.lh+this.ins,st=document.documentElement.style;st.setProperty('--say',top+'px');st.setProperty('--sayp',Math.max(top,PH*this.z+this.ins)+'px');this.up=-1;this.roll()}
  roll(){const u=this.tot>this.nl?cl(F(this.mk.offsetTop/this.lh+.3)-this.nl+1,0,this.tot-this.nl):0;if(u!==this.up){this.up=u;this.tx.style.transform=u?`translateY(${-u*this.lh}px)`:''}}

  // —— 亮度 ——  头像和字跟着画面走：量一下此刻画面里亮的地方有多亮、偏什么颜色，再上色
  look(){const c=this.H.eye();if(!c?.width)return;const g=this.ge;g.drawImage(c,0,0,c.width,c.height,0,0,24,14);const D=g.getImageData(0,0,24,14).data,L=[],s=[0,0,0];for(let i=0;i<D.length;i+=4){L.push(D[i]*.2126+D[i+1]*.7152+D[i+2]*.0722);for(let k=0;k<3;k++)s[k]+=D[i+k]}
    L.sort((a,b)=>a-b);const hi=L[F(L.length*.93)],m=s[0]*.2126+s[1]*.7152+s[2]*.0722||1,G=cl(.30+hi/290,.46,.96),T=s.map(v=>cl(1+(v/m-1)*.3,.86,1.12));if(this.lit&&Math.abs(G-this.g)<.05&&T.every((v,i)=>Math.abs(v-this.tn[i])<.035))return;
    this.lit=1;this.g=G;this.tn=T;this.pics={};this.f=['',''];const q=cl(.84+(G-.585)*.42,.74,1),C=a=>`rgb(${a.map(v=>R(v*q))})`,st=this.el.style;st.setProperty('--c1',C([228,215,176]));st.setProperty('--c2',C([217,205,170]));st.setProperty('--c3',C([161,150,121]))}
  // 一个人的四帧，按现在的光上好色；另一份给右边听着的人，压进暗处
  pic(id,far){const k=id+(far?1:0);if(this.pics[k])return this.pics[k];const w=PW*4,[c,g]=mk(w,PH);g.drawImage(this.src,0,ROW.indexOf(id)*PH,w,PH,0,0,w,PH);const I=g.getImageData(0,0,w,PH),D=I.data,G=this.g,N=this.tn,sa=cl(.88+(G-.585)*.3,.84,1)*(far?.8:1),dk=far?.44:1;
    for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;const y=D[i]*.2126+D[i+1]*.7152+D[i+2]*.0722,q=G/(1+.22*y/255)*dk;for(let j=0;j<3;j++)D[i+j]=(y+(D[i+j]-y)*sa)*q*N[j]}g.putImageData(I,0,0);return this.pics[k]=c}
  put(i,id,f){if(this.f[i]===id+f)return;this.f[i]=id+f;const g=i?this.gb:this.ga;g.clearRect(0,0,PW,PH);if(this.src)g.drawImage(this.pic(id,i),f*PW,0,PW,PH,0,0,PW,PH)}

  // —— 换人、换句 ——
  say(c,S){const w=c.w,P=BY[w],A=S.who||[],hum=i=>i&&i!==w&&i!=='cat';if(this.set!==A){this.set=A;this.was='';this.nl=0}else if(this.w!==w)this.was=this.w;
    // 右边是正听着的人：刚才说话的那位，没有就下一个要开口的
    const o=A.length>1?[this.was,S.q.find(x=>hum(x.w))?.w,...A].find(hum)||A.find(i=>i!==w)||'':'',nw=this.w!==w||!this.on,np=o&&(o!==this.peer||!this.on);
    this.w=w;this.peer=o;this.cur=c;this.look();this.nm.textContent=P.call;this.rl.textContent=(S.wire&&S.here&&!S.here(w)&&S.wire(w))||P.role;this.a.style.display=this.src?'':'none';this.b.style.display=o&&this.src?'':'none';this.t1.textContent='';this.t2.textContent=c.s.join('');this.cs.style.display='none';this.n=0;this.bl[0]=2+Math.random()*3;if(np)this.bl[1]=1+Math.random()*3;this.place();this.lines();this.frames(0);
    if(!this.still){const e=n=>({duration:n,easing:'steps(6,end)'});if(nw)this.a.animate([{transform:'translateX(calc(var(--pw)*-.05))',opacity:0},{transform:'none',opacity:1}],e(320));if(np)this.b.animate([{opacity:0},{opacity:1}],e(460))}}
  show(v){if(v===this.on)return;this.on=v;this.el.classList.toggle('on',v);document.body.classList.toggle('talking',v);if(!v){this.cur=null;this.nl=0;this.menu(false)}}
  // 点台词：没打完就一口气打完，打完了就下一句。正开着大小就先合上
  next(){const c=this.cur;if(!this.on)return false;if(this.open){this.menu(false);return true}if(!c||this.H.src()?.cur!==c)return true;if(c.n<c.len)c.n=c.len;else c.hold=0;return true}
  // 嘴跟着字动，标点上停一停；隔几秒眨一次眼
  frames(sp){const b=this.bl;this.put(0,this.w,sp?[1,2,1,0][F(this.T*9.5)%4]:b[0]<0?3:0);if(this.peer)this.put(1,this.peer,b[1]<0?3:0)}
  tick(dt){const S=this.H.src(),c=S&&this.src!==undefined&&!this.H.mute?.(S)?S.cur:null;if(c&&c!==this.cur){this.say(c,S);this.show(true)}
    if(!this.on)return;if(!S){this.show(false);return}this.T+=dt;if(this.open&&c&&c.n>=c.len)c.hold=Math.max(c.hold,.6);
    // 一段说完就收起来；一段中间换人的那点空当里留着
    if(!c&&!(S.q.length&&!this.H.mute?.(S))){if((this.off=(this.off||0)+dt)>.18)this.show(false);return}this.off=0;this.place();
    const k=this.cur;if(!k)return;const n=Math.min(k.len,F(k.n));if(n!==this.n||n>=k.len&&this.cs.style.display){this.n=n;this.t1.textContent=k.s.slice(0,n).join('');this.t2.textContent=k.s.slice(n).join('');this.cs.style.display=n>=k.len?'':'none';if(this.tot>this.nl)this.roll()}
    const b=this.bl;for(const i of[0,1]){b[i]-=dt;if(b[i]<-.15)b[i]=2.4+Math.random()*3.2}this.frames(n<k.len&&n>0&&!REST.includes(k.s[n-1]))}
}

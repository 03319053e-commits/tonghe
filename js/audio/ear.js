// 听声音：从正在放的声音里取频带、响度和拍子，给灯窗、音量表和值班的人用。
// 只在本机分析，不录音、不保存、不上传。
const cl=(v,a,b)=>v<a?a:v>b?b:v;
export const NB=24;const F0=45,F1=13000,FR=50,N=512;

// —— 找拍子 ——
// 每 20 毫秒记一格“起音有多强”，隔半秒用自相关估一次周期，再对一次相位；中间按估好的周期自己走
export class Beat{
  constructor(){this.e=new Float32Array(N);this.q=new Float32Array(N);this.i=0;this.ml=0;this.n=0;this.acc=0;this.mx=0;this.t=0;this.next=2;this.T=0;this.ph=0;this.k=0;this.conf=0;this.vote=0;this.cand=0;this.ac=new Float32Array(330);this.x=new Float32Array(N)}
  get bpm(){return this.T?60*FR/this.T:0}
  push(v,dt,low=0){this.t+=dt;this.mx=Math.max(this.mx,v);this.ml=Math.max(this.ml,low);this.acc+=dt*FR;while(this.acc>=1){this.acc--;this.e[this.i]=this.mx;this.q[this.i]=this.ml;this.i=(this.i+1)%N;if(this.n<N)this.n++;if(this.acc<1)this.mx=this.ml=0}
    if(this.T){this.ph+=dt*FR/this.T;while(this.ph>=1){this.ph--;this.k++}}
    if(this.t>this.next&&this.n>150){this.next=this.t+.5;this.find()}}
  find(){const {x,ac}=this,n=this.n,o=(this.i-n+N*2)%N;let m=0;for(let i=0;i<n;i++)m+=this.e[(o+i)%N];m/=n;
    // 去掉缓慢起伏，只留突出来的部分；越近的权重越大
    let s=m,z=0;for(let i=0;i<n;i++){const v=this.e[(o+i)%N];s+=(v-s)*.06;const q=Math.max(0,v-s*1.05);x[i]=q*(.45+.55*i/n);z+=x[i]*x[i]}if(z<1e-7){this.conf*=.8;return}{let mu=0;for(let i=0;i<n;i++)mu+=x[i];mu/=n;z=0;for(let i=0;i<n;i++){x[i]-=mu;z+=x[i]*x[i]}}
    const LM=Math.min(329,n-40);for(let l=1;l<=LM;l++){let a=0;for(let i=l;i<n;i++)a+=x[i]*x[i-l];ac[l]=a/z*n/(n-l*.6)}
    const at=l=>{if(l>=LM)return 0;const f=Math.floor(l),u=l-f;return ac[f]*(1-u)+ac[f+1]*u},sc=T=>{let a=0,w=0;for(const [k,c] of[[1,1],[2,1],[4,1.2],[8,.8]]){if(k*T>=LM)break;a+=c*at(k*T);w+=c}return w?a/w+0.5*Math.max(at(T*.5),0*at(T/3))+0.2*at(T*.25)-0*at(T*.75):0};
    let b=0,B=0;for(let q=56;q<=196;q*=1.006){const T=60*FR/q,g=Math.log2(q/112),v=sc(T)*Math.exp(-.5*(g/.9)**2);if(v>B){B=v;b=T}}
    if(!b){this.conf*=.85;return}
    // 已经跟上的拍速更可信：新旧差不多就微调，差得多要连着几次才换
    const near=this.T&&Math.abs(b/this.T-1)<.045;if(near){this.T+=(b-this.T)*.3;this.vote=0}else if(this.T&&this.conf>.12&&sc(this.T)>B*.72)this.vote=0;else{if(this.cand&&Math.abs(b/this.cand-1)<.045)this.vote++;else{this.cand=b;this.vote=1}if(!this.T||this.vote>=3){this.T=b;this.vote=0;this.lock=0}}
    const c=cl(sc(this.T)*1.6,0,1);this.conf+=(c-this.conf)*.4;
    // 相位：把最近几秒叠到一个周期里，看脉冲落在哪儿
    const T=this.T,H=24,h=new Float32Array(H),hl=new Float32Array(H);for(let i=Math.max(0,n-Math.round(T*12));i<n;i++){const p=((n-i-this.acc)/T)%1,q=(1-p)*H,f=Math.floor(q)%H,u=q-Math.floor(q),v=Math.max(0,x[i]),w=this.q[(o+i)%N];h[f]+=v*(1-u);h[(f+1)%H]+=v*u;hl[f]+=w*(1-u);hl[(f+1)%H]+=w*u}
    // 低音落在哪儿更可能是正拍
    {let a=1e-6,b=0,z=1e9;for(let i=0;i<H;i++){a=Math.max(a,h[i]);b=Math.max(b,hl[i]);z=Math.min(z,hl[i])}if(b>1e-3)for(let i=0;i<H;i++)h[i]=h[i]/a+1.2*(hl[i]-z)/(b-z+1e-3)}
    let P=0,M=-1;for(let i=0;i<H;i++){const v=h[i]+.55*(h[(i+1)%H]+h[(i+H-1)%H]);if(v>M){M=v;P=i}}const a=h[(P+H-1)%H],d=h[(P+1)%H],e=h[P];const off=(P+(a+d+e>0?(d-a)/(a+d+e):0))/H; // 脉冲相对“现在”的位置
    let er=(1-off)%1-this.ph;er-=Math.round(er);const g=this.lock?.28:1;this.lock=1;this.ph+=er*g;if(this.ph<0){this.ph++}if(this.ph>=1)this.ph--}
}

// —— 频谱 → 频带、起音、响度 ——
export class Core{
  constructor(sr,bins){const hz=sr/2/bins;this.w=[];for(let b=0;b<NB;b++){const a=F0*(F1/F0)**(b/NB),z=F0*(F1/F0)**((b+1)/NB);this.w.push([a/hz,z/hz,Math.sqrt(a*z)])}
    this.db=new Float32Array(NB).fill(-120);this.hi=new Float32Array(NB).fill(-60);this.v=new Float32Array(NB);this.pk=new Float32Array(NB);this.y=[new Float32Array(NB),new Float32Array(NB),new Float32Array(NB)];this.top=-50;this.lm=-62;this.rms=0;this.vu=[0,0];this.level=0;this.loud=-90;this.live=0;this.quiet=9;this.kick=0;this.hat=0;this.mk=0;this.mh=0;this.sk=1;this.beat=new Beat()}
  feed(db,l,r,dt){dt=cl(dt,.001,.1);const {w,v,hi}=this;let G=-120;
    for(let b=0;b<NB;b++){const [a,z]=w[b];let s=0,n=0;if(z-a<1.5){const c=(a+z)/2-.5,f=Math.max(0,Math.floor(c)),u=c-f;s=10**(db[f]/10)*(1-u)+10**(db[f+1]/10)*u;n=1}else for(let i=Math.floor(a);i<z&&i<db.length;i++){s+=10**(db[i]/10);n++}const d=10*Math.log10(s/n+1e-13)+b*.55;this.db[b]=d;if(d>G)G=d}
    // 总响度与静音判断：电脑里没有东西在放时，拿到的就是真正的零
    const e=20*Math.log10(Math.sqrt((l*l+r*r)/2)+1e-6);
    this.loud=Math.max(e,this.loud-40*dt);this.quiet=this.loud>-68?0:this.quiet+dt;const on=this.quiet<1.4?1:0;if(!on&&this.beat.lock)this.beat=new Beat(); // 静了：下一首从头听拍子
    this.live+=(on-this.live)*(1-Math.exp(-dt*(on?2.4:1.3)));if(this.live<.002)this.live=0;
    this.top=Math.max(G,this.top-dt*2.5,-70);
    for(let b=0;b<NB;b++){const d=this.db[b];hi[b]=d>hi[b]?hi[b]+(d-hi[b])*(1-Math.exp(-dt*9)):Math.max(hi[b]-dt*2.2,this.top-30);const bt=Math.max(hi[b]-27,-96),t=on?cl((d-bt)/Math.max(9,hi[b]-bt),0,1)**1.25:0;v[b]=t>v[b]?v[b]+(t-v[b])*(1-Math.exp(-dt*26)):Math.max(t,v[b]-dt*2.6);this.pk[b]=v[b]>=this.pk[b]?v[b]:Math.max(v[b],this.pk[b]-dt*.42)}
    // 起音：对数幅度比两帧前高出多少
    const y=this.y.pop(),old=this.y[1]||y,ref=10**(this.top/20);this.y.unshift(y);let fl=0,fk=0,fh=0;for(let b=0;b<NB;b++){y[b]=Math.log(1+24*10**(this.db[b]/20)/ref);const q=Math.max(0,y[b]-old[b]),c=w[b][2];if(c<150){fk+=q;fl+=q*1.25}else if(c>4200){fh+=q;fl+=q*.55}else fl+=q*.6}
    if(!on)fl=fk=fh=0;this.mk+=(fk-this.mk)*(1-Math.exp(-dt*1.6));this.mh+=(fh-this.mh)*(1-Math.exp(-dt*1.6));this.sk+=dt;if(fk>this.mk*2.1+.34&&this.sk>.13){this.kick=1;this.sk=0}else this.kick*=Math.exp(-dt/.15);this.hat=fh>this.mh*2+.3?1:this.hat*Math.exp(-dt/.09);
    this.level+=((on?cl((this.loud-this.lm+16)/22,0,1):0)-this.level)*(1-Math.exp(-dt*8));this.lm=Math.max(this.loud,this.lm-dt*.8,-62);
    [l,r].forEach((a,i)=>{const d=20*Math.log10(a+1e-6),t=on?cl((d-this.lm+22)/25,0,1):0;this.vu[i]+=(t-this.vu[i])*(1-Math.exp(-dt*(t>this.vu[i]?16:5)))});
    this.beat.push(fl,dt,fk)}
}

// —— 声音从哪儿来 ——
// own 站内配乐；sys 电脑里别的软件正在放的声音。后一种要经过浏览器的共享弹窗，由使用者自己选
const GO={own:'站内配乐',sys:'电脑里的声音'};
export class Ear{
  constructor(sound){this.snd=sound;this.kind='off';this.S=null;this.core=null;this.err='';this.onchange=null;this.lt=0;this.own=null;this.zero=new Float32Array(NB);this.wave=new Float32Array(1024);this.gain=1;this.busy=false}
  // 这个浏览器能不能把电脑里的声音交给网页：目前是电脑上的 Chromium 系，Mac 还要 141 版以上
  static can(){const u=navigator.userAgentData,a=navigator.userAgent,mob=u?u.mobile:/Mobile|Android/.test(a),cr=u?u.brands.some(b=>/Chromium/.test(b.brand)):/Chrome\//.test(a),mac=/Mac/.test(u?.platform||navigator.platform||''),ver=+(u?.brands.find(b=>/Chromium/.test(b.brand))?.version||a.match(/Chrome\/(\d+)/)?.[1]||0);return{sys:!!navigator.mediaDevices?.getDisplayMedia&&cr&&!mob,mac,ver,old:mac&&cr&&ver<141}}
  // 正在跟着谁。接着电脑时又放起站内的歌，就先跟站内的
  get src(){return this.kind==='sys'&&this.snd.playing?'own':this.kind}
  get name(){return GO[this.src]||''}
  get ext(){return this.kind==='sys'}
  get live(){const c=this.core,k=this.src;return!c||k==='off'||k==='own'&&!this.snd.playing||k!==this.was?0:c.live}
  get v(){return this.core?.v||this.zero}get pk(){return this.core?.pk||this.zero}get kick(){return this.core?.kick||0}get hat(){return this.core?.hat||0}get level(){return this.core?.level||0}get vu(){return this.core?.vu||[0,0]}
  // 分析用的节点。只听，不接到扬声器
  tap(ctx,src){const a=ctx.createAnalyser();a.fftSize=2048;a.smoothingTimeConstant=0;a.minDecibels=-120;const sp=ctx.createChannelSplitter(2),z=ctx.createGain();z.gain.value=0;z.connect(ctx.destination);src.connect(a);a.connect(z);src.connect(sp);const A=[0,1].map(i=>{const n=ctx.createAnalyser();n.fftSize=1024;sp.connect(n,i);n.connect(z);return n});
    return{ctx,a,A,f:new Float32Array(a.frequencyBinCount),t:[new Float32Array(1024),new Float32Array(1024)]}}
  async open(kind){if(this.busy)return false;this.err='';if(kind===this.kind)return true;
    if(kind==='off'){this.close();this.onchange?.();return true}
    if(kind==='own'){this.close();this.kind='own';this.onchange?.();return true}
    this.busy=true;this.onchange?.();let st;const md=navigator.mediaDevices;
    try{const o={video:{displaySurface:'monitor',frameRate:{max:2},width:{max:320},height:{max:320}},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,suppressLocalAudioPlayback:false},systemAudio:'include',windowAudio:'system',selfBrowserSurface:'exclude',surfaceSwitching:'exclude',monitorTypeSurfaces:'include'};
      // 本站自己的风声、按键声不算在内
      if(md.getSupportedConstraints?.().restrictOwnAudio)o.audio.restrictOwnAudio=true;
      // 选了别的标签页也不要跳过去
      try{if(window.CaptureController){o.controller=new CaptureController();o.controller.setFocusBehavior?.('focus-capturing-application')}}catch{}
      st=await md.getDisplayMedia(o)}
    catch(e){this.busy=false;const n=e?.name;this.err=n==='NotAllowedError'?'没有接上：弹窗里没有选，或者系统还没允许浏览器录屏和录系统声音。':n==='NotReadableError'||n==='AbortError'?'系统没有把声音交给浏览器，允许之后要把浏览器退出再打开一次。':'没有接上（'+(n||e)+'）。';this.onchange?.();return false}
    this.busy=false;const at=st.getAudioTracks()[0];if(!at){st.getTracks().forEach(t=>t.stop());this.err='选中的画面没有带声音。再选一次，记得打开“同时分享系统音频”。';this.onchange?.();return false}
    this.close();this.kind='sys';
    // 画面用不着：降到最低帧率并停用，一帧也不取
    for(const v of st.getVideoTracks()){v.enabled=false;v.applyConstraints?.({frameRate:{max:1},width:{max:320},height:{max:320}}).catch(()=>{})}
    const ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});ctx.resume?.();this.S={...this.tap(ctx,ctx.createMediaStreamSource(st)),st};this.snd.quiet(true);
    at.addEventListener('ended',()=>{if(this.S?.st!==st)return;this.close();this.err='电脑里的声音断开了。';this.onchange?.(true)});
    if(this.snd.playing)this.snd.toggle(false);this.onchange?.();return true}
  // 站内配乐：从两台放音头后面取，不受音量推子影响；按输出延迟错后，和听到的对齐
  link(){const s=this.snd,c=s.ctx;if(!c||!s.dk)return;const d=this.dl=c.createDelay(1);s.dk.forEach(k=>k.g.connect(d));this.own=this.tap(c,d);this.ol=-1}
  close(){const S=this.S;if(S){S.st.getTracks().forEach(t=>t.stop());S.ctx.close?.();this.S=null;this.snd.quiet(false)}this.core=null;this.kind='off'}
  tick(t){const k=this.src;if(k==='off')return;if(k==='own'&&this.own?.ctx!==this.snd.ctx)this.link();const S=k==='own'?this.own:this.S;if(!S)return;if(k!==this.was||!this.core){this.was=k;this.core=new Core(S.ctx.sampleRate,1024)}
    const dt=(t-this.lt)/1000;if(dt<.012)return;this.lt=t;if(S.ctx.state!=='running')return;
    if(k==='own'){const L=(S.ctx.outputLatency||0)+(S.ctx.baseLatency||0);if(Math.abs(L-this.ol)>.01){this.ol=L;this.dl.delayTime.value=Math.min(.9,L)}}
    S.a.getFloatFrequencyData(S.f);if(!isFinite(S.f[4])&&!isFinite(S.f[40]))S.f.fill(-120);const r=S.A.map((n,i)=>{n.getFloatTimeDomainData(S.t[i]);let q=0,x=S.t[i];for(let k=0;k<1024;k++)q+=x[k]*x[k];return Math.sqrt(q/1024)});if(r[1]<1e-6&&r[0]>1e-5)r[1]=r[0]; // 单声道
    for(let i=0;i<1024;i++)this.wave[i]=S.t[0][i];const m=Math.max(r[0],1e-4);this.gain+=(Math.min(40,.42/m)-this.gain)*Math.min(1,dt*1.4);
    this.core.feed(S.f,r[0],r[1],Math.min(.1,dt))}
  // 现在走到哪一拍。站内的曲子知道准确速度，直接按播放位置算；外面的声音靠听
  now(){if(this.src==='own'){const m=this.snd.track?.bpm,a=this.snd.cur?.a;if(m&&a){const T=this.snd.track,b=Math.max(0,a.currentTime-(this.ol||0)-.03)*m/60;if(T.pat){const L=T.pat.reduce((x,y)=>x+y),n=Math.floor(b/L);let x=b-n*L,i=0;while(i<T.pat.length-1&&x>=T.pat[i])x-=T.pat[i++];return{ok:true,ph:x,k:n*T.pat.length+i,bpm:m*T.pat.length/L,b}}const k=Math.floor(b);return{ok:true,ph:b-k,k,bpm:m,b,poly:T.poly}}}const b=this.core?.beat;return b&&b.conf>.3?{ok:true,ph:b.ph,k:b.k,bpm:b.bpm}:{ok:false,ph:0,k:0,bpm:0}}
}

// 六个人和一只猫：谁在哪儿、在做什么、怎么转身、怎么画。造型是预先画好的图集 assets/folk.bin
const cl=(v,a,b)=>v<a?a:v>b?b:v,F=Math.floor,R=Math.round;
export const PC=1.9,PW=2.25,POP=2.46; // 操作台、小陆、值班员各自的视差
const YO=474,YL=458,YE=370,SPIN=.07;  // 椅脚、小陆的脚、埃诺的脚在画面里的高度；转椅每一格的时间
// 头顶冒出来的小气泡
const EMO={note:['#2f7a55','...##..','...#.#.','...#..#','...#...','.###...','####...','.##....'],ask:['#b0502c','.###.','#...#','....#','..##.','..#..','.....','..#..'],bang:['#c23a28','##','##','##','##','..','##']};
// 椅子转到哪一格：0 朝着仪器干活 1、2 半路 3 面对人 4 做自己的事
export class Folk{
  constructor(sc){this.sc=sc;this.L={};for(const k in sc.L)if(sc.L[k].fr)this.L[k.slice(2)]=sc.L[k];const A=sc.A;
    this.ops=[{id:'qin',off:-62,at:-230},{id:'lin',off:-84,at:0},{id:'shen',off:86,at:375},{id:'vera',off:-66,at:-428}].map((o,i)=>({...o,dir:o.off<0?1:-1,sd:1,face:0,p:0,look:0,arm:0,t:1+i*1.7,ta:2+i*2.1,bl:1+i*.9,hob:0,th:[20,8,32,44][i],k:0,talk:0,lis:0,mood:0}));
    this.pt={x:-120,dir:1,st:'walk',t:9,f:0,talk:0,turn:0,bl:2,mood:0};this.kitty={st:'sleep',t:22,mv:90,bl:2};this.spots=[A.cat,[8,332],[-244,360]];this.catAt=A.cat;
    this.wk={x:-90,to:-90,st:'stand',pose:'c',t:7,f:0,dir:1,box:false,bl:2,talk:0,turn:0,mood:0}}
  // 图集里的一张，以脚下为准
  put(ctx,l,n,x,y,flip){const f=l.fr[n];if(!f)return;const [a,b,w,h,ox,oy]=f;if(!flip){ctx.drawImage(l.c,a,b,w,h,x-ox,y-oy,w,h);return}ctx.save();ctx.translate(x,0);ctx.scale(-1,1);ctx.drawImage(l.c,a,b,w,h,-ox,y-oy,w,h);ctx.restore()}
  // 身子、头、挡在脸前的东西，依次叠上去；头跟着身子起伏
  doll(ctx,l,x,y,b,h,{fb=false,fh=fb,dy=0,over=b}={}){const m=l.fr[b],dx=m?(fb?-m[6]:m[6]):0,hy=m?m[7]:0;this.put(ctx,l,b,x,y,fb);this.put(ctx,l,h,x+dx,y+hy+dy,fh);const o='+'+over;if(l.fr[o])this.put(ctx,l,o,x+(over===b?0:dx),y+(over===b?0:hy),fb)}
  // 气泡：先蹦大，停一会儿，再收掉。k：note ask bang dots sweat；u：已经过了几秒
  emote(ctx,k,x,y,u,T=1.7){if(u<0||u>T||!this.sc.crew?.on||this.sc.crew.ok===false)return;x=R(x);y=R(y);const f=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
    if(k==='sweat'){const d=Math.min(3,F(u*3));f('#16303c',1,-3+d,3,6);f('#16303c',0,-1+d,5,3);f('#8fd0e8',1,-1+d,3,3);f('#8fd0e8',2,-3+d,1,2);f('#ffffff',1,d,1,1);return}
    const s=u<.07||u>T-.06?0:u<.14?1:2,w=[5,9,15][s],h=[5,8,13][s],a=-(w>>1),b=-h-(s===2&&F(u*3.4)&1);f('#16130e',a+1,b-1,w-2,h+2);f('#16130e',a-1,b+1,w+2,h-2);f('#16130e',a,b,w,h);f('#efe7d0',a+1,b,w-2,h);f('#efe7d0',a,b+1,w,h-2);if(s<2)return;f('#fffaea',a+1,b,w-2,1);f('#16130e',-4,b+h,4,1);f('#efe7d0',-3,b+h,2,1);f('#16130e',-4,b+h+1,2,1);
    if(k==='dots'){for(let i=0;i<3;i++)if(u>.3+i*.28)f('#4a4335',a+3+i*4,b+6,2,2);return}const [c,...m]=EMO[k],X=a+R((w-m[0].length)/2),Y=b+R((h-m.length)/2);m.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]==='#')f(c,X+i,Y+j,1,1)})}
  steam(ctx,x,y){const t=this.sc.time;for(let i=0;i<3;i++){const p=(t*.55+i/3)%1;ctx.fillStyle=`rgba(240,242,236,${(.5*(1-p)*Math.min(1,p*5)).toFixed(2)})`;ctx.fillRect(x+R(Math.sin(p*5+i*2.1)*1.6)+i-1,y-R(p*11),1,p<.5?2:1)}}
  shadow(ctx,x,y,r){ctx.fillStyle='rgba(6,9,10,.34)';for(let j=-2;j<=3;j++){const q=R(Math.sqrt(1-(j-.5)*(j-.5)/12)*r);ctx.fillRect(x-q,y+j,q*2,1)}}
  // 说话的口型；mood 1 是笑着说
  lips(o,bl){const t=this.sc.time;if(o.talk===1){const i=F(t*7.3)%3;return o.mood?(i?'k':'j'):i===0?'u':i===1?'t':'n'}return o.mood&&o.talk?'j':bl?'b':'n'}
  opX(o){return this.sc.at(POP)+R(o.off+o.at/PC*POP)}
  // —— 坐着的四个人 ——
  op(ctx,o){const S=this.sc,l=this.L[o.id],x=this.opX(o),y=YO-S.top;if(x<-64||x>S.V+64)return;const st=R(o.p),t=S.time,br=Math.sin(t*1.3+o.at)>.4?1:0,U=S.pulse,bl=o.bl<0,left=o.sd<0;
    const beat=U.on?U.nod(o.id):o.id==='lin'&&S.playing&&!o.look&&Math.sin(t*3.6)>.55?1:0;this.shadow(ctx,x,y,17);
    if(st===0){const fb=o.dir<0;let h='hw',fh=fb; // 手伸向哪边，就不往那边扭头，免得手挡着脸
      if(o.look&&!(o.arm&&o.look===(o.arm===2?o.dir:-o.dir))){h='h9'+(bl?'b':'n');fh=o.look<0}else if(o.id==='lin'&&(U.on||S.playing))h=beat?(o.k&1?'hw-':'hw+'):'hw';this.doll(ctx,l,x,y,o.arm?'u'+(o.arm-1):'w'+br,h,{fb,fh,dy:beat})}
    else if(st===1)this.doll(ctx,l,x,y,'t1','h1',{fb:left});else if(st===2)this.doll(ctx,l,x,y,'t2','h2n',{fb:left});
    else if(st===3)this.doll(ctx,l,x,y,o.talk===1&&F(t*.8+o.at)%3===1?'g'+(F(t*(o.id==='lin'||o.id==='vera'?5:3))&1):'f'+br,'h3'+this.lips(o,bl),{fb:left,dy:o.talk?0:beat});
    else{let b='p0',h='hp'+(bl?'b':'n');const u=o.hu=(o.hu||0);
      if(o.id==='qin'){if(o.hk){b='p2'}else if(u%5.2>3.6){b='p1';h='hpb'}}
      else if(o.id==='lin'){const n=(U.on?U.n:F(t*1.25))&1;b='p'+n;h=n?'hpr':'hpl'}
      else if(o.id==='shen'){b='p'+(u%4.6<3?F(t*4.4)&1:0);if(u%4.6>3.9)h='h3'+(bl?'b':'n')}
      else{b='p'+(F(t*3.4)&1);if(u%7>5.2)h='hpj'}
      this.doll(ctx,l,x,y,b,h,{fb:left,dy:o.id==='lin'?0:beat});if(o.id==='qin'&&b==='p0')this.steam(ctx,x+(left?-7:7),y-51);
      const T=o.id==='lin'?[4.4,.6]:o.id==='vera'?[7,5.2]:o.id==='shen'?[9.2,3]:null;if(T)this.em.push([o.id==='shen'?'dots':'note',x+(left?-19:19),y-l.fr[h][5]+(o.id==='vera'?20:6),u%T[0]-T[1]])}}
  // —— 小陆：在控制台前走来走去 ——
  walker(ctx){const S=this.sc,w=this.wk,l=this.L.lu,x=S.mx(w.x,PW),y=YL-S.top,t=S.time;if(x<-50||x>S.V+50)return;const bl=w.bl<0,f=w.dir<0,br=F(t*.7)%2,U=S.pulse;this.shadow(ctx,x,y,16);
    if(w.st==='walk'&&w.turn<=0){const i=F(w.f)&7;this.doll(ctx,l,x,y,(w.box?'x':'w')+i,bl?'hsb':i%4===2?'hsh':'hsn',{fb:f,over:w.box?'x0':''});return}
    if(w.turn>0){this.doll(ctx,l,x,y,'t0','hfn',{fb:f});return}
    const dy=U.on&&!w.talk&&U.hit>.45?1:0;if(w.talk){const b=w.pose==='s'?(w.talk===1&&F(t*.9)%3===1?'g'+(F(t*5)&1):'a'+br):w.pose+'0';this.doll(ctx,l,x,y,b,'hf'+this.lips(w,bl),{fb:f});return}
    if(w.pose==='m'){const s=(t+2)%6.4<1.5;this.doll(ctx,l,x,y,s?'m1':'m0',s||bl?'h0b':'h0n',{dy,fb:f});if(!s)this.steam(ctx,x,y-38);return}
    if(w.pose==='c'){const s=t%5.6<3.2;this.doll(ctx,l,x,y,s?'c'+(F(t*5)&1):'c0',s?(bl?'hdb':'hdn'):bl?'h0b':'h0n',{dy,fb:f});return}
    this.doll(ctx,l,x,y,'s'+br,bl?'h0b':'h0n',{dy,fb:f});if(w.em)this.em.push([w.em,x+(f?-19:19),y-l.fr.hfn[5]+(w.em==='sweat'?14:8),w.eu])}
  // —— 埃诺：沿着窗子走，停下来看外面 ——
  patrol(ctx){const S=this.sc,p=this.pt,l=this.L.eino,x=S.mx(p.x,1.05),y=YE-S.top,t=S.time,f=p.dir<0,bl=p.bl<0,br=F(t*.6)%2;if(x<-30||x>S.V+30)return;
    if(p.turn>0){this.doll(ctx,l,x,y,'t0','h9',{fb:f});return}if(p.talk){this.doll(ctx,l,x,y,'f'+br,'hf'+this.lips(p,bl),{fb:f});return}
    if(p.st==='walk')this.doll(ctx,l,x,y,'w'+(F(p.f)&7),bl?'hsb':'hsn',{fb:f});else{this.doll(ctx,l,x,y,'b'+br,'hb');this.emote(ctx,'dots',x+13,y-l.fr.hb[5]+4,p.eu-1.4,2)}}
  // —— 猫 ——
  cat(ctx,dt){const S=this.sc,k=this.kitty,l=this.L.cat,t=S.time,x=S.sx(this.catAt[0],PC),y=this.catAt[1]+1-S.top;
    let n;if(k.love>0)n=F(t*3)&1?'u4':'u5';else if(k.st==='sleep')n='s'+[0,1,2,1][F(t*1.3)&3];else{this.em.push(['bang',x+4,y-24,k.eu]);const u=t%6.2;n=k.bl<0?'u1':u<.22?'u6':u>4.4?(F(t*2.6)&1?'u2':'u3'):'u0'}this.put(ctx,l,n,x,y);
    if(k.st==='sleep'&&!(k.love>0)){const u=(t*.42)%3;if(u<2.2){ctx.fillStyle=`rgba(236,230,206,${(.75*Math.min(1,(2.2-u)*1.4)).toFixed(2)})`;const X=x+R(u*4+Math.sin(u*4)*1.5),Y=R(y-18-u*7),q=u>1.1?4:3;ctx.fillRect(X,Y,q,1);ctx.fillRect(X,Y+q-1,q,1);for(let i=1;i<q-1;i++)ctx.fillRect(X+q-1-i,Y+i,1,1)}}
    if(k.love>0){k.love-=dt;ctx.fillStyle='#e0563f';const X=x-8,Y=R(y-26-(2.2-k.love)*7);for(const [i,j,w] of [[0,0,2],[3,0,2],[0,1,5],[1,2,3],[2,3,1]])ctx.fillRect(X+i,Y+j,w,1)}}
  // 控制台前后的人依次画好，气泡最后画
  draw(ctx,dt){this.em=[];this.cat(ctx,dt);this.walker(ctx);for(const o of this.ops)this.op(ctx,o);for(const e of this.em)this.emote(ctx,...e)}
  walkTo(sx){const S=this.sc,w=this.wk;w.to=cl(sx-S.V/2+S.camW*PW,-1010,1010);if(w.st!=='walk'){w.st='walk';w.turn=.09}}
  walkStop(){const w=this.wk;if(w.st==='walk'){w.st='stand';w.turn=.09;w.pose='s';w.box=false}w.t=Math.max(w.t,4)}
  // 某个人在画面里的位置：头顶、半宽、身高
  person(id){const S=this.sc,o=this.ops.find(o=>o.id===id),f=x=>x+S.tf/(S.q||1),B=(x,y,l,h,w)=>{const u=l.fr[h][5];return{x:f(x),y:y-u-S.top,w,h:u}};
    if(o){const p=B(this.opX(o),YO,this.L[id],'h3n',20);p.h-=26;return p}if(id==='eino')return B(S.mx(this.pt.x,1.05),YE,this.L.eino,'hfn',12);if(id==='lu')return B(S.mx(this.wk.x,PW),YL,this.L.lu,'hfn',17);
    if(id==='cat')return B(S.sx(this.catAt[0],PC),this.catAt[1]+1,this.L.cat,'u0',15);return null}
  // —— 每帧：各忙各的 ——
  act(dt){const S=this.sc,U=S.pulse,rn=()=>S.R(),blink=o=>{o.bl-=dt;if(o.bl<-.13)o.bl=2.2+rn()*3.8};
    if(U.on&&U.tick)for(const o of this.ops){o.k++;if(o.p>.5)continue;const n=U.n;if(o.id==='lin'||o.id==='vera'){o.arm=1+(n&1);o.ta=1.1}else if(o.id==='qin'&&!(n&1)){o.arm=o.arm?0:1;o.ta=2}}
    if(U.k>0&&!this.wasU&&this.kitty.st==='sleep'){this.kitty.st='up';this.kitty.t=7;this.kitty.eu=0}this.wasU=U.k>0;
    for(const o of this.ops){blink(o);if(o.lis>0)o.lis-=dt;const busy=o.talk||o.lis>0,to=busy?3:o.hob>0?4:0;
      if(to&&o.p<.5)o.sd=busy?o.face||o.dir:o.dir;else if(busy&&o.face)o.sd=o.face;
      if(o.p!==to){const d=dt/SPIN;o.p=o.p<to?Math.min(to,o.p+d):Math.max(to,o.p-d)}
      if(o.hob>0&&!busy){o.hob-=dt;o.hu=(o.hu||0)+dt}
      if(o.p>0){o.look=o.arm=0;continue}
      // 隔一阵子转过来，做点自己的事；同一时刻最多两个人歇着
      o.th-=dt;if(o.th<0){o.th=20+rn()*44;if(this.ops.filter(q=>q.hob>0).length<2){o.hob=12+rn()*9;o.hu=0;o.hk=rn()<.35}}
      o.t-=dt;if(o.t<0){if(o.look){o.look=0;o.t=3+rn()*6}else{o.look=rn()<.5?-1:1;o.t=1+rn()*2}}
      o.ta-=dt;if(o.ta<0){if(o.arm){o.arm=0;o.ta=3+rn()*7}else{o.arm=rn()<.5?1:2;o.ta=.8+rn()*1.8}}}
    const w=this.wk;blink(w);w.eu=(w.eu||0)+dt;if(w.turn>0)w.turn-=dt;else if(w.st==='walk'){const d=w.to-w.x,v=Math.min(Math.abs(d),56*dt);w.dir=d<0?-1:1;w.x+=v*w.dir;w.f+=v/5;if(Math.abs(d)<1){w.st='stand';w.turn=.09;w.t=6+rn()*11;w.pose=w.box?'s':'smc'[rn()*3|0];w.em=w.box?'sweat':w.pose==='s'&&rn()<.5?'ask':'';w.eu=-.5;w.box=false}}
    else{w.t-=dt;if(w.t<0&&!w.talk){const c=S.camW*PW;let q;for(let i=0;i<6;i++){q=cl(c+(rn()-.5)*S.V*1.5,-1010,1010);if(Math.abs(q-w.x)>70)break}w.to=q;w.dir=q<w.x?-1:1;w.st='walk';w.turn=.09;w.box=rn()<.3}}
    // 埃诺不停在雷达机柜后面，那里只露得出帽子
    const p=this.pt;blink(p);p.t-=dt;p.eu=(p.eu||0)+dt;if(p.turn>0)p.turn-=dt;const tk=p.talk?1:0;if(tk!==(p.tk||0)){p.tk=tk;p.turn=.1;if(!tk){p.st='look';p.t=Math.max(p.t,8)}} // 说完先不走，等对方把话说完
    if(p.talk)p.t=Math.max(p.t,1.5);else if(p.st==='walk'){const v=13*dt;p.f+=v/2.7;p.x+=p.dir*v;if(p.x>330){p.x=330;p.dir=-1;p.turn=.1}if(p.x<-330){p.x=-330;p.dir=1;p.turn=.1}if(p.t<0&&Math.abs(p.x+S.cam*(1-1.05/PC))>62){p.st='look';p.turn=.1;p.t=9+rn()*15;p.eu=0}}else if(p.t<0){p.st='walk';p.turn=.1;p.t=7+rn()*16;if(rn()<.4)p.dir*=-1}
    const k=this.kitty;blink(k);k.eu=(k.eu??9)+dt;k.mv-=dt;if(k.mv<0&&!(k.love>0)){k.mv=60+rn()*90;const seen=c=>{const x=S.sx(c[0],PC);return x>-20&&x<S.V+20};const n=this.spots[rn()*this.spots.length|0];if(!seen(this.catAt)&&!seen(n))this.catAt=n}
    k.t-=dt;if(k.t<0){k.st=k.st==='sleep'?'up':'sleep';k.t=k.st==='sleep'?26+rn()*40:6+rn()*8}}
}

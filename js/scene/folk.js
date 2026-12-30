// 六个人和一只猫：谁在哪儿、在做什么、怎么转身、怎么画。造型是预先画好的图集 assets/folk-0.bin 到 folk-3.bin，一套衣服一份
const cl=(v,a,b)=>v<a?a:v>b?b:v,F=Math.floor,R=Math.round;
import {PC} from './room.js';
import {glow} from './fx.js';
// 猫走的路：从左到右几块台面，HOP 里 1 的那几段是跳过去
const PATH=[[-320,360],[-152,360],[-62,343],[-38,332],[38,332],[62,350],[150,352],[279,352]],HOP=[0,1,1,0,1,1,0];
const seg=x=>{let i=0;while(i<PATH.length-2&&x>PATH[i+1][0])i++;return i},yAt=x=>{const i=seg(x),[x0,y0]=PATH[i],[x1,y1]=PATH[i+1],u=cl((x-x0)/(x1-x0),0,1);return y0+(y1-y0)*u-(HOP[i]?4*u*(1-u)*(8+(x1-x0)*.16):0)};
export const MEALS=['07:00','12:30','18:30'];
export {PC};export const PW=2.25,POP=2.46; // 操作台、小陆、值班员各自的视差
export const SET=[803,432]; // 老收音机的位置
const YO=474,YL=458,YE=370,SPIN=.07;  // 椅脚、小陆的脚、埃诺的脚在画面里的高度；转椅每一格的时间
// 头顶冒出来的小气泡
const EMO={note:['#2f5c45','...##..','...#.#.','...#..#','...#...','.###...','####...','.##....'],ask:['#7c2628','.###.','#...#','....#','..##.','..#..','.....','..#..'],bang:['#8a2a2a','##','##','##','##','..','##']};
// 椅子转到哪一格：0 朝着仪器干活 1、2 半路 3 面对人 4 做自己的事
export class Folk{
  constructor(sc){this.sc=sc;this.L={};for(const k in sc.L)if(sc.L[k].fr)this.L[k.slice(2)]=sc.L[k];const A=sc.A;
    this.ops=[{id:'qin',off:-62,at:-264},{id:'lin',off:-84,at:0},{id:'shen',off:86,at:459},{id:'vera',off:-66,at:-518}].map((o,i)=>({...o,dir:o.off<0?1:-1,sd:1,face:0,p:0,look:0,arm:0,t:1+i*1.7,ta:2+i*2.1,bl:1+i*.9,hob:0,th:[20,8,32,44][i],k:0,talk:0,lis:0,mood:0}));
    this.pt={x:-120,dir:1,st:'walk',t:9,f:0,talk:0,turn:0,bl:2,mood:0};this.kitty={st:'sleep',t:22,mv:70,bl:2,x:A.cat[0],y:A.cat[1],go:null,dir:1,f:0,eu:9};this.spots=[A.cat[0],8,-278];
    this.bowl={x:299,y:352,amt:0};this.meal={job:null,next:55+sc.R()*30,at:''};
    this.wk={x:-90,to:-90,st:'stand',pose:'c',t:7,f:0,dir:1,box:false,bl:2,talk:0,turn:0,mood:0};this.off={}}
  // —— 谁在屋里 ——  轮班以后不是人人都在。不在的，椅子空着；来的人从画面边上走进来坐下，走的人站起来走出去
  // 值班的衣服另有一份能走的（assets/home/d-冷热档.bin），只挑用得着的几张拼成一小张
  suit(L,T){if(this.dT===T)return;this.dT=T;const N=['w0','w1','w2','w3','w4','w5','w6','w7','t0','e0','+e0','hsn','hsb','hfn','hfb','hft','hfu'],J={};for(const id of['qin','lin','shen','vera']){const l=L[id];if(!l)continue;const W=512,fr={};let x=0,y=0,row=0;for(const n of N){const f=l.fr[n];if(!f)continue;if(x+f[2]>W){x=0;y+=row;row=0}fr[n]=[x,y,...f.slice(2)];x+=f[2];row=Math.max(row,f[3])}const H=y+row,m=new Uint8Array(W*H);for(const n in fr){const [a,b,w,h]=fr[n],[u,v]=l.fr[n];for(let j=0;j<h;j++)m.set(l.m.subarray((v+j)*l.w+u,(v+j)*l.w+u+w),(b+j)*W+a)}J['f_d'+id]={name:'f_d'+id,w:W,h:H,pal:l.pal,fr,m}}this.sc.join(J)}
  // L 在屋里的人；now：不用走，直接换过来
  here(L,now){for(const id of['qin','lin','shen','vera','lu','eino']){const v=L.includes(id);if(v!==!this.off[id])v?this.come(id,now):this.leave(id,now)}}
  edge(x,m=46){return x<this.sc.V/2?-m:this.sc.V+m}
  shows(x){return x>-60&&x<this.sc.V+60}
  leave(id,now){this.off[id]=1;const o=this.ops.find(o=>o.id===id),S=this.sc;if(o){o.hob=o.talk=o.lis=0;if(now||!this.L['d'+id]||!this.shows(S.camX(o.off+o.at/PC*POP,POP))){o.w=null;return}o.w={x:o.off+o.at/PC*POP,st:'up',t:0,f:0,dir:1};return}
    const w=id==='lu'?this.wk:this.pt,x=S.camX(w.x,id==='lu'?PW:1.05);w.talk=0;if(id==='lu'&&this.meal.job){if(!this.meal.job.ok)this.fill();this.meal.job=null}if(now||!this.shows(x)){w.out=1;w.lv=0;return}w.lv=x<S.V/2?-1:1;w.turn=.09;w.st='walk';w.box=false}
  come(id,now){delete this.off[id];const o=this.ops.find(o=>o.id===id),S=this.sc;if(o){const X=o.off+o.at/PC*POP,x=S.camX(X,POP);if(now||!this.L['d'+id]||!this.shows(x)){o.w=null;o.p=0;return}const a=o.w?o.w.x:X-x+this.edge(x);o.w={x:a,st:'in',t:0,f:0,dir:a<X?1:-1};return}
    const w=id==='lu'?this.wk:this.pt,p=id==='lu'?PW:1.05;if(!w.out){w.lv=0;return}w.out=w.lv=0;const x=S.camX(w.x,p);if(!now){const e=this.edge(x+(S.R()-.5)*S.V),X=e-S.camX(0,p);if(id==='lu'||Math.abs(X)<900){w.x=cl(X,id==='lu'?-1500:-900,id==='lu'?1500:900);w.dir=e<0?1:-1;w.st='walk';w.turn=0;w.f=0;w.t=id==='lu'?9:14;if(id==='lu')w.to=S.camW*PW+(S.R()-.5)*S.V*.5}}}
  // 走出画面了没有
  gone(id){const o=this.ops.find(o=>o.id===id);return o?!o.w:!!(id==='lu'?this.wk:this.pt).out}
  // 站起来、走、坐下
  stroll(o,dt){const w=o.w,S=this.sc,X=o.off+o.at/PC*POP;w.t+=dt;if(w.st==='up'){if(o.p<2){o.p=Math.min(2,o.p+dt/SPIN);if(o.p>=2)w.t=0;return}if(w.t<.34)return;const x=S.camX(X,POP);w.st='out';w.dir=x<S.V/2?-1:1;return}
    if(w.st==='sit'){if(w.t>.22){o.w=null;o.p=2}return}const v=62*dt;w.f+=v/6.2;if(w.st==='out'){w.x+=v*w.dir;if(!this.shows(S.camX(w.x,POP)))o.w=null;return}
    const d=X-w.x;w.dir=d<0?-1:1;if(Math.abs(d)<=v){w.x=X;w.st='sit';w.t=0;o.sd=o.dir;return}w.x+=v*w.dir;if(!this.shows(S.camX(X,POP)))o.w=null}
  // 图集里的一张，以脚下为准
  put(ctx,l,n,x,y,flip){const f=l.fr[n];if(!f)return;const [a,b,w,h,ox,oy]=f;if(!flip){ctx.drawImage(l.c,a,b,w,h,x-ox,y-oy,w,h);return}ctx.save();ctx.translate(x,0);ctx.scale(-1,1);ctx.drawImage(l.c,a,b,w,h,-ox,y-oy,w,h);ctx.restore()}
  // 身子、头、挡在脸前的东西，依次叠上去；头跟着身子起伏
  doll(ctx,l,x,y,b,h,{fb=false,fh=fb,dy=0,over=b}={}){const m=l.fr[b],dx=m?(fb?-m[6]:m[6]):0,hy=m?m[7]:0;this.put(ctx,l,b,x,y,fb);this.put(ctx,l,h,x+dx,y+hy+dy,fh);const o='+'+over;if(l.fr[o])this.put(ctx,l,o,x+(over===b?0:dx),y+(over===b?0:hy),fb)}
  // 气泡：先蹦大，停一会儿，再收掉。k：note ask bang dots sweat；u：已经过了几秒
  emote(ctx,k,x,y,u,T=1.7){if(u<0||u>T||!this.sc.crew?.on||this.sc.crew.ok===false)return;x=R(x);y=R(y);const f=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h)};
    if(k==='sweat'){const d=Math.min(3,F(u*3));f('#16303c',1,-3+d,3,6);f('#16303c',0,-1+d,5,3);f('#8fd0e8',1,-1+d,3,3);f('#8fd0e8',2,-3+d,1,2);f('#ffffff',1,d,1,1);return}
    const s=u<.07||u>T-.06?0:u<.14?1:2,w=[5,9,15][s],h=[5,8,13][s],a=-(w>>1),b=-h-(s===2&&F(u*3.4)&1);f('#12110d',a+1,b-1,w-2,h+2);f('#12110d',a-1,b+1,w+2,h-2);f('#12110d',a,b,w,h);f('#c9c1a8',a+1,b,w-2,h);f('#c9c1a8',a,b+1,w,h-2);if(s<2)return;f('#dfd7bf',a+1,b,w-2,1);f('#12110d',-4,b+h,4,1);f('#c9c1a8',-3,b+h,2,1);f('#12110d',-4,b+h+1,2,1);
    if(k==='dots'){for(let i=0;i<3;i++)if(u>.3+i*.28)f('#4a4335',a+3+i*4,b+6,2,2);return}const [c,...m]=EMO[k],X=a+R((w-m[0].length)/2),Y=b+R((h-m.length)/2);m.forEach((l,j)=>{for(let i=0;i<l.length;i++)if(l[i]==='#')f(c,X+i,Y+j,1,1)})}
  steam(ctx,x,y){const t=this.sc.time;for(let i=0;i<3;i++){const p=(t*.55+i/3)%1;ctx.fillStyle=`rgba(240,242,236,${(.5*(1-p)*Math.min(1,p*5)).toFixed(2)})`;ctx.fillRect(x+R(Math.sin(p*5+i*2.1)*1.6)+i-1,y-R(p*11),1,p<.5?2:1)}}
  shadow(ctx,x,y,r){ctx.fillStyle='rgba(6,9,10,.34)';for(let j=-2;j<=3;j++){const q=R(Math.sqrt(1-(j-.5)*(j-.5)/12)*r);ctx.fillRect(x-q,y+j,q*2,1)}}
  // 说话的口型；mood 1 是笑着说
  lips(o,bl){const t=this.sc.time;if(o.talk===1){const i=F(t*7.3)%3;return o.mood?(i?'k':'j'):i===0?'u':i===1?'t':'n'}return o.mood&&o.talk?'j':bl?'b':'n'}
  opX(o){return this.sc.at(POP)+R(o.off+o.at/PC*POP)}
  // —— 坐着的四个人 ——
  op(ctx,o){const S=this.sc,l=this.L[o.id],x=this.opX(o),y=YO-S.top;if(o.w)this.sway(ctx,o,x,y);if(x<-64||x>S.V+64||o.w&&o.w.st!=='up'||o.w?.st==='up'&&o.p>=2)return;if(this.off[o.id]&&!o.w){const q=this.L['d'+o.id];if(q){this.shadow(ctx,x,y,15);this.put(ctx,q,'e0',x,y,o.dir<0);this.put(ctx,q,'+e0',x,y,o.dir<0)}return}if(o.id==='qin'&&S.door?.g){const q=this.L['q'+(S.wearing??1)];if(q){this.shadow(ctx,x,y,15);this.put(ctx,q,'c0',x,y,o.dir<0);this.put(ctx,q,'+c0',x,y,o.dir<0)}return}const st=R(o.p),t=S.time,br=Math.sin(t*1.3+o.at)>.4?1:0,U=S.pulse,bl=o.bl<0,left=o.sd<0;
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
      this.doll(ctx,l,x,y,b,h,{fb:left,dy:o.id==='lin'?0:beat});if(o.id==='qin'&&b==='p0')this.steam(ctx,x+(left?-7:7),y-57);
      const T=o.id==='lin'?[4.4,.6]:o.id==='vera'?[7,5.2]:o.id==='shen'?[9.2,3]:null;if(T)this.em.push([o.id==='shen'?'dots':'note',x+(left?-19:19),y-l.fr[h][5]+(o.id==='vera'?20:6),u%T[0]-T[1]])}}
  // 走着的人：椅子先空在那儿，人从旁边过
  sway(ctx,o,x,y){const w=o.w,q=this.L['d'+o.id],S=this.sc;if(!q||w.st==='up'&&o.p<2)return;if(x>-64&&x<S.V+64){this.shadow(ctx,x,y,15);this.put(ctx,q,'e0',x,y,o.dir<0);this.put(ctx,q,'+e0',x,y,o.dir<0)}const X=this.sc.at(POP)+R(w.x),f=w.dir<0,st=w.st==='up'||w.st==='sit';this.shadow(ctx,X,y,16);this.doll(ctx,q,X,y,st?'t0':'w'+(F(w.f)&7),st?'hfn':o.bl<0?'hsb':'hsn',{fb:f})}
  // —— 小陆：在控制台前走来走去 ——
  walker(ctx){if(this.wk.out)return;const S=this.sc,w=this.wk,l=this.L.lu,x=S.mx(w.x,PW),y=YL-S.top,t=S.time;if(x<-50||x>S.V+50)return;const bl=w.bl<0,f=w.dir<0,br=F(t*.7)%2,U=S.pulse;this.shadow(ctx,x,y,16);
    const J=this.meal.job;if(J?.st==='lift'){const u=J.t,b=u<.35||u>1.15&&u<1.4?'k0':u<1.15?'k1':'k2';this.doll(ctx,l,x,y,b,'hk',{fb:f});
      if(u>.42&&u<.95){const q=cl((u-.45)/.5,0,1),y0=y-91,y1=this.bowl.y+1-S.top;this.put(ctx,this.L.cat,'o3',R(x+(S.sx(this.bowl.x,PC)-x)*q),R(y0+(y1-y0)*q-Math.sin(q*Math.PI)*9))}return}
    if(w.st==='walk'&&w.turn<=0){const i=F(w.f)&7;this.doll(ctx,l,x,y,(J?'y':w.box?'x':'w')+i,bl?'hsb':i%4===2?'hsh':'hsn',{fb:f,over:w.box?'x0':''});return}
    if(w.turn>0){this.doll(ctx,l,x,y,'t0','hfn',{fb:f});return}
    const dy=U.on&&!w.talk&&U.hit>.45?1:0;if(w.talk){const b=w.pose==='s'?(w.talk===1&&F(t*.9)%3===1?'g'+(F(t*5)&1):'a'+br):w.pose+'0';this.doll(ctx,l,x,y,b,'hf'+this.lips(w,bl),{fb:f});return}
    if(w.pose==='m'){const s=(t+2)%6.4<1.5;this.doll(ctx,l,x,y,s?'m1':'m0',s||bl?'h0b':'h0n',{dy,fb:f});if(!s)this.steam(ctx,x,y-43);return}
    if(w.pose==='c'){const s=t%5.6<3.2;this.doll(ctx,l,x,y,s?'c'+(F(t*5)&1):'c0',s?(bl?'hdb':'hdn'):bl?'h0b':'h0n',{dy,fb:f});return}
    this.doll(ctx,l,x,y,'s'+br,bl?'h0b':'h0n',{dy,fb:f});if(w.em)this.em.push([w.em,x+(f?-19:19),y-l.fr.hfn[5]+(w.em==='sweat'?14:8),w.eu])}
  // —— 埃诺：沿着窗子走，停下来看外面 ——
  patrol(ctx,on=0){this.sc.door?.man(ctx,on);if(this.pt.out)return;const S=this.sc,p=this.pt,l=this.L.eino,x=S.mx(p.x,1.05),y=YE-S.top,t=S.time,f=p.dir<0,bl=p.bl<0,br=F(t*.6)%2;if(x<-30||x>S.V+30)return;if(on)this.shadow(ctx,R(x),y-1,13);
    if(p.turn>0){this.doll(ctx,l,x,y,'t0','h9',{fb:f});return}if(p.talk){this.doll(ctx,l,x,y,'f'+br,'hf'+this.lips(p,bl),{fb:f});return}
    if(p.st==='walk')this.doll(ctx,l,x,y,'w'+(F(p.f)&7),bl?'hsb':'hsn',{fb:f});else{this.doll(ctx,l,x,y,'b'+br,'hb');this.emote(ctx,'dots',x+13,y-l.fr.hb[5]+4,p.eu-1.4,2)}}
  // —— 窗边的老收音机：平时指示管半睁着，离整点越近越亮 ——
  set(ctx){const l=this.L.set,S=this.sc;if(!l)return;const x=S.sx(SET[0],PC),y=SET[1]-S.top;if(x<-50||x>S.V+50)return;ctx.save();ctx.globalAlpha=.16;ctx.translate(0,y*2);ctx.scale(1,-1);this.put(ctx,l,'r0',x,y-1);ctx.restore();this.put(ctx,l,'r0',x,y);
    const t=S.time,n=S.omen||0,on=S.power>.5?1:0,k=on*(.34+.10*Math.sin(t*.9)+n*(.4+.26*Math.sin(t*(2+n*4)))),[ex,ey]=l.eye,[a,b,c,d]=l.dial,X=x+ex,Y=y+ey;if(k<.03)return;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,k*.9+.1);ctx.drawImage(glow(13,'#58d078',1.5,.62),X-13,Y-13);ctx.globalAlpha=.30+.12*n;ctx.drawImage(glow(20,'#d8a050',1.6,.5,9),x+((a+c)>>1)-20,y+((b+d)>>1)-9);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    // 指示管：一圈绿光，中间有一道没合上的缝
    const g=R(3-2.6*Math.min(1,k*1.1));ctx.fillStyle=k>.55?'#b8ffc8':'#78d890';ctx.fillRect(X-1,Y-2,3,5);ctx.fillRect(X-2,Y-1,5,3);ctx.fillStyle='#163820';if(g>0)ctx.fillRect(X-(g>>1),Y,g,3);ctx.fillRect(X,Y,1,1);
    ctx.fillStyle='#a8302c';const u=(t*.012+.31)%2,q=a+2+R((c-a-4)*(u<1?u:2-u));ctx.fillRect(x+q,y+b+1,1,d-b-2)}
  // —— 猫 ——
  cat(ctx,dt){const S=this.sc,k=this.kitty,l=this.L.cat,t=S.time,b=this.bowl,bx=S.sx(b.x,PC);
    this.put(ctx,l,'o'+Math.min(3,Math.ceil(b.amt*3)),bx,b.y+1-S.top);
    const mv=k.go!=null,x=mv?S.mx(k.x,PC):S.sx(k.x,PC),y=R(k.y)+1-S.top;let n,f=false;
    if(mv){n='w'+(F(k.f)&7);f=k.dir<0}else if(k.st==='eat')n=t%5<.7?'e2':'e'+(F(t*3.6)&1);
    else if(k.love>0)n=F(t*3)&1?'u4':'u5';else if(k.st==='sleep')n='s'+[0,1,2,1][F(t*1.3)&3];else{this.em.push(['bang',x+4,y-24,k.eu]);const u=t%6.2;n=k.bl<0?'u1':u<.22?'u6':u>4.4?(F(t*2.6)&1?'u2':'u3'):'u0'}this.put(ctx,l,n,x,y,f);
    if(k.st==='sleep'&&!mv&&!(k.love>0)){const u=(t*.42)%3;if(u<2.2){ctx.fillStyle=`rgba(214,210,186,${(.7*Math.min(1,(2.2-u)*1.4)).toFixed(2)})`;const X=x+R(u*4+Math.sin(u*4)*1.5),Y=R(y-18-u*7),q=u>1.1?4:3;ctx.fillRect(X,Y,q,1);ctx.fillRect(X,Y+q-1,q,1);for(let i=1;i<q-1;i++)ctx.fillRect(X+q-1-i,Y+i,1,1)}}
    if(k.love>0){k.love-=dt;ctx.fillStyle='#a23a34';const X=x-8,Y=R(y-26-(2.2-k.love)*7);for(const [i,j,w] of [[0,0,2],[3,0,2],[0,1,5],[1,2,3],[2,3,1]])ctx.fillRect(X+i,Y+j,w,1)}}
  get catAt(){return[this.kitty.x,this.kitty.y]}
  // 让猫走到 X 去，到了再做 then
  send(X,then){const k=this.kitty;k.go=cl(X,PATH[0][0],PATH.at(-1)[0]);k.then=then;k.st='up';k.t=9;k.eu=9;k.love=0}
  // 开饭：碗里倒满，猫过来吃。返回 full 碗里还有
  fill(){const b=this.bowl;if(b.amt>.05)return'full';b.amt=1;const k=this.kitty;if(k.st==='sleep')k.eu=0;k.st='up';k.t=30;k.call=.9;return'ok'}
  // 叫小陆端一碗过来；碗不在画面里就直接算喂过了
  order(){const m=this.meal,w=this.wk,x=this.sc.camX(this.bowl.x,PC);if(m.job||this.bowl.amt>.05)return false;if(w.out||w.lv){this.fill();this.sc.onFeed?.(['vera','lin','shen','eino','qin'].find(i=>!this.off[i])||'lu',false);return true}if(x<-10||x>this.sc.V+10||w.talk){if(w.talk){m.next=8;return false}this.fill();this.sc.onFeed?.('lu',false);return true}m.job={st:'come',t:0};w.box=false;w.st='walk';w.turn=.09;w.em='';return true}
  // 控制台前后的人依次画好，气泡最后画
  draw(ctx,dt){this.em=[];this.cat(ctx,dt);this.walker(ctx);for(const o of this.ops)this.op(ctx,o);for(const e of this.em)this.emote(ctx,...e)}
  walkTo(sx){const S=this.sc,w=this.wk;if(this.meal.job||w.out||w.lv)return;w.to=cl(sx-S.V/2+S.camW*PW,-1310,1310);if(w.st!=='walk'){w.st='walk';w.turn=.09}}
  walkStop(){const w=this.wk;if(this.meal.job||w.out||w.lv)return;if(w.st==='walk'){w.st='stand';w.turn=.09;w.pose='s';w.box=false}w.t=Math.max(w.t,4)}
  // 某个人在画面里的位置：头顶、半宽、身高
  person(id){const S=this.sc,g=id==='qin'&&S.door?.person();if(g)return g;const o=this.ops.find(o=>o.id===id),f=x=>x+S.tf/(S.q||1),B=(x,y,l,h,w)=>{const u=l.fr[h][5];return{x:f(x),y:y-u-S.top,w,h:u}};if(id!=='cat'){if(o?.w)return this.L['d'+id]?B(S.at(POP)+R(o.w.x),YO,this.L['d'+id],'hfn',17):null;if(this.off[id]&&(o||(id==='lu'?this.wk:this.pt).out))return null}
    if(o){const p=B(this.opX(o),YO,this.L[id],'h3n',20);p.h-=26;return p}if(id==='eino')return B(S.mx(this.pt.x,1.05),YE,this.L.eino,'hfn',12);if(id==='lu')return B(S.mx(this.wk.x,PW),YL,this.L.lu,'hfn',17);
    if(id==='cat')return B(S.sx(this.kitty.x,PC),R(this.kitty.y)+1,this.L.cat,'u0',15);return null}
  // —— 每帧：各忙各的 ——
  act(dt){const S=this.sc,U=S.pulse,rn=()=>S.R(),blink=o=>{o.bl-=dt;if(o.bl<-.13)o.bl=2.2+rn()*3.8};
    if(U.on&&U.tick)for(const o of this.ops){o.k++;if(o.p>.5)continue;const n=U.n;if(o.id==='lin'||o.id==='vera'){o.arm=1+(n&1);o.ta=1.1}else if(o.id==='qin'&&!(n&1)){o.arm=o.arm?0:1;o.ta=2}}
    if(U.k>0&&!this.wasU&&this.kitty.st==='sleep'&&this.kitty.go==null){this.kitty.st='up';this.kitty.t=7;this.kitty.eu=0}this.wasU=U.k>0;
    for(const o of this.ops){blink(o);if(o.w){this.stroll(o,dt);continue}if(this.off[o.id])continue;if(o.lis>0)o.lis-=dt;const busy=o.talk||o.lis>0,to=busy?3:o.hob>0?4:0;
      if(to&&o.p<.5)o.sd=busy?o.face||o.dir:o.dir;else if(busy&&o.face)o.sd=o.face;
      if(o.p!==to){const d=dt/SPIN;o.p=o.p<to?Math.min(to,o.p+d):Math.max(to,o.p-d)}
      if(o.hob>0&&!busy){o.hob-=dt;o.hu=(o.hu||0)+dt}
      if(o.p>0){o.look=o.arm=0;continue}
      // 隔一阵子转过来，做点自己的事；同一时刻最多两个人歇着
      o.th-=dt;if(o.th<0){o.th=20+rn()*44;if(this.ops.filter(q=>q.hob>0).length<2){o.hob=12+rn()*9;o.hu=0;o.hk=rn()<.35}}
      o.t-=dt;if(o.t<0){if(o.look){o.look=0;o.t=3+rn()*6}else{o.look=rn()<.5?-1:1;o.t=1+rn()*2}}
      o.ta-=dt;if(o.ta<0){if(o.arm){o.arm=0;o.ta=3+rn()*7}else{o.arm=rn()<.5?1:2;o.ta=.8+rn()*1.8}}}
    const w=this.wk,J=this.meal.job;blink(w);w.eu=(w.eu||0)+dt;if(w.lv&&!w.out){w.dir=w.lv;const v=74*dt;w.turn=0;w.st='walk';w.x+=v*w.lv;w.f+=v/5;if(!this.shows(S.camX(w.x,PW)))w.out=1}
    if(w.out||w.lv);else if(J){const X=cl(this.bowl.x+S.camW*(PW-PC),-1310,1310);J.t+=dt;if(J.st==='come'){w.to=X;w.st='walk';if(Math.abs(w.x-X)<1.5||J.t>14){J.st='lift';J.t=0;w.x=X;w.st='stand'}}
      else{w.x=X;if(!J.ok&&J.t>.95){J.ok=1;this.fill();S.onFeed?.('lu',true)}if(J.t>1.75){this.meal.job=null;w.pose='s';w.t=9;w.em='';w.turn=.09;w.dir=-1}}}
    if(w.out||w.lv||J&&J.st==='lift');else if(w.turn>0)w.turn-=dt;else if(w.st==='walk'){const d=w.to-w.x,v=Math.min(Math.abs(d),56*dt);w.dir=d<0?-1:1;w.x+=v*w.dir;w.f+=v/5;if(Math.abs(d)<1&&!J){w.st='stand';w.turn=.09;w.t=6+rn()*11;w.pose=w.box?'s':'smc'[rn()*3|0];w.em=w.box?'sweat':w.pose==='s'&&rn()<.5?'ask':'';w.eu=-.5;w.box=false}}
    else{w.t-=dt;if(w.t<0&&!w.talk){const c=S.camW*PW;let q;for(let i=0;i<6;i++){q=cl(c+(rn()-.5)*S.V*1.5,-1310,1310);if(Math.abs(q-w.x)>70)break}w.to=q;w.dir=q<w.x?-1:1;w.st='walk';w.turn=.09;w.box=rn()<.3}}
    // 埃诺不停在雷达机柜后面，那里只露得出帽子
    const p=this.pt;blink(p);p.t-=dt;p.eu=(p.eu||0)+dt;if(p.turn>0)p.turn-=dt;if(p.lv&&!p.out){const v=30*dt;p.st='walk';p.dir=p.lv;p.f+=v/2.7;p.x+=v*p.lv;if(!this.shows(S.camX(p.x,1.05))||Math.abs(p.x)>930)p.out=1}if(p.out||p.lv){this.feline(dt,blink,rn);return}const tk=p.talk?1:0;if(tk!==(p.tk||0)){p.tk=tk;p.turn=.1;if(!tk){p.st='look';p.t=Math.max(p.t,8)}} // 说完先不走，等对方把话说完
    if(p.talk)p.t=Math.max(p.t,1.5);else if(p.st==='walk'){const v=13*dt;p.f+=v/2.7;const x0=p.x;p.x+=p.dir*v;if(p.x>540&&x0<=540){p.x=540;p.dir=-1;p.turn=.1}if(p.x<-540&&x0>=-540){p.x=-540;p.dir=1;p.turn=.1}if(Math.abs(p.x)>560)p.dir=p.x>0?-1:1;if(p.t<0&&Math.abs(p.x+S.cam*(1-1.05/PC))>62){p.st='look';p.turn=.1;p.t=9+rn()*15;p.eu=0}}else if(p.t<0){p.st='walk';p.turn=.1;p.t=7+rn()*16;if(rn()<.4)p.dir*=-1}
    this.feline(dt,blink,rn)}
  // 猫的一天：睡、醒、挪窝、听见开饭就过来
  feline(dt,blink,rn){const S=this.sc,k=this.kitty,b=this.bowl,M=this.meal;blink(k);k.eu=(k.eu??9)+dt;k.mv-=dt;const seen=x=>{const q=S.camX(x,PC);return q>-24&&q<S.V+24};
    // 到点开饭；刚打开页面不久也会加一餐
    M.next-=dt;const c=S.live.clock;if(MEALS.includes(c)&&M.at!==c&&S.power===1){if(this.order()||b.amt>.05){M.at=c;M.next=9e3+rn()*6e3}}else if(M.next<0&&S.power===1)M.next=S.maySnack?.()===false?900:this.order()?9e3+rn()*6e3:20;
    if(k.call>0){k.call-=dt;if(k.call<=0)this.send(b.x-20,()=>{k.st=b.amt>.03?'eat':'up';k.t=3})}
    if(k.go!=null){const d=k.go-k.x,i=seg(k.x+Math.sign(d)*.01),v=HOP[i]?(PATH[i+1][0]-PATH[i][0])/(.34+(PATH[i+1][0]-PATH[i][0])/420):36;k.dir=d<0?-1:1;const m=Math.min(Math.abs(d),v*dt);k.x+=m*k.dir;k.f=HOP[i]?1:k.f+m/2.4;k.y=yAt(k.x);if(Math.abs(d)<.5){k.x=k.go;k.y=yAt(k.x);k.go=null;const f=k.then;k.then=null;f?.()}return}
    if(k.st==='eat'){b.amt=Math.max(0,b.amt-dt/17);S.onChew?.(dt);if(b.amt<=.01){b.amt=0;k.st='up';k.t=3.4;k.love=2.2;k.eu=9;k.home=1}return}
    if(k.mv<0&&!(k.love>0)&&!k.call){k.mv=70+rn()*110;const n=this.spots[rn()*this.spots.length|0];if(Math.abs(n-k.x)>30){if(!seen(k.x)&&!seen(n)){k.x=n;k.y=yAt(n)}else this.send(n,()=>{k.st='up';k.t=4})}}
    k.t-=dt;if(k.t<0){if(k.home){k.home=0;this.send(this.spots[0],()=>{k.st='sleep';k.t=40+rn()*40});return}k.st=k.st==='sleep'?'up':'sleep';k.t=k.st==='sleep'?26+rn()*40:6+rn()*8}}
}

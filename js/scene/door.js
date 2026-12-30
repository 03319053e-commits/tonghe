// 左边墙上那扇气密门。平时不开。接着敲，老秦会从椅子上起来，走过来拦；拦了还敲，他就让开，门通到三十四年前的第九站
import {glow} from './fx.js';
import {loadFolk} from './assets.js';
import {PC} from './room.js';
const DX=-812,DY=246,DW=94,DH=120,YE=370,PG=1.05,cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.round,F=Math.floor;
export class Door{
  // H：say(几句话) 让站里的人说，sfx 出声，enter() 走进去，found() 以前去没去过
  constructor(S,H){this.S=S;this.H=H;this.n=0;this.m=0;this.last=-99;this.sh=0;this.open=0;this.st='';this.t=0;this.wh=0;this.dust=[];this.g=null;this.wait=null;this.lamp=0}
  // 画面上这一点是不是门。W 是墙上的坐标
  at(W,y){return W>DX-10&&W<DX+DW+10&&y>DY-26&&y<DY+DH+2}
  rect(){const S=this.S;return[S.sx(DX,1),DY-S.top,DW,DH]}
  get busy(){return!!this.st}
  // 人站到画面里 X（墙上的坐标）正对的地方。门前面有资料柜和衣帽架，挑一处不给它们挡住的
  gx(X){return X+.05*this.S.camW}
  spot(L){const S=this.S,w=S.camT/PC,x=X=>S.V/2+X-w,on=X=>[[-1220,-1080],[-1392,-1346]].some(([a,b])=>x(X)+15>S.V/2+a-S.camT&&x(X)-15<S.V/2+b-S.camT);return L.find(X=>!on(X)&&x(X)>16)??L[0]}
  // 把镜头带到门跟前：宽屏放在左边三成的地方，竖屏放在正中
  look(){const S=this.S,to=PC*(-765+S.V/2-(S.V<330?S.V/2:S.V*.27));S.camT=cl(to,-S.camMax,S.camMax);S.drag=false}
  // 镜头在动，手还在原处敲：离上一下不远、隔得不久，就还算敲门
  near(x,y){return this.hx!=null&&performance.now()/1000-this.last<5&&Math.hypot(x-this.hx,y-this.hy)<44&&!this.gone}
  // 门开着的时候不用再敲了
  get gone(){return this.st==='open'||this.st==='in'||this.st==='shut'}
  need(){return this.pk??=loadFolk('assets/folk-q.bin?v=1').then(L=>this.S.join(L)).catch(e=>{this.pk=null;throw e})}
  // —— 敲 ——
  knock(hx,hy){if(this.gone)return;this.hx=hx;this.hy=hy;const t=performance.now()/1000;if(!this.st&&t-this.last>10)this.n=0;this.last=t;this.n++;this.sh=1;this.lamp=1;this.H.sfx('knock');clearTimeout(this.rt);for(let i=0;i<5;i++)this.dust.push({x:DX+6+Math.random()*(DW-12),y:DY-6+Math.random()*4,v:4+Math.random()*8,t:0});
    const again=this.H.found();if(!this.st){if(this.n===2)this.echo(900);if(this.n===3){this.need().catch(()=>{});this.H.say(this.H.here?.('qin')===false?this.told():again?['qin:……又去？']:['qin:那扇门，别敲。'])}if(this.n>=(again?4:5))this.come(again);return}
    if(this.st==='come'||this.st==='back'){if(this.st==='back')this.come(again);return}
    // 他站在门跟前了
    this.m++;const L=again?[,['qin:替我看看，炉子灭了没有。']]:[,['qin:别敲了。'],['lu:……里头有人敲回来了','qin:是管子。'],['qin:里头是储藏室。'],['qin:……您手不疼吗。'],['qin:……就一会儿。','qin:他们怕生。']],k=Math.min(this.m,L.length-1);if(this.m===2&&!again)this.echo(260);this.H.say(L[k]);if(this.m>=L.length-1)this.give()}
  // 老秦不当班的时候，在屋里的人替他说一句
  told(){const T={lin:'那扇门，老秦不让敲。',shen:'那是储藏室。秦师傅交代过，别敲。',vera:'别敲啦。他隔着三道门都听得见。',eino:'别敲。',lu:'那扇门敲不得的我刚来那天敲了一下秦师傅看了我一下午'},w=Object.keys(T).find(i=>this.H.here(i));return w?[w+':'+T[w]]:[]}
  echo(ms){this.rt=setTimeout(()=>{this.H.sfx('reply');this.lamp=.6},ms)}
  come(again){this.st='come';this.m=0;this.look();this.at0=this.spot([-765,-792,-738,-834,-690]);this.H.say(again?['qin:等我一下。']:this.H.here?.('qin')===false?['qin:听见了。来了。']:['lu:谁在敲门呀','qin:我去。']);this.need().then(()=>{if(this.st!=='come'||this.g)return;const S=this.S;this.g={x:Math.min(S.V/2+S.camW*PG+34,-60),dir:-1,f:0,w:1,to:()=>this.gx(this.at0),bl:2};this.H.call?.()}).catch(()=>{this.st='here';this.t=0})}
  // 让开，转轮子，开门
  give(){this.st='open';this.t=0;this.a1=0;this.S.hl=null;this.at1=this.spot([-692,-838,-668]);if(this.g){this.g.to=()=>this.gx(this.at1);this.g.w=1}}
  leave(){this.st='back';if(this.g){this.g.to=()=>this.S.V/2+this.S.camW*PG+40;this.g.w=1}else this.st=''}
  // 从那边回来：门在身后关上，他还站在那儿
  shut(){this.st='shut';this.t=0;this.open=1;this.n=0;if(this.g){this.g.x=this.gx(this.at1??-692);this.g.w=0;this.g.dir=(this.at1??-692)<-765?1:-1}}
  step(dt){this.t+=dt;if(this.sh>0)this.sh=Math.max(0,this.sh-dt*3.4);if(this.lamp>0)this.lamp=Math.max(0,this.lamp-dt*1.2);const g=this.g,t=performance.now()/1000;
    for(const d of this.dust){d.t+=dt;d.y+=d.v*dt;d.v+=20*dt}this.dust=this.dust.filter(d=>d.t<1.6);
    if(g){g.bl-=dt;if(g.bl<-.14)g.bl=2.2+Math.random()*4;if(g.w){const X=g.to(),d=X-g.x,v=Math.min(Math.abs(d),(this.st==='come'?64:46)*dt);g.dir=d<0?-1:1;g.x+=v*g.dir;g.f+=v/3.1;if(Math.abs(d)<.6){g.w=0;g.dir=this.st==='open'?(this.at1<-765?1:-1):1;if(this.st==='come'){this.st='here';this.t=0;if(!this.H.found())this.H.say(['qin:这扇门不开。']);else this.give()}else if(this.st==='back'){this.st='';this.g=null;this.n=0}}}}
    if(this.st==='here'&&this.t>3&&t-this.last>13){this.H.say(['qin:……这就对了。']);this.leave()}
    if(this.st==='open'){const a=this.t-1.1;if(a>0&&!this.a1){this.a1=1;this.H.sfx('hatch')}if(a>0)this.wh+=dt*Math.min(6,a*7)*(a<1.5?1:0);if(a>1.7)this.open=cl((a-1.7)/1.3,0,1);if(a>2.5){this.st='in';this.a1=0;this.H.enter()}}
    if(this.st==='in')this.open=1;
    if(this.st==='shut'){this.open=1-cl((this.t-.5)/1.1,0,1);if(this.t>1.5&&!this.a1){this.a1=1;this.H.sfx('hatch',2)}if(this.t>1.6)this.wh-=dt*5*(this.t<2.6?1:0);if(this.t>9){this.a1=0;this.leave()}}}
  // —— 画门：晃一下、转轮子、开 ——
  draw(ctx){const S=this.S,W=S.L.wall,x=S.sx(DX,1),y=DY-S.top;if(x>S.V+60||x+DW<-60)return;const o=this.open,e=o*o*(3-2*o),t=S.time;if(!this.sh&&!o&&!this.dust.length&&!this.lamp&&!this.busy)return;
    if(this.sh>.05&&!o){const d=R(Math.sin(this.sh*34)*this.sh*1.6);if(d)ctx.drawImage(W.c,DX+W.ox+2,DY-W.y0+2,DW-4,DH-4,x+2+d,y+2,DW-4,DH-4)}
    if(o>0){const w=Math.max(12,R((DW-8)*(1-.80*e)));ctx.fillStyle='#1c130b';ctx.fillRect(x+4,y+4,DW-8,DH-4);
      // 那一头的光，暖的；隐约看得见窗子
      const L=[['#6a4520',0],['#a87434',8],['#d8a054',15],['#f4cc84',23]];for(const [c,i]of L){ctx.globalAlpha=e;ctx.fillStyle=c;ctx.fillRect(x+4+i,y+4+i*.9,DW-8-i*2,DH-4-i*.9)}ctx.fillStyle='#8a5a2c';ctx.globalAlpha=e*.7;ctx.fillRect(x+DW/2-.5|0,y+26,2,DH-52);ctx.fillRect(x+28,y+52,DW-56,2);ctx.globalAlpha=1;
      ctx.drawImage(W.c,DX+W.ox+4,DY-W.y0+4,DW-8,DH-4,x+4,y+4,w,DH-4);ctx.globalAlpha=.55*e;ctx.fillStyle='#050708';ctx.fillRect(x+4,y+4,w,DH-4);ctx.globalAlpha=1;ctx.fillStyle='#8a6a40';ctx.globalAlpha=e;ctx.fillRect(x+4+w,y+4,1,DH-4);
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.75*e;ctx.drawImage(glow(110,'#d89a4c',1.7,.42),x+DW/2-110,y+DH/2-110);for(let j=0;j<78;j+=2){const q=j/78;ctx.globalAlpha=.16*e*(1-q);ctx.fillStyle='#e0a458';ctx.fillRect(R(x+w+4-j*.2),y+DH+j,R(DW-w-4+j*1.1),2)}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
    else if(this.st==='open'||this.st==='shut'){ // 轮子
      const cx=x+DW/2,cy=y+50;ctx.fillStyle='#232b29';for(let j=-10;j<=10;j++){const w=F(Math.sqrt(108-j*j));ctx.fillRect(cx-w,cy+j,w*2,1)}ctx.fillStyle='#8a968c';for(let a=0;a<3;a++){const q=this.wh+a*Math.PI/3;for(let k=-13;k<=13;k++)ctx.fillRect(R(cx+Math.cos(q)*k-.5),R(cy+Math.sin(q)*k-.5),1,1)}ctx.fillStyle='#8a2a2a';ctx.fillRect(cx-3,cy-3,6,6)}
    ctx.fillStyle='#8c8a7c';for(const d of this.dust){ctx.globalAlpha=1-d.t/1.6;ctx.fillRect(S.sx(R(d.x),1),R(d.y)-S.top,1,1)}ctx.globalAlpha=1;
    // 门头的灯：平时红，敲一下跳一下，开的时候转绿
    {const [lx,ly]=S.A.doorLamp,X=S.sx(lx,1),Y=ly-S.top,go=this.st==='open'&&this.t>1.1||this.st==='in'||this.st==='shut'&&this.t<1.6,c=go?'#58c878':'#e8503c',k=go?.7:this.lamp;if(k>.05){ctx.fillStyle=c;ctx.fillRect(X-4,Y-2,8,5);ctx.fillStyle=go?'#c8f0d0':'#f0b0a0';ctx.fillRect(X-3,Y-2,4,1);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=k;ctx.drawImage(glow(40,go?'#2a9a4c':'#c22a1e',1.6,.6),X-40,Y-40);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}}}
  // —— 站在门跟前的老秦 ——
  man(ctx,on){const g=this.g,S=this.S,l=S.folk.L['q'+(S.wearing??1)];if(!g||!l)return;const x=S.mx(g.x,PG),y=YE-S.top;if(x<-30||x>S.V+30)return;const o=S.folk.ops[0],P=S.folk,fb=g.dir<0,bl=g.bl<0;if(on)P.shadow(ctx,R(x),y-1,13);if(g.w){P.doll(ctx,l,x,y,'w'+(F(g.f)&7),bl?'hsb':'hsn',{fb});return}
    const br=F(S.time*.6)%2,stop=this.st==='here'&&S.time%7<4.4||this.sh>0&&this.st==='here';P.doll(ctx,l,x,y,stop&&!o.talk?'s0':'f'+br,'hf'+(o.talk===1?['u','t','n'][F(S.time*5)%3]:bl?'b':'n'),{fb})}
  person(){const g=this.g,S=this.S,l=S.folk.L['q'+(S.wearing??1)];if(!g||!l)return null;const h=l.fr.hfn[5];return{x:S.mx(g.x,PG)+S.tf/(S.q||1),y:YE-h-S.top,w:12,h}}
}

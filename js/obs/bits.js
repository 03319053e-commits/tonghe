// 控制室里能点的零碎：观测簿的架子、地球仪、探空气球、经纬仪、吊灯……点了都有反应，谁在场谁接一句
import {M} from '../scene/materials.js';
import {LAMPS,LPAR,LY,PC} from '../scene/room.js';
import {mk,glow} from '../scene/fx.js';
import {geo} from '../data/geo.js';
import {BITSAY} from './lines.js';
const {sin,cos,abs,floor,round,max,min,PI,atan2,hypot,sqrt,asin}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v;
// [名字, 平面, x, y, 宽, 高]。平面 c 跟着仪器走，w 贴在后墙上
export const BIT={obs:['观测簿','c',91,346,42,86],globe:['地球仪','c',-1122,291,30,30],fan:['风扇','c',-171,323,18,20],cam:['看天的摄像机','c',-73,304,32,18],ball:['探空气球','c',-705,296,42,60],gas:['氦气瓶','c',-662,344,13,84],theo:['经纬仪','c',-632,354,30,74],plant:['盆栽','c',-1068,348,70,82],
 fire:['消火栓','w',-647,310,29,37],board:['布告栏','w',-886,206,56,66],horn:['扬声器','w',857,148,35,72],lamp:['吊灯','l',0,0,0,0]};
const SFX={globe:'ball',fire:'thunk',plant:'splash',ball:'pluck',gas:'puff',theo:'tok',fan:'spin',cam:'cam',horn:'static'};
const GX=-1107.5,GY=306,GR=12; // 地球仪的球心
export class Bits{
  constructor(S,H){this.S=S;this.H=H;this.ix={};this.t={};this.dark=0;this.lon=null;this.v=0}
  // 点在哪件上头（画面格）。P 是哪一层：摆在仪器跟前的先看，灯和墙上的让仪器先挡
  at(x,y,P){const S=this.S,V=S.V,q=P==='c'?x-V/2+S.cam:x-V/2+S.camW;if(P==='l'){for(const l of LAMPS)if(abs(x-S.sx(l,LPAR))<19&&y>LY-20&&y<LY+8){this.lx=l;return'lamp'}return null}for(const k in BIT){const [,p,a,b,w,h]=BIT[k];if(p!==P)continue;if(q>=a-2&&q<=a+w+2&&y>=b-2&&y<=b+h+1)return k}return null}
  rect(k){const S=this.S;if(k==='lamp')return[S.sx(this.lx??LAMPS[4],LPAR)-18,LY-18-S.top,36,20];const [,p,a,b,w,h]=BIT[k];return[S.sx(a,p==='c'?PC:1),b-S.top,w,h]}
  say(k){const A=BITSAY[k]?.filter(s=>this.H.here(s.slice(0,s.indexOf(':'))));if(!A?.length)return;const o=this.ix[k],B=A.length>1?A.filter(x=>x!==o):A;let s=B[Math.random()*B.length|0];this.ix[k]=s;if(k==='on'&&s.startsWith('qin')&&this.H.here('vera'))s='qin:还是开着。她要看字。';this.H.talk([s])}
  use(k){const H=this.H;this.t[k]=this.time||0;if(k==='obs'){H.book();return}if(k==='board'){H.sfx('page');H.open('home');return}
    if(k==='lamp'){this.dark=this.dark?0:1;H.lamp(!this.dark);setTimeout(()=>this.say(this.dark?'off':'on'),700);return}
    H.sfx(SFX[k]||'key');if(k==='globe')this.spin();if(k==='gas')setTimeout(()=>H.sfx('puff'),260);setTimeout(()=>this.say(k),k==='globe'?1500:420)}
  // 地球仪：转几圈，停在值守的地方。顺便算一算正对面是哪儿
  spin(){const p=this.H.place();if(!p)return;geo().then(G=>{this.mask=G.mask;this.lat=cl(p.lat,-62,62)*PI/180;this.to=p.lon*PI/180;this.lon??=0;this.v=1;this.from=this.lon;this.end=this.to+PI*2*(3+(this.lon>this.to?1:0));this.at0=this.time;this.gl=null}).catch(()=>{});
    const la=-p.lat,lo=((p.lon+360)%360)-180,f=(v,a,b)=>`${v>=0?a:b} ${abs(v).toFixed(1)}°`;setTimeout(()=>this.H.toast(`从${p.name}一直挖下去，出来的地方是${f(la,'北纬','南纬')}，${f(lo,'东经','西经')}`,5200),1200)}
  // —— 画 ——  先画架子，再画会动的几样。光跟着屋里走：灯一变，整张重画
  draw(ctx,t,dt){this.time=t;const S=this.S,V=S.V,top=S.top;if(this.ic!==S.ic||this.nk!==this.H.inked()){this.ic=S.ic;this.nk=this.H.inked();this.st=this.stand();this.gl=null}
    {const x=S.sx(BIT.obs[2],PC),y=BIT.obs[3]-top;if(x>-50&&x<V+4){ctx.save();ctx.globalAlpha=.13;ctx.translate(0,(432-top)*2);ctx.scale(1,-1);ctx.drawImage(this.st,x,y);ctx.restore();ctx.drawImage(this.st,x,y);
      const on=max(S.env.lampOn*S.lampI,(S.desk||0)*.95,this.dark?.9:0)*(S.power>.4?1:0);if(on>.05){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=on*(.45+.55*S.env.night);ctx.drawImage(glow(22,'#ffcf80',1.5,.36),x+33-22,y+7-16);ctx.drawImage(S.cone(17,24,6,'#ffc878',.30),x+33-17,y+7);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#ffe4a8';ctx.fillRect(x+30,y+6,7,1)}}}
    if(this.lon!=null&&this.mask){const x=S.sx(GX,PC),y=GY-top;if(x>-20&&x<V+20){if(this.v){const u=cl((t-this.at0)/3.2,0,1),e=1-(1-u)**3;this.lon=this.from+(this.end-this.from)*e;this.gl=null;if(u>=1){this.v=0;this.lon=this.to}}this.gl??=this.globe();ctx.drawImage(this.gl,round(x-GR-.5),round(y-GR))}}
    const age=k=>t-(this.t[k]??-99);
    if(age('fan')<4.2){const a=age('fan'),w=a<3?1:1-(a-3)/1.2,x=S.sx(-162,PC),y=332-top;if(x>-12&&x<V+12){const P=S.P;ctx.fillStyle=P(M.DARKM,8,8,8);S.pxDisc(ctx,x,y,7);ctx.fillStyle=P(M.WHITEP,12,8,9);const A=a*17-(a>3?(a-3)**2*7:0);for(let i=0;i<4;i++)for(let q=2;q<7;q++){const b=A+i*PI/2+q*.16;ctx.fillRect(round(x+cos(b)*q),round(y+sin(b)*q),1,1)}ctx.fillStyle=P(M.REDP,13,9,10);ctx.fillRect(x-1,y-1,3,3)}}
    if(age('cam')<.5){const x=S.sx(-71,PC),y=313-top;ctx.globalCompositeOperation='lighter';ctx.drawImage(glow(9,'#ff5038',1.5,.8*(1-age('cam')*2)),x-9,y-9);ctx.globalCompositeOperation='source-over'}
    if(age('plant')<1){const a=age('plant'),x=S.sx(-1034,PC),y=350-top;ctx.fillStyle='#a8c0c4';for(let i=0;i<9;i++){const u=a*1.6-i*.07;if(u<0||u>1)continue;ctx.fillRect(x-12+((i*37)%26),round(y+4+u*u*58),1,2)}}
    if(age('gas')<1.4){const a=age('gas'),x=S.sx(-655,PC),y=342-top;ctx.fillStyle='rgba(220,228,222,.5)';for(let i=0;i<14;i++){const u=a*1.1-i*.03;if(u<0||u>1)continue;ctx.globalAlpha=.6*(1-u);ctx.fillRect(round(x+4+u*(10+i)),round(y-u*(6+i%5)+sin(i*2+a*6)*2),2,1)}ctx.globalAlpha=1}
    if(age('ball')<1.6){const a=age('ball'),x=S.sx(-683,PC),y0=356-top,k=round(sin(a*26)*1.6*(1-a/1.6));if(k){ctx.fillStyle='#e8ece0';for(let i=0;i<16;i+=2)ctx.fillRect(x+round(k*sin(i/16*PI)),y0+i,1,1)}}}
  globe(){const [c,g]=mk(GR*2+1,GR*2+1),P=this.S.P,m=this.mask,la0=this.lat*.9,W=[],L=[];for(let s=0;s<15;s++){W.push(P(M.TEAL,s,5,6));L.push(P(M.CARD,s,5,6))}const so=sin(la0),co=cos(la0);
    for(let j=-GR;j<=GR;j++)for(let i=-GR;i<=GR;i++){const r=hypot(i,j);if(r>GR+.2)continue;const x=i/(GR+.4),y=-j/(GR+.4),z=sqrt(max(0,1-x*x-y*y)),Y=y*co+z*so,Z=z*co-y*so,la=asin(cl(Y,-1,1)),lo=this.lon+atan2(x,Z),q=((floor((lo/(2*PI)+.5)*480)%480)+480)%480,l=m[cl(floor((.5-la/PI)*240),0,239)*480+q],s=cl(round(8.4+(-x*.55+y*.6+z*.35-.35)*6.5),2,14);g.fillStyle=(l?L:W)[s];g.fillRect(i+GR,j+GR,1,1)}
    if(!this.v){g.fillStyle='#e04a36';const y=sin(this.lat-la0);g.fillRect(GR-1,GR-round(y*GR)-1,2,2)}return c}
  // 架子：斜面的写字台，摊开的簿子，一盏小铜灯。底下格子里收着写满的旧簿子
  stand(){const [c,g]=mk(42,86),P=this.S.P,f=(x,y,w,h,m,s,a=5,b=8)=>{g.fillStyle=P(m,s,a,b);g.fillRect(x,y,w,h)},W=M.WOODB,B=M.BRASS,K=M.BLACK;
    // 灯：细铜杆，绿搪瓷罩
    f(38,2,1,22,B,8);f(32,1,7,1,B,9);f(28,4,11,2,M.GREENP,9,6,7);f(30,2,7,2,M.GREENP,12,6,7);f(27,6,13,1,M.GREENP,6,6,7);f(37,22,3,2,B,6);
    // 斜面：远边窄、近边宽
    for(let j=0;j<18;j++){const k=round(3-j*.17),s=9+(j*5%3)*.5;f(k,14+j,42-k*2,1,W,s,6,10);f(k,14+j,1,1,W,12,6,10);f(41-k,14+j,1,1,W,5,5,8)}f(3,13,36,1,W,13,7,10);
    for(let i=0;i<9;i++)f(5+i*4+(i&1),17+(i*7)%13,3,1,W,7,6,9);f(0,32,42,3,W,11,5,8);f(0,32,42,1,W,14,6,9);f(0,35,42,1,W,3);for(const x of[2,39])f(x,33,1,1,B,13);
    // 簿子：两页米白的纸，横格，一道红线，中间凹下去
    for(let j=0;j<13;j++){const k=round(8-j*.18),y=16+j;f(k,y,20-k,1,M.PAPER,12.5-(j===0?2:0),6,11);f(21,y,20-k,1,M.PAPER,11.5-(j===0?2:0),6,10);f(19,y,1,1,M.PAPER,8);f(20,y,1,1,M.PAPER,5);f(21,y,1,1,M.PAPER,9);if(j%3===2){f(k+1,y,17-k,1,M.TEAL,11,6,11);f(23,y,17-k,1,M.TEAL,10,6,10)}}
    f(6,29,14,1,M.PAPER,7);f(21,29,14,1,M.PAPER,6);f(5,30,32,1,M.REDP,6);for(let j=0;j<12;j++)f(11-round(j*.1),17+j,1,1,M.REDP,10,6,10);
    // 抄过几样，就有几行字
    const n=this.nk;for(let i=0;i<min(n,6);i++){const y=17+(i%4)*3,x=i<4?13:24;for(const [a,w]of[[0,2],[3,1],[5,i<4?1:3]])f(x+a,y,w,1,M.NAVY,5,6,9)}
    f(20,30,1,8,M.REDP,9);f(20,38,2,2,M.REDP,11); // 书签带
    g.fillStyle=P(M.PAPER,6,5,7);for(const [x,y]of[[38,30],[39,32],[40,35],[40,38],[39,41]])g.fillRect(x,y,1,2);f(39,43,1,6,M.SIGNY,12);f(39,49,1,1,K,5);
    // 底下一格：三本旧簿子
    f(6,36,30,18,W,7);f(6,36,1,18,W,10);f(35,36,1,18,W,4);f(8,38,26,14,K,3);f(8,51,26,1,W,9);for(const [x,w,h,m,s]of[[10,3,11,M.REDP,7],[14,3,12,M.GREENP,8],[18,2,10,M.NAVY,7],[21,4,11,M.CARD,8]]){f(x,51-h,w,h,m,s);f(x,51-h,1,h,m,s+3);f(x,51-h+2,w,1,B,9)}f(26,46,7,5,M.PAPER,8);f(26,46,7,1,M.PAPER,11);
    f(6,54,30,2,W,10);f(6,56,30,1,W,3);
    // 柱脚
    f(17,57,8,20,W,7);f(17,57,2,20,W,10);f(24,57,1,20,W,3);f(16,66,10,2,B,8);f(16,66,10,1,B,11);f(12,76,18,3,W,9);f(12,76,18,1,W,12);f(7,79,28,4,W,7);f(7,79,28,1,W,11);f(7,83,28,2,K,4);return c}
}

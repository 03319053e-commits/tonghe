// 楼顶：老秦偶尔披着大衣上来，等一架直升机，见一个不报名字的人。飞机从远处来，落下，门开，说几句，又走
import {loadRoom} from './room.js';
import {need} from './doll.js';
import {glow} from '../scene/fx.js';
const F=Math.floor,R=Math.round,cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=u=>u*u*(3-2*u);
export const PAD=[2.6,17.2]; // 停机坪正中：左右、远近
// 一段段走：in 飞过来 down 落 shut 桨慢下来 out 来客下机 talk 说话 back 回去 up 起飞 gone
const T={in:15,down:9,shut:3,out:9,talk:1e9,back:9,wait:2.4,up:9,gone:13};
export class Heli{
  constructor(H){this.H=H;this.st='';this.t=0;this.rot=0;this.next=420+Math.random()*300;this.g=null;this.n=0}
  // 该不该来：隔好一阵一回；风太大、雾太浓就不飞
  tick(dt,watch){if(!this.st){this.next-=dt*(watch?2.6:1);return}this.step(dt)}
  due(){const w=this.H.wx?.();return this.next<=0&&!this.st&&(!w||w.wind<16&&w.vis>.8)}
  async load(){const [a,b]=await Promise.all([loadRoom('heli'),loadRoom('heliopen'),need('f-guest')]);this.im=[a,b]}
  // 老秦在楼顶站定了，飞机就来
  start(a){if(this.st)return;this.a=a;a.left=1e6;this.load().catch(()=>{});this.set('in');this.H.on?.('heli','in')}
  set(k){this.st=k;this.t=0}
  end(){if(this.a){this.a.left=4;this.a=null}this.st='';this.g=null;this.next=2400+Math.random()*1800}
  // 被叫走了（钟点到了、那头换了地方）：飞机照样飞走
  step(dt){this.t+=dt;const s=this.st,k=this.t/T[s];this.spin=s==='in'||s==='down'||s==='gone'||s==='up'?1:s==='shut'?lerp(1,.42,cl(k,0,1)):s==='wait'?lerp(.42,1,cl(k,0,1)):.42;this.rot+=dt*this.spin*19;
    if(s==='talk'){if(!this.said){this.said=1;if(!this.H.on('meet',this.n))this.hold=14;else this.hold=0}if(this.hold>0){this.hold-=dt;if(this.hold<=0){this.said=0;this.n++;this.set('back')}}else if(!this.H.busy()&&this.t>2){this.said=0;this.n++;this.set('back')}}
    if(this.g&&(s==='out'||s==='back')){const u=ease(cl(k,0,1)),v=s==='out'?u:1-u;this.g.x=lerp(PAD[0]-.55,-.72,v);this.g.z=lerp(PAD[1]-1.6,12.75,v);this.g.f+=dt*9;this.g.dir=s==='out'?-1:1;this.g.w=k<1}
    if(k<1)return;const N={in:'down',down:'shut',shut:'out',out:'talk',back:'wait',wait:'up',up:'gone'}[s];if(s==='shut')this.g={x:PAD[0],z:PAD[1]-1.6,f:0,dir:-1,w:1,s:0,bl:2};if(s==='back')this.g=null;if(s==='gone'){this.end();return}if(N){this.set(N);this.H.on?.('heli',N)}}
  // 飞机此刻在哪儿：离坪正中多少米、多高、画多大
  at(){const s=this.st,u=cl(this.t/T[s],0,1);if(s==='in'){const v=1-Math.pow(1-u,2.2);return{x:lerp(46,0,v),y:lerp(26,11,v),k:lerp(.10,.78,Math.pow(v,1.7)),tilt:(1-v)*2}}if(s==='down'){const v=ease(u);return{x:0,y:lerp(11,0,v),k:lerp(.78,1,v),tilt:0}}if(s==='up'){const v=u*u;return{x:lerp(0,-2,v),y:lerp(0,12,v),k:lerp(1,.82,v),tilt:0}}if(s==='gone'){const v=Math.pow(u,1.4);return{x:lerp(-2,-64,v),y:lerp(12,30,v),k:lerp(.82,.10,Math.sqrt(v)),tilt:-2*v}}return{x:0,y:0,k:1,tilt:0}}
  get lit(){return this.st?1:0}
  loud(){const s=this.st;if(!s)return 0;const p=this.at();return cl(s==='in'?p.k*1.1:s==='gone'?p.k*.9:this.spin,0,1)}
  // 画飞机。X,Y 是坪正中在画面上的位置
  draw(g,X,Y,E,night,t,hf){const im=this.im;if(!im||!this.st)return;const op=['out','talk','back'].includes(this.st)?1:0,r=im[op],p=this.at(),x=X+R(p.x*36*Math.max(.35,p.k)),y=Y-R(p.y*36*Math.max(.3,p.k));r.set(E,[1,op?1:.35,0,0],hf.sun,1.5);r.step(-999,999,-999,999,30);
    // 旋翼吹起来的雪和尘
    if(p.y<7&&this.spin>.5){const a=(1-p.y/7)*this.spin;g.fillStyle=E.fogc||'#8a948e';for(let i=0;i<46;i++){const u=((i*.618+t*(1.1+i%5*.2))%1),q=i*2.399,d=40+u*190;g.globalAlpha=a*(1-u)*.5;g.fillRect(R(X+Math.cos(q)*d),R(Y+4+Math.sin(q)*d*.24),2+(i%3),1)}g.globalAlpha=1}
    const k=p.k;g.save();g.translate(x,y);if(k<.995)g.scale(k,k);if(p.tilt)g.rotate(p.tilt*.05);g.drawImage(r.c,r.x0,r.y0);
    // 主桨：转得快就是一片，慢下来看得出两道
    const hy=-125,hx=7,L=232,f=this.spin;g.fillStyle='rgba(160,172,168,'+(.10+.16*f).toFixed(2)+')';if(f>.55){for(const w of[1,.72])g.fillRect(hx-L*w*.5*1.0,hy-1,L*w,1);g.fillStyle='rgba(20,26,26,.55)';const s=Math.cos(this.rot);g.fillRect(hx-Math.abs(s)*L/2,hy,Math.abs(s)*L,2)}else{g.fillStyle='#1b2222';for(const o of[0,1.5708]){const s=Math.cos(this.rot+o);g.fillRect(hx-Math.abs(s)*L/2,hy,Math.abs(s)*L,2)}}
    g.fillStyle='rgba(30,38,38,.6)';{const s=Math.abs(Math.sin(this.rot*2.1)),q=Math.abs(Math.cos(this.rot*2.1));g.fillRect(251,-121-R(s*15),2,R(s*30)+1);g.fillRect(252-R(q*15),-121,R(q*30)+1,2)}g.restore();
    // 灯：机腹红灯一闪一闪，机头一束白光
    g.globalCompositeOperation='lighter';const bl=(t*1.3)%1<.14,q=(dx,dy,r,c,a)=>{g.globalAlpha=a;const z=Math.max(3,R(r*Math.max(.5,k)));g.drawImage(glow(z,c,1.6,.7),R(x+dx*k)-z,R(y+dy*k)-z)};if(bl){q(7,-20,13,'#ff3a22',1);q(243,-137,10,'#ff3a22',.9)}q(-92,-26,17,'#fff0d0',.35+.5*night);if(op)q(-9,-56,30,'#e8f0dc',.35+.3*night);if(!op)for(const w of[-9,17,43])q(w,-69,8,'#ffe4b0',.35*night);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  // 别的窗子里也看得见：远远一个影子，一闪一闪
  far(g,V,top,t,c='#10181a'){if(!['in','down','up','gone'].includes(this.st))return;const s=this.st,u=cl(this.t/T[s],0,1);if(s==='down'||s==='up')return;const v=s==='in'?u:u,x=R(s==='in'?lerp(V+20,V*.42,v):lerp(V*.46,-24,v)),y=R(206-(s==='in'?0:v*40)-top+Math.sin(t*1.1)*1.5);g.fillStyle=c;g.fillRect(x-4,y,8,3);g.fillRect(x+4,y,7,1);g.fillRect(x+10,y-2,1,3);if(F(t*16)&1)g.fillRect(x-9,y-2,18,1);else g.fillRect(x-4,y-2,8,1);if((t*1.3)%1<.16){g.globalCompositeOperation='lighter';g.drawImage(glow(7,'#ff3a22',1.6,.8),x-7,y-6);g.globalCompositeOperation='source-over'}}
  // 老秦在楼顶上的样子
  an(a,t){const s=this.st,tk=a.talk;if(!s)return['b'+(F(t*.7)&1),'hb'];if(s==='in')return t%6<1.4?['fa','hdn']:['bb','hb'];if(s==='down'||s==='shut')return['t0','hsn'];if(s==='talk'){const u=this.t;return u<1.5?['sal','hsn',null,{over:1}]:u<3.2?['sh','hsn']:[a.talk===1&&F(a.s*.8)%4===1?'fg'+(F(a.s*4)&1):'t0',a.talk===1?'hs'+['n','t','u'][F(a.s*6.4)%3]:a.bl<0?'hsb':'hsn']}if(s==='gone'||s==='up')return s==='up'?['t0','hsn']:['bb','hb'];return['t0',a.bl<0?'hsb':'hsn']}
}

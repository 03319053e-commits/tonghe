// 屋里会动的东西：钟、灯、电视、滚筒、球台上的球、炉火、热气，楼顶的风向袋和气球。under 画在人后头，over 画在人前头
import {glow,mk} from '../scene/fx.js';
import {ROOMS} from './places.js';
import {PAD} from './roof.js';
const F=Math.floor,R=Math.round,cl=(v,a,b)=>v<a?a:v>b?b:v,{sin,cos,PI}=Math,TAU=PI*2;
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const BC=['#e8e4d0','#c8a03a','#2f4a7a','#a02c28','#5a3a6a','#c06a30','#2c6a48','#6a2424','#1c1e20','#c8a03a','#2f4a7a'];
// 米 → 画面。h 是起居层
const at=(h,x,y,z)=>{const r=h.room;return[h.X(r.sx(x,z)),h.Y(r.sy(y,z))]};
const G=(g,x,y,r,c,a,p=1.7,k=.6,ry=r)=>{if(a<.03)return;g.globalCompositeOperation='lighter';g.globalAlpha=cl(R(a*12)/12,0,1);g.drawImage(glow(r,c,p,k,ry),R(x)-r,R(y)-ry);g.globalAlpha=1;g.globalCompositeOperation='source-over'};
const px=(g,c,x,y,w=1,hh=1)=>{g.fillStyle=c;g.fillRect(R(x),R(y),w,hh)};
const ln=(g,c,x0,y0,x1,y1)=>{const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(R(x0+(x1-x0)*i/n),R(y0+(y1-y0)*i/n),1,1)};
// 一条垂下来的线
const qd=(g,c,x0,y0,cx,cy,x1,y1)=>{const n=Math.ceil(Math.hypot(cx-x0,cy-y0)+Math.hypot(x1-cx,y1-cy));for(let i=0;i<=n;i++){const u=i/n,v=1-u;px(g,c,v*v*x0+2*u*v*cx+u*u*x1,v*v*y0+2*u*v*cy+u*u*y1)}};
// 探空气球：没松手的时候绳子攥在右手里；松了手越飞越高，顺着风走
const BL={};
const ball=(q,n)=>BL[q+'|'+n]??=(()=>{const [c,g]=mk(q*2+3,q*2+6),P=['#5d5b50','#8a8673','#b2ac95','#d2ccb4','#ece6cf'].map(v=>{const [a,b,d]=rgb(v),k=1-n*.17;return`rgb(${R(a*k)},${R(b*k)},${R(d*k+n*4)})`});for(let y=-q;y<=q+3;y++)for(let x=-q;x<=q;x++){const w=y>0?1-y/q*.16:1,e=x/w;if(e*e+y*y>q*q+q*.4){if(!(y>q-1&&Math.abs(x)<=1))continue}const v=2.5-(x*.62+y*.86)/q*1.7+(((x+q)&1)*2+((y+q)&1)*3-2.5)*.12;px(g,P[cl(R(v),0,4)],x+q+1,y+q+1)}px(g,n>2?P[4]:'#fffbe8',q+1-R(q*.42),q+1-R(q*.52),R(q*.22)+1,2);return c})();
const bal=(h,g,a,t)=>{const u=a.t,W=h.S.wx.wind||0,k=u<14?.46+.54*cl(u/11,0,1):1,s=a.dir<0?-1:1,rise=u<14?0:Math.pow(u-14,1.35)*7,q=R(18*k),x0=a._[0]+s*22,y0=a._[1]-67,x=R(x0+(u<14?sin(t*.9)*2:sin(t*.9)*3+(u-14)*W*.9)),y=R(y0-13-q-rise);if(u<14)qd(g,'#3e3b31',x,y+q+2,x0+s*3,y0-8,x0,y0);else{ln(g,'#3e3b31',x,y+q+2,x,y+q+26);px(g,'#d6d0b8',x-3,y+q+26,6,5);px(g,'#7e7a68',x-3,y+q+30,6,1);px(g,'#33404e',x-1,y+q+28,2,1)}g.drawImage(ball(q,R(h.S.env.night*4)),x-q-1,y-q-1)};
// 一团团升起来的热气
const steam=(h,g,id,x,y,{n=5,up=26,w=5,a=.34,sp=.5,c='226,232,226',s0=1,s1=5}={})=>{const t=h.t;for(let i=0;i<n;i++){const u=((t*sp/ (up/26)+i/n)%1),k=a*(1-u)*Math.min(1,u*5);if(k<.03)continue;const r=R(s0+(s1-s0)*u);g.fillStyle=`rgba(${c},${(R(k*16)/16).toFixed(3)})`;const X=x+sin(u*5+i*2.4+t*.3)*w*u,Y=y-u*up;for(let j=-r;j<=r;j++){const q=R(Math.sqrt(r*r+.6-j*j));g.fillRect(R(X-q),R(Y+j),q*2+1,1)}}};
// 太阳从窗子里斜着进来：窗框四角顺着光落到地上，连成一片
function shafts(h,g){const r=h.room,k=h.sun||0;if(k<.06||!r.W.length)return;const S=h.S,D={lounge:[-.42,.40,.8],pool:[-.30,.42,.8],laundry:[.34,.42,.8],wash:[-.40,.36,.8],qin:[-.36,.42,.8],vera:[.36,.40,.8],ls:[-.34,.42,.8],le:[.32,.42,.8],hall:[-.34,.42,.8]}[h.id];if(!D)return;S.beam(g,q=>{for(const [cx,cy,cz,a,b]of r.W){const P=[],add=(x,y,z)=>{P.push([r.sx(x,z),r.sy(y,z)])};for(const sx of[-1,1])for(const sy of[-1,1]){const x=cx+sx*a,y=cy+sy*b,m=Math.min(y/D[1],h.id==='hall'?5:7);add(x,y,cz);add(x-D[0]*m,y-D[1]*m,cz-D[2]*m)}
      P.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];for(const p of P){while(lo.length>1&&cr(lo.at(-2),lo.at(-1),p)<=0)lo.pop();lo.push(p)}for(const p of[...P].reverse()){while(up.length>1&&cr(up.at(-2),up.at(-1),p)<=0)up.pop();up.push(p)}const H=[...lo.slice(0,-1),...up.slice(0,-1)];const w=S.env.elev<9;for(const f of[1,.6]){q.fillStyle=`rgba(${w?'232,176,112':'206,214,186'},${(k*(.050+.012*sin(h.t*.35+cx))*f).toFixed(3)})`;q.beginPath();H.forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](h.X(x),h.Y(y)));q.fill()}}})}
// 玻璃上的雨、角落里的霜
function panes(h,g,dt){const r=h.room,S=h.S,wx=S.wx;if(!r.W.length||h.id==='roof')return;const cold=cl((1-(S.S?.T??5))/13,0,1),rain=wx.kind!=='snow'&&wx.n>120;r.W.forEach(([cx,cy,cz,a,b],n)=>{const [x0,y0]=at(h,cx-a,cy+b,cz),[x1,y1]=at(h,cx+a,cy-b,cz);if(x1<0||x0>S.V)return;if(cold>.1&&S.frost){g.globalAlpha=cold*.55;const w=Math.min(74,(x1-x0)>>1),k=Math.min(64,y1-y0);g.drawImage(S.frost[0],0,64-k,w,k,x0,y1-k,w,k);g.drawImage(S.frost[1],74-w,64-k,w,k,x1-w,y1-k,w,k);g.globalAlpha=1}
    if(rain){const D=(r.dr??={})[n]??=Array.from({length:R((x1-x0)*(y1-y0)/220)},()=>({x:Math.random(),y:Math.random(),v:0,w:Math.random()*8}));g.fillStyle='rgba(196,210,206,.42)';for(const d of D){d.w-=dt;if(d.w<0&&!d.v)d.v=.12+Math.random()*.25;d.y+=d.v*dt;if(d.v&&Math.random()<dt*1.5){d.v=0;d.w=Math.random()*3}if(d.y>1){d.y=0;d.x=Math.random();d.v=0;d.w=Math.random()*9}g.fillRect(R(x0+d.x*(x1-x0)),R(y0+d.y*(y1-y0)),1,d.v?3:2)}}})}
// 墙上的钟，走的是所在地的钟点；老秦屋里有两只停着的，还没修好
function clocks(h,g){for(const [x,y,z,r,st]of ROOMS[h.id]?.clock||[]){const [X,Y]=at(h,x,y,z),k=r*(h.room.push?47:620/z),H=st??h.life.h;const a=H/12*TAU,b=H%1*TAU;ln(g,'#15191a',X,Y,X+sin(b)*k*.78,Y-cos(b)*k*.78);ln(g,'#15191a',X,Y,X+sin(a)*k*.5,Y-cos(a)*k*.5);px(g,'#7c2628',X,Y)}}
// 日光灯管自己就亮着一条，不用再加一团光
const TUBE={lounge:1,laundry:0,wash:0};
function lamps(h,g){const r=h.room,on=h.lon,n=h.S.env.night,k0=.55+.45*n;r.L.forEach(([x,y,z,q,I,w],i)=>{const v=on[q]*k0*Math.min(1,I*.9);if(v<.06||h.id==='roof'||TUBE[h.id]===q)return;const [X,Y]=at(h,x,y,z),c='#'+r.lc[q].map(t=>R(t*255).toString(16).padStart(2,'0')).join(''),m=r.push?47:620/z;G(g,X,Y,R(cl(w*m*.62,14,84)),c,.30*v,1.9);G(g,X,Y,R(cl(m*.24,7,15)),c,.42*v,1.4)})}
const flick=(t,k=1)=>.82+.10*sin(t*9*k)+.08*sin(t*5.3*k+1)+.05*sin(t*23*k);
const near=(h,k)=>h.life.L.some(a=>a.st==='do'&&a.act?.id===k&&a.room===h.id);
const ROOM={
 lounge:{
  u(h,g,dt,t){const k=h.lon;if(near(h,'cook')||near(h,'noodle')){const [x,y]=at(h,-4.65,.98,13.34);steam(h,g,'c',x,y,{n:7,up:44,w:9,s1:6,a:.42});const [fx,fy]=at(h,-4.5,.70,13.2);G(g,fx,fy,9,'#6ab0ff',.5+.2*sin(t*17),1.5)}else if(k[1]>.3){const [x,y]=at(h,-4.12,.92,13.4);steam(h,g,'k',x,y,{n:3,up:16,w:3,s1:3,a:.22})}
   // 开饭的时候桌上摆着碗
   for(const a of h.life.L)if(a.room==='lounge'&&a.st==='do'&&a.act?.id==='eat'&&a.sp[0]==='t'){const [x,y]=at(h,a.x+.2,.60,12.55);px(g,'#cfcab4',x,y-2,6,2);px(g,'#7a7668',x+1,y,4,1);S0(h,g,x+3,y-3)}},
  o(h,g,dt,t){if(h.lon[3]>.5){h.ft=(h.ft||0)-dt;if(h.ft<0){h.ft=.09+Math.random()*.34;h.fl=.45+Math.random()*.9}const [x,y]=at(h,5.35,.62,10.1),c=h.fl;G(g,x,y-14,64,'#8fb8dc',.30*c,1.7);const [sx,sy]=at(h,5.2,.9,12.6);G(g,sx,sy,72,'#7fa8cc',.20*c,1.8,.5,40)}else h.fl=0}},
 pool:{
  u(h,g,dt,t){const P=h.life.pool,on=h.lon;for(const b of P.B){if(b.out)continue;const [x,y]=at(h,.30+b.x,.625,12.95+b.z);px(g,'rgba(6,20,12,.5)',x-1,y,4,1);px(g,BC[b.c]||'#c06a30',x-1,y-2,3,2);px(g,'#f4f0dc',x-1,y-2,1,1)}
   // 靶上插着的几支镖
   for(let i=0;i<3;i++){const [x,y]=at(h,6.5,1.48+[.05,-.08,.11][i],12.35+[.06,-.05,-.10][i]);px(g,'#a83a34',x-3,y,2,1);px(g,'#c8c4b0',x-1,y,2,1)}
   if(near(h,'pin')){const [x,y]=at(h,4.86,1.27,13.6),q=F(t*7)%5;if(q!==this.q){this.q=q;this.c=['#8fe0c8','#ffd070','#ff7a58','#a8c8ff','#e8f0dc'][Math.random()*5|0]}G(g,x,y,26,this.c||'#8fe0c8',.34+.3*sin(t*13),1.6)}},
  o(h,g,dt,t){const S=h.S,k=h.lon[0];
   // 三盏罩灯底下的光锥，烟和灰在里头浮着
   if(k>.2)for(let i=-1;i<=1;i++){const [x,y]=at(h,.30+i*.86,2.10,12.95);g.globalCompositeOperation='lighter';g.globalAlpha=.36*k;g.drawImage(S.cone(38,76,11,'#ffd08a',.20),x-38,y);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
   if(k>.3)for(let i=0;i<4;i++){const u=((t*.03+i*.27)%1),[x,y]=at(h,-.9+i*.8+sin(t*.2+i)*.3,1.0+u*1.0,12.6);g.fillStyle=`rgba(220,214,190,${(.10*sin(u*PI)).toFixed(3)})`;for(let j=0;j<3;j++)g.fillRect(x-12+j*5+R(sin(t*.7+j+i)*4),y+j*2,16,1)}
   const [nx,ny]=at(h,-4.45,3.52,14.6),fl=(t%11<.12||t%11>.2&&t%11<.26)?.3:1;G(g,nx,ny,58,'#e8382c',.40*h.lon[3]*fl,1.8,.6,26);
   // 掷出去的那支镖，从手里飞到靶上
   const a=h.life.L.find(a=>a.room==='pool'&&a.st==='do'&&a.act?.id==='dart'&&a._);if(a){const u=(a.t%4.4-2.6)/.32,s=a.dir<0?-1:1;if(u>0&&u<1){const [bx,by]=at(h,6.46,1.5,12.35),x0=a._[0]+s*31,y0=a._[1]-50,x=x0+(bx-x0)*u,y=y0+(by-y0)*u-sin(u*PI)*5;px(g,'#a83a34',x-(s>0?5:-2),y-1,3,3);px(g,'#c8c4b0',x-(s>0?2:3),y,5,1)}}}},
 wash:{
  u(h,g,dt,t){const L=h.life,oc=s=>L.L.some(a=>a.room==='wash'&&a.st==='do'&&a.sp===s);for(const [s]of[['wc0'],['wc1']]){const [X,Y]=at(h,s==='wc0'?-5.97:-5.53,1.16,12.39),v=oc(s);px(g,'#0c1110',X-3,Y-2,7,5);px(g,v?'#d8402f':'#58c078',X-2,Y-1,5,3);G(g,X,Y,6,v?'#ff5038':'#58d080',.6,1.5)}
   // 水龙头：洗脸、冲剃刀的时候开着
   for(const a of L.L)if(a.room==='wash'&&a.st==='do'&&(a.act?.id==='brush'?a.t%30>19&&a.t%30<24.4:a.act?.id==='shave'&&a.t%7<1.5)&&/^k/.test(a.sp)){const c=-3.55+1.2*+a.sp[1],[x,y0]=at(h,c,1.02,13.5),[,y1]=at(h,c,.86,13.46);for(let y=y0;y<y1;y++)px(g,(R(y+t*26)%4)?'rgba(196,220,222,.72)':'rgba(240,248,246,.9)',x-1,y,2,1)}},
  o(h,g,dt,t){const L=h.life,sh=L.L.find(a=>a.room==='wash'&&a.st==='do'&&a.act?.id==='shower'),sa=L.L.find(a=>a.room==='wash'&&a.st==='do'&&a.act?.id==='sauna');
   if(sh){const [x,y]=at(h,2.36,1.9,12.7);steam(h,g,'s',x,y,{n:12,up:70,w:26,s0:3,s1:12,a:.34,sp:.24});steam(h,g,'s2',x+10,y+4,{n:8,up:50,w:20,s0:2,s1:9,a:.26,sp:.2});const [fx,fy]=at(h,2.36,.03,12.5);px(g,'rgba(170,200,196,.35)',fx-18,fy,38,1);px(g,'rgba(170,200,196,.25)',fx-10,fy+2,30,1);h.em.push(['note',x+(F(t/7)&1?-20:24),y-6,t%7-.8])}
   if(sa){const [x,y]=at(h,5.5,1.62,13.0),f=flick(t);G(g,x,y,30,'#ff9c50',.42*f,1.6);const [a,b]=at(h,5.5,2.12,13.0);steam(h,g,'q',a,b,{n:9,up:46,w:18,s0:2,s1:9,a:.28,sp:.2})}}},
 laundry:{
  u(h,g,dt,t){const w=h.life.wash.t>0;for(let i=0;i<3;i++){const [X,Y]=at(h,-4.55+.74*i,.336,13.29),r=7,run=w&&i<2,a=run?t*(i?5.2:3.1)*(sin(t*.35+i)>-.2?1:-1):i*1.3;for(const [q,c]of i<2?[[0,'#7c2628'],[2.1,'#bfb9a3'],[4.2,'#3a5b57']]:[[1,'#33404e'],[3.2,'#8a8060']]){const x=X+cos(a+q)*3.4,y=Y+sin(a+q)*3.4+1;px(g,c,x-2,y-1,4,3)}if(run){px(g,'rgba(214,226,224,.35)',X-5,Y+3,10,2);px(g,F(t*2)&1?'#74c08a':'#2f5c45',X+4,Y-20,1,1)}px(g,'rgba(210,224,220,.30)',X-4,Y-5,3,1)}},
  o(h,g,dt,t){const [x,y]=at(h,4.73,1.03,12.62),f=flick(t);G(g,x,y,24,'#ff8a3c',.5*f,1.6);const [a,b]=at(h,4.75,3.1,13.2);steam(h,g,'b',a,b,{n:4,up:30,w:8,a:.16});for(const A of h.life.L)if(A.room==='laundry'&&A.st==='do'&&A.act?.id==='iron'&&A.t%4.6<1){const [X,Y]=at(h,A.x+.22,.70,12.4);steam(h,g,'i',X,Y,{n:6,up:24,w:10,s1:5,a:.5,sp:1.1})}}},
 qin:{u(h,g,dt,t){const [x,y]=at(h,3.53,1.16,13.5);if(h.lon[2]>.3||h.S.env.night<.4)steam(h,g,'t',x,y,{n:3,up:18,w:3,s1:3,a:.22});const [a,b]=at(h,4.62,2.08,13.86);px(g,'#c49c56',a-1+R(sin(t*3.14)*3),b,3,3)},
  o(h,g,dt,t){}},
 vera:{u(h,g,dt,t){const rec=h.life.L.some(a=>a.room==='vera'&&a.act?.rec&&a.st==='do');if(rec){const [x,y]=at(h,-1.95,.82,13.5);px(g,'rgba(232,210,160,.6)',x+cos(t*4.6)*7,y+sin(t*4.6)*1.6,1,1);px(g,'rgba(232,210,160,.6)',x-cos(t*4.6)*7,y-sin(t*4.6)*1.6,1,1);const [a,b]=at(h,-1.9,1.35,13.1);h.em.push(['note',a+14,b-6,t%6-.5])}},o(){}},
 ls:{u(h,g,dt,t){if(h.lon[1]>.3)for(let i=0;i<19;i++){const x=-5.32+i*.19,v=(x+5.4)/1.15,y=3.62-.24*(1-Math.pow(2*((v%1+1)%1)-1,2))-.04,[X,Y]=at(h,x,y,13.92),k=.6+.4*sin(t*1.7+i*2.1);G(g,X,Y,6,i%3?'#ffd890':'#ff9a70',.5*k,1.5)}},o(){}},
 le:{u(h,g,dt,t){const [x,y]=at(h,-.92,.60,13.0),f=flick(t);G(g,x,y,34,'#ff8a3c',.44*f,1.7);const [a,b]=at(h,-1.18,1.22,13.2);steam(h,g,'k',a,b,{n:4,up:22,w:5,s1:4,a:.30});if(near(h,'bench')){const [q,p]=at(h,3.5,.78,13.2);g.fillStyle='#a8f0b8';for(let i=-4;i<5;i++)g.fillRect(R(q+i),R(p+sin(i*.9+t*6)*2.4),1,1);G(g,q,p,9,'#74e090',.4)}},
  o(h,g,dt,t){for(const A of h.life.L)if(A.room==='le'&&A.st==='do'&&A.act?.id==='bench'&&A.t%6<.3){const [x,y]=at(h,2.6,.72,13.1);G(g,x,y,12,'#cfe4ff',.9*Math.random(),1.3);for(let i=0;i<4;i++)px(g,'#fff0c0',x-6+Math.random()*12,y-Math.random()*8)}}},
 hall:{u(h,g,dt,t){const [x,y]=at(h,4.75,1.87,13.3);G(g,x,y,13,'#7fe0a0',.4,1.5);
   // 有人在打电话：挂钩上的听筒拿走了
   if(near(h,'phone')){const r=h.room,[a,b]=at(h,14.18,1.90,13.24);const X=R(a)-3,Y=R(b),w=5,q=16;g.drawImage(r.c,R(r.sx(14.18,13.24))-3-r.x0-8,R(r.sy(1.90,13.24))-r.y0,w,q,X,Y,w,q);px(g,'rgba(18,20,16,.34)',X,Y,w,q)}},
  o(h,g){const a=h.life.L.find(a=>a.room==='hall'&&a.st==='do'&&a.act?.id==='phone'&&a._);if(!a)return;
   // 听筒上的卷线，从话机底下垂过来
   const [bx,by]=at(h,14.30,1.52,13.2),s=a.dir<0?1:-1,ex=a._[0]+s*3,ey=a._[1]-45,cx=bx+(ex-bx)*.3,cy=Math.max(by,ey)+30;for(let i=0;i<=92;i++){const u=i/92,v=1-u,x=v*v*bx+2*u*v*cx+u*u*ex,y=v*v*by+2*u*v*cy+u*u*ey;px(g,'#0e1316',x,y,i%6<3?2:1,1);if(i%6===1)px(g,'#5d6a70',x,y)}}},
 roof:{
  u(h,g,dt,t){const S=h.S,r=h.room,H=h.heli,wind=S.wx.wind||0;
   // 坪边的灯
   const n=S.env.night,lit=H.st?1:n*.6;if(lit>.05)for(let k=0;k<20;k++){const a=k*TAU/20,z=PAD[1]+sin(a)*5.92,x=PAD[0]+cos(a)*5.92,[X,Y]=at(h,x,.13,z),run=H.st&&(F(t*8)%20===k||F(t*8+10)%20===k);G(g,X,Y,run?13:8,k&1?'#ffcf80':'#9fd0ff',lit*(run?1:.55),1.5)}
   // 风向袋：风越大张得越平
   {const [X,Y]=at(h,11.4,5.05,19.5),w=cl(Math.abs(wind)/13,0,1),d=wind<0?-1:1;let x=X,y=Y;for(let i=0;i<9;i++){const a=(1-w)*1.25+sin(t*(3+w*5)-i*.8)*.16*(.4+w),nx=x+d*cos(a)*3,ny=y+sin(a)*3,q=4-(i>>1)*.6;g.fillStyle=i%3===1?'#b8b4a0':'#8a2a24';g.fillRect(R(Math.min(x,nx)),R(ny-q),4,R(q*2));x=nx;y=ny}}
   if((t*.55)%2.2<.5){const [X,Y]=at(h,11.4,5.26,19.5);G(g,X,Y,10,'#ff3a22',.8);const [a,b]=at(h,-8.2,6.75,15.3);G(g,a,b,11,'#ff3a22',.8)}
   // 气球在手里胀着，浮在他头顶后头；放走以后他背过身去看，球也在他那一头
   for(const a of h.life.L)if(a.room==='roof'&&a.st==='do'&&a.act?.id==='balloon'&&a._&&(a.t<14||a.t>=15.6))bal(h,g,a,t);
   const [px0,py0]=[h.X(r.sx(PAD[0],PAD[1])),h.Y(r.sy(.1,PAD[1]))];if(H.st)H.draw(g,px0,py0,S.env,n,t,{sun:h.sun||0});
   const [hx,hy]=at(h,-6.45,2.28,13.4);G(g,hx,hy,20,'#eef0d0',.3+.35*n,1.6);
   if(H.lon2);},
  o(h,g,dt,t){const S=h.S,H=h.heli;if(H.st&&!['in','gone'].includes(H.st)){const [x,y]=at(h,7.55,2.95,12.9);G(g,x,y,22,'#e8f0ff',.7,1.5)}
   // 松了手的气球往上去，底下拖着探空仪
   for(const a of h.life.L)if(a.room==='roof'&&a.st==='do'&&a.act?.id==='balloon'&&a._&&a.t>=14&&a.t<15.6)bal(h,g,a,t);
   // 小陆的相机支在三脚架上
   for(const a of h.life.L)if(a.room==='roof'&&a.st==='do'&&a.act?.id==='stars'){const [x,y]=at(h,a.x+.55,0,a.z);ln(g,'#2a3030',x,y-34,x-8,y);ln(g,'#2a3030',x,y-34,x+8,y);ln(g,'#2a3030',x,y-34,x+1,y);px(g,'#15191a',x-5,y-42,11,8);px(g,'#4a5250',x-3,y-45,6,3);px(g,'#a83a34',x+4,y-40,1,1);
    // 快门线捏在手里
    if(a._)qd(g,'#0f1416',x-5,y-36,x-12,y-13,a._[0]+17,a._[1]-22)}}}
};
const S0=(h,g,x,y)=>{const t=h.t;for(let i=0;i<3;i++){const p=(t*.55+i/3)%1;g.fillStyle=`rgba(240,242,236,${(.4*(1-p)*Math.min(1,p*5)).toFixed(2)})`;g.fillRect(x+R(sin(p*5+i*2.1)*1.6)+i-1,y-R(p*11),1,p<.5?2:1)}};
// —— 能点的东西 —— [左右, 高, 远近, 半宽, 半高（格）, 名字]
const HOT={lounge:[[5.35,.55,9.9,26,24,'tv'],[-4.5,.95,13.3,16,16,'stove'],[-7.35,.8,13.2,16,34,'fridge'],[-.65,2.45,12.42,17,12,'l0'],[1.35,2.45,12.42,17,12,'l0'],[6.92,1.6,12.95,11,14,'l2'],[-5.1,3.35,12.75,54,8,'l1']],
 pool:[[.3,2.25,12.95,62,12,'l0'],[4.95,1.1,13.6,17,30,'pin'],[-4.45,3.52,14.6,26,10,'l3'],[-4.45,2.7,14.4,54,6,'l1'],[6.5,1.48,12.35,10,14,'dart']],
 wash:[[-4.4,1.86,13.62,110,7,'l0'],[5.5,1.3,12.95,24,44,'sauna'],[2.36,1.2,12.6,26,48,'shower']],
 laundry:[[-3.81,.45,13.3,52,20,'washer'],[4.75,1.4,12.9,28,60,'boiler'],[-2.9,3.7,12.3,42,8,'l0'],[2.3,3.7,12.3,42,8,'l0']],
 qin:[[-.1,.95,12.35,12,14,'l0'],[-4.62,.95,13.45,11,14,'l1'],[-.95,4,11.6,18,12,'l2'],[2.9,1.0,13.4,16,14,'radio']],
 vera:[[-4.07,.95,13.5,10,12,'l0'],[1.22,1.6,13,11,14,'l1'],[4.82,2.05,13.5,9,10,'l2'],[-1.6,4,12.1,20,14,'l3'],[-1.95,1.0,13.3,18,22,'gram']],
 ls:[[.95,.9,13.4,12,14,'l0'],[-3.6,3.4,13.9,84,12,'l1'],[4.94,.95,13.5,11,13,'l2'],[0,3.98,11.9,19,13,'l3'],[1.28,1.0,12.5,18,34,'scope']],
 le:[[1.95,.9,13.4,14,14,'l0'],[.9,3.92,11.8,18,13,'l2'],[-.92,.75,13.2,17,30,'fire']],hall:[],roof:[]};
export const props={
 under(h,g,dt,t){panes(h,g,dt);clocks(h,g);ROOM[h.id]?.u(h,g,dt,t)},
 over(h,g,dt,t){shafts(h,g);lamps(h,g);ROOM[h.id]?.o(h,g,dt,t);
  // 灯下和光里浮着的灰
  if(h.id!=='roof'){const S=h.S,k=.22+.4*(h.sun||0);g.fillStyle='#e8dcb8';for(let i=0;i<26;i++){const a=(i*.618)%1,x=((a*S.V+t*(1.4+i%3)+i*37)%(S.V+20))-10,y=((i*71.7+t*-(1+i%4*.5))%260+260)%260+200-S.top,v=k*Math.max(0,sin(t*(.5+a)+i*2));if(v<.06)continue;g.globalAlpha=R(v*8)/8;g.fillRect(R(x),R(y),1,1)}g.globalAlpha=1}},
 hit(h,x,y){const r=h.room;if(h.id==='hall'){for(const k in ROOMS){const q=ROOMS[k];if(q.hall==null||k==='hall')continue;const w=k==='lounge'?48:k==='ctrl'?46:30;if(Math.abs(x-q.hall*r.push)<w&&y>r.sy(k==='ctrl'?2.4:2.7,13.4)&&y<r.sy(0,13.2)+4)return'r:'+k}return null}
  if(h.id==='roof'){const X=r.sx(-6.45,13.6);return Math.abs(x-X)<26&&y>r.sy(2.3,13.6)&&y<r.sy(0,13.4)+4?'r:hall':null}
  if(r.db&&x>r.db[0]-8&&x<r.db[0]+r.db[2]+8&&y>r.db[1]-6&&y<r.db[1]+r.db[3]+4)return'r:hall';
  for(const [X,Y,Z,w,k,n]of HOT[h.id]||[])if(Math.abs(x-r.sx(X,Z))<w+4&&Math.abs(y-r.sy(Y,Z))<k+4)return'o:'+n;return null},
 use(h,k){const n=k.slice(2),s=(n,v)=>h.H.sfx(n,v);if(/^l\d$/.test(n)){const g=+n[1],o=h.sw[h.id]??={},v=h.lon[g]>.5?0:1;o[g]=v;s('btn');clearTimeout(o.t);setTimeout(()=>{delete o[g]},9e4);h.ev2?.('lamp',v);return}if(n==='tv'){const o=h.sw[h.id]??={},v=h.lon[3]>.5?0:1;o[3]=v;s('btn');setTimeout(()=>{delete o[3]},9e4);h.ev2?.('tv',v);return}s(n==='washer'?'clunk':n==='gram'||n==='radio'?'static':n==='fire'||n==='boiler'?'coal':n==='sauna'||n==='shower'?'knock':'tap');h.ev2?.(n)}
};

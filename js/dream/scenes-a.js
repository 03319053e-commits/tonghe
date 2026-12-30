// 十六个梦（上）：每个梦的名字、频率、站位、光，和会动的东西
// at：人站在哪儿 [x, 朝向, 往下挪几格]；light：lo 脚下的光 hi 头上的光 rim 轮廓光 side 从哪边来（1 右 -1 左）
import {cl,lerp,TAU,HZ,FOOT} from './stage.js';
const {sin,cos,abs,floor,round,max,min,sqrt,PI}=Math;
const warm=(r,g,b)=>r>225&&g>190&&b>110&&r>b+18;
export const A=[
{id:'expo',no:1,kc:571,name:'世博会',cap:'一八九几年的夜里，所有的灯第一次一齐亮',bits:['wheel','wstand'],bg:'#0a1218',air:{wind:2},
 at:{qin:[-196,1],vera:[-128,1],lin:[-34,1],lu:[36,-1],shen:[150,-1],eino:[232,-1],cat:[86,-1,2]},light:{lo:'#4a5a62',hi:'#b0a488',rim:'#ffdc9a',rk:.42},
 init(D){D.m.fw=[];D.m.nf=2.5;D.m.b1=D.bright('palace',warm,120);D.m.b0=D.bright('far',(r,g,b)=>r>205&&g>184&&r>b+44,60);D.m.ppl=Array.from({length:44},(_,i)=>({x:(D.R()-.5)*620,y:293+D.R()*7,k:[0,1,2,0][D.R()*4|0],v:(D.R()<.5?-1:1)*(3+D.R()*4),s:1,f:D.R()*6,p:.24,c:[['#20272c','#8c8672','#b89a7c'],['#3a2a2c','#b0a890','#c0a080'],['#1c2a2c','#7a3034','#b89a7c'],['#2c2a22','#8a9a8c','#c0a080']][i&3]}))},
 fire(D){const M=D.m,g=D.g;M.nf-=D.dt;if(M.nf<0){M.nf=2.6+D.R()*4.6;const c=[['#ffd890','#c8803a'],['#e8a080','#8c3434'],['#b8dcc0','#4a7a6a'],['#f0e8d0','#8a8a78']][D.R()*4|0],n=26+(D.R()*22|0);M.fw.push({x:-250+D.R()*500,y:150+D.R()*70,t:-1.1,c,n,r:20+D.R()*22,s:D.R()*6})}
  for(const f of M.fw){f.t+=D.dt;if(f.t<0){const u=1+f.t/1.1;D.dot('#ffe8b8',f.x,lerp(292,f.y,1-(1-u)*(1-u)),.05,1,2);continue}const u=f.t/2.6;if(u<.12)D.glow(f.x,f.y,.05,round(26+f.r),f.c[0],.5*(1-u/.12));const e=1-Math.pow(1-min(1,u*1.3),3);for(let i=0;i<f.n;i++){const a=i/f.n*TAU+f.s,k=.45+.55*((i*37)%11)/10,x=f.x+cos(a)*f.r*e*k,y=f.y+sin(a)*f.r*e*k*.92+u*u*20;if(u>.55&&((i+floor(D.t*14))&1))continue;D.dot(u<.35?'#fff4d8':u<.7?f.c[0]:f.c[1],x,y,.05);if(u<.5){g.globalAlpha=.5;D.dot(f.c[1],lerp(f.x,x,.86),lerp(f.y,y,.86),.05);g.globalAlpha=1}}}M.fw=M.fw.filter(f=>f.t<2.6)},
 draw(D){const M=D.m,t=D.t;D.lay('sky');for(const [x,a,b,s]of[[-190,-.3,.42,.13],[205,.25,.46,.11],[60,.0,.5,.08]])D.beam(x,276,.07,a+sin(t*s*2+x)*b,.05,300,'#a8bcae',.10);this.fire(D);D.lay('far');
  D.spr('wstand',0,262,222,.10);D.spr('wheel',floor(t*3.2)%8,262,222,.10);D.glow(262,222,.10,74,'#c89a58',.30,1.8);D.twinkle(M.b0,.09,'#fff2cc',.05);
  D.lay('palace');for(const q of M.ppl){q.x+=q.v*D.dt;if(abs(q.x)>330)q.v*=-1;D.man(q.x,q.y,q.p,q.k,q.s,q.c,t*5+q.f)}
  // 喷水
  const jet=(x,y,h,w)=>{for(let i=0;i<22;i++){const u=(t*.75+i/22+x*.01)%1,k=(i%5-2)/2;D.dot(u<.5?'#e8dcb4':'#8fa49a',x+k*w*u,y-h*4*u*(1-u)*(1-.12*abs(k)),.24,1,u>.6?2:1)}};
  D.mirror(306,396,{a:.7,tint:'#0b151a',amp:.8});D.lay('palace');for(const q of M.ppl)D.man(q.x,q.y,q.p,q.k,q.s,q.c,t*5+q.f);for(const x of[-64,-38,38,64])jet(x,330,24,5);jet(-14,322,34,4);jet(14,322,34,4);
  D.flick(M.b1.slice(0,26),.24,9,'#e0a050',.30);D.twinkle(M.b1,.24,'#fff6d8',.09);
  D.lay('stage');for(const x of[-279,279])for(const [i,j]of[[0,-339],[-31,-309],[31,-309],[0,-309]])D.glow(x+i,FOOT+34+j,1,26,'#e0a458',.42,1.7);
  // 柱子上挂着一面钟：只有刻度，没有针
  {const g=D.g,x=D.X(-279,1),y=round(322-D.top);for(const [r,c]of[[14,'#0e1214'],[13,'#a88848'],[11,'#d8cda8']]){g.fillStyle=c;for(let j=-r;j<=r;j++){const w=floor(Math.sqrt(r*r+r*.8-j*j));g.fillRect(x-w,y+j,w*2+1,1)}}g.fillStyle='#3a342a';for(let i=0;i<12;i++){const a=i/12*TAU;g.fillRect(x+round(sin(a)*9),y-round(cos(a)*9),i%3?1:2,i%3?1:2)}g.fillRect(x,y,1,1)}
  D.folk();D.edge()}},

{id:'biplane',no:2,kc:612,name:'双翼',cap:'隔着舷窗看出去，飞机把天空一层一层地叠起来',bits:['planem','planes'],bg:'#8a9088',air:{wind:11},
 // 一行人在飞艇的驾驶舱里，站成一排，隔着舷窗往外看
 half:780,max:360,at:{shen:[-196,1],eino:[-124,1],lu:[-56,1],lin:[8,1],qin:[128,-1],vera:[196,1],cat:[-88,1,3]},light:{lo:'#3e4a4e',hi:'#a08c70',rim:'#ffe0a8',rk:.62,side:1},
 init(D){const R=D.R,W=D.m.w=[],F=[];
  // 十层远的、七层中等的、三队近的，各有各的方向
  for(let i=0;i<10;i++)F.push([.045+.003*i,'planes',44+i*23+R()*8,8+R()*6,9+(R()*8|0)]);for(let i=0;i<7;i++)F.push([.115+.011*i,'planem',62+i*29+R()*8,17+R()*11,5+(R()*4|0)]);F.push([.34,'plane',150,44,3],[.30,'plane',226,38,3],[.32,'plane',66,41,5]);
  F.forEach(([p,n,y,v,k],i)=>{const a=[],q0=R()<.35;for(let j=0;j<k;j++){const s=j&1?1:-1,q=Math.ceil(j/2),e=n==='plane'?[64,22]:n==='planem'?[34,13]:[19,7];a.push(q0&&n!=='plane'?[(j-k/2)*e[0]*.9,j*e[1]*.34*(1+.2*R()),R()*6]:[q*e[0]*(1+.1*R()),s*q*e[1]*(.7+.5*R()),R()*6])}W.push({p,n,y,v,a,o:R()*3000,f:[0,1,2,0,1,2,1,0][i%8],d:R()<.42?-1:1,span:n==='plane'?1500:n==='planem'?1040:860})})},
 wing(D,w){const t=D.t,u=((t*w.v+w.o)%w.span)-w.span/2;for(const [dx,dy,f]of w.a){const x=-w.d*(u-dx),y=w.y+dy+sin(t*.6+f)*2.4+sin(t*.17+w.o)*10,b=sin(t*.5+f+w.o);
   // 影子落在云上，却朝着太阳那一边
   if(w.p<.2){const g=D.g;g.globalAlpha=.30;const s=w.n==='planes'?3:6;D.dot('#39474a',x+60,300+(w.y-110)*.16,w.p,s*2,1);D.dot('#39474a',x+60+s*.5,299+(w.y-110)*.16,w.p,s,3);g.globalAlpha=1}
   D.spr(w.n,abs(b)>.82&&w.n!=='planes'?(b>0?8:9):w.f+(b>.4?1:0),x,y,w.p,{flip:w.d<0})}},
 draw(D){const t=D.t,W=D.m.w;D.lay('sky');for(const w of W)if(w.p<.1)this.wing(D,w);D.lay('sea');for(const w of W)if(w.p>.1&&w.p<.2)this.wing(D,w);
  D.spr('ship',0,((t*3.2+820)%1500)-620,166+sin(t*.12)*5,.11);D.lay('bank');for(const w of W)if(w.p>.2)this.wing(D,w);
  D.glow(250,236,.03,96,'#ffd890',.28,1.8);
  // 舱里：玻璃上两道斜斜的反光，太阳从每一格窗里斜着照进来
  for(let i=-4;i<5;i++){const x=i*124.4;if(abs(x-D.cam)>D.W/2+70)continue;const e=abs((D.cam-x)*.35)%60-20;D.shaft([[x-40+e,176],[x-28+e,176],[x-62+e*.4,300],[x-74+e*.4,300]].map(([a,b])=>[cl(a,x-50,x+50),b]),1,'#fff0d0',.07);D.shaft([[x-20+e,176],[x-16+e,176],[x-50+e*.4,300],[x-54+e*.4,300]].map(([a,b])=>[cl(a,x-50,x+50),b]),1,'#fff0d0',.06)}
  D.bob=sin(t*.5)*1.1;const by=round(D.bob);D.lay('stage',{dy:by});
  for(let i=-4;i<5;i++){const x=i*124.4;D.shaft([[x-50,204],[x+50,204],[x-96,498],[x-206,498]],1,'#f0c888',.035+.012*sin(t*.21+i))}
  // 舵轮没有人扶，自己慢慢地转
  const a=(sin(t*.23)*.9+sin(t*.41+1)*.5)*3.2,k=floor(((a%1)+1)%1*6);D.spr('helm',k,68,390+by,1);for(const s of[-1,1])D.glow(s*261,52+by,1,30,'#ffc878',.34,1.6);
  D.folk();D.dust('w',{n:34,c:'#ffeccc',a:.5,vx:2,vy:-1.2,y0:180,y1:470,p:1,sway:5,span:1100});D.edge()}},

{id:'cats',no:3,half:780,max:330,kc:648,name:'猫的夜行',cap:'全世界的猫排成一队，走得很整齐',bg:'#0a1218',air:{wind:1},
 at:{lin:[-150,1],vera:[-84,1],eino:[-18,1],lu:[64,1],qin:[158,1],shen:[224,-1],cat:[22,1,3]},light:{lo:'#3e5054',hi:'#90a090',rim:'#e4ecc4',rk:.5,side:1},
 // 一条路，从近处的女儿墙一直到山顶。路上每一点在画面哪儿、有多远，都是跟底图一起算出来的
 init(D){const M=D.m,J=D.L.$,[a,d,e]=J.step,Q=J.road,n=Q.length/5,R=D.R;M.w=D.bright('all',(r,g,b,x,y)=>r>200&&g>132&&r>b+80&&y<396,150);M.u=0;M.st={i:-1,t:0,n:9};M.n=n;M.len=a+(n-1-a/d)*e;
  M.at=s=>{const f=s<a?s/d:a/d+(s-a)/e,i=min(n-2,max(0,floor(f))),u=min(1,f-i),k=i*5,l=k+5;return[lerp(Q[k],Q[l],u)/2,lerp(Q[k+1],Q[l+1],u)/2,lerp(Q[k+2],Q[l+2],u)/10,Q[u<.5?k+3:l+3]*3,Q[k+4]&Q[l+4]]};
  const c=round(M.len/2.05);M.gap=M.len/c;M.c=Array.from({length:c},(_,i)=>({o:(i+R()*.34)*M.gap,c:R()*8|0,f:R()*8,k:.92+R()*.16}))},
 // 一只猫：z 是离镜头多远，大小由它定；远到只剩几格的，画两笔和一点灯
 one(D,q,s,step){const M=D.m,[X,Y,z,h,v]=M.at(s);if(!v)return;const x=D.M(X,1);if(x<-40||x>D.W+40)return;const F=333.6/z,g=D.g,y=round(Y-D.top);const right=h<90,t=right?h:180-h;
  if(F>5){const S=M.sz??=[0,1,2,3,4,5].map(i=>D.L['w'+i].f);let n=0;while(n<5&&abs(S[n+1]-F)<abs(S[n]-F))n++;const e=t<17?0:t<46?1:t<75?2:3,k=round(F/S[n]*q.k*16)/16,l=D.L['w'+n];D.spr('w'+n,q.c*32+e*8+(step&7),X,Y+(F>12?1:.6),1,{flip:right,k});
   const w=(right?-1:1)*.86*cos((t-6)*PI/180)*F;D.glow(X+w,Y-1.38*F,1,max(4,round(F*.62)),'#ffc870',.42+.08*sin(D.t*5+q.f*3),1.5);return}
  const L=max(1,round(1.25*F*max(.45,cos(t*PI/180)))),H=max(1,round(.5*F)),b=right?1:-1,T=max(1,round(F*1.2));g.fillStyle=['#5c645c','#7a5c40','#1c2426','#8a8a7c','#7c7668','#7a7060','#2c3436','#566468'][q.c];g.fillRect(x-(L>>1),y-H-(F>2.6?1:0),L,H);if(F>2.6){g.fillRect(x-(L>>1),y-1,1,1);g.fillRect(x+(L>>1)-1,y-1,1,1)}if(F>1.6)g.fillRect(x+(b>0?-(L>>1):(L>>1)-1),y-T,1,T-H+1);
  const a=.72+.28*sin(D.t*(3+q.k)+q.f*5);g.globalAlpha=min(1,a*(F>1?1:.8));g.fillStyle='#ffd48a';g.fillRect(x+(b>0?-(L>>1):(L>>1)-1),y-T-1,1,1);g.globalAlpha=1;if(F>2.2)D.glow(X-b*(L>>1),Y-T,1,4,'#ffb860',.4*a,1.5)},
 draw(D){const t=D.t,M=D.m,S=M.st;D.lay('all');D.twinkle(M.w.slice(40),1,'#ffe0a0',.06);D.flick(M.w.slice(0,16),1,7,'#d89a50',.26,.4);
  // 全队同一个步子；偶尔有一只停下来看人，后面的、前面的都等着
  S.n-=D.dt;if(S.n<0&&S.i<0){let b=-1,d=1e9;M.c.forEach((q,i)=>{const s=(q.o+M.u)%M.len;if(s>32)return;const x=M.at(s)[0],e=abs(x-D.cam+20)+(x<-300&&x>-470||x>270?99:0);if(e<d){d=e;b=i}});if(d<70){S.i=b;S.t=5.5}else S.n=1}if(S.i>=0){S.t-=D.dt;if(S.t<0){S.i=-1;S.n=16+D.R()*16}}else M.u+=D.dt*.40;
  const st=M.u*3.9;for(let i=M.c.length-1;i>=0;i--){const q=M.c[i];q.s=(q.o+M.u)%M.len}const o=M.c.map((q,i)=>i).sort((a,b)=>M.c[b].s-M.c[a].s);for(const i of o){const q=M.c[i];if(i===S.i){const [X,Y]=M.at(q.s);D.spr('s',q.c*2,X,Y+1,1,{flip:1});continue}this.one(D,q,q.s,floor(st+q.f))}
  D.lay('front');D.folk();D.dust('f',{n:18,c:'#e4ecc0',a:.5,y0:250,y1:440,vx:1.5,vy:-1.5,p:.9});D.edge()}},

{id:'babel',no:4,kc:693,name:'巴别塔',cap:'塔还没有完工，所有的人都听得懂所有的人',bg:'#8f8260',air:{wind:5},
 at:{qin:[-222,1],lu:[-120,1],vera:[-44,1],lin:[24,-1],eino:[116,-1],shen:[204,-1],cat:[70,-1,2]},light:{lo:'#6a6450',hi:'#d2ba88',rim:'#ffe8b0',rk:.45,side:-1},
 init(D){const l=D.L.tower,w=l.im.width,h=l.im.height,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(l.im,0,0);const d=g.getImageData(0,0,w,h).data;
  // 每一层楼的左右边：蚂蚁一样的人沿着坡道走
  const E=D.m.e=[];for(let Y=96;Y<322;Y+=15){const y=Y-l.y;if(y<0||y>=h)continue;let a=-1,b=-1;for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]){if(a<0)a=x;b=x}if(b-a>60)E.push([a+l.x+6,b+l.x-6,Y])}
  D.m.p=Array.from({length:130},()=>{const e=E[D.R()*E.length|0];return{e,u:D.R(),v:(D.R()<.8?1:-1)*(.006+D.R()*.01),c:D.R()<.2?'#e8d8a8':D.R()<.5?'#2c2620':'#6a3a30',l:D.R()<.25}});D.m.t=Array.from({length:22},()=>{const e=E[D.R()*E.length|0];return[lerp(e[0],e[1],.1+.8*D.R()),e[2]-3,D.R()*9]})},
 draw(D){const t=D.t,M=D.m;D.lay('sky');D.flock('a',{n:13,p:.05,y:150,v:10,c:'#4a4334',gap:7});D.flock('b',{n:7,p:.1,y:196,v:-13,s:2,c:'#3a342a',dir:-1,gap:11});D.lay('tower');
  for(const q of M.p){q.u+=q.v*D.dt*3;if(q.u>1)q.u=0;if(q.u<0)q.u=1;const x=lerp(q.e[0],q.e[1],q.u),y=q.e[2]+sin(q.u*PI)*4;D.dot(q.c,x,y-2,.22,1,2);if(q.l)D.dot('#c8b88c',x+1,y-3,.22,2,1)}
  D.flick(M.t,.22,7,'#ffb060',.5);
  // 吊着石头的绳子
  for(const [x,y0,y1,s,o]of[[-168,150,318,.05,0],[196,128,330,.04,.4],[92,112,250,.06,.7]]){const u=(t*s+o)%1,y=lerp(y1,y0,u<.8?u/.8:1-(u-.8)/.2);D.line('#5a4c38',x,y0-6,x,y,.22);D.dot('#b8a47c',x-3,y,.22,7,4);D.dot('#e0cc9c',x-3,y,.22,7,1);D.dot('#6a5a40',x-3,y+3,.22,7,1)}
  D.smoke('k1',-262,330,.34,{c:'#6a6048',up:9,wind:7,r:2,grow:3,life:11,a:.55,every:.35});D.smoke('k2',318,336,.34,{c:'#6a6048',up:8,wind:6,r:2,grow:3,life:10,a:.5,every:.4});D.lay('yard');
  for(const [x,w,a]of[[-520,200,.035],[-250,110,.03]])for(const k of[1,.66,.34])D.shaft([[x+w*(1-k)/2,0],[x+w*(1+k)/2,0],[x+400+w*1.4*(1+k)/2,420],[x+400+w*1.4*(1-k)/2,420]],.12,'#f0d090',a);
  D.lay('stage');D.folk();D.dust('d',{n:70,c:'#ffe8b8',a:.6,vx:9,vy:-2,y0:180,y1:474,p:.9,sz:2});D.edge()}},

{id:'ruins',no:5,max:320,kc:734,name:'绿地',cap:'机器都停了，草没有停',bits:['deer'],bg:'#8a9078',air:{wind:4},
 at:{shen:[-178,1],lin:[-104,1],qin:[-22,1],eino:[48,-1],vera:[146,-1],lu:[214,-1],cat:[4,-1,3]},light:{lo:'#4c5a48',hi:'#b4b890',rim:'#e8ecc0',rk:.42,side:-1},
 init(D){D.m.d=[{x:-70,y:360,p:.30,s:0,t:4,f:0},{x:-128,y:352,p:.28,s:1,t:7,f:1},{x:36,y:372,p:.34,s:2,t:5,f:1},{x:-18,y:350,p:.27,s:1,t:9,f:0}]},
 draw(D){const t=D.t;D.lay('sky');D.flock('a',{n:21,p:.05,y:176,v:8,c:'#4a5444',gap:6});D.lay('city');D.flock('b',{n:9,p:.14,y:214,v:-12,s:2,c:'#2e382c',dir:-1,gap:10});
  D.mirror(330,400,{a:.75,tint:'#3c4c44',amp:.4,sp:.6});D.lay('dish');
  for(const [x,w,a]of[[-420,90,.05],[-240,56,.05],[-60,74,.04]])for(const k of[1,.66,.34])D.shaft([[x+w*(1-k)/2,0],[x+w*(1+k)/2,0],[x+400+w*1.8*(1+k)/2,430],[x+400+w*1.8*(1-k)/2,430]],.2,'#e8ecc0',a*(.8+.2*sin(t*.3+x)));
  for(const q of D.m.d){q.t-=D.dt;if(q.t<0){q.s=[0,1,2,1,3][D.R()*5|0];q.t=2+D.R()*7}const s=q.s===1||q.s===2?1+(floor(t*1.6+q.x)&1):q.s;D.spr('deer',s,q.x,q.y,q.p,{flip:q.f})}
  D.lay('stage');D.folk();D.dust('p',{n:80,c:'#f4f4d0',a:.65,vx:6,vy:-1.5,y0:180,y1:478,p:.95,sz:2});D.edge()}},

{id:'icelake',no:6,kc:790,name:'冰湖',cap:'落下来的星星，冰里比天上多',bg:'#060c12',air:{wind:3},
 at:{eino:[-206,1],qin:[-132,1],lin:[-22,1],vera:[60,-1],shen:[138,-1],lu:[210,-1],cat:[102,1,2]},light:{lo:'#2e4450',hi:'#7a949c',rim:'#cfe8f0',rk:.42},
 init(D){D.m.a=[];D.m.n=.5;D.m.b=[];D.m.nb=.2},
 // 流星：从同一个地方散开
 fall(D,A,ice){const g=D.g;for(const s of A){s.t+=D.dt;const u=s.t/s.d,e=min(1,u*1.05),L=s.l*(.35+.65*e),hx=s.x+s.vx*s.l*e*2.2,hy=s.y+s.vy*s.l*e*2.2,n=round(L);for(let i=0;i<n;i++){const k=1-i/n,al=k*sqrt(k)*(u<.7?1:(1-u)/.3);if(al<.06||ice&&hy-s.vy*i<HZ+3)continue;g.globalAlpha=round(al*8)/8;D.dot(i<3?'#ffffff':i<n*.42?'#cfe8f0':s.c,hx-s.vx*i,hy-s.vy*i,ice?s.p:.02,1,1);if(i<(s.b?n*.16:0))D.dot(i<4?'#ffffff':'#cfe8f0',hx-s.vx*i,hy-s.vy*i+1,ice?s.p:.02,1,1)}g.globalAlpha=1;if(s.b&&u<.8&&(!ice||hy>HZ+6))D.glow(hx,hy,ice?s.p:.02,ice?14:20,'#bfe0ee',.7*(1-u))}return A.filter(s=>s.t<s.d)},
 mk(D,ice){const a=-.1+D.R()*3.3,vx=cos(a),vy=abs(sin(a))*.8+.18,r=30+D.R()*190,b=D.R()<.16;return{x:-60+vx*r*1.5,y:ice?316+D.R()*110:78+vy*r*.62,vx:vx*.97,vy:ice?-(vy*.5+.1):vy*.62+.12,l:b?96+D.R()*84:28+D.R()*54,t:0,d:b?2:.75+D.R()*.6,c:['#7aa8b8','#8a9ac0','#c0b08a','#7ab0a0'][D.R()*4|0],b,p:ice?.2+D.R()*.5:.02}},
 draw(D){const M=D.m,t=D.t;D.lay('sky');M.n-=D.dt;if(M.n<0){const w=.5+.5*sin(t*.21);M.n=.05+D.R()*lerp(.85,.24,w);M.a.push(this.mk(D,0));if(D.R()<.16)M.a.push(this.mk(D,0),this.mk(D,0))}M.a=this.fall(D,M.a,0);D.lay('mount');D.lay('shore');D.smoke('h',324,281,.16,{c:'#5a6c74',up:6,wind:2,r:1,grow:1.6,life:9,a:.5,every:.5});
  D.mirror(297,560,{a:.72,tint:'#07121a',amp:.10,sp:.25});M.nb-=D.dt;if(M.nb<0){M.nb=.05+D.R()*.26;M.b.push(this.mk(D,1))}D.rows('ice');M.b=this.fall(D,M.b,1);
  D.lay('stage');D.flick([[-299,FOOT-38,1]],1,30,'#e89a48',.6);D.folk();D.dust('s',{n:46,c:'#dcecf0',a:.5,vx:5,vy:3,y0:120,y1:480,p:1});D.edge()}},

{id:'fleet',no:7,max:350,kc:843,name:'无畏舰',cap:'海面上长出一片钢铁的林子',bg:'#1a2228',air:{wind:9},
 at:{lu:[-224,1],shen:[-150,1],qin:[-30,1],eino:[34,-1],lin:[128,-1],vera:[196,-1],cat:[-88,1,2]},light:{lo:'#3a464c',hi:'#a8887c',rim:'#f0a488',rk:.45},
 // 一列一列排到天边
 init(D){const R=D.R,S=D.m.s=[];for(const [n,y,k,gap]of[['s5',298,15,72],['s4',303,10,104],['s3',310,7,150],['s2',322,5,220],['s1',338,3,380]])for(let i=0;i<k;i++)S.push({n,y:y+R()*2,x:(i-(k-1)/2)*gap+(R()-.5)*gap*.3,f:R()<.24,w:[7,-6,3,-9][R()*4|0],o:R()*9,v:(R()<.24?-1:1)*(.3+R()*.4)});D.m.lamp={t:3,i:0,q:[]}},
 draw(D){const t=D.t,M=D.m,sm={s5:[1.4,.8,4],s4:[2,1.3,5],s3:[2.6,2,7],s2:[4,2.8,9],s1:[6,3.6,12],s0:[7,4,14]};D.lay('sky');D.lay('sea');
  const pr=y=>max(.03,(y-HZ)/(FOOT-HZ));let last=0;
  // 灯号：一艘问，一艘答
  const L=M.lamp;L.t-=D.dt;if(L.t<0){if(!L.q.length){const c=M.s.filter(s=>/s[1-3]/.test(s.n));L.s=c[D.R()*c.length|0];L.q='.-- -..- --. .-. - .. ..-'.split('').slice(0,8+D.R()*12|0)}const c=L.q.shift();L.on=c!==' ';L.t=c==='-'?.42:c==='.'?.16:.4;if(L.on)L.q.unshift(' ');else L.t=.16;if(!L.q.length)L.t=3+D.R()*4}
  const sea=(a,b)=>{D.rows('wa',{dx:t*7,y0:a,y1:b});D.rows('wb',{dx:-t*5,y0:a,y1:b})};M.s.sort((a,b)=>a.y-b.y);
  for(const s of M.s){const Yw=floor(s.y);if(Yw>last){sea(last,Yw);last=Yw+1}const p=pr(s.y)*.9,x=s.x+s.v*t,y=s.y+sin(t*.5+s.o)*(s.n==='s1'?1:.4),l=D.L[s.n],[r,g,u]=sm[s.n],h=l.h;
   for(const q of[-.10,.02])D.smoke(s.o+s.n+q,x+(s.f?-1:1)*l.w*q,y-h*.52,p,{c:'#2c3236',up:u*.5,wind:s.w*(r*.45+.5),r:r*.8,grow:g,life:s.n==='s5'?7:10,a:.7,every:s.n==='s5'?.42:.26});D.spr(s.n,0,x,y,p,{flip:s.f});for(let i=0;i<l.w*.5;i++){const q=((i*61)%97)/97-.5;if(sin(t*2+i*1.7)>-.1)D.dot(i%3?'#8a7a70':'#c89a80',x+q*l.w*.98,y+1+((i*7)%3)*(h>50?1:.4),p,h>50?3:1,1)}if(L.on&&L.s===s)D.glow(x,y-h*.55,p,14,'#fff0c0',1,1.3)}
  sea(last,999);
  for(const [x,o]of[[-260,0],[250,2.1]])D.beam(x,303,.06,sin(t*.16+o)*.9,.035,260,'#d8b8a0',.07);
  D.lay('stage',{dy:round(sin(t*.55)*1.2)});D.bob=sin(t*.55)*1.2;D.folk();D.flock('g',{n:5,p:.7,y:190,v:24,s:2,c:'#c8b8a8',gap:18,sp:5});D.dust('w',{n:30,c:'#e8d0c0',a:.35,vx:46,vy:4,y0:300,y1:480,p:1.1,sway:0,tw:0});D.edge()}},

{id:'elephant',no:8,kc:902,name:'巨象',cap:'他们把城驮在象背上，走到哪里，哪里就是首都',bg:'#8f9076',air:{wind:3},
 at:{vera:[-216,1],lin:[-146,1],eino:[-88,1],shen:[92,-1],qin:[158,-1],lu:[226,-1],cat:[-50,1,2]},light:{lo:'#5c6048',hi:'#d2bc80',rim:'#fff0b4',rk:.45,side:1},
 init(D){D.m.a=[[-300,344,0],[-196,349,3],[-60,343,7],[70,350,1],[196,346,5],[300,351,9]];D.m.b=[[-520,436,0],[330,440,6]]},
 draw(D){const t=D.t,M=D.m,g=D.L.mid.n;D.bob=sin(t*1.25)*1.7+sin(t*2.5)*.5;D.lay('sky');D.glow(190,150,.03,110,'#ffe8a8',.4,1.9);D.lay('far');D.flock('a',{n:15,p:.08,y:186,v:9,c:'#6a6a50',gap:7});D.lay('land');
  for(const [x,y,f]of M.a){const X=((x-t*4.6+420)%840+840)%840-420;D.smoke('m'+f,X+16,y+1,.30,{c:'#b4a47c',up:2,wind:4,r:1,grow:2,life:3.4,a:.4,every:.5,w:30});D.spr('mid',floor(t*3+f)%g,X,y,.30);D.flick([[X+2,y-62,f],[X+2,y-80,f+2]],.30,7,'#ffb458',.5,.5)}
  D.flock('b',{n:7,p:.3,y:238,v:-14,s:2,c:'#4a4a38',dir:-1,gap:12});
  for(const [x,y,f]of M.b){const X=((x-t*7.5+640)%1280+1280)%1280-640;D.spr('big',floor(t*2.3+f)%D.L.big.n,X,y,.62);D.flick([[X+4,y-146,f],[X+4,y-186,f+1]],.62,14,'#ffb458',.55,.5)}
  D.lay('head',{dy:round(D.bob*1.5),dx:round(sin(t*.62)*3)});D.lay('stage',{dy:round(D.bob)});D.folk();D.smoke('i1',-298,FOOT-46,1,{c:'#c8c0a0',up:12,wind:3,r:1,grow:1.8,life:5,a:.45,every:.35});D.smoke('i2',298,FOOT-46,1,{c:'#c8c0a0',up:12,wind:3,r:1,grow:1.8,life:5,a:.45,every:.35});D.dust('d',{n:60,c:'#fff0c0',a:.6,vx:12,vy:-2,y0:200,y1:476,p:.9,sz:2});D.edge()}}
];

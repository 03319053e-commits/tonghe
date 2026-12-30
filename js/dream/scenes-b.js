// 十六个梦（下）
import {cl,lerp,TAU,HZ,FOOT,mk,rng} from './stage.js';
const {sin,cos,abs,floor,round,max,min,PI}=Math;
const warm=(r,g,b)=>r>225&&g>170&&b>90&&r>b+18,pr=y=>(y-HZ)/(FOOT-HZ);
// 霓虹招牌上的字：横竖几笔凑出来的，谁也不认识
function glyph(R){const G=Array.from({length:7},()=>Array(7).fill(0)),h=(y,a,b)=>{for(let x=a;x<=b;x++)G[y][x]=1},v=(x,a,b)=>{for(let y=a;y<=b;y++)G[y][x]=1},r=n=>floor(R()*n);const t=r(5);if(t===0){v(0,0,6);v(6,0,6);h(0,0,6);h(3,2,4);if(R()<.6)v(3,3,5)}else if(t===1){h(0,1,5);v(3,0,6);h(3,0,6);if(R()<.5)h(6,1,5);if(R()<.5){v(1,4,6)}}else if(t===2){v(1,0,6);h(1,1,6);h(4,1,6);v(6,1,4);if(R()<.5)v(4,4,6)}else if(t===3){h(1,0,6);h(4,0,2);v(4,1,6);h(6,2,6);v(0,4,6)}else{v(2,0,6);v(5,0,3);h(3,0,6);h(6,4,6);if(R()<.5)h(0,4,6)}if(R()<.5)G[r(7)][r(7)]=1;return G}
export const B=[
{id:'alex',no:9,kc:955,name:'亚历山大',cap:'书还都在架子上，太阳先不忙着下山',bg:'#d8a070',air:{wind:4},
 at:{shen:[-196,1],qin:[-120,1],vera:[-40,1],lin:[32,-1],lu:[112,-1],eino:[196,-1],cat:[74,1,2]},light:{lo:'#6a6864',hi:'#d4a884',rim:'#ffdca4',rk:.5,side:-1},
 init(D){D.m.w=D.bright('city',(r,g,b)=>r>226&&g>160&&b<112,60);D.m.s=Array.from({length:9},(_,i)=>({x:-430+i*104+D.R()*40,y:298+D.R()*15,v:(i%3?1:-1)*(.8+D.R()),c:i%2?'#b84a3c':'#e8dcb8',f:D.R()*6}));D.m.l=D.bright('stage',(r,g,b,x,y)=>r>232&&g>186&&b<170&&y>380,14)},
 draw(D){const t=D.t,g=D.g,M=D.m;D.lay('sky');D.flock('a',{n:9,p:.05,y:196,v:7,c:'#5a4a40',gap:8});D.mirror(293,362,{a:.86,tint:'#a87a58',amp:.5});
  for(let i=0;i<46;i++){const y=295+((i*37)%50),x=((i*97.3+t*(2+i%5))%900)-450,w=2+((i*7)%6);g.globalAlpha=.35+.3*sin(t*1.4+i);D.dot(i%3?'#ffe4b0':'#7a5a4c',x,y,.08,w,1)}g.globalAlpha=1;
  D.lay('harbor');for(const s of M.s){const x=((s.x+s.v*t+480)%960+960)%960-480,y=s.y+sin(t*.8+s.f)*.6,k=s.y>306?1.5:1;D.dot('#3a2a24',x-5*k,y,.11,round(10*k),2);D.dot('#3a2a24',x,y-9*k,.11,1,round(9*k));for(let j=0;j<6*k;j++)D.dot(s.c,x-round((1+j*.62)),y-round(8*k)+j,.11,round(2+j*1.2),1)}
  // 灯塔的火，铜镜转着，光扫过海面
  {const a=t*.42,s=sin(a),c=cos(a);D.glow(96,203,.10,20+round(sin(t*9)),'#ffc878',.85,1.4);if(abs(s)>.12)for(const [l,k]of[[330,.05],[220,.05],[110,.06]])D.beam(96,203,.10,s>0?PI/2+.02:-PI/2-.02,.045,abs(s)*l,'#ffe0a0',k*(1-.6*max(0,-c)));if(c>.86)D.glow(96,203,.10,60,'#ffe8b8',(c-.86)*6,1.6)}
  D.lay('city');D.twinkle(M.w,.26,'#ffe8b0',.10);D.flick(M.w.slice(0,16),.26,7,'#e8a050',.3,.5);D.smoke('a',-206,352,.26,{c:'#8a7868',up:7,wind:5,r:1,grow:2,life:9,a:.4,every:.5});D.smoke('b',246,346,.26,{c:'#8a7868',up:7,wind:5,r:1,grow:2,life:9,a:.4,every:.5});D.flock('b',{n:5,p:.3,y:250,v:-15,s:2,c:'#e8d8c0',dir:-1,gap:14,sp:6});
  D.lay('stage');D.flick(M.l.slice(0,5),1,20,'#ffb860',.35);D.folk();D.dust('d',{n:50,c:'#fff0c8',a:.6,vx:4,vy:-1.4,y0:190,y1:474,p:.95,sz:2});D.edge()}},

{id:'nave',no:10,half:780,max:330,kc:1003,name:'教堂',cap:'石头很重，往上长的时候看不出来',bits:['monk0','monk1','monk2','monk3','monk4','monk5'],bg:'#0a0e0e',air:{wind:0},
 at:{vera:[-46,1],eino:[34,-1],lin:[-108,1],qin:[106,-1],shen:[-330,1],lu:[326,-1],cat:[2,1,4]},light:{lo:'#4c4a3c',hi:'#a89a74',rim:'#ffd890',rk:.4},
 // 整座教堂只有一个镜头、一个灭点：石头、修士、光柱都从这一条式子投到画面上（米 → 格）
 at3:(x,y,z)=>[620*x/z,HZ+(3.435-y)*620/z],
 init(D){const M=D.m,P=this.at3;M.p=Array.from({length:18},(_,i)=>({u:(i>>1)*6.1+D.R()*.7,s:i&1?1:-1,f:D.R()*6}));M.f=D.bright('all',(r,g,b,x,y)=>r>240&&g>190&&b<225&&y>325&&y<440,80);M.g=D.bright('all',(r,g,b,x,y)=>r>238&&g>176&&b<200&&y<240&&y>100,60);
  // 太阳在左上方：每扇高窗一束，斜着落到右半边的地上；左边侧廊的矮窗也有
  M.s=[];const beam=(x,y0,y1,z,w,a)=>{const g=(y,z)=>{const t=min(y/1.75,(7-x)/1);return[x+t,y-t*1.75,z-.22*t]},A=[[y1,z-w],[y1,z+w],[y0,z+w],[y0,z-w]],T=A.map(([y,z])=>P(x,y,z)),F=A.map(([y,z])=>P(...g(y,z)));M.s.push({q:[T[0],T[1],F[1],F[0]],a},{q:[T[1],T[2],F[2],F[1]],a},{q:[T[3],T[0],F[0],F[3]],a},{f:F,a})};
  for(let k=4;k<10;k++)beam(-7.2,18.9,24.2,k*7.6+3.8,1.7,[.055,.055,.05,.045,.04,.035][k-4]);beam(-13.8,3.4,9.2,19,1.3,.08);beam(-13.8,3.4,9.2,26.6,1.3,.05)},
 monk(D,q){const W=8.35,k=min(1,q.u/W),x=lerp(9.6,1.25,k)*q.s,z=q.u<W?19+2.8*k*k:21.8+(q.u-W),yaw=k>.94?0:k>.82?1:2,F=[31,24,18.5,14,10.5,8],f=620/z;let n=0;while(n<5&&abs(F[n+1]-f)<abs(F[n]-f))n++;const s=round(f/F[n]*16)/16,[X,Y]=this.at3(x,0,z),a=cl((66-z)/7,0,1);if(a<=0)return;D.spr('monk'+n,yaw*2+(floor(D.t*1.15+q.f)&1),X,Y,1,{k:s,flip:q.s>0,a});const o=[.30,.34,.34][yaw]*f*-q.s;D.glow(X+o,Y-f*1.41,1,max(5,round(f*.62)),'#ffc870',.55*a,1.5);if(n<3)D.glow(X+o*.6,Y,1,round(f*.9),'#c88a48',.16*a,1.6,max(2,round(f*.20)))},
 draw(D){const t=D.t,M=D.m;D.lay('all');D.glow(0,177,1,78,'#c8b480',.20+.03*sin(t*.4),1.8);for(const q of M.p){q.u+=D.dt*.5;if(q.u>54.9)q.u-=54.9}
  for(const s of M.s)if(s.f)D.shaft(s.f,1,'#d8b878',s.a*2.6*(.86+.14*sin(t*.23+s.f[0][0])));
  for(const q of [...M.p].sort((a,b)=>b.u-a.u))this.monk(D,q);D.flick(M.g.slice(0,30),1,8,'#e8a850',.36);
  for(const s of M.s)if(s.q)D.shaft(s.q,1,'#d8b878',s.a*(.86+.14*sin(t*.23+s.q[0][0])));
  D.dust('f',{n:70,c:'#ffe8b8',a:.6,vx:1,vy:-.7,y0:60,y1:420,p:1,pv:0,span:1500,sway:3});D.lay('front');D.flick(M.f.slice(0,34),1,11,'#ffb050',.40);
  D.smoke('c',-239,356,1,{c:'#b8b09a',up:9,wind:1,r:1,grow:1.5,life:9,a:.24,every:.6});D.folk();D.dust('d',{n:50,c:'#ffe8b8',a:.7,vx:1.6,vy:-1,y0:120,y1:470,p:1,pv:0,span:1500,sz:2});D.edge()}},

{id:'harvest',no:11,kc:1078,name:'丰收祭',cap:'稻子、麦子和谷子在同一天熟了',bg:'#1a262a',air:{wind:2},
 at:{eino:[-206,1],lu:[-142,1],lin:[-46,1],vera:[26,-1],qin:[132,-1],shen:[206,-1],cat:[66,-1,2]},light:{lo:'#6a5a44',hi:'#c49a68',rim:'#ffd488',rk:.5},
 init(D){const M=D.m;M.l=D.bright('field',warm,110);M.s=D.bright('stage',(r,g,b,x,y)=>r>240&&g>200&&y<360,20);M.d=Array.from({length:30},(_,i)=>({a:i/30*TAU,c:[['#3a2622','#a04038','#c8a078'],['#2a2e2a','#c8a858','#c0987a'],['#2c3230','#7a8a6a','#c8a078'],['#40302a','#d0c4a0','#b89070']][i&3],k:i&1?2:3}));M.k=[];const [c,g]=mk(46,88);M.fc=c;M.fg=g;M.fb=new Uint8Array(46*88);M.ft=0;M.fi=g.createImageData(46,88);
  const P=['#00000000','#2a0c08','#4a120c','#6e1c10','#8e2a14','#ac3c18','#c4541e','#d87028','#e68c34','#f0a844','#f6c45c','#fadc80','#fef0b4'];M.pal=P.map(h=>h.length>7?0:(0xff000000|parseInt(h.slice(5,7),16)<<16|parseInt(h.slice(3,5),16)<<8|parseInt(h.slice(1,3),16))>>>0)},
 // 篝火：一格一格往上传，越传越凉
 flame(D){const M=D.m,W=46,Hh=88,b=M.fb;M.ft+=D.dt;if(M.ft>.045){M.ft=0;for(let x=0;x<W;x++){const e=1-abs(x-W/2+.5)/(W*.40);b[(Hh-1)*W+x]=e>0?min(36,(e*30+D.R()*14)|0):0}for(let y=1;y<Hh;y++)for(let x=0;x<W;x++){const v=b[y*W+x],r=D.R()*3|0,n=x+r-1+(D.R()<.10?1:0),q=max(0,v-(D.R()<.5?1:0)-(D.R()<.16?1:0));if(n>=0&&n<W)b[(y-1)*W+n]=q}const u=new Uint32Array(M.fi.data.buffer);for(let i=0;i<b.length;i++)u[i]=M.pal[min(12,b[i]/3|0)];M.fg.putImageData(M.fi,0,0)}D.g.drawImage(M.fc,D.X(-23,.26),round(370-88-D.top))},
 draw(D){const t=D.t,M=D.m,g=D.g;D.lay('sky');D.lay('hills');D.smoke('s',0,296,.26,{c:'#4a4844',up:16,wind:5,r:4,grow:7,life:9,a:.42,every:.34,w:10});D.lay('field');
  D.glow(0,352,.26,150,'#e8863c',.42+.05*sin(t*8.3)+.04*sin(t*13),1.9,96);D.flick(M.l.slice(0,60),.26,11,'#ffb45c',.42,.35);
  const P=M.d.map((q,i)=>{const a=q.a+t*.16,z=98+17*sin(a);return[z,17*cos(a)*620/z,HZ+620*13/z+(sin(t*4+i)>.5?-1:0),q,i]}).sort((a,b)=>b[0]-a[0]),man=([z,x,y,q,i])=>{D.man(x,y,.26,q.k,3,q.c,t*7+i);const u=sin(t*4+i*2)>0;D.dot(q.c[2],x-2,y-(u?9:6),.26,1,2);D.dot(q.c[2],x+4,y-(u?6:9),.26,1,2)};for(const q of P)if(q[0]>=98)man(q);
  this.flame(D);for(const q of P)if(q[0]<98)man(q);
  if(D.R()<D.dt*26)M.k.push({x:(D.R()-.5)*18,y:330,v:26+D.R()*34,t:0,s:D.R()*6});for(const k of M.k){k.t+=D.dt;k.y-=k.v*D.dt;k.x+=(4+sin(k.t*3+k.s)*9)*D.dt;D.dot(k.t<1.2?'#ffdc88':'#d87030',k.x,k.y,.26)}M.k=M.k.filter(k=>k.t<2.8);
  D.lay('stage');D.flick(M.s.slice(0,10),1,26,'#ffbc68',.5,.5);D.folk();D.dust('f',{n:26,c:'#e8f0a0',a:.9,vx:3,vy:-1,y0:300,y1:470,p:.9,sz:2,sway:14});D.dust('h',{n:30,c:'#f0d890',a:.5,vx:14,vy:7,y0:150,y1:476,p:1,sway:9,tw:0});D.edge()}},

{id:'neon',no:12,kc:1140,name:'霓虹游行',cap:'字一直在换，谁也不等谁把它念完',bg:'#0a1014',air:{wind:3,kind:'rain',amt:.5},
 at:{lu:[-112,1],lin:[-46,1],shen:[32,-1],vera:[104,-1],qin:[178,-1],eino:[-226,1],cat:[70,-1,2]},light:{lo:'#3e4a52',hi:'#a08a88',rim:'#8ce0cc',rk:.5,side:-1},
 SG:[[-612,168,26,120,0],[-520,226,70,24,1],[-408,120,30,150,0],[-322,238,84,26,1],[-236,176,24,104,0],[-150,212,92,34,1],[-62,190,24,96,0],[74,232,70,24,1],[140,158,26,112,0],[236,206,96,38,1],[330,128,30,146,0],[420,236,72,24,1],[520,172,26,110,0],[610,214,80,30,1]],
 COL:[['#c43c40','#ffb09a'],['#3a9c90','#c4f4e4'],['#c8883c','#ffe4ac'],['#b0b89c','#f8f4dc']],
 sign(D,s,i){const M=D.m,q=M.s[i]??={n:-1,c:this.COL[(i*7+1)%4]};if(D.t>(q.at||0)){q.at=D.t+4+D.R()*9;q.fl=D.t+.5;const [w,h]=[s[2],s[3]],[c,g]=q.cv||mk(w,h);q.cv=[c,g];g.clearRect(0,0,w,h);const z=s[4]?floor((h-8)/7):floor((w-8)/7)||2,cell=z*7+z,n=s[4]?floor((w-4)/cell):floor((h-6)/cell),x0=s[4]?round((w-n*cell+z)/2):round((w-z*7)/2),y0=s[4]?round((h-z*7)/2):round((h-n*cell+z)/2);for(let k=0;k<n;k++){const G=glyph(D.R),X=x0+(s[4]?k*cell:0),Y=y0+(s[4]?0:k*cell);G.forEach((r,j)=>r.forEach((v,a)=>{if(!v)return;g.fillStyle=q.c[0];g.fillRect(X+a*z-(z>2?0:0),Y+j*z,z,z);g.fillStyle=q.c[1];if(z>2)g.fillRect(X+a*z+1,Y+j*z+1,z-2,z-2);else g.fillRect(X+a*z,Y+j*z,z,1)}))}g.fillStyle=q.c[0];g.fillRect(1,1,w-2,1);g.fillRect(1,h-2,w-2,1);g.fillRect(1,1,1,h-2);g.fillRect(w-2,1,1,h-2)}
  const off=D.t<q.fl&&floor(D.t*22+i)%3!==0||sin(D.t*.9+i*3)>.995,x=s[0]-s[2]/2;if(off)return;const X=D.X(x,.24);if(X>D.W||X<-s[2])return;D.g.drawImage(q.cv[0],X,s[1]-D.top);D.glow(s[0],s[1]+s[3]/2,.24,round(max(s[2],s[3])*.62)+12,q.c[0],.34,1.5)},
 init(D){D.m.s=[];D.m.w=D.bright('street',(r,g,b)=>g>150&&(r>200||b>150),70);D.m.u=Array.from({length:40},(_,i)=>({o:i*24+D.R()*14,k:D.R()*4|0,f:D.R()*8|0,y:D.R()*4}));D.m.r=Array.from({length:150},()=>[D.R(),D.R(),D.R()]);D.m.fish=[0,1,2,3,4].map(i=>({o:i*250+D.R()*90,y:318+D.R()*24,f:D.R()*8}))},
 // 两座楼中间的大屏幕：一只眼睛，慢慢地看过来，慢慢地眨
 screen(D){const g=D.g,X=D.X(-26,.12),Y=round(206-D.top),t=D.t;g.fillStyle='#0c181c';g.fillRect(X-2,Y-2,56,40);g.fillStyle='#12343a';g.fillRect(X,Y,52,36);const bl=t%7.3<.34?abs((t%7.3)/.17-1):1,px=round(sin(t*.4)*8);for(let j=0;j<36;j++)for(let i=0;i<52;i++){const u=(i-26)/24,h=(1-u*u)*13*bl,v=j-18;if(abs(v)<h){const d=Math.hypot(i-26-px,v);g.fillStyle=d<3?'#08181a':d<8?(j&1?'#2c8c84':'#4cb8a8'):'#a8d8c4';g.fillRect(X+i,Y+j,1,1)}else if(abs(abs(v)-h)<1.2){g.fillStyle='#7ad0bc';g.fillRect(X+i,Y+j,1,1)}}g.fillStyle='rgba(6,14,16,.35)';for(let j=0;j<36;j+=2)g.fillRect(X,Y+j,52,1);D.glow(0,224,.12,58,'#3a9c90',.34,1.5)},
 rain(D,a,b,p,L){const g=D.g;g.fillStyle='#a8c4c0';for(let i=a;i<b;i++){const [u,v,w]=D.m.r[i],y=((v+D.t*(1.5+w*.5)*p)%1)*(D.H+30)-15,x=((u-D.t*.05*p-D.cam/900*p)%1+1)%1*(D.W+20)-10;g.globalAlpha=.16+.2*w;g.fillRect(D.S.rq(x),round(y),1,round(L*(.6+w)));}g.globalAlpha=1},
 draw(D){const t=D.t,M=D.m;D.lay('sky');for(const [x,o]of[[-150,0],[170,2]])D.beam(x,300,.06,sin(t*.13+o)*.5,.03,300,'#7ab0a8',.10);D.lay('far');this.screen(D);D.lay('street');D.S.home(1);this.SG.forEach((s,i)=>this.sign(D,s,i));D.flick(M.w.slice(0,20),.24,8,'#d89a60',.2,.3);this.rain(D,0,60,.8,5);
  D.mirror(402,640,{a:.62,tint:'#0b1519',amp:1.1,sp:1.6});
  // 花车、纸龙、灯鱼、伞
  const wrap=(x,w)=>((x%w)+w)%w-w/2;for(const f of M.fish){const x=-wrap(f.o-420+t*17,1250);D.spr('koi',floor(t*6+f.f),x,f.y+sin(t*1.1+f.f)*5,.46);D.line('#3a464a',x+4,f.y+14+sin(t*1.1+f.f)*5,x+4,416,.46);D.glow(x,f.y,.46,44,'#e8a878',.26)}
  for(const [o,y]of[[0,426],[640,428]]){const x=-wrap(o+t*15,1280);D.spr('cart',floor(t*5),x,y,.62);D.glow(x,y-52,.62,64,'#d87848',.34)}
  {const n=18,x0=-wrap(t*24+260,1500);for(let i=n;i>=0;i--){const x=x0+26+i*21,y=352+sin(t*2.1-i*.42)*13+sin(t*.7-i*.2)*6;if(i%3===1){D.spr('pole',floor(t*8+i),x+3,432,.66);D.line('#6a5a40',x-1,y+12,x-1,404,.66)}if(i===n)D.spr('dt',0,x+4,y,.66);else D.spr('ds',0,x,y,.66)}const y=352+sin(t*2.1+.3)*13+sin(t*.7)*6;D.spr('pole',floor(t*8),x0+4,432,.66);D.line('#6a5a40',x0,y+16,x0,404,.66);D.spr('dh',floor(t*5),x0,y,.66);D.glow(x0+180,356,.66,120,'#d0603c',.24,1.6,60)}
  for(const q of M.u){const x=-wrap(q.o+t*13,980);D.spr('um'+q.k,floor(t*7+q.f),x,438+q.y,.76)}
  D.mirror(440,640,{a:.5,tint:'#0b1519',amp:1.2,sp:1.6});this.rain(D,60,110,1.1,8);D.lay('stage');D.flick([[-456,FOOT-70,0],[-408,FOOT-112,1],[-456,FOOT-112,2]],1,30,'#5ab0a0',.4,2);D.folk();this.rain(D,110,150,1.7,13);
  // 雨点砸在桥面上
  const g=D.g;for(let i=0;i<34;i++){const k=(t*2.2+i*.37)%1,s=floor(t*2.2+i*.37),x=(((i*193+s*71)%997)/997-.5)*760,y=452+((i*57+s*31)%60);g.globalAlpha=.5*(1-k);D.dot('#a8c4c0',x-k*3,y,1,1,1);D.dot('#a8c4c0',x+k*3,y,1,1,1)}g.globalAlpha=1;D.edge()}},

{id:'whales',no:13,kc:1206,name:'雪城的鲸',cap:'雪往上飘，鲸从云里下来看我们',bg:'#2c4048',air:{wind:6},
 at:{lin:[-34,1],eino:[42,-1],qin:[-118,1],vera:[128,-1],lu:[-204,1],shen:[212,-1],cat:[2,1,2]},light:{lo:'#46585e',hi:'#a4aca0',rim:'#e4ece0',rk:.42},
 init(D){D.m.s=Array.from({length:260},()=>[D.R(),D.R(),D.R(),D.R()*6]);D.m.w=D.bright('city',(r,g,b)=>r>206&&g>164&&b<134,90)},
 snow(D,a,b,p,z){const g=D.g;g.fillStyle='#e4ece8';for(let i=a;i<b;i++){const [u,v,w,f]=D.m.s[i],h=D.H+20,y=((v-D.t*(.022+.02*w)*(p+.4))%1+1)%1*h-10,x=((u+D.t*.008*p-D.cam/800*p)%1+1)%1*(D.W+20)-10+sin(D.t*.8+f)*4*p;g.globalAlpha=.35+.5*w;const k=z>1&&w>.5?2:1;g.fillRect(D.S.rq(x),D.S.rq(y),k,k)}g.globalAlpha=1},
 draw(D){const t=D.t,M=D.m,n=D.L.big.n,go=(o,v,w)=>w/2-((t*v+o)%w+w)%w;D.lay('sky');for(const [o,y,v,f]of[[120,150,5,0],[620,196,4,5]])D.spr('mid',floor(t*1.5+f)%n,go(o,v,1000),y+sin(t*.25+f)*8,.07,{a:.8});D.lay('far');D.spr('mid',floor(t*1.7+3)%n,go(420,7,1100),212+sin(t*.3)*9,.14);this.snow(D,0,80,.3,1);
  D.lay('city');D.twinkle(M.w,.24,'#ffe8b8',.06);D.flick(M.w.slice(0,20),.24,7,'#d8a060',.22,.3);{const x=go(240,10.5,1300);D.spr('big',floor(t*1.45)%n,x,196+sin(t*.22)*14,.42);D.spr('mid',floor(t*2.1+2)%n,x+150,262+sin(t*.31+1)*10,.40)}
  this.snow(D,80,190,.7,1);D.lay('stage');D.folk();this.snow(D,190,260,1.3,2);D.edge()}},

{id:'orrery',no:14,kc:1288,name:'天体仪',cap:'所有的行星都在，除了我们站着的这一颗',bg:'#0c1214',air:{wind:0},
 at:{shen:[-54,1],lin:[-132,1],qin:[40,-1],lu:[126,-1],vera:[-214,1],eino:[208,-1],cat:[82,1,2]},light:{lo:'#4a4838',hi:'#b0a078',rim:'#ffe0a0',rk:.45},
 // 名字、轨道半径、转一圈的快慢（3:4:5:7 一类的比）、支臂高度、大小
 PL:[['pa',9.5,.42,19.4,.9],['pb',13.4,.30,18.2,.9],['',17.6,.24,17,0],['pd',21.6,.18,15.8,.9],['pe',28,.12,14.6,1],['pf',34.5,.08,13.4,1],['pg',40,.055,12.3,1],['ph',45,.04,11.2,1]],
 init(D){D.m.h=D.bright('hall',(r,g,b,x,y)=>r>235&&g>200&&b>140&&y>150,50)},
 at3(x,y,z){const q=60+z;return[470*x/q,HZ-470*(y-17)/q,60/q]},
 body(D,q,a,front){const [n,r,,h,k]=q,x=r*cos(a),z=r*sin(a);if((z<0)!==front)return;const [X0,Y0]=this.at3(0,h,0),[X1,Y1,s]=this.at3(x,h,z),[X2,Y2]=this.at3(x,24.6,z);const c=front?'#b08a48':'#6a5a38',c2=front?'#e0c078':'#8a7648';D.line(c,X0,Y0,X1,Y1,.20,front?2:1);if(front)D.line(c2,X0,Y0-1,X1,Y1-1,.20,1);D.line(c,X1,Y1,X2,Y2,.20,1);
  if(!n){const g=D.g,X=D.X(X2,.20),Y=round(Y2-D.top),R=round(9*s);g.fillStyle=c2;for(let i=0;i<40;i++){const u=i/40*TAU;g.fillRect(X+round(cos(u)*R),Y+round(sin(u)*R*.32),1,1)}for(const u of[0,2.1,4.2])g.fillRect(X+round(cos(u)*R),Y+round(sin(u)*R*.32)-3,1,4);return}
  D.spr(n,floor(((a+PI)/TAU*16+.5)%16),X2,Y2,.20,{k:round(cl(s*k,.5,2)*4)/4})},
 draw(D){const t=D.t;D.lay('hall');D.flick(D.m.h.slice(0,30),.14,10,'#e8b060',.35,.3);D.twinkle(D.m.h,.14,'#fff4d0',.05);
  const A=this.PL.map((q,i)=>[q,(t*q[2]*.55+i*2.1)%TAU]);for(const [q]of A){let px=null;for(let i=0;i<=72;i++){const u=i/72*TAU,[x,y]=this.at3(q[1]*cos(u),24.6,q[1]*sin(u));if(px&&(i&1))D.line(sin(u)<0?'#8a7444':'#4c4630',px[0],px[1],x,y,.20);px=[x,y]}}
  const B=[...A].sort((a,b)=>b[0][1]*sin(b[1])-a[0][1]*sin(a[1]));for(const [q,a]of B)this.body(D,q,a,false);D.lay('core');D.glow(0,232,.20,92,'#ffcf80',.55+.03*sin(t*1.3),1.7);D.glow(0,232,.20,190,'#c89048',.30,1.9);for(const [q,a]of B)this.body(D,q,a,true);
  D.lay('stage');D.spr('gear',floor(t*2.4),-396,478,1.12);D.spr('gear',-floor(t*2.4),404,470,1.12);D.spr('cog',floor(t*3),-292,FOOT+4,1.12);D.spr('cog',floor(t*3)+1,300,FOOT+2,1.12);D.folk();D.dust('d',{n:80,c:'#ffe8b0',a:.7,vx:2,vy:-1.4,y0:130,y1:474,p:.8,sz:2});D.edge()}},

{id:'lanterns',no:15,kc:1367,name:'一万盏河灯',cap:'灯往上游漂，像要回到放它们的人手里',bg:'#22363a',air:{wind:1,kind:'rain',amt:.02},
 at:{vera:[-52,1],lin:[28,-1],qin:[-130,1],lu:[112,-1],shen:[-206,1],eino:[196,-1],cat:[66,-1,3]},light:{lo:'#5a5444',hi:'#8a9484',rim:'#ffd08c',rk:.4},
 init(D){const R=D.R;D.m.l=Array.from({length:520},()=>{const u=Math.pow(R(),2.35),y=341+u*112,q=R();return{y,p:pr(y),x:(R()-.5)*1500,k:q<.46?1:q<.64?0:q<.78?5:q<.90?3:q<.95?2:4,v:.7+.6*R(),f:R()*6}}).sort((a,b)=>a.y-b.y)},
 draw(D){const t=D.t,g=D.g,M=D.m,C=['#ffcf88','#ffe8b8','#f0a070','#fff4dc','#e8c890','#ffb878'];D.lay('sky');D.lay('far');D.lay('near');D.mirror(340,640,{a:.66,tint:'#142428',amp:.7,sp:.7});D.glow(0,372,.3,240,'#c88a4c',.24,1.7,44);
  // 水纹往左走
  for(let i=0;i<70;i++){const y=344+((i*53)%106),p=pr(y),x=((i*131-t*(5+i%4)*p*2.4)%1000+1000)%1000-500;g.globalAlpha=.22+.14*sin(t+i);D.dot('#a8b8a0',x,y,p,round(3+p*16),1)}g.globalAlpha=1;
  let bt=0;const boat=()=>{const x=((t*-5.4+260)%1100+1100)%1100-550,y=392+sin(t*.7),X=D.M(x,.55),l=D.L.boat,Y=round(y-D.top);g.save();g.globalAlpha=.4;g.translate(0,Y*2+2);g.scale(1,-1);g.drawImage(l.im,(floor(t*1.2)%4)*l.w,0,l.w,l.h,X-l.ax,Y-l.ay,l.w,l.h);g.restore();D.spr('boat',floor(t*1.2),x,y,.55);D.glow(x-57,y-28,.55,22,'#ffb868',.7)};
  for(const q of M.l){if(!bt&&q.y>392){bt=1;boat()}const W=1500*(.35+q.p*.75),x=((q.x+t*q.v*(3+q.p*9)+W/2)%W+W)%W-W/2,b=sin(t*1.3+q.f)*.5*q.p,X=D.S.camX(x,1.9*q.p);if(X<-16||X>D.W+16)continue;const y=q.y+b,c=C[q.k];
   if(q.y<354){D.dot(c,x,y,q.p,1,1);g.globalAlpha=.35;D.dot(c,x,y+1,q.p,1,2);g.globalAlpha=1}else if(q.y<370){D.dot(c,x,y-1,q.p,2,2);g.globalAlpha=.35;D.dot(c,x+(floor(t*3+q.f)&1),y+1,q.p,1,4);g.globalAlpha=1}
   else{const n=q.y<392?'ls':q.y<424?'lm':'ll',h=n==='ls'?6:n==='lm'?11:17;g.globalAlpha=.30;for(let j=0;j<h;j+=1)D.dot(c,x-h*.28+sin(t*2.2+j*.8+q.f)*1.2,y+2+j,q.p,round(h*.56*(1-j/h*.5)),1);g.globalAlpha=1;D.spr(n,q.k,x,y,q.p);D.glow(x,y-h*.4,q.p,round(h*1.5),C[q.k],.30+.06*sin(t*6+q.f),1.7)}}
  D.lay('stage');D.flick([[-383,FOOT-44,1],[336,FOOT-40,2]],1,30,'#ffb868',.5,.5);D.folk();D.dust('f',{n:20,c:'#d8f0a8',a:.9,vx:2,vy:-1,y0:260,y1:470,p:.9,sz:2,sway:16});D.edge()}},

{id:'train',no:16,flat:2,folk:'t',half:780,max:330,kc:1455,name:'海上夜车',cap:'铁轨在水底下，火车没有减速',bg:'#0c1a22',air:{wind:8},
 // 露台只有两米九宽：前后三排，一排两个人。每人离镜头多远（米）见 tools/art/dream.mjs 的 FAR
 at:(()=>{const F={vera:[-.95,1,10.9],qin:[.95,-1,10.9],lin:[-.40,1,12.9],lu:[.42,-1,12.9],eino:[-1.02,1,15.6],shen:[1.02,-1,15.6]},o={};for(const k in F){const [x,d,z]=F[k];o[k]=[round(x*620/z),d,round(HZ+3.435*620/z)-FOOT]}o.cat=[-3,1,21];return o})(),light:{lo:'#5a5040',hi:'#a89a78',rim:'#ffd898',rk:.42},
 // 水面比露台低一米：离镜头 z 米的水在画面上的高度
 sea:z=>HZ+620*4.485/z,
 init(D){const R=D.R;D.m.i=Array.from({length:14},(_,i)=>({z:40+i*43,x:(i&1?1:-1)*(14+R()*52),k:[0,2,1,3,4,0,3,2,1,0,3,4,2,3][i]}));D.m.f=Array.from({length:300},(_,i)=>({z:12+R()*120,s:i&1?1:-1,w:R()*R()*R(),q:R()*6}))},
 draw(D){const t=D.t,g=D.g,V=6.2,Y0=this.sea;D.lay('sky');if((t+3)%11<.9){const u=((t+3)%11)/.9,x=-300+floor(t/11)*197%640,y=110+floor(t/11)*31%70;for(let i=0;i<34;i++){g.globalAlpha=max(0,(1-i/34)*(1-u));D.dot('#e8f4f4',x+u*90-i*1.5,y+u*34-i*.56,1)}g.globalAlpha=1}
  D.mirror(292,640,{a:.80,tint:'#0c1c24',amp:.45,sp:.8});
  // 小岛、小站、灯塔，一座一座退到后面去
  const I=[...D.m.i];for(const q of I){q.z+=V*D.dt;if(q.z>640){q.z=40;q.x=(D.R()<.5?1:-1)*(16+D.R()*46);q.k=D.R()*5|0}}I.sort((a,b)=>b.z-a.z);for(const q of I){const f=620/q.z,Y=Y0(q.z),X=q.x*f,n=f>9?0:f>5?1:2,k=round(cl(f/[14,7,3.6][n],.6,1.6)*16)/16,a=q.z<50?(q.z-40)/10:1;g.save();const l=D.L['i'+n],Xp=D.M(X,1),Yp=round(Y-D.top);g.globalAlpha=.42*a;g.translate(0,Yp*2);g.scale(1,-1);g.drawImage(l.im,q.k*l.w,0,l.w,l.h,Xp-l.ax*k,Yp-l.ay*k,l.w*k,l.h*k);g.restore();D.spr('i'+n,q.k,X,Y,1,{k,a});if(q.k===1&&n<2){D.beam(X,Y-l.h*k*.80,1,sin(t*.6+q.x)>0?PI/2:-PI/2,.05,abs(sin(t*.6+q.x))*200,'#ffe0a0',.10*a)}}
  // 水底下的枕木和铁轨，一行一个远近
  for(let y=max(HZ+6,D.top);y<470;y++){const z=2781/(y-HZ),X=D.X(0,1),Y=y-D.top,f=620/z,k=((z-t*V)/.95%1+1)%1,a=cl((y-HZ-5)/40,0,1);if(k<.45){g.globalAlpha=.50*a;g.fillStyle='#1a2a2c';const w=round(1.35*f);g.fillRect(X-w,Y,w*2,1);g.globalAlpha=.30*a;g.fillStyle='#5a6c64';if(k<.10)g.fillRect(X-w,Y,w*2,1)}g.globalAlpha=.85*a;const r=max(1,round(.075*f)),x=round(.75*f),s=round(sin(t*2+y*.6)*.6);g.fillStyle='#8fa8a0';g.fillRect(X-x+s,Y,r,1);g.fillRect(X+x+s-r,Y,r,1)}g.globalAlpha=1;
  // 车身两侧推开的水，到了后面合不拢，拖成两道
  for(const q of D.m.f){q.z+=V*D.dt;if(q.z>132)q.z-=120;const z=q.z,f=620/z,y=Y0(z),u=(z-12)/120,x=q.s*(2.15+.19*(z-10)+q.w*(1.1+.13*z))*f;g.globalAlpha=(.66*(1-q.w*.7))*(1-u*u)*(.62+.38*sin(t*2.6+q.q));if(g.globalAlpha>.04)D.dot('#b8d0c8',x,y,1,max(1,round(f*(.14+.30*q.w))),f>30&&q.w<.4?2:1)}g.globalAlpha=1;
  // 右边的电线杆、左边的里程桩，一根一根退远
  const Q=[];for(let i=0;i<16;i++)Q.push(((i*27+t*V)%432)+11);Q.sort((a,b)=>b-a);let L=null;for(const z of Q){const f=620/z,X=4.6*f,b=Y0(z),T=HZ-f*3.1,w=max(1,round(f*.13)),m=(z*1+6)%432,x2=-3.6*f;D.line('#1a2426',X,b,X,T,1,w);D.line('#1a2426',X-f*.8,T+f*.5,X+f*.8,T+f*.5,1,max(1,w>>1));g.globalAlpha=.35;D.line('#1a2426',X,b,X,b+(b-T)*.9,1,w);g.globalAlpha=1;
   if(f<44){const h=round(f*.95),v=max(1,round(f*.17));D.dot('#a8a890',x2,b-h,1,v,h);D.dot('#9a3436',x2,b-h+round(h*.18),1,v,max(1,round(h*.16)));g.globalAlpha=.3;D.dot('#a8a890',x2,b,1,v,round(h*.8));g.globalAlpha=1}
   const c=[-1,1].map(s=>[X+s*f*.7,T+f*.4]);if(L)for(const j of[0,1]){const [x0,y0]=L[j],[x1,y1]=c[j],n=max(6,round(abs(x1-x0)/3)),O=D.M(0,1);g.fillStyle='#22302f';let q=null;for(let i=0;i<=n;i++){const u=i/n,e=u*u*.5+u*.5,X2=O+lerp(x0,x1,e),Y2=lerp(y0,y1,e)+sin(u*PI)*f*.35-D.top;if(q){const m=max(1,round(abs(X2-q[0])));for(let a=0;a<m;a++)g.fillRect(round(lerp(q[0],X2,a/m)),round(lerp(q[1],Y2,a/m)),1,1)}q=[X2,Y2]}}L=c}
  D.bob=(sin(t*7.1)+sin(t*4.3)>1.25?1:0)+(sin(t*.7)*.6);D.S.home(1);const by=round(D.bob);
  // 灯：三道拱，左右各一盏，近的大远的小；光落在车边的水上
  for(const s of[-1,1])D.glow(s*132+sin(t*1.7)*2,484,1,74,'#b87838',.30,1.5,34);
  D.lay('stage',{dy:by});for(const z of[16.5,13.2,9.9]){const f=620/z;for(const s of[-1,1])D.glow(s*1.87*f+sin(t*2.2+z)*.6,HZ+.385*f+by,1,round(f*.62),'#ffc070',.60+.05*sin(t*9+z),1.6)}D.glow(0,HZ-.985*37.6+by,1,15,'#e8483c',.5+.12*sin(t*1.9),1.6);
  D.folk();D.dust('w',{n:20,c:'#ffe8c0',a:.35,vx:-30,vy:2,y0:180,y1:470,p:1,sway:3});D.edge()}}
];

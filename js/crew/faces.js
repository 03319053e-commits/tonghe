// 名册上的半身像：48×48，逐点算出来。face(谁,状态) 返回 RGBA；状态 0 平常 1 眨眼 2 说话
const W=48,H=48,cl=(v,a,b)=>v<a?a:v>b?b:v;
const hx=s=>s.split(' ').map(h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]);
// 每种材质一条由暗到亮的色带，暗部偏冷、亮部偏暖
const R={fair:hx('5b3030 8a4f42 b87a5e d8a17c edc49d fbe3c4'),tan:hx('4b2824 74412f a3674a c78d66 e0b088 f3d0a9'),pink:hx('5e3236 8d5148 bd8068 dba78a efc9aa fde6cd'),
 black:hx('0d0c12 191720 292631 3d3947 575263 7d788a'),brown:hx('1a0f0c 2f1c14 4a2e1f 6a452e 8c6143 b3845e'),slate:hx('12161c 1f262f 303a46 46535f 62717c 8a989f'),grey:hx('33383f 535b62 7a838a a2abaf c8cfd0 eef1ef'),silver:hx('4a4a52 72727a 9c9ca2 c3c3c4 e2e1dc fbfaf4'),beard:hx('24120c 41231a 633a28 86553a a97452 c99a74'),
 navy:hx('0e1524 182338 263a57 385577 53769b 82a3bf'),khaki:hx('241f12 3d3620 5c5333 7d734b 9f956a c2b98f'),coat:hx('4c5158 757c82 a3a9ab c9cdcb e6e8e3 fbfbf6'),red:hx('360e10 5c1a1a 8a2c26 b34636 d26a50 ec9a78'),teal:hx('0b1f24 14343a 215257 33757a 509a9b 82c2bd'),scarf:hx('3f0c0e 6e1815 a02a1e cc4730 e8704e f8a37c'),
 metal:hx('15181b 282d31 454c51 6d767b 9ba5a8 d3dad9'),amber:hx('5a2c0a 8c4a10 c27620 e8a03a ffc764 ffe7a6'),brass:hx('3d2a0e 6b4c1a 9c7429 c99f42 e8c76c fdeba8'),cream:hx('6b6350 958c72 bfb596 ddd4b5 f0e9d0 fffbec'),green:hx('0f2418 1b3d29 2c5e40 43835b 66a97c 9bd0a8'),fur:hx('4a1f0c 7a3514 ad5420 d6772f f0a052 ffcb8a'),wall:hx('1b2422 222d2a 2a3733 32413c 3b4c46 465a52'),wood:hx('3a2414 5c3b20 82582f a87a45 c79c63 e2c08a')};
const h2=(x,y,s=0)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147482647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
class P{constructor(){this.d=new Uint8ClampedArray(W*H*4)}
  // l 0..5，可带小数，抖动到整级
  set(x,y,r,l,k=.5){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const v=cl(Math.floor(l+B4[(y&3)*4+(x&3)]*k+.5),0,5),c=R[r][v],i=(y*W+x)*4;this.d[i]=c[0];this.d[i+1]=c[1];this.d[i+2]=c[2];this.d[i+3]=255}
  rgb(x,y,c){const i=((y|0)*W+(x|0))*4;if(x<0||y<0||x>=W||y>=H)return;this.d[i]=c[0];this.d[i+1]=c[1];this.d[i+2]=c[2];this.d[i+3]=255}
  rect(x,y,w,h,r,l){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,r,typeof l==='function'?l(i,j):l,0)}
  ell(cx,cy,rx,ry,r,l,ok){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const u=(x+.5-cx)/rx,v=(y+.5-cy)/ry;if(u*u+v*v>1||(ok&&!ok(x,y,u,v)))continue;this.set(x,y,r,typeof l==='function'?l(u,v,x,y):l)}}
  poly(p,r,l){let a=99,b=-9;for(const q of p){a=Math.min(a,q[1]);b=Math.max(b,q[1])}for(let y=Math.floor(a);y<=b;y++){const c=y+.5,X=[];for(let i=0;i<p.length;i++){const s=p[i],e=p[(i+1)%p.length];if((s[1]<=c)!==(e[1]<=c))X.push(s[0]+(c-s[1])/(e[1]-s[1])*(e[0]-s[0]))}X.sort((m,n)=>m-n);for(let i=0;i+1<X.length;i+=2)for(let x=Math.round(X[i]);x<Math.round(X[i+1]);x++)this.set(x,y,r,typeof l==='function'?l(x,y):l)}}
  line(x0,y0,x1,y1,r,l){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)this.set(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),r,l,0)}}
// 光从左上的吊灯来，右侧有一点窗光
const lit=(u,v,b=3)=>b-u*1.15-v*1.05+(u>.72?.9:0);
const back=p=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){let l=1.9+(20-Math.hypot(x-13,y-6))*.055+(h2(x>>1,y>>1,3)-.5)*.7;if(y%16===15||(x+((y>>4)&1)*12)%24===23)l-=.9;p.set(x,y,'wall',l,.9)}};
const bust=(p,r,b=2.4,w=19,top=38)=>{for(let y=top;y<H;y++){const t=(y-top)/(H-top),q=Math.min(w+3,9+(w-9)*Math.pow(t,.42)+t*3);for(let x=-Math.round(q);x<=q;x++)p.set(24+x,y,r,b-x/q*1.2-(y===top?-.9:0)+(h2(x,y>>1,7)-.5)*.5)}};
const neck=(p,s,w=5)=>{for(let y=31;y<41;y++)for(let x=-w;x<=w;x++)p.set(24+x,y,s,2.1-x/w*.8-(y<36?1.2-(y-31)*.18:0))};
// 脸：每行半宽由颧骨、下巴两个宽度插出来
const head=(p,s,{top=11,chin=34,cheek=10,jaw=6,b=3.2}={})=>{const wd=y=>{const t=(y-top)/(chin-top);return t<.22?cheek*Math.sqrt(1-((.22-t)/.22)**2*.62):t<.58?cheek:cheek+(jaw-cheek)*Math.pow((t-.58)/.42,1.35)-(t>.93?(t-.93)*28:0)};for(let y=top;y<=chin;y++){const w=wd(y),v=(y-(top+chin)/2)/((chin-top)/2);for(let x=-Math.round(w);x<=w;x++)p.set(24+x,y,s,lit(x/w,v*.72,b),.55)}return wd};
const ears=(p,s,y=22,x=10)=>{for(const k of[-1,1]){p.rect(24+(k<0?-x-1:x),y,2,5,s,k<0?3:2);p.set(24+k*x,y+2,s,1,0)}};
const eyes=(p,o,{y=22,dx=5,c='black',w=2,lash=0}={},st)=>{for(const k of[-1,1]){const x=24+k*dx-(k<0?1:0);if(st===1){p.rect(x-1,y+1,3,1,o,1);continue}p.rect(x-1,y,3,2,'cream',4);p.rect(x-(k<0?0:1)+(w>2?0:0),y,w,2,c,0);p.set(x-(k<0?0:1),y,'cream',5,0);p.rect(x-1,y-1,3,1,lash?'black':o,lash?0:1);if(lash)p.set(x+(k<0?-2:2),y-1,'black',1,0)}};
const nose=(p,s,y=26)=>{p.set(23,y-2,s,4.4,0);p.set(23,y-1,s,4.6,0);p.set(24,y,s,4,0);p.set(23,y,s,4.8,0);p.set(25,y,s,1.6,0);p.set(22,y+1,s,1.8,0);p.set(24,y+1,s,1.6,0);p.set(25,y-1,s,2.2,0)};
const mouth=(p,s,st,{y=30,w=3,smile=0}={})=>{if(st===2){p.rect(24-w+1,y,w*2-2,3,'scarf',0);p.rect(24-w+1,y,w*2-2,1,'cream',4);p.rect(24-w+2,y+2,w*2-4,1,'scarf',2)}else{p.rect(24-w,y,w*2,1,s,1);if(smile){p.set(24-w-1,y-1,s,1,0);p.set(24+w,y-1,s,1,0)}p.rect(24-w+1,y+1,w*2-2,1,s,2.4)}};
const brow=(p,r,l,{y=19,dx=5,w=4,t=0}={})=>{for(const k of[-1,1])for(let i=0;i<w;i++)p.set(24+k*(dx-1.5+i)-(k<0?1:0),y+(i===0?t:0)+(i===w-1?1:0),r,l,0)};
const D={
 qin(p,st){back(p);bust(p,'navy',2.5,20);neck(p,'tan',6);for(const k of[-1,1])p.poly([[24+k*2,38],[24+k*9,37],[24+k*7,44],[24+k*3,45]],'navy',k<0?3.6:2.4);p.rect(22,39,4,3,'cream',4);p.rect(23,41,2,7,'slate',2);for(const y of[42,46])p.rect(29,y,2,2,'brass',4);p.rect(5,42,7,2,'brass',3);p.rect(36,42,7,2,'brass',2);
  ears(p,'tan',22,10);head(p,'tan',{top:10,chin:35,cheek:10,jaw:7.6,b:3});
  p.ell(24,14.5,11,8,'grey',(u,v)=>3.6-u*1.1-v*1.2+(h2(u*20,v*9,2)-.5),(x,y,u,v)=>y<12.6+Math.abs(x-24)*.12||Math.abs(x-24)>9.2&&y<23);p.rect(13,17,2,7,'grey',2.6);p.rect(33,17,2,7,'grey',2);
  for(const x of[20,24,28])p.set(x,16,'tan',2,0);p.rect(19,17,10,1,'tan',2.2);brow(p,'grey',4,{y:19,w:5,t:-1});eyes(p,'tan',{y:22},st);for(const k of[-1,1]){p.rect(24+k*5-2,25,4,1,'tan',1.8);p.set(24+k*9-(k<0?0:1),23,'tan',1.6,0)}
  nose(p,'tan',27);p.rect(19,30,10,2,'grey',(i,j)=>3.4-j*1.2-i*.12);p.set(18,31,'grey',2);p.set(29,31,'grey',2);p.rect(22,29,4,1,'grey',2.4);if(st===2)p.rect(21,32,6,2,'scarf',0);else p.rect(21,32,6,1,'tan',1);p.set(18,28,'tan',1.7,0);p.set(29,28,'tan',1.4,0);p.rect(22,35,4,1,'tan',1.6)},
 lin(p,st){back(p);for(let y=26;y<46;y++)for(let x=0;x<5;x++)p.set(35+x-(y>38?1:0)+Math.sin(y*.3),y,'black',2.4-x*.4+(h2(x,y>>1,4)-.5));bust(p,'khaki',3,17);neck(p,'fair',4);p.rect(17,38,15,4,'khaki',(i,j)=>4-i*.15-j*.5);for(let i=17;i<32;i+=2)p.rect(i,39,1,3,'khaki',1.6);
  p.ell(24,20,12.6,13,'black',(u,v)=>2-u*.8-v*1.1);head(p,'fair',{top:12,chin:34,cheek:10,jaw:5.6,b:3.7});
  // 刘海与发顶的高光
  p.ell(24,15,12,8.4,'black',(u,v,x)=>2.2-u*.9-v*1+(v>-.5&&v<-.18&&u<.5?1.5:0)+(h2(x,1,6)-.5)*.6,(x,y)=>y<18.6+Math.sin((x-24)*.62)*1.6-Math.abs(x-21)*.10);p.rect(13,18,2,11,'black',1.6);p.rect(33,18,2,11,'black',1);
  for(const x of[17,31])p.rect(x-1,27,3,1,'scarf',4.6);brow(p,'black',1.6,{y:20,w:3});eyes(p,'fair',{y:22,w:3,lash:1},st);if(st!==1)for(const k of[-1,1])p.set(24+k*5-(k<0?1:1),23,'brown',2,0);nose(p,'fair',27);mouth(p,'fair',st,{y:30,w:2,smile:1});
  // 耳机
  for(let x=-13;x<=13;x++){const y=17-Math.sqrt(Math.max(0,1-(x/13.4)**2))*12.6;p.set(24+x,y,'metal',3.6-x*.09,0);p.set(24+x,y+1,'metal',1.8,0)}for(const k of[-1,1]){p.rect(k<0?9:34,17,5,11,'metal',(i,j)=>(k<0?2.6:1.8)-j*.12+(j===0?1.4:0));p.rect(k<0?13:34,18,1,9,'amber',k<0?3:2);p.rect(k<0?10:36,20,2,5,'metal',k<0?4:3)}},
 shen(p,st){back(p);bust(p,'coat',3.6,18);neck(p,'pink',4);p.poly([[19,37],[24,46],[29,37]],'cream',4);p.poly([[17,37],[21,37],[24,47],[20,48],[14,40]],'coat',4.6);p.poly([[31,37],[27,37],[24,47],[28,48],[34,40]],'coat',2.6);p.poly([[23,39],[26,39],[27,48],[22,48]],'green',(x)=>x<24?2.6:1.6);p.rect(33,43,6,1,'coat',1);p.line(35,38,35,43,'amber',4);p.line(37,39,37,43,'navy',3);
  ears(p,'pink',22,9);head(p,'pink',{top:9,chin:36,cheek:9,jaw:5,b:3.5});
  p.ell(23.6,14,10.6,8.4,'slate',(u,v,x)=>2.7-u*1-v*1.2+(h2(x,2,8)-.5)*.8,(x,y)=>y<13.2+(x>19?(x-19)*.10:(19-x)*.55)||x<15.4&&y<20||x>32.4&&y<21);p.line(19,8,20,14,'slate',4);
  brow(p,'slate',1.6,{y:19,w:4});eyes(p,'pink',{y:22},st);for(const k of[-1,1])p.rect(24+k*5-2,24,4,1,'pink',2.1);
  for(const k of[-1,1])for(let a=0;a<40;a++){const t=a/40*6.283;p.set(24+k*5-(k<0?.6:0)+Math.cos(t)*3.7,22.7+Math.sin(t)*3.5,'metal',a>20?4.4:2.4,0)}p.rect(23,22,2,1,'metal',3);p.set(20,21,'cream',5,0);
  nose(p,'pink',27);mouth(p,'pink',st,{y:31,w:3});p.rect(20,28,1,2,'pink',2.4);
  p.line(33,16,40,13,'amber',4);p.line(33,17,40,14,'amber',2);p.set(41,13,'cream',4,0);p.set(42,12,'black',0,0)},
 vera(p,st){back(p);p.ell(30.5,8.5,6.4,5.6,'silver',(u,v,x,y)=>3.6-u*1.1-v*1.3-(Math.floor(Math.hypot(u,v)*3.4)%2?.9:0));p.line(21,2,41,13,'wood',4);p.line(21,3,41,14,'wood',2);p.rect(20,1,2,3,'scarf',3);p.rect(40,12,3,3,'scarf',2);
  bust(p,'red',2.8,19);for(let y=40;y<H;y++)for(let x=4;x<44;x++){const q=((x+2)%8),r=(y-40)%8;if((r===1&&q===3)||(r===3&&(q===1||q===3||q===5))||(r===2&&(q===2||q===4))||(r===4&&(q===2||q===4))||(r===5&&q===3))if(p.d[(y*W+x)*4]>60)p.set(x,y,'cream',4-(x-14)*.05,0)}
  neck(p,'pink',5);p.rect(17,36,14,4,'red',(i,j)=>4.2-i*.16-j*.5);for(let i=17;i<31;i+=2)p.rect(i,37,1,3,'red',1.4);
  ears(p,'pink',23,10);head(p,'pink',{top:12,chin:35,cheek:10.4,jaw:6.6,b:3.7});
  p.ell(24,15.5,11.8,8.6,'silver',(u,v,x)=>3.7-u*1.1-v*1.1+(Math.floor((x+v*4)*.8)%3===0?-.9:0),(x,y)=>y<12+Math.abs(x-24)*.55||Math.abs(x-24)>9.6&&y<22);
  brow(p,'silver',2.4,{y:20,w:4,t:1});eyes(p,'pink',{y:23,c:'navy'},st);for(const k of[-1,1]){p.rect(24+k*5-2,25,4,1,'pink',2);p.set(24+k*9-(k<0?0:1),24,'pink',1.8,0);p.set(24+k*9-(k<0?0:1),22,'pink',1.8,0);p.rect(24+k*7-1,28,3,1,'scarf',4.8)}
  for(const k of[-1,1])for(let a=0;a<44;a++){const t=a/44*6.283;p.set(24+k*5-(k<0?.6:0)+Math.cos(t)*4,24.6+Math.sin(t)*3.3,'brass',a>22?4.4:2.6,0)}p.rect(23,24,2,1,'brass',3);for(let i=0;i<9;i++){p.set(14-(i>4?0:.0),25+i,'brass',3+(i&1),0);p.set(34,25+i,'brass',2+(i&1),0)}
  nose(p,'pink',28);mouth(p,'pink',st,{y:31,w:3,smile:1});p.set(19,29,'pink',2,0);p.set(28,29,'pink',1.8,0)},
 eino(p,st){back(p);bust(p,'khaki',2.6,21,37);p.rect(23,40,2,8,'khaki',.6);p.rect(26,41,2,2,'brass',4);p.rect(26,46,2,2,'brass',3);for(const k of[-1,1])p.poly([[24+k*1,40],[24+k*11,37],[24+k*13,43],[24+k*3,46]],'khaki',k<0?3.6:2);
  head(p,'tan',{top:13,chin:33,cheek:10.6,jaw:8,b:2.9});
  // 大胡子
  for(let y=26;y<=41;y++){const w=y<30?11:y<36?10.6-(y-30)*.35:8.5-(y-36)*1.5;for(let x=-Math.round(w);x<=w;x++){if(y<29&&Math.abs(x)<8.6-(y-26)*1.2)continue;p.set(24+x,y,'beard',2.9-x/w*1.1-(y-30)*.05+(h2(x>>0,y>>1,5)-.5)*1.7)}}
  p.rect(19,29,10,2,'beard',(i,j)=>3.8-i*.14-j*.8);if(st===2)p.rect(21,31,6,3,'scarf',0);else p.rect(21,31,6,1,'beard',.4);
  brow(p,'beard',2.4,{y:20,w:4});eyes(p,'tan',{y:22,c:'navy'},st);for(const k of[-1,1])p.rect(24+k*5-2,24,4,1,'tan',1.7);nose(p,'tan',27);p.set(22,27,'scarf',4,0);p.set(23,27,'scarf',4.6,0);
  // 护耳皮帽
  p.ell(24,10,13.4,9.6,'navy',(u,v)=>2.9-u*1-v*1.1,(x,y)=>y<14);for(let y=11;y<19;y++)for(let x=-14;x<=14;x++){if(Math.abs(x)>14-Math.abs(y-14.5)*.22)continue;p.set(24+x,y,'brown',3.2-x*.07-(y-11)*.22+(h2(x,y,9)-.5)*2)}
  for(const k of[-1,1])for(let y=17;y<32;y++)for(let x=0;x<5;x++){if(y>28&&(x<1||x>3))continue;p.set(k<0?9+x:34+x,y,'brown',(k<0?3.2:2.2)-(y-17)*.06+(h2(x,y,k+4)-.5)*2)}p.rect(22,4,4,5,'brass',(i,j)=>4.4-i*.5-j*.3)},
 lu(p,st){back(p);bust(p,'teal',2.9,19);for(let y=41;y<H;y+=4)for(let x=4;x<44;x++)if(p.d[(y*W+x)*4+1]>30&&p.d[(y*W+x)*4]<130)p.set(x,y,'teal',1,0);neck(p,'fair',4);
  for(let y=35;y<42;y++)for(let x=-10;x<=10;x++){if(Math.abs(x)>8+(y-35)*.4)continue;p.set(24+x,y,'scarf',3.4-x*.09-(y-35)*.24-(((x+40)%4)===0?1.1:0))}p.poly([[27,41],[33,40],[35,48],[29,48]],'scarf',(x,y)=>2.8-(y%3===0?1:0));
  ears(p,'fair',22,10);head(p,'fair',{top:11,chin:34,cheek:9.6,jaw:5.4,b:3.6});
  p.ell(24,14.4,11.4,8.6,'brown',(u,v,x)=>1.9-u*.9-v*1.2+(v>-.6&&v<-.3&&u<.4?1.4:0)+(h2(x,3,6)-.5)*.9,(x,y)=>y<16.4+Math.sin((x-19)*.9)*2.1-(x>27?(x-27)*.2:0)||Math.abs(x-24)>9.4&&y<21);
  for(const[x0,x1,y]of[[22,30,6],[22,30,5],[24,30,4],[26,31,3],[28,31,2],[30,31,1]])for(let x=x0;x<=x1;x++)p.set(x,y,'brown',2.9-(x-x0)*.22);p.rect(19,5,2,2,'brown',2.6);p.set(18,4,'brown',2.6,0);
  brow(p,'brown',1,{y:18,w:4,t:1});eyes(p,'fair',{y:22,w:3},st);for(const k of[-1,1]){const x=24+k*5-(k<0?1:0);for(let i=-4;i<=4;i++){p.set(x+i*.92,19,'black',1.4,0);p.set(x+i*.92,26,'black',.6,0)}for(let i=20;i<26;i++){p.set(x-4,i,'black',1.2,0);p.set(x+4,i,'black',.6,0)}p.set(x-3,20,'cream',5,0);p.set(x-2,20,'cream',4,0)}p.rect(23,21,2,1,'black',1.4);
  nose(p,'fair',28);if(st===2)mouth(p,'fair',2,{y:30,w:3});else{p.rect(20,30,8,1,'fair',.8);p.rect(21,31,6,1,'cream',5);p.rect(21,32,6,1,'fair',1);p.set(19,29,'fair',1,0);p.set(28,29,'fair',1,0)}},
 cat(p,st){back(p);p.ell(24,50,18,15,'fur',(u,v,x,y)=>2.8-u*1-v*.6-(Math.floor(Math.abs(x-24)*.5+y*.3)%4===0?1.2:0));p.ell(24,47,8,9,'cream',(u,v)=>4-u*.8-v*.4);
  for(const k of[-1,1]){p.poly([[24+k*5,14],[24+k*14,3],[24+k*16,21]],'fur',k<0?3.6:2.6);p.poly([[24+k*8,14],[24+k*13,7],[24+k*13.6,18]],'scarf',k<0?4:3)}
  p.ell(24,23,16,12.6,'fur',(u,v)=>3.6-u*1-v*.9);for(const[x0,y0,x1,y1]of[[24,11,24,16],[20,11,21,15],[28,11,27,15],[8,22,13,23],[9,27,14,26],[40,22,35,23],[39,27,34,26]])p.line(x0,y0,x1,y1,'fur',1);
  p.ell(20,29,5.6,4.6,'cream',4.6);p.ell(28,29,5.6,4.6,'cream',4);p.ell(24,32,5,3.2,'cream',4.2);
  for(const k of[-1,1]){const x=24+k*7;if(st===1){p.line(x-3,22,x,24,'fur',0);p.line(x,24,x+3,22,'fur',0)}else{p.ell(x,22,4,3.8,'green',(u,v)=>4.4-u*.5-v*.8);p.ell(x,22,1.4,3.4,'black',0);p.set(x-1,20,'cream',5,0);for(let i=-4;i<=3;i++)p.set(x+i,18+(Math.abs(i+.5)>2?1:0),'fur',.4,0)}}
  p.rect(22,26,4,1,'scarf',3.4);p.rect(23,27,2,1,'scarf',2.6);if(st===2){p.rect(22,29,4,4,'scarf',0);p.rect(22,29,1,1,'cream',5);p.rect(25,29,1,1,'cream',5)}else{p.line(24,28,24,29,'fur',.6);p.line(21,30,23,30,'fur',.8);p.line(25,30,27,30,'fur',.8);p.set(20,29,'fur',.8,0);p.set(28,29,'fur',.8,0)}
  for(const k of[-1,1])for(const j of[0,2,4])p.line(24+k*9,28+j*.7,24+k*17,26+j*1.7,'cream',4);
  for(let x=-12;x<=12;x++)p.rect(24+x,36+Math.round(Math.sqrt(Math.max(0,1-(x/13)**2))*2.4),1,2,'scarf',3-x*.06);p.ell(24,41,2.6,2.6,'brass',(u,v)=>4.4-u*1.4-v*1.6);p.rect(23,42,2,1,'brass',.6)}};
export const FW=W,FH=H;
export function face(id,st=0){const p=new P();D[id]?.(p,st);return p.d}

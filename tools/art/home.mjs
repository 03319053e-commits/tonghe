// 生成 assets/home/f-*.bin：下了班的人。一人一份，三套衣服（h 家常 p 睡衣 r 浴袍），身子和头分开画，跟控制室里一个办法拼起来；d-0..3.bin 是值班的衣服，六个人一份，冷热四档。
// node tools/art/home.mjs [只画哪些，如 lu,lin,guest,d1]
import fs from 'node:fs';import zlib from 'node:zlib';import os from 'node:os';import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {Rig,shoot,ink} from './chibi.mjs';import * as F from './folk.mjs';import * as C from './cat.mjs';import {QUILT} from './casual.mjs';
const {round,max,min,cos,PI,abs,floor}=Math,mod=(a,n)=>((a%n)+n)%n,VW=136,VH=156,OX=66,OY=140,B='body',H='head',O='over';
// —— 新姿势：肘、手的位置 ——
const A={behind:{e:[13.4,8,-4],h:[4,5.6,-10.4],n:'mitt'},hip:{e:[17.6,9.4,-1],h:[11.6,3.6,3],n:'mitt'},
 stirA:{e:[16.6,9.4,3.4],h:[17.6,11.4,13.6],n:'grip'},stirB:{e:[16.2,9.8,4.4],h:[13.4,12.4,15.6],n:'grip'},near:{e:[15.6,8,3],h:[13,8.6,13.4],n:'mitt'},
 washA:{e:[17,9,3],h:[14.6,7.4,14],n:'mitt'},washB:{e:[16.4,10,4],h:[9.6,9.4,16],n:'mitt'},chopA:{e:[17,9.4,2],h:[16.4,8.4,14],n:'grip'},chopB:{e:[17.6,12.4,2],h:[17,14.4,12],n:'grip'},
 hangA:{flat:1,e:[17.6,24,-2],h:[13.4,40,-2],n:'back'},hangB:{flat:1,e:[17.8,23,-2],h:[10,37.6,-2],n:'back'},
 eatA:{e:[14.8,8.6,5],h:[7,13.4,19.6],n:'pen'},eatB:{e:[16,12.6,7],h:[7.2,21.6,20.6],n:'pen',over:1},bowl:{e:[14.4,7.4,4],h:[5.4,10.6,18.6],n:'lap'},
 book:{e:[14.4,7,4],h:[8.6,9.4,18.4],n:'grip'},bookU:{e:[14.8,8.4,5],h:[8.8,14.4,18.6],n:'grip'},news:{e:[15.6,9,5],h:[13.6,13.6,17.6],n:'grip'},turn:{e:[14.6,8.4,5],h:[4.4,12.8,20.8],n:'mitt'},
 reach:{e:[14.4,10,7],h:[8,8.6,22],n:'pen'},fold:{e:[14.6,6.4,6],h:[2,5.4,16.4],n:'mitt'},
 ironA:{e:[14.6,9,5],h:[8.4,7.4,19],n:'grip'},ironB:{e:[16.4,9,4],h:[13.4,7.4,17],n:'grip'},pat:{e:[14.4,8,4],h:[7.4,4.6,17],n:'lap'},
 brm1:{e:[13.6,11,5],h:[5,17,13.4],n:'grip'},brm2:{e:[14,7,6],h:[4.4,6.4,15.4],n:'grip'},can:{e:[14.4,8,6],h:[9.6,8.4,17.4],n:'grip'},
 low:{e:[12.6,6,7],h:[9.4,-3,15],n:'mitt'},low2:{e:[13,7,7],h:[8.4,2,17],n:'mitt'},
 cueB:{e:[15.6,17,-6],h:[10.4,10.6,-13],n:'grip'},cueF:{e:[10.4,20.6,8],h:[7,20,18.4],n:'mitt'},cueS:{e:[14.6,7,3],h:[14.6,13.4,8.4],n:'grip'},chalk:{e:[15.4,12,5],h:[13.8,25,10],n:'mitt'},
 pinA:{e:[14.6,8,5],h:[11.4,5,15],n:'mitt'},pinB:{e:[15,8.6,5],h:[11,6,15.4],n:'mitt'},
 dartA:{e:[15,14.6,9],h:[11.4,24,5],n:'pen'},dartB:{e:[11.4,15.4,11],h:[8.4,17.6,21],n:'mitt'},
 up:{flat:1,e:[15.4,25,0],h:[12.6,38.6,0],n:'back'},out:{flat:1,e:[19,16,0],h:[28,17.4,0],n:'mitt'},front:{e:[11,14.6,10],h:[8.4,14.8,19],n:'mitt'},over1:{flat:1,over:2,e:[20,24,4],h:[12,36.4,6],n:'back'},
 yawn:{flat:1,over:2,e:[21,17,6],h:[20.6,29.6,8],n:'cup'},rub:{e:[15.6,11,7],h:[7.8,25,17.6],n:'cup',over:1},
 brA:{e:[16,12,7],h:[9.8,22,20],n:'grip',over:1},brB:{e:[16.4,12.4,7],h:[11.4,22.6,19.6],n:'grip',over:1},cup:{e:[14.4,7,4.6],h:[5.8,11,18],n:'grip'},
 face:{e:[15.4,11,8],h:[6.4,23,19.6],n:'cup',over:1},comb:{flat:1,over:2,e:[21.6,20,6],h:[17.6,33.6,12],n:'cup'},tel:{flat:1,over:2,e:[20.6,14,6],h:[17,27.4,11],n:'grip'},
 gtrL:{e:[16.4,11,5],h:[17.6,15,15.4],n:'grip'},gtrR:{e:[14.6,7.6,6],h:[4,7.6,18.4],n:'mitt'},gtrR2:{e:[14.8,8.4,6],h:[4.6,9.6,18.4],n:'mitt'},
 carA:{e:[14.4,7.6,5],h:[6.6,11,19.4],n:'grip'},carB:{e:[14.6,8,5],h:[3.6,12.2,19.8],n:'grip'},carL:{e:[14.2,6.8,4.6],h:[5.6,9,18.6],n:'grip'},
 eye:{e:[14.6,12,8],h:[7.4,20,16],n:'mitt'},bench:{e:[15.4,9,5],h:[8.4,10,16],n:'pen'},bench2:{e:[15.2,8.6,5],h:[5.6,10.8,17],n:'pen'},tapA:{e:[14.6,8,4.6],h:[9,8.6,17],n:'mitt'},tapB:{e:[14.6,8.4,4.6],h:[8.4,10.4,17.4],n:'mitt'},shake:{e:[11.6,11,10],h:[6.4,11,20.4],n:'mitt'}};
const bob=i=>cos(4*PI*i/8)*1.5-.7,SQ=[[92,128,8],[74,112,10]],SEAT={seat:21,shin:7.6};
const T1={T:1};
// 一套衣服里的身子
const walk=(s,L,p='w',o={})=>{for(let i=0;i<8;i++)L.push([p+i,B,{...s,yaw:60,walk:i,bob:bob(i),...o}])};
function bodies(id,f){const dT=f[0]==='d'?+f[1]:-1,s={stand:1,...T1,...(dT>=0?{T:dT}:{fit:f})},L=[],b=(n,o)=>L.push([n,B,{...s,...o}]),bo=(n,o)=>{b(n,o);L.push([n,O,{...s,...o}])},c=(n,o)=>L.push([n,B,{...s,stand:0,...SEAT,...o}]),co=(n,o)=>{c(n,o);L.push([n,O,{...s,stand:0,...SEAT,...o}])};
  const gu=id==='guest'?{prop:'bag'}:{};walk(s,L,'w',gu);b('f0',{yaw:22,...gu});b('f1',{yaw:22,br:1,...gu});b('t0',{yaw:60,...gu});b('b0',{yaw:180,...gu});b('b1',{yaw:180,br:1,...gu});
  if(id==='guest'){bo('sal',{yaw:60,ra:'salute',...gu});b('sh',{yaw:60,ra:A.shake});return L}
  b('fa',{yaw:22,la:A.fold,ra:A.fold});b('fg0',{yaw:22,ra:'palm'});b('fg1',{yaw:22,ra:'palm2'});b('bb',{yaw:180,la:A.behind,ra:A.behind});
  if(dT>=0){bo('sal',{yaw:60,ra:'salute'});b('sh',{yaw:60,ra:A.shake});b('fh',{yaw:22,la:A.hip,ra:A.hip});bo('up',{yaw:150,ra:'up'});c('q0',{yaw:14,la:A.pat,ra:A.pat});c('q1',{yaw:14,la:A.pat,ra:A.pat,br:1});c('qg0',{yaw:14,la:A.pat,ra:'palm'});c('qg1',{yaw:14,la:A.pat,ra:'palm2'});
   // 当班中间出来吃口饭、喝口茶、接个电话，不换衣服
   c('qe0',{yaw:14,la:A.bowl,ra:A.eatA,prop:['rice','chop']});co('qe1',{yaw:14,la:A.bowl,ra:A.eatB,prop:['rice','chopup']});c('qm0',{yaw:14,ra:'mug',la:A.pat,prop:'mug'});co('qm1',{yaw:14,ra:'sip',la:A.pat,prop:'sip'});c('c0',{yaw:64,la:A.pat,ra:A.pat});c('c1',{yaw:64,la:A.pat,ra:A.pat,br:1});c('ce0',{yaw:64,la:A.bowl,ra:A.eatA,prop:['rice','chop']});co('ce1',{yaw:64,la:A.bowl,ra:A.eatB,prop:['rice','chopup']});c('cm0',{yaw:64,ra:'mug',la:A.pat,prop:'mug'});co('cm1',{yaw:64,ra:'sip',la:A.pat,prop:'sip'});c('cg0',{yaw:64,la:A.pat,ra:'palm'});c('cg1',{yaw:64,la:A.pat,ra:'palm2'});bo('ph',{yaw:22,ra:A.tel,prop:'tel'});
   if(['qin','lin','shen','vera'].includes(id))L.push(['e0',B,{yaw:150,T:dT,empty:1}],['e0',O,{yaw:150,T:dT,empty:1}]);return L}
  // 坐着：正面（桌子后头、沙发、床沿）q，侧面 c
  c('q0',{yaw:14,la:A.pat,ra:A.pat});c('q1',{yaw:14,la:A.pat,ra:A.pat,br:1});c('qm0',{yaw:14,ra:'mug',la:A.pat,prop:'mug'});co('qm1',{yaw:14,ra:'sip',la:A.pat,prop:'sip'});c('qr0',{yaw:14,la:A.book,ra:A.book,prop:'book'});c('qr1',{yaw:14,la:A.book,ra:A.turn,prop:'book'});c('qg0',{yaw:14,la:A.pat,ra:'palm'});c('qg1',{yaw:14,la:A.pat,ra:'palm2'});
  if(f==='r'){co('qd0',{yaw:14,la:'ears',ra:'ears',prop:'towel2'});return L.concat(mirror(id,f,s))}
  co('qy',{yaw:14,la:A.yawn,ra:A.rub});
  if(f==='p'){bo('kb0',{yaw:180,ra:A.brA,la:A.cup});b('kf0',{yaw:180,lean:26,la:A.washA,ra:A.washB});b('kf1',{yaw:180,lean:30,la:A.washB,ra:A.washA});L.push(['d0',B,{...s,yaw:38,solo:1,la:A.book,ra:A.book,prop:'book'}],['d1',B,{...s,yaw:38,solo:1,la:A.book,ra:A.turn,prop:'book'}],['dy',B,{...s,yaw:38,solo:1,la:A.pat,ra:A.pat}]);return L.concat(mirror(id,f,s))}
  walk(s,L,'y',{la:'carry',ra:'carry',prop:'bskt'});
  c('qe0',{yaw:14,la:A.bowl,ra:A.eatA,prop:['rice','chop']});co('qe1',{yaw:14,la:A.bowl,ra:A.eatB,prop:['rice','chopup']});c('qn0',{yaw:14,la:A.news,ra:A.news,prop:'news'});c('qw0',{yaw:14,la:A.pat,ra:'draw',write:1});c('qw1',{yaw:14,la:A.pat,ra:'draw',write:-1});c('qz',{yaw:14,lean:34,la:A.fold,ra:A.fold});c('qf',{yaw:14,la:A.fold,ra:A.fold});
  c('c0',{yaw:64,la:A.pat,ra:A.pat});c('c1',{yaw:64,la:A.pat,ra:A.pat,br:1});c('ce0',{yaw:64,la:A.bowl,ra:A.eatA,prop:['rice','chop']});co('ce1',{yaw:64,la:A.bowl,ra:A.eatB,prop:['rice','chopup']});c('cm0',{yaw:64,ra:'mug',la:A.pat,prop:'mug'});co('cm1',{yaw:64,ra:'sip',la:A.pat,prop:'sip'});c('ck0',{yaw:64,la:A.pat,ra:A.reach});c('cg0',{yaw:64,la:A.pat,ra:'palm'});c('cg1',{yaw:64,la:A.pat,ra:'palm2'});c('cr0',{yaw:64,la:A.book,ra:A.book,prop:'book'});
  // 背着身坐：窗下的书桌、工作台
  c('j0',{yaw:164,la:A.bench,ra:A.bench2});c('j1',{yaw:164,la:A.bench2,ra:A.bench});c('j2',{yaw:164,la:A.pat,ra:A.pat,br:1});
  // 背着身干活：灶、水槽、案板、晾衣绳
  b('k0',{yaw:142,ra:A.near,la:A.stirA,prop:'ladle'});b('k1',{yaw:142,ra:A.near,la:A.stirB,prop:'ladle2'});b('kw0',{yaw:166,lean:8,la:A.washA,ra:A.washB});b('kw1',{yaw:166,lean:9,la:A.washB,ra:A.washA,side:3});b('kc0',{yaw:142,lean:5,ra:A.near,la:A.chopA,prop:'cleaver'});b('kc1',{yaw:142,lean:5,ra:A.near,la:A.chopB,prop:'cleaver2'});b('kh0',{yaw:180,la:A.hangA,ra:A.hangA,prop:'cloth'});b('kh1',{yaw:180,la:A.hangB,ra:A.hangB,prop:'cloth',lo:3});
  b('i0',{yaw:14,la:A.pat,ra:A.ironA,prop:'iron'});b('i1',{yaw:14,la:A.pat,ra:A.ironB,dx:2,prop:'iron'});b('s0',{yaw:40,la:A.brm1,ra:A.brm2,prop:'broom',sw:-3,lean:5});b('s1',{yaw:40,la:A.brm1,ra:A.brm2,prop:'broom',sw:4,lean:5,twist:8});b('v0',{yaw:60,ra:A.can,prop:'can'});
  b('u0',{yaw:60,drop:-9.4,legs:SQ,lean:16,la:A.low2,ra:A.low});b('u1',{yaw:60,drop:-9.4,legs:SQ,lean:16,la:A.low2,ra:A.low2});bo('ph',{yaw:22,ra:A.tel,prop:'tel'});
  // 广播体操
  b('x0',{yaw:8,la:A.front,ra:A.front});b('x1',{yaw:8,la:A.up,ra:A.up,bob:1});b('x2',{yaw:8,la:A.out,ra:A.out,legs:[[0,0,14],[0,0,14]]});bo('x3',{yaw:8,la:A.hip,ra:A.over1,side:-16,legs:[[0,0,14],[0,0,14]]});b('x4',{yaw:8,la:A.front,ra:A.front,...(id==='shen'||id==='vera'?{drop:-4}:{drop:-7,legs:[[70,104,16],[70,104,16]]})});b('x5',{yaw:8,la:A.out,ra:A.out,bob:4});
  // 打弹子：伏在台边瞄，一送；拄着杆等；弹珠机；飞镖
  const cue=k=>R=>{R.part('cue',{ol:1,c:B});R.cone([-13,11.6,-27+k],[-12,10.8,-2+k],1.25,1.05,'leather').cone([-12,10.8,-2+k],[-7.4,8.8,54+k],1.05,.6,'card').ball([-7.4,8.8,54.4+k],.8,'white')};
  for(const [n,k]of[['pa0',0],['pa1',7]])b(n,{yaw:72,lean:50,dz:-8,ra:{e:[11.4,22,6],h:[6.4,27.6,13],n:'mitt'},la:{e:[15.4,13.6,-11+k*.4],h:[12.6,2.4+k*.76,-12+k*.64],n:'grip'},pre:cue(k),legs:[[18,8,4],[-16,10,4]]});
  b('ps0',{yaw:28,ra:A.cueS,prop:'cue'});b('ps1',{yaw:28,ra:A.cueS,la:A.chalk,prop:'cue',br:1});b('pb0',{yaw:200,lean:9,la:A.pinA,ra:A.pinB});b('pb1',{yaw:200,lean:9,la:A.pinB,ra:A.pinA,dx:-1.6,side:3});b('dt0',{yaw:62,la:A.dartA,ra:'down',prop:'dart'});b('dt1',{yaw:62,la:A.dartB,ra:'down',lean:7});
  // 各人的爱好
  if(id==='lin'||id==='lu'){c('gt0',{yaw:14,la:A.gtrL,ra:A.gtrR,prop:'gtr'});c('gt1',{yaw:14,la:A.gtrL,ra:A.gtrR2,prop:'gtr'})}
  if(id==='lin'){b('n0',{yaw:22,la:A.up,ra:A.hip,side:7,legs:[[0,0,2],[24,40,8]]});b('n1',{yaw:-14,la:A.hip,ra:A.up,side:-7,legs:[[24,40,8],[0,0,2]]})}
  if(id==='vera'){L.push(...mirror(id,'v',s));c('kn0',{yaw:14,la:'knitA',ra:'knitB',prop:'knit'});c('kn1',{yaw:14,la:'knitB',ra:'knitA',prop:'knit',stitch:1})}
  if(id==='eino'){c('ca0',{yaw:20,la:A.carL,ra:A.carA,prop:'knife'});c('ca1',{yaw:20,la:A.carL,ra:A.carB,prop:'knife'})}
  if(id==='shen'){b('tl0',{yaw:58,lean:22,la:A.pat,ra:A.eye})}
  if(id==='lu'){c('sr0',{yaw:20,la:A.carL,ra:A.carA,prop:['screw']});b('wl0',{yaw:8,la:A.front,ra:A.front,prop:'wrench'})}
  return L}
// 镜子里的人：正面，稍小，头身合成一张
function mirror(id,f,s){const K={k:.86,yaw:0},men=['lu','qin','eino'].includes(id),L=[],m=(n,o,h={})=>L.push([n,'mix',{...s,...K,...o},{bare:1,...h}]);if(f==='r'){const tw=men?{}:{towel:'white'};m('m0',{},tw);m('m1',{br:1},{...tw,blink:1});m('mc0',{ra:A.comb,prop:'comb'},{});m('mc1',{ra:A.comb,prop:'comb',br:1},{blink:1});return L}
  if(f==='v'){L.push(['m0','mix',{...s,...K},{}],['m1','mix',{...s,...K,br:1},{blink:1}]);return L}
  m('m0',{},{});m('m1',{},{blink:1});m('mb0',{ra:A.brA,la:A.cup,prop:'brush'},{});m('mb1',{ra:A.brB,la:A.cup,prop:'brush'},{});m('mb2',{ra:A.brA,la:A.cup,prop:'brush'},{blink:1});m('mw0',{lean:12,la:A.face,ra:A.face},{blink:1,nod:10});m('mw1',{lean:8,la:A.face,ra:A.face,prop:'towel2'},{blink:1});if(men){m('ms0',{ra:A.brA,prop:['foam','razor']},{});m('ms1',{ra:A.brB,prop:['foam','razor']},{})}else{m('ms0',{ra:A.comb,prop:'comb'},{});m('ms1',{ra:A.comb,prop:'comb',br:1},{blink:1})}return L}
// 头：g 平常 b 摘掉东西 t 包着毛巾
const FACE=[['n',{}],['b',{blink:1}],['t',{talk:1}],['u',{talk:2}],['j',{joy:1}],['k',{joy:1,talk:2}]];
function heads(id,f){const dT=f[0]==='d'?+f[1]:-1,bare=f==='p'||f==='r',s={stand:1,...T1,...(dT>=0?{T:dT}:{fit:f}),...(bare?{bare:1}:{}),...(f==='r'&&['lin','shen','vera'].includes(id)?{towel:id==='vera'?'dusk':'white'}:{})},L=[],h=(n,o)=>L.push([n,H,{...s,...o}]);
  for(const [k,o]of FACE.slice(0,4))h('hs'+k,{yaw:44,...o});for(const [k,o]of FACE)h('hf'+k,{yaw:22,...o});h('hb',{yaw:180});if(id==='guest'){h('hq',{yaw:140});h('hdn',{yaw:44,nod:12});return L}
  h('hdn',{yaw:20,nod:15});h('hdb',{yaw:20,nod:15,blink:1});h('hsd',{yaw:48,nod:15});h('hsz',{yaw:48,nod:15,blink:1});h('hq',{yaw:140});h('hbd',{yaw:172,nod:14});h('hy',{yaw:16,blink:1,talk:2,nod:-8});h('hz',{yaw:16,blink:1,nod:18,tilt:8});h('hu',{yaw:22,nod:-14});
  if(f==='h'){h('hp',{yaw:58,nod:-6});h('ha',{yaw:-22});h('hab',{yaw:-22,blink:1})}
  if(f==='p'){const nc=id==='qin'?{ncap:1}:{};L.push(['z0','lie',{...s,...nc,yaw:32,blink:1}],['z1','lie',{...s,...nc,yaw:24,blink:1,talk:1}],['z2','lie',{...s,...nc,yaw:26}]);h('hrn',{yaw:30,nod:10,...nc});h('hrb',{yaw:30,nod:10,blink:1,...nc});
    for(const [n,o]of[['L0',{}],['L1',{br:1}],['M0',{half:1}],['M1',{half:1,br:1}]])L.push([n,'lump',o])}
  return L}
// —— 毯子底下 ——
function lump(id,o){const R=new Rig({yaw:0,k:F.BS}),[p]=QUILT[id],e=o.br?.9:0,big=id==='eino'?1.18:id==='lin'||id==='shen'?.92:1;R.push([0,0,0]).part('lump',{k:3.4,cr:3,sd:[2,3]});if(o.half)R.ell([16,5,2],[18,6.6+e*.4,11],p).ell([34,5.6,2],[14,7.4,10],p).ell([50,5,2],[7,6.2,9],p);else R.ell([20,6.4,0],[15,(8.6+e)*big,12],p).ell([38,5.6,0],[18,(7.4+e)*big,12],p).ell([57,5,0],[13,6.4*big,10],p).ell([69,5,1],[6,6.6,8],p);R.box([36,-10,0],[60,10,30],0,null,[0,0,0],'cut');R.pop();return R}
const TX=(id)=>(g,p,x,y,z,t)=>{const k=QUILT[id][1];if(k==='s'){if(mod(x+y*.3,8.4)<2.2)return{pn:id==='lu'?'white':'crimson',t:max(1,t-(id==='lu'?1:0))}}else if(k==='c'){const a=mod(x+y*.3,7)<3,b=mod(y*1.6+x*.1,6)<2.6;if(a&&b)return{t:max(1,t-1)};if(abs(mod(x+y*.3,7)-5)<.5)return{pn:'white',t:2}}else if(k==='q'){const i=floor((x+y*.3)/6.6),j=floor(y/5.4),q=['crimson','dusk','bottle','wine','tea','steel','ivory'][mod(i*3+j*2,7)];return{pn:q,t:mod(x+y*.3,6.6)<.8||mod(y,5.4)<.8?1:t}}return abs(y-9)<.5&&x>30&&x<56?{t:1}:null};
function crop(pn,tone,w,h,ox,oy,name,hd=[0,0]){let x0=w,x1=-1,y0=h,y1=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pn[y*w+x]){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0)return null;const W=x1-x0+1,K=y1-y0+1,c=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*w+x;c.push(pn[i]?pn[i]+':'+tone[i]:'')}return{n:name,w:W,h:K,ox:ox-x0,oy:oy-y0,hd,c}}
export function render(id,[name,part,o,h2]){const v={w:VW,h:VH,ox:OX,oy:OY};
  if(part==='lump'){const u={w:112,h:44,ox:12,oy:38},r=ink(shoot(lump(id,o),u),{tex:TX(id),dither:1});return crop(r.pn,r.tone,112,44,12,38,name)}
  if(part==='mix'){const a=F.draw(id,o,{...v,show:[B]}),b=F.draw(id,{...o,...h2},{...v,show:[H]}),c=F.front(id,o,v),pn=a.pn.slice(),tn=a.tone.slice();for(const q of[b,c])for(let i=0;i<pn.length;i++)if(q.pn[i]){pn[i]=q.pn[i];tn[i]=q.tone[i]}return crop(pn,tn,VW,VH,OX,OY,name)}
  if(part==='lie'){const r=F.draw(id,o,{...v,show:[H]}),p=r.rig.marks.hd.p,cx=round(p[0])+OX,cy=OY-round(p[1]),n=VH,pn=new Array(n*n).fill(null),tn=new Int8Array(n*n);for(let y=0;y<VH;y++)for(let x=0;x<VW;x++){const i=y*VW+x;if(r.pn[i]){const j=(n-1-x)*n+y;pn[j]=r.pn[i];tn[j]=r.tone[i]}}return crop(pn,tn,n,n,cy,n-1-cx,name)}
  const r=part===O?F.front(id,o,v):F.draw(id,o,{...v,show:[part]});let hd=[0,0];if(part===B&&!o.empty){const p=r.rig.marks.hd.p,q=F.make(id,{yaw:o.yaw,k:o.k,T:o.T,fit:o.fit,stand:1}).marks.hd.p;hd=[round(p[0]-q[0]),-round(p[1]-q[1])]}
  return crop(r.pn,r.tone,VW,VH,OX,OY,(part===O?'+':'')+name,hd)}
export const WHOM=['qin','lin','shen','vera','lu','eino','guest'];
const layer=(id,f)=>[...bodies(id,f),...heads(id,f)];
function pack(name,fr,P){const AW=512,S=[...fr].sort((p,q)=>q.h-p.h);let x=0,y=0,row=0;for(const f of S){if(x+f.w>AW){x=0;y+=row;row=0}f.x=x;f.y=y;x+=f.w;row=max(row,f.h)}const AH=y+row,m=new Uint8Array(AW*AH),pal=[],ix=new Map([['',0]]);for(const f of S)for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const c=f.c[j*f.w+i];if(!ix.has(c)){const [p,s]=c.split(':');if(!P[p])throw Error('没有颜色 '+p+' '+f.n);pal.push(P[p][s]);ix.set(c,pal.length)}m[(f.y+j)*AW+f.x+i]=ix.get(c)}if(pal.length>255)throw Error(name+' 颜色太多');return{name,w:AW,h:AH,pal,fr:Object.fromEntries(fr.map(f=>[f.n,[f.x,f.y,f.w,f.h,f.ox,f.oy,...f.hd]])),m}}
if(isMainThread&&process.argv[1]===new URL(import.meta.url).pathname){const ids=(process.argv[2]||[...WHOM,'d0','d1','d2','d3'].join()).split(','),SIX=WHOM.slice(0,6),t0=Date.now(),q=ids.flatMap(id=>id==='guest'?[[id,'g']]:/^d\d/.test(id)?SIX.map(p=>[p,id]):['h','p','r'].map(f=>[id,f])),res={};fs.mkdirSync(new URL('../../assets/home/',import.meta.url),{recursive:true});
  await Promise.all(Array.from({length:min(os.cpus().length,4)},()=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{workerData:1});const next=()=>{const j=q.shift();if(!j){w.postMessage(null);ok();return}w.postMessage(j)};w.on('message',r=>{res[r.k]=r.a;next()});w.on('error',no);next()})));
  for(const id of ids){const layers=[],parts=[],dd=/^d\d/.test(id);let off=0;for(const f of dd?SIX:id==='guest'?['g']:['h','p','r']){const {m,...l}=res[dd?f+id:id+f];if(dd)l.name=f;layers.push({...l,off});parts.push(Buffer.from(m));off+=m.length}const head=Buffer.from(JSON.stringify({layers})),hl=Buffer.alloc(4);hl.writeUInt32LE(head.length);const gz=zlib.gzipSync(Buffer.concat([hl,head,...parts]),{level:9});fs.writeFileSync(new URL(`../../assets/home/${dd?'d-'+id[1]:'f-'+id}.bin`,import.meta.url),gz);console.log(dd?`d-${id[1]}.bin`:`f-${id}.bin`,gz.length,layers.map(l=>`${l.name} ${Object.keys(l.fr).length}张 ${l.h}行 ${l.pal.length}色`).join('，'))}
  console.log(((Date.now()-t0)/1000).toFixed(1)+'秒')}
else if(!isMainThread&&workerData===1)parentPort.on('message',j=>{if(!j){parentPort.close();return}const [id,f]=j;parentPort.postMessage({k:id+f,a:pack(f,layer(id,f).map(x=>render(id,x)).filter(Boolean),F.PAL)})});

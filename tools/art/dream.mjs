// 生成 assets/folk-d.bin：梦里的六个人和猫。都站着，多半背对着我们看远处；说话时才转过来，眼睛半垂。
// 造型和颜色跟 people.mjs 同一套（穿 1 号衣服），只有动作不同：node tools/art/dream.mjs
// 火车的露台很窄，六个人站成前后三排，要按远近画成三种大小：node tools/art/dream.mjs train，写出 assets/folk-t.bin
import fs from 'node:fs';import zlib from 'node:zlib';
import {shoot,ink} from './chibi.mjs';import * as F from './folk.mjs';import * as C from './cat.mjs';
const {round,max,min}=Math,VW=128,VH=150,OX=64,OY=134,T=1,B='body',H='head';
const FACE=[['n',{}],['b',{blink:1}],['t',{talk:1}],['u',{talk:2}]];
const man=(id,k=1,g={})=>{const s={stand:1,k,T},L=[];const b=(n,o)=>L.push([n,B,{...s,...o}]),h=(n,o)=>L.push([n,H,{...s,...o}]);
  b('b0',{yaw:180});b('b1',{yaw:180,br:1});b('q0',{yaw:148});b('q1',{yaw:148,br:1});b('t0',{yaw:104});b('f0',{yaw:28,la:'clasp',ra:'clasp',...g});b('f1',{yaw:28,la:'clasp',ra:'clasp',br:1,...g});
  h('hb',{yaw:180});h('hbu',{yaw:180,nod:-15});h('hq',{yaw:148});h('hqu',{yaw:148,nod:-13});h('hp',{yaw:118});h('h1',{yaw:104});for(const [k,o]of FACE)h('h3'+k,{yaw:28,calm:1,...o});h('h3d',{yaw:28,blink:1,nod:9});return L};
export const LIST={qin:man('qin'),lin:man('lin'),shen:man('shen',1.03),vera:man('vera'),lu:man('lu'),eino:man('eino',1.03),
  cat:[['b0','shut',{sit:1,yaw:180}],['b1','shut',{sit:1,yaw:180,tail:1}],['b2','shut',{sit:1,yaw:180,tail:2}],['f0','open',{sit:1,yaw:18}],['f1','shut',{sit:1,yaw:18}],['f2','open',{sit:1,yaw:18,tail:1.4}],['l0','open',{sit:1,yaw:160,look:-116}],...Array.from({length:8},(_,i)=>['w'+i,'open',{walk:i,tail:Math.sin(i/4*Math.PI)*.6}])]};
// 每个人站在离镜头多远（米）：跟 js/dream/scenes-b.js 里 train 的 at 对得上。十一米七是平常画的大小
export const FAR={vera:10.9,qin:10.9,lin:12.9,lu:12.9,eino:15.6,shen:15.6};
export const TRAIN=()=>({...Object.fromEntries(Object.entries(FAR).map(([id,z])=>[id,man(id,11.7/z*(id==='shen'||id==='eino'?1.03:1))])),cat:LIST.cat});
// 第九站的两个年轻人：正对着我们，站得笔直；会敬礼，会互相看一眼，会低头。node tools/art/dream.mjs young → folk-y.bin
const young=()=>{const s={stand:1,k:1,T:1},L=[],b=(n,o)=>L.push([n,B,{...s,yaw:24,...o}]),h=(n,o)=>L.push([n,H,{...s,yaw:24,...o}]);b('a0',{});b('a1',{br:1});b('f0',{la:'clasp',ra:'clasp'});b('f1',{la:'clasp',ra:'clasp',br:1});b('sal',{ra:'salute'});L.push(['sal','over',{...s,yaw:24,ra:'salute'}]);
  for(const [k,o]of[...FACE,['j',{joy:1}],['k',{joy:1,talk:2}]])h('h3'+k,o);h('h9n',{yaw:78});h('h9b',{yaw:78,blink:1});h('hdn',{nod:12});h('hdb',{nod:12,blink:1});return L};
export const YOUNG={qy:young(),vy:young()};
// 老秦从椅子上起来，走到气密门跟前拦人：四套衣服各一份，大小跟在窗边走的埃诺一样；椅子空着的样子也要一张。node tools/art/dream.mjs guard → folk-q.bin
const guard=T=>{const s={who:'qin',stand:1,k:.62,T},L=[],b=(n,o)=>L.push([n,B,{...s,...o}]),h=(n,o)=>L.push([n,H,{...s,...o}]);for(let i=0;i<8;i++){const p=i/8*2*Math.PI;b('w'+i,{yaw:60,walk:i,bob:Math.cos(2*p)*1.5-.7})}b('t0',{yaw:90});b('f0',{yaw:24});b('f1',{yaw:24,br:1.7});b('s0',{yaw:24,ra:'stop'});L.push(['s0','over',{...s,yaw:24,ra:'stop'}]);b('b0',{yaw:180});
  h('hsn',{yaw:44});h('hsb',{yaw:44,blink:1});h('h9',{yaw:90});h('hb',{yaw:180});for(const [k,o]of FACE)h('hf'+k,{yaw:24,...o});L.push(['c0',B,{who:'qin',yaw:150,T,empty:1,k:1}],['c0','over',{who:'qin',yaw:150,T,empty:1,k:1}]);return L};
export const GUARD=()=>Object.fromEntries([0,1,2,3].map(T=>['q'+T,guard(T)]));
export function render(id,[name,part,o]){const v={w:VW,h:VH,ox:OX,oy:OY};let r;const who=o.who||id;if(id==='cat')r=C.catFace(ink(shoot(C.cat({...o,T}),v),{tex:C.catTex,dither:1}),part);else r=part==='over'?F.front(who,o,v):F.draw(who,o,{...v,show:[part]});
  let x0=VW,x1=-1,y0=VH,y1=-1;for(let y=0;y<VH;y++)for(let x=0;x<VW;x++)if(r.pn[y*VW+x]){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0)return null;
  const w=x1-x0+1,h=y1-y0+1,c=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*VW+x;c.push(r.pn[i]?r.pn[i]+':'+r.tone[i]:'')}
  let hd=[0,0];if(id!=='cat'&&part===B&&!o.empty){const p=r.rig.marks.hd.p,q=F.make(who,{yaw:o.yaw,k:o.k,T:o.T??T,stand:1}).marks.hd.p;hd=[round(p[0]-q[0]),-round(p[1]-q[1])]}return{n:(part==='over'?'+':'')+name,w,h,ox:OX-x0,oy:OY-y0,hd,c}}
export function pack(L,file){const layers=[],parts=[];let off=0;for(const [id,fr,P]of L){const AW=512,S=[...fr].sort((p,q)=>q.h-p.h);let x=0,y=0,row=0;for(const f of S){if(x+f.w>AW){x=0;y+=row;row=0}f.x=x;f.y=y;x+=f.w;row=max(row,f.h)}const AH=y+row,m=new Uint8Array(AW*AH),pal=[],ix=new Map([['',0]]);
    for(const f of S)for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const c=f.c[j*f.w+i];if(!ix.has(c)){const [p,s]=c.split(':');pal.push(P[p][s]);ix.set(c,pal.length)}m[(f.y+j)*AW+f.x+i]=ix.get(c)}
    layers.push({name:'f_'+id,w:AW,h:AH,pal,fr:Object.fromEntries(fr.map(f=>[f.n,[f.x,f.y,f.w,f.h,f.ox,f.oy,...f.hd]])),off});parts.push(Buffer.from(m));off+=m.length}
  const head=Buffer.from(JSON.stringify({layers})),hl=Buffer.alloc(4);hl.writeUInt32LE(head.length);const gz=zlib.gzipSync(Buffer.concat([hl,head,...parts]),{level:9});fs.writeFileSync(new URL('../../assets/'+file,import.meta.url),gz);console.log(file,gz.length,layers.map(l=>`${l.name} ${l.h}行 ${l.pal.length}色`).join('，'))}
if(process.argv[1]===new URL(import.meta.url).pathname){const t=Date.now();const [Q,out]={train:()=>[TRAIN(),'folk-t.bin'],young:()=>[YOUNG,'folk-y.bin'],guard:()=>[GUARD(),'folk-q.bin']}[process.argv[2]]?.()||[LIST,'folk-d.bin'];pack(Object.keys(Q).map(id=>[id,Q[id].map(f=>render(id,f)).filter(Boolean),id==='cat'?C.CPAL:F.PAL]),out);console.log(((Date.now()-t)/1000).toFixed(1)+'秒')}

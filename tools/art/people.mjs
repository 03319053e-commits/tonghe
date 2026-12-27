// 生成 assets/folk.bin：六个人和猫的全部动作。造型在 folk.mjs、cat.mjs，摄影棚在 chibi.mjs。
// 只有改了造型才需要重跑（两个核约半分钟）。每人一张图集、一套自己的颜色表，和 PS1 的 CLUT 一个意思。
import fs from 'node:fs';import zlib from 'node:zlib';import os from 'node:os';import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {shoot,ink,cl} from './chibi.mjs';import * as F from './folk.mjs';import * as C from './cat.mjs';
const {round,max,min,cos,sin,PI,floor,abs}=Math;
// —— 动作表：[名字, 部位, 参数] ——
const W=162,B='body',H='head',O='over';
function seat(id,{py=18,hob,hh={}}){const w={yaw:W,la:'work',ra:'work',lean:5},L=[['w0',B,w],['w1',B,{...w,br:1}],['u0',B,{...w,ra:'up'}],['u1',B,{...w,la:'up'}],['t2',B,{yaw:75,la:'lap',ra:'lap'}],['t1',B,{yaw:120,la:'work',ra:'work'}],
    ['f0',B,{yaw:30,la:'lap',ra:'lap'}],['f1',B,{yaw:30,la:'lap',ra:'lap',br:1}],['g0',B,{yaw:30,la:'lap',ra:'point'}],['g0',O,{yaw:30,la:'lap',ra:'point'}]];
  hob.forEach((o,i)=>{L.push(['p'+i,B,{yaw:py,...o}]);L.push(['p'+i,O,{yaw:py,...o}])});
  const h=(n,o)=>L.push([n,H,o]);h('hw',{yaw:W});h('h1',{yaw:120});h('h9n',{yaw:96});h('h9b',{yaw:96,blink:1});h('h2n',{yaw:75});for(const [k,o]of FACES)h('h3'+k,{yaw:30,...o});for(const [k,o]of[['n',{}],['b',{blink:1}],['j',{joy:1}]])h('hp'+k,{yaw:py,...hh,...o});return L}
const FACES=[['n',{}],['b',{blink:1}],['t',{talk:1}],['u',{talk:2}],['j',{joy:1}],['k',{joy:1,talk:2}]];
const step=i=>{const p=i/8*2*PI;return{walk:i,bob:cos(2*p)*1.5-.7}};
export const LIST={
  qin:seat('qin',{py:20,hob:[{la:'mug',ra:'mug',prop:'mug'},{la:'sip',ra:'sip',prop:'sip'},{la:'lap',ra:'mug',prop:'watch'}],hh:{nod:5}}),
  lin:[...seat('lin',{py:12,hob:[{la:'ears',ra:'ears'}]}),['hw-',H,{yaw:W,sway:-3}],['hw+',H,{yaw:W,sway:3}],['hpl',H,{yaw:12,joy:1,tilt:7}],['hpr',H,{yaw:12,joy:1,tilt:-7,sway:3}]],
  shen:seat('shen',{py:18,hob:[{la:'hold',ra:'draw',prop:'chart'},{la:'hold',ra:'draw',prop:'chart',write:-3}],hh:{nod:11}}),
  vera:[...seat('vera',{py:16,hob:[{la:'knitA',ra:'knitB',prop:'knit'},{la:'knitB',ra:'knitA',prop:'knit',stitch:1}],hh:{nod:7}})],
  lu:[...Array.from({length:8},(_,i)=>['w'+i,B,{yaw:60,...step(i),wind:sin(i/4*PI)*2+1.4}]),...Array.from({length:8},(_,i)=>['x'+i,B,{yaw:60,...step(i),la:'box',ra:'box',prop:'box'}]),['x0',O,{yaw:60,la:'box',ra:'box',prop:'box'}],
    ['t0',B,{yaw:36}],['s0',B,{yaw:10}],['s1',B,{yaw:10,br:1}],['m0',B,{yaw:10,la:'mug',ra:'mug',prop:'mug'}],['m1',B,{yaw:10,la:'sip',ra:'sip',prop:'sip'}],['m1',O,{yaw:10,la:'sip',ra:'sip',prop:'sip'}],['c0',B,{yaw:10,la:'hold',ra:'draw',prop:'clip'}],['c1',B,{yaw:10,la:'hold',ra:'draw',prop:'clip',write:-2}],['g0',B,{yaw:10,ra:'point'}],['g0',O,{yaw:10,ra:'point'}],
    ['hsn',H,{yaw:46}],['hsb',H,{yaw:46,blink:1}],['hsh',H,{yaw:46,hop:2.4}],['htn',H,{yaw:26}],...FACES.map(([k,o])=>['hf'+k,H,{yaw:10,...o}]),['hdn',H,{yaw:10,nod:10}],['hdb',H,{yaw:10,nod:10,blink:1}]],
  eino:[...Array.from({length:8},(_,i)=>['w'+i,B,{yaw:60,...step(i),k:.62}]),['b0',B,{yaw:180,k:.62}],['b1',B,{yaw:180,br:1.7,k:.62}],['f0',B,{yaw:14,k:.62}],['f1',B,{yaw:14,br:1.7,k:.62}],['t0',B,{yaw:90,k:.62}],
    ['hsn',H,{yaw:44,k:.62}],['hsb',H,{yaw:44,blink:1,k:.62}],['hb',H,{yaw:180,k:.62}],['h9',H,{yaw:90,k:.62}],...FACES.map(([k,o])=>['hf'+k,H,{yaw:14,k:.62,...o}])],
  cat:[['s0','shut',{br:0}],['s1','shut',{br:.6}],['s2','shut',{br:1.2}],['u0','open',{up:1}],['u1','shut',{up:1}],['u2','open',{up:1,tail:.7}],['u3','open',{up:1,tail:1.7}],['u4','joy',{up:1,tail:1.7,ear:1}],['u5','joy',{up:1,tail:1.1}],['u6','open',{up:1,ear:1}]]
};
// —— 窗光和灯光：上缘、侧缘吃窗光，越往下灯光越弱 ——
function light(o,oy){const {w,h,pn,tone,ln,ny}=o,n=w*h,a=new Uint8Array(n),b=new Uint8Array(n),out=(x,y)=>x<0||y<0||x>=w||y>=h||!pn[y*w+x]||ln[y*w+x]===3;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!pn[i])continue;const u=cl((oy-y)/90,0,1);if(ln[i]||tone[i]===0){a[i]=4;b[i]=round(5+u*3);continue}
    const up=out(x,y-1),sd=out(x-1,y)||out(x+1,y);a[i]=up?12:sd?9:6;b[i]=round(cl(6+u*3+(ny[i]||0)*1.6,4,11))+(up?1:0)}
  return{a,b}}
const VW=128,VH=140,OX=64,OY=124;
function render(id,[name,part,o]){let r;const v={w:VW,h:VH,ox:OX,oy:OY};
  if(id==='cat'){r=C.catFace(ink(shoot(C.cat(o),v),{th:C.CTH,tex:C.catTex}),part)}else r=F.draw(id,o,{...v,show:[part]});
  let x0=VW,x1=-1,y0=VH,y1=-1;for(let y=0;y<VH;y++)for(let x=0;x<VW;x++)if(r.pn[y*VW+x]){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0)return null;
  const w=x1-x0+1,h=y1-y0+1,L=light(r,OY),c=[],a=[],b=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*VW+x;c.push(r.pn[i]?r.pn[i]+':'+r.tone[i]:'');a.push(L.a[i]);b.push(L.b[i])}
  // 头该跟着身子挪多少
  let hd=[0,0];if(id!=='cat'&&part==='body'){const p=r.rig.marks.hd.p,q=F.make(id,{yaw:o.yaw,k:o.k}).marks.hd.p;hd=[round(p[0]-q[0]),-round(p[1]-q[1])]}
  return{n:(part==='over'?'+':'')+name,w,h,ox:OX-x0,oy:OY-y0,hd,c,a,b}}
// 名册上的半身像：同一个人，走近了拍
const PIC=48;
function portrait(id,o){const v={w:PIC,h:PIC,ox:PIC/2,oy:0};let r;
  if(id==='cat'){v.oy=52;v.ox=38;r=C.catFace(ink(shoot(C.cat({up:1,k:2.35,yaw:10,ear:o.joy?1:0}),v),{th:C.CTH,tex:C.catTex}),o.joy?'joy':o.blink?'shut':'open',o.talk)}
  else{const k=id==='vera'?.79:id==='lu'?.92:.96,p={yaw:id==='eino'?-16:18,k,solo:1,...o},m=F.make(id,p).marks.hd.p;v.oy=round((id==='vera'?29:id==='lu'?26:24)+m[1]);r=F.draw(id,p,{...v,show:['body','head']})}
  return{n:'',w:PIC,h:PIC,ox:0,oy:0,hd:[0,0],c:[...r.pn].map((p,i)=>p?p+':'+r.tone[i]:''),a:new Array(PIC*PIC).fill(0),b:new Array(PIC*PIC).fill(0)}}
function atlas(id){const fr=LIST[id].map(f=>render(id,f)).filter(Boolean);for(const [k,o]of FACES)fr.push({...portrait(id,o),n:'pic'+k});
  // 一层一层往下码
  const AW=512,S=[...fr].sort((p,q)=>q.h-p.h);let x=0,y=0,row=0;for(const f of S){if(x+f.w>AW){x=0;y+=row;row=0}f.x=x;f.y=y;x+=f.w;row=max(row,f.h)}const AH=y+row,n=AW*AH,m=new Uint8Array(n),a=new Uint8Array(n),b=new Uint8Array(n),pal=[],ix=new Map([['',0]]),P=id==='cat'?C.CPAL:F.PAL;
  for(const f of S)for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const k=j*f.w+i,c=f.c[k],t=(f.y+j)*AW+f.x+i;if(!ix.has(c)){const [p,s]=c.split(':');pal.push(P[p][s]);ix.set(c,pal.length)}m[t]=ix.get(c);a[t]=f.a[k];b[t]=f.b[k]}
  if(pal.length>255)throw Error(id+' 颜色太多');
  return{name:'f_'+id,w:AW,h:AH,pal,fr:Object.fromEntries(fr.map(f=>[f.n,[f.x,f.y,f.w,f.h,f.ox,f.oy,...f.hd]])),m,a,b}}
if(isMainThread){const ids=Object.keys(LIST),res={},t0=Date.now();const q=[...ids].sort((p,r)=>LIST[r].length-LIST[p].length);
  await Promise.all(Array.from({length:min(os.cpus().length,4)},()=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{workerData:1});const next=()=>{const id=q.shift();if(!id){w.postMessage(null);ok();return}w.postMessage(id)};w.on('message',r=>{res[r.id]=r.a;next()});w.on('error',no);next()})));
  const layers=[],parts=[];let off=0;for(const id of ids){const {m,a,b,...l}=res[id];layers.push({...l,off});for(const p of[m,a,b]){parts.push(Buffer.from(p));off+=p.length}}
  const head=Buffer.from(JSON.stringify({layers})),hl=Buffer.alloc(4);hl.writeUInt32LE(head.length);const raw=Buffer.concat([hl,head,...parts]),gz=zlib.gzipSync(raw,{level:9});fs.writeFileSync(new URL('../../assets/folk.bin',import.meta.url),gz);
  console.log('folk.bin',raw.length,'->',gz.length,ids.map(i=>`${i} ${LIST[i].length}张 ${res[i].h}行 ${res[i].pal.length}色`).join('，'),((Date.now()-t0)/1000).toFixed(1)+'秒')}
else parentPort.on('message',id=>{if(!id){parentPort.close();return}parentPort.postMessage({id,a:atlas(id)})});

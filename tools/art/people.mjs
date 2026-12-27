// 生成 assets/folk-0..3.bin：六个人和猫的全部动作，按冷热分四套衣服（0 热 1 温 2 凉 3 严寒），用到哪套才下载哪套。
// 造型在 folk.mjs、cat.mjs，动作在 moves.mjs，画法在 chibi.mjs，近照在 portrait.mjs。只有改了造型才需要重跑（两个核约三分钟）：node tools/art/people.mjs [只画哪几套，如 1,2]
// 每人一张图集、一套自己的颜色表；光照不进图集。
import fs from 'node:fs';import zlib from 'node:zlib';import os from 'node:os';import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {shoot,ink} from './chibi.mjs';import * as F from './folk.mjs';import * as C from './cat.mjs';import {LIST,FACES,O} from './moves.mjs';
const {round,max,min}=Math;
const VW=128,VH=140,OX=64,OY=124;
function render(id,[name,part,o0],T){let r;const o={...o0,T};const v={w:VW,h:VH,ox:OX,oy:OY};
  if(id==='cat'){r=C.catFace(ink(shoot(C.cat(o),v),{tex:C.catTex,dither:1}),part)}else r=part===O?F.front(id,o,v):F.draw(id,o,{...v,show:[part]});
  let x0=VW,x1=-1,y0=VH,y1=-1;for(let y=0;y<VH;y++)for(let x=0;x<VW;x++)if(r.pn[y*VW+x]){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0)return null;
  const w=x1-x0+1,h=y1-y0+1,c=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*VW+x;c.push(r.pn[i]?r.pn[i]+':'+r.tone[i]:'')}
  // 头该跟着身子挪多少
  let hd=[0,0];if(id!=='cat'&&part==='body'){const p=r.rig.marks.hd.p,q=F.make(id,{yaw:o.yaw,k:o.k,T}).marks.hd.p;hd=[round(p[0]-q[0]),-round(p[1]-q[1])]}
  return{n:(part==='over'?'+':'')+name,w,h,ox:OX-x0,oy:OY-y0,hd,c}}
// 名册上的半身像：同一个人，走近了拍。脸是单独画的大号
import {portrait} from './portrait.mjs';
function atlas(id,T){const fr=LIST[id].map(f=>render(id,f,T)).filter(Boolean);for(const [k,o]of FACES)fr.push({...portrait(id,{...o,T}),n:'pic'+k});
  // 一层一层往下码
  const AW=512,S=[...fr].sort((p,q)=>q.h-p.h);let x=0,y=0,row=0;for(const f of S){if(x+f.w>AW){x=0;y+=row;row=0}f.x=x;f.y=y;x+=f.w;row=max(row,f.h)}const AH=y+row,n=AW*AH,m=new Uint8Array(n),pal=[],ix=new Map([['',0]]),P=id==='cat'?C.CPAL:F.PAL;
  for(const f of S)for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const k=j*f.w+i,c=f.c[k],t=(f.y+j)*AW+f.x+i;if(!ix.has(c)){const [p,s]=c.split(':');pal.push(P[p][s]);ix.set(c,pal.length)}m[t]=ix.get(c)}
  if(pal.length>255)throw Error(id+' 颜色太多');
  return{name:'f_'+id,w:AW,h:AH,pal,fr:Object.fromEntries(fr.map(f=>[f.n,[f.x,f.y,f.w,f.h,f.ox,f.oy,...f.hd]])),m}}
if(isMainThread){const ids=Object.keys(LIST),Ts=(process.argv[2]||'0,1,2,3').split(',').map(Number),res={},t0=Date.now();const q=Ts.flatMap(T=>[...ids].sort((p,r)=>LIST[r].length-LIST[p].length).map(id=>[id,T]));
  await Promise.all(Array.from({length:min(os.cpus().length,4)},()=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{workerData:1});const next=()=>{const j=q.shift();if(!j){w.postMessage(null);ok();return}w.postMessage(j)};w.on('message',r=>{res[r.id+r.T]=r.a;next()});w.on('error',no);next()})));
  for(const T of Ts){const layers=[],parts=[];let off=0;for(const id of ids){const {m,...l}=res[id+T];layers.push({...l,off});parts.push(Buffer.from(m));off+=m.length}
    const head=Buffer.from(JSON.stringify({layers})),hl=Buffer.alloc(4);hl.writeUInt32LE(head.length);const raw=Buffer.concat([hl,head,...parts]),gz=zlib.gzipSync(raw,{level:9});fs.writeFileSync(new URL(`../../assets/folk-${T}.bin`,import.meta.url),gz);
    console.log(`folk-${T}.bin`,raw.length,'->',gz.length,ids.map(i=>`${i} ${LIST[i].length}张 ${res[i+T].h}行 ${res[i+T].pal.length}色`).join('，'))}
  console.log(((Date.now()-t0)/1000).toFixed(1)+'秒')}
else parentPort.on('message',j=>{if(!j){parentPort.close();return}parentPort.postMessage({id:j[0],T:j[1],a:atlas(...j)})});

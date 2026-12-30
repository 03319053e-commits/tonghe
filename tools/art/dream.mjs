// 生成 assets/folk-d.bin：梦里的六个人和猫。都站着，多半背对着我们看远处；说话时才转过来，眼睛半垂。
// 造型和颜色跟 people.mjs 同一套（穿 1 号衣服），只有动作不同：node tools/art/dream.mjs
import fs from 'node:fs';import zlib from 'node:zlib';
import {shoot,ink} from './chibi.mjs';import * as F from './folk.mjs';import * as C from './cat.mjs';
const {round,max,min}=Math,VW=128,VH=150,OX=64,OY=134,T=1,B='body',H='head';
const FACE=[['n',{}],['b',{blink:1}],['t',{talk:1}],['u',{talk:2}]];
const man=(id,k=1,g={})=>{const s={stand:1,k,T},L=[];const b=(n,o)=>L.push([n,B,{...s,...o}]),h=(n,o)=>L.push([n,H,{...s,...o}]);
  b('b0',{yaw:180});b('b1',{yaw:180,br:1});b('q0',{yaw:148});b('q1',{yaw:148,br:1});b('t0',{yaw:104});b('f0',{yaw:28,la:'clasp',ra:'clasp',...g});b('f1',{yaw:28,la:'clasp',ra:'clasp',br:1,...g});
  h('hb',{yaw:180});h('hbu',{yaw:180,nod:-15});h('hq',{yaw:148});h('hqu',{yaw:148,nod:-13});h('hp',{yaw:118});h('h1',{yaw:104});for(const [k,o]of FACE)h('h3'+k,{yaw:28,calm:1,...o});h('h3d',{yaw:28,blink:1,nod:9});return L};
export const LIST={qin:man('qin'),lin:man('lin'),shen:man('shen',1.03),vera:man('vera'),lu:man('lu'),eino:man('eino',1.03),
  cat:[['b0','shut',{sit:1,yaw:180}],['b1','shut',{sit:1,yaw:180,tail:1}],['b2','shut',{sit:1,yaw:180,tail:2}],['f0','open',{sit:1,yaw:18}],['f1','shut',{sit:1,yaw:18}],['f2','open',{sit:1,yaw:18,tail:1.4}],['l0','open',{sit:1,yaw:160,look:-116}],...Array.from({length:8},(_,i)=>['w'+i,'open',{walk:i,tail:Math.sin(i/4*Math.PI)*.6}])]};
export function render(id,[name,part,o]){const v={w:VW,h:VH,ox:OX,oy:OY};let r;if(id==='cat')r=C.catFace(ink(shoot(C.cat({...o,T}),v),{tex:C.catTex,dither:1}),part);else r=F.draw(id,o,{...v,show:[part]});
  let x0=VW,x1=-1,y0=VH,y1=-1;for(let y=0;y<VH;y++)for(let x=0;x<VW;x++)if(r.pn[y*VW+x]){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}if(x1<0)return null;
  const w=x1-x0+1,h=y1-y0+1,c=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=y*VW+x;c.push(r.pn[i]?r.pn[i]+':'+r.tone[i]:'')}
  let hd=[0,0];if(id!=='cat'&&part===B){const p=r.rig.marks.hd.p,q=F.make(id,{yaw:o.yaw,k:o.k,T,stand:1}).marks.hd.p;hd=[round(p[0]-q[0]),-round(p[1]-q[1])]}return{n:name,w,h,ox:OX-x0,oy:OY-y0,hd,c}}
export function pack(L,file){const layers=[],parts=[];let off=0;for(const [id,fr,P]of L){const AW=512,S=[...fr].sort((p,q)=>q.h-p.h);let x=0,y=0,row=0;for(const f of S){if(x+f.w>AW){x=0;y+=row;row=0}f.x=x;f.y=y;x+=f.w;row=max(row,f.h)}const AH=y+row,m=new Uint8Array(AW*AH),pal=[],ix=new Map([['',0]]);
    for(const f of S)for(let j=0;j<f.h;j++)for(let i=0;i<f.w;i++){const c=f.c[j*f.w+i];if(!ix.has(c)){const [p,s]=c.split(':');pal.push(P[p][s]);ix.set(c,pal.length)}m[(f.y+j)*AW+f.x+i]=ix.get(c)}
    layers.push({name:'f_'+id,w:AW,h:AH,pal,fr:Object.fromEntries(fr.map(f=>[f.n,[f.x,f.y,f.w,f.h,f.ox,f.oy,...f.hd]])),off});parts.push(Buffer.from(m));off+=m.length}
  const head=Buffer.from(JSON.stringify({layers})),hl=Buffer.alloc(4);hl.writeUInt32LE(head.length);const gz=zlib.gzipSync(Buffer.concat([hl,head,...parts]),{level:9});fs.writeFileSync(new URL('../../assets/'+file,import.meta.url),gz);console.log(file,gz.length,layers.map(l=>`${l.name} ${l.h}行 ${l.pal.length}色`).join('，'))}
if(process.argv[1]===new URL(import.meta.url).pathname){const t=Date.now();pack(Object.keys(LIST).map(id=>[id,LIST[id].map(f=>render(id,f)).filter(Boolean),id==='cat'?C.CPAL:F.PAL]),'folk-d.bin');console.log(((Date.now()-t)/1000).toFixed(1)+'秒')}

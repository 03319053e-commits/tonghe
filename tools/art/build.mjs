// 生成 assets/scene.bin：室内图层与小图的索引平面 + 锚点（窗外景物由 js/view 在浏览器里现画）
import fs from 'node:fs';import zlib from 'node:zlib';
import {DISH,LAMPS} from '../../js/view/base.js';import * as W from './wall.mjs';import * as C from './cons.mjs';import * as O from './ops.mjs';import * as K from './crew.mjs';
const an={dev:{},gauges:[],screens:{},desklamps:[]};
const L={
 frame:{b:W.glassFrame(),meta:{y0:W.WY0,p:.955}},
 wall:{b:W.wall(an),meta:{y0:W.WY0,p:1}},
 cons:{b:C.consoles(an),meta:{y0:C.CY0,p:1.9}}};
const op=(n,o)=>{for(const [k,b] of Object.entries(O.operatorParts(o)))L[n+'_'+k]={b,meta:{sprite:1}}};
// 值班长老秦、雷达员林小满、预报员沈砚、报务员薇拉
op('op1',{coat:32,phones:false,hair:39});op('op2',{coat:33,phones:true,pony:true});op('op3',{coat:36,phones:false,hair:22});op('op4',{coat:34,phones:true,hair:36,bun:true,knit:23,seat:42});
for(const [k,b] of Object.entries(O.patrol()))L['pt_'+k]={b,meta:{sprite:1}};
for(const [k,b] of Object.entries(K.eino()))L['pt_'+k]={b,meta:{sprite:1}};
for(const [k,b] of Object.entries(K.walker()))L['wk_'+k]={b,meta:{sprite:1}};
for(const [k,b] of Object.entries(O.cat()))L['cat_'+k]={b,meta:{sprite:1}};
L.lamp={b:O.lamp(),meta:{sprite:1}};L.balloon={b:O.balloon(),meta:{sprite:1}};L.board={b:O.board(),meta:{sprite:1}};L.rail={b:O.rail(),meta:{sprite:1}};
an.dish=DISH;an.lamps=LAMPS;an.bays=W.BAYS;
// 大地图陆地掩膜（由 geo 脚本生成）
const land=JSON.parse(fs.readFileSync(new URL('./land.json',import.meta.url),'utf8'));an.land={w:land.w,h:land.h};
const parts=[];let off=0;const layers=[];
for(const [name,{b,meta}] of Object.entries(L)){const pl=b.hasLight?['m','s','a','b']:['m','s'];layers.push({name,w:b.w,h:b.h,ox:b.ox,oy:b.oy,pl:pl.length,off,...meta});for(const k of pl){parts.push(Buffer.from(b[k]));off+=b[k].length}}
an.land.off=off;parts.push(Buffer.from(land.d));off+=land.d.length;
const head=Buffer.from(JSON.stringify({layers,anchors:an}));const hl=Buffer.alloc(4);hl.writeUInt32LE(head.length);
const raw=Buffer.concat([hl,head,...parts]);const gz=zlib.gzipSync(raw,{level:9});
fs.writeFileSync(new URL('../../assets/scene.bin',import.meta.url),gz);
console.log('scene.bin',raw.length,'->',gz.length,'layers',layers.length);

// 生成 assets/scene.bin：室内图层与小图的索引平面 + 锚点（窗外景物由 js/view 在浏览器里现画）
import fs from 'node:fs';import zlib from 'node:zlib';
import {DISH,LAMPS} from '../../js/view/base.js';import {KG,PC} from '../../js/scene/room.js';import * as W from './wall.mjs';import * as C from './cons.mjs';import * as O from './ops.mjs';
const an={dev:{},gauges:[],screens:{},desklamps:[]};
const L={
 frame:{b:W.glassFrame(),meta:{y0:W.WY0,p:KG}},
 wall:{b:W.wall(an),meta:{y0:W.WY0,p:1}},
 cons:{b:C.consoles(an),meta:{y0:C.CY0,p:PC}}};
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

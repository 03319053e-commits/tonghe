// 把一份景观说明画成七层窗外景物
import {EW,EH,EY0,Ext,setSalt,LP,ORDER,h2} from './base.js';
import {R as A} from './rg-a.js';import {R as B} from './rg-b.js';
export {ORDER};export const ALL={...A,...B};
export function layer(S,k){const r=ALL[S.rg]||ALL.taiga,b=new Ext(),cf=b.cf=S.cf||{};b.layer=k;setSalt(S.own?S.seed:0);b.skip=k==='close6'?(x,H)=>!(cf.close?.includes('L')&&x<-236||cf.close?.includes('R')&&x>236):k==='near5'?(x,H)=>H>30&&(Math.abs(x)<150||h2(x|0,H|0,9)>(cf.near??1)):null;r[k](b,S);const seen=new Uint8Array(256);for(let i=0;i<b.m.length;i++)seen[b.m[i]]=1;const used=[];for(let i=1;i<256;i++)if(seen[i])used.push(i);return{name:k,w:EW,h:EH,ox:EW/2,oy:-EY0,y0:EY0,...LP[k],...(r.haze?.[k]||{}),m:b.m,s:b.s,n:b.n,used}}
// 灯、烟这些东西写的是老的视差值，换成现在各层的
const PN={.04:LP.far1.p,.07:LP.far2.p,.11:LP.ridge.p,.15:LP.mid3.p,.22:LP.mid4.p,.36:LP.near5.p},np=p=>PN[p]??p;
export const life=S=>{const D={...(ALL[S.rg]||ALL.taiga).life(S)},at=L=>L?.map(q=>{q=[...q];q[2]=np(q[2]);return q});D.beacons=D.beacons?.map(at);D.steam=at(D.steam);D.lamp=at(D.lamp);if(D.sun){D.sun=[...D.sun];D.sun[2]=np(D.sun[2])}if(D.cable){D.cable=[...D.cable];if(D.cable[2])D.cable[2]=np(D.cable[2])}return D};
export function gen(S){const L={};for(const k of ORDER)L[k]=layer(S,k);return{layers:L,life:life(S)}}

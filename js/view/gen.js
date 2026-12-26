// 把一份景观说明画成七层窗外景物
import {EW,EH,EY0,Ext,setSalt,LP,ORDER} from './base.js';
import {R as A} from './rg-a.js';import {R as B} from './rg-b.js';
export {ORDER};export const ALL={...A,...B};
export function layer(S,k){const r=ALL[S.rg]||ALL.taiga,b=new Ext();setSalt(S.own?S.seed:0);r[k](b,S);const seen=new Uint8Array(256);for(let i=0;i<b.m.length;i++)seen[b.m[i]]=1;const used=[];for(let i=1;i<256;i++)if(seen[i])used.push(i);return{name:k,w:EW,h:EH,ox:EW/2,oy:-EY0,y0:EY0,...LP[k],...(r.haze?.[k]||{}),m:b.m,s:b.s,n:b.n,used}}
export const life=S=>(ALL[S.rg]||ALL.taiga).life(S);
export function gen(S){const L={};for(const k of ORDER)L[k]=layer(S,k);return{layers:L,life:life(S)}}

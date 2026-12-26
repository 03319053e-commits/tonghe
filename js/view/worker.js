// 后台线程：画窗外景物，画完把索引平面交回主线程
import {gen} from './gen.js';
onmessage=e=>{const {id,S}=e.data;try{const v=gen(S),T=[];for(const k in v.layers){const l=v.layers[k];T.push(l.m.buffer,l.s.buffer,l.n.buffer)}postMessage({id,v},T)}catch(err){postMessage({id,err:String(err&&err.stack||err)})}};

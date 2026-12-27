// 名册上的半身像：同一个人走近了拍，64×72
import {shoot,ink} from './chibi.mjs';import * as F from './folk.mjs';import * as C from './cat.mjs';
const {round}=Math;export const PW=64,PH=72;
// [放大, 头顶留多少, 往右挪]
const SET={qin:[1.34,30,0],lin:[1.3,31,-1],shen:[1.34,29,1],vera:[1.2,41,0],lu:[1.3,33,1],eino:[1.3,31,2]};
export function portrait(id,o){const v={w:PW,h:PH,ox:PW/2,oy:0};let r;
  if(id==='cat'){v.oy=76;v.ox=49;r=C.catFace(ink(shoot(C.cat({up:1,k:3.1,yaw:10,ear:o.joy?1:0,T:o.T}),v),{tex:C.catTex,dither:1}),o.joy?'joy':o.blink?'shut':'open',o.talk)}
  else{const [k,top,dx]=SET[id],p={yaw:id==='eino'?-13:13,k,solo:1,...o},m=F.make(id,p).marks.hd.p;v.ox+=dx;v.oy=round(top+m[1]);r=F.draw(id,p,{...v,show:['body','head']})}
  return{n:'',w:PW,h:PH,ox:0,oy:0,hd:[0,0],c:[...r.pn].map((p,i)=>p?p+':'+r.tone[i]:'')}}

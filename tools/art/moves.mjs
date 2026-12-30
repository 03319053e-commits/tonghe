// 六个人和猫的动作表：[名字, 部位, 参数]。people.mjs 照着画，预览也用它
const {cos,sin,PI}=Math;
export const W=150,B='body',H='head',O='over';
export const FACES=[['n',{}],['b',{blink:1}],['t',{talk:1}],['u',{talk:2}],['j',{joy:1}],['k',{joy:1,talk:2}]];
const both=(L,n,o)=>L.push([n,B,o],[n,O,o]);
// 坐着的人：w 干活 u 伸手拨开关 t 转椅子 f 面对人 g 比划 p 做自己的事
function seat(id,{py=18,hob,hh={},g='palm',pencil}){const w={yaw:W,la:'work',ra:'work',lean:4},L=[['t2',B,{yaw:66,la:'lap',ra:'lap'}],['f0',B,{yaw:30,la:'lap',ra:'lap'}],['f1',B,{yaw:30,la:'lap',ra:'lap',br:1}]];
  // 背对镜头的几张，椅背单独一层，盖在头发前面
  both(L,'w0',w);both(L,'w1',{...w,br:1});both(L,'u0',{...w,ra:'up'});both(L,'u1',{...w,la:'up'});both(L,'t1',{yaw:108,la:'lap',ra:'lap'});
  both(L,'g0',{yaw:30,la:'lap',ra:g,pencil});both(L,'g1',{yaw:30,la:'lap',ra:g+'2',pencil});hob.forEach((o,i)=>both(L,'p'+i,{yaw:py,...o}));
  const h=(n,o)=>L.push([n,H,o]);h('hw',{yaw:W});h('h1',{yaw:108});h('h9n',{yaw:90});h('h9b',{yaw:90,blink:1});h('h2n',{yaw:66});for(const [k,o]of FACES)h('h3'+k,{yaw:30,...o});for(const [k,o]of[['n',{}],['b',{blink:1}],['j',{joy:1}]])h('hp'+k,{yaw:py,...hh,...o});return L}
const step=i=>{const p=i/8*2*PI;return{walk:i,bob:cos(2*p)*1.5-.7}},eight=f=>Array.from({length:8},(_,i)=>f(i));
export const LIST={
  qin:seat('qin',{py:20,g:'point',hob:[{la:'mug',ra:'mug',prop:'mug'},{la:'sip',ra:'sip',prop:'sip',hy:20,hn:5,hu:1.2,nod:5},{la:'lap',ra:'hold',prop:'watch'}],hh:{nod:5}}),
  lin:[...seat('lin',{py:0,hob:[{la:'earsD',ra:'earsU'},{la:'earsU',ra:'earsD'}]}),['hw-',H,{yaw:W,sway:-3}],['hw+',H,{yaw:W,sway:3}],['hpl',H,{yaw:0,blink:1,tilt:7}],['hpr',H,{yaw:0,blink:1,tilt:-7}]],
  shen:seat('shen',{py:18,g:'point',pencil:1,hob:[{la:'hold',ra:'draw',prop:'chart'},{la:'hold',ra:'draw',prop:'chart',write:-3}],hh:{nod:11}}),
  vera:seat('vera',{py:14,hob:[{la:'knitA',ra:'knitB',prop:'knit'},{la:'knitB',ra:'knitA',prop:'knit',stitch:1}],hh:{nod:7}}),
  lu:(L=>{both(L,'m1',{yaw:0,la:'sip',ra:'sip',prop:'sip',hy:0,hn:0,hu:0});both(L,'g0',{yaw:26,ra:'palm'});both(L,'g1',{yaw:26,ra:'palm2'});return L})([...eight(i=>['w'+i,B,{yaw:60,...step(i),wind:sin(i/4*PI)*2+1.4}]),...eight(i=>['x'+i,B,{yaw:60,...step(i),la:'box',ra:'box',prop:'box'}]),['x0',O,{yaw:60,la:'box',ra:'box',prop:'box'}],
    ...eight(i=>['y'+i,B,{yaw:60,...step(i),la:'carry',ra:'carry',prop:'bowl'}]),['k0',B,{yaw:172,la:'lift',ra:'lift'}],['k1',B,{yaw:172,la:'lift2',ra:'lift2'}],['k2',B,{yaw:172}],['hk',H,{yaw:172}],
    ['t0',B,{yaw:30}],['s0',B,{yaw:0}],['s1',B,{yaw:0,br:1}],['a0',B,{yaw:26}],['a1',B,{yaw:26,br:1}],['m0',B,{yaw:0,la:'mug',ra:'mug',prop:'mug'}],['c0',B,{yaw:0,la:'hold',ra:'draw',prop:'clip'}],['c1',B,{yaw:0,la:'hold',ra:'draw',prop:'clip',write:-2}],
    ['hsn',H,{yaw:46}],['hsb',H,{yaw:46,blink:1}],['hsh',H,{yaw:46,hop:2.4}],['h0n',H,{yaw:0}],['h0b',H,{yaw:0,blink:1}],...FACES.map(([k,o])=>['hf'+k,H,{yaw:26,...o}]),['hdn',H,{yaw:0,nod:10}],['hdb',H,{yaw:0,nod:10,blink:1}]]),
  eino:[...eight(i=>['w'+i,B,{yaw:60,...step(i),k:.62}]),['b0',B,{yaw:180,k:.62}],['b1',B,{yaw:180,br:1.7,k:.62}],['f0',B,{yaw:24,k:.62,ra:'wide'}],['f1',B,{yaw:24,br:1.7,k:.62,ra:'wide'}],['t0',B,{yaw:90,k:.62}],
    ['hsn',H,{yaw:44,k:.62}],['hsb',H,{yaw:44,blink:1,k:.62}],['hb',H,{yaw:180,k:.62}],['h9',H,{yaw:90,k:.62}],...FACES.map(([k,o])=>['hf'+k,H,{yaw:24,k:.62,...o}])],
  cat:[['s0','shut',{br:0}],['s1','shut',{br:.6}],['s2','shut',{br:1.2}],['u0','open',{up:1}],['u1','shut',{up:1}],['u2','open',{up:1,tail:.7}],['u3','open',{up:1,tail:1.7}],['u4','joy',{up:1,tail:1.7,ear:1}],['u5','joy',{up:1,tail:1.1}],['u6','open',{up:1,ear:1}],...eight(i=>['w'+i,'open',{walk:i,tail:sin(i/4*PI)*.6}]),['e0','shut',{eat:0}],['e1','shut',{eat:1}],['e2','shut',{eat:0,tail:1}],...[0,1,2,3].map(i=>['o'+i,'',{bowl:i}])]
};

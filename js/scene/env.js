// 光照环境：由太阳高度、云量、能见度等推出整套颜色
export const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const L=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const cl=(v,a,b)=>v<a?a:v>b?b:v;

// 每个关键帧：天顶、天中、地平、雾、环境光、主光、窗光颜色、窗光强度、灯光系数
const K=(e,zen,mid,hor,fog,amb,key,win,wi,lamp,star)=>({e,zen:hex(zen),mid:hex(mid),hor:hex(hor),fog:hex(fog),amb:hex(amb),key:hex(key),win:hex(win),wi,lamp,star});
const CLEAR=[
  K(-18,'#05090d','#0c161a','#1f3236','#18272b','#273640','#2f444e','#3b545e',.15,1,1),
  K(-9, '#091015','#152329','#324448','#27373a','#33434b','#3a4e55','#4c6871',.22,1,.55),
  K(-4, '#14222a','#33444b','#7c6155','#535c59','#4a5c61','#70594f','#71878d',.40,.92,.08),
  K(0,  '#263840','#566562','#ad7550','#7c7267','#5d6c70','#c37c4c','#a89e8c',.66,.66,0),
  K(5,  '#364c53','#667772','#ac9468','#868571','#687c7d','#c69a62','#bcae8a',.74,.46,0),
  K(16, '#3c555c','#677f7b','#9ca794','#838f84','#6f8486','#c5b487','#b9c0ab',.80,.34,0)
];
const OVER=[
  K(-18,'#080c0e','#131b1d','#2a3735','#212d2b','#2a3639','#212e32','#3c5054',.15,1,0),
  K(-9, '#0e1517','#1f2b2c','#3c4a47','#303e3c','#36454a','#2a383c','#516668',.23,1,0),
  K(-4, '#222e31','#3e4d4d','#5f6b66','#52605b','#4f5f61','#3f4b4c','#76867f',.36,.92,0),
  K(0,  '#3f4c50','#58655f','#76817a','#6b7770','#5f6f71','#4d5856','#929c91',.56,.68,0),
  K(5,  '#4d5c5f','#697570','#89938a','#7b867d','#6f7f7f','#61685f','#a7b0a2',.76,.48,0),
  K(16, '#57676a','#73807b','#929b90','#848f85','#78888a','#6c726a','#b4bcae',.88,.36,0)
];
const mixK=(a,b,t)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?L(a[k],b[k],t):a[k]+(b[k]-a[k])*t;return o};
function pick(T,e){if(e<=T[0].e)return T[0];for(let i=0;i<T.length-1;i++)if(e<T[i+1].e)return mixK(T[i],T[i+1],(e-T[i].e)/(T[i+1].e-T[i].e));return T[T.length-1]}

const mute=(c,lim)=>{const y=c[0]*.3+c[1]*.59+c[2]*.11,m=Math.max(...c.map(v=>Math.abs(v-y)));if(m<=lim)return c;const f=(lim+(m-lim)*.32)/m;return c.map(v=>y+(v-y)*f)};
// elev 太阳高度角(度)；cloud 0..1；vis 能见度(公里)；precip 0..1 降水强度；moon 0..1 月光
// air：各地空气的底色与通透程度 {tint:[r,g,b],hz}
export function makeEnv({elev=-20,cloud=.7,vis=20,precip=0,moon=0}={},air={}){
  const c=cl(cloud*1.05,0,1);const cc=c*c*(3-2*c);
  const k=mixK(pick(CLEAR,elev),pick(OVER,elev),cc);
  const night=cl((2-elev)/8,0,1);
  if(moon>0&&elev<-4){const t=moon*(1-cc*.8)*.5;k.key=L(k.key,[150,180,225],t*.55);k.amb=L(k.amb,[92,120,165],t*.35)}
  // 雾：能见度换算成消光系数，再加一点常年的薄霾，保证远处建筑始终朦胧
  const beta=cl(3.0/Math.max(vis,.15),0,14);
  const haze=.74*(air.hz??1)+beta*.9+precip*.7;
  if(air.tint){const tn=(c,a)=>c.map((v,i)=>Math.min(255,v*(1+(air.tint[i]-1)*a)));k.fog=tn(k.fog,1);k.hor=tn(k.hor,1);k.mid=tn(k.mid,.8);k.zen=tn(k.zen,.5);k.win=tn(k.win,.5)}
  // 晚霞再红也压在灰调子里：颜色离灰太远的，往回收
  for(const [q,m]of[['hor',28],['fog',28],['mid',30],['key',38]])k[q]=mute(k[q],m);
  // 夜里厂区灯火把低空的雾映亮
  const glow=night*(.35+.65*cc);
  return{...k,elev,cloud:c,vis,precip,moon,night,haze,glow,lampOn:k.lamp}
}

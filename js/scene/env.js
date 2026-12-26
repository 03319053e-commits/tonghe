// 光照环境：由太阳高度、云量、能见度等推出整套颜色
export const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const L=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const cl=(v,a,b)=>v<a?a:v>b?b:v;

// 每个关键帧：天顶、天中、地平、雾、环境光、主光、窗光颜色、窗光强度、灯光系数
const K=(e,zen,mid,hor,fog,amb,key,win,wi,lamp,star)=>({e,zen:hex(zen),mid:hex(mid),hor:hex(hor),fog:hex(fog),amb:hex(amb),key:hex(key),win:hex(win),wi,lamp,star});
const CLEAR=[
  K(-18,'#0a1226','#1a2c4a','#38547a','#2c4566','#3c547e','#45618f','#5f86b8',.21,1,1),
  K(-9, '#0f1a33','#223658','#4c5f7f','#3a4d6b','#4a628a','#4f6690','#7c9cc8',.30,1,.55),
  K(-4, '#26406b','#5b7099','#b9929a','#8d8ea6','#7286ab','#a08a96','#9fb4d8',.50,.9,.08),
  K(0,  '#4a6d9c','#96a2b9','#f0b48c','#c9b1a9','#8d9cba','#ffb27a','#d7cfd0',.72,.62,0),
  K(5,  '#6a92bf','#b0c3d3','#f3d9b4','#d6d3ca','#a3b4cb','#ffd29a','#ecdfc8',.9,.38,0),
  K(16, '#5f93c9','#a3c6e0','#dfeaee','#cfdde6','#b1c4d8','#fff0d8','#eaf0f0',1,.25,0)
];
const OVER=[
  K(-18,'#141f2e','#273a4e','#4f6678','#3d5265','#465b75','#34465a','#6483a4',.22,1,0),
  K(-9, '#1f2e3e','#364c60','#5b7284','#4b6274','#526a83','#3e5062','#7f9ab4',.32,1,0),
  K(-4, '#3f5164','#5d7285','#8596a2','#758795','#7489a0','#5c6c7a','#9fb1c4',.46,.9,0),
  K(0,  '#73838f','#91a0a9','#b4bdc0','#a5b0b5','#94a4b2','#7c868c','#bfcad2',.68,.62,0),
  K(5,  '#93a1aa','#afbabf','#ccd2d2','#bfc8ca','#a9b6c0','#9a9f9f','#d6dcde',.86,.4,0),
  K(16, '#a9b6bd','#c4cdd0','#dde2e1','#d2d9da','#bcc7ce','#b4b8b6','#eaeeee',1,.28,0)
];
const mixK=(a,b,t)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?L(a[k],b[k],t):a[k]+(b[k]-a[k])*t;return o};
function pick(T,e){if(e<=T[0].e)return T[0];for(let i=0;i<T.length-1;i++)if(e<T[i+1].e)return mixK(T[i],T[i+1],(e-T[i].e)/(T[i+1].e-T[i].e));return T[T.length-1]}

// elev 太阳高度角(度)；cloud 0..1；vis 能见度(公里)；precip 0..1 降水强度；moon 0..1 月光
// air：各地空气的底色与通透程度 {tint:[r,g,b],hz}
export function makeEnv({elev=-20,cloud=.7,vis=20,precip=0,moon=0}={},air={}){
  const c=cl(cloud*1.05,0,1);const cc=c*c*(3-2*c);
  const k=mixK(pick(CLEAR,elev),pick(OVER,elev),cc);
  const night=cl((2-elev)/8,0,1);
  if(moon>0&&elev<-4){const t=moon*(1-cc*.8)*.5;k.key=L(k.key,[150,180,225],t*.55);k.amb=L(k.amb,[92,120,165],t*.35)}
  // 雾：能见度换算成消光系数，再加一点常年的薄霾，保证远处建筑始终朦胧
  const beta=cl(3.0/Math.max(vis,.15),0,14);
  const haze=.62*(air.hz??1)+beta*.9+precip*.9;
  if(air.tint){const tn=(c,a)=>c.map((v,i)=>Math.min(255,v*(1+(air.tint[i]-1)*a)));k.fog=tn(k.fog,1);k.hor=tn(k.hor,.9);k.mid=tn(k.mid,.4)}
  // 夜里厂区灯火把低空的雾映亮
  const glow=night*(.35+.65*cc);
  return{...k,elev,cloud:c,vis,precip,moon,night,haze,glow,lampOn:k.lamp}
}

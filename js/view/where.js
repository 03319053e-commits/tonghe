// 某个地方、某个日子，窗外该是什么样：景观区、物候、配色。纯计算，不碰画布
import {M,clamp,lerp,smooth} from './base.js';
import {FUR} from './fauna.js';import {ALB} from '../scene/materials.js';import {comp} from './comp.js';

export const NAMES={taiga:'北方针叶林',arctic:'北极峡湾与苔原',antarctic:'南极冰原',iceland:'火山苔原',larch:'西伯利亚落叶松林',steppe:'草原',temperate:'温带田野',britain:'不列颠丘陵',alpine:'高山',medit:'地中海岸',desert:'沙漠',sonora:'仙人掌荒漠',savanna:'稀树草原',rainforest:'热带雨林',india:'南亚平原',jiangnan:'江南水乡',huabei:'华北山野',japan:'日本里山',tibet:'青藏高原',andes:'安第斯高原',outback:'澳洲内陆',seasia:'东南亚梯田',island:'热带海岛'};
export const ORDER=Object.keys(NAMES);
const VN={'taiga:mix':'针阔混交林','steppe:pr':'北美大平原','steppe:pampa':'潘帕斯草原','steppe:mn':'蒙古草原','steppe:kz':'中亚草原','steppe:anat':'安纳托利亚草原','steppe:ua':'黑土草原','temperate:ne':'北美阔叶林','temperate:south':'墨西哥湾岸','britain:fk':'南大西洋荒原','alpine:nz':'南岛山湖','alpine:nw':'太平洋西北','alpine:pat':'巴塔哥尼亚','alpine:tian':'天山','alpine:cauc':'高加索','alpine:fjord':'挪威峡湾','medit:ca':'加州海岸','desert:cold':'胡杨戈壁','desert:persia':'波斯高原','desert:ata':'阿塔卡马','desert:namib':'纳米布','sonora:mx':'墨西哥高原','savanna:cer':'塞拉多','rainforest:atl':'大西洋雨林','rainforest:ca':'中美雨林','india:wet':'南印度','india:hill':'喜马拉雅南麓','medit:cl':'智利中部谷地','jiangnan:karst':'喀斯特峰林','jiangnan:ling':'岭南','huabei:ne':'东北林海','huabei:kr':'朝鲜半岛','outback:se':'桉树林','seasia:karst':'红河与峰林'};
export const label=(rg,v)=>VN[rg+':'+v]||NAMES[rg];

const B=(a,b,c,d)=>(q)=>q.lat>=a&&q.lat<=b&&q.lon>=c&&q.lon<=d;
// 由上到下，先中先得。q={lat,lon,cc,e(海拔米，未知为 null)}
const RULES=[
  ['antarctic','',q=>q.lat<-60],
  ['iceland','',B(63,67,-25,-13)],['iceland','',B(61.3,62.6,-8,-6)],['iceland','',q=>q.lat<-44&&q.lat>-60&&(q.lon>-45&&q.lon<140)],
  ['arctic','',q=>q.lat>71],['arctic','',B(59,84,-75,-11)],['arctic','',B(58,84,-100,-60)],['arctic','',B(68.4,72,-170,-95)],['iceland','',B(51,58.4,-180,-156.5)],['arctic','',B(58.4,72,-172,-160)],['arctic','',B(67,72,-125,-95)],['arctic','',q=>q.lat>61.5&&(q.lon>165||q.lon<-169)],['arctic','',B(67,72,11,24.6)],['arctic','',B(68.5,72,24.6,62)],
  ['antarctic','',q=>q.lat<-59],
  // 不列颠群岛
  ['britain','',q=>q.cc==='GB'||q.cc==='IE'||(q.lat>49.8&&q.lat<61&&q.lon>-11&&q.lon<2&&!(q.lat<51.12&&q.lon>1.35))],['britain','fk',B(-52.6,-51,-62,-57)],
  // 东亚
  ['huabei','kr',q=>q.cc==='KR'||q.cc==='KP'||(q.cc!=='CN'&&q.cc!=='JP'&&((q.lat>33&&q.lat<39.9&&q.lon>124.6&&q.lon<129.62&&!(q.lat<34.9&&q.lon>129))||(q.lat>=39.9&&q.lat<42.4&&q.lon>126&&q.lon<130.2&&q.lat<39.9+(q.lon-124.3)*.55)||(q.lat>39.5&&q.lat<40.2&&q.lon>124&&q.lon<126.6)))],
  ['island','',B(23.9,29.4,122.9,131.5)],['island','',B(17.5,20.25,108.4,111.3)],
  ['japan','',q=>q.cc==='JP'||(q.lat>30&&q.lat<34.8&&q.lon>128.5&&q.lon<132.4)||(q.lat>32.5&&q.lat<37.2&&q.lon>=131&&q.lon<142)||(q.lat>=36&&q.lat<41.7&&q.lon>135.8&&q.lon<142.4)||(q.lat>=41.2&&q.lat<45.7&&q.lon>139.2&&q.lon<145.9)],
  ['seasia','',B(21.8,25.5,119.9,122.2)],
  ['tibet','',q=>q.lat>26.5&&q.lat<39.5&&q.lon>76&&q.lon<104&&q.e>3000],['tibet','',q=>q.e==null&&q.lat>28.4&&q.lat<36.2&&q.lon>79&&q.lon<101.4],
  ['alpine','tian',q=>q.lat>36.3&&q.lat<43.6&&q.lon>68.2&&q.lon<82.5&&!(q.lat>39.6&&q.lon<68.8)&&(q.e==null||q.e>380)&&!(q.lat<40.2&&q.lon>75.5)],
  ['jiangnan','karst',B(21.9,27.3,102.2,111.4)],['jiangnan','ling',B(20.2,26.2,111.4,120)],
  ['jiangnan','',B(26,33.6,101.5,123)],
  ['huabei','ne',q=>q.cc!=='MN'&&q.cc!=='RU'&&q.lat>41.2&&q.lat<53.6&&q.lon>120.4&&q.lon<135.1&&!(q.lat>48.3&&q.lon>130.9)&&!(q.lat<45.2&&q.lon>131.4)&&!(q.lat>49.9&&q.lon>127.6)],
  ['steppe','mn',q=>q.cc==='MN'||(q.lat>41.6&&q.lat<50.5&&q.lon>87.8&&q.lon<120.4&&!(q.lat<43.2&&q.lon<107))||(q.lat>40.2&&q.lat<=41.6&&q.lon>108.5&&q.lon<114)],
  ['desert','cold',B(36,43.2,75.5,107)],['steppe','kz',B(43.2,50,79,90.5)],
  ['huabei','',B(33.6,41.7,101.4,123)],['huabei','',B(41.2,43.2,117,120.5)],
  // 西伯利亚、远东、中亚
  ['temperate','',B(42.4,45.2,130.2,137)],['larch','',q=>q.lat>45&&q.lon>95&&q.lon<=180],['steppe','ua',B(44,54.6,45,52)],['steppe','kz',B(43,54.6,45,95)],['steppe','kz',B(44,47,45,60)],['larch','',B(66,72,75,95)],['arctic','',B(66.3,72,55,75)],['taiga','',q=>q.lat>=54.6&&q.lon>45&&q.lon<=95],
  ['desert','cold',B(35.5,45,51.5,69)],
  // 南亚、中东
  ['india','hill',q=>q.lat>26.6&&q.lat<34.9&&q.lon>73.2&&q.lon<97&&q.e>900],['desert','persia',B(24.4,39.6,44.4,63)],['desert','persia',B(29.3,37,63,70.4)],['desert','',B(22,30.2,63,72.4)],
  ['india','wet',B(5,12.6,74,82)],['india','',B(8,34.9,68,92.3)],
  ['island','',B(-10,8,71,74.2)],
  // 东南亚
  ['rainforest','',B(-4.6,7.4,108.6,119.4)],['rainforest','',B(.9,7,99.8,104.6)],['rainforest','',B(-4.5,5.8,95,106)],['rainforest','',B(-10.8,0,130.8,152)],
  ['seasia','karst',B(17.5,23.6,102,108.4)],['seasia','',B(-11,28,92,127)],
  // 欧洲
  ['alpine','fjord',q=>q.lat>58.6&&q.lat<67&&q.lon>4&&q.lon<(q.lat<62.6?8.2:q.lat<64.5?10.2:14.6)],
  ['temperate','',B(53.6,58,7.5,15.6)],['taiga','',q=>q.lat>58&&q.lon>8&&q.lon<=45],['taiga','mix',q=>q.lat>53.6&&q.lon>20.8&&q.lon<=52],
  ['alpine','',q=>q.e>1150&&q.lat>42.2&&q.lat<50&&q.lon>-2&&q.lon<27],['alpine','',B(45.75,47.85,5.95,14.6)],
  ['steppe','',B(38.3,41.9,47.4,51.4)],['alpine','cauc',q=>q.lat>39.6&&q.lat<44&&q.lon>39.4&&q.lon<48.5&&(!(q.e<350)||(q.lon<40.7&&q.lat>43.2))],
  ['steppe','ua',q=>q.lat>44.3&&q.lat<54&&q.lon>(q.lat>49.6?33.5:28.6)&&q.lon<=52],['steppe','ua',B(43.4,45.6,27.5,45)],
  ['medit','',q=>q.lat>=34.8&&q.lat<43&&q.lon>-10&&q.lon<3.5&&!(q.lat>42.75&&q.lon<-1)],['medit','',B(43,44.25,2.4,7.7)],['medit','',q=>q.lat>=36&&q.lat<44.65&&q.lon>=7.5&&q.lon<15.6],['medit','',B(36,42.2,15.6,19.2)],['medit','',B(42,44.4,14.5,18.3)],['medit','',B(34.4,41.6,19.2,30.8)],['medit','',B(34.4,37.4,30.8,36.6)],['medit','',B(31.2,34.8,34.2,36.1)],['medit','',q=>q.lat>(q.lon<-5.5?32.2:34.3)&&q.lat<37.4&&q.lon>-10&&q.lon<11.6],['medit','',B(32.2,33.2,11.6,24)],['medit','',B(27,33.5,-19,-13.35)],['medit','',B(36,40.2,-32,-24)],
  ['temperate','',B(40.7,42.2,31,42.6)],['steppe','anat',B(37,41.6,30.8,44.6)],
  // 非洲与阿拉伯
  ['savanna','',B(4,14.9,34,41)],['desert','persia',B(29,37.6,38,44.5)],['desert','',B(12.4,35.5,34.8,60.5)],['desert','',B(17,33.2,-17.6,36.8)],['desert','',B(10.4,18,40.6,45)],['desert','namib',B(-29.5,-15.5,11,15.9)],
  ['island','',B(-2,4.2,5,8.4)],['rainforest','',q=>q.lat>-6.2&&q.lat<7.9&&q.lon>7.8&&q.lon<29.3],['rainforest','',q=>q.lat>4&&q.lat<9.6&&q.lon>-13.8&&q.lon<=7.8],
  ['medit','',B(-35.2,-32.4,17.4,21.5)],['rainforest','',B(-25.5,-12,48.4,50.6)],['island','',B(-23,-3,50.6,65)],['savanna','',B(-35.2,17,-17.7,51.5)],['island','',B(14,18,-26,-22)],
  // 北美
  ['alpine','',B(56,63.4,-156,-141)],['alpine','nw',B(45,60,-141,-121)],['alpine','nw',B(40.3,45,-125,-121.4)],
  ['taiga','',q=>q.lat>54&&q.lon<-52],['taiga','',B(46.4,54,-68,-52)],['taiga','',B(48.6,54,-95.5,-68)],
  ['medit','ca',q=>q.lat>31.8&&q.lat<40.3&&q.lon>-125&&q.lon<(q.lat>38.8?-120.4:q.lat>35?-119.6+(38.5-Math.min(38.5,q.lat))*.6:-116.6)],
  ['alpine','',q=>q.lat>37&&q.lat<54&&q.lon>-121.4&&q.lon<-104.6&&(q.e==null?q.lon<-110&&!(q.lat>52.5&&q.lon>-116):q.e>1250)&&!(q.lon<-116&&q.lat<41)],
  ['sonora','',q=>q.lat>23&&q.lat<41.5&&q.lon>-121&&q.lon<(q.lat>30?-102:-99.4)],['sonora','mx',q=>q.lat>16&&q.lat<=23&&q.lon>-105&&q.lon<-91&&q.e>900],['sonora','mx',q=>q.e==null&&q.lat>18.6&&q.lat<=23&&q.lon>-104&&q.lon<-97.6],
  ['steppe','pr',B(33.4,54,-121,-96)],['steppe','pr',B(39,48.6,-96,-87.4)],['steppe','pr',B(30.6,33.4,-103,-96.4)],
  ['island','',B(25,35,-76,-55)],['island','',B(9.5,27.3,-85,-59)],['temperate','south',B(24.6,33.6,-99.4,-77.5)],['temperate','ne',B(33.4,50,-96,-60)],
  ['island','',B(18,23,-90.4,-86)],['rainforest','ca',B(6,23,-106,-77.2)],
  // 南美
  ['andes','',q=>q.lat>-31&&q.lat<11.5&&q.lon>-80&&q.lon<-61.5&&q.e>2100],['andes','',q=>q.e==null&&q.lat>-28&&q.lat<-12&&q.lon>(q.lat<-17.4?-69.6:-72.2)&&q.lon<-65.1],
  ['desert','ata',q=>q.lat>-31&&q.lat<-4.4&&q.lon>-82&&q.lon<-68.3&&q.lon<-77.6+Math.max(0,-q.lat-11)*1.35],
  ['medit','cl',B(-37.6,-31,-74.5,-68)],['alpine','pat',q=>q.lat<=-37.6&&q.lon>-76.5&&q.lon<(q.lat<-52?-63:-70.4)],['steppe','pampa',B(-56,-28.6,-70.4,-50)],
  ['rainforest','atl',B(-28.6,-19.4,-51.4,-39.6)],['island','',B(-19.4,-2.4,-41,-32)],['rainforest','',B(-13.5,13,-80,-43)],['savanna','cer',B(-31,-2,-67,-38)],
  // 大洋洲
  ['alpine','nz',B(-48,-34,166,179.9)],['outback','se',q=>q.lat<-31&&q.lat>-44.5&&q.lon>112&&q.lon<154&&!(q.lat>-34.6&&q.lon>118.5&&q.lon<147)],['outback','se',B(-31,-15.6,145.4,154)],['outback','',B(-39,-10,112,154)],
  ['island','',q=>Math.abs(q.lat)<30],
];
export function pickRegion(p){const q={lat:p.lat,lon:((p.lon+540)%360)-180,cc:(p.cc||'').toUpperCase(),e:p.elev??null};for(const [r,v,f]of RULES)if(f(q))return{rg:r,v};const a=Math.abs(q.lat);return{rg:a>66?'arctic':a>55?'taiga':a>40?'temperate':a>30?'medit':'desert',v:''}}

// 热带按当地历法算（干季雨季），其余地方南半球换算成北半球的季节
const RAW=new Set(['savanna','rainforest','seasia','island','india','andes','outback']),raw=(rg,v)=>RAW.has(rg)&&v!=='se';
export const LATS={taiga:61,arctic:72,antarctic:-78,iceland:64.5,larch:62,steppe:49,temperate:50,britain:53,alpine:46.8,medit:39,desert:25,sonora:32.5,savanna:-3,rainforest:-3,india:25,jiangnan:30.5,huabei:39.9,japan:35.7,tibet:30,andes:-16,outback:-24,seasia:-7.5,island:-17.6,'taiga:mix':55.7,'steppe:pampa':-36,'alpine:nz':-44.5,'alpine:pat':-50,'alpine:fjord':60.5,'savanna:cer':-15,'rainforest:atl':-23,'outback:se':-37,'britain:fk':-51.7,'medit:cl':-33.5,'desert:ata':-23,'desert:namib':-23,'huabei:ne':45.8,'huabei:kr':37.5,'jiangnan:ling':23,'jiangnan:karst':25,'temperate:south':30,'temperate:ne':43,'desert:cold':40,'desert:persia':32,'alpine:tian':43,'alpine:cauc':42.5,'alpine:nw':47.5,'medit:ca':35,'sonora:mx':19.5,'india:wet':10,'india:hill':27.7,'seasia:karst':21,'steppe:pr':43,'steppe:kz':50,'steppe:mn':47.5,'steppe:anat':39.5,'steppe:ua':48,'rainforest:ca':13};
// 每个地方的几季：[名称, 代表日（可以是相对展叶日、变色日的式子）, 典型气温, 典型雪深]，手选季节时用
const S4=(w,s,u,f)=>[['冬',w[2]??20,w[0],w[1]],['春',s[2]??'l9',s[0],s[1]],['夏',u[2]??205,u[0],u[1]],['秋',f[2]??'a15',f[0],f[1]]];
const SEAS={taiga:S4([-9,40],[9,0],[17,0],[6,0]),'taiga:mix':S4([-7,28],[12,0],[18,0],[7,0]),larch:S4([-33,32],[8,0],[18,0],[4,0]),arctic:S4([-17,45],[-1,9,152],[6,0],[2,0]),antarctic:[['极夜',20,-26,99],['极昼',205,-4,99]],iceland:S4([0,8],[6,0],[11,0],[5,0]),
  steppe:S4([-12,9],[12,0],[22,0],[8,0]),'steppe:mn':S4([-22,6],[8,0],[18,0],[3,0]),'steppe:kz':S4([-13,14],[13,0],[22,0],[7,0]),'steppe:anat':S4([0,4],[12,0],[23,0],[12,0]),'steppe:pampa':S4([11,0],[17,0],[24,0],[17,0]),'steppe:pr':S4([-7,10],[12,0],[23,0],[11,0]),'steppe:ua':S4([-4,8],[12,0],[23,0],[10,0]),
  temperate:S4([1,2],[12,0],[19,0],[10,0]),'temperate:ne':S4([-3,14],[14,0],[23,0],[13,0]),'temperate:south':S4([12,0],[20,0],[28,0],[21,0]),britain:S4([4,0],[10,0],[16,0],[10,0]),'britain:fk':S4([2,1],[6,0],[10,0],[6,0]),
  alpine:S4([-5,55],[8,3],[14,0],[6,0]),'alpine:nz':S4([5,1],[10,0],[16,0],[11,0]),'alpine:nw':S4([4,1],[11,0],[18,0],[11,0]),'alpine:pat':S4([2,6],[7,0],[11,0],[6,0]),'alpine:tian':S4([-6,14],[13,0],[23,0],[10,0]),'alpine:cauc':S4([-3,10],[12,0],[22,0],[11,0]),'alpine:fjord':S4([1,6],[10,0],[14,0],[8,0]),
  medit:S4([9,0],[15,0,102],[26,0],[18,0,302]),'medit:ca':S4([12,0],[15,0,85],[21,0],[18,0,302]),'medit:cl':S4([8,0],[14,0,100],[21,0],[14,0,302]),desert:[['冬',20,14,0],['夏',205,35,0]],'desert:cold':S4([-9,1],[16,0],[26,0],[11,0]),'desert:persia':S4([5,1],[18,0,92],[31,0],[18,0,302]),'desert:ata':[['冬',20,14,0],['夏',205,21,0]],'desert:namib':[['冬',20,14,0],['夏',205,20,0]],
  sonora:S4([11,0],[20,0,100],[32,0,222],[21,0,305]),'sonora:mx':S4([14,0],[18,0,100],[18,0,222],[16,0,300]),savanna:[['旱季','d',19,0],['雨季','w',22,0]],rainforest:[['少雨季','d',26,0],['多雨季','w',27,0]],island:[['旱季','d',26,0],['雨季','w',28,0]],india:[['凉季',20,16,0],['热季',128,33,0],['雨季',226,29,0],['秋收',290,26,0]],'india:wet':[['凉季',20,25,0],['热季',110,31,0],['雨季',226,27,0],['秋收',300,27,0]],'india:hill':[['凉季',20,8,0],['热季',128,21,0],['雨季',226,22,0],['秋收',290,16,0]],andes:[['旱季','d',6,0],['雨季','w',10,0]],outback:[['干季','d',14,0],['湿季','w',30,0]],'outback:se':S4([10,0],[14,0],[20,0],[15,0]),seasia:[['插秧','k12',27,0],['青禾','k55',28,0],['收割','k94',28,0]],
  jiangnan:S4([4,1,34],[13,0,86],[28,0],[17,0,'a10']),'jiangnan:karst':S4([8,0],[18,0,96],[27,0],[21,0,304]),'jiangnan:ling':S4([14,0],[20,0,84],[29,0],[23,0,304]),huabei:S4([-3,4],[14,0,'l3'],[27,0],[11,0]),'huabei:ne':S4([-19,24],[10,0],[23,0],[6,0]),'huabei:kr':S4([-1,4],[12,0,'l3'],[25,0],[13,0]),japan:S4([4,2],[12,0,'s'],[26,0],[13,0,'a20']),tibet:S4([-3,3],[9,0,132],[15,0],[7,0])};
const seas=(rg,v)=>SEAS[rg+':'+v]||SEAS[rg]||SEAS.temperate;
function onset(rg,v,lat,elev=0){const a=Math.abs(lat),up=clamp(elev,0,3500);let lo=clamp(95+2.1*(a-40)+up*.018,42,176),au=clamp(290-1.6*(a-40)-up*.012,228,318);if(rg==='steppe'&&v!=='pampa')au-=8;if(rg==='larch'){lo=Math.max(lo,140);au=Math.min(au,244)}if(rg==='arctic'){lo=172;au=228}if(rg==='iceland'){lo=138;au=255}if(rg==='tibet'){lo=122;au=276}return{lo,au}}
const sakura=a=>a<35.5?86:88+(a-35.5)*4.3;
function dayOf(q,rg,v,lat,elev){if(typeof q==='number')return q;const o=onset(rg,v,lat,elev),n=+q.slice(1)||0;if(q[0]==='l')return o.lo+n;if(q[0]==='a')return o.au+n;if(q[0]==='s')return sakura(Math.abs(lat));if(q[0]==='k')return((n-Math.round(Math.abs(lat)*7))%122+122)%122||122;const wet=rg==='savanna'&&Math.abs(lat)<=5&&v!=='cer'?112:lat>0?228:25;return q==='w'?wet:rg==='savanna'&&Math.abs(lat)<=5&&v!=='cer'?222:(wet+182)%365}
export const seasonsOf=(rg,v)=>seas(rg,v).map(x=>x[0]);
// 某一天的典型气温与雪深：在几个代表日之间插值
function clim(rg,v,lat,d){const L=seas(rg,v).map(([,q,T,sd])=>[dayOf(q,rg,v,lat,0),T,sd]).sort((a,b)=>a[0]-b[0]);if(L.length<2)return{T:L[0][1],sd:L[0][2]};let i=L.findIndex(x=>x[0]>d);if(i<0)i=0;const b=L[i],a=L[(i+L.length-1)%L.length],w=((b[0]-a[0])%365+365)%365||365,t=(((d-a[0])%365+365)%365)/w,u=t*t*(3-2*t);return{T:lerp(a[1],b[1],u),sd:lerp(a[2],b[2],u)}}

// 同一个区里，雪的厚薄差得很远：没有雪深资料时按纬度和离海的方向再修一道（只是估计）
function snowK(rg,v,la,lo){const k=(a,b,c,d)=>clamp((la-a)/b,c,d);if(rg==='japan')return(la>41.3?55:la>36&&lo<139.4+(la-37.5)*.45?(la>39?24:14):la>38.5?10:la>36?1:.2)/2;if(v==='ne')return rg==='huabei'?k(42,9,.25,1):k(39.5,3.5,.1,1.8);if(rg==='taiga'&&!v)return k(58,4,.35,1.5);if(rg==='steppe'&&v==='pr')return k(37,8,0,1.5);return 1}

// 物候：展叶、变色、落叶、花期、草色、庄稼
const bump=(d,c,w)=>{let x=Math.abs(((d-c)%365+547.5)%365-182.5);return x>w*2?0:smooth(w*2,w*.55,x)};
export function pheno(rg,v,{lat,dN,T,elev=0}){
  const a=Math.abs(lat),{lo,au}=onset(rg,v,lat,elev);
  const d=dN,leaf0=smooth(lo-7,lo+20,d)*(1-smooth(au+20,au+44,d)),turn=smooth(au-4,au+22,d)*(d<365?1:0),fresh=smooth(lo-8,lo+4,d)*(1-smooth(lo+16,lo+58,d));
  let green=smooth(lo-26,lo+12,d)*(1-.8*smooth(au+6,au+58,d));let leaf=leaf0,bloom=0,crop='bare',wet=0,dry=0;
  const S={lo,au};
  switch(rg){
    case'medit':leaf=smooth(66,100,d)*(1-smooth(312,345,d));green=clamp(Math.max(bump(d,85,58),bump(d,20,40),smooth(318,350,d)),.0,1);dry=bump(d,215,62);bloom=bump(d,45,11);crop=d<100||d>335?'young':d<158?'green':d<178?'gold':'stubble';break;
    case'desert':case'sonora':leaf=v==='cold'?leaf0:.8;green=rg==='sonora'?bump(d,85,26)*.7+bump(d,235,30)*.5:.12;bloom=rg==='sonora'?bump(d,100,16):0;dry=1-green;break;
    case'savanna':{const n=lat>5?bump(d,228,48):lat<-9||v==='cer'?bump(d,20,72):Math.max(bump(d,112,32),bump(d,322,26)*.85);wet=n;green=.10+.9*n;leaf=.25+.75*n;dry=1-n;break}
    case'rainforest':case'island':case'seasia':leaf=1;green=1;wet=lat>8?bump(d,235,75):lat<-5?bump(d,20,75):.7;bloom=.35;break;
    case'india':wet=clamp(bump(d,225,48)+(v==='wet'?bump(d,315,26)*.8:0),0,1);green=clamp(.22+wet*.8+bump(d,20,48)*.5,0,1);leaf=clamp(1-bump(d,80,22)*.5,0,1);dry=bump(d,125,34);bloom=bump(d,68,16);break;
    case'outback':leaf=1;wet=v==='se'?0:bump(d,35,50);green=v==='se'?clamp(.35+.6*bump(d,40,80),0,1):.14+.5*wet;dry=v==='se'?bump(d,215,60):1-wet;bloom=v==='se'?bump(d,75,26):bump(d,250,26);break;
    case'andes':{const n=bump(d,lat>0?120:35,60);wet=n;green=.18+.7*n;leaf=.6+.4*n;dry=1-n;break}
    case'tibet':green=smooth(128,172,d)*(1-smooth(262,300,d));leaf=leaf0;break;
    case'britain':green=.72+.28*green;leaf=leaf0;bloom=bump(d,125,16);break;
    case'japan':{const c=sakura(a);bloom=bump(d,c,6.5);S.plum=bump(d,48,13);leaf=smooth(c+3,c+22,d)*(1-smooth(au+22,au+42,d));break}
    case'jiangnan':bloom=bump(d,83+(a-30)*3,9);S.plum=bump(d,38,15);green=clamp(.34+.66*smooth(58,96,d)*(1-.85*smooth(315,350,d)),0,1);if(v==='ling'){leaf=Math.max(leaf,.85);green=Math.max(green,.75)}if(v==='karst')leaf=Math.max(leaf,.4);break;
    case'huabei':bloom=bump(d,lo+3,6.5);break;
    case'temperate':bloom=bump(d,lo+9,8);if(v==='south'){leaf=clamp(.55+.45*leaf0,0,1);green=.45+.55*green}break;
    case'alpine':bloom=bump(d,lo+38,24);if(v==='nw'||v==='nz')green=.55+.45*green;break;
    case'arctic':case'iceland':case'larch':bloom=bump(d,rg==='iceland'?172:190,14);break;
  }
  // 田里的庄稼
  if(rg==='jiangnan')crop=v==='ling'||v==='karst'?(d<72?'stubble':d<108?'flood':d<172?'green':d<196?'gold':d<214?'flood':d<292?'green':d<322?'gold':'stubble'):(bump(d,86,13)>.45?'flower':d<120?'young':d<152?'gold':d<176?'flood':d<278?'green':d<320?'gold':'stubble');
  else if(rg==='japan')crop=d<118?'bare':d<150?'flood':d<248?'green':d<288?'gold':'stubble';
  else if(rg==='huabei')crop=v==='ne'?(d<138?'bare':d<262?'green':d<285?'gold':'stubble'):v==='kr'?(d<140?'bare':d<160?'flood':d<255?'green':d<292?'gold':'stubble'):(d<62?'young':d<148?'green':d<166?'gold':d<268?'green':d<282?'bare':'young');
  else if(rg==='seasia'){const k=(d+Math.round(a*7))%122;crop=k<24?'flood':k<82?'green':k<104?'gold':'stubble'}
  else if(rg==='india')crop=d<62?'green':d<108?'gold':d<166?'bare':d<196?'flood':d<272?'green':d<306?'gold':'young';
  else if(rg==='temperate'&&v==='ne')crop=d<135?'bare':d<255?'green':d<288?'gold':'stubble';
  else if(rg==='temperate'&&v==='south')crop=d<95||d>300?'bare':'green';
  else if(rg==='temperate'||rg==='britain')crop=bump(d,lo+16,12)>.5?'flower':d<lo-14?'young':d<186?'green':d<218?'gold':d<250?'stubble':d<275?'bare':'young';
  else if(rg==='steppe')crop=v==='pampa'?(d<85||d>300?'young':d<148?'green':d<184?'gold':d<204?'stubble':'green'):d<lo?'bare':d<188?'green':d<232?'gold':d<268?'stubble':'bare';
  else if(rg==='tibet')crop=d<122?'bare':d<196?'green':d<196+22?'flower':d<258?'gold':'stubble';
  else if(rg==='andes'){const k=d;crop=k>330||k<70?'green':k<130?'gold':k<240?'bare':'young'}
  else if(rg==='savanna')crop=wet>.4?'green':'stubble';
  else if(rg==='alpine')crop='green';
  let turnA=turn,freshA=fresh;if(raw(rg,v)||rg==='outback'){turnA=0;freshA=.15}if(rg==='medit'||v==='south'||v==='nz')turnA*=.5;
  const ice=rg==='antarctic'?1:rg==='medit'||rg==='desert'?0:clamp((-1.5-T)/7,0,1);
  return{...S,leaf:clamp(leaf,0,1),turn:clamp(turnA,0,1),fresh:freshA,green:clamp(green,0,1),bloom,crop,wet,dry,ice,plum:S.plum||0}}

// —— 配色 ——
const H=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],mix=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t);
const BASE={GRASS:'#6f8650',DRY:'#ab9a68',SOIL:'#776353',ROCK:'#918d86',ROCK2:'#6d6a68',SAND:'#d3ba8c',WATER:'#5d8093',ICE:'#c3d6e2',LEAF:'#5d7a46',LEAF2:'#728f4e',LEAF3:'#4a663f',BLOOM:'#ecb7c6',EVER:'#41603f',PALM:'#5d7b45',BAMB:'#87a052',PALE:'#d8d3c6',TILE:'#4c5258',BRICK:'#96604c',WALLP:'#e6e1d5',PT1:'#a9483c',PT2:'#cba04a',PT3:'#4f7a96',CROP:'#7f9b4d',STRAW:'#d0b05e',RED:'#b03a2c',BLUE:'#41699a',YEL:'#d8ae48',GLAC:'#e9f1f7',LAVA:'#454244',MOSS:'#7f8d56',FOAM:'#eef4f5',VOID:'#2a2f35',FLOW:'#dcc13e'};
const AUT={temperate:['#c08a3c','#b0623a','#cba44c'],taiga:['#d0a13c','#d9ac42','#b8893a'],larch:['#cfa040','#dcb24a','#b88a38'],japan:['#b23f2e','#cc6c32','#d8aa3c'],huabei:['#d2a53a','#c57f38','#b5572f'],jiangnan:['#c79a44','#b4683c','#a08a48'],alpine:['#cf9d3c','#c17d36','#b5662f'],britain:['#b98a42','#a9703c','#c49c4c'],steppe:['#cda347','#c18c3c','#b98f45'],'temperate:ne':['#bd5530','#cf7f35','#a83c2c'],'huabei:kr':['#c05a32','#d39a3a','#a9402c'],tibet:['#d6a940','#caa044','#b98f3e'],iceland:['#b06a3a','#c78f42','#96562f'],arctic:['#a9552f','#b97a3a','#8f4630'],'desert:cold':['#ddb03e','#e4ba48','#c9973a'],'alpine:pat':['#b8432e','#c8662f','#a8392b']};
export function palette(rg,v,P,{wet=0}={}){const o={};for(const k in BASE)o[k]=H(BASE[k]);const S=(k,h)=>{o[k]=typeof h==='string'?H(h):h};
  if(rg==='taiga'||rg==='larch'){S('GRASS','#6c7c4e');S('MOSS','#7c8456')}
  if(rg==='britain'||rg==='iceland'){S('GRASS','#748c4c');S('ROCK','#87857f')}
  if(rg==='iceland'){S('ROCK','#59565a');S('ROCK2','#403e43');S('MOSS','#8f9b52');S('SOIL','#4d484a');S('FLOW','#7468b4');S('WATER',P.turn>.5?'#5d8696':'#6a9aa8')}
  if(rg==='arctic'){S('GRASS','#7d8456');S('MOSS','#7a7c50');S('ROCK','#7d7f82');S('ROCK2','#5d6066');S('WATER','#4f7288')}
  if(rg==='alpine'){S('ROCK','#8f9199');S('ROCK2','#6a6e79');S('GRASS','#77924f');S('WATER',v==='nz'||v==='pat'?'#4f9aa8':'#4f8594');if(v==='nz'){S('GRASS','#94934f');S('DRY','#b59f5a')}if(v==='nw')S('GRASS','#6b8449')}
  if(rg==='temperate'){S('TILE','#9c5943');S('WATER','#5f8089');if(v==='ne'){S('TILE','#6a6460');S('PT1','#96382f')}if(v==='south'){S('TILE','#77736c');S('MOSS','#8d9683');S('EVER','#4d6640')}}
  if(rg==='britain')S('TILE','#5b5a62');
  if(rg==='medit'){S('TILE','#b56a48');S('WATER','#3f7fa0');S('SOIL','#a07a58');S('ROCK','#b1a593');S('ROCK2','#8b8072');S('MOSS','#8f9a7a');S('EVER','#4b6343');S('FLOW','#8a6fb0');S('BLOOM','#e2c2cf');S('WALLP','#efebe0')}
  if(rg==='desert'){S('ROCK','#ad8b6b');S('ROCK2','#86684f');S('SOIL','#a98a64');S('WALLP','#cfb089');S('TILE','#4f94a0');S('PALM','#6b7f4a');S('EVER','#76804f');S('WATER','#4f8b93');if(v==='cold'){S('SAND','#cdb488');S('ROCK','#94857a')}if(v==='ata'){S('SAND','#c7a07c');S('ROCK','#a47a62')}if(v==='namib')S('SAND','#d0905e');if(v==='persia'){S('SAND','#c9ae84');S('ROCK','#a08672')}}
  if(rg==='sonora'){S('SAND','#cfa27a');S('SOIL','#b17e5c');S('ROCK','#b87553');S('ROCK2','#8d553d');S('CROP','#6f8a5a');S('MOSS','#8f9f84');S('EVER','#7a8558');S('WALLP','#d9b792');S('GRASS','#8b9360');if(v==='mx'){S('ROCK','#8f8078');S('ROCK2','#6f625c');S('WALLP','#e0c69a');S('TILE','#b0573a')}}
  if(rg==='savanna'){S('SOIL','#a5714d');S('SAND','#c79a68');S('DRY','#c2a45f');S('GRASS','#83924c');S('EVER','#64783f');S('WATER','#7f9088');S('ROCK','#97826f');S('ROCK2','#74614f')}
  if(rg==='rainforest'){S('SOIL','#84583f');S('WATER','#8a8060');S('GRASS','#64863f');S('EVER','#3c6238');S('LEAF','#4d7a3c');S('LEAF2','#6c9345');S('LEAF3','#2f5633');S('MOSS','#6f8c4a');S('BLOOM','#c8463a');if(v==='atl')S('WATER','#3f7f93')}
  if(rg==='india'){S('SOIL','#a37d58');S('WALLP','#e4d6b8');S('EVER','#4c6b3a');S('DRY','#bfa364');S('BLOOM','#cc4a2c');S('ROCK','#ab8a72');S('TILE','#a65a40');S('PT3','#6fa0b4');S('WATER','#6d8a80')}
  if(rg==='jiangnan'){S('EVER','#466a49');S('ROCK','#87897f');S('WATER',P.crop==='flood'?'#8fa6a8':'#6f8f8c');S('TILE','#43474c');S('BLOOM','#eeb0bd');if(v==='karst'){S('SOIL','#9a6a4e');S('ROCK','#9a9b95');S('WATER','#5f938a')}if(v==='ling'){S('SOIL','#a2694a');S('BLOOM','#c5402e');S('WALLP','#d8d2c4')}}
  if(rg==='huabei'){S('SOIL','#a58c68');S('ROCK','#9a9086');S('ROCK2','#756c66');S('BRICK','#7f8280');S('WALLP','#a4a49e');S('TILE','#5c6062');S('BLOOM','#f0cdd4');if(v==='kr'){S('ROCK','#aaa69f');S('WALLP','#ddd8ca');S('TILE','#4b4f55')}if(v==='ne'){S('SOIL','#5d4f46');S('BRICK','#96604c')}}
  if(rg==='japan'){S('EVER','#3d5a41');S('ROCK','#6f7178');S('ROCK2','#52555f');S('WALLP','#ddd5c4');S('BLOOM','#f3c9d4');S('TILE','#50565e')}
  if(rg==='tibet'){S('ROCK','#97887a');S('ROCK2','#6f6259');S('GRASS','#8f955a');S('DRY','#b3995f');S('SOIL','#a08767');S('WALLP','#ece4d6');S('RED','#8f3527');S('WATER','#3f8fa6');S('EVER','#6c7a4c')}
  if(rg==='andes'){S('ROCK','#9c7f6c');S('ROCK2','#75594b');S('DRY','#c3a55c');S('GRASS','#97964f');S('SOIL','#a5805f');S('WALLP','#c99a72');S('TILE','#a8624a');S('WATER','#4b86a0');S('EVER','#6f7a4a');S('CROP','#84925a')}
  if(rg==='outback'){S('SAND',v==='se'?'#b9a077':'#bb6e44');S('SOIL',v==='se'?'#97795a':'#a85a38');S('ROCK','#b05c3a');S('ROCK2','#85402a');S('DRY','#c3ab6b');S('GRASS',v==='se'?'#97985c':'#a39b62');S('EVER','#6f8060');S('MOSS','#9aa078')}
  if(rg==='seasia'){S('SOIL','#8a6146');S('EVER','#456b3c');S('LEAF','#54803f');S('LEAF2','#76994a');S('LEAF3','#3d6236');S('TILE','#a65a3c');S('WALLP','#e6d9bf');S('ROCK','#85867c');S('BLOOM','#f2e2d8');S('WATER','#7f9d9c')}
  if(rg==='island'){S('SAND','#eadcbd');S('WATER','#4fa3ac');S('EVER','#4a7546');S('GRASS','#78974b');S('BLOOM','#d9446a');S('ROCK','#6c6a62');S('ROCK2','#4f4e4a');S('TILE','#c8c2b2')}
  if(rg==='steppe'){S('GRASS','#879458');S('DRY','#bda66a');S('SOIL',v==='ua'?'#574a44':'#8a7358');if(v==='pr'||v==='pampa')S('GRASS','#80964f');S('TILE','#7a6a60')}
  // 叶色：初春嫩、盛夏深、秋天变
  const A=(AUT[rg+':'+v]||AUT[rg]||AUT.temperate).map(H),young=H('#a3b85c');['LEAF','LEAF2','LEAF3'].forEach((k,i)=>{o[k]=mix(mix(o[k],young,P.fresh*.55),A[i],P.turn)});
  o.GRASS=mix(o.DRY,mix(o.GRASS,H('#8aa554'),P.fresh*.4),clamp(P.green*1.08,0,1));o.MOSS=rg==='taiga'||rg==='arctic'||rg==='iceland'?mix(o.MOSS,A[2],P.turn*.55):o.MOSS;
  if(rg==='jiangnan'||rg==='japan')o.WATER=mix(o.WATER,H('#a9bcc0'),P.crop==='flood'?.25:0);
  // 路面：冰雪之外是沥青；雨后地面发暗
  o.ROAD=H({desert:'#b49a74',outback:'#a8704c',savanna:'#a57852',sonora:'#8d8078',tibet:'#8d8276',andes:'#8d8276'}[rg]||'#757a7d');const wk=1-.20*wet;for(const k of['GRASS','DRY','SOIL','ROCK','ROCK2','SAND','ROAD','LAVA','STRAW','TILE','BRICK'])o[k]=o[k].map(x=>x*wk);
  // 老印刷品的油墨：颜色收掉一半，各地偏各地的色；红的都往藏红里靠
  const [ir,ig,ib,sat]=INK[rg]||[1,1,1,.5],ink=(c,k)=>{const l=c[0]*.32+c[1]*.56+c[2]*.12;if(REDS.has(k))return mix(mix([l,l,l],c,.72),CRIM,.46);return[ir,ig,ib].map((t,i)=>(l+(c[i]-l)*sat)*t*.90)};
  const out={};for(const k in o)out[M[k]]=ink(o[k],k).map(x=>Math.min(255,Math.round(x))/255);for(const k in FUR)out[k]=ink(H(FUR[k]),+k===105?'RED':'').map(x=>x/255);for(let i=1;i<16;i++)if(i!==7&&i!==11)out[i]=ink(H(ALB[i]),i===9?'RED':'').map(x=>Math.min(255,x)/255);return out}
const CRIM=[118,34,38],REDS=new Set(['RED','PT1','BRICK']);
const INK={taiga:[.94,1.02,.98,.5],arctic:[.94,1,1.05,.5],antarctic:[.98,1,1.04,.35],iceland:[.94,.98,.94,.5],larch:[1.02,.99,.94,.45],steppe:[1.08,1.02,.86,.5],temperate:[1.02,1.02,.90,.5],britain:[.95,1.01,.96,.45],alpine:[.95,1,1.06,.5],medit:[1.06,1.02,.90,.5],desert:[1.12,1.02,.80,.5],sonora:[1.12,.96,.86,.6],savanna:[1.10,1.02,.78,.55],rainforest:[.86,1.04,.90,.55],india:[1.12,1.02,.80,.5],jiangnan:[.94,1.01,.99,.36],huabei:[1.08,1,.88,.5],japan:[1,.98,1.02,.45],tibet:[.96,.99,1.08,.6],andes:[1.05,.98,1,.5],outback:[1.16,.95,.80,.65],seasia:[.90,1.04,.90,.5],island:[.90,1.02,1.02,.5]};
// 空气的颜色：沙尘、湿热、干冷
export const TINT={taiga:[.95,1.02,.99],arctic:[.93,1,1.05],antarctic:[1,1,1.04],iceland:[.93,.98,.95],larch:[1.02,.99,.95],steppe:[1.09,.99,.87],temperate:[1.01,1.02,.92],britain:[.94,1,.97],alpine:[.94,1,1.06],medit:[1.06,1,.92],desert:[1.17,1,.82],sonora:[1.14,.95,.86],savanna:[1.15,.98,.78],rainforest:[.91,1.05,.94],india:[1.16,.96,.78],jiangnan:[.95,1.01,.99],huabei:[1.10,.97,.86],japan:[1.02,.97,1],tibet:[.95,.99,1.10],andes:[1.05,.97,1],outback:[1.17,.94,.80],seasia:[.94,1.05,.91],island:[.91,1.03,1.04]};
// 空气的通透程度：高原和极地清澈，湿热的地方朦胧
export const HAZE={tibet:.84,andes:.84,antarctic:.90,arctic:.92,alpine:.94,iceland:.96,outback:.92,sonora:.90,steppe:1.02,island:.98,medit:1,desert:1.08,rainforest:1.22,jiangnan:1.24,seasia:1.16,india:1.18};

// 汇总：place{lat,lon,cc,elev} + 实况{T 近两日均温, sd 厘米, rain 近两日毫米, rh} + 手选{rg,v,se} → 一份可序列化的景观说明
export function describe(p,o={},sel={}){
  const auto=pickRegion(p),man=sel.rg&&sel.rg!=='auto',rg=man?sel.rg:auto.rg,v=man?(sel.v||''):auto.v,own=!man||auto.rg===rg&&auto.v===v;
  const lat=own?p.lat:(LATS[rg+':'+v]??LATS[rg]??p.lat),elev=own?(p.elev||0):0,now=o.doy||1,Q=seas(rg,v),se=sel.se>=0&&sel.se<Q.length?+sel.se:-1;
  // 同一天，南半球算作半年之后；热带按当地历法
  const d=se>=0?dayOf(Q[se][1],rg,v,lat,elev):raw(rg,v)||(own&&p.lat>=0)||!own&&lat>=0&&p.lat>=0?now:own?(now+182)%365||1:p.lat>=0?now:(now+182)%365||1;
  const c=se>=0?{T:Q[se][2],sd:Q[se][3]}:clim(rg,v,lat,d),live=own&&se<0,T=live&&o.T!=null?o.T:c.T,sd=live?(o.sd??c.sd*snowK(rg,v,p.lat,p.lon)*clamp((1.5-T)/3,0,1)):c.sd,rh=live?(o.rh??70):70;
  const P=pheno(rg,v,{lat,dN:d,T,elev}),rain=live?(o.rain||0):P.wet>.6?5:0,wet=clamp(rain/8,0,1)*(T>1?1:0),rime=T<-12&&rh>84?1:0;
  let S=0;for(const [x,y]of[[0,0],[.5,2],[2,5],[5,8],[15,11],[40,13],[80,15]])if(sd>=x)S=y;if(sd>0&&S===0)S=1;let st=T<.5?Math.round(S*.9):T>2?Math.round(S*.3):Math.round(S*.6);if(rime)st=Math.max(st,13);if(rg==='antarctic'){S=15;st=15}
  return{rg,v,lat,lon:own?p.lon:null,dN:d,se,own,real:live&&o.sd!=null,T,sd,sg:S,st,rime,wetg:wet,...P,cf:comp(rg,v),name:label(rg,v),seed:own?Math.abs(Math.round(p.lat*131)*7919+Math.round(p.lon*131))%99991:4242}}

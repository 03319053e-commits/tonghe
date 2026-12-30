// 气密门后面：三十四年前的第九气象站。雁埠、石灯路都是编的。
// 不是梦，是一扇门。只有两个人在，都还年轻，话少，客气，看一眼就低头。大街上电车四分钟一趟。
// 屋里的东西都能动，傍晚那份报可以替他们抄：见 nine.js
import {HZ,FOOT,cl} from './stage.js';
import {L} from '../crew/say.js';
const {sin,cos,abs,floor,round,max,min}=Math,G=8.635; // 镜头离街面多高
export const STATION={id:'first',door:1,flat:1,folk:'y',who:['qy','vy'],half:526,max:330,when:'一九四七年',name:'第九气象站',cap:'雁埠石灯路九号，楼上',bg:'#0a0f11',air:{wind:0},bits:[],
 at:{qy:[-76,1],vy:[80,-1]},light:{lo:'#4a4a3e',hi:'#a8966c',rim:'#ffd696',rk:.5},
 init(D){const M=D.m,R=D.R;M.s=D.bright('out',(r,g,b,x,y)=>r>232&&g>150&&r>b+36&&y<372,90);
  // 往我们这边来的走左边，往那头去的走右边
  const L=M.v=[],add=(k,d,x,v,z)=>L.push({k,d,x,v,z,f:R()*6});add('t',-1,1.9,5.2,170);add('t',1,1.9,5.2,96);add('t',-1,1.9,5.2,330);for(let i=0;i<7;i++)add('k',i&1?1:-1,4.0+R()*1.4,1.7+R()*.6,54+i*26+R()*12);for(let i=0;i<3;i++)add('v',i&1?1:-1,3.8,6.6+R()*2,90+i*80);
  M.p=Array.from({length:64},()=>({s:R()<.5?-1:1,x:8.1+R()*2.3,z:84+R()*190,d:R()<.5?-1:1,v:.8+R()*.6,k:R()<.45?0:R()<.6?1:2,c:[['#2c302e','#6a2c30','#caa080'],['#3a332c','#8a7a58','#caa080'],['#23303a','#a8a48c','#c0987a'],['#4a3a34','#3c5a4c','#caa080']][R()*4|0],f:R()*6}))},
 draw(D){const t=D.t,g=D.g,M=D.m;D.lay('out');D.flock('a',{n:7,p:1,y:196,v:7,c:'#2c3638',gap:9,span:420,sp:9});
  // 街上：越远越小，近的盖住远的；开到窗台底下就看不见了
  for(const q of M.v){const o=q.z;q.z+=q.d*q.v*D.dt;if(q.z<38){q.z=q.k==='t'?330:250+D.R()*70}if(q.z>335)q.z=40;if(q.k==='t'&&q.d<0&&o>92&&q.z<=92)D.sfx?.('tram')}for(const q of M.p){q.z+=q.d*q.v*D.dt;if(q.z<80)q.z=270;if(q.z>274)q.z=82}
  const wet=D.nine?.fall>.4&&D.nine.wk==='rain',A=[...M.v.filter(q=>q.z<330),...M.p].sort((a,b)=>b.z-a.z);for(const q of A){const f=620/q.z,Y=HZ+f*G;if(!q.v||q.s){const X=q.s*q.x*f;if(abs(X)<150)D.man(X,Y,1,wet?1:q.k,f>6.6?3:f>4?2:1,q.c,t*5+q.f);continue}
    const S=[11.4,8.2,5.9,4.2,3.0];let n=0;while(n<4&&abs(S[n+1]-f)<abs(S[n]-f))n++;const X=q.d*q.x*f,to=q.d<0?1:0,k=round(f/S[n]*12)/12;if(q.k==='k')D.spr('k'+n,to*2+(floor(t*4.4+q.f)&1),X,Y,1,{k});else D.spr(q.k+n,to,X,Y,1,{k});
    if(q.k==='t'){if(to)D.glow(X,Y-1.2*f,1,max(4,round(f*1.1)),'#ffe0a0',.55,1.5);D.glow(X,Y-2.4*f,1,max(4,round(f*1.3)),'#ffb860',.22,1.6);if(sin(t*2.3+q.f*7)>.985)D.glow(X,Y-5.7*f,1,round(f*1.4),'#a8d8ff',.8,1.3)}else if(q.k==='v'&&to)for(const s of[-1,1])D.glow(X+s*.52*f,Y-.92*f,1,max(3,round(f*.7)),'#ffe8b0',.5,1.5)}
  D.flick(M.s.slice(0,26),1,6,'#f0a050',.28,.5);D.nine?.under(D);D.lay('room');
  // 吊灯、台灯、炉火；水壶在冒气，唱片在转
  D.glow(0,229,1,72,'#ffc878',.34+.02*sin(t*7),1.8);D.glow(0,230,1,20,'#ffe4b0',.55,1.5);if(D.nine?.lamp!==0)D.glow(-33,378,1,52,'#ffc070',.34,1.7);D.glow(206,429,1,34,'#f08a3c',.42+.10*sin(t*9)+.06*sin(t*5.3),1.6);D.smoke('k',188,384,1,{c:'#a8a898',up:9,wind:1.5,r:1,grow:1.4,life:4,a:.3,every:.5});
  {const a=t*4.6;for(const s of[0,Math.PI]){g.fillStyle='rgba(232,210,160,.55)';g.fillRect(D.M(-203+cos(a+s)*10,1),D.Y(402+sin(a+s)*2.4),1,1)}}
  // 傍晚的光从窗子里斜着进来
  for(const [x0,x1]of[[-3.0,-1.25],[-.95,.95],[1.25,3.0]]){const P=(x,y,z)=>[620*x/z,HZ+(3.435-y)*620/z];D.shaft([P(x0,4.7,14.5),P(x1,4.7,14.5),P(x1+1.9,0,10.4),P(x0+1.9,0,10.4)],1,'#e8b070',.040+.008*sin(t*.3+x0))}
  D.nine?.over(D);D.folk();D.dust('d',{n:46,c:'#ffe4b0',a:.6,vx:1.4,vy:-.8,y0:190,y1:470,p:1,pv:0,span:640});D.edge();D.nine?.marks(D)}};
// —— 说的话 ——  按来过几次挑一段见面的，中间挑几段，走的时候再说一段
const say=(id,...t)=>L('f1-'+id,null,1,...t);
const HI=[say('hi1','qy:……啊。','vy:您好。','qy:您好。第九气象站，见习观测员，秦守一。','vy:报务员，薇拉。','vy:……很少有人从那面墙里出来。'),say('hi2','vy:您又来了。','qy:椅子，我多搬了一把。','vy:他前天就搬来了。','qy:……昨天。'),say('hi3','qy:来了。','vy:来了。','qy:……我刚说过了。','vy:对不起。')];
// 傍晚那份报：请来的人搭把手
const ASK=[say('ask0','vy:六点那份报，还差气压、气温、风和云。','qy:外人不碰仪器。','vy:……从墙里出来的，也算外人？','qy:……那麻烦您了。本子在这儿。'),say('ask1','qy:今天的还没抄。','vy:他故意等您的。','qy:……是表慢了。'),say('ask2','vy:本子给您留着。','qy:铅笔削好了。')];
const MID=[say('tram','vy:外头吵吧？电车一过，针就跳。','qy:三路车，四分钟一趟。我都记下来了。','vy:他开头以为是地震。','qy:……就头两天。'),
 say('ask','qy:那一头，是一九九二年吧。','vy:守则第一条，不问。','qy:我没问。我是……自言自语。'),
 say('watch','vy:他昨天修好了一块表。','qy:快一分钟。','vy:我说，留着吧，正好穿外套。','qy:……就留着了。'),
 say('about','qy:明天大概是晴天。','vy:大概？','qy:……是晴天。'),
 say('wool','vy:楼下是毛线铺。老板娘教我起针，起了一排，拆了一排。','qy:织得挺好的。','vy:您怎么知道？','qy:……我路过。'),
 say('hat','qy:帽子有点大。','vy:往后戴一点。','qy:规定是齐眉。','vy:那就齐眉。','vy:……也好看。'),
 say('tea','qy:茶。凉了，我去换。','vy:他已经换了三回了。','qy:水总要烧的。'),
 say('talk','vy:我不太会说话。','qy:我也不太会。','vy:那正好。'),
 say('lamp','qy:这条街上有多少盏灯，我数过。','vy:多少？','qy:……您不是也数过吗。','vy:我想听您说。'),
 say('door','vy:他们说，以后每一站都要有一扇这样的门。','qy:以后的事，以后的人管。','vy:……您说话像个站长。','qy:不敢。'),
 say('hand','vy:发报的时候，我能听出来对面是谁。','qy:真的？','vy:您敲桌子，我也听得出来。','qy:……我以后不敲了。','vy:不是。您敲吧。'),
 say('clock','qy:街那头的大钟，慢两分钟。','vy:您去跟他们说了？','qy:去了三回。看门的说，全城都照它过日子，改了反倒乱。'),
 say('chair','vy:您坐。','qy:就两把椅子。','vy:您坐我的。','qy:坐我的。')];
// 报发出去以后，天就照他写的变了；临走说的话跟着外头的天气
const BYEW={rain:say('by-r','qy:外头下着。这把伞您带着。','vy:他那把，从来没人借走过。','qy:……不用还。'),snow:say('by-s','qy:地上滑，靠墙走。','vy:他说的是电车那边。','qy:……都靠墙走。'),gale:say('by-g','qy:风大，门要用两只手关。','vy:您替我们把那头也关好。'),clear:say('by-c','vy:月亮照着呢，路看得清。','qy:……今夜晴。不送了。','vy:他就是舍不得送。')};
const BYE=[say('by1','qy:……时候不早了。','vy:门开久了，那边的灯会暗。','qy:……路上慢一点。','vy:这句该我说。'),say('by2','vy:您要是见着以后的我们……','qy:薇拉小姐，守则。','vy:……替我看看那块表，还走不走。'),say('by3','qy:（敬了个礼）','vy:下回来，先敲三下。','qy:敲两下就行。我耳朵好。')];
const one=(A,said)=>{const B=A.filter(t=>!said.includes(t.id)),Q=B.length?B:A;return Q[Math.random()*Q.length|0]};
// n：以前来过几次
export function visit(n,said){const M=MID.filter(t=>!said.includes(t.id)),P=[...(M.length>3?M:MID)],Q=[HI[Math.min(n,2)],ASK[Math.min(n,2)]];for(let i=0;i<2&&P.length;i++)Q.push(P.splice(Math.random()*P.length|0,1)[0]);return Q}
export const more=said=>MID.find(t=>!said.includes(t.id))||null;
export const bye=(said,wk)=>BYEW[wk]||one(BYE,said);
export const SOLO={qy:['您、您好。','……我站着就行。','记录都在柜子里，按日子排的。','我不说“大概”。……刚改的。','（把帽子扶正了）','她发报，很好听。……我是说，很准。','膝盖？很好啊。怎么了？','炉子是我生的。烟大吗？'],
 vy:['您好。','……要喝茶吗？他刚换过。','别看那张纸，是我抄错的。','我说话慢。您别急。','胸针是我母亲的。掉过一回，他找着的。','他不太说话。不是不高兴。','那边……冷吗？我不是问天气。','毛线是灰绿的。还没想好织什么。']};
// 回来以后，站里的人说的。报发出去过、照过相的，先说那几段
const AFTER=[L('f1-a1',null,1,'qin:……关好。','lu:秦师傅门后面到底是什么呀','qin:储藏室。','vera:对，储藏室，搁着两顶帽子。'),L('f1-a2',null,1,'vera:你过去了？他帽子是不是又戴歪了。','qin:没歪。','vera:歪了。'),L('f1-a3',null,1,'qin:……茶凉了没有。','vera:凉了，他那会儿一晚上要换三回。','qin:……'),L('f1-a4',null,1,'vera:我那时候话真少，是不是？','lin:……不敢相信。','qin:少。','qin:后来补上了。'),L('f1-a5',null,1,'qin:街那头的钟，还慢两分钟？','vera:还慢着呢。','qin:……好。')],
 SENT=[L('f1-s1',null,1,'lin:刚才有一份报，格式是三十多年前的。','qin:数字对吗。','lin:对，末了是个九。','vera:……手很稳。'),L('f1-s2',null,1,'vera:键子空着，我手痒，敲了个站号。','lu:敲给谁呀','vera:谁听见算谁的。','qin:……有人抄收了。'),L('f1-s3',null,1,'shen:旧档案里有一本第九站的观测簿，有几页笔迹不一样。','qin:替班的。','shen:没有名字。','vera:他没留，我们也没好意思问。')],
 SHOT=[L('f1-p1',null,1,'lu:秦师傅墙上怎么多了一张照片','qin:一直有。','lu:昨天还没有呢','vera:他说有，就是有。'),L('f1-p2',null,1,'shen:照片背面没有写是谁照的。','vera:照相的人没有照进去呀。','qin:……认得。')],
 SIGN=[L('f1-p3',null,1,'shen:照片背面有个名字，墨水还没干透。','lu:三十多年了还没干','vera:好墨水。','qin:……认得。')],
 RAIN=[L('f1-r1',null,1,'lu:伞架上那把旧伞是谁的呀都掉了两根骨头','qin:我的。','vera:头一回借出去，还回来，就没舍得扔。')];
export const after=(o,sign)=>[...(o.photo?sign?[SHOT[0],...SIGN]:SHOT:[]),...(o.last?.k==='rain'?RAIN:[]),...(o.sent?SENT:[]),...AFTER];

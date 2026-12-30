// 第七站的六个人：Q 版造型、衣着、姿势。角度、动作、冷热（T：0 热 1 温 2 凉 3 严寒）都是参数。
// 画法照老式掌机和十六色电脑那一路：平涂、粗线、阴影边上抖一格；衣服上的扣子、绶带、滚边按部件坐标点上去
import {Rig,shoot,ink,only,rad,cl,mix} from './chibi.mjs';
const {sin,cos,PI,abs,floor,round,sqrt,max,min,atan2,hypot,asin}=Math;
// 五阶色：[线, 暗, 中, 亮, 高光]。整套压在灰、墨绿、藏红、旧铜里
export const PAL={
  skin:['#38211d','#8c5d4d','#b88970','#d8b295','#ecd3b8'],tan:['#2f1f1a','#75503f','#9f745b','#c0967a','#d9b898'],
  chest:['#140e0b','#2e2019','#4c3527','#6e5139','#9f7d59'],raven:['#090b10','#161a22','#252b36','#394350','#74879a'],slate:['#0b1519','#16292f','#264349','#3d6263','#8aaaa4'],
  silver:['#1f2526','#555f5e','#828c88','#b0b8b0','#e0e4da'],lilac:['#292427','#645b5e','#8f8586','#b9afab','#e4dbd2'],beard:['#1c110c','#3f2619','#643e29','#8a5c3d','#b78b60'],
  field:['#121816','#26302b','#3b4841','#54645a','#849381'],bottle:['#0a1310','#13251e','#1f382e','#305244','#618670'],crimson:['#190809','#3a1113','#5f1c1e','#872c2b','#c26653'],
  char:['#090b0c','#171b1c','#262c2d','#3a4242','#6a7572'],ivory:['#37372e','#7a7866','#a5a18a','#cbc6ad','#ebe6d1'],steel:['#0f1519','#212b32','#364450','#4f616c','#8a9ea6'],
  wine:['#12090c','#2a151a','#44232a','#61363d','#93646a'],olive:['#13150d','#2a2e1c','#434a2d','#616944','#92996d'],
  brass:['#20170b','#53401f','#806834','#b3974f','#e8d594'],leather:['#130c08','#2f2018','#4d3426','#6f503a','#a47e5d'],
  fur:['#1a1713','#48423a','#706758','#99907b','#c9c0a9'],astra:['#0b0d0d','#1d2221','#333a38','#4f5955','#828d86'],
  wood:['#170e09','#38251a','#583c29','#7a573b','#ab855d'],card:['#231a10','#5a4630','#83694a','#a88c66','#cdb48d'],paper:['#37342a','#7c7863','#aea88c','#d0c9ab','#ece5ca'],
  nose:['#4a2a22','#8c5a48','#a96f59','#c38a70','#dcaa8e'],glass:['#0c1413','#1d3431','#355752','#5f8a80','#cfe6da'],white:['#33362f','#7e8073','#aba993','#d2cdb6','#f2eddb'],
  red:['#1c0909','#4a1514','#76211f','#a23a32','#d07a61'],
  // 虹膜：[睫毛, 暗, 中, 亮, 高光]；嘴：[线, 口腔, 舌头, 腮红, 唇]
  eAmber:['#120b09','#3a2013','#784a22','#c4924c','#fdf3d8'],eGreen:['#0a0f10','#14302a','#2f6852','#7fb692','#f0fbec'],eBlue:['#0c1114','#1c3440','#3d6474','#8fb4b8','#f0f8f6'],eViolet:['#171017','#392a40','#6a5272','#b19cb2','#fbf2f6'],eDark:['#0f0d0c','#23201d','#433d36','#7a7163','#f0ead8'],
  scl:['#33302c','#6f6b60','#a29d8d','#cfcab6','#efead6'],
  mouth:['#4a211d','#3a1011','#8c3a34','#b8685a','#7c2a28']
};
const V=(s,p)=>[s*p[0],p[1],p[2]],mod=(a,n)=>((a%n)+n)%n,h2=(a,b)=>{const s=sin(a*127.1+b*311.7)*43758.5453;return s-floor(s)};
const seg=(x,y,a,b,c,d)=>{const u=c-a,v=d-b,t=cl(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1);return hypot(x-a-u*t,y-b-v*t)};

// —— 头：圆脸大脑门，下巴收一点 ——
export function skull(R,pn='skin',jaw=1,chin=0){R.part('face',{k:3.4,c:'head',cr:9});
  R.ell([0,0,0],[15.8,15.2,15.2],pn).ell([0,-5.2,1.6],[14.6*jaw,10.2,13.4],pn).ell([0,-10.4-chin,3.8],[7.8*jaw,5.2,8.8],pn)}
export function ears(R,pn='skin',x=15.4,y=-3.4,k=1){for(const s of[-1,1]){R.part('ear'+s,{c:'head',k:.6});R.ell([s*x,y,-.6],[2.6*k,3.9*k,2.1*k],pn,[0,0,-s*10])}}
const HC=[0,2.6,-2.2],HR=[18.2,17,17.2];
// 头发：按方位角（0 正前，90 朝右）和仰角摆发束。根埋在头发里，只有发梢翘出来
const on=(az,el,o=0)=>{const a=rad(az),e=rad(el);return[HC[0]+sin(a)*cos(e)*(HR[0]+o),HC[1]+sin(e)*(HR[1]+o),HC[2]+cos(a)*cos(e)*(HR[2]+o)]};
const tuft=(R,pn,az,e0,e1,o,r0,tw=0,{r1=.6,b=.42,n=5}={})=>R.lock(on(az,e0,-r0*.96),on(az+tw*.35,mix(e0,e1,.56),-r0*b),on(az+tw,e1,o),r0,r1,pn,n,1.1);
const cap=(R,c,cut=[[0,-8.4,14.5],[15,14.8,13.4]],cr=2)=>{R.part('hair',{k:2.2,c:'head',cr,sd:[3,2]});R.ell(HC,HR,c);if(cut)R.ell(cut[0],cut[1],null,[0,0,0],'cut')};
// 毛领、毛边：一圈疙瘩
const furring=(R,name,c,r0,r,pn,rr=[86,0,0],sq=.92,cat='body')=>{R.part(name,{k:1.4,cr:3,c:cat});R.ring(c,r0,r,pn,rr,0,360,18,sq)};

export const HEAD={
 lu(R,o){const c='chest',T=o.T;skull(R,'skin',.98);ears(R);cap(R,c,undefined,3.6);
  for(const [a,e,t,o1]of[[-54,-14,-8,1.4],[-33,-2,-8,2.6],[-11,4,-7,3],[11,2,6,2.8],[31,-3,9,2.6],[52,-13,10,1.4]])tuft(R,c,a,66,e,o1,5.6,t,{b:.2});
  for(const s of[-1,1]){tuft(R,c,s*74,46,-46,1.4,5.2,s*-4,{b:.25});tuft(R,c,s*96,40,-38,2.8,5.4,s*6)}
  for(const [a,t,e]of[[122,-8,-42],[146,6,-50],[172,-6,-46],[198,6,-50],[222,-6,-43],[242,8,-48]])tuft(R,c,a,30,e,2.2,5.2,t);
  for(const [a,e,o1,t]of[[-76,8,4,-8],[-70,38,4.8,-14],[-126,26,5,-12],[78,10,4,8],[68,40,5,14],[130,24,5.2,10],[176,34,4.6,10],[-24,64,3.6,-26],[30,62,4,22]])tuft(R,c,a,78,e,o1,6,t,{b:.5});
  R.part('ahoge',{k:.6,c:'head',cr:3});const w=o.hop||0,d=R.M[10]<-.4*R.k?-1:1;R.push([1,16,-1]).flat().lock([0,0,0],[d*-3.4,8.6-w*.5,0],[d*5.6,8-w*1.3,1],2.4,.6,c,5,1.2).pop().pop();
  if(o.bare)return headwear(R,o); // 风镜推在脑门上
  R.part('strap',{k:0,c:'head',cr:9});for(const s of[-1,1])R.cone([s*9.6,9.2,14.6],[s*14.8,8.4,8.8],1.5,1.4,'leather').cone([s*14.8,8.4,8.8],[s*16.6,7.4,3.4],1.4,1.1,'leather');
  for(const s of[-1,1]){R.part('gog'+s,{k:0,c:'head',cr:9});R.ell([s*5.7,9.2,15.4],[5.2,4.2,2.4],'brass',[-14,s*14,0]);R.part('lens'+s,{k:0,c:'head',cr:9,ol:1});R.ell([s*5.8,9.2,17.2],[3.8,2.9,1.6],'glass',[-14,s*14,0])}
  R.part('nosegap',{k:0,c:'head'});R.ell([0,8.8,17.4],[1.4,1,1],'leather')},
 lin(R,o){const c='raven',w=o.sway||0,T=o.T;skull(R,'skin',.96);cap(R,c,[[0,-8,14.5],[14.8,14.8,13.4]]);
  // 齐刘海，鬓发留到胸口，发梢箍一道铜环
  for(const [a,e,t]of[[-52,-10,-2],[-34,-5,-2],[-17,-3,-1],[0,-2,0],[17,-3,1],[34,-5,2],[53,-11,2]])tuft(R,c,a,66,e,1.6,5.2,t,{b:.14,r1:1.9});
  for(const s of[-1,1]){R.lock([s*13,9,7.4],[s*18.6,-2,10.6],[s*15.4,-21,10.4],4.4,1.7,c,6,1);tuft(R,c,s*92,40,-34,.8,5.2,s*-6,{b:.2})}
  for(const [a,t,e]of[[128,-6,-36],[156,6,-40],[204,-6,-40],[232,6,-36]])tuft(R,c,a,24,e,.6,4.8,t);
  for(const s of[-1,1]){R.part('clasp'+s,{k:0,c:'head',cr:9});R.cone([s*16.2,-15.4,10.7],[s*16.1,-16.4,10.7],2.6,2.5,'brass')}
  // 马尾：不垂到椅背上。红缎带打结
  if(abs((o.yaw||0)+(o.head||0))>22){R.part('tail',{k:1.6,c:'head',cr:2.2});R.chain([[0,15.4,-16.6],[w*.3,17.6,-22],[w*.8,12.6,-27],[w*1.3,4.4,-28],[w*1.7,-3.4,-26],[w*2.1,-9.6,-22]],[3.2,4.8,5.6,5.2,3.9,.8],c);R.lock([w*.8,11,-27.4],[w*1.8+3,1,-31],[w*2.4+2.6,-6,-28],3.8,.7,c,4,1.1);
  R.part('tie',{k:.8,c:'head'});for(const s of[-1,1])R.ell([s*5.4,18.4,-19.4],[4.9,2.9,1.9],'crimson',[0,s*-16,s*20]).lock([s*1.2,16.4,-21],[s*3.4,12,-24],[s*5.6,6.6,-23.6],1.5,1.3,'crimson',4,1);R.ball([0,16.8,-20.6],2.4,'crimson')}
  if(o.bare)return headwear(R,o);phones(R)},
 shen(R,o){const c='slate';skull(R,'skin',.98);ears(R,'skin',15.2,-3.8,.92);
  // 旁分的齐下巴短发：缝在左边，大半往右拢；左边别到耳后，铅笔就搁在那里；右边垂到下巴，往里收
  R.part('hair',{k:2,c:'head',cr:2,sd:[3,2]});R.ell(HC,HR,c).ell([0,-4.6,-2.6],[18,12.6,16.4],c).ell([0,-8.2,14.5],[14.9,14.8,13.4],null,[0,0,0],'cut').ell([-19.4,-4.6,3.4],[6.2,6.6,6.6],null,[0,0,0],'cut').box([0,-23.4,0],[30,8,30],0,null,[0,0,0],'cut');
  R.lock([-6,14.8,7],[7,14,17],[14.6,.6,14],5.6,.9,c,6,1.1).lock([-6,15,8],[2.6,13.2,18.8],[7.4,1.8,17.6],5.4,.8,c,5,1.1).lock([-6,14.8,8],[-3.4,12.8,18.8],[-1.2,3.4,18.2],4.8,.7,c,4,1.1).lock([-6,14.8,7.4],[-10,12.6,17],[-9.6,2.2,16.4],4.6,.7,c,4,1.1).lock([-6,14.6,6],[-14.6,11,11.6],[-16.2,.4,8.4],4.6,1,c,5,1.1);
  R.lock([12,6,9],[17,-4,9.4],[13.6,-14.6,10.2],4.4,2.2,c,6,1).lock([15,-2,3],[17.2,-9,4.4],[14.6,-16.2,6],4.2,1.8,c,5,1).lock([-14,-4,-4],[-17,-10,-1.4],[-14.4,-16.4,2],4.2,1.6,c,5,1);
  for(const a of[128,154,180,206,232])R.lock(on(a,-22,-2.6),on(a,-40,-.4),[HC[0]+sin(rad(a))*14.6,-16.4,HC[2]+cos(rad(a))*13.4],4.4,1.6,c,4,1);
  if(o.bare)return headwear(R,o);R.part('stud',{k:0,c:'head',cr:9});R.ball([-16.6,-7.6,.6],1.3,'white');
  R.part('pencil',{c:'head',k:0});R.cone([-17.6,1.4,10.6],[-19.4,4.4,-7.4],1.2,1.2,'brass').cone([-17,.8,13.6],[-17.6,1.4,10.6],.3,1.2,'card').ball([-19.5,4.6,-8.8],1.4,'crimson')},
 qin(R,o){const c='silver',T=o.T;skull(R,'tan',1.02,.4);ears(R,'tan',15.7,-3.4,1.15);
  R.part('hair',{k:2.6,c:'head',cr:2,sd:[3,2]});R.ell([0,1.4,-2.6],[17,15.6,16.6],c).ell([0,-3.8,15.4],[14.8,14.2,14],null,[0,0,0],'cut');
  if(T<3)for(const a of[-52,-31,-10,11,32,53])R.lock(on(a,32,-2.8),on(a,54,.2),on(a*1.25,80,-4.4),2.5,3.2,c,5,1);
  for(const s of[-1,1])R.lock([s*14.6,5,5.6],[s*16.6,-2,6],[s*14.6,-10.6,7],3.2,.9,c,4,1.1);
  for(const [a,t]of[[104,4],[128,-4],[154,4],[180,0],[206,-4],[232,4],[256,-4]])tuft(R,c,a,20,-32,-1.8,3.8,t);
  // 两头翘起来的胡子，下巴一小撮
  R.part('stache',{k:.8,c:'head',cr:3});for(const s of[-1,1])R.lock([s*.7,-8.8,15.6],[s*5,-8.6,16.4],[s*9,-11,13.6],2.2,1.2,c,4,1).lock([s*8.6,-11,13.8],[s*12.2,-10.6,12],[s*12.4,-7,11.8],1.3,.5,c,4,1);
  R.part('goatee',{k:.8,c:'head',cr:3});R.lock([0,-13.8,12.6],[0,-17,14],[0,-20.4,12.8],2.3,.6,c,4,1);
  if(o.bare)return headwear(R,o);if(T===3){R.part('hat',{k:1.6,c:'head',cr:3,sd:[3,3]});R.ell([0,11.4,-1.6],[17.4,8.4,16.4],'astra').ell([0,16.4,-1.8],[15.4,6.8,14.6],'astra');R.part('crown',{k:.6,c:'head'});R.ell([0,20.4,-2],[11.4,3.6,10.8],'crimson');R.part('badge',{k:0,c:'head',cr:9});R.ell([0,12.4,14.8],[2.7,2.9,1.4],'brass',[-14,0,0])}},
 vera(R,o){const c='lilac';skull(R,'skin',.99);ears(R,'skin',15.6,-3.6,.95);cap(R,c,[[0,-6.4,14.8],[14.8,14.6,13.6]]);
  // 前面梳高，两鬓打卷，头顶绕一条辫子
  for(const s of[-1,1]){R.lock([s*.6,15,8],[s*9,14,17.6],[s*16,-.4,12.4],5.6,1.8,c,6,1).lock([s*.4,14.6,9],[s*5,12.6,19],[s*12,5.4,16],4.6,1.1,c,5,1);R.ball([s*16.8,-3.6,5.8],3.4,c).ball([s*16.4,-8.4,6.8],2.8,c).ball([s*15.4,-12.4,7.4],2.2,c);tuft(R,c,s*100,30,-30,.8,5,0,{b:.2})}
  for(const [a,t]of[[130,-4],[156,4],[180,0],[204,-4],[230,4]])tuft(R,c,a,20,-36,.4,4.6,t,{r1:1.4});
  R.part('braid',{k:.4,c:'head',cr:1.6});for(let i=0;i<=12;i++){const a=rad(-10+i*200/12);R.ball([cos(a)*16.4,8.6+sin(a)*7.6,-2.6+sin(a)*2.4],2.7,c)}
  if(o.bare){if(!o.towel)R.part('plait',{k:.6,c:'head',cr:1.8}).chain([[13,-9,3],[16.4,-15,5.4],[15.6,-21,7.6],[14,-27,8.6],[13,-32,8.4]],[4.2,4.6,4.2,3.6,1.6],c);return headwear(R,o)}R.part('bun',{k:1.2,c:'head',cr:3});R.ell([0,22.6,-7.4],[9.6,8.2,9],c);
  for(const s of[-1,1]){R.part('drop'+s,{k:0,c:'head',cr:9});R.ball([s*16.2,-8.2,-.2],1,'brass').ell([s*16.2,-11,-.2],[1.3,1.9,1.3],'crimson')}
  R.part('needle',{c:'head',k:0});for(const s of[-1,1])R.cone([s*13.4,30.4,-5.4],[-s*12.4,16.4,-9],.95,.95,'wood').ball([s*14,31,-5.2],1.8,s>0?'crimson':'brass')},
 eino(R,o){const T=o.T;skull(R,'tan',1.04);R.part('hair',{k:1.4,c:'head'});R.ell([0,-1.6,-3],[17,13.4,15.4],'beard').box([0,0,14],[20,30,13],0,null,[0,0,0],'cut');for(const [a,t]of[[126,-4],[150,4],[174,-4],[198,4],[222,-4]])tuft(R,'beard',a,0,-52,-.4,4.4,t);
  const sm=R.k<.9;R.part('beard',{k:1.8,c:'head',cr:2.2,ol:1});const b='beard';R.ell([0,-10.6,6],[14.8,8.6,10.6],b).ell([0,-2.6,17],[11,sm?4.4:5.2,9],null,[0,0,0],'cut');
  for(const [x,y,z]of[[-12.6,-15.6,9],[-8,-20,13],[-2.6,-22.4,14.4],[3,-22.2,14.4],[8.4,-19.8,13],[12.8,-15.4,9]])R.lock([x*.8,-8,z*.7],[x*1.12,-14,z+3],[x,y,z-.4],4.8,.8,b,4,1.1);
  for(const s of[-1,1])R.lock([s*14.4,0,5],[s*15.6,-6,8],[s*12.8,-13,10],3.2,3,b,3);
  R.part('stache',{k:1,c:'head',cr:3,ol:1});for(const s of[-1,1])R.lock([s*.8,-9,15.8],[s*6,-8.6,17],[s*10.4,-12.4,13.6],sm?2.9:2.6,1.1,b,4,1);
  R.part('nose',{c:'head',ol:sm?0:2});R.ell([0,-5.2,16],sm?[2.4,2.6,2.6]:[3,2.7,2.6],'nose');
  if(o.bare){ears(R,'tan',16,-2.6,1.1);const c='leather';R.part('hair',{k:2.2,c:'head',cr:2,sd:[3,2]});R.ell([0,4.6,-2.4],[17.6,13.6,16.6],c).ell([0,-5.4,14.4],[15.4,14.4,13.6],null,[0,0,0],'cut');for(const [a,e,t]of[[-50,14,-8],[-28,22,-10],[-6,26,-10],[16,24,8],[40,16,10]])tuft(R,c,a,70,e,1.4,4.8,t,{b:.2});return headwear(R,o)}
  if(o.fit==='h'){R.part('hat',{k:1.6,c:'head',cr:3,sd:[2,2]});R.ell([0,12.4,-2],[17.6,11.4,16.8],'crimson');R.part('hband',{k:.8,c:'head',cr:3});R.ring([0,7.6,-1.6],16.6,3.6,'crimson',[84,0,0],0,360,20,.96);return}
  if(T>=2){ // 护耳皮帽
   R.part('hat',{k:1.4,c:'head',cr:3});R.ell([0,9.4,-1.6],[17,12.6,16.4],'leather');furring(R,'fur',[0,6.4,-1],16.2,4.4,'fur',[84,0,0],.98,'head');R.ell([0,9.8,13.4],[12.4,6.4,3.8],'fur',[-10,0,0]);R.part('badge',{k:0,c:'head',cr:9});R.ell([0,10.6,16.8],[2.4,2.6,1.4],'crimson');
   for(const s of[-1,1]){R.part('flap'+s,{k:1.4,c:'head',cr:3});R.ell([s*17.2,-4.6,-.6],[3.8,9.6,7],'fur',[0,0,s*6]).ell([s*16.6,-12.6,1],[2.8,3.8,4],'fur',[0,0,s*4])}}
  else{ // 工帽
   cap(R,b,[[0,-5,14.5],[16,13,13.4]]);R.part('hat',{k:1.8,c:'head',cr:3,sd:[2,2]});R.ell([0,10.6,-2],[18.4,8.4,17.4],'char').ell([0,15,-3],[16.6,6,15.4],'char');R.part('peak',{k:1,c:'head'});R.ell([0,7,14.6],[13,2,6.6],'char',[12,0,0])}}
};
// 三十四年前的两个人（气密门后面的第九站）：同一张脸，头发还是黑的，帽子大了半号
// 大檐帽：帽墙一圈藏红，帽顶往外撑开、前头翘起来，漆皮帽檐，一枚铜帽徽
const peaked=(R,{y=0,back=0,tone='field'}={})=>{R.part('hband',{k:.9,c:'head',cr:3});R.ell([0,10.6+y,-1.6-back],[17.4,5.2,17],'crimson');R.part('hat',{k:1.4,c:'head',cr:4,sd:[3,3]});R.ell([0,17.4+y,-2.6-back],[21.4,5.4,20.6],tone,[-9,0,0]).ell([0,20.4+y,-3-back],[15,4,14.4],tone,[-9,0,0]);
  R.part('peak',{k:.9,c:'head',cr:3});R.ell([0,8+y,14.6-back],[13.6,2.1,8],'char',[20,0,0]);R.part('hcord',{k:0,c:'head',cr:9});R.ring([0,10+y,-1.4-back],17.8,.9,'brass',[96,0,0],200,340,14,.98);R.part('badge',{k:0,c:'head',cr:9});R.ell([0,16.8+y,17.4-back],[2.9,3.3,1.5],'brass',[-16,0,0])};
Object.assign(HEAD,{
 qy(R,o){const c='raven';skull(R,'tan',.96,.4);ears(R,'tan',15.4,-3.4,1.1);cap(R,c,[[0,-6.6,14.5],[14.6,13.6,13.4]],3);
  for(const s of[-1,1]){tuft(R,c,s*78,30,-30,.4,4.6,s*-4,{b:.2});tuft(R,c,s*104,24,-34,.4,4.8,s*4,{b:.2})}
  for(const [a,t]of[[128,-4],[154,4],[180,0],[206,-4],[232,4]])tuft(R,c,a,16,-38,-.6,4.4,t);for(const [a,t]of[[-30,-5],[-8,-4],[14,4],[36,5]])tuft(R,c,a,40,8,.6,4.4,t,{b:.2});
  if(!o.bare)peaked(R,{y:-.6})},
 vy(R,o){const c='chest';skull(R,'skin',.97);ears(R,'skin',15.4,-3.6,.95);cap(R,c,[[0,-6.4,14.8],[14.8,14.6,13.6]]);
  // 短发齐耳，发梢往里卷；左边别着一枚小夹子
  for(const [a,t]of[[-44,-8],[-22,-5],[2,4],[26,7],[48,8]])tuft(R,c,a,56,-2,1.2,5.2,t,{b:.18,r1:1.6});
  for(const s of[-1,1]){tuft(R,c,s*78,34,-44,1.4,5.6,s*-6,{b:.2,r1:2.2});R.ball([s*15.8,-9.4,5],3.6,c).ball([s*14.8,-13,7.2],2.6,c);tuft(R,c,s*104,30,-48,1.6,5.6,s*-4,{r1:2.2})}
  for(const [a,t]of[[128,-4],[154,4],[180,0],[206,-4],[232,4]])tuft(R,c,a,22,-46,1.2,5.4,t,{r1:2.2});
  for(const s of[-1,1]){R.part('drop'+s,{k:0,c:'head',cr:9});R.ball([s*16,-8.6,2.2],1.1,'brass')}
  if(!o.bare)peaked(R,{y:.2,back:.6});R.part('clip',{k:0,c:'head',cr:9});R.cone([-15.4,-2.4,10],[-13.4,-1.4,12.8],1.1,1.1,'crimson')}});
// 睡帽、包头的毛巾
function headwear(R,o){if(o.towel){const p=o.towel;R.part('towel',{k:2,c:'head',cr:2.2,sd:[3,2]});R.ell([0,8.4,-2.4],[18.8,11,18],p).ell([0,-8.4,13.6],[16.4,14.4,14],null,[0,0,0],'cut').lock([-13,8,10],[2,20,16],[9,19,2],6,5,p,6,1).lock([11,9,9],[4,24,8],[-4,24,-4],6,4.6,p,6,1)}
  if(o.ncap){const p='bottle';R.part('ncap',{k:2,c:'head',cr:2.6,sd:[3,2]});R.ell([0,10.4,-1.8],[17.8,8.6,17],p).lock([4,16,-2],[16,24,-4],[24,6,-4],9,2.4,p,7,1);R.part('nbrim',{k:.8,c:'head'});R.ring([0,6.4,-1],17.4,2.4,'ivory',[84,0,0],0,360,18,.98);R.part('pom',{k:0,c:'head'});R.ball([24.6,3.4,-4],3,'crimson')}}
// 录音棚监听用的大耳机：软头梁、金属叉臂、灰绒耳垫、深灰耳壳
function phones(R){R.part('band',{c:'head',k:0});R.ring([0,1.4,-1],20.6,1.9,'char',[0,0,0],20,160,16,.99);R.part('pads',{c:'head',k:.6});for(const s of[-1,1])R.ell([s*17.6,-3.2,-.4],[3.1,8.5,8.1],'silver');R.part('cups',{c:'head',k:.6,cr:3});for(const s of[-1,1])R.ell([s*20.9,-3.2,-.4],[2.5,6.5,6.2],'char');
  R.part('fork',{c:'head',k:0,cr:9});for(const s of[-1,1])R.cone([s*19.6,7.4,-1],[s*21.4,4.6,-.9],1,1,'steel').cone([s*21.4,4.6,-.9],[s*24.2,-3.2,-.6],.95,.95,'steel');R.part('pivot',{c:'head',k:0,cr:9});for(const s of[-1,1])R.ball([s*24.4,-3.4,-.6],1.3,'brass')}

// —— 手 ——
// 一格一格画的，3 底色 2 影 1 指缝。都按画面左边那只手画，右边的翻过来
export const HANDS={
  mitt:['.3333.','333333','333333','313332','.31322','..322.'],lap:['.33333.','3333333','3313132','.31312.'],
  palm:['.....33...','.33.33.33.','.331331332','.331331332','.333333332','.3333333323','..33333333','..3333332.','...33322..'],
  point:['...33..','...33..','...33..','.33333.','3313333','3313333','2333333','.22333.'],
  back:['.33333.','3313133','3313133','3333333','2333333','.22333.'],cup:['..3333.','.333333','3331313','3331313','2333333','.22333.'],
  grip:['.3333','33331','33333','33331','.3333','..322'],pen:['.3333.','333333','313333','.31333','..322.'],mini:['.33.','3333','3332','.22.']};
const DOT={r:['crimson',3],R:['crimson',2],a:['brass',4],b:['brass',3],c:['brass',2],w:['card',4],k:['char',0]};
// 铅笔：斜着拿、竖着举
const PEN=['......rr','.....rbR','....abc.','...abc..','..abc...','.wbc....','kw......'],PENRB=PEN.map(r=>r.replace(/[abc]/g,'r').replace(/^(\.{5,6})(r+)R?$/,(_,p,q)=>p+q.replace(/r/g,'n')+(_.endsWith('R')?'N':''))),PENUP=['nN','rR','rR','rR','rR','rR','rR'];
// 嘴在纸面上的位置（以身子的原点为准）：H 头朝哪边，N 低多少头，up 坐转椅时脖子矮多少。送到嘴边的东西都照这个摆，不照身子的朝向摆
export const mouth=(H=0,N=0,up=0)=>{const c=cos(rad(N)),s=sin(rad(N)),y=-11.4*c-12*s,z=12*c-11.4*s;return[sin(rad(H))*z*.93,NECK-up+y*.93,cos(rad(H))*z*.93]};
// 姿势：肘和手的位置（以身子为准，x 向外为正）。abs 的直接给纸面上的坐标；也可以写成函数，拿到这一张的参数再算。flat 的画在纸面上，手举在脸外侧；over 是要叠在脸前面的：1 只有手，2 连小臂
export const ARM={
  down:{e:[12.8,8,.6],h:[14.2,-2,2],n:'mitt'},wide:{e:[15,8,2],h:[17.4,-.6,6.4],n:'mitt'},work:{e:[15.4,8.4,4],h:[9,10.6,14.6]},lap:{e:[14.6,7.4,3],h:[6.4,8.4,19],n:'lap'},clasp:{e:[14.2,6.4,3.4],h:[2.6,5.4,13.6],n:'mitt'},
  up:{flat:1,e:[18.4,12.6,0],h:[24,27,0],n:'back'},
  palm:{flat:1,e:[17.4,5.4,8],h:[24.6,18,9],n:'palm'},palm2:{flat:1,e:[17.6,5.6,8],h:[26.4,17.2,9],n:'palm'},
  point:{flat:1,e:[17.4,5.6,8],h:[24,18.2,9],n:'point'},point2:{flat:1,e:[17.4,5.4,8],h:[24,16.4,9],n:'point'},
  ears:{flat:1,over:2,e:[21.4,11.6,7],h:[24.6,28.4,10],n:'cup'},earsU:{flat:1,over:2,e:[21.6,12.6,7],h:[24.8,31,10],n:'cup'},earsD:{flat:1,over:2,e:[21.2,10.8,7],h:[24.2,25.8,10],n:'cup'},
  mug:{e:[14,6.6,4.4],h:[5.6,10,19],n:'grip'},
  // 喝一口：杯沿碰着嘴，手在杯子外侧，小臂从脸前面过
  sip:(o,s)=>{const [x,y]=mouth(o.hy,o.hn,o.hu),c=o.hy>34;return{abs:1,over:2,e:c?[3.6,8.6,14]:[s*15.8,9,8],h:c?[x+4.4,y-5.2,25]:[x+s*5.5,y-3.8,25],n:'grip',side:c?-1:s}},
  knitA:{e:[14.4,7,4],h:[6.4,10.2,18],n:'pen'},knitB:{e:[14.6,7.6,4],h:[7.2,11.8,18],n:'pen'},
  hold:{e:[14,6.4,4.6],h:[8.4,7.6,18],n:'lap'},draw:{e:[14.2,7.6,5],h:[4.4,11.6,20],n:'pen'},box:{e:[13.6,7,5],h:[11.4,6.8,14.4]},
  carry:{e:[13.8,6.6,5],h:[8.2,9.4,17.6],n:'grip'},
  // 举过头顶往台子上放
  // 敬礼：手指搭在帽檐边上
  salute:{flat:1,over:2,e:[22.4,19.4,6],h:[18.4,41.5,16],n:'back'},stop:{flat:1,over:1,e:[16.4,9,9],h:[17.4,22,14],n:'palm'},
  lift:{flat:1,e:[18.6,15,-2],h:[20.6,31,-2],n:'back'},lift2:{flat:1,e:[18.4,22,-2],h:[17.6,43,-2],n:'back'}};
// paint 袖子，fore 小臂（短袖就是皮肤），cuff 袖口那一圈，r 粗细
function arms(R,o,{paint,fore=paint,cuff=fore,hand='skin',r=4.4}){for(const s of[-1,1]){const k=(s<0?o.la:o.ra)||'down',P0=typeof k==='string'?ARM[k]:k,P=typeof P0==='function'?P0(o,s):P0,c=P.over?'over':'body';let S=[s*9.2,15.4,0],E=V(s,P.e),H=V(s,P.h),side=s;
  // 走路时胳膊前后摆
  if(k==='down'&&o.walk!=null){const w=-sin(o.walk/8*2*PI+(s>0?PI:0)),a=rad(w*38),b=rad(w*38+max(0,w)*26+10),tw=(p,q,t)=>[p[0],q[1]+(p[1]-q[1])*cos(t),q[2]-(p[1]-q[1])*sin(t)],hx=H[0];E=tw([E[0],E[1],0],S,a);H=tw([hx,E[1]-8.4,0],E,b)}
  if(k==='draw')H[0]+=o.write||0;
  if(P.abs){const q=R.at(S);S=q;E=[...P.e];H=[...P.h];side=P.side||(H[0]<q[0]?-1:1);R.flat()}else if(P.flat){const q=R.at(S);side=q[0]<0?-1:1;S=q;E=[side*P.e[0],P.e[1],q[2]+P.e[2]];H=[side*P.h[0],P.h[1],q[2]+P.h[2]];R.flat()}else side=R.at(H)[0]<R.at([0,H[1],H[2]])[0]?-1:1;
  const d=[H[0]-E[0],H[1]-E[1],H[2]-E[2]],l=hypot(...d)||1,on=t=>E.map((v,i)=>v+d[i]/l*t),wr=max(.5,l-3.2),sh=fore!==paint,rf=sh?r-1.1:r-.2;
  R.part('arm'+s,{k:.8,cr:3,sd:[1,2]});R.cone(S,E,r+(o.puff?1:0),r-.2,paint);if(sh){R.part('slv'+s,{k:0,edge:1,sd:[1,1]});R.tube(E.map((v,i)=>mix(v,S[i],.34)),E.map((v,i)=>mix(v,S[i],.1)),r+.3,.5,paint)}
  if(P.over===2||sh)R.part('fore'+s,{k:.8,cr:3,c,sd:[1,2]});R.cone(E,on(wr-1.4-max(0,rf-4.6)),rf,rf-.6,fore);
  if(P.n&&R.k>.8){R.part('cuff'+s,{c,edge:1,sd:[1,1]});R.tube(on(wr-2.6-max(0,rf-4.6)*.6),on(wr-max(0,rf-4.6)*.6),rf-(sh?.4:0),.5,cuff)}
  if(P.n){const m=R.k<.8&&!o.fit?'mini':P.n==='point'&&o.pencil?'point':P.n;R.part('hand'+s,{c,edge:1});if(o.pencil&&P.n==='point')R.stamp(PENUP,[H[0]-side*.5,H[1]+6,H[2]+.5],'brass',{key:DOT,flip:side>0});if(k==='draw'){H[2]+=3;R.stamp(o.prop==='chart'?PENRB:PEN,[H[0]+3,H[1]+3,H[2]-.1],'brass',{key:DOT})}R.stamp(HANDS[m],H,hand,{flip:side>0})}
  if(P.flat||P.abs)R.pop()}}
function legs(R,o,{pants,shoe,r=4.7,tall=0}){const ph=o.walk==null?0:o.walk/8*2*PI,st=o.walk==null?0:1;
  for(const s of[-1,1]){const p=ph+(s>0?PI:0),a=st*sin(p)*30,kn=st*max(0,cos(p))*44;const L=o.legs?.[s<0?0:1];R.push([s*4.7,0,0],L?[-L[0],0,s*(L[2]||0)]:[-a,0,0]);R.part('leg'+s,{k:.8,sd:[1,0]});R.cone([0,0,0],[0,-8,0],r,r-.3,pants);R.push([0,-8,0],[L?L[1]:kn,0,0]);R.tube([0,1,0],[0,-7.6,0],r-.2,1,pants);foot(R,s,shoe,r,-10,1.8,tall);R.pop().pop()}}
const foot=(R,s,shoe,r,y,z,tall=0)=>{R.part('boot'+s,{k:1.2,sd:[1,1]});R.ell([0,y,z],[r+.2,3.9,7],shoe).cone([0,y+3+tall,0],[0,y+.6,0],r-.1,r,shoe).box([0,y-6.6,0],[20,3,20],0,null,[0,0,0],'cut')};
// 坐着：大腿朝前，小腿悬着，脚够不到地。tails 大衣的下摆搭在腿上
function lap(R,o,{pants,shoe,skirt,tall=4,tails}){const sh=o.shin||0;
  if(skirt){R.part('skirt',{k:2.6,cr:3,sd:[2,2]});R.ell([0,3.4,6],[12.8,6.2,11.6],skirt).ell([0,-2.4,15.6],[11.8,8.6,5.4],skirt)}
  if(tails){R.part('tails',{k:1.6,cr:3,sd:[2,2]});for(const s of[-1,1])R.box([s*9,2.2,6.4],[4.2,6,9],2.6,tails,[6,0,0])}
  for(const s of[-1,1]){R.part('leg'+s,{k:.8,sd:[1,0]});if(!skirt)R.cone([s*5,3.4,1],[s*5.6,3.6,13],5,4.7,pants);R.push([s*5.6,3.4,13]);skirt?R.cone([0,-7,0],[0,-9-sh,.4],3.6,3.6,pants):R.tube([0,2,0],[0,-9.2-sh,.3],4.5,1,pants);foot(R,s,shoe,4.6,-12.2-sh,2.4,tall);R.pop()}}
// 转椅：底盘是平着画的，不跟着转。背对镜头时椅背画在人前面
function chair(R,o,{seat,back=seat,metal='char'}){const y=mod(o.yaw||0,360),front=y>80&&y<280;R.flat();R.part('base',{k:.6,cr:9,sd:[0,1]});for(const s of[-1,1])R.cone([0,5,0],[s*12,3.2,0],1.7,1.2,metal).ball([s*12.6,1.8,0],1.8,metal).ball([s*6.6,1.7,-1],1.5,metal);R.ball([0,1.8,2],1.8,metal);
  R.part('post',{k:0,sd:[1,0]});R.box([0,18,0],[1.8,12,1.6],.2,'steel');R.part('tube',{k:0,sd:[1,0]});R.box([0,10,1.4],[2.8,5.6,1.6],.5,metal);R.pop();
  R.part('seat',{k:1,sd:[0,2]});R.box([0,31,.6],[12.8,2.9,11.6],1.6,seat);const c=front?'over':'body';R.part('stem',{k:0,sd:[1,0],c});R.box([0,35.6,-13.4],[1.7,6,1.2],.3,metal);R.part('chair',{k:1.2,cr:3,sd:[2,2],c});R.box([0,45,-13.6],[13,9,2.2],2.6,back)}

// —— 衣服的零件 ——
const trunk=(R,p,{w=1,hip=1,k=3}={})=>{R.part('torso',{k});R.ell([0,3.4,0],[12*w*hip,6.8,10*w],p).ell([0,9.8,0],[10.4*w,7,8.7*w],p).ell([0,15.2,0],[10.7*w,6.4,8.3*w],p)};
const collar=(R,p,{r=7.2,q=2.2,y=19.4,n='collar',k=.8}={})=>{R.part(n,{k,cr:3});R.ring([0,y,.4],r,q,p,[86,0,0],0,360,16,.92)};
// 肩章带流苏
const board=(R,p='brass',fr='brass')=>{for(const s of[-1,1]){R.part('board'+s,{k:.3,cr:9});R.box([s*10.4,19.4,-.2],[4.3,1,3.6],.8,p,[0,0,-s*18]);if(fr){R.part('fringe'+s,{k:.3,cr:9});R.box([s*14.2,16.6,-.2],[1.1,2.5,3.7],.4,fr,[0,0,-s*8])}}};
const furcol=(R,p='fur',{q=3.7,r=8.6,front=1}={})=>{furring(R,'furc',[0,18.8,-.4],r,q,p);if(front)for(const s of[-1,1])R.lock([s*6.4,17.6,7.4],[s*6,11.6,11],[s*2.4,5.6,11.2],3.3,2.2,p,5,1)};
const scarf=(R,p,{tail=0,sw=0,y=20}={})=>{R.part('scarf',{k:1.6,cr:2});R.ell([0,y,.4],[11.2,4.4,10.2],p);if(tail)R.chain([[5,18,9.4],[7,12,11+sw*.3],[6.8+sw*.4,4,11+sw]],[3.2,3.6,3.9],p)};
// 披风：盖住肩膀和上臂，前面敞着。bot 是下摆的高度
const cape=(R,p,{bot=6,w=15.4,open=7.4}={})=>{R.part('cape',{k:2.2,cr:3,sd:[2,2]});R.ell([0,13.4,-.8],[w,8.8,11.6],p).ell([0,(14+bot)/2,-1.2],[w+1.2,(14-bot)/2+5,12.6],p).box([0,bot-12,0],[30,12,30],0,null,[0,0,0],'cut');if(open)R.ell([0,2,15.4],[open,16.6,9.6],null,[0,0,0],'cut')};
const strap=(R,p='leather',y=6.6,r=10.6,q=1.4)=>{R.part('belt',{k:0,cr:9});R.ring([0,y,0],r,q,p,[90,0,0],0,360,22,.85)};

export const BODY={
 // 值班长：双排扣制服、肩章、饰绳；冷了披大衣
 qin(R,o){const T=o.T,p=T===0?'ivory':'field';trunk(R,p);collar(R,p,{q:2.5});arms(R,o,{paint:p,cuff:'crimson',hand:'tan',r:4.6});board(R);if(T<2)strap(R,'leather');
  if(T>=2){cape(R,'field',{bot:-6,w:16,open:8.8});revers(R,T)}},
 // 雷达员：收腰短上衣，领口红缎带；冷了加短披肩
 lin(R,o){const T=o.T,p=T===0?'ivory':'bottle';trunk(R,p,{w:.95});if(T===0)arms(R,o,{paint:'ivory',fore:'skin',cuff:'crimson',r:4.3});else arms(R,{...o,puff:1},{paint:p,cuff:'brass',r:4});if(T===0){R.part('sailor',{k:1,cr:3});R.ell([0,16.4,-.6],[12,4.6,9.8],'bottle').ell([0,12,11],[6,8,6],null,[0,0,0],'cut')}else collar(R,T===3?'ivory':p,{q:T===3?3:2.1});
  strap(R,T===0?'crimson':'leather',7.4,10.2,1.2);if(T>=2){cape(R,'field',{bot:T===3?3.6:6.4,w:16.4,open:6.6});if(T===3)furring(R,'hemf',[0,4.4,-1],15.2,2.5,'fur',[90,0,0],.8);if(T===3)furcol(R,'fur',{q:3.4,front:0})}bow(R,T>=2?17.4:16.4)},
 // 预报员：长大衣、马甲、领巾
 shen(R,o){const T=o.T;if(T===0){trunk(R,'char',{w:.9});arms(R,o,{paint:'white',fore:'white',cuff:'white',r:4});collar(R,'white',{q:1.9})}else{const p=T===1?'steel':'char';trunk(R,p,{w:.94});arms(R,o,{paint:p,cuff:T===1?'white':p,r:4.1});collar(R,T===3?'astra':'char',{r:7.8,q:T===3?3.4:2.5});if(T===3)for(const s of[-1,1])R.lock([s*7,17.6,7],[s*7,11,10.4],[s*3.4,5,10.6],3.2,2,'astra',5,1)}
  if(T<2){R.part('cravat',{k:.8,cr:2});R.ell([0,17.8,8],[3.4,2.6,2.4],'white').ell([0,14.4,8.8],[2.7,3,2],'white');R.part('pin',{k:0,cr:9});R.ball([0,17.2,10.6],1.1,'crimson')}else scarf(R,T===3?'crimson':'ivory',{tail:T===3?1:0,y:19.6})},
 // 报务员：藏红长裙，蕾丝领，浮雕胸针；冷了一层层加披肩
 vera(R,o){const T=o.T;trunk(R,'crimson');if(T===0)arms(R,{...o,puff:1},{paint:'crimson',fore:'skin',cuff:'white',r:4.4});else arms(R,o,{paint:T===3?'char':'crimson',cuff:T===3?'fur':'white',r:T===3?4.8:4.4});
  if(T>=1){const p=T===1?'char':'bottle';R.part('shawl',{k:2,cr:3,sd:[2,2]});R.ell([0,13.6,-1.4],[15,8,11.2],p);if(T>=2)R.ell([0,9.4,-1.6],[16.4,8.4,12],p);R.ell([0,8,15],[6.4+(T===1?1.6:0),11,9],null,[0,0,0],'cut').box([0,-6.6-(T===1?-6:0),0],[30,8,30],0,null,[0,0,0],'cut');for(const s of[-1,1])R.lock([s*9,17.6,6.6],[s*6.4,13,11],[s*.6,8.6,11.4],3.2,2.4,p,5,1)}
  if(T===3)furcol(R,'fur',{q:4.4,r:9.6,front:0});R.part('lace',{k:.8,cr:3});R.ring([0,T===3?21:19.6,.6],7.2,2.3,'white',[84,0,0],0,360,18,.94);R.part('cameo',{k:0,cr:9});R.ell([0,T>=1?9.2:15.8,T>=1?14:9.8],[2.3,2.7,1.2],'brass')},
 // 机务：皮围裙、工装；冷了是毛领大衣
 eino(R,o){const T=o.T,p=T===0?'white':T===1?'olive':T===2?'olive':'leather';trunk(R,p,{w:1.2,hip:1.02});
  if(T===0){R.part('apron',{k:1.4,cr:3});R.ell([0,6,4.4],[11.6,11,9.6],'leather').box([0,17.6,0],[30,2,30],0,null,[0,0,0],'cut');arms(R,o,{paint:'white',fore:'tan',hand:'tan',r:5.2})}
  else{arms(R,o,{paint:p,hand:T>=2?'leather':'tan',r:5.6});if(T>=2){furring(R,'trim',[0,-3.6,0],12,T===3?3.2:2.6,'fur',[90,0,0],.84);furcol(R,'fur',{q:4,r:9.4,front:T===3?1:0})}else collar(R,'char',{r:8.2,q:2.6})}
  strap(R,'leather',3.6,13,1.7);R.part('pouch',{k:.6});R.box([-9.6,.6,8.6],[3.6,3.8,2.4],1.2,T===3?'char':'leather',[0,-36,0])},
 // 实习生：学员短上衣、斜挎带、红领巾；冷了是飞行员的翻毛夹克、连帽大衣
 lu(R,o){const T=o.T,sw=o.wind||0,p=T===0?'white':T===1?'field':T===2?'leather':'olive';trunk(R,p,{w:T===3?1.06:1});
  if(T===3){R.part('skirtc',{k:2,cr:3,sd:[2,2]});R.ell([0,-1.4,0],[13,7.6,10.8],p).box([0,-13.4,0],[30,8,30],0,null,[0,0,0],'cut');furring(R,'trim',[0,-5,0],11.8,2.3,'fur',[90,0,0],.84)}else if(T===2){furring(R,'trim',[0,-1.2,0],10.8,2.3,'fur',[90,0,0],.84)}else{R.part('hem',{k:1,ol:1});R.ring([0,-1.2,0],10.6,1.5,p,[90,0,0],0,360,16,.82)}
  if(T===0)arms(R,o,{paint:'white',fore:'skin',r:4.3});else arms(R,o,{paint:p,cuff:T>=2?'fur':p,hand:T===3?'leather':'skin',r:T===3?4.9:4.5});if(T<2||T===3)strap(R,'leather',5.8,T===3?11.8:11,1.3);
  if(T===3){R.part('hood',{k:2,cr:3});R.ell([0,17.6,-6.4],[13,6.4,8.6],'olive');furcol(R,'fur',{q:3.8,front:0})}else if(T===2)furcol(R,'fur',{q:3.6,front:1});else if(T===1)collar(R,'field',{q:2.3});
  if(T>=2)scarf(R,'crimson',{tail:1,sw,y:T===3?20.6:20.2});else{R.part('scarf',{k:1.4,cr:2});R.ell([0,19.4,.6],[9.4,3,8.6],'crimson');R.part('knot',{k:.8});R.ell([0,16.4,9.4],[2.2,2,1.6],'crimson').lock([.6,15.6,9.6],[2.6,12+0*sw,11],[4+sw*.4,8.6,10.6+sw*.5],1.8,1.5,'crimson',4,1).lock([-.6,15.6,9.6],[-2.2,12,11],[-2.6+sw*.3,9.2,10.8],1.7,1.3,'crimson',4,1)}}
};
// 第九站的制服：同一块灰绿料子，藏红领章和袖口，武装带。她的是裙子，别着那枚后来一直戴着的胸针
Object.assign(BODY,{
 qy(R,o){trunk(R,'field',{w:.95});collar(R,'field',{q:2.4});arms(R,o,{paint:'field',cuff:'crimson',hand:'tan',r:4.3});board(R,'crimson',null);strap(R,'leather',6.4,10.4,1.4);R.part('cross',{k:0,cr:9});R.cone([-8.6,18.6,6.4],[7.6,7,9.4],1,1,'leather')},
 vy(R,o){trunk(R,'field',{w:.9});collar(R,'white',{q:1.7,y:19.6});arms(R,o,{paint:'field',cuff:'crimson',r:4});board(R,'crimson',null);strap(R,'leather',6.8,9.8,1.3);R.part('tieb',{k:.6});R.lock([0,18.4,8.6],[0,14.6,10.4],[0,9.4,10.6],1.7,1.9,'char',4,1);R.part('cameo',{k:0,cr:9});R.ell([-5.4,14.2,8.6],[1.9,2.2,1.1],'brass')}});
// 大衣翻开的领子：露出藏红的里子；严寒时换成羔皮领
function revers(R,T){if(T===3)return furcol(R,'astra',{q:3.8,front:1});R.part('furc',{k:1,cr:3});R.ring([0,18.8,-.6],9.2,2.5,'field',[86,0,0],0,360,18,.92)}
function bow(R,y){R.part('bow',{k:.8,cr:3});for(const s of[-1,1])R.ell([s*3.7,y+.6,9.4],[3.4,2,1.6],'crimson',[0,s*16,s*18]).lock([s*.8,y-.6,10.4],[s*2,y-3.4,11.4],[s*2.8,y-6,10.8],1.2,1.2,'crimson',4,1);R.part('knot',{k:0,cr:9});R.ball([0,y+.4,11],1.4,'brass')}
const COST={
 lu:{pants:'char',shoe:'leather',tall:4},eino:{pants:'char',shoe:'char',r:5.6},qin:{sit:1,pants:'field',shoe:'char',chair:{seat:'wood'}},lin:{sit:1,pants:'char',shoe:'leather',skirt:'char',chair:{seat:'wine'}},
 shen:{sit:1,pants:'char',shoe:'leather',skirt:'wine',chair:{seat:'field'}},vera:{sit:1,pants:'char',shoe:'leather',skirt:'crimson',chair:{seat:'wood',back:'paper'}}};
Object.assign(COST,{qy:{pants:'field',shoe:'char',tall:5},vy:{pants:'char',shoe:'char',skirt:'field'}});
const cost=(id,T)=>{const c=COST[id];if(id==='shen'&&T>0)return{...c,tails:T===1?'steel':'char'};if(id==='qin')return{...c,pants:T===0?'ivory':'field',...(T>=2?{tails:'field'}:{})};return c};
// 站着的时候：裙摆垂到小腿，长大衣的下摆盖到膝盖（梦里的人都站着）
function hang(R,id,C){const long=C.long??id==='vera',p=C.skirt;if(p){R.part('skirt',{k:3,cr:3,sd:[2,2]});R.ell([0,2,0],[12.6,8.4,10.6],p).ell([0,long?-7:-3.4,0],[long?14.4:14,long?12.6:9,long?12.4:12],p).box([0,long?-27.6:-19.6,0],[30,12,30],0,null,[0,0,0],'cut')}
  if(C.tails){R.part('tails',{k:2.4,cr:3,sd:[2,2]});R.ell([0,1,0],[12.8,8,10.6],C.tails).ell([0,-5.4,0],[13.4,10.4,11.2],C.tails).box([0,-23.6,0],[30,12,30],0,null,[0,0,0],'cut').ell([0,-9,14],[2.2,9,8],null,[0,0,0],'cut')}}
export const HIP=22,SIT=34,NECK=36.2,BS=1.1,HS0=.93;
// 整个人。yaw 身子的朝向，head 头再转多少，bob 上下，lean 前倾，T 冷热
export const FITS={}; // 家常衣服、睡衣、浴袍：casual.mjs 往里填 {body, cost, tex, head}
export function make(id,o0={}){const o={T:1,id,...o0},F=o.fit?FITS[o.fit]:null,C0=F?F.cost(id):cost(id,o.T),seat=o.seat,C=o.stand?{...C0,sit:0}:seat!=null?{...C0,sit:1}:C0,R=new Rig({yaw:o.yaw||0,k:(o.k||1)*BS}),B=seat!=null?seat:C.sit?SIT:HIP+(o.drop||0),HS=o.hs||HS0;
  if(C.sit&&!o.solo&&seat==null)chair(R,o,C.chair);if(o.empty)return R;R.push([o.dx||0,B+(o.bob||0),o.dz||0],[0,0,0]);if(!o.solo){C.sit?lap(R,o,C):legs(R,o,C);if(o.stand)hang(R,id,C)}o.pre?.(R,o);
  R.push([0,o.br||0,0],[o.lean||0,o.twist||0,o.side||0]);if(F)F.body[id](R,o);else BODY[id](R,o);for(const p of[].concat(o.prop||[]))PROP[p](R,o);
  R.push([0,(C.sit&&seat==null?NECK-1.2:NECK)+(o.hop||0)*.2,.6+(o.neck||0)],[o.nod||0,o.head||0,o.tilt||0]);const M0=R.M,k0=R.k;R.M=R.M.map((v,i)=>i%4===3?v:v*HS);R.k*=HS;HEAD[id](R,o);
  R.mark('hd',[0,0,0]).mark('eL',[-7.5,-3.6,11.6],[-.42,0,1]).mark('eR',[7.5,-3.6,11.6],[.42,0,1]).mark('mo',[0,-11.4,12],[0,0,1]).mark('no',[0,-7.6,15.6],[0,0,1]).mark('bL',[-10.2,-9.6,9.6],[-.75,0,1]).mark('bR',[10.2,-9.6,9.6],[.75,0,1]).mark('wL',[-7.5,3.4,12.4],[-.4,0,1]).mark('wR',[7.5,3.4,12.4],[.4,0,1]);
  R.M=M0;R.k=k0;R.pop().pop().pop();return R}

// —— 手里的东西：也是一格一格画的。c:'over' 的画在脸前面 ——
const pix=(w,h,f)=>Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>f(x,y)||'.').join(''));
Object.assign(DOT,{w:['white',3],W:['white',4],g:['white',2],G:['white',1],n:['steel',3],N:['steel',2],p:['paper',3],P:['paper',4],q:['paper',2],o:['wood',3],O:['wood',2],l:['silver',3],L:['silver',4],m:['silver',2],x:['card',3],X:['card',4],y:['card',2],Y:['card',1],u:['wood',4],K:['char',2],e:['crimson',4],i:['crimson',1],f:['fur',2],F:['fur',3]});
// 茶杯：铜杯托里一只白瓷杯
const MUG=['WwwwwwwG'.replace('G','g'),'rrrrrrrr','bwbwbwbg','babababc','cbcbcbcc','.bbbbbb.','..cccc..'];
// 送到嘴边：看不见茶面了，杯底露出来；侧着脸喝，杯子朝嘴这边倾
const MUGQ=['rrrrrrrr','WwwwwwwG','bwbwbwbg','babababc','cbcbcbcc','.bbbbbb.','..kkkk..'];
const turn=(rows,deg)=>{const W=rows[0].length,H=rows.length,a=rad(deg),n=Math.ceil(hypot(W,H));return pix(n,n,(x,y)=>{const u=x+.5-n/2,v=y+.5-n/2,i=floor(u*cos(a)-v*sin(a)+W/2),j=floor(u*sin(a)+v*cos(a)+H/2);return rows[j]?.[i]==='.'?'':rows[j]?.[i]||''})};
const MUGS=turn(['rrrrrrrr',...MUGQ.slice(1)],34);
const CLIP=['....lLLm....','.ooolmmloooo'.slice(0,12),'oppppppppppO','opGGGGGppppO','oppppppppppO','opGGGpGGGppO','oppppppppppO','opGGGGGGpppO','oppppppppppO','opGGGGpppppO','oppppppppqqO','OOOOOOOOOOOO'];
const WATCH=['...aab...','...b.b...','..abbbb..','.abwwwbc.','abwwkwwbc','abwwkwwbc','abwwkkwbc','.bwwwwbc.','.bbbbbcc.','..cccc...'];
// 天气图：等压线绕着一个低压
const CHART=pix(23,14,(x,y)=>{if((x===0||x===22)&&(y===0||y===13))return'';if(y===13||x===22)return'q';if(y===0)return'P';const d=hypot((x-14)*.8,(y-6)*1.15);if(d<.9)return'r';return abs(mod(d,3.1)-1.7)<.5&&y<12&&x>1&&x<21?'N':x+y<4?'P':'p'});
// 木箱：铁皮包角、侧面、一个朝上的箭头
const BOX=pix(23,17,(x,y)=>x>18?(y===0?'x':'y'):y===0?'X':x>7&&x<11?(y===0?'P':'q'):y>14?'y':(x===14&&y>5&&y<11||y===6&&(x===13||x===15)||y===7&&(x===12||x===16))?'Y':'x');
// 猫饭碗：搪瓷的，蓝边掉了一块；里面是鱼
const BOWL=['...FfF.fF...','.fFfFFfFfFf.','WwwwwwwwwwwW','rwwwwwwwwwwr','.gwwwwwwwwg.','..ggggggggg.'.slice(0,12)];
export const PROP={
  mug(R){R.part('mug');R.stamp(MUG,[.4,11,19.6],'white',{key:DOT})},sip(R,o){const [x,y]=mouth(o.hy,o.hn,o.hu),c=o.hy>34;R.flat();R.part('mug',{c:'over'});R.stamp(c?MUGS:MUGQ,c?[x+5.4,y-.7,24]:[x+.2,y-2.7,24],'white',{key:DOT});R.pop()},
  clip(R,o){R.part('board');R.stamp(CLIP,[-2.6,10,17.4],'white',{key:DOT})},box(R){R.flat();R.part('box',{c:'over'});R.stamp(BOX,[17.4,11.6,20],'card',{key:DOT});R.part('grip',{c:'over',edge:1});R.stamp(HANDS.lap,[10,5.4,22],'skin');R.pop()},
  bowl(R){R.part('bowl');R.stamp(BOWL,[0,11.4,20],'white',{key:DOT})},
  // 毛线活：两根针架着，织好的垂下来
  knit(R,o){const w=o.stitch?1:0;R.part('piece',{k:.8});R.box([.4,2.6,19.6],[5.6,8,1.4],1,'bottle');R.flat();R.part('nd');for(const s of[-1,1]){const v=s<0?w:-w;R.stamp(pix(15,10,(x,y)=>x<3&&y<3?'r':abs((y-1)*1.7-(x-1))<.95?'u':''),[s*7.4,14.2+v,18.4],'wood',{key:DOT,flip:s>0})}R.pop()},
  chart(R){R.part('chart');R.stamp(CHART,[-1,10,17.6],'paper',{key:DOT})},watch(R){R.part('watch');R.stamp(WATCH,[-1.4,13,19.6],'brass',{key:DOT})}
};

// —— 花纹：衣缝、扣子、绶带、发丝 ——
const az=(x,z)=>mod(atan2(x-HC[0],z-HC[2])*180/PI,360),el=(x,y,z)=>asin(cl((y-HC[1])/hypot(x-HC[0],y-HC[1],z-HC[2]),-1,1))*180/PI;
// 发丝：从头顶往下的细线，每根长短不一；隔几根一道深的
const strand=(x,y,z,t,n,lo,hi,skip=()=>false)=>{if(t<3)return null;const a=az(x,z),e=el(x,y,z),k=floor(a/n),j=mod(k*7.3+3,5)/5,w=1/max(.35,cos(e*PI/180));if(skip(a))return null;const u=mod(a,n);if(u<4*w&&e>lo+j*14&&e<hi-mod(j*3,1)*24)return{t:k%3?2:1};if(abs(u-n*.55)<1.7*w&&e>lo+22-j*10&&e<hi-16&&k%2)return{t:2};return null};
// 刘海的分缝：[方位角, 从, 到, 斜]
const seam=(x,y,z,t,L)=>{const a=atan2(x-HC[0],z-HC[2])*180/PI,e=el(x,y,z);for(const [q,lo,hi,sk=0]of L)if(e>lo&&e<hi&&abs(a-q-(e-lo)*sk)<1.75/max(.4,cos(e*PI/180)))return{t:max(1,t-1)};return null};
const dot=(x,y,bx,by,r=.95)=>hypot(x-bx,y-by)<r;
const brassAt=(x,y,L)=>{for(const [a,b]of L){if(dot(x,y,a,b))return{pn:'brass',t:x<a+.2?4:3};if(dot(x,y,a+.3,b-1.2,.7))return{t:1}}return null};
const cord=(x,y,L)=>{for(let i=0;i+1<L.length;i++)if(seg(x,y,...L[i],...L[i+1])<.62)return{pn:'brass',t:mod(round(x*1.3)+round(y),2)?4:2};return null};
const arm=g=>/^(arm|fore|cuff)/.test(g);
// 披风、披肩前襟那道边离敞口有多远：1 是正好在边上
const rim=(x,y,z,a,b,c,cy,cz)=>(x/a)**2+((y-cy)/b)**2+((z-cz)/c)**2;
export const TEX={
  _(g,p,x,y,z,t,T){
    if(p==='fur'&&t>1){const h=h2(round(x*1.1),floor(y*.55)+round(z*.4));return h<.26?{t:max(1,t-1)}:h>.9&&t===3?{t:4}:null}
    if(p==='astra'&&t>1){const h=h2(round(x*.75),round(y*.75)+round(z*.3));return h<.3?{t:max(1,t-1)}:h>.84&&t===3?{t:4}:null}
    if(g==='belt'&&z>3){if(abs(x)<1.9)return{pn:'brass',t:abs(x)<.8&&p!=='brass'?1:4}}
    if(g.startsWith('lens')){return{t:abs(x-y*.5-(x>0?1:-10.4))<1.1?4:y>9.6?1:t}}
    if(g==='piece'){const r=mod(round(y),6);if(r<2)return{pn:'crimson',t};if(mod(round(x)+round(y),2)<1&&r>3)return{pn:'white',t:2}}
    // 书：外面的人看见的是书皮，上沿露出一条书页
    if(g.startsWith('cover')){const f=g==='cover1';if(abs(x)<.9)return{t:1};if(abs(x)>7.5||abs(y)>5)return{t:max(1,t-1)};if(f&&y>1&&y<2.2&&x>2&&x<6.6||f&&y>-1.4&&y<-.4&&x>2.8&&x<5.8)return{pn:'brass',t:3}}
    if(g.startsWith('pages'))return{t:mod(round(z*2.2),2)?2:4};
    // 报纸：头版朝外，红报头、大标题、一张照片、几栏字
    if(g.startsWith('news')){const u=abs(x),f=g==='news1';if(u<.5)return{t:1};if(u<1.2||u>12||abs(y)>8.8)return null;if(f){if(y>6.2)return u<5?{pn:'crimson',t:3}:y>7?null:{t:1};if(y>4&&y<5.2)return{pn:'char',t:1};if(u<6.4&&y<3.2&&y>-2.6)return{pn:'char',t:h2(round(x),round(y))>.5?2:3}}else if(y>6.6&&y<7.8&&u<9)return{pn:'char',t:2};else if(u>7&&y<-3.4)return{pn:'char',t:abs(u-9.6)<1.4&&abs(y+6.2)<1.4?4:3};if(abs(u-6.8)<.6)return null;return mod(round(y),2)?{t:1}:null}
    if(g.startsWith('fringe'))return{t:mod(round(z*1.2+x),2)?4:2};if(g.startsWith('board'))return mod(round(x*1.4),2)?{t:4}:{t:2};
    return null},
  lu(g,p,x,y,z,t,T){if(p==='chest'&&g==='hair')return seam(x,y,z,t,[[-44,-10,16,.2],[-22,-2,24,.25],[1,1,20,.2],[24,-2,26,-.1],[44,-10,14,-.2],[-74,-30,4,.1],[74,-30,4,-.1]])||strand(x,y,z,t,20,-4,40,a=>a<104||a>256);
    if(g==='torso'&&z>1){if(T===0){if(abs(x)<.5&&y>6)return{t:2};if(abs(abs(x)-5.4)<1)return{pn:'leather',t};const b=brassAt(x,y,[[0,8.6],[0,12.4]]);if(b)return{pn:'char',t:2}}
      if(T===1){if(seg(x,y,-9,17,8,6.4)<1.05)return{pn:'leather',t:max(2,t)};const b=brassAt(x,y,[[2.2,2.6],[2.2,9],[2.2,12.4],[2.2,15.4]]);if(b)return b;if(abs(x-.4)<.5)return{t:1};if(y>12.2&&y<13.2&&x<-3&&x>-8||y>10.6&&y<11.4&&x>4.4&&x<8.4)return{t:1}}
      if(T===2){if(abs(x-.6)<.55)return{pn:'brass',t:mod(round(y),2)?3:1};if(abs(y-9.4-abs(x)*.12)<.5&&abs(x)>3.4)return{t:1}}
      if(T===3){if(abs(x-1)<.5)return{t:1};for(const by of[8.8,13])if(abs(y-by)<.6&&x>-2.4&&x<4.4)return{pn:x<-1.2||x>3.2?'brass':'leather',t:3}}}
    if(p==='leather'&&/^(arm|fore)/.test(g)&&t===3&&mod(y+x*.2,5.4)<.9)return{t:2};
    if(p==='char'&&g.startsWith('leg')&&abs(z)<.8&&T===1)return{pn:'crimson',t};if(p==='crimson'&&g==='scarf'&&y<6&&mod(x,2)<1)return{t:1};if(g.startsWith('boot')&&y<-13.2)return{t:0};return null},
  lin(g,p,x,y,z,t,T){if(p==='raven'&&g==='hair')return seam(x,y,z,t,[[-43,-6,20,.1],[-26,-2,30,.1],[-8.6,0,16,.05],[8.6,0,26,-.05],[26,-2,18,-.1],[43,-6,28,-.1],[-68,-30,6,.05],[68,-30,6,-.05]])||strand(x,y,z,t,19,0,46,a=>a<54||a>306);
    if(g==='torso'&&z>1){if(T===0){if(abs(x)<.5)return{t:2};return brassAt(x,y,[[0,10],[0,13]])}
      // 胸前三道横盘扣
      for(const [by,w]of[[9.6,3.6],[12.4,4.6],[15.2,5]]){if(abs(y-by)<.56&&abs(x)<w)return{pn:'brass',t:abs(x)<.9||abs(x)>w-1.1?4:2}}if(abs(x)<.45)return{t:1};if(abs(abs(x)-7)<.5&&y>8&&y<15)return{t:2}}
    if(g==='sailor')return abs(hypot(x,(y-16)*1.6)-8.8)<.6&&z>-20?{pn:'white',t:3}:null;
    if(g==='collar'&&T<3&&z>2&&abs(x)>1&&abs(x)<4)return{pn:'crimson',t:3};if(g==='collar'&&T===3&&mod(atan2(x,z)*7,2)<.9)return{t:2};
    if(g==='cape'){const d=rim(x,y,z,6.6,16.6,9.6,2,15.4);if(z>2&&d<1.26)return{pn:'crimson',t:max(2,t-1)};if(z>2&&d<1.46)return{pn:'brass',t:3};if(T<3&&y<7.5)return{pn:'brass',t:t>2?3:2};if(T<3&&y>8.4&&y<9.3)return{pn:'crimson',t:t>2?3:2};if(z<-2&&abs(x)<.5)return{t:2}}
    if(p==='wine'&&(g==='chair'||g==='seat')){const X=g==='chair'?11:10.6,e=abs(x)>X||g==='chair'&&abs(y-45)>7.1;if(e)return mod(round(x)+round(y),3)<1?{pn:'brass',t:3}:{t:2};if(g==='chair'&&t>2){const u=mod(x+y,7),v=mod(x-y,7);if(u<1||v<1)return{t:2};if(abs(u-.5)<1.2&&abs(v-.5)<1.2)return{t:1}}}
    if(g==='skirt'){if(y<-8.6)return{pn:'crimson',t:3};if(mod(x+.6,3.4)<.9)return{t:max(1,t-1)}}if(g.startsWith('boot')){if(y<-14.6)return{t:0};if(y>-6.6)return{pn:'brass',t:2}}return null},
  shen(g,p,x,y,z,t,T){if(p==='slate'&&g==='hair')return strand(x,y,z,t,18,-6,52,a=>a<62||a>298);
    if(g==='torso'&&z>1){if(T===0){if(abs(x)<.45)return{t:1};const v=brassAt(x,y,[[1.6,3.4],[1.6,6.6],[1.6,9.8]]);if(v)return v;if(y>12.4-abs(x)*0&&abs(x)<(y-9.6)*.55)return{pn:'white',t};if(seg(x,y,1.6,6.6,6,5.2)<.55)return{pn:'brass',t:mod(round(x),2)?4:2}}
      if(T===1){const w=3+(y-3)*.16;if(abs(x)<w){const b=brassAt(x,y,[[0,4],[0,7.2],[0,10.4]]);if(b)return b;if(seg(x,y,.6,7.2,3.4,5.6)<.6)return{pn:'brass',t:3};return abs(x)>w-1?{pn:'wine',t:1}:{pn:'wine',t:max(2,t)}}if(abs(x)<w+1)return{t:0};if(y>8.6&&abs(x)<w+1+(y-7.6)*.34)return{pn:'char',t:t>2?3:2}}
      if(T>=2){const b=brassAt(x,y,[[-2.8,3],[2.8,3],[-3,7.4],[3,7.4],[-3.3,11.8],[3.3,11.8]]);if(b)return b;if(abs(x-5)<.5)return{t:1}}}
    if(p==='field'&&g==='chair'){if(abs(x)>11||abs(y-45)>7.2)return abs(abs(x)-11.8)<.7&&abs(abs(y-45)-7.8)<.8?{pn:'brass',t:4}:{t:2};if(mod(x+.5,4.4)<1)return{t:1};if(mod(x-.5,4.4)<1)return{t:4}}
    if(g==='tails'&&z>12.6)return{t:max(1,t-1)};if(g==='skirt'){if(mod(x+1,4.6)<.9)return{t:max(1,t-1)}}if(g.startsWith('boot')&&y<-14.6)return{t:0};return null},
  qin(g,p,x,y,z,t,T){if(p==='silver'&&g==='hair'&&y>7.6&&mod(x*1.1+y*.12,3.6)<1)return{t:mod(floor(x/3.3),2)?1:2};if(p==='silver'&&g==='hair'&&z<4)return strand(x,y,z,t,17,-10,30);
    if(g==='torso'&&z>1){const b=brassAt(x,y,[[-3.4,3],[3.4,3],[-3.5,9.6],[3.5,9.6],[-3.7,12.6],[3.7,12.6],[-3.9,15.6]]);if(b)return b;
      const c=cord(x,y,[[-9,16.8],[-6.6,11],[-.6,14.8]])||cord(x,y,[[-9,16.4],[-7.6,8.6],[-1.4,12.2]]);if(c)return c;
      if(x>5&&x<9.6&&y>13.6&&y<15.4){const k=mod(floor(x*1.15),4);return[{pn:'crimson',t:3},{pn:'white',t:3},{pn:'brass',t:3},{pn:'bottle',t:3}][k]}if(abs(x-5.8)<.5&&y>7.6&&y<13)return{t:1}}
    if(g==='collar'&&z>2){if(abs(x)<.6)return{t:1};if(abs(x)<4.6)return dot(x,y,x>0?2.8:-2.8,19.8,.9)?{pn:'brass',t:4}:{pn:'crimson',t:3}}
    if(g==='cape'){const d=rim(x,y,z,8.8,16.6,9.6,2,15.4);if(z>1&&d<1.5)return{pn:'crimson',t:d>1.42?1:d<1.12?2:t>2?3:2};if(z>1&&d<1.58)return{pn:'brass',t:t>2?3:2};if(z>2){const b=brassAt(x,y,[[-11.4,2],[11.4,2],[-11.2,7],[11.2,7]]);if(b)return b}if(z<-2&&abs(x)<.5)return{t:1};if(z<-2&&abs(y-5)<1.4&&abs(x)<5)return abs(abs(x)-3.8)<.8&&abs(y-5)<.7?{pn:'brass',t:4}:{t:2}}
    if(g==='wood')return null;if(g==='chair'){const e=abs(x)>11||abs(y-45)>7.2;if(e)return mod(round(x)+round(y),3)<1?{pn:'brass',t:3}:{t:2};return{pn:'crimson',t:mod(round(x*.5)+round(y*.5),4)<1&&t>2?2:t}}
    if(p==='field'&&g.startsWith('leg')&&abs(z)<.8)return{pn:'crimson',t};if(g.startsWith('boot'))return y<-14.6?{t:0}:null;return null},
  vera(g,p,x,y,z,t,T){if(p==='lilac'&&g==='hair')return strand(x,y,z,t,17,0,46,a=>a<66||a>294);if(g==='bun'){const d=hypot(x+1.4,(y-22.2)*1.12);if(d>1.8&&d<2.8||d>4.8&&d<5.8&&x+y<28||d>7.6&&d<8.4)return{t:d>7?1:2}}if(g==='braid'&&mod(x*1.2+y*.4,3.4)<1)return{t:1};
    if(g==='torso'&&z>1){if(abs(x)<.7)return{pn:'white',t:mod(round(y),2)?4:2};if(abs(abs(x)-3.4)<.5)return{t:1};if(abs(x)<3.4&&mod(round(y),4)===0)return{pn:'white',t:2}}
    if(g==='lace'){const a=atan2(x,z)*5.4;return mod(a,1)<.34?{t:1}:mod(a+.5,1)<.3&&y<19?{t:4}:null}if(g.startsWith('cuff'))return{t:mod(round(x)+round(y),2)?4:2};
    if(g==='cameo')return hypot(x,(y-(T>=1?9.2:15.8))*.86)<1.35?{pn:'white',t:4}:null;
    if(g==='shawl'){const lo=T===1?1.4+-0:1.4;const e=T===1?7.4:1.4;if(y<e+1.6)return{pn:p,t:mod(round(x),2)?3:1};if(y<e+2.7)return{pn:'crimson',t:3};if(T>=2){const u=mod(round(x),6),v=round(y)-round(e+6);if(v===0&&(u===0||u===2)||v===1&&(u===1||u===3||u===5)||v===-1&&(u===1||u===4))return{pn:u===1?'brass':'crimson',t:u===1?3:4};if(y>13&&mod(round(x)+round(y),4)===0&&mod(round(y),2)===0)return{pn:'white',t:2}}else if(mod(round(x*.8)+round(y*.8),4)===0)return{t:2}}
    if(p==='paper'&&g==='chair'){const c=mod(floor((x+19.5)/6.5)+floor((y-1)/6.2)*2,5),q=['char','crimson','bottle','wine','field'][c],u=mod(x+19.5,6.5),v=mod(y-1,6.2);return u<1||v<1?{pn:'white',t:t>2?2:1}:{pn:q,t:abs(u-3.6)+abs(v-3.4)<1.3?4:abs(abs(u-3.6)+abs(v-3.4)-2.6)<.5?2:t}}
    if(g==='skirt'){if(abs(y+7.4)<.6)return{pn:'white',t:2};if(mod(x+1,5)<.9)return{t:max(1,t-1)}}if(g.startsWith('boot')){if(y<-14.6)return{t:0};if(z>2&&abs(z-4)<.6)return{t:4}}return null},
  qy(g,p,x,y,z,t,T){if(p==='raven'&&g==='hair')return strand(x,y,z,t,17,-14,30);if(g==='torso'&&z>1){const b=brassAt(x,y,[[-3.2,3],[3.2,3],[-3.2,10],[3.2,10],[-3.4,14],[3.4,14]]);if(b)return b;if(abs(x-5.4)<.5&&y>7.6&&y<16)return{t:1};if(x<-4&&x>-8&&y>11.6&&y<12.5)return{t:1}}
    if(g==='collar'&&z>2){if(abs(x)<.6)return{t:1};if(abs(x)<4.4)return dot(x,y,x>0?2.6:-2.6,19.8,.8)?{pn:'brass',t:4}:{pn:'crimson',t:3}}if(g==='hat'&&z>10&&abs(y-14.6)<.6)return{t:1};if(g==='peak')return abs(x+4)<2.4&&z>17?{t:4}:null;if(g==='badge')return hypot(x,y-16.2)<1.1?{pn:'crimson',t:3}:null;if(p==='field'&&g.startsWith('leg')&&abs(z)<.8)return{pn:'crimson',t};if(g.startsWith('boot'))return y<-14.6?{t:0}:null;return null},
  vy(g,p,x,y,z,t,T){if(p==='chest'&&g==='hair')return strand(x,y,z,t,18,-16,40,a=>a<58||a>302);if(g==='torso'&&z>1){const b=brassAt(x,y,[[2.4,3.4],[2.4,10],[2.4,13]]);if(b)return b;if(abs(x-1)<.5&&y<13)return{t:1};if(x>4&&x<8&&y>11&&y<11.9)return{t:1}}
    if(g==='cameo')return hypot(x+5.4,(y-14.2)*.86)<1?{pn:'white',t:4}:null;if(g==='peak')return abs(x+4)<2.4&&z>17?{t:4}:null;if(g==='badge')return hypot(x,y-17)<1.1?{pn:'crimson',t:3}:null;if(g==='skirt'){if(y<-9.2)return{pn:'crimson',t:3};if(mod(x+1,5.4)<.9)return{t:max(1,t-1)}}if(g.startsWith('boot')){if(y<-14.6)return{t:0}}return null},
  eino(g,p,x,y,z,t,T){if(g==='torso'&&z>2&&T>0&&abs(x)<.55)return{t:0};if(g==='torso'&&T===3&&abs(abs(x)-6)<.6)return{t:2};if(g==='apron'&&(abs(abs(x)-9.4)<.7||y>15))return{t:1};if(g==='apron'&&abs(y-7)<.6&&abs(x)<6)return{t:1};return null}
};
// 头发上那道光：左上一条锯齿边的亮带，下面再跟一道断续的细光。u、v 以头心为准
const ring=(u,v,x)=>{const q=1-((u+3.8)/9.4)**2;if(q<=0)return false;const hi=13.2-u*u/38,th=2.9*sqrt(q)+[.5,-.5,.9,0][x&3]*q;return v<hi&&v>hi-th||q>.35&&abs(v-hi+th+1.9)<.5&&(x&3)>1};
// —— 脸：一格一格点上去 ——
// 画的都是画面左边那只眼，右边的翻过来。k 睫毛 d 虹膜暗 m 中 l 亮 s 眼白 S 眼白的影 p 眼影 u 眼袋；i 虹膜占第几列到第几列，h 高光在虹膜左缘往右几格、第几行
export const EYES={
 star:{i:{f:[2,7],q:[2,5],s:[2,4]},h:{f:[[1,4],[2,4],[1,5],[2,5],[4,8]],q:[[1,4],[1,5],[2,4],[2,8]],s:[[0,4],[0,5]]},
  f:['.........','..kkkkkk.','.kkkkkkkk','kkkddddkk','.sddddddk','.sdddkdds','.sddkkdds','.sdmkkmds','.smmmmmms','..mllllm.','...kllk..'],q:['.......','..kkkk.','.kkkkkk','kkkddkk','.sddddk','.sdkdds','.sdkkds','.smkkms','.smmmms','..mllm.','...kk..'],s:['.....','..kk.','.kkkk','.kkkk','.sddk','.sdkd','..dkd','..mkm','..mmm','..mll','...k.']},
 lily:{lash:1,i:{f:[2,7],q:[2,5],s:[2,4]},h:{f:[[1,4],[2,4],[1,5],[2,5],[4,8]],q:[[1,4],[1,5],[2,4],[2,8]],s:[[0,4],[0,5]]},
  f:['k........','kkkkkkkk.','.kkkkkkkk','kkkddddkk','.sddddddk','.sdddkdds','.sddkkdds','.sdmkkmds','.smmmmmms','..mllllm.','..kkllkk.'],q:['k......','kkkkkk.','.kkkkkk','kkkddkk','.sddddk','.sdkdds','.sdkkds','.smkkms','.smmmms','..mllm.','..kllk.'],s:['k....','kkkk.','.kkkk','kkddk','.sddk','.sdkd','..dkd','..mkm','..mmm','..mll','..kk.']},
 cool:{i:{f:[2,7],q:[2,5],s:[2,4]},h:{f:[[1,4],[2,4],[1,5],[4,8]],q:[[1,4],[1,5],[2,8]],s:[[0,4],[0,5]]},
  f:['.........','.........','kkkkkkk..','.kkkkkkkk','..kddddkk','.sddkkddk','.sddkkdds','.sdmkkmds','..mllllm.','...kkkk..','.........'],q:['.......','.......','kkkkk..','.kkkkkk','..kddkk','.sdkkdk','.sdkkds','.smkkms','..mllm.','...kk..','.......'],s:['.....','.....','kkkk.','.kkkk','..ddk','.sdkd','..dkd','..mkm','..mll','...k.','.....']},
 wise:{lash:1,i:{f:[2,7],q:[2,5],s:[2,4]},h:{f:[[1,4],[2,4],[1,5],[4,8]],q:[[1,4],[1,5],[2,8]],s:[[0,4],[0,5]]},
  f:['.........','k........','kkkkkkkk.','.kkkkkkkk','.kkddddkk','.sddkkddk','.sddkkdds','.sdmkkmds','..mllllm.','..kkkkk..','.........'],q:['.......','k......','kkkkkk.','.kkkkkk','.kkddkk','.sdkkdk','.sdkkds','.smkkms','..mllm.','..kkk..','.......'],s:['.....','k....','kkkk.','.kkkk','.kddk','.sdkd','..dkd','..mkm','..mll','..kk.','.....']},
 dame:{lash:1,i:{f:[2,7],q:[2,5],s:[2,4]},h:{f:[[1,5],[2,5],[1,6],[4,8]],q:[[1,5],[1,6]],s:[[0,5]]},
  f:['.........','k.ppppp..','.pppppppp','kkkkkkkk.','.kkkkkkkk','.skdddkks','.sddkkdds','.sdmkkmds','..mllllm.','...kkkk..','.........'],q:['.......','k.ppp..','.pppppp','kkkkkk.','.kkkkkk','.skddks','.sdkkds','.smkkms','..mllm.','...kk..','.......'],s:['.....','k.pp.','.pppp','kkkk.','.kkkk','.sddk','..dkd','..mkm','..mll','...k.','.....']},
 stern:{i:{f:[3,6],q:[2,4],s:[2,3]},h:{f:[[0,5],[0,6]],q:[[0,5]],s:[[0,5]]},
  f:['.........','.........','.........','.kkkkkkk.','kkkkkkkkk','.sSdddS..','.ssdkds..','..sdkd...','..uuuuu..','.........','.........'],q:['.......','.......','.......','.kkkkk.','kkkkkkk','.Sddds.','.sdkds.','..dkd..','..uuuu.','.......','.......'],s:['.....','.....','.....','.kkk.','kkkkk','.sdd.','.sdk.','..dd.','..uu.','.....','.....']},
 shut:{f:['.........','.........','.........','.........','.........','k.......k','kkk...kkk','.kkkkkkk.','.........','.........','.........'],q:['.......','.......','.......','.......','.......','k.....k','kk...kk','.kkkkk.','.......','.......','.......'],s:['.....','.....','.....','.....','.....','k....','kk..k','.kkk.','.....','.....','.....']},
 shutL:{f:['.........','.........','.........','.........','.........','k.......k','kkk...kkk','.kkkkkkk.','k..k..k..','.........','.........'],q:['.......','.......','.......','.......','.......','k.....k','kk...kk','.kkkkk.','k.k..k.','.......','.......'],s:['.....','.....','.....','.....','.....','k....','kk..k','.kkk.','k.k..','.....','.....']},
 joy:{f:['.........','.........','.........','.........','...kkk...','.kkkkkkk.','kk.....kk','k.......k','.........','.........','.........'],q:['.......','.......','.......','.......','..kkk..','.kkkkk.','kk...kk','k.....k','.......','.......','.......'],s:['.....','.....','.....','.....','..kk.','.kkkk','kk..k','k....','.....','.....','.....']},
 // 近照用的大号眼睛
 BIG:{star:{i:[2,10],h:[[1,5],[2,5],[3,5],[1,6],[2,6],[3,6],[2,7],[6,11],[7,11],[7,10]],r:['....kkkkkk...','..kkkkkkkkkk.','.kkkkkkkkkkkk','kkkkddddddkkk','kkddddddddddk','.sddddddddddk','.sddddkkdddds','.sdddkkkkddds','.sddmkkkkmdds','.ssdmmkkmmdss','..smmmmmmmms.','..smmmllmmms.','...mllllllm..','...kmllllmk..','.....kkkk....']},
  lily:{i:[2,10],h:[[1,6],[2,6],[3,6],[1,7],[2,7],[3,7],[2,8],[6,11],[7,11],[7,10]],r:['k............','kk..kkkkkk...','.kkkkkkkkkkk.','kkkkkkkkkkkkk','.kkkddddddkkk','..kddddddddkk','.sdddddddddds','.sddddkkdddds','.sdddkkkkddds','.sddmkkkkmdds','.ssmmmkkmmmss','..smmmmmmmms.','...mmllllmm..','...kllllllk..','....kkkkkk...']},
  cool:{i:[2,10],h:[[1,6],[2,6],[3,6],[1,7],[2,7],[6,10],[7,10]],r:['.............','.............','kkkkkkkk.....','.kkkkkkkkkkk.','..kkkkkkkkkkk','..kddddddddkk','.sddddddddddk','.sddddkkddddk','.sdddkkkkddds','.sddmkkkkmdds','..smmmkkmmms.','...mmllllmm..','...kllllllk..','....kkkkkk...','.............']},
  wise:{i:[2,10],h:[[1,6],[2,6],[3,6],[1,7],[2,7],[6,10],[7,10]],r:['.............','k............','kkkkkkkkkk...','.kkkkkkkkkkk.','..kkkkkkkkkkk','..kddddddddkk','.sddddddddddk','.sddddkkddddk','.sdddkkkkddds','.sddmkkkkmdds','..smmmkkmmms.','...mmllllmm..','...kllllllk..','....kkkkkk...','.............']},
  dame:{i:[2,10],h:[[1,7],[2,7],[3,7],[1,8],[2,8],[6,10]],r:['.............','k...ppppp....','kk.pppppppp..','.pppppppppppp','kkkkkkkkkkk..','.kkkkkkkkkkkk','.skddddddddkk','.sddddddddddk','.sddddkkddds.','.sddmkkkkmds.','..smmmkkmmms.','...mmllllmm..','....kkkkkk...','.............','.............']},
  stern:{i:[4,9],h:[[0,7],[1,7],[0,8]],r:['.............','.............','.............','.............','..kkkkkkkkk..','kkkkkkkkkkkkk','.kkSSddddSSk.','..sSddddddSs.','..ssddkkddss.','...sddkkdds..','...ssmddmss..','...uuuuuuuu..','..uu......u..','.............','.............']},
  shut:{r:['.............','.............','.............','.............','.............','.............','k...........k','kk.........kk','.kkk.....kkk.','...kkkkkkk...','.............','.............','.............','.............','.............']},
  shutL:{r:['.............','.............','.............','.............','.............','.............','k...........k','kk.........kk','.kkk.....kkk.','k..kkkkkkk...','.k..k..k..k..','...k..k......','.............','.............','.............']},
  joy:{r:['.............','.............','.............','.............','.............','....kkkkk....','..kkkkkkkkk..','.kkk.....kkk.','kk.........kk','.............','.............','.............','.............','.............','.............']}},
 tiny:{i:{f:[1,2],q:[0,1],s:[0,0]},h:{f:[],q:[],s:[]},f:['kkk','sdk','.dm'],q:['kk','dk','dm'],s:['k','d','d']},tinyshut:{f:['...','kkk','...'],q:['..','kk','..'],s:['.','k','.']},tinyjoy:{f:['.k.','k.k','...'],q:['kk','..','..'],s:['k','.','.']}
};
// 眉：压得低、往眉心斜
const BROW={
 bushy:{f:['aaa......','.aaaaa...','..aaaaaab','....bbbbb'],q:['aa.....','.aaaa..','..aaaab','...bbbb'],s:['a....','aaa..','.aaab','..bbb']},
 firm:{f:['bbb......','.bbbbbb..','....bbbbb'],q:['bb.....','.bbbb..','...bbbb'],s:['b....','bbb..','..bbb']},
 fine:{f:['.bbbb....','b...bbbb.','........b'],q:['.bbb...','b..bbb.','......b'],s:['.bb..','b.bb.','....b']},
 arch:{f:['..bbbbb..','.b.....bb','b........'],q:['..bbb..','.b...bb','b......'],s:['.bbb.','b...b','.....']},
 BIG:{bushy:['aaaa.........','.aaaaaa......','..aaaaaaaaa..','....aaaaaaabb','.......bbbbbb'],firm:['bbbb.........','.bbbbbbb.....','...bbbbbbbbb.','.......bbbbbb'],fine:['..bbbb.......','bbb...bbbb...','.........bbbb'],arch:['...bbbbbb....','.bb......bbb.','b...........b']}
};
const MOUTH={
 flat:{n:['kkkkk'],t:['.kkk.','.ooo.'],u:['kkkkk','ooooo','.ttt.'],j:['k...k','.kkk.'],k:['kkkkk','ottto','.ooo.']},
 small:{n:['.kkk.','..t..'],t:['.kk.','.oo.'],u:['kkkk','oooo','.tt.'],j:['k..k','.kk.'],k:['kkkk','otto','.oo.']},
 BIG:{flat:{n:['kkkkkkk','.......','..ttt..'],t:['..kkk..','..ooo..','..ttt..'],u:['kkkkkkk','ooooooo','.ottto.','..ttt..'],j:['k.....k','.kkkkk.'],k:['kkkkkkk','ottttto','.ottto.','..ooo..']},small:{n:['.kkkk.','......','..tt..'],t:['.kkkk.','..oo..','..oo..'],u:['kkkkkk','oooooo','.otto.','..tt..'],j:['k....k','.kkkk.'],k:['kkkkkk','otttto','.oooo.']},lips:{n:['..r.r..','.rrrrr.','kkkkkkk','..rtr..'],t:['..r.r..','.rrrrr.','.rooor.','..rtr..'],u:['..r.r..','.rrrrr.','.rooor.','.rttor.','..rrr..'],j:['k.r.r.k','.krrrk.','..rtr..'],k:['k.r.r.k','.rrrrr.','.rttor.','..rrr..']}},
 lips:{n:['.r.r.','kkkkk','.rrr.'],t:['.rrr.','rooor','.rrr.'],u:['rrrrr','rooor','rtttr','.rrr.'],j:['k...k','rrrrr','.rrr.'],k:['krrrk','rooor','rtttr','.rrr.']}
};
const put=(O,x,y,p,t,only)=>{x=round(x);y=round(y);if(x<0||y<0||x>=O.w||y>=O.h)return;const i=y*O.w+x;if(only&&!only(i))return;O.pn[i]=p;O.tone[i]=t};
// 半垂着眼：眼皮落下来两格，盖住虹膜的上半
const half=E=>E.half??=(()=>{const o={...E,h:{}};for(const z of['f','q','s']){const r=E[z],n=r.findIndex(l=>/d/.test(l)&&!/kkk/.test(l.replace(/k+d+k+/,'')))||0,k=Math.max(1,r.findIndex(l=>l.includes('d'))),b='.'.repeat(r[0].length);o[z]=[b,b,...r.slice(0,k),...r.slice(k+2)];o.h[z]=(E.h?.[z]||[]).filter(([,j])=>j>=k+3)}return o})();
export function features(O,F,{blink=0,talk=0,joy=0,calm=0}={}){const m=O.rig.marks,G=O.rig.G,px=p=>[p[0]+O.ox,O.oy-p[1]],nameAt=i=>O.pn[i]&&O.g[i]>=0?G[O.g[i]].name:'',face=i=>nameAt(i)==='face'&&O.ln[i]!==2,near=i=>{const n=nameAt(i);return n==='face'||n==='hair'};
  const big=O.rig.k>1.3,sm=O.rig.k<.8,pick=n=>n>.76?'f':n>.44?'q':'s',flipr=r=>[...r].reverse().join('');
  const KEY={k:[F.iris,0],d:[F.iris,1],m:[F.iris,2],l:[F.iris,3],W:[F.iris,4],s:['scl',3],S:['scl',1],p:[F.skin,1],u:[F.skin,1]};
  const map=(E,z,cx,cy,fl,ok)=>{const rows=E[z],w=rows[0].length,x0=round(cx-w/2),y0=round(cy-rows.length/2);rows.forEach((r,j)=>{r=fl?flipr(r):r;for(let i=0;i<w;i++)if(r[i]!=='.')put(O,x0+i,y0+j,...KEY[r[i]],ok)});if(E.h){const [a,b]=E.i[z],i0=fl?w-1-b:a;for(const [i,j]of E.h[z])put(O,x0+i0+i,y0+j,F.iris,4,ok)}return[x0,y0,w]};
  // 近照：只有大半正面这一个角度
  if(big){for(const [k,fl]of[['eL',0],['eR',1]]){const [x,y]=px(m[k].p),E=joy?EYES.BIG.joy:blink?EYES.BIG['shut'+(EYES[F.eye].lash?'L':'')]:EYES.BIG[F.eye],w=13,x0=round(x-w/2),y0=round(y-7.5),ok=F.mono&&fl?near:face;E.r.forEach((r,j)=>{r=fl?flipr(r):r;for(let i=0;i<w;i++)if(r[i]!=='.')put(O,x0+i,y0+j,...KEY[r[i]],ok)});if(E.h){const i0=fl?w-1-E.i[1]:E.i[0];for(const [i,j]of E.h)put(O,x0+i0+i,y0+j,F.iris,4,ok)}
     const [bx,by]=px(m[fl?'wR':'wL'].p),B=BROW.BIG[F.brow[0]];B.forEach((r,j)=>{r=fl?flipr(r):r;for(let i=0;i<13;i++)if(r[i]!=='.'){const X=round(bx-6.5)+i,Y=round(by-B.length/2)+j+(joy?-1:0);put(O,X,Y,F.brow[1],r[i]==='a'?3:F.brow[1]==='silver'?1:nameAt(Y*O.w+X)==='hair'?0:1,near)}})}
   if(!F.nonose){const [x,y]=px(m.no.p);put(O,x+1,y,F.skin,1,face);put(O,x,y,F.skin,1,face);for(let i=1;i<5;i++)put(O,x+2-(i>2?1:0),y-i,F.skin,2,face);put(O,x-2,y-2,F.skin,4,face)}
   if(joy)for(const k of['bL','bR']){const [x,y]=px(m[k].p);for(let i=0;i<5;i++)put(O,x-2.5+i,y+(i&1),F.skin,1,face)}
   if(!F.nomouth){const [x,y]=px(m.mo.p),M=MOUTH.BIG[F.mouth||'flat'][joy?talk===2?'k':'j':talk===2?'u':talk===1?'t':'n'],mk={k:0,o:1,t:2,r:4};M.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')put(O,x-r.length/2+i,y-1+j,'mouth',mk[c],face)}))}
   F.extra?.(O,{px,put,face,m,blink,talk,pick,sm,big});return O}
  // 眉毛隔着刘海也看得见
  if(F.brow&&!sm)for(const [k,fl]of[['wL',0],['wR',1]]){const q=m[k],n=q.n[2];if(n<.16)continue;const [x,y]=px(q.p),rows=BROW[F.brow[0]][pick(n)],w=rows[0].length,x0=round(x-w/2),y0=round(y-rows.length/2)+(joy?-1:0);rows.forEach((r,j)=>{r=fl?flipr(r):r;for(let i=0;i<w;i++)if(r[i]!=='.'){const a=r[i]==='a';put(O,x0+i,y0+j,F.brow[1],a?3:F.brow[1]==='silver'?1:nameAt((y0+j)*O.w+x0+i)==='hair'?0:1,near)}})}
  for(const [k,fl]of[['eL',0],['eR',1]]){const q=m[k],n=q.n[2];if(n<.12)continue;const [x,y]=px(q.p),D=sm?'tiny':'',L=!sm&&EYES[F.eye].lash?'L':'';map(joy?EYES[D+'joy']:blink?EYES[D+'shut'+L]:sm?EYES.tiny:calm?half(EYES[F.eye]):EYES[F.eye],pick(n),x,y,fl,F.mono&&fl?near:face)}
  if(!sm){const q=m.no;if(q.n[2]>.2&&!F.nonose){const [x,y]=px(q.p),fr=q.n[2]>.93;if(fr){put(O,x,y,F.skin,1,face);put(O,x+1,y,F.skin,2,face)}else{put(O,x+1,y,F.skin,1,face);put(O,x,y,F.skin,1,face);put(O,x+1,y-1,F.skin,2,face);put(O,x+1,y-2,F.skin,2,face)}}
   if(joy)for(const k of['bL','bR']){const q=m[k];if(q.n[2]<.25)continue;const [x,y]=px(q.p),w=q.n[2]>.7?4:3;for(let i=0;i<w;i++)put(O,x-w/2+i,y,F.skin,i&1?1:2,face)}}
  if(!F.nomouth&&!sm){const q=m.mo;if(q.n[2]>.25){const [x,y]=px(q.p),M=MOUTH[F.mouth||'flat'][joy?talk===2?'k':'j':talk===2?'u':talk===1?'t':'n'],mk={k:0,o:1,t:2,r:4},cut=q.n[2]<.5?1:0;M.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.'&&i>=cut)put(O,x-r.length/2+i,y+j+(F.my||0),'mouth',mk[c],face)}))}}
  F.extra?.(O,{px,put,face,m,blink,talk,pick,sm});return O}
// 害羞：颧骨上一小片红
const blush=(O,{px,put,m,face,big})=>{for(const k of['bL','bR']){const q=m[k];if(q.n[2]<.3)continue;const [x,y]=px(q.p),w=big?7:4;for(let j=0;j<(big?3:2);j++)for(let i=0;i<w;i++)if((i+j)&1||!big&&j===0)put(O,x-w/2+i,y-1+j,'mouth',3,face)}};
export const WHO={
 qy:{skin:'tan',iris:'eDark',eye:'star',brow:['firm','raven'],mouth:'flat',extra(O,k){blush(O,k)}},
 vy:{skin:'skin',iris:'eViolet',eye:'lily',brow:['fine','chest'],mouth:'small',extra(O,k){blush(O,k)}},
 lu:{skin:'skin',iris:'eAmber',eye:'star',brow:['firm','chest'],mouth:'flat'},
 lin:{skin:'skin',iris:'eGreen',eye:'lily',brow:['fine','raven'],mouth:'small'},
 // 半框眼镜：只有下半圈是铜的
 shen:{skin:'skin',iris:'eBlue',eye:'wise',brow:['fine','slate'],mouth:'small',extra(O,{px,put,m,pick,big}){const at=[],D=big?5:3;for(const [k,s]of[['eL',-1],['eR',1]]){const q=m[k],n=q.n[2];if(n<.12)continue;const [x,y]=px(q.p),w=big?17:{f:11,q:9,s:7}[pick(n)],x0=round(x-w/2),y0=round(y)+2;for(let i=1;i<w-1;i++)put(O,x0+i,y0+D,'brass',i===2||big&&i===3?4:2);for(let j=0;j<D;j++){put(O,x0,y0+j,'brass',2);put(O,x0+w-1,y0+j,'brass',2)}at.push([x0,x0+w-1,y0])}if(at.length>1)for(let i=at[0][1]+1;i<at[1][0];i++)put(O,i,at[0][2],'brass',2)}},
 // 单片眼镜，链子搭在颧骨外面
 qin:{skin:'tan',iris:'eDark',eye:'stern',brow:['bushy','silver'],nomouth:1,mono:1,extra(O,{px,put,m,talk,face,big}){const e=m.eR,n=e.n[2];if(n>.3){const [x,y]=px(e.p),w=big?8:n>.76?5:n>.44?4:3,H=big?8:5,N=big?90:40;for(let a=0;a<N;a++){const u=a/N*2*PI;put(O,x+cos(u)*w-.5,y+.6+sin(u)*H,'brass',cos(u-2.4)>.3?4:cos(u-2.4)>-.5?3:2)}for(let j=0;j<(big?18:9);j++)put(O,x+w+(j>(big?11:5)?-1:0)-(big&&j>14?1:0),y+(big?5:4)+j,'brass',j&1?2:4)}
   if(talk){const q=m.mo;if(q.n[2]>.25){const [x,y]=px(q.p);for(let i=0;i<5;i++){put(O,x-2+i,y+1,'mouth',1,face);if(talk===2)put(O,x-2+i,y+2,'mouth',i%4?2:1,face)}}}}},
 vera:{skin:'skin',iris:'eViolet',eye:'dame',brow:['arch','lilac'],mouth:'lips',extra(O,{px,put,m}){const q=m.eL;if(q.n[2]>.5){const [x,y]=px(m.mo.p);put(O,x-5,y,'mouth',0)}}},
 eino:{skin:'tan',iris:'eBlue',eye:'stern',brow:['bushy','beard'],nomouth:1,nonose:1,extra(O,{px,put,m,talk,sm}){const q0=m.mo;if(talk&&q0.n[2]>.25){const [x,y]=px(q0.p),n=sm?3:4;for(let i=0;i<n;i++){put(O,x-n/2+i,y+(sm?1:2),'mouth',1);if(talk===2)put(O,x-n/2+i,y+(sm?2:3),'mouth',i%(n-1)?2:1)}}
  if(sm)for(const [k,s]of[['wL',-1],['wR',1]]){const q=m[k];if(q.n[2]<.15)continue;const [x,y]=px(q.p);for(let i=0;i<3;i++)put(O,x-1.5+i,y+2,'beard',1)}}}
};
const texOf=(id,T)=>(...a)=>TEX._(...a,T)||TEX[id]?.(...a,T)||null;
// 家常衣服：头发还按本人的画，衣服的花纹换一套
const HEADG=/^(hair|face|ear|lens|gog|braid|bun|plait|tail|beard|stache|goatee)/,texFit=(id,f)=>(...a)=>a[0]==='belt'?null:HEADG.test(a[0])?TEX._(...a,9)||TEX[id]?.(...a,9)||null:FITS[f].tex?.[id]?.(...a)||TEX._(...a,9)||null;
// 眼镜、单片眼镜摘下来以后
const BARE={shen:{extra:null},qin:{extra(O,k){if(k.talk)WHO.qin.extra(O,{...k,m:{...k.m,eR:{p:[0,0,0],n:[0,0,-1]}}})},mono:0}};
// 头压在身子上的影子要知道头在哪儿
export const draw=(id,o={},v)=>{const W=o.bare?{...WHO[id],...BARE[id]}:WHO[id],T=o.T??1,R=make(id,o),body=!v.show||v.show.includes('body'),H=body?shoot(R,{...v,show:['head'],ss:1}).pn:null,O=ink(shoot(R,v),{tex:o.fit?texFit(id,o.fit):texOf(id,T),ring,cast:H,dither:1});return v.show&&!v.show.includes('head')?O:features(O,W,o)};
// 叠在脸前面的那一层
export const front=(id,o,v)=>{const R=make(id,o);return only(ink(shoot(R,v),{tex:o.fit?texFit(id,o.fit):texOf(id,o.T??1),dither:1}),'over')};
// 给 casual.mjs 用的零件
export const KIT={turn,trunk,collar,arms,cape,strap,furcol,furring,scarf,board,bow,tuft,cap,skull,ears,pix,DOT,V,seg,mod,h2,brassAt,abs,round,floor};

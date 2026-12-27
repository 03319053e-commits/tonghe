// 第七站的六个人：Q 版造型、衣着、姿势。人是搭出来的，角度和动作只是参数
import {Rig,shoot,ink,rad,cl,mix} from './chibi.mjs';
const {sin,cos,PI,abs,floor,round,sqrt,max,min,atan2,hypot,asin}=Math;
// 五阶色：[线, 暗, 中, 亮, 高光]
export const PAL={
  skin:['#7a3d2c','#d9946f','#f3c19b','#ffdfc0','#fff1de'],tan:['#5c2f22','#bd7d5c','#e0a87e','#f3c8a0','#fde0c2'],
  chest:['#2e1710','#5b331f','#8a532d','#b57a43','#e0ad70'],raven:['#120f1e','#25223a','#3c3a5c','#5b5b8a','#a3a7d8'],slate:['#16202b','#2c3e52','#476079','#6b8aa4','#aac6d6'],
  silver:['#3a3f4b','#757f8f','#a9b2be','#d3dade','#f8fbfa'],lilac:['#473f50','#8b8094','#beb4c2','#e2dbe2','#fcfaf8'],beard:['#32190e','#6e3b1f','#a0622f','#ca8d4c','#eabb78'],
  teal:['#0f282c','#1d4c54','#2f747a','#4d9c98','#86c9bc'],red:['#400f10','#81201c','#bd3b2a','#e2624a','#f79c7a'],
  navy:['#0e1424','#1e2a49','#334874','#5270a2','#8fa6cc'],khaki:['#33290f','#6c5c34','#9a8652','#c6b378','#e9dcae'],coat:['#454b55','#97a0a8','#c9cfcf','#ecece2','#ffffff'],
  wool:['#47110f','#8c2622','#c24234','#e46b54','#f8a58a'],olive:['#1f2316','#434a2e','#697247','#939b66','#c3c795'],fur:['#3a2c20','#7c664f','#b09a7a','#dccbaa','#f5ecd4'],
  green:['#0e2a1c','#1f5a3c','#2f8a5a','#58b681','#a4e0b4'],plum:['#231424','#44293f','#684562','#8f6a88','#bf9fb6'],
  jean:['#141926','#262f45','#3a4763','#566788','#7f92b0'],boot:['#24140d','#4a2c1c','#724829','#9b6a3e','#c7965e'],
  ink:['#0c0d10','#1c1f24','#30353c','#525a62','#8a949a'],white:['#4a4f56','#9fa7a6','#d3d6cc','#f1efe2','#ffffff'],
  brass:['#3d280c','#80571c','#bd8a34','#e2b556','#fbe3a0'],card:['#3f2a16','#8a6740','#b9925e','#d9b782','#f0d8ac'],
  wood:['#2c190d','#5c381e','#8c5a30','#b98248','#e2b47a'],felt:['#2a0e10','#541f20','#7d3632','#a45448','#c98572'],nose:['#8a3d2e','#c96f55','#ea9c7e','#fbbd9f','#ffdccb'],
  // 虹膜：[睫毛, 暗, 中, 亮, 高光]；嘴：[线, 口腔, 舌头, 腮红, 眉]
  eAmber:['#2a1410','#5a2c12','#96541c','#d99a3c','#ffffff'],eGreen:['#1a1020','#1c4a34','#2c8456','#74d08c','#ffffff'],eBlue:['#1a1c2a','#2a4468','#4676a4','#8cc0dc','#ffffff'],eViolet:['#3a2434','#4c3a62','#7c64a0','#b8a4d4','#ffffff'],eDark:['#2a1a16','#2c2a34','#50485a','#8a8090','#ffffff'],
  mouth:['#8c3b2e','#7a2420','#e8786a','#f49c8c','#4a2a1c']
};
// 皮肤整体偏亮，只有刘海底下和腮边有影
export const TH={skin:[-.55,.12,1.3],tan:[-.5,.16,1.3],nose:[-.2,.4,.9],white:[-.1,.3,.86],coat:[-.06,.34,1.05],red:[0,.42,.95],teal:[0,.45,1.02],
  chest:[-.02,.46,1.25],raven:[0,.5,1.3],slate:[-.02,.46,1.25],silver:[-.06,.32,1.25],lilac:[-.06,.32,1.25],beard:[0,.44,1.1],felt:[0,.34,.95],wood:[0,.34,.98],plum:[0,.36,.98],ink:[0,.4,.9]};
const V=(s,p)=>[s*p[0],p[1],p[2]];

// —— 头：圆脸大脑门 ——
export function skull(R,pn='skin',jaw=1){R.part('face',{k:3.4,c:'head',nm:.7,nc:[0,-1,0],sh:1,cr:9});
  R.ell([0,0,0],[15.8,15.2,15.2],pn).ell([0,-5.2,1.6],[14.9*jaw,10.2,13.4],pn).ell([0,-10,3.6],[8.6*jaw,5.2,9.2],pn)}
export function ears(R,pn='skin',x=15.6,y=-3.4,k=1){for(const s of[-1,1]){R.part('ear'+s,{c:'head',k:.6});R.ell([s*x,y,-.6],[2.6*k,3.9*k,2.1*k],pn,[0,0,-s*10])}}
const HC=[0,2.6,-2.2],HR=[18.2,17,17.2];
// 头发：按方位角（0 正前，90 朝右）和仰角摆发束。根埋在头发里，只有发梢翘出来，这样不会画出一圈圈的边
const on=(az,el,o=0)=>{const a=rad(az),e=rad(el);return[HC[0]+sin(a)*cos(e)*(HR[0]+o),HC[1]+sin(e)*(HR[1]+o),HC[2]+cos(a)*cos(e)*(HR[2]+o)]};
const tuft=(R,pn,az,e0,e1,o,r0,tw=0,{r1=.6,b=.42,n=5}={})=>R.lock(on(az,e0,-r0*.96),on(az+tw*.35,mix(e0,e1,.56),-r0*b),on(az+tw,e1,o),r0,r1,pn,n,1.1);
const cap=(R,c,cut=[[0,-8.4,14.5],[15,14.8,13.4]])=>{R.part('hair',{k:2.2,c:'head',nm:.5,nc:[0,1,-1],cr:2});R.ell(HC,HR,c);if(cut)R.ell(cut[0],cut[1],null,[0,0,0],'cut')};

export const HEAD={
 lu(R,o){const c='chest';skull(R);ears(R);cap(R,c);
  for(const [a,e,t,o1]of[[-52,-16,-8,1.4],[-31,-6,-7,2.4],[-10,-3,-5,2.8],[10,-1,4,2.6],[30,1,8,2.4],[50,-13,10,1.4]])tuft(R,c,a,66,e,o1,5.8,t,{b:.2});
  for(const s of[-1,1]){tuft(R,c,s*74,46,-44,1.2,5.4,s*-4,{b:.25});tuft(R,c,s*96,40,-36,2.6,5.6,s*6)}
  for(const [a,t,e]of[[122,-8,-40],[146,6,-46],[172,-6,-42],[198,6,-46],[222,-6,-41],[242,8,-46]])tuft(R,c,a,30,e,2.2,5.4,t);
  for(const [a,e,o1,t]of[[-76,6,3.8,-8],[-70,38,4.6,-14],[-126,26,4.8,-12],[78,8,3.8,8],[68,40,4.8,14],[130,24,5,10],[176,34,4.4,10],[-28,62,4,-22],[32,60,4.4,20]])tuft(R,c,a,78,e,o1,6.2,t,{b:.5});
  R.part('ahoge',{k:.6,c:'head',nm:.5,nc:[2,18,-1],cr:3});const w=o.hop||0;R.lock([1,16,-1],[-3.4,27.4-w,-1],[8.6,26.4-w*2.2,0],2.7,.6,c,5,1.2)},
 lin(R,o){const c='raven',w=o.sway||0;skull(R);cap(R,c,[[0,-8,14.5],[14.8,14.8,13.4]]);
  for(const [a,e,t]of[[-50,-8,-3],[-28,-2,-3],[-8,1,-2],[12,0,3],[32,-3,4],[52,-9,3]])tuft(R,c,a,66,e,2.2,5.8,t,{b:.16,r1:1.1});
  for(const s of[-1,1]){R.lock([s*13,9,7.4],[s*18.4,1,10.4],[s*15.2,-16.4,10],4.2,.8,c,5,1.1);tuft(R,c,s*92,40,-34,.8,5.2,s*-6,{b:.2})}
  for(const [a,t,e]of[[128,-6,-34],[156,6,-38],[204,-6,-38],[232,6,-34]])tuft(R,c,a,24,e,.6,4.8,t);
  // 马尾和红头绳
  R.part('tail',{k:1.6,c:'head',nm:.35,nc:[0,-2,-22],cr:2.2});R.chain([[0,14.6,-17],[w*.3,15.4,-22.6],[w*.8,9,-27.6],[w*1.3,-1,-28],[w*1.7,-11,-25.6],[w*2.1,-19.4,-21.4]],[3.2,5,6,5.8,4.4,.8],c);R.lock([w*.8,8,-28],[w*1.8+3,-4,-32],[w*2.4+2.6,-14,-29],4,.7,c,4,1.1);
  R.part('tie',{k:.6,c:'head'});R.ring([0,14.6,-18.4],3.6,1.9,'red',[0,0,0],0,360,10);
  phones(R,'brass')},
 shen(R,o){const c='slate';skull(R);ears(R,'skin',15.6,-3.8);cap(R,c);
  R.lock([5,14.6,6.4],[-8,14,16.4],[-16.2,-1.4,12.6],5.8,.7,c,6,1.1).lock([5,15,7.4],[-3,13.4,18.4],[-10.4,2.6,17.2],5.6,.7,c,5,1.1).lock([5,14.6,8.4],[1,12.4,18.8],[-4.4,5,18.4],5,.7,c,4,1.1).lock([6,14.6,6.4],[13,13,14.4],[15.6,.4,12.4],5.6,.7,c,5,1.1);
  for(const s of[-1,1]){tuft(R,c,s*80,44,-40,.8,5.4,s*-6,{b:.22});tuft(R,c,s*102,34,-46,1.6,5.4,s*-4)}
  for(const [a,t,e]of[[126,-6,-48],[150,5,-52],[176,-5,-50],[200,5,-53],[226,6,-48]])tuft(R,c,a,26,e,1.4,5.4,t);
  tuft(R,c,-150,80,38,3,6,-14,{b:.5});tuft(R,c,140,80,36,3,6,12,{b:.5});
  R.part('pencil',{c:'head',k:0});R.cone([-17.6,1.4,10.6],[-19,4.4,-7.4],1.2,1.2,'brass').cone([-17,.8,13.6],[-17.6,1.4,10.6],.3,1.2,'card').ball([-19.1,4.6,-8.8],1.4,'red')},
 qin(R,o){const c='silver';skull(R,'tan',1.04);ears(R,'tan',15.9,-3.4,1.15);
  // 往后梳的银发，鬓角剪短
  R.part('hair',{k:2.6,c:'head',nm:.5,nc:[0,1,-1],cr:2});R.ell([0,2,-2.6],[17,16.2,16.6],c).ell([0,-3.8,15.4],[14.8,14.2,14],null,[0,0,0],'cut');
  for(const a of[-52,-31,-10,11,32,53])R.lock(on(a,32,-2.6),on(a,54,.9),on(a*1.25,80,-3.4),2.5,3.4,c,5,1);
  for(const s of[-1,1])R.lock([s*14.6,5,5.6],[s*16.6,0,6],[s*15,-7.6,6.4],3.2,.9,c,4,1.1);
  for(const [a,t]of[[112,4],[136,-4],[160,4],[182,0],[204,-4],[228,4],[250,-4]])tuft(R,c,a,24,-34,-.6,4.4,t);
  R.part('stache',{k:.8,c:'head',cr:3});for(const s of[-1,1])R.lock([s*.7,-8,15.4],[s*4.4,-7.4,16.2],[s*7.4,-9.2,14.2],2.1,.8,c,4,1)},
 vera(R,o){const c='lilac';skull(R,'skin',1.03);ears(R,'skin',15.7,-3.6,.95);cap(R,c,[[0,-6.4,14.8],[14.8,14.6,13.6]]);
  for(const s of[-1,1]){R.lock([s*.6,14.6,8],[s*9,13,17.6],[s*15.8,-1.6,12.4],5.4,1.6,c,6,1).lock([s*.4,14,9],[s*5,11.6,19],[s*11.6,5,16],4.4,1,c,5,1);R.ball([s*16.6,-4.4,5.6],3.5,c).ball([s*15.8,-9.2,6.4],2.7,c);tuft(R,c,s*100,30,-30,.8,5,0,{b:.2})}
  for(const [a,t]of[[130,-4],[156,4],[180,0],[204,-4],[230,4]])tuft(R,c,a,20,-36,.4,4.6,t,{r1:1.4});
  R.part('bun',{k:1.2,c:'head',nm:.1,nc:[0,22,-7],cr:3});R.ell([0,21.6,-7.4],[10,8.8,9.4],c);
  R.part('needle',{c:'head',k:0});for(const s of[-1,1])R.cone([s*13.6,30,-5.4],[-s*12.6,15.4,-9],.95,.95,'wood').ball([s*14.2,30.6,-5.2],1.9,s>0?'red':'teal')},
 eino(R,o){skull(R,'tan',1.04);R.part('hair',{k:1.4,c:'head',nm:.4,nc:[0,0,-1]});R.ell([0,-1.6,-3],[17,13.4,15.4],'beard').box([0,0,14],[20,30,13],0,null,[0,0,0],'cut');for(const [a,t]of[[126,-4],[150,4],[174,-4],[198,4],[222,-4]])tuft(R,'beard',a,0,-52,-.4,4.4,t);
  R.part('beard',{k:1.8,c:'head',nm:.35,nc:[0,-8,4],cr:2.2});const b='beard';R.ell([0,-10.6,6],[14.8,8.6,10.6],b).ell([0,-2.4,17],[11,4.6,9],null,[0,0,0],'cut');
  for(const [x,y,z]of[[-12.6,-15.6,9],[-8,-20,13],[-2.6,-22.4,14.4],[3,-22.2,14.4],[8.4,-19.8,13],[12.8,-15.4,9]])R.lock([x*.8,-8,z*.7],[x*1.12,-14,z+3],[x,y,z-.4],4.8,.8,b,4,1.1);
  for(const s of[-1,1])R.lock([s*14.4,0,5],[s*15.6,-6,8],[s*12.8,-13,10],3.2,3,b,3);
  R.part('stache',{k:1,c:'head',cr:3});for(const s of[-1,1])R.lock([s*.8,-7.6,15.8],[s*6,-7,17],[s*10.4,-11,13.6],2.9,1.1,b,4,1);
  R.part('nose',{c:'head'});R.ell([0,-5.2,16],[3,2.7,2.6],'nose');
  // 护耳皮帽
  R.part('hat',{k:1.4,c:'head',nm:.3,nc:[0,4,0],cr:3});R.ell([0,9.4,-1.6],[17,12.6,16.4],'boot');
  R.part('fur',{k:2,c:'head',nm:.2,nc:[0,6,0],cr:3});R.ring([0,6.4,-1],16.2,4.4,'fur',[84,0,0],0,360,22,.98);R.ell([0,9.8,13.4],[12.4,6.4,3.8],'fur',[-10,0,0]);
  for(const s of[-1,1]){R.part('flap'+s,{k:1.4,c:'head',cr:3});R.ell([s*17.2,-4.6,-.6],[3.8,9.6,7],'fur',[0,0,s*6]).ell([s*16.6,-12.6,1],[2.8,3.8,4],'fur',[0,0,s*4])}}
};
function phones(R,p){R.part('band',{c:'head',k:0});R.ring([0,1.4,-1],20,1.6,'ink',[0,0,0],4,176,16,.99);R.part('cups',{c:'head',k:.8});for(const s of[-1,1]){R.ell([s*18.4,-3,-.4],[3,6.6,6.2],'ink');R.ell([s*20.8,-3,-.4],[1.9,4.4,4.2],p)}}

// —— 身子 ——
// 胳膊：肩、肘、手三点（以身子为准，x 向外为正）
export const ARM={
  down:[[12.8,8,.6],[14.2,.6,2.4]],work:[[15.4,8.4,4],[9,10.6,14.6]],up:[[18.4,13,5],[22.4,23.6,8.4]],lap:[[14.4,7.6,2.6],[6.8,10,10.6]],
  mug:[[13.4,7.4,4.4],[3.6,10,12.6]],sip:[[14.6,10.4,6],[3.8,19.4,16.6]],knitA:[[14,7.6,4],[5.4,9.6,12.8]],knitB:[[14.2,8.4,4],[6.4,12,12]],ears:[[18.4,17,4.6],[19.6,29,4.4]],
  hold:[[13.4,6.6,4.6],[6,8,13]],draw:[[13.6,8,5],[2.6,10.4,14.6]],point:[[16.4,13,5],[19.6,23,8]],box:[[13.4,7,5],[11.4,6.8,14.4]]};
function arms(R,o,{paint,hand='skin',r=4.8}){for(const s of[-1,1]){const k=(s<0?o.la:o.ra)||'down',P=ARM[k],E=V(s,P[0]),H=V(s,P[1]),S=[s*9.6,16,0];
  // 走路时胳膊前后摆
  if(k==='down'&&o.walk!=null){const w=-sin(o.walk/8*2*PI+(s>0?PI:0)),a=rad(w*38),b=rad(w*38+max(0,w)*26+10),tw=(p,q,t)=>[p[0],q[1]+(p[1]-q[1])*cos(t),q[2]-(p[1]-q[1])*sin(t)],hx=H[0];E.splice(0,3,...tw([E[0],E[1],0],S,a));H.splice(0,3,...tw([hx,E[1]-7.6,0],E,b))}
  const d=[H[0]-E[0],H[1]-E[1],H[2]-E[2]],l=hypot(...d)||1,W=E.map((v,i)=>v+d[i]*max(0,(l-3.4)/l));
  R.part('arm'+s,{k:1,cr:3,c:k==='ears'?'over':'body'});R.cone(S,E,r,r-.2,paint).cone(E,W,r-.2,r-.5,paint);R.part('hand'+s,{k:.8,c:k==='ears'||k==='sip'||k==='point'?'over':'body'});R.ell(H,[3.9,3.9,3.8],hand)}}
function legs(R,o,{pants,shoe,r=5}){const ph=o.walk==null?0:o.walk/8*2*PI,st=o.walk==null?0:1;
  for(const s of[-1,1]){const p=ph+(s>0?PI:0),a=st*sin(p)*30,kn=st*max(0,cos(p))*44;R.push([s*4.7,0,0],[-a,0,0]);R.part('leg'+s,{k:.8,nm:.2,nc:[0,-8,0]});R.cone([0,0,0],[0,-8,0],r,r-.4,pants);R.push([0,-8,0],[kn,0,0]);R.cone([0,0,0],[0,-6.4,0],r-.4,r-.6,pants);R.part('boot'+s,{k:1.4});R.ell([0,-10,2],[r+.2,4,7.4],shoe).cone([0,-6.2,0],[0,-9,0],r,r,shoe);R.pop().pop()}}
// 坐着：大腿朝前，小腿悬着，脚够不到地
function lap(R,o,{pants,shoe,skirt}){const w=o.kick||0;
  if(skirt){R.part('skirt',{k:2.6,cr:3});R.ell([0,3.4,6],[12.8,6.2,11.6],skirt).ell([0,-2.4,15.6],[11.8,8.6,5.4],skirt)}
  for(const s of[-1,1]){R.part('leg'+s,{k:.8});if(!skirt)R.cone([s*5,3.4,1],[s*5.8,3.6,13],5.2,4.9,pants);R.push([s*5.8,3.4,13],[s*w,0,0]);skirt?R.cone([0,-7,0],[0,-9,.4],3.6,3.6,'skin'):R.cone([0,0,0],[0,-9,.4],4.7,4.4,pants);R.part('boot'+s,{k:1.4});R.ell([0,-12.4,2.6],[5,3.8,6.8],shoe).cone([0,-9,.4],[0,-11.4,.4],4.8,4.8,shoe);R.pop()}}
// 转椅
function chair(R,{seat,back=seat,metal='ink'}){R.part('base',{k:.4,cr:3});for(let i=0;i<5;i++){const a=rad(i*72+18);R.cone([0,5,0],[cos(a)*12.6,3,sin(a)*12.6],1.9,1.4,metal).ball([cos(a)*13,1.7,sin(a)*13],1.9,metal)}R.part('post',{k:0});R.cone([0,4,0],[0,29,0],1.8,1.8,'silver').cone([0,4,0],[0,15,0],2.7,2.7,metal);
  R.part('seat',{k:1});R.box([0,31,.6],[12.8,2.9,11.6],2.4,seat);R.part('stem',{k:0});R.cone([0,30,-11],[0,41,-14.4],1.6,1.6,metal);R.part('chair',{k:1.2,cr:3});R.box([0,46.4,-13.6],[13.2,9.4,2.5],2.4,back,[-6,0,0])}
export const BODY={
 lu(R,o){R.part('torso',{k:3,sh:2,nm:.3,nc:[0,9,-4]});R.ell([0,4.5,0],[12,8.8,9.8],'teal').ell([0,12,0],[11,9,8.8],'teal').ell([0,17,0],[9,5,7],'teal');R.part('hem',{k:1,ol:1});R.ring([0,-1.4,0],10.4,1.7,'teal',[90,0,0],0,360,16,.82);
  arms(R,o,{paint:'teal'});R.part('scarf',{k:1.6,cr:2,nm:.2,nc:[0,20,0]});R.ell([0,20.6,.4],[11.6,4.8,10.4],'red');const sw=o.wind||0;R.chain([[5,18,9.4],[7,12,11+sw*.3],[6.8+sw*.4,4,11+sw]],[3.4,3.8,4.2],'red')},
 qin(R,o){R.part('torso',{k:3,sh:2,nm:.3,nc:[0,9,-4]});R.ell([0,4.4,0],[13,7.6,10.6],'navy').ell([0,11.6,0],[11.8,9,9.4],'navy').ell([0,17,0],[9.4,4.8,7.2],'navy');R.part('collar',{k:1});R.ring([0,19.4,.4],7.6,2,'white',[84,0,0],0,360,14,.9);
  arms(R,o,{paint:'navy',hand:'tan',r:5});for(const s of[-1,1]){R.part('board'+s,{k:.4});R.box([s*10.4,20.4,-.2],[4,.9,3.2],.8,'brass',[0,0,-s*20])}},
 lin(R,o){R.part('torso',{k:3,sh:2,nm:.3,nc:[0,9,-4]});R.ell([0,4.4,0],[11.6,7.6,9.6],'khaki').ell([0,11.6,0],[10.4,8.8,8.6],'khaki').ell([0,17,0],[8.6,4.8,6.8],'khaki');R.part('collar',{k:1.2,cr:3});R.ring([0,20,.2],7.4,3,'khaki',[88,0,0],0,360,14,.92);arms(R,o,{paint:'khaki'})},
 shen(R,o){R.part('torso',{k:3,sh:2,nm:.3,nc:[0,9,-4]});R.ell([0,4.4,0],[12.4,7.6,10.2],'coat').ell([0,11.6,0],[10.8,9,8.8],'coat').ell([0,17,0],[9,4.8,7],'coat');R.part('collar',{k:1});R.ring([0,19.4,.4],7.4,1.9,'white',[84,0,0],0,360,14,.9);
  R.part('flapsL',{k:1.4,cr:3});for(const s of[-1,1])R.box([s*7.4,3.6,7],[5.4,4.6,8.4],3,'coat',[8,0,0]);arms(R,o,{paint:'coat'})},
 vera(R,o){R.part('torso',{k:3,sh:2,nm:.3,nc:[0,9,-4]});R.ell([0,4.4,0],[12.6,7.6,10.4],'wool').ell([0,11.6,.4],[11.6,9,9.6],'wool').ell([0,17,0],[9.2,4.8,7.2],'wool');R.part('collar',{k:1.2});R.ring([0,19.8,.4],7.4,2.4,'white',[86,0,0],0,360,14,.92);arms(R,o,{paint:'wool',r:5})},
 eino(R,o){R.part('torso',{k:3,sh:2,nm:.3,nc:[0,8,-4]});R.ell([0,4,0],[14.6,9.6,12],'olive').ell([0,12,0],[13.6,9.6,11],'olive').ell([0,18,0],[10.6,5,8],'olive');R.part('trim',{k:1.6,cr:3});R.ring([0,-3.6,0],12,2.6,'fur',[90,0,0],0,360,18,.84);R.part('belt',{k:.6});R.ring([0,3.4,0],13,1.7,'boot',[90,0,0],0,360,18,.86);R.part('pouch',{k:.6});R.box([-9.6,.6,8.6],[3.6,3.8,2.4],1.2,'boot',[0,-36,0]);
  arms(R,o,{paint:'olive',hand:'boot',r:5.6})}
};
const COST={
 lu:{pants:'jean',shoe:'boot'},eino:{pants:'jean',shoe:'ink',r:5.8},qin:{sit:1,pants:'navy',shoe:'ink',chair:{seat:'wood'}},lin:{sit:1,pants:'jean',shoe:'red',chair:{seat:'felt'}},
 shen:{sit:1,pants:'ink',shoe:'boot',chair:{seat:'slate'}},vera:{sit:1,pants:'plum',shoe:'teal',skirt:'plum',chair:{seat:'plum',back:'fur'}}};
export const HIP=22,SIT=34,NECK=37.2;
// 整个人。yaw 身子的朝向，head 头再转多少，bob 上下，lean 前倾
export function make(id,o={}){const C=COST[id],R=new Rig({yaw:o.yaw||0,k:o.k||1}),B=C.sit?SIT:HIP,HS=o.hs||1.09;
  if(C.sit&&!o.solo)chair(R,C.chair);R.push([0,B+(o.bob||0),0],[0,0,0]);if(!o.solo){C.sit?lap(R,o,C):legs(R,o,C)}
  R.push([0,o.br||0,0],[o.lean||0,0,0]);BODY[id](R,o);for(const p of[].concat(o.prop||[]))PROP[p](R,o);
  R.push([0,(C.sit?NECK-1.4:NECK)+(o.hop||0)*.2,.6],[o.nod||0,o.head||0,o.tilt||0]);const M0=R.M,k0=R.k;R.M=R.M.map((v,i)=>i%4===3?v:v*HS);R.k*=HS;HEAD[id](R,o);
  R.mark('hd',[0,0,0]).mark('eL',[-6.9,-3.4,11.6],[-.42,0,1]).mark('eR',[6.9,-3.4,11.6],[.42,0,1]).mark('mo',[0,-10,12],[0,0,1]).mark('bL',[-9.8,-9,9.6],[-.75,0,1]).mark('bR',[9.8,-9,9.6],[.75,0,1]).mark('wL',[-6.9,2.6,12.4],[-.4,0,1]).mark('wR',[6.9,2.6,12.4],[.4,0,1]);
  R.M=M0;R.k=k0;R.pop().pop().pop();return R}
// 手里的东西。c:'over' 的画在脸前面
const mug=(R,x,y,z,rx,c)=>{R.push([x,y,z],[rx,0,0]);R.part('mug',{k:0,c});R.cyl([0,0,0],4,3.7,.6,'white');R.part('ear2',{k:0,c});R.ring([4.4,-.2,0],2.1,.8,'white',[0,0,0],-90,90,6);R.part('tea',{k:0,c,ol:0});R.cyl([0,3.5,0],3.1,.5,.1,'boot');R.pop()};
export const PROP={
  mug:R=>mug(R,0,11.4,15.4,0,'body'),sip:R=>mug(R,0,20.6,18.6,-32,'over'),
  // 夹板和笔
  clip(R,o){R.push([-1.6,10.4,15.6],[-52,0,-6]);R.part('board',{k:0});R.box([0,0,0],[6.6,8.4,.8],.5,'wood');R.part('sheet',{k:0,ol:1});R.box([0,-.8,.9],[5.4,7,.4],.2,'white');R.part('clamp',{k:0});R.box([0,7.4,1.2],[2.6,1.1,.8],.4,'silver');R.pop();R.part('pen',{k:0});const w=o.write||0;R.cone([3.4+w,12.6,17.6],[7.4+w,19,14.6],.9,.9,'brass')},
  // 纸箱：抱在胸前，挡住下巴
  box(R){R.part('box',{k:0,c:'over'});R.box([0,12.4,17.4],[11,8.4,7.4],.8,'card');R.part('tape',{k:0,c:'over',ol:0});R.box([0,12.4,17.4],[1.8,8.7,7.7],.3,'white');for(const s of[-1,1]){R.part('grip'+s,{k:.6,c:'over'});R.ell([s*11.4,8,17],[3,3.6,4],'skin')}},
  // 毛线活
  knit(R,o){const w=o.stitch?1.5:0;R.part('piece',{k:.8});R.box([0,9.4,18.6],[5.4,2.6,1.4],1.2,'teal').box([.6,2.6,21.6],[5.2,6.4,1.2],1,'teal',[14,0,0]);
    R.part('nd',{k:0});R.cone([-1.4,9.6,20.4],[-12-w*.6,17.4-w,16.4],.85,.85,'wood').ball([-12.6-w*.6,17.9-w,16.2],1.7,'red');R.cone([1.4,9.8,21],[12+w*.6,16-w*-1,16.4],.85,.85,'wood').ball([12.6+w*.6,16.5+w,16.2],1.7,'red')},
  // 天气图
  chart(R,o){R.push([-1,10.6,16],[-46,0,0]);R.part('chart',{k:0});R.box([0,0,0],[10.4,8,.5],.3,'white');R.pop();const w=o.write||0;R.part('pen',{k:0});R.cone([2.4+w,12.8,18],[6.6+w,19.4,15],.9,.9,'brass').ball([6.8+w,19.7,14.8],1.2,'red')},
  // 怀表
  watch(R){R.part('watch',{k:.3});R.ell([0,12.6,16.4],[4.4,4.6,1.5],'brass',[-24,0,0]).ball([0,17.4,14.8],1.4,'brass');R.part('dial',{k:0,ol:0});R.ell([0,12.8,17.4],[3.2,3.4,1],'white',[-24,0,0])},
  wrench(R){R.part('wrench',{k:.5});R.cone([14.6,2,4],[15.2,-9,6],1.7,1.7,'silver').cone([15.2,-9,6],[13.2,-13,6.6],1.9,1.7,'silver').cone([15.2,-9,6],[17.6,-12.6,6.6],1.9,1.7,'silver')}
};

// —— 花纹 ——
const ringAt=(x,y,z,t,a0=-104,a1=8)=>{if(t<2)return null;const a=atan2(x-HC[0],z-HC[2])*180/PI,e=asin(cl((y-HC[1])/hypot(x-HC[0],y-HC[1],z-HC[2]),-1,1))*180/PI,zz=abs(((a+360)/17%1)-.5)*9;return e>33+zz&&e<44+zz*.5&&a>a0&&a<a1?{t:4}:null};
const mod=(a,n)=>((a%n)+n)%n;
export const TEX={
  _(g,p,x,y,z,t){if(g==='chart'&&p==='white'&&z>0){const d=hypot(x-4,y+1.4);if(abs(mod(d,4.2)-2)<.55&&abs(y)<6.8&&abs(x)<9)return{pn:d<4?'red':'navy',t:2}}if(g==='sheet'&&mod(y,2.2)<.9&&abs(x)<3.8)return{t:1};if(g==='dial'&&(abs(x)<.5&&y>12.6||abs(y-12.8)<.5&&x>0&&x<2.4))return{pn:'ink',t:0};if(g==='mug'&&y>2.7)return{pn:'navy',t:2};if(g==='piece'){const r=mod(round(y),6);if(r<2)return{pn:'white',t};if(mod(round(x)+round(y),2)<1&&r>3)return{t:max(1,t-1)}}return null},
  lu(g,p,x,y,z,t){if(p==='chest'&&g==='hair')return ringAt(x,y,z,t);
    if(p==='teal'&&g==='torso'){if(z>0&&abs(x)<.55)return{t:0};if(mod(y-1.7,5)<1)return{t:max(1,t-1)}}
    if(p==='teal'&&g.startsWith('arm')&&mod(y-1.7,5)<1)return{t:max(1,t-1)};
    if(p==='red'&&y<6.2&&mod(x,2)<1)return{t:1};return null},
  lin(g,p,x,y,z,t){if(p==='raven'&&g==='hair')return ringAt(x,y,z,t);if(p==='khaki'){if(g==='collar'&&mod(atan2(x,z)*8,2)<.9)return{t:max(1,t-1)};if(g==='torso'&&y<.6&&mod(x,2)<1)return{t:max(1,t-1)}}return null},
  shen(g,p,x,y,z,t){if(p==='slate'&&g==='hair')return ringAt(x,y,z,t);if(p==='coat'&&g==='torso'&&z>2){const w=(y-7.4)*.44;if(y>7.4&&abs(x)<w)return abs(x)<1.7?{pn:'green',t:t>1?t:2}:{pn:'white',t:min(4,t+1)};if(y>7.4&&abs(x)<w+1.1)return{t:0};if(abs(x)<.55)return{t:0};if(x>4.4&&x<9&&y>10&&y<11)return{t:1}}return null},
  qin(g,p,x,y,z,t){if(p==='silver'&&g==='hair'){const r=ringAt(x,y,z,t,-70,-4);if(r)return r;if(y>9.6&&mod(x*1.1+y*.12,4.4)<1)return{t:max(1,t-1)}}if(p==='navy'&&g==='torso'&&z>2){const w=(y-9)*.5;if(y>9&&abs(x)<w)return abs(x)<1.6?{pn:'felt',t:min(3,t)}:{pn:'white',t:min(4,t+1)};if(y>9&&abs(x)<w+1.1)return{t:0};for(const by of[1.8,6])for(const bx of[-3.8,3.8])if(hypot(x-bx,y-by)<1.15)return{pn:'brass',t:x<bx?4:3};if(abs(x-1)<.5&&y<9)return{t:0}}
    if(p==='brass'&&g.startsWith('board')&&mod(x,3)<1)return{pn:'navy',t:2};return null},
  vera(g,p,x,y,z,t){if(p==='wool'){const q=mod(round(x),6),r=round(y);if(r===13||r===5)return mod(round(x),2)?{pn:'white',t}:null;if(r===9&&(q===0||q===2||q===4))return{pn:'white',t};if((r===10||r===8)&&(q===1||q===3))return{pn:'white',t};if((r===11||r===7)&&q===2)return{pn:'white',t}}
    if(g==='bun'){const a=atan2(y-21.6,x)*180/PI,d=hypot(x,y-21.6);if(mod(d*3.2+a/40,9)<2.2)return{t:max(1,t-1)}}
    if(p==='fur'&&g==='chair'){const c=(floor((x+20)/5)+floor(y/5))%3,q=['fur','wool','teal'][c],u=mod(x,5),v=mod(y,5);return{pn:q,t:u<1||v<1?1:u>2&&u<4&&v>2&&v<4?4:t}}return null},
  eino(g,p,x,y,z,t){if(p==='olive'&&g==='torso'&&z>2&&abs(x)<.55)return{t:0};if(p==='boot'&&g==='belt'&&z>4&&abs(x)<1.8)return{pn:'brass',t:t+1};return null}
};

// —— 脸：一格一格点上去 ——
export const EYES={
 round:{f:['.kkkkk.','kkkkkkk','kWWdddk','kWWdddk','.ddddm.','.dmmmm.','.mmmll.','..lll..'],q:['.kkkk','kkkkk','kWWdk','kWWdk','.dddm','.dmmm','.mml.','..l..'],s:['.kkk','kkkk','.WWk','.WWd','.ddd','.dmm','.mml','..l.']},
 lash:{f:['.kkkkk.','kkkkkkk','kWWdddk','kWWdddk','kWdddmk','kddmmmk','.mmmll.','..lll..'],q:['.kkkk','kkkkk','kWWdk','kWWdk','kWddk','.dmmk','.mml.','..l..'],s:['.kkk','kkkk','.WWk','.WWd','.Wdd','.dmm','.mml','..l.']},
 half:{f:['.......','kkkkkkk','kkkkkkk','kWWdddk','.Wdddm.','.dmmml.','..mll..','.......'],q:['.....','kkkkk','kkkkk','kWWdk','.Wddm','.dmml','..ml.','.....'],s:['....','kkkk','kkkk','.WWd','.Wdd','.dmm','.mml','....']},
 soft:{f:['.......','.kkkkk.','kkkkkkk','.WWddd.','.Wdddm.','.dmmml.','..mll..'],q:['.....','.kkkk','kkkkk','.WWdd','.dddm','.mmml','..ml.'],s:['....','.kkk','kkkk','.WWd','.ddm','.mml','..l.']},
 dot:{f:['.kkk.','kWddk','.ddd.','.ddd.','.mmm.'],q:['.kkk','kWdk','.dd.','.dd.','.mm.'],s:['.kk','kWd','.dd','.dd','.mm']},
 // 闭眼、笑眼
 shut:{f:['.......','.......','.......','.......','k.....k','.kkkkk.','.......','.......'],q:['.....','.....','.....','.....','k...k','.kkk.','.....','.....'],s:['....','....','....','....','k..k','.kk.','....','....']},
 joy:{f:['.......','.......','.......','..kkk..','.k...k.','k.....k','.......','.......'],q:['.....','.....','.....','.kkk.','k...k','k...k','.....','.....'],s:['....','....','....','.kk.','k..k','k..k','....','....']},
 tiny:{f:['kk','Wd','dm'],q:['kk','Wd','dm'],s:['k','d','m']},tinyshut:{f:['...','...','kkk'],q:['..','..','kk'],s:['.','.','k']},tinyjoy:{f:['.k.','k.k','...'],q:['kk','..','..'],s:['k','.','.']},
 dotshut:{f:['.....','.....','k...k','.kkk.','.....'],q:['....','....','k..k','.kk.','....'],s:['...','...','k.k','.k.','...']},
 dotjoy:{f:['.....','.kkk.','k...k','.....','.....'],q:['....','.kk.','k..k','....','....'],s:['...','.k.','k.k','...','...']}};
const put=(O,x,y,p,t,only)=>{x=round(x);y=round(y);if(x<0||y<0||x>=O.w||y>=O.h)return;const i=y*O.w+x;if(only&&!only(i))return;O.pn[i]=p;O.tone[i]=t};
export function features(O,F,{blink=0,talk=0,joy=0}={}){const m=O.rig.marks,G=O.rig.G,px=p=>[p[0]+O.ox,O.oy-p[1]],face=i=>O.pn[i]&&O.g[i]>=0&&G[O.g[i]].name==='face'&&O.ln[i]!==2;
  const sm=O.rig.k<.75,KEY={k:0,d:1,m:2,l:3,W:4},E=EYES[F.eye||'round'],pick=n=>n>.72?'f':n>.42?'q':'s';
  const map=(rows,cx,cy,p)=>{const w=rows[0].length,x0=round(cx-w/2),y0=round(cy-rows.length/2);rows.forEach((r,j)=>{for(let i=0;i<w;i++)if(r[i]!=='.')put(O,x0+i,y0+j,p,KEY[r[i]],face)})};
  for(const k of['bL','bR']){const q=m[k];if(q.n[2]<.25)continue;const [x,y]=px(q.p),w=sm?2:q.n[2]>.7?4:3;for(let i=0;i<w;i++){put(O,x-w/2+i,y,'mouth',3,face);if(i%2&&!sm)put(O,x-w/2+i,y+1,'mouth',3,face)}}
  for(const k of['eL','eR']){const q=m[k],n=q.n[2];if(n<.12)continue;const [x,y]=px(q.p),D=sm?'tiny':F.eye==='dot'?'dot':'';map((joy?EYES[D+'joy']:blink?EYES[D+'shut']:sm?EYES.tiny:E)[pick(n)],x,y,F.iris)}
  if(!F.nomouth){const q=m.mo;if(q.n[2]>.25){const [x,y]=px(q.p),fr=q.n[2]>.8,M=joy&&!talk?['kkkk','.oo.']:talk===2?['kkkk','oooo','.tt.']:talk===1?['.kk.','.oo.']:fr?['k..k','.kk.']:['..k','kk.'],mk={k:0,o:1,t:2};M.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')put(O,x-r.length/2+i,y+j+(F.my||0),'mouth',mk[c],face)}))}}
  F.extra?.(O,{px,put,face,m,blink,talk,pick,sm});return O}
const lens=(O,{px,put,m},shape,p,t,dy=0)=>{for(const k of['eL','eR']){const q=m[k],n=q.n[2];if(n<.12)continue;const [x,y]=px(q.p);shape(O,x,y+dy,n,(X,Y,q1=p,t1=t)=>put(O,X,Y,q1,t1,i=>O.pn[i]))}};
export const WHO={
 lu:{skin:'skin',iris:'eAmber',eye:'round',extra(O,h){lens(O,h,(O,x,y,n,dot)=>{const w=n>.72?10:n>.42?8:6,H=9,x0=round(x-w/2),y0=round(y-H/2);for(let i=0;i<w;i++){dot(x0+i,y0);dot(x0+i,y0+H)}for(let j=1;j<H;j++){dot(x0,y0+j);dot(x0+w-1,y0+j)}},'ink',1)}},
 lin:{skin:'skin',iris:'eGreen',eye:'lash'},
 shen:{skin:'skin',iris:'eBlue',eye:'half',extra(O,h){lens(O,h,(O,x,y,n,dot)=>{const w=n>.72?10:n>.42?8:6,H=9,x0=round(x-w/2),y0=round(y-H/2)+1;for(let i=2;i<w-2;i++){dot(x0+i,y0);dot(x0+i,y0+H)}for(let j=2;j<H-1;j++){dot(x0,y0+j);dot(x0+w-1,y0+j)}for(const [i,j]of[[1,1],[w-2,1],[1,H-1],[w-2,H-1]])dot(x0+i,y0+j)},'slate',1)}},
 qin:{skin:'tan',iris:'eDark',eye:'dot',nomouth:1,extra(O,{px,put,m,talk,face}){for(const [k,s]of[['wL',-1],['wR',1]]){const q=m[k];if(q.n[2]<.15)continue;const [x,y]=px(q.p),w=q.n[2]>.72?7:5;for(let i=0;i<w;i++){const o=s<0?i:w-1-i,d=o<2?1:0;put(O,x-w/2+i,y+d,'silver',3);put(O,x-w/2+i,y+1+d,'silver',2);put(O,x-w/2+i,y+2+d,'tan',1,face)}}
   if(talk){const q=m.mo;if(q.n[2]>.25){const [x,y]=px(q.p);for(let i=0;i<4;i++){put(O,x-2+i,y+2,'mouth',1,face);if(talk===2)put(O,x-2+i,y+3,'mouth',i%3?2:1,face)}}}}},
 vera:{skin:'skin',iris:'eViolet',eye:'soft',extra(O,h){lens(O,h,(O,x,y,n,dot)=>{const w=n>.72?8:n>.42?7:5,x0=round(x-w/2),y0=round(y)+3;for(let i=0;i<w;i++)dot(x0+i,y0,'brass',2);dot(x0,y0+1,'brass',2);dot(x0+w-1,y0+1,'brass',2);dot(x0+1,y0+2,'brass',2);dot(x0+w-2,y0+2,'brass',2);for(let i=2;i<w-2;i++)dot(x0+i,y0+3,'brass',2)},'brass',2)}},
 eino:{skin:'tan',iris:'eBlue',eye:'dot',nomouth:1,extra(O,{px,put,m,talk,sm}){const q0=m.mo;if(talk&&q0.n[2]>.25){const [x,y]=px(q0.p),n=sm?3:4;for(let i=0;i<n;i++){put(O,x-n/2+i,y+(sm?2:3),'mouth',1);if(talk===2)put(O,x-n/2+i,y+(sm?3:4),'mouth',i%(n-1)?2:1)}}
  if(sm){for(const k of['eL','eR']){const q=m[k];if(q.n[2]<.15)continue;const [x,y]=px(q.p),w=q.n[2]>.72?4:3;for(let i=0;i<w;i++)put(O,x-w/2+i,y-3,'beard',1,i=>O.pn[i]!=='fur')}return}for(const [k,s]of[['wL',-1],['wR',1]]){const q=m[k];if(q.n[2]<.15)continue;const [x,y]=px(q.p),w=q.n[2]>.72?7:5;for(let i=0;i<w;i++){const o=s<0?i:w-1-i;put(O,x-w/2+i,y+1+(o<2?1:0),'beard',1);put(O,x-w/2+i,y+2+(o<2?1:0),'beard',0)}}}}
};
const texOf=id=>(...a)=>TEX._(...a)||TEX[id]?.(...a)||null;
export const draw=(id,o={},v)=>{const W=WHO[id],O=ink(shoot(make(id,o),v),{th:TH,tex:texOf(id)});return v.show&&!v.show.includes('head')?O:features(O,W,o)};

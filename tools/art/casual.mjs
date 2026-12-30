// 下了班以后：家常衣服 h、睡衣 p、浴袍 r，还有过日子要用的东西和姿势。造型的零件都借 folk.mjs 的
import {FITS,PROP,HEAD,WHO,BODY,TEX,KIT,PAL} from './folk.mjs';
const {trunk,collar,arms,cape,strap,furcol,scarf,board,bow,pix,DOT,mod,h2,brassAt,abs,round,floor}=KIT,max=Math.max,hypot=Math.hypot;
// 睡衣、浴袍要用的几个浅颜色
Object.assign(PAL,{mint:['#1a2723','#3f5a50','#66857a','#8fae9f','#c4d9c6'],dusk:['#241c27','#54465a','#7c6a80','#a190a2','#d3c6cd'],tea:['#231d12','#5b4c31','#877452','#b09b73','#dccba1'],sky2:['#141d26','#34495a','#557083','#7f9aab','#bccfd6']});
const skirtRobe=(R,p,{lo=-21,w=13.2}={})=>{R.part('gown',{k:2.6,cr:3,sd:[2,2]});R.ell([0,1,0],[12.4,8,10.4],p).ell([0,(lo+4)/2,0],[w,(4-lo)/2+2,11.2],p).box([0,lo-12,0],[30,12,30],0,null,[0,0,0],'cut')};
// 浴袍：青果领，系带，下摆到小腿
const robe=(R,o,{p,hand='skin',r=5,w=1.04})=>{trunk(R,p,{w,hip:1.04});if(!o.seat)skirtRobe(R,p,{lo:-13.6});R.part('furc',{k:1,cr:3});R.ring([0,18.6,-.4],9,2.8,p,[86,0,0],0,360,18,.92);for(const s of[-1,1])R.lock([s*6.4,17.6,7.6],[s*5,11.4,10.6],[s*.6,6,11],2.8,2,p,5,1);arms(R,o,{paint:p,cuff:p,hand,r});R.part('sash',{k:0,cr:9});R.ring([0,6.2,0],11.2,1.5,'white',[90,0,0],0,360,22,.86);R.part('knot',{k:.6});R.ball([1.4,6,10.4],1.9,'white').lock([1.4,5.6,10.6],[2.6,1,11.6],[3,-3.6,11.2],1.2,1.1,'white',4,1)};
const pj=(R,o,{p,hand='skin',r=4.6,w=1,c=p})=>{trunk(R,p,{w});collar(R,c,{r:8,q:2.1,y:18.8});arms(R,o,{paint:p,cuff:c,hand,r})};
FITS.h={
 body:{
  lu(R,o){trunk(R,'white');arms(R,o,{paint:'white',fore:'white',cuff:'white',r:4.4});collar(R,'white',{r:7.6,q:1.7,y:18.8});R.part('hem',{k:1,ol:1});R.ring([0,-1.4,0],10.6,1.4,'char',[90,0,0],0,360,16,.82)},
  lin(R,o){trunk(R,'ivory',{w:1.04,hip:1.06});arms(R,{...o,puff:1},{paint:'ivory',cuff:'ivory',r:4.7});collar(R,'ivory',{r:7.4,q:3.1,y:19.8});R.part('hem',{k:1,ol:1});R.ring([0,-2,0],11.6,1.9,'ivory',[90,0,0],0,360,18,.84)},
  shen(R,o){trunk(R,'steel',{w:.95});arms(R,o,{paint:'steel',cuff:'white',r:4.2});collar(R,'white',{r:7,q:1.9,y:19.2})},
  qin(R,o){trunk(R,'wine',{w:1.02});arms(R,o,{paint:'wine',cuff:'crimson',hand:'tan',r:4.7});R.part('furc',{k:1,cr:3});R.ring([0,18.6,-.4],8.8,2.4,'crimson',[86,0,0],0,360,18,.92);for(const s of[-1,1])R.lock([s*6.6,17.4,7.4],[s*5.4,11,10.8],[s*.8,5.4,11.2],2.5,1.7,'crimson',5,1);if(!o.seat)skirtRobe(R,'wine',{lo:-8,w:12.6});strap(R,'brass',5.6,11,.9)},
  vera(R,o){trunk(R,'wine',{w:.98});arms(R,{...o,puff:1},{paint:'wine',cuff:'white',r:4.3});R.part('shawl',{k:2,cr:3,sd:[2,2]});R.ell([0,13.8,-1.6],[14.6,7,11],'dusk').ell([0,8,15.4],[8.4,11,9.4],null,[0,0,0],'cut').box([0,-2.6,0],[30,8,30],0,null,[0,0,0],'cut');for(const s of[-1,1])R.lock([s*8.6,17,6.8],[s*6,12,10.6],[s*1,7.4,11.2],2.8,2,'dusk',5,1);R.part('lace',{k:.8,cr:3});R.ring([0,19.4,.6],7,2.1,'white',[84,0,0],0,360,18,.94)},
  eino(R,o){trunk(R,'olive',{w:1.22,hip:1.03});arms(R,o,{paint:'olive',cuff:'olive',hand:'tan',r:5.7});collar(R,'olive',{r:8.4,q:2.8,y:19.4});R.part('hem',{k:1,ol:1});R.ring([0,-1.6,0],12.8,1.8,'olive',[90,0,0],0,360,18,.84)}},
 cost:id=>({lu:{pants:'char',shoe:'field',tall:0},lin:{pants:'char',shoe:'crimson',tall:0},shen:{pants:'char',shoe:'steel',tall:0,skirt:'wine'},qin:{pants:'char',shoe:'leather',tall:0},vera:{pants:'char',shoe:'wine',tall:0,skirt:'wine'},eino:{pants:'char',shoe:'leather',r:5.6,tall:0}})[id],
 tex:{
  lu(g,p,x,y,z,t){if(p==='white'&&/^(torso|arm|fore|slv)/.test(g)){if(g==='torso'&&abs(abs(x)-5.4)<.95&&y<17.5)return{pn:'leather',t};if(mod(y+.6,4.4)<1.6&&(g!=='torso'||y<16.6))return{pn:'sky2',t:max(1,t-1)}}return null},
  lin(g,p,x,y,z,t){if(p==='ivory'&&(g==='torso'||/^arm/.test(g))){const v=round(y)-9;if(v>=0&&v<6){const u=mod(round(x),6),row=['r.....','rr...r','.rr.rr','..rrr.','..r.r.','rrrrrr'][5-v];if(row[u]==='r')return{pn:v===5||v===0?'bottle':'crimson',t}}}if((g==='hem'||g==='collar'||g.startsWith('cuff'))&&mod(round(x*1.2+z*.4),2)===0)return{t:max(1,t-1)};if(g==='torso'&&y<8&&mod(round(x),3)===0)return{t:max(1,t-1)};return null},
  shen(g,p,x,y,z,t){if(g==='torso'&&z>1){const w=2.6+max(0,y-9)*.42;if(abs(x)<w){const b=brassAt(x,y,[[0,4],[0,8]]);return b||{pn:'white',t}}if(abs(x)<w+1.1)return{t:1};if(abs(abs(x)-7)<1.7&&y>2.4&&y<3.2)return{t:1}}if(g==='torso'&&mod(round(x),3)===0)return{t:max(1,t-1)};if(g==='skirt'&&mod(x+1,4.6)<.9)return{t:max(1,t-1)};return null},
  qin(g,p,x,y,z,t){if(g==='torso'&&z>2){const w=(y-6.4)*.40;if(y>6.4&&abs(x)<w)return y>14&&abs(x)<2.2?{pn:'brass',t}:{pn:'white',t}}if((g==='torso'||g==='gown')&&p==='wine'){const u=mod(x+y,6),v=mod(x-y,6);if(u<.9||v<.9)return{t:max(1,t-1)}}if(g==='gown'&&z>4&&abs(x-1.2)<.55)return{pn:'brass',t:2};if(g==='furc')return null;return null},
  vera(g,p,x,y,z,t){if(g==='shawl'){if(mod(round(x*.9)+round(y*.9),4)===0)return{t:max(1,t-1)};if(y<8.4)return{t:mod(round(x),2)?1:3}}if(g==='torso'&&z>1&&abs(x)<.7)return{pn:'white',t:mod(round(y),2)?4:2};if(g==='lace'||g.startsWith('cuff'))return{t:mod(round(x*1.4)+round(y),2)?4:2};if(g==='skirt'){if(y<-16.6&&y>-18)return{pn:'white',t:2};if(mod(x+1,5)<.9)return{t:max(1,t-1)}}return null},
  eino(g,p,x,y,z,t){if(g==='hband'&&mod(round(Math.atan2(x,z)*11),2)===0)return{t:max(1,t-1)};if(g==='hat'&&mod(round(x*1.1),3)===0)return{t:max(1,t-1)};if((g==='torso'||/^arm/.test(g))&&p==='olive'){const v=round(y)-11;if(v>=0&&v<6){const u=mod(round(x),4),row=['w.w.','.w.w','....','r..r','rr.r','.rr.'][5-v];if(row[u]==='w')return{pn:'white',t:max(2,t)};if(row[u]==='r')return{pn:'crimson',t}}if(mod(round(x),3)===0)return{t:max(1,t-1)}}return null}}};
FITS.p={
 body:{lu(R,o){pj(R,o,{p:'sky2'})},lin(R,o){pj(R,o,{p:'mint',r:4.5})},shen(R,o){pj(R,o,{p:'white',r:4.3,w:.96})},qin(R,o){pj(R,o,{p:'ivory',c:'crimson',hand:'tan',r:4.7,w:1.02})},vera(R,o){trunk(R,'dusk',{w:.97});arms(R,{...o,puff:1},{paint:'dusk',cuff:'white',r:4.3});R.part('lace',{k:.8,cr:3});R.ring([0,18.8,.4],8,2.1,'white',[84,0,0],0,360,18,.94)},eino(R,o){trunk(R,'red',{w:1.2,hip:1.02});collar(R,'red',{r:8,q:1.9,y:18.8});arms(R,o,{paint:'red',cuff:'red',hand:'tan',r:5.4})}},
 cost:id=>({lu:{pants:'sky2',shoe:'field',tall:0},lin:{pants:'mint',shoe:'crimson',tall:0},shen:{pants:'white',shoe:'steel',tall:0,skirt:'white',long:1},qin:{pants:'ivory',shoe:'leather',tall:0},vera:{pants:'dusk',shoe:'wine',tall:0,skirt:'dusk',long:1},eino:{pants:'red',shoe:'leather',r:5.4,tall:0}})[id],
 tex:{
  lu(g,p,x,y,z,t){if(p==='sky2'&&mod(x+.4,4)<1.1&&!/^cuff/.test(g))return{pn:'white',t:max(1,t-1)};if(g==='torso'&&z>1&&abs(x)<.5)return{t:1};return null},
  lin(g,p,x,y,z,t){if(g==='torso'&&z>1){const b=brassAt(x,y,[[0,4],[0,8.6],[0,13]]);if(b)return{pn:'crimson',t:3};if(abs(x)<.5)return{t:1}}if(p==='mint'&&mod(round(x),5)===mod(round(y/5),2)*2&&mod(round(y),5)===0)return{pn:'crimson',t:3};return null},
  shen(g,p,x,y,z,t){if(g==='torso'&&z>1){if(abs(x)<.5)return{t:2};if(y>12.6&&y<13.6)return{t:2}}if(g==='skirt'&&mod(x+1,4.2)<.9)return{t:max(1,t-1)};return null},
  qin(g,p,x,y,z,t){if(p==='ivory'&&mod(x+.6,4.2)<1.3)return{pn:'crimson',t:max(1,t-1)};if(g==='torso'&&z>1){const b=brassAt(x,y,[[0,4],[0,9],[0,14]]);if(b)return b}return null},
  vera(g,p,x,y,z,t){if(g==='lace'||g.startsWith('cuff'))return{t:mod(round(x*1.4)+round(y),2)?4:2};if(g==='skirt'){if(y<-16.8)return{pn:'white',t:mod(round(x),2)?4:2};if(mod(x+1,4.6)<.9)return{t:max(1,t-1)}}if(g==='torso'&&z>1&&y>12&&mod(round(x),3)===0)return{t:max(1,t-1)};return null},
  eino(g,p,x,y,z,t){if(g==='torso'&&z>1){if(dotAt(x,y,[[0,3],[0,7],[0,11],[0,15]]))return{pn:'white',t:4};if(abs(x)<1.7)return abs(x)>1?{t:1}:{t:2}}return null}}};
const dotAt=(x,y,L)=>L.some(([a,b])=>hypot(x-a,y-b)<.95);
FITS.r={
 body:{lu(R,o){robe(R,o,{p:'sky2'});R.part('nt',{k:1.2,cr:2});R.ell([0,19.6,0],[10.4,3.6,9.4],'white');for(const s of[-1,1])R.lock([s*6.6,18.6,7.4],[s*7,13,10.8],[s*6.4,6.6,11.4],2.8,2.8,'white',4,1)},lin(R,o){robe(R,o,{p:'ivory'})},shen(R,o){robe(R,o,{p:'white',w:.98})},qin(R,o){robe(R,o,{p:'crimson',hand:'tan',w:1.05});},vera(R,o){robe(R,o,{p:'dusk',w:1})},eino(R,o){robe(R,o,{p:'bottle',hand:'tan',r:5.6,w:1.22});R.part('nt',{k:1.2,cr:2});R.ell([0,19.6,0],[11.4,3.8,10.2],'white');for(const s of[-1,1])R.lock([s*7.6,18.6,8],[s*8.4,13,12],[s*7.6,6,12.8],3,3,'white',4,1)}},
 cost:id=>({lu:{pants:'skin',shoe:'field',tall:0,skirt:'sky2'},lin:{pants:'skin',shoe:'crimson',tall:0,skirt:'ivory',long:1},shen:{pants:'skin',shoe:'steel',tall:0,skirt:'white',long:1},qin:{pants:'tan',shoe:'leather',tall:0,skirt:'crimson'},vera:{pants:'skin',shoe:'wine',tall:0,skirt:'dusk',long:1},eino:{pants:'tan',shoe:'leather',r:5.2,tall:0,skirt:'bottle'}})[id],
 tex:Object.fromEntries(['lu','lin','shen','qin','vera','eino'].map(k=>[k,(g,p,x,y,z,t)=>{if(g==='nt'&&y<9&&mod(round(y),3)===0)return{pn:'crimson',t:3};if(/^(torso|gown|arm)/.test(g)&&t>2&&h2(round(x*1.3),round(y*1.3))>.86)return{t:2};if(g==='gown'&&z>4&&abs(x-.8)<.55)return{t:1};return null}]))};
// —— 不报名字的来客：宽檐帽压得很低，长大衣，领子竖着，一只公文包 ——
HEAD.guest=(R,o)=>{KIT.skull(R,'tan',.96);KIT.ears(R,'tan',15.2,-3.4,1);R.part('hair',{k:2,c:'head',cr:3});R.ell([0,1.6,-2.6],[16.8,14.6,16],'char').ell([0,-4.6,14.8],[14.6,14,13.6],null,[0,0,0],'cut');R.part('hat',{k:1.4,c:'head',cr:3,sd:[3,3]});R.ell([0,14.6,-1.4],[14.6,8.4,14.4],'char').ell([0,20.6,-1.6],[11.6,4.6,11.6],'char').ell([0,24.6,-.4],[3.4,3.4,10],null,[0,0,0],'cut');R.part('hband',{k:0,c:'head',cr:9});R.ring([0,9.8,-1.4],14.9,1.5,'crimson',[90,0,0],0,360,22,.98);R.part('brim',{k:.6,c:'head',cr:9});R.ell([0,7.6,.4],[23.4,1.9,21.6],'char',[7,0,0])};
WHO.guest={skin:'tan',iris:'eDark',eye:'stern',brow:null,mouth:'flat',extra(O,{px,put,m,face}){for(const k of['eL','eR']){const q=m[k];if(q.n[2]<.12)continue;const [x,y]=px(q.p);for(let j=-6;j<3;j++)for(let i=-6;i<7;i++)put(O,x+i,y+j,'tan',j<0?0:1,face);put(O,x-1,y+1,'white',3,face);put(O,x,y+1,'white',4,face)}}};
BODY.guest=(R,o)=>{trunk(R,'char',{w:1.04});R.part('furc',{k:1,cr:3});R.ring([0,20,-1],9.4,3.2,'char',[86,0,0],0,360,18,.94);for(const s of[-1,1])R.lock([s*7,19.4,7],[s*6.6,13,10.6],[s*1.4,8,11],3,2,'char',5,1);arms(R,o,{paint:'char',hand:'leather',r:4.9});strap(R,'char',5.8,11.4,1.6);R.part('scarf',{k:1.4,cr:2});R.ell([0,20.2,1.4],[8.4,3.6,8],'silver')};
TEX.guest=(g,p,x,y,z,t)=>{if(g==='torso'&&z>1){const b=brassAt(x,y,[[-3.2,3.4],[3.2,3.4],[-3.4,9.6],[3.4,9.6]]);if(b)return{pn:'char',t:0};if(abs(x-1)<.5)return{t:1}}if(g==='tails'&&z>8&&abs(x-1)<.6)return{t:1};return null};
FITS.g={body:{guest:BODY.guest},cost:()=>({pants:'char',shoe:'char',tails:'char',tall:0}),tex:{guest:TEX.guest}};

// —— 东西 ——
const book=(R,c,h,rr,cov)=>{R.part('book',{k:0,cr:9,edge:1});R.box(c,h,.6,cov,rr);R.part('page',{k:0,cr:9});R.box([c[0],c[1]+.9,c[2]-1.4],[h[0]-.8,h[1]-.7,.9],.2,'paper',rr)};
Object.assign(PROP,{
 book(R,o){book(R,[0,11.4,20.4],[8.6,6,.9],[-24,0,0],o.bk||'crimson')},bookup(R,o){book(R,[0,16.4,20],[8.6,6,.9],[-10,0,0],o.bk||'crimson')},
 news(R){R.part('news',{k:0,cr:9,edge:1});for(const s of[-1,1])R.box([s*6.6,15.4,19.6],[6.8,9.6,.5],.2,'paper',[-8,s*-14,0])},
 rice(R){R.part('rice');R.stamp(['.WW.WW.','wWwWWwWw','rwwwwwwr','.wwwwwg.','..gggg..'],[-4.6,13.6,20],'white',{key:DOT})},
 chop(R){R.part('chop',{ol:0});R.cone([6.6,13.4,20],[-2,17,20.6],.6,.45,'card').cone([6.8,14.8,20],[-1.4,18.2,20.6],.6,.45,'card')},
 chopup(R){R.part('chop',{ol:0,c:'over'});R.cone([7,22.6,22],[.6,25.4,17],.6,.45,'card').cone([7.4,23.8,22],[1,26.4,17],.6,.45,'card')},
 cue(R){R.part('cue',{ol:1});R.cone([14.6,-20,8],[15,8,8],1.2,1,'leather').cone([15,8,8],[15.6,40,7],1,.6,'card');R.ball([15.6,40.4,7],.8,'white')},
 iron(R){R.part('irn',{k:.4,cr:9});R.ell([8.4,1.4,20],[3,2.2,6],'silver').box([8.4,-2.4,20],[8,2.4,12],0,null,[0,0,0],'cut');R.part('irh',{k:0});R.cone([8.4,5,16.6],[8.4,5,22],1.1,1.1,'char')},
 broom(R,o){const s=o.sw||0;R.part('brm',{ol:1,k:0});R.cone([-5,22,13],[13+s,-17,17],.9,.9,'card');R.part('brs',{k:1});R.ell([14+s,-20,17.4],[4.6,3.6,3],'tea',[0,0,-18])},
 can(R){R.part('can',{k:.6,cr:9});R.ell([9.6,6.6,19.6],[4.4,4.6,4.4],'bottle');R.cone([9.6,5.4,22],[8.6,9.6,31],1.3,1,'bottle');R.ball([8.5,10,31.4],1.7,'brass')},
 gtr(R){R.part('gtr',{k:1.6,cr:9,sd:[2,2]});R.ell([8,3.6,14.6],[9.4,8.4,2.8],'wood',[0,-8,0]).ell([-2.4,7.2,15.4],[7,6.4,2.6],'wood',[0,-8,0]);R.part('ghole',{k:0,cr:9});R.ell([1.8,5.8,18],[2.8,2.8,.8],'char');R.part('gneck',{k:0,cr:9});R.cone([-3,8.6,17.4],[-25,17,14.6],1.5,1.3,'leather').box([-27.4,18,14.2],[3,1.8,1],.4,'leather',[0,0,-22])},
 brush(R){R.part('tb',{c:'over',ol:1});R.cone([9.4,23.4,21],[1.4,25.4,17.6],.7,.7,'crimson');R.part('tbh',{c:'over',ol:0});R.cone([2.6,26.2,18],[.2,26.6,17.4],.9,.9,'white')},
 foam(R){R.part('fm',{c:'over',ol:0});R.stamp(['..WWWW..','.WWWWWWW','WWwWWwWW','.WWWWWW.','...WW...'],[0,23.6,19],'white',{key:DOT})},
 razor(R){R.part('rz',{c:'over',ol:1});R.cone([12,20.6,20],[9.4,25.8,18],.8,.8,'silver').cone([7.6,26.4,17.6],[11,26,17.6],.8,.8,'silver')},
 comb(R){R.part('cmb',{c:'over',ol:1});R.box([15.4,37,13],[1.1,4.4,1.6],.4,'card',[0,0,14])},
 towel2(R){R.part('tw2',{c:'over',k:1});R.ell([0,24,18.6],[9.6,6.6,2.6],'white')},
 tel(R){R.part('tel',{c:'over',k:.8});R.cone([15.6,33,8],[13.6,24.6,14.4],1.7,1.7,'char').ball([15.8,33.6,7.6],2.7,'char').ball([13.4,24,14.8],2.7,'char')},
 knife(R){R.part('blk',{k:.6});R.box([-3.6,10.4,20],[3,2.4,4.4],.8,'wood');R.part('knf',{ol:1,k:0});R.cone([5.4,11.4,20.6],[1.4,12.2,20.6],.9,.5,'silver')},
 screw(R){R.part('scr',{ol:1,k:0});R.cone([5.4,10,20.6],[3.4,6.2,21],1.1,1,'crimson').cone([3.4,6.2,21],[1.8,3,21.4],.5,.4,'silver')},
 cloth(R,o){R.part('clt',{k:1,cr:3,sd:[2,2]});R.box([0,35-(o.lo||0),15],[17.6,11,.8],.6,o.cl||'white')},
 bskt(R){R.part('bskt',{k:.8,cr:9});R.ell([0,7.4,17.6],[11,6.4,8.4],'tea').box([0,14.6,17.6],[14,5,12],0,null,[0,0,0],'cut');R.part('bsc',{k:1.6});R.ell([-4,10.4,17.6],[5,3.2,5.4],'white').ell([3.6,10.6,17],[5.4,3.6,5.6],'sky2')},
 ladle(R){R.part('ldl',{ol:1,k:0});R.cone([-17.8,14,14.4],[-16.6,3.4,20.4],.9,.9,'wood').ball([-16.4,2.6,20.8],2,'wood')},ladle2(R){R.part('ldl',{ol:1,k:0});R.cone([-13.4,15,16.4],[-15.4,4.4,21.4],.9,.9,'wood').ball([-15.6,3.6,21.8],2,'wood')},
 cleaver(R){R.part('clv',{ol:1,k:0});R.box([-16.6,5.4,19.4],[.8,2.6,4.8],.3,'silver')},cleaver2(R){R.part('clv',{ol:1,k:0});R.box([-17.2,14.8,18],[.8,2.6,4.8],.3,'silver',[-34,0,0])},
 bag(R){R.part('bag',{k:.6,cr:9});R.box([15.4,-9.4,2.4],[1.8,5.6,8],1,'leather');R.part('bgh',{ol:1});R.ring([15.4,-3,2.4],2.4,.7,'leather',[0,90,0],0,180,8)},
 dart(R){R.part('drt',{ol:1});R.cone([-11.4,25,1],[-11.2,24.6,11],.9,.4,'crimson')},
 wrench(R){R.part('wr',{ol:1});R.cone([6,11,19],[10,18,20],.9,.9,'silver').ball([10.6,19,20],1.8,'silver')},
 catlap(R){}
});
// 天花板上晾着、毯子底下鼓着的一团：k 'L' 躺平 'M' 坐着只盖腿。毯子的花样跟各人床上的一样
export const QUILT={qin:['olive',0],lin:['sky2','s'],shen:['mint','c'],vera:['crimson','q'],lu:['crimson','s'],eino:['olive','c']};

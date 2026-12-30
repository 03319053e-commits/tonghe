// 下了班以后：家常衣服 h、睡衣 p、浴袍 r，还有过日子要用的东西和姿势。造型的零件都借 folk.mjs 的
import {FITS,PROP,HEAD,WHO,BODY,TEX,KIT,PAL,mouth} from './folk.mjs';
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
// 摊开的书：两页书皮在书脊那儿折一下，书脊朝外，上沿朝外面倒，所以外头的人看见书皮和上边一条书页；挡在下巴、胡子前面。
// leaf 是正翻起来的那一页，夹在书和人中间
const tome=(R,C,cov,{w=8.3,h=5.9,tilt=32,fold=13,leaf=0,turn=0}={})=>{R.push(C,[0,turn,0]).push([0,0,0],[tilt,0,0]);for(const s of[-1,1]){R.push([0,0,0],[0,s*fold,0]);R.part('cover'+s,{k:0,cr:9,edge:1,c:'over'});R.box([s*w/2,0,0],[w/2+.1,h,.4],.2,cov);R.part('pages'+s,{k:0,cr:9,ol:1,c:'over'});R.box([s*(w/2-.2),.2,-2.3],[w/2-.4,h-.2,1.8],.2,'paper');R.pop()}
 if(leaf){R.push([0,0,-3.4],[0,50,0]);R.part('leaf',{k:0,cr:9,ol:2,c:'over'});R.box([4.4,3.2,0],[4.2,h,.25],.1,'paper');R.pop()}R.pop().pop()};
const BK={qin:'bottle',lin:'crimson',shen:'wine',vera:'steel',lu:'leather',eino:'brass'};
const CH={qin:'P',lin:'r',shen:'r',vera:'P',lu:'r',eino:'P'},stick=o=>o.fit?o.id==='vera'?'r':CH[o.id]:o.T===0&&o.id!=='vera'?'r':CH[o.id];
const sticks=(R,o,a,b)=>{const k=R.k,w=max(2,round(abs(b[0]-a[0])*k)+1),dy=round((a[1]-b[1])*k),h=abs(dy)+4,p=stick(o)||'P',q=p==='P'?'q':'R',g=Array.from({length:h},()=>Array(w).fill('.')),dir=b[0]<a[0]?-1:1;
 for(let i=0;i<w;i++){const t=i/(w-1),x=dir>0?i:w-1-i,y=round(1+(dy>=0?t*dy:(1-t)*-dy)),s=t<.72?2:1;g[y+s]&&(g[y+s][x]=q);g[y][x]=p}
 R.flat();R.part('chop',{ol:0,c:'over'});R.stamp(g.map(r=>r.join('')),[(a[0]+b[0])/2,(a[1]+b[1])/2,a[2]],'white',{key:DOT});R.pop()};
Object.assign(PROP,{
 // 侧着身子坐，书跟着脸的方向，不跟着身子
 book(R,o){const c=o.yaw>40;tome(R,c?[2,9.6,17.4]:[0,10,19],BK[o.id]||'crimson',{leaf:o.leaf,turn:c?-22:0})},
 // 报纸：两大张，立在脸前面，眼睛从上沿看过去
 news(R){R.push([0,14.6,18.8],[11,0,0]);for(const s of[-1,1]){R.push([0,0,0],[0,s*11,0]);R.part('news'+s,{k:0,cr:9,edge:1,c:'over'});R.box([s*6.5,0,0],[6.6,9.6,.3],.1,'paper');R.pop()}R.pop()},
 // 一碗饭：比茶杯大一圈，托在手上
 rice(R,o){R.part('rice',{c:'over'});R.stamp(['...WWwWW...','.WwWWWwWWw.','WWWwWWWwWWw','rrrrrrrrrrr','WwwwwwwwwgG','.wwrwwrwwg.','..wwwwwgg..','....gGG....'],o.hy>34?[-2,13.6,19.4]:[-3.8,13.2,21],'white',{key:DOT})},
 // 筷子：两根一格宽的细线，捏着的那头分开，尖上并到一起。颜色挑跟衣服分得开的
 chop(R,o){o.hy>34?sticks(R,o,[5.4,20,24],[17,15.6,24]):sticks(R,o,[17.4,19.6,23.6],[.6,15.6,23.6])},
 chopup(R,o){const [x,y]=mouth(o.hy,o.hn),c=o.hy>34;sticks(R,o,c?[20,18.4,23.6]:[19.6,19,23.6],[x+1,y-.2,23.6]);R.flat();R.part('bite',{ol:0,c:'over'});R.stamp(['WW','wW'],[x+.6,y,24],'white',{key:DOT});R.pop()},
 // 杆子拄在身子外侧，离脸远一点，不从头发里穿过去
 cue(R){R.part('cue',{ol:1,c:'over'});R.cone([20.4,-20,11],[20.6,8,11],1.2,1,'leather').cone([20.6,8,11],[21,40,11],1,.6,'card');R.ball([21,40.4,11],.8,'white')},
 // 给杆头上粉：杆子斜在身前，杆头在胸口，一小块蓝粉在另一只手里
 cuetip(R){R.part('cue',{ol:1,c:'over'});R.cone([21,-20,12],[14,-2,17],1.2,1.05,'leather').cone([14,-2,17],[5.6,8.8,21],1.05,.65,'card');R.part('chk',{ol:1,c:'over'});R.box([5,10.6,22],[1.7,1.3,1.2],.2,'sky2')},
 // 熨斗、刨子：压在台面上，单独一层，不让台子盖住
 iron(R,o){const d=o.mv||0;R.part('irn',{k:.4,cr:9,c:'over'});R.ell([6.6+d,1.6,21],[6.4,2.6,3.2],'silver').box([6.6+d,-2.4,21],[10,2.4,12],0,null,[0,0,0],'cut');R.part('irh',{k:0,c:'over'});R.cone([5+d,5,21],[10.6+d,5.4,21],1.1,1.1,'char')},
 plane(R,o){const d=o.mv||0;R.part('pln',{k:.3,cr:9,c:'over'});R.box([5+d,1.8,21],[7.4,1.9,2.6],.5,'wood');R.part('plb',{ol:1,k:0,c:'over'});R.cone([5+d,3.4,21.6],[6.4+d,6.4,21.6],.7,.7,'silver');R.part('shv',{ol:0,c:'over'});R.stamp(['.X.','X.x','.xX'],[.6+d,5,24],'card',{key:DOT})},
 // 给窗台上够不着的花喷水：小喷瓶，喷嘴朝上
 mist(R){R.flat();R.part('mis',{c:'over',k:.6,cr:9});R.ell([17.8,18.8,22.6],[3.1,3.9,2.8],'bottle');R.part('mih',{c:'over',ol:1,k:0});R.cone([17.8,22,22.6],[17.8,27.6,22.6],1.2,1.3,'brass').cone([16.6,28,22.6],[23.8,30.8,22.6],1.1,.7,'brass');R.pop()},
 // 一只小座钟，发条钥匙插在旁边
 clock(R,o){const d=o.mv||0;R.part('ck',{ol:1});R.stamp(['..bbbbb..','.bWWWWWb.','bWWWkWWWb','bWWWkWWWb','bWWWkkWWb','bWWWWWWWc','.bWWWWWc.','..ccccc..','..c...c..'],[-1,12,20.4],'brass',{key:DOT});R.part('cky',{ol:0});R.cone([4,12,20.8],[6.4,11.6+d,21],.7,.7,'brass')},
 // 擦杯子：玻璃杯朝着光，一块白布在里头转
 wipe(R,o){const d=o.mv||0;R.part('wpg',{c:'over',ol:1});R.stamp(['LlllLL','l....m','lL...m','lL...m','lL...m','.lllm.'],[-4,19.4,23.4],'silver',{key:DOT});R.part('wpc',{c:'over',k:1,cr:3});R.ell([.4,18.6+d,24],[3.6,2.6,1.6],'white').ell([3.6,15.4+d,23.4],[2.2,3.4,1.4],'white')},
 log(R){R.part('lg',{k:0,cr:9});R.cone([-1,1.4,19],[11,.4,17],2.3,2.3,'wood');R.part('lge',{k:0,cr:9});R.ball([11.6,.4,17.2],1.7,'card')},
 // 一抱要洗的衣服：衬衫团成一堆，一只袖子耷拉下来
 rag(R,o){const d=o.mv||0,y=d*.4;R.part('rgc',{k:1.8,cr:1.6});R.ell([4,.6+y,17.6+d],[6.4,3.4,4],'white').ell([.4,2.4+y,17+d],[3.4,2.6,3],'white').lock([-1,1+y,19+d],[-5,-1+y,20.6+d],[-5.4,-7+y,20+d],2.3,1.5,'white',5,1);R.part('rgb',{k:1,cr:2});R.ell([8.6,2.6+y,16.4+d],[3.4,2.4,2.8],'sky2')},
 // 哑铃
 bells(R,o){const B=(x,y,z)=>{R.part('blb'+x,{k:0,ol:1});R.cone([x-4,y,z],[x+4,y,z],.8,.8,'silver');for(const q of[-1,1]){R.part('blp'+x+q,{k:0,cr:9});R.ell([x+q*4.6,y,z],[1.5,3,3],'char')}};if(o.top){R.flat();for(const s of[-1,1])B(s*20.4,42.4,2);R.pop()}else for(const s of[-1,1])B(s*8.6,14.8,18)},
 // 探空仪：一只白盒子，拎在手里
 sonde(R){R.part('snd',{ol:2});R.stamp(['WWWWWWWw','WwwwwwwG','WwkkwwwG','WwwwwwwG','WnnwrrwG','WwwwwwwG','wGGGGGGG'],[-7.4,4.6,19.6],'white',{key:DOT})},
 // 一张唱片
 disc(R){R.part('dsc',{k:0,cr:9});R.ell([-17.6,14.4,18],[6.6,6.6,.8],'char',[0,24,0]);R.part('dsl',{k:0,cr:9,ol:0});R.ell([-17.6,14.4,18],[2,2,1.3],'crimson',[0,24,0])},
 broom(R,o){const s=o.sw||0;R.part('brm',{ol:1,k:0});R.cone([-4,17.4,14.6],[13+s,-17,17],.9,.9,'card');R.part('brs',{k:1});R.ell([14+s,-20,17.4],[4.6,3.6,3],'tea',[0,0,-18])},
 // 喷壶：手提着上头的把，壶嘴朝外
 can(R){R.flat();R.part('can',{k:.6,cr:9});R.ell([19.4,5.4,20],[4.8,4.6,4.4],'bottle').cone([22,4.6,20],[30.4,10.2,20],1.3,1,'bottle').ell([31,10.8,20],[1.4,2,1.6],'brass',[0,0,-34]);R.part('cah',{k:0,ol:1});R.chain([[21.8,9,20],[20,12.4,20],[16,13,20],[14.2,9.4,20],[15.4,6.4,20]],[.75,.75,.75,.75,.75],'brass');R.pop()},
 // 吉他搁在大腿上，贴着肚子；琴颈往左上去，从辫梢前面过
 gtr(R){R.part('gtr',{k:1.6,cr:9,sd:[2,2]});R.ell([7.4,9.6,18.4],[8.6,7.4,2.4],'wood',[0,-6,0]).ell([-1.8,11.8,18.6],[6.6,5.8,2.2],'wood',[0,-6,0]);R.part('gbr',{k:0,cr:9,ol:0});R.box([9.6,8.6,21],[1.2,2.6,.5],.2,'char',[0,0,-22]);R.part('ghole',{k:0,cr:9,ol:0});R.ell([1.6,11,21],[2.6,2.6,.6],'char');R.part('gneck',{k:0,cr:9,c:'over'});R.cone([-1.4,12.2,21.4],[-21,20.4,18.4],1.45,1.25,'leather').box([-23.4,21.4,18],[3,1.9,1],.4,'leather',[0,0,-23]);R.part('gstr',{k:0,ol:0,c:'over'});R.cone([-2.6,12.8,23],[-21.4,20.7,19.8],.34,.34,'card')},
 // 照镜子的几样：人是正面，东西都在脸前面
 brush(R,o){const d=o.mv||0;R.part('tb',{c:'over',ol:1});R.cone([13+d,22+d*.2,23],[1.4+d,25.8,21],.75,.65,'crimson');R.part('tbh',{c:'over',ol:0});R.stamp(['.WW..','WWWWW','.WwW.'],[.4,25.4,23],'white',{key:DOT})},
 // 搪瓷漱口杯，蓝边
 glass(R){R.part('gls',{ol:2});R.stamp(['nnnnnnn','NWWWWWN','WwwwwwG','WwwwwwG','WwwnwwG','WwwwwwG','WwwwwwG','.wwwwG.'],[-4.6,14.4,20.2],'white',{key:DOT})},
 // 皂沫：从两鬓一直抹到下巴，嘴露在外面；刮过的那一道没有了。老秦留着胡子，只抹两边腮帮
 foam(R,o){const g=['W.....................W','WW...................WW','WWW....WWWwWWWW....WWWw','.WWWWWWWWWWWWWWwWWWWWw.','.WwWWWWW.......WWWWWWw.','..WWWWWWWwWWWWWWWWwWw..','...WWWwWWWWWWWWwWWWw...','....wWWWWWwWWWWWWww....','......wwwwwwwwwww......'],q=o.id==='qin',n=o.lo?6:3;R.part('fm',{c:'over',ol:0});R.stamp(g.map((r,j)=>[...r].map((ch,i)=>q&&i>4&&i<18||q&&j>6||i>16&&i<21&&j<n?'.':ch).join('')),[0,25,21],'white',{key:DOT})},
 snip(R,o){const w=o.cut?0:1;R.part('snp',{c:'over',ol:1});R.stamp(w?['L.......','.LL....y','..mLL.yy','....mmy.','..mLL.yy','.LL....y','L.......']:['........','........','LLLLL.yy','mmmmmmy.','LLLLL.yy','........','........'],[8.6,17.4,24.6],'silver',{key:DOT})},
 // 剃刀：柄在手里，刀头横着贴在腮上，走过的地方露出皮肤
 razor(R,o){const d=o.lo||0;R.part('rz',{c:'over',ol:1});R.cone([14.4,19.4-d,23],[10.4,25-d,23],.75,.75,'silver');R.stamp(['LLLLLL','lmmmml'],[8.8,26-d,23.6],'silver',{key:DOT})},
 comb(R,o){const d=o.lo||0;R.part('cmb',{c:'over',ol:1});R.stamp(['.uuo','uuuo','.uuo','uuuo','.uuo','uuuo','.uuo','uuuo','.uuo'],[15.4,37-d,24],'wood',{key:DOT})},
 // 毛巾捂着脸，两只手按在毛巾外面
 towel2(R){R.part('tw2',{c:'over',k:1,cr:3});R.ell([0,24.4,18.6],[10.4,7,2.8],'white').ell([-8.6,20.4,18.4],[3.2,4.6,2.2],'white').ell([8.6,20.4,18.4],[3.2,4.6,2.2],'white')},
 // 听筒：听的那头扣在朝着我们的这只耳朵上，说的那头到嘴边，柄沿着腮帮弯过去
 tel(R){R.flat();R.part('tel',{c:'over',k:.7});R.cone([-14.8,31.4,20],[-12.8,25.2,22],1.6,1.6,'char').cone([-12.8,25.2,22],[-4,21.8,22],1.6,1.6,'char').ell([-14.4,32.6,20],[2.5,3.1,2.4],'char',[0,0,14]).ell([-2.8,22.8,22],[2.9,2.4,2.4],'char',[0,0,-24]);R.pop()},
 // 削木头熊：左手攥着一小截木头，已经看得出两只耳朵；右手的刀往外推
 knife(R,o){const d=o.mv||0;R.part('blk',{k:1,c:'over'});R.ell([-2.2,9.6,22],[3.6,4.4,3],'card').ell([-2.2,13.6,22],[2.9,2.5,2.5],'card').ball([-4.6,15.8,22],1.2,'card').ball([.2,15.8,22],1.2,'card');R.part('knf',{ol:1,k:0,c:'over'});R.cone([7.4+d,12.4,24],[1+d,14.2+d*.3,24.4],.8,.4,'silver')},
 screw(R){R.part('scr',{ol:1,k:0});R.cone([5.4,10,20.6],[3.4,6.2,21],1.1,1,'crimson').cone([3.4,6.2,21],[1.8,3,21.4],.5,.4,'silver')},
 cloth(R,o){R.part('clt',{k:1,cr:3,sd:[2,2]});R.box([0,33-(o.lo||0),15],[21.6,10,.8],.6,o.cl||'white')},
 bskt(R){R.part('bskt',{k:.8,cr:9});R.ell([0,7.4,17.6],[11,6.4,8.4],'tea').box([0,14.6,17.6],[14,5,12],0,null,[0,0,0],'cut');R.part('bsc',{k:1.6});R.ell([-4,10.4,17.6],[5,3.2,5.4],'white').ell([3.6,10.6,17],[5.4,3.6,5.6],'sky2')},
 ladle(R){R.part('ldl',{ol:1,k:0});R.cone([-17.8,14,14.4],[-16.6,3.4,20.4],.9,.9,'wood').ball([-16.4,2.6,20.8],2,'wood')},ladle2(R){R.part('ldl',{ol:1,k:0});R.cone([-13.4,15,16.4],[-15.4,4.4,21.4],.9,.9,'wood').ball([-15.6,3.6,21.8],2,'wood')},
 cleaver(R){R.part('clv',{ol:1,k:0});R.box([-16.6,5.4,19.4],[.8,2.6,4.8],.3,'silver')},cleaver2(R){R.part('clv',{ol:1,k:0});R.box([-17.2,14.8,18],[.8,2.6,4.8],.3,'silver',[-34,0,0])},
 bag(R){R.part('bag',{k:.6,cr:9});R.box([15.4,-9.4,2.4],[1.8,5.6,8],1,'leather');R.part('bgh',{ol:1});R.ring([15.4,-3,2.4],2.4,.7,'leather',[0,90,0],0,180,8)},
 // 飞镖举在眼睛前头，朝着靶子
 dart(R){R.flat();R.part('drt',{ol:1,c:'over'});R.cone([18.6,30.8,24],[28.4,31.4,24],.55,.35,'silver');R.part('drf',{ol:0,c:'over'});R.stamp(['r..','rrr','rrr','r..'],[18.2,30.8,24.6],'crimson',{key:DOT});R.pop()},
 wrench(R){R.part('wr',{ol:1});R.cone([6,11,19],[10,18,20],.9,.9,'silver').ball([10.6,19,20],1.8,'silver')},
 catlap(R){}
});
// 天花板上晾着、毯子底下鼓着的一团：k 'L' 躺平 'M' 坐着只盖腿。毯子的花样跟各人床上的一样
export const QUILT={qin:['olive',0],lin:['sky2','s'],shen:['mint','c'],vera:['crimson','q'],lu:['crimson','s'],eino:['olive','c']};

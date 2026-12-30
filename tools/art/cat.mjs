// 百帕：橘猫。团着睡、趴着看、眯眼笑、走过来、埋头吃
import {Rig,cl} from './chibi.mjs';
const {sin,cos,PI,abs,hypot,round,floor}=Math,mod=(a,n)=>((a%n)+n)%n;
export const CPAL={fur:['#21110a','#54301b','#86522f','#b27c4c','#d8ae7e'],cream:['#35302a','#887b6a','#b5a78f','#d7ccb3','#efe8d4'],pink:['#4a2520','#8a5748','#b57c68','#d3a08a','#e6c4b2'],crimson:['#190809','#3a1113','#5f1c1e','#872c2b','#c26653'],brass:['#20170b','#53401f','#806834','#b3974f','#e8d594'],eCat:['#0f0c0a','#29371f','#5a763a','#a9bd72','#f6f5dc'],
  bowlw:['#33362f','#7e8073','#aba993','#d2cdb6','#f2eddb'],fish:['#1f2526','#555f5e','#828c88','#b0b8b0','#e0e4da']};
const neck=(R,T,y,z,r)=>{if(T===3){R.part('collar',{k:.8,cr:3});R.ring([.4,y,z],r+.5,2,'crimson',[90,0,0],0,360,12,.9)}else{R.part('collar',{k:0,cr:9});R.ring([.4,y,z],r,1.2,'crimson',[90,0,0],0,360,12,.9)}};
function head(R,{ear=0,k=1,T=1,up=0,col=1}){if(col&&up)neck(R,T,-4.8,-.6,4.6);if(up&&T<3&&col){R.part('bell',{edge:1});R.stamp(k>1.4?['..33..','.3333.','344333','333333','210012','.2002.']:['343','333','202'],[0,k>1.4?-6.6:-6.2,9],'brass')}
  R.part('head',{k:1.6,cr:9,sd:[1,1]});R.ell([0,0,0],[7.4,5.9,5.8],'fur').ell([0,-1.8,1.4],[6.8,4.2,5],'fur');
  R.part('muz',{k:.8,ol:0});R.ell([0,-2.6,4.6],[3.8,2.3,2.4],'cream');
  for(const s of[-1,1]){R.part('ear'+s,{k:.2});const t=ear&&s>0?1:0;R.cone([s*4.4,3.4,-.4],[s*(5.8+t*1.4),8.6-t*1.6,-.8],2.7,.5,'fur')}
  R.mark('eL',[-3.3,-.2,5],[-.35,0,1]).mark('eR',[3.3,-.2,5],[.35,0,1]).mark('mo',[0,-2.4,6.6],[0,0,1])}
// 饭碗：搪瓷的，藏红边；n 是还剩几成
const BOWL=n=>[['....f..F.f...','..fFfFFfFfF..','.fFfFfFfFfFf.'],['.............','....fF.fF....','..FfFfFfFfF..'],['.............','.............','....f.Ff.f...'],['.............','.............','.............']][3-n].concat(['RrrrrrrrrrrrR','.wwWwwwwwwwg.','..gwwwwwwwg..','...ggggggg...']);
export const KEY={f:['fish',2],F:['fish',3],r:['crimson',3],R:['crimson',2],w:['bowlw',3],W:['bowlw',4],g:['bowlw',2]};
export function cat({up=0,br=0,tail=0,ear=0,yaw=8,k=1,T=1,walk=null,eat=null,bowl=null,sit=0,look=0}={}){
  if(bowl!=null){const R=new Rig({yaw:0,k});R.part('bowl');R.stamp(BOWL(bowl),[0,3.5,0],'bowlw',{key:KEY});return R}
  if(walk!=null||eat!=null)return side({walk,eat,k,T,tail});if(sit)return sitting({yaw,tail,k,T,look});
  const R=new Rig({yaw,k,pitch:5});
  // 身子：一团
  R.part('body',{k:2.6,cr:3,sd:[1,2]});R.ell([3,5.2+br*.4,-.6],[10,5.6+br*.7,6.6],'fur').ell([8,5+br*.3,-.4],[5.6,5.2+br*.4,5.8],'fur');
  R.part('chest',{k:1,ol:0});if(up)R.ell([-4.6,4.6,4],[4.2,4,3.6],'cream');
  // 尾巴绕到身前
  R.part('tail',{k:.8,cr:3});const w=tail;R.chain(w?[[12,4,-1],[15.4,4,2.4],[15.6,7+w,4],[17,10+w*1.6,3.4]]:[[12,3.6,-1],[14.4,2.6,3.6],[9.6,2.1,6.6],[4,2.1,7.2]],[2.2,2.2,2.1,1.7],'fur');
  R.part('paws',{k:.4});if(up)R.ell([-7.6,1.7,6.4],[2.2,1.6,2.4],'cream').ell([-2.8,1.7,6.8],[2.2,1.6,2.4],'cream');else R.ell([1.2,1.6,6.6],[2.6,1.5,2],'cream');
  R.push([-6,up?10.2:7,3.6],[up?-4:2,-6,up?0:7]);head(R,{ear,k,T,up});R.pop();return R}
// 端端正正地坐着。yaw 180 是背对着人；look 是头再转多少
function sitting({yaw,tail,k,T,look}){const R=new Rig({yaw,k,pitch:3});R.part('body',{k:2.8,cr:3,sd:[1,2]});R.ell([0,6,-1],[7.6,6.8,6.8],'fur').ell([0,11.6,.6],[5.4,6.6,4.8],'fur');R.part('chest',{k:1,ol:0});R.ell([0,11,3.4],[3.4,4.6,2.6],'cream');
  for(const s of[-1,1]){R.part('fore'+s,{k:.6,sd:[1,0]});R.cone([s*2.6,9,4],[s*2.4,1.6,5.4],2.1,1.6,'fur').ell([s*2.4,1.2,6.4],[1.9,1.3,2],'cream');R.part('hind'+s,{k:.8,sd:[1,1]});R.ell([s*6.2,3.6,1],[3,3.6,4.6],'fur').ell([s*6,1.2,5],[2,1.2,2.4],'cream')}
  R.part('tail',{k:.8,cr:3});const w=tail;R.chain([[3,2.6,-6],[9,2,-7.4],[13.6,2.4+w*.5,-5],[15.6+w,5+w*1.8,-3.4]],[2.2,2.1,2,1.4],'fur');R.push([0,19,1],[0,look,0]);head(R,{k,T,up:1});R.pop();return R}
// 侧身：走路，或者前腿撑着低头吃。朝右
function side({walk,eat,k,T,tail}){const R=new Rig({yaw:0,k,pitch:3}),w=walk==null?0:walk/8*2*PI,mv=walk!=null,bob=mv?abs(sin(w*1))*.7:0,lo=eat!=null;
  // 腿：对角的一起迈
  const leg=(n,x,z,ph,h)=>{const a=mv?sin(w+ph)*3.2:0,l=mv?Math.max(0,cos(w+ph))*1.5:0;R.part(n,{k:.4,sd:[1,0]});R.cone([x,h,z],[x+a*.4,h*.5,z],2.1,1.7,'fur').cone([x+a*.4,h*.5,z],[x+a,1.5+l,z],1.7,1.4,'fur').ell([x+a+.6,1.2+l,z],[1.8,1.2,1.6],'cream')};
  leg('lb2',-7.4,-3,PI,6);leg('lf2',5.6,-3,0,lo?4.4:6.2);
  R.part('tail',{k:.8,cr:3});const q=tail||0;R.chain(lo?[[-10,6,-.6],[-13.4,4.2,0],[-16.4,3,1.4],[-19.6,3.4+q,2]]:[[-10,8.6,-.6],[-13.6,11.6,-.8],[-15.4,16+q,-1],[-14+q,19.6+q,-1.2]],[2,1.9,1.7,1.4],'fur');
  R.part('body',{k:2.6,cr:3,sd:[1,2]});R.ell([-5.4,8.4+bob,0],[6.2,5.4,4.8],'fur').ell([3.4,(lo?6.6:8.8)+bob,0],[6,4.9,4.6],'fur');R.part('chest',{k:1,ol:0});R.ell([7,(lo?5:7)+bob,1.6],[2.6,3,3],'cream');
  leg('lb1',-7,2.8,0,6);leg('lf1',6,2.8,PI,lo?4.4:6.2);
  R.push([9.6+(lo?3:0),(lo?6.2-(eat&1?.8:0):13.4)+bob,1.6],[lo?26:0,lo?34:26,0]);head(R,{k,T,up:1,col:!lo});R.pop();if(lo&&T===3){R.part('collar',{k:.6,cr:3});R.ell([6.6,7,1],[2.2,4.6,4.4],'crimson',[0,0,-16])}return R}
export const catTex=(g,p,x,y,z,t)=>{if(p!=='fur')return null;if(g==='body'&&y>3.4&&mod(x+y*.35,4.6)<1.5&&x>-1)return{t:Math.max(1,t-1)};if(g==='body'&&y>6&&x<-1&&mod(x+y*.2,4.2)<1.3)return{t:Math.max(1,t-1)};if(g==='tail'&&mod(x*1.1+y*1.3,4)<1.3)return{t:Math.max(1,t-1)};if(g==='head'&&y>1.9&&(abs(x)<.6||abs(abs(x)-2.5)<.6&&y>2.5))return{t:1};if(g==='head'&&abs(x)>5.2&&mod(y,2.4)<.9&&y<0)return{t:Math.max(1,t-1)};if(g.startsWith('ear')&&z>.6&&y>4)return{pn:'pink',t:2};return null};
// 名册上的近照：眼睛大两圈
const BIG={open:['..kkkk.','.kkkkkk','kkddddk','kddkkdk','kdmkkmk','.mmkkm.','.mllml.','..lll..'],shut:['.......','.......','.......','.......','k.....k','kk...kk','.kkkkk.','.......'],joy:['.......','.......','..kkk..','.kkkkk.','kk...kk','k.....k','.......','.......']};
const FACE={open:['.kkk','kddk','dWkd','.ml.'],shut:['....','....','k..k','.kk.'],joy:['....','.kk.','k..k','....']};
export function catFace(O,mode='open',talk=0){const m=O.rig.marks;if(!m.eL)return O;const big=O.rig.k>1.4,K={k:0,d:1,m:2,l:3,W:4},put=(x,y,p,t)=>{x=round(x);y=round(y);if(x<0||y<0||x>=O.w||y>=O.h||!O.pn[y*O.w+x])return;O.pn[y*O.w+x]=p;O.tone[y*O.w+x]=t};
  ['eL','eR'].forEach((k,i)=>{const q=m[k];if(q.n[2]<.1)return;const [x,y]=[q.p[0]+O.ox,O.oy-q.p[1]],r=(big?BIG:FACE)[mode].map(l=>i?[...l].reverse().join(''):l),x0=round(x-r[0].length/2),y0=round(y-r.length/2);r.forEach((l,j)=>[...l].forEach((c,a)=>{if(c!=='.')put(x0+a,y0+j,'eCat',K[c])}));if(big&&mode==='open'){put(x0+2,y0+2,'eCat',4);put(x0+3,y0+2,'eCat',4);put(x0+2,y0+3,'eCat',4);put(x0+4,y0+6,'eCat',4)}});
  if(m.mo.n[2]<.2)return O;
  const x=round(m.mo.p[0]+O.ox-.5),y=round(O.oy-m.mo.p[1]-1);if(big){for(let i=-2;i<3;i++)put(x+i,y,'pink',i<0?3:2);for(let i=-1;i<2;i++)put(x+i,y+1,'pink',1);const W=talk||mode==='joy';for(const [i,j]of[[0,2],[0,3],[-4,3],[-3,4],[-2,4],[-1,4],[1,4],[2,4],[3,4],[4,3]])put(x+i,y+j,'cream',0);if(W){const h=talk===2?4:2;for(let j=0;j<h;j++)for(let i=-1;i<2;i++)put(x+i,y+4+j,'pink',j===h-1?2:0);put(x-1,y+4,'cream',0);put(x+1,y+4,'cream',0)}for(const s of[-1,1])for(let i=0;i<6;i++){put(x+s*(9+i),y+(i>2?1:0),'cream',0);put(x+s*(9+i),y+4,'cream',0)}return O}put(x,y,'pink',1);put(x-1,y+1,'cream',0);put(x+1,y+1,'cream',0);if(mode==='joy')put(x,y+1,'pink',1);return O}

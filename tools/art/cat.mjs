// 百帕：橘猫。团着睡、趴着看、眯眼笑
import {Rig,cl} from './chibi.mjs';
const {sin,cos,PI,abs,hypot,round}=Math,mod=(a,n)=>((a%n)+n)%n;
export const CPAL={fur:['#4a1e10','#a8501f','#df7d30','#f7ab5a','#ffd799'],cream:['#6b5040','#c9b49c','#eee0c8','#fff8ea','#ffffff'],pink:['#8a3f34','#cf7f6c','#f2a894','#fcc7b6','#ffe2d6'],red:['#400f10','#81201c','#bd3b2a','#e2624a','#f79c7a'],brass:['#3d280c','#80571c','#d09a3c','#f0c662','#fff0b8'],eCat:['#1c1410','#1f4a30','#3f9a58','#a6e08a','#ffffff']};
export function cat({up=0,br=0,tail=0,ear=0,yaw=8,k=1}={}){const R=new Rig({yaw,k,pitch:5});
  // 身子：一团
  R.part('body',{k:2.6,cr:3,sd:[1,2]});R.ell([3,5.2+br*.4,-.6],[10,5.6+br*.7,6.6],'fur').ell([8,5+br*.3,-.4],[5.6,5.2+br*.4,5.8],'fur');
  R.part('chest',{k:1,ol:0});if(up)R.ell([-4.6,4.6,4],[4.2,4,3.6],'cream');
  // 尾巴绕到身前
  R.part('tail',{k:.8,cr:3});const w=tail;R.chain(w?[[12,4,-1],[15.4,4,2.4],[15.6,7+w,4],[17,10+w*1.6,3.4]]:[[12,3.6,-1],[14.4,2.6,3.6],[9.6,2.1,6.6],[4,2.1,7.2]],[2.2,2.2,2.1,1.7],'fur');
  R.part('paws',{k:.4});if(up)R.ell([-7.6,1.7,6.4],[2.2,1.6,2.4],'cream').ell([-2.8,1.7,6.8],[2.2,1.6,2.4],'cream');else R.ell([1.2,1.6,6.6],[2.6,1.5,2],'cream');
  // 头
  R.push([-6,up?10.2:7,3.6],[up?-4:2,-6,up?0:7]);R.part('collar',{k:0,cr:9});if(up){R.ring([.4,-4.8,-.6],4.6,1.2,'red',[90,0,0],0,360,12,.9);R.part('bell',{edge:1});R.stamp(k>1.4?['..33..','.3333.','344333','333333','210012','.2002.']:['343','333','202'],[0,k>1.4?-6.6:-6.2,9],'brass')}
  R.part('head',{k:1.6,cr:9,sd:[1,1]});R.ell([0,0,0],[7.4,5.9,5.8],'fur').ell([0,-1.8,1.4],[6.8,4.2,5],'fur');
  R.part('muz',{k:.8,ol:0});R.ell([0,-2.6,4.6],[3.8,2.3,2.4],'cream');
  for(const s of[-1,1]){R.part('ear'+s,{k:.2});const t=ear&&s>0?1:0;R.cone([s*4.4,3.4,-.4],[s*(5.8+t*1.4),8.6-t*1.6,-.8],2.7,.5,'fur')}
  R.mark('eL',[-3.3,-.2,5],[-.35,0,1]).mark('eR',[3.3,-.2,5],[.35,0,1]).mark('mo',[0,-2.4,6.6],[0,0,1]);R.pop();return R}
export const catTex=(g,p,x,y,z,t)=>{if(p!=='fur')return null;if(g==='body'&&y>3.4&&mod(x+y*.35,4.6)<1.5&&x>-1)return{t:Math.max(1,t-1)};if(g==='tail'&&mod(x*1.1+y*1.3,4)<1.3)return{t:Math.max(1,t-1)};if(g==='head'&&y>1.9&&(abs(x)<.6||abs(abs(x)-2.5)<.6&&y>2.5))return{t:1};if(g==='head'&&abs(x)>5.2&&mod(y,2.4)<.9&&y<0)return{t:Math.max(1,t-1)};if(g.startsWith('ear')&&z>.6&&y>4)return{pn:'pink',t:2};return null};
// 名册上的近照：眼睛大一圈
const BIG={open:['.kkk.','kWWdk','kWdkm','kdkkm','.mml.','..l..'],shut:['.....','.....','.....','k...k','.kkk.','.....'],joy:['.....','.kkk.','k...k','k...k','.....','.....']};
const FACE={open:[['.k.','kWd','kdm','.l.'],['.k.','kWd','kdm','.l.']],shut:[['...','...','k.k','.k.'],['...','...','k.k','.k.']],joy:[['...','.k.','k.k','...'],['...','.k.','k.k','...']]};
export function catFace(O,mode='open',talk=0){const m=O.rig.marks,big=O.rig.k>1.4,K={k:0,d:1,m:2,l:3,W:4},put=(x,y,p,t)=>{x=round(x);y=round(y);if(x<0||y<0||x>=O.w||y>=O.h||!O.pn[y*O.w+x])return;O.pn[y*O.w+x]=p;O.tone[y*O.w+x]=t};
  ['eL','eR'].forEach((k,i)=>{const [x,y]=[m[k].p[0]+O.ox,O.oy-m[k].p[1]],r=big?BIG[mode]:FACE[mode][i],x0=round(x-r[0].length/2),y0=round(y-r.length/2);r.forEach((l,j)=>[...l].forEach((c,q)=>{if(c!=='.')put(x0+q,y0+j,'eCat',K[c])}))});
  const x=round(m.mo.p[0]+O.ox-.5),y=round(O.oy-m.mo.p[1]-1);if(big){for(let i=-1;i<2;i++)put(x+i,y,'pink',i<0?3:2);put(x,y+1,'pink',1);const W=talk||mode==='joy';for(const [i,j]of[[-3,2],[-2,3],[-1,3],[0,2],[1,3],[2,3],[3,2]])put(x+i,y+j,'cream',0);if(W){const h=talk===2?3:2;for(let j=0;j<h;j++)for(let i=-1;i<2;i++)put(x+i,y+3+j,'pink',j===h-1?2:0);put(x-1,y+3,'cream',0);put(x+1,y+3,'cream',0)}for(const s of[-1,1])for(let i=0;i<4;i++){put(x+s*(7+i),y+(i>1?1:0),'cream',0);put(x+s*(7+i),y+3,'cream',0)}return O}put(x,y,'pink',1);put(x-1,y+1,'cream',0);put(x+1,y+1,'cream',0);if(mode==='joy')put(x,y+1,'pink',1);return O}

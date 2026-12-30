// 梦里的人：都站着，多半背对我们看远处，说话时才慢慢转过来。衣服上的光跟着每个梦走
import {loadFolk} from '../scene/assets.js';
import {mk} from '../scene/fx.js';
import {B4} from '../scene/shade.js';
import {cl,lerp,FOOT} from './stage.js';
const F=Math.floor,R=Math.round,IDS=['qin','lin','shen','vera','lu','eino'],hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const got={};const need=(k='d')=>got[k]??=loadFolk(`assets/folk-${k}.bin?v=2`).catch(e=>{delete got[k];throw e});
export {need as loadCast};
// 上色：暗处一种光，亮处一种光，迎光的那一侧描一道边
function tint(l,C){const {w:W,h:H,m,pal}=l,[c,g]=mk(W,H),im=g.createImageData(W,H),d=new Uint32Array(im.data.buffer),P=pal.map(hex),lo=hex(C.lo),hi=hex(C.hi),rim=hex(C.rim),rk=C.rk??.4,sd=C.side||0,N=6,T=[];
  for(let q=0;q<N;q++){const t=q/(N-1);T.push(P.map(p=>p.map((v,i)=>Math.min(255,v*lerp(lo[i],hi[i],t)/170))))}
  for(const f in l.fr){const [a,b,fw,fh,,oy]=l.fr[f];for(let y=0;y<fh;y++){const v=cl(1-(oy-y<0?1:y/fh)*.0-(1-cl((oy-y)/84,0,1)),0,1)*(N-1);for(let x=0;x<fw;x++){const i=(b+y)*W+a+x,s=m[i];if(!s)continue;const e=F(v),q=Math.min(N-1,e+(v-e>B4[(y&3)*4+(x&3)]?1:0));let c0=T[q][s-1];const up=y&&(y<2||!m[i-2*W])&&m[i-W],si=sd&&x+sd>=0&&x+sd<fw&&m[i+sd]&&(x+2*sd<0||x+2*sd>=fw||!m[i+2*sd]);
        const L=P[s-1][0]*.3+P[s-1][1]*.5+P[s-1][2]*.2;if(L>26&&(up||si)){const k=rk*(si?1.25:1);c0=c0.map((v,j)=>lerp(v,rim[j],k))}d[i]=0xff000000|(c0[2]&255)<<16|(c0[1]&255)<<8|(c0[0]&255)}}}
  g.putImageData(im,0,0);return c}
export class Cast{
  constructor(S){this.S=S;this.ops=[];this.pt={};this.wk={st:'stand'};this.kitty={st:'up',go:null};this.L=null}
  get V(){return this.S.V}get H(){return this.S.H}get ctx(){return this.S.ctx}get tf(){return this.S.tf}get q(){return this.S.q}
  home(){this.S.home()}rq(v){return this.S.rq(v)}walkTo(){}walkStop(){}
  // 换一个梦：站位和光
  enter(C,D){this.D=D;this.src=this.set[C.folk||'d'];const A=this.src;if(!A)return;const T=C.light;this.im={};const W=this.ids=C.who||IDS;for(const id of C.who||[...IDS,'cat'])this.im[id]=tint(A['f_'+id],T);
    const rn=()=>D.R();this.ops=W.map((id,i)=>{const [x,dir=1,y=0]=C.at[id]||[0,1];return{id,x:C.who&&this.S.V<260?x*.74:x,y:FOOT+y+(C.flat===2||C.who?0:[-5,6,1,-3,9,3][(i+C.no)%6]),dir,p:0,talk:0,lis:0,mood:0,face:0,bl:1+rn()*3,up:0,tu:3+rn()*7,q:rn()<.35?1:0,tq:9+rn()*20,s:rn()*6,front:!!C.who,sal:0,shy:0,ps:id==='vy'?1:0,pt:5+rn()*6}});if(C.who){this.cat=null;this.ops[0].sal=-1.1;this.kitty.st='';return}const c=C.at.cat||[60,1];this.cat={x:c[0],y:FOOT+(c[2]||0),dir:c[1]||1,t:0,f:0,tf:4,walk:null,s:rn()*6};this.kitty.st='up'}
  async ready(k='d'){this.set??={};this.set[k]=await need(k)}
  fr(id,n){return this.src['f_'+id].fr[n]}
  put(id,n,x,y,flip){const f=this.fr(id,n);if(!f)return;const [a,b,w,h,ox,oy]=f,g=this.ctx,im=this.im[id];if(!flip){g.drawImage(im,a,b,w,h,x-ox,y-oy,w,h);return}g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(im,a,b,w,h,-ox,y-oy,w,h);g.restore()}
  doll(o,x,y,b,h,flip){const m=this.fr(o.id,b);this.put(o.id,b,x,y,flip);this.put(o.id,h,x+(flip?-m[6]:m[6]),y+m[7],flip)}
  act(dt){const rn=()=>this.D.R();for(const o of this.ops){o.s+=dt;o.bl-=dt;if(o.bl<-.16)o.bl=2.6+rn()*4.5;if(o.lis>0)o.lis-=dt;const to=o.talk?4:o.lis>0?2:o.q;if(o.talk&&o.face)o.sd=o.face;else if(o.lis>0&&o.face)o.sd=o.face;else if(o.p<.2)o.sd=o.dir;
      if(o.p!==to){const d=dt/.13;o.p=o.p<to?Math.min(to,o.p+d):Math.max(to,o.p-d)}
      o.tu-=dt;if(o.tu<0){o.up=o.up?0:1;o.tu=o.up?4+rn()*6:6+rn()*12}o.tq-=dt;if(o.tq<0){o.q=o.q?0:1;o.dir=rn()<.3?-o.dir:o.dir;o.tq=12+rn()*22}}
    for(const o of this.ops)if(o.front){if(o.tx!=null&&o.x!==o.tx){const v=dt*22,e=o.tx-o.x;o.x=Math.abs(e)<=v?o.tx:o.x+Math.sign(e)*v;o.hp=o.x===o.tx?0:Math.abs(Math.sin(o.x*.42))>.55?-1:0}o.pt-=dt;if(o.pt<0){o.pt=7+rn()*9;if(rn()<.5)o.ps=o.ps?0:1;else o.shy=1.8+rn()*1.6}if(o.shy>0)o.shy-=dt;if(o.sal<0){o.sal+=dt;if(o.sal>=0)o.sal=2.4}else if(o.sal>0)o.sal=Math.max(0,o.sal-dt)}
    const c=this.cat;if(!c)return;c.s+=dt;c.t-=dt;if(c.look>0)c.look-=dt;c.tf-=dt;if(c.tf<0){c.wag=c.wag?0:1;c.tf=c.wag?2+rn()*2:4+rn()*8;if(rn()<.18)c.look=2.4}}
  draw(D){if(!this.im)return;const g=this.ctx,top=D.top,t=D.t,b=Math.round(D.bob);this.act(D.dt);const A=[...this.ops,...(this.cat?[{...this.cat,id:'cat'}]:[])].sort((p,q)=>p.y-q.y);
    for(const o of A){const x=D.X(o.x,1),y=Math.round(o.y-top)+b+(o.hp||0);if(x<-60||x>this.V+60)continue;const c=o.id==='cat';g.fillStyle='rgba(4,7,9,.42)';const r=c?10:17;for(let j=-2;j<=3;j++){const q=R(Math.sqrt(1-(j-.5)*(j-.5)/12)*r);g.fillRect(x-q,y+j,q*2,1)}
      if(c){const n=this.kitty.said>0||o.look>0?'l0':o.wag?'b'+(F(t*2.2)%3):'b0';this.put('cat',this.kitty.said>0?(F(t*2)%7===3?'f1':'f0'):n,x,y,o.dir<0);continue}
      const br=Math.sin(o.s*1.15)>.35?1:0,p=R(o.p),fl=o.front?o.dir<0:o.sd<0,bl=o.bl<0;
      // 面朝我们的：站得笔直，听的时候看一眼对方，又低下头；敬礼的胳膊盖在脸前面
      if(o.front){const sal=o.sal>0,b=sal?'sal':(o.ps?'f':'a')+br,h=o.talk===1?'h3'+['n','t','u'][F(t*5.2)%3]:sal?'h3n':o.lis>.9&&!(o.shy>0)?'h9'+(bl?'b':'n'):o.shy>0?'hd'+(bl?'b':'n'):'h3'+(bl?'b':'n');this.doll(o,x,y,b,h,fl);if(sal)this.put(o.id,'+sal',x,y,fl);continue}
      if(p<=0)this.doll(o,x,y,'b'+br,o.up?'hbu':'hb',fl);else if(p===1)this.doll(o,x,y,'q'+br,o.up?'hqu':'hq',fl);else if(p===2)this.doll(o,x,y,'q'+br,'hp',fl);else if(p===3)this.doll(o,x,y,'t0','h1',fl);
      else this.doll(o,x,y,'f'+br,'h3'+(o.talk===1?['n','t','u'][F(t*6.1)%3]:bl?'b':'n'),fl)}
    if(this.kitty.said>0)this.kitty.said-=D.dt}
  // 某人的头在哪里：看他在不在画面里，也用来认点的是谁
  person(id){if(!this.D||!this.src)return null;const o=id==='cat'?this.cat:this.ops.find(o=>o.id===id);if(!o)return null;const h=this.fr(id,id==='cat'?'f0':'h3n')[5];return{x:this.S.camX(o.x,1.9),y:o.y-h-this.S.top+Math.round(this.D.bob),w:id==='cat'?14:19,h:id==='cat'?h:h}}
}

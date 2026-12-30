// 六个人怎么过日子：三班倒，按所在地的钟点。到点上班，下了班吃饭、洗漱、串门、睡觉；闲着的时候自己找事做。
// 没人看着的时候他们也照样走来走去，所以什么时候推门进去，都是正在过着的样子
import {ACT,BED,EDGE,HOMEOF,rn} from './acts.js';
import {ROOMS} from './places.js';
import {WALK} from './room.js';
const F=Math.floor,cl=(v,a,b)=>v<a?a:v>b?b:v,one=L=>L[Math.random()*L.length|0];
export const IDS=['qin','lin','shen','vera','lu','eino'];
// 三种班：[从几点起, 这段时间做什么]
const DAY=[
 [[0,'sleep'],[5.2,'wake'],[5.65,'meal'],[6,'duty'],[12.1,'meal'],[12.65,'duty'],[14,'free'],[18.2,'meal'],[18.7,'free'],[19,'duty'],[20.5,'free'],[21,'bed'],[21.8,'sleep']],
 [[0,'bed'],[.7,'sleep'],[8,'wake'],[8.5,'meal'],[8.95,'free'],[10,'duty'],[12.65,'meal'],[13.15,'free'],[14,'duty'],[18.8,'meal'],[19.3,'duty'],[22,'free'],[23.2,'bed']],
 [[0,'duty'],[2,'snack'],[2.35,'duty'],[6,'meal'],[6.5,'bed'],[7.3,'sleep'],[14,'wake'],[14.6,'free'],[16.5,'duty'],[18.5,'meal'],[18.95,'free'],[21.5,'free'],[22,'duty']]];
// 搭档里后一个人把当班中间那顿饭往后挪，控制室不空着
const LATE=DAY.map(s=>{const o=s.map(x=>[...x]);for(let j=1;j<s.length-1;j++)if((s[j][1]==='meal'||s[j][1]==='snack')&&s[j-1][1]==='duty'&&s[j+1][1]==='duty'){const w=s[j+1][0]-s[j][0];o[j][0]=s[j][0]+w;o[j+1][0]=s[j+1][0]+w}return o});
export const SHIFT=['早班','中班','夜班'],turn=h=>h>=6&&h<14?0:h>=14&&h<22?1:2;
// 搭档三周一轮，班次三天一倒
const PAIR=[[['qin','lin'],['shen','lu'],['vera','eino']],[['qin','lu'],['lin','eino'],['vera','shen']],[['qin','shen'],['vera','lin'],['lu','eino']]];
export const rota=d=>{const W=PAIR[((F((d+3)/7)%3)+3)%3],o=[[],[],[]];W.forEach((p,i)=>{o[((i-F(d/3))%3+3)%3]=p});return o};
export class Life{
  // H.hour() 所在地此刻几点（带小数），H.day() 是哪一天，H.wx() 天气，H.on(事件, 人, 其他)
  constructor(H){this.H=H;this.t=0;this.A=Object.fromEntries(IDS.map((id,i)=>[id,{id,room:HOMEOF[id],x:0,z:WALK,y:0,dir:1,fit:'h',act:null,sp:'',st:'do',path:[],q:[],t:0,left:0,s:i*7.3,k:i*1.7,v:i,f:0,bl:1+i*.6,talk:0,mood:0,fade:1}]));
    this.pool=new Pool(this);this.wash={};this.tvOn=0;this.recOn=0;this.h=H.hour();this.d=H.day();this.key='';for(const id of IDS)this.seed(this.A[id])}
  get L(){return Object.values(this.A)}
  // 排班表早上六点才翻页：夜班上到天亮，还算头一天的
  get rd(){return this.h<6?this.d-1:this.d}
  get on(){return rota(this.rd)[turn(this.h)]}
  shiftOf(id){return rota(this.rd).findIndex(p=>p.includes(id))}
  table(id){const k=this.shiftOf(id);return(rota(this.rd)[k][1]===id?LATE:DAY)[k]}
  kind(id,h=this.h){const s=this.table(id);let k=s[0][1];for(const [a,b]of s)if(h>=a)k=b;return k}
  // 离这段结束还有多少秒
  rest(id){const s=this.table(id),n=s.find(([a])=>a>this.h);return((n?n[0]:24)-this.h)*3600}
  who(room){return this.L.filter(a=>a.room===room&&a.st!=='gone')}
  onDuty(){return this.L.filter(a=>a.room==='ctrl'&&a.st!=='go').map(a=>a.id)}
  taken(room,sp,me){return this.L.some(b=>b!==me&&(b.act?.room||b.at)===room&&b.sp===sp)}
  // —— 刚打开页面：照钟点把每个人放到该在的地方 ——
  seed(a){const k=this.kind(a.id),put=(act,o={})=>{const p=this.place(a,act,o);if(!p)return false;Object.assign(a,{room:p.room,x:p.x,z:p.z,y:p.y,dir:p.dir});this.begin(a,p);a.t=Math.random()*a.left*.6;a.left-=a.t;return true};a.path=[];a.q=[];
    if(k==='duty'){a.fit='d';a.room='ctrl';a.at='ctrl';a.act=ACT.duty;a.left=30+Math.random()*60;return}
    a.fit=['sleep','wake','bed'].includes(k)?'p':'h';if(k==='sleep'&&put('sleep')){a.left=1e6;return}if(k==='wake'&&put(one(['brush','edge'])))return;if(k==='bed'&&put(one(['read0','brush','edge'])))return;if((k==='meal'||k==='snack')&&put('eat'))return;
    for(let i=0;i<8;i++){const T=ACT[this.idea(a)];if(T&&!T.two&&!T.home&&put(T.id))return}put('edge')}
  // 站搬到了别的时区，或者窗景里把天色拨到了夜里：照新的钟点重新各就各位
  reseed(){for(const a of this.L){if(a.mate){a.mate.mate=null;a.mate=null}this.pool.quit(a);a.meet=a.next=a.lastAct=null;a.guest=a.host=false;a.fade=1;a.face='';a.talk=0;a.y=0;this.seed(a)}this.tn=turn(this.h)}
  // 一件事具体落在哪儿
  place(a,n,o={}){const T=ACT[n];if(!T)return null;if(n==='duty')return{act:T,room:'ctrl',sp:'',x:0,z:WALK,dir:1,y:0,o};let room=T.room,sp;if(T.bed)[room,sp]=BED[a.id];else if(T.edge){room=HOMEOF[a.id];sp=EDGE[a.id]}else if(T.home){room=HOMEOF[a.id];sp={qin:'hook',vera:'screen',lin:'shL',shen:'shR',lu:'g1',eino:'win'}[a.id]}else{if(T.bar&&this.taken(room,T.bar,a))return null;const L=T.sp.filter(s=>!this.taken(room,s,a));if(!L.length)return null;sp=n==='desk'?(a.id==='lin'?'a':'b'):n==='wc'?one(L):o.sp&&L.includes(o.sp)?o.sp:['brush','shave','dry','eat','tea','l0'].includes(n)&&Math.random()<.5?one(L):L[0];if(n==='desk'&&this.taken(room,sp,a))return null}
    if(o.sp)sp=o.sp;if(o.room)room=o.room;const S=ROOMS[room].s[sp];if(!S)return null;let y=S[3]||0;if(T.bed)y+=BED[a.id][2];return{act:T,room,sp,x:S[0],z:S[1],dir:S[2]||1,y,o}}
  begin(a,p){a.fade=1;a.face='';a.act=p.act;a.room=p.room;a.at=p.room;a.sp=p.sp;a.x=p.x;a.z=p.z;a.y=p.y;a.dir=p.o?.dir||p.dir;a.st='do';a.t=0;a.v++;a.guest=!!p.o?.guest;a.host=!!p.o?.host;a.left=p.o?.dur||(p.act.dur?rn(...p.act.dur):60);if(p.act.id==='sleep')a.left=1e6;if(p.act.wash)this.wash.t=150;if(p.act.id==='pool')this.pool.join(a);this.H.on?.('act',a)}
  // —— 往哪儿走 ——
  go(a,p,fit){const P=[],W=ROOMS[a.room],T=ROOMS[p.room];a.y0=a.y;if(a.room!==p.room){if(a.room==='ctrl')P.push({k:'wait',t:16},{k:'pop',room:'hall',x:T0('ctrl'),z:13});else if(a.room==='roof')P.push({k:'to',x:ROOMS.roof.s.door[0],z:ROOMS.roof.s.door[1]},{k:'pop',room:'hall',x:T0('roof'),z:13});else if(a.room!=='hall')P.push({k:'to',x:W.door*(W.w-.3),z:WALK},{k:'to',x:W.door*(W.w+.75),z:WALK,open:1},{k:'pop',room:'hall',x:W.hall,z:13});
      P.push({k:'in',z:WALK+.1});if(p.room!=='hall'){P.push({k:'to',x:T.hall,z:WALK+.1},{k:'out',z:13});if(p.room==='ctrl')P.push({k:'pop',room:'ctrl',x:0,z:WALK});else if(p.room==='roof')P.push({k:'pop',room:'roof',x:ROOMS.roof.s.door[0],z:ROOMS.roof.s.door[1]});else P.push({k:'pop',room:p.room,x:T.door*(T.w+.75),z:WALK},{k:'to',x:T.door*(T.w-.3),z:WALK,open:1})}}
    if(p.room!=='ctrl'){if(p.act.id==='pin'||p.z>WALK+1.6)P.push({k:'to',x:p.x-(p.dir||1)*.3,z:WALK});P.push({k:'to',x:p.x,z:p.z})}
    a.path=P;a.next=p;a.st='go';a.fade=1;a.sp=p.sp;a.goal=p.room;a.act=a.act&&{...a.act,room:p.room};a.talk=0;this.H.on?.('leave',a)}
  // 接下来做什么：先看排好的，再看钟点
  // 要换衣服就先回自己屋
  want(a,n,o={}){const T=ACT[n];if(!T)return false;const f=T.fit;if(f&&f!==a.fit&&!T.ok?.includes(a.fit)){const p=this.place(a,'change');a.q.unshift([n,o]);a.newfit=f;this.go(a,p);return true}
    const p=this.place(a,n,o);if(!p)return false;this.go(a,p);return true}
  then(a,...L){a.q.push(...L.map(x=>Array.isArray(x)?x:[x,{}]))}
  decide(a){if(a.act?.id==='pool')this.pool.quit(a);if(a.mate){const b=a.mate;a.mate=null;if(b.mate===a){b.mate=null;b.left=Math.min(b.left,rn(1,4))}}
    if(a.act?.after)a.fit=a.act.after;if(a.act?.id==='change'&&a.newfit){a.fit=a.newfit;a.newfit=null}
    while(a.q.length){const [n,o]=a.q.shift();if(this.want(a,n,o))return}
    const k=this.kind(a.id),h=this.h,rest=this.rest(a.id);
    if(k==='duty'){if(a.room!=='ctrl'||a.fit!=='d'){this.want(a,'duty');return}a.act=ACT.duty;a.left=40+Math.random()*80;const e=this.errand(a);if(e)this.want(a,e);return}
    if(k==='sleep'){if(a.act?.id==='sleep'){a.left=60;return}if(a.fit!=='p'){this.want(a,'edge');return}this.want(a,'sleep')||this.want(a,'edge');return}
    if(k==='wake'){if(a.woke!==this.d+'w'){a.woke=this.d+'w';this.then(a,'toilet','brush','shave');if(this.kindNext(a)==='duty')this.then(a,'change');if(!this.want(a,'wakeup'))a.left=5;return}a.newfit='h';this.want(a,Math.random()<.5?'winL':'fridge')||this.free(a);return}
    if(k==='bed'){if(a.bed!==this.d+k+F(h/12)){a.bed=this.d+k+F(h/12);const sh=Math.random()<.75;if(sh)this.then(a,a.id==='eino'&&Math.random()<.7?'sauna':'shower',...(a.id==='eino'?['cool']:['dry']));this.then(a,'brush','toilet','edge','read0');a.left=1;this.decide(a);return}this.want(a,one(['read0','edge','toilet']))||(a.left=8);return}
    if(k==='meal'||k==='snack'){const m=this.d+k+F(h);if(a.ate!==m){a.ate=m;if(k==='snack')this.then(a,'noodle','eat');else{if(!this.L.some(b=>b.act?.cook||b.next?.act.cook)&&!this.cooked(h)){this.dish=h;this.then(a,'cook')}this.then(a,'eat');if(Math.random()<.4)this.then(a,'dish')}a.left=1;this.decide(a);return}if(rest<240&&this.kindNext(a)==='duty'){this.want(a,'duty');return}this.want(a,one(['tea','dish','tea','news']))||this.free(a);return}
    this.free(a)}
  kindNext(a){const s=this.table(a.id),n=s.find(([x])=>x>this.h);return n?n[1]:s[0][1]}
  cooked(h){return this.dish!=null&&Math.abs(h-this.dish)<.6}
  // 当班时跑一趟：小陆七点、十九点放气球；埃诺去听锅炉；老秦偶尔上楼顶见人
  errand(a){const h=this.h,k=this.d+':'+F(h);if(a.id==='lu'&&(h>=7&&h<7.5||h>=19&&h<19.5)&&this.bal!==k){this.bal=k;return'balloon'}if(a.id==='eino'&&Math.random()<.10)return'boiler';if(a.id==='qin'&&this.H.heli?.(a))return'meet';return Math.random()<.018?one(['tea','hwin','toilet','phone','bench0','fridge']):null}
  free(a){for(let i=0;i<12;i++){const n=this.idea(a);if(!n)continue;if(n==='call'){if(a.room!=='ctrl'&&this.want(a,'duty',{dur:rn(150,400)}))return;continue}const T=ACT[n];if(T.two){if(this.pairUp(a,n))return;continue}if(T.fit==='h'&&a.fit!=='h'&&!T.ok?.includes(a.fit)){this.want(a,n);return}if(this.want(a,n))return}this.want(a,'hwin')||(a.left=6)}
  // 想做什么：每人喜好不同，钟点也有讲究
  idea(a){const h=this.h,id=a.id,night=h<6||h>=22,W=[['visit',9],['tea',4],['sofa',3],['news',2],['tv',h>17||h<1?6:2],['hwin',3],['bench0',2],['mail',h>8&&h<12?3:.5],['note',1],['toilet',2],['winL',2],['fridge',1.5],['pool',6],['air',this.nice()?3:1],['load',h>8&&h<21?1.6:.2],['hang',h>8&&h<20?1.4:.1],['iron',.8],['spin',this.wash.t>0?4:.3],['dish',.7],['sweep',h>7&&h<20?1:.1],['letter',2],['doze',h>13&&h<16?2.4:.3],['phone',.8],['rest',this.pool.on?4:0],['dart',1.6],['pin',2],['bar',h>18?3:.6],['ctrl',7]];
    const P={qin:[['qdesk',8],['qpaper',3],['qwin',2.4],['qclock',2.4],['qtea',2],['chess',6],['news',4],['tv',-3]],lin:[['desk',8],['dance',3],['lbed',5],['guitar',4],['chess',0]],shen:[['desk',8],['sbed',4],['scope',night&&this.clear()?5:0],['shelfS',2],['letter',3],['chess',4]],vera:[['vknit',8],['vread',3],['vgram',4],['vcard',3],['vsill',h<12?3:.6],['vvan',1.6],['knit',4],['barman',h>18?4:.6],['cook',.6]],lu:[['bench',7],['lubed',3],['lift',2],['pin',6],['stars',night&&this.clear()?6:0],['noodle',2],['guitar',2],['warm',.8],['fridge',3]],eino:[['carve',5],['boat',8],['warm',3],['lift',1],['luwin',2],['boiler',3],['sauna',h>18&&h<23?5:.4],['barman',1.4],['cook',1.6],['rinse',.8]]}[id];
    if(h>=15&&h<15.12&&this.gymAt!==this.d+id){this.gymAt=this.d+id;return'gym'}
    const O={};for(const [n,w]of[...W,...P])O[n]=(O[n]||0)+w;let L=Object.entries(O).filter(([n,w])=>w>0&&n!==a.lastAct&&(!ACT[n]?.who||ACT[n].who.includes(id)));let r=Math.random()*L.reduce((s,[,w])=>s+w,0);for(const [n,w]of L)if((r-=w)<0){a.lastAct=n;if(n==='ctrl'){return'call'}return n}return null}
  nice(){const w=this.H.wx?.();return!w||!w.wet&&w.T>-12&&w.wind<12}
  clear(){const w=this.H.wx?.();return!w||w.cloud<.45&&!w.wet}
  // 两个人的事：找个闲着的伴
  idle(b){return b.st==='do'&&b.act&&!b.act.two&&!b.act.hide&&!b.q.length&&!b.mate&&this.kind(b.id)==='free'&&b.t>14&&!['sleep','change','shower','sauna','brush'].includes(b.act.id)&&b.room!=='ctrl'}
  pairUp(a,n){if(n==='visit')return this.visit(a);if(n==='pool'&&this.L.some(b=>b.act?.id==='pool'||b.next?.act.id==='pool'))return false;const B=this.L.filter(b=>b!==a&&this.idle(b)&&(n!=='chess'||a.id==='qin'||b.id==='qin'));if(!B.length)return false;const b=one(B);if(n==='chess'&&(this.taken('qin','c0',a)||this.taken('qin','c1',a)))return false;const [s,u]=ACT[n].sp,d=rn(...ACT[n].dur);a.mate=b;b.mate=a;b.q=[];this.want(a,n,{sp:s,dur:d});this.want(b,n,{sp:u,dur:d+rn(2,8)});this.H.on?.('pair',a,b,n);return true}
  // 串门：主人在自己屋里醒着，就过去坐坐
  visit(a){const B=this.L.filter(b=>b!==a&&this.idle(b)&&b.room===HOMEOF[b.id]&&HOMEOF[b.id]!==HOMEOF[a.id]&&(b.fit==='h'||b.fit==='d')&&!this.L.some(c=>c.mate&&c.room===b.room));if(!B.length||a.fit!=='h'&&a.fit!=='d')return false;const b=one(B),G={qin:['c0','c1'],vera:['arm','v0'],lin:['edgeL','c'],shen:['edgeR','c'],lu:['low','g1'],eino:['low','g1']}[b.id],d=rn(...ACT.visit.dur);a.mate=b;b.mate=a;
    this.go(a,this.place2('visit',HOMEOF[b.id],G[1],{guest:1,dur:d,dir:-1}));b.left=1e3;b.meet={sp:G[0],dur:d};this.H.on?.('pair',a,b,'visit');return true}
  place2(n,room,sp,o){const S=ROOMS[room].s[sp];return{act:{...ACT[n],room},room,sp,x:S[0],z:S[1],dir:S[2]||1,y:S[3]||0,o}}
  // —— 每一步 ——
  step(dt){this.t+=dt;{const h=this.H.hour(),j=((h-this.h+36)%24)-12;this.h=h;this.d=this.H.day();if(Math.abs(j)>.3)this.H.on?.('jump')}{const k=turn(this.h);if(this.tn==null)this.tn=k;else if(this.tn!==k){this.tn=k;this.H.on?.('shift',null,k,this.on)}}if(this.wash.t>0)this.wash.t-=dt;this.pool.step(dt);
    for(const a of this.L){a.s+=dt;a.bl-=dt;if(a.bl<-.14)a.bl=2.2+Math.random()*3.8;if(a.st==='go')this.walk(a,dt);else{a.t+=dt;
        // 有人敲门，起来招呼；钟点到了，手上的事放下
        if(a.meet&&a.mate?.room===a.room&&a.mate.st==='go'){const m=a.meet;a.meet=null;if(a.sp!==m.sp)this.go(a,this.place2('visit',a.room,m.sp,{host:1,dur:m.dur,dir:1}));else{a.act={...ACT.visit,room:a.room};a.t=0;a.left=m.dur;a.host=true}continue}
        a.left-=dt;const k=this.kind(a.id);if(k!==a.kd){a.kd=k;if(a.act?.id!=='duty'||k!=='duty')a.left=Math.min(a.left,a.act?.hide?20:rn(2,24))}if(a.left<=0)this.decide(a)}}}
  walk(a,dt){const p=a.path[0];if(!p){a.st='do';const n=a.next;a.next=null;if(!n){a.left=2;return}if(n.room==='ctrl'){a.room=a.at='ctrl';a.act=ACT.duty;a.sp='';a.left=n.o?.dur||(this.kind(a.id)==='duty'?40+Math.random()*80:rn(120,300));a.t=0;this.H.on?.('duty',a);return}this.begin(a,n);return}
    const v=({lu:1.55,lin:1.35,shen:1.2,eino:1.12,qin:1.12,vera:1})[a.id]*(a.fit==='p'||a.fit==='r'?.86:1)*(a.rush||1);
    // 从椅子上起来，走出控制室
    if(p.k==='wait'){p.t-=dt;if(p.t<=0||p.n&&this.H.gone?.(a.id)!==false)a.path.shift();p.n=1;return}
    if(p.k==='pop'){a.room=a.at=p.room;a.x=p.x;a.z=p.z;a.y=0;a.path.shift();this.H.on?.('pop',a);return}
    // 从门里出来、走进门里：朝着我们或背着我们，走两步
    if(p.k==='in'||p.k==='out'){const e=p.z-a.z,m=dt*1.3;a.face=p.k;a.f+=dt*9;a.fade=p.k==='in'?cl(1-(a.z-p.z)/1.2+.15,0,1):cl((13-a.z)/.55,0,1);if(Math.abs(e)<=m){a.z=p.z;a.fade=1;a.face='';a.path.shift()}else a.z+=Math.sign(e)*m;return}
    const dx=p.x-a.x,dz=p.z-a.z,l=Math.hypot(dx,dz*1.4),m=v*dt;if(a.y>0)a.y=Math.max(0,a.y-dt*2.4);if(Math.abs(dx)>.04)a.dir=dx<0?-1:1;a.open=p.open&&Math.abs(Math.abs(a.x)-ROOMS[a.room].w)<1?1:0;if(l<=m){a.x=p.x;a.z=p.z;a.open=0;a.path.shift();return}a.x+=dx/l*m;a.z+=dz/l*m;a.f+=m*8.2}
}
const T0=r=>ROOMS[r].hall;
// —— 弹子 ——  台面 2.68×1.28 米。球真的会滚、会撞、会落袋；轮流打，打不进就换人
const BW=1.29,BH=.59,BR=.032;
export class Pool{
  constructor(L){this.L=L;this.on=false;this.P=[];this.rack()}
  rack(){this.B=[{x:-.75,z:0,vx:0,vz:0,c:0}];let n=1;for(let i=0;i<4;i++)for(let j=0;j<=i;j++)this.B.push({x:.55+i*.062,z:(j-i/2)*.070,vx:0,vz:0,c:n++});this.st='aim';this.t=0;this.turn=0;this.in=0}
  join(a){if(!this.P.includes(a))this.P.push(a);if(this.P.length===2&&!this.on){this.on=true;this.rack()}}
  quit(a){this.P=this.P.filter(p=>p!==a);this.on=false}
  shooter(){return this.P[this.turn%this.P.length]}
  step(dt){if(!this.on||this.P.length<2)return;this.t+=dt;const B=this.B;if(this.st==='aim'){if(this.t>this.wait){this.st='hit';this.t=0}else if(this.wait==null)this.wait=3+Math.random()*3.4}
    else if(this.st==='hit'){if(this.t>.16&&!this.done){this.done=1;const w=B[0],T=B.slice(1).filter(b=>!b.out),t=T.length?T[Math.random()*T.length|0]:{x:0,z:0},a=Math.atan2(t.z-w.z,t.x-w.x)+(Math.random()-.5)*.07,v=1.7+Math.random()*1.5+(T.length>8?.9:0);w.vx=Math.cos(a)*v;w.vz=Math.sin(a)*v;this.in=0;this.L.H.on?.('cue')}if(this.t>.5){this.st='roll';this.t=0;this.done=0}}
    else if(this.st==='roll'){let mv=0;for(const b of B)mv+=Math.abs(b.vx)+Math.abs(b.vz);if(mv<.02||this.t>9){for(const b of B)b.vx=b.vz=0;if(B[0].out){B[0].out=0;B[0].x=-.75;B[0].z=0;this.in=0}if(!this.in)this.turn++;this.st='aim';this.t=0;this.wait=2.6+Math.random()*3.6;if(B.slice(1).every(b=>b.out)){const w=this.shooter();this.rack();this.L.H.on?.('won',w)}}}
    for(let k=0;k<4;k++){const h=dt/4;for(const b of B){if(b.out)continue;b.x+=b.vx*h;b.z+=b.vz*h;const s=Math.hypot(b.vx,b.vz);if(s>0){const f=Math.max(0,s-.55*h*1.1)/s;b.vx*=f;b.vz*=f}for(const px of[-BW,0,BW])for(const pz of[-BH,BH])if(Math.hypot(b.x-px,b.z-pz)<(px?.085:.068)){b.out=1;b.vx=b.vz=0;if(b.c)this.in++;this.L.H.on?.('pot')}if(b.out)continue;if(Math.abs(b.x)>BW-BR){b.x=Math.sign(b.x)*(BW-BR);b.vx*=-.78;if(s>.3)this.L.H.on?.('rail')}if(Math.abs(b.z)>BH-BR){b.z=Math.sign(b.z)*(BH-BR);b.vz*=-.78}}
      for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const p=B[i],q=B[j];if(p.out||q.out)continue;const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>=2*BR||!d)continue;const nx=dx/d,nz=dz/d,o=(2*BR-d)/2;p.x-=nx*o;p.z-=nz*o;q.x+=nx*o;q.z+=nz*o;const r=(p.vx-q.vx)*nx+(p.vz-q.vz)*nz;if(r>0){const e=r*.96;p.vx-=e*nx;p.vz-=e*nz;q.vx+=e*nx;q.vz+=e*nz;if(r>.25)this.L.H.on?.('click',null,Math.min(1,r))}}}}
  // 打球的人伏在台边，等着的人拄杆站在外头
  an(a,t){const me=this.on&&this.shooter()===a;if(me&&(this.st==='aim'&&this.t>.6||this.st==='hit')){const k=this.st==='hit'?(this.t<.12?'pa0':'pa1'):Math.sin(this.t*5)>.2?'pa0':'pa1';return[k,a.talk?'hs'+['n','t','u'][F(t*6)%3]:a.bl<0?'hsb':'hsn']}if(t%19>16&&!a.talk)return['ps2','hd'+(a.bl<0?'b':'n'),null,{stand:1}];return[t%4<1.6?'ps1':'ps0',a.talk===1?'hf'+['n','t','u'][F(t*6.4)%3]:a.bl<0?'hfb':'hfn',null,{stand:1}]}
}

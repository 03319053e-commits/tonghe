// 面板：起居。上面一张平面图，谁在哪间屋一眼看得见；下面六个人各一行，点“跟着”镜头就跟他走
import {h,put,add,btn,head,Px,tx} from './dom.js';
import {BY} from '../crew/cast.js';
import {rota,SHIFT,IDS,ROOMS} from '../home/index.js';
import {turn} from '../home/life.js';
const R=Math.round,F=Math.floor,pad=n=>String(n).padStart(2,'0');
// 平面图：走廊两边各五间
const ROW=[['roof','ctrl','lounge','pool','wash'],['laundry','qin','vera','ls','le']],NM={roof:'楼顶',ctrl:'控制室',lounge:'休息室',pool:'弹子房',wash:'洗漱间',laundry:'洗衣房',qin:'老秦',vera:'薇拉',ls:'小满 沈砚',le:'小陆 埃诺'};
export const homePanel={id:'home',title:'起居',build(app,ui){const H=ui.home,L=H.life,el=h('div');el.style.display='contents';const top=h('div.crt.g'),list=h('div.list.who');let box=[],dead=false;
  const plan=new Px(W=>W<250?118:126,(g,W,HH)=>{box=[];g.fillStyle='#0c1412';g.fillRect(0,0,W,HH);const n=5,gap=3,w=F((W-8-gap*(n-1))/n),x0=R((W-(w*n+gap*(n-1)))/2),ch=16,rh=F((HH-8-ch-gap*2)/2),y=[4,4+rh+gap+ch+gap],cy=4+rh+gap;
    // 走廊
    g.fillStyle='#182420';g.fillRect(x0,cy,w*n+gap*(n-1),ch);g.fillStyle='#24362f';g.fillRect(x0,cy,w*n+gap*(n-1),1);g.fillRect(x0,cy+ch-1,w*n+gap*(n-1),1);tx(g,'走廊',x0+4,cy+3,'#5d7a6c',10);box.push(['hall',x0,cy,w*n+gap*(n-1),ch]);
    ROW.forEach((r,j)=>r.forEach((id,i)=>{const x=x0+i*(w+gap),q=y[j],here=H.on?H.id===id:id==='ctrl',P=L.who(id),lit=id==='roof'?H.heli.st:P.length;g.fillStyle=lit?'#2a3b2f':'#141f1b';g.fillRect(x,q,w,rh);g.fillStyle=here?'#d8b878':'#3a5247';g.fillRect(x,q,w,1);g.fillRect(x,q+rh-1,w,1);g.fillRect(x,q,1,rh);g.fillRect(x+w-1,q,1,rh);g.fillStyle='#0c1412';g.fillRect(x+R(w/2)-5,j?q:q+rh-1,10,1);
      const t=NM[id];tx(g,w<46&&t.length>3?t.replace(' ','').slice(0,4):t,x+w/2,q+(j?rh-14:3),lit?'#c8d8c0':'#6d8a7a',w<46&&t.length>3?8:10,'center');box.push([id,x,q,w,rh])}));
    // 人：一人一个名牌色的小方块，跟着的那位亮着边
    for(const b of box){const P=L.who(b[0]);if(!P.length)continue;const hl=b[0]==='hall',n=P.length,two=!hl&&n*13-2>b[3]-6,s=hl||two?(b[4]<40?9:10):11,per=two?Math.ceil(n/2):n,rows=Math.ceil(n/per),y0=hl?b[2]+3:b[2]+(b[2]<cy?15:3)+F((b[4]-18-(rows*(s+2)-2))/2);P.forEach((a,i)=>{const r=F(i/per),k=Math.min(per,n-r*per),by=y0+r*(s+2),X=hl?R(b[1]+34+(b[3]-50)*Math.min(1,Math.max(0,a.x/37))):R(b[1]+b[3]/2-(k*(s+2)-2)/2)+(i%per)*(s+2);g.fillStyle=H.me===a.id?'#f0dca0':'#0b100e';g.fillRect(X-1,by-1,s+2,s+2);g.fillStyle=BY[a.id].c;g.fillRect(X,by,s,s);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(X,by,s,1);tx(g,BY[a.id].call.slice(-1),X+R(s/2),by+R((s-8)/2),'#f0e8cc',8,'center')})}
    if(H.heli.st){const b=box.find(b=>b[0]==='roof');g.fillStyle=F(performance.now()/500)&1?'#ff5038':'#5a2018';g.fillRect(b[1]+b[3]-6,b[2]+3,3,3)}},{label:'起居层平面图'});
  plan.c.style.cursor='pointer';plan.c.addEventListener('click',e=>{const [x,y]=plan.at(e),b=box.filter(b=>x>=b[1]&&x<b[1]+b[3]&&y>=b[2]&&y<b[2]+b[4])[0];if(!b)return;if(b[0]==='ctrl'){ui.close();H.back()}else H.go(b[0],null,1)});
  const A=IDS.map(id=>{const p=BY[id],t=h('div.s'),sh=h('span.s.d'),b=btn('跟着',()=>H.me===id&&!document.body.classList.contains('home')&&L.A[id].room!=='ctrl'?H.follow(id):H.follow(id),{cls:'dk'}),r=h('div.wh',{style:'--c:'+p.c},h('div.t',h('div.nm',h('span.tag',p.call),sh),t),b);list.append(r);return{id,t,sh,b,r}});
  const info=()=>{const h0=L.h,k=turn(h0),W=rota(L.rd),nx=[14,22,6][k],P=i=>W[i].map(q=>BY[q].call).join('、');put(top,h('div.l',`${pad(F(h0))}:${pad(F(h0%1*60))}　${SHIFT[k]}：${P(k)}`),h('div.s.d',`${nx}点换${SHIFT[(k+1)%3]}：${(k===2?rota(L.rd+1)[0]:W[(k+1)%3]).map(q=>BY[q].call).join('、')}。六个人两两一班，三班倒，三天一换。`));
    for(const a of A){const [w,d]=H.now(a.id),on=H.me===a.id;a.t.textContent=(w==='控制室'?'':w+'　')+d;const s=SHIFT[L.shiftOf(a.id)];if(a.sh.textContent!==s)a.sh.textContent=s;a.r.classList.toggle('on',on);a.b.setAttribute('aria-pressed',on)}
    bk.style.display=H.on?'':'none';no.style.display=H.me?'':'none'};
  const bk=btn('回控制室',()=>{ui.close();H.back()},{cls:'rd'}),no=btn('不跟着谁了',()=>{H.me=null;H.bar();H.cap(1);info()},{cls:'dk'}),hl=btn('去走廊',()=>H.go('hall',null,1),{cls:'dk',icon:'walk'});
  add(el,top,plan.el,list,h('div.row',hl,no,bk),h('div.note.s','点平面图上的屋子就进去看看，点“跟着”就一直跟着这个人：他换屋、上班、睡觉，镜头都跟着走。屋里也能拖动，点人聊天，点灯开关，点门出去。他们按当地的钟点过日子，天气也是真的；没人看的时候照样过。'));
  info();const tm=setInterval(()=>{if(dead)return;info();plan.draw()},1000);return{el,update:info,close(){dead=true;clearInterval(tm);plan.stop()}}}};

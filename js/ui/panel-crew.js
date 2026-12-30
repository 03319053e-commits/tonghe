// 面板：人员名册
import {h,put,add,btn,head} from './dom.js';
import {CAST,BY,WEAR,doing} from '../crew/cast.js';
import {face,FW,FH} from '../crew/faces.js';
import {hm,loc} from '../data/words.js';
import {here} from '../crew/era.js';
export const crew={id:'crew',title:'人员名册',build(app,ui){const el=h('div');el.style.display='contents';const C=ui.scene.crew,top=h('div.crt.g'),list=h('div.list'),log=h('div.paper.log',{role:'log','aria-live':'off'}),sw=h('span');let dead=false;const A=[];
  for(const p of CAST){const c=h('canvas',{role:'img','aria-label':p.name+'的像'});c.width=FW;c.height=FH;const g=c.getContext('2d'),F=[0,1,2,3,4,5].map(s=>new ImageData(face(ui.scene.L,p.id,s,p.c),FW,FH));g.putImageData(F[0],0,0);const now=h('div.s'),on=h('div.s.d'),meal=h('div.s.d'),say=h('div.say',{role:'status'});const o={p,g,F,now,on,meal,say,bl:2+Math.random()*4,txt:'',n:0,st:0};A.push(o);
    const talk=()=>{const s=C.poke(p.id);if(!s)return;o.txt=s;o.n=0;say.textContent='';say.classList.add('on')};
    list.append(h('div.card',{style:`--c:${p.c}`},h('button.pic',{type:'button','aria-label':'和'+p.name+'说话',onclick:talk},c),h('div.t',h('div.nm',h('span.tag',p.name),h('span.d',p.role)),h('div.s.d',p.age+'。常在：'+p.seat),h('div.s','爱好：'+p.like+'。'),h('div.s','习惯：'+p.habit+'。'),now,on,p.id==='cat'?meal:null),say,h('div.row',btn(p.id==='cat'?'摸一下':'聊两句',talk,{cls:'dk'}),p.id==='cat'?btn('喂一顿',()=>{ui.cat.feed();setTimeout(info,60)},{cls:'rd'}):null)))}
  const info=()=>{const pl=app.place,o=app.off,t=Date.now();put(top,h('div.l','在册六人，猫一只'),h('div.s.d',`他们那边是 ${here(t,o).text}，收的是四十五年以后${pl?.name||''} ${hm(t,o)} 的天气。点他们的像，或者在屋里直接点人，都能聊两句。衣服跟着外面的气温换。`));const H=loc(t,o).getUTCHours();const w=ui.scene.wearing??1,M=ui.cat.list(),B=ui.scene.folk;for(const a of A){a.now.textContent='此刻：'+doing(a.p,H)+'。';a.on.textContent='穿着：'+WEAR[a.p.id][w]+'。';if(a.p.id==='cat')a.meal.textContent=(M.length?`今天吃了${M.length}顿：`+M.map(([t,by])=>`${t} ${by==='you'?'你':BY[by].call}喂的`).join('，'):'今天还没吃')+'。'+(B.kitty.st==='eat'?'正在吃。':B.bowl.amt>.05?'碗里有饭。':'碗是空的。')}};
  const ctl=()=>put(sw,btn(C.on?'闲聊：开':'闲聊：关',()=>{C.set(!C.on);ctl()},{cls:'dk',pressed:C.on}));
  const logs=()=>{if(dead)return;const L=C.log.slice(-24);put(log,...(L.length?L.map(x=>h('div',h('span.w',{style:'color:'+BY[x.w].c},BY[x.w].call),x.s)):[h('div.d','还没有人说过话。他们大概每隔半分钟到一分钟聊几句。')]))};
  let tm=setInterval(()=>{for(const a of A){a.bl-=.09;let s=0;if(a.n<a.txt.length){const ch=[...a.txt];a.n=Math.min(ch.length,a.n+2);a.say.textContent=ch.slice(0,a.n).join('');a.k=(a.k||0)+1;s=a.txt.includes('！')?[5,5,4,4][a.k%4]:[2,2,3,0][a.k%4];if(a.k%2)ui.voice(a.p.id,a.txt,a.n)}else if(a.bl<0){s=1;if(a.bl<-.12)a.bl=2.5+Math.random()*4}if(s!==a.st){a.st=s;a.g.putImageData(a.F[s],0,0)}}},90);
  info();ctl();logs();C.onlog=logs;
  add(el,top,list,head('刚才说过的话'),log,h('div.row',btn('翻值班记录',()=>ui.open('log'),{cls:'dk',icon:'log'}),sw),h('div.note.s','人物、机构和底下那台机器都是虚构的。各地的掌故是真事，照八十年代初的说法讲，所以有些“眼下”“到现在”，如今已经不是了；他们提到的 1992 年以后的天气，是真实的纪录；芬兰语词和天气道理也是真的；猫的话是猜的。'));
  return{el,update:info,close(){dead=true;clearInterval(tm);C.onlog=null}}}};

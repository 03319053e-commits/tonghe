// 台词怎么写。每段话：编号 | 条件 | 权重 | 谁:说什么 | 谁:说什么……
// 说话的样子：小陆是话痨，一口气说到底，不带标点；薇拉爱讲故事，绕一大圈再绕回来；沈砚讲究条理；小满说得轻；
// 老秦几个字；埃诺一两个字。句尾是“——”表示被人打断
// {…} 由 talk.js 按当时的实况填数。条件里的 c 见 main.js 的 crewCtx()
const all=()=>true;
export const L=(id,when,w,...t)=>({id,when:when||all,w,t:t.map(s=>{const i=s.indexOf(':');return[s.slice(0,i),s.slice(i+1)]}),any:!when});
// 离某处多少公里以内、在哪个国家
const R=Math.PI/180;
export const km=(c,la,lo)=>{const d=Math.sin((la-c.lat)*R/2)**2+Math.cos(la*R)*Math.cos(c.lat*R)*Math.sin((lo-c.lon)*R/2)**2;return 12742*Math.asin(Math.sqrt(d))};
export const near=(la,lo,r=45)=>c=>km(c,la,lo)<r;
export const cc=(...k)=>c=>k.includes(c.cc);
export const rg=(k,v)=>c=>!!c.vw&&c.vw.rg===k&&(v==null||c.vw.v===v);
export const or=(...f)=>c=>f.some(x=>x(c));
// 站里的日历（比那一头早四十五年）到了哪天：c.sn 是 19811227 这样的数
export const from=a=>c=>c.sn>=a,till=b=>c=>c.sn<=b,span=(a,b)=>c=>c.sn>=a&&c.sn<=b,mo=(...m)=>c=>m.includes(c.mo);
// 一年里的某几天：day('12-10','01-02') 可以跨年
export const day=(a,b=a)=>c=>a<=b?c.md>=a&&c.md<=b:c.md>=a||c.md<=b;
// 一个地方的掌故。每条：[门类, 附加条件（可省）, 谁:说什么……]
// 门类：h 从前的事  p 政治  n 山水草木  e 买卖和手艺  m 音乐  w 站里抄过的、那一头的天气  s 地名
export const WORLD=[];
export const at=(id,when,w,list)=>list.forEach((a,i)=>{const f=typeof a[1]==='function'?a[1]:null,s=a.slice(f?2:1);WORLD.push({...L(id+(i+1),f?c=>when(c)&&f(c):when,w,...s),k:a[0],z:id})});
// 地点有大有小：城里的事先说，再说国家的，最后才是一带山水的
export const CITY=6,LAND=4,WIDE=2.4;

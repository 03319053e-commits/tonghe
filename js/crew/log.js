// 值班记录：一本一直翻着的本子。天气按整点和半点抄一次，人说的话随说随记，换地方、喂猫、筛到预警也写一笔。
// 梦里的话记在同一个本子上，用另一种颜色的笔（薇拉的习惯）。只存在这台设备上
// 种类：on 接班  go 换地方  wx 天气  warn 预警  cat 喂猫  say 说话（r 在哪间屋）  duty 换班  obs 你抄的报  dream 梦的名字  door 气密门后面  dsay 梦里说话
import {store} from '../data/api.js';
const KEEP=240;
export const Log={A:store.get('log',[]),subs:new Set(),now:()=>({t:Date.now(),o:0,p:''}),
  put(k,s,w,x){if(!s)return;const n=this.now();this.A.push({k,s,...(w?{w}:{}),...x,...n});if(this.A.length>KEEP)this.A.splice(0,this.A.length-KEEP);clearTimeout(this.tm);this.tm=setTimeout(()=>this.save(),1200);for(const f of this.subs)f()},
  save(){store.set('log',this.A)},clear(){this.A=[];this.save();for(const f of this.subs)f()},
  on(f){this.subs.add(f);return()=>this.subs.delete(f)}};

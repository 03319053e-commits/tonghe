// 巡回值守：从全球站网里挑下一站。挑法只看真实的太阳高度和当时的天气
import {CITIES} from '../data/api.js';
import {sun} from '../data/astro.js';
import {isRain,isSnow,isSleet} from '../data/words.js';
import {pickRegion} from '../view/where.js';
export const TOURS=[['none','不换'],['all','各地轮流'],['dusk','追黄昏'],['wet','追雨雪']];
// seen：最近去过的地名；wd：全球站网此刻的天气（可能没有）
export function nextStop(mode,wd,seen=[],now=Date.now(),R=Math.random){const L=CITIES.map((c,i)=>{const w=wd?.[i]||null,e=sun(now,c.lat,c.lon).elev;return{...c,e,wet:!!w&&(isRain(w.c)||isSnow(w.c)||isSleet(w.c)||w.c>=95),rg:pickRegion({...c,elev:w?.e??null}).rg}});
  // 先挑没去过的；都去过了就从最久没去的里挑，绝不去不合条件的地方凑数
  const old=c=>{const i=seen.indexOf(c.name);return i<0?99:i},pick=q=>{const a=q.filter(c=>old(c)>=14);if(a.length||q.length<2)return a.length?a:q;const b=q.filter(c=>old(c)>0).sort((x,y)=>old(y)-old(x));return b.slice(0,Math.max(1,b.length>>1))};let P=[];
  if(mode==='dusk'){const B=[[-5,6],[-8,10],[-12,16]].map(([a,b])=>L.filter(c=>c.e>a&&c.e<b)),q=B.find(q=>q.some(c=>old(c)>=14))||B.find(q=>q.length>1)||B.find(q=>q.length);if(q)P=pick(q)}else if(mode==='wet')P=pick(L.filter(c=>c.wet));
  if(!P.length)P=pick(L);
  // 尽量换一种景观
  const last=seen.slice(0,3).map(n=>L.find(c=>c.name===n)?.rg),fresh=P.filter(c=>!last.includes(c.rg));if(fresh.length)P=fresh;const c=P[Math.floor(R()*P.length)];return{name:c.name,lat:c.lat,lon:c.lon,cc:c.cc}}

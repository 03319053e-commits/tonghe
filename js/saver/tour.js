// 巡回值守：从全球站网里挑下一站。挑法只看真实的太阳高度和当时的天气
import {CITIES} from '../data/api.js';
import {sun} from '../data/astro.js';
import {isRain,isSnow,isSleet} from '../data/words.js';
import {pickRegion} from '../view/where.js';
export const TOURS=[['none','不换'],['all','各地轮流'],['dusk','追黄昏'],['wet','追雨雪']];
// seen：最近去过的地名；wd：全球站网此刻的天气（可能没有）
export function nextStop(mode,wd,seen=[],now=Date.now(),R=Math.random){const L=CITIES.map((c,i)=>{const w=wd?.[i]||null,e=sun(now,c.lat,c.lon).elev;return{...c,e,wet:!!w&&(isRain(w.c)||isSnow(w.c)||isSleet(w.c)||w.c>=95),rg:pickRegion({...c,elev:w?.e??null}).rg}});
  const ok=c=>!seen.slice(0,14).includes(c.name);let P=L.filter(ok);if(mode==='dusk'){for(const [a,b]of[[-5,6],[-8,10],[-12,16]]){const q=P.filter(c=>c.e>a&&c.e<b);if(q.length){P=q;break}}}else if(mode==='wet'){const q=P.filter(c=>c.wet);if(q.length)P=q}
  if(!P.length)P=L;// 尽量换一种景观
  const last=seen.slice(0,3).map(n=>L.find(c=>c.name===n)?.rg),fresh=P.filter(c=>!last.includes(c.rg));if(fresh.length)P=fresh;const c=P[Math.floor(R()*P.length)];return{name:c.name,lat:c.lat,lon:c.lon,cc:c.cc}}

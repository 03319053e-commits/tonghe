// METAR 报文解码（只取常用组）
const PH={DZ:'毛毛雨',RA:'雨',SN:'雪',SG:'米雪',IC:'冰针',PL:'冰粒',GR:'冰雹',GS:'霰',UP:'不明降水',BR:'轻雾',FG:'雾',FU:'烟',VA:'火山灰',DU:'浮尘',SA:'扬沙',HZ:'霾',PY:'喷雾',PO:'尘卷',SQ:'飑',FC:'漏斗云',SS:'沙暴',DS:'尘暴'},DS={MI:'浅薄',PR:'部分',BC:'碎片状',DR:'低吹',BL:'高吹',SH:'阵性',TS:'雷暴',FZ:'冻'},CC={FEW:'少云',SCT:'疏云',BKN:'多云',OVC:'阴',NSC:'无重要云',SKC:'碧空',CLR:'碧空',NCD:'未测到云',VV:'垂直能见度'};
export function decodeMetar(raw,ref=Date.now()){
  if(!raw)return null;const s=raw.replace(/^(METAR|SPECI)\s+/,'').replace(/\s(TEMPO|BECMG|NOSIG|RMK)\b[\s\S]*$/,'').trim();const o={raw:raw.trim(),clouds:[],wx:[]};
  const t=s.match(/\b(\d{2})(\d{2})(\d{2})Z\b/);if(t){const r=new Date(ref);let ms=Date.UTC(r.getUTCFullYear(),r.getUTCMonth(),+t[1],+t[2],+t[3]);if(ms-ref>864e5*2)ms=Date.UTC(r.getUTCFullYear(),r.getUTCMonth()-1,+t[1],+t[2],+t[3]);else if(ref-ms>864e5*20)ms=Date.UTC(r.getUTCFullYear(),r.getUTCMonth()+1,+t[1],+t[2],+t[3]);o.t=ms}
  o.icao=(s.match(/^([A-Z][A-Z0-9]{3})\b/)||[])[1];
  const w=s.match(/\b(\d{3}|VRB)P?(\d{2,3})(?:G(\d{2,3}))?(KT|MPS|KMH)\b/);if(w){const k={KT:.514444,MPS:1,KMH:1/3.6}[w[4]];o.wdir=w[1]==='VRB'?null:+w[1];o.vrb=w[1]==='VRB';o.wspd=+w[2]*k;o.gust=w[3]?+w[3]*k:null;if(+w[2]===0)o.wdir=null}
  if(/\bCAVOK\b/.test(s)){o.vis=10;o.visMin=true;o.cavok=true}else{const m=s.match(/\s(\d{4})(?:NDV)?(?=\s)/),q=s.match(/\s(M|P)?(?:(\d+)\s)?(\d+)(?:\/(\d+))?SM\b/);if(m){o.vis=+m[1]===9999?10:+m[1]/1000;o.visMin=+m[1]===9999}else if(q){o.vis=((+q[2]||0)+(q[4]?+q[3]/+q[4]:+q[3]))*1.609344;if(q[2]&&!q[4])o.vis=+q[3]*1.609344;o.visMin=q[1]==='P'||o.vis>=16}}
  const p=s.match(/\s(M?\d{2})\/(M?\d{2})?(?=\s|$)/);const n=x=>x==null?null:(x[0]==='M'?-x.slice(1):+x)||0;if(p){o.temp=n(p[1]);o.dew=n(p[2])}
  const Q=s.match(/\bQ(\d{4})\b/),A=s.match(/\bA(\d{4})\b/);o.qnh=Q?+Q[1]:A?+A[1]/100*33.8639:null;
  for(const m of s.matchAll(/\s(\+|-|VC)?((?:MI|PR|BC|DR|BL|SH|TS|FZ)?(?:(?:DZ|RA|SN|SG|IC|PL|GR|GS|UP|BR|FG|FU|VA|DU|SA|HZ|PY|PO|SQ|FC|SS|DS)*))(?=\s|$)/g)){const c=m[2];if(!c||c.length%2)continue;const L=c.match(/../g);if(!L.every(x=>PH[x]||DS[x]))continue;o.wx.push((m[1]==='+'?'强':m[1]==='-'?'弱':m[1]==='VC'?'附近有':'')+L.filter(x=>DS[x]).map(x=>DS[x]).join('')+L.filter(x=>PH[x]).map(x=>PH[x]).join('夹'))}
  for(const m of s.matchAll(/\b(FEW|SCT|BKN|OVC|VV)(\d{3})(CB|TCU)?/g))o.clouds.push({k:m[1],zh:CC[m[1]],h:Math.round(+m[2]*30.48),cb:m[3]});const nc=s.match(/\b(NSC|SKC|CLR|NCD)\b/);if(nc)o.clouds.push({k:nc[1],zh:CC[nc[1]]});
  if(o.temp!=null&&o.dew!=null)o.rh=100*Math.exp(17.625*o.dew/(243.04+o.dew))/Math.exp(17.625*o.temp/(243.04+o.temp));
  return o}
export const wxText=o=>!o?'—':o.wx.length?o.wx.join('、'):o.cavok?'天气良好':(o.clouds[0]?o.clouds[o.clouds.length-1].zh:'—');

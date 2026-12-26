// 天气代码、风、量级的中文说法（WMO 4677 子集，Open-Meteo 采用）
export const WMO={0:['晴','晴'],1:['晴间少云','少云'],2:['多云','多云'],3:['阴','阴'],45:['雾','雾'],48:['冻雾结凇','冻雾'],51:['小毛毛雨','毛毛雨'],53:['毛毛雨','毛毛雨'],55:['大毛毛雨','毛毛雨'],56:['冻毛毛雨','冻雨'],57:['强冻毛毛雨','冻雨'],61:['小雨','小雨'],63:['中雨','中雨'],65:['大雨','大雨'],66:['小冻雨','冻雨'],67:['强冻雨','冻雨'],68:['小雨夹雪','雨夹雪'],69:['雨夹雪','雨夹雪'],71:['小雪','小雪'],73:['中雪','中雪'],75:['大雪','大雪'],77:['米雪','米雪'],80:['小阵雨','阵雨'],81:['阵雨','阵雨'],82:['强阵雨','强阵雨'],83:['小阵性雨夹雪','雨夹雪'],84:['阵性雨夹雪','雨夹雪'],85:['小阵雪','阵雪'],86:['强阵雪','强阵雪'],95:['雷暴','雷暴'],96:['雷暴伴冰雹','雷暴雹'],99:['强雷暴伴冰雹','雷暴雹']};
export const wx=c=>WMO[c]?.[0]??'未知',wxs=c=>WMO[c]?.[1]??'未知';
export const isRain=c=>(c>=51&&c<=67)||(c>=80&&c<=82)||c>=95,isSnow=c=>(c>=71&&c<=77)||c===85||c===86,isSleet=c=>c===68||c===69||c===83||c===84;
// 0 无 1 弱 2 中 3 强
export const wxAmt=c=>({51:1,53:1,55:2,56:1,57:2,61:1,63:2,65:3,66:1,67:3,68:1,69:2,83:1,84:2,71:1,73:2,75:3,77:1,80:1,81:2,82:3,85:1,86:3,95:2,96:3,99:3})[c]||0;
export const icon=(c,night)=>c===0?(night?'moon':'sun'):c<=2?(night?'moonc':'sunc'):c===3?'cloud':c<50?'fog':isSnow(c)||isSleet(c)?'snow':c>=95?'storm':c===56||c===57||c===66||c===67?'ice':'rain';
const D8=['北','东北','东','东南','南','西南','西','西北'],D16=['北','北东北','东北','东东北','东','东东南','东南','南东南','南','南西南','西南','西西南','西','西西北','西北','北西北'];
export const dir8=d=>d==null?'—':D8[Math.round(d/45)%8],dir16=d=>d==null?'—':D16[Math.round(d/22.5)%16];
const BF=[.3,1.6,3.4,5.5,8,10.8,13.9,17.2,20.8,24.5,28.5,32.7],BN=['无风','软风','轻风','微风','和风','清劲风','强风','疾风','大风','烈风','狂风','暴风','飓风'];
export const bft=v=>{if(v==null)return null;let i=0;while(i<12&&v>=BF[i])i++;return i},bftName=v=>BN[bft(v)]??'—';
export const sgn=(v,n=1)=>v==null||!isFinite(v)?'—':(v>0&&+v.toFixed(n)!==0?'+':v<0&&+v.toFixed(n)!==0?'−':'')+Math.abs(v).toFixed(n);
// 温度范围：相差很小时保留一位小数，免得写成“+5 至 +5”
export const span=(a,b,j=' 至 ')=>{const n=Math.round(a)===Math.round(b)?1:0;return sgn(a,n)+j+sgn(b,n)};
export const num=(v,n=0)=>v==null||!isFinite(v)?'—':v.toFixed(n);
export const visText=v=>v==null?'—':v<1?Math.round(v*1000/10)*10+' m':v>=10?Math.round(v)+' km':v.toFixed(1)+' km';
export const pad=n=>String(n).padStart(2,'0');
// 站点当地时间：时间戳 + 偏移秒
export const loc=(ms,off)=>new Date(ms+off*1000);
export const hm=(ms,off)=>{if(ms==null||!isFinite(ms))return'—';const d=loc(ms,off);return pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())};
export const md=(ms,off)=>{const d=loc(ms,off);return(d.getUTCMonth()+1)+'月'+d.getUTCDate()+'日'};
export const WK='日一二三四五六';
export const wk=(ms,off)=>'周'+WK[loc(ms,off).getUTCDay()];
export const ago=ms=>{const m=Math.max(0,Math.round((Date.now()-ms)/60000));return m<1?'刚刚':m<60?m+' 分钟前':m<1440?Math.floor(m/60)+' 小时'+(m%60?' '+m%60+' 分':'')+'前':Math.floor(m/1440)+' 天前'};
export const coord=(la,lo)=>`${Math.abs(la).toFixed(2)}°${la>=0?'N':'S'} ${Math.abs(lo).toFixed(2)}°${lo>=0?'E':'W'}`;

// 首次打开时按浏览器时区猜一个城市，不读取定位
const Z=`Europe/Helsinki|赫尔辛基|60.17|24.94|FI
Europe/Mariehamn|赫尔辛基|60.17|24.94|FI
Europe/Stockholm|斯德哥尔摩|59.33|18.07|SE
Europe/Oslo|奥斯陆|59.91|10.75|NO
Arctic/Longyearbyen|朗伊尔城|78.22|15.65|SJ
Europe/Copenhagen|哥本哈根|55.68|12.57|DK
Atlantic/Reykjavik|雷克雅未克|64.15|-21.94|IS
Europe/Tallinn|塔林|59.44|24.75|EE
Europe/Riga|里加|56.95|24.11|LV
Europe/Vilnius|维尔纽斯|54.69|25.28|LT
Europe/London|伦敦|51.51|-0.13|GB
Europe/Dublin|都柏林|53.35|-6.26|IE
Europe/Paris|巴黎|48.86|2.35|FR
Europe/Berlin|柏林|52.52|13.40|DE
Europe/Amsterdam|阿姆斯特丹|52.37|4.90|NL
Europe/Brussels|布鲁塞尔|50.85|4.35|BE
Europe/Zurich|苏黎世|47.37|8.54|CH
Europe/Vienna|维也纳|48.21|16.37|AT
Europe/Prague|布拉格|50.08|14.44|CZ
Europe/Warsaw|华沙|52.23|21.01|PL
Europe/Budapest|布达佩斯|47.50|19.04|HU
Europe/Rome|罗马|41.90|12.50|IT
Europe/Madrid|马德里|40.42|-3.70|ES
Europe/Lisbon|里斯本|38.72|-9.14|PT
Europe/Athens|雅典|37.98|23.73|GR
Europe/Bucharest|布加勒斯特|44.43|26.10|RO
Europe/Sofia|索非亚|42.70|23.32|BG
Europe/Kyiv|基辅|50.45|30.52|UA
Europe/Moscow|莫斯科|55.75|37.62|RU
Europe/Istanbul|伊斯坦布尔|41.01|28.98|TR
Asia/Shanghai|北京|39.90|116.40|CN
Asia/Chongqing|重庆|29.56|106.55|CN
Asia/Urumqi|乌鲁木齐|43.80|87.60|CN
Asia/Hong_Kong|香港|22.30|114.17|HK
Asia/Macau|澳门|22.20|113.55|MO
Asia/Taipei|台北|25.03|121.57|TW
Asia/Tokyo|东京|35.68|139.69|JP
Asia/Seoul|首尔|37.57|126.98|KR
Asia/Singapore|新加坡|1.35|103.82|SG
Asia/Kuala_Lumpur|吉隆坡|3.14|101.69|MY
Asia/Bangkok|曼谷|13.76|100.50|TH
Asia/Ho_Chi_Minh|胡志明市|10.82|106.63|VN
Asia/Jakarta|雅加达|-6.20|106.85|ID
Asia/Manila|马尼拉|14.60|120.98|PH
Asia/Kolkata|新德里|28.61|77.21|IN
Asia/Dubai|迪拜|25.20|55.27|AE
Asia/Almaty|阿拉木图|43.24|76.89|KZ
Asia/Novosibirsk|新西伯利亚|55.03|82.92|RU
Asia/Yakutsk|雅库茨克|62.03|129.73|RU
Australia/Sydney|悉尼|-33.87|151.21|AU
Australia/Melbourne|墨尔本|-37.81|144.96|AU
Pacific/Auckland|奥克兰|-36.85|174.76|NZ
America/New_York|纽约|40.71|-74.01|US
America/Toronto|多伦多|43.65|-79.38|CA
America/Chicago|芝加哥|41.88|-87.63|US
America/Denver|丹佛|39.74|-104.99|US
America/Los_Angeles|洛杉矶|34.05|-118.24|US
America/Vancouver|温哥华|49.28|-123.12|CA
America/Anchorage|安克雷奇|61.22|-149.90|US
America/Sao_Paulo|圣保罗|-23.55|-46.63|BR
America/Argentina/Buenos_Aires|布宜诺斯艾利斯|-34.60|-58.38|AR
America/Mexico_City|墨西哥城|19.43|-99.13|MX
Africa/Cairo|开罗|30.04|31.24|EG
Africa/Johannesburg|约翰内斯堡|-26.20|28.05|ZA`;
export function guess(){let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}const l=Z.split('\n').map(s=>s.split('|'));const r=l.find(x=>x[0]===z)||(z==='Asia/Calcutta'?l.find(x=>x[0]==='Asia/Kolkata'):null)||(z==='Europe/Kiev'?l.find(x=>x[0]==='Europe/Kyiv'):null);return r?{name:r[1],lat:+r[2],lon:+r[3],cc:r[4]}:{name:'索丹屈莱',lat:67.42,lon:26.59,cc:'FI'}}

// 站点 → 时区。搜索到的地方自带时区名；常用站点查这张表；都没有才按经度估
const EXTRA='Asia/Shanghai:乌鲁木齐,上海,广州,成都,拉萨,哈尔滨,漠河|Asia/Tokyo:札幌|Asia/Ulaanbaatar:乌兰巴托|Asia/Ust-Nera:奥伊米亚康|Asia/Krasnoyarsk:诺里尔斯克|Europe/Moscow:圣彼得堡,摩尔曼斯克|Europe/Helsinki:索丹屈莱,奥卢|Europe/Oslo:特罗姆瑟|Africa/Lagos:拉各斯|Africa/Nairobi:内罗毕|Africa/Johannesburg:开普敦|Asia/Tehran:德黑兰|Asia/Kolkata:孟买|Australia/Darwin:达尔文|Pacific/Auckland:惠灵顿|America/Anchorage:费尔班克斯|America/Toronto:蒙特利尔|America/Nuuk:努克|America/Bogota:波哥大|America/Lima:利马|America/Argentina/Ushuaia:乌斯怀亚|Pacific/Honolulu:火奴鲁鲁|Antarctica/McMurdo:麦克默多站|Antarctica/Vostok:东方站';
let M=null;const names=()=>{if(M)return M;M={};for(const l of Z.split('\n')){const[z,n]=l.split('|');M[n]??=z}for(const g of EXTRA.split('|')){const i=g.lastIndexOf(':');for(const n of g.slice(i+1).split(','))M[n]=g.slice(0,i)}return M};
export const tzOf=p=>p?.tz||names()[p?.name]||null;
const memo=new Map();
// 时区名 → 此刻比世界时快多少秒（自动含夏令时）
export function tzOff(z,ms=Date.now()){if(!z)return null;const k=z+Math.floor(ms/6e4);if(memo.has(k))return memo.get(k);let v=null;try{const q={};for(const p of new Intl.DateTimeFormat('en-US',{timeZone:z,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(ms))q[p.type]=+p.value;v=(Date.UTC(q.year,q.month-1,q.day,q.hour,q.minute)-Math.floor(ms/6e4)*6e4)/1000}catch{}if(memo.size>200)memo.clear();memo.set(k,v);return v}

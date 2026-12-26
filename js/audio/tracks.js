// 曲目表。全部为本站原创，源码在 tools/music。tags 供“随天气选曲”使用
// bpm 是写曲子时定的速度，屏保里的灯和人按它打拍子
const BPM=[66,104,74,63,92,58,84,60,150,138,62,122,138,110,90,148,126,100,88];
// 拍子不是一拍一拍走的几首。pat：一小节里各组有几拍；poly：谁数哪个圈 [几拍一圈, 错开几拍, 第几拍加入, 几拍重新对齐]
const METER={7:{poly:{lin:[1.25,0,16,16],vera:[1.75,.75,32,16]}},9:{pat:[3]},16:{pat:[1,1,1.5]},17:{pat:[1.5,1.5,1.5,1]},18:{poly:{lin:[3,0,0],vera:[4,0,20],qin:[5,0,60],shen:[7,0,98]}}};
const T=(n,f,name,note,dur,tags)=>({id:'t'+n,name,note,bpm:BPM[n-1],...METER[n],src:`assets/audio/${f}.mp3`,dur,tags:tags.split(' ')});
export const TRACKS=[
 T(1,'01-chenguang','混凝土晨光','钢琴、弦乐、人声。天亮得很慢。',185,'dawn day calm snow'),
 T(2,'02-saomiaoxian','扫描线','琶音合成器，104 拍。天线转一圈，换一个和弦。',197,'day dusk clear night'),
 T(3,'03-yeban','夜班','电钢琴、低音提琴、颤音琴。后半夜，茶凉了。',179,'night calm rain'),
 T(4,'04-xueyuan','雪原','弦乐、钢片琴、人声，三拍子。',204,'snow cold dusk day'),
 T(5,'05-sihaojizu','四号机组','金属打击与低音脉冲。地下的锅炉房。',176,'storm cold night'),
 T(6,'06-duanbo','短波','特雷门琴独奏，背景里有人在发报。',194,'night fog rain'),
 T(7,'07-jiguang','极光','调频钟声与玻璃长音，五拍对七拍。',204,'aurora night clear cold'),
 T(8,'08-juhuan','巨环','合唱、铜管、定音鼓。写给没建完的东西。',168,'day fog dusk'),
 T(9,'09-chaxie','茶歇','手风琴圆舞曲，拨弦伴奏。炉子上水开了。',132,'day calm rain dusk'),
 T(10,'10-baofengxue','暴风雪','弦乐固定音型与大鼓，138 拍。',171,'storm snow'),
 T(11,'11-lingchensandian','凌晨三点','单簧管、颤音琴、大提琴，慢板。暖气片隔一阵敲几下。',174,'night calm snow small'),
 T(12,'12-diliubei','第六杯','尼龙弦吉他和长笛，波萨诺瓦。写给埃诺的咖啡。',153,'day clear hot calm'),
 T(13,'13-nuanqipian','暖气片','电钢琴和颤音琴，五拍子。节奏是暖气片自己敲出来的。',161,'night dusk cold rain'),
 T(14,'14-xiangwei','相位','两条琶音，一条十六步，一条十二步，越走越错开。',192,'night clear dusk'),
 T(15,'15-huibo','回波','琶音合成器，附点延迟。发出去的声音一层层传回来。',184,'rain fog night'),
 T(16,'16-shujulianlu','数据链路','八分之七拍，二、二、三。电传机当打击乐。',145,'day clear calm'),
 T(17,'17-xuedesuanshu','雪的算术','八分之十一拍，三、三、三、二。钢片琴和马林巴互相数数。',233,'snow day dawn clear'),
 T(18,'18-guidao','轨道','三、四、五、七拍四条圈同时转，隔很久才碰一次头。',262,'aurora night clear'),
 T(19,'19-jifeng','季风','八分之十二拍，二和三叠着走。拇指琴、手鼓、长笛，写给热的地方。',176,'hot rain storm')
];

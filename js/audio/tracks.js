// 曲目表。全部为本站原创，源码在 tools/music。tags 供“随天气选曲”使用
const T=(n,f,name,note,dur,tags)=>({id:'t'+n,name,note,src:`assets/audio/${f}.mp3`,dur,tags:tags.split(' ')});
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
 T(10,'10-baofengxue','暴风雪','弦乐固定音型与大鼓，138 拍。',171,'storm snow')
];

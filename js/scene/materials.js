// 材质编号：场景生成器与网页端共用
export const M={
  // 室外
  CONC:1,CONC2:2,SNOW:3,NEEDLE:4,TRUNK:5,STEEL:6,WINL:7,GLASS:8,RUST:9,ROAD:10,LAMPX:11,BARK:12,WHITE:13,WOOD:14,OLIVE:15,
  // 室内
  WALLC:20,GREENP:21,DARKM:22,CREAM:23,FLOOR:24,WOODB:25,BRASS:26,BLACK:27,PAPER:28,REDP:29,DIAL:30,SKIN:31,NAVY:32,KHAKI:33,FELT:34,LEAF:35,WHITEP:36,SIGNY:37,FUR:38,CHROME:39,HAIR:40,CARD:41,TEAL:42,
  // 自发光（s 为强度）
  E_AMBER:50,E_GREEN:51,E_RED:52,E_WARM:53,E_COOL:54,E_BLUE:55
};
// 反照率（sRGB）
// 灰、军绿、藏红三样打底，别的颜色都压到很低；发光的只有琥珀、磷绿和一点红
export const ALB={
  1:'#a3a69f',2:'#7f8480',3:'#e4e9e6',4:'#2f463f',5:'#483c33',6:'#727b79',7:'#ffffff',8:'#3f4a4c',9:'#7d3230',10:'#a5aca8',11:'#ffffff',12:'#6f5140',13:'#cfd2c9',14:'#665440',15:'#575e48',
  20:'#959990',21:'#566a5c',22:'#424a48',23:'#aca68e',24:'#7d8179',25:'#5f4937',26:'#8d7440',27:'#222625',28:'#bfb9a3',29:'#8a2327',30:'#17231f',31:'#b08e74',32:'#323d49',33:'#6c6850',34:'#5a292c',35:'#445f41',36:'#bac0b7',37:'#a0823a',38:'#9a7350',39:'#8f9996',40:'#2c2624',41:'#998a69',42:'#3a5b57',
  50:'#c4924c',51:'#74c08a',52:'#c8362c',53:'#e6c894',54:'#bccdc2',55:'#86a8a2'
};

// 每个地方的取景：站里的天线是哪一种、立在哪儿，近处留什么，空气什么颜色。各地不再共用同一套院子和同一座天线
// ant 天线：dish 转台抛物面 bar 转动的横杆 dome 白罩子 mast 拉线高塔 none 没有；ax 位置
// yard：1 围墙岗亭路灯都有 0 只有地面和一条路 -1 连路也没有；lamps 路灯 [x,y]
// near：近处的树留几成；close：窗前的大树留在哪一侧（L 左 R 右 N 不留）；arr 天线阵、pyr 方锥雷达站留不留
const D={ant:'none',ax:150,yard:0,lamps:[],near:.5,close:'N',arr:0,pyr:0,truck:0};
const T={
  taiga:{ant:'dish',ax:150,yard:1,lamps:[[-196,349],[-34,343],[86,338]],near:.42,close:'L',arr:1,truck:1},
  'taiga:mix':{ant:'dish',ax:-176,yard:0,lamps:[[-120,346],[60,340]],near:.45,close:'R',truck:1},
  larch:{ant:'mast',ax:-232,yard:0,lamps:[[-150,346],[20,341]],near:.35,close:'R',pyr:1,truck:1},
  arctic:{ant:'dome',ax:196,yard:-1,lamps:[[-90,345]],near:.6,close:'N'},
  antarctic:{ant:'dome',ax:-196,yard:-1,near:1,close:'N'},
  iceland:{ant:'mast',ax:-150,yard:-1,lamps:[],near:.8,close:'N'},
  steppe:{ant:'none',yard:0,lamps:[[44,340]],near:.7,close:'N',arr:1,truck:1},
  'steppe:mn':{ant:'none',yard:-1,near:.5,close:'N'},'steppe:anat':{ant:'none',yard:-1,near:.6,close:'N'},
  temperate:{ant:'mast',ax:214,yard:-1,lamps:[],near:.4,close:'L'},'temperate:south':{ant:'none',yard:-1,near:.5,close:'R'},
  britain:{ant:'none',yard:-1,lamps:[],near:.4,close:'N'},
  alpine:{ant:'none',yard:-1,lamps:[],near:.4,close:'R'},'alpine:fjord':{ant:'none',yard:-1,near:.4,close:'N'},
  medit:{ant:'bar',ax:-120,yard:-1,lamps:[],near:.5,close:'R'},
  desert:{ant:'none',yard:-1,lamps:[],near:.45,close:'L',truck:1},'desert:ata':{ant:'none',yard:-1,near:1,close:'N'},'desert:namib':{ant:'none',yard:-1,near:1,close:'N'},
  sonora:{ant:'none',yard:-1,lamps:[],near:.5,close:'R',truck:1},
  savanna:{ant:'mast',ax:-204,yard:-1,lamps:[],near:.5,close:'R'},
  rainforest:{ant:'none',yard:-1,lamps:[],near:.8,close:'L',pyr:1},
  india:{ant:'none',yard:-1,lamps:[],near:.5,close:'L'},
  jiangnan:{ant:'none',yard:-1,lamps:[],near:.45,close:'R'},'jiangnan:karst':{ant:'none',yard:-1,near:.4,close:'L'},'jiangnan:ling':{ant:'bar',ax:140,yard:-1,near:.5,close:'L'},
  huabei:{ant:'none',yard:-1,lamps:[],near:.45,close:'L'},'huabei:ne':{ant:'dish',ax:170,yard:0,lamps:[[-60,344]],near:.4,close:'R',truck:1},
  japan:{ant:'none',yard:-1,lamps:[],near:.45,close:'L'},
  tibet:{ant:'dome',ax:226,yard:-1,lamps:[],near:.6,close:'LR'},
  andes:{ant:'none',yard:-1,lamps:[],near:.5,close:'R'},
  outback:{ant:'none',yard:-1,lamps:[],near:.45,close:'R'},
  seasia:{ant:'none',yard:-1,lamps:[],near:.5,close:'R'},
  island:{ant:'bar',ax:176,yard:-1,lamps:[],near:.45,close:'L'}
};
export const comp=(rg,v)=>({...D,...(T[rg]||{}),...(T[rg+':'+v]||{})});

// 下了班能做的事：在哪儿、多久、怎么动、墙上那盏灯开不开。an 返回 [身子, 头, 衣服, 其他]，时间 t 是做了几秒
import {ROOMS,BED,EDGE,HOMEOF} from './places.js';
const F=Math.floor,rn=(a,b)=>a+Math.random()*(b-a),br=(t,k=.7)=>F(t*k)&1;
// 头：正面 hf、侧面 hs。说话的时候嘴动，平常眨眼
export const lip=(a,k='hf',mood)=>{const T=a.s;if(a.talk===1){const i=F(T*7.3)%3;return a.mood&&k==='hf'?k+(i?'k':'j'):k+(i===0?'u':i===1?'t':'n')}return a.mood&&a.talk&&k==='hf'?'hfj':k+(a.bl<0?'b':'n')};
const down=a=>a.talk?lip(a):'hd'+(a.bl<0?'b':'n'),side=(a,d)=>a.talk||!d?lip(a,'hs'):a.bl<0?'hsz':'hsd';
// 坐在正面、侧面时，说到兴头上比划两下
const gq=(a,b)=>a.talk===1&&F(a.s*.8+a.k)%3===1?'qg'+(F(a.s*4)&1):b,gc=(a,b)=>a.talk===1&&F(a.s*.8+a.k)%3===1?'cg'+(F(a.s*4)&1):b,gf=(a,b)=>a.talk===1&&F(a.s*.8+a.k)%3===1?'fg'+(F(a.s*4)&1):b;
const cyc=(t,L)=>{let S=0;for(const x of L)S+=x[0];let u=t%S;for(const x of L)if((u-=x[0])<0)return x;return L[0]};
const eatQ=(a,t)=>{const [,b,h]=cyc(t+a.k,[[1.3,'qe0',1],[.9,'qe1',0],[1.1,'qe0',1],[.9,'qe1',0],[1.6,'q0',2]]);return a.talk?[gq(a,'qe0'),lip(a)]:[b,h===1?'hdn':lip(a)]},eatC=(a,t)=>{const [,b,h]=cyc(t+a.k,[[1.3,'ce0',1],[.9,'ce1',0],[1.1,'ce0',1],[.9,'ce1',0],[1.6,'c0',2]]);return a.talk?[gc(a,'ce0'),lip(a,'hs')]:[b,h===1?'hsd':lip(a,'hs')]};
const tea=(a,t,c)=>{const s=(t+a.k)%7<1.5&&!a.talk,p=c?'c':'q';return[a.talk?(c?gc:gq)(a,p+'m0'):p+'m'+(s?1:0),s?(c?'hsb':'hfb'):lip(a,c?'hs':'hf'),null,{steam:s?0:c?[20,-39]:[6,-39]}]};
const back=(a,t,b='b')=>[b==='bb'?'bb':'b'+br(t),a.talk?lip(a,'hs'):'hb'];
const SIT={sit:1};
export const ACT={
 duty:{room:'ctrl',fit:'d',cap:()=>'当班'},
 // —— 起居 ——
 sleep:{fit:'p',bed:1,cap:()=>'睡着',an:(a,t)=>['L'+br(t,.45),a.talk?'z1':'z0','p',{lie:1,zzz:1}]},
 read0:{fit:'p',bed:1,dur:[70,150],lamp:'bed',cap:()=>'靠在床头看书',an:(a,t)=>[(t+a.k)%9<.5?'d1':'d0',a.talk?lip(a):'hr'+(a.bl<0?'b':'n'),'p',{lie:2}]},
 wakeup:{fit:'p',edge:1,dur:[9,15],lamp:'bed',cap:()=>'刚醒',an:(a,t)=>t%6<2.2?['qy','hy','p',{over:1}]:['q'+br(t),t%6>4.6?'hfb':lip(a),'p']},
 edge:{fit:'p',edge:1,dur:[12,26],lamp:'bed',cap:()=>'坐在床沿',an:(a,t)=>[gq(a,'q'+br(t)),lip(a),'p']},
 change:{home:1,dur:[4,5.5],lamp:'main',cap:()=>'换衣服',an:(a,t)=>['f'+br(t),lip(a),null,{swap:1}]},
 brush:{room:'wash',sp:['k0','k1','k2','k3'],fit:'p',dur:[26,44],cap:()=>'刷牙',an:(a,t)=>{const u=t%30;return u<20?['kb0','hb','p',{mir:'mb'+[0,1,0,1,2,1][F(t*5)%6],over:1,foam:1}]:u<24?['kf'+br(t,3),'hbd','p',{mir:'mw0',water:1}]:u<27?['b0','hb','p',{mir:'mw1'}]:['b0','hb','p',{mir:a.bl<0?'m1':'m0'}]}},
 shave:{room:'wash',sp:['k0','k1','k2','k3'],fit:'p',dur:[18,30],cap:a=>a.id==='eino'?'修胡子':['qin','lu'].includes(a.id)?'刮胡子':'梳头',an:(a,t)=>['kb0','hb','p',{mir:'ms'+(['qin','lu','eino'].includes(a.id)?br(t,2.6):br(t,.9)),over:1}]},
 dry:{room:'wash',sp:['k0','k1','k2','k3'],fit:'r',dur:[16,26],cap:()=>'擦头发',an:(a,t)=>[['lin','shen','vera'].includes(a.id)||t%14>7?'b0':'bb','hb','r',{mir:t%14<8?(a.bl<0?'m1':'m0'):'mc'+br(t,1.1)}]},
 toilet:{room:'wash',sp:['wc0','wc1'],dur:[22,55],hide:1,cap:()=>'里头有人',an:()=>null},
 shower:{room:'wash',sp:['sh'],dur:[70,130],hide:1,after:'r',cap:()=>'洗澡，在哼歌',an:()=>null},
 sauna:{room:'wash',sp:['sauna'],dur:[110,220],hide:1,after:'r',cap:()=>'蒸桑拿',an:()=>null},
 cool:{room:'wash',sp:['bench'],fit:'r',dur:[25,50],cap:()=>'坐着凉一凉',an:(a,t)=>{const s=t%8<1.4&&!a.talk;return['qm'+(s?1:0),s?'hfb':lip(a),'r',{steamy:1,over:s}]}},
 // —— 吃 ——
 eat:{room:'lounge',sp:['t1','t2','t0','t3','e0','e1'],fit:'h',ok:'d',dur:[150,300],lamp:'main',cap:(a,w)=>w.h<10?'吃早饭':w.h<15?'吃午饭':w.h<21?'吃晚饭':'吃夜宵',an:(a,t)=>a.sp[0]==='e'?eatC(a,t):eatQ(a,t)},
 noodle:{room:'lounge',sp:['stove'],fit:'h',dur:[24,40],lamp:'kit',cap:()=>'煮方便面',an:(a,t)=>['k'+br(t,1.6),a.talk?lip(a,'hs'):'hbd'],cook:1},
 cook:{room:'lounge',sp:['stove'],fit:'h',dur:[80,160],lamp:'kit',cap:()=>'掌勺',an:(a,t)=>['k'+br(t,1.8),a.talk?lip(a,'hs'):'hbd'],cook:1},
 chop:{room:'lounge',sp:['chop'],fit:'h',dur:[30,60],lamp:'kit',cap:()=>'切菜',an:(a,t)=>{const u=t%4;return[u<3?'kc'+(F(t*6)&1):'kc0',a.talk?lip(a,'hs'):'hbd']},snd:'chop'},
 dish:{room:'lounge',sp:['sink'],fit:'h',dur:[35,75],lamp:'kit',cap:()=>'洗碗',an:(a,t)=>['kw'+br(t,2.4),a.talk?lip(a,'hs'):'hbd',null,{water:1}]},
 fridge:{room:'lounge',sp:['fridge'],fit:'h',ok:'dp',dur:[7,13],lamp:'kit',cap:()=>'翻冰箱',an:(a,t)=>['b'+br(t),'hbd']},
 tea:{room:'lounge',sp:['t0','t3','t2','t1','e0','e1'],fit:'h',ok:'d',dur:[60,140],lamp:'main',cap:()=>'喝茶',an:(a,t)=>tea(a,t,a.sp[0]==='e')},
 // —— 歇着 ——
 tv:{room:'lounge',sp:['s1','s0','s2'],fit:'h',dur:[120,300],lamp:'tv',cap:()=>'看电视',an:(a,t)=>[gq(a,t%23<4?'qf':'q'+br(t,.5)),lip(a)]},
 sofa:{room:'lounge',sp:['s0','s2','s1'],fit:'h',dur:[80,190],lamp:'floor',cap:()=>'看书',an:(a,t)=>[(t+a.k)%11<.5?'qr1':'qr0',down(a)]},
 news:{room:'lounge',sp:['t3','t0','s2'],fit:'h',dur:[70,150],lamp:'main',cap:()=>'看报',an:(a,t)=>['qn0',down(a)]},
 knit:{room:'lounge',sp:['s0','s2'],fit:'h',dur:[100,240],lamp:'floor',cap:()=>'织毛线',who:['vera'],an:(a,t)=>['kn'+(F(t*3.4)&1),down(a)]},
 guitar:{room:'lounge',sp:['s1','s2'],fit:'h',dur:[70,150],lamp:'floor',cap:()=>'拨吉他',who:['lin','lu'],an:(a,t)=>['gt'+(F(t*3)&1),a.talk?lip(a):t%9<5?'hdn':'hdb',null,{note:1}],snd:'pluck'},
 doze:{room:'lounge',sp:['s2','s0'],fit:'h',dur:[70,160],cap:()=>'打盹',an:(a,t)=>['qf',a.talk?lip(a):'hz',null,{zzz:1}]},
 letter:{room:'lounge',sp:['t0','t3'],fit:'h',dur:[70,150],lamp:'main',cap:a=>({qin:'写天气日记',lin:'写曲子',shen:'写信',vera:'给电台回卡片',lu:'写论文，写了一行',eino:'画船的图纸'})[a.id],an:(a,t)=>{const u=t%8;return[u<5.6?'qw'+(F(t*4.4)&1):'q0',u<5.6?down(a):lip(a)]}},
 water:{room:'lounge',sp:['plant'],fit:'h',dur:[10,18],lamp:'main',cap:()=>'浇花',an:(a,t)=>['v0',side(a,1),null,{drip:1}]},
 sweep:{room:'lounge',sp:['sw0','sw1'],fit:'h',dur:[24,44],lamp:'main',cap:()=>'扫地',an:(a,t)=>['s'+(F(t*2.2)&1),side(a,1),null,{drift:1}],snd:'sweep'},
 winL:{room:'lounge',sp:['win'],fit:'h',ok:'dp',dur:[20,50],cap:()=>'看窗外',an:(a,t)=>back(a,t,a.id==='qin'?'bb':'b')},
 gym:{room:'lounge',sp:['g1','g2','g0','g3','g4'],fit:'h',dur:[96,96],lamp:'main',cap:()=>'做工间操',an:(a,t)=>{const b=t*1.9,n=F(b)%8,k=F(b/8)%4;return[[['x0','x1','x2','x0'],['x3','x2','x3','x2'],['x0','x4','x0','x1'],['x5','x0','x5','x0']][k][n&3],k===1&&(n&3)===0||n>3?lip(a):lip(a),null,{flip:k===1&&n>3,over:1}]}},
 // —— 弹子房 ——
 pool:{room:'pool',sp:['p0','p1'],fit:'h',dur:[240,420],lamp:'main',two:1,cap:()=>'打弹子',an:(a,t,w)=>w.pool.an(a,t)},
 pin:{room:'pool',sp:['pin'],bar:'dart',fit:'h',dur:[70,170],lamp:'pin',cap:()=>'打弹珠机',an:(a,t)=>['pb'+(F(t*2.3+Math.sin(t)*2)&1),a.talk?lip(a,'hs'):'hq'],snd:'pin'},
 dart:{room:'pool',sp:['dart'],bar:'pin',fit:'h',dur:[45,90],lamp:'bar',cap:()=>'掷飞镖',an:(a,t)=>{const u=t%4.4;return[u<2.6?'dt0':u<3.2?'dt1':'t0',lip(a,'hs'),null,{dart:u}]}},
 bar:{room:'pool',sp:['b1','b0','b2'],fit:'h',dur:[60,140],lamp:'bar',cap:()=>'坐在吧台边',an:(a,t)=>['j2',a.talk?lip(a,'hs'):'hb']},
 barman:{room:'pool',sp:['bar'],fit:'h',dur:[80,170],lamp:'bar',cap:()=>'站在吧台后头擦杯子',who:['vera','eino'],an:(a,t)=>t%7<4.4?['fw'+br(t,1.7),down(a)]:[gf(a,'fw0'),lip(a)]},
 rest:{room:'pool',sp:['n0','n1','n2'],fit:'h',dur:[50,120],lamp:'main',cap:()=>'坐着看人打',an:(a,t)=>tea(a,t,0)},
 // —— 洗衣房 ——
 load:{room:'laundry',sp:['l0','l1'],fit:'h',dur:[12,20],lamp:'main',cap:()=>'往滚筒里塞衣服',an:(a,t)=>[t%5<3.4?'uc'+br(t,1.6):'u1',side(a,1)],wash:1},
 spin:{room:'laundry',sp:['stool'],fit:'h',dur:[60,130],lamp:'main',cap:()=>'等脱水',an:(a,t)=>['cr0',side(a,1)]},
 hang:{room:'laundry',sp:['line'],fit:'h',dur:[30,64],lamp:'main',cap:()=>'晾衣服',an:(a,t)=>{const u=t%5;return u<3.2?['kh'+br(t,1.3),a.talk?lip(a,'hs'):'hb']:['kw0','hbd']}},
 iron:{room:'laundry',sp:['iron'],fit:'h',dur:[50,110],lamp:'main',cap:()=>'熨衣服',an:(a,t)=>['i'+br(t,.9),down(a),null,{puff:t%4.6<.5,top:1}]},
 rinse:{room:'laundry',sp:['sink'],fit:'h',dur:[30,60],lamp:'main',cap:()=>'手洗一件毛衣',an:(a,t)=>['kw'+br(t,2),a.talk?lip(a,'hs'):'hbd',null,{water:1}]},
 boiler:{room:'laundry',sp:['boiler'],fit:'h',ok:'d',dur:[16,34],lamp:'main',cap:()=>'听锅炉',who:['eino'],an:(a,t)=>['bb','hb']},
 boat:{room:'laundry',sp:['boat','boat2'],fit:'h',dur:[90,220],lamp:'main',cap:()=>'造船',who:['eino'],an:(a,t)=>{const u=t%7;return u<4.8?['ip'+br(t,1.5),down(a),null,{top:1}]:['fa',lip(a)]},snd:'plane'},
 // —— 自己屋里 ——
 qdesk:{room:'qin',sp:['desk'],fit:'h',dur:[90,220],lamp:'desk',who:['qin'],cap:a=>a.v%2?'修一块停了的怀表':'写第四十一本天气日记',an:(a,t)=>{const u=t%9;return[u<6.4?'qw'+(F(t*(a.v%2?1.6:4))&1):'q0',u<6.4?down(a):lip(a)]}},
 qpaper:{room:'qin',sp:['desk'],fit:'h',dur:[60,130],lamp:'desk',who:['qin'],cap:()=>'看文件',an:(a,t)=>['qn0',down(a)]},
 qwin:{room:'qin',sp:['win'],fit:'h',dur:[30,70],who:['qin'],cap:()=>'站在窗前',an:(a,t)=>back(a,t,'bb')},
 qclock:{room:'qin',sp:['clk'],fit:'h',dur:[20,40],lamp:'main',who:['qin'],cap:()=>'给钟上弦',an:(a,t)=>['qk'+br(t,2.4),down(a)]},
 qtea:{room:'qin',sp:['tea'],fit:'h',dur:[12,22],lamp:'main',who:['qin'],cap:()=>'接一杯茶',an:(a,t)=>['b'+br(t),'hbd']},
 chess:{room:'qin',sp:['c0','c1'],fit:'h',dur:[200,420],lamp:'main',two:1,host:'qin',cap:()=>'下棋',an:(a,t)=>{const my=F((t+(a.sp==='c1'?7:0))/7)&1,u=t%7;return[a.talk?gc(a,'c0'):my&&u>4.6&&u<6?'ck0':my&&u<3?'cm0':'c'+br(t,.5),a.talk?lip(a,'hs'):my?side(a,1):lip(a,'hs')]}},
 vknit:{room:'vera',sp:['arm'],fit:'h',dur:[120,300],lamp:'floor',who:['vera'],cap:()=>'坐在窗边织这一排',an:(a,t)=>['kn'+(F(t*3.4)&1),down(a),null,{note:1}],rec:1},
 vread:{room:'vera',sp:['arm'],fit:'h',dur:[70,150],lamp:'floor',who:['vera'],cap:()=>'看信',an:(a,t)=>['qr0',down(a)],rec:1},
 vgram:{room:'vera',sp:['gram'],fit:'h',dur:[14,26],lamp:'main',who:['vera'],cap:()=>'换一张唱片',an:(a,t)=>[t<5||t%26>21?'kd0':'b0','hbd'],rec:1},
 vcard:{room:'vera',sp:['cards'],fit:'h',dur:[20,44],lamp:'wall',who:['vera'],cap:()=>'看墙上的电台卡片',an:(a,t)=>back(a,t)},
 vsill:{room:'vera',sp:['sill'],fit:'h',dur:[12,24],lamp:'floor',who:['vera'],cap:()=>'给窗台上的花喷水',an:(a,t)=>['v1',side(a,0),null,{mist:1}]},
 vvan:{room:'vera',sp:['van'],fit:'h',dur:[24,50],lamp:'desk',who:['vera'],cap:()=>'对着镜子别耳坠',an:(a,t)=>['j'+(t%5<2?0:2),'hb',null,{mir:a.bl<0?'m1':'m0'}]},
 desk:{room:'ls',sp:['a','b'],fit:'h',dur:[90,220],lamp:'desk',who:['lin','shen'],cap:a=>a.id==='lin'?(a.v%2?'写曲子':'听今天录的声音'):a.v%2?'手绘天气图':'想第三站那步马',an:(a,t)=>['j'+(F(t*(a.id==='lin'?2.4:3.4))%3),a.talk?lip(a,'hs'):'hbd',null,{note:a.id==='lin'}]},
 scope:{room:'ls',sp:['tel'],fit:'h',dur:[40,90],lamp:'off',who:['shen','lu'],cap:()=>'看星星',an:(a,t)=>a.id==='shen'?['tl0','hp']:['t0',side(a,0)]},
 shelfS:{room:'ls',sp:['shR'],fit:'h',dur:[16,34],lamp:'main',who:['shen'],cap:()=>'找一本地图册',an:(a,t)=>back(a,t)},
 dance:{room:'ls',sp:['dance'],fit:'h',dur:[24,50],lamp:'fairy',who:['lin'],cap:()=>'戴着耳机跳舞',an:(a,t)=>['n'+(F(t*2.1)&1),'hfj',null,{note:1}]},
 lbed:{room:'ls',sp:['edgeL'],fit:'h',ok:'p',dur:[60,140],lamp:'fairy',who:['lin'],cap:()=>'抱着吉他想调子',an:(a,t)=>['gt'+(F(t*2.6)&1),t%8<5?down(a):lip(a),null,{note:1}],snd:'pluck'},
 sbed:{room:'ls',sp:['edgeR'],fit:'h',dur:[60,150],lamp:'bed',who:['shen'],cap:()=>'看诗',an:(a,t)=>[(t+a.k)%10<.5?'qr1':'qr0',down(a)]},
 bench:{room:'le',sp:['bench'],fit:'h',dur:[90,220],lamp:'desk',who:['lu'],cap:a=>a.v%2?'拆一台收音机':'往回装，多出来两个螺丝',an:(a,t)=>['j'+(F(t*2.2)%3),a.talk?lip(a,'hs'):'hbd',null,{spark:t%6<.3}],snd:'bench'},
 carve:{room:'le',sp:['low'],fit:'h',dur:[90,220],lamp:'main',who:['eino'],cap:()=>'削一只木头熊',an:(a,t)=>['ca'+(F(t*2)&1),down(a)],snd:'carve'},
 warm:{room:'le',sp:['stove'],fit:'h',dur:[24,50],lamp:'main',who:['eino','lu'],cap:()=>'往炉子里添柴',an:(a,t)=>[t%6<2.4?'ul0':'u'+br(t,2),side(a,1)]},
 lift:{room:'le',sp:['gym'],fit:'h',dur:[20,36],lamp:'main',who:['lu','eino'],cap:()=>'练力气',an:(a,t)=>['bl'+[0,4,0,1][F(t*1.3)&3],lip(a)]},
 luwin:{room:'le',sp:['win'],fit:'h',dur:[20,40],who:['lu','eino'],cap:()=>'看窗外',an:(a,t)=>back(a,t,a.id==='eino'?'bb':'b')},
 lubed:{room:'le',sp:['low'],fit:'h',dur:[50,110],lamp:'main',who:['lu'],cap:()=>'坐在下铺看画报',an:(a,t)=>[(t+a.k)%8<.5?'qr1':'qr0',down(a)]},
 // —— 串门：主人坐着，客人找个地方 ——
 visit:{two:1,dur:[90,200],fit:'h',lamp:'main',cap:(a,w)=>a.guest?`在${ROOMS[a.room]?.name||''}串门`:'屋里来了客人',an:(a,t)=>{const s=a.sp;return s[0]==='c'&&a.room==='qin'?tea(a,t,1):/^(edge|low|arm|van|desk)/.test(s)&&!(a.room==='vera'&&s==='van')?tea(a,t,0):[gf(a,a.id==='eino'||a.id==='qin'?'fa':'f'+br(t)),lip(a)]}},
 // —— 走廊、楼顶 ——
 bench0:{room:'hall',sp:['b0','b1'],fit:'h',ok:'dpr',dur:[40,110],cap:()=>'坐在连廊里看外头',an:(a,t)=>[gq(a,'q'+br(t,.5)),lip(a)]},
 hwin:{room:'hall',sp:['w0','w1','w2'],fit:'h',ok:'dp',dur:[24,60],cap:()=>'靠着连廊的窗',an:(a,t)=>back(a,t,a.id==='qin'?'bb':'b')},
 phone:{room:'hall',sp:['phone'],fit:'h',ok:'d',dur:[24,50],cap:()=>'打内线电话',an:(a,t)=>{const k=t%5<2.6?'hf'+(F(t*6)%3===0?'u':F(t*6)%3===1?'t':'n'):lip(a);return['ph',a.id==='lin'?k.replace('hf','hc'):k,null,{over:1}]}},
 mail:{room:'hall',sp:['mail'],fit:'h',ok:'dp',dur:[10,20],cap:()=>'翻信箱',an:(a,t)=>back(a,t)},
 note:{room:'hall',sp:['note'],fit:'h',ok:'dp',dur:[10,22],cap:()=>'看排班表',an:(a,t)=>back(a,t)},
 air:{room:'roof',sp:['look','look2'],fit:'d',dur:[40,100],cap:()=>'上楼顶透口气',an:(a,t)=>[a.talk?'t0':a.id==='qin'?'bb':'b'+br(t),a.talk?lip(a,'hs'):'hb']},
 stars:{room:'roof',sp:['cam'],fit:'d',dur:[60,140],cap:()=>'在楼顶拍星星',who:['lu'],an:(a,t)=>['b0','hb',null,{cam:1}]},
 balloon:{room:'roof',sp:['bal'],fit:'d',dur:[34,44],cap:()=>'放气球',who:['lu'],an:(a,t)=>t<14?['bh0',t%6<3.4&&!a.talk?'hu':lip(a)]:t<15.6?['bh1','hu']:['b'+br(t),'hb']},
 meet:{room:'roof',sp:['meet'],fit:'d',dur:[90,120],cap:()=>'在楼顶等人',who:['qin'],an:(a,t,w)=>w.heli.an(a,t)}};
for(const k in ACT)ACT[k].id=k;
export {HOMEOF,BED,EDGE,rn,gq,gc,gf,br,side,down};

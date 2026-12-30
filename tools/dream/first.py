# 第九气象站：石灯路九号楼上。屋里、窗外，还有街上走的电车、人力车、小汽车
import sys
from paint import *
from PIL import ImageDraw,ImageFont
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('first')
FONT=os.environ.get('FP_DIR',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fonts','src'))+'/fp%d-full.ttf' # 缝合像素字体全本，十二、十、八格
def text(s,size): # 一个字一格，不要抗锯齿
    f=ImageFont.truetype(FONT%size,size);n=size;im=Image.new('1',(n+2,(n+1)*len(s)+2));d=ImageDraw.Draw(im);d.fontmode='1'
    for i,c in enumerate(s): d.text((1,i*(n+1)),c,1,font=f)
    return np.asarray(im)
# —— 窗外 ——
LO=[(0,'#0c1216'),(.18,'#1c282e'),(.38,'#414c4c'),(.58,'#7c725e'),(.78,'#bc9464'),(1,'#ffdca0')]
AO={30:'#8a8476',31:'#a49c88',32:'#b8a88c',33:'#9a6a54',34:'#8c9088',35:'#c8bca0',36:'#ffffff',37:'#38464c',38:'#ffffff',39:'#ffffff',40:'#2c3436',41:'#5e7c74',42:'#c8c4b0',43:'#3a4042',44:'#ffffff',6:'#b8924e',7:'#262e30'}
EO={36:('#a8642c','#ffdc94'),39:('#c8843c','#fff0c0'),44:('#7a2c24','#ffb070')}
SKO=[(110,'#22333c'),(170,'#42555c'),(225,'#8a7f6c'),(270,'#cc9c70'),(292,'#ecbc86'),(420,'#ecbc86')]
def clo(c,X,Y):
    h,w=X.shape;n=noise(h,w,120,13,41,5);v=dq(np.clip((n-.50)*5,0,1)*np.clip((284-Y)/50,0,1),6,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#5a6262'),(1,'#f0b884')],np.clip((Y-120)/160,0,1));return c+(s-c)*v*.62
r=Raw('first',1,ss);SK=sky(r.w,r.h,r.y0,SKO,26,r.x0,clo)
fog=lambda X,Y:grad([(0,'#4e5e62'),(.55,'#a88e70'),(1,'#e4b482')],np.clip((Y-150)/140,0,1))
F=np.minimum(1-np.exp(-np.maximum(r.z-40,0)/250),.80);im=paint(r,AO,LO,fog,F=F,emit=EO,edge=.24,gain=1.18)
b,_=cc('first');SG=[[float(v) for v in l.split()] for l in subprocess.run([b,'90','/dev/null'],capture_output=True,text=True).stdout.splitlines()]
NAME=['慢慢鐘錶','雁來毛線號','晴雨傘莊','十一點咖啡','回音書局','看天茶館','四聲電料','小暑冷飲','石燈照相','半兩茶食','不二皮鞋','近水旅社','雁埠戲院','百草藥房','拾月綢緞','遠行箱包']
BG=['#6e2226','#c8b88c','#1f4038','#23303a'];FG=['#f0cc84','#5a1c1e','#e4cf9a','#e8a860'] # 底色、字色
for i,(x,z,w,y0,h,c,_s) in enumerate(SG):
    f=620/z;X0=round((x-w/2)*f)-r.x0;X1=round((x+w/2)*f)-r.x0;Y0=round(292+(3.435-y0-h)*f)-r.y0;Y1=round(292+(3.435-y0)*f)-r.y0;c=int(c);ok=(r.m==38)&(np.abs(r.z-z)<1.2);k=min(1,float(1-np.exp(-max(z-36,0)/250))*.72)
    fc=np.array([200,156,112.]);mix_=lambda h:hx(h)*(1-k)+fc*k
    q=np.zeros_like(ok);q[max(0,Y0-1):Y1+1,max(0,X0-1):X1+1]=1;im[ok&q,:3]=step(mix_(BG[c])*1.0)
    n=X1-X0;size=12 if n>=13 else 10 if n>=11 else 8 if n>=8 else 0;s=NAME[i]
    if size:
        s=s[:max(2,(Y1-Y0-2)//(size+1))];t=text(s,size);ty=Y0+max(1,(Y1-Y0-t.shape[0])//2+1);tx=X0+(n-size)//2-1
        for j,a in zip(*np.nonzero(t)):
            J,A=ty+j,tx+a
            if 0<=J<r.h and 0<=A<r.w and ok[J,A]: im[J,A,:3]=step(mix_(FG[c]))
    else:
        for j in range(Y0+2,Y1-1):
            for a in range(X0+1,X1-1):
                if 0<=j<r.h and 0<=a<r.w and ok[j,a] and (j-Y0)%6!=5 and ((a*7+j*13+i*5)%5<2): im[j,a,:3]=step(mix_(FG[c]))
A=SK.copy();over(A,im,0,0);B.add('out',A,r.x0,r.y0,1,colors=240)
# —— 屋里 ——
LI=[(0,'#090c0e'),(.16,'#151d1f'),(.34,'#2c3836'),(.52,'#595846'),(.70,'#967c56'),(.86,'#d4a668'),(1,'#ffe0a6')]
AI={1:'#93a08a',2:'#94603e',3:'#573a2a',4:'#9c7048',5:'#74262e',6:'#c49c56',7:'#3c4446',8:'#862a32',9:'#e2dabe',10:'#ffffff',11:'#42644e',12:'#ccd0c4',13:'#8c8a7a',15:'#5a685c',16:'#d6cdb2',17:'#983436',18:'#ffffff',19:'#cdbf96',20:'#2c3438'}
EI={10:('#d08a3c','#fff0bc'),18:('#1c1a16','#ece2c0')}
r=Raw('first',9,ss);im=paint(r,AI,LI,None,emit=EI,edge=.28,gain=1.08)
# 站牌
t=text('第九氣象站',12);z=14.4;f=620/z;tx=round(4.22*f)-6-r.x0-1;ty=round(292+(3.435-3.42)*f)-t.shape[0]//2-r.y0
for j,a in zip(*np.nonzero(t)):
    if r.m[ty+j,tx+a]==16: im[ty+j,tx+a,:3]=step(hx('#241814'))
B.add('room',im,r.x0,r.y0,1,colors=250)
# —— 街上的车和人力车 ——
AC={11:'#3e5c48',16:'#d8ccac',6:'#c09a54',43:'#4a5250',7:'#252d2f',17:'#a83a34',8:'#7a2a30',15:'#4a5a62',2:'#7a5034',5:'#c8a86c',36:'#ffffff',39:'#ffffff',10:'#ffffff'};ACE={36:('#b87434','#ffe0a0'),39:('#e0a050','#fff4cc'),10:('#e0a050','#fff0c0')}
fz=lambda q:min(.80,1-np.exp(-max(620/[11.4,8.2,5.9,4.2,3.0][q]-40,0)/250))
def spr(k,q): r=Raw('first',k,5);return paint(r,AC,LO,'#b8926c',F=np.full(r.s.shape,fz(q)*.85),emit=ACE,edge=.25,nt=9,gain=1.12)
for q in range(5):
    B.sheet(f't{q}',[spr(20+q*2+i,q) for i in range(2)]);j=B.J[f't{q}'];j['ax']=j['w']//2;j['ay']=j['h']-1
    B.sheet(f'k{q}',[spr(30+q*4+i,q) for i in range(4)]);j=B.J[f'k{q}'];j['ax']=j['w']//2;j['ay']=j['h']-1
    B.sheet(f'v{q}',[spr(50+q*2+i,q) for i in range(2)]);j=B.J[f'v{q}'];j['ax']=j['w']//2;j['ay']=j['h']-1
A=Image.new('RGB',(420,90),(150,124,98));x=2
for n in ['t0','t1','t2','t3','k0','k1','k2','v0','v1','v2']: q=Image.open(f'{OUT}/first-{n}.webp').convert('RGBA');A.paste(q,(x,88-q.height),q);x+=q.width+3
A.resize((1680,360),0).save(f'{PIC}/first-s.png')
B.view(f'{PIC}/first.png',V=640,H=362,top=138);B.save()

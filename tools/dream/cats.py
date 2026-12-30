# 全世界猫的夜行
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('cats')
LIGHT=[(0,'#070c10'),(.17,'#111c22'),(.34,'#22343a'),(.52,'#43585a'),(.70,'#7e8c80'),(.86,'#b8bda4'),(1,'#eceacb')]
ALB={1:'#7d8f8c',2:'#c4beac',3:'#9a7a68',4:'#6fa08e',5:'#ffffff',6:'#161c1f',7:'#8a6e54',8:'#4a5254',9:'#d6b060',10:'#b9bcae',11:'#b0705a',12:'#6e8c62',13:'#ffffff',14:'#a23a38',15:'#8f978f',16:'#f0ecdc',20:'#ffffff',21:'#5c3a38',22:'#ffffff',23:'#3a2e26'}
E={5:('#7a4a24','#f0b868'),20:('#c8d890','#f2f6c0'),22:('#c8782e','#ffe49c')}
SKY=[(0,'#060b11'),(110,'#0d1a22'),(210,'#1c3038'),(292,'#3a4c4c')]
MX,MY,MR=120,214,92
def cl_(c,X,Y):
    d=np.hypot(X-MX,Y-MY);g=np.clip(1-(d-MR)/330,0,1)**2.4;g=dq(g*(d>MR),12,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#8fa08c')-c)*g*.62
    R=np.random.default_rng(11);h,w=X.shape
    for i in range(420):
        x,y=R.integers(0,w),int(290*R.random()**1.3);a=.2+.75*R.random()**3
        if np.hypot(x+X[0,0]-MX,y-MY)>MR+30: c[y,x]=c[y,x]*(1-a)+np.array((222,232,226))*a
    q=d<MR;n=noise(h,w,46,40,5,5);m2=noise(h,w,16,14,8,4);t=.72+.16*np.sqrt(np.clip(1-(d/MR)**2,0,1))-np.clip((n-.50)*3.2,0,.34)-np.clip((m2-.56)*1.6,0,.12)
    for i in range(34): # 环形山
        a=R.uniform(0,6.28);r=MR*.94*np.sqrt(R.random());k=R.uniform(2,8)*(1-r/MR*.4);e=np.hypot(X-MX-r*np.cos(a),Y-MY-r*np.sin(a))/k;t=t+np.where(e<1.25,.08*np.exp(-((e-1)/.18)**2)-.07*(e<.9),0)
    f=dq(np.clip(t,0,1),14,1.6,int(X[0,0]),0);mo=grad([(0,'#5a6054'),(.4,'#989a80'),(.7,'#d6d0a8'),(1,'#fbf4d0')],f);c=np.where(q[...,None],mo,c)
    n=noise(h,w,240,15,29,5);v=dq(np.clip((n-.50)*5,0,1)*np.clip((286-Y)/50,0,1),6,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#16262e'),(1,'#5c6a60')],np.clip(1-d/300,0,1));return c+(s-c)*v*.62
W=1180
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.02)
fog=lambda X,Y:grad([(0,'#1e3038'),(1,'#56645a')],np.clip(1-np.hypot(X-MX,(Y-250)*1.2)/520,0,1))
r=Raw('cats',1,ss);im=paint(r,ALB,LIGHT,fog,D=420,Fmax=.72,emit=E,edge=.2,gain=.95);B.add('far',im,r.x0,r.y0,.09)
r=Raw('cats',2,ss);im=paint(r,ALB,LIGHT,fog,D=230,Fmax=.5,emit=E,edge=.3,gain=1.05);B.add('roofs',im,r.x0,r.y0,.30)
r=Raw('cats',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.05);B.add('stage',im,r.x0,r.y0,1)
def coat(base,stripe=None,belly=None,point=None,pa=None,pb=None): # 花色：位 1 条纹 2 肚白 4 重点色 8/16 花斑
    o={}
    for b in range(32):
        c=base
        if b&1 and stripe: c=stripe
        if b&8 and pa: c=pa
        if b&16 and pb: c=pb
        if b&4 and point: c=point
        if b&2 and belly: c=belly
        o[32+b]=c
    return o
COAT=[coat('#8c8f86','#565c58','#c8c6b8'),coat('#c08a56','#8e5a38','#e0ccaa'),coat('#30363a'),coat('#d8d4c4'),coat('#e0dac8',pa='#c07a44',pb='#3a3c3c'),coat('#d2c2a2',point='#5a463c'),coat('#3a4044',belly='#e4e0d2',point=None),coat('#7c8c94')]
N=range(12) if ss>1 else range(0,12,4)
G=[Raw('cats',40+i,2) for i in N]
for k in (0,2,4) if ss>1 else (0,): B.sheet(f'g{k}',[paint(r,{**ALB,**COAT[k]},LIGHT,'#33464c',F=np.full(r.s.shape,.34),emit=E,edge=.25,gain=1.1,nt=11) for r in G],ax=165,ay=252)
M=[Raw('cats',60+i,4) for i in N]
for k in range(len(COAT)): B.sheet(f'c{k}',[paint(r,{**ALB,**COAT[k]},LIGHT,None,emit=E,edge=.35,gain=1.25,lift=.06,nt=8) for r in M],ax=31,ay=46)
S=[Raw('cats',80+i,4) for i in range(2)]
for k in range(len(COAT)): B.sheet(f's{k}',[paint(r,{**ALB,**COAT[k]},LIGHT,None,emit=E,edge=.35,gain=1.25,lift=.06,nt=8) for r in S],ax=21,ay=48)
A=Image.new('RGB',(1000,480),(52,70,74))
def put(n,x,y,k=1): q=Image.open(f'{OUT}/cats-{n}.webp').convert('RGBA');q=q.resize((q.width*k,q.height*k),0);A.paste(q,(x,y),q)
put('g0',0,0)
for k in range(8): put(f'c{k}',(k%4)*250,262+(k//4)*100,2 if ss<2 else 1);put(f's{k}',(k%4)*250+190,262+(k//4)*100,1)
A=A.resize((1500,720),0);A.save(f'{PIC}/cats-s.png')
B.save(road='292-620*((4.7+.85*sin(x*.05484*.085+.6)+.42*sin(x*.05484*.21+2))+.5-9)/34')

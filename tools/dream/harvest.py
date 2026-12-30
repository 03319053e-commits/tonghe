# 丰收的祭典
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('harvest')
LIGHT=[(0,'#0a1114'),(.17,'#18262a'),(.34,'#344440'),(.50,'#66684e'),(.66,'#a0834e'),(.82,'#d6a35c'),(1,'#ffdf9c')]
ALB={1:'#86907e',2:'#b0a062',3:'#7c7a50',4:'#8fb0ac',5:'#c8a85c',6:'#dcc078',7:'#9a845a',8:'#c8bea2',9:'#74553c',10:'#ffffff',11:'#a08660',12:'#66784e',13:'#c89a62',14:'#1c1a18',15:'#90907e',16:'#c8743a',17:'#5c7444',18:'#a07c4c',19:'#8c3a34',20:'#d8ccb0',21:'#a4343a',22:'#b8423a',23:'#8a6c42',24:'#ffffff',25:'#8a5a40',26:'#c8965a'}
E={10:('#c86a34','#ffe0a0'),24:('#a8622c','#ffd68c')}
SKY=[(0,'#0c161d'),(100,'#1b3038'),(180,'#3e4e4c'),(240,'#7a6250'),(280,'#b0744c'),(300,'#d08a50')]
def cl_(c,X,Y):
    mx_,my,mr=-150,196,31;d=np.hypot(X-mx_,Y-my);g=np.clip(1-(d-mr)/190,0,1)**2.2;g=dq(g,10,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#d89a5c')-c)*g*.55
    R=np.random.default_rng(21);h,w=X.shape
    for i in range(230): x,y=R.integers(0,w),int(190*R.random()**1.3);a=.2+.7*R.random()**3;c[y,x]=c[y,x]*(1-a)+np.array((222,226,212))*a
    n=noise(h,w,30,28,5,4);q=d<mr;f=dq(np.clip(.80+.12*np.sqrt(np.clip(1-(d/mr)**2,0,1))-np.clip((n-.5)*2.4,0,.3),0,1),12,1.6,int(X[0,0]),0);c=np.where(q[...,None],grad([(0,'#8a5a38'),(.6,'#d8984e'),(1,'#ffdc90')],f),c)
    n=noise(h,w,260,17,33,5);v=dq(np.clip((n-.48)*4.6,0,1)*np.clip((296-Y)/40,0,1)*np.clip((Y-60)/80,0,1),6,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#22343a'),(.5,'#6a5248'),(1,'#c0784c')],np.clip((Y-60)/220,0,1));return c+(s-c)*v*.72
W=1180
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.02)
fog=lambda X,Y:grad([(0,'#3c4c4c'),(1,'#a8765a')],np.clip((Y-150)/160,0,1))
r=Raw('harvest',1,ss);im=paint(r,ALB,LIGHT,fog,D=2300,Fmax=.62,emit=E,edge=.18,gain=1.12)
for _ in range(2): # 山坡接平地的地方有几行亮边，抹掉
    m=im[...,:3].astype(float).mean(-1);q=np.zeros(m.shape,bool);q[2:-2]=(m[2:-2]>m[:-4]+22)&(m[2:-2]>m[4:]+22);j,i=np.nonzero(q);im[j,i]=im[j-2,i]
B.add('hills',im,r.x0,r.y0,.07)
fog=lambda X,Y:grad([(0,'#4a5450'),(1,'#a87a54')],np.clip(1-np.hypot(X,(Y-350)*1.6)/460,0,1))
r=Raw('harvest',2,ss);im=paint(r,ALB,LIGHT,fog,D=560,Fmax=.5,emit=E,edge=.3,gain=1.02);B.add('field',im,r.x0,r.y0,.26)
r=Raw('harvest',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.08);B.add('stage',im,r.x0,r.y0,1)
B.save()

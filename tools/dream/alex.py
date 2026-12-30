# 亚历山大的图书馆和城池
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('alex')
LIGHT=[(0,'#0b1216'),(.17,'#1b2a30'),(.35,'#3b4a4c'),(.53,'#7a7462'),(.71,'#bd9a70'),(.87,'#e8c492'),(1,'#fff0ca')]
ALB={1:'#dcd4c0',2:'#6a6a66',3:'#a05a44',4:'#c8bfa8',5:'#20282a',6:'#ffffff',7:'#4a6a70',8:'#a89a7c',9:'#566a4a',10:'#dcd2b4',11:'#6e4e36',12:'#d2a04e',13:'#cbbd96',14:'#94322f',15:'#c4b79c',16:'#9c7a48',17:'#e4d8b0',18:'#8a8878'}
E={6:('#c8702c','#ffe6a4')}
SKY=[(0,'#152430'),(90,'#2a4048'),(180,'#5a6660'),(250,'#a88a68'),(292,'#e0a870')]
def cl_(c,X,Y):
    g=np.clip(1-np.hypot(X+430,(Y-285)*1.7)/620,0,1)**1.8;g=dq(g,12,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#ffd08c')-c)*g*.62
    n=noise(*X.shape,240,22,19,5);v=dq(np.clip((n-.49)*4.6,0,1)*np.clip((285-Y)/60,0,1),6,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#33474c'),(.6,'#8a7058'),(1,'#f0b880')],np.clip(Y/280,0,1)**1.2);c=c+(s-c)*v*.66
    R=np.random.default_rng(4);h,w=X.shape
    for i in range(150):
        x,y=R.integers(0,w),int(150*R.random()**1.4);a=.25+.6*R.random()**3;c[y,x]=c[y,x]*(1-a)+np.array((226,232,226))*a
    return c
W=1180
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.03)
fog=lambda X,Y:grad([(0,'#6a6e66'),(1,'#d8a474')],np.clip(1-np.hypot(X+430,(Y-270)*1.3)/900,0,1))
r=Raw('alex',1,ss);im=paint(r,ALB,LIGHT,fog,D=2300,Fmax=.8,emit=E,edge=.2,gain=1.05);B.add('harbor',im,r.x0,r.y0,.10)
r=Raw('alex',2,ss);im=paint(r,ALB,LIGHT,fog,D=1300,Fmax=.55,emit=E,edge=.25,gain=1.05);B.add('city',im,r.x0,r.y0,.26)
r=Raw('alex',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.12,lift=.055);B.add('stage',im,r.x0,r.y0,1)
B.view(f'{PIC}/alex.png');B.save()

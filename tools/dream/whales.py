# 雪城上空的鲸
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('whales')
LIGHT=[(0,'#090f14'),(.16,'#16232b'),(.33,'#2b4049'),(.50,'#4c666c'),(.68,'#80968f'),(.85,'#bcc4b0'),(1,'#f0ecd2')]
ALB={1:'#8c8f88',2:'#dde4e0',3:'#ffffff',4:'#1a2226',5:'#5e6a6c',6:'#d8d8c8',7:'#8a6a4c',8:'#96343a',9:'#586668',10:'#b08a50',11:'#4c6458',20:'#61757c',21:'#d8dac6',22:'#0c1012',23:'#b4b8a4'}
E={3:('#8a5428','#ffd890')}
SKY=[(0,'#0d171f'),(90,'#1b2d38'),(180,'#38505a'),(250,'#6a7a76'),(300,'#a89a80')]
def cl_(c,X,Y):
    R=np.random.default_rng(6);h,w=X.shape
    for i in range(170): x,y=R.integers(0,w),int(150*R.random()**1.4);a=.15+.55*R.random()**3;c[y,x]=c[y,x]*(1-a)+np.array((220,230,226))*a
    for sx,sy,sd,q,k in ((250,40,13,.47,.62),(170,17,41,.50,.5)):
        n=noise(h,w,sx,sy,sd,5);v=dq(np.clip((n-q)*3.8,0,1)*np.clip((300-Y)/70,0,1),7,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#22363f'),(.55,'#5a6e6e'),(1,'#b8a486')],np.clip(Y/280,0,1)**1.3);c=c+(s-c)*v*k
    g=np.clip(1-np.hypot(X-60,(Y-300)*1.9)/420,0,1)**2;g=dq(g,10,1.5,int(X[0,0]),0)[...,None];return c+(hx('#dcb684')-c)*g*.5
W=1180
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.02)
fog=lambda X,Y:grad([(0,'#4a6068'),(1,'#a09682')],np.clip((Y-140)/170,0,1))
r=Raw('whales',1,ss);im=paint(r,ALB,LIGHT,fog,D=560,Fmax=.82,emit=E,edge=.15);B.add('far',im,r.x0,r.y0,.07)
fog=lambda X,Y:grad([(0,'#43585f'),(1,'#8c8a7c')],np.clip((Y-180)/170,0,1))
r=Raw('whales',2,ss);im=paint(r,ALB,LIGHT,fog,D=330,Fmax=.62,emit=E,edge=.25,gain=1.05);B.add('city',im,r.x0,r.y0,.24)
r=Raw('whales',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.05);B.add('stage',im,r.x0,r.y0,1)
N=range(0,12,1 if ss>1 else 4);S=3 if ss>1 else 2
B.sheet('big',[paint(Raw('whales',11+i,S),ALB,LIGHT,'#5c7074',F=np.full((236,376),.12),edge=.25,gain=1.42) for i in N],ax=166,ay=106)
B.sheet('mid',[paint(Raw('whales',31+i,S+1),ALB,LIGHT,'#6a7c7c',F=np.full((100,160),.36),edge=.25,gain=1.36,nt=10) for i in N],ax=70,ay=45)
A=Image.new('RGB',(1040,300),(62,82,86))
for n,x,y in (('big',0,0),('mid',0,210)): q=Image.open(f'{OUT}/whales-{n}.webp').convert('RGBA');A.paste(q,(x,y),q)
A.resize((1560,450),0).save(f'{PIC}/whales-s.png');B.save()

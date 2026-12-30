# 十九世纪末的世博会
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('expo')
LIGHT=[(0,'#070c0e'),(.14,'#131d20'),(.30,'#2a3a3b'),(.46,'#5a5c4c'),(.64,'#a08655'),(.82,'#dcb46c'),(1,'#ffe9b4')]
ALB={1:'#e2dcc8',2:'#ffffff',3:'#1c2426',4:'#8a938f',5:'#ffffff',6:'#d2a95a',7:'#ffffff',8:'#8f9088',9:'#1a2a2e',10:'#9a3034',11:'#5f7f70',12:'#c4bfae',13:'#ffffff',14:'#c08a4a',15:'#c0a080'}
E={2:('#3a2a18','#f0b45c'),5:('#e8a24a','#fff2c8'),7:('#1c2c30','#d8b878'),13:('#e8b868','#fff6da')}
SKY=[(0,'#060a10'),(120,'#0d161c'),(220,'#1c2a2e'),(292,'#3e4038')]
fog=lambda X,Y:grad([(0,'#141e22'),(1,'#4c473a')],np.clip((Y-60)/240,0,1))
W=1180
def cl_(c,X,Y):
    n=noise(*X.shape,170,30,5,5);v=dq(np.clip((n-.45)*3.6,0,1)*np.clip(Y/60,0,1)*np.clip((330-Y)/80,0,1),5,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#1a2428'),(1,'#5c4f3c')],np.clip(Y/300,0,1)**1.6);return c+(s-c)*v*.55
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.03)
r=Raw('expo',1,ss);im=paint(r,ALB,LIGHT,fog,D=1500,Fmax=.6,emit=E,edge=.2);B.add('far',im,r.x0,r.y0,.09)
r=Raw('expo',2,ss);r.m[(r.m==9)]=0;im=paint(r,ALB,LIGHT,fog,D=1700,Fmax=.4,emit=E,edge=.25);B.add('palace',im,r.x0,r.y0,.24)
r=Raw('expo',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3);B.add('stage',im,r.x0,r.y0,1)
B.view(f'{PIC}/expo.png');B.save()

# 巴别塔的建造
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('babel')
LIGHT=[(0,'#0c1213'),(.16,'#1d2726'),(.34,'#3d4742'),(.52,'#75705a'),(.74,'#b8a06c'),(1,'#f3dca4')]
ALB={1:'#c4bda8',2:'#93564a',3:'#20262a',4:'#7a624a',5:'#b0a284',6:'#c4b592',7:'#bdb096',8:'#a89878',9:'#6f8a86',10:'#5c6a4c',11:'#ffffff',12:'#8a2f30',13:'#8a8674',14:'#5a4c3c',15:'#6a6a5c'}
SKY=[(0,'#26322f'),(90,'#465049'),(180,'#7d7a62'),(250,'#ab9a70'),(300,'#c9b17c')]
fog=lambda X,Y:grad([(0,'#6d6f5c'),(.55,'#a4946c'),(1,'#c9b17c')],np.clip((Y-60)/240,0,1)*.8+.2*np.clip(-X/650,0,1))
W=1180
def cl_(c,X,Y):
    n=noise(*X.shape,150,34,3,5);m=noise(*X.shape,60,16,8,4);v=np.clip((n*.7+m*.3-.47)*4.2,0,1)*np.clip((300-Y)/120,0,1)*np.clip(Y/40+.4,0,1);v=dq(v,5,1.5,int(X[0,0]),0)[...,None]
    s=grad([(0,'#5b6256'),(1,'#d6bf8c')],np.clip((Y/300)*.8+.25*np.clip(-X/600,0,1),0,1));return c+(s-c)*v*.62
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.03)
r=Raw('babel',1,ss);im=paint(r,ALB,LIGHT,fog,D=2500,Fmax=.86,ground=(262,300,.26),gain=1.16,edge=.25);B.add('tower',im,r.x0,r.y0,.22)
r=Raw('babel',2,ss);im=paint(r,ALB,LIGHT,fog,D=620,Fmax=.7,ground=(420,300,.0),gain=1.08,emit={11:('#a8402a','#ffc06a')},edge=.25);B.add('yard',im,r.x0,r.y0,.5)
r=Raw('babel',9,ss);im=paint(r,ALB,LIGHT,None,gain=.86,edge=.3);B.add('stage',im,r.x0,r.y0,1)
B.view(f'{PIC}/babel.png');B.save()

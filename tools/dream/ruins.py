# 末世的绿地
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('ruins')
LIGHT=[(0,'#0c1513'),(.14,'#1c2c27'),(.30,'#3c5346'),(.48,'#6d8262'),(.66,'#a5a56a'),(.84,'#d8c884'),(1,'#fff2bc')]
ALB={1:'#a9aa9c',2:'#141a18',3:'#5f8048',4:'#7f9048',5:'#7c9450',6:'#8c5038',7:'#7e8a84',8:'#5a7a74',9:'#6e8a40',10:'#c9ccbe',11:'#6a5440',12:'#c2564c',13:'#a0b0a8',14:'#6f8a78',15:'#5a8468'}
SKY=[(0,'#3a4c48'),(90,'#5a6c62'),(190,'#8d9880'),(292,'#c4c096')]
def cl_(c,X,Y):
    g=np.clip(1-np.hypot(X+330,(Y-20)*1.2)/560,0,1)**1.8;g=dq(g,12,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#f0e6b8')-c)*g*.7
    n=noise(*X.shape,190,40,9,5);v=dq(np.clip((n-.46)*3.6,0,1)*np.clip((292-Y)/90,0,1),5,1.5,int(X[0,0]),0)[...,None];return c+(hx('#d8d8b8')-c)*v*.45
W=1180
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.03)
fog=lambda X,Y:grad([(0,'#8a9a80'),(1,'#d8d4a4')],np.clip(1-np.hypot(X+330,(Y-40))/760,0,1))
r=Raw('ruins',1,ss);im=paint(r,ALB,LIGHT,fog,D=640,Fmax=.84,edge=.12);B.add('city',im,r.x0,r.y0,.08)
r=Raw('ruins',2,ss);im=paint(r,ALB,LIGHT,fog,D=620,Fmax=.55,edge=.25,gain=1.05);B.add('dish',im,r.x0,r.y0,.26)
r=Raw('ruins',9,ss);im=paint(r,ALB,LIGHT,None,edge=.3);B.add('stage',im,r.x0,r.y0,1)
B.view(f'{PIC}/ruins.png');B.save()

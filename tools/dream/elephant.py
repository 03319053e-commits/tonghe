# 骑着巨象的古代文明
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('elephant')
LIGHT=[(0,'#0d1412'),(.16,'#1d2a26'),(.34,'#3b4c40'),(.52,'#6e7456'),(.70,'#ab9a64'),(.86,'#dcc080'),(1,'#fff0bc')]
ALB={1:'#8f8c80',2:'#a08c80',3:'#e8e0c4',4:'#98302f',5:'#d8a84e',6:'#a8a288',7:'#4c6a5c',8:'#ffffff',9:'#74503a',10:'#5c7a48',11:'#7f8f54',12:'#7a9488',13:'#1c2220',14:'#8a7a58',15:'#141818',16:'#b03a34'}
E={8:('#b06a2c','#ffdc8c')}
SKY=[(0,'#34463f'),(100,'#5f6f5c'),(200,'#a09a70'),(292,'#dcc48c')]
def cl_(c,X,Y):
    sx,sy=190,150;d=np.hypot(X-sx,(Y-sy));g=np.clip(1-d/420,0,1)**2;g=dq(g,12,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#f6e2a8')-c)*g*.7
    n=noise(*X.shape,210,28,9,5);v=dq(np.clip((n-.47)*3.8,0,1)*np.clip((290-Y)/80,0,1),5,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#e6d6a4')-c)*v*.4
    q=d<40;k=(~((Y>sy+6)&((Y.astype(int)%7)<np.clip((Y-sy)/9,0,5).astype(int))));return np.where((q&k)[...,None],hx('#fbeec0'),c)
W=1180
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.03)
fog=lambda X,Y:grad([(0,'#94987a'),(1,'#e2ce98')],np.clip(1-np.hypot(X-190,(Y-150))/640,0,1))
r=Raw('elephant',1,ss);im=paint(r,ALB,LIGHT,fog,D=900,Fmax=.84,edge=.12);B.add('far',im,r.x0,r.y0,.07)
r=Raw('elephant',2,ss);im=paint(r,ALB,LIGHT,fog,D=520,Fmax=.62,edge=.25,gain=1.05);B.add('land',im,r.x0,r.y0,.24)
r=Raw('elephant',8,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.25);B.add('head',im,r.x0,r.y0,.86)
r=Raw('elephant',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3);B.add('stage',im,r.x0,r.y0,1)
N=12 if ss>1 else 3
def walk(a,q,f): 
    o=[]
    for i in range(12):
        if ss<2 and i%4: continue
        r=Raw('elephant',a+i,q);o.append(paint(r,ALB,LIGHT,fog='#c8b888',F=np.full(r.s.shape,f),emit=E,edge=.3,gain=1.06))
    return o
B.sheet('big',walk(11,2 if ss<2 else 3,.10),ax=162,ay=310);B.sheet('mid',walk(31,3,.34),ax=68,ay=128)
q=Image.open(f'{OUT}/elephant-big.webp').convert('RGBA');V=Image.new('RGB',(900,330),(150,146,116));V.paste(q,(0,0),q);q=Image.open(f'{OUT}/elephant-mid.webp').convert('RGBA');V.paste(q,(0,0),q);V=V.resize((1350,495),0);V.save(f'{PIC}/elephant-s.png')
B.view(f'{PIC}/elephant.png');B.save()

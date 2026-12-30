# 中世纪的教堂
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('nave')
LIGHT=[(0,'#060a0b'),(.16,'#121b1c'),(.32,'#26332f'),(.48,'#4c5344'),(.66,'#8a7a52'),(.84,'#cda462'),(1,'#ffe0a0')]
ALB={1:'#b9b6a6',2:'#cfcab6',3:'#ffffff',4:'#161a1a',5:'#a8a08c',6:'#6a4830',7:'#dcae58',8:'#e8dcb8',9:'#ffffff',10:'#9a2e30',11:'#101414',12:'#4a504e',13:'#ffffff',14:'#ece0bc'}
E={9:('#f0a848','#fff4c8')}
GL=[(.0,'#5c1a1e'),(.16,'#a83a34'),(.30,'#1c4a52'),(.44,'#2f7a7c'),(.56,'#c08a3c'),(.68,'#e8c878'),(.78,'#2a5a3c'),(.88,'#6a2430'),(1,'#d8e0c8')]
def glass(im,r,ids,k=1.):
    q=np.isin(r.m,ids);i=np.clip((r.s*9).astype(int),0,8);c=np.stack([hx(b) for _,b in GL])[i];im[q,:3]=step(c[q]*k);im[q,3]=255;return im
fog=lambda X,Y:grad([(0,'#26322f'),(.55,'#6a6248'),(1,'#a8905c')],np.clip(1.08-np.hypot(X*.9,(Y-262)*.8)/260,0,1))
for k,(nm,p,D,g) in enumerate((('apse',.10,120,1.3),('mid',.26,260,1.35),('near',.50,900,1.3)),1):
    r=Raw('nave',k,ss);im=paint(r,ALB,LIGHT,fog,D=D,Fmax=.6,emit=E,edge=.25,gain=g,nt=14);im=glass(im,r,[3,13],1.12 if k==1 else 1.);B.add(nm,im,r.x0,r.y0,p,colors=240)
r=Raw('nave',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.45,lift=.05);B.add('stage',im,r.x0,r.y0,1)
B.view(f'{PIC}/nave.png',top=60);B.save()

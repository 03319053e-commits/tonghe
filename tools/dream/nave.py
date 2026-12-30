# 中世纪的教堂
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('nave')
LIGHT=[(0,'#060a0b'),(.16,'#121b1c'),(.32,'#26332f'),(.48,'#4c5344'),(.66,'#8a7a52'),(.84,'#cda462'),(1,'#ffe0a0')]
ALB={1:'#b9b6a6',2:'#cfcab6',3:'#ffffff',4:'#161a1a',5:'#a8a08c',6:'#6a4830',7:'#dcae58',8:'#e8dcb8',9:'#ffffff',10:'#8a2a2e',11:'#101414',12:'#4a504e',13:'#ffffff',14:'#ece0bc'}
E={9:('#f0a848','#fff4c8')}
GL=[(.0,'#5c1a1e'),(.16,'#a83a34'),(.30,'#1c4a52'),(.44,'#2f7a7c'),(.56,'#c08a3c'),(.68,'#e8c878'),(.78,'#2a5a3c'),(.88,'#6a2430'),(1,'#d8e0c8')]
def glass(im,r,ids,k=1.):
    q=np.isin(r.m,ids);i=np.clip((r.s*9).astype(int),0,8);c=np.stack([hx(b) for _,b in GL])[i];im[q,:3]=step(c[q]*k);im[q,3]=255;return im
fog=lambda X,Y:grad([(0,'#26322f'),(.55,'#6a6248'),(1,'#a8905c')],np.clip(1.08-np.hypot(X*.9,(Y-262)*.8)/260,0,1))
r=Raw('nave',1,ss);F=np.minimum(1-np.exp(-np.maximum(r.z-9,0)/175),.62);im=paint(r,ALB,LIGHT,fog,F=F,emit=E,edge=.26,gain=1.36,nt=14);im=glass(im,r,[3,13],1.06);B.add('all',im,r.x0,r.y0,1,colors=250)
# 最前面那根柱子、烛架和跪凳再单独留一份，修士从柱子后面走出来
fr=im.copy();fr[(r.z>19.4)|(r.m==5)]=0;B.add('front',fr,r.x0,r.y0,1,colors=250)
B.view(f'{PIC}/nave.png',top=60);B.view(f'{PIC}/nave-l.png',top=138,cam=-330,V=640,H=362);B.save()

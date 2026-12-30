# 冰湖上的流星雨
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('icelake')
LIGHT=[(0,'#04080c'),(.2,'#0d1a22'),(.42,'#223a44'),(.62,'#4a6c74'),(.80,'#8aa9a8'),(1,'#d8ece2')]
ALB={1:'#e6eef0',2:'#5c6a70',3:'#eef8f8',4:'#9cc0c4',5:'#d8ecec',6:'#33483f',7:'#7a6046',8:'#ffffff',9:'#141a1c',10:'#7e8a8c',11:'#0c1418',12:'#8a3034',13:'#5a4838'}
E={8:('#c07a34','#ffe2a0')}
SKY=[(0,'#03060b'),(140,'#081019'),(240,'#10202a'),(292,'#223a40')]
def cl_(c,X,Y): # 银河斜着过去，星星大小不一
    u=(X*.52+Y*.86)-60;v=(X*.86-Y*.52);n=noise(*X.shape,90,70,3,6);m=noise(*X.shape,38,30,8,5);b=np.exp(-((u+60*(n-.5))/86)**2)*(.45+.9*n);dk=np.exp(-((u+18+70*(m-.5))/22)**2)*.8;g=np.clip(b-dk*.55,0,1);q=dq(g*.95,9,1.35,int(X[0,0]),0)[...,None]
    c=c+(grad([(0,'#1a3038'),(.5,'#4a5c5c'),(1,'#b8ac90')],g)-c)*q*.72;R=np.random.default_rng(12);h,w=X.shape
    for i in range(2300):
        x,y=R.integers(0,w),int(292*R.random()**1.15);k=R.random()**5;p=g[y,x] if y<h else 0
        if y>=h or R.random()>.45+.6*p: continue
        co=[(214,228,240),(240,226,200),(190,214,232)][R.integers(3)];a=.22+.78*k;c[y,x]=c[y,x]*(1-a)+np.array(co)*a
        if k>.55 and 1<x<w-2 and 1<y<h-2:
            for dx,dy in((1,0),(-1,0),(0,1),(0,-1)): c[y+dy,x+dx]=c[y+dy,x+dx]*(1-a*.42)+np.array(co)*a*.42
    return c
W=1180
B.add('sky',sky(W,293,0,SKY,26,-W//2,cl_),-W//2,0,.02,colors=240)
fog=lambda X,Y:grad([(0,'#122028'),(1,'#2c4448')],np.clip((Y-100)/192,0,1))
r=Raw('icelake',1,ss);im=paint(r,ALB,LIGHT,fog,D=9000,Fmax=.72,ground=(200,292,.5),edge=.18);im[(r.Y>292)]=0;B.add('mount',im,r.x0,r.y0,.05)
r=Raw('icelake',2,ss);r.m[r.Y>296]=0;im=paint(r,ALB,LIGHT,fog,D=700,Fmax=.6,emit=E,edge=.2,gain=.86);B.add('shore',im,r.x0,r.y0,.16)
r=Raw('icelake',3,max(ss,2));im=paint(r,ALB,LIGHT,None,nt=10);k=np.clip((r.Y-292)/70,0,1);keep=bay(r.h,r.w)<.30+.75*k;im[~keep]=0;B.add('ice',im,r.x0,r.y0,1,ground=1)
r=Raw('icelake',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.05);B.add('stage',im,r.x0,r.y0,1)
B.view(f'{PIC}/icelake.png');B.save()

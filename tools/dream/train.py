# 海面上的夜车
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('train')
LIGHT=[(0,'#070c11'),(.16,'#121e26'),(.33,'#25363c'),(.50,'#4a5a54'),(.68,'#907f58'),(.84,'#d0a05c'),(1,'#ffdf9c')]
ALB={1:'#8a5a3c',2:'#a08a68',3:'#4e5a5c',4:'#d2a04c',5:'#98303a',6:'#5c7478',7:'#ffffff',8:'#8c6a4a',9:'#3e4c4e',10:'#8a2c34',11:'#8c8a6c',12:'#8c928c',13:'#d4d2c0',14:'#5e7c58',15:'#ffffff',16:'#141a1c',17:'#7c4c34',18:'#c8bc9c',19:'#ffffff'}
E={7:('#c8783a','#fff0b8'),15:('#a8602c','#ffd894'),19:('#6a1a1c','#e8564a')}
SKY=[(0,'#070d14'),(120,'#0c1822'),(220,'#17303a'),(292,'#3c5a5a')]
def cl_(c,X,Y): # 银河从海平线正中立起来
    h,w=X.shape;R=np.random.default_rng(31);u=(X-10-(292-Y)*.16);wd=54+.34*(292-Y);n=noise(h,w,90,120,7,6);n2=noise(h,w,34,70,19,6);b=np.exp(-(u/wd)**2)*(.34+.66*np.clip((n-.30)*2.4,0,1))+.42*np.exp(-(u/(wd*.36))**2);du=np.exp(-((u+16*np.sin(Y*.017)+52*(n2-.5))/(wd*.20))**2)*np.clip((n2-.30)*2.6,0,1);b=np.clip(b-du*.62,0,1);f=dq(b*.98,16,1.6,int(X[0,0]),0)
    c=c+(grad([(0,'#22404a'),(.40,'#5e746e'),(.72,'#a8a484'),(1,'#f2e2b8')],f)-c)*np.clip(f*1.3,0,1)[...,None]
    for i in range(3100):
        x,y=R.integers(0,w),int(290*R.random()**1.05);k=np.exp(-(u[y,x]/wd[y,x])**2)
        if R.random()>.30+.70*k: continue
        a=.22+.78*R.random()**3;q=np.array((255,238,208) if R.random()<.28 else (212,232,236));c[y,x]=c[y,x]*(1-a)+q*a
        if a>.88 and 0<x<w-1 and 0<y: 
            for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)): c[y+dy,x+dx]=c[y+dy,x+dx]*.62+q*.38
    g=np.clip(1-np.abs(Y-292)/60,0,1)**2;g=dq(g,8,1.5,int(X[0,0]),0)[...,None];return c+(hx('#7c9084')-c)*g*.42
W=1560
B.add('sky',sky(W,293,0,SKY,30,-W//2,cl_),-W//2,0,1)
r=Raw('train',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.1);B.add('stage',im,r.x0,r.y0,1)
for q,f in enumerate((.12,.34,.56)): B.sheet(f'i{q}',[paint(Raw('train',11+q*5+i,5),ALB,LIGHT,'#2c464c',F=np.full(Raw('train',11+q*5+i,5).s.shape,f),emit=E,nt=9,gain=1.05) for i in range(5)])
import json
for q in range(3): j=B.J[f'i{q}'];j['ax']=j['w']//2;j['ay']=j['h']-1
A=Image.new('RGB',(720,190),(20,34,42));y=0
for q in range(3): im=Image.open(f'{OUT}/train-i{q}.webp').convert('RGBA');A.paste(im,(0,y),im);y+=im.height+2
A.resize((1440,380),0).save(f'{PIC}/train-s.png');B.save()
B.view(f'{PIC}/train.png',V=640,H=362,top=138)

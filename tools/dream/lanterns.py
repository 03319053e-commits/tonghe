# 一万盏河灯
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('lanterns')
LIGHT=[(0,'#070d11'),(.16,'#122026'),(.33,'#24393c'),(.50,'#465c54'),(.68,'#8a8462'),(.84,'#cfa062'),(1,'#ffdc9a')]
ALB={1:'#8a968c',2:'#5a7a58',3:'#8c9088',4:'#7a5a3e',5:'#d8ccaa',6:'#96343a',7:'#a89468',8:'#6e6048',9:'#6c8458',10:'#a08c56',11:'#ffffff',12:'#23282a',13:'#2a2e2c',14:'#b89c60',15:'#c8a080',16:'#4a5a5e',17:'#5e7450',30:'#ffffff',31:'#ffffff'}
E={11:('#d8843c','#fff0b0'),30:('#b0582c','#ffe2a0'),31:('#a84a3c','#ffd8a8')}
SKY=[(0,'#081016'),(110,'#10212a'),(210,'#23383e'),(300,'#4c5c54')]
def cl_(c,X,Y):
    R=np.random.default_rng(14);h,w=X.shape
    for i in range(360): x,y=R.integers(0,w),int(230*R.random()**1.3);a=.2+.75*R.random()**3;c[y,x]=c[y,x]*(1-a)+np.array((222,232,222))*a
    mx_,my=118,146;d=np.hypot(X-mx_,Y-my);g=np.clip(1-d/210,0,1)**2.4;g=dq(g,10,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#8a9a82')-c)*g*.5
    q=(d<17)&(np.hypot(X-mx_+9,Y-my-3)>15.5);c=np.where(q[...,None],hx('#f2e8c0'),c)
    n=noise(h,w,260,18,23,5);v=dq(np.clip((n-.50)*4.4,0,1)*np.clip((Y-40)/120,0,1),6,1.5,int(X[0,0]),0)[...,None];return c+(hx('#5a6c62')-c)*v*.5
W=1180
B.add('sky',sky(W,330,0,SKY,28,-W//2,cl_),-W//2,0,.02)
mist=lambda y0,a,c1,c2:(lambda X,Y:grad([(0,c1),(1,c2)],np.clip((Y-150)/150,0,1)))
def layer(k,nm,p,D,Fm,base,gain):
    r=Raw('lanterns',k,ss);F=1-np.exp(-r.z/D);n=noise(r.h,r.w,170,20,31+k,4);m=np.clip((r.Y-base)/70+(n-.5)*1.5,0,1);F=np.clip(1-(1-F)*(1-.86*m*m*(3-2*m)),0,1)
    im=paint(r,ALB,LIGHT,mist(0,0,'#2a4248','#68786a'),F=F,Fmax=Fm,emit=E,edge=.2,gain=gain);B.add(nm,im,r.x0,r.y0,p)
layer(1,'far',.06,1100,.93,232,1.0);layer(2,'near',.16,620,.88,262,1.1)
r=Raw('lanterns',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.12);B.add('stage',im,r.x0,r.y0,1)
B.sheet('boat',[paint(Raw('lanterns',11+i,4),ALB,LIGHT,None,emit=E,edge=.35,gain=1.15,nt=9) for i in range(4)],ax=68,ay=68)
W2={**E,30:('#8a7a50','#fff6d8'),31:('#8c8470','#fff4e0')};W3={**E,30:('#8c2c2c','#ffb088'),31:('#4a6a5a','#e0f0c0')}
for z,(a,b,ax,ay) in {'l':(21,22,14,18),'m':(23,24,9,11),'s':(25,26,5,6)}.items(): B.sheet('l'+z,[paint(Raw('lanterns',k,5),ALB,LIGHT,None,emit=em,nt=8) for em in (E,W2,W3) for k in (a,b)],ax=ax,ay=ay)
A=Image.new('RGB',(620,160),(26,44,48));y=0
for n,x,y in (('boat',0,0),('ll',0,90),('lm',200,90),('ls',340,90)): q=Image.open(f'{OUT}/lanterns-{n}.webp').convert('RGBA');A.paste(q,(x,y),q)
A.resize((1860,480),0).save(f'{PIC}/lanterns-s.png');B.save()

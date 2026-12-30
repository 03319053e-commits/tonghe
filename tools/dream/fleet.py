# 无畏舰林立的海面
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('fleet')
LIGHT=[(0,'#080c0f'),(.18,'#161e22'),(.36,'#2c383b'),(.54,'#525b58'),(.72,'#8a7f68'),(.88,'#c69a68'),(1,'#f2cf9a')]
ALB={1:'#8c9894',2:'#86806c',3:'#7e8a86',4:'#15191a',5:'#6e7874',6:'#59625f',7:'#ffffff',8:'#a03034',9:'#c0944c',10:'#a39c84',11:'#a8c0b8',12:'#6e4e36',13:'#8a9692',14:'#ffffff',15:'#e8e4d0'}
E={7:('#c8a060','#fff4cc'),14:('#14191a','#f0b860')}
SKY=[(0,'#10171b'),(110,'#1f2a2e'),(200,'#39423f'),(258,'#6a5646'),(284,'#a8624a'),(293,'#d08a58')]
def cl_(c,X,Y):
    n=noise(*X.shape,240,26,4,6);m=noise(*X.shape,80,12,9,5);y=Y/292.;v=np.clip((n*.72+m*.28-.36-.10*(y>.9))*4.6,0,1)*np.clip((286-Y)/26,0,1);v=dq(v,7,1.4,int(X[0,0]),0)[...,None];up=np.clip((noise(*X.shape,60,9,14,4)-.4)*3,0,1)
    dark=grad([(0,'#0e1417'),(.6,'#1f2628'),(1,'#33302e')],y);lit=grad([(0,'#232c2f'),(.6,'#5a4a42'),(1,'#a85e48')],y);s=dark+(lit-dark)*dq(np.clip((y-.35)*1.5,0,1)*up,5,1.5,int(X[0,0]),0)[...,None];return c+(s-c)*v*.94
W=1180
B.add('sky',sky(W,293,0,SKY,30,-W//2,cl_),-W//2,0,.03)
# 海：底色按远近排开，再撒两层浪尖。浪尖横着绕一圈接得上，可以一直往两边走
def sea(seed,w=1400,y0=292,h=348,n=5200,a=1.,dark=False):
    R=np.random.default_rng(seed);o=np.zeros((h,w,4),np.uint8)
    for i in range(n):
        u=R.random()**1.25;y=int(1+u*(h-2));p=(y+2)/182.;l=max(1,int(R.uniform(3,17)*p**.92*1.6));x=R.integers(0,w);k=R.random();t=np.clip(p*1.1,0,1)
        c=grad([(0,'#7d6652'),(.25,'#5a6058'),(1,'#3f5253')],np.array(t)) if not dark else grad([(0,'#4a4640'),(.3,'#1c2628'),(1,'#0c1315')],np.array(t))
        if k>.93 and not dark: c=grad([(0,'#d08a58'),(.3,'#b8997a'),(1,'#a8b4ac')],np.array(t))
        for j in range(l):
            hgt=1 if p<.9 or abs(j-l/2)>l*.3 else 2
            for q in range(hgt):
                if y+q<h: o[y+q,(x+j)%w,:3]=step(c);o[y+q,(x+j)%w,3]=255
    return o
Y=np.arange(348)[:,None]+292.+np.zeros((1,1400));g=dq(np.clip((Y-292)/200,0,1)**.55,22,1.4,0,0);base=grad([(0,'#b07458'),(.07,'#7c5c4c'),(.20,'#4c4c48'),(.42,'#2c3a3d'),(.7,'#1a272b'),(1,'#101a1d')],g);o=np.full((348,1400,4),255,np.uint8);o[...,:3]=step(base)
B.add('sea',o,-700,292,.2);B.add('wa',sea(1,dark=True,n=5200),-700,292,1,ground=1,wrap=1400);B.add('wb',sea(2,n=4200),-700,292,1,ground=1,wrap=1400)
fogs=[0,.10,.18,.28,.38,.48]
def rimtop(im,c,k): # 天边的红光勾出船的上沿
    a=im[...,3]>0;up=np.vstack([np.zeros((1,a.shape[1]),bool),a[:-1]]);t=a&~up;o=im.astype(float);o[t,:3]=o[t,:3]*(1-k)+hx(c)*k;o[...,:3]=step(o[...,:3]);o[...,3]=im[...,3];return o.astype(np.uint8)
for i in range(6):
    r=Raw('fleet',11+i,4 if i else max(3,ss));im=paint(r,ALB,LIGHT,'#4c3c38',F=np.full(r.s.shape,fogs[i]),emit=E,edge=.3,gain=1.0+.10*(i>0));im=rimtop(im,'#d08468',.62-.05*i);B.sheet(f's{i}',[im],ax=-r.x0,ay=-r.y0)
r=Raw('fleet',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3);B.add('stage',im,r.x0,r.y0,1)
V=Image.new('RGB',(1000,560),(92,84,76));y=0
for i in range(6): q=Image.open(f'{OUT}/fleet-s{i}.webp').convert('RGBA');q=q.resize((q.width*2,q.height*2),0) if i<3 else q.resize((q.width*3,q.height*3),0);V.paste(q,([0,500,500,0,500,800][i],[0,340,150,370,0,0][i]),q)
V.save(f'{PIC}/fleet-s.png');B.view(f'{PIC}/fleet.png');B.save()

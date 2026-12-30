# 漫天的双翼飞机
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('biplane')
LIGHT=[(0,'#10181c'),(.18,'#24333a'),(.36,'#465a5e'),(.54,'#82887e'),(.72,'#c2a688'),(.88,'#ecc89a'),(1,'#fff0cc')]
ALB={1:'#8f9a84',2:'#d8cfb4',3:'#9c3134',4:'#23282a',5:'#8a6a48',6:'#8e9894',7:'#f2ece0',8:'#a9b0a6',9:'#6a6a5e',10:'#ffffff',11:'#ffffff',12:'#c2944c',13:'#9a9478',14:'#e4e0d0',15:'#ffffff',16:'#7e8c86',17:'#6e7c78',18:'#b89a5c',19:'#7e282e',20:'#5a4032',21:'#ffffff',22:'#8a6a4c'}
E={10:('#4a5a58','#f4dca8'),11:('#7a5a30','#ffdc94'),21:('#1c2420','#f0e4bc')}
SKY=[(0,'#1f2e36'),(110,'#3c5358'),(200,'#7a857c'),(262,'#c0a684'),(300,'#e6c292')]
def cl_(c,X,Y):
    sx,sy=250,236;d=np.hypot((X-sx),(Y-sy)*1.15);g=np.clip(1-d/330,0,1)**2.2;g=dq(g,12,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#ffe6b0')-c)*g*.75
    n=noise(*X.shape,230,20,9,5);v=dq(np.clip((n-.50)*4.4,0,1)*np.clip((250-Y)/60,0,1),5,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#5c6e70'),(1,'#f0cfa0')],np.clip(Y/260,0,1)**1.3);c=c+(s-c)*v*.6
    q=d<17;c=np.where(q[...,None],hx('#fff4d2'),c);return c
W=1180
B.add('sky',sky(W,330,0,SKY,30,-W//2,cl_),-W//2,0,.03)
fog=lambda X,Y:grad([(0,'#b7a48a'),(1,'#f0cfa0')],np.clip(1-np.hypot(X-250,(Y-250)*1.4)/620,0,1))
CL={1:'#ffffff'};CLG=[(0,'#1d2b32'),(.20,'#33464c'),(.40,'#566a6c'),(.58,'#87877a'),(.76,'#bf9f7c'),(.90,'#e2c094'),(1,'#ffeac2')]
def cloud(P,haze,g=1.,lane=0,fy=0):
    r=P;big=noise(P.h,P.w,210,64,77,3);r.s=r.s*(.62+.62*np.clip((big-.32)*2.2,0,1))*g+lane*np.exp(-((r.X-250)/(26+(r.Y-262)*.9))**2)*np.clip((r.Y-262)/40,0,1)
    for x in range(P.w): # 漏出来的空格往下补满
        k=np.flatnonzero(r.m[:,x]);
        if len(k):
            a=max(k[0],fy-P.y0);z=r.m[a:,x]==0
            for j in np.flatnonzero(z): r.s[a+j,x]=r.s[a+j-1,x]*.985 if a+j else .4;r.f[a+j,x]=r.f[a+j-1,x]
            r.m[a:,x]=1
    im=paint(r,CL,CLG,fog,nt=12,F=np.clip(r.f+haze(r.X,r.Y),0,1),Fmax=.94);return im
# 云海：从天边往近处一排排叠，越近越大
P=Puffs(1240,270,-620,250,3);R=P.R;y=262.
while y<540:
    u=(y-262)/240;r=2.2+58*u**1.25;x=-660+R.uniform(0,r)
    while x<660: P.ball(x,y+R.uniform(-.2,.5)*r+4,r*R.uniform(.7,1.35),.46+.12*u,sun=(.58,-.72,.22),amb=.34+.06*u,fade=.62*(1-u)**2);x+=r*R.uniform(.7,1.25)
    y+=1.6+r*.42
B.add('sea',cloud(P,lambda X,Y:np.clip((292-Y)/60,0,1)*.4,.92,.26),P.x0,P.y0,.07)
P=Puffs(1500,420,-750,130,8)
for x,y,r in [(-470,250,88),(-590,300,96),(-370,330,54),(436,236,104),(560,300,110),(330,336,52),(700,260,80),(-730,240,90)]: P.heap(x,y,r,30,1.15)
R=P.R;y=372.
while y<560:
    u=(y-372)/120;r=22+46*u;x=-800+R.uniform(0,r)
    while x<800:
        g=abs(x)/420;P.ball(x,y+34*np.exp(-(x/330)**2)+R.uniform(-.4,.4)*r,r*R.uniform(.7,1.35),.62,amb=.36);x+=r*R.uniform(.7,1.2)
    y+=r*.55
B.add('bank',cloud(P,lambda X,Y:np.clip((Y-350)/200,0,1)*.0,.94,fy=392),P.x0,P.y0,.22)
r=Raw('biplane',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.0);B.add('stage',im,r.x0,r.y0,1,colors=230)
B.sheet('helm',[paint(Raw('biplane',41+i,5),ALB,LIGHT,None,edge=.3,gain=1.0) for i in range(6)])
P=[]
for i in range(11,21): r=Raw('biplane',i,4);P.append(paint(r,ALB,LIGHT,None,edge=.35,gain=1.08))
B.sheet('plane',P)
r=Raw('biplane',31,3);B.sheet('ship',[paint(r,ALB,LIGHT,'#c8ae8c',F=np.full(r.s.shape,.22),emit=E,edge=.25)])
A=Image.new('RGB',(1040,420),(120,130,125))
for n,(x,y,k) in {'plane':(0,0,1),'ship':(0,140,2)}.items():
    q=Image.open(f'{OUT}/biplane-{n}.webp').convert('RGBA');A.paste(q.resize((q.width*k,q.height*k),0),(x,y),q.resize((q.width*k,q.height*k),0))
A.save(f'{PIC}/biplane-s.png')
B.view(f'{PIC}/biplane.png',top=60);B.view(f'{PIC}/biplane-r.png',top=138,cam=330,V=640,H=362);B.save()

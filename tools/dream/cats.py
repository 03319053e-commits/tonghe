# 全世界猫的夜行
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('cats')
LIGHT=[(0,'#070c10'),(.17,'#111c22'),(.34,'#22343a'),(.52,'#43585a'),(.70,'#7e8c80'),(.86,'#b8bda4'),(1,'#eceacb')]
ALB={1:'#7d8f8c',2:'#c4beac',3:'#9a7a68',4:'#6fa08e',5:'#ffffff',6:'#161c1f',7:'#8a6e54',8:'#4a5254',9:'#d6b060',10:'#b9bcae',11:'#b0705a',12:'#6e8c62',13:'#ffffff',14:'#a23a38',15:'#8f978f',16:'#f0ecdc',20:'#ffffff',21:'#5c3a38',22:'#ffffff',23:'#3a2e26'}
E={5:('#7a4a24','#f0b868'),20:('#c8d890','#f2f6c0'),22:('#c8782e','#ffe49c')}
SKY=[(0,'#060b11'),(110,'#0d1a22'),(210,'#1c3038'),(292,'#3a4c4c')]
MX,MY,MR=205,204,80
ALB.update({24:'#4c564a',25:'#8c8578',26:'#b4b09a'});E[13]=('#a8602c','#ffd894')
def cl_(c,X,Y):
    d=np.hypot(X-MX,Y-MY);g=np.clip(1-(d-MR)/330,0,1)**2.4;g=dq(g*(d>MR),12,1.5,int(X[0,0]),0)[...,None];c=c+(hx('#8fa08c')-c)*g*.62
    R=np.random.default_rng(11);h,w=X.shape
    for i in range(520):
        x,y=R.integers(0,w),int(290*R.random()**1.3);a=.2+.75*R.random()**3
        if np.hypot(x+X[0,0]-MX,y-MY)>MR+30: c[y,x]=c[y,x]*(1-a)+np.array((222,232,226))*a
    q=d<MR;n=noise(h,w,46,40,5,5);m2=noise(h,w,16,14,8,4);t=.72+.16*np.sqrt(np.clip(1-(d/MR)**2,0,1))-np.clip((n-.50)*3.2,0,.34)-np.clip((m2-.56)*1.6,0,.12)
    for i in range(34): # 环形山
        a=R.uniform(0,6.28);r=MR*.94*np.sqrt(R.random());k=R.uniform(2,8)*(1-r/MR*.4);e=np.hypot(X-MX-r*np.cos(a),Y-MY-r*np.sin(a))/k;t=t+np.where(e<1.25,.08*np.exp(-((e-1)/.18)**2)-.07*(e<.9),0)
    f=dq(np.clip(t,0,1),14,1.6,int(X[0,0]),0);mo=grad([(0,'#5a6054'),(.4,'#989a80'),(.7,'#d6d0a8'),(1,'#fbf4d0')],f);c=np.where(q[...,None],mo,c)
    n=noise(h,w,240,15,29,5);v=dq(np.clip((n-.50)*5,0,1)*np.clip((286-Y)/50,0,1),6,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#16262e'),(1,'#5c6a60')],np.clip(1-d/300,0,1));c=c+(s-c)*v*.62
    # 天边的山，一层比一层淡
    for k,(b,a,l,sd,cc) in enumerate([(268,30,190,3,'#34484a'),(279,20,120,7,'#283a3e')]):
        t=noise(1,w,l,1,sd,5)[0];q=Y>b-a*(t[None,:]-.42)*2.2;u=np.clip(1-np.abs(X-MX)/420,0,1)[...,None];cx=hx(cc)*(1+.55*u);c=np.where(q[...,None],cx,c)
    return c
W=1560
SK=sky(W,640,0,SKY+[(520,'#26363a'),(640,'#1f2e32')],34,-W//2,cl_)
fog=lambda X,Y:grad([(0,'#1c2e36'),(1,'#5a6a5e')],np.clip(1-np.hypot(X-MX,(Y-230)*1.1)/560,0,1))
r=Raw('cats',1,ss);F=np.minimum(1-np.exp(-np.maximum(r.z-22,0)/360),.70);im=paint(r,ALB,LIGHT,fog,F=F,emit=E,edge=.28,gain=1.05);A=SK.copy();over(A,im,0,0);B.add('all',A,r.x0,r.y0,1,colors=250)
fr=im.copy();nf=(r.m>0)&(r.z<13.55)&(r.m!=15);fr[~nf]=0;B.add('front',fr,r.x0,r.y0,1,colors=200) # 烟囱、天窗、花盆在女儿墙前面，猫从它们后头走过去
# 路：每隔一段记下画面上的位置、每米几格、朝向，和有没有被挡住
b,_=cc('cats');Q=np.array([[float(v) for v in l.split()] for l in subprocess.run([b,'90','/dev/null'],capture_output=True,text=True).stdout.splitlines()])
def at(s): return [np.interp(s,Q[:,3],Q[:,i]) for i in range(3)]
SS=list(np.arange(0,130,.5))+list(np.arange(130,Q[-1,3],2.));path=[]
for s in SS:
    x,y,z=at(s);x1,y1,z1=at(min(s+.3,Q[-1,3]));x0,y0,z0=at(max(s-.3,0));X=x*620/z;Y=292+(3.435-y)*620/z;h=np.degrees(np.arctan2(z1-z0,x1-x0));i,j=int(round(X))-r.x0,int(round(Y))-r.y0
    v=1
    if 0<=i<r.w and 2<j<r.h:
        e=max(1,int(round(100/z)));zz=[r.z[j-e-d,i] if r.m[j-e-d,i] else 1e9 for d in (0,1)];v=int(max(zz)>z-max(.7,z*.012) or nf[j-e,i])
    path.append([round(X*2),round(Y*2),round(z*10),round(h/3),v])
print('  路',len(path),'点，挡住',sum(1 for q in path if not q[4]))
def runs(a): return [v for q in a for v in q]
def coat(base,stripe=None,belly=None,point=None,pa=None,pb=None): # 花色：位 1 条纹 2 肚白 4 重点色 8/16 花斑
    o={}
    for b in range(32):
        c=base
        if b&1 and stripe: c=stripe
        if b&8 and pa: c=pa
        if b&16 and pb: c=pb
        if b&4 and point: c=point
        if b&2 and belly: c=belly
        o[32+b]=c
    return o
COAT=[coat('#8c8f86','#565c58','#c8c6b8'),coat('#c08a56','#8e5a38','#e0ccaa'),coat('#30363a'),coat('#d8d4c4'),coat('#e0dac8',pa='#c07a44',pb='#3a3c3c'),coat('#d2c2a2',point='#5a463c'),coat('#3a4044',belly='#e4e0d2',point=None),coat('#7c8c94')]
N=range(8) if ss>1 else (0,)
# 走路的猫：六种大小，每种八个花色、四个朝向（往左、往里斜、差不多背对着、全背对着）、八步
for q in range(6 if ss>1 else 3):
    M=[Raw('cats',100+q*32+e*8+i,4) for e in range(4) for i in N];w,h=M[0].w,M[0].h
    B.sheet(f'w{q}',[paint(m,{**ALB,**C},LIGHT,None,emit=E,edge=.35 if q<4 else .2,gain=1.25,lift=.06,nt=8) for C in COAT for m in M],cols=len(M),colors=220,ax=w//2,ay=-M[0].y0,f=[24,20,16.7,12,9,6.4][q])
S=[Raw('cats',400+i,4) for i in range(2)]
B.sheet('s',[paint(m,{**ALB,**C},LIGHT,None,emit=E,edge=.35,gain=1.25,lift=.06,nt=8) for C in COAT for m in S],colors=200,ax=20,ay=44)
A=Image.new('RGB',(1200,560),(52,70,74));y=0
for n in ['w0','w1','w2','w3','w4','w5','s']:
    try: q=Image.open(f'{OUT}/cats-{n}.webp').convert('RGBA')
    except Exception: continue
    q=q.crop((0,0,min(q.width,1200),q.height//4 if n!='s' else q.height));A.paste(q,(0,y),q);y+=q.height+2
A.save(f'{PIC}/cats-s.png')
B.view(f'{PIC}/cats.png',top=60);B.view(f'{PIC}/cats-r.png',top=138,cam=0,V=640,H=362)
B.save(road=runs(path),step=[130,.5,2])

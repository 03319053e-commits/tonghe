# 梦境底图的上色：把渲染器给的材质、明暗、远近变成有限的颜色和抖动网点，压成无损 WebP。
import os,subprocess,sys,json,hashlib
import numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));TMP=os.environ.get('DREAM_TMP','/tmp/dream');os.makedirs(TMP,exist_ok=True)
PIC=os.environ.get('DREAM_PIC',os.path.join(TMP,'pic'));os.makedirs(PIC,exist_ok=True) # 画完存一张放大的样片，方便看
OUT=os.path.join(HERE,'..','..','assets','dream');os.makedirs(OUT,exist_ok=True)
B4=(np.array([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]).reshape(4,4)+.5)/16
hx=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],float)
def cc(src): # 编译一个场景，源码没变就用上次的
    s=open(os.path.join(HERE,src+'.c'),'rb').read()+open(os.path.join(HERE,'rm.h'),'rb').read();k=hashlib.md5(s).hexdigest()[:10];b=f'{TMP}/{src}-{k}'
    if not os.path.exists(b): subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-funroll-loops','-w','-o',b,os.path.join(HERE,src+'.c'),'-lm'])
    return b,k
class Raw:
    def __init__(s,src,k,ss=0,force=False):
        b,h=cc(src);f=f'{TMP}/{src}-{h}-{k}-{ss}.raw'
        if force or not os.path.exists(f): subprocess.check_call([b,str(k),f,str(ss)])
        d=open(f,'rb').read();q=np.frombuffer(d,np.int32,8);s.w,s.h,s.x0,s.y0,s.yh,s.f=[int(v) for v in q[:6]];n=s.w*s.h
        s.m=np.frombuffer(d,np.uint8,n,32).reshape(s.h,s.w).copy();s.s=np.frombuffer(d,np.float32,n,32+n).reshape(s.h,s.w).astype(float);s.z=np.frombuffer(d,np.float32,n,32+n*5).reshape(s.h,s.w).astype(float)
        s.Y=np.arange(s.h)[:,None]+s.y0+np.zeros((1,s.w));s.X=np.arange(s.w)[None,:]+s.x0+np.zeros((s.h,1))
# 抖动分级：v 0..1 分 n 级，k 越大网点带越窄；x0,y0 让各层的网点对齐
def bay(h,w,x0=0,y0=0): return np.tile(B4,(h//4+2,w//4+2))[y0%4:y0%4+h,x0%4:x0%4+w]
def dq(v,n,k=1.7,x0=0,y0=0):
    v=np.clip(v,0,1)*n;f=np.floor(v);r=np.clip((v-f-.5)*k+.5,0,1);return (f+(r>bay(*v.shape,x0,y0)))/n
def grad(st,t): # 颜色渐变：[(位置,'#色')...]
    p=[a for a,_ in st];c=np.stack([hx(b) for _,b in st]);return np.stack([np.interp(t,p,c[:,i]) for i in range(3)],-1)
def step(c): # 收敛到较少的色阶
    c=np.clip(c,0,255);s=np.where(c<72,3,np.where(c<140,4,6));return np.round(c/s)*s
# 光：明暗 0..1 对应的光色。暗部是天光，亮部是主光
def paint(r,alb,light,fog=None,D=None,Fmax=.94,nt=13,nf=11,ground=None,emit=(),kt=1.7,kf=1.6,gain=1.,lift=0.,edge=.0,F=None):
    h,w=r.m.shape;A=np.zeros((256,3))
    for k,v in alb.items(): A[k]=hx(v)/255
    t=dq(r.s*gain+lift,nt,kt,r.x0,r.y0);c=A[r.m]*grad(light,t)
    for k,(a,b) in dict(emit).items(): q=r.m==k;c=np.where(q[...,None],grad([(0,a),(1,b)],dq(r.s,6,1.7,r.x0,r.y0)),c)
    if edge: # 前后隔得远的地方，靠后的一侧压一道暗边
        z=np.where(r.m>0,r.z,1e9);n=np.minimum.reduce([np.roll(z,1,0),np.roll(z,-1,0),np.roll(z,1,1),np.roll(z,-1,1)]);c=np.where(((z-n>n*.06)&(r.m>0))[...,None],c*(1-edge),c)
    if fog is not None or F is not None:
        if F is None:
            F=1-np.exp(-r.z/D) if D else np.zeros((h,w))
            if ground: y0,y1,a=ground;u=np.clip((r.Y-y0)/(y1-y0),0,1);F=1-(1-F)*(1-a*u*u*(3-2*u))
        F=dq(np.minimum(F,Fmax),nf,kf,r.x0+2,r.y0+1);fc=fog(r.X,r.Y) if callable(fog) else hx(fog);e=np.isin(r.m,list(dict(emit)))[...,None];F=F[...,None];c=c+(fc-c)*np.where(e,F*.55,F)
    o=np.zeros((h,w,4),np.uint8);o[...,:3]=step(c);o[...,3]=np.where(r.m>0,255,0);o[r.m==0]=0;return o
# 天空：竖向渐变加网点；y 是绝对高度
def sky(w,h,y0,st,n=26,x0=0,extra=None,k=1.6):
    Y=np.arange(h)[:,None]+y0+np.zeros((1,w));a,b=st[0][0],st[-1][0];t=np.clip((Y-a)/(b-a),0,1);t=dq(t,n,k,x0,y0);c=grad([((p-a)/(b-a),q) for p,q in st],t)
    if extra is not None: c=extra(c,np.arange(w)[None,:]+x0+np.zeros((h,1)),Y)
    o=np.full((h,w,4),255,np.uint8);o[...,:3]=step(c);return o
def noise(h,w,sx,sy,seed,o=5,per=0): # 分形噪声；per 横向循环几格
    R=np.random.default_rng(seed);out=np.zeros((h,w));a=1.;n=0
    for i in range(o):
        gx=(per*2**i) if per else int(w/sx*2**i)+3;gy=int(h/sy*2**i)+3;g=R.random((gy,gx));x=np.arange(w)/w*per*2**i if per else np.arange(w)/sx*2**i;y=np.arange(h)/sy*2**i
        xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);u=x-xi;v=y-yi;u=u*u*(3-2*u);v=v*v*(3-2*v);X1=(xi+1)%gx if per else xi+1;xi=xi%gx if per else xi
        out+=a*((g[yi][:,xi]*(1-u)+g[yi][:,X1]*u)*(1-v[:,None])+(g[yi+1][:,xi]*(1-u)+g[yi+1][:,X1]*u)*v[:,None]);n+=a;a*=.5
    return out/n
# 积云：一团团圆球按前后叠起来，迎光的边亮，底下沉进雾里。C=[(x,y,半径,扁,层号)...]，先画的在后面
class Puffs:
    def __init__(s,w,h,x0,y0,seed=1): s.w,s.h,s.x0,s.y0=w,h,x0,y0;s.m=np.zeros((h,w),np.uint8);s.s=np.zeros((h,w));s.z=np.ones((h,w));s.f=np.zeros((h,w));s.R=np.random.default_rng(seed);s.nx=noise(h,w,17,13,seed+5,4)-.5;s.ny=noise(h,w,15,12,seed+6,4)-.5;s.Y=np.arange(h)[:,None]+y0+np.zeros((1,w));s.X=np.arange(w)[None,:]+x0+np.zeros((h,1))
    def ball(s,cx,cy,r,flat=1.,sun=(.62,-.62,.30),fade=0.,wob=.55,amb=.40,key=.52,rim=.42):
        b=1.2+wob*.5;X0,X1=int(max(0,cx-r*b-s.x0)),int(min(s.w,cx+r*b-s.x0+1));Y0,Y1=int(max(0,cy-r*b*flat-s.y0)),int(min(s.h,cy+r*b*flat-s.y0+1))
        if X1<=X0 or Y1<=Y0: return
        q=np.s_[Y0:Y1,X0:X1];dx=(s.X[q]-cx)/r+s.nx[q]*wob;dy=(s.Y[q]-cy)/(r*flat)+s.ny[q]*wob;d2=dx*dx+dy*dy;k=d2<1;nz=np.sqrt(np.clip(1-d2,0,1));l=dx*sun[0]+dy*sun[1]+nz*sun[2];e=np.clip(dx*sun[0]+dy*sun[1],0,1)*(1-nz)**2
        t=amb+key*l+rim*e-.10*np.clip(dy,-1,1);s.s[q]=np.where(k,t,s.s[q]);s.m[q]=np.where(k,1,s.m[q]);s.f[q]=np.where(k,np.clip(fade+np.clip(dy*.5+.35,0,1)*.30,0,1),s.f[q])
    def heap(s,cx,cy,r,n=26,up=1.,flat=.86,**k): # 一朵：大球打底，小球往上往两边长
        R=s.R;B=[(cx,cy,r*.8)]
        for i in range(n):
            a=R.uniform(-1,1);u=R.random()**.8;x=cx+a*r*1.5*(1-u*.55);y=cy-u*r*1.25*up*(1-a*a*.55)+r*.25;B.append((x,y,r*(.52-.30*u)*(.7+.6*R.random())))
        for x,y,q in sorted(B,key=lambda b:b[1]-b[2]*.2): s.ball(x,y,q,flat,**k)
        for i in range(n):
            a=R.uniform(-1.25,1.25);x=cx+a*r*1.25;s.ball(x,cy+r*(.30+.25*R.random()),r*(.22+.22*R.random()),flat*.9,**k)
def over(a,b,x,y): # b 盖在 a 上
    h,w=b.shape[:2];X0,Y0=max(0,x),max(0,y);X1,Y1=min(a.shape[1],x+w),min(a.shape[0],y+h)
    if X1<=X0 or Y1<=Y0: return a
    s=b[Y0-y:Y1-y,X0-x:X1-x];d=a[Y0:Y1,X0:X1];k=s[...,3:4]/255.;d[...,:3]=(d[...,:3]*(1-k)+s[...,:3]*k+.5).astype(np.uint8);d[...,3]=np.maximum(d[...,3],s[...,3]);return a
def pal(img,n=254): # 颜色太多时并成 n 种，不加新网点
    q=img[...,3]>0;c=img[q][:,:3];u=np.unique(c,axis=0)
    if len(u)<=n: return img
    im=Image.fromarray(c.reshape(-1,1,3)).quantize(n,method=Image.Quantize.MEDIANCUT,kmeans=2,dither=Image.Dither.NONE).convert('RGB');o=img.copy();o[q,:3]=np.asarray(im).reshape(-1,3);return o
def trim(img): # 去掉四周空白，返回 (图, 左, 上)
    q=img[...,3]>0;ys=np.flatnonzero(q.any(1));xs=np.flatnonzero(q.any(0));y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1;return img[y0:y1,x0:x1],int(x0),int(y0)
class Book: # 一个梦的全部图层：名字、视差、位置
    def __init__(s,id): s.id=id;s.L=[];s.J={}
    def add(s,name,img,x0,y0,p,colors=200,**k):
        img=pal(img,colors);im,dx,dy=trim(img);f=f'{s.id}-{name}.webp';Image.fromarray(im).save(os.path.join(OUT,f),lossless=True,quality=100,method=6,exact=False);s.L.append((name,im,x0+dx,y0+dy,p));s.J[name]=dict(x=x0+dx,y=y0+dy,p=p,**k);print(f'  {name} {im.shape[1]}x{im.shape[0]} {len(np.unique(im[im[...,3]>0][:,:3],axis=0))}色 {os.path.getsize(os.path.join(OUT,f))//1024} KB',flush=True)
    def sheet(s,name,frames,cols=0,colors=120,**k): # 动作图：一排等大的格子；太多就折成几行
        h=max(f.shape[0] for f in frames);w=max(f.shape[1] for f in frames);c=cols or len(frames);A=np.zeros((h*-(-len(frames)//c),w*c,4),np.uint8)
        for i,f in enumerate(frames): over(A,f,i%c*w+(w-f.shape[1])//2,i//c*h+h-f.shape[0])
        if cols: k['c']=c
        A=pal(A,colors);f=f'{s.id}-{name}.webp';Image.fromarray(A).save(os.path.join(OUT,f),lossless=True,quality=100,method=6);s.J[name]=dict(n=len(frames),w=w,h=h,**k);print(f'  {name} {len(frames)}格 {w}x{h} {os.path.getsize(os.path.join(OUT,f))//1024} KB',flush=True)
    def view(s,path,V=720,H=430,top=80,cam=0,k=2): # 拼一张看看
        o=np.zeros((H,V,4),np.uint8);o[...,3]=255
        for n,im,x,y,p in s.L:
            if s.J[n].get('hide'): continue
            over(o,im,round(V/2-cam*p)+x,y-top)
        Image.fromarray(o[...,:3]).resize((V*k,H*k),Image.NEAREST).save(path)
    def save(s,**k): json.dump({**k,'layers':s.J},open(os.path.join(OUT,s.id+'.json'),'w'),ensure_ascii=False,separators=(',',':'))

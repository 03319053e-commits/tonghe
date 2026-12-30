# 像素画具：高分辨率定形（只记“这是哪种料、哪一级明暗”），再在成品的格子上用笔刷上色
import math
import numpy as np, skia
from PIL import Image
from kit import sp,rgb,mix,topath,el
class Art:
    """接口和 kit.Art 一样，但颜色参数是料的名字，例如 'hair' 'hair.s' 'hair.l'，或直接 '#rrggbb'"""
    def __init__(s,w,h,k,ox,oy,ss=10):
        s.w,s.h,s.k,s.ox,s.oy,s.ss=w,h,k,ox,oy,ss;s.ids={};s.names=[None];s.guides={};s.R=skia.Surface(w*ss,h*ss);s.L=skia.Surface(w*ss,h*ss)
        for f in (s.R,s.L): c=f.getCanvas();c.clear(skia.ColorTRANSPARENT);c.scale(ss,ss);c.translate(ox,oy);c.scale(k,k)
        s.r,s.l=s.R.getCanvas(),s.L.getCanvas()
    def id(s,n):
        if n not in s.ids: s.ids[n]=len(s.names);s.names.append(n)
        i=s.ids[n];return skia.Paint(Color=skia.Color(i&255,i>>8,77),AntiAlias=False)
    def pts(s,P,closed=True,xf=None): R=np.asarray(P,float)[:,:2] if isinstance(P,np.ndarray) else sp(P,closed);return xf(R) if xf else R
    def path(s,P,closed=True,xf=None): return P if isinstance(P,skia.Path) else topath(s.pts(P,closed,xf),closed)
    def _c(s,c,clip):
        for q in (clip if isinstance(clip,(list,tuple)) else [clip]): c.clipPath(q,skia.ClipOp.kIntersect,False)
    def fill(s,P,key,clip=None,xf=None,keep=False):
        p=s.path(P,True,xf)
        for c,pt in ((s.r,s.id(key)),(s.l,skia.Paint(AntiAlias=False,BlendMode=skia.BlendMode.kClear))):
            if c is s.l and keep: continue
            c.save()
            if clip is not None: s._c(c,clip)
            c.drawPath(p,pt);c.restore()
        return p
    def line(s,P,w,key,tap=(.3,.3),clip=None,xf=None,closed=False,mn=0.):
        R=s.pts(P,closed,xf)
        if closed: R=np.vstack([R,R[:1]])
        if len(R)<8: q=np.r_[0,np.cumsum(np.hypot(*np.diff(R,axis=0).T))];t=np.unique(np.r_[np.linspace(0,q[-1],14),q]);R=np.c_[np.interp(t,q,R[:,0]),np.interp(t,q,R[:,1])]
        d=np.gradient(R,axis=0);L=np.hypot(*d.T)[:,None];L[L==0]=1;d=d/L;n=np.c_[-d[:,1],d[:,0]];q=np.r_[0,np.cumsum(np.hypot(*np.diff(R,axis=0).T))];q=q/max(q[-1],1e-6);h=np.ones(len(q))
        if not closed:
            a,b=tap
            if a>0: h=np.minimum(h,np.sin(np.clip(q/a,0,1)*np.pi/2))
            if b>0: h=np.minimum(h,np.sin(np.clip((1-q)/b,0,1)*np.pi/2))
        h=(np.maximum(h,mn)*w/2)[:,None];p=topath(np.vstack([R+n*h,(R-n*h)[::-1]]));p.setFillType(skia.PathFillType.kWinding);s.l.save()
        if clip is not None: s._c(s.l,clip)
        s.l.drawPath(p,s.id(key));s.l.restore()
    def edge(s,P,w,key,xf=None,clip=None,**k):
        p=s.path(P,True,xf);q=s.id(key);q.setStyle(skia.Paint.kStroke_Style);q.setStrokeWidth(w);q.setStrokeJoin(skia.Paint.kRound_Join);s.l.save()
        if clip is not None: s._c(s.l,clip)
        s.l.drawPath(p,q);s.l.restore()
    def shape(s,P,key,ln=None,lw=1.5,xf=None,sh=(),clip=None,**k):
        R=s.pts(P,True,xf);p=topath(R);s.fill(p,key,clip);cl=[p]+([] if clip is None else list(clip) if isinstance(clip,(list,tuple)) else [clip])
        for q in sh: s.fill(q[0],q[1],cl,q[2] if len(q)>2 else xf)
        if ln: s.edge(R,lw,ln,clip=clip)
        return p
    def guide(s,name,*Ps,xf=None): s.guides.setdefault(name,[]).extend(s.pts(P,False,xf) for P in Ps)
    # —— 变成格子 ——
    def grid(s):
        n=s.ss;a=s.R.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).astype(int);b=s.L.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).astype(int)
        A=np.where(a[...,3]>0,a[...,0]+256*a[...,1],0);B=np.where(b[...,3]>0,b[...,0]+256*b[...,1],0);cell=lambda m:m.reshape(s.h,n,s.w,n).mean((1,3))
        best=np.zeros((s.h,s.w));reg=np.zeros((s.h,s.w),int)
        for i in np.unique(A):
            c=cell(A==i)*(s.boost.get(s.names[i],1) if i else 1.);m=c>best;reg[m]=i;best[m]=c[m]
        lb=np.zeros((s.h,s.w));ln=np.zeros((s.h,s.w),int);tot=cell(B>0)
        for i in np.unique(B):
            if not i: continue
            c=cell(B==i);m=c>lb;ln[m]=i;lb[m]=c[m]
        s.cov=cell(A>0);return reg,ln,tot
    boost={}
    def flow(s,name):
        """笔触走向：由几条引导线插值"""
        yy,xx=np.mgrid[0:s.h,0:s.w];X=(xx+.5-s.ox)/s.k;Y=(yy+.5-s.oy)/s.k;c=np.zeros((s.h,s.w));q=c.copy()
        for P in s.guides.get(name,[np.array([[0.,0.],[0.,100.]])]):
            P=P[::max(1,len(P)//14)];d=np.diff(P,axis=0);m=(P[1:]+P[:-1])/2;L=np.hypot(*d.T);a=np.arctan2(d[:,1],d[:,0])
            for (px,py),l,t in zip(m,L,a): w=l/((X-px)**2+(Y-py)**2+6)**1.3;c+=w*math.cos(2*t);q+=w*math.sin(2*t)
        return .5*np.arctan2(q,c)
def noise(h,w,sc,rng):
    """块状噪声：决定相邻的笔触用同一组颜色，成片而不是撒胡椒"""
    a=rng.random((int(h/sc)+3,int(w/sc)+3));y,x=np.mgrid[0:h,0:w]/sc;i,j=y.astype(int),x.astype(int);fy,fx=y-i,x-j;fy,fx=fy*fy*(3-2*fy),fx*fx*(3-2*fx)
    v=(a[i,j]*(1-fx)+a[i,j+1]*fx)*(1-fy)+(a[i+1,j]*(1-fx)+a[i+1,j+1]*fx)*fy;o=v.ravel().argsort().argsort().reshape(h,w)/(h*w);return o
class Brush:
    """在格子上落笔。M 是允许落笔的格子，C 是画布"""
    def __init__(s,C,seed=7): s.C=C;s.h,s.w=C.shape[:2];s.rng=np.random.default_rng(seed);s.n={}
    def pick(s,cols,y,x,sc): 
        if sc not in s.n: s.n[sc]=noise(s.h,s.w,sc,s.rng)
        v=np.clip(s.n[sc][y,x]+s.rng.normal(0,.1),0,.999);return rgb(cols[int(v*len(cols))])
    def seeds(s,M,dens):
        ys,xs=np.nonzero(M);n=int(len(ys)*dens);
        if not n: return []
        return s.rng.permutation(np.c_[ys,xs])[:n]
    def dab(s,M,cols,dens=.12,L=(2,4),W=1,A=None,jit=.3,sc=7):
        """逗点短笔：顺着形走，两三格一笔"""
        for y,x in s.seeds(M,dens):
            a=(A[y,x] if isinstance(A,np.ndarray) else (A or 0))+s.rng.normal(0,jit);l=s.rng.integers(L[0],L[1]+1);c=s.pick(cols,y,x,sc);dx,dy=math.cos(a),math.sin(a)
            for t in np.arange(-l/2+.5,l/2):
                for v in range(W):
                    X,Y=int(round(x+dx*t-dy*v)),int(round(y+dy*t+dx*v))
                    if 0<=X<s.w and 0<=Y<s.h and M[Y,X]: s.C[Y,X]=c
    def dry(s,M,cols,dens=.03,L=(6,11),A=None,gap=.3,jit=.12,sc=9):
        """干笔：长而断续的细丝"""
        for y,x in s.seeds(M,dens):
            c=s.pick(cols,y,x,sc);X,Y=float(x),float(y)
            for t in range(s.rng.integers(L[0],L[1]+1)):
                i,j=int(round(Y)),int(round(X))
                if not(0<=j<s.w and 0<=i<s.h and M[i,j]): break
                if s.rng.random()>gap: s.C[i,j]=c
                a=A[i,j] if isinstance(A,np.ndarray) else (A or 0)
                if math.sin(a)<0: a+=math.pi
                a+=s.rng.normal(0,jit);X+=math.cos(a);Y+=math.sin(a)
    def stip(s,M,cols,dens=.15,sc=5,two=.35):
        """点彩／海绵：一格两格的点"""
        for y,x in s.seeds(M,dens):
            c=s.pick(cols,y,x,sc);s.C[y,x]=c
            if s.rng.random()<two:
                i,j=[(0,1),(1,0),(0,-1),(1,1)][s.rng.integers(4)]
                if 0<=y+i<s.h and 0<=x+j<s.w and M[y+i,x+j]: s.C[y+i,x+j]=c
    def hatch(s,M,cols,step=4,slope=1,keep=.8,sc=8):
        """排线"""
        for y,x in np.argwhere(M):
            if (x+slope*y)%step==0 and s.rng.random()<keep: s.C[y,x]=s.pick(cols,y,x,sc)
    def knife(s,M,cols,dens=.02,W=(2,4),H=(1,2),sc=8):
        """刮刀：方正的小色块"""
        for y,x in s.seeds(M,dens):
            c=s.pick(cols,y,x,sc);w,h=s.rng.integers(W[0],W[1]+1),s.rng.integers(H[0],H[1]+1)
            for i in range(h):
                for j in range(w):
                    if 0<=y+i<s.h and 0<=x+j+(i%2)<s.w and M[y+i,x+j+(i%2)]: s.C[y+i,x+j+(i%2)]=c
    def knit(s,M,dark,light,px=4,py=3,ox=0,oy=0,keep=.92):
        """毛线：一个个小 V"""
        for y,x in np.argwhere(M):
            u,v=(x+ox)%px,(y+oy+((x+ox)//px%2)*0)%py
            if (u,v) in ((0,0),(1,1),(3,0),(2,1)) and s.rng.random()<keep: s.C[y,x]=rgb(dark)
            elif (u,v) in ((0,2),(3,2)) and s.rng.random()<keep*.8: s.C[y,x]=rgb(light)
    def lace(s,M,hole):
        """花边：网眼加小花"""
        for y,x in np.argwhere(M):
            if (y%3==0 and x%3==0) or (y%6==2 and x%6==2): s.C[y,x]=rgb(hole)

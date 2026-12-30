# 赛璐珞画具：平涂、硬边、细线。所有坐标用“头高 = 100”的单位，y 向下，x=0 是脸的中线
import math
import numpy as np, skia
from PIL import Image

def sp(pts,closed=False,n=14):
    """过点的样条；点写成 (x,y) 是圆滑点，(x,y,1) 是尖角"""
    P=[(float(p[0]),float(p[1])) for p in pts];C=[len(p)>2 and bool(p[2]) for p in pts];N=len(P)
    if N<3: return np.array(P)
    if closed:
        if any(C): i=C.index(True);P=P[i:]+P[:i]+[P[i]];C=C[i:]+C[:i]+[True]
        else: P=P[-2:]+P+P[:3];C=[False]*len(P)
    out=[];segs=[];s=0
    if closed and not any(C): segs=[(0,len(P)-1)]
    else:
        for i in range(1,len(P)):
            if C[i] or i==len(P)-1: segs.append((s,i));s=i
    for a,b in segs:
        Q=np.array(P[a:b+1])
        if len(Q)==2: R=np.linspace(Q[0],Q[1],max(2,n//2))
        else:
            Q=np.vstack([2*Q[0]-Q[1],Q,2*Q[-1]-Q[-2]]);R=[]
            for i in range(1,len(Q)-2):
                p0,p1,p2,p3=Q[i-1:i+3];d=lambda u,v:max(1e-6,np.hypot(*(v-u))**.5)
                t0=0;t1=t0+d(p0,p1);t2=t1+d(p1,p2);t3=t2+d(p2,p3);t=np.linspace(t1,t2,n,endpoint=False)[:,None]
                A1=(t1-t)/(t1-t0)*p0+(t-t0)/(t1-t0)*p1;A2=(t2-t)/(t2-t1)*p1+(t-t1)/(t2-t1)*p2;A3=(t3-t)/(t3-t2)*p2+(t-t2)/(t3-t2)*p3
                B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2;B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3;R.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
            R=np.vstack(R+[Q[-2][None]])
            if closed and not any(C): R=R[2*n:-2*n]
        out.append(R if not out else R[1:])
    return np.vstack(out)

def rgb(c): c=c.lstrip('#');return tuple(int(c[i:i+2],16) for i in (0,2,4))
def mix(a,b,t): a,b=rgb(a),rgb(b);return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(a,b))
def paint(c): r=rgb(c);return skia.Paint(Color=skia.Color(*r),AntiAlias=True)
def topath(R,closed=True):
    p=skia.Path();p.moveTo(*map(float,R[0]))
    for q in R[1:]: p.lineTo(float(q[0]),float(q[1]))
    if closed: p.close()
    return p
def el(cx,cy,rx,ry,rot=0,n=48):
    t=np.linspace(0,2*np.pi,n,endpoint=False);x,y=rx*np.cos(t),ry*np.sin(t);a=math.radians(rot);return np.c_[cx+x*math.cos(a)-y*math.sin(a),cy+x*math.sin(a)+y*math.cos(a)]

class Art:
    def __init__(s,w,h,k,ox,oy,ss=4,bg=None):
        s.w,s.h,s.k,s.ox,s.oy,s.ss=w,h,k,ox,oy,ss
        s.sf=skia.Surface(w*ss,h*ss);s.c=s.sf.getCanvas();s.c.clear(skia.Color(*rgb(bg)) if bg else skia.ColorTRANSPARENT)
        s.c.scale(ss,ss);s.c.translate(ox,oy);s.c.scale(k,k)
    # 点列（可带变形）→ 路径
    def pts(s,P,closed=True,xf=None,raw=False):
        R=np.asarray(P,float)[:,:2] if raw or isinstance(P,np.ndarray) else sp(P,closed)
        return xf(R) if xf else R
    def path(s,P,closed=True,xf=None):
        if isinstance(P,skia.Path): return P
        return topath(s.pts(P,closed,xf),closed)
    def _clip(s,clip):
        for q in (clip if isinstance(clip,(list,tuple)) else [clip]): s.c.clipPath(q,skia.ClipOp.kIntersect,True)
    def fill(s,P,col,clip=None,xf=None):
        p=s.path(P,True,xf);s.c.save()
        if clip is not None: s._clip(clip)
        s.c.drawPath(p,paint(col));s.c.restore();return p
    def line(s,P,w,col,tap=(.3,.3),clip=None,xf=None,closed=False,mn=0.):
        R=s.pts(P,closed,xf)
        if closed: R=np.vstack([R,R[:1]])
        d=np.gradient(R,axis=0);L=np.hypot(d[:,0],d[:,1])[:,None];L[L==0]=1;d=d/L;nrm=np.c_[-d[:,1],d[:,0]]
        q=np.r_[0,np.cumsum(np.hypot(*np.diff(R,axis=0).T))];q=q/max(q[-1],1e-6);h=np.ones(len(q))
        if not closed:
            a,b=tap
            if a>0: h=np.minimum(h,np.sin(np.clip(q/a,0,1)*np.pi/2))
            if b>0: h=np.minimum(h,np.sin(np.clip((1-q)/b,0,1)*np.pi/2))
        h=(np.maximum(h,mn)*w/2)[:,None]
        poly=np.vstack([R+nrm*h,(R-nrm*h)[::-1]]);p=topath(poly);p.setFillType(skia.PathFillType.kWinding);s.c.save()
        if clip is not None: s._clip(clip)
        s.c.drawPath(p,paint(col))
        if closed or tap[0]==0: pass
        s.c.restore()
    def edge(s,P,w,col,xf=None,heavy=.22,side=(-.7,.7),clip=None):
        """封闭轮廓线；背光的一侧略粗"""
        R=s.pts(P,True,xf) if not isinstance(P,skia.Path) else None
        if R is None: s.c.drawPath(P,skia.Paint(Color=skia.Color(*rgb(col)),AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeWidth=w,StrokeJoin=skia.Paint.kRound_Join));return
        A=np.sum(R[:,0]*np.roll(R[:,1],-1)-np.roll(R[:,0],-1)*R[:,1]);sg=1 if A>0 else -1
        R2=np.vstack([R,R[:1]]);d=np.diff(R2,axis=0);L=np.hypot(*d.T);keep=L>1e-9;s.c.save()
        if clip is not None: s._clip(clip)
        pt=skia.Paint(Color=skia.Color(*rgb(col)),AntiAlias=True,Style=skia.Paint.kStroke_Style,StrokeCap=skia.Paint.kRound_Cap)
        run=[];last=None
        for i in range(len(d)):
            if not keep[i]: continue
            nx,ny=sg*d[i][1]/L[i],-sg*d[i][0]/L[i];f=1+heavy*(nx*side[0]+ny*side[1]);pt.setStrokeWidth(w*f);s.c.drawLine(float(R2[i][0]),float(R2[i][1]),float(R2[i+1][0]),float(R2[i+1][1]),pt)
        s.c.restore()
    def shape(s,P,col,ln=None,lw=.9,xf=None,sh=(),clip=None,heavy=.22):
        """一块：平涂、块内的影和光（硬边）、外轮廓"""
        R=s.pts(P,True,xf);p=topath(R);s.fill(p,col,clip)
        for q in sh:
            pp,c=q[0],q[1];x=q[2] if len(q)>2 else xf;s.fill(pp,c,[p]+([] if clip is None else (list(clip) if isinstance(clip,(list,tuple)) else [clip])),x)
        if ln: s.edge(R,lw,ln,heavy=heavy,clip=clip)
        return p
    def img(s): return Image.fromarray(s.sf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType)).convert('RGBA')
    def out(s):
        """缩到成品尺寸（按面积平均，预乘透明度）"""
        a=np.asarray(s.img()).astype(float);al=a[...,3:]/255;pm=a[...,:3]*al;k=s.ss
        f=lambda m:m.reshape(s.h,k,s.w,k,-1).mean((1,3));A=f(al);C=f(pm);C=np.where(A>0,C/np.maximum(A,1e-6),0)
        return Image.fromarray(np.dstack([C,A*255]).round().clip(0,255).astype('uint8'),'RGBA')

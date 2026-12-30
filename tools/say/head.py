# 头的比例模型：正面图加深度，按真实角度转头。头顶 y=0，下巴 y=100
import math
import numpy as np
from kit import sp
def tab(T): # (y,值) 表 → 光滑函数
    R=sp([(b*1.0,a*1.0) for a,b in T],False,20);y,v=R[:,1],R[:,0];o=np.argsort(y,kind='stable');y,v=y[o],v[o];return lambda q:np.interp(q,y,v)
# 脸的半宽（皮肤外缘）
FACE={'girl':[(0,0),(3,13),(10,24),(20,31),(30,33.9),(40,34.7),(50,34.5),(57,34),(64,32.9),(70,31),(76,28.2),(82,24.3),(87,19.9),(91.5,15),(95,10.7),(97.4,7.4),(98.9,4.7),(99.7,2.5),(100,0)],
 'lady':[(0,0),(3,13),(10,24),(20,31),(30,33.9),(40,34.6),(50,34),(57,33.6),(64,32.5),(70,30.6),(76,27.9),(82,24.2),(87,20),(91.5,15.2),(95,10.9),(97.4,7.5),(98.9,4.8),(99.7,2.5),(100,0)],
 'man':[(0,0),(3,13),(10,24.5),(20,31.5),(30,34.4),(40,35.2),(50,35),(58,34.4),(66,32.8),(72,31),(78,28.2),(84,24),(89,19),(93,14),(96,9.8),(98.2,6.4),(99.4,3.6),(100,0)],
 'broad':[(0,0),(3,14),(10,26),(20,33.5),(30,36.5),(40,37.4),(50,37.4),(58,37),(66,35.8),(73,33.8),(80,30.2),(86,25.2),(91,19.4),(95,13.4),(97.8,8.6),(99.4,4.4),(100,0)],
 'old':[(0,0),(3,13),(10,24.5),(20,31.5),(30,34.2),(40,34.8),(50,34),(57,33.6),(63,32.6),(70,30),(76,27.6),(82,24.2),(88,19),(92.5,13.6),(96,9),(98.2,6),(99.4,3.4),(100,0)]}
ZM=tab([(0,0),(5,22),(12,33),(25,41),(44,43.5),(52,41),(60,43),(70,44),(79,43),(85,44.5),(90,41.5),(96,42.5),(100,37)])   # 中线深度（不含鼻子）
ZE=tab([(0,0),(20,2),(50,2),(60,4),(68,7),(74,11),(80,17),(86,24),(92,31),(97,36),(100,37)])                                      # 外缘深度
class Head:
    def __init__(s,kind='girl',yaw=0,pitch=0,roll=0,at=(0,0),wide=1.):
        s.a=tab([(y,w*wide) for y,w in FACE[kind]]);s.yaw,s.pitch,s.roll=map(math.radians,(yaw,pitch,roll));s.at=(at[0],at[1]+4.4);s.pv=(0,90,-6)
    def sq(s,y): return np.interp(y,[-60,0,63.5,75,85,92,100,130],[-60,0,63.5,71.9,80.5,86.8,93.8,117])
    def zf(s,x,y): a=np.maximum(s.a(y),.01);m,e=ZM(y),ZE(y);return m-(m-e)*np.clip(np.abs(x)/a,0,1)**4
    def zh(s,x,y): # 头发外壳
        return 47*np.sqrt(np.clip(1-(x/46)**2-((np.minimum(y,60)-40)/60)**2,0,1))+2
    def rot(s,x,y,z):
        c,q=math.cos(s.yaw),math.sin(s.yaw);x,z=x*c+z*q,-x*q+z*c
        px,py,pz=s.pv;c,q=math.cos(s.pitch),math.sin(s.pitch);y,z=py+(y-py)*c+(z-pz)*q,pz+(z-pz)*c-(y-py)*q
        c,q=math.cos(s.roll),math.sin(s.roll);x,y=px+(x-px)*c-(y-py)*q,py+(x-px)*q+(y-py)*c
        return np.c_[x+s.at[0],y+s.at[1]]
    def ze(s,x,y): return 38-.33*np.clip(np.abs(x)-8.5,-2,30) # 眼窝比眉骨退一点，外眼角再退一点
    def on(s,z='face',dz=0.):
        def f(P):
            x,y=P[:,0],P[:,1];zz=s.zf(x,y) if z=='face' else s.ze(x,y) if z=='eye' else s.zh(x,y) if z=='hair' else np.full(len(x),float(z)) if np.isscalar(z) else z(x,y);return s.rot(x,s.sq(y) if isinstance(z,str) and z in('face','eye') else y,zz+dz)
        return f
    def skin(s,y0=0,n=90):
        """脸的外轮廓：转过去之后每一高度最外侧的那条线"""
        L=[];Rr=[]
        for y in np.r_[np.linspace(y0,92,n),np.linspace(92.3,100,26)]:
            a=float(s.a(y));x=np.linspace(-a,a,161);z=s.zf(x,np.full_like(x,y));q=x*math.cos(s.yaw)+z*math.sin(s.yaw);i,j=int(q.argmin()),int(q.argmax());L.append((x[i],y,z[i]));Rr.append((x[j],y,z[j]))
        L,Rr=np.array(L),np.array(Rr);A=np.vstack([L,Rr[::-1]]);return s.rot(A[:,0],s.sq(A[:,1]),A[:,2])

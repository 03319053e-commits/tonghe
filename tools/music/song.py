# 两个曲目文件共用：节拍换算、主音合成器、简谱解析
from inst import *
class Song:
    def __init__(s,bpm,bars,beats=4,swing=0.,tail=6): s.q=60/bpm;s.bpb=beats;s.sw=swing;s.m=Mix(bars*beats*s.q,tail)
    def T(s,b):
        if s.sw: i=np.floor(b);f=b-i;f=f/.5*s.sw if f<=.5 else s.sw+(f-.5)/.5*(1-s.sw);b=i+f
        return b*s.q
def lead(m,dur,vel=.5,fc=1500,rel=.35):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;c=9*np.sin(2*np.pi*5.1*t)*np.clip((t-.35)/.8,0,1)-25*np.exp(-t/.03);f=hz(m)*2**(c/1200);o=[]
    for s in (-1,1): x=osc(f*(1+s*.0018),0,g=.5)+osc(f*(1-s*.0013),1,.4,.35);o.append(lad(x,fc*(.5+.5*np.clip(t/.18,0,1))*2**((m-69)/40),.35,1.2)*cos_env(n,.035,rel)*vel*.6)
    return o
seqp=lambda s:[(float(a),N(b),float(c)) for a,b,c in (x.split(',') for x in s.split())]

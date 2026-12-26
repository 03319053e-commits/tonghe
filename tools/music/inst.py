# 乐器与混音台。所有声音都由这里逐音合成，没有采样素材。
import ctypes as C, numpy as np, subprocess, os, re, json
SR=44100
_d=os.path.dirname(os.path.abspath(__file__));_so=os.path.join(_d,'dsp.so')
if not os.path.exists(_so): subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',_so,os.path.join(_d,'dsp.c'),'-lm'])
_l=C.CDLL(_so)
fp=np.ctypeslib.ndpointer(np.float32,flags='C');cf=C.c_float;ci=C.c_int;cd=C.c_double
for n,a in dict(partials=[fp,fp,ci,cf,ci]+[fp]*8,osc=[fp,ci,cf,fp,ci,cf,cd,cf],svf=[fp,ci,cf,fp,cf,ci],ladder=[fp,ci,cf,fp,cf,cf],biquad=[fp,ci]+[cd]*5,reson=[fp,fp,ci,cf,cf,cf,cd],
  fdn=[fp]*4+[ci]+[cf]*7,pingpong=[fp]*4+[ci,cf,ci,cf,cf,cf],chorus=[fp,fp,ci]+[cf]*5,warp=[fp,fp,ci,fp],comp=[fp,fp,ci]+[cf]*6,limiter=[fp,fp,ci,cf,cf,ci,cf],pluck=[fp,ci]+[cf]*4+[C.c_uint,cf]).items(): getattr(_l,n).argtypes=a;getattr(_l,n).restype=None
rg=np.random.default_rng(7)
f32=lambda x:np.ascontiguousarray(x,dtype=np.float32)
hz=lambda m:440*2**((np.asarray(m,dtype=float)-69)/12)
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def N(s):
    if isinstance(s,(int,float)): return s
    m=re.match(r'([A-G])([#b]*)(-?\d)$',s);return NN[m[1]]+m[2].count('#')-m[2].count('b')+12*(int(m[3])+1)
def Ns(s): return [N(x) for x in s.split()]
Z=lambda n:np.zeros(int(n),np.float32)
def cos_env(n,a,r):
    e=np.ones(n,np.float32);a=min(int(a*SR),n);r=min(int(r*SR),n-0)
    if a>0:e[:a]=.5-.5*np.cos(np.pi*np.arange(a)/a)
    if r>0:e[-r:]*=.5+.5*np.cos(np.pi*np.arange(r)/r)
    return e
def lp(x,fc,q=.707): x=f32(x).copy();c=np.full(len(x),fc,np.float32) if np.isscalar(fc) else f32(fc);_l.svf(x,len(x),SR,c,q,0);return x
def hp(x,fc,q=.707): x=f32(x).copy();c=np.full(len(x),fc,np.float32) if np.isscalar(fc) else f32(fc);_l.svf(x,len(x),SR,c,q,2);return x
def bp(x,fc,q=2): x=f32(x).copy();c=np.full(len(x),fc,np.float32) if np.isscalar(fc) else f32(fc);_l.svf(x,len(x),SR,c,q,1);return x
def lad(x,fc,res=.4,drive=1.): x=f32(x).copy();c=np.full(len(x),fc,np.float32) if np.isscalar(fc) else f32(fc);_l.ladder(x,len(x),SR,c,res,drive);return x
def peak(x,f,g,q=1.):
    A=10**(g/40);w=2*np.pi*f/SR;al=np.sin(w)/(2*q);a0=1+al/A;x=f32(x).copy();_l.biquad(x,len(x),(1+al*A)/a0,-2*np.cos(w)/a0,(1-al*A)/a0,-2*np.cos(w)/a0,(1-al/A)/a0);return x
def shelf(x,f,g,high=True):
    A=10**(g/40);w=2*np.pi*f/SR;c=np.cos(w);al=np.sin(w)/2*np.sqrt(2);s=2*np.sqrt(A)*al;x=f32(x).copy()
    if high: b0=A*((A+1)+(A-1)*c+s);b1=-2*A*((A-1)+(A+1)*c);b2=A*((A+1)+(A-1)*c-s);a0=(A+1)-(A-1)*c+s;a1=2*((A-1)-(A+1)*c);a2=(A+1)-(A-1)*c-s
    else: b0=A*((A+1)-(A-1)*c+s);b1=2*A*((A-1)-(A+1)*c);b2=A*((A+1)-(A-1)*c-s);a0=(A+1)+(A-1)*c+s;a1=-2*((A-1)+(A+1)*c);a2=(A+1)+(A-1)*c-s
    _l.biquad(x,len(x),b0/a0,b1/a0,b2/a0,a1/a0,a2/a0);return x
def osc(fr,typ=0,pw=.5,g=1.,ph=None):
    o=Z(len(fr));_l.osc(o,len(o),SR,f32(fr),typ,pw,float(rg.random() if ph is None else ph),g);return o
def slow(n,rate,amp): # 缓慢随机漂移
    k=max(4,int(n/SR*rate)+4);p=np.cumsum(rg.normal(0,1,k));p-=np.linspace(p[0],p[-1],k);p/=max(1e-6,np.abs(p).max());return np.interp(np.linspace(0,k-1,n),np.arange(k),p)*amp
def modal(n,f,a,t1,t2=None,mx=None,spread=.3,ph=None):
    f=np.asarray(f,float);k=len(f);a=np.asarray(a,float)*np.ones(k);t1=np.asarray(t1,float)*np.ones(k);t2=t1 if t2 is None else np.asarray(t2,float)*np.ones(k);mx=np.ones(k) if mx is None else np.asarray(mx,float)*np.ones(k)
    p=rg.uniform(-spread,spread,k);L=Z(n);R=Z(n);pl=rg.uniform(0,6.28,k) if ph is None else np.full(k,ph);pr=pl+rg.uniform(-1,1,k)*spread*2
    _l.partials(L,R,n,SR,k,f32(f),f32(a*np.sqrt((1-p)/2)*1.41),f32(a*np.sqrt((1+p)/2)*1.41),f32(t1),f32(t2),f32(mx),f32(pl),f32(pr));return L,R
_pc={}
# ———— 键盘 ————
def piano(m,dur,vel=.5,bright=1.,pedal=1.):
    key=(m,round(vel*8)/8,round(bright,1))
    if key not in _pc:
        v=key[1];f0=hz(m);B=.00011*2**((m-40)/16);t60=min(18,13.5*2**(-(m-30)/17));n=int(min(9,t60*.95)*SR);np_=int(min(46,(SR*.4)/f0));k=np.arange(1,np_+1);f=k*f0*np.sqrt(1+B*k*k);fc=(520+2300*v**1.3)*bright*2**((m-60)/40)
        a=k**-.55*np.exp(-(k*f0/fc)**.92)*(.25+.75*np.abs(np.sin(np.pi*k/7.6)));a/=np.sqrt((a**2).sum());tau=t60/6.91/(1+.16*(k-1)+.004*(k-1)**2);dt=[-.00022,.00026] if m>38 else [0.0,.00018]
        F=np.concatenate([f*(1+d) for d in dt]);A=np.concatenate([a*.55]*2);T=np.concatenate([tau]*2);L,R=modal(n,F,A,T*.32,T*1.3,.62,.35)
        w=np.sin(np.pi*np.clip((m-28)/70,0,1)/2);pl,pr=np.sqrt(1.15-w*.5),np.sqrt(.75+w*.5);at=int((.0035+.004*(1-v))*SR);e=np.ones(n);e[:at]=.5-.5*np.cos(np.pi*np.arange(at)/at)
        nz=rg.normal(0,1,int(.09*SR));nz=lp(nz,700)*np.exp(-np.arange(len(nz))/(.016*SR));th=np.sin(2*np.pi*np.cumsum(np.linspace(150,82,len(nz)))/SR)*np.exp(-np.arange(len(nz))/(.022*SR));no=(nz*.16+th*.10)*(.35+v*.6);L=L*e*pl;R=R*e*pr;L[:len(no)]+=no;R[:len(no)]+=no*.9;_pc[key]=(f32(L*v**1.15),f32(R*v**1.15))
    L,R=_pc[key];n=int(min(len(L),(dur+.35*pedal+.12)*SR));L=L[:n].copy();R=R[:n].copy();r=min(n,int((.30*pedal+.10)*SR));w=.5+.5*np.cos(np.pi*np.arange(r)/r);L[-r:]*=w;R[-r:]*=w;return L,R
def rhodes(m,dur,vel=.5):
    n=int((dur+.5)*SR);t=np.arange(n)/SR;f=hz(m);d=3.6*2**(-(m-48)/26);o=[]
    for s in (-1,1):
        fq=f*(1+s*.0004);mi=(.55+1.5*vel**1.6)*np.exp(-t/(d*.35))+.12;y=np.sin(2*np.pi*fq*t+mi*np.sin(2*np.pi*fq*t));y+=.30*vel*np.sin(2*np.pi*fq*t+1.1*vel*np.exp(-t/.09)*np.sin(2*np.pi*fq*14.02*t))*np.exp(-t/.5);y+=.10*np.sin(2*np.pi*fq*.5*t)*np.exp(-t/.8);y*=np.exp(-t/d);y=np.tanh(y*(1+vel*.8))*.8;tr=1+s*.22*np.sin(2*np.pi*4.3*t+.4);o.append(y*tr)
    e=cos_env(n,.004,.25)*vel;L,R=lp(o[0]*e,5200),lp(o[1]*e,5200);return L*.62,R*.62
def vibes(m,dur,vel=.5,motor=5.2):
    n=int((dur+2.2)*SR);f=hz(m);L,R=modal(n,[f,f*3.984,f*10.4,f*1.0008],[.8,.16*vel+.05,.05*vel,.35],[2.1,.55,.12,2.0],spread=.35);t=np.arange(n)/SR;tr=1-.30*(.5+.5*np.sin(2*np.pi*motor*t));e=cos_env(n,.003,.9)*vel*tr;return f32(L*e*.6),f32(R*e*.6)
def celesta(m,dur=1.,vel=.5):
    n=int(2.8*SR);f=hz(m);L,R=modal(n,[f,f*2.0,f*3.01,f*4.17,f*7.6],[.8,.16,.10,.09*vel,.05*vel],[.85,.5,.28,.14,.05],spread=.45);e=cos_env(n,.002,.4)*vel;return f32(L*e*.6),f32(R*e*.6)
def bell(m,dur=4.,vel=.5,ratio=1.4142,idx=3.2,dec=2.2):
    n=int((dur+1.5)*SR);t=np.arange(n)/SR;f=hz(m);o=[]
    for s in (-1,1):
        q=f*(1+s*.0009);I=idx*vel*np.exp(-t/(dec*.45));y=np.sin(2*np.pi*q*t+I*np.sin(2*np.pi*q*ratio*t+s*.7))*.7+.35*np.sin(2*np.pi*q*2.0*t+I*.4*np.sin(2*np.pi*q*3.5*t))*np.exp(-t/(dec*.5));o.append(y*np.exp(-t/dec))
    e=cos_env(n,.003,.8)*vel;return f32(o[0]*e*.5),f32(o[1]*e*.5)
# ———— 持续音 ————
def strings(m,dur,vel=.5,att=.5,rel=1.1,bright=1.,vib=1.,nv=8):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=hz(m);L=Z(n);R=Z(n)
    for i in range(nv):
        dr=slow(n,.7,4.5);vb=(5.5*vib)*np.sin(2*np.pi*(4.9+rg.random()*1.1)*t+rg.random()*6.28)*np.clip((t-.25)/.9,0,1);c=(rg.random()*2-1)*7.5+dr+vb;s=osc(f*2**(c/1200),0,g=1/nv);p=i/(nv-1);L+=s*np.sqrt(1-p);R+=s*np.sqrt(p)
    fc=(700+2300*vel)*bright*(.55+.45*np.clip(t/max(att*1.4,.05),0,1))*2**((m-60)/60);o=[]
    for x in (L,R):
        x=lp(x,np.minimum(fc,12000),.6);x=peak(x,430,3,1.1);x=peak(x,1150,2,1.4);x=peak(x,2700,-4,1.2);x=hp(x,max(70,f*.6));o.append(x*cos_env(n,att,rel)*vel*1.25)
    return o
FM={'a':[(650,70,0),(1080,85,-6),(2650,120,-16),(2900,130,-18),(3400,140,-26)],'o':[(420,55,0),(780,80,-9),(2600,110,-22),(3200,130,-27)],'u':[(330,45,0),(640,70,-15),(2500,130,-32),(3300,160,-38)]}
def choir(m,dur,vel=.5,v='a',att=.6,rel=1.3,nv=6):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=hz(m);o=[Z(n),Z(n)];sh=2**((m-57)/90)
    for i in range(nv):
        vb=(9+rg.random()*8)*np.sin(2*np.pi*(4.7+rg.random()*1.2)*t+rg.random()*6.28)*np.clip((t-.3)/1.,0,1);c=(rg.random()*2-1)*11+slow(n,1.1,7)+vb-18*np.exp(-t/.09);s=osc(f*2**(c/1200),0,g=1/nv);s=lp(s,1500,.5)+rg.normal(0,.010,n).astype(np.float32);p=i/(nv-1);o[0]+=s*np.sqrt(1-p);o[1]+=s*np.sqrt(p)
    r=[]
    for x in o:
        y=x*.05;x=f32(x)
        for fr,bw,g in FM[v]: _l.reson(x,y,n,SR,fr*sh*(1+rg.normal(0,.006)),bw*1.3,10**(g/20)*2.6)
        r.append(hp(y,95)*cos_env(n,att,rel)*vel)
    return r
def pad(m,dur,vel=.5,att=1.2,rel=2.,fc=900,mv=.5,res=.8,typ=0):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=hz(m);L=Z(n);R=Z(n)
    for i,c in enumerate((-9,-4,3,8)):
        s=osc(f*2**((c+slow(n,.5,2.5))/1200),typ,.5+.2*np.sin(i),.25);p=(i+.5)/4;L+=s*np.sqrt(1-p);R+=s*np.sqrt(p)
    s=osc(np.full(n,f/2),3,g=.16);w=fc*2**(mv*np.sin(2*np.pi*(.05+.03*rg.random())*t+rg.random()*6.28))*2**((m-55)/50);e=cos_env(n,att,rel)*vel;return [lp(L+s,w,res)*e,lp(R+s,w*1.05,res)*e]
def glass(m,dur,vel=.5,att=1.5,rel=2.5):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=hz(m);o=[Z(n),Z(n)]
    for k,a in ((1,1),(2,.34),(3,.10),(4,.12),(6,.04)):
        for s in (0,1):
            o[s]+=f32(a*np.sin(2*np.pi*f*k*(1+(s*2-1)*.0006*k)*t+rg.random()*6.28)*(.72+.28*np.sin(2*np.pi*(.13+.09*rg.random())*k*t+rg.random()*6.28)))
    e=cos_env(n,att,rel)*vel*.42;return [o[0]*e,o[1]*e]
def brass(m,dur,vel=.5,att=.12,rel=.5):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=hz(m);L=Z(n);R=Z(n)
    for i in range(5):
        c=(rg.random()*2-1)*5+slow(n,.9,3)-22*np.exp(-t/.05)+3*np.sin(2*np.pi*4.6*t+i)*np.clip((t-.5)/1,0,1);s=osc(f*2**(c/1200),0,g=.2);p=i/4;L+=s*np.sqrt(1-p);R+=s*np.sqrt(p)
    en=np.clip(t/(att*1.6),0,1)**.7*np.where(t>dur,np.exp(-(t-dur)/(rel*.3)),1)*(.82+.18*np.exp(-t/.5));fc=180+(500+2100*vel)*en*2**((m-48)/48);o=[]
    for x in (L,R): x=lp(x,fc,.9);x=peak(x,520,3.5,1.1);x=peak(x,1250,2,1.3);x=np.tanh(x*1.7)*.72;o.append(hp(x,48)*cos_env(n,att,rel)*vel*1.2)
    return o
def theremin(notes,glide=.085,vib=30,tone=1.):
    T=max(t+d for t,d,_,_ in notes)+1.2;n=int(T*SR);t=np.arange(n)/SR;lf=np.full(n,float(notes[0][2]));am=np.zeros(n);vd=np.zeros(n)
    for i,(s,d,m,v) in enumerate(notes):
        a=int(s*SR);b=n if i==len(notes)-1 else int(notes[i+1][0]*SR);lf[a:]=m;k=int((s+d)*SR);am[a:k]=v;vd[a:b]=np.clip((np.arange(b-a)/SR-.22)/.7,0,1)
    k=1-np.exp(-1/(glide*SR));from_=lf[0];y=lf.copy();
    # 指数滑音（向量化：分段）
    cur=from_;idx=np.flatnonzero(np.diff(lf))+1;seg=np.concatenate([[0],idx,[n]])
    for a,b in zip(seg[:-1],seg[1:]): q=np.exp(-np.arange(b-a)/(glide*SR));y[a:b]=lf[a]+(cur-lf[a])*q;cur=y[b-1]
    def sm(x,tt):
        K=int(tt*SR);c=np.cumsum(np.concatenate([np.zeros(K),x,np.zeros(K)]));z=(c[K:]-c[:-K])/K;return z[K//2:K//2+n]
    am=sm(sm(am,.09),.07);vd=sm(vd,.05);w=5.6+.35*np.sin(2*np.pi*.21*t);ph=2*np.pi*np.cumsum(w)/SR;c=vib*vd*np.sin(ph)+slow(n,1.5,5);f=hz(y)*2**(c/1200);p=2*np.pi*np.cumsum(f)/SR
    x=np.sin(p)+.30*tone*np.sin(2*p+.4)+.16*tone*np.sin(3*p+1.1)+.07*tone*np.sin(4*p)+.03*tone*np.sin(5*p);x=np.tanh(x*.9)*.8;x=peak(f32(x),1150,4,1.);x=lp(x,5200)*f32(am*(1+.10*np.sin(ph+.6)*vd));x+=f32(lp(rg.normal(0,1,n),2600)*am*.006);return [f32(x*.62),f32(x*.62)]
def cello(m,dur,vel=.5,att=.14,rel=.35,vib=16):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=hz(m);vb=vib*np.sin(2*np.pi*(5.3+.3*rg.random())*t+rg.random()*6)*np.clip((t-.2)/.6,0,1);c=vb+slow(n,2,4)-14*np.exp(-t/.05);s=osc(f*2**(c/1200),0,g=.75)+osc(f*2**((c+2.5)/1200),1,.42,.25);s+=f32(rg.normal(0,.05,n)*np.exp(-t/.12)+rg.normal(0,.008,n));y=s*.16;s=f32(s)
    for fr,bw,g in ((112,28,1.3),(205,34,1.5),(300,50,1.0),(480,80,1.0),(710,130,.75),(1150,240,.6),(2100,500,.34)): _l.reson(s,y,n,SR,fr,bw,g)
    y=lp(y,(1100+3200*vel)*(.6+.4*np.clip(t/att,0,1)),.6);e=cos_env(n,att,rel)*vel*(.92+.08*np.sin(2*np.pi*5.3*t));y=hp(y,60)*e*.55;d=int(.0007*SR);return [f32(y),f32(np.concatenate([np.zeros(d),y[:-d]]))]
def accordion(m,dur,vel=.5):
    n=int((dur+.10)*SR);t=np.arange(n)/SR;f=hz(m);bl=1+.05*np.sin(2*np.pi*.8*t+rg.random()*6);o=[]
    for s in (0,1):
        x=osc(np.full(n,f*2**(-9/1200)),1,.30,.33)+osc(np.full(n,f*2**(8/1200)),1,.34,.33)+osc(np.full(n,f*(1.0 if s else 2.0)),1,.28,.17);x=peak(x,780,4,1);x=peak(x,1900,3,1.2);x=lp(x,1500+3000*vel);o.append(hp(x,140)*cos_env(n,.035,.09)*vel*bl*.7)
    return [o[0]*.72+o[1]*.36,o[1]*.72+o[0]*.36]
# ———— 弹拨、低音 ————
def bass(m,dur,vel=.6,fc=700,res=.5,dec=.35,sub=.5):
    n=int((dur+.09)*SR);t=np.arange(n)/SR;f=np.full(n,hz(m));x=osc(f,0,g=.5)+osc(f*1.003,1,.5,.35)+osc(f,3,g=sub,ph=0);w=120+fc*vel*np.exp(-t/dec)+fc*.22;x=lad(x,w,res,1.3)*cos_env(n,.004,.07)*vel*.9;return [x,x.copy()]
def upright(m,dur,vel=.6):
    n=int((min(dur,2.4)+.25)*SR);x=Z(n);_l.pluck(x,n,SR,hz(m),2.6,.30,int(m*13+vel*99),1.);t=np.arange(n)/SR;y=x*.6;s=f32(x)
    for f,b,g in ((98,30,.9),(190,45,.7),(380,90,.4)): _l.reson(s,y,n,SR,f,b,g)
    y=y+f32(.30*np.sin(2*np.pi*hz(m)*t)*np.exp(-t/.7));y=lp(y,1300+1200*vel);y[:300]+=f32(rg.normal(0,.10,300)*np.hanning(300));y=hp(y,38)*cos_env(n,.004,.2)*vel*1.35;return [y,y.copy()]
def pizz(m,dur=.5,vel=.5,dec=.55):
    n=int(.95*SR);x=Z(n);_l.pluck(x,n,SR,hz(m),dec,.42,int(m*7+rg.integers(99)),1.);y=x*.6;s=f32(x)
    for f,b,g in ((280,60,.9),(460,90,.6),(920,200,.4)): _l.reson(s,y,n,SR,f,b,g)
    y=lp(y,3600)*cos_env(n,.003,.3)*vel*1.5;return [y,y.copy()]
def arp(m,dur=.12,vel=.6,fc=900,res=.55,dec=.16,pw=.5,rel=.10):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=np.full(n,hz(m));e=np.exp(-t/dec);o=[]
    for s in (-1,1): x=osc(f*(1+s*.0016),0,g=.55,ph=.1)+osc(f*(1-s*.0012),1,pw,.4,ph=.6);o.append(lad(x,60+fc*(.18+.82*e*vel**.7)*2**((m-57)/55),res,1.25)*cos_env(n,.002,rel)*vel*.6)
    return o
# ———— 打击 ————
def kick(v=.8,f0=128,f1=44,d=.30):
    n=int(.55*SR);t=np.arange(n)/SR;f=f1+(f0-f1)*np.exp(-t/.032);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d);x+=.25*lp(rg.normal(0,1,n),2400)*np.exp(-t/.004);x=f32(np.tanh(x*1.4)*.8*v);x[-900:]*=np.linspace(1,0,900);return [x,x.copy()]
def drum(m=38,v=.8,d=1.1,nz=.35): # 定音鼓、大鼓
    n=int(d*2.4*SR);f=hz(m);r=np.array([1,1.504,1.742,2.0,2.245,2.494,2.8,2.98,3.46]);L,R=modal(n,f*r,[1,.55,.30,.42,.2,.22,.1,.1,.06],d/np.array([1,1.5,2.2,1.9,2.8,2.6,3.6,3.8,4.5])*.62,spread=.25);t=np.arange(n)/SR;q=lp(rg.normal(0,1,n),900)*np.exp(-t/.03)*nz;e=cos_env(n,.002,.3)*v;return [f32((L*.6+q)*e),f32((R*.6+q)*e)]
def metal(f=220,v=.5,d=.9,seed=1,nm=16,br=1.):
    r=np.random.default_rng(seed);k=np.sort(np.concatenate([[1],1+r.random(nm-1)*8.5]));n=int((d*2.2+.2)*SR);L,R=modal(n,f*k,(r.random(nm)*.8+.2)*k**(-.75/br),d/(1+.35*(k-1))*(.6+r.random(nm)*.8)*.5,spread=.7);m=int(.02*SR);nz=hp(rg.normal(0,1,m),1800)*np.exp(-np.arange(m)/(.003*SR))*.7;L[:m]+=nz;R[:m]+=nz;s=v*.42/np.sqrt(nm/8);e=cos_env(n,.0008,.2);return [f32(L*e*s),f32(R*e*s)]
def hat(v=.3,d=.045,fc=7600): n=int((d*5+.02)*SR);t=np.arange(n)/SR;x=hp(rg.normal(0,1,n),fc,.8)*np.exp(-t/d)*v*.5;y=hp(rg.normal(0,1,n),fc,.8)*np.exp(-t/d)*v*.5;return [x*.8+y*.2,y*.8+x*.2]
def brush(v=.3,d=.16,fc=3300): n=int(d*4.5*SR);t=np.arange(n)/SR;e=np.clip(t/.012,0,1)*np.exp(-t/d);o=[bp(rg.normal(0,1,n),fc,.55)*e*v*.9 for _ in (0,1)];b=np.sin(2*np.pi*186*t)*np.exp(-t/.05)*v*.25;return [f32(o[0]+b),f32(o[1]+b)]
def sweep(v=.2,d=.5): n=int(d*SR);t=np.arange(n)/n;e=np.sin(np.pi*t)**1.4;return [bp(rg.normal(0,1,n),2600+1600*np.sin(np.pi*t),.6)*f32(e*v) for _ in (0,1)]
def tick(v=.3,f=2100): n=int(.06*SR);t=np.arange(n)/SR;x=bp(rg.normal(0,1,n),f,5)*np.exp(-t/.006)*2+np.sin(2*np.pi*f*.5*t)*np.exp(-t/.008)*.4;x=f32(x*v);return [x,x.copy()]
def ping(m=88,v=.4,d=.45): n=int(d*5*SR);t=np.arange(n)/SR;f=hz(m);x=np.sin(2*np.pi*f*t)*np.exp(-t/d)+.3*np.sin(2*np.pi*f*1.003*t)*np.exp(-t/(d*1.4));x=f32(x*cos_env(n,.004,.2)*v*.6);return [x,x.copy()]
def noise(dur,v=.1,fc=800,q=.8,att=2,rel=2,mv=1.,rate=.08):
    n=int(dur*SR);t=np.arange(n)/SR;o=[]
    for s in (0,1): w=fc*2**(mv*slow(n,rate*8,1.)*.9+.3*np.sin(2*np.pi*rate*t+s));o.append(bp(rg.normal(0,1,n),w,q)*cos_env(n,att,rel)*v)
    return o
# ———— 混音台 ————
class Mix:
    def __init__(s,sec,tail=6): s.n=int((sec+tail)*SR);s.sec=sec;s.b={};s.cfg={}
    def bus(s,name,gain=1.,pan=0.,rev=.2,dly=0.,hpf=0,lpf=0,eq=(),cho=0.,comp=None): s.b[name]=[Z(s.n),Z(s.n)];s.cfg[name]=dict(gain=gain,pan=pan,rev=rev,dly=dly,hpf=hpf,lpf=lpf,eq=eq,cho=cho,comp=comp);return name
    def put(s,name,t,x,g=1.,pan=0.):
        L,R=x;i=int(max(0,t)*SR);k=min(len(L),s.n-i)
        if k<=0: return
        a=np.sqrt(1-max(0,pan)*.9);b=np.sqrt(1+min(0,pan)*.9);s.b[name][0][i:i+k]+=f32(L[:k]*g*a);s.b[name][1][i:i+k]+=f32(R[:k]*g*b)
    def master(s,rt=3.2,damp=.42,size=1.35,pre=.02,revg=1.,dt=.375,dfb=.42,dlp=2600,lowcut=160,fade=None,lufs=-16.5,wow=0.,hiss=0.,warm=1.,glue=True,fadein=0.,air=0.):
        n=s.n;O=[Z(n),Z(n)];V=[Z(n),Z(n)];D=[Z(n),Z(n)]
        for k,(L,R) in s.b.items():
            c=s.cfg[k]
            if not (np.abs(L).max()+np.abs(R).max()): continue
            if c['hpf']: L,R=hp(L,c['hpf']),hp(R,c['hpf'])
            if c['lpf']: L,R=lp(L,c['lpf']),lp(R,c['lpf'])
            for f,g,q in c['eq']: L,R=peak(L,f,g,q),peak(R,f,g,q)
            L=f32(L).copy();R=f32(R).copy()
            if c['cho']: _l.chorus(L,R,n,SR,.55,2.2,7.,c['cho'])
            if c['comp']: _l.comp(L,R,n,SR,c['comp'][0],c['comp'][1],.012,.16,0.)
            a=c['gain']*np.sqrt(1-max(0,c['pan']));b=c['gain']*np.sqrt(1+min(0,c['pan']));L*=a;R*=b;O[0]+=L;O[1]+=R;V[0]+=L*c['rev'];V[1]+=R*c['rev'];D[0]+=L*c['dly'];D[1]+=R*c['dly']
        if np.abs(D[0]).max()>0: d=[Z(n),Z(n)];_l.pingpong(D[0],D[1],d[0],d[1],n,SR,int(dt*SR),dfb,dlp,220);O[0]+=d[0];O[1]+=d[1];V[0]+=d[0]*.35;V[1]+=d[1]*.35
        r=[Z(n),Z(n)];_l.fdn(f32(V[0]),f32(V[1]),r[0],r[1],n,SR,rt,damp,size,pre,lowcut,9.);O=[O[i]+r[i]*revg for i in (0,1)]
        if wow: t=np.arange(n)/SR;d=f32((wow*(1.1*np.sin(2*np.pi*.55*t)+.5*np.sin(2*np.pi*1.13*t+1))+slow(n,1.2,wow*1.2)+.05*wow*np.sin(2*np.pi*9.1*t))*SR*.001+wow*4*SR*.001);o=[]
        if wow:
            for x in O: y=Z(n);_l.warp(f32(x),y,n,d);o.append(y)
            O=o
        O=[hp(x,30) for x in O];O=[peak(x,3100,-1.2,.8) for x in O]
        if warm: O=[shelf(shelf(x,110,1.2*warm,False),8200,-1.5*warm,True) for x in O]
        if air: # 提亮：高频搁架 + 少量谐波激励
            O=[shelf(x,2300,air,True) for x in O];pk=max(np.abs(O[0]).max(),1e-6);O=[f32(x+.10*air*hp(np.tanh(6*hp(x,2200)/pk)*pk/6,3600)) for x in O]
        pk=max(np.percentile(np.abs(O[0][::7]),99.7),np.percentile(np.abs(O[1][::7]),99.7));g=.42/max(pk,1e-6);O=[f32(np.tanh(x*g*1.15)/1.15) for x in O]
        if glue: _l.comp(O[0],O[1],n,SR,-14.,1.8,.03,.25,0.)
        if hiss:
            for i in (0,1): h=hp(rg.normal(0,1,n),900);O[i]=O[i]+f32(lp(h,7000)*hiss)
        t=np.arange(n)/SR;e=np.ones(n);fo=fade or 5.;st=s.sec-fo+1.5;e*=np.clip(1-(t-st)/(s.sec+3.5-st),0,1)**1.6
        if fadein: e*=np.clip(t/fadein,0,1)**1.3
        O=[f32(x*e) for x in O];m=int((s.sec+3.6)*SR);O=[x[:min(m,n)] for x in O];return norm(O,lufs)
def lufs_of(O):
    import tempfile;p=tempfile.mktemp('.f32');np.stack(O,1).astype(np.float32).tofile(p);r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i',p,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;os.remove(p);I=float(re.findall(r'I:\s*(-?[\d.]+|-inf) LUFS',r)[-1]);LRA=float(re.findall(r'LRA:\s*([\d.]+) LU',r)[-1]);P=float(re.findall(r'Peak:\s*(-?[\d.]+|-inf) dBFS',r)[-1]);return I,LRA,P
def norm(O,target):
    I,_,_=lufs_of(O);g=10**((target-I)/20);O=[f32(x*g) for x in O];_l.limiter(O[0],O[1],len(O[0]),SR,.80,int(.004*SR),.12);I2,LRA,P=lufs_of(O)
    if abs(I2-target)>.4:
        g=10**((target-I2)/20);O=[f32(x*g) for x in O];_l.limiter(O[0],O[1],len(O[0]),SR,.80,int(.004*SR),.12);I2,LRA,P=lufs_of(O)
    print(f'    响度 {I2:.1f} LUFS  动态 {LRA:.1f} LU  真峰值 {P:.1f} dB  时长 {len(O[0])/SR:.1f}s',flush=True);return O
def save(O,path,title,q=4):
    p=subprocess.Popen(['ffmpeg','-y','-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-q:a',str(q),'-metadata',f'title={title}','-metadata','album=砼核雷达站','-metadata','artist=第七站',path],stdin=subprocess.PIPE);p.communicate(np.stack(O,1).astype(np.float32).tobytes())
    return os.path.getsize(path)
def hum(x,a=.008): return x+rg.normal(0,a)
# ———— 后来添的乐器：单簧管、长笛、尼龙弦吉他、马林巴、拇指琴、手鼓 ————
def clar(m,dur,vel=.5,att=.05,rel=.16,vib=7,breath=.02):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f0=hz(m)*2**((vib*np.sin(2*np.pi*4.7*t+rg.random()*6)*np.clip((t-.45)/.8,0,1)+slow(n,1.5,3)-14*np.exp(-t/.035))/1200);p=2*np.pi*np.cumsum(f0)/SR;br=np.clip(t/(att*2.2),0,1)*(.86+.14*np.sin(2*np.pi*.6*t+1))
    lo=np.clip((74-m)/24,.15,1);x=np.sin(p)+(.46*lo+.10)*np.sin(3*p+.3)*br+(.24*lo+.05)*np.sin(5*p+.9)*br**1.5+.10*lo*np.sin(7*p)*br**2+.05*lo*np.sin(9*p)*br**2+.07*np.sin(2*p)+.04*np.sin(4*p)
    x=lp(peak(f32(x),1250,2.5,1.2),1400+3600*vel)*.62;x+=bp(rg.normal(0,1,n),2100,.8)*breath*(.5+1.5*np.exp(-t/.06));e=cos_env(n,att,rel)*vel*(.90+.10*np.sin(np.pi*np.clip(t/max(dur,.2),0,1)));x=hp(x,110)*e;d=int(.0006*SR);return [f32(x),f32(np.concatenate([np.zeros(d),x[:-d]]))]
def flute(m,dur,vel=.5,att=.06,rel=.18,vib=14):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;vd=np.clip((t-.28)/.6,0,1);w=np.sin(2*np.pi*5.1*t+rg.random()*6);f0=hz(m)*2**((vib*vd*w+slow(n,1.6,4)-20*np.exp(-t/.03))/1200);p=2*np.pi*np.cumsum(f0)/SR
    x=np.sin(p)+(.26+.10*vel)*np.sin(2*p+.6)+.10*np.sin(3*p+1.2)+.03*np.sin(4*p);x=f32(x*(1+.10*vd*w)*.6);nz=bp(rg.normal(0,1,n),hz(m)*2,1.1)*.05+hp(rg.normal(0,1,n),3500)*.012;x+=f32(nz*(.55+1.6*np.exp(-t/.05)));e=cos_env(n,att,rel)*vel;x=hp(lp(x,6200),180)*e;d=int(.0008*SR);return [f32(x),f32(np.concatenate([np.zeros(d),x[:-d]]))]
def guitar(m,dur=1.2,vel=.5,dec=1.7):
    n=int((min(dur,2.6)+.14)*SR);x=Z(n);_l.pluck(x,n,SR,hz(m),dec,.34,int(m*11+rg.integers(999)),1.);y=x*.55;s=f32(x)
    for f,b,g in ((104,26,1.0),(212,44,.8),(405,80,.45),(790,160,.25)): _l.reson(s,y,n,SR,f,b,g)
    y=lp(y,1500+3300*vel);k=int(.012*SR);y[:k]+=f32(rg.normal(0,.05,k)*np.hanning(k));y=hp(y,72)*cos_env(n,.002,.09)*vel*1.25;return [y,y.copy()]
def marimba(m,dur=.6,vel=.5,soft=.5):
    n=int((1.5*2**(-(m-60)/20)+.35)*SR);f=hz(m);d=.62*2**(-(m-60)/18);L,R=modal(n,[f,f*3.93,f*9.6,f*1.002],[.9,(.20+.30*vel)*(1-soft*.6),.07*vel*(1-soft*.5),.28],[d,d*.24,d*.08,d*.85],spread=.25);k=int(.02*SR);nz=lp(rg.normal(0,1,k),900)*np.exp(-np.arange(k)/(.004*SR))*.16*vel;L[:k]+=f32(nz);R[:k]+=f32(nz);e=cos_env(n,.0015,.2)*vel;return [f32(L*e*.75),f32(R*e*.75)]
def kalimba(m,dur=.6,vel=.5):
    n=int(1.5*SR);f=hz(m);d=.75*2**(-(m-69)/26);L,R=modal(n,[f,f*2.01,f*5.42,f*8.9,f*1.004],[.85,.12,.16*vel+.03,.05*vel,.22],[d,d*.5,d*.16,d*.07,d*.9],spread=.3);k=int(.014*SR);nz=bp(rg.normal(0,1,k),1800,1.2)*np.exp(-np.arange(k)/(.003*SR))*.35*vel;L[:k]+=f32(nz);R[:k]+=f32(nz);e=cos_env(n,.0012,.3)*vel;return [f32(L*e*.7),f32(R*e*.7)]
def hand(m=50,v=.6,d=.28,slap=0.): # 手鼓：低音心与边击
    n=int((d*3+.05)*SR);t=np.arange(n)/SR;f=hz(m)*(1+.22*np.exp(-t/.018));x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/d)+.35*np.sin(2*np.pi*np.cumsum(f*1.59)/SR)*np.exp(-t/(d*.45));q=bp(rg.normal(0,1,n),900+1900*slap,.8)*np.exp(-t/(.007+.02*slap))*(.35+.9*slap);x=f32((x*(1-.55*slap)+q)*v*.75);return [x,x.copy()]
def rim(v=.4,f=1720): n=int(.09*SR);t=np.arange(n)/SR;x=(np.sin(2*np.pi*f*t)*.6+np.sin(2*np.pi*f*1.51*t)*.3+np.sin(2*np.pi*430*t)*.5)*np.exp(-t/.011)+bp(rg.normal(0,1,n),3200,1.)*np.exp(-t/.004)*.8;x=f32(x*v*.7);return [x,x.copy()]
def shaker(v=.2,d=.05,fc=6200): n=int((d*4+.03)*SR);t=np.arange(n)/SR;e=np.clip(t/.014,0,1)*np.exp(-np.maximum(t-.014,0)/d);o=[bp(rg.normal(0,1,n),fc,.9)*e*v for _ in (0,1)];return [f32(o[0]*.8+o[1]*.2),f32(o[1]*.8+o[0]*.2)]
def clap(v=.4): n=int(.26*SR);t=np.arange(n)/SR;e=sum(np.where(t>=a,np.exp(-(t-a)/.006),0) for a in (0,.011,.021))*.55+np.where(t>=.028,np.exp(-(t-.028)/.055),0);o=[bp(rg.normal(0,1,n),1500,.9)*e*v for _ in (0,1)];return [f32(x) for x in o]
def duck(m,name,times,depth=.55,rec=.22): # 让某一轨随底鼓一起一伏
    e=np.ones(m.n);k=int(rec*4*SR);s=1-depth*np.exp(-np.arange(k)/(rec*SR))
    for t in times:
        i=int(t*SR);j=min(k,m.n-i)
        if j>0: e[i:i+j]=np.minimum(e[i:i+j],s[:j])
    e=lp(e,60);m.b[name]=[f32(x*e) for x in m.b[name]]

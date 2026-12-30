# 十六个梦的开场曲，加上气密门后面那三张唱片：每首一分钟上下，写进 assets/audio/d-*.mp3。python3 dreams.py [编号或名字 …]，不写就全做
# 音阶、节拍各走各的：世博会是跑了一点音的圆舞曲，双翼 5/4，猫 7/8，亚历山大 10/8，天体仪是 3:4:5:7 四套齿轮
import sys,os
_d=os.path.dirname(os.path.abspath(__file__))
from inst import *
from song import Song,lead,seqp
class P(Song):
    def mel(s,bus,ins,b,seq,w=.5,up=0,g=1.,leg=1.,h=.006,**k): # w 是力度；人声的元音参数叫 v，别撞名
        for a,n,d in (seqp(seq) if isinstance(seq,str) else seq): s.m.put(bus,hum(s.T(b+a),h),ins(n+up,d*s.q*leg,max(.05,w+rg.normal(0,.02)),**k),g)
    def ch(s,bus,ins,b,ns,d,w=.4,sp=0.,g=1.,**k):
        for i,n in enumerate(Ns(ns) if isinstance(ns,str) else ns): s.m.put(bus,s.T(b)+i*sp,ins(n,d*s.q,w,**k),g)
    def hit(s,bus,b,x,g=1.,pan=0.): s.m.put(bus,hum(s.T(b),.004),x,g,pan)
def organ(m,dur,vel=.5,mix=(.5,1,.55,.22,.30,.12),att=.05,rel=.18):
    n=int((dur+rel)*SR);t=np.arange(n)/SR;f=hz(m);o=[]
    for s in (0,1):
        y=np.zeros(n)
        for k,a in zip((.5,1,2,3,4,6),mix):
            if f*k<9000: y+=a*np.sin(2*np.pi*f*k*(1+.0007*(s*2-1)*k**.5)*t+k*1.7+s)*(1+.05*np.sin(2*np.pi*(4.6+.1*k)*t+s))
        c=bp(rg.normal(0,1,n),hz(m)*3,1.5)*np.exp(-t/.03)*.12;o.append(f32((y*.24+c)*cos_env(n,att,rel)*vel))
    return o
def gong(m=33,v=.6,d=6.): # 大锣：低处先响，高处后来才泛上来
    n=int(d*1.7*SR);t=np.arange(n)/SR;f=hz(m);r=np.random.default_rng(int(m*3));k=np.sort(1+r.random(22)*9);y=[np.zeros(n),np.zeros(n)]
    for i,q in enumerate(k):
        a=(r.random()*.7+.3)*q**-.8;e=np.exp(-t/(d/(1+.25*q)))*(1-np.exp(-t/(.02+.06*q)))
        for s in (0,1): y[s]+=a*np.sin(2*np.pi*f*q*(1+.0012*(s*2-1))*t+r.random()*6)*e
    return [f32(x*v*.22) for x in y]
def crack(v=.5,f0=2600,f1=70,d=.9): # 冰面开裂：高的先到，低的后到，一声往下掉的“啾——”
    n=int((d+.6)*SR);t=np.arange(n)/SR;f=f1+(f0-f1)/(1+(t/.035)**1.35);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/(d*.42))*np.clip(t/.002,0,1);x+=.25*lp(rg.normal(0,1,n),900)*np.exp(-t/.02);x=f32(x*v*.5);return [x,np.roll(x,int(.004*SR))]
def chirp(m=96,v=.2,k=3): # 鸟
    o=np.zeros(int(.9*SR))
    for i in range(k):
        n=int((.05+.05*rg.random())*SR);t=np.arange(n)/n;f=hz(m+rg.uniform(-2,2))*(1+rg.uniform(-.12,.16)*t+.05*np.sin(t*9));a=int((i*.11+.02*rg.random())*SR);o[a:a+n]+=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t)**1.2
    x=f32(o*v*.4);return [x,x.copy()]
def whale(ms,dur,v=.5): # 鲸：一条弯来弯去的低音，带一点沙
    n=int((dur+1.2)*SR);t=np.arange(n)/SR;y=np.interp(t,np.linspace(0,dur,len(ms)),ms);k=int(.25*SR);y=np.convolve(np.pad(y,(k//2,k-k//2-1),'edge'),np.ones(k)/k,'valid')[:n];c=np.sin(2*np.pi*3.3*t)*.12*np.clip(t/dur*2-.6,0,1);p=2*np.pi*np.cumsum(hz(y+c))/SR
    x=np.sin(p)+.42*np.sin(2*p+.7)+.24*np.sin(3*p)+.10*np.sin(5*p);x=lp(f32(np.tanh(x*1.2)),1500,.7)+f32(bp(rg.normal(0,1,n),700,1.)*.05);e=cos_env(n,dur*.22,1.0)*v*(.75+.25*np.sin(np.pi*np.clip(t/dur,0,1)));return [f32(x*e*.6),f32(np.roll(x,int(.006*SR))*e*.6)]
def zither(m,dur=1.6,vel=.5,bend=0,at=.25): # 筝：拨完了再按弦，音往上滑
    n=int((min(dur,3.)+.5)*SR);x=Z(n);_l_pluck(x,n,m,vel);t=np.arange(n)/SR
    if bend:
        d=np.clip((t-at)/.16,0,1);r=2**((bend*d+.18*d*np.sin(2*np.pi*5.4*t))/12);i=np.cumsum(r);i=np.clip(i,0,n-1);x=f32(np.interp(i,np.arange(n),x))
    y=peak(peak(x,1700,4,1.),420,-2,1.);y=hp(lp(y,6500),130)*cos_env(n,.001,.3)*vel*1.2;return [f32(y),f32(np.roll(y,int(.0009*SR)))]
import inst
def _l_pluck(x,n,m,vel): inst._l.pluck(x,n,SR,hz(m),3.4,.52,int(m*17+rg.integers(9999)),1.)
def snap(v=.3): n=int(.16*SR);t=np.arange(n)/SR;x=bp(rg.normal(0,1,n),2300,2.2)*np.exp(-t/.018)*1.6+bp(rg.normal(0,1,n),1200,3)*np.exp(-t/.03)*.7;x=f32(x*v);return [x,np.roll(x,90)]
def sea(m,bus,sec,v=.05,fc=600,rate=.09): # 水声：一阵一阵
    n=int(sec*SR);t=np.arange(n)/SR;o=[]
    for s in (0,1): e=.45+.55*np.clip(np.sin(2*np.pi*rate*t+s*.9)+.35*np.sin(2*np.pi*rate*2.3*t+s*2),0,1.2);o.append(f32((bp(rg.normal(0,1,n),fc,.5)+.35*hp(rg.normal(0,1,n),2600)*e**2)*e*v*cos_env(n,2.,4.)))
    m.put(bus,0,o)

# 1 世博会 ———— 三拍子，街头手摇风琴和八音盒，发条松了一点
def expo():
    S=P(138,50,3);m=S.m;q=S.q
    m.bus('mb',0.56,-.18,.34,.10,hpf=300);m.bus('og',.56,.12,.26,0,hpf=110,cho=.35);m.bus('ps',1.35,0,.16,0,lpf=1500);m.bus('st',.40,0,.5,0,hpf=170);m.bus('fl',.42,.22,.4,.08);m.bus('bl',0.48,.30,.5,.1);m.bus('dr',.5,0,.2,0);m.bus('nz',1,0,.2,0)
    C={'G':('G2','D3','B3 D4 G4'),'Em':('E2','B2','B3 E4 G4'),'Am':('A2','E2','C4 E4 A4'),'D7':('D2','A2','C4 F#4 A4'),'B7':('B2','F#2','A3 D#4 F#4'),'A7':('A2','E2','C#4 G4 A4'),'C':('C3','G2','C4 E4 G4'),'C#o':('C#3','G2','Bb3 E4 G4'),'E7':('E2','B2','B3 D4 G#4'),'Cm':('C3','G2','C4 Eb4 G4'),'Eb':('Eb3','Bb2','Bb3 Eb4 G4')}
    A='G Em Am D7 G B7 Em A7'.split();A2='G Em Am D7 G E7 Am D7'.split();B='C C#o G E7 Am Cm G D7'.split()
    MA='0,D5,1 1,G5,1 2,B5,1 3,A5,2 5,G5,1 6,C6,2 8,B5,1 9,A5,2.8 12,B5,1 13,G5,1 14,D5,1 15,D#5,2 17,F#5,1 18,G5,1.5 19.5,F#5,.5 20,E5,1 21,C#5,2 23,E5,1'
    MA2='0,D5,1 1,G5,1 2,B5,1 3,D6,2 5,B5,1 6,C6,1.5 7.5,B5,.5 8,A5,1 9,F#5,2.8 12,B5,1 13,A5,1 14,G5,1 15,G#5,2 17,B5,1 18,C6,1.5 19.5,B5,.5 20,A5,1 21,F#5,1 22,A5,1 23,D5,1'
    MB='0,E5,1.5 1.5,F5,.5 2,E5,1 3,G5,2 5,E5,1 6,D5,1 7,G5,1 8,B5,1 9,D6,2 11,B5,1 12,C6,1.5 13.5,B5,.5 14,A5,1 15,G5,2 17,Eb5,1 18,D5,1 19,B4,1 20,G5,1 21,F#5,1 22,E5,1 23,F#5,1'
    def bars(b,L,v,og=1,ps=1,st=0,mb=0,dr=0):
        for i,c in enumerate(L):
            r,f,vo=C[c];t=b+i*3
            if ps: S.hit('ps',t,pizz(N(r if i%2==0 else f),.6,.62*v))
            if og:
                for k in (1,2): S.ch('og',accordion,t+k,vo,.42,.30*v)
            if st: S.ch('st',strings,t-.1,vo,3,.34*v,att=.5,rel=.8)
            if mb:
                n=Ns(vo);p=[n[0]+12,n[1]+12,n[2]+12,n[1]+12,n[2]+12,n[0]+24]
                for k in range(6): S.hit('mb',t+k*.5,celesta(p[k],.5,(.34 if k else .44)*v))
            if dr: S.hit('dr',t,drum(33,.34*v,.7,.2));[S.hit('dr',t+k,brush(.20*v,.07,4200)) for k in (1,2)]
    # 上发条
    for k in range(9): m.put('nz',.10+k*.115,tick(.20,1500+90*k))
    bars(4,'G Em Am D7'.split(),.8,0,0,0,1);b=16
    bars(b,A,.9,1,1,0,1);S.mel('og',accordion,b,MA,.56,leg=.96);b+=24
    bars(b,A2,1,1,1,1,0,1);S.mel('og',accordion,b,MA2,.58,leg=.96);S.mel('fl',flute,b,MA2,.40,12);b+=24
    bars(b,B,1,1,1,1,1,1);S.mel('st',strings,b,MB,.56,0,1.3,att=.12,rel=.3);S.mel('fl',flute,b,MB,.42,12);b+=24
    bars(b,A,1,1,1,1,1,1);S.mel('og',accordion,b,MA,.60,leg=.96);S.mel('bl',bell,b,[(a,n+12,d) for a,n,d in seqp(MA) if a%3==0],.26,dec=1.2);b+=24
    # 发条慢慢松了
    T=S.T(b);g=0
    for i,n in enumerate(Ns('G5 D5 B4 D5 G5 B5 A5 F#5 D5 F#5 A5 C6 B5 G5 D5 G4')): m.put('mb',T+g,celesta(n,.6,.42-.012*i));g+=q*.5*(1+i*.13)
    m.put('mb',T+g+.5,celesta(N('G5'),1,.30));m.put('og',T,accordion(N('G3'),3.,.18));m.put('og',T,accordion(N('D4'),3.,.16));m.sec=T+g+3
    return m.master(rt=2.4,damp=.42,size=1.2,revg=.9,dt=q,fade=4,lufs=-17,wow=.42,hiss=.0011,warm=1.2)

# 2 双翼 ———— 5/4，拨弦的螺旋桨，圆号从云上来
def biplane():
    S=P(132,26,5);m=S.m;q=S.q
    m.bus('pz',0.72,-.2,.18,.05,hpf=90);m.bus('mr',0.5,.24,.24,.08,hpf=150);m.bus('bs',.62,0,.1,0,lpf=900);m.bus('hn',0.64,.06,.48,0,hpf=80);m.bus('st',.50,0,.55,0,hpf=160);m.bus('sn',.30,.1,.25,0);m.bus('tp',.6,0,.4,0);m.bus('fl',.46,-.15,.45,.1);m.bus('wd',1,0,0,0)
    C=['D3 A3 D4 F#4 E4','C3 G3 C4 E4 D4','B2 F#3 B3 D4 A3','G2 D3 G3 B3 A3'];C2=['Bb2 F3 Bb3 D4 C4','F2 C3 F3 A3 G3','G2 D3 G3 Bb3 A3','A2 E3 A3 C#4 B3']
    def eng(b,c,v,mr=1,bs=1,sn=1,st=0):
        n=Ns(c);p=[0,1,2,1,3,1,2,4,2,1]
        for k,i in enumerate(p): S.hit('pz',b+k*.5,pizz(n[i],.3,(.60 if k in (0,3,6) else .40)*v));mr and S.hit('mr',b+k*.5,marimba(n[i]+12,.3,(.36 if k in (0,3,6) else .22)*v))
        if bs: S.mel('bs',upright,b,[(0,n[0]-12 if n[0]>42 else n[0],1.4),(3,n[1]-12,1.8)],.55*v)
        if sn: [S.hit('sn',b+k,brush(g*v,.05,5200)) for k,g in ((0,.30),(1.5,.20),(2.5,.14),(3,.30),(4,.20),(4.5,.14))]
        if st: S.ch('st',strings,b-.1,[x+12 for x in n[1:4]],5,.40*v*st,att=.8,rel=1.2)
    H1='0,D4,3 3,A4,2 5,G4,1.5 6.5,E4,1.5 8,C4,2 10,D4,3 13,F#4,1 14,E4,1 15,B3,5';H2='0,D4,3 3,A4,1 4,B4,1 5,C5,3 8,G4,2 10,A4,1.5 11.5,F#4,1.5 13,D4,2 15,G4,3 18,A4,2'
    H3='0,D5,3 3,C5,1 4,Bb4,1 5,A4,3 8,F4,2 10,G4,1.5 11.5,Bb4,1.5 13,D5,2 15,C#5,2 17,B4,1 18,A4,2'
    b=0
    for i in range(4): eng(b,C[i%4] if i<2 else C[i%4],.45+.12*i,i>1,i>1,i>2);b+=5
    for r,H in ((0,H1),(1,H2)):
        for i in range(4): eng(b+i*5,C[i],.95,1,1,1,.7+.3*r)
        S.mel('hn',brass,b,H,.55+.05*r,att=.10,rel=.5);S.mel('hn',brass,b,H,.36,-12,att=.12,rel=.5);S.hit('tp',b,drum(38,.5,1.1,.2));b+=20
    for i in range(4): eng(b+i*5,C2[i],1.,1,1,1,1.1)
    S.mel('hn',brass,b,H3,.62,att=.10,rel=.5);S.mel('st',strings,b,H3,.50,12,1.2,att=.2,rel=.6);S.mel('fl',flute,b,H3,.40,12);S.hit('tp',b,drum(34,.6,1.3,.2));b+=20
    for i in range(4): eng(b+i*5,C[i],1.,1,1,1,1.1)
    S.mel('hn',brass,b,H2,.64,att=.10,rel=.5);S.mel('hn',brass,b,H1,.42,-12,att=.12,rel=.6);S.mel('fl',flute,b,H2,.40,12);S.hit('tp',b,drum(38,.6,1.3,.2));b+=20
    for i in range(6): v=1-i/7;eng(b+i*5,C[i%2] if i<4 else C[0],.8*v,i<3,i<4,i<3,.8*v)
    S.mel('hn',brass,b,'0,D4,4 5,E4,4 10,F#4,6 20,D4,8',.36,att=.3,rel=1.2)
    T=S.T(b+30)+2;m.put('wd',0,noise(T,.030,420,.7,2,6,.8,.06));m.put('wd',0,noise(T,.012,1900,.6,3,6,.8,.05));m.sec=T
    return m.master(rt=2.6,damp=.40,size=1.4,revg=.95,dt=q*1.5,fade=6,lufs=-16.5,warm=1.1,air=1.)

# 3 猫的夜行 ———— 7/8（2+2+3），踮着脚走
def cats():
    S=P(140,44,3.5);m=S.m;q=S.q
    m.bus('bs',.92,0,.08,0,lpf=1500);m.bus('pz',1.05,-.24,.22,.08,hpf=120);m.bus('cl',.62,.08,.34,.10,hpf=140);m.bus('vb',.46,.26,.40,.18,hpf=170);m.bus('sp',0.85,-.1,.26,.05);m.bus('sh',0.4,.3,.1,0);m.bus('ce',0.5,-.05,.4,0,hpf=70);m.bus('ck',.30,.2,.35,.2)
    C={'Cm':('C2','G2','Eb4 G4 C5'),'Ab':('Ab1','Eb2','Eb4 Ab4 C5'),'Fm':('F2','C2','F4 Ab4 C5'),'G':('G1','D2','D4 F4 B4'),'Db':('Db2','Ab1','F4 Ab4 Db5'),'Eb':('Eb2','Bb1','Eb4 G4 Bb4'),'Bb':('Bb1','F2','D4 F4 Bb4'),'D':('D2','Ab1','F4 Ab4 C5')}
    def bar(b,c,v,pz=1,sp=1,sh=1,vb=0):
        r,f,vo=C[c];r,f=N(r),N(f);r+=12 if r<31 else 0;f+=12 if f<31 else 0
        S.mel('bs',upright,b,[(0,r,.8),(1,f,.8),(2,r+12 if r<36 else r,.5),(2.5,f,.5),(3,r+(1 if c=='G' else -1),.4)],.62*v)
        n=Ns(vo)
        if pz: [S.hit('pz',b+a,pizz(n[i],.25,.46*v)) for a,i in ((.5,0),(1.5,1),(2.5,2),(3,1))]
        if sp: S.hit('sp',b+1,snap(.36*v));S.hit('sp',b+2,snap(.20*v)) if vb else None
        if sh: [S.hit('sh',b+a,shaker(.20 if a in (0,1,2) else .11,.03)) for a in (0,.5,1,1.5,2,2.5,3)]
        if vb: S.ch('vb',vibes,b,vo,3.3,.26*v,.03)
    A='Cm Cm Ab G Cm Fm D G'.split();B='Eb Bb Cm Ab Fm Cm Db G'.split()
    MA='0,G4,.5 .5,C5,.5 1,Eb5,1 2,D5,.5 2.5,C5,1 3.5,B4,1 4.5,C5,.5 5,G4,1.8 7,Ab4,.5 7.5,C5,.5 8,Eb5,1 9,F5,.5 9.5,Eb5,1 10.5,D5,2 12.5,B4,1.4 14,G4,.5 14.5,C5,.5 15,Eb5,1 16,G5,.5 16.5,F5,1 17.5,Ab5,1 18.5,F5,.5 19,C5,1.8 21,F5,.5 21.5,Eb5,.5 22,D5,1 23,C5,.5 23.5,Ab4,1 24.5,B4,1 25.5,D5,.5 26,G4,1.8'
    MB='0,Bb4,1 1,G4,1 2,Eb5,1.5 3.5,D5,1 4.5,Bb4,.5 5,F4,1.9 7,Eb5,1 8,D5,.5 8.5,C5,.5 9,G4,1.5 10.5,C5,1 11.5,Bb4,.5 12,Ab4,1.9 14,Ab4,.5 14.5,C5,.5 15,F5,1 16,Eb5,1.5 17.5,D5,.5 18,Eb5,.5 18.5,G5,2 21,F5,1 22,Db5,.5 22.5,Ab4,.5 23,F4,1.4 24.5,G4,.5 25,B4,.5 25.5,D5,.5 26,F5,1.6'
    for i,c in enumerate('Cm Cm Ab G'.split()): bar(i*3.5,c,.7+.06*i,i>1,i>0,i>1)
    b=14
    for i,c in enumerate(A): bar(b+i*3.5,c,.9)
    S.mel('cl',clar,b,MA,.52,leg=.9);b+=28
    for i,c in enumerate(A): bar(b+i*3.5,c,1.,1,1,1,i%2)
    S.mel('cl',clar,b,MA,.54,leg=.9);S.mel('vb',vibes,b,MA,.34,12);b+=28
    for i,c in enumerate(B): bar(b+i*3.5,c,1.,1,1,1,1)
    S.mel('ce',cello,b,MB,.50,-12,1.1,att=.06,rel=.2);S.mel('cl',clar,b,MB,.44,0,leg=.95);b+=28
    for i,c in enumerate(A): bar(b+i*3.5,c,1.,1,1,1,i%2)
    S.mel('cl',clar,b,MA,.56,leg=.9);S.mel('ce',cello,b,[(a,n-12,d) for a,n,d in seqp(MA) if d>=1],.36,0,att=.08);b+=28
    for i,c in enumerate('Cm Ab Cm G Cm Ab Cm Cm'.split()): bar(b+i*3.5,c,.85-.09*i,i<6,i<7,i<5)
    S.mel('cl',clar,b,'0,G4,.5 .5,C5,.5 1,Eb5,2 7,G4,.5 7.5,C5,.5 8,Eb5,2 14,G5,.5 14.5,Eb5,.5 15,C5,4',.42);m.put('ck',S.T(b+24.5),bell(N('C6'),3,.22));m.put('ck',S.T(b+26),bell(N('G5'),3,.18));m.sec=S.T(b+28)
    return m.master(rt=1.9,damp=.50,size=1.05,revg=.9,dt=q*1.5,dfb=.3,fade=5,lufs=-17,wow=.06,warm=1.3)

# 4 巴别塔 ———— 6/4，空五度的人声打底，每种语言进来一句
def babel():
    S=P(76,14,6);m=S.m;q=S.q
    m.bus('dr',0.74,0,.36,0);m.bus('ch',.50,0,.62,0,hpf=70);m.bus('cv',.52,.2,.55,.06,hpf=180);m.bus('cw',0.85,-.25,.55,.06,hpf=180);m.bus('fl',.44,.3,.5,.14);m.bus('ce',.52,-.1,.45,0,hpf=60);m.bus('ck',0.66,.3,.4,.1);m.bus('mt',0.55,-.3,.5,.1);m.bus('gt',0.9,.15,.3,.1);m.bus('br',.46,0,.6,0);m.bus('nz',1,0,0,0)
    def drums(b,v,full=1):
        for a,g,k in ((0,.9,38),(1.5,.45,45),(2.5,.40,45),(3,.75,38),(4,.42,45),(5,.5,43),(5.5,.35,45)): S.hit('dr',b+a,hand(k,g*v,.34 if k==38 else .20,0 if k==38 else .4))
        S.hit('dr',b,drum(26,.7*v,2.,.2))
        if full: [S.hit('ck',b+a,rim(.20*v,1500+200*(int(a*2)%3))) for a in (0,.5,1.5,2,3,3.5,4.5,5,5.5)];[S.hit('mt',b+a,metal(520,.20*v,.4,5,12)) for a in (2,5)]
    def drone(b,ns,v,vw='o'): S.ch('ch',choir,b-.2,ns,6,v,v=vw,att=1.6,rel=2.4)
    D=['D2 A2 D3','D2 A2 D3','C2 G2 C3','D2 A2 D3','F2 C3 F3','G2 D3 G3','Bb1 F2 Bb2 D3','A1 E2 A2 E3']
    b=0;drone(0,'D2 A2',.42);S.hit('dr',0,drum(26,.8,2.4,.3));S.hit('dr',3,drum(26,.5,2.4,.3));drone(6,'D2 A2 D3',.48);drums(6,.45,0)
    # 一句一句，都不是同一种音阶
    L=[('cv',flute,'0,A5,2 2,G5,.5 2.5,F5,.5 3,E5,1 4,D5,2',.42,{}),('ce',cello,'0,D3,1.5 1.5,Eb3,.5 2,F#3,1 3,G3,1 4,F#3,.5 4.5,Eb3,.5 5,D3,1',.54,{}),('gt',guitar,'0,C4,.5 .5,E4,.5 1,G4,.5 1.5,A4,1 2.5,G4,.5 3,E4,.5 3.5,D4,.5 4,C4,.5 4.5,D4,1.5',.56,{}),('cw',choir,'0,D4,1.5 1.5,F4,.5 2,G4,1 3,A4,2 5,G4,.5 5.5,F4,.5',.50,dict(v='a',att=.12,rel=.4))]
    b=12
    for i,(bus,ins,sq,v,k) in enumerate(L): drone(b,D[i],.44);drums(b,.62+.07*i,i>1);S.mel(bus,ins,b,sq,v,**k);b+=6
    # 然后一起说，居然合得上
    for i in range(6):
        c=D[(4,5,6,7,4,3)[i]];drone(b,c,.54,'a' if i>2 else 'o');drums(b,.92+.03*i);r=N(c.split()[0])
        S.mel('cv',flute,b,('0,C6,2 2,A5,1 3,F5,1 4,G5,2','0,B5,2 2,G5,1 3,A5,1 4,D5,2','0,D6,2 2,Bb5,1 3,F5,1 4,A5,2','0,E6,1.5 1.5,D6,.5 2,C#6,2 4,A5,2','0,C6,1 1,D6,1 2,F6,2 4,C6,2','0,D6,5.5')[i],.46)
        S.mel('ce',cello,b,('0,F3,2 2,A3,1 3,C4,2 5,A3,1','0,G3,1.5 1.5,A3,.5 2,B3,2 4,D4,2','0,Bb3,2 2,D4,1 3,F4,2 5,D4,1','0,A3,1 1,B3,1 2,C#4,2 4,E4,2','0,F3,1 1,A3,1 2,C4,2 4,F4,2','0,D4,2 2,A3,2 4,D3,2')[i],.54)
        S.mel('cw',choir,b,('0,A4,1.5 1.5,C5,.5 2,C5,2 4,A4,2','0,B4,2 2,D5,2 4,B4,2','0,Bb4,1 1,C5,1 2,D5,2 4,F5,2','0,E5,2 2,C#5,2 4,E5,2','0,F5,2 2,A4,2 4,C5,2','0,D5,5.6')[i],.52,v='a',att=.14,rel=.5)
        S.ch('br',brass,b,[r+12,r+19,r+24],5.4,.40+.03*i,att=.5,rel=1.);S.mel('gt',guitar,b,[(k*.5,(r+24,r+31,r+36,r+31 if i==5 or k==11 else r+28)[k%4],.5) for k in range(12)],.40);b+=6
    drone(b,'D2 A2 D3 A3',.44);S.hit('dr',b,drum(26,.9,2.8,.3));S.hit('dr',b+3,drum(26,.5,2.8,.3));S.mel('cv',flute,b+1,'0,A5,3',.30);S.hit('dr',b+6,drum(26,.4,2.8,.3));T=S.T(b+9);m.put('nz',0,noise(T,.012,500,.6,3,6,.7,.05));m.sec=T
    return m.master(rt=4.2,damp=.36,size=1.7,revg=1.05,dt=q*1.5,dfb=.35,fade=6,lufs=-17,warm=1.1,air=.6)

# 5 绿地 ———— 很慢的钢琴和吉他，磁带快没磁了，鸟是真的
def ruins():
    S=P(66,18);m=S.m;q=S.q
    m.bus('pn',.92,-.06,.38,.06,hpf=60);m.bus('gt',1.05,.22,.34,.16,hpf=100);m.bus('pd',.40,0,.5,0,hpf=160,cho=.4);m.bus('st',.34,0,.6,0,hpf=200);m.bus('bd',.42,0,.5,.24);m.bus('nz',1,0,0,0);m.bus('gl',.30,-.3,.6,.2);m.bus('ce',.42,.05,.5,0)
    C=[('E2 B2','G#3 B3 D#4 F#4'),('C#2 G#2','E3 B3 D#4 G#4'),('A1 E2','C#4 E4 G#4 B4'),('B1 F#2','A3 C#4 E4 F#4'),('G#1 D#2','B3 D#4 F#4 G#4'),('A1 E2','C#4 E4 G#4 B4'),('F#1 C#2','A3 C#4 E4 G#4'),('B1 F#2','A3 D#4 F#4 A4')]
    M='0,B4,1.5 1.5,D#5,.5 2,F#5,2 4,G#5,1.5 5.5,F#5,.5 6,D#5,2 8,C#5,1 9,E5,1 10,B5,2 12,A5,1.5 13.5,G#5,.5 14,F#5,2 16,D#5,1.5 17.5,F#5,.5 18,B5,2 20,G#5,1 21,E5,1 22,C#5,2 24,A4,1 25,C#5,1 26,E5,1.5 27.5,G#5,.5 28,F#5,3'
    def bar(b,i,v,gt=0,pd=0,st=0):
        lo,hi=C[i%8];S.ch('pn',piano,b,lo,3.8,.40*v,.02);n=Ns(hi)
        for k,(a,j) in enumerate(((.5,0),(1,1),(1.5,2),(2.5,3),(3,1),(3.5,2))): S.hit('pn',b+a,piano(n[j],1.6,(.24+.05*rg.random())*v,.8))
        if gt: S.mel('gt',guitar,b,[(0,n[0]-12,2),(1,n[2],1),(2,n[3],1.5),(3.5,n[1]+12,1)],.42*v)
        if pd: S.ch('pd',pad,b-.3,n[:3],4,.34*v,att=1.4,rel=2.,fc=700)
        if st: S.ch('st',strings,b-.2,[x+12 for x in n[1:]],4,.32*v*st,att=1.2,rel=1.6)
    bar(0,0,.6);bar(4,1,.7);b=8
    for i in range(8): bar(b+i*4,i,.85,i>3,1,0)
    S.mel('pn',piano,b,M,.46,bright=.95);b=40
    for i in range(4): bar(b+i*4,i+4,.9,1,1,.8)
    S.mel('ce',cello,b,'0,D#3,2 2,F#3,2 4,E3,3 7,C#3,1 8,A3,2 10,G#3,2 12,F#3,3.5',.46,att=.25,rel=.6);S.mel('gl',glass,b,'0,F#6,4 4,E6,4 8,C#6,4 12,D#6,4',.24);b=56
    for i in range(3): bar(b+i*4,(0,2,0)[i],.72-.14*i,i<2,1,.5)
    S.mel('pn',piano,b,'0,B5,2 2,G#5,2 4,E5,2 6,C#5,2 8,F#5,5',.34)
    T=S.T(68)
    for k in range(30): m.put('bd',2+rg.random()*(T-6),chirp((92,96,99,101,88)[int(rg.integers(5))],.10+.12*rg.random(),int(rg.integers(1,5))),1,rg.uniform(-.8,.8))
    n=int(T*SR);x=Z(n)
    for i in rg.integers(0,n-400,int(T*7)): x[i:i+40]+=f32(rg.normal(0,1,40)*np.exp(-np.arange(40)/6)*rg.random()**3*.05)
    m.put('nz',0,[lp(x,6000),lp(np.roll(x,3000),6000)]);m.put('nz',0,noise(T,.010,2600,.5,3,6,.6,.06));m.sec=T
    return m.master(rt=3.4,damp=.42,size=1.4,revg=1.,dt=q*.75,fade=7,lufs=-18,wow=.34,hiss=.0016,warm=1.5)

# 6 冰湖 ———— 玻璃、钢片琴，冰在底下裂开
def icelake():
    S=P(58,17);m=S.m;q=S.q
    m.bus('gl',.50,0,.72,.10,hpf=170);m.bus('ce',.50,-.2,.60,.30,hpf=250);m.bus('bl',0.58,.24,.70,.24,hpf=200);m.bus('st',.36,0,.72,0,hpf=130);m.bus('ck',.62,0,.80,.18);m.bus('bs',.40,0,.4,0,lpf=300);m.bus('nz',1,0,.2,0);m.bus('th',.30,.1,.7,.1)
    C=['F#3 A3 C#4 G#4','D3 A3 F#4 E5','A2 E3 B3 C#4','E3 B3 G#4 F#4','F#3 C#4 E4 B4','B2 F#3 D4 A4','D3 A3 C#4 F#4','C#3 G#3 E4 B4']
    def met(b,ns,v,d=.09): [m.put('ce',S.T(b)+k*d*(1+.07*k),celesta(n,.6,v*(1-.09*k)),1,-.6+k*.17) for k,n in enumerate(Ns(ns))] # 一颗流星：一串往下掉的音
    for i in range(15):
        c=C[i%8];v=.30+.02*min(i,8);S.ch('gl',glass,i*4,c,4,v,att=1.6,rel=2.8);S.hit('bs',i*4,pad(N(c.split()[0])-12,4*q,.40,1.5,2.,220,.2,.5,3))
        if i>5: S.ch('st',strings,i*4-.3,[n+12 for n in Ns(c)[1:]],4,.24+.02*min(i-5,6),att=1.6,rel=2.4,vib=.4)
    for b,ns,v in ((2.5,'C#7 A6 F#6 E6 C#6 A5',.40),(7,'E7 C#7 B6 F#6 E6',.34),(10.5,'F#7 E7 C#7 A6 F#6 E6 C#6',.44),(14.2,'B6 G#6 F#6 E6',.32),(17,'C#7 B6 F#6 E6 B5 A5',.44),(20.7,'A6 F#6 D6 A5',.36),(22.4,'E7 C#7 A6 E6',.36),(25,'F#7 D7 A6 F#6 D6 A5 F#5',.46),(28.6,'G#6 E6 B5 G#5',.34),(30.2,'C#7 G#6 E6 C#6',.38),(33,'E7 C#7 B6 A6 E6 C#6 B5',.48),(36.4,'F#6 E6 B5',.30),(37.3,'B6 F#6 D6 B5',.36),(41,'F#7 C#7 A6 F#6 C#6',.44),(44.5,'E7 B6 G#6 E6',.36),(46,'C#7 A6 E6 C#6 A5',.42),(50.4,'A6 F#6 E6 C#6',.32),(54,'E7 C#7 A6 F#6 E6 C#6 A5 F#5',.40)): met(b,ns,v,.075+.03*rg.random())
    S.mel('bl',bell,16,'0,C#5,3 4,E5,3 7,F#5,1 8,G#5,3 12,E5,3 16,F#5,3 20,A5,3 24,G#5,2 26,E5,2 28,C#5,4 32,B4,3 36,B4,3 40,C#5,4',.34,ratio=2.0,idx=1.6,dec=3.)
    for b,f0,f1,v in ((1.2,3000,55,.6),(9,2200,80,.42),(9.7,2600,62,.5),(18.4,3400,48,.62),(27.3,2000,90,.4),(34.8,3000,52,.6),(35.2,2400,70,.42),(43.7,2800,60,.5),(52,3200,46,.6)): m.put('ck',S.T(b),crack(v,f0,f1,.9+.5*rg.random()),1,rg.uniform(-.7,.7))
    T=S.T(62);m.put('nz',0,noise(T,.014,700,.7,3,7,.9,.05));m.put('nz',0,noise(T,.006,3800,.5,4,7,.9,.06));m.sec=T
    return m.master(rt=5.6,damp=.24,size=1.8,revg=1.15,dt=q*.75,dfb=.48,fade=7,lufs=-18,warm=.8,air=1.2)

# 7 无畏舰 ———— 12/8，低音铜管，浮标上的钟
def fleet():
    S=P(60,18);m=S.m;q=S.q;t=1/3
    m.bus('br',.80,0,.55,0,hpf=36);m.bus('tb',.70,0,.40,0,lpf=700);m.bus('st',0.74,0,.55,0,hpf=70);m.bus('dr',.85,0,.45,0);m.bus('bl',.44,.3,.60,.20);m.bus('ce',0.72,-.12,.40,0);m.bus('sg',.20,-.35,.40,.2);m.bus('sn',.30,.15,.35,0);m.bus('se',1,0,.1,0);m.bus('ch',0.58,0,.7,0,hpf=100)
    C=[('C2 G2','C3 Eb3 G3'),('Ab1 Eb2','C3 Eb3 Ab3'),('F1 C2','C3 F3 Ab3'),('G1 D2','B2 D3 G3'),('C2 G2','C3 Eb3 G3'),('Eb2 Bb1','Bb2 Eb3 G3'),('Ab1 Eb2','C3 Eb3 Ab3'),('G1 D2','B2 F3 G3')]
    M='0,G3,1 1,C4,2 3,D4,.67 3.67,Eb4,.33 4,Eb4,1.67 5.67,D4,.33 6,C4,2 8,F4,1.67 9.67,Eb4,.33 10,D4,.67 10.67,C4,.33 11,Ab3,1 12,G3,3.5 16,C4,1 17,Eb4,1 18,G4,1.67 19.67,F4,.33 20,Eb4,1.67 21.67,D4,.33 22,Bb3,2 24,C4,1 25,Eb4,1 26,Ab4,1.67 27.67,G4,.33 28,F4,1 29,D4,1 30,B3,2'
    def bar(b,i,v,br=1,tr=1,dr=1):
        lo,hi=C[i%8];S.ch('tb',brass,b,lo,3.7,.52*v,att=.18,rel=.6)
        if br: S.ch('br',brass,b,hi,3.6,.34*v,att=.35,rel=.8)
        if tr: # 弦乐一上一下，像主机
            n=Ns(hi)
            for k in range(12): S.hit('st',b+k*t,strings(n[(0,1,2,1)[k%4]]-(12 if k%3==0 else 0),t*q*.8,(.40 if k%3==0 else .26)*v,.03,.10,1.,0,4))
        if dr: S.hit('dr',b,drum(29,.75*v,1.5,.2));S.hit('dr',b+2,drum(31,.5*v,1.2,.2));[S.hit('sn',b+a,brush(.18*v,.05,3600)) for a in (1,1.67,3,3.33,3.67)]
    for b,v in ((.6,.5),(3.1,.34),(4.4,.46),(6.9,.30),(39.5,.3),(63,.42),(65.5,.3),(67.2,.36)): m.put('bl',S.T(b),bell(N('Eb4'),4,v,2.76,2.2,2.6),1,.3)
    for i in range(2): S.ch('tb',brass,i*4,C[0][0],3.8,.30+.1*i,att=1.,rel=1.);S.hit('dr',i*4,drum(29,.5,1.8,.2))
    b=8
    for i in range(8): bar(b+i*4,i,.82+.02*i,i>1,1,1)
    S.mel('ce',cello,b,M,.56,att=.10,rel=.3);S.mel('br',brass,b,M,.40,-12,att=.12,rel=.4);b=40
    for i in range(6): bar(b+i*4,i,1.02,1,1,1);S.ch('ch',choir,b+i*4-.1,[n+12 for n in Ns(C[i%8][1])],4,.44,v='a',att=.7,rel=1.4)
    S.mel('br',brass,b,[x for x in seqp(M) if x[0]<24],.66,0,1.1,att=.08,rel=.4);S.mel('ce',cello,b,[x for x in seqp(M) if x[0]<24],.50,-12,att=.10,rel=.3);b=64
    S.ch('tb',brass,b,'C2 G2 C3',5,.44,att=.3,rel=2.);S.hit('dr',b,drum(24,.9,2.6,.3))
    # 灯号的滴答
    x=S.T(20)
    for c in '.-- --- .-. .-.. -..'+' .-- .. -. -..': 
        if c==' ': x+=.3;continue
        d=.07 if c=='.' else .2;m.put('sg',x,[f32(np.sin(2*np.pi*690*np.arange(int(d*SR))/SR)*cos_env(int(d*SR),.004,.006)*.30)]*2);x+=d+.08
    T=S.T(71);sea(m,'se',T,.040,420,.075);m.sec=T
    return m.master(rt=3.6,damp=.44,size=1.6,revg=.95,dt=q*.67,fade=6,lufs=-16.5,warm=1.4)

# 8 巨象 ———— 每一步都是一面大鼓，铜锣和笛子
def elephant():
    S=P(60,19);m=S.m;q=S.q
    m.bus('dr',0.8,0,.42,0);m.bus('hd',0.78,.1,.26,0);m.bus('gg',.62,0,.55,0);m.bus('mt',0.74,-.28,.50,.14,hpf=200);m.bus('mu',0.64,.28,.50,.14,hpf=200);m.bus('fl',.56,.06,.55,.16,hpf=200);m.bus('ch',0.52,0,.7,0,hpf=70);m.bus('ce',0.52,-.1,.4,0);m.bus('sh',.28,.3,.25,0);m.bus('bs',.5,0,.3,0,lpf=500)
    # 音阶：D Eb G A Bb，再借一个 C
    K1=Ns('D5 A5 Bb5 A5 G5 A5 D5 Eb5');K2=Ns('G4 D5 A4 D5 Bb4 D5 A4 G4')
    def step(b,v): # 四条腿：重、轻、重、轻
        for a,k,g in ((0,24,1.),(1,27,.5),(2,25,.85),(3,27,.5)): S.hit('dr',b+a,drum(k,g*v,1.7,.35))
    def hands(b,v): [S.hit('hd',b+a,hand(k,g*v,.2,sl)) for a,k,g,sl in ((0,43,.6,0),(.75,52,.3,.5),(1.5,50,.42,.3),(2,43,.5,0),(2.5,52,.3,.6),(3,50,.4,.3),(3.25,52,.24,.6),(3.5,50,.36,.4))]
    def gam(b,v,i): 
        for k in range(8): S.hit('mt',b+k*.5,bell(K1[(k+i)%8],.8,.40*v,2.76,1.4,.6));S.hit('mu',b+k*.5+.25,marimba(K2[(k+i*3)%8]+12,.4,.40*v,.1))
    def dr(b,ns,v,vw='o'): S.ch('ch',choir,b-.2,ns,4,v,v=vw,att=1.2,rel=2.);S.hit('bs',b,pad(N(ns.split()[0]),4*q,.5,.6,1.4,240,.2,.6,3))
    S.hit('gg',0,gong(26,.9,7.));step(0,.6);step(4,.75);dr(4,'D2 A2 D3',.40);b=8
    H=['D2 A2 D3','D2 A2 D3','Eb2 Bb2 G3','D2 A2 D3','G2 D3 Bb3','A2 Eb3 G3','D2 A2 D3','D2 A2 D3']
    F1='0,A5,2.5 2.5,Bb5,.25 2.75,A5,.25 3,G5,1 4,A5,1 5,D6,2 7,C6,.5 7.5,Bb5,.5 8,A5,1.5 9.5,G5,.5 10,Eb5,1.5 11.5,D5,.5 12,D5,3.5 16,G5,1 17,A5,.5 17.5,Bb5,.5 18,D6,2 20,Eb6,1.5 21.5,D6,.5 22,C6,1 23,A5,1 24,Bb5,.5 24.5,A5,.5 25,G5,1 26,A5,2 28,D5,3.5'
    for i in range(8): step(b+i*4,.92);dr(b+i*4,H[i],.44);hands(b+i*4,.6 if i>1 else .35);i>3 and gam(b+i*4,.6,i);[S.hit('sh',b+i*4+a,metal(3100,.13,.18,8,10)) for a in (1,3)]
    S.mel('fl',flute,b,F1,.52,-12,vib=26,att=.09);S.hit('gg',b+16,gong(31,.6,5.));b=40
    for i in range(6): step(b+i*4,1.);dr(b+i*4,H[(4,5,6,2,5,0)[i]],.52,'a');hands(b+i*4,.72);gam(b+i*4,.8,i);[S.hit('sh',b+i*4+a,metal(3100,.15,.18,8,10)) for a in (1,2.5,3)]
    S.mel('fl',flute,b,'0,D6,2 2,Bb5,1 3,G5,1 4,A5,2 6,G5,.5 6.5,Eb5,1.5 8,D5,1 9,G5,1 10,A5,2 12,Bb5,1.5 13.5,A5,.5 14,G5,1 15,Eb5,1 16,G5,1 17,A5,1 18,C6,2 20,D6,3.5',.56,0,vib=24,att=.08);S.mel('ce',cello,b,'0,G3,4 4,A3,4 8,D3,4 12,Eb3,4 16,A3,3 19,G3,1 20,D3,4',.46,att=.3,rel=.6);S.hit('gg',b,gong(28,.8,6.));b=64
    step(b,.8);step(b+4,.55);dr(b,'D2 A2 D3',.36);S.hit('gg',b+4,gong(26,.7,7.));S.mel('fl',flute,b,'0,A5,3 4,D5,3.5',.34,-12,vib=26);gam(b,.35,0);m.sec=S.T(b+10)
    return m.master(rt=3.8,damp=.38,size=1.6,revg=1.,dt=q*.75,fade=5,lufs=-16.5,warm=1.2,air=.8)

# 9 亚历山大 ———— 10/8（3+3+2+2），里拉琴和双管，手鼓
def alex():
    S=P(112,26,5);m=S.m;q=S.q # 一拍是两个八分音
    m.bus('ly',0.9,-.18,.30,.10,hpf=110);m.bus('l2',0.85,.26,.34,.12,hpf=150);m.bus('au',0.47,.10,.40,.10,hpf=200);m.bus('a2',.34,.18,.42,.08,hpf=150);m.bus('fd',.72,0,.28,0);m.bus('rq',0.62,-.3,.3,.06);m.bus('ce',.50,0,.42,0);m.bus('ch',0.48,0,.65,0,hpf=100);m.bus('se',1,0,.1,0);m.bus('fk',0.32,.3,.4,.2)
    # 多利亚的 E：E F# G A B C# D；中段借 F 还原
    C=['E2 B2 E3 G3 B3 E4','D2 A2 D3 F#3 A3 D4','A1 E2 A2 C#3 E3 A3','E2 B2 E3 G3 B3 E4'];C2=['C2 G2 C3 E3 G3 C4','D2 A2 D3 G3 A3 D4','F2 C3 F3 A3 C4 F4','E2 B2 E3 G3 B3 E4']
    P1=(0,3,4,2,4,5,1,4,3,4)
    def harp(b,c,v,bus='ly',up=0): n=Ns(c);[S.hit(bus,b+k*.5,guitar(n[P1[k]]+up,1.4,(.62 if k in (0,3,6,8) else .38)*v,2.4)) for k in range(10)]
    def frame(b,v,fill=0):
        for a,k,g,sl in ((0,41,.8,0),(1,55,.3,.7),(1.5,43,.6,0),(2.5,55,.32,.7),(3,43,.62,.1),(3.5,55,.26,.8),(4,45,.5,.2),(4.5,55,.30,.8)): S.hit('fd',b+a,hand(k,g*v,.30 if k<46 else .10,sl))
        [S.hit('rq',b+a,metal(2900,.14*v,.12,11,10)) for a in (0,1.5,3,4)];fill and [S.hit('fd',b+4+a*.25,hand(55,.22*v+.03*a,.08,.8)) for a in range(4)]
    MA='0,B4,1.5 1.5,A4,.5 2,G4,.5 2.5,A4,.5 3,B4,2 5,A4,1 6,F#4,.5 6.5,G4,.5 7,A4,1 8,F#4,2 10,E4,1.5 11.5,G4,.5 12,A4,.5 12.5,C#5,.5 13,B4,1 14,A4,1 15,B4,1 16,G4,.5 16.5,F#4,.5 17,E4,3'
    MB='0,E5,1.5 1.5,D5,.5 2,C5,.5 2.5,D5,.5 3,E5,1 4,G5,1 5,F#5,1.5 6.5,E5,.5 7,D5,1 8,A4,2 10,C5,1.5 11.5,D5,.5 12,F5,1 13,E5,1 14,C5,1 15,B4,1 16,C5,.5 16.5,A4,.5 17,B4,3'
    for i in range(3): harp(i*5,C[(0,1,0)[i]],.7+.08*i);i and frame(i*5,.45)
    b=15
    for i in range(4): harp(b+i*5,C[i],.9);frame(b+i*5,.8,i==3)
    S.mel('au',clar,b,MA,.50,0,leg=.97,vib=11,breath=.035);b=35
    for i in range(4): harp(b+i*5,C2[i],.95);harp(b+i*5+.25,C2[i],.42,'l2',12);frame(b+i*5,.92,i==3);S.ch('ch',choir,b+i*5-.1,[x+12 for x in Ns(C2[i])[1:3]],5,.40,v='o',att=.9,rel=1.6)
    S.mel('au',clar,b,MB,.54,0,leg=.97,vib=11,breath=.035);S.mel('a2',clar,b,[(a,n-(5 if n%12 in (4,11,9) else 4 if n%12==6 else 3),d) for a,n,d in seqp(MB)],.38,0,leg=.97);b=55
    for i in range(4): harp(b+i*5,C[i],1.);harp(b+i*5+.25,C[i],.45,'l2',12);frame(b+i*5,1.,i==3);S.ch('ch',choir,b+i*5-.1,[x+12 for x in Ns(C[i])[1:3]],5,.42,v='a',att=.8,rel=1.6)
    S.mel('au',clar,b,MA,.56,0,leg=.97,vib=11);S.mel('a2',clar,b,MA,.36,-12,leg=.97);S.mel('ce',cello,b,'0,E3,5 5,D3,5 10,A2,5 15,E3,5',.44,att=.3,rel=.5);b=75
    for i in range(4): harp(b+i*5,C2[i],1.);frame(b+i*5,1.,i==3);harp(b+i*5+.25,C2[i],.42,'l2',12)
    S.mel('au',clar,b,MB,.56,0,leg=.97,vib=11);S.mel('ce',cello,b,'0,C3,5 5,D3,5 10,F3,5 15,E3,5',.48,att=.3,rel=.5);S.mel('fk',celesta,b,[(a,n+12,d) for a,n,d in seqp(MB) if d>=1],.26);b=95
    for i in range(4): v=.9-.17*i;harp(b+i*5,C[(0,1,2,0)[i]],v);i<3 and frame(b+i*5,v*.8)
    S.mel('au',clar,b,'0,B4,2.5 5,A4,2.5 10,G4,1.5 11.5,F#4,1.5 13,E4,5',.40,leg=.98,vib=11);T=S.T(116);sea(m,'se',T,.022,520,.08);m.sec=T
    return m.master(rt=2.8,damp=.40,size=1.35,revg=.95,dt=q*1.5,fade=6,lufs=-17,warm=1.2,air=1.)

# 10 教堂 ———— 单旋律圣咏，四五度平行，然后管风琴；全是新写的
def nave():
    S=P(60,20);m=S.m;q=S.q
    m.bus('ch',.62,-.10,.85,0,hpf=80);m.bus('c2',.50,.16,.88,0,hpf=80);m.bus('c3',.40,0,.9,0,hpf=140);m.bus('or',.54,0,.60,0,hpf=30);m.bus('op',.58,0,.5,0,lpf=300);m.bus('bl',.50,.25,.9,.1);m.bus('gl',.22,-.2,.9,.1)
    # D 多利亚，自由节奏：每个音按气口走
    G='0,D3,1 1,F3,.7 1.7,G3,.7 2.4,A3,1.6 4.2,G3,.6 4.8,A3,.6 5.4,C4,1 6.4,A3,1.6 8.4,A3,.7 9.1,G3,.6 9.7,F3,.7 10.4,G3,.6 11,E3,.7 11.7,D3,2.2'
    G2='0,A3,.8 .8,C4,.7 1.5,D4,1.5 3.2,C4,.6 3.8,B3,.6 4.4,A3,1.2 5.8,G3,.6 6.4,A3,.7 7.1,F3,.7 7.8,E3,.6 8.4,F3,.7 9.1,G3,.7 9.8,E3,.7 10.5,D3,2.6'
    cv=lambda bus,b,sq,v,up,vw='o',a=.16: S.mel(bus,choir,b,sq,v,up,1.,1.06,h=.012,v=vw,att=a,rel=.7)
    for k,(b,n,v) in enumerate(((0,'D4',.50),(1.6,'A3',.40),(3.2,'D4',.42),(4.8,'A3',.34))): S.hit('bl',b,bell(N(n)-12,5,v,2.41,3.,3.4))
    b=6;cv('ch',b,G,.54,0);b=20;cv('ch',b,G2,.54,0);cv('c2',b,G2,.44,-5);b=33.6
    # 管风琴铺开
    H=[('D2','D3 A3 D4 F4'),('C2','C3 G3 C4 E4'),('Bb1','D3 F3 Bb3 D4'),('A1','C#3 E3 A3 E4'),('D2','D3 A3 D4 F4'),('F2','C3 F3 A3 C4'),('G1','D3 G3 B3 D4'),('A1','E3 A3 C#4 E4'),('Bb1','D3 F3 Bb3 F4'),('C2','C3 E3 G3 E4'),('D1','D3 F#3 A3 D4 F#4')]
    for i,(p,c) in enumerate(H):
        L=3.5 if i<10 else 8;v=.46+.03*min(i,8);S.hit('op',b,organ(N(p),L*q*1.02,.62+.02*i,(1,.7,.2,.1,0,0),.12,.5));S.ch('or',organ,b,c,L*1.02,v*.62,att=.09,rel=.4)
        if i in (2,3,6,7,8,9): S.ch('or',organ,b,[n+12 for n in Ns(c)[1:]],L*1.02,.17,att=.12,rel=.4)
        S.ch('c3',choir,b-.1,[n+12 for n in Ns(c)[1:4] if i!=8 or n%12!=10],L,.34+.02*i,v='a' if i>3 else 'o',att=.7,rel=1.6);b+=L
    b=33.6;cv('ch',b,'0,F4,3 3.5,E4,1.7 5.3,G4,1.6 7,F4,1.7 8.8,D4,1.6 10.5,E4,3.2 14,D4,1.7 15.8,F4,1.6 17.5,A4,1.7 19.3,G4,1.6 21,G4,1.7 22.8,B4,1.6 24.5,A4,3.2 28,Bb4,1.7 29.8,A4,1.6 31.5,G4,1.7 33.3,E4,1.6 35,F#4,7',.50,0,'a',.12)
    for k in range(5): S.hit('bl',b+35+k*1.5,bell(N(('D5','A4','F#4','A4','D4')[k])-12,5,.40-.05*k,2.41,2.6,3.4))
    m.sec=S.T(80);return m.master(rt=7.0,damp=.30,size=2.0,pre=.045,revg=1.25,dt=q*.75,fade=5,lufs=-18,warm=1.,air=.5)

# 11 丰收祭 ———— 先一支慢笛子，然后全村的鼓
def harvest():
    S=P(112,64,2);m=S.m;q=S.q;t=1/3 # 一拍三连
    m.bus('dr',0.66,0,.26,0);m.bus('hd',.62,.12,.2,0);m.bus('gt',0.95,-.2,.2,.05,hpf=100);m.bus('zi',1.1,.24,.28,.10,hpf=180);m.bus('fl',.56,.05,.38,.12,hpf=220);m.bus('f2',.34,-.25,.4,.1,hpf=220);m.bus('bs',0.62,0,.08,0,lpf=1300);m.bus('cl',.40,.1,.3,0);m.bus('sh',0.38,.3,.15,0);m.bus('ac',0.5,-.1,.3,0,hpf=150);m.bus('fi',1,0,.1,0);m.bus('st',.32,0,.5,0,hpf=170)
    C={'G':('G2','D3','G3 B3 D4'),'Em':('E2','B2','G3 B3 E4'),'C':('C3','G2','G3 C4 E4'),'D':('D3','A2','F#3 A3 D4'),'Am':('A2','E2','A3 C4 E4'),'Bm':('B2','F#2','F#3 B3 D4')}
    A='G G Em Em C C D D G G Em Em Am D G G'.split();B='C C G G Am Am Em Em C C Bm Em Am D G G'.split()
    MA='0,D5,.67 .67,E5,.33 1,G5,1 2,A5,.67 2.67,G5,.33 3,E5,1 4,G5,.67 4.67,E5,.33 5,D5,.67 5.67,B4,.33 6,D5,1.9 8,E5,.67 8.67,G5,.33 9,A5,.67 9.67,B5,.33 10,A5,1 11,G5,.67 11.67,E5,.33 12,G5,.67 12.67,A5,.33 13,B5,1 14,A5,1.9 16,B5,.67 16.67,A5,.33 17,G5,1 18,E5,.67 18.67,G5,.33 19,D5,1 20,E5,.67 20.67,D5,.33 21,B4,.67 21.67,D5,.33 22,E5,1.9 24,A5,.67 24.67,G5,.33 25,E5,.67 25.67,G5,.33 26,D5,1 27,A4,.67 27.67,B4,.33 28,G4,3'
    MB='0,E5,1 1,G5,.67 1.67,E5,.33 2,C6,1 3,A5,1 4,B5,.67 4.67,G5,.33 5,D5,1 6,G5,1.9 8,A5,1 9,C6,.67 9.67,A5,.33 10,E5,1 11,A5,1 12,G5,.67 12.67,E5,.33 13,B4,1 14,E5,1.9 16,G5,1 17,E5,.67 17.67,G5,.33 18,A5,1 19,C6,1 20,B5,1 21,F#5,1 22,G5,.67 22.67,E5,.33 23,B4,1 24,A4,.67 24.67,C5,.33 25,E5,1 26,D5,.67 26.67,F#5,.33 27,A5,1 28,G5,3'
    def bar(b,c,v,dr=1,gt=1,zi=0,cl=0,ac=0):
        r,f,vo=C[c];n=Ns(vo)
        S.mel('bs',upright,b,[(0,N(r),.8),(1,N(f),.8)],.58*v)
        if gt: [S.ch('gt',guitar,b+a,vo,.5,g*v,.008) for a,g in ((.67,.34),(1,.44),(1.67,.34))];S.hit('gt',b,guitar(n[0],.8,.5*v))
        if zi: [S.hit('zi',b+k*t,zither(n[(0,1,2,1,2,1)[k]]+12,.5,(.40 if k%3==0 else .26)*v)) for k in range(6)]
        if dr: [S.hit('dr',b+a,hand(k,g*v,.3,sl)) for a,k,g,sl in ((0,40,.9,0),(.67,52,.34,.5),(1,45,.6,.1),(1.33,52,.24,.6),(1.67,50,.42,.3))];S.hit('dr',b,drum(33,.42*v,.6,.2));[S.hit('sh',b+k*t,shaker(.18 if k%3==0 else .10,.03)) for k in range(6)]
        if cl: S.hit('cl',b+1,clap(.34*v))
        if ac: S.ch('ac',accordion,b,vo,1.9,.24*v)
    # 慢的引子：一个人吹
    S.mel('fl',flute,0,'0,D5,3 3,E5,.5 3.5,G5,2.5 6,A5,2 8,B5,1 9,A5,1 10,G5,1 11,E5,1 12,D5,4 17,G5,1 18,E5,1 19,D5,.5 19.5,B4,.5 20,A4,2 22,B4,1 23,G4,4',.46,att=.10,vib=22);S.ch('st',strings,0,'G2 D3 G3',13,.30,att=3.,rel=2.);S.ch('st',strings,13,'C3 G3 E4',7,.30,att=2.,rel=2.);S.ch('st',strings,20,'D3 A3 F#4',3,.32,att=1.5,rel=1.);S.ch('st',strings,23,'G2 D3 B3',4.5,.32,att=.8,rel=1.5)
    for k in range(10): S.hit('dr',24+k*.4*(1-k*.025),hand(43,.22+.05*k,.25,.05))
    b=28
    for i,c in enumerate(A): bar(b+i*2,c,.9,1,1,0,i>7)
    S.mel('zi',zither,b,MA,.60);b+=32
    for i,c in enumerate(B): bar(b+i*2,c,1.,1,1,0,1,1)
    S.mel('fl',flute,b,MB,.54,att=.04,vib=20);S.mel('zi',zither,b,MB,.44,-12);b+=32
    for i,c in enumerate(A): bar(b+i*2,c,1.05,1,1,1,1,1)
    S.mel('fl',flute,b,MA,.56,att=.04,vib=20);S.mel('f2',flute,b,[(a,n-(5 if n%12 in (4,7,9,11) else 3),d) for a,n,d in seqp(MA)],.36);S.mel('zi',zither,b,MA,.46,-12);b+=32
    for a in (0,1,1.67,2): S.hit('dr',b+a,hand(40,.9,.4,0));S.hit('dr',b+a,drum(31,.6,.9,.2))
    S.ch('zi',zither,b+2,'G3 D4 G4 B4 D5 G5',3,.44,.03);S.mel('fl',flute,b+2,'0,G5,4',.42);S.hit('cl',b+2,clap(.4));T=S.T(b+8)
    n=int(T*SR);x=Z(n)
    for i in rg.integers(int(12*SR),n-900,int(T*5)): k=int(rg.integers(60,600));x[i:i+k]+=f32(rg.normal(0,1,k)*np.exp(-np.arange(k)/(k*.16))*rg.random()**4*.16)
    m.put('fi',0,[bp(x,1500,.6),bp(np.roll(x,700),1700,.6)]);m.put('fi',0,noise(T,.012,240,.7,4,4,.6,.1));m.sec=T
    return m.master(rt=1.9,damp=.46,size=1.1,revg=.85,dt=q*.67,dfb=.28,fade=4,lufs=-16.5,warm=1.2,air=1.2)

# 12 霓虹游行 ———— 老合成器，雨，门限鼓
def neon():
    S=P(92,26);m=S.m;q=S.q
    m.bus('ar',0.7,-.2,.22,.24,hpf=150,cho=.3);m.bus('a2',0.66,.3,.3,.28,hpf=300);m.bus('bs',0.62,0,.03,0,lpf=2200);m.bus('kk',0.72,0,.03,0);m.bus('sn',0.72,0,.55,.05);m.bus('ht',0.46,.2,.08,0);m.bus('pd',.42,0,.42,0,hpf=170,cho=.5);m.bus('ld',0.86,.06,.36,.26,hpf=180);m.bus('fm',0.62,.24,.46,.30,hpf=240);m.bus('rn',1,0,0,0);m.bus('tm',.5,0,.4,0)
    C=[('A1','E3 A3 C4 G4'),('F1','C3 F3 A3 E4'),('C2','E3 G3 C4 D4'),('G1','D3 G3 B3 D4'),('A1','E3 A3 C4 G4'),('F1','C3 F3 A3 E4'),('D2','D3 F3 A3 E4'),('E1','D3 E3 G#3 B3')]
    K=[]
    def bar(b,i,v,ar=1,bs=1,dr=0,pd=1,a2=0):
        r,vo=C[i%8];n=Ns(vo)
        if ar: [S.hit('ar',b+k*.25,arp(n[(0,2,1,3,2,0,3,1)[k%8]]+(12 if k%8 in (3,6) else 0),.12,(.56 if k%4==0 else .38)*v,1000+500*np.sin(2*np.pi*(b+k*.25)/32),.5,.13)) for k in range(16)]
        if a2: [S.hit('a2',b+k*.5+.125,arp(n[(3,1,2,0)[k%4]]+24,.08,.30*v,1900,.3,.08)) for k in range(8)]
        if bs: [S.hit('bs',b+a,bass(N(r)+(12 if N(r)<28 else 0)+u,d*q,.62*v,620,.45,.22)) for a,d,u in ((0,.4,0),(.75,.2,0),(1.5,.4,0),(2,.2,12),(2.5,.4,0),(3.25,.2,0),(3.5,.4,7 if i%2 else 12))]
        if pd: S.ch('pd',pad,b-.05,vo,4,.36*v,att=.5,rel=.9,fc=1100,mv=.4,res=.7)
        if dr:
            for a in (0,1.75,2.5) if i%2 else (0,2,2.75): S.hit('kk',b+a,kick(.80*v,150,46,.24));K.append(S.T(b+a))
            for a in (1,3): # 门限混响的军鼓
                n2=int(.24*SR);t=np.arange(n2)/SR;x=bp(rg.normal(0,1,n2),1700,.5)*np.where(t<.20,.55,.55*np.exp(-(t-.20)/.008))+np.sin(2*np.pi*190*t)*np.exp(-t/.06)*.6;S.hit('sn',b+a,[f32(x*.50*v),f32(np.roll(x,60)*.50*v)])
            [S.hit('ht',b+k*.5,hat(.26 if k%2 else .16,.03,8200)) for k in range(8)];i%4==3 and [S.hit('tm',b+3+k*.25,drum(50-3*k,.5*v,.5,.3)) for k in range(4)]
    M='0,E5,1.5 1.5,G5,.5 2,A5,1.5 3.5,G5,.5 4,E5,1 5,C5,1 6,D5,1.5 7.5,E5,.5 8,G5,2 10,E5,1 11,D5,1 12,B4,3 16,E5,1.5 17.5,G5,.5 18,C6,1.5 19.5,B5,.5 20,A5,2 22,G5,.5 22.5,A5,.5 23,E5,1 24,F5,1.5 25.5,E5,.5 26,D5,1 27,F5,1 28,E5,1.5 29.5,D5,.5 30,B4,2'
    for i in range(2): bar(i*4,i,.6+.12*i,1,0,0,1)
    for i in range(2,4): bar(i*4,i,.8,1,1,0,1)
    S.mel('fm',bell,0,'2,E6,1 6,C6,1 10,D6,1 14,B5,1',.30,ratio=3.5,idx=2.2,dec=1.2);b=16
    for i in range(8): bar(b+i*4,i,.95,1,1,1,1,i>3)
    S.mel('ld',lead,b,M,.46,fc=1700);b=48
    for i in range(8): bar(b+i*4,i,1.,1,1,1,1,1)
    S.mel('ld',lead,b,M,.48,fc=2100);S.mel('ld',lead,b,[(a,n-(4 if n%12 in (4,9,11) else 3),d) for a,n,d in seqp(M)],.28,fc=1300);S.mel('fm',bell,b,[(a,n+12,d) for a,n,d in seqp(M) if a%4==0],.30,ratio=3.5,idx=2.,dec=1.);b=80
    for i in range(4): v=.95-.16*i;bar(b+i*4,(0,1,0,1)[i],v,1,i<3,i<2,1,i<2)
    S.mel('fm',bell,b,'0,E6,1 4,C6,1 8,A5,1 12,E6,2',.28,ratio=3.5,idx=2.,dec=1.6);S.ch('pd',pad,96,'A2 E3 A3 C4 G4',5,.34,att=.8,rel=3.,fc=900)
    duck(m,'pd',K,.45,.20);T=S.T(101);m.put('rn',0,noise(T,.020,4200,.35,2,6,.4,.07));m.put('rn',0,noise(T,.010,900,.6,2,6,.7,.05));m.sec=T
    return m.master(rt=2.2,damp=.40,size=1.3,revg=.85,dt=q*.75,dfb=.42,dlp=3600,fade=5,lufs=-16,wow=.10,warm=1.1,air=1.2)

# 13 雪城的鲸 ———— 很低的歌，雪往上飘
def whales():
    S=P(56,17);m=S.m;q=S.q
    m.bus('wh',.72,-.1,.75,.12,hpf=30);m.bus('w2',.46,.3,.85,.2,hpf=60);m.bus('pd',.46,0,.6,0,hpf=70,cho=.4);m.bus('st',.44,0,.7,0,hpf=120);m.bus('ce',.40,-.25,.5,.28,hpf=260);m.bus('vb',0.52,.25,.5,.24,hpf=200);m.bus('bs',.46,0,.3,0,lpf=300);m.bus('pn',0.88,0,.5,.1,hpf=80);m.bus('nz',1,0,.1,0)
    C=['Db3 Ab3 C4 F4','Gb2 Db3 Bb3 F4','Bb2 F3 Db4 Ab4','Ab2 Eb3 C4 Gb4','Db3 Ab3 C4 F4','Eb3 Bb3 Db4 Gb4','Gb2 Db3 Bb3 F4','Ab2 Eb3 Bb3 C4']
    up=lambda b,ns,v,d=.5: [S.hit('ce',b+k*d,celesta(n,.6,v*(1-.06*k))) for k,n in enumerate(ns)]
    for i in range(16):
        c=C[i%8];v=.30+.015*min(i,8);S.ch('pd',pad,i*4-.2,c,4,v,att=1.8,rel=2.6,fc=620,res=.6);S.hit('bs',i*4,pad(N(c.split()[0])-12,4*q,.46,1.2,2.,210,.2,.5,3))
        if i>3: S.ch('st',strings,i*4-.3,[n+12 for n in Ns(c)[1:]],4,.22+.03*min(i-3,6),att=1.6,rel=2.2,vib=.6)
        if i>1: n=Ns(c);up(i*4+.5,[n[1]+12,n[2]+12,n[3]+12,n[1]+24,n[2]+24,n[3]+24],.22+.012*min(i,9))
    for b,ms,d,v,bus in ((2,(37,44,43,37,32),5.2,.62,'wh'),(10,(41,49,48,44),4.2,.46,'w2'),(16,(30,37,42,41,37),5.6,.66,'wh'),(23,(46,53,51,49,44),4.4,.44,'w2'),(29,(37,49,48,44,37),6.,.70,'wh'),(38,(44,51,56,53,49),4.8,.48,'w2'),(43,(42,41,37,30),5.4,.70,'wh'),(51,(49,56,54,49,44),5.,.46,'w2'),(56,(37,44,42,37,25),6.6,.66,'wh')): m.put(bus,S.T(b),whale(ms,d,v))
    S.mel('pn',piano,16,'0,F5,2 2,Eb5,1 3,Db5,1 4,Bb4,3 7,Ab4,1 8,Db5,2 10,F5,2 12,Eb5,4 16,Ab4,1 17,C5,1 18,F5,2 20,Ab5,2 22,F5,1 23,Eb5,1 24,Db5,2 26,Bb4,2 28,C5,3.5',.36);S.mel('vb',vibes,48,'0,F5,2 2,C6,2 4,Bb5,4 8,Ab5,2 10,F5,2 12,Eb5,4',.34)
    T=S.T(66);m.put('nz',0,noise(T,.018,520,.7,3,7,.8,.05));m.put('nz',0,noise(T,.006,4600,.5,3,7,.7,.06));m.sec=T
    return m.master(rt=5.2,damp=.34,size=1.9,revg=1.1,dt=q*.75,dfb=.42,fade=7,lufs=-17.5,warm=1.2)

# 14 天体仪 ———— 三、四、五、七：四套齿轮同时开始，四百二十格以后才又碰到一起
def orrery():
    S=P(100,28);m=S.m;q=S.q;N_=420
    m.bus('g3',0.8,-.05,.26,.08,hpf=60);m.bus('g4',.46,-.32,.34,.12,hpf=200);m.bus('g5',.44,.32,.34,.14,hpf=200);m.bus('g7',.40,.12,.46,.20,hpf=260);m.bus('tk',0.58,0,.30,.06);m.bus('bs',.62,0,.2,0,lpf=600);m.bus('st',.40,0,.6,0,hpf=120);m.bus('ce',.46,-.1,.42,0);m.bus('bl',.44,0,.6,.12);m.bus('nz',.8,0,.2,0)
    H=[('D2','D3 A3 D4 F#4 A4 E5'),('B1','B2 F#3 B3 D4 A4 C#5'),('G1','G2 D3 B3 D4 F#4 A4'),('E2','E3 B3 D4 G4 A4 D5'),('A1','A2 E3 B3 C#4 E4 A4'),('F#1','F#2 C#3 A3 C#4 E4 B4'),('G1','G2 D3 A3 B3 F#4 B4')] # 七个和弦，每个六十格
    for k in range(N_+1):
        b=k*.25;i=min(6,k//60);r,vo=H[i];n=Ns(vo);w=min(1.,.55+k/260)
        if k==N_: break
        if k%3==0: S.hit('g3',b,pizz(n[(0,1,2,1)[(k//3)%4]],.3,(.58 if (k//3)%4==0 else .40)*w))
        if k>=60 and k%4==0: S.hit('g4',b,marimba(n[(2,3,4,3,5)[(k//4)%5]],.4,.42*w,.4))
        if k>=120 and k%5==0: S.hit('g5',b,kalimba(n[(3,5,4,2)[(k//5)%4]]+12,.5,.42*w))
        if k>=180 and k%7==0: S.hit('g7',b,celesta(n[(5,3,4)[(k//7)%3]]+12,.6,.44*w))
        # 擒纵：每格一声，碰到 3、4、5、7 就重一点
        S.hit('tk',b,tick(.07+.05*(k%3==0)+.04*(k%4==0)+.03*(k%5==0)+.05*(k%7==0),1500 if k%2 else 2300))
        if k%60==0: S.hit('bs',b,upright(N(r)+(12 if N(r)<30 else 0),2.4,.6));S.hit('bl',b,bell(n[2]+12,3,.26+.02*i,2.0,1.6,2.4))
        if k%60==30: S.hit('bs',b,upright(N(r)+(12 if N(r)<30 else 0)+7,2.,.42))
    for i in range(2,7): S.ch('st',strings,i*15-.3,[x+0 for x in Ns(H[i][1])[1:4]],15,.26+.05*(i-2),att=2.,rel=2.)
    S.mel('ce',cello,45,'0,B3,5 5,A3,2.5 7.5,G3,2.5 10,E3,5 15,E3,3.75 18.75,G3,3.75 22.5,C#4,7.5 30,A3,5 35,C#4,5 40,E4,5 45,D4,5 50,B3,5 55,A3,5',.50,0,.9,att=.35,rel=.8)
    b=105 # 全都碰上了
    S.ch('bl',bell,b,'D4 A4 D5 F#5 A5',6,.32,dec=3.4,ratio=2.0,idx=1.8);S.ch('g3',pizz,b,'D2 D3 A3',1,.6);S.ch('g4',marimba,b,'D4 F#4 A4',1,.5);S.ch('g7',celesta,b,'D6 F#6 A6',1,.44);S.ch('st',strings,b-.1,'D3 A3 D4 F#4 A4',4,.42,att=.3,rel=3.);S.hit('bs',b,upright(N('D2'),2.4,.7));S.mel('ce',cello,b,'0,D3,4',.46,rel=2.)
    T=S.T(112);m.put('nz',0,noise(T,.010,300,.7,3,5,.6,.05));m.sec=T
    return m.master(rt=2.8,damp=.42,size=1.35,revg=.95,dt=q*.75,dfb=.32,fade=5,lufs=-17,warm=1.1,air=1.)

# 15 一万盏河灯 ———— 筝和箫，水在底下
def lanterns():
    S=P(60,18);m=S.m;q=S.q
    m.bus('zi',.72,-.16,.38,.10,hpf=130);m.bus('z2',.40,.26,.46,.16,hpf=180);m.bus('xi',.56,.10,.55,.12,hpf=170);m.bus('st',.36,0,.65,0,hpf=120);m.bus('ce',.42,-.05,.45,0);m.bus('bl',.28,.3,.7,.2);m.bus('se',1,0,.15,0);m.bus('gg',.40,0,.7,0)
    # D 宫：D E F# A B
    C=['D3 A3 D4 F#4 A4','B2 F#3 B3 D4 F#4','G2 D3 A3 B3 D4','A2 E3 A3 B3 E4','D3 A3 D4 E4 A4','F#2 D3 A3 D4 F#4','G2 D3 B3 D4 F#4','A2 E3 A3 D4 E4']
    def rip(b,c,v): n=Ns(c);[S.hit('zi',b+a,zither(n[i],2.,g*v)) for a,i,g in ((0,0,.60),(.5,1,.38),(1,2,.42),(1.5,3,.36),(2,4,.46),(2.5,3,.32),(3,2,.36),(3.5,3,.30))]
    gl=lambda b,ns,v,d=.055: [m.put('z2',S.T(b)+k*d,zither(n,1.6,v*(.7+.3*k/len(Ns(ns))))) for k,n in enumerate(Ns(ns))] # 刮奏
    gl(0,'A3 B3 D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6',.34);S.hit('gg',.8,gong(38,.36,5.))
    for i in range(16): v=.72+.03*min(i,8) if i<14 else .7-.12*(i-13);rip(2+i*4,C[i%8],v);i>2 and S.ch('st',strings,2+i*4-.3,Ns(C[i%8])[1:4],4,.24+.02*min(i-2,6),att=1.3,rel=2.)
    # 句子尾巴上按一下弦
    for b,n,d,bn,v in ((4,'F#5',1.5,2,.56),(5.5,'A5',1,0,.50),(6.5,'B5',.5,0,.46),(7,'A5',2.5,0,.50),(12,'E5',1.5,0,.50),(13.5,'F#5',.5,0,.46),(14,'D5',2.5,2,.54)): S.hit('zi',b,zither(N(n),d*1.6,v,bn))
    X='0,A4,2 2,B4,1 3,D5,1 4,F#5,2.5 6.5,E5,.5 7,D5,1 8,B4,2 10,D5,1 11,E5,1 12,A4,3.6 16,D5,1.5 17.5,E5,.5 18,F#5,1 19,A5,1 20,E5,2 22,C#5,1 23,A4,1 24,B4,1.5 25.5,D5,.5 26,E5,1 27,F#5,1 28,D5,3.6'
    S.mel('xi',flute,18,X,.50,-12,vib=20,att=.12,rel=.3);S.mel('ce',cello,18,'0,D3,4 4,F#3,4 8,G3,4 12,E3,4 16,A3,4 20,A3,4 24,B3,4 28,A3,4',.36,att=.4,rel=.8)
    for b,n,d,bn,v in ((50,'A5',1,0,.50),(51,'B5',1,0,.48),(52,'D6',2,0,.52),(54,'B5',1,0,.46),(55,'A5',1,0,.46),(56,'F#5',2,2,.54),(58,'E5',1.5,0,.48),(59.5,'D5',.5,0,.44),(60,'B4',1,0,.46),(61,'D5',3,0,.48)): S.hit('zi',b,zither(N(n),d*1.6,v,bn))
    S.mel('xi',flute,50,'2,A4,2 6,F#4,2 10,E4,2 12,D4,5',.36,vib=18,att=.2,rel=.6);gl(47.6,'D4 E4 F#4 A4 B4 D5 E5 F#5 A5',.32);gl(65,'D6 B5 A5 F#5 E5 D5 B4 A4 F#4 E4 D4',.28,.075)
    for b,n in ((10,'A6'),(26,'D7'),(42,'F#6'),(58,'A6')): S.hit('bl',b,bell(N(n),2,.22,2.76,1.2,1.8))
    T=S.T(71);sea(m,'se',T,.030,900,.13);m.sec=T
    return m.master(rt=3.6,damp=.38,size=1.5,revg=1.,dt=q*.75,fade=6,lufs=-17.5,warm=1.1,air=1.)

# 16 海上夜车 ———— 接缝一声一声，电钢琴，窗外什么也没有
def train():
    S=P(88,26,swing=.58);m=S.m;q=S.q
    m.bus('rh',0.62,-.10,.26,.08,hpf=110,cho=.3);m.bus('bs',.86,0,.05,0,lpf=1700);m.bus('br',0.68,.12,.18,0);m.bus('rl',.62,0,.16,0,lpf=1500);m.bus('vb',0.66,.26,.42,.2,hpf=180);m.bus('ld',0.82,.05,.46,.22,hpf=180);m.bus('pd',.32,0,.5,0,hpf=170,cho=.4);m.bus('st',.32,0,.6,0,hpf=190);m.bus('hn',.36,-.2,.8,.2,hpf=120);m.bus('nz',1,0,0,0)
    C=[('Eb2','G3 Bb3 D4 F4'),('C2','Eb3 G3 Bb3 D4'),('Ab1','G3 C4 Eb4 Bb4'),('Bb1','F3 Ab3 C4 Eb4'),('G1','F3 Bb3 D4 F4'),('C2','Eb3 G3 Bb3 D4'),('F2','Ab3 C4 Eb4 G4'),('Bb1','Ab3 C4 D4 G4')]
    M='0,Bb4,1.5 1.5,D5,.5 2,F5,2 4,G5,1.5 5.5,F5,.5 6,D5,2 8,C5,1.5 9.5,Eb5,.5 10,G5,1.5 11.5,F5,.5 12,Eb5,1 13,C5,1 14,Bb4,2 16,D5,1.5 17.5,F5,.5 18,Bb5,1.5 19.5,A5,.5 20,G5,2 22,D5,1 23,Eb5,1 24,C5,1.5 25.5,Eb5,.5 26,Ab5,1 27,G5,1 28,F5,3.4'
    def rail(b,v): # 哐当——哐当——：前后两组轮子
        for a in (0,2):
            for d,g in ((0,1.),(.17,.72),(.62,.55),(.79,.42)): m.put('rl',S.T(b+a)+d*q*.9,hand(33+int(d*4),.66*g*v,.09,.25))
    def bar(b,i,v,bs=1,br=1,pd=0,st=0):
        r,vo=C[i%8];rr=N(r)+(12 if N(r)<31 else 0)
        for a,d,g in ((0,1.4,.42),(1.5,.45,.28),(2.5,1.3,.34)): S.ch('rh',rhodes,b+a,vo,d,g*v,.006)
        if bs: S.mel('bs',upright,b,[(0,rr,1.4),(1.5,rr+7 if rr<40 else rr-5,.5),(2,rr,.9),(3,rr+(12 if rr<34 else -5),.9)],.58*v)
        if br: [S.hit('br',b+a,brush(g*v,.06,4000)) for a,g in ((0,.14),(.5,.08),(1,.30),(1.5,.09),(2,.14),(2.5,.10),(3,.30),(3.5,.12))]
        if pd: S.ch('pd',pad,b-.2,Ns(vo)[:3],4,.30*v,att=1.,rel=1.4,fc=750)
        if st: S.ch('st',strings,b-.2,[n+12 for n in Ns(vo)[1:]],4,.30*v*st,att=.9,rel=1.3)
    for i in range(25): rail(i*4,.7 if i<24 else .4)
    m.put('hn',S.T(1.5),[x*.7 for x in brass(N('Eb4'),1.5,.34,.25,.8)]);m.put('hn',S.T(1.5),[x*.6 for x in brass(N('G4'),1.5,.30,.25,.8)]);m.put('hn',S.T(1.5),[x*.5 for x in brass(N('Bb4'),1.5,.28,.25,.8)])
    for i in range(2): bar(8+i*4,i*2,.7,i>0,1,1)
    b=16
    for i in range(8): bar(b+i*4,i,.9,1,1,1,0)
    S.mel('vb',vibes,b,M,.46);b=48
    for i in range(8): bar(b+i*4,i,1.,1,1,1,1.)
    S.mel('ld',lead,b,M,.44,fc=1250);S.mel('vb',vibes,b,[(a+2,n+12,1) for a,n,d in seqp(M) if a%8==0],.30);b=80
    for i in range(4): bar(b+i*4,(0,2,0,2)[i],.9-.16*i,i<3,i<3,1,.6)
    S.mel('vb',vibes,b,'0,G5,2 2,F5,2 4,Eb5,2 6,C5,2 8,D5,2 10,Bb4,2 12,G5,3.5',.36);S.ch('rh',rhodes,96,'Eb2 Bb2 G3 D4 F4 Bb4',5,.34,.05)
    T=S.T(103);m.put('nz',0,noise(T,.020,320,.7,3,6,.7,.06));m.put('nz',0,noise(T,.006,2400,.5,3,6,.7,.06));m.sec=T
    return m.master(rt=2.4,damp=.50,size=1.2,revg=.9,dt=q*.75,dfb=.34,dlp=2600,fade=6,lufs=-17,wow=.14,hiss=.0010,warm=1.4)

# 门后面 石灯路 ———— 一九四七年的一张舞曲唱片：慢狐步，九十二拍，摇着走。先照着录音室做干净，再灌进唱片、从喇叭里放出来：
# 只剩中间那一段频率，单声道，转盘每转一圈音高晃一下；电车过去的时候针往回跳了一圈；放到头，针在空槽里转
def mute(m,dur,vel=.5,att=.05,rel=.14): # 小号加弱音器
    o=brass(m,dur,vel,att,rel);return [f32((bp(x,1450,1.1)*1.5+bp(x,2600,1.6)*.7+hp(x,300)*.18)) for x in o]
def first():
    S=P(92,26,4,.60);m=S.m;q=S.q
    m.bus('bs',.80,0,.10,0,hpf=50);m.bus('pn',.86,-.1,.16,0,hpf=120);m.bus('br',.42,0,.12,0);m.bus('cl',.62,.1,.22,0);m.bus('vn',.60,-.1,.30,0,hpf=190);m.bus('tp',.52,.1,.24,0);m.bus('st',.30,0,.34,0,hpf=170)
    C={'F6':('F2','C3','A3 C4 D4 F4'),'D7':('D2','A2','C4 F#4 A4'),'Gm7':('G2','D3','Bb3 D4 F4'),'C7':('C3','G2','Bb3 E4 G4'),'Abo':('Ab2','D3','B3 D4 F4'),'Bb6':('Bb2','F2','Bb3 D4 G4'),'Bbm6':('Bb2','F2','Bb3 Db4 G4'),'F/A':('A2','C3','A3 C4 F4'),'G7':('G2','D3','B3 F4 G4'),'A7':('A2','E3','C#4 G4 A4'),'Dm':('D2','A2','A3 D4 F4')}
    A='F6 D7 Gm7 C7 F6 Abo Gm7/C7 F6'.split();B='Bb6 Bbm6 F/A D7 G7 G7 Gm7 C7'.split();A2='F6 D7 Gm7 C7 A7 Dm Gm7/C7 F6'.split()
    MA='0,C5,1 1,D5,.5 1.5,F5,.5 2,A5,1.5 3.5,G5,.5 4,F#5,1.5 5.5,E5,.5 6,D5,1.8 8,G5,1 9,Bb5,.5 9.5,A5,.5 10,G5,1 11,D5,1 12,E5,1.5 13.5,F5,.5 14,G5,1.8 16,F5,1 17,A5,.5 17.5,C6,.5 18,D6,1 19,C6,1 20,B5,.5 21,Ab5,.5 22,F5,1.4 23.5,D5,.5 24,Bb5,1 25,A5,.5 25.5,G5,.5 26,E5,1 27,D5,1 28,F5,2.8'
    MB='0,D5,1.5 1.5,F5,.5 2,G5,1 3,Bb5,1 4,Db6,1.5 5.5,Bb5,.5 6,G5,1.9 8,A5,1 9,C6,1 10,A5,.5 10.5,G5,.5 11,F5,1 12,F#5,1.5 13.5,A5,.5 14,D6,1.9 16,B5,1 17,A5,.5 17.5,G5,.5 18,F5,1 19,D5,1 20,E5,1 21,F5,.5 21.5,G5,.5 22,B5,1.6 24,Bb5,1 25,D6,.5 25.5,C6,.5 26,Bb5,1 27,A5,1 28,G5,1.5 29.5,E5,.5 30,C5,1.7'
    MC='0,C5,1 1,D5,.5 1.5,F5,.5 2,A5,1.5 3.5,G5,.5 4,F#5,1.5 5.5,E5,.5 6,D5,1.8 8,G5,1 9,Bb5,.5 9.5,A5,.5 10,G5,1 11,D5,1 12,E5,1.5 13.5,F5,.5 14,G5,1.8 16,C#6,1.5 17.5,B5,.5 18,A5,1 19,G5,1 20,F5,1.5 21.5,A5,.5 22,D6,1.9 24,Bb5,1 25,A5,.5 25.5,G5,.5 26,E5,1 27,G5,1 28,F5,3'
    def bars(b,L,v=1.,st=0):
        for i,c in enumerate(L):
            t=b+i*4;p=c.split('/') if c not in C else [c];p=p*2 if len(p)==1 else p
            for h,x in enumerate(p):
                r,f5,vo=C[x];u=t+h*2;S.hit('bs',u,upright(N(r if h==0 or p[0]!=p[1] else f5),q*1.7,.62*v))
                S.ch('pn',piano,u+1,vo,.34,(.30 if h else .33)*v,.004,bright=1.1);S.hit('br',u,brush(.12*v,.06,3800));S.hit('br',u+1,brush(.34*v,.07,3400));S.hit('br',u+1.5,brush(.10*v,.04,4200))
                if h: S.ch('pn',piano,u+1.5,vo.split()[-1],.22,.16*v,0)
            if st: S.ch('st',strings,t-.1,C[p[0]][2],3.9 if p[0]==p[1] else 1.9,.30*v*st,att=.3,rel=.5,nv=5)
            if st and p[0]!=p[1]: S.ch('st',strings,t+1.9,C[p[1]][2],1.9,.30*v*st,att=.3,rel=.5,nv=5)
    # 前奏两小节：提琴往下走
    bars(0,'Bb6 C7'.split(),.8);S.mel('vn',cello,0,'0,A5,1 1,G5,1 2,F5,1 3,E5,1 4,D5,1 5,Db5,1 6,C5,1.8',.50,att=.08,rel=.2,vib=22)
    b=8;bars(b,A,.92);S.mel('cl',clar,b,MA,.56,leg=.94,vib=10);S.mel('tp',mute,b+28,'1,A5,.4 1.5,C6,.4 2,D6,.5 2.5,C6,.4 3,A5,.8',.42)
    b=40;bars(b,B,1.,.7);S.mel('vn',cello,b,MB,.60,att=.07,rel=.2,vib=24);[S.mel('tp',mute,b+a,x,.36) for a,x in ((6,'.5,Bb5,.3 1,G5,.4 1.5,E5,.4'),(14,'.5,F#5,.3 1,A5,.4 1.5,C6,.4'),(22,'1,D5,.3 1.5,F5,.4'))]
    b=72;bars(b,A2,1.,.8);S.mel('tp',mute,b,MC,.50,leg=.92);S.mel('cl',clar,b,[(a,{0:-3,1:-3}.get(int(a)%2,-3)+n if d>.6 else n-4,d) for a,n,d in seqp(MC)],.32,leg=.9)
    T=S.T(104)
    for i,n in enumerate(Ns('F5 A5 C6 D6 F6 A6')): S.hit('pn',101.5+i*.25,piano(n,1.2,.30,1.1))
    m.sec=T+1.;O=m.master(rt=1.0,damp=.5,size=.8,revg=.8,fade=2.,lufs=-16,warm=.6)
    # 灌片：单声道，两头的频率都没有了，喇叭自己有几个共鸣
    x=f32((O[0]+O[1])*.5);x=x[:int((T+1.2)*SR)];rev=60/78.;k=int(rev*SR);a=int(S.T(63.5)*SR);h=int(.004*SR) # 针往回跳一圈
    x=np.concatenate([x[:a],x[a-k:]]);j0=a/SR
    x=hp(hp(lp(lp(x,3300,.8),3900,.7),230,.8),190,.7);x=peak(peak(peak(x,640,3.5,1.6),1150,3.,2.),2350,4.,1.6);x=np.tanh(x*2.4)/2.0
    lead_=1.7;tail=4.6;n=int(lead_*SR)+len(x)+int(tail*SR);y=np.zeros(n);y[int(lead_*SR):int(lead_*SR)+len(x)]=x;t=np.arange(n)/SR
    # 转盘：每圈晃一下
    d=.0011*np.sin(2*np.pi*t/rev)+.0004*np.sin(2*np.pi*2*t/rev+1);i=np.clip(np.arange(n)+d*SR,0,n-2);y=np.interp(i,np.arange(n),y)
    # 沙沙声：一直有；每圈同一处有两粒灰；跳针、落针各一声；放到头，空槽里一圈一声
    c=np.zeros(n);end=lead_+len(x)/SR-.6
    for p in rg.integers(int(.5*SR),n-400,int(n/SR*11)): c[p:p+60]+=rg.normal(0,1,60)*np.exp(-np.arange(60)/7)*rg.random()**3*.16
    for u in np.arange(.75,n/SR-.1,rev):
        for o_,g in ((0,.10),(.21,.05)): p=int((u+o_)*SR);p<n-90 and c.__setitem__(slice(p,p+80),c[p:p+80]+rg.normal(0,1,80)*np.exp(-np.arange(80)/9)*g)
        if u>end: p=int(u*SR);z=min(1800,n-p);w=np.arange(z)/SR;c[p:p+z]+=.13*np.sin(2*np.pi*120*w)*np.exp(-w/.018)+rg.normal(0,1,z)*np.exp(-w/.004)*.10
    for u,g in ((.55,.42),(lead_+j0,.34)): p=int(u*SR);w=np.arange(2600)/SR;c[p:p+2600]+=g*(np.sin(2*np.pi*95*w)*np.exp(-w/.022)+rg.normal(0,1,2600)*np.exp(-w/.005)*.6)
    e=np.clip((t-.5)/.3,0,1);hs_=bp(rg.normal(0,1,n),2100,.5)*.020*e*(1+.35*np.sin(2*np.pi*t/rev));y=f32(y*.62+lp(f32(c),5200)*.8+hs_)
    # 屋子里：小，木头多
    R=Mix(n/SR-3.6,6);R.bus('g',1.,-.12,.20,0,lpf=5200);R.put('g',0,[y,np.roll(y,int(.0005*SR))]);R.sec=n/SR-2.2
    return R.master(rt=.55,damp=.6,size=.55,revg=.9,fade=3.2,lufs=-18,warm=.4,glue=False)

# 第九站留声机上的另外两张。灌片、转盘、沙沙声都照“石灯路”那张的办法；J 是跳针的时刻（秒）
def shellac(O,T,J=(),rpm=78.,seed=0,wear=1.):
    x=f32((O[0]+O[1])*.5);x=x[:int((T+1.2)*SR)];rev=60/rpm
    x=hp(hp(lp(lp(x,3300,.8),3900,.7),230,.8),190,.7);x=peak(peak(peak(x,640,3.5,1.6),1150,3.,2.),2350,4.,1.6);x=np.tanh(x*2.4)/2.0
    lead_=1.7;tail=4.6;n=int(lead_*SR)+len(x)+int(tail*SR);y=np.zeros(n);y[int(lead_*SR):int(lead_*SR)+len(x)]=x;t=np.arange(n)/SR
    d=.0011*np.sin(2*np.pi*t/rev+seed)+.0004*np.sin(2*np.pi*2*t/rev+1);i=np.clip(np.arange(n)+d*SR,0,n-2);y=np.interp(i,np.arange(n),y)
    c=np.zeros(n);end=lead_+len(x)/SR-.6
    for p in rg.integers(int(.5*SR),n-400,int(n/SR*11*wear)): c[p:p+60]+=rg.normal(0,1,60)*np.exp(-np.arange(60)/7)*rg.random()**3*.16
    for u in np.arange(.75,n/SR-.1,rev):
        for o_,g in ((0,.10),(.27,.05)): p=int((u+o_)*SR);p<n-90 and c.__setitem__(slice(p,p+80),c[p:p+80]+rg.normal(0,1,80)*np.exp(-np.arange(80)/9)*g)
        if u>end: p=int(u*SR);z=min(1800,n-p);w=np.arange(z)/SR;c[p:p+z]+=.13*np.sin(2*np.pi*120*w)*np.exp(-w/.018)+rg.normal(0,1,z)*np.exp(-w/.004)*.10
    for u,g in ((.55,.42),*((lead_+j,.26) for j in J)): p=int(u*SR);w=np.arange(2600)/SR;c[p:p+2600]+=g*(np.sin(2*np.pi*95*w)*np.exp(-w/.022)+rg.normal(0,1,2600)*np.exp(-w/.005)*.6)
    e=np.clip((t-.5)/.3,0,1);hs_=bp(rg.normal(0,1,n),2100,.5)*.020*wear*e*(1+.35*np.sin(2*np.pi*t/rev));y=f32(y*.62+lp(f32(c),5200)*.8+hs_)
    R=Mix(n/SR-3.6,6);R.bus('g',1.,-.12,.20,0,lpf=5200);R.put('g',0,[y,np.roll(y,int(.0005*SR))]);R.sec=n/SR-2.2
    return R.master(rt=.55,damp=.6,size=.55,revg=.9,fade=3.2,lufs=-18,warm=.4,glue=False)
def tram(): # 末班三路：慢探戈，车轮过接缝当鼓点
    S=P(112,28,4,.5);m=S.m;q=S.q
    m.bus('bs',.82,0,.10,0,hpf=50);m.bus('ac',.50,-.2,.22,0,hpf=170);m.bus('pn',.60,.15,.18,0,hpf=130);m.bus('vn',.62,-.05,.30,0,hpf=190);m.bus('cl',.50,.12,.24,0);m.bus('rl',.40,0,.16,0);m.bus('be',.40,.2,.30,0)
    C={'Dm':('D3','A2','A3 D4 F4'),'Dm/C':('C3','A2','A3 D4 F4'),'Gm/B':('Bb2','G2','G3 D4 E4'),'A7':('A2','E3','G3 C#4 E4'),'Bb7':('Bb2','F3','Ab3 D4 F4'),'F':('F2','C3','A3 C4 F4'),'C7':('C3','G2','Bb3 E4 G4'),'D7':('D3','A2','A3 C4 F#4'),'Gm':('G2','D3','Bb3 D4 G4'),'Dm/A':('A2','D3','A3 D4 F4'),'E7':('E2','B2','B3 D4 G#4'),'Gm6':('G2','D3','Bb3 E4 G4')}
    A='Dm Dm/C Gm/B A7 Dm Bb7 A7 Dm'.split();B='F C7 F D7 Gm Dm/A E7 A7'.split();A2='Dm D7 Gm Gm6 Dm/A A7 Dm Dm'.split()
    MA='0,A4,1.5 1.5,D5,.5 2,F5,1 3,E5,1 4,D5,1.5 5.5,C5,.5 6,D5,1.9 8,Bb4,1.5 9.5,D5,.5 10,G5,1 11,F5,1 12,E5,1.5 13.5,C#5,.5 14,A4,1.9 16,A4,1.5 17.5,D5,.5 18,A5,1 19,G5,1 20,F5,1.5 21.5,D5,.5 22,Bb5,1 23,G#5,1 24,A5,1 25,G5,.5 25.5,F5,.5 26,E5,1 27,C#5,1 28,D5,2.8'
    MB='0,C5,1.5 1.5,F5,.5 2,A5,1 3,C6,1 4,Bb5,1.5 5.5,G5,.5 6,E5,1.9 8,F5,1.5 9.5,G5,.5 10,A5,1 11,F5,1 12,F#5,1.5 13.5,A5,.5 14,D6,1.9 16,D6,1 17,Bb5,.5 17.5,A5,.5 18,G5,1 19,Bb5,1 20,A5,1.5 21.5,F5,.5 22,D5,1.9 24,E5,1 25,G#5,.5 25.5,B5,.5 26,D6,1 27,B5,1 28,C#6,1.5 29.5,Bb5,.5 30,A5,1.8'
    MC='0,A4,1.5 1.5,D5,.5 2,F5,1 3,A5,1 4,C6,1.5 5.5,A5,.5 6,F#5,1.9 8,G5,1.5 9.5,Bb5,.5 10,D6,1 11,Bb5,1 12,E5,1.5 13.5,G5,.5 14,Bb5,1.9 16,A5,1.5 17.5,F5,.5 18,D5,1 19,F5,1 20,E5,1 21,C#5,.5 21.5,D5,.5 22,E5,1 23,G5,1 24,F5,1 25,E5,.5 25.5,D5,.5 26,A4,1 27,C#5,1 28,D5,3'
    def bars(b,L,v=1.,ac=1):
        for i,c in enumerate(L):
            r,f5,vo=C[c];t=b+i*4
            for h,n,g in ((0,r,.66),(1.5,r,.44),(2,f5,.56),(3,f5,.46)): S.hit('bs',t+h,upright(N(n),q*1.1,g*v))
            for h,g in ((1.5,.24),(2,.34),(3,.30)): S.ch('ac',accordion,t+h,vo,.42,g*v*ac)
            S.ch('pn',piano,t,vo,.30,.24*v,.006,bright=1.1);S.ch('pn',piano,t+3.5,vo.split()[-1],.24,.16*v)
            for h,g in ((0,.20),(.25,.13),(2,.16),(2.25,.10)): S.hit('rl',t+h,rim(g*v,1150))
            S.hit('rl',t+1,brush(.12*v,.07,3000));S.hit('rl',t+3,brush(.16*v,.07,3200))
    for u in (0,.42): S.hit('be',u,bell(88,1.8,.34,2.0,1.6,1.2))
    bars(0,['Dm','A7'],.72);b=8;bars(b,A,.92,.8);S.mel('vn',cello,b,MA,.56,att=.06,rel=.2,vib=22)
    b=40;bars(b,B,1.,1.1);S.mel('cl',clar,b,MB,.54,leg=.94,vib=9);S.mel('vn',cello,b,'4.5,Bb4,.5 5,D5,.5 5.5,E5,2 12.5,A4,.5 13,C5,.5 13.5,D5,2 20.5,F4,.5 21,A4,.5 21.5,D5,2 28,E5,2',.30,att=.1,rel=.2,vib=18)
    b=72;bars(b,A2,1.,1.);S.mel('vn',cello,b,MC,.60,att=.06,rel=.2,vib=24);S.mel('cl',clar,b,[(a,n-(3 if d>1 else 4),d) for a,n,d in seqp(MC)],.30,leg=.9)
    for u in (104,104.42): S.hit('be',u,bell(88,2.4,.30,2.0,1.6,1.4))
    T=S.T(106);m.sec=T+1.;return shellac(m.master(rt=1.,damp=.5,size=.8,revg=.8,fade=2.,lufs=-16,warm=.6),T,rpm=78.,seed=2)
def waltz(): # 少一拍：唱片上划了一道，每四小节丢一拍。三、三、三、二，跳惯了就照着少的跳
    S=P(152,50,3,.5);m=S.m;q=S.q
    m.bus('bs',.80,0,.10,0,hpf=50);m.bus('pn',.72,-.1,.18,0,hpf=130);m.bus('ac',.34,.2,.24,0,hpf=170);m.bus('cl',.60,.1,.24,0);m.bus('vn',.60,-.1,.30,0,hpf=190);m.bus('ce',.40,.15,.34,0)
    C={'G':('G2','D3','B3 D4 G4'),'Em':('E2','B2','B3 E4 G4'),'Am':('A2','E3','C4 E4 A4'),'D7':('D3','A2','C4 F#4 A4'),'B7':('B2','F#2','D#4 F#4 A4'),'A7':('A2','E3','C#4 E4 G4'),'Cm6':('C3','G2','Eb4 G4 A4'),'G/B':('B2','D3','B3 D4 G4'),'E7':('E2','B2','B3 D4 G#4'),'C':('C3','G2','C4 E4 G4'),'F#h':('F#2','C3','A3 C4 E4'),'Em/D':('D3','B2','B3 E4 G4'),'G/D':('D3','G2','B3 D4 G4')}
    PH=['G Em Am D7','G B7 Em A7','Am Cm6 G/B E7','Am D7 G D7','C G/B Am G','F#h B7 Em Em/D','C Cm6 G/D E7','A7 A7 Am D7','G Em Am D7','G B7 Em A7','Am Cm6 G/B E7','Am D7 G G']
    ME=['0,D5,2 2,B4,1 3,G5,2 5,E5,1 6,C5,1 7,E5,1 8,A5,1 9,F#5,1.8','0,G5,2 2,D5,1 3,D#5,2 5,F#5,1 6,B5,1 7,A5,1 8,G5,1 9,E5,1 10,C#5,.8','0,E5,2 2,C5,1 3,Eb5,2 5,G5,1 6,D5,1 7,G5,1 8,B5,1 9,G#5,1.8','0,A5,1 1,G5,1 2,E5,1 3,F#5,2 5,D5,1 6,G5,4',
        '0,E5,1 1,G5,1 2,C6,1 3,B5,2 5,G5,1 6,A5,1 7,C6,1 8,E6,1 9,D6,1.8','0,C6,2 2,A5,1 3,D#5,1 4,F#5,1 5,A5,1 6,G5,2.8 9,B5,1.8','0,C6,1 1,B5,1 2,A5,1 3,Eb5,2 5,G5,1 6,D5,1 7,G5,1 8,B5,1 9,E5,1.8','0,C#5,1 1,E5,1 2,A5,1 3,G5,2 5,E5,1 6,C5,1 7,E5,1 8,G5,1 9,F#5,1.8',
        '0,D5,2 2,B4,1 3,G5,2 5,E5,1 6,C5,1 7,E5,1 8,A5,1 9,F#5,1.8','0,G5,2 2,D5,1 3,D#5,2 5,F#5,1 6,B5,1 7,A5,1 8,G5,1 9,E5,1 10,C#5,.8','0,E5,2 2,C5,1 3,Eb5,2 5,G5,1 6,D5,1 7,G5,1 8,B5,1 9,G#5,1.8','0,A5,1 1,F#5,1 2,D5,1 3,C5,1 4,E5,1 5,F#5,1 6,G5,4.6']
    def ph(b,L,v=1.,ac=0):
        for i,c in enumerate(L.split()):
            r,f5,vo=C[c];t=b+i*3;S.hit('bs',t,upright(N(r if i%2==0 else f5 if L.split()[i-1]==c else r),q*1.7,.62*v))
            for h in ((1,2) if i<3 else (1,)):
                S.ch('pn',piano,t+h,vo,.40,(.30 if h==1 else .25)*v,.004,bright=1.1)
                if ac: S.ch('ac',accordion,t+h,vo,.40,.22*v*ac)
    J=[];ph(0,'G Em Am D7',.75);b=11
    for k in range(12):
        J.append(S.T(b));ph(b,PH[k],.92+.08*(k>3),1. if 3<k<8 or k>7 else 0)
        if k<4: S.mel('cl',clar,b,ME[k],.56,leg=.95,vib=9)
        elif k<8: S.mel('vn',cello,b,ME[k],.58,att=.07,rel=.2,vib=24);k%2 and S.mel('ce',celesta,b,'9,D6,.5 9.5,F#6,.5 10,A6,.8' if k!=5 else '6,G6,.5 7,B6,.5 8,E6,.8',.34)
        else: S.mel('vn',cello,b,ME[k],.60,att=.07,rel=.2,vib=24);S.mel('cl',clar,b,[(a,n-(4 if d<1.5 else 3),d) for a,n,d in seqp(ME[k])],.32,leg=.92);S.mel('ce',celesta,b,[(a+1,n+12,.6) for a,n,d in seqp(ME[k]) if d>=1.8 and a<9],.22)
        b+=11
    T=S.T(b+2);m.sec=T+1.;return shellac(m.master(rt=1.,damp=.5,size=.8,revg=.8,fade=2.,lufs=-16,warm=.6),T,J=J[1:],rpm=78.,seed=4,wear=1.5)

META=[('expo','世博会',expo),('biplane','双翼',biplane),('cats','猫的夜行',cats),('babel','巴别塔',babel),('ruins','绿地',ruins),('icelake','冰湖',icelake),('fleet','无畏舰',fleet),('elephant','巨象',elephant),('alex','亚历山大',alex),('nave','教堂',nave),('harvest','丰收祭',harvest),('neon','霓虹游行',neon),('whales','雪城的鲸',whales),('orrery','天体仪',orrery),('lanterns','一万盏河灯',lanterns),('train','海上夜车',train),('first','石灯路',first),('tram','末班三路',tram),('waltz','少一拍',waltz)]
if __name__=='__main__':
    import time
    W=sys.argv[1:]
    for i,(id,title,f) in enumerate(META):
        if W and str(i+1) not in W and id not in W: continue
        t=time.time();rg.bit_generator.state=np.random.default_rng(100+i).bit_generator.state;O=f();p=os.path.join(_d,'..','..','assets','audio',f'd-{id}.mp3');k=save(O,p,title,5);print(f'{i+1:2d} {title}  {k//1024} KB  用时 {time.time()-t:.0f} 秒',flush=True)

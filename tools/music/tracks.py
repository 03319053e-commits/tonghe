# 砼核雷达站配乐：十首。贯穿全集的“呼号”动机：主音—五度—四度—二度—小三度（D A G E F）
import sys,time,json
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

# 1 混凝土晨光 ————————————————————————————————
def t1():
    S=Song(66,50);m=S.m;q=S.q
    m.bus('pno',1.0,0,.34,.06,hpf=45,eq=((240,-1.5,1.),(2600,1.2,1.)));m.bus('str',.52,0,.55,0,hpf=110,eq=((380,-2,1.),));m.bus('vln',.50,.05,.6,.05,hpf=190);m.bus('cho',.8,0,.75,0,hpf=170);m.bus('cel',.34,.2,.6,.25);m.bus('sub',.38,0,.05,0);m.bus('air',1.,0,.3,0)
    A=['D2 A2 F3 A3 C4 E4|D3 A3 C4 F4','Bb1 F2 D3 F3 A3 D4|Bb2 F3 A3 D4','A1 F2 C3 F3 A3 E4|A2 F3 C4 E4','C2 G2 E3 G3 D4 E4|C3 G3 D4 E4','G1 D2 Bb2 F3 A3 D4|G2 D3 F3 Bb3','F2 D3 A3 D4 F4 D4|F2 D3 A3 D4','Eb2 Bb2 G3 Bb3 D4 F4|Eb3 G3 Bb3 D4','A1 E2 G3 D4 E4 D4|A2 E3 G3 D4|D4>C#4']
    B=['Bb1 F2 D3 F3 A3 D4|Bb2 F3 A3 D4','C2 G2 E3 G3 C4 D4|C3 G3 C4 E4','A1 E2 C3 G3 C4 E4|A2 G3 C4 E4','D2 A2 F3 A3 C4 E4|D3 A3 C4 F4','G1 D2 Bb2 F3 A3 D4|G2 F3 Bb3 D4','C2 G2 Bb2 E3 G3 D4|C3 G3 Bb3 E4','F1 C2 A2 E3 G3 C4|F2 E3 A3 C4','A1 E2 C#3 G3 Bb3 E4|A2 G3 C#4 E4']
    MA=[seqp(x) for x in ('0,D5,1.5 1.5,A5,1 2.5,G5,.5 3,E5,1','0,F5,2.5 2.5,E5,.5 3,D5,1','0,E5,1 1,F5,.5 1.5,G5,.5 2,A5,2','0,G5,1.5 1.5,E5,.5 2,D5,2','0,Bb5,1.5 1.5,A5,.5 2,G5,1 3,F5,1','0,A5,2 2,F5,1 3,D5,1','0,G5,1.5 1.5,F5,.5 2,Eb5,1 3,D5,1','0,E5,2 2,C#5,2')]
    MB=[seqp(x) for x in ('0,D5,2 2,F5,2','0,E5,3 3,D5,1','0,C5,2 2,E5,2','0,F5,3 3,E5,1','0,D5,2 2,Bb4,1 3,D5,1','0,E5,2 2,G5,2','0,A5,3 3,G5,1','0,E5,2 2,C#5,2')]
    pat=[0,1,2,3,4,3,2,3]
    def acc(b,ch,v,up=0,half=False):
        lh=Ns(ch.split('|')[0]);sus=ch.count('|')>1
        for i,k in enumerate(pat):
            if half and i%2: continue
            n=lh[min(k,len(lh)-1)]+(12*up if k>1 else 0);n=n-1 if sus and i>3 and n%12==2 else n;m.put('pno',hum(S.T(b+i*.5)),piano(n,(4-i*.5)*q*.98,v*(1.12 if i==0 else .78+.10*(i==4))+rg.normal(0,.012)))
        m.put('sub',S.T(b),pad(lh[0]+12 if lh[0]<31 else lh[0],4*q,.5*v+.12,.35,.9,170,0.,.6,3))
    def hold(b,ch,v,bars=1,att=.9):
        sus=ch.count('|')>1
        for n in Ns(ch.split('|')[1]):
            if sus and n%12==2: m.put('str',S.T(b)-.12,strings(n,2*q,v,att,.5,.95));m.put('str',S.T(b+2)-.12,strings(n-1,2*q,v,.3,1.2,.95))
            else: m.put('str',S.T(b)-.12,strings(n,4*bars*q,v,att,1.4,.95))
    def mel(b,M,v,oct_=False,inst='pno'):
        for a,n,d in M:
            if inst=='pno':
                m.put('pno',hum(S.T(b+a),.006),piano(n,d*q*1.05,v+rg.normal(0,.02)+(.05 if a==0 else 0),1.15))
                if oct_: m.put('pno',hum(S.T(b+a),.006),piano(n-12,d*q,v*.62,1.))
            else:
                m.put('vln',S.T(b+a)-.05,strings(n,d*q,v,.22,.55,1.15));m.put('vln',S.T(b+a)-.05,strings(n-12,d*q,v*.55,.25,.6,1.))
    b=0
    for i,ch in enumerate((A[0],A[1],A[4],A[7])): hold(b+i*4,ch,.26+.03*i,1,1.6)
    for a,n,d in seqp('2,D5,1 3,A5,2.5 7,G5,1 8,E5,3 12,F5,3'): m.put('pno',S.T(a),piano(n,d*q*1.5,.34,1.1))
    b=16
    for i in range(8): acc(b+i*4,A[i],.36);mel(b+i*4,MA[i],.50);(hold(b+i*4,A[i],.15) if i>3 else None)
    b=48
    for i in range(8):
        acc(b+i*4,A[i],.42);mel(b+i*4,MA[i],.56);hold(b+i*4,A[i],.30)
        c=Ns(A[i].split('|')[1])
        for k in (1.5,3.25): m.put('cel',S.T(b+i*4+k),celesta(c[-1 if k<2 else -2]+24,1,.34))
    b=80
    for i in range(8): acc(b+i*4,B[i],.40,1);hold(b+i*4,B[i],.40);mel(b+i*4,MB[i],.52,inst='vln')
    b=112
    for i in range(8):
        acc(b+i*4,A[i],.50);mel(b+i*4,MA[i],.64,True);hold(b+i*4,A[i],.42)
        for n in Ns(A[i].split('|')[1])[1:]:
            if i==7 and n%12==2: m.put('cho',S.T(b+i*4)-.1,choir(n,2*q,.42,'o',.7,.5));m.put('cho',S.T(b+i*4+2)-.1,choir(n-1,2*q,.42,'o',.3,1.2))
            else: m.put('cho',S.T(b+i*4)-.1,choir(n,4*q,.42,'o',.7,1.2))
    b=144
    for i in range(8):
        acc(b+i*4,B[i],.52,1);hold(b+i*4,B[i],.50);mel(b+i*4,MB[i],.66,inst='vln')
        for n in Ns(B[i].split('|')[1])[1:]: m.put('cho',S.T(b+i*4)-.1,choir(n+(12 if n<57 else 0),4*q,.46,'a',.6,1.2))
        m.put('pno',S.T(b+i*4+2.5),piano(Ns(B[i].split('|')[0])[-1]+12,q*2,.36))
    b=176
    for i,ch in enumerate((A[0],A[1],A[4],A[7])): acc(b+i*4,ch,.34-.03*i,half=i>1);hold(b+i*4,ch,.30-.03*i,1,1.2)
    for a,n,d in seqp('0,D5,2 2,A5,2.5 6,G5,1.5 8,E5,3.5 12,F5,2 14,E5,2'): m.put('pno',S.T(b+a),piano(n,d*q*1.3,.38))
    for n in Ns('D2 A2 D3 F3 A3 E4 D5'): m.put('pno',S.T(b+16)+.03*(n%5),piano(n,7*q,.34))
    for n in Ns('D3 A3 F4'): m.put('str',S.T(b+16),strings(n,6*q,.26,1.,3.))
    m.put('air',0,noise(S.T(200),.010,900,.5,4,8,.8))
    return m.master(rt=3.6,damp=.46,size=1.45,pre=.024,revg=.95,dt=S.q*.75,dfb=.35,fade=6,lufs=-17.5,hiss=.0007,wow=.05,air=2.)

# 2 扫描线 ————————————————————————————————
def t2():
    S=Song(104,84);m=S.m;q=S.q
    m.bus('arp',.62,-.12,.22,.34,hpf=95);m.bus('ar2',.42,.30,.30,.42,hpf=180);m.bus('bas',.70,0,.03,0,hpf=36);m.bus('pad',.62,0,.5,0,hpf=130,cho=.4);m.bus('ld',.50,.06,.42,.45,hpf=160);m.bus('kk',.92,0,.02,0);m.bus('ht',.34,.18,.10,.05);m.bus('sn',.34,-.05,.32,.12);m.bus('pg',.30,0,.8,.55);m.bus('cho',.7,0,.8,0,hpf=190)
    CH=[('A2 E3 G3 B3 C4 E4','A1','E3 G3 B3 C4'),('F2 C3 E3 G3 A3 C4','F1','E3 G3 A3 C4'),('D3 A3 C4 E4 F4 A4','D2','F3 A3 C4 E4'),('E2 B2 D3 A3 B3 E4','E1','E3 A3 B3 D4')]
    P=[[0,2,3,4,5,4,3,2,1,2,4,5,3,4,2,3],[0,3,5,3,1,3,4,3,0,2,5,2,1,2,4,2],[0,2,4,2,5,2,3,1,0,2,4,5,3,2,4,1]]
    L=[seqp('0,A4,3 3,E5,3 6,D5,1.5 7.5,B4,.5 8,C5,6.5'),seqp('0,A4,3 3,C5,3 6,B4,1 7,A4,1 8,G4,6.5'),seqp('0,F4,3 3,C5,3 6,B4,1.5 7.5,A4,.5 8,E5,6.5'),seqp('0,D5,3 3,B4,3 6,E5,2 8,G#4,4 12,B4,3.5')]
    for sec in range(20):
        b0=sec*16;ch,rt,vo=CH[sec%4];ch=Ns(ch);vo=Ns(vo);r=N(rt);cyc=sec//4;pos=sec/20
        op=.5-.5*np.cos(np.pi*min(1,pos*2.2)) if pos<.62 else .5+.5*np.cos(np.pi*(pos-.62)/.45);fcb=480+3100*op
        for bar in range(4):
            pt=P[(cyc+(bar==3))%3];last=sec%4==3 and bar>=2
            for i in range(16):
                n=ch[pt[i]%len(ch)];n=N('G#3') if last and n==N('A3') else n;v=.50+.24*(i%4==0)+.10*(i%8==6)+rg.normal(0,.03);w=fcb*(1+.35*np.sin((b0+bar*4+i/4)/16*np.pi))
                if not(cyc==3 and sec%4<1 and i%2): m.put('arp',S.T(b0+bar*4+i/4),arp(n,.11,v,w,.5+.12*np.sin(i),.15+.05*op))
                if cyc>=2 and i%3==0 and cyc!=3: m.put('ar2',S.T(b0+bar*4+i/4),arp(ch[(i//3+bar)%len(ch)]+12,.10,.42,900+900*op,.4,.12,.3))
            if cyc>=1 and not(cyc==3 and sec%4<2):
                for i,(o,v) in enumerate(((0,.9),(0,.55),(12,.6),(0,.7),(0,.8),(7,.5),(0,.62),(12,.66))): m.put('bas',S.T(b0+bar*4+i*.5),bass(r+o+(12 if r<31 else 0),.42*q,v*.85,430+420*op,.45,.14,.55))
            m.put('pg',S.T(b0+bar*4),ping(88 if bar%2==0 else 93,.34,.30))
            if cyc>=1:
                for i in range(8):
                    if i%2 or cyc>1: m.put('ht',S.T(b0+bar*4+i*.5),hat((.42 if i%2 else .20)*(.8 if cyc==1 else 1),.03+.05*(i==7)))
                if cyc>1 and cyc!=3:
                    for i in (3,6,11,14): m.put('ht',S.T(b0+bar*4+i*.25),tick(.20,3200))
            if cyc==2 or cyc==4 or (cyc==3 and sec%4>1):
                for i in range(4): m.put('kk',S.T(b0+bar*4+i),kick(.78))
                if bar%4==3: m.put('kk',S.T(b0+bar*4+3.5),kick(.5))
            if cyc in (2,4):
                for i in (1,3): m.put('sn',S.T(b0+bar*4+i),brush(.46,.10,2600))
        res=sec%4==3
        for n in vo:
            if res and n==N('A3'): m.put('pad',S.T(b0)-.2,pad(n,8*q,.42+.10*op,1.6,.8,620+1100*op,.4));m.put('pad',S.T(b0+8)-.2,pad(n-1,8*q,.42+.10*op,.7,2.4,620+1100*op,.4))
            else: m.put('pad',S.T(b0)-.2,pad(n,16*q,.42+.10*op,1.6,2.4,620+1100*op,.4))
        if cyc in (2,4) or sec in (7,): 
            for a,n,d in L[sec%4]: m.put('ld',S.T(b0+a),lead(n+(12 if cyc==4 and sec%4 in (0,2) else 0),d*q,.50,1500))
        if cyc>=3:
            for n in vo[1:]:
                cv=(.40 if cyc==3 else .32,'a' if cyc==3 else 'o')
                if res and n==N('A3'): m.put('cho',S.T(b0)-.2,choir(n+12,8*q,*cv,1.4,.7));m.put('cho',S.T(b0+8)-.2,choir(n+11,8*q,*cv,.5,2.2))
                else: m.put('cho',S.T(b0)-.2,choir(n+12,16*q,*cv,1.4,2.2))
    for n in Ns('A1 A2 E3 C4 G4 B4'): m.put('pad',S.T(320),pad(n,9*q,.42,.6,5,900))
    m.put('arp',S.T(320),arp(45,.4,.6,900,.4,.5));m.put('ld',S.T(320),lead(N('A4'),8*q,.34,1100,3))
    return m.master(rt=2.9,damp=.42,size=1.3,revg=.8,dt=q*.75,dfb=.44,dlp=3000,fade=7,lufs=-15.5,wow=.04,air=3.)

# 3 夜班 ————————————————————————————————
def t3():
    S=Song(74,54,swing=.60);m=S.m;q=S.q
    m.bus('rh',.80,-.10,.20,.05,hpf=120,cho=.25);m.bus('bs',.92,0,.05,0,lpf=1900);m.bus('kk',.66,0,.06,0,lpf=1800);m.bus('br',.42,.10,.22,0);m.bus('ht',.26,.22,.12,0);m.bus('vb',.70,.16,.36,.16,hpf=170);m.bus('pn',.62,-.16,.30,.10,hpf=130);m.bus('nz',1,0,0,0)
    A=[('Eb3 G3 Bb3 D4','C2','G1'),('Eb3 G3 Ab3 C4','F1','C2'),('D3 G3 Ab3 C4','Bb1','F1'),('D3 F3 G3 Bb3','Eb2','Bb1'),('C3 Eb3 G3 Bb3','Ab1','Eb2'),('C3 F3 Ab3 D4','D2','Ab1'),('B2 F3 Ab3 Eb4','G1','D2'),('Eb3 G3 Bb3 D4','C2','G1')]
    B=[('Eb3 G3 Ab3 C4','F1','C2'),('D3 G3 Ab3 C4','Bb1','F1'),('D3 F3 A3 Bb3','G1','D2'),('E3 Bb3 Db4 G4','C2','G1'),('Eb3 G3 Ab3 C4','F1','C2'),('C3 F3 Ab3 Eb4','Db2','Ab1'),('C3 F3 Ab3 D4','D2','Ab1'),('B2 F3 A3 D4','G1','D2')]
    V=[seqp(x) for x in ('.5,G4,.5 1,Bb4,.5 1.5,D5,1.5 3,C5,.5 3.5,Bb4,.5','0,C5,1.5 1.5,Ab4,.5 2,G4,2','.5,D4,.5 1,G4,.5 1.5,C5,1 2.5,Bb4,.5 3,G4,1','0,F4,1 1,G4,3','.5,Eb4,.5 1,G4,.5 1.5,Bb4,1 2.5,C5,.5 3,D5,.5 3.5,Eb5,.5','0,D5,1.5 1.5,C5,.5 2,Ab4,1 3,F4,1','0,Eb5,1 1,D5,.5 1.5,B4,1 2.5,Ab4,.5 3,G4,1','0,G4,3')]
    V2=[seqp(x) for x in ('0,D5,.5 .5,Eb5,.5 1,D5,.5 1.5,Bb4,1 2.5,G4,1.5','.5,Ab4,.5 1,C5,.5 1.5,Eb5,1 2.5,D5,.5 3,C5,1','0,G5,1.5 1.5,F5,.5 2,D5,.5 2.5,C5,1.5','.5,Bb4,.5 1,D5,2.5','0,C5,.5 .5,Eb5,.5 1,G5,1.5 2.5,F5,.5 3,Eb5,1','0,F5,1 1,D5,.5 1.5,C5,.5 2,Ab4,2','.5,B4,.5 1,D5,.5 1.5,F5,.5 2,Eb5,1 3,D5,1','0,C5,3.5')]
    VB=[seqp(x) for x in ('0,C5,2 2.5,Ab4,.5 3,C5,1','0,D5,1.5 1.5,C5,.5 2,G4,2','0,Bb4,2 2.5,A4,.5 3,Bb4,1','0,E5,1.5 1.5,Db5,.5 2,Bb4,2','.5,Ab4,.5 1,C5,.5 1.5,Eb5,.5 2,G5,2','0,F5,1.5 1.5,Eb5,.5 2,C5,2','.5,D5,.5 1,F5,1 2,Ab5,1 3,G5,1','0,F5,1 1,D5,1 2,B4,2')]
    comp=[[(0,1.3,.5),(1.5,.4,.36),(3.5,.5,.40)],[(0,.9,.46),(1.5,1.8,.44)],[(.5,.9,.42),(2,.5,.40),(2.5,1.3,.44)],[(0,2.2,.48),(3,.8,.34)]]
    def bar(b,c,lv,i,mel=None,inst='vb',v=.50,full=True):
        vo,r,f=c;vo=Ns(vo);r=N(r);f=N(f)
        for a,d,vv in comp[(i*7+i//4)%4]:
            for k,n in enumerate(vo): m.put('rh',hum(S.T(b+a),.006)+k*.006,rhodes(n,d*q,vv*lv+.02*k))
        if full:
            m.put('bs',hum(S.T(b),.004),upright(r,1.7*q,.74*lv+.1));m.put('bs',hum(S.T(b+2),.005),upright(f,1.3*q,.60*lv+.1))
            if i%2: m.put('bs',S.T(b+3.5),upright(r+(5 if i%4==1 else -1),.4*q,.46))
            m.put('kk',hum(S.T(b),.004),kick(.50,95,46,.18));(m.put('kk',S.T(b+2.5),kick(.32,95,46,.15)) if i%2 else None)
            for k in (1,3): m.put('br',hum(S.T(b+k),.005),brush(.40,.13,3000));m.put('br',S.T(b+k-1)+.02,sweep(.15,.9*q))
            for k in range(8):
                if k%2==0 or rg.random()<.75: m.put('ht',hum(S.T(b+k*.5),.004),hat(.30 if k in (2,6) else .17,.035 if k not in (3,) else .07,6800))
        for a,n,d in mel or []:
            x=vibes(n,d*q,v+rg.normal(0,.03)) if inst=='vb' else piano(n,d*q,v+rg.normal(0,.03),1.1);m.put('vb' if inst=='vb' else 'pn',hum(S.T(b+a),.010)+.012,x)
    for i in range(4): bar(i*4,A[[0,4,5,6][i]],.72,i,None,full=i>1)
    b=16
    for i in range(16): bar(b+i*4,A[i%8],.86,i,(V if i<8 else V2)[i%8],'vb',.48)
    b=80
    for i in range(8): bar(b+i*4,B[i],.90,i,VB[i],'pn',.50)
    b=112
    for i in range(16):
        bar(b+i*4,A[i%8],.92,i,(V2 if i<8 else V)[i%8],'vb' if i<8 else 'pn',.52)
        if i>=8:
            for a,n,d in V[i%8][:2]: m.put('vb',S.T(b+i*4+a+2),vibes(n+12,d*q,.26))
    b=176
    for i in range(8): bar(b+i*4,A[i%8],.80-.05*i,i,V[i] if i in (0,1,6,7) else None,'vb',.40,full=i<6)
    for k,n in enumerate(Ns('C2 G2 Eb3 G3 Bb3 D4 F4')): m.put('rh',S.T(208)+k*.05,rhodes(n,6*q,.40))
    n=int(S.T(216)*SR);x=Z(n);k=rg.integers(0,n-400,int(S.T(216)*7))
    for i in k: x[i:i+40]+=f32(rg.normal(0,1,40)*np.exp(-np.arange(40)/6)*rg.random()**3*.05)
    m.put('nz',0,[lp(x,6500),np.roll(lp(x,6500),3000)])
    return m.master(rt=1.5,damp=.55,size=.95,pre=.012,revg=.85,dt=q*.66,dfb=.26,dlp=2200,fade=6,lufs=-17,wow=.22,hiss=.0014,warm=1.7)

# 4 雪原 ————————————————————————————————
def t4():
    S=Song(63,70,3);m=S.m;q=S.q
    m.bus('str',.62,0,.7,0,hpf=100);m.bus('hi',.42,.1,.8,.1,hpf=260);m.bus('cho',.85,0,.85,0,hpf=170);m.bus('cel',.46,-.1,.75,.42);m.bus('sol',.60,.04,.62,.22,hpf=180);m.bus('bs',.5,0,.2,0);m.bus('gl',.4,0,.7,.1);m.bus('air',1,0,.4,0)
    P=[('E2 B2','F#3 G#3 B3 E4'),('C#2 G#2','B3 D#4 E4 G#4'),('A1 E2','G#3 B3 C#4 D#4'),('F#2 C#3','A3 B3 C#4 E4'),('G#2 E3','B3 E4 F#4 G#4'),('A1 E2','B3 C#4 E4 G#4'),('B1 F#2','A3 B3 E4 F#4'),('B1 F#2','A3 B3 D#4 F#4')]
    M=[seqp(x) for x in ('0,B4,3 3,G#4,1.5 4.5,F#4,.5 5,G#4,1','0,E5,3 3,D#5,2 5,B4,1','0,C#5,3 3,E5,1 4,D#5,1 5,C#5,1','0,B4,4 4,A4,1 5,B4,1','0,G#4,3 3,B4,1.5 4.5,C#5,.5 5,E5,1','0,D#5,2 2,C#5,1 3,B4,2 5,G#4,1','0,F#4,3 3,E4,1 4,F#4,1 5,A4,1','0,B4,5.5')]
    for c in range(4):
        for i,(lo,vo) in enumerate(P):
            b=(c*8+i)*6;lo=Ns(lo);vo=Ns(vo);lv=[.30,.40,.50,.46][c]
            for n in vo: m.put('str',S.T(b)-.3,strings(n,6*q,lv,1.5,2.4,.8,.7))
            for n in lo: m.put('bs',S.T(b)-.2,strings(n,6*q,lv*.9,1.2,1.8,.55,.5))
            if c>0:
                for n in vo[1:]: m.put('cho',S.T(b)-.25,choir(n if c<2 else n+(12 if n<60 else 0),6*q,.34+.06*c,'u' if c==1 else 'o' if c==2 else 'a',1.5,2.2))
            ar=sorted(set([n+12 for n in vo]+[n+24 for n in vo[:3]]));r=np.random.default_rng(c*100+i)
            for k in range(12):
                if r.random()<(.30,.46,.58,.40)[c]: m.put('cel',hum(S.T(b+k*.5),.012),celesta(int(ar[(k*3+i*2)%len(ar)]),1,.26+.22*r.random()+.05*(k%6==0)),1,r.uniform(-.5,.5))
            if c in (1,2,3):
                nt=[(S.T(a),d*q*.97,n+(12 if c==2 else 0),.50 if c!=3 else .38) for a,n,d in M[i]]
                if c==2: m.put('sol',S.T(b),theremin(nt,.05,18,.7))
                else:
                    for t,d,n,v in nt: m.put('sol',S.T(b)+t,cello(n,d+.08,v,.20,.5,14))
            if c==3 or (c==2 and i>3): m.put('gl',S.T(b),glass(vo[-1]+12,6*q,.34,1.6,2.6))
    b=192
    for n in Ns('E2 B2 G#3 B3 F#4 G#4'): m.put('str',S.T(b),strings(n,14*q,.34,2.,6.,.75,.6))
    for k,n in enumerate(Ns('B5 G#5 F#5 G#5 E6')): m.put('cel',S.T(b+k*1.5),celesta(n,1,.36-.03*k))
    m.put('air',0,noise(S.T(210),.016,1300,.45,5,9,1.1,.06))
    return m.master(rt=5.4,damp=.38,size=1.7,pre=.03,revg=1.0,dt=q*.75,dfb=.42,dlp=3400,fade=8,lufs=-18,hiss=.0005,air=4.)

# 5 四号机组 ————————————————————————————————
def t5():
    S=Song(92,66);m=S.m;q=S.q
    m.bus('bas',.66,0,.06,.04,hpf=38,eq=((160,2,1.),));m.bus('mt',.70,0,.45,.22,hpf=140);m.bus('m2',.52,.1,.6,.3,hpf=260);m.bus('dr',.95,0,.30,0,hpf=32);m.bus('kk',.72,0,.05,0,hpf=34);m.bus('st',.5,0,.5,.15,hpf=700);m.bus('br',.62,0,.5,.05,hpf=60);m.bus('cho',.9,0,.7,0,hpf=90);m.bus('dn',.46,0,.35,0,hpf=36);m.bus('str',.42,.1,.6,.1,hpf=300);m.bus('ht',.32,-.1,.2,.05)
    R=N('E1');O=[(0,0,.95),(.75,0,.6),(1.5,0,.72),(2.5,1,.8),(3.25,1,.55),(4,0,.95),(4.75,0,.6),(5.5,3,.74),(6.5,1,.8),(7,-2,.62),(7.5,-1,.6)]
    MT=[(0,150,.75,1.3,3),(1.5,330,.40,.5,5),(2.75,240,.5,.7,8),(3.5,520,.34,.35,13),(4.5,150,.55,1.1,3),(5.75,410,.36,.45,21),(6.5,290,.48,.8,34),(7.25,640,.30,.25,55)]
    TH=[seqp('0,E3,3 3,B3,3 6,A3,2 8,F3,3 11,G3,1 12,E3,3.5'),seqp('0,E3,3 3,C4,3 6,B3,2 8,A3,2 10,G3,2 12,F3,3.5'),seqp('0,G3,3 3,D4,3 6,C4,2 8,B3,3 11,A3,1 12,G#3,3.5'),seqp('0,A3,2 2,G3,2 4,F3,4 8,E3,7')]
    for k in range(33):
        b=k*8;lv=min(1,.35+k/14) if k<15 else 1.;brk=15<=k<19;end=k>=30
        m.put('dn',S.T(b)-.2,pad(R+12,8*q,.42,1.2,1.8,260,.7,1.6));m.put('dn',S.T(b)-.2,pad(R+19,8*q,.22,1.2,1.8,340,.8,1.4))
        if k>=2 and not brk and k<32:
            for a,d,v in O: m.put('bas',hum(S.T(b+a),.003),bass(R+12+d,.30*q if a!=2.5 else .55*q,v*(.7+.3*lv),420+500*lv,.7,.16,.6))
        for a,f,v,d,sd in MT:
            if rg.random()<(.95 if k>3 else .6) and not(brk and a>1): m.put('mt',hum(S.T(b+a),.004),metal(f*(1+.0*k),v*(.55+.4*lv)*(.6 if end else 1),d,sd),1,((sd*37)%100)/100*1.2-.6)
        if k%4==2 or brk: m.put('m2',S.T(b+3),metal(880+60*(k%3),.26,2.6,77+k%3,22,1.5),1,-.4)
        if k>=6 and not brk and not end:
            for a in (0,2.5,4,6.5): m.put('kk',S.T(b+a),kick(.82,120,41,.26))
            for a in (2,6): m.put('dr',S.T(b+a),drum(43,.52,.5,.8));m.put('m2',S.T(b+a),metal(1900,.22,.18,9,20,2.))
        if k>=9 and not brk and not end:
            for i in range(16): m.put('ht',S.T(b+i*.5+.25*(i%2)),tick(.26 if i%4 else .40,2700 if i%2 else 1900))
        for a in ((3.5,7.5) if k%2 else (5.5,)):
            if k>1: n=int(.7*q*SR);t=np.arange(n)/SR;s=[hp(rg.normal(0,1,n),2600)*np.exp(-t/.16)*np.clip(t/.02,0,1)*.10 for _ in (0,1)];m.put('st',S.T(b+a),s,1,.3*(-1)**k)
        if k>=8 and k%2==0 and not brk and not end:
            for n in Ns('E2 B2 F3'): m.put('br',S.T(b),brass(n,1.2*q,.62,.05,.5))
            for n in Ns('E2 C3 G3'): m.put('br',S.T(b+6.5),brass(n,.9*q,.50,.06,.5))
        if (10<=k<14 or 20<=k<28) and k%2==0:
            for a,n,d in TH[(k//2)%4]:
                m.put('cho',S.T(b+a)-.05,choir(n,d*q,.62,'o',.18,.7));m.put('cho',S.T(b+a)-.05,choir(n-12,d*q,.50,'o',.2,.7))
                if k>=20: m.put('br',S.T(b+a),brass(n-12,d*q,.44,.12,.5))
                if k>=24: m.put('str',S.T(b+a),strings(n+24,d*q,.46,.2,.6,1.1))
        if brk or k in (8,9,28,29):
            for n in Ns('E5 F5 B5'): m.put('str',S.T(b),strings(n,8*q,.22,2.5,2.5,1.,.3))
        if k in (5,8,14,18,23,27): m.put('dr',S.T(b+7),drum(33,.8,1.3,.4));m.put('dr',S.T(b+7.5),drum(33,.95,1.3,.4))
        if brk:
            for i in range(8): m.put('ht',S.T(b+i),tick(.42,1500))
            m.put('dr',S.T(b),drum(28,.8,2.,.3))
    m.put('dr',S.T(264),drum(28,.9,2.6,.3));m.put('mt',S.T(264),metal(150,.8,3.2,3,20,1.2))
    return m.master(rt=3.4,damp=.40,size=1.5,revg=.85,dt=q*.75,dfb=.38,fade=5,lufs=-15.5,warm=.8,air=1.5)

# 6 短波 ————————————————————————————————
def t6():
    S=Song(58,46);m=S.m;q=S.q
    m.bus('pad',.60,0,.45,0,hpf=70,cho=.35);m.bus('str',.42,0,.6,0,hpf=130);m.bus('th',.95,0,.55,.24,hpf=170);m.bus('ce',.66,-.12,.5,.06);m.bus('pn',.62,.1,.5,.16,hpf=110);m.bus('cho',.78,0,.8,0,hpf=170);m.bus('rad',1,0,.10,0);m.bus('mo',.34,-.35,.35,.3);m.bus('sub',.5,0,.05,0)
    C1=['G2 D3 Bb3 D4 F4','F2 D3 Bb3 D4 G4','Eb2 Bb2 G3 D4 G4','D2 A2 G3 C4 E4','C2 G2 Eb3 Bb3 D4','Bb1 F2 D3 Bb3 D4','A1 Eb2 G3 C4 Eb4','D2 A2 F#3 C4 D4','G1 D2 Bb3 D4 G4','F2 C3 Bb3 D4 F4','Eb2 Bb2 G3 Bb3 Eb4','C2 G2 Eb3 G3 C4','Ab1 Eb2 C3 G3 C4','D2 G2 Bb3 D4 G4','D2 A2 F#3 C4 Eb4','G1 D2 Bb3 D4 A4']
    M=[seqp(x) for x in ('0,G4,1 1,D5,3','0,C5,2 2,A4,1 3,Bb4,1','0,G4,3 3,A4,.5 3.5,Bb4,.5','0,A4,3.5','0,Eb5,2.5 2.5,D5,.5 3,C5,1','0,D5,2 2,Bb4,1 3,G4,1','0,C5,1.5 1.5,Bb4,.5 2,A4,1 3,Eb4,1','0,F#4,3.4','0,G4,1 1,G5,3','0,F5,2 2,D5,1 3,Bb4,1','0,Eb5,1.5 1.5,F5,.5 2,G5,2','0,Eb5,2 2,C5,1.8','0,C5,1 1,Eb5,1 2,Ab5,1.5 3.5,G5,.5','0,G5,1 1,D5,3','0,C5,1.5 1.5,Bb4,.5 2,A4,1 3,F#4,1','0,G4,3.6')]
    MO={'Q':'--.-','S':'...','T':'-','7':'--...','D':'-..','E':'.'}
    def morse(t,s,v=.3,u=.075):
        for ch in s:
            for x in MO.get(ch,''):
                L=u if x=='.' else 3*u;n=int((L+.01)*SR);w=np.sin(2*np.pi*741*np.arange(n)/SR)*cos_env(n,.004,.006)*v;m.put('mo',t,[f32(w)]*2);t+=L+u
            t+=2*u+(4*u if ch==' ' else 0)
    def chord(b,c,lv,st=True):
        n=Ns(c)
        for x in n: m.put('pad',S.T(b)-.15,pad(x,4*q,lv,.9,1.6,520,.35,.7,1 if x>50 else 0))
        m.put('sub',S.T(b),pad(n[0] if n[0]>33 else n[0]+12,4*q,lv*.9,.4,1.,150,0,.6,3))
        if st:
            for x in n[2:]: m.put('str',S.T(b)-.1,strings(x,4*q,lv*.85,.9,1.6,.75))
    def sing(b,rng_,v,oc=0):
        nt=[]
        for i in rng_:
            for a,n,d in M[i]: nt.append((S.T((i-rng_[0])*4+a),d*q*(.94 if a+d>=3.4 else 1.01),n+oc,v+(.06 if d>=2 else 0)))
        m.put('th',S.T(b),theremin(nt,.075,30))
    for i,c in enumerate((C1[0],C1[2],C1[4],C1[7])): chord(i*4,c,.30+.03*i,i>1)
    morse(.8,'QST QST',.34);morse(S.T(8),'DE ST7',.28)
    b=16
    for i in range(16): chord(b+i*4,C1[i],.40)
    sing(b,range(0,8),.60);sing(b+32,range(8,16),.66)
    b=80;Ce=[seqp(x) for x in ('0,G2,1 1,D3,3','0,C3,2 2,A2,1 3,Bb2,1','0,G2,2 2,Bb2,1 3,D3,1','0,Eb3,3 3,D3,1','0,C3,2 2,Eb3,1 3,G3,1','0,F#3,3.6')]
    for i,k in enumerate((0,2,8,10,11,7)):
        chord(b+i*4,C1[k],.38,i>2)
        for a,n,d in Ce[i]: m.put('ce',S.T(b+i*4+a),cello(n+12,d*q,.58,.16,.4))
    morse(S.T(82),'QST',.26);morse(S.T(94),'ST7',.24)
    b=104
    for i in range(16):
        chord(b+i*4,C1[i],.46);n=Ns(C1[i]);p=[0,2,3,4,3,2,3,2]
        for k in range(8): m.put('pn',hum(S.T(b+(i*4)+k*.5)),piano(n[p[k]]+(12 if k and n[p[k]]<62 else 0),(4-k*.5)*q*.9,.34+.06*(k==0)))
        if i>=8:
            for x in n[2:]: m.put('cho',S.T(b+i*4)-.1,choir(x+(12 if x<58 else 0),4*q,.44,'a',.7,1.3))
        if i%2: 
            for a,x,d in [(z[0],z[1],z[2]) for z in M[i]][:1]: m.put('ce',S.T(b+i*4),cello(x-12,3.6*q,.40,.3,.6))
    sing(b,range(0,8),.62);sing(b+32,range(8,16),.70)
    b=168
    for i,k in enumerate((0,2,4,0)): chord(b+i*4,C1[k],.36-.05*i,i<2)
    m.put('th',S.T(b),theremin([(0,1.9*q,N('G4'),.44),(2*q,3.6*q,N('D5'),.42),(6*q,1.9*q,N('C5'),.36),(8*q,1.9*q,N('A4'),.32),(10*q,5*q,N('Bb4'),.30)],.09,32));morse(S.T(b+9),'QST DE ST7',.26)
    T=S.T(184);m.put('rad',0,noise(T,.030,1500,2.6,1.5,6,1.2,.05));m.put('rad',0,noise(T,.012,3300,5,3,6,1.4,.09))
    return m.master(rt=3.9,damp=.44,size=1.5,pre=.026,revg=.95,dt=q*.5,dfb=.36,dlp=2300,fade=7,lufs=-17,hiss=.0014,wow=.10,warm=1.1,air=3.5)

# 7 极光 ————————————————————————————————
def t7():
    S=Song(84,70);m=S.m;q=S.q
    m.bus('gl',.70,0,.6,.05,hpf=130);m.bus('pad',.52,0,.55,0,hpf=90,cho=.45);m.bus('b1',.46,-.38,.6,.45,hpf=300);m.bus('b2',.40,.40,.6,.42,hpf=300);m.bus('ar',.40,0,.4,.5,hpf=160);m.bus('cho',.85,0,.9,.05,hpf=220);m.bus('bs',.62,0,.12,0);m.bus('kk',.6,0,.12,0,lpf=900);m.bus('sh',.22,0,.4,.1);m.bus('ld',.62,0,.6,.35,hpf=200);m.bus('air',1,0,.5,0)
    C=[('D2','A2 E3 C#4 F#4','F#5 G#5 A5 C#6 E6'),('B1','F#2 A2 D3 E3','F#5 A5 B5 D6 E6'),('G1','D2 F#3 A3 B3','F#5 A5 B5 C#6 D6'),('A1','E2 B2 D3 F#3','E5 F#5 A5 B5 D6'),('E2','B2 D3 G3 F#4','F#5 G5 B5 D6 E6'),('G1','D2 B2 F#3 A3','D5 F#5 A5 B5 C#6'),('F#1','C#2 E3 A3 C#4','E5 A5 B5 C#6 E6'),('A1','E2 C#3 G3 A3','E5 G5 A5 C#6 E6')]
    LD=[seqp(x) for x in ('0,F#4,6 6,G#4,2 8,A4,7.5','0,D5,5 5,C#5,3 8,B4,7.5','0,A4,4 4,B4,4 8,F#4,7.5','0,E4,4 4,F#4,4 8,B4,7.5','0,G4,6 6,A4,2 8,B4,7.5','0,D5,4 4,F#5,4 8,E5,7.5','0,C#5,6 6,B4,2 8,A4,7.5','0,G4,4 4,A4,4 8,E5,7')]
    for s in range(16):
        b=s*16;r,vo,hi=C[s%8];vo=Ns(vo);hi=Ns(hi);r=N(r);lv=np.sin(np.pi*min(1,(s+1.5)/12)*.5) if s<13 else .8
        for n in vo: m.put('gl',S.T(b)-.4,glass(n+12,16*q,.34+.16*lv,2.6,3.6));m.put('pad',S.T(b)-.3,pad(n,16*q,.34*lv+.08,2.2,3.,460+700*lv,.6))
        m.put('bs',S.T(b)-.05,pad(r+12 if r<32 else r,15.5*q,.62*lv+.12,.5,1.6,210,.1,.7,3))
        for k in range(64):
            if k%5==0 and s>0: m.put('b1',S.T(b+k*.25),bell(hi[(k//5*2+s)%5],1.4,.30+.16*lv,1.4142 if s%2 else 3.01,2.2,1.5))
            if k%7==3 and s>1: m.put('b2',S.T(b+k*.25),bell(hi[(k//7*3+2)%5]-12*(k%2),1.4,.30+.14*lv,2.756,1.7,1.3))
            if 4<=s<14 and k%2==0: ch=[r+24]+[n+12 for n in vo];m.put('ar',S.T(b+k*.25),arp(ch[[0,2,4,1,3,2,4,3][(k//2)%8]],.14,.44+.1*(k%8==0),500+1500*lv*(.5+.5*np.sin(k/64*np.pi)),.5,.22))
        if 5<=s<14:
            for k in range(16):
                if k%4==0: m.put('kk',S.T(b+k),kick(.60,82,44,.22));m.put('kk',S.T(b+k+.75),kick(.34,82,44,.18))
                if s>7: m.put('sh',S.T(b+k+.5),hat(.24,.05,8800))
        if s>=6 and s<15:
            for n in vo[-3:]: m.put('cho',S.T(b)-.3,choir(n+12+(12 if n<50 else 0),16*q,.30+.14*lv,'a',2.4,3.))
        if s in (4,5,6,7,8,9,10,11,12,13):
            nt=[(S.T(a),d*q*.96,n+(12 if s>=8 else 0),.42+.12*lv) for a,n,d in LD[s%8]];m.put('ld',S.T(b),theremin(nt,.11,20,.55))
    b=256
    for n in Ns('D3 A3 E4 F#4 C#5'): m.put('gl',S.T(b)-.4,glass(n,14*q,.42,2.,7.))
    for n in Ns('D2 A2 F#3'): m.put('pad',S.T(b),pad(n,14*q,.30,2,6,500))
    for k,n in enumerate(Ns('F#6 C#6 A5 E6 G#5 F#5')): m.put('b1',S.T(b+k*1.75),bell(n,2,.34-.03*k,1.4142,2,2.4))
    m.put('air',0,noise(S.T(280),.012,2200,.5,6,10,1.2,.05))
    return m.master(rt=5.8,damp=.32,size=1.8,pre=.02,revg=.95,dt=q*.75,dfb=.5,dlp=4200,fade=8,lufs=-17,hiss=.0004,warm=.6,air=2.5)

# 8 巨环 ————————————————————————————————
def t8():
    S=Song(60,41);m=S.m;q=S.q
    m.bus('cho',1.15,0,.72,0,hpf=75);m.bus('br',.66,0,.55,0,hpf=45);m.bus('str',.58,0,.55,0,hpf=70);m.bus('vln',.50,.06,.6,0,hpf=190);m.bus('dr',1.0,0,.42,0,hpf=30);m.bus('bl',.46,.1,.8,.1,hpf=130);m.bus('org',.40,0,.4,0,hpf=34);m.bus('mt',.4,0,.7,.1,hpf=200)
    A=[('0,G4,2 2,C5,1 3,D5,1','Eb4 C4 C3 C2'),('0,Eb5,3 3,D5,1','C4 Ab3 Ab2 Ab1'),('0,Bb4,2 2,Eb5,1 3,F5,1','G4 Bb3 G2 G1'),('0,D5,3 3,C5,1','F4 Bb3 Bb2 Bb1'),('0,C5,2 2,F5,1 3,Eb5,1','Ab4 C4 F2 F1'),('0,Eb5,2 2,C5,2','G4 C4 G2 G1'),('0,C5,2 2,B4,2','F4 D4 G2 G1'),('0,C5,4','Eb4 G3 C3 C2')]
    B=[('0,G5,2 2,F5,1 3,Eb5,1','Bb4 G4 Eb3 Eb2'),('0,F5,3 3,D5,1','Bb4 F4 D3 D2'),('0,Eb5,2 2,D5,1 3,C5,1','G4 Eb4 C3 C2'),('0,D5,3 3,Bb4,1','G4 D4 G2 G1'),('0,C5,1 1,D5,1 2,Eb5,2','Ab4 Eb4 Ab2 Ab1'),('0,F5,2 2,Eb5,1 3,C5,1','Ab4 C4 F2 F1'),('0,D5,2 2,F5,2','C5 G4 G2 G1'),('0,G5,4','B4 D4 G2 G1')]
    def phrase(b,P,cho=0,br=0,st=0,vl=0,v='o',lv=.5,dbl=False):
        for i,(s,rest) in enumerate(P):
            s=seqp(s);r=Ns(rest);t=b+i*4
            for k,n in enumerate(r):
                if cho and k<3: m.put('cho',S.T(t)-.12,choir(n if n>40 else n+12,4*q,cho,v,.4,.8))
                if br and k>0: m.put('br',S.T(t)-.03,brass(n,3.9*q,br*(1 if k<3 else .85),.16,.5))
                if st: m.put('str',S.T(t)-.12,strings(n,4*q,st*(1 if k<3 else 1.1),.45,.8,.85))
            m.put('org',S.T(t),pad(r[-1]+(12 if r[-1]<31 else 0),4*q,lv*.8,.3,.9,170,0,.6,3))
            for a,n,d in s:
                if cho: m.put('cho',S.T(t+a)-.10,choir(n,d*q,cho*1.12,v,.22,.55));(m.put('cho',S.T(t+a)-.10,choir(n-12,d*q,cho*.8,v,.25,.55)) if dbl else None)
                if br: m.put('br',S.T(t+a)-.02,brass(n-12,d*q,br*.95,.09,.35));(m.put('br',S.T(t+a)-.02,brass(n,d*q,br*.62,.09,.35)) if dbl else None)
                if vl: m.put('vln',S.T(t+a)-.06,strings(n+(12 if dbl else 0),d*q,vl,.16,.5,1.15))
    def roll(b,d,m0,v0,v1):
        n=int(d*S.q*13)
        for i in range(n): u=i/n;m.put('dr',S.T(b)+u*d*S.q+rg.normal(0,.004),drum(m0,v0+(v1-v0)*u**1.6,.8,.16))
    def tub(b,n,v=.5):
        f=hz(n);k=int(6*SR);L,R=modal(k,f*np.array([.5,1,1.19,1.5,2,2.52,3.0,4.1,5.4]),[.35,.8,.35,.3,.45,.2,.16,.1,.06],np.array([3.4,2.8,1.9,1.4,1.7,.9,.7,.4,.25]),spread=.3);e=cos_env(k,.003,1.)*v;m.put('bl',S.T(b),[f32(L*e),f32(R*e)])
    for i in range(4):
        m.put('dr',S.T(i*4),drum(36,.62+.06*i,1.6,.25));m.put('dr',S.T(i*4+2.5),drum(36,.34,1.2,.2));m.put('dr',S.T(i*4+3),drum(36,.46,1.4,.2));m.put('org',S.T(i*4),pad(36,4*q,.42,.8,1.2,190,.1,.7,3))
        for n in Ns('C2 G2'): m.put('str',S.T(i*4),strings(n,4*q,.24+.05*i,.9,1.,.5,.4))
        if i%2==0: tub(i*4,60,.46)
    m.put('br',S.T(8),brass(N('C3'),2*q,.34,.3,.6));m.put('br',S.T(10),brass(N('G3'),1*q,.38,.12,.4));m.put('br',S.T(11),brass(N('F3'),1*q,.36,.12,.4));m.put('br',S.T(12),brass(N('D3'),2*q,.36,.14,.4));m.put('br',S.T(14),brass(N('Eb3'),2*q,.36,.14,.8))
    phrase(16,A,cho=.50,st=.30,v='o',lv=.44);[m.put('dr',S.T(16+i*4),drum(36 if i%2==0 else 31,.34,1.4,.18)) for i in range(8)]
    phrase(48,A,br=.52,st=.46,lv=.52);[(m.put('dr',S.T(48+i*4),drum((36,32,31,34,29,31,31,36)[i],.58,1.4,.25)),m.put('dr',S.T(48+i*4+3),drum((36,32,31,34,29,31,31,36)[i],.34,1.,.2))) for i in range(8)];roll(76,3.8,31,.12,.6);tub(48,60,.5);tub(64,65,.4)
    phrase(80,B,cho=.62,st=.52,vl=.50,v='a',lv=.5);[m.put('dr',S.T(80+i*4),drum((39,38,36,31,32,29,31,31)[i],.52,1.4,.22)) for i in range(8)];roll(107,5,31,.15,1.);tub(80,63,.5);tub(96,68,.42)
    phrase(112,A,cho=.74,br=.62,st=.60,vl=.60,v='a',lv=.62,dbl=True)
    for i in range(8): d=(36,32,31,34,29,31,31,36)[i];[m.put('dr',S.T(112+i*4+a),drum(d,v,1.4,.3)) for a,v in ((0,.92),(1.5,.40),(2,.62),(3,.52),(3.5,.4))];tub(112+i*4,(60,68,67,70,65,67,67,72)[i],.52)
    for i in (0,4): m.put('mt',S.T(112+i*4),metal(310,.55,4.2,11,40,2.6))
    for k,n in enumerate(Ns('C2 G2 C3 E3 G3 C4 E4 G4 C5')):
        m.put('cho',S.T(144)-.1,choir(max(n,43),15*q,.56,'a',.6,4.));m.put('str',S.T(144)-.1,strings(n,15*q,.44,.7,4.5,.9))
        if k<6: m.put('br',S.T(144),brass(n,7*q,.50,.2,3.))
    m.put('dr',S.T(144),drum(36,.95,2.4,.3));tub(144,60,.6);tub(148,64,.44);tub(152,67,.36);tub(158,60,.3);roll(145,6,36,.35,.08)
    m.put('org',S.T(144),pad(36,16*q,.5,.5,5,190,0,.7,3))
    return m.master(rt=5.0,damp=.40,size=1.75,pre=.034,revg=.92,dt=.5,dfb=.2,fade=6,lufs=-16,warm=1.,air=4.5)

# 9 茶歇 ————————————————————————————————
def t9():
    S=Song(150,107,3);m=S.m;q=S.q
    m.bus('ac',.50,-.08,.22,.03,hpf=150);m.bus('a2',.26,.28,.24,.03,hpf=170);m.bus('pz',.52,0,.20,0,hpf=48);m.bus('ch',.62,.14,.24,0,hpf=130);m.bus('gk',.34,.2,.38,.12,hpf=300);m.bus('pn',.56,-.2,.28,.05,hpf=120);m.bus('tk',.34,.15,.18,0);m.bus('cl',.42,.05,.3,.05,hpf=140);m.bus('nz',1,0,0,0)
    K={'G':('G2 D2','B3 D4 G4'),'Am':('A2 E2','C4 E4 A4'),'D7':('D2 A2','C4 F#4 A4'),'G7':('G2 D2','B3 F4 G4'),'C':('C2 G2','C4 E4 G4'),'Cm':('C2 G2','C4 Eb4 G4'),'G/D':('D2 B2','B3 D4 G4'),'Em':('E2 B2','B3 E4 G4'),'B7':('B1 F#2','A3 D#4 F#4'),'Ds':('D2 A2','C4 E4 A4'),'Ao':('A2 Eb2','C4 Eb4 A4'),'Gm':('G2 D2','Bb3 D4 G4'),'Eb':('Eb2 Bb2','Bb3 Eb4 G4'),'Bb':('Bb1 F2','Bb3 D4 F4'),'F7':('F2 C2','A3 Eb4 F4')}
    HA='G G Am D7 D7 D7 G G G G7 C Cm G/D D7 G G'.split();HB='Em Em Am Am B7 B7 Em Em C C G G Am D7 Ds D7'.split();HC='Gm Gm Eb Eb F7 F7 Bb Bb Cm Cm Gm Gm Ao D7 Ds D7'.split()
    MA='0,B4,2 2,D5,1|0,G5,2 2,F#5,1|0,E5,1 1,C5,1 2,A4,1|0,F#4,3|0,A4,2 2,C5,1|0,E5,2 2,D5,1|0,B4,3|1,D5,1 2,D#5,1|0,D5,2 2,B4,1|0,F5,2 2,D5,1|0,E5,1 1,G5,1 2,C6,1|0,Eb5,2 2,G5,1|0,D5,1 1,G5,1 2,B5,1|0,A5,2 2,F#5,1|0,G5,3|'.split('|')
    MB='0,E5,1 1,F#5,1 2,G5,1|0,B5,3|0,A5,1 1,G5,1 2,E5,1|0,C5,3|0,D#5,1 1,F#5,1 2,A5,1|0,C6,2 2,B5,1|0,G5,3|0,E5,3|0,G5,2 2,E5,1|0,C5,2 2,E5,1|0,D5,2 2,B4,1|0,G4,3|0,A4,1 1,C5,1 2,E5,1|0,D5,2 2,C5,1|0,A4,3|0,D5,1 1,C5,1 2,A4,1'.split('|')
    MC='0,D5,1.5 1.5,G5,1.5|0,Bb4,3|0,G4,1 1,Bb4,1 2,Eb5,1|0,D5,3|0,C5,1.5 1.5,F5,1.5|0,A4,3|0,Bb4,1 1,D5,1 2,F5,1|0,D5,3|0,Eb5,1 1,D5,1 2,C5,1|0,G5,2 2,Eb5,1|0,D5,1 1,C5,1 2,Bb4,1|0,G4,3|0,A4,1 1,C5,1 2,Eb5,1|0,D5,2 2,F#5,1|0,A5,3|0,F#5,1 1,E5,1 2,D5,1'.split('|')
    def sec(b,H,M,inst='ac',v=.5,gk=False,harm=False,ch=True,cnt=False):
        for i,(h,x) in enumerate(zip(H,M)):
            t=b+i*3;lo,vo=K[h];lo=Ns(lo);vo=Ns(vo);m.put('pz',hum(S.T(t),.004),upright(lo[i%2],1.6*q,.72))
            if ch:
                for k in (1,2):
                    for n in vo: m.put('ch',hum(S.T(t+k),.005),pizz(n,.3,.34+.04*(k==1),.32))
            m.put('tk',S.T(t+1),tick(.20,2600));m.put('tk',S.T(t+2),tick(.14,3100))
            for a,n,d in (seqp(x) if x else []):
                sw=.02 if a else 0
                if inst=='ac': m.put('ac',hum(S.T(t+a),.006)+sw,accordion(n,d*q*.93,v+.06*(a==0)))
                elif inst=='pn': m.put('pn',hum(S.T(t+a),.006),piano(n,d*q*1.0,v,1.3));m.put('pn',hum(S.T(t+a),.006),piano(n+12,d*q*1.,v*.7,1.3))
                else:
                    y=cello(n-12,d*q*.98,v,.07,.18,13);m.put('cl',S.T(t+a),y)
                if gk: m.put('gk',hum(S.T(t+a),.004),celesta(n+12,.6,.40))
                if harm: c=[z for z in vo+[z+12 for z in vo] if z<n-2];m.put('a2',S.T(t+a)+sw,accordion(c[-1],d*q*.9,v*.7)) if c else None
            if cnt and i%2==0:
                for k,n in enumerate((vo[0]+12,vo[1]+12,vo[2]+12)): m.put('gk',S.T(t+k*.5+1.5),celesta(n,.5,.20))
    for i in range(4): h=('G','D7','G','D7')[i];lo,vo=K[h];m.put('pz',S.T(i*3),upright(Ns(lo)[0],1.6*q,.7));[m.put('ch',S.T(i*3+k),pizz(n,.3,.36,.32)) for k in (1,2) for n in Ns(vo)]
    sec(12,HA,MA,'ac',.46);sec(60,HA,MA,'ac',.52,gk=True,harm=True);sec(108,HB,MB,'cl',.60,cnt=True);sec(156,HA,MA,'pn',.52,cnt=True);sec(204,HC,MC,'ac',.48,harm=True);sec(252,HA,MA,'ac',.56,gk=True,harm=True,cnt=True)
    b=300
    for i,(h,x) in enumerate(zip('Cm Cm G/D G/D Am D7'.split(),('0,Eb5,2 2,G5,1','0,C6,3','0,B5,2 2,G5,1','0,D5,3','0,E5,1 1,C5,1 2,A4,1','0,F#4,3'))):
        rit=1+i*.05;sec(b+i*3,[h],[x],'ac',.44)
    for k,n in enumerate(Ns('G2 D3 B3 D4 G4 B4 G5')): m.put('ch',S.T(b+18)+k*.07,pizz(n,1,.5,1.2));m.put('ac',S.T(b+18)+.1,accordion(n,3*q,.22)) if k>2 else None
    m.put('gk',S.T(b+20),celesta(N('G6'),1,.4));m.put('gk',S.T(b+21),celesta(N('B6'),1,.3))
    return m.master(rt=1.35,damp=.5,size=.9,pre=.010,revg=.9,dt=q,dfb=.18,fade=4,lufs=-17,wow=.14,hiss=.0010,warm=1.3)

# 10 暴风雪 ————————————————————————————————
def t10():
    S=Song(138,96);m=S.m;q=S.q
    m.bus('os',.62,-.10,.30,.05,hpf=130);m.bus('o2',.46,.28,.34,.05,hpf=200);m.bus('lo',.74,0,.18,0,hpf=42);m.bus('dr',.9,0,.34,0,hpf=36);m.bus('kk',.6,0,.05,0);m.bus('br',.62,0,.45,0,hpf=50);m.bus('cho',.95,0,.65,0,hpf=130);m.bus('hi',.46,.05,.55,.08,hpf=240);m.bus('tk',.36,.1,.2,.08);m.bus('wd',1,0,.35,0);m.bus('mt',.36,0,.6,.1,hpf=240)
    PR=[('D2','D4 F4 A4 D5'),('D2','D4 F4 A4 E5'),('Bb1','D4 F4 Bb4 D5'),('Bb1','D4 F4 A4 C5'),('G1','D4 G4 Bb4 D5'),('G1','D4 G4 A4 Bb4'),('A1','E4 A4 C#5 E5'),('A1','E4 G4 C#5 E5')]
    PM=[0,1,2,1,3,1,2,1,0,1,2,3,2,1,2,1];ML=[seqp(x) for x in ('0,D4,3 3,A4,3 6,G4,1 7,E4,1','0,F4,6 6,E4,1 7,F4,1','0,D4,3 3,Bb4,3 6,A4,1 7,F4,1','0,C5,6 6,Bb4,1 7,A4,1','0,G4,3 3,D5,3 6,C5,1 7,Bb4,1','0,A4,4 4,Bb4,2 6,G4,2','0,E5,3 3,C#5,3 6,A4,2','0,C#5,4 4,E5,3.5')]
    sp=lambda n,v:strings(n,.085,v,.012,.13,1.35,0,6)
    for bar in range(92):
        b=bar*4;r,vo=PR[(bar//2)%8];r=N(r);vo=Ns(vo);sec=bar//16;brk=48<=bar<60;lv=min(1,.45+bar/40) if bar<48 else (.45+.55*(bar-48)/12 if brk else 1.);end=bar>=88
        if not end:
            for i in range(8 if (bar<8 or (brk and bar<54)) else 16):
                st=.5 if (bar<8 or (brk and bar<54)) else .25;n=vo[PM[(i*(2 if st==.5 else 1))%16]];v=(.50+.22*(i%4==0))*(.55+.45*lv)
                m.put('os',hum(S.T(b+i*st),.003),sp(n,v))
                if bar>=16 and not brk and i%2==0: m.put('o2',hum(S.T(b+i*st),.003),sp(n-12 if i%4 else n+12,v*.8))
        if bar>=4 and not end:
            for i,(a,v) in enumerate(((0,.9),(1.5,.6),(2,.7),(3.5,.62)) if not brk else ((0,.8),)): m.put('lo',S.T(b+a),cello(r+12 if r<31 else r+12,(.42 if i else 1.3)*q,v*(.55+.4*lv),.02,.14,0));m.put('lo',S.T(b+a),bass(r+12,.34*q,v*.5,340,.4,.12,.7))
        if bar>=8 and not end:
            H=((0,38,.9),(.75,38,.45),(1.5,33,.7),(2.5,38,.62),(3,45,.5),(3.5,33,.72)) if not brk else ((0,33,.8),)
            for a,n,v in H: m.put('dr',hum(S.T(b+a),.004),drum(n,v*(.45+.5*lv),.55 if n>40 else .9,.42))
            if bar%8==7:
                for i in range(8): m.put('dr',S.T(b+2+i*.25),drum(45-i//2*2,.4+.07*i,.5,.5))
        if bar>=16 and not brk and not end:
            for i in range(8): m.put('tk',S.T(b+i*.5),tick(.34 if i%2 else .2,2900))
            m.put('kk',S.T(b),kick(.7));m.put('kk',S.T(b+2),kick(.6))
        if bar%2==0 and (24<=bar<48 or 64<=bar<88):
            for a,n,d in ML[(bar//2)%8]:
                m.put('br',S.T(b+a),brass(n-12,d*q,.60,.05,.3))
                if bar>=32: m.put('hi',S.T(b+a)-.03,strings(n+12,d*q,.56,.09,.4,1.2))
                if bar>=72: m.put('cho',S.T(b+a)-.06,choir(n+(12 if n<62 else 0),d*q,.60,'a',.12,.5))
        if bar%2==0 and (bar>=40 or 8<=bar<16):
            for n in vo[:3]: m.put('cho',S.T(b)-.1,choir(n-12 if bar<60 else n,8*q,.36+.2*lv,'o' if bar<64 else 'a',.5,.9))
        if brk and bar%2==0:
            for n in vo[1:]: m.put('hi',S.T(b),strings(n+12,8*q,.30,1.2,1.2,.9))
        if bar in (16,32,64,80): m.put('mt',S.T(b),metal(420,.7,3.6,19,44,3.))
    b=368
    for n in Ns('D2 A2 D3 F3 A3 D4 A4'): m.put('br',S.T(b),brass(max(n,38),3*q,.62,.04,1.4));m.put('cho',S.T(b),choir(max(n,45),6*q,.56,'a',.1,3.5));m.put('hi',S.T(b),strings(n+12,8*q,.40,.1,4.))
    m.put('dr',S.T(b),drum(26,1.,2.2,.5));m.put('mt',S.T(b),metal(420,.7,4.,19,44,3.))
    T=S.T(384);m.put('wd',0,noise(T,.085,480,1.1,3,7,1.6,.09));m.put('wd',0,noise(T,.030,1150,7,3,7,1.5,.13))
    return m.master(rt=2.7,damp=.42,size=1.4,revg=.85,dt=q*.75,dfb=.3,fade=5,lufs=-15.5,warm=.7,air=4.)

META=[('01-chenguang','混凝土晨光',t1),('02-saomiaoxian','扫描线',t2),('03-yeban','夜班',t3),('04-xueyuan','雪原',t4),('05-sihaojizu','四号机组',t5),('06-duanbo','短波',t6),('07-jiguang','极光',t7),('08-juhuan','巨环',t8),('09-chaxie','茶歇',t9),('10-baofengxue','暴风雪',t10)]
if __name__=='__main__':
    OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','audio','');os.makedirs(OUT,exist_ok=True)
    for i in map(int,sys.argv[1:]):
        f,n,fn=META[i-1];rg=np.random.default_rng(100+i);import inst;inst.rg=rg;globals()['rg']=rg;a=time.time();print(f,n,flush=True);O=fn();b=time.time();sz=save(O,OUT+f+'.mp3',n);print(f'  合成 {b-a:.0f}s  {sz/1e6:.2f} MB  {len(O[0])/SR:.1f}s',flush=True)

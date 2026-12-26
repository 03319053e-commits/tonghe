# 后九首：三首夜班味道的（凌晨三点、第六杯、暖气片），三首扫描线味道的（相位、回波、数据链路），三首拍子复杂的（雪的算术、轨道、季风）
from inst import *
from song import Song,lead,seqp
def crackle(m,name,sec,dens=6,v=.045):
    n=int(sec*SR);x=Z(n);k=rg.integers(0,n-400,int(sec*dens))
    for i in k: x[i:i+40]+=f32(rg.normal(0,1,40)*np.exp(-np.arange(40)/6)*rg.random()**3*v)
    y=lp(x,6500);m.put(name,0,[y,np.roll(y,3000)])

# 11 凌晨三点 ———— 降 D 大调慢板，单簧管、颤音琴、大提琴
def t11():
    S=Song(62,44,swing=.62);m=S.m;q=S.q
    m.bus('rh',.78,-.10,.24,.06,hpf=115,cho=.28);m.bus('bs',.92,0,.05,0,lpf=1800);m.bus('kk',.5,0,.06,0,lpf=1500);m.bus('br',.40,.10,.24,0);m.bus('ht',.20,.22,.14,0);m.bus('cl',.66,.10,.44,.12,hpf=140);m.bus('vb',.56,-.20,.42,.18,hpf=170);m.bus('ce',.50,.0,.45,.04,hpf=70);m.bus('st',.34,0,.6,0,hpf=170);m.bus('rd',.30,.35,.5,.10,hpf=200);m.bus('nz',1,0,0,0)
    CH={'Db':('F3 Ab3 C4 Eb4','Db2','Ab2'),'Cm':('Eb3 Gb3 Bb3 C4','C2','Gb2'),'F7':('Eb3 Gb3 A3 C4','F1','C2'),'Bbm':('Ab3 Bb3 Db4 F4','Bb1','F2'),'Bbm/Ab':('F3 Ab3 Bb3 Db4','Ab1','Eb2'),'Gb':('F3 Ab3 Bb3 Db4','Gb1','Db2'),'Gbm':('Gb3 A3 Db4 Eb4','Gb1','Db2'),'Fm':('C3 Eb3 Ab3 Eb4','F1','C2'),'Bb7':('D3 Ab3 B3 F4','Bb1','F2'),'Ebm':('Gb3 Bb3 Db4 F4','Eb2','Bb1'),'Ab':('Gb3 Bb3 C4 F4','Ab1','Eb2'),'Ab7':('Gb3 A3 C4 Eb4','Ab1','Eb2'),
        'A':('C#3 E3 G#3 B3','A1','E2'),'F#m':('G#3 A3 C#4 E4','F#1','C#2'),'Bm':('A3 B3 D4 F#4','B1','F#2'),'Es':('D3 A3 B3 C#4','E2','B1'),'E7':('D3 G#3 B3 F4','E2','B1'),'C#m':('E3 G#3 B3 D#4','C#2','G#1')}
    A=['Db','Cm F7','Bbm','Bbm/Ab','Gb','Gbm','Fm Bb7','Ebm Ab'];B=['A','F#m','Bm','Es E7','C#m','F#m','Ebm','Ebm Ab7']
    M1=[seqp(x) for x in ('.5,F4,.5 1,Ab4,.5 1.5,C5,1.5 3,Bb4,.5 3.5,Ab4,.5','0,Gb4,1.5 1.5,F4,.5 2,A4,1 3,Gb4,1','0,F4,1.5 1.5,Bb4,.5 2,C5,.5 2.5,Db5,1.5','0,C5,2 2.5,Bb4,.5 3,F4,1','.5,Bb4,.5 1,Db5,.5 1.5,F5,1.5 3,Eb5,.5 3.5,Db5,.5','0,Eb5,1.5 1.5,Db5,.5 2,A4,2','0,Ab4,1.5 1.5,C5,.5 2,B4,1 3,Ab4,1','0,Bb4,1 1,Ab4,1 2,F4,1.8')]
    M2=[seqp(x) for x in ('0,C5,1 1.5,Eb5,.5 2,F5,1 3,Ab5,1','0,Gb5,1.5 1.5,Eb5,.5 2,C5,1 3,A4,1','0,Bb4,.5 .5,Db5,.5 1,F5,1.5 2.5,C5,1.5','0,Db5,1 1,C5,.5 1.5,Bb4,.5 2,F4,2','.5,Db5,.5 1,F5,.5 1.5,Ab5,1 2.5,Gb5,.5 3,F5,1','0,Eb5,2 2.5,A4,.5 3,Db5,1','0,C5,1.5 1.5,Ab4,.5 2,D5,1 3,B4,1','0,Bb4,1 1,Gb4,.5 1.5,F4,.5 2,Eb4,2')]
    MB=[seqp(x) for x in ('0,E5,2 2,C#5,1 3,B4,1','0,G#4,1.5 1.5,B4,.5 2,C#5,2','0,D5,1.5 1.5,C#5,.5 2,A4,1 3,F#4,1','0,A4,2 2,G#4,1 3,F4,1','0,G#4,2 2,B4,2','0,C#5,1.5 1.5,B4,.5 2,G#4,2','0,F4,1 1,Ab4,1 2,Bb4,1 3,Db5,1','0,Db5,2 2,C5,1 3,A4,1')]
    CC=[seqp(x) for x in ('0,A2,2 2,E3,2','0,F#3,3 3,E3,1','0,D3,2 2,F#3,2','0,B2,2 2,D3,2','0,C#3,2 2,E3,2','0,A2,2 2,C#3,2','0,Eb3,2 2,Db3,2','0,Db3,2 2,C3,2')]
    def bar(b,ch,lv,i,full=True,roll=0):
        cs=ch.split()
        for j,c in enumerate(cs):
            vo,r,f=CH[c];t0=b+j*2;L=4/len(cs)
            for k,n in enumerate(Ns(vo)):
                m.put('rh',hum(S.T(t0),.006)+k*(.012+roll),rhodes(n,L*q*.96,(.46+.03*k)*lv))
                if len(cs)==1 and i%2: m.put('rh',hum(S.T(b+2.5),.006)+k*.01,rhodes(n,1.3*q,.30*lv))
            if full:
                m.put('bs',hum(S.T(t0),.005),upright(N(r)+(12 if N(r)<29 else 0),min(L,2)*q*.92,.70*lv+.08))
                if len(cs)==1: m.put('bs',hum(S.T(b+2),.005),upright(N(f)+(12 if N(f)<29 else 0),1.5*q,.52*lv+.08))
        if full:
            nx=(i*5)%3
            if nx==1: m.put('bs',S.T(b+3.5),upright(N(CH[cs[-1]][1])+(12 if N(CH[cs[-1]][1])<29 else 0)+(2 if i%2 else -1),.4*q,.40))
            m.put('kk',hum(S.T(b),.004),kick(.36,90,45,.16))
            for k in (1,3): m.put('br',hum(S.T(b+k),.006),brush(.33,.15,2700))
            for k in (0,2): m.put('br',S.T(b+k)+.03,sweep(.17,1.7*q))
            for k in range(4):
                m.put('ht',hum(S.T(b+k),.004),hat(.20 if k%2 else .12,.05,6900))
                if rg.random()<.6: m.put('ht',hum(S.T(b+k+.5),.004),hat(.10,.03,6900))
    def play(b,M,ins,v,up=0,g=1.):
        for a,n,d in M: m.put(*({'cl':lambda:('cl',hum(S.T(b+a),.008)+.01,clar(n+up,d*q*1.03,v+rg.normal(0,.02),.05 if d<1 else .08),g),'vb':lambda:('vb',hum(S.T(b+a),.009),vibes(n+up,d*q,v+rg.normal(0,.03)),g),'ce':lambda:('ce',S.T(b+a)-.03,cello(n+up,d*q,v,.2,.45,12),g)}[ins]()))
    # 暖气片隔一阵敲几下
    for b,seq in ((2,(0,.5,1.5)),(9,(0,.33,.66,1.5)),(40,(0,.5,.75)),(74,(0,1,1.5)),(110,(0,.33,.66)),(146,(0,.5,1.5,2.5)),(163,(0,.33,.66,1.66))):
        for k,a in enumerate(seq): m.put('rd',S.T(b)+a*q,metal(1180+140*(k%2),.34-.03*k,.55,31+k%2,14,1.4))
    b=0
    for i,c in enumerate(('Gb','Gbm','Fm Bb7','Ebm Ab')): bar(i*4,c,.70,i,i>1,.03)
    play(4,seqp('2,A4,1 3,Db5,1'),'vb',.34);play(12,seqp('0,F5,1.5 1.5,Db5,.5 2,C5,2'),'vb',.32)
    b=16
    for i in range(8): bar(b+i*4,A[i],.84,i);play(b+i*4,M1[i],'cl',.52)
    b=48
    for i in range(8):
        bar(b+i*4,A[i],.88,i);play(b+i*4,M2[i],'vb',.50)
        if i in (3,7): play(b+i*4,seqp('2,F4,2') if i==3 else seqp('2.5,C5,.5 3,Bb4,1'),'cl',.36)
    b=80
    for i in range(8):
        bar(b+i*4,B[i],.88,i);play(b+i*4,MB[i],'cl',.56);play(b+i*4,CC[i],'ce',.42)
        for n in Ns(CH[B[i].split()[0]][0])[1:]: m.put('st',S.T(b+i*4)-.2,strings(n,4*q,.30,1.1,1.6,.8,.6))
    b=112
    for i in range(8):
        bar(b+i*4,A[i],.94,i);play(b+i*4,M1[i],'cl',.60)
        for n in Ns(CH[A[i].split()[0]][0])[1:]: m.put('st',S.T(b+i*4)-.2,strings(n+(12 if n<54 else 0),4*q,.32,1.,1.6,.85,.7))
        if i%2: play(b+i*4,[(2+k*.5,n+12,.5) for k,n in enumerate(Ns(CH[A[i].split()[-1]][0])[::-1])],'vb',.28)
        play(b+i*4,seqp('0,F3,2 2,Eb3,2') if i==0 else seqp('0,Gb3,2 2,Eb3,2') if i==1 else seqp('0,Db3,4') if i in (2,4) else seqp('0,Bb2,4') if i==3 else seqp('0,Eb3,2 2,Db3,2') if i==5 else seqp('0,C3,2 2,B2,2') if i==6 else seqp('0,Bb2,2 2,C3,2'),'ce',.36)
    b=144
    for i,c in enumerate(('Gb','Gbm','Db','Gbm','Db','Gbm')): bar(b+i*4,c,.80-.07*i,i,i<4,.03+.01*i)
    play(b,M1[4],'cl',.46);play(b+4,seqp('0,Eb5,2 2,Db5,2'),'cl',.42);play(b+8,seqp('0,C5,3'),'cl',.38);play(b+12,seqp('1,A4,1 2,Db5,2'),'vb',.32);play(b+16,seqp('1,F5,1 2,C6,2'),'vb',.28);play(b+20,seqp('1,A5,1 2,Db6,2'),'vb',.24)
    for k,n in enumerate(Ns('Db2 Ab2 F3 C4 Eb4 Ab4')): m.put('rh',S.T(168)+k*.09,rhodes(n,5*q,.40))
    m.put('bs',S.T(168),upright(N('Db2'),2.4,.55));crackle(m,'nz',S.T(174),7,.05)
    return m.master(rt=1.9,damp=.52,size=1.05,pre=.014,revg=.9,dt=q*.66,dfb=.28,dlp=2300,fade=7,lufs=-17.5,wow=.20,hiss=.0013,warm=1.5)

# 12 第六杯 ———— F 大调波萨诺瓦，尼龙弦吉他、长笛
def t12():
    S=Song(122,76);m=S.m;q=S.q
    m.bus('gt',.80,-.22,.16,.03,hpf=95);m.bus('bs',.90,0,.04,0,lpf=1700);m.bus('sh',.34,.25,.08,0);m.bus('rm',.30,-.12,.20,.03);m.bus('kk',.55,0,.04,0,lpf=1400);m.bus('fl',.58,.10,.36,.14,hpf=200);m.bus('vb',.50,.24,.34,.14,hpf=180);m.bus('rh',.42,.12,.26,.05,hpf=140,cho=.3);m.bus('st',.34,0,.55,0,hpf=190);m.bus('nz',1,0,0,0)
    CH={'F':('E3 A3 C4 G4','F2','C2'),'Em':('E3 G3 Bb3 D4','E2','Bb1'),'A7':('C#3 G3 Bb3 E4','A1','E2'),'Dm':('F3 A3 C4 D4','D2','A1'),'Dm/C':('F3 A3 C4 D4','C2','G1'),'G':('F3 B3 E4 A4','B1','G1'),'Bb':('D3 A3 C4 F4','Bb1','F2'),'Bbm':('Db3 G3 Bb3 F4','Bb1','F2'),'Am':('E3 G3 C4 D4','A1','E2'),'D7':('F#3 C4 Eb4 A4','D2','A1'),'Gm':('F3 Bb3 D4 G4','G1','D2'),'C':('E3 Bb3 D4 A4','C2','G1'),'C7':('E3 Bb3 Db4 Ab4','C2','G1'),
        'Db':('F3 Ab3 C4 Eb4','Db2','Ab1'),'Ebm':('Gb3 Bb3 Db4 F4','Eb2','Bb1'),'Ab':('Gb3 C4 F4 Bb4','Ab1','Eb2'),'Cm':('Eb3 G3 Bb3 C4','C2','G1'),'Fs':('Eb3 Bb3 C4 G4','F2','C2'),'F7':('Eb3 A3 C4 Gb4','F2','C2'),'Eb':('G3 Db4 F4 A4','Eb2','Bb1')}
    A=['F','F','Em','A7','Dm','Dm','Dm/C','G','Bb','Bb','Bbm','Bbm','Am','D7','Gm','C'];B=['Db','Db','Ebm','Ab','Cm','Cm','Fs','F7','Bb','Bb','Eb','Eb','Am','D7','Gm','C7']
    MA=seqp('0,A4,1.5 1.5,C5,1 2.5,E5,1.5 4,D5,.5 4.5,C5,1 5.5,G4,2.4 8,Bb4,1.5 9.5,A4,.5 10,G4,2 12,C#5,1.5 13.5,Bb4,.5 14,A4,2 16,F4,1.5 17.5,A4,1 18.5,E5,1.5 20,D5,1.5 21.5,C5,2.4 24,A4,2 26,F4,2 28,E5,1.5 29.5,D5,.5 30,B4,2 32,D5,1.5 33.5,C5,.5 34,A4,2 36,F4,1 37,A4,1 38,C5,2 40,Db5,3 43,C5,1 44,G4,1.5 45.5,F4,2.4 48,E4,1 49,G4,1 50,C5,2 52,Eb5,1.5 53.5,D5,.5 54,C5,1 55,A4,1 56,Bb4,1.5 57.5,A4,1 58.5,F4,1.5 60,E4,1.5 61.5,D4,2.3')
    MB=seqp('0,F5,3 3,Eb5,1 4,C5,2 6,Ab4,2 8,Gb5,1.5 9.5,F5,1 10.5,Db5,1.5 12,C5,1.5 13.5,F4,2.4 16,Eb5,3 19,D5,1 20,Bb4,2 22,G4,2 24,Eb5,1.5 25.5,D5,.5 26,C5,2 28,Gb4,1.5 29.5,A4,.5 30,C5,2 32,D5,1.5 33.5,F5,1 34.5,A5,1.5 36,G5,1 37,F5,1 38,C5,2 40,A5,2 42,G5,1 43,F5,1 44,Db5,1.5 45.5,C5,.5 46,A4,2 48,G4,1 49,C5,1 50,E5,2 52,F#5,1.5 53.5,Eb5,.5 54,C5,2 56,D5,1.5 57.5,Bb4,.5 58,A4,2 60,Ab4,2 62,Bb4,1 63,G4,1')
    G=[(0,1.2),(1.5,.9),(3,.8)],[(.5,1.2),(2,.9),(3.5,.5)]
    def bar(b,c,lv,i,dr=1.,push=None):
        vo,r,f=CH[c];vo=Ns(vo);r=N(r);f=N(f);r+=12 if r<29 else 0;f+=12 if f<29 else 0
        for a,d in G[i%2]:
            w=vo if not(a>=3 and push) else Ns(CH[push][0])
            for k,n in enumerate(w): m.put('gt',hum(S.T(b+a),.005)+k*.007,guitar(n,d*q,(.50+.02*k)*lv*(1.06 if a in (0,2) else .94)))
        m.put('gt',hum(S.T(b),.004),guitar(r+12,1.4*q,.44*lv));m.put('gt',hum(S.T(b+2),.004),guitar(f+12,1.4*q,.38*lv))
        m.put('bs',hum(S.T(b),.004),upright(r,1.35*q,.72*lv));m.put('bs',S.T(b+1.5),upright(f,.42*q,.44*lv));m.put('bs',hum(S.T(b+2),.004),upright(f,1.35*q,.66*lv));m.put('bs',S.T(b+3.5),upright(N(CH[push][1])+(12 if N(CH[push][1])<29 else 0) if push else r,.42*q,.42*lv))
        if dr:
            for k in range(8): m.put('sh',hum(S.T(b+k*.5),.004),shaker((.30 if k%4==0 else .17 if k%2==0 else .23)*dr,.045))
            for a in ((0,1.5,3) if i%2==0 else (1,2.5)): m.put('rm',hum(S.T(b+a),.004),rim(.42*dr))
            for a,v in ((0,.42),(1.5,.26),(2,.42),(3.5,.26)): m.put('kk',S.T(b+a),kick(v*dr,88,46,.14))
    seqs=lambda P,b,lv,dr=1.: [bar(b+i*4,P[i],lv,i,dr,P[i+1] if i+1<len(P) else None) for i in range(len(P))]
    fl=lambda b,M,v,lo=0: [m.put('fl',hum(S.T(b+a),.007)+.01,flute(n+lo,d*q*1.02,v+rg.normal(0,.02),.05 if d<1 else .07)) for a,n,d in M]
    vb=lambda b,M,v,up=0: [m.put('vb',hum(S.T(b+a),.007),vibes(n+up,d*q,v+rg.normal(0,.03),6.2)) for a,n,d in M]
    def soft(b,P,v):
        for i in range(0,len(P),2):
            for n in Ns(CH[P[i]][0])[1:]: m.put('rh',S.T(b+i*4)+.01,rhodes(n+12 if n<57 else n,6*q,v))
    seqs(['F','F','Bbm','C7'],0,.80,0);seqs(A,16,.88);fl(16,MA,.50)
    seqs(A,80,.94);vb(80,MA,.46,0);soft(80,A,.22);fl(80,seqp('6,C5,1.8 14.5,E5,1.3 22.5,A5,1.4 30.5,F5,1.4 38.5,E5,1.4 46.5,G5,1.4 54.5,F#5,1.2'),.28)
    seqs(B,144,.94);fl(144,MB,.56);soft(144,B,.24)
    for i in range(0,16,2):
        for n in Ns(CH[B[i]][0])[1:]: m.put('st',S.T(144+i*4)-.15,strings(n+12 if n<57 else n,8*q,.30,.9,1.2,.9,.7))
    seqs(A,208,.98);fl(208,MA,.58);soft(208,A,.24);vb(208,[(a+.5,n,d) for a,n,d in seqp('5,E5,1 7,C5,.5 13,E5,1 21,A5,1 29,F5,1 37,E5,1 45,C5,1 53,F#5,1 61,A5,1')],.34)
    seqs(['F','F','Bbm','Bbm','F','F','Bbm','C7'],272,.86,.8);fl(272,seqp('0,A4,1.5 1.5,C5,1 2.5,E5,3.5 8,Db5,3 11,C5,1 12,G4,3.5 16,A4,1.5 17.5,C5,1 18.5,G5,3.5 24,F5,3 27,Db5,1 28,Bb4,3'),.46)
    for k,n in enumerate(Ns('F2 C3 E3 A3 C4 G4 C5')): m.put('gt',S.T(304)+k*.055,guitar(n,2.6,.50))
    m.put('fl',S.T(304)+.4,flute(N('A5'),3.2*q,.34));m.put('bs',S.T(304),upright(N('F2'),2.2,.6));crackle(m,'nz',S.T(306),5,.035)
    return m.master(rt=1.4,damp=.52,size=.9,pre=.012,revg=.8,dt=q*1.5,dfb=.24,dlp=2600,fade=5,lufs=-17,wow=.14,hiss=.0010,warm=1.4)

# 13 暖气片 ———— 五拍子的夜班，E 小调
def t13():
    S=Song(138,80,5,swing=.61);m=S.m;q=S.q
    m.bus('rh',.72,-.12,.18,.05,hpf=125,cho=.22);m.bus('bs',.94,0,.05,0,lpf=1900);m.bus('kk',.60,0,.06,0,lpf=1700);m.bus('br',.44,.10,.20,0);m.bus('ht',.25,.22,.12,0);m.bus('vb',.62,.18,.34,.14,hpf=170);m.bus('cl',.60,-.10,.36,.10,hpf=140);m.bus('rd',.46,.30,.42,.12,hpf=220);m.bus('nz',1,0,0,0)
    CH={'Em':('D3 G3 B3 E4','E2','B1'),'A':('G3 B3 C#4 F#4','A1','E2'),'C':('E3 B3 D4 G4','C2','G1'),'B7':('D#3 A3 C4 G4','B1','F#2'),'Em/D':('G3 B3 E4 F#4','D2','A1'),'Am':('E3 G3 C4 D4','A1','E2'),'D':('F#3 B3 C4 E4','D2','A1'),'G':('F#3 A3 B3 D4','G1','D2'),'C#':('E3 F#3 B3 D4','C2','G1'),'F#m':('E3 A3 C4 E4','F#1','C2'),'B9':('D#3 A3 C4 F#4','B1','F#2')}
    A=['Em','A','Em','A','C','B7','Em','Em/D'];B=['Am','D','G','C#','F#m','B9','Em','Em/D']
    M1=[seqp(x) for x in ('.5,B4,.5 1,D5,.5 1.5,E5,1.5 3,G5,1 4,F#5,1','0,E5,1.5 1.5,C#5,.5 2,B4,1 3,F#4,2','.5,G4,.5 1,B4,.5 1.5,D5,1.5 3,E5,1 4,D5,1','0,C#5,2.5 2.5,B4,.5 3,A4,2','0,G4,1 1,B4,.5 1.5,D5,1.5 3,E5,1 4,G5,1','0,D#5,1.5 1.5,C5,.5 2,A4,1 3,G4,1 4,D#4,1','0,E4,1 1,F#4,.5 1.5,G4,1.5 3,B4,2','0,A4,4.5')]
    M2=[seqp(x) for x in ('0,G5,.5 .5,F#5,.5 1,D5,.5 1.5,B4,1.5 3,D5,.5 3.5,E5,1.5','.5,C#5,.5 1,E5,.5 1.5,F#5,1 2.5,G5,.5 3,F#5,.5 3.5,E5,1.5','0,D5,1 1,E5,.5 1.5,G5,1.5 3,B5,2','0,A5,1.5 1.5,F#5,.5 2,E5,1 3,C#5,2','0,B4,.5 .5,D5,.5 1,E5,.5 1.5,G5,1.5 3,F#5,.5 3.5,E5,.5 4,D5,1','.5,C5,.5 1,D#5,.5 1.5,G5,1 2.5,F#5,.5 3,D#5,.5 3.5,C5,.5 4,A4,1','0,B4,1.5 1.5,D5,.5 2,F#5,1 3,E5,2','0,B4,1 1,A4,.5 1.5,F#4,3')]
    MB=[seqp(x) for x in ('0,C5,2 2,B4,1 3,E5,2','0,F#5,1.5 1.5,E5,.5 2,C5,1 3,B4,2','0,D5,2 2,B4,1 3,A4,2','0,F#5,2 2,E5,1 3,B4,2','0,A4,1.5 1.5,C5,.5 2,E5,1 3,C5,2','0,A4,1 1,F#4,1 2,D#4,1 3,C5,2','0,B4,3 3,F#4,2','0,G4,4')]
    def bar(b,c,lv,i,full=1,mel=None,ins='vb',v=.5):
        vo,r,f=CH[c];vo=Ns(vo);r=N(r);f=N(f);r+=12 if r<28 else 0;f+=12 if f<28 else 0
        P=[[(0,1.2,.48),(1.5,.45,.38),(3,1.4,.46)],[(.5,.9,.42),(1.5,1.2,.44),(3.5,.9,.42)],[(0,.45,.46),(1.5,1.3,.44),(4,.8,.40)]][(i*5+i//4)%3]
        for a,d,vv in P:
            for k,n in enumerate(vo): m.put('rh',hum(S.T(b+a),.005)+k*.005,rhodes(n,d*q,vv*lv+.015*k))
        if full:
            for a,n,d,vv in ((0,r,1.4,.76),(1.5,f,.5,.52),(2,r+7 if r<34 else f,.9,.58),(3,r+12 if r<33 else r,1.,.66),(4,f,.9,.56)): m.put('bs',hum(S.T(b+a),.004),upright(n,d*q,vv*lv))
            m.put('kk',S.T(b),kick(.48,95,46,.17));m.put('kk',S.T(b+3),kick(.38,95,46,.16))
            for k in (1,2,4): m.put('br',hum(S.T(b+k),.005),brush(.38 if k!=2 else .22,.12,3000))
            for k in range(5):
                m.put('ht',hum(S.T(b+k),.004),hat(.28 if k in (0,3) else .18,.05,6900))
                if k in (1,2,4): m.put('ht',hum(S.T(b+k+.5),.004),hat(.14,.03,6900))
        for a,n,d in mel or []: m.put('vb' if ins=='vb' else 'cl',hum(S.T(b+a),.008)+.008,vibes(n,d*q,v+rg.normal(0,.03)) if ins=='vb' else clar(n,d*q*1.02,v+rg.normal(0,.02)))
    def pipe(b,v=1.): # 暖气片自己的五拍
        for a,f,vv in ((0,900,.60),(.5,1240,.34),(1.5,1240,.40),(3,900,.52),(3.5,1240,.30),(4,1500,.36)): m.put('rd',hum(S.T(b+a),.004),metal(f,vv*v,.40,11 if f<1000 else 17,13,1.5))
    for i in range(4): pipe(i*5,.8);(bar(i*5,A[i],.70,i,0) if i>1 else None)
    b=20
    for i in range(8): bar(b+i*5,A[i],.84,i,1,M1[i],'vb',.48);(pipe(b+i*5,.35) if i%2 else None)
    b=60
    for i in range(8): bar(b+i*5,A[i],.88,i,1,M2[i],'vb',.50)
    b=100
    for i in range(8): bar(b+i*5,B[i],.88,i,1,MB[i],'cl',.54)
    b=140
    for i in range(16):
        k=i%8;bar(b+i*5,A[k],.94,i,1,(M1 if i<8 else M2)[k],'cl' if i<8 else 'vb',.56 if i<8 else .52)
        if i>=8: [m.put('cl',S.T(b+i*5+a)+.01,clar(n-12 if n>70 else n,d*q,.34)) for a,n,d in M1[k] if d>=1]
        if i%4==3: pipe(b+i*5,.45)
    b=220
    for i in range(8): bar(b+i*5,B[i],.92,i,1,MB[i],'vb',.50);[m.put('cl',S.T(b+i*5+a)+.02,clar(n-3 if (n-3)%12 in {x%12 for x in Ns(CH[B[i]][0])} else n-12,d*q,.34)) for a,n,d in MB[i] if d>=2]
    b=260
    for i in range(16):
        k=i%8;e=1 if i<12 else .86-.12*(i-12);bar(b+i*5,A[k],.94*e,i,1 if i<14 else 0,M1[k] if i<13 else None,'vb',.50*e);(pipe(b+i*5,.5) if i%2 or i>11 else None)
    pipe(340,.7);pipe(345,.55)
    for k,n in enumerate(Ns('E2 B2 G3 D4 F#4 B4')): m.put('rh',S.T(350)+k*.05,rhodes(n,7*q,.42))
    m.put('bs',S.T(350),upright(N('E2'),2.2,.6));m.put('rd',S.T(353),metal(900,.5,.6,11,13,1.5));crackle(m,'nz',S.T(358),6,.045)
    m.sec=S.T(362);return m.master(rt=1.5,damp=.54,size=.95,pre=.012,revg=.85,dt=q*1.5,dfb=.24,dlp=2300,fade=5,lufs=-16.8,wow=.18,hiss=.0012,warm=1.6)

# 14 相位 ———— 两条琶音，一条十六步一条十二步，越走越错开
def t14():
    S=Song(110,88);m=S.m;q=S.q
    m.bus('a1',.58,-.42,.22,.30,hpf=100);m.bus('a2',.48,.42,.28,.36,hpf=170);m.bus('bas',.72,0,.03,0,hpf=36);m.bus('pad',.60,0,.5,0,hpf=130,cho=.45);m.bus('ld',.60,.04,.42,.42,hpf=170);m.bus('kk',.95,0,.02,0);m.bus('ht',.32,.15,.10,.04);m.bus('cp',.30,-.04,.36,.12);m.bus('bl',.30,.1,.7,.5,hpf=260);m.bus('cho',.72,0,.85,0,hpf=200);m.bus('tk',.24,-.3,.2,.2)
    CH=[('F#2 C#3 E3 G#3 A3 C#4','F#1','A3 C#4 E4 F#4'),('D3 A3 C#4 E4 F#4 A4','D2','F#3 A3 C#4 E4'),('B2 F#3 A3 C#4 D4 F#4','B1','F#3 A3 B3 D4'),('C#3 G#3 B3 C#4 F#4 G#4','C#2','F#3 G#3 B3 C#4')]
    CR=[('A2 E3 G#3 B3 C#4 E4','A1','E3 G#3 B3 C#4'),('G#2 E3 G#3 B3 D#4 E4','G#1','E3 G#3 B3 E4'),('F#2 C#3 E3 A3 B3 C#4','F#1','E3 A3 B3 C#4'),('D3 A3 C#4 E4 F#4 A4','D2','F#3 A3 C#4 E4')]
    P16=[0,2,4,1,3,5,2,4,0,3,5,2,4,1,3,2];P12=[0,3,1,4,2,5,3,1,4,0,5,2]
    L=[seqp('0,C#5,3 3,G#4,3 6,A4,2 8,B4,3 11,C#5,1 12,E5,3.5'),seqp('0,F#5,4 4,E5,2 6,C#5,2 8,A4,6'),seqp('0,D5,3 3,C#5,3 6,A4,2 8,F#4,3 11,A4,1 12,C#5,3.5'),seqp('0,B4,4 4,G#4,4 8,F#4,4 12,F4,3.5')]
    LC=[seqp('0,E5,3 3,C#5,1 4,B4,2 6,C#5,2 8,G#5,4 12,E5,3.5'),seqp('0,D#5,3 3,E5,1 4,B4,4 8,G#4,6'),seqp('0,C#5,3 3,B4,1 4,A4,2 6,C#5,2 8,E5,4 12,A5,3.5'),seqp('0,F#5,3 3,E5,1 4,C#5,4 8,A4,4 12,E5,3.5')]
    # 段落：序奏 2，A 4，A+鼓 4，副歌 4，间奏 2，A 4 … 每单元四小节
    plan=[('i',0),('i',1)]+[('a',k) for k in range(4)]+[('b',k) for k in range(4)]+[('c',k) for k in range(4)]+[('x',0),('x',3)]+[('c',k) for k in range(4)]+[('o',0)]
    kt=[]
    for s,(p,k) in enumerate(plan):
        b0=s*16;ch,rt,vo=(CR if p=='c' else CH)[k];ch=Ns(ch);vo=Ns(vo);r=N(rt);pr=s/len(plan);op={'i':.12+.14*k,'a':.30+.06*k,'b':.52+.05*k,'c':.86,'x':.40+.10*k,'o':.34}[p]
        for i in range(64):
            g=b0*4+i;w=420+2900*op*(1+.3*np.sin(i/64*np.pi));ls=k==3 and p!='c' and i>=48
            f=lambda n: n-1 if ls and n%12==6 else n
            n=f(ch[P16[g%16]]);m.put('a1',S.T(b0+i/4),arp(n,.11,.46+.22*(g%16==0)+.12*(g%4==0)+rg.normal(0,.02),w,.52,.14+.05*op))
            if (p!='i' or k) and not(p=='x' and i%2): n=f(ch[P12[g%12]])+12;m.put('a2',S.T(b0+i/4),arp(n,.08,.34+.20*(g%12==0)+.08*(g%3==0)+rg.normal(0,.02),w*1.15,.46,.10+.04*op,.35))
            if p in 'cx' and g%12==0: m.put('bl',S.T(b0+i/4),bell(f(ch[(g//12)%6])+24,.5,.30,3.01,1.6,.9))
        if p in 'abc':
            for bar in range(4):
                for i in range(8):
                    o=[0,0,12,0,0,7,0,12][i] if p!='a' else 0
                    if p=='a' and i%2 and i!=3: continue
                    m.put('bas',S.T(b0+bar*4+i*.5),bass((r if r>30 else r+12)+(o if o!=7 or r>30 else 7),.40*q,(.86 if i%4==0 else .62),380+520*op,.5,.15,.55))
        elif p=='x' or (p=='i' and k): m.put('bas',S.T(b0),bass(r if r>30 else r+12,15*q,.62,220,.3,3.,.8))
        for n in vo: 
            lv={'i':.22,'a':.34,'b':.40,'c':.48,'x':.46,'o':.40}[p]
            if k==3 and p!='c' and n%12==6: m.put('pad',S.T(b0)-.2,pad(n,12*q,lv,1.4,.6,600+1000*op,.45));m.put('pad',S.T(b0+12)-.1,pad(n-1,4*q,lv,.4,1.6,600+1000*op,.45))
            else: m.put('pad',S.T(b0)-.2,pad(n,16*q,lv,1.4,2.2,600+1000*op,.45))
            if p in 'cx' and not(k==3 and p!='c' and n%12==6): m.put('cho',S.T(b0)-.2,choir(n+(12 if n<59 else 0),16*q,.30 if p=='c' else .42,'o' if p=='c' else 'a',1.4,2.))
        if p in 'bc':
            for a,n,d in (L if p=='b' else LC)[k]: m.put('ld',S.T(b0+a),lead(n+(12 if s>=16 and p=='c' and n<74 else 0),d*q,.50,1550));(m.put('ld',S.T(b0+a),lead(n,d*q,.24,1100)) if s>=16 else None)
        if p in 'bc':
            for i in range(16):
                m.put('kk',S.T(b0+i),kick(.80));kt.append(S.T(b0+i))
                m.put('ht',S.T(b0+i+.5),hat(.40,.055))
                for a in (.25,.75): m.put('ht',S.T(b0+i+a),hat(.15 if a==.25 else .19,.025))
                if i%2: m.put('cp',S.T(b0+i),clap(.42))
            m.put('kk',S.T(b0+15.5),kick(.5))
        elif p=='a':
            for i in range(16):
                if i%4 in (0,2) or k>1: m.put('kk',S.T(b0+i),kick(.52));kt.append(S.T(b0+i))
                if k>0: m.put('ht',S.T(b0+i+.5),hat(.26,.04))
        if p in 'abx':
            for i in range(0,64,3): m.put('tk',S.T(b0+i/4),tick(.22,2600 if i%2 else 3300))
    e=len(plan)*16
    for n in Ns('F#1 F#2 C#3 A3 G#4 C#5'): m.put('pad',S.T(e),pad(n,8*q,.40,.5,5,900))
    m.put('a1',S.T(e),arp(N('F#3'),.5,.6,900,.4,.5));m.put('ld',S.T(e),lead(N('C#5'),6*q,.30,1100,3.))
    duck(m,'pad',kt,.42,.16);duck(m,'cho',kt,.25,.16);m.sec=S.T(e+10)
    return m.master(rt=2.8,damp=.42,size=1.3,revg=.78,dt=q*.75,dfb=.42,dlp=3000,fade=6,lufs=-15.5,wow=.04,air=3.)

# 15 回波 ———— C 小调，附点八分的延迟，像一声一声传回来
def t15():
    S=Song(90,68);m=S.m;q=S.q
    m.bus('pk',.70,-.08,.26,.62,hpf=150);m.bus('ar',.36,.28,.3,.4,hpf=190);m.bus('bas',.62,0,.04,0,hpf=36);m.bus('pad',.62,0,.55,0,hpf=120,cho=.45);m.bus('ld',.54,0,.5,.4,hpf=170);m.bus('kk',.92,0,.04,0);m.bus('sn',.40,.04,.42,.10);m.bus('ht',.26,.2,.12,.08);m.bus('gl',.34,0,.7,.1);m.bus('cho',.80,0,.9,0,hpf=190);m.bus('pg',.34,0,.85,.6);m.bus('pno',.52,.10,.5,.22,hpf=120)
    A=[('C2','G3 Bb3 D4 Eb4','C5 D5 G5 Eb5'),('Ab1','G3 C4 Eb4 G4','C5 Eb5 G5 Bb5'),('Eb2','G3 Bb3 D4 F4','Bb4 D5 F5 G5'),('Bb1','F3 Bb3 C4 D4','C5 D5 F5 Bb5'),('F1','F3 Ab3 C4 Eb4','C5 Eb5 Ab5 G5'),('C2','G3 Bb3 Eb4 F4','Bb4 Eb5 F5 G5'),('Db2','F3 Ab3 C4 Eb4','C5 Eb5 F5 Ab5'),('G1','F3 B3 C4 D4','B4 D5 F5 G5')]
    B=[('Ab1','G3 Bb3 C4 Eb4','C5 Eb5 G5 Bb5'),('Bb1','F3 Bb3 D4 F4','D5 F5 Bb5 C6'),('G1','F3 Bb3 D4 F4','D5 F5 G5 Bb5'),('C2','G3 Bb3 D4 Eb4','D5 Eb5 G5 Bb5'),('F1','F3 Ab3 C4 Eb4','C5 Eb5 G5 Ab5'),('Bb1','F3 Ab3 C4 D4','D5 F5 Ab5 C6'),('Eb2','G3 Bb3 D4 F4','D5 F5 G5 Bb5'),('G1','F3 G3 B3 Eb4','D5 F5 G5 B5')]
    TA=[seqp(x) for x in ('0,G4,1.5 1.5,D5,2.5','0,C5,1.5 1.5,Bb4,.5 2,G4,2','0,F4,1.5 1.5,Bb4,1 2.5,D5,1.5','0,C5,2 2,Bb4,1 3,F4,1','0,Eb5,1.5 1.5,D5,.5 2,C5,1 3,Ab4,1','0,Bb4,1.5 1.5,G4,2.5','0,Ab4,1.5 1.5,C5,.5 2,F5,2','0,D5,2 2,B4,2')]
    TB=[seqp(x) for x in ('0,Eb5,2 2,G5,2','0,F5,1.5 1.5,D5,.5 2,Bb4,2','0,D5,2 2,F5,1 3,Bb5,1','0,G5,3 3,F5,.5 3.5,Eb5,.5','0,C5,1.5 1.5,Eb5,.5 2,Ab5,2','0,F5,1.5 1.5,D5,.5 2,C5,1 3,Ab4,1','0,G4,1 1,Bb4,1 2,F5,2','0,Eb5,2 2,D5,1 3,B4,1')]
    def bar(b,c,i,lv,dr,ar=0,ld=None,o=0,ch=0,pno=0):
        r,vo,hi=c;r=N(r);vo=Ns(vo);hi=Ns(hi)
        for k,a in enumerate((0,1.5,3)): m.put('pk',S.T(b+a),arp(hi[(i+k)%4],.16,.52*lv+.08*(k==0),1500+1500*lv,.42,.20,.5,.25));m.put('pk',S.T(b+a),arp(hi[(i+k)%4]-12,.14,.30*lv,900+900*lv,.4,.18,.5,.25))
        for n in vo: m.put('pad',S.T(b)-.2,pad(n,4*q,.44*lv,.8,1.4,560+900*lv,.5))
        if dr>0 or i>3: 
            rr=r if r>30 else r+12
            for a,d,v in ((0,1.4,.86),(1.5,.4,.52),(2.5,1.3,.70)): m.put('bas',S.T(b+a),bass(rr if a!=1.5 else rr+12,d*q,v*lv,360+300*lv,.42,.3,.7))
        if ar:
            for k in range(16): m.put('ar',S.T(b+k/4),arp((vo+hi)[[0,2,4,6,5,3,1,4,2,5,7,6,3,5,1,4][(k+i*3)%16]],.09,(.30+.14*(k%4==0))*lv,700+1800*lv*(.5+.5*np.sin((b*4+k)/64*np.pi)),.5,.13))
        if dr>0:
            m.put('kk',S.T(b),kick(.84*dr));m.put('kk',S.T(b+(1.75 if i%2 else 2.5)),kick(.60*dr));m.put('sn',S.T(b+1),brush(.20*dr,.05,2600)) if i%4==3 else None
            m.put('sn',S.T(b+2),clap(.50*dr));m.put('sn',S.T(b+2),brush(.50*dr,.14,1900))
            for k in range(8): m.put('ht',S.T(b+k*.5),hat((.30 if k%2 else .17)*dr,.035+.05*(k==7)))
        if ld:
            for a,n,d in ld: m.put('ld',S.T(b+a),lead(n+o,d*q,.50*lv+.05,1400));(m.put('ld',S.T(b+a),lead(n+o-12,d*q,.22,900)) if o or ch else None)
        if ch:
            for n in vo[1:]: m.put('cho',S.T(b)-.15,choir(n+(12 if n<58 else 0),4*q,.34*ch,'o' if ch<1 else 'a',.8,1.2))
        if pno:
            for a,n,d in pno: m.put('pno',hum(S.T(b+a),.006),piano(n,d*q*1.2,.46))
    for i in range(4): m.put('pg',S.T(i*4),ping(79,.42,.35));m.put('pg',S.T(i*4+1.5),ping(86,.26,.30));(bar(i*4,A[i],i,.42,0) if i>0 else None)
    b=16
    for i in range(8): bar(b+i*4,A[i],i,.56,0 if i<4 else .7,0,None,0,0,TA[i])
    b=48
    for i in range(8): bar(b+i*4,A[i],i,.76,1.,i>3,TA[i])
    b=80
    for i in range(8): bar(b+i*4,B[i],i,.90,1.,1,TB[i],0,.8)
    b=112
    for i in range(8):
        bar(b+i*4,A[i],i,.50,0,0,None,0,.9,TA[i] if i%2==0 else None)
        for n in Ns(A[i][1])[2:]: m.put('gl',S.T(b+i*4),glass(n+12,4*q,.36,.9,1.4))
    b=144
    for i in range(8): bar(b+i*4,A[i],i,.92,1.,1,TA[i],12,.7)
    b=176
    for i in range(16): bar(b+i*4,B[i%8],i,1. if i<14 else .85,1.,1,TB[i%8],0 if i<8 else (12 if i%8 in (0,4,5,6) else 0),1.)
    b=240
    for i in range(6): bar(b+i*4,A[i%4 if i<4 else (4 if i==4 else 0)],i,.66-.07*i,.7 if i<2 else 0,0,None,0,0,TA[i] if i<4 else None)
    m.put('pg',S.T(264),ping(79,.40,.5));m.put('pg',S.T(265.5),ping(86,.26,.5))
    for n in Ns('C2 G2 Eb3 Bb3 D4 G4'): m.put('pad',S.T(264),pad(n,6*q,.42,.5,4.5,800))
    m.sec=S.T(270);return m.master(rt=3.4,damp=.40,size=1.45,revg=.85,dt=q*.75,dfb=.50,dlp=2900,fade=7,lufs=-16,wow=.05,hiss=.0005,air=3.)

# 16 数据链路 ———— 八分之七拍，二二三，D 多利亚
def t16():
    S=Song(148,100,3.5);m=S.m;q=S.q
    m.bus('ar',.60,-.18,.20,.26,hpf=110);m.bus('a2',.40,.34,.26,.34,hpf=200);m.bus('bas',.74,0,.03,0,hpf=36);m.bus('pad',.56,0,.5,0,hpf=130,cho=.4);m.bus('ld',.62,.05,.40,.36,hpf=170);m.bus('kk',.92,0,.03,0);m.bus('ht',.30,.18,.1,.03);m.bus('sn',.38,-.05,.28,.06);m.bus('tk',.34,-.25,.22,.16);m.bus('bl',.32,.12,.65,.42,hpf=260);m.bus('mb',.50,.25,.3,.16,hpf=130);m.bus('cho',.70,0,.8,0,hpf=190)
    CH={'Dm':('D3 A3 C4 E4 F4 A4','D2','F3 A3 C4 E4'),'G':('G2 D3 F3 B3 D4 A4','G1','F3 A3 B3 D4'),'Bb':('Bb2 F3 A3 C4 D4 F4','Bb1','F3 A3 C4 D4'),'C':('C3 G3 B3 D4 E4 G4','C2','E3 G3 B3 D4'),'Am':('A2 E3 G3 B3 C4 E4','A1','E3 G3 A3 C4'),'F':('F2 C3 E3 G3 A3 C4','F1','E3 G3 A3 C4'),'Em':('E2 B2 D3 G3 A3 D4','E2','D3 G3 A3 B3'),'A':('A2 E3 G3 B3 D4 E4','A1','E3 G3 B3 D4')}
    A=['Dm','Dm','G','G','Bb','Bb','C','Am'];B=['F','C','G','Dm','Bb','F','Em','A']
    P=[[0,2,4,1,3,5,2,0,3,5,4,2,3,1],[0,3,2,5,1,4,3,0,4,2,5,3,1,2]]
    TA=[seqp(x) for x in ('0,A4,2 2,D5,1.5','0,C5,2 2,A4,1.5','0,B4,1 1,D5,1 2,G5,1.5','0,F5,2 2,D5,1.5','0,D5,2 2,F5,1.5','0,A5,1 1,F5,1 2,D5,1.5','0,E5,2 2,G5,1.5','0,E5,1 1,C5,1 2,B4,1.5')]
    TB=[seqp(x) for x in ('0,A5,2 2,G5,1.5','0,E5,2 2,D5,1.5','0,B4,1 1,D5,1 2,F5,1.5','0,E5,1 1,D5,1 2,A4,1.5','0,D5,2 2,F5,1.5','0,G5,1 1,A5,1 2,C6,1.5','0,B5,1 1,G5,1 2,E5,1.5','0,D5,2 2,E5,1.5')]
    # 每小节：0、1、2 拍起，最后一组三个八分
    def bar(b,c,i,lv,dr=1,arpv=1,ld=None,o=0,a2=0,mb=0,ch=0):
        x,r,vo=CH[c];x=Ns(x);vo=Ns(vo);r=N(r);rr=r if r>30 else r+12;pt=P[(i//4)%2]
        for k in range(14):
            if arpv: m.put('ar',S.T(b+k/4),arp(x[pt[k]],.09,(.46+.24*(k in (0,4,8))+rg.normal(0,.02))*arpv,440+2700*lv*(1+.25*np.sin(i/8*np.pi)),.5,.12+.05*lv))
            if a2 and k%2==0: m.put('a2',S.T(b+k/4),arp(x[(k//2*2+i)%6]+12,.09,.40*a2,900+1500*lv,.42,.13,.3))
        if dr:
            for a,oo,v in ((0,0,.88),(.5,0,.52),(1,12,.62),(1.5,0,.55),(2,0,.82),(2.5,7,.55),(3,12,.62)): m.put('bas',S.T(b+a),bass(rr+oo,.38*q,v,400+500*lv,.48,.13,.55))
            for a,v in ((0,.84),(2,.70)): m.put('kk',S.T(b+a),kick(v*dr))
            if i%2: m.put('kk',S.T(b+3),kick(.46*dr))
            m.put('sn',S.T(b+1),clap(.44*dr));m.put('sn',S.T(b+2.75),brush(.34*dr,.07,2400))
            for k in range(7): m.put('ht',S.T(b+k*.5),hat((.34 if k in (0,2,4) else .20)*dr,.03+.05*(k==6)))
        for n in vo: m.put('pad',S.T(b)-.1,pad(n,3.5*q,.42*lv+.04,.35,.7,560+1000*lv,.45))
        if ld:
            for a,n,d in ld: m.put('ld',S.T(b+a),lead(n+o,d*q*.98,.52,1600,.25))
        if mb:
            for a,k in ((0,5),(1,3),(2,4),(2.5,2),(3,3)): m.put('mb',hum(S.T(b+a),.003),marimba(x[k]+12,.4,.46*mb,.4))
        if ch:
            for n in vo[1:]: m.put('cho',S.T(b)-.1,choir(n+(12 if n<59 else 0),3.5*q,.34*ch,'a',.35,.7))
    def telex(b,k0): # 电传机的键声也打在七拍上
        r=np.random.default_rng(k0)
        for k in range(14):
            if r.random()<.62: m.put('tk',S.T(b+k/4),tick(.34 if k in (0,4,8) else .20,2300 if r.random()<.5 else 3100))
    k=0;Bq=3.5
    for i in range(8): telex(i*Bq,i);(bar(i*Bq,A[i],i,.10+.04*i,0,.85) if i>1 else None)
    b=8*Bq
    for i in range(8): bar(b+i*Bq,A[i],i,.36,.7,1);telex(b+i*Bq,50+i)
    b=16*Bq
    for i in range(16): bar(b+i*Bq,A[i%8],i,.52,1,1,TA[i%8] if i>7 else None,0,.7 if i>7 else 0,.8 if i<8 else .5)
    b=32*Bq
    for i in range(8): bar(b+i*Bq,B[i],i,.74,1,1,TB[i],0,.8,0,.8)
    b=40*Bq
    for i in range(8):
        bar(b+i*Bq,A[i],i,.34,0,0,None,0,.6,1.);telex(b+i*Bq,90+i)
        if i%2==0: m.put('bl',S.T(b+i*Bq),bell(Ns(CH[A[i]][0])[4]+24,1.4,.34,3.01,1.8,1.6))
    b=48*Bq
    for i in range(16): bar(b+i*Bq,A[i%8],i,.66,1,1,TA[i%8],12 if i>7 else 0,.8,.6,.5 if i>7 else 0)
    b=64*Bq
    for i in range(16): bar(b+i*Bq,B[i%8],i,.86,1,1,TB[i%8],0,.9,.5 if i>7 else 0,1.)
    b=80*Bq
    for i in range(16): bar(b+i*Bq,A[i%8],i,.70-.032*i,1 if i<8 else 0,1 if i<13 else .7,TA[i%8] if i<8 else None,0,.7 if i<10 else 0,.7 if i>5 else 0);(telex(b+i*Bq,130+i) if i>7 else None)
    b=96*Bq
    for n in Ns('D2 A2 F3 C4 E4 A4'): m.put('pad',S.T(b),pad(n,3*Bq*q,.40,.4,3.5,800))
    m.put('ar',S.T(b),arp(N('D3'),.4,.6,900,.4,.4));telex(b,7);telex(b+Bq,8);m.put('bl',S.T(b+2*Bq),bell(N('A6'),2,.30,3.01,1.8,1.8))
    m.sec=S.T(b+3.4*Bq);return m.master(rt=2.4,damp=.44,size=1.2,revg=.75,dt=q*.75,dfb=.36,dlp=3000,fade=5,lufs=-15.5,wow=.03,air=3.)

# 17 雪的算术 ———— 八分之十一拍，三三三二，钢片琴和马林巴互相数
def t17():
    S=Song(126,88,5.5);m=S.m;q=S.q;Bq=5.5
    m.bus('ce',.52,-.24,.5,.30,hpf=200);m.bus('mb',.52,.24,.32,.12,hpf=110);m.bus('pz',.56,-.05,.35,.08,hpf=90);m.bus('gl',.44,0,.7,.05,hpf=170);m.bus('st',.46,0,.62,0,hpf=130);m.bus('fl',.50,.08,.5,.2,hpf=200);m.bus('bs',.56,0,.10,0);m.bus('cho',.72,0,.9,0,hpf=210);m.bus('tr',.20,.3,.5,.1);m.bus('sh',.20,-.2,.2,0);m.bus('air',1,0,.4,0)
    # 每格：低音、马林巴用的五个音、钢片琴用的五个音
    C=[('G1','G3 B3 D4 F#4 A4','D5 F#5 A5 B5 D6'),('E2','G3 B3 D4 E4 A4','E5 G5 A5 B5 D6'),('C2','G3 B3 D4 E4 G4','D5 E5 G5 A5 B5'),('A1','G3 A3 C4 E4 A4','C5 E5 G5 A5 B5'),('D2','F#3 A3 C#4 E4 A4','E5 F#5 A5 C#6 D6'),('B1','F#3 A3 B3 D4 F#4','D5 F#5 A5 B5 C#6'),('C2','E3 G3 B3 D4 E4','D5 E5 G5 B5 D6'),('D2','G3 A3 C4 D4 E4','C5 D5 E5 G5 A5')]
    T1=[seqp(x) for x in ('0,D5,3 3,B4,1.5 4.5,A4,1','0,G4,3 3,A4,1.5 4.5,B4,1','0,E5,3 3,D5,2.5','0,C5,1.5 1.5,B4,1.5 3,A4,2.5','0,F#5,3 3,E5,1.5 4.5,C#5,1','0,D5,3 3,A4,2.5','0,B4,1.5 1.5,D5,1.5 3,E5,2.5','0,G5,1.5 1.5,D5,1.5 3,A4,2.5')]
    T2=[seqp(x) for x in ('0,B5,3 3,A5,1.5 4.5,F#5,1','0,G5,1.5 1.5,E5,1.5 3,D5,2.5','0,G5,3 3,F#5,1.5 4.5,D5,1','0,E5,3 3,C5,2.5','0,A5,1.5 1.5,F#5,1.5 3,E5,2.5','0,F#5,3 3,D5,1.5 4.5,B4,1','0,D5,1.5 1.5,E5,1.5 3,G5,2.5','0,A5,3 3,G5,1.5 4.5,E5,1')]
    G=(0,1.5,3,4.5) # 三三三二的四个重音
    MB=[0,2,4,1,3,2,0,3,4,2,1];CE=[4,2,0,3,1,4,2,0,3,1,2]
    def bar(b,c,i,mb=0,ce=0,pz=0,st=0,gl=0,bs=0,pc=0,cho=0):
        r,lo,hi=c;r=N(r);r+=12 if r<33 else 0;lo=Ns(lo);hi=Ns(hi)
        for k in range(11):
            ac=k in (0,3,6,9)
            if mb: m.put('mb',hum(S.T(b+k*.5),.003),marimba(lo[MB[(k+i%2*2)%11]],.4,(.44+.22*ac)*mb,.35))
            if ce and (ce>=1 or k%2==0 or ac): m.put('ce',hum(S.T(b+k*.5),.004),celesta(hi[CE[(k*(1 if i%4<2 else 3)+i)%11]],1,(.30+.14*ac)*min(ce,1)))
        if pz:
            for a,n in zip(G,(r+12,lo[2],lo[1],lo[0])): m.put('pz',hum(S.T(b+a),.004),pizz(n,.5,.56*pz,.6))
        if st:
            for n in lo[:4]: m.put('st',S.T(b)-.2,strings(n,Bq*q,.40*st,.9,1.3,.9,.6))
        if gl: m.put('gl',S.T(b)-.2,glass(lo[-1]+12,Bq*q,.34*gl,1.,1.6));m.put('gl',S.T(b)-.2,glass(lo[2]+12,Bq*q,.26*gl,1.,1.6))
        if bs: m.put('bs',S.T(b)-.03,pad(r,Bq*q*.96,.60*bs,.2,.7,230,.1,.6,3))
        if pc:
            for a in G: m.put('tr',S.T(b+a),ping(100 if a else 95,.24*pc,.35))
            for k in range(11): m.put('sh',S.T(b+k*.5),shaker((.30 if k in (0,3,6,9) else .15)*pc,.04,7200))
        if cho:
            for n in lo[2:]: m.put('cho',S.T(b)-.2,choir(n+(12 if n<60 else 0),Bq*q,.32*cho,'a',.9,1.4))
    fl=lambda b,M,v,o=0:[m.put('fl',S.T(b+a)+.01,flute(n+o,d*q*1.0,v+rg.normal(0,.02),.07)) for a,n,d in M]
    for i in range(4): bar(i*Bq,C[i],i,0,.62 if i<2 else .8,0,0,.7)
    b=4*Bq
    for i in range(8): bar(b+i*Bq,C[i],i,.8,.62,0,0,.6,.6 if i>3 else 0)
    b=12*Bq
    for i in range(16): bar(b+i*Bq,C[i%8],i,.9,.6 if i<8 else 1,.9,0 if i<8 else .5,.5,.8,0 if i<8 else .6);fl(b+i*Bq,T1[i%8],.48 if i<8 else .52)
    b=28*Bq
    for i in range(16):
        bar(b+i*Bq,C[i%8],i,1.,1.,1.,.8,.4,.9,.9,0 if i<8 else .7);[m.put('st',S.T(b+i*Bq+a)-.05,strings(n,d*q,.46,.18,.5,1.2)) for a,n,d in T2[i%8]]
        if i>7: fl(b+i*Bq,T1[i%8],.44,0)
    b=44*Bq # 只剩钢片琴，换个数法：两小节二十二个音分成五五六六
    for i in range(8): bar(b+i*Bq,C[(i*3)%8],i,0,1.,0,.55,.9,.5,0,.6)
    for g in range(0,176,5): m.put('mb',S.T(b+g*.25*1.0) if g*.25<8*Bq else S.T(b),marimba(Ns(C[(int(g*.25//Bq)*3)%8][1])[(g//5*2)%5]+12,.4,.34,.5))
    b=52*Bq
    for i in range(24):
        e=min(1,.7+i/16);bar(b+i*Bq,C[i%8],i,1.*e,1.,1.*e,.9*e,.5,1.*e,1.*e,.9*e if i>7 else 0)
        (fl(b+i*Bq,T1[i%8],.52,12 if i%8 in (0,1,2,3) and i>15 else 0));([m.put('st',S.T(b+i*Bq+a)-.05,strings(n,d*q,.50,.18,.5,1.25)) for a,n,d in T2[i%8]] if i>7 else None)
    b=76*Bq
    for i in range(10): e=1-i/11;bar(b+i*Bq,C[i%8],i,.8*e if i<7 else 0,.9*e+.1,.7*e if i<5 else 0,.6*e,.6,.6*e if i<8 else 0);(fl(b+i*Bq,T1[i%8],.42*e+.08) if i<4 else None)
    b=86*Bq
    for k,n in enumerate(Ns('G5 D6 A5 F#6 B5 D6')): m.put('ce',S.T(b+k*.75),celesta(n,1,.36-.035*k))
    for n in Ns('G2 D3 B3 F#4 A4'): m.put('st',S.T(b),strings(n,5*q,.30,1.,4.,.8,.5))
    m.put('air',0,noise(S.T(88*Bq),.012,1700,.45,5,9,1.1,.05));m.sec=S.T(b+8)
    return m.master(rt=4.2,damp=.36,size=1.55,pre=.022,revg=.95,dt=q*.75,dfb=.36,dlp=3800,fade=7,lufs=-17,hiss=.0004,warm=.8,air=2.8)

# 18 轨道 ———— 三、四、五、七拍的四条圈同时转，每条自己循环，隔很久才碰头
def t18():
    S=Song(100,88,5);m=S.m;q=S.q
    m.bus('l3',.58,-.45,.45,.22,hpf=150);m.bus('l4',.58,.45,.45,.22,hpf=120);m.bus('l5',.50,-.15,.5,.30,hpf=240);m.bus('l7',.44,.18,.55,.34,hpf=260);m.bus('pad',.52,0,.55,0,hpf=90,cho=.4);m.bus('gl',.50,0,.65,.05,hpf=150);m.bus('bs',.66,0,.10,0);m.bus('cho',.80,0,.9,.03,hpf=210);m.bus('kk',.62,0,.12,0,lpf=1000);m.bus('sh',.20,.1,.3,.05);m.bus('ce',.60,0,.55,.10,hpf=80);m.bus('air',1,0,.5,0)
    # 和声二十拍一换（四条圈里三、四、五拍都在六十拍碰头）；圈里只存音级，换和弦时音跟着变
    C=[('E1','E3 B3 D4 F#4 G4 B4'),('C2','E3 B3 D4 E4 G4 B4'),('G1','D3 A3 B3 D4 F#4 A4'),('D2','D3 A3 C#4 E4 F#4 A4'),('A1','E3 G3 B3 C#4 E4 B4'),('F1','E3 A3 C4 E4 G4 B4'),('C2','G3 B3 D4 E4 F#4 B4'),('B1','F#3 A3 B3 E4 F#4 B4')]
    R3=[0,2,4,1,3,2];R4=[0,3,1,4,2,5,3,1];R5=[(0,5),(1.5,3),(2.5,4),(4,2)];R7=[(0,4),(2,5),(3.5,3),(5,5),(6,2)]
    C7=('B1','F#3 A3 B3 D#4 F#4 B4');TOT=420;at=lambda t:C7 if int(t//20)%8==7 and t%20>=10 else C[int(t//20)%8];lvl=lambda t,a,b,c=1e9,d=1e9:np.clip((t-a)/max(b-a,1e-6),0,1)*np.clip(1-(t-c)/max(d-c,1e-6),0,1)
    t=0.;k=0
    while t<TOT-12: # 三拍圈：六个八分
        v=lvl(t,0,16,372,404)
        if v>.02: n=Ns(at(t)[1])[R3[k%6]];m.put('l3',hum(S.T(t),.003),marimba(n+12,.4,(.40+.22*(k%6==0))*v,.45))
        t+=.5;k+=1
    t=20.;k=0
    while t<TOT-24: # 四拍圈
        v=lvl(t,20,44,360,392)
        if v>.02: n=Ns(at(t)[1])[R4[k%8]];m.put('l4',hum(S.T(t),.003),marimba(n,.5,(.44+.22*(k%8==0))*v,.6))
        t+=.5;k+=1
    t=60.
    while t<TOT-10: # 五拍圈：颤音琴
        for a,g in R5:
            v=lvl(t+a,60,90,388,416)
            if v>.02: m.put('l5',hum(S.T(t+a),.004),vibes(Ns(at(t+a)[1])[g]+12,.9*q,(.38 if a else .50)*v,4.6))
        t+=5
    t=98. # 从七的倍数起，第 420 拍四条圈正好一起回到起点
    while t<TOT-24: # 七拍圈：钟
        for a,g in R7:
            v=lvl(t+a,100,130,372,400)
            if v>.02: m.put('l7',hum(S.T(t+a),.004),bell(Ns(at(t+a)[1])[g]+24,1.2,(.26 if a else .36)*v,3.01 if a else 1.4142,1.5,1.3))
        t+=7
    for s in range(21):
        b=s*20;r,vo=C[s%8];vo=Ns(vo);r=N(r);r+=12 if r<31 else 0;v=float(lvl(b,20,100,340,420));w=float(lvl(b,120,220,330,400))
        for n in (vo[0],vo[1],vo[2],vo[4]): m.put('pad',S.T(b)-.3,pad(n,20*q,.30*v+.08,1.8,2.8,420+900*w,.55))
        if s>1: m.put('bs',S.T(b)-.05,pad(r,19.4*q,.58*v+.06,.4,1.4,220,.1,.7,3))
        if s>6 and s<19:
            for n in vo[2:]: m.put('cho',S.T(b)-.3,choir(n+(12 if n<59 else 0),20*q,.34*w+.06,'a' if s>11 else 'o',2.,2.6))
        if s in (0,1,2,18,19,20) or s%4==3: m.put('gl',S.T(b)-.3,glass(vo[4]+12,20*q,.36,2.2,3.2));m.put('gl',S.T(b)-.3,glass(vo[2]+12,20*q,.26,2.2,3.2))
        if 8<=s<17:
            for k in range(20):
                if k%5==0: m.put('kk',S.T(b+k),kick(.62,84,44,.22))
                if k%5==3: m.put('kk',S.T(b+k),kick(.40,84,44,.18))
                for a in (0,.5): m.put('sh',S.T(b+k+a),shaker(.24 if a else .14,.04,7600))
    # 旋律：大提琴，按五拍的呼吸走，不管底下几拍
    TH=seqp('0,B3,5 5,D4,5 10,E4,7 17,D4,3 20,G4,5 25,F#4,2.5 27.5,E4,2.5 30,B3,9 40,D4,5 45,F#4,5 50,A4,7 57,G4,3 60,F#4,10 70,E4,5 75,C#4,4.5 80,E4,5 85,G4,5 90,B4,7 97,A4,3 100,G4,5 105,E4,5 110,C4,9 120,D4,5 125,E4,5 130,B4,7 137,F#4,3 140,F#4,10 150,D#4,9')
    for a,n,d in TH: m.put('ce',S.T(160+a)-.05,cello(n,d*q*.99,.52,.30,.6,15))
    for a,n,d in TH: 
        if a<100: m.put('ce',S.T(320+a)-.05,cello(n-(12 if n>66 else 0),d*q*.99,.40*(1-a/130),.30,.6,13))
    b=420
    for n in Ns('E2 B2 G3 D4 F#4'): m.put('pad',S.T(b),pad(n,8*q,.26,1.,5,600))
    for k,n in enumerate(Ns('B5 F#6 D6 G6 E6')): m.put('l7',S.T(b+k*1.4),bell(n,2,.32-.04*k,1.4142,1.8,2.2))
    m.put('air',0,noise(S.T(430),.010,2000,.5,6,10,1.2,.05));m.sec=S.T(430)
    return m.master(rt=4.8,damp=.35,size=1.65,pre=.022,revg=.95,dt=q*1.5,dfb=.44,dlp=3800,fade=8,lufs=-17,hiss=.0004,warm=.8,air=2.6)

# 19 季风 ———— 八分之十二拍，二和三叠着走；拇指琴、手鼓、长笛，给热的地方
def t19():
    S=Song(88,64,4);m=S.m;q=S.q;e=1/3
    m.bus('kb',.66,-.22,.30,.22,hpf=180);m.bus('k2',.48,.30,.34,.26,hpf=240);m.bus('mb',.56,.12,.26,.08,hpf=110);m.bus('hd',.80,0,.14,0,hpf=40);m.bus('sh',.28,.22,.10,0);m.bus('bs',.84,0,.05,0,lpf=1500);m.bus('fl',.60,.04,.46,.22,hpf=200);m.bus('st',.40,0,.6,0,hpf=150);m.bus('cho',.66,0,.8,0,hpf=200);m.bus('rn',1,0,.25,0);m.bus('rm',.22,-.3,.25,.05)
    C=[('A1','E4 G4 A4 C5 D5 E5','A3 C4 E4 G4'),('F1','E4 G4 A4 C5 D5 E5','A3 C4 E4 G4'),('G1','D4 G4 A4 B4 D5 E5','A3 B3 D4 G4'),('D2','D4 F4 A4 C5 D5 E5','A3 C4 D4 F4')]
    D=[('C2','E4 G4 A4 C5 D5 E5','G3 B3 D4 E4'),('E2','E4 G4 B4 C5 D5 E5','G3 B3 D4 E4'),('F1','E4 G4 A4 C5 D5 F5','A3 C4 E4 G4'),('G1','D4 G4 A4 B4 D5 G5','A3 B3 D4 G4')]
    K=[0,3,1,4,2,5,3,1,4,2,3,1];K2=[5,None,3,None,4,None,2,None,5,None,3,None]
    TA=[seqp(x) for x in ('0,E5,2 2,D5,.6667 2.6667,C5,.6667 3.3333,A4,.6667','0,C5,1.3333 1.3333,D5,.6667 2,A4,2','0,B4,1.3333 1.3333,D5,.6667 2,G5,2','0,F5,1.3333 1.3333,E5,.6667 2,D5,1.8','0,A5,2 2,G5,.6667 2.6667,E5,.6667 3.3333,C5,.6667','0,E5,1.3333 1.3333,C5,.6667 2,A4,2','0,D5,2 2,B4,.6667 2.6667,A4,.6667 3.3333,G4,.6667','0,A4,3.6')]
    TB=[seqp(x) for x in ('0,G5,2 2,E5,2','0,B4,1.3333 1.3333,D5,.6667 2,E5,2','0,A5,1.3333 1.3333,G5,.6667 2,E5,1 3,C5,1','0,D5,2 2,B4,1 3,G4,1','0,E5,1 1,G5,1 2,C6,2','0,B5,1.3333 1.3333,G5,.6667 2,E5,2','0,E5,1.3333 1.3333,A5,.6667 2,G5,2','0,D5,3.6')]
    def bar(b,c,i,kb=1.,k2=0,mb=0,hd=0,bs=0,st=0,cho=0):
        r,hi,vo=c;r=N(r);r+=12 if r<31 else 0;hi=Ns(hi);vo=Ns(vo)
        for k in range(12):
            t=b+k*e
            if kb: m.put('kb',hum(S.T(t),.004),kalimba(hi[K[(k+(i%2)*2)%12]],.5,(.40+.18*(k%3==0))*kb))
            if k2 and K2[k] is not None: m.put('k2',hum(S.T(t),.004),kalimba(hi[K2[(k+i*2)%12] if K2[(k+i*2)%12] is not None else 2]+12,.5,.36*k2))
        if mb: # 四对三
            for k in range(4): m.put('mb',hum(S.T(b+k),.004),marimba(vo[[0,2,1,3][k]],.6,.46*mb,.6))
            for k in range(6): m.put('mb',hum(S.T(b+k*2*e),.004),marimba(vo[[3,1,2,0,3,1][k]]+12,.5,.32*mb,.5))
        if hd:
            for k,(p,v,s) in {0:(43,.80,0),2:(55,.34,.6),3:(52,.46,.2),5:(55,.38,.7),6:(43,.66,0),7:(52,.40,.2),8:(55,.32,.6),9:(47,.56,.1),11:(55,.42,.8)}.items(): m.put('hd',hum(S.T(b+k*e),.004),hand(p,v*hd*(1+.08*rg.normal()),.24,s))
            for k in range(12): m.put('sh',hum(S.T(b+k*e),.003),shaker((.32 if k%3==0 else .15)*hd,.05,5600))
            for k in (0,4,7,10) if i%2 else (0,4,8): m.put('rm',S.T(b+k*e),rim(.30*hd,1400))
        if bs:
            for a,n,d,v in ((0,r,1.2,.74),(5*e,r+7,.5,.46),(2,r,.9,.60),(3,r+12 if r<36 else r+5,.6,.50),(11*e,r+7,.3,.40)): m.put('bs',hum(S.T(b+a),.004),upright(n,d*q,v*bs))
        if st:
            for n in vo: m.put('st',S.T(b)-.2,strings(n,4*q,.36*st,.9,1.2,.8,.6))
        if cho:
            for n in vo[1:]: m.put('cho',S.T(b)-.2,choir(n,4*q,.34*cho,'o',.7,1.1))
    fl=lambda b,M,v:[m.put('fl',hum(S.T(b+a),.006)+.01,flute(n,d*q*1.02,v+rg.normal(0,.02),.06,vib=17)) for a,n,d in M]
    for i in range(4): bar(i*4,C[i],i,.55+.1*i)
    b=16
    for i in range(8): bar(b+i*4,C[i%4],i,.9,.6 if i>3 else 0,0,.6 if i>3 else 0,.7 if i>1 else 0)
    b=48
    for i in range(8): bar(b+i*4,C[i%4],i,.9,.6,0,.9,.9);fl(b+i*4,TA[i],.52)
    b=80
    for i in range(8): bar(b+i*4,D[i%4],i,.8,.7,.8,1.,.95,.7);fl(b+i*4,TB[i],.56)
    b=112
    for i in range(4): bar(b+i*4,C[i],i,0,.8,1.,.5,0,.8,.8)
    b=128
    for i in range(16):
        bar(b+i*4,C[i%4],i,.95,.7,.6 if i>7 else 0,1.,1.,.5 if i>7 else 0,.6 if i>7 else 0);fl(b+i*4,TA[i%8],.56)
        if i>7: [m.put('k2',S.T(b+i*4+a),kalimba(n,.5,.40)) for a,n,d in TA[i%8]]
    b=192
    for i in range(8): bar(b+i*4,D[i%4],i,.9,.8,.8,1.,1.,.8,.8);fl(b+i*4,TB[i],.60)
    b=224
    for i in range(6): v=1-i/7;bar(b+i*4,C[i%4],i,.9*v+.1,.5*v,0,.7*v if i<4 else 0,.8*v if i<4 else 0);(fl(b+i*4,TA[i],.44*v) if i<2 else None)
    for k,n in enumerate(Ns('A3 E4 G4 C5 E5 D6 A5')): m.put('kb',S.T(248)+k*.13,kalimba(n,.8,.46-.03*k))
    m.put('bs',S.T(248),upright(N('A1'),2.2,.55))
    # 远处的雨和雷
    T=S.T(256);m.put('rn',0,noise(T,.020,3400,.35,3,7,.5,.07));m.put('rn',0,noise(T,.016,900,.6,3,7,.7,.05))
    for a,v in ((6,.5),(58,.4),(116,.6),(188,.45),(236,.5)): m.put('rn',S.T(a),drum(24,v*.5,2.6,.9),1,rg.uniform(-.5,.5))
    m.sec=S.T(253);return m.master(rt=2.2,damp=.46,size=1.15,pre=.014,revg=.85,dt=q*2*e,dfb=.34,dlp=3200,fade=6,lufs=-16.5,warm=1.1,air=1.5)

META=[('11-lingchensandian','凌晨三点',t11),('12-diliubei','第六杯',t12),('13-nuanqipian','暖气片',t13),('14-xiangwei','相位',t14),('15-huibo','回波',t15),('16-shujulianlu','数据链路',t16),('17-xuedesuanshu','雪的算术',t17),('18-guidao','轨道',t18),('19-jifeng','季风',t19)]

# 起居层的房间：渲染、写上招牌上的字、把光分层打包成 assets/home/<房间>.bin。网页里按钟点、天气和谁开了灯现合成颜色
# python3 home.py 3 [只画哪几间，如 lounge,pool]
import os,sys,json,zlib,struct,subprocess,hashlib,gzip
import numpy as np
from PIL import Image,ImageDraw,ImageFont
HERE=os.path.dirname(os.path.abspath(__file__));TMP=os.environ.get('HOME_TMP','/tmp/home');os.makedirs(TMP,exist_ok=True)
OUT=os.path.join(HERE,'..','..','assets','home');os.makedirs(OUT,exist_ok=True)
FONT=os.environ.get('FP_DIR',os.path.join(HERE,'..','fonts','src'))+'/fp%d-full.ttf' # 缝合像素字体全本
NAMES='CONC,CONCD,PLAST,PAINT,FLOORW,TILEF,TILEW,WOOD,WOODD,STEEL,IRON,BRASS,CRIM,GREEN,OLIVE,CREAM,WHITE,PAPER,NAVY,RUG,GLASSD,LEATHER,LEAF,TERRA,BLACK,FELT,WICKER,TEAL,PURPL,WALLP,WALLQ,COPPER,ROPE,YEL,CURT,QUILT,CHROME,BOOK,MIRR,WATER,BRICK,SNOWP,DOORP'.split(',')
MAT={n:i+1 for i,n in enumerate(NAMES)};MAT.update(E0=48,E1=49,E2=50,E3=51,SH0=52,SH1=53,SH2=54,SH3=55,ESCR=56,ERED=57,EGRN=58,EFIRE=59,EDIM=60,ENEON=61)
def cc(src):
    s=b''.join(open(p,'rb').read() for p in [os.path.join(HERE,src+'.c'),os.path.join(HERE,'kit.h'),os.path.join(HERE,'hm.h'),os.path.join(HERE,'..','dream','rm.h')]);k=hashlib.md5(s).hexdigest()[:10];b=f'{TMP}/{src}-{k}'
    if not os.path.exists(b): subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-funroll-loops','-w','-o',b,os.path.join(HERE,src+'.c'),'-lm'])
    return b
def raw(src,k,ss):
    b=cc(src);f=f'{b}-{k}-{ss}.raw'
    if not os.path.exists(f): subprocess.check_call([b,str(k),f+'.tmp',str(ss)]);os.replace(f+'.tmp',f)
    d=open(f,'rb').read();q=np.frombuffer(d,np.int32,8);w,h=int(q[0]),int(q[1]);n=w*h;o=32;r=dict(w=w,h=h,x0=int(q[2]),y0=int(q[3]),f=int(q[5]),push=q[6]/100);r['m']=np.frombuffer(d,np.uint8,n,o).reshape(h,w).copy();o+=n
    for c in ['s','z','a','u','l0','l1','l2','l3']: r[c]=np.frombuffer(d,np.float32,n,o).reshape(h,w).copy();o+=n*4
    subprocess.check_call([b,str(k),f+'.txt','1','p']);L=[];W=[];P=[];g=L
    for l in open(f+'.txt'):
        v=l.split()
        if v[0]=='L': L.append([round(float(x),2) for x in v[1:7]])
        elif v[0]=='W': W.append([round(float(x),2) for x in v[1:]])
        elif v[0]!='P': P.append([round(float(x),3) for x in v])
    r['L']=L;r['W']=W;r['P']=P;return r
# 在某处写字：一格一格点，不要抗锯齿。x,y,z 是字正中所在（米）
def text(r,s,x,y,z,size,mat,sh=.9,only=None,vert=False,dx=0,dy=0):
    f=ImageFont.truetype(FONT%size,size);im=Image.new('1',((size+2) if vert else (size)*len(s)+4,(size+1)*len(s)+3 if vert else size+4));d=ImageDraw.Draw(im);d.fontmode='1'
    if vert:
        for i,c in enumerate(s): d.text((1,1+i*(size+1)),c,1,font=f)
    else: d.text((1,1),s,1,font=f)
    a=np.asarray(im);ys=np.flatnonzero(a.any(1));xs=np.flatnonzero(a.any(0));a=a[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]
    X=round(x*r['push'])-r['x0'] if r['push'] else round(x*r['f']/z)-r['x0'];Y=round(292+(3.435-y)*r['f']/z)-r['y0'];X+=dx-a.shape[1]//2;Y+=dy-a.shape[0]//2
    for j,i in zip(*np.nonzero(a)):
        if 0<=Y+j<r['h'] and 0<=X+i<r['w'] and (only is None or r['m'][Y+j,X+i] in only): r['m'][Y+j,X+i]=mat;r['s'][Y+j,X+i]=sh
M=MAT
def t_lounge(r): pass
def t_pool(r):
    for dx,m,sh in [(1,M['ERED'],.30),(-1,M['ERED'],.30),(0,M['ERED'],.30)]:
        for dy in (-1,0,1): text(r,'弹子房',-4.45,3.52,14.6,12,m,sh,dx=dx,dy=dy)
    text(r,'弹子房',-4.45,3.52,14.6,12,M['ENEON'],1.)
    for i,(n,k) in enumerate([('秦 正正',.28),('薇 正一',.0),('陆 正',-.28)]): text(r,n,1.50,2.12+k,14.64,8,M['PAPER'],.72,only=[M['BLACK']])
def t_laundry(r): text(r,'先掏口袋',3.35,2.44,13.84,8,M['CRIM'],.9,only=[M['CREAM']]);text(r,'再关舱门',3.35,2.24,13.84,8,M['BLACK'],.9,only=[M['CREAM']])
def t_wash(r): text(r,'桑拿',6.34,1.84,13.05,8,M['PAPER'],.8,only=[M['WOODD']])
def t_hall(r):
    D=[(1.9,'楼顶',2.15),(16.0,'休息室',2.25),(19.4,'弹子房',2.15),(22.2,'洗漱间',2.15),(25.0,'洗衣房',2.15),(28.0,'秦',2.12),(30.6,'薇拉',2.12),(33.2,'林 沈',2.12),(35.8,'陆 诺',2.12)]
    for i,(x,s,h) in enumerate(D): text(r,s,x,h+.34,13.25,8,M['PAPER'] if i==0 else M['BLACK'],.9,only=[M['CRIM']] if i==0 else [M['CREAM']])
    text(r,'控制室',4.75,2.86,13.25,8,M['PAPER'],.95,only=[M['CRIM']])
def t_roof(r): text(r,'当心旋翼',-8.05,2.10,13.6,8,M['PAPER'],.9,only=[M['CRIM']]);text(r,'低头快走',-8.05,1.88,13.6,8,M['PAPER'],.9,only=[M['CRIM']])
# 每间：四组灯的颜色；alb 换掉个别材质的颜色
R={
 'lounge':dict(lc=['#ffc67c','#dfe8cc','#ffb468','#96bedc'],alb={'PLAST':'#7c8274'}),
 'pool':dict(lc=['#ffd08a','#ffb45c','#b4dccc','#ff4a3c'],alb={'CURT':'#39534a'}),
 'laundry':dict(lc=['#dfe8d0','#dfe8d0','#ff9448','#cfe0d8']),
 'wash':dict(lc=['#f0eed0','#dce8d0','#ff9c50','#cfe4dc'],alb={'CURT':'#7d9a90'}),
 'qin':dict(lc=['#ffd08c','#ffb86c','#ffc47c','#9ad0a8']),
 'vera':dict(lc=['#ffc080','#ffb060','#ffa860','#ffc88c'],alb={'PLAST':'#7d6a62','CURT':'#4c3a50','RUG':'#5e3a52'}),
 'ls':dict(lc=['#ffd494','#ffdca0','#ffb868','#ffd8a0'],alb={'PLAST':'#879089'}),
 'le':dict(lc=['#ffd08c','#8fe0a8','#ffc880','#ff8a3c']),
 'hall':dict(lc=['#ffc880','#f0e8c8','#a8e0b8','#ffffff']),
 'roof':dict(lc=['#ffd8a0','#e8ecd0','#dfeaf0','#a8d4ff'],alb={'CONC':'#7d827a','CONCD':'#5b615c'})}
enc=lambda v,mx,n:np.clip(np.round(np.sqrt(np.clip(v/mx,0,1))*n),0,n).astype(np.uint8)
def paeth(p):
    q=p.astype(np.int16);a=np.pad(q,((0,0),(1,0)))[:,:-1];b=np.pad(q,((1,0),(0,0)))[:-1];c=np.pad(q,((1,0),(1,0)))[:-1,:-1];t=a+b-c;x,y,z=abs(t-a),abs(t-b),abs(t-c);return (q-np.where((x<=y)&(x<=z),a,np.where(y<=z,b,c))).astype(np.uint8)
def edges(r): # 前后隔得远的地方：靠后的一侧压一道暗边，靠前的上沿提一点亮
    z=np.where(r['m']>0,r['z'],1e9);n=np.minimum.reduce([np.roll(z,1,0),np.roll(z,-1,0),np.roll(z,1,1),np.roll(z,-1,1)]);e=r['m']>=48;s=np.where((z-n>.22)&~e,r['s']*.74,r['s']);u=np.roll(z,1,0);return np.where((u-z>.22)&~e,np.minimum(s*1.18,1.25),s)
def pack(name,r,keep=None,**k):
    pl=[];D=[];off=0;P=[('m',r['m']),('s',np.clip(np.round(edges(r)/1.3*31),0,31).astype(np.uint8)),('a',enc(r['a'],1.6,47)),('u',enc(r['u'],1.3,31))]+[('l%d'%i,enc(r['l%d'%i],2.2,47)) for i in range(4)]+[('z',np.clip(np.round((r['z']-5)*(12 if not k.get('far') else 6)),0,255).astype(np.uint8))]
    for n,p in P:
        if n not in('m','s','z') and p.max()==0: continue
        a,b=p.tobytes(),paeth(p).tobytes();f=int(len(zlib.compress(b,6))<len(zlib.compress(a,6)));pl.append([n,f,off]);D.append(b if f else a);off+=p.size
    H=dict(name=name,w=r['w'],h=r['h'],x0=r['x0'],y0=r['y0'],f=r['f'],push=r['push'],pl=pl,L=r['L'],W=r['W'],P=r['P'],**k);hd=json.dumps(H,ensure_ascii=False,separators=(',',':')).encode();g=gzip.compress(struct.pack('<I',len(hd))+hd+b''.join(D),9,mtime=0);open(os.path.join(OUT,name+'.bin'),'wb').write(g);print(f'{name} {r["w"]}x{r["h"]} {len(g)//1024} KB',flush=True)
if __name__=='__main__':
    ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
    for n in (sys.argv[2].split(',') if len(sys.argv)>2 else R):
        c=R[n];r=raw(n,1,ss);globals().get('t_'+n,lambda r:0)(r);k=dict(lc=c['lc'],alb={str(MAT[a]):v for a,v in c.get('alb',{}).items()});pack(n,r,**k,**({'far':1} if n=='roof' else {}))
        if n=='hall': pack('hallfg',raw(n,2,max(1,ss-1)),lc=c['lc'],alb={})
        if n=='roof':
            for i,q in ((2,'heli'),(3,'heliopen')): pack(q,raw(n,i,ss),lc=c['lc'],alb={})

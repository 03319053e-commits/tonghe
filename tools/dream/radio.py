# 老收音机：渲成一张小图，收成颜色号，存成和人物图集一样的格式 assets/radio.bin（光照由网页按屋里的灯来算）
import gzip,json,struct,sys
from paint import *
ALB={1:'#8a5a38',2:'#6a4228',3:'#cdb27c',4:'#d0a858',5:'#e6cf96',6:'#4a8a58',7:'#e0d4b4',8:'#1a1612',9:'#5c3a26',10:'#8a3434',11:'#c8b890',12:'#e6dfc8'}
LIGHT=[(0,'#14100e'),(.2,'#3a2e28'),(.45,'#86786a'),(.7,'#c8b8a0'),(1,'#fff4dc')]
r=Raw('radio',1,5);im=paint(r,ALB,LIGHT,None,edge=.35,nt=8,gain=1.3,lift=.03)
# 外面描一圈深线，和人物一致
a=im[...,3]>0;pad=np.pad(a,1);n=(pad[:-2,1:-1]|pad[2:,1:-1]|pad[1:-1,:-2]|pad[1:-1,2:])&~a;im[n]=(18,14,12,255)
def spot(k): y,x=np.nonzero(r.m==k);return x,y
ex,ey=spot(6);dx,dy=spot(5);EYE=[int(round(ex.mean()))+r.x0,int(round(ey.mean()))+r.y0];DIAL=[int(dx.min())+r.x0,int(dy.min())+r.y0,int(dx.max())+r.x0+1,int(dy.max())+r.y0+1];print(EYE,DIAL)
im=pal(im,60);q=im[...,3]>0;u,ix=np.unique(im[q][:,:3],axis=0,return_inverse=True);m=np.zeros(q.shape,np.uint8);m[q]=ix.reshape(-1)+1
head=json.dumps(dict(layers=[dict(name='f_set',w=r.w,h=r.h,pal=['#%02x%02x%02x'%tuple(c) for c in u],fr=dict(r0=[0,0,r.w,r.h,-r.x0,-r.y0,0,0]),eye=EYE,dial=DIAL,off=0)])).encode()
open(os.path.join(HERE,'..','..','assets','radio.bin'),'wb').write(gzip.compress(struct.pack('<I',len(head))+head+m.tobytes(),9,mtime=0));print(r.w,r.h,len(u),'色')
A=Image.new('RGB',(r.w,r.h),(60,70,68));I=Image.fromarray(im);A.paste(I,(0,0),I);A.resize((r.w*8,r.h*8),0).save(f'{PIC}/radio.png')

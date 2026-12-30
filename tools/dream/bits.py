# 零碎的小图：摩天轮、鹿、修士
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('bits')
L=[(0,'#0a1014'),(.2,'#1c2a2e'),(.42,'#4a5a54'),(.66,'#a09068'),(.85,'#d8b878'),(1,'#fff0c4')]
A={1:'#5a6a6c',2:'#a08a5c',3:'#ffffff',4:'#a07a54',5:'#d0b894',6:'#b8a888',7:'#1a1c1c',8:'#7a6a58',9:'#6a5a4c',10:'#c8b890',11:'#e8dcb8',12:'#ffffff',13:'#c8a080'}
E={3:('#c8843c','#ffeeb8'),12:('#f0a848','#fff4c8')}
B.sheet('wheel',[paint(Raw('bits',i,5),A,L,'#1c2a34',F=np.full((128,128),.25),emit=E,nt=8) for i in range(1,9)],ax=64,ay=64)
B.sheet('wstand',[paint(Raw('bits',9,5),A,L,'#1c2a34',F=np.full((84,90),.25),nt=8)],ax=45,ay=4)
B.sheet('deer',[paint(Raw('bits',11+i,5),A,L,None,edge=.3,nt=9,gain=1.05) for i in range(4)],ax=27,ay=47)
for z in range(6): # 六种大小；每种朝里、半转、侧着走三个方向，各两步
    F=[paint(Raw('bits',21+z*6+i,5),A,L,None,emit=E,edge=.3,nt=8,gain=1.1) for i in range(6)];B.sheet(f'monk{z}',F,ax=F[0].shape[1]//2,ay=F[0].shape[0]-2)
I=Image.new('RGB',(1040,190),(44,58,58));x=0
for n,y in (('wheel',0),('wstand',100)): q=Image.open(f'{OUT}/bits-{n}.webp').convert('RGBA');I.paste(q,(0,y),q)
x=100
for n in ('deer','monk0','monk1','monk2','monk3'): q=Image.open(f'{OUT}/bits-{n}.webp').convert('RGBA');I.paste(q,(x,135),q);x+=q.width+10
I.resize((2080,380),0).save(f'{PIC}/bits.png')
# 双翼机的中号和小号
q=np.asarray(Image.open(f'{OUT}/biplane-plane.webp').convert('RGBA')).astype(float);n=q.shape[1]//100
def small(k,name):
    w,h=int(100*k),int(64*k);F=[]
    for i in range(n):
        a=q[:,i*100:i*100+100];p=a.copy();p[...,:3]*=p[...,3:]/255;o=np.asarray(Image.fromarray(p.astype(np.uint8)).resize((w,h),Image.BOX)).astype(float);al=o[...,3:]/255;c=np.where(al>0,o[...,:3]/np.maximum(al,.01),0);m=al[...,0]>.30;r=np.zeros((h,w,4),np.uint8);r[m,:3]=step(np.clip(c[m]*.92+np.array([18,20,18]),0,255));r[m,3]=255;F.append(r)
    B.sheet(name,F,ax=w//2,ay=h//2)
small(.5,'planem');small(.28,'planes')
B.save()

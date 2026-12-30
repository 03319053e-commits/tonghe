# 天体仪大厅
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('orrery')
LIGHT=[(0,'#080c0f'),(.16,'#141d20'),(.32,'#28332f'),(.48,'#4c5344'),(.66,'#8a784c'),(.83,'#cfa35c'),(1,'#ffe2a0')]
ALB={1:'#a8a898',2:'#c0bca8',3:'#d4a24c',4:'#5e6866',5:'#ffffff',6:'#4a6a70',7:'#8c9488',8:'#c89a4c',9:'#ffffff',10:'#ffffff',11:'#7a5236',12:'#6a3030',13:'#d8ceae',14:'#96302f',15:'#0c1012',16:'#3c5c62',30:'#ffffff',31:'#ffffff',32:'#ffffff',33:'#ffffff'}
E={5:('#7c8c7c','#fff4cc'),9:('#c07a34','#ffe2a0'),10:('#b8602a','#fff0b8')}
r=Raw('orrery',1,ss);im=paint(r,ALB,LIGHT,lambda X,Y:grad([(0,'#1c2a2e'),(1,'#7a683e')],np.clip(1-np.hypot(X,(Y-240))/420,0,1)),D=520,Fmax=.4,emit=E,edge=.2,gain=.98);B.add('hall',im,r.x0,r.y0,.14,colors=240)
r=Raw('orrery',2,max(2,ss));im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.3,lift=.03);B.add('core',im,r.x0,r.y0,.20)
r=Raw('orrery',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.22,lift=.03);B.add('stage',im,r.x0,r.y0,1)
PL=dict(a=('#b08a68','#8a6248'),b=('#d8c090','#b89a62'),d=('#a84a34','#7c3428'),e=('#c8a078','#a06c4c'),g=('#8ab0aa','#6c9490'),h=('#4c7484','#3c5c70'))
St=range(0,16,1 if ss>1 else 4)
for k,(a,b) in PL.items():
    A={**ALB,30:a,33:b};z=dict(a=.34,b=.50,d=.42,e=1.,g=.62,h=.60)[k];F=[]
    for i in St:
        r=Raw('orrery',11+i,4);im=paint(r,A,[(0,'#0a1014'),(.2,'#1c2a30'),(.45,'#6a6450'),(.75,'#d8b478'),(1,'#fff0c8')],None,nt=9);q=Image.fromarray(im);w=max(9,int(round(64*z)));F.append(np.asarray(q.resize((w,w),Image.NEAREST)))
    B.sheet('p'+k,F,ax=F[0].shape[1]//2,ay=F[0].shape[0]//2)
A={**ALB,31:'#d8b880',32:'#c8b088'};F=[paint(Raw('orrery',31+i,4),A,[(0,'#0a1014'),(.2,'#1c2a30'),(.45,'#6a6450'),(.75,'#d8b478'),(1,'#fff0c8')],None,nt=9) for i in St];B.sheet('pf',F,ax=46,ay=32)
B.sheet('gear',[paint(Raw('orrery',51+i,2 if ss<2 else 3),ALB,LIGHT,None,edge=.3,gain=1.5,lift=.04) for i in range(0,12,1 if ss>1 else 4)],ax=120,ay=120)
B.sheet('cog',[paint(Raw('orrery',70+i,4),ALB,LIGHT,None,edge=.3) for i in range(2)],ax=31,ay=31)
A=Image.new('RGB',(1000,330),(40,54,54));x=0
for n in ('pa','pb','pd','pe','pg','ph','pf'): q=Image.open(f'{OUT}/orrery-{n}.webp').convert('RGBA');A.paste(q.crop((0,0,min(q.width,280),q.height)),(x,0),q.crop((0,0,min(q.width,280),q.height)));x+=min(q.width,280)+6
q=Image.open(f'{OUT}/orrery-gear.webp').convert('RGBA');A.paste(q,(0,80),q);q=Image.open(f'{OUT}/orrery-cog.webp').convert('RGBA');A.paste(q,(760,100),q);A.resize((1500,495),0).save(f'{PIC}/orrery-s.png');B.save()

# 霓虹游行
import sys
from paint import *
ss=int(sys.argv[1]) if len(sys.argv)>1 else 3
B=Book('neon')
LIGHT=[(0,'#080d12'),(.15,'#142129'),(.32,'#273c43'),(.50,'#466061'),(.68,'#7a867a'),(.85,'#b8a084'),(1,'#f0d2a4')]
ALB={1:'#7e8a8c',2:'#8c7c78',3:'#6c787a',4:'#ffffff',5:'#ffffff',6:'#10161a',7:'#5c6a66',8:'#14181c',9:'#8c3438',10:'#161c20',11:'#ffffff',12:'#ffffff',13:'#ffffff',14:'#5e6a6c',15:'#6a7674',16:'#5c6864',17:'#ffffff',18:'#8e2c32',19:'#8aa09c',20:'#7a5c42',30:'#ffffff',31:'#ffffff',32:'#d8b060',33:'#ffffff',34:'#ffffff',35:'#ece4c8',36:'#c0a878',37:'#8c2a30',38:'#a83a36',39:'#c8a080',40:'#8a7a52',41:'#38464c',50:'#ffffff'}
E={4:('#5a3420','#e8a860'),5:('#1c4a4c','#8cc8b8'),11:('#b03038','#ff9a88'),12:('#2a8a84','#b0f0dc'),13:('#b87428','#ffe0a0'),17:('#12383a','#8ad0bc')}
P1={**E,30:('#4e151c','#d0684a'),31:('#7c4c20','#f2cf8a'),33:('#17484a','#66b8a4'),34:('#d8c890','#fff8d8')}
P2={**E,30:('#5c5242','#d8c8a0'),31:('#611a20','#d2603f'),33:('#17484a','#66b8a4'),34:('#101418','#28343a')}
SKY=[(0,'#070b10'),(140,'#0f1b22'),(240,'#22343a'),(300,'#4a3c3c')]
def cl_(c,X,Y):
    n=noise(*X.shape,190,40,17,5);v=dq(np.clip((n-.42)*3.2,0,1)*np.clip((Y-20)/160,0,1),7,1.5,int(X[0,0]),0)[...,None];s=grad([(0,'#13222a'),(.5,'#3a3a40'),(1,'#7a4440')],np.clip((Y-60)/230,0,1));return c+(s-c)*v*.72
W=1180
B.add('sky',sky(W,330,0,SKY,26,-W//2,cl_),-W//2,0,.02)
fog=lambda X,Y:grad([(0,'#1a2a30'),(1,'#5c4644')],np.clip((Y-60)/250,0,1))
r=Raw('neon',1,ss);im=paint(r,ALB,LIGHT,fog,D=620,Fmax=.74,emit=E,edge=.2);B.add('far',im,r.x0,r.y0,.07)
fog=lambda X,Y:grad([(0,'#16242a'),(1,'#50443f')],np.clip((Y-60)/300,0,1))
r=Raw('neon',2,ss);im=paint(r,ALB,LIGHT,fog,D=420,Fmax=.4,emit=E,edge=.3,gain=1.05);B.add('street',im,r.x0,r.y0,.24)
r=Raw('neon',9,ss);im=paint(r,ALB,LIGHT,None,emit=E,edge=.3,gain=1.0);B.add('stage',im,r.x0,r.y0,1)
S=2 if ss<2 else 4;st=4 if ss<2 else 1
def P(ks,em,**k): return [paint(Raw('neon',i,S),ALB,LIGHT,None,emit=em,edge=.35,nt=9,**{'gain':1.45,'lift':.06,**k}) for i in ks]
B.sheet('dh',P(range(11,19,st),P1),ax=74,ay=60);B.sheet('ds',P([19],P1),ax=24,ay=38);B.sheet('dt',P([20],P1),ax=32,ay=30)
B.sheet('koi',P(range(21,29,st),P2),ax=39,ay=26);B.sheet('pole',P(range(31,39,st),P1,gain=1.7),ax=11,ay=52);B.sheet('cart',P(range(51,55),P1),ax=66,ay=114)
UM=[('#5a1c22','#e06a5c'),('#1a4a4c','#78c0b0'),('#8a6428','#f0d08c'),('#3a464c','#b8c0b4')]
for i,u in enumerate(UM): B.sheet(f'um{i}',P(range(41,49,st),{**P1,50:u},gain=1.7),ax=16,ay=42)
A=Image.new('RGB',(900,420),(24,34,38))
def put(n,x,y): q=Image.open(f'{OUT}/neon-{n}.webp').convert('RGBA');A.paste(q,(x,y),q)
put('dh',0,0);[put('ds',300+i*26,20+int(8*np.sin(i*.7))) for i in range(9)];put('dt',540,20);put('koi',0,110);put('pole',300,110);put('cart',0,200);[put(f'um{i}',350+i*130,110) for i in range(4)]
A.resize((1800,840),0).save(f'{PIC}/neon-s.png');B.save()

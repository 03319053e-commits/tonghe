import sys,importlib
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from px import *
import mat
W,H,K,OX,OY=128,100,.66,64,11
TOP=dict(lin=13,shen=11,qin=10,eino=17,lu=13,vera=20,qy=19,vy=20,cat=4,guest=11)
def go(n,m=0,b=0,k=K,w=W,h=H,ox=OX,oy=None,seed=7):
    oy=TOP.get(n,OY) if oy is None else oy
    M=importlib.import_module("young" if n in ("qy","vy") else n);A=Art(w,h,k,ox,oy);getattr(M,n)(A,m,b);return mat.paint(A,seed)
def on(a,z,bg='#1d2826'):
    b=Image.new('RGBA',a.size,bg);b.alpha_composite(a);return b.convert('RGB').resize((a.size[0]*z,a.size[1]*z),Image.NEAREST)
if __name__=='__main__':
    n=sys.argv[1];a=go(n);z=9;W2=Image.new('RGB',(W*z+320,H*z),'#1d2826');W2.paste(on(a,z),(0,0));W2.paste(on(a,3),(W*z+10,0));W2.paste(on(a,2),(W*z+10,310));W2.paste(on(go(n,2),2),(W*z+10,520));W2.paste(on(go(n,0,1),2),(W*z+110,700));W2.save('/tmp/v.png');print(W2.size)

# 头像：一人四帧（闭嘴、半张、张开、眨眼）横排，十人竖排，写出 assets/say/cast.png。一格 128×100
# 需要 numpy、Pillow、skia-python。先固定散列种子，重画才会一格不差：PYTHONHASHSEED=0 python3 tools/say/bake.py
import sys,importlib,os
R0=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,R0)
from px import *
import mat
from view import TOP,K
W,H=128,100;WHO=['qin','lu','shen','lin','vera','eino','cat','qy','vy','guest'] # 和 js/crew/window.js 里的 ROW 一个顺序
def one(n):
    M=importlib.import_module('young' if n in('qy','vy') else n);return mat.frames(getattr(M,n),W,H,K,64,TOP[n])
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(os.cpu_count()) as ex: R=dict(zip(WHO,ex.map(one,WHO)))
    S=Image.new('RGBA',(W*4,H*len(WHO)))
    for j,n in enumerate(WHO):
        for i,a in enumerate(R[n]): S.paste(a,(i*W,j*H))
    # 亮度不在这里压：网页按画面此刻的明暗现调
    o=sys.argv[1] if len(sys.argv)>1 else os.path.join(R0,'..','..','assets','say','cast.png');S.save(o,optimize=True);print(S.size,os.path.getsize(o)//1024,'KB')

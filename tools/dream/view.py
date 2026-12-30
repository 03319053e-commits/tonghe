# 把一个或几个梦拼起来看：python3 view.py id [cam] —— 只看已经存好的图层
import sys,json,os
import numpy as np
from PIL import Image
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','dream')
PIC=os.environ.get('DREAM_PIC','/tmp/dream/pic');os.makedirs(PIC,exist_ok=True)
def ld(f): return np.asarray(Image.open(os.path.join(D,f)).convert('RGBA'))
def shot(id,cam=0,V=720,H=400,top=100):
    J=json.load(open(f'{D}/{id}.json'));o=np.zeros((H,V,3),float)
    for n,l in J['layers'].items():
        if 'x' not in l: continue
        im=ld(f'{id}-{n}.webp').astype(float);h,w=im.shape[:2]
        for j in range(h):
            y=l['y']+j-top
            if not 0<=y<H: continue
            p=l['p']
            if l.get('ground'): p=(l['y']+j-292)/(474-292)
            x=int(round(V/2-cam*p+l['x']))
            row=im[j]
            if l.get('wrap'):
                W=l['wrap'];xs=(np.arange(V)-x)%W;xs=np.where(xs<w,xs,0);s=row[xs]
                a=s[:,3:]/255*((np.arange(V)-x)%W<w)[:,None];o[y]=o[y]*(1-a)+s[:,:3]*a;continue
            a0,a1=max(0,x),min(V,x+w)
            if a1<=a0: continue
            s=row[a0-x:a1-x];a=s[:,3:]/255;o[y,a0:a1]=o[y,a0:a1]*(1-a)+s[:,:3]*a
    return o.astype(np.uint8)
if __name__=='__main__':
    id=sys.argv[1];c=float(sys.argv[2]) if len(sys.argv)>2 else 0
    im=shot(id,c);Image.fromarray(im).resize((1440,800),Image.NEAREST).save(f'{PIC}/{id}-v.png')

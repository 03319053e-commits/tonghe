# 料：每种材质一套颜色和笔刷。影子换色相（紫、青、赭），不在原色上加黑
import numpy as np
from px import *
LINE={'ln':'#1b1a33','ln.skin':'#5e2f3c','ln.hair':'#11173d','ln.cloth':'#16222f','ln.lip':'#6d2230','ln.sil':'#34355c','ln.rust':'#3f1a30'}
# key: (底色, [(笔刷, 颜色组, 参数)...], 走向)
M={
 'skin':('#ebc4a4',[('knife',['#efbfa0','#f1cfae','#ecc89f','#e8bda3'],dict(dens=.03,W=(2,4),H=(1,2),sc=11))],None),
 'skin.l':('#f7dfc1',[],None),
 'skin.b':('#e9a690',[('dab',['#e59a8a','#eeb296'],dict(dens=.16,L=(1,3),A=-.7))],None),
 'skin.s':('#bd8481',[('knife',['#ab788e','#b98a70','#c78c84','#a17f94'],dict(dens=.07,W=(2,4),H=(1,2),sc=8))],None),
 'skin.d':('#8a5568',[],None),
 'linen':('#e7e0d0',[('dab',['#d5dbe2','#f1e4c4','#ddd2d6'],dict(dens=.12,L=(2,4),A=.6))],None),
 'linen.s':('#a3a5c0',[('dab',['#a8b6b1','#b79fb0','#8f97b8'],dict(dens=.18,L=(2,4),A=.6))],None),
 'silk':('#b62f3d',[('dab',['#c8433f','#a4284b'],dict(dens=.07,L=(3,5),A=.2,jit=.15))],None),
 'silk.s':('#701a3d',[('dab',['#5b1c4c','#862138'],dict(dens=.1,L=(3,5),A=.2,jit=.15))],None),
 'silk.l':('#ef8a66',[('stip',['#f8c39a'],dict(dens=.12,two=.6))],None),
 'gold':('#c9943b',[('stip',['#b3903f','#d9a248','#bb7440'],dict(dens=.2,sc=3))],None),
 'gold.l':('#fff0b0',[],None),'gold.s':('#7a4630',[('stip',['#6f5a34','#5f3440'],dict(dens=.25,sc=3))],None),
 'steel':('#71807f',[('knife',['#66788a','#7f8a78','#6b7f88'],dict(dens=.08,W=(2,3),H=(1,2)))],None),
 'steel.l':('#d5e0d0',[],None),'steel.s':('#3b4659',[('knife',['#443f5e','#33505a'],dict(dens=.08))],None),
 'pad':('#23263f',[('stip',['#2c2a4c','#1e2f42'],dict(dens=.16))],None),
 'wool':('#808b8d',[('stip',['#8d879c','#9a937b','#6d8595','#8b988f'],dict(dens=.42,sc=6,two=.5)),('hatch',['#6f7a84','#767389'],dict(step=4,slope=1,keep=.55))],None),
 'wool.s':('#525c72',[('stip',['#5f557b','#47616300'[:7],'#5d6170'],dict(dens=.42,sc=6,two=.5)),('hatch',['#444c66','#4b4468'],dict(step=4,slope=1,keep=.55))],None),
 'wool.l':('#b3baa9',[('stip',['#cfc3a3','#a7b6b6'],dict(dens=.35,sc=4))],None),
 'serge':('#366350',[('hatch',['#417252','#2f5e64','#5b6c44'],dict(step=3,slope=-1,keep=.75,sc=7))],None),
 'serge.s':('#203a45',[('hatch',['#26304f','#2f3d30','#1b4348'],dict(step=3,slope=-1,keep=.75,sc=6))],None),
 'serge.l':('#6b8a5c',[],None),
}
def cloth(n,b,s,l,B,S,kind='stip',step=4,slope=1,dens=.4,H=None):
    M[n]=(b,[(kind,B,dict(dens=dens,sc=6)if kind!='hatch' else dict(step=step,slope=slope,keep=.75,sc=7))]+([('hatch',H,dict(step=step,slope=slope,keep=.5))] if H else []),None)
    M[n+'.s']=(s,[(kind,S,dict(dens=dens,sc=6)if kind!='hatch' else dict(step=step,slope=slope,keep=.75,sc=6))],None);M[n+'.l']=(l,[],None)
def hair(name,b,s,l,d,B,S,Lh,D):
    M[name]=(b,[('dry',B,dict(dens=.085,L=(5,10),sc=7,gap=.18)),('dab',B[:2],dict(dens=.03,L=(2,4)))],name)
    M[name+'.s']=(s,[('dry',S,dict(dens=.085,L=(4,9),sc=6,gap=.2))],name);M[name+'.l']=(l,[('dab',Lh,dict(dens=.22,L=(1,3),jit=.1,sc=4))],name);M[name+'.d']=(d,[('dry',D,dict(dens=.07,L=(4,8),sc=6))],name)
hair('silver','#c3c9cf','#8086aa','#faf6e8','#565b82',['#b0afcf','#a6bbcb','#dfd6bd','#b9c9ba'],['#6d72a0','#7d7098','#6c899c'],['#e9ddbf','#d8e2e6','#fdfaf0'],['#48497a','#5c5580'])
hair('rust','#b75d2c','#7b2f36','#efa651','#4e2139',['#cf7630','#a0463a','#c98a3e','#97512e'],['#682244','#87472e','#5d2a4c'],['#f7c878','#de8a3e'],['#3f1a3e','#5d2a34'])
hair('navy','#31467c','#1f2a58','#86a7d8','#161c40',['#29408c','#3d5a94','#473f86','#2a5d88'],['#2d2560','#17325a','#3a2a63'],['#aed0e4','#c8bb98','#7a92d8'],['#231a48','#122a45'])
cloth('coat','#4a5a55','#262f42','#7d8c78',['#54654f','#44586a','#5f5f56','#3d5058'],['#2f2b48','#22383f','#343a3a'],H=['#3c4a4c','#413f56'])   # 军大衣：粗呢
cloth('lining','#9a2a3a','#571938','#c8553f',['#ad3a3a','#8c2449'],['#48164a','#6b2230'],'dab',dens=.12)                                             # 大衣里子
cloth('canvas','#6a7043','#3b4038','#99995c',['#7b7a42','#5c6f4c','#7d6a3f','#5a6358'],['#35324a','#45472f','#2f454a'],'hatch',step=3,slope=1)        # 帆布棉袄
M['fur']=('#d3ccbc',[('dab',['#b9b4c6','#efe8d2','#c9b48f','#a9b2bb','#dcd3c4'],dict(dens=.5,L=(1,3),jit=1.2,sc=4)),('stip',['#8f8aa6','#fbf6e6'],dict(dens=.1))],None)
M['fur.s']=('#928ea6',[('dab',['#7d7a9c','#a79c93','#7c8b9c','#aaa3b4'],dict(dens=.5,L=(1,3),jit=1.2,sc=4)),('stip',['#5f5c82'],dict(dens=.1))],None)
M['leather']=('#7b4a34',[('knife',['#8a5839','#6a3b3a','#8f6b40'],dict(dens=.07,W=(2,4),H=(1,1))),('dry',['#a87648','#5a3038'],dict(dens=.02,L=(3,7),A=.3,gap=.35))],None)
M['leather.s']=('#442638',[('knife',['#3a2046','#57322f'],dict(dens=.07,W=(2,4),H=(1,1)))],None);M['leather.l']=('#d09a5e',[('stip',['#e6bd84'],dict(dens=.2))],None)
M['iron']=('#8a939a',[('knife',['#76808f','#9aa294','#8d8a9c','#a0785c'],dict(dens=.1,W=(1,3),H=(1,2)))],None);M['iron.s']=('#4a5068',[('knife',['#5a4a5c','#3d5563'],dict(dens=.1))],None);M['iron.l']=('#e9efe2',[],None)
hair('chest','#8b5130','#4c2939','#e0a75c','#331c37',['#a8662f','#7a433f','#9b713a','#6e4a2d'],['#3d1e42','#62392c'],['#f0ca86','#c98a48'],['#2a1638','#45252f'])
hair('lilac','#b8abc6','#75679a','#f5ebee','#4f4577',['#a493c8','#ccb8bd','#a5b3ca','#cabfae'],['#62558f','#856a90','#647998'],['#fdf6e6','#dccbe0'],['#433a72','#5a4a70'])
hair('black','#2b3358','#191d3f','#6f88b8','#12142f',['#263a6e','#3d3568','#2a4a66'],['#241c48','#16304a'],['#96b2cc','#8a86b8'],['#1c1640'])
hair('brown','#8d5436','#4f2b3e','#e2a86c','#36203c',['#a5663a','#7d4348','#94703f'],['#401f44','#643b32'],['#f3cd98','#c98553'],['#2c1840'])
cloth('felt','#7a744c','#454238','#b2a870',['#8a7d48','#6b7452','#85684a','#6f7762'],['#3a344e','#4f4a30','#34474c'],dens=.34)
cloth('cap','#66806a','#3b5250','#a3b48e',['#758a62','#5a7c7c','#7f8560','#6b7286'],['#33456a','#4a5a42','#44406a'],dens=.3)
cloth('tunic','#58725a','#324846','#8fa47c',['#6a7f56','#4b6f6c','#70714e'],['#2f3b5a','#40503a'],'hatch',step=3,slope=-1)
M['rknit']=('#b8353c',[('knit','#8a2144',dict(light='#dc6650'))],None);M['rknit.s']=('#7c1f3e',[('knit','#571642',dict(light='#a2383f',keep=.8))],None)
M['brocade']=('#2f6d5a',[('dab',['#3a7d5a','#2a6072','#4c7a4e'],dict(dens=.09,L=(3,5),A=.9,jit=.15)),('dry',['#5a9a78'],dict(dens=.012,L=(4,7),A=.9))],None);M['brocade.s']=('#1c4148',[('dab',['#26365e','#23503f'],dict(dens=.1,L=(3,5),A=.9,jit=.15))],None);M['brocade.l']=('#8cc4a0',[],None)
M['lace']=('#e6dfd8',[('lace','#8d80a6',{})],None);M['lace.s']=('#a79dbd',[('lace','#6a5f90',{})],None)
M['paper']=('#d9c08c',[('dab',['#e6d3a4','#c9ad7c','#cdbf9c'],dict(dens=.12,L=(2,5),A=.15))],None);M['paper.s']=('#9d7f72',[('dab',['#8c7080','#a98f6c'],dict(dens=.14,L=(2,4),A=.15))],None);M['sheet']=('#efe9da',[('dab',['#dfe3e4','#f6eccb'],dict(dens=.08,L=(2,4),A=.15))],None)
hair('tabby','#c97a34','#8a4238','#f2bb68','#5e2c3e',['#dc9040','#b8643a','#d39c4c','#b9703a'],['#73354a','#a0563a'],['#f9d694','#e79a4e'],['#4c2244'])
hair('cream','#efe0c4','#b3a0ad','#fff8e8','#8a7898',['#e2cba6','#f7ecd6','#dcd0cf'],['#a08fae','#c2aea4'],['#ffffff'],['#7a6a92'])
M['velour']=('#9ba1a8',[('stip',['#aab1b4','#8d92a2','#b3ae9f','#878d9b'],dict(dens=.5,sc=3,two=.4))],None);M['velour.s']=('#5e6480',[('stip',['#6c6f8c','#525a72','#6f6a7a'],dict(dens=.5,sc=3,two=.4))],None);M['velour.l']=('#cdd2cc',[('stip',['#dcdccb'],dict(dens=.3,sc=3))],None)
M['shell']=('#363c55',[('stip',['#3f4460','#2f3a50','#454358'],dict(dens=.22,sc=4))],None);M['shell.s']=('#1f2239',[('stip',['#2a2745','#1b2b3b'],dict(dens=.2,sc=4))],None);M['shell.l']=('#8b97ad',[],None)
def paint(A,seed=7,raw=False):
    reg,ln,tot=A.grid();h,w=reg.shape;C=np.zeros((h,w,3));al=np.zeros((h,w));al[A.cov>.5]=255;fl={}
    for i in np.unique(reg):
        if not i: continue
        n=A.names[i];m=reg==i
        if n.startswith('#'): C[m]=rgb(n[:7]);continue
        c,ops,fn=M[n];C[m]=rgb(c);br=Brush(C,seed+sum(map(ord,n)))
        for kind,cols,kw in ops:
            kw=dict(kw)
            if fn and kind in('dab','dry'):
                if fn not in fl: fl[fn]=A.flow(fn)
                kw['A']=fl[fn]
            if kind=='lace': br.lace(m,cols);continue
            if kind=='knit': br.knit(m,cols,kw.pop('light'),**kw)
            else: getattr(br,kind)(m,cols,**kw)
    base=C.copy();st=np.zeros((h,w),int)
    for i in np.unique(ln):
        if not i: continue
        n=A.names[i];c=np.array(rgb(LINE.get(n,n)[:7]));full=(ln==i)&(tot>=.46);half=(ln==i)&(tot>=.2)&(tot<.46)&(al>0);C[full]=c;al[full]=255;C[half]=base[half]*.45+c*.55;st[full]=2;st[half]=1
    im=np.dstack([C,al]).round().clip(0,255).astype('uint8')
    if raw:
        N=np.array([hash(n)%(1<<40) if n else 0 for n in A.names]);return im,N[reg],np.where(st>0,N[ln]*3+st,0)
    return Image.fromarray(im,'RGBA')
def frames(draw,w,h,k,ox,oy,seed=7):
    """闭嘴、半张、张开、眨眼"""
    out=[]
    for m_,b_ in ((0,0),(1,0),(2,0),(0,1)):
        A=Art(w,h,k,ox,oy);draw(A,m_,b_);im,R,L=paint(A,seed,True)
        if out: ch=(R!=R0)|(L!=L0)|(im[...,3]!=out[0][...,3]);q=out[0].copy();q[ch]=im[ch];im=q
        else: R0,L0=R,L
        out.append(im)
    return [Image.fromarray(a,'RGBA') for a in out]

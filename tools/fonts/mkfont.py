# 由缝合像素字体（SIL OFL 1.1）裁出网页用的子集。先把 fusion-pixel 的 zh_hans 比例体 TTF 放到 src/fp12.ttf、fp10.ttf、fp8.ttf
# 下载：https://github.com/TakWolf/fusion-pixel-font/releases
import os,glob,json
from fontTools import subset
from fontTools.ttLib import TTFont
R=os.path.dirname(os.path.abspath(__file__));SRC=os.path.join(R,'src','');OUT=os.path.join(R,'..','..','assets','fonts','')
def gb(l1,l2):
    s=set()
    for a in range(l1,l2+1):
        for b in range(0xA1,0xFF):
            try: s.add(ord(bytes([a,b]).decode('gb2312')))
            except UnicodeDecodeError: pass
    return s
L1=gb(0xB0,0xD7) # GB2312 一级常用字
SYM=set(range(0x20,0x7F))|set(range(0xA0,0x180))|set(range(0x2010,0x2040))|set(range(0x2070,0x20A0))|set(range(0x2190,0x21A0))|set(range(0x2200,0x2270))|set(range(0x2460,0x2474))|set(range(0x2500,0x2610))|set(range(0x3000,0x3020))|set(range(0xFF00,0xFFF0))|{0x2103,0x2109,0x2116,0x3bc,0xb5}|set(range(0x2160,0x216A))
# 界面和地图标注里用到的生僻字并进基本子集，免得开场就要下载大字库
ROOT=os.path.join(R,'..','..','');T=open(ROOT+'index.html',encoding='utf8').read()+''.join(open(f,encoding='utf8').read() for f in glob.glob(ROOT+'js/**/*.js',recursive=True))+''.join(p[0] for p in json.load(open(ROOT+'assets/places.json',encoding='utf8')))
BASE=L1|SYM|{ord(c) for c in T if '\u4e00'<=c<='\u9fff'}
def make(size,cps,out):
    f=TTFont(f'{SRC}fp{size}.ttf');o=subset.Options();o.flavor='woff2';o.layout_features=[];o.hinting=False;o.name_IDs=['*'];o.notdef_outline=True;o.glyph_names=False
    s=subset.Subsetter(o);s.populate(unicodes=cps);s.subset(f)
    # 原字体没有数学减号（U+2212），借用连字符的字形，它和加号的横笔同高同宽
    for t in f['cmap'].tables:
        if 0x2D in t.cmap and 0x2212 not in t.cmap: t.cmap[0x2212]=t.cmap[0x2D]
    f.flavor='woff2';f.save(OUT+out);print(out,len(f.getBestCmap()),os.path.getsize(OUT+out))
if __name__=='__main__':
    make('12',BASE,'fp12.woff2');full=set(TTFont(SRC+'fp12.ttf').getBestCmap())
    make('12',full-BASE,'fp12x.woff2') # 其余汉字，浏览器遇到生僻字才下载
    make('10',BASE,'fp10.woff2');make('8',BASE,'fp8.woff2')

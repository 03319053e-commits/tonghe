# 由 Natural Earth（公有领域）生成：陆地掩膜、海岸线/国界折线、城市中文名、有 METAR 的机场表
import json,gzip,struct,os
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.abspath(__file__));A=os.path.join(R,'src','');OUT=os.path.join(R,'..','assets','') # 源文件放 tools/src/，下载地址见 tools/README.md
os.makedirs(OUT,exist_ok=True)
land=json.load(open(A+'ne_50m_land.geojson'))
def mask(w,h,ss=4):
    im=Image.new('L',(w*ss,h*ss),0);d=ImageDraw.Draw(im)
    P=lambda c:[((x+180)/360*w*ss,(90-y)/180*h*ss) for x,y,*_ in c]
    for f in land['features']:
        g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
        for p in polys:
            d.polygon(P(p[0]),fill=255)
            for hole in p[1:]: d.polygon(P(hole),fill=0)
    im=im.resize((w,h),Image.BOX)
    return [1 if v>105 else 0 for v in im.tobytes()]
json.dump({'w':188,'h':94,'d':mask(188,94)},open(os.path.join(R,'art','land.json'),'w'))
big=mask(480,240)
# 折线：Douglas-Peucker 简化后用 0.01 度整数存
def dp(pts,eps):
    if len(pts)<3: return pts
    keep=[False]*len(pts);keep[0]=keep[-1]=True;st=[(0,len(pts)-1)]
    while st:
        a,b=st.pop();ax,ay=pts[a];bx,by=pts[b];dx,dy=bx-ax,by-ay;L=(dx*dx+dy*dy)**.5 or 1e-9;m,mi=0,-1
        for i in range(a+1,b):
            px,py=pts[i];d=abs((px-ax)*dy-(py-ay)*dx)/L if L>1e-8 else ((px-ax)**2+(py-ay)**2)**.5
            if d>m: m,mi=d,i
        if m>eps: keep[mi]=True;st+=[(a,mi),(mi,b)]
    return [p for p,k in zip(pts,keep) if k]
lines=[]
def add(fn,kind,eps,flt=None,ring=False):
    n0=n1=0
    for f in json.load(open(A+fn))['features']:
        if flt and not flt(f['properties']): continue
        g=f['geometry']
        if g is None: continue
        t=g['type'];cs=g['coordinates']
        ls=[cs] if t=='LineString' else cs if t in('MultiLineString','Polygon') else [r for p in cs for r in p]
        for l in ls:
            pts=[(p[0],p[1]) for p in l];n0+=len(pts);q=dp(pts,eps);n1+=len(q)
            if len(q)>=2: lines.append((kind,q))
    print(fn,n0,'->',n1)
add('ne_50m_coastline.geojson',0,.012)
add('ne_50m_lakes.geojson',1,.015,lambda p:(p.get('scalerank') or 0)<=3)
add('ne_50m_admin_0_boundary_lines_land.geojson',2,.02)
buf=bytearray();buf+=struct.pack('<I',len(lines))
for k,q in lines: buf+=struct.pack('<HH',k,len(q))
for k,q in lines:
    for x,y in q: buf+=struct.pack('<hh',round(max(-180,min(180,x))*100),round(y*100))
buf+=bytes(big)
z=gzip.compress(bytes(buf),9);open(OUT+'geo.bin','wb').write(z);print('geo.bin',len(buf),'->',len(z),'lines',len(lines))
# 城市。Natural Earth 的中文名混有繁体和旧译，用 place-names.json 统一
FIX=json.load(open(os.path.join(R,'place-names.json')));ps=[]
for f in json.load(open(A+'ne_50m_populated_places.geojson'))['features']:
    p=f['properties'];nm=(p.get('NAME_ZH') or p['NAME']).split('（')[0].split(' (')[0]
    nm=FIX.get(nm,nm)
    ps.append([nm,round(p['LATITUDE'],3),round(p['LONGITUDE'],3),p['SCALERANK'],int(p['POP_MAX'] or 0)//1000])
ps.sort(key=lambda r:(r[3],-r[4]))
json.dump(ps,open(OUT+'places.json','w'),ensure_ascii=False,separators=(',',':'));print('places',len(ps),os.path.getsize(OUT+'places.json'))
# 机场
d=json.loads(gzip.open(A+'st.gz').read());st=[]
for s in d:
    if 'METAR' in (s.get('siteType') or []) and s.get('icaoId') and len(s['icaoId'])==4 and s['icaoId'].isalnum():
        n=(s.get('site') or '').replace('Intl','').replace('Arpt','').replace(' ,',',').strip(' ,')
        st.append([s['icaoId'],round(s['lat'],2),round(s['lon'],2),n])
st.sort();json.dump(st,open(OUT+'metar-stations.json','w'),ensure_ascii=False,separators=(',',':'));print('metar',len(st),os.path.getsize(OUT+'metar-stations.json'))

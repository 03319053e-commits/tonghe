# 收音机小窗里的十六张小图：开着站点（python3 -m http.server）逐个入梦，把画面缩成 120x64，拼成 4x4
# 用法：python3 thumbs.py http://127.0.0.1:8000/index.html   需要 playwright 和一个 Chrome
import asyncio,sys,base64,io,os
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
W,H=120,64;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','assets','dream','thumbs.webp')
async def main(url):
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--no-sandbox','--disable-gpu'])
        c=await b.new_context(viewport={'width':1200,'height':640},reduced_motion='reduce');pg=await c.new_page();await c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url.split('/index')[0]) else r.abort())
        await pg.goto(url);await pg.wait_for_function('window.ready===1',timeout=60000);await pg.click('#mute');ids=await pg.evaluate("()=>import('./js/dream/index.js').then(m=>m.DREAMS.map(d=>d.id))");S=Image.new('RGB',(W*4,H*4))
        for i,id in enumerate(ids):
            await pg.evaluate("i=>__st.dream.fall(i,'hand')",id);await pg.wait_for_function("i=>__st.dream.view&&__st.dream.id===i&&!__st.dream.ph",arg=id,timeout=30000)
            d=await pg.evaluate("""async()=>{const D=__st.dream,G=D.stage,S=__st.scene;D.stay=true;D.idle=-1e9;D.hold=true;G.lift=G.liftT=Math.min(70,Math.max(0,500-S.H));S.cam=S.camT=0;D.talk.stop();D.talk.on=false;await new Promise(r=>setTimeout(r,3500));D.cast.im=null;G.frame(.03);const c=document.createElement('canvas');c.width=S.V;c.height=S.H;c.getContext('2d').drawImage(S.cv,0,0,S.V*S.q,S.H*S.q,0,0,S.V,S.H);const u=c.toDataURL();D.cast.enter(D.stage.C||(await import('./js/dream/index.js')).BY[D.id],G);return u}""")
            m=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB');k=min(m.width/W,m.height/H);w,h=int(W*k),int(H*k);x=(m.width-w)//2;m=m.crop((x,0,x+w,h)).resize((W,H),Image.BOX)
            a=np.asarray(m).astype(float);lo,hi=np.percentile(a,1),np.percentile(a,99.5);a=np.clip((a-lo*.6)/(hi-lo*.6)*232,0,255);S.paste(Image.fromarray(a.astype(np.uint8)),(i%4*W,i//4*H));print(id,flush=True)
        S.save(OUT,quality=88,method=6);print(os.path.getsize(OUT)//1024,'KB');await b.close()
asyncio.run(main(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8000/index.html'))

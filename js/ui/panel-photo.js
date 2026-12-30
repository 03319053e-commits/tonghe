// 面板：墙上的照片。第九站照的那张，正面是相，翻过来是字；照相的人可以在背面签个名
import {h,put,add,btn,tx,toast} from './dom.js';
import {store} from '../data/api.js';
const W=180,H=124,D='零一二三四五六七八九',cn=n=>n<10?D[n]:n<20?'十'+(n%10?D[n%10]:''):D[n/10|0]+'十'+(n%10?D[n%10]:'');
const PS={rain:'……明明在下雨。',snow:'……明明在下雪。',gale:'……风大得很。',clear:'月亮也好。',fair:'……是很好。'};
const mk=(w,q)=>{const c=document.createElement('canvas');c.width=w;c.height=q;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]};
// 相纸：奶油色的边，边缘切成花齿
function paper(g,c){g.clearRect(0,0,W,H);g.fillStyle=c;g.fillRect(1,1,W-2,H-2);for(let i=2;i<W-2;i+=3){g.fillRect(i,0,2,1);g.fillRect(i,H-1,2,1)}for(let i=2;i<H-2;i+=3){g.fillRect(0,i,1,2);g.fillRect(W-1,i,1,2)}}
function front(g,img){paper(g,'#e4dabc');g.drawImage(img,6,6,168,112);g.fillStyle='rgba(255,250,228,.10)';for(let i=0;i<40;i++)g.fillRect(118+i,6+i,14,1)}
function back(g,o){paper(g,'#d9ceac');g.fillStyle='rgba(120,96,58,.10)';for(let i=0;i<260;i++)g.fillRect((i*71)%W,(i*37)%H,1+i%3,1);g.fillStyle='rgba(96,72,40,.20)';g.fillRect(W/2,8,1,H-16);for(const [a,b]of[[4,4],[W-16,4],[4,H-16],[W-16,H-16]])g.fillRect(a,b,12,12);
  const d=new Date(o.pd||Date.now()),A='#2c3a62',B='#5a3a2c';tx(g,`一九四七年${cn(d.getUTCMonth()+1)}月${cn(d.getUTCDate())}日，傍晚`,20,20,A,10);tx(g,'雁埠，石灯路九号，楼上',20,36,A,10);tx(g,'天气很好。',20,56,A,12);tx(g,PS[o.last?.k]||PS.fair,W-20,72,B,10,'right');tx(g,'照相的人：',20,96,A,10);const s=store.get('sign','');if(s)tx(g,s,72,94,'#1e2438',12);else{g.fillStyle='#7a6c4c';g.fillRect(72,106,72,1)}}
export const photoPanel={id:'photo',title:'墙上的照片',build(app,ui){const el=h('div');el.style.display='contents';const o=store.get('nine',{}),[c,g]=mk(W,H),img=new Image();let side=0;c.setAttribute('role','img');c.style.cssText='display:block;margin:0 auto;cursor:pointer';
  const wrap=h('div',{style:'padding:calc(var(--pu)*8) 0'},c),fit=()=>{const d=devicePixelRatio||1,k=Math.max(1,Math.floor(Math.min(wrap.clientWidth/W,3.4,innerHeight*.46/H)*d))/d;c.style.width=W*k+'px';c.style.height=H*k+'px'},ro=new ResizeObserver(fit);ro.observe(wrap);
  const sg=h('input',{type:'text',maxLength:8,value:store.get('sign',''),placeholder:'照相的人，签个名','aria-label':'在照片背面签名',oninput:e=>{store.set('sign',e.target.value.trim());draw()}}),line=h('div.row',sg);
  const draw=()=>{side?back(g,o):img.complete&&img.naturalWidth?front(g,img):paper(g,'#e4dabc');c.setAttribute('aria-label',side?'照片的背面：天气很好。':'一张棕色的老照片：两个年轻人站在窗前，窗外是街');line.style.display=side?'':'none';b1.lastChild.textContent=side?'翻回正面':'翻过来'};
  const flip=()=>{side=1-side;ui.sfx('pen');draw()},b1=btn('翻过来',flip,{cls:'dk'});c.addEventListener('click',flip);
  // 放大六倍存成一张图：一格还是一格
  const keep=btn('存成图片',()=>{const [q,x]=mk(W*6,H*6);x.drawImage(c,0,0,W*6,H*6);q.toBlob(b=>{const a=h('a',{href:URL.createObjectURL(b),download:side?'第九站-背面.png':'第九站.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)},'image/png')},{cls:'dk'});
  img.onload=draw;img.src=o.photo||'';add(el,wrap,h('div.row',{style:'justify-content:center'},b1,keep),line,h('div.note.s','老秦说这张照片一直挂在这儿。照片和名字只存在这台设备上，不会上传。想换一张，就再去敲那扇门。'));draw();requestAnimationFrame(()=>document.fonts.load('10px FP10').then(draw,()=>{}));
  return{el,update(){},close(){ro.disconnect()}}}};

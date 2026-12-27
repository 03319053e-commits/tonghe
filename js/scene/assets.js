// 读取 assets/scene.bin（gzip 压缩的索引平面）
export async function gunzip(buf){
  if(typeof DecompressionStream!=='undefined'){const s=new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip')));return new Uint8Array(await s.arrayBuffer())}
  return inflateGz(new Uint8Array(buf))}
// 老浏览器的后备解压（标准 inflate）
function inflateGz(d){let p=10;const f=d[3];if(f&4)p+=2+d[p]+(d[p+1]<<8);if(f&8)while(d[p++]);if(f&16)while(d[p++]);if(f&2)p+=2;
  const n=d.length;const size=d[n-4]|d[n-3]<<8|d[n-2]<<16|d[n-1]<<24;const o=new Uint8Array(size>>>0);let q=0,bb=0,bn=0;
  const bits=k=>{while(bn<k){bb|=d[p++]<<bn;bn+=8}const v=bb&((1<<k)-1);bb>>>=k;bn-=k;return v};
  const tree=L=>{const c=new Uint16Array(16),nx=new Uint16Array(16),s=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)nx[i]=nx[i-1]+c[i-1];for(let i=0;i<L.length;i++)if(L[i])s[nx[L[i]]++]=i;return{c,s}};
  const sym=t=>{let code=0,first=0,idx=0;for(let l=1;l<16;l++){code|=bits(1);const c=t.c[l];if(code-c<first)return t.s[idx+code-first];idx+=c;first=first+c<<1;code<<=1}throw Error('inflate')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  let fl,fd;const fx=()=>{if(fl)return;const L=new Uint8Array(288);L.fill(8,0,144);L.fill(9,144,256);L.fill(7,256,280);L.fill(8,280);fl=tree(L);fd=tree(new Uint8Array(30).fill(5))};
  for(let last=0;!last;){last=bits(1);const ty=bits(2);if(ty===0){bb=bn=0;const l=d[p]|d[p+1]<<8;p+=4;o.set(d.subarray(p,p+l),q);p+=l;q+=l;continue}
    let tl,td;if(ty===1){fx();tl=fl;td=fd}else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],L=new Uint8Array(320);for(let i=0;i<nc;i++)L[O[i]]=bits(3);const tc=tree(L.slice(0,19));L.fill(0);for(let i=0;i<nl+nd;){const s=sym(tc);if(s<16)L[i++]=s;else{let v=0,r;if(s===16){v=L[i-1];r=3+bits(2)}else r=s===17?3+bits(3):11+bits(7);while(r--)L[i++]=v}}tl=tree(L.slice(0,nl));td=tree(L.slice(nl,nl+nd))}
    for(;;){const s=sym(tl);if(s<256)o[q++]=s;else if(s===256)break;else{const l=LB[s-257]+bits(LE[s-257]),ds=sym(td),dd=DB[ds]+bits(DE[ds]);for(let i=0;i<l;i++,q++)o[q]=o[q-dd]}}}
  return o}
export async function loadScene(url){
  const r=await fetch(url);if(!r.ok)throw Error('scene '+r.status);const raw=await gunzip(await r.arrayBuffer());
  const hl=new DataView(raw.buffer,raw.byteOffset).getUint32(0,true);const head=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+hl)));const base=4+hl;
  const L={};for(const l of head.layers){const n=l.w*l.h,g=k=>raw.subarray(base+l.off+k*n,base+l.off+(k+1)*n);const o={...l,m:g(0),s:g(1)};if(l.pl===4){o.a=g(2);o.b=g(3)}L[l.name]=o}
  const A=head.anchors;A.land.d=raw.subarray(base+A.land.off,base+A.land.off+A.land.w*A.land.h);
  return{layers:L,anchors:A}}
// 人物图集：每人一张，三个平面（颜色号、窗光、灯光）加自己的颜色表
export async function loadFolk(url){
  const r=await fetch(url);if(!r.ok)throw Error('folk '+r.status);const raw=await gunzip(await r.arrayBuffer());
  const hl=new DataView(raw.buffer,raw.byteOffset).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+hl))),base=4+hl,L={};
  for(const l of head.layers){const n=l.w*l.h,g=k=>raw.subarray(base+l.off+k*n,base+l.off+(k+1)*n);L[l.name]={...l,m:g(0),a:g(1),b:g(2)}}return L}

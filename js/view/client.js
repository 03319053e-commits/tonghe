// 主线程一侧：把景观说明交给后台线程去画；浏览器不支持模块线程时在主线程画
let W=null,n=0,bad=false;const P=new Map();
function worker(){if(W||bad)return W;try{W=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});W.onmessage=e=>{const p=P.get(e.data.id);if(!p)return;P.delete(e.data.id);clearTimeout(p.t);W.ok=1;e.data.err?p.no(Error(e.data.err)):p.ok(e.data.v)};W.onerror=()=>fail()}catch{bad=true;W=null}return W}
function fail(){if(bad)return;bad=true;try{W?.terminate()}catch{}W=null;for(const [id,p]of P){P.delete(id);clearTimeout(p.t);local(p.S).then(p.ok,p.no)}}
const local=async S=>{const {gen}=await import('./gen.js');await new Promise(r=>setTimeout(r,30));return gen(S)};
export function paint(S){const w=worker();if(!w)return local(S);return new Promise((ok,no)=>{const id=++n;P.set(id,{ok,no,S,t:setTimeout(()=>{if(P.has(id)&&!W?.ok)fail()},9000)});w.postMessage({id,S})})}

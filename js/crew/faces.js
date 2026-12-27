// 名册上的像：和屋里是同一个人，走近了拍。face(图层表, 谁, 状态, 底色) 返回 48×48 的 RGBA
// 状态：0 平常 1 眨眼 2 张嘴 3 半张 4 笑 5 笑着说
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],ST='nbutjk',hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
export const FW=48,FH=48;
export function face(L,id,st,tone='#4c5a56'){const l=L['f_'+id],f=l.fr['pic'+ST[st]]||l.fr.picn,o=new Uint8ClampedArray(FW*FH*4),P=l.cols??=l.pal.map(hex),T=hex(tone),D=[18,24,24];
  for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const m=l.m[(f[1]+y)*l.w+f[0]+x],i=(y*FW+x)*4;let c;
    // 底色：左上亮、右下暗，分六级抖开
    if(m)c=P[m-1];else{const v=Math.max(0,1-Math.hypot(x-15,y-10)/52)*5,k=Math.min(5,Math.floor(v)+(v%1>(B4[(y&3)*4+(x&3)]+.5)/16?1:0))/5*.62;c=D.map((d,j)=>d+(T[j]-d)*k)}
    o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2];o[i+3]=255}
  return o}

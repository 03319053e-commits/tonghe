// 名册上的像：和屋里是同一个人，走近了拍。face(图层表, 谁, 状态, 底色) 返回 64×72 的 RGBA
// 状态：0 平常 1 眨眼 2 张嘴 3 半张 4 笑 5 笑着说
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],ST='nbutjk',hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
export const FW=64,FH=72;
export function face(L,id,st,tone='#4c5a56'){const l=L['f_'+id],f=l.fr['pic'+ST[st]]||l.fr.picn,o=new Uint8ClampedArray(FW*FH*4),P=l.cols??=l.pal.map(hex),T=hex(tone),D=[11,15,14];
  for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const m=l.m[(f[1]+y)*l.w+f[0]+x],i=(y*FW+x)*4;let c;
    // 底色：暗绸背景，一束光从左上斜下来，分七级抖开
    if(m)c=P[m-1];else{const b=Math.max(0,1-Math.abs(x-10-y*.62)/26)*.6,v=(Math.max(0,1-Math.hypot(x-16,y-14)/62)*.72+b*(1-y/96))*6,k=Math.min(6,Math.floor(v)+(v%1>(B4[(y&3)*4+(x&3)]+.5)/16?1:0))/6*.52;c=D.map((d,j)=>d+(T[j]-d)*k)}
    o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2];o[i+3]=255}
  return o}

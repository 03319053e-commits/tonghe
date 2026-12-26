// 针叶树：云杉（窄锥形、垂枝压雪）与欧洲赤松（裸干、伞状树冠）
import {Buf,rng,clamp,lerp,vnoise} from './lib.mjs';
import {M} from '../../js/scene/materials.js';

// 云杉。x 树干中心，yb 树根，H 高度
export function spruce(b,x,yb,H,seed,{wid=.36,snow=.62,dl=0,lean=0}={}){
  const R=rng(seed*7919+13),W=H*wid/2;
  const tw=H>90?3:H>45?2:1;
  for(let y=0;y<H*.16;y++)for(let k=0;k<tw;k++)b.set(x-(tw>>1)+k,yb-y,M.TRUNK,(k===0?7:4)+dl);
  const tiers=[];let y=H*.07,st=Math.max(1.7,H*.075);
  while(y<H-1.5){tiers.push([y,st]);y+=st*(.72+R()*.46);st=Math.max(1.6,st*.955)}
  // 由下往上画，上层压住下层
  for(const [h,step] of tiers){
    const t=h/H,half=W*Math.pow(1-t,.86)*(.84+R()*.3)+.8,cy=yb-h,lx=x+lean*t;
    for(const side of [-1,1]){
      const len=half*(.80+R()*.36),droop=len*(.34+R()*.22),th=Math.max(1.6,step*1.35);
      const lob=2.2+R()*2.2,ph=R()*6.28,snowy=snow*(.75+R()*.5);
      for(let dx=0;dx<=len;dx++){
        const u=dx/Math.max(1,len),yt=cy-step*.75+droop*Math.pow(u,1.35)+Math.sin(dx/lob+ph)*.45;
        const thick=th*(1-u*.62)+(Math.sin(dx/lob*1.3+ph)*.5),sn=thick*snowy*(.8+.35*Math.sin(dx/lob+ph+1));
        for(let k=0;k<thick;k++){
          const X=lx+side*dx,Y=Math.round(yt+k);
          if(k<sn){ // 积雪：迎光一侧亮，底缘带蓝影
            let l=side<0?14.6-k*1.5-u*1.2:11.6-k*1.5-u*.6;if(k>=sn-1&&sn>1.6)l-=2.6;b.set(X,Y,M.SNOW,Math.round(l)+dl)}
          else{let l=(side<0?6.6:4)-((k-sn)*.9)+(u>.72?1.6:0)+(R()<.16?1.6:0);b.set(X,Y,M.NEEDLE,Math.round(l)+dl)}
        }
        // 针叶毛边
        if(H>26&&R()<.42){const Y=Math.round(yt+thick);b.set(lx+side*dx,Y,M.NEEDLE,(side<0?4:2)+dl);if(H>70&&R()<.4)b.set(lx+side*dx,Y+1,M.NEEDLE,(side<0?3:1)+dl)}
      }
      if(H>60&&R()<.5){b.set(lx+side*(len+1),Math.round(cy-step*.75+droop+1),M.NEEDLE,5+dl)}
    }
  }
  // 树尖
  const tip=H>60?5:H>24?3:2;for(let k=0;k<tip;k++)b.set(x+lean,yb-H-1+k,k<tip-1&&k>0?M.SNOW:M.NEEDLE,k===0?6:13);
}

// 欧洲赤松：高裸干，橙褐色上段，云团状树冠
export function scots(b,x,yb,H,seed,{dl=0,crown=.46}={}){
  const R=rng(seed*104729+7);const bend=(R()-.5)*H*.10,tw=H>110?4:H>60?3:2;
  const tx=h=>x+bend*Math.sin(h/H*2.2)*.9;
  const top=H*.93;
  for(let h=0;h<top;h++){const w=Math.max(1,Math.round(tw*(1-h/H*.62))),cx=Math.round(tx(h));const up=h>H*.38;
    for(let k=0;k<w;k++){let l=k===0?11:k===w-1?4:7;if(!up)l-=2;if(R()<.18)l-=2;b.set(cx-(w>>1)+k,yb-h,up?M.BARK:M.TRUNK,l+dl)}
    if(R()<.10)b.set(cx-(w>>1),yb-h,M.SNOW,12+dl)}
  // 枯枝桩
  for(let i=0;i<5;i++){const h=H*(.22+R()*.3),s=R()<.5?-1:1,L=2+R()*H*.05;for(let k=0;k<L;k++)b.set(tx(h)+s*(k+tw/2),yb-h+k*.25,M.TRUNK,5+dl)}
  // 树冠团块
  const cl=[];const n=H>100?11:H>60?8:6;
  for(let i=0;i<n;i++){const t=i/(n-1),h=lerp(H*(1-crown),H*.99,Math.pow(t,.9)),sp=Math.sin(Math.PI*(.18+t*.74))*H*.19;
    const s=i%2?1:-1;const off=s*sp*(.35+R()*.6);cl.push([tx(h)+off,yb-h+(R()-.5)*H*.03,H*(.085+R()*.05)*(1.15-t*.35),H*(.040+R()*.018),h,off])}
  for(const c of cl){const h=c[4];const x0=tx(h-Math.abs(c[5])*.35),y0=yb-(h-Math.abs(c[5])*.35);b.line(x0,y0,c[0],c[1]+c[3]*.5,M.BARK,6+dl);if(H>90)b.line(x0,y0+1,c[0],c[1]+c[3]*.5+1,M.BARK,4+dl)}
  cl.sort((p,q)=>q[1]-p[1]);
  for(const [cx,cy,rx,ry] of cl){const sd=R()*99|0;
    for(let j=Math.floor(-ry-2);j<=ry+3;j++)for(let i=Math.floor(-rx-2);i<=rx+2;i++){
      const u=i/rx,v=j/ry,n=vnoise((cx+i)/2.3,(cy+j)/1.7,sd)*.75-.30;const d=u*u+v*v*(v>0?1.15:.9)+n*.75;if(d>1)continue;
      const X=cx+i,Y=cy+j;const sl=v+.35+(vnoise((cx+i)/2.6,3,sd)-.5)*1.1;
      if(sl<.02){let l=14.4+u*-1.6+(-v)*.6-(sl>-.22?2.6:0);b.set(X,Y,M.SNOW,Math.round(l)+dl)}
      else{let l=5.6-u*2-v*1.6+(hash(X,Y)<.18?2:0);b.set(X,Y,M.NEEDLE,Math.round(l)+dl)}
    }
    // 垂下的针束
    for(let i=-rx;i<=rx;i++)if(R()<.35){const v=Math.sqrt(Math.max(0,1-(i/rx)**2))*ry;b.set(cx+i,cy+v+1,M.NEEDLE,3+dl)}
  }
}
const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

// 远处小树：4–20 像素
export function tiny(b,x,yb,H,seed,{dl=0}={}){const R=rng(seed*31+5);x=Math.round(x);yb=Math.round(yb);
  const W=Math.max(1,H*(.17+R()*.07));
  for(let h=0;h<H;h++){const t=h/H;let w=W*(1-t);const zig=((h+(seed&1))%3===0)?.9:-.1;w=Math.max(0,Math.round(w+zig*(1-t)));
    for(let k=-w;k<=w;k++){const edge=k===-w||k===w;let sn=(h+(seed&1))%3===0&&R()<.62;if(sn&&k<=0)b.set(x+k,yb-h,M.SNOW,edge?12:10+dl);else if(sn&&R()<.55)b.set(x+k,yb-h,M.SNOW,8+dl);else b.set(x+k,yb-h,M.NEEDLE,(k<0?6:3)+dl+(R()<.2?1:0))}}
}

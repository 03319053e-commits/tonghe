// 炉子边上那台落地的老收音机：胡桃木壳、布面喇叭、一条刻度盘、一只绿色的调谐指示管
#include "rm.h"
enum{WOOD=1,WOOD2,CLOTH,BRASS,DIAL,EYE,KNOB,DARK,LEG,SHAWL,FRINGE,CUP};
void map(V p){p=rY(p,-.16f);
  float d=bx(sub(p,v3(0,.62f,0)),.40f,.46f,.22f)-.03f;float cr=mx(h2(p.x*.86f,(p.y-.86f))-.40f,ab(p.z)-.24f);d=smin(d,mx(cr,.80f-p.y),.03f);
  d=mx(d,-bx(sub(p,v3(0,.50f,-.25f)),.31f,.23f,.030f));d=mx(d,-bx(sub(p,v3(0,.90f,-.25f)),.30f,.085f,.022f));U(d,WOOD);
  U(bx(sub(p,v3(0,.50f,-.225f)),.31f,.23f,.008f),CLOTH);{float x=p.x,y=p.y-.50f;float g=mn(ab(ab(x)-.105f)-.013f,mn(ab(x)-.013f,ab(h2(x,y+.02f)-.17f)-.013f));U(mx(mx(g,bx2(x,y,.31f,.23f)),ab(p.z+.243f)-.012f)*.8f,WOOD2);}
  U(bx(sub(p,v3(0,.90f,-.232f)),.30f,.085f,.006f),DIAL);U(mx(bx(sub(p,v3(0,.90f,-.252f)),.315f,.10f,.012f),-bx(sub(p,v3(0,.90f,-.25f)),.29f,.075f,.1f)),BRASS);
  for(int s=-1;s<=1;s+=2)U(cylz(sub(p,v3(s*.22f,.765f,-.265f)),.040f,.028f)-.006f,KNOB);U(cylz(sub(p,v3(0,.765f,-.258f)),.026f,.018f)-.004f,KNOB);U(cylz(sub(p,v3(0,1.055f,-.243f)),.046f,.014f),BRASS);U(cylz(sub(p,v3(0,1.055f,-.256f)),.034f,.010f),EYE);
  U(bx(sub(p,v3(0,.155f,0)),.44f,.022f,.25f)-.008f,WOOD2);for(int s=-1;s<=1;s+=2)for(int e=-1;e<=1;e+=2)U(cap2(p,v3(s*.34f,.15f,e*.17f),v3(s*.39f,.012f,e*.21f),.036f,.022f),LEG);
  // 上面搭着一条毛线织的盖巾，搁一只茶杯
  {float top=.86f+sqrtf(mx(0,.16f-.74f*p.x*p.x))+.012f;float y=p.y-top;U(mx(mx(ab(y)-.016f,ab(p.x-.02f)-.24f),ab(p.z)-.265f)*.7f,SHAWL);U(mx(mx(ab(p.z+.262f)-.010f,ab(p.x-.02f)-.235f),mx(y,top-.105f-.03f*ab(sinf(p.x*26))-p.y))*.7f,SHAWL);}
  {V q=sub(p,v3(.15f,1.262f,-.05f));U(mx(ab(cyl(q,.052f,.045f))-.008f,q.y-.044f),CUP);U(cyl(sub(q,v3(0,-.045f,0)),.080f,.007f),CUP);U(torz(sub(q,v3(.066f,0,0)),.026f,.008f),CUP);}}
int layer(int k){if(k!=1)return 0;ORTHO=1;YH=0;F=46;W=56;H=70;X0=-28;Y0=-65;CAM=v3(0,.02f,-4);TMAX=10;AOR=.10f;SHMAX=1;SHK=9;STEPS=260;KSTEP=.8f;SUN=v3(-.42f,.66f,-.55f);AMB=.66f;KEY=.74f;BOU=.16f;return 1;}
void skin(V p,V n,float t,int*m,float*s){V q=rY(p,-.16f);if(*m==WOOD||*m==WOOD2)*s*=.84f+.26f*vn2(q.x*5+q.y*2,q.y*26+q.z*18,4);if(*m==CLOTH){*s*=.80f+.24f*(((int)floorf(q.x*46)+(int)floorf(q.y*46))&1);}if(*m==DIAL){*s=.52f;if(ab(rep(q.x,.036f))<.007f&&q.y>.90f)*s=.12f;if(ab(q.y-.888f)<.006f)*s=.2f;}if(*m==EYE)*s=.34f;if(*m==SHAWL){float a=fr(q.x*13);*s*=a<.5f?1.0f:.62f;}}

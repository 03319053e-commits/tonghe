// 太阳与月亮位置：本地计算，不依赖网络。太阳用 NOAA 算法，月亮用 Meeus 主要周期项。
const R=Math.PI/180,{sin,cos,tan,asin,atan2,acos,floor}=Math;const mod=(a,b)=>((a%b)+b)%b;
const JD=ms=>ms/864e5+2440587.5;
function sunEq(ms){const T=(JD(ms)-2451545)/36525,L0=mod(280.46646+T*(36000.76983+T*.0003032),360),m=357.52911+T*(35999.05029-.0001537*T),e=.016708634-T*(.000042037+.0000001267*T);
  const C=sin(m*R)*(1.914602-T*(.004817+.000014*T))+sin(2*m*R)*(.019993-.000101*T)+sin(3*m*R)*.000289,lam=L0+C-.00569-.00478*sin((125.04-1934.136*T)*R),eps=23+(26+(21.448-T*(46.815+T*(.00059-T*.001813)))/60)/60+.00256*cos((125.04-1934.136*T)*R);
  const dec=asin(sin(eps*R)*sin(lam*R)),y=tan(eps*R/2)**2,eot=4/R*(y*sin(2*L0*R)-2*e*sin(m*R)+4*e*y*sin(m*R)*cos(2*L0*R)-.5*y*y*sin(4*L0*R)-1.25*e*e*sin(2*m*R));return{dec,eot,lam:mod(lam,360),eps}}
const refr=h=>h>85?0:h>5?(58.1/tan(h*R)-.07/tan(h*R)**3+.000086/tan(h*R)**5)/3600:h>-.575?(1735+h*(-518.2+h*(103.4+h*(-12.79+h*.711))))/3600:(-20.772/tan(h*R))/3600;
export function sun(ms,lat,lon,raw){const{dec,eot}=sunEq(ms),min=mod(ms/60000,1440),ha=mod((min+eot+4*lon)/4-180+180,360)-180,H=ha*R,f=lat*R;const el=asin(sin(f)*sin(dec)+cos(f)*cos(dec)*cos(H))/R,az=mod(atan2(sin(H),cos(H)*sin(f)-tan(dec)*cos(f))/R+180,360);return{elev:raw?el:el+refr(el),az,dec:dec/R}}
// 某天（当地日）太阳过某高度角的时刻；h=-0.833 为日出日落
export function sunTimes(ms,lat,lon,off){const d0=floor((ms+off*1000)/864e5)*864e5-off*1000;const noon0=d0+(720-4*lon)*60000+off*1000- off*1000;let noon=d0+mod(720-4*lon+off/60,1440)*60000;for(let i=0;i<3;i++){const{eot}=sunEq(noon);noon=d0+mod(720-4*lon-eot+off/60,1440)*60000}
  const at=(h,s)=>{let t=noon;for(let i=0;i<6;i++){const{dec,eot}=sunEq(t);const c=(sin(h*R)-sin(lat*R)*sin(dec))/(cos(lat*R)*cos(dec));if(c>1||c<-1)return null;const n=d0+mod(720-4*lon-eot+off/60,1440)*60000;t=n+s*acos(c)/R*4*60000}return t};
  const e=sun(noon,lat,lon).elev,mid=sun(noon+432e5,lat,lon).elev;const rise=at(-.833,-1),set=at(-.833,1);
  return{noon,noonElev:e,midElev:mid,rise,set,civil:[at(-6,-1),at(-6,1)],naut:[at(-12,-1),at(-12,1)],astr:[at(-18,-1),at(-18,1)],polar:rise==null?(sun(noon,lat,lon,1).elev>-.833?'day':'night'):null,len:rise==null?(sun(noon,lat,lon,1).elev>-.833?864e5:0):set-rise,d0}}
// 月亮：黄经、黄纬、距离（误差约 0.1 度）
function moonEcl(ms){const T=(JD(ms)-2451545)/36525,Lp=218.3164477+481267.88123421*T-.0015786*T*T,D=297.8501921+445267.1114034*T-.0018819*T*T,Ms=357.5291092+35999.0502909*T,Mm=134.9633964+477198.8675055*T+.0087414*T*T,F=93.272095+483202.0175233*T-.0036539*T*T,E=1-.002516*T;
  const S=[[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403]];
  const Bt=[[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200]];
  let l=0,r=0,b=0;for(const[d,m,n,f,a,c]of S){const g=(d*D+m*Ms+n*Mm+f*F)*R,e=E**Math.abs(m);l+=a*e*sin(g);r+=c*e*cos(g)}for(const[d,m,n,f,a]of Bt)b+=a*E**Math.abs(m)*sin((d*D+m*Ms+n*Mm+f*F)*R);
  l+=3958*sin((119.75+131.849*T)*R)+1962*sin((Lp-F)*R)+318*sin((53.09+479264.29*T)*R);b+=-2235*sin(Lp*R)+382*sin((313.45+481266.484*T)*R);
  return{lon:mod(Lp+l/1e6,360),lat:b/1e6,dist:385000.56+r/1000,T}}
export function moon(ms,lat,lon){const m=moonEcl(ms),s=sunEq(ms),e=s.eps*R,l=m.lon*R,b=m.lat*R;const ra=atan2(sin(l)*cos(e)-tan(b)*sin(e),cos(l)),dec=asin(sin(b)*cos(e)+cos(b)*sin(e)*sin(l));const T=m.T,gst=mod(280.46061837+360.98564736629*(JD(ms)-2451545)+.000387933*T*T,360),H=(gst+lon)*R-ra,f=lat*R;
  let alt=asin(sin(f)*sin(dec)+cos(f)*cos(dec)*cos(H));const az=mod(atan2(sin(H),cos(H)*sin(f)-tan(dec)*cos(f))/R+180,360);const par=asin(6378.14/m.dist);alt-=par*cos(alt);alt=alt/R;
  const el=mod(m.lon-s.lam,360),psi=acos(cos(b)*cos((m.lon-s.lam)*R)),i=atan2(149598000*sin(psi),m.dist-149598000*cos(psi));
  return{alt:alt+refr(alt),az,phase:el/360,illum:(1+cos(i))/2,dist:m.dist,H:mod(H/R+180,360)-180}}
export function phaseName(p){const a=p*360;return a<6||a>354?'新月':a<84?'娥眉月':a<96?'上弦月':a<174?'盈凸月':a<186?'满月':a<264?'亏凸月':a<276?'下弦月':'残月'}
export function moonTimes(ms,lat,lon,off){const d0=floor((ms+off*1000)/864e5)*864e5-off*1000;let rise=null,set=null,p=moon(d0,lat,lon).alt+.3;for(let i=1;i<=144;i++){const t=d0+i*6e5,a=moon(t,lat,lon).alt+.3;if(p<=0&&a>0&&rise==null)rise=t-6e5*a/(a-p);if(p>0&&a<=0&&set==null)set=t-6e5*a/(a-p);p=a}return{rise,set,up:rise==null&&set==null?p>0:null}}
export function nextPhase(ms,target){let t=ms;const g=x=>mod(moon(x,0,0).phase-target+.5,1)-.5;let a=g(t);for(let i=0;i<70;i++){const n=t+432e5,b=g(n);if(a<0&&b>=0&&b-a<.5){let lo=t,hi=n;for(let k=0;k<22;k++){const m=(lo+hi)/2;g(m)<0?lo=m:hi=m}return hi}t=n;a=b}return null}
// 节气：太阳视黄经每走 15 度交一个；返回当地这一天交的节气，没有就是空
const TERM=['春分','清明','谷雨','立夏','小满','芒种','夏至','小暑','大暑','立秋','处暑','白露','秋分','寒露','霜降','立冬','小雪','大雪','冬至','小寒','大寒','立春','雨水','惊蛰'];
export function solarTerm(ms,off){const d0=floor((ms+off*1000)/864e5)*864e5-off*1000,a=floor(sunEq(d0).lam/15),b=floor(sunEq(d0+864e5).lam/15);return a===b?'':TERM[b%24]}
export {JD};

/* The drawing, with no page around it, so the clips and the page use the same code.
   The country as small dots, thick where people live, with the state lines. The events are the big white dots; they come on once, in the order the names are set. One is always held, by a gold bubble that stretches and bounces from dot to dot. */
import {total,loose,dots,land,lines,events} from './data.js?v=c77cda46';
export {total,events};
export const N=events.length,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>(t=clamp(t))*t*(3-2*t);
const TAU=6.2832,INK='#121417',CX=events.map(e=>e[3]),CY=events.map(e=>e[4]);
export const photo=i=>events[i][5]?events[i][0].toLowerCase().replace('&','').replaceAll(' ','-')+'.webp':'';
/* when each one comes on, in seconds. Auburn is alone for a moment, then they gather pace and ease off */
export const WHEN=events.map((_,i)=>i?.75+2.75*(u=>.45*u+.55*smooth(u))((i-1)/(N-2)):.15),DONE=WHEN[N-1]+.7;
export const lit=t=>{let n=0;while(n<N&&WHEN[n]<=t)n++;return n};
/* dots: place, and how crowded it is there (0..1) */
const n=dots.length/5,X=new Float32Array(n),Y=new Float32Array(n),S=new Float32Array(n);
{const v=[...dots].map(c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.indexOf(c));for(let i=0,k=0;i<n;i++,k+=5){X[i]=(v[k]*64+v[k+1])/4;Y[i]=(v[k+2]*64+v[k+3])/4;S[i]=v[k+4]/63}}
const trace=(c,v,rs,close)=>{c.beginPath();for(const r of rs){let x=r[0]/2,y=r[1]/2;c.moveTo(v.x+x*v.z,v.y+y*v.z);for(let i=2;i<r.length;i+=2){x+=r[i]/2;y+=r[i+1]/2;c.lineTo(v.x+x*v.z,v.y+y*v.z)}if(close)c.closePath()}};
const mix=(a,b,t)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*t))})`,DIM=[104,99,88],SAND=[178,160,118],PALE=[255,240,206];
const SHADE=[...Array(6)].map((_,i)=>mix(DIM,SAND,i/5)),HOT=[...Array(10)].map((_,i)=>mix(SAND,PALE,i/9));
/* v: {w,h,dpr,z,x,y,k} the view: px per map unit, where the map's corner sits, k = dot size */
export function base(c,v,t){
  c.setTransform(v.dpr,0,0,v.dpr,0,0);c.globalAlpha=1;c.fillStyle=INK;c.fillRect(0,0,v.w+2,v.h+2);
  c.lineJoin='round';c.lineWidth=1;c.strokeStyle='#2B2D30';trace(c,v,lines);c.stroke();c.strokeStyle='#4A4B4A';trace(c,v,land,true);c.stroke();
  const m=v.z<.45?loose:n,bin=SHADE.map(()=>[]);for(let i=0;i<m;i++)bin[Math.round(5*S[i])].push(i);
  bin.forEach((b,j)=>{c.fillStyle=SHADE[j];c.beginPath();for(const i of b){const r=v.k*(.62+.5*S[i]),x=v.x+X[i]*v.z,y=v.y+Y[i]*v.z;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fill()});
  for(let k=0;k<N;k++){const a=(t-WHEN[k])/.5;if(a<=0)continue;const r=v.k*2.7*(a<1?1+.7*Math.sin(a*3.14):1);c.globalAlpha=smooth(a*2);disc(c,v.x+CX[k]*v.z,v.y+CY[k]*v.z,r+1.6,INK);disc(c,v.x+CX[k]*v.z,v.y+CY[k]*v.z,r,'#F2F2EE')}c.globalAlpha=1}
const disc=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
/* the bubble. b: a spring() body, plus i = the event it holds, a = how visible, lock = 0..1 clicked, hint = another event under the mouse, or -1 */
export function bubble(c,v,b){
  if(b.a<=0)return;c.setTransform(v.dpr,0,0,v.dpr,0,0); // its own scale, like base(): sharp screens draw at 2 or 3 px to the point
  const x=v.x+b.x*v.z,y=v.y+b.y*v.z,R=52,m=v.z<.45?loose:n,bin=HOT.map(()=>[]),px=v.x+CX[b.i]*v.z,py=v.y+CY[b.i]*v.z,L=b.lock;
  for(let i=0;i<m;i++){const dx=X[i]-b.x,dy=Y[i]-b.y;if(dx>R||dx<-R||dy>R||dy<-R)continue;const e=smooth(1-Math.hypot(dx,dy)/R)*b.a;if(e>.05)bin[Math.min(9,e*10|0)].push(i)}
  bin.forEach((q,j)=>{if(!q.length)return;c.fillStyle=HOT[j];c.beginPath();for(const i of q){const r=v.k*(.95+.95*(j+.5)/10),p=v.x+X[i]*v.z,o=v.y+Y[i]*v.z;c.moveTo(p+r,o);c.arc(p,o,r,0,TAU)}c.fill()});
  if(b.hint>=0){const hx=v.x+CX[b.hint]*v.z,hy=v.y+CY[b.hint]*v.z;c.strokeStyle='#F2F2EE';c.lineWidth=1.5;c.beginPath();c.arc(hx,hy,v.k*5.6,0,TAU);c.stroke();disc(c,hx,hy,v.k*3.3,'#fff')}
  // clicked: a light behind it
  if(L>0){const r=v.k*30,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,196,84,.62)');g.addColorStop(.3,'rgba(240,176,66,.24)');g.addColorStop(1,'rgba(240,176,66,0)');c.globalAlpha=L*b.a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
  c.globalAlpha=b.a;const r=v.k*(7.6+.9*L);
  c.beginPath();c.ellipse(x,y,r*b.s,r/b.s,b.dir,0,TAU);
  c.fillStyle=INK;c.fill();c.fillStyle=`rgba(${L>.01?'255,190,70':'195,161,88'},${.16+.2*L})`;c.fill();c.strokeStyle=L>.5?'#FFC75A':'#C3A158';c.lineWidth=1.75+.5*L;c.stroke();
  disc(c,px,py,v.k*(3.3+1.1*L),L>.5?'#FFC75A':'#fff');c.globalAlpha=1}
/* the country, centered in a box, with b px of room around it */
export function frame(w,h,b){const z=Math.min((w-2*b)/960,(h-2*b)/580);return {z,x:w/2-487*z,y:h/2-311*z,k:clamp(.62+z*.75,.85,1.5)}}
/* close up on one event, for the ones with no photo */
export const close=(w,h,i)=>{const z=Math.max(w,h)/150;return {w,h,z,x:w/2-CX[i]*z,y:h/2-CY[i]*z,k:2.6}};
/* the closest event to a point in map units. It holds on to the one it has until another is clearly closer, so it never flickers between two */
export function closest(x,y,now=-1,t=99){let b=now,d=1e9;for(let k=0;k<N;k++){if(WHEN[k]>t)continue;const e=Math.hypot(CX[k]-x,CY[k]-y)*(k===now?.8:1)-(k===now?2:0);if(e<d){d=e;b=k}}return b}
/* the next one for an arrow key: the nearest that way, first inside a cone, then anywhere on that side. -1 when there is none */
export function toward(i,ux,uy){for(const wide of [1,2.6]){let b=-1,d=1e9;for(let k=0;k<N;k++){const dx=CX[k]-CX[i],dy=CY[k]-CY[i],f=dx*ux+dy*uy,s=Math.abs(dx*uy-dy*ux);if(f<1||s>f*wide)continue;const e=f+s*1.4;if(e<d){d=e;b=k}}if(b>=0)return b}return -1}
export const around=(i,m)=>events.map((_,k)=>[Math.hypot(CX[k]-CX[i],CY[k]-CY[i]),k]).sort((a,b)=>a[0]-b[0]).slice(0,m).map(a=>a[1]);
/* the bubble's body: it springs to its dot with one small bounce, long and thin while it's fast, squashed for a blink when it lands */
export const body=()=>({x:CX[0],y:CY[0],vx:0,vy:0,s:1,vs:0,dir:0,i:0,a:0,lock:0,hint:-1});
export function spring(b,dt){if(!Number.isFinite(b.x+b.y+b.vx+b.vy+b.s+b.vs))rest(b);const tx=CX[b.i],ty=CY[b.i];for(let s=dt;s>0;s-=.008){const h=Math.min(s,.008);b.vx+=((tx-b.x)*420-b.vx*27)*h;b.vy+=((ty-b.y)*420-b.vy*27)*h;b.x+=b.vx*h;b.y+=b.vy*h;
    const v=Math.hypot(b.vx,b.vy);if(v>60)b.dir=Math.atan2(b.vy,b.vx);b.vs+=((1+Math.min(.4,v/2100)-b.s)*620-b.vs*17)*h;b.s=clamp(b.s+b.vs*h,.72,1.7)}
  const still=Math.abs(tx-b.x)+Math.abs(ty-b.y)<.05&&Math.abs(b.vx)+Math.abs(b.vy)<.5&&Math.abs(b.s-1)+Math.abs(b.vs)<.01;if(still)rest(b);return !still}
export function rest(b){b.x=CX[b.i];b.y=CY[b.i];b.vx=b.vy=b.vs=0;b.s=1}

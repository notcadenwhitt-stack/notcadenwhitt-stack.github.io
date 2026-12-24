/* The drawing, with no page around it, so the clips and the page use the same code.
   The country as small dots. 32 bigger ones, the colleges, come on once in the order the names are set. One is always picked: a ring holds it, and the dots near it catch light. */
import {loose,dots,colleges} from './data.js?v=d4d99884';
export {colleges};
export const N=colleges.length,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>(t=clamp(t))*t*(3-2*t);
const TAU=6.2832,CX=colleges.map(c=>c[2]),CY=colleges.map(c=>c[3]);
/* the photo of a college, and the two that have none yet */
const NONE=['South Carolina','South Florida'];
export const photo=i=>NONE.includes(colleges[i][0])?'':colleges[i][0].toLowerCase().replace('&','').replaceAll(' ','-')+'.webp';
/* when each college comes on, in seconds. Auburn is alone for a moment, then they gather pace and ease off */
export const WHEN=colleges.map((_,i)=>i?.75+2.75*(u=>.45*u+.55*smooth(u))((i-1)/(N-2)):.15),DONE=WHEN[N-1]+.7;
export const lit=t=>{let n=0;while(n<N&&WHEN[n]<=t)n++;return n};
/* dots: place, how warm (near a college), which college is nearest, and a size of its own */
const n=dots.length/4,X=new Float32Array(n),Y=new Float32Array(n),W=new Float32Array(n),B=new Uint8Array(n),S=new Float32Array(n);
{const v=[...dots].map(c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.indexOf(c));
for(let i=0;i<n;i++){X[i]=(v[i*4]*64+v[i*4+1])/4;Y[i]=(v[i*4+2]*64+v[i*4+3])/4;let d=1e9;for(let k=0;k<N;k++){const e=Math.hypot(X[i]-CX[k],Y[i]-CY[k]);if(e<d){d=e;B[i]=k}}W[i]=1/(1+(d/26)**2);S[i]=(i*.618034)%1}}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=c=>`rgb(${c.map(Math.round)})`,GREY=[116,105,82],GOLD=[195,161,88],PALE=[255,240,206];
const SHADE=[...Array(12)].map((_,i)=>rgb(mix(GREY,GOLD,i/11))),HOT=[...Array(12)].map((_,i)=>rgb(mix(GOLD,PALE,i/11)));
/* v: {w,h,dpr,z,x,y,k} the view: px per map unit, where the map's corner sits, k = dot size */
export function base(c,v,t){
  c.setTransform(v.dpr,0,0,v.dpr,0,0);c.globalAlpha=1;c.fillStyle='#121417';c.fillRect(0,0,v.w+2,v.h+2);
  const m=v.z<.45?loose:n,bin=SHADE.map(()=>[]);for(let i=0;i<m;i++)bin[Math.round(11*W[i]*smooth((t-WHEN[B[i]])/.7))].push(i);
  bin.forEach((b,j)=>{c.fillStyle=SHADE[j];c.beginPath();for(const i of b){const r=v.k*(.62+.4*S[i]+.25*j/11),x=v.x+X[i]*v.z,y=v.y+Y[i]*v.z;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fill()});
  c.fillStyle='#F2F2EE';for(let k=0;k<N;k++){const a=(t-WHEN[k])/.5;if(a<=0)continue;const r=v.k*2.5*(a<1?1+.7*Math.sin(a*3.14):1);c.globalAlpha=smooth(a*2);c.beginPath();c.arc(v.x+CX[k]*v.z,v.y+CY[k]*v.z,r,0,TAU);c.fill()}c.globalAlpha=1}
/* the picked college. f: {x,y} where the ring is now, in map units (it springs), i = which, a = how visible, from = a point on the photo's edge in px, or null */
export function pick(c,v,f){
  if(f.a<=0)return;const x=v.x+f.x*v.z,y=v.y+f.y*v.z,R=62,m=v.z<.45?loose:n,bin=HOT.map(()=>[]);
  for(let i=0;i<m;i++){const dx=X[i]-f.x,dy=Y[i]-f.y;if(dx>R||dx<-R||dy>R||dy<-R)continue;const e=smooth(1-Math.hypot(dx,dy)/R)*f.a;if(e>.04)bin[Math.min(11,e*12|0)].push(i)}
  bin.forEach((b,j)=>{if(!b.length)return;c.fillStyle=HOT[j];c.beginPath();for(const i of b){const r=v.k*(.9+1.15*(j+.5)/12),p=v.x+X[i]*v.z,q=v.y+Y[i]*v.z;c.moveTo(p+r,q);c.arc(p,q,r,0,TAU)}c.fill()});
  c.globalAlpha=f.a;const r=v.k*7.5;
  if(f.from){const d=Math.hypot(x-f.from[0],y-f.from[1]);if(d>r+6){c.strokeStyle='#C3A158';c.lineWidth=1.25;c.beginPath();c.moveTo(...f.from);c.lineTo(x-(x-f.from[0])/d*r,y-(y-f.from[1])/d*r);c.stroke()}}
  c.fillStyle='#121417';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle='#C3A158';c.lineWidth=1.75;c.stroke();
  c.fillStyle='#fff';c.beginPath();c.arc(v.x+CX[f.i]*v.z,v.y+CY[f.i]*v.z,v.k*3.2,0,TAU);c.fill();c.globalAlpha=1}
/* the country, centered in a box, with b px of room around it */
export function frame(w,h,b){const z=Math.min((w-2*b)/960,(h-2*b)/580);return {z,x:w/2-487*z,y:h/2-311*z,k:clamp(.62+z*.75,.85,1.5)}}
/* the closest college to a point in map units. It holds on to the one it has until another is clearly closer, so it never flickers between two */
export function closest(x,y,now,t=99){let b=now,d=1e9;for(let k=0;k<N;k++){if(WHEN[k]>t)continue;const e=Math.hypot(CX[k]-x,CY[k]-y)*(k===now?.8:1)-(k===now?3:0);if(e<d){d=e;b=k}}return b}
/* the ring leans a little toward the mouse, never so far that it lets go of its college */
export function lean(x,y,hand){if(!hand)return [x,y];const a=hand[0]-x,b=hand[1]-y,d=Math.hypot(a,b)||1,m=Math.min(5,d*.14)/d;return [x+a*m,y+b*m]}
/* the ring's spring: quick, with one small bounce */
export function spring(f,tx,ty,dt){for(let s=dt;s>0;s-=.008){const h=Math.min(s,.008);f.vx+=((tx-f.x)*260-f.vx*19)*h;f.vy+=((ty-f.y)*260-f.vy*19)*h;f.x+=f.vx*h;f.y+=f.vy*h}
  const still=Math.abs(tx-f.x)+Math.abs(ty-f.y)+Math.abs(f.vx)+Math.abs(f.vy)<.3;if(still){f.x=tx;f.y=ty;f.vx=f.vy=0}return !still}
export const around=(x,y,n)=>colleges.map((_,k)=>[Math.hypot(CX[k]-x,CY[k]-y),k]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(a=>a[1]);

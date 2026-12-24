/* The drawing, with no page around it, so the clips and the page use the same code.
   A dark arena seen as a map: thousands of small points inside the lower 48. Each college is a light; the points near it catch it. */
import {land,lines,colleges} from './data.js?v=416d3c72';
export {colleges};
const TAU=6.2832,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,smooth=t=>(t=clamp(t))*t*(3-2*t);
const rnd=(s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(23);
const N=colleges.length,CX=colleges.map(c=>c[2]),CY=colleges.map(c=>c[3]);
const rings=(rs,close)=>c=>{for(const r of rs){let x=r[0]/5,y=r[1]/5;c.moveTo(x,y);for(let i=2;i<r.length;i+=2){x+=r[i]/5;y+=r[i+1]/5;c.lineTo(x,y)}if(close)c.closePath()}};
export const trace={land:rings(land,true),lines:rings(lines,false)};

/* points: scattered evenly by hand-like chance, never on a grid. First a loose set (rank under .3, used when the map is small), then a finer one between them */
export function makePoints(canvas){
  const c=canvas(975,610).getContext('2d',{willReadFrequently:true});c.beginPath();trace.land(c);c.fill('evenodd');const px=c.getImageData(0,0,975,610).data;
  const X=[],Y=[],R=[],K=[],q=3,gw=325,gh=204,cell=new Int32Array(gw*gh).fill(-1);
  const pass=(r,tries,lo,hi)=>{const m=Math.ceil(r/q),r2=r*r;for(let t=0;t<tries;t++){const x=rnd()*975,y=rnd()*610;if(px[((y|0)*975+(x|0))*4+3]<128)continue;
    const i=x/q|0,j=y/q|0;let ok=cell[j*gw+i]<0;for(let v=Math.max(0,j-m);ok&&v<=j+m&&v<gh;v++)for(let u=Math.max(0,i-m);u<=i+m&&u<gw;u++){const o=cell[v*gw+u];if(o>=0&&(X[o]-x)**2+(Y[o]-y)**2<r2){ok=false;break}}
    if(!ok)continue;cell[j*gw+i]=X.length;X.push(x);Y.push(y);R.push(lo+(hi-lo)*t/tries);K.push(rnd())}};
  pass(7.4,60000,0,.3);pass(4.3,150000,.3,1);
  const n=X.length,near=new Float32Array(n*N),dist=new Float32Array(n*N);
  for(let i=0;i<n;i++)for(let k=0;k<N;k++){const d=Math.hypot(X[i]-CX[k],Y[i]-CY[k]);dist[i*N+k]=d;const t=d/30;near[i*N+k]=1/Math.pow(1+t*t,1.25)}
  return {n,X:Float32Array.from(X),Y:Float32Array.from(Y),R:Float32Array.from(R),K:Float32Array.from(K),near,dist}}

export function glow(canvas,stops,s=256){const g=canvas(s,s),c=g.getContext('2d'),r=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);for(const [a,b] of stops)r.addColorStop(a,b);c.fillStyle=r;c.fillRect(0,0,s,s);return g}

/* where the camera looks after n lights: far enough out to hold every light so far, and the whole country at the end */
export function cameraPath(box,opt){
  const fit=(x0,y0,x1,y1)=>{const z=Math.min(box.w/(x1-x0),box.h/(y1-y0));return [(x0+x1)/2,(y0+y1)/2,Math.log(z)]};
  const whole=fit(...opt.whole),raw=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<N;i++){const p=opt.pad;x0=Math.min(x0,CX[i]-p);x1=Math.max(x1,CX[i]+p);y0=Math.min(y0,CY[i]-p);y1=Math.max(y1,CY[i]+p);const f=fit(x0,y0,x1,y1);f[2]=Math.max(f[2],whole[2]);raw.push(f)}
  raw[N-1]=whole;const at=i=>raw[clamp(i,0,N-1)];
  const sm=raw.map((_,i)=>{const o=[0,0,0];let w=0;for(let d=-4;d<=4;d++){const g=Math.exp(-d*d/6);w+=g;for(let k=0;k<3;k++)o[k]+=at(i+d+1)[k]*g}return o.map(v=>v/w)});sm[N-1]=whole;sm[N-2]=sm[N-2].map((v,k)=>mix(v,whole[k],.6));sm[N-3]=sm[N-3].map((v,k)=>mix(v,whole[k],.25));
  return p=>{p=clamp(p,0,N-1);const i=Math.min(N-2,p|0),t=p-i,a=sm[i],b=sm[i+1];return {x:mix(a[0],b[0],t),y:mix(a[1],b[1],t),z:Math.exp(mix(a[2],b[2],t))}}}

const RAMP=[[0,52,58,65],[.1,78,75,68],[.28,134,110,62],[.5,199,164,90],[.8,242,214,148],[1.15,255,248,230]],BINS=22,TOP=1.3;
const COL=[...Array(BINS)].map((_,i)=>{const b=(i+.5)/BINS*TOP;let k=0;while(k<RAMP.length-2&&b>RAMP[k+1][0])k++;const A=RAMP[k],B=RAMP[k+1],t=clamp((b-A[0])/(B[0]-A[0]));return `rgb(${[1,2,3].map(j=>Math.round(mix(A[j],B[j],t)))})`});

/* s: {w,h,dpr,cam,ox,oy, on[], age[], end, pick, time} on = how lit (0..1), age = seconds since it came on, end = the whole country's glow (0..1) */
export function draw(c,P,G,s){
  const {w,h,dpr,cam,on,age,end}=s,z=cam.z,ox=s.ox-cam.x*z,oy=s.oy-cam.y*z;
  c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#121417';c.fillRect(0,0,w,h);
  // haze: what the lights do to the dark air
  c.globalCompositeOperation='lighter';
  for(let k=0;k<N;k++)if(on[k]>.01){const r=92*z*(.8+.2*on[k]);c.globalAlpha=on[k]*(.17+.05*end+.11*clamp((z-1)/1.2));c.drawImage(G.haze,ox+CX[k]*z-r,oy+CY[k]*z-r,r*2,r*2)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  // state lines, only just there
  c.save();c.translate(ox,oy);c.scale(z,z);c.lineJoin='round';c.lineWidth=.8/z;c.strokeStyle='rgba(242,242,238,.085)';c.beginPath();trace.lines(c);c.stroke();c.strokeStyle='rgba(242,242,238,.17)';c.beginPath();trace.land(c);c.stroke();c.restore();
  // the points
  const keep=clamp((4.6*z/s.gap)**2,.2,1),bins=G.bins||(G.bins=[...Array(BINS)].map(()=>[]));for(const b of bins)b.length=0;
  const act=[],wave=[];for(let k=0;k<N;k++){if(on[k]>.01)act.push(k);if(age[k]<1.9&&on[k]>.01)wave.push(k)}
  const x0=-ox/z-3,x1=(w-ox)/z+3,y0=-oy/z-3,y1=(h-oy)/z+3,{X,Y,R,K,near,dist}=P;
  for(let i=0;i<P.n;i++){
    if(R[i]>keep||X[i]<x0||X[i]>x1||Y[i]<y0||Y[i]>y1)continue;
    let b=0,q=i*N;for(const k of act)b+=near[q+k]*on[k];
    b=1-Math.exp(-b*.95);
    for(const k of wave){const t=age[k],d=dist[q+k]-t*95,a=1-t/1.9;b+=Math.exp(-d*d/110)*a*a*.6}
    if(end>0){const e=smooth(end*2.2-dist[q]/600);b=mix(b,.34+b*.8,e)}
    const k=K[i];b*=.5+.95*k*k+(k>.93?.45:0);
    bins[b<=0?0:Math.min(BINS-1,b/TOP*BINS|0)].push(i)}
  const near1=clamp(z**.4,1,1.5),m=s.dot*clamp(z**.25,1,1.3);
  for(let j=0;j<BINS;j++){const L=bins[j];if(!L.length)continue;const r=m*(.52+.62*j/BINS);c.fillStyle=COL[j];c.beginPath();
    if(r*dpr<1.25)for(const i of L)c.rect(ox+X[i]*z-r,oy+Y[i]*z-r,r*2,r*2);
    else for(const i of L){const x=ox+X[i]*z,y=oy+Y[i]*z;c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}
    c.fill()}
  // the colleges
  c.globalCompositeOperation='lighter';
  for(let k=0;k<N;k++)if(on[k]>.01){const x=ox+CX[k]*z,y=oy+CY[k]*z,t=age[k],f=t<2.2?Math.exp(-t*2.3)*clamp(t*14):0,p=s.pick===k?.6:0,r=s.light*near1*(6.5+19*f+7*p);
    c.globalAlpha=clamp(on[k]*(.62+f+p));c.drawImage(G.halo,x-r,y-r,r*2,r*2);const e=s.light*near1*(1.9+2.4*f+.8*p);c.globalAlpha=on[k];c.drawImage(G.core,x-e*1.6,y-e*1.6,e*3.2,e*3.2)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1}
export const sprites=canvas=>({haze:glow(canvas,[[0,'rgba(195,161,88,1)'],[.18,'rgba(195,161,88,.62)'],[.42,'rgba(170,132,62,.24)'],[.7,'rgba(140,104,44,.06)'],[1,'rgba(140,104,44,0)']]),
  halo:glow(canvas,[[0,'rgba(255,236,190,1)'],[.12,'rgba(246,212,138,.7)'],[.32,'rgba(195,161,88,.26)'],[.62,'rgba(195,161,88,.06)'],[1,'rgba(195,161,88,0)']]),
  core:glow(canvas,[[0,'#fff'],[.42,'#fff'],[.62,'rgba(255,240,205,.75)'],[1,'rgba(255,230,170,0)']],64)});
export const LAYOUT=(w,h)=>w<600?{phone:true,box:{x:20,y:h*.27,w:w-40,h:h*.43},pad:42,whole:[82,52,893,592],gap:5.6,dot:1,light:1.05}:
  {phone:false,box:{x:w*.2,y:h*.06,w:w*.77,h:h*.88},pad:58,whole:[8,22,966,600],gap:6.4,dot:1.15,light:1.35};
/* what the lights are doing. to = how many the scroll asks for; the lights and the camera follow in their own time */
export class Show{constructor(){this.on=new Float32Array(N);this.age=new Float32Array(N).fill(9);this.cam=1;this.end=0;this.last=1;this.on[0]=1}
  step(dt,to,end){let busy=false;for(let k=0;k<N;k++){const want=k<Math.floor(to+1e-4)?1:0,o=this.on[k];if(want&&o<.02){this.age[k]=0;this.on[k]=.03}else this.age[k]+=dt;
      const n=this.on[k];this.on[k]=want?Math.min(1,n+dt*4.2*(1.1-n)):Math.max(0,n-dt*5);if(this.on[k]!==want||this.age[k]<2.3)busy=true}
    const g=1-Math.exp(-dt*5.5),a=to-this.cam,b=end-this.end;this.cam+=a*g;this.end+=b*(1-Math.exp(-dt*3.2));if(Math.abs(a)>.004||Math.abs(b)>.003)busy=true;else{this.cam=to;this.end=end}
    this.last=Math.max(1,Math.min(N,Math.floor(to+1e-4)));return busy}
  jump(to,end){for(let k=0;k<N;k++){this.on[k]=k<to?1:0;this.age[k]=9}this.cam=to;this.end=end;this.last=to}}
export {clamp,mix,smooth,N};

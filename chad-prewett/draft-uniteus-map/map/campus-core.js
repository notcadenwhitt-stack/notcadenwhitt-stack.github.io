/* The drawing, with no page around it, so the clips and the page use the same code.
   A still map of the lower 48 in fine lines. 32 lights come on once, in the order of the nights. The first, long version is in ../map-long/ */
import {land,lines,colleges} from './data.js?v=cbd93b97';
export {colleges};
export const N=colleges.length,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>(t=clamp(t))*t*(3-2*t);
const TAU=6.2832,CX=colleges.map(c=>c[2]),CY=colleges.map(c=>c[3]);
const trace=(c,rs,close)=>{for(const r of rs){let x=r[0]/5,y=r[1]/5;c.moveTo(x,y);for(let i=2;i<r.length;i+=2){x+=r[i]/5;y+=r[i+1]/5;c.lineTo(x,y)}if(close)c.closePath()}};
/* when each light comes on, in seconds. Auburn is alone for a moment, then they gather pace and ease off */
export const WHEN=colleges.map((_,i)=>i?.75+2.75*(u=>.45*u+.55*smooth(u))((i-1)/(N-2)):.15),DONE=WHEN[N-1]+.7;
export const lit=t=>{let n=0;while(n<N&&WHEN[n]<=t)n++;return n};
function glow(canvas,stops,s=256){const g=canvas(s,s),c=g.getContext('2d'),r=c.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);for(const [a,b] of stops)r.addColorStop(a,b);c.fillStyle=r;c.fillRect(0,0,s,s);return g}
export const sprites=canvas=>({haze:glow(canvas,[[0,'rgba(195,161,88,1)'],[.2,'rgba(195,161,88,.56)'],[.45,'rgba(170,132,62,.2)'],[.72,'rgba(140,104,44,.05)'],[1,'rgba(140,104,44,0)']]),
  halo:glow(canvas,[[0,'rgba(255,232,180,1)'],[.14,'rgba(240,204,128,.6)'],[.36,'rgba(195,161,88,.2)'],[.66,'rgba(195,161,88,.04)'],[1,'rgba(195,161,88,0)']]),
  core:glow(canvas,[[0,'#fff'],[.44,'#fff8e6'],[.64,'rgba(255,238,200,.7)'],[1,'rgba(255,230,170,0)']],64)});
/* s: {w,h,dpr, z,x,y (the framing: px per map unit, and where the map's corner sits), t (seconds), pick, light} */
export function draw(c,G,s){
  const {w,h,dpr,z,x:ox,y:oy,t,pick,light}=s,on=WHEN.map(a=>smooth((t-a)/.6)),X=k=>ox+CX[k]*z,Y=k=>oy+CY[k]*z;
  c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#121417';c.fillRect(0,0,w,h);
  c.save();c.translate(ox,oy);c.scale(z,z);c.lineJoin='round';c.lineWidth=.8/z;c.strokeStyle='rgba(242,242,238,.1)';c.beginPath();trace(c,lines);c.stroke();c.lineWidth=1/z;c.strokeStyle='rgba(242,242,238,.22)';c.beginPath();trace(c,land,true);c.stroke();c.restore();
  c.globalCompositeOperation='lighter';
  for(let k=0;k<N;k++)if(on[k]){const r=74*z;c.globalAlpha=on[k]*.23;c.drawImage(G.haze,X(k)-r,Y(k)-r,r*2,r*2)}
  for(let k=0;k<N;k++)if(on[k]){const p=pick===k?1:0,q=clamp((t-WHEN[k])/1.3),f=q<1?Math.sin(q*Math.PI)*.5:0,r=light*(8.5+5*f+7*p),e=light*(1.75+.5*f+.9*p);
    c.globalAlpha=on[k]*(.72+.28*p+.2*f);c.drawImage(G.halo,X(k)-r,Y(k)-r,r*2,r*2);c.globalAlpha=on[k];c.drawImage(G.core,X(k)-e*1.6,Y(k)-e*1.6,e*3.2,e*3.2)}
  c.globalCompositeOperation='source-over';c.globalAlpha=1}
/* one framing per kind of screen. top and bottom: the room the map may use, in px */
export function frame(w,h,kind,top=0,bottom=h){
  if(kind==='list'){const z=Math.min(w/845,(bottom-top)/556);return {z,x:w/2-(z*845>=w-2?449:481)*z,y:(top+bottom)/2-307*z,light:w<600?.92:1.3}}
  const z=Math.min(w*.77/958,h*.88/578);return {z,x:w*.585-487*z,y:h*.5-311*z,light:Math.max(.95,1.35*Math.min(1,w/1100))}}

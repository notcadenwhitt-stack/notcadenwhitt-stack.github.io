/* The campus map on the page. The words are real text; only the map and its lights are drawn. Loaded by uniteus-page.js when the section is near. */
import * as M from './campus-core.js?v=cbd93b97';import {SIDE} from './labels.js?v=cbd93b97';
const {N,colleges,DONE,lit}=M,still=matchMedia('(prefers-reduced-motion:reduce)');
export function start(sec){
  const stage=sec.querySelector('.um-stage'),cv=sec.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),head=sec.querySelector('.um-head'),num=sec.querySelector('.um-num'),word=sec.querySelector('.um-word'),now=sec.querySelector('.um-now'),ol=sec.querySelector('ol'),li=[...ol.children];
  const mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e},G=M.sprites(mk);
  let w,h,dpr,F,mode,t=still.matches?99:-1,t0=0,raf=0,pick=-1; // t: seconds since the lights began, -1 before
  const btn=li.map((l,i)=>{const b=document.createElement('button');b.type='button';b.append(...l.childNodes);l.append(b);b.addEventListener('click',()=>choose(i));b.addEventListener('focus',()=>choose(i));b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&choose(i));b.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&choose(-1));return b});
  function choose(i){if(i===pick)return;pick=i;if(i>=0){now.children[0].textContent=colleges[i][0];now.children[1].textContent=colleges[i][1]}sec.toggleAttribute('data-pick',i>=0);btn.forEach((b,k)=>b.toggleAttribute('data-on',k===i));go()}
  function size(){
    const r=stage.getBoundingClientRect();w=r.width;h=r.height;mode=w<600||(w<1000&&h>w*.8)?'list':w>=1000&&h>=480?'map':'below';sec.dataset.names=mode;(mode==='below'?sec:stage).append(ol);
    dpr=Math.min(devicePixelRatio||1,3);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    if(mode==='list')F=M.frame(w,h,'list',head.getBoundingClientRect().bottom-r.top+12,ol.getBoundingClientRect().top-r.top-30);else F=M.frame(w,h,'map');
    li.forEach((l,i)=>{if(mode!=='map')return l.removeAttribute('style');const [n,,x,y]=colleges[i],[d,dx,dy]=SIDE[n];l.style.left=F.x+x*F.z+(d==='l'?-dx:dx)+'px';l.style.top=F.y+y*F.z+dy-4.5+'px';l.dataset.side=d});go()}
  function paint(a){raf=0;if(t>=0&&t<99){t+=Math.min(.05,t0?(a-t0)/1000:0);t0=a}
    M.draw(c,G,{w,h,dpr,...F,t,pick});const n=t<0?1:Math.max(1,Math.min(N,lit(t)));if(num.textContent!==''+n){num.textContent=n;word.textContent=n>1?'colleges':'college'}
    if(t>DONE-.35)sec.setAttribute('data-end','');if(t>=0&&t<99){if(t>DONE+1.2)t=99;go()}}
  function go(){if(!raf&&w)raf=requestAnimationFrame(paint)}
  // a light under a finger or the mouse. The same spot again goes on to the next one near it
  let was=null;
  function at(e,reach,next){const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,near=colleges.map((q,i)=>[Math.hypot(F.x+q[2]*F.z-x,F.y+q[3]*F.z-y),i]).filter(a=>a[0]<reach&&M.WHEN[a[1]]<=t).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
    if(!near.length)return -1;if(next&&was&&Math.hypot(was.x-x,was.y-y)<14){was.k=(was.k+1)%near.length;return near[was.k]}was={x,y,k:0};return near[0]}
  cv.addEventListener('click',e=>choose(at(e,36,true)));
  cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const i=at(e,20);cv.style.cursor=i<0?'':'pointer';choose(i)});
  cv.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&choose(-1));
  new ResizeObserver(size).observe(stage);(document.fonts?.ready||Promise.resolve()).then(size);
  still.addEventListener('change',()=>{if(still.matches){t=99;go()}});sec.classList.add('ready');
  // plays once, when three quarters of the section is in view
  if(t<0)new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();t=0;t0=0;go()},{threshold:.75}).observe(stage)}

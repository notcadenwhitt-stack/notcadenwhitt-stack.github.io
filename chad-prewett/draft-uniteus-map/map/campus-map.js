/* The campus section. The 32 names are real text and do the talking; each goes from grey to white as its light comes on. Loaded by uniteus-page.js when the section is near. */
import * as M from './campus-core.js?v=3c29c50b';
const {N,DONE,lit}=M,still=matchMedia('(prefers-reduced-motion:reduce)'),B=28; // B: room for the glow, same as --b in the css
export function start(sec){
  const cv=sec.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),box=sec.querySelector('.um-map'),num=sec.querySelector('.um-num'),word=sec.querySelector('.um-word'),li=[...sec.querySelectorAll('ol>li')];
  const G=M.sprites((w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e});
  let w,h,dpr,F,t=still.matches?99:-1,t0=0,raf=0,pick=-1; // t: seconds since the lights began, -1 before
  function size(){const r=cv.getBoundingClientRect();if(!r.width)return;w=r.width;h=r.height;dpr=Math.min(devicePixelRatio||1,3);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);F=M.frame(w,h,B);go()}
  function paint(a){raf=0;if(t>=0&&t<99){t+=Math.min(.05,t0?(a-t0)/1000:0);t0=a}
    M.draw(c,G,{w,h,dpr,...F,t,pick});const on=t<0?0:lit(t),n=Math.max(1,on);
    if(num.textContent!==''+n){num.textContent=n;word.textContent=n>1?'colleges':'college'}
    li.forEach((l,i)=>l.toggleAttribute('data-lit',i<on));if(t>=0&&t<99){if(t>DONE+1.2)t=99;go()}}
  function go(){if(!raf&&w)raf=requestAnimationFrame(paint)}
  // an extra: point at a name or a light and its partner answers
  function choose(i){if(i===pick)return;pick=i;li.forEach((l,k)=>l.toggleAttribute('data-on',k===i));go()}
  function at(e,reach){const r=cv.getBoundingClientRect();let b=-1,d=reach;for(let i=0;i<N;i++){const q=M.colleges[i],a=Math.hypot(F.x+q[2]*F.z-e.clientX+r.left,F.y+q[3]*F.z-e.clientY+r.top);if(a<d&&M.WHEN[i]<=t){d=a;b=i}}return b}
  li.forEach((l,i)=>{l.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&choose(i));l.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&choose(-1));l.addEventListener('click',()=>choose(i))});
  cv.addEventListener('click',e=>choose(at(e,30)));cv.addEventListener('pointermove',e=>e.pointerType==='mouse'&&choose(at(e,20)));cv.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&choose(-1));
  new ResizeObserver(size).observe(cv);size();still.addEventListener('change',()=>{if(still.matches){t=99;go()}});sec.classList.add('ready');
  // plays once, when the map is in view with the first names under it or beside it, or when someone jumps straight to the last names
  if(t<0){const o=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();t=0;t0=0;go()},{threshold:.85,rootMargin:'0px 0px -8% 0px'});o.observe(box);o.observe(li[N-1])}}

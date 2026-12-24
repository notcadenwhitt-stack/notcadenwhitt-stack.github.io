// The line on the Level Up page is the real math: 1.01 to the power of the day. Scrolling moves the day from 1 to 365. Without this file it sits finished at 37x.
(()=>{const S=document.querySelector('.lu-year');if(!S||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const box=S.querySelector('.lu-hold'),ch=S.querySelector('.lu-chart'),clip=S.querySelector('.lu-clip'),n=S.querySelector('.lu-n'),now=S.querySelector('.lu-now');
const top=Math.pow(1.01,365);let t=0,old=-1;S.classList.add('lu-go');
const go=()=>{const r=S.getBoundingClientRect(),H=72,run=r.height-box.offsetHeight;let p;
  if(run>40){const a=innerHeight*.3;p=(a+H-r.top)/(a+run*.86)}                      // wide: starts just before it lands, done before it lets go
  else{const c=ch.getBoundingClientRect();const a=innerHeight*.72;p=(a-c.top)/(a-Math.max(innerHeight*.22,130))} // phone: no hold, it draws as it passes
  p=Math.min(1,Math.max(0,p));const day=Math.round(1+364*p);if(day===old)return;old=day;
  const x=(day-1)/364,v=Math.pow(1.01,day);
  clip.setAttribute('width',(x*1000).toFixed(1));ch.style.setProperty('--x',x.toFixed(4));ch.style.setProperty('--y',((v-1)/(top-1)).toFixed(4));
  n.textContent=Math.floor(v)+'x';now.textContent='Day '+day};
const ask=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{old=-1;ask()});addEventListener('load',ask);go()})();

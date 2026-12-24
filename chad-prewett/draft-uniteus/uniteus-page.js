/* The campus list holds under the menu and the gold fills in with the scroll. Without this file, or with reduced motion, every bar is simply full. */
(()=>{const s=document.querySelector('.un-nights');if(!s||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const L=[...s.querySelectorAll('.un-list li')],box=s.querySelector('.un-in'),c=v=>Math.min(1,Math.max(0,v));
function go(){const r=s.getBoundingClientRect(),h=innerHeight;
  if(getComputedStyle(box).position==='sticky'){ /* starts a little before it lands, done with a beat to spare */
    const P=c((h*.45-r.top)/(h*.45-72+(r.height-box.offsetHeight)*.8));
    L.forEach((l,i)=>l.style.setProperty('--p',c((P-i*.11)/.45).toFixed(4)))}
  else L.forEach(l=>l.style.setProperty('--p',c((h*.94-l.getBoundingClientRect().bottom)/(h*.3)).toFixed(4)))}
let t=0;const ask=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);go()})();

/* The campus list: the gold draws once, when the list comes in. No hold. Without this file, or with reduced motion, every bar is simply full. */
(()=>{const l=document.querySelector('.un-list');if(!l||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
[...l.children].forEach((e,i)=>e.style.setProperty('--i',i));l.classList.add('wait');
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){o.disconnect();l.classList.remove('wait')}}),{threshold:.35}).observe(l)})();

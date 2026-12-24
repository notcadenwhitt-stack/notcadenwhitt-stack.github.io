/* The student photo settles back once as it comes in. Nothing holds. Without this file, or with reduced motion, it is simply there. */
(()=>{const s=document.querySelector('.un-say');if(!s||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
s.classList.add('wait');new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){o.disconnect();s.classList.remove('wait')}}),{threshold:.3}).observe(s)})();

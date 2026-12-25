/* The student photo settles back once as it comes in. Nothing holds. Without this file, or with reduced motion, it is simply there. */
(()=>{const s=document.querySelector('.un-say');if(!s||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
s.classList.add('wait');new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){o.disconnect();s.classList.remove('wait')}}),{threshold:.3}).observe(s)})();

/* The campus map: its files load when it's about two screens away. If they can't, the names stay as a plain list. */
(()=>{const s=document.querySelector('.um');if(!s||!('IntersectionObserver' in window)||!('ResizeObserver' in window))return;s.classList.add('live');
new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();import('./map/campus-map.js?v=0aca4b6a').then(m=>m.start(s)).catch(()=>s.classList.remove('live'))},{rootMargin:'1500px'}).observe(s)})();

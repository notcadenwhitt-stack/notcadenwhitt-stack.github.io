/* His story: one hold. The section stays put while the score's numbers go out and his question comes in. Plain scrolling, nothing captured. */
(()=>{const s=document.querySelector('.st-left');if(!s)return;const R=document.documentElement,g=s.firstElementChild,
ok=matchMedia('(min-width:60rem) and (min-height:32rem) and (prefers-reduced-motion:no-preference)');
const go=()=>{if(!R.classList.contains('hold'))return;const top=parseFloat(getComputedStyle(g).top)||0,run=s.offsetHeight-g.offsetHeight,p=(top-s.getBoundingClientRect().top)/run;
  s.classList.toggle('out1',p>.24);s.classList.toggle('out2',p>.38);s.classList.toggle('asked',p>.52)};
const set=()=>{R.classList.toggle('hold',ok.matches);go()};
let t=0;const ask=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})};addEventListener('scroll',ask,{passive:true});addEventListener('resize',set);ok.addEventListener('change',set);set()})();

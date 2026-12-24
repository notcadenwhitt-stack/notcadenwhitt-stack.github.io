/* The other pages. Nothing is hidden without this file: it only dims what isn't being read yet, slides the rooms, and eases the net photo in. */
(()=>{const D=document,R=D.documentElement,q=s=>D.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sets=[...D.querySelectorAll('.years ol,.talks ol')],reel=q('.reel-in'),yr=q('.years'),pic=q('.yr-pic img');
if(sets.length)R.classList.add('dim');
const near=()=>sets.forEach(o=>{const L=[...o.children],m=innerHeight*.52;let b=0,d=1e9;L.forEach((l,i)=>{const r=l.getBoundingClientRect(),k=Math.abs((r.top+r.bottom)/2-m);if(k<d){d=k;b=i}});L.forEach((l,i)=>l.classList.toggle('now',i===b))});
function go(){near();if(still)return;
  if(reel){const r=reel.parentElement.getBoundingClientRect(),room=reel.scrollWidth-innerWidth+40;const p=Math.min(1,Math.max(0,scrollY/(r.bottom+scrollY)));reel.style.setProperty('--x',(-p*Math.max(0,room)).toFixed(1))}
  if(yr&&pic){const r=yr.getBoundingClientRect();pic.style.setProperty('--z',Math.min(1,Math.max(0,-r.top/(r.height-innerHeight))).toFixed(4))}}
let t=0;const ask=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);go()})();

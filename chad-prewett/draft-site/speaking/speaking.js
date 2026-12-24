/* Speaking. 1: the room behind the headline changes as you scroll or press a name (computers only, phones show one photo). 2: clips open over the page. Without this file the page still reads and every clip opens on YouTube. */
(()=>{const D=document,q=(s,r=D)=>r.querySelector(s),a=(s,r=D)=>[...r.querySelectorAll(s)],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const open=q('.sp-open');if(!open)return;
const stage=q('.sp-stage'),rooms=a('.sp-rooms figure:not(.sp-one)'),tabs=a('.sp-tabs button'),n=rooms.length;let at=0;
const show=i=>{if(i===at)return;at=i;rooms.forEach((f,k)=>f.classList.toggle('on',k===i));tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))};
const run=()=>open.offsetHeight-stage.offsetHeight;
tabs.forEach((b,i)=>b.onclick=()=>{picked=true;return show(i);const top=open.offsetTop-q('.top').offsetHeight;scrollTo({top:top+run()*(i+.5)/n*(i?1:0),behavior:'smooth'})});
let picked=false;function go(){if(picked)return;const r=run();if(!still&&r>20){const p=(q('.top').offsetHeight-open.getBoundingClientRect().top)/r;show(Math.max(0,Math.min(n-1,Math.floor(p*n))))}}
let t=0;const ask=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);go();
const box=q('.sp-clip');if(!box||!box.showModal)return;const v=q('.sp-clip-v',box);
a('[data-clip]').forEach(l=>l.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const d=l.dataset;
  q('p',box).textContent=d.name;q('.link',box).href=l.href;
  const f=D.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${d.clip}?start=${d.from}&end=${d.to}&autoplay=1&rel=0&playsinline=1`;f.title=d.name;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
  v.replaceChildren(f);box.showModal();D.documentElement.style.overflow='hidden'}));
const shut=()=>box.close();q('.sp-x',box).onclick=shut;box.addEventListener('click',e=>{if(e.target===box)shut()});
box.addEventListener('close',()=>{v.replaceChildren();D.documentElement.style.overflow=''});
})();

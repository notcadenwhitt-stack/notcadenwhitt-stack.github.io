/* Speaking: clips open over the page. Without this file the page still reads and every clip opens on YouTube. */
(()=>{const D=document,q=(s,r=D)=>r.querySelector(s),a=(s,r=D)=>[...r.querySelectorAll(s)];
const box=q('.sp-clip');if(!box||!box.showModal)return;const v=q('.sp-clip-v',box);
a('[data-clip]').forEach(l=>l.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const d=l.dataset;
  q('p',box).textContent=d.name;q('.link',box).href=l.href;
  const f=D.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${d.clip}?start=${d.from}&end=${d.to}&autoplay=1&rel=0&playsinline=1`;f.title=d.name;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
  v.replaceChildren(f);box.showModal();D.documentElement.style.overflow='hidden'}));
const shut=()=>box.close();q('.sp-x',box).onclick=shut;box.addEventListener('click',e=>{if(e.target===box)shut()});
box.addEventListener('close',()=>{v.replaceChildren();D.documentElement.style.overflow=''});
})();

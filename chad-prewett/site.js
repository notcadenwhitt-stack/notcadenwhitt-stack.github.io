const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const menu=$('.menu'),nav=$('.top nav');
if(menu){const set=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};menu.onclick=()=>set(!nav.classList.contains('open'));nav.addEventListener('click',e=>e.target.closest('a')&&set(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);menu.focus()}})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);if(e.target.matches('.rise'))e.target.classList.add('in');$$(':scope>.write',e.target).forEach(x=>x.classList.add('in'))}),{threshold:.12});
$$('.rise').forEach(e=>io.observe(e));$$('.write').forEach(e=>io.observe(e.parentElement));
// The mirror: what you type goes up in marker. Nothing leaves the page.
const type=$('#mirror-type'),glass=$('#glass');
if(type){const his=glass.textContent,by=$('#glass-by'),wipe=$('#wipe');
  const draw=()=>{const t=type.value.trim();glass.classList.add('in');glass.textContent=t||his;by.textContent=t?'That one’s yours. It stays on your screen.':'Chad’s words, until you write yours.';wipe.hidden=!t};
  type.addEventListener('input',draw);wipe.onclick=()=>{type.value='';draw();type.focus()}}
// Opening a question writes its line.
$$('.asks details').forEach(d=>d.addEventListener('toggle',()=>{const w=$('.write',d);if(!w)return;w.classList.remove('in');if(d.open)requestAnimationFrame(()=>requestAnimationFrame(()=>w.classList.add('in')))}));

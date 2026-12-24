const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const menu=$('.menu'),nav=$('.top nav');
if(menu){const set=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};menu.onclick=()=>set(!nav.classList.contains('open'));nav.addEventListener('click',e=>e.target.closest('a')&&set(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);menu.focus()}})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');}),{threshold:.12});
$$('.rise').forEach(e=>io.observe(e));
// Load the rest of the photos once the page is up, so nothing is blank further down.
addEventListener('load',()=>setTimeout(()=>$$('img[loading=lazy]').forEach(i=>i.loading='eager'),400));

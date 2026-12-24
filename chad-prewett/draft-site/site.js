const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
// the keyboard outline is for the keyboard: a tap turns it off, a key brings it back
addEventListener('pointerdown',()=>document.documentElement.classList.add('by-touch'),true);addEventListener('keydown',()=>document.documentElement.classList.remove('by-touch'),true);
const menu=$('.menu'),nav=$('.top nav');
let shut=()=>{};
if(menu){const set=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu';menu.setAttribute('aria-label',o?'Close the menu':'Menu');document.documentElement.classList.toggle('menu-open',o)};shut=()=>set(false);menu.onclick=()=>set(!nav.classList.contains('open'));nav.addEventListener('click',e=>e.target.closest('a')&&set(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);menu.focus()}})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add('in');}),{threshold:.12});
$$('.rise').forEach(e=>io.observe(e));
// Load the rest of the photos once the page is up, so nothing is blank further down.
addEventListener('load',()=>setTimeout(()=>{const L=$$('img[loading=lazy]');if(innerWidth>=960)return L.forEach(i=>i.loading='eager');
// on a phone, only what is coming up in the next few screens
const near=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){near.unobserve(e.target);e.target.loading='eager'}}),{rootMargin:'2400px 0px'});L.forEach(i=>near.observe(i))},400));
// The menu bar. Scrolling up slides it away. It slides back down as a section lands under it, and stays while that section holds.
(()=>{
const top=$('.top');if(!top)return;const hero=$('.hero2'),secs=$$('main>section,main>.over>section'),wide=matchMedia('(min-width:60rem)');
let last=scrollY,run=0,holds=[],idle=0,off=0;
const find=()=>{holds=$$('main section>*').filter(e=>e.offsetHeight>innerHeight*.6&&!e.closest('.hero2')&&getComputedStyle(e).position==='sticky')};
// a section that sits still while the next one slides over it. The bar stays put the whole way
const slid=$$('main>.over'),under=H=>slid.some(o=>{const a=o.children[0],s=getComputedStyle(a);if(s.position!=='sticky')return false;const t=a.getBoundingClientRect().top;return Math.abs(t-(parseFloat(s.top)||0))<2&&o.getBoundingClientRect().top<=t+2&&o.children[1].getBoundingClientRect().top>H-3});
const up=o=>top.classList.toggle('up',o);
const busy=()=>nav.classList.contains('open')||(top.contains(document.activeElement)&&document.activeElement.matches(':focus-visible'));
const inHero=()=>hero&&hero.getBoundingClientRect().bottom>=(wide.matches?innerHeight*.5:8);
function bar(end){
  const y=scrollY,d=y-last,H=top.offsetHeight;last=y;if(d*run<0)run=0;run+=d;
  if(hero){const on=top.classList.contains('on');
    if(inHero()){if(on&&!off){up(true);off=setTimeout(()=>{off=0;if(!inHero())return bar();top.classList.remove('on','up');if(scrollY<H){top.classList.add('back');setTimeout(()=>top.classList.remove('back'),300)}},360)}return}
    if(!on){if(nav.classList.contains('open'))shut();top.style.transition='none';top.classList.add('up','on');top.getBoundingClientRect();top.style.transition=''}}
  const T=e=>e.getBoundingClientRect().top;
  if(busy()||y<(hero?8:240))return up(false);
  if(under(H)||holds.some(e=>{const t=T(e);return Math.abs(t-H)<3||(run<0&&t<H&&t>H-260)}))return up(false);
  if(end){if(secs.some(s=>{const t=T(s)-H;return t<72&&t>-72}))up(false);return}
  if(run<-12)up(true);
  else if(run>12&&secs.some(s=>{const t=T(s);return t>=0&&t<innerHeight*.5}))up(false)}
let f=0;addEventListener('scroll',()=>{if(!f)f=requestAnimationFrame(()=>{f=0;bar()});clearTimeout(idle);idle=setTimeout(()=>bar(true),170)},{passive:true});
top.addEventListener('focusin',()=>busy()&&!inHero()&&up(false));
addEventListener('resize',()=>{find();bar()});addEventListener('load',()=>{find();bar()});find();bar();
})();

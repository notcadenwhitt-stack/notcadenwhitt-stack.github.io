/* Home, below the hero. Effects by name:
   bar: slides in once the hero has gone.  roll: the talk list turns to the one Chad points at.  lift: the Level Up photo opens to full screen.  play: a podcast player loads only when pressed. */
(()=>{
const D=document,R=D.documentElement,q=s=>D.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:60rem)');
const top=q('.top'),hero=q('.hero2'),nav=q('.top nav'),wheel=q('.wheel'),stage=q('.wh-stage'),box=q('.wh-list'),li=[...D.querySelectorAll('.wh-list li')],N=li.length,lift=q('.lift'),pic=q('.lift-in');
let at=-1,on=false;
// the wheel has no end: the first talks show again, faint, under the last one
li.slice(0,3).forEach(l=>{const c=l.cloneNode(true);c.setAttribute('aria-hidden','true');c.className='again';box.append(c);li.push(c)});
// the lit sentence, one word at a time
const lit=q('.lit');lit.setAttribute('aria-label',lit.textContent);lit.innerHTML=lit.textContent.split(' ').map(w=>`<i aria-hidden="true">${w}</i>`).join(' ');const words=[...lit.children];
const layout=()=>{const roll=wide.matches&&innerHeight>=560;R.classList.toggle('roll',roll);if(!roll){li.forEach(l=>{l.classList.remove('at','past','off');l.style.removeProperty('--y')});at=-1;return}at=-1;turn()};
function place(){const c=q('.wh-chad').getBoundingClientRect(),b=box.getBoundingClientRect(),tip=c.top-b.top+c.height*.1,H=li.map(l=>l.firstElementChild.offsetHeight),P=li[at].offsetHeight-H[at],gap=innerHeight*.045;
  let y=Math.max(b.height*.05,tip-H[0]*.5);li[at].style.setProperty('--y',y+'px');
  let u=y;for(let i=at-1;i>=0;i--){u-=H[i]+gap;li[i].style.setProperty('--y',u+'px')}
  let d=y+H[at]+P+gap*1.4;for(let i=at+1;i<li.length;i++){li[i].style.setProperty('--y',d+'px');li[i].classList.toggle('off',d+H[i]>b.height);d+=H[i]+gap}li[at].classList.remove('off')}
const run=()=>wheel.offsetHeight-stage.offsetHeight;
function turn(){if(!R.classList.contains('roll'))return;const p=Math.min(.999,Math.max(0,-wheel.getBoundingClientRect().top/run())),n=Math.floor(p*N);if(n===at)return;at=n;li.forEach((l,i)=>{l.classList.toggle('at',i===at);l.classList.toggle('past',i<at)});place()}
li.forEach((l,i)=>l.firstElementChild.addEventListener('click',()=>{if(R.classList.contains('roll'))scrollTo({top:wheel.offsetTop+run()*(i%N+.5)/N,behavior:still?'instant':'smooth'})}));
function scroll(){
  const past=hero.getBoundingClientRect().bottom<8;if(past!==on){on=past;top.classList.toggle('on',on);nav.classList.remove('open');q('.menu').setAttribute('aria-expanded','false')}
  turn();
  if(!still){const s=lit.getBoundingClientRect(),g=(innerHeight*.86-s.top)/(innerHeight*.5)*words.length;words.forEach((w,i)=>w.style.setProperty('--w',Math.min(1,Math.max(0,g-i)).toFixed(2)));const r=lift.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){const o=Math.min(1,Math.max(0,(innerHeight-r.top)/innerHeight));lift.style.setProperty('--o',(o*o*(3-2*o)).toFixed(4))}}}
let t=0;addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(()=>{t=0;scroll()})},{passive:true});
addEventListener('resize',layout);layout();scroll();D.fonts&&D.fonts.ready.then(layout);
D.querySelectorAll('.play').forEach(b=>b.addEventListener('click',()=>{const f=D.createElement('iframe');f.src=b.dataset.embed;f.height=b.dataset.h;f.allow='autoplay; clipboard-write; encrypted-media; fullscreen';f.title=b.closest('.ep').querySelector('h3').textContent+' player';b.closest('.ep').classList.add('playing');b.replaceWith(f);f.focus()}));
})();

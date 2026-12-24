/* The events section. The names are real text; each goes from grey to white as its dot comes on. The map holds the dot closest to the mouse or the finger, and its photo, name, place and date take the space of the names.
   Hover shows one. A click or a tap keeps it. The arrow keys go from dot to dot. The same dot again, the X or Escape brings the names back.
   Loaded by uniteus-page.js when the section is near. Photos load only when they're needed, the closest few ahead of time. */
import * as M from './campus-core.js?v=c77cda46';
const {N,DONE,lit,events}=M,still=matchMedia('(prefers-reduced-motion:reduce)'),V='80e3e4',GAP=28; // GAP: room around the map, same as --b in the css
const KEYS={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
export function start(sec){
  const $=s=>sec.querySelector(s),map=$('.um-map'),cv=$('.um-map canvas'),c=cv.getContext('2d',{alpha:false}),right=$('.um-right'),show=$('.um-show'),pic=$('.um-pic'),name=$('.um-name'),where=$('.um-where'),when=$('.um-when'),shut=$('.um-shut'),li=[...sec.querySelectorAll('ol>li')];
  const back=document.createElement('canvas'),bc=back.getContext('2d',{alpha:false}); // the map at rest, drawn once
  const b=M.body();let v,t=still.matches?99:-1,last=0,raf=0,on=-1,fresh=false; // t: seconds since the dots began, -1 before
  let open=false,kept=false,over=false,hush=-1,used=false,wait=0; // open: the photo is up. kept: it was clicked. over: the mouse is on the map. hush: the dot just let go of, quiet until the mouse finds another

  // photos
  const pics=[],near=pic.querySelector('canvas');
  const load=i=>{if(!M.photo(i))return Promise.resolve();if(!pics[i]){const p=new Image(),q=pics[i]={p,here:false};p.alt='';p.src=new URL('photos/'+M.photo(i)+'?v='+V,import.meta.url);pic.append(p);q.ready=p.decode().then(()=>{q.here=true},()=>{pics[i]=null;p.remove();throw 0})}return pics[i].ready};
  const ahead=()=>{if(!used||navigator.connection?.saveData)return;(self.requestIdleCallback||setTimeout)(()=>M.around(b.i,5).forEach(i=>load(i).catch(()=>{})))};
  function closeup(i){const w=pic.clientWidth,h=pic.clientHeight,dpr=Math.min(devicePixelRatio||1,2);if(!w)return;near.width=w*dpr;near.height=h*dpr;const x=near.getContext('2d'),q={...M.close(w,h,i),dpr};M.base(x,q,99);M.bubble(x,q,{...M.body(),x:events[i][3],y:events[i][4],i,a:1,lock:1})}
  function picture(i){
    const none=()=>{closeup(i);pic.setAttribute('data-none','')},q=pics[i];pic.removeAttribute('data-none');
    // a photo that's here comes in over the last one. If it still has to load, the last one leaves first, so a photo never sits over another name
    pic.toggleAttribute('data-wait',!q?.here);pics.forEach((p,k)=>p&&k!==i&&p.p.removeAttribute('data-on'));if(q?.here)q.p.setAttribute('data-on','');
    if(!M.photo(i))none();else load(i).then(()=>{if(b.i===i)pics[i].p.setAttribute('data-on','')},()=>{if(b.i===i)none()}).then(ahead)}

  // which one is held, and whether its photo is up
  function hold(i){if(!(i>=0&&i<N)||i===b.i&&on>=0)return;b.i=i;li.forEach((l,k)=>l.toggleAttribute('data-on',k===i));btn.forEach((q,k)=>q.tabIndex=k===i?0:-1);if(open)fill();go()}
  let filled=-1;function fill(){if(filled===b.i)return;filled=b.i;const [n,w,d]=events[b.i];name.textContent=n;where.textContent=w;when.textContent=d;picture(b.i)}
  function up(keep){clearTimeout(wait);wait=0;used=true;kept=keep;b.hint=-1;open=true;fill();sec.setAttribute('data-open','');sec.toggleAttribute('data-kept',keep);place();go()}
  function down(){clearTimeout(wait);wait=0;open=kept=false;b.hint=-1;sec.removeAttribute('data-open');sec.removeAttribute('data-kept');go()}
  // on a phone the photo sits at the top of the names. If that's off the screen, it moves down to where they're looking; the page itself never moves
  function place(){const r=right.getBoundingClientRect(),room=r.height-show.offsetHeight;show.style.setProperty('--top',(room>0?M.clamp(12+(document.querySelector('.top')?.offsetHeight||0)-r.top,0,room):0)+'px')}
  // a mouse, a finger or a key on the map before the dots are all on: the rest rush on, and any of them can be picked right away
  const all=()=>{if(t<99&&!rush){rush=true;t=Math.max(t,.4);last=0;go()}};let rush=false;
  let mx=0,my=0;const at=e=>{mx=e.clientX;my=e.clientY;const r=cv.getBoundingClientRect();return M.closest((e.clientX-r.left-v.x)/v.z,(e.clientY-r.top-v.y)/v.z,kept?b.hint:b.i)};
  function hover(e){all();const i=at(e);if(i<0||i===hush)return;hush=-1;if(kept){const h=i===b.i?-1:i;if(h!==b.hint){b.hint=h;go()}}else{hold(i);if(!open||wait)up(false)}}
  function click(i){if(i<0)return;map.focus({preventScroll:true});if(kept&&i===b.i){down();hush=i}else{hush=-1;hold(i);up(true)}}

  // mouse and finger. Up and down with a finger still scrolls the page
  let from=null,slid=false;
  cv.addEventListener('pointerdown',e=>{from=[e.clientX];slid=false});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){over=true;hover(e)}else if(from&&(slid||Math.abs(e.clientX-from[0])>6)){slid=true;kept=false;hush=-1;hover(e)}});
  cv.addEventListener('pointerup',e=>{if(slid&&e.pointerType!=='mouse'){all();up(true)}from=null});
  // once a finger has started sideways the page holds still, or Safari takes the slide for a scroll as soon as the thumb drifts. A finger that starts up or down scrolls as always
  let first=null,side=false;
  cv.addEventListener('touchstart',e=>{const f=e.touches[0];first=[f.clientX,f.clientY];side=false},{passive:true});
  cv.addEventListener('touchmove',e=>{const f=e.touches[0],x=Math.abs(f.clientX-first[0]),y=Math.abs(f.clientY-first[1]);if(e.touches.length<2&&x>6&&x>y)side=true;if(side&&e.cancelable)e.preventDefault()},{passive:false});
  cv.addEventListener('pointercancel',()=>{if(slid)up(true);from=null;slid=false});
  cv.addEventListener('click',e=>{if(slid&&e.pointerType!=='mouse'){slid=false;return}all();const r=cv.getBoundingClientRect();click(M.closest((e.clientX-r.left-v.x)/v.z,(e.clientY-r.top-v.y)/v.z))});
  const gone=()=>{over=false;hush=-1;b.hint=-1;go();if(!kept&&open){clearTimeout(wait);wait=setTimeout(down,140)}};
  cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')gone()});
  // the page can scroll away under a mouse that isn't moving, and Safari says nothing about it
  addEventListener('scroll',()=>{if(!over)return;const r=cv.getBoundingClientRect();if(mx<r.left||mx>r.right||my<r.top||my>r.bottom)gone();else hover({clientX:mx,clientY:my})},{passive:true});
  shut.addEventListener('click',()=>{down();map.focus({preventScroll:true})});

  // the keys work while the mouse is on the map or after a click there, and only while the map is on the screen. The rest of the time they scroll the page as usual
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;if(e.key==='Escape'&&open){down();hush=over?b.i:-1;return}
    const k=KEYS[e.key],f=document.activeElement;if(!k||!(f===map||f===shut||over&&!f?.closest('input,textarea,select,.um ol')))return;
    const r=map.getBoundingClientRect(),seen=Math.min(r.bottom,innerHeight)-Math.max(r.top,0);if(seen<r.height*.5)return;
    e.preventDefault();all();const i=M.toward(b.i,...k);if(i<0)return;hold(i);up(true)});
  map.addEventListener('keydown',e=>{if(e.target===map&&(e.key==='Enter'||e.key===' ')){e.preventDefault();all();kept?down():up(true)}});

  // the names: one stop for the Tab key, then the arrow keys go from name to name. Enter or a click opens it
  const btn=li.map((l,i)=>{const q=document.createElement('button');q.type='button';q.tabIndex=i?-1:0;q.append(...l.childNodes);l.append(q);const here=()=>{if(!kept){all();hold(i)}};
    q.addEventListener('focus',()=>{if(open&&q.matches(':focus-visible'))down();here()});q.addEventListener('click',()=>{all();hush=-1;hold(i);up(true);map.focus({preventScroll:true})});l.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&here());
    q.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();btn[(i+d+N)%N].focus()}});return q});

  // drawing
  function size(){const w=cv.offsetWidth,h=cv.offsetHeight;if(!w)return;const dpr=Math.min(devicePixelRatio||1,3);cv.width=back.width=Math.round(w*dpr);cv.height=back.height=Math.round(h*dpr);v={w,h,dpr,...M.frame(w,h,GAP)};fresh=false;if(open){place();if(pic.hasAttribute('data-none'))closeup(b.i)}go()}
  function paint(now){raf=0;const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;let busy=false;
    if(t>=0&&t<99){t+=rush?dt*9:dt;busy=true;if(t>DONE+.6)t=99}
    const n=t<0?0:lit(t);if(n!==on){on=n;li.forEach((l,i)=>l.toggleAttribute('data-lit',i<n))}
    if(t===99){if(!fresh){M.base(bc,v,99);fresh=true}c.setTransform(1,0,0,1,0,0);c.drawImage(back,0,0)}else M.base(c,v,t);
    b.a=t<0?0:M.clamp((t-.15)/.5);const L=kept?1:0;
    if(still.matches){M.rest(b);b.lock=L}else{if(M.spring(b,dt))busy=true;if(b.lock!==L){b.lock=M.clamp(b.lock+(L?dt:-dt)*6);busy=true}}
    M.bubble(c,v,b);c.setTransform(v.dpr,0,0,v.dpr,0,0);if(busy)go();else last=0}
  function go(){if(!raf&&v)raf=requestAnimationFrame(paint)}
  const begin=()=>{t=Math.max(t,0);last=0;go()};

  new ResizeObserver(size).observe(cv);size();hold(0);on=-1;map.tabIndex=0;still.addEventListener('change',()=>{if(still.matches){t=99;begin()}});sec.classList.add('ready');
  // plays once, when the map is in view, or when someone jumps straight to the last names
  if(t>0)begin();else{const o=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();begin()},{threshold:.85,rootMargin:'0px 0px -8% 0px'});o.observe(map);o.observe(li[N-1])}}

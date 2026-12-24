/* The campus section. The 32 names are real text; each goes from grey to white as its dot comes on. Then the map holds on to the college closest to the mouse or the finger, and shows its photo.
   Loaded by uniteus-page.js when the section is near. Photos load only when they're needed, the closest few ahead of time. */
import * as M from './campus-core.js?v=0b9ee9f7';
const {N,DONE,lit,colleges}=M,still=matchMedia('(prefers-reduced-motion:reduce)'),V='2d53b8',GAP=28; // GAP: room around the map, same as --b in the css
export function start(sec){
  const $=s=>sec.querySelector(s),cv=$('canvas'),c=cv.getContext('2d',{alpha:false}),box=$('.um-map'),card=$('.um-card'),label=$('.um-card b'),num=$('.um-num'),word=$('.um-word'),li=[...sec.querySelectorAll('ol>li')];
  const back=document.createElement('canvas'),bc=back.getContext('2d',{alpha:false}); // the dots at rest, drawn once
  let v,edge,t=still.matches?99:-1,last=0,raf=0,on=-1,hand=null,fresh=false,touched=false; // t: seconds since the dots began, -1 before. hand: the mouse or finger, in map units
  const ring={x:colleges[0][2],y:colleges[0][3],vx:0,vy:0,i:0,a:0,from:null};

  // photos
  const pics=[];
  const load=i=>{if(!M.photo(i))return Promise.resolve();if(!pics[i]){const p=new Image();p.alt='';p.src=new URL('photos/'+M.photo(i)+'?v='+V,import.meta.url);card.append(p);pics[i]={p,here:false,ready:p.decode().then(()=>{pics[i].here=true}).catch(()=>{pics[i]=null;p.remove();throw 0})}}return pics[i].ready};
  const ahead=()=>{if(!touched||navigator.connection?.saveData)return;const [x,y]=hand||[ring.x,ring.y];(self.requestIdleCallback||setTimeout)(()=>M.around(x,y,5).forEach(i=>load(i).catch(()=>{})))};
  function show(i){
    label.textContent=colleges[i][0];const q=pics[i];card.toggleAttribute('data-none',!M.photo(i));
    // a photo that's here slides in over the last one. If it still has to load, the last one leaves first, so a photo never sits over another college's name
    card.toggleAttribute('data-wait',!(q&&q.here));pics.forEach((p,k)=>p&&k!==i&&p.p.removeAttribute('data-on'));if(q?.here)q.p.setAttribute('data-on','');
    load(i).then(()=>{if(ring.i===i)pics[i]?.p.setAttribute('data-on','')},()=>{if(ring.i===i)card.setAttribute('data-none','')}).then(()=>{measure();go();ahead()})}

  // which college is held
  function choose(i){if(i===ring.i&&on>=0)return;ring.i=i;li.forEach((l,k)=>l.toggleAttribute('data-on',k===i));btn.forEach((b,k)=>b.tabIndex=k===i?0:-1);show(i);measure();go()}
  function follow(e){const r=cv.getBoundingClientRect();hand=[(e.clientX-r.left-v.x)/v.z,(e.clientY-r.top-v.y)/v.z];if(!touched){touched=true;ahead()}choose(M.closest(...hand,ring.i,t));go()}
  const let_go=()=>{hand=null;go()};
  let down=null;
  cv.addEventListener('pointerdown',e=>down=[e.clientX]);
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||down&&Math.abs(e.clientX-down[0])>6)follow(e)});
  cv.addEventListener('click',e=>{follow(e);if(e.pointerType!=='mouse')let_go()});
  for(const n of ['pointerleave','pointerup','pointercancel'])cv.addEventListener(n,e=>{down=null;if(n==='pointerleave'||e.pointerType!=='mouse')let_go()});
  // the names do it too. One stop for the Tab key, then the arrow keys go from name to name
  const btn=li.map((l,i)=>{const b=document.createElement('button');b.type='button';b.tabIndex=i?-1:0;b.append(...l.childNodes);l.append(b);const pick=()=>{touched=true;hand=null;if(M.WHEN[i]<=t)choose(i)};
    b.addEventListener('focus',pick);b.addEventListener('click',pick);l.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&pick());
    b.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();btn[(i+d+N)%N].focus()}});return b});

  // drawing
  function measure(){const r=cv.getBoundingClientRect(),q=(card.hasAttribute('data-none')?label:card).getBoundingClientRect();edge=[q.left-r.left,q.top-r.top,q.right-r.left,q.bottom-r.top]}
  function size(){const w=cv.offsetWidth,h=cv.offsetHeight;if(!w)return;const dpr=Math.min(devicePixelRatio||1,3);cv.width=back.width=Math.round(w*dpr);cv.height=back.height=Math.round(h*dpr);v={w,h,dpr,...M.frame(w,h,GAP)};fresh=false;measure();go()}
  function paint(now){raf=0;const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;let busy=false;
    if(t>=0&&t<99){t+=dt;busy=true;if(t>DONE+.6)t=99}
    const n=t<0?0:lit(t);if(n!==on){on=n;const s=Math.max(1,n);num.textContent=s;word.textContent=s>1?'colleges':'college';li.forEach((l,i)=>l.toggleAttribute('data-lit',i<n))}
    if(t===99){if(!fresh){M.base(bc,v,99);fresh=true}c.setTransform(1,0,0,1,0,0);c.drawImage(back,0,0)}else M.base(c,v,t);
    const [,,cx,cy]=colleges[ring.i],lean=hand?.14:0,x=cx+lean*((hand?.[0]??0)-cx),y=cy+lean*((hand?.[1]??0)-cy);
    if(still.matches){ring.x=cx;ring.y=cy}else if(M.spring(ring,x,y,dt))busy=true;
    ring.a=t<0?0:M.clamp((t-.15)/.5);const px=v.x+ring.x*v.z,py=v.y+ring.y*v.z;ring.from=[M.clamp(px,edge[0],edge[2]),M.clamp(py,edge[1],edge[3])];
    M.pick(c,v,ring);if(busy)go();else last=0}
  function go(){if(!raf&&v)raf=requestAnimationFrame(paint)}
  const begin=()=>{t=Math.max(t,0);last=0;sec.setAttribute('data-go','');go()};

  new ResizeObserver(size).observe(cv);size();choose(0);still.addEventListener('change',()=>{if(still.matches){t=99;begin()}});sec.classList.add('ready');document.fonts?.ready.then(()=>{measure();go()});
  // plays once, when the map is in view with the first names under it or beside it, or when someone jumps straight to the last names
  if(t>0)begin();else{const o=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();begin()},{threshold:.85,rootMargin:'0px 0px -8% 0px'});o.observe(box);o.observe(li[N-1])}}

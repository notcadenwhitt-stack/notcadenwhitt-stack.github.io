(()=>{const R=document.documentElement,$=(s,r=document)=>r.querySelector(s),RM=matchMedia('(prefers-reduced-motion:reduce)');
/* 1. The note writes itself on the mirror, in the hand and ink of the opening on home. note-*-time.webp holds the moment the pen reaches each point; the finished picture underneath is the same ink, so nothing jumps at the end. */
(()=>{const box=$('.j-glass');if(!box)return;const show=()=>R.classList.remove('inkwait');if(RM.matches)return show();
const WRITE=4200,LEAD=350,still=$('.j-note'),pic=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=s});
const read=i=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);return x.getImageData(0,0,c.width,c.height)};
still.decode().then(()=>{const src=still.currentSrc||still.src;return Promise.all([pic(src),pic($('link[href*="'+src.match(/note-\w+/)[0]+'-time"]').href)])}).then(([N,T])=>{if(!R.classList.contains('inkwait'))return;
  const ink=read(N),t=read(T).data,d=ink.data,W=ink.width,H=ink.height,A=new Uint8Array(W*H),at=Array.from({length:256},()=>[]);
  for(let i=0,p=0;i<A.length;i++,p+=4)if(d[p+3]){A[i]=d[p+3];d[p+3]=0;at[t[p]].push(i)}
  const cv=document.createElement('canvas');cv.className='j-note j-pen';cv.width=W;cv.height=H;cv.setAttribute('aria-hidden','true');const x=cv.getContext('2d');box.append(cv);clearTimeout(window.inkT);
  let k=0,t0=0;const f=n=>{t0=t0||n;const to=Math.floor((n-t0-LEAD)/WRITE*254);if(to>=k){for(;k<=to&&k<256;k++)for(const i of at[k])d[i*4+3]=A[i];x.putImageData(ink,0,0)}
    if(k<255)return requestAnimationFrame(f);show();requestAnimationFrame(()=>requestAnimationFrame(()=>cv.remove()))};requestAnimationFrame(f)}).catch(show)})();
/* 2. Chad's voice. One audio file per episode, played from the show's own address, from the start of the clip to its end. The ruler shows the real place in the episode. */
const fmt=t=>{t=Math.max(0,t);return(t/60|0)+':'+String(t%60|0).padStart(2,'0')};
const phone=matchMedia('(max-width:59.99rem)');
const all=[...document.querySelectorAll('.say')].map(S=>{const a=+S.dataset.s,b=+S.dataset.e,len=b-a,go=$('.say-go',S),cv=$('.say-tape',S),cx=cv.getContext('2d'),ck=$('.say-clock',S),st=$('.sr',S);let au=null,pos=a,want=false,raf=0,W=0,H=0,dead=false,wait=false;
  const paint=()=>{const y=H-1,p=Math.min(1,(pos-a)/len),pad=1,w=W-2*pad,every=20*Math.max(1,Math.ceil(520/(w/len*10)/10));cx.clearRect(0,0,W,H);
    for(let s=0;s<=len*2;s++){const x=Math.round(pad+s/2/len*w)+.5,sec=a+s/2,big=s%10===0,h=big?H*.52:s%2===0?H*.34:H*.2;if(w/len/2<3.2&&s%2)continue;cx.strokeStyle=s/2<=pos-a&&pos>a?'#C43D28':big?'#4F6265':'#9FB0B0';cx.lineWidth=big?1.5:1;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y-h);cx.stroke();
      if(s%every===0&&x<W-44&&!wait){cx.fillStyle='#4F6265';cx.font='500 13px "Geist Mono",monospace';cx.textBaseline='top';cx.fillText(fmt(sec),x+(s?-1:0),0)}}
    if(wait){cx.fillStyle='#12211F';cx.font='500 13px "Geist Mono",monospace';cx.textBaseline='top';cx.fillText('Loading',1,0)}
    cx.fillStyle='#C43D28';cx.fillRect(Math.round(p*(W-3)),H*.3,3,H*.7);ck.textContent=pos>a?fmt(pos-a):fmt(len);S.classList.toggle('on',!dead&&(want||pos>a))};
  const size=()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);paint()};
  const load=o=>{if(o===wait)return;wait=o;st.textContent=o?'Loading':'';paint()};
  const live=o=>{S.classList.toggle('live',o);go.setAttribute('aria-label',go.getAttribute('aria-label').replace(/^(Play|Pause)/,o?'Pause':'Play'))};
  const stop=()=>{want=false;load(false);live(false);cancelAnimationFrame(raf);if(au)au.pause()};
  const tick=()=>{if(!want)return;const t=au.currentTime;if(t>=a-1&&!au.seeking)pos=Math.max(a,t);if(pos>b-.35)au.volume=Math.max(0,(b-pos)/.35);if(pos>=b||au.ended){stop();pos=a;au.currentTime=a;au.volume=1;paint();return}paint();raf=requestAnimationFrame(tick)};
  const fail=()=>{if(dead)return;dead=true;stop();S.classList.remove('on');S.classList.add('lost');const t=$('.say-t b',S);t.textContent='It won’t play here. Open the episode:';st.textContent=t.textContent};
  const play=()=>{document.dispatchEvent(new CustomEvent('oneplays',{detail:S}));want=true;live(true);load(true);
    if(!au){au=new Audio();au.preload='auto';au.src=S.dataset.a+'#t='+pos; // the #t keeps an iPhone from starting at the top of the episode
    au.onerror=fail;au.onwaiting=()=>load(want);au.onplaying=()=>load(false);au.onpause=()=>{if(want&&!au.ended&&au.currentTime<b)stop()};au.onloadedmetadata=()=>{if(Math.abs(au.currentTime-pos)>1)au.currentTime=pos}}else if(Math.abs(au.currentTime-pos)>1)au.currentTime=pos;
    au.volume=1;const p=au.play();p&&p.catch(e=>{if(e.name!=='AbortError')fail()});raf=requestAnimationFrame(tick)};
  go.setAttribute('role','button');go.onclick=e=>{if(dead)return;e.preventDefault();want?stop():play()};const to=t=>{pos=Math.min(b-.6,Math.max(a,t));if(au)au.currentTime=pos;paint()};go.onkeydown=e=>{const k=e.key;if(k===' '){e.preventDefault();go.click()}else if(!dead&&(k==='ArrowLeft'||k==='ArrowRight')){e.preventDefault();to(pos+(k==='ArrowLeft'?-5:5))}};
  cv.onclick=e=>{const r=cv.getBoundingClientRect();pos=a+Math.min(.97,Math.max(0,(e.clientX-r.left)/r.width))*len;if(au)au.currentTime=pos;want||play();paint()};
  S.addEventListener('click',e=>{if(phone.matches&&e.target.closest('.say-t,.say-clock')&&!e.target.closest('a'))go.click()}); // on a phone the whole row is the button
  document.addEventListener('oneplays',e=>{if(e.detail!==S&&want)stop()});new ResizeObserver(size).observe(cv);size();S.clip={get au(){return au}};return size});
document.fonts&&document.fonts.ready.then(()=>all.forEach(f=>f()));
/* The high schools: the number counts up once as it comes into view, then the results or the ticks light up with it */
if(!RM.matches)document.querySelectorAll('.j-num').forEach(x=>{const box=x.parentNode,out=x.lastElementChild,b=+out.textContent,a=+x.dataset.from,tick=[...box.querySelectorAll('.j-ticks i')];const mark=()=>(x.offsetHeight?x:box).getBoundingClientRect();if(mark().top<innerHeight*.8)return;
  out.textContent=a;box.classList.add('wait');tick.forEach(i=>i.classList.add('off'));
  const io=new IntersectionObserver(E=>{const at=mark();if(!E[E.length-1].isIntersecting||at.top>innerHeight*.72)return;io.disconnect();const D=at.bottom<72||!x.offsetHeight?1:1200,t0=performance.now(),f=n=>{const v=Math.round(a+(b-a)*Math.min(1,(n-t0)/D));out.textContent=v;tick.forEach((i,k)=>i.classList.toggle('off',k>=v));if(v<b)return requestAnimationFrame(f);
    const R=[...box.querySelectorAll('.j-row')];R.forEach(r=>r.style.opacity=.12);box.classList.remove('wait');R.forEach((r,k)=>setTimeout(()=>r.style.opacity='',150+k*260))};requestAnimationFrame(f)},{threshold:Array.from({length:21},(_,i)=>i/20)});io.observe(box)});
/* 3. One hold: the photo starts close on Chad and the scissors and pulls back until the whole net is in, while the date changes. His face stays in view. Plain scrolling, nothing captured. */
(()=>{const s=$('.j-net');if(!s)return;const g=$('.j-stage',s),sc=$('.j-scene',s),c=$('.j-cut',s),ok=matchMedia('(min-width:60rem) and (min-height:32rem) and (prefers-reduced-motion:no-preference)');
const go=()=>{if(!R.classList.contains('hold'))return c.style.transform='';const p=Math.min(1,Math.max(0,((parseFloat(getComputedStyle(g).top)||0)-s.getBoundingClientRect().top)/(s.offsetHeight-g.offsetHeight)));c.style.transform=`scale(${1.3-.3*p})`;g.classList.toggle('left',p>.5)};
const set=()=>{R.classList.toggle('hold',ok.matches);go()};let t=0;addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})},{passive:true});addEventListener('resize',set);ok.addEventListener('change',set);addEventListener('load',go);new ResizeObserver(go).observe(c);set()})();
})();

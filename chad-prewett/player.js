/* The podcast player. The time tape is drawn from the real place in the episode. It is a ruler, not a waveform: nothing here pretends to be the sound. */
document.querySelectorAll('.listen').forEach(S=>{
const q=s=>S.querySelector(s),E=JSON.parse(q('.dk-data').textContent),deck=q('.deck'),tape=q('.dk-tape'),cv=tape.firstElementChild,cx=cv.getContext('2d'),say=q('.dk-say'),map=q('.dk-map'),rate=q('.dk-rate'),rows=[...S.querySelectorAll('.tr')],wrap=q('.dk-wrap'),bar=()=>document.querySelector('.top').offsetHeight,base=q('.dk-art img').src.replace(/[^/]+$/,''),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=t=>{t=Math.max(0,t);const h=t/3600|0,m=(t%3600)/60|0,s=String(t%60|0).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s};
let n=-1,e=E[0],pos=e.start,want=false,live=false,speed=1,eng=null,raf=0,shown=pos;
const css=k=>getComputedStyle(S).getPropertyValue(k).trim(),INK={hi:'#fff',mid:css('--mist'),low:'#48666B',red:css('--barn'),lamp:css('--lamp')};
// Two ways to play: the show's own audio file, or Spotify's player with Spotify's own controls
function fileEngine(){const a=new Audio();a.preload='metadata';a.src=e.audio;a.playbackRate=speed;const me=e;let first=true;
  a.onplaying=()=>state(true);a.onpause=()=>{if(me===e)state(false)};a.onwaiting=()=>note('Loading');a.onended=()=>state(false);a.onerror=()=>fail();
  return{play(){if(first){a.currentTime=pos;first=false}const p=a.play();p&&p.catch(x=>{if(x.name!=='AbortError')fail()})},pause(){a.pause()},seek(t){first=false;a.currentTime=t},rate(r){a.playbackRate=r},now:()=>first?pos:a.currentTime,kill(){a.onpause=a.onerror=null;a.pause();a.removeAttribute('src');a.load()}}}
let api;const spotApi=()=>api||(api=new Promise((ok,no)=>{window.onSpotifyIframeApiReady=ok;const s=document.createElement('script');s.src='https://open.spotify.com/embed/iframe-api/v1';s.onerror=()=>{api=null;no()};document.head.append(s)}));
function spotEngine(){const box=q('.dk-spot');box.hidden=false;const slot=document.createElement('div');box.replaceChildren(slot);let c,dead=false,at=pos,stamp=0,run=false,begun=false,todo=null;
  spotApi().then(A=>{if(!dead)A.createController(slot,{uri:'spotify:episode:'+e.spotify,width:'100%',height:80},k=>{c=k;c.addListener('ready',()=>{if(todo){const f=todo;todo=null;f()}});
    c.addListener('playback_update',v=>{if(dead)return;const d=v.data;if(!d.duration)return;if(begun||!d.isPaused){at=d.position/1e3;stamp=performance.now()}run=!d.isPaused&&!d.isBuffering;if(run)begun=true;d.isBuffering?note('Loading'):state(run)})})}).catch(()=>!dead&&fail());
  const go=f=>c?f():(todo=f,note('Loading'));
  return{play(){go(()=>{begun?c.resume():(c.play(),at>2&&setTimeout(()=>c.seek(Math.round(at)),900))})},pause(){c&&c.pause();state(false)},seek(t){at=t;stamp=performance.now();if(begun)c.seek(Math.round(t))},rate(){},now:()=>run?at+(performance.now()-stamp)/1e3:at,kill(){dead=true;try{c&&c.destroy()}catch(_){}box.replaceChildren();box.hidden=true}}}
function note(t){say.textContent=t}
function fail(){const x=eng;eng=null;x&&x.kill();want=false;state(false);note('It won’t play here.');deck.classList.add('lost')}
function state(p){live=p;deck.classList.toggle('live',p);q('.dk-play').setAttribute('aria-label',p?'Pause':'Play');note('');if(p)tick();
  if(p&&'mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:e.title,artist:'Chad Prewett on '+e.show,artwork:[{src:base+e.art}]});const M=navigator.mediaSession;M.setActionHandler('play',play);M.setActionHandler('pause',pause);M.setActionHandler('seekbackward',()=>jump(pos-15));M.setActionHandler('seekforward',()=>jump(pos+30))}}
function play(){document.dispatchEvent(new CustomEvent('oneplays',{detail:S}));want=true;deck.classList.remove('lost');if(!eng)eng=e.audio?fileEngine():spotEngine();note('Loading');eng.play()}
function pause(){want=false;eng&&eng.pause()}
function jump(t){pos=Math.min(e.len-1,Math.max(0,t));eng&&eng.seek(pos);glide()}
// Pick an episode: it grows into the player and the others shrink into a line under it. Pick another and they trade places. Close puts the list back.
// Every cover, title and length slides from where it was to where it is going, so you can follow each one.
let still=0;const hush=()=>{const f=v=>{document.documentElement.style.overflowAnchor=document.body.style.overflowAnchor=v};clearTimeout(still);f('none');still=setTimeout(f,900,'')}; // the page must not shift itself while the parts move
const list=q('.tracks'),box=list.parentNode,parts=()=>{const P={},put=(k,x)=>{if(x&&x.offsetWidth)P[k]=x};
  rows.forEach((r,i)=>{if(i===n)return;put('a'+i,r.querySelector('.tr-a'));put('t'+i,r.querySelector('.tr-t'));put('n'+i,r.querySelector('.tr-n'));put('p'+i,r.querySelector('.tr-p'));put('s'+i,r.querySelector('.tr-s'));put('d'+i,r.querySelector('.tr-d'))});
  if(n>=0){put('a'+n,q('.dk-art'));put('t'+n,q('.dk-t h3'))}return P};
const where=()=>{const M={},P=parts();for(const k in P){const r=P[k].getBoundingClientRect();M[k]={x:r.left,y:r.top+scrollY,w:r.width/(k[0]==='a'?1:P[k].offsetWidth||1)*(k[0]==='a'?1:parseFloat(getComputedStyle(P[k]).fontSize))}}return M};
let moves=[];
function move(change,from){hush();const old=where(),h=box.offsetHeight,bg=from!=null&&n<0?rows[from].getBoundingClientRect():null,by=scrollY;moves.forEach(a=>a.cancel());moves=[];change();
  if(!RM){const now=where(),P=parts(),T={duration:520,easing:'cubic-bezier(.25,.8,.25,1)'},go=(x,f,o)=>{const a=x.animate(f,{...T,...o});moves.push(a)};
    for(const k in P){const a=old[k],b=now[k];if(a&&(k[0]==='a'||k[0]==='t'||k[0]==='n'))go(P[k],[{transform:`translate(${a.x-b.x}px,${a.y-b.y}px) scale(${a.w/b.w})`},{transform:'none'}]);else go(P[k],[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{easing:'linear'})}
    go(box,[{height:h+'px'},{height:box.offsetHeight+'px'}]);
    if(n>=0){const d=deck.getBoundingClientRect();if(bg)go(q('.dk-bg'),[{inset:`${bg.top+by-d.top-scrollY}px 0 ${d.bottom+scrollY-bg.bottom-by}px 0`},{inset:'0px'}]);
      for(const s of deck.querySelectorAll(bg?'.dk-show,.dk-clock,.dk-tape,.dk-x,'+(PH.matches?'.dk-map,.dk-b,.dk-play':'.dk-bar'):'.dk-show,.dk-clock'))go(s,[{opacity:0},{opacity:0,offset:.3},{opacity:1}],{easing:'linear'})}}
  const lo=bar()+16,b=box.getBoundingClientRect(),w=n>=0?wrap.getBoundingClientRect():b,end=n>=0?list.getBoundingClientRect().bottom:b.bottom,room=innerHeight-16;
  let d=0;if(n>=0){const top=w.top,bot=top+wrap.offsetHeight+list.offsetHeight+16;const hh=q('.big-h'),hd=hh?hh.getBoundingClientRect().top:1e6;d=bot-top>room-lo||top<lo?top-lo:bot>room?Math.min(bot-room,top-lo):0;if(d>0&&hd-d<bar()+8)d=top-lo}else if(b.top<lo-200)d=b.top-lo;
  if(Math.abs(d)>1)scrollBy({top:d,behavior:RM?'instant':'smooth'})}
function open(i){if(i===n){live||play();return}
  stop();move(()=>{n=i;e=E[i];pos=shown=e.start;
  const im=q('.dk-art img'),nu=rows[i].querySelector('img').cloneNode();nu.loading='eager';nu.decoding='sync';im.replaceWith(nu); // the row's own picture, already loaded, so the wrong cover never shows
  q('.dk-show').firstChild.data=e.show+' ';q('.dk-show span').textContent=e.when;q('.dk-t h3').textContent=e.title;q('.dk-clock span').textContent='of '+fmt(e.len);
  const o=q('.dk-out');o.href=e.link;o.textContent='Open in '+e.site;deck.classList.toggle('spot',!e.audio);[tape,map].forEach(x=>x.setAttribute('aria-valuemax',e.len|0));rate.hidden=!e.audio;
  rows.forEach((r,k)=>r.parentNode.classList.toggle('open',k===i));list.classList.add('on');wrap.hidden=false;q('.dk-spot').hidden=!!e.audio;marks();size()},i);
  (PH.matches&&!e.audio?q('.dk-x'):q('.dk-play')).focus({preventScroll:true});play()}
function stop(){cancelAnimationFrame(raf);want=false;live=false;if(eng)eng.kill();eng=null;note('');deck.classList.remove('live','lost');q('.dk-play').setAttribute('aria-label','Play');}
function close(){if(n<0)return;const row=rows[n];stop();move(()=>{n=-1;wrap.hidden=true;list.classList.remove('on');rows.forEach(r=>r.parentNode.classList.remove('open'))});row.focus({preventScroll:true})}
// The whole episode in one bar, with a button at each chapter
function marks(){map.querySelectorAll('button').forEach(b=>b.remove());e.ch.forEach(([t,l])=>{const b=document.createElement('button');b.type='button';b.style.left=t/e.len*100+'%';b.setAttribute('aria-label',l+', '+fmt(t));b.dataset.l=fmt(t)+'  '+l;if(t/e.len>.55)b.className='r';b.onclick=v=>{v.stopPropagation();jump(t);if(!live)play()};map.append(b)})}
let hold=null;const at=v=>{const r=map.getBoundingClientRect();return Math.min(e.len-1,Math.max(0,(v.clientX-r.left)/r.width*e.len))};
map.addEventListener('pointerdown',v=>{if(v.target.closest('button'))return;hold={x:v.clientX,go:false};map.setPointerCapture(v.pointerId)});
map.addEventListener('pointermove',v=>{if(!hold||!hold.go&&Math.abs(v.clientX-hold.x)<4)return;hold.go=true;cancelAnimationFrame(raf);shown=pos=at(v);paint()});
map.addEventListener('pointerup',v=>{if(!hold)return;hold=null;jump(at(v))});map.addEventListener('pointercancel',()=>{if(hold&&hold.go)jump(pos);hold=null});
// On a phone there is no tape, so the slim bar is the slider
const PH=matchMedia('(max-width:59.99rem)'),seat=()=>{const A={role:'slider',tabindex:'0','aria-label':tape.getAttribute('aria-label'),'aria-valuemin':'0'};for(const k in A)PH.matches?map.setAttribute(k,A[k]):map.removeAttribute(k)};PH.addEventListener('change',seat);seat();
// The tape: one line a second, taller at 5, 15 and 60. The red line is now.
let W=0,H=0;const PX=()=>W<700?7:10;
function size(){const d=Math.min(2,devicePixelRatio||1);W=tape.clientWidth;H=tape.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);paint()}
function paint(){const px=PX(),mid=Math.round(W*(W<700?.28:.3)),t=shown,y=H-1;cx.clearRect(0,0,W,H);cx.textBaseline='top';
  const from=Math.max(0,Math.ceil(t-mid/px)),to=Math.min(e.len|0,t+(W-mid)/px+1),talk=e.start;
  for(let s=from;s<=to;s++){const x=Math.round(mid+(s-t)*px)+.5,h=s%60===0?H*.56:s%15===0?H*.36:s%5===0?H*.23:H*.12;cx.strokeStyle=s<=t?INK.hi:s<talk?INK.low:s%5===0?INK.mid:'#6F8D91';cx.lineWidth=s%60===0?1.5:1;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y-h);cx.stroke();
    if(s%60===0||s%30===0&&W>=700){cx.fillStyle=s<=t?INK.hi:'#8FA9AC';cx.font='500 13px "Geist Mono",monospace';cx.fillText(fmt(s),x+7,s%60===0?y-H*.56:y-H*.36-16)}}
  e.ch.forEach(([s,l],i)=>{const x=mid+(s-t)*px,nx=e.ch[i+1]?mid+(e.ch[i+1][0]-t)*px:1e9;if(x>W||nx<0)return;const lx=Math.max(16,x);cx.fillStyle=INK.lamp;if(x>=0)cx.fillRect(Math.round(x),0,2,H);cx.font='600 15px "Libre Franklin",sans-serif';const w=cx.measureText(l).width;if(nx-lx>w+24)cx.fillText(l,lx+(x>=0?10:0),10)});
  cx.fillStyle=INK.red;cx.fillRect(mid-1,0,3,H);
  q('.dk-clock b').innerHTML=fmt(t).replaceAll(':','<u>:</u>');q('.dk-now').style.left=t/e.len*100+'%';q('.dk-fill').style.transform='scaleX('+t/e.len+')';[tape,map].forEach(x=>{x.setAttribute('aria-valuenow',t|0);x.setAttribute('aria-valuetext',fmt(t))})}
function tick(){cancelAnimationFrame(raf);const f=()=>{if(eng)pos=Math.min(e.len,eng.now());shown+=Math.abs(pos-shown)<.6||RM?pos-shown:(pos-shown)*.16;paint();if(live||Math.abs(pos-shown)>.02)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function glide(){tick()}
let drag=null;tape.addEventListener('pointerdown',v=>{drag={x:v.clientX,t:shown};tape.setPointerCapture(v.pointerId);tape.classList.add('drag')});
tape.addEventListener('pointermove',v=>{if(!drag)return;cancelAnimationFrame(raf);shown=pos=Math.min(e.len-1,Math.max(0,drag.t-(v.clientX-drag.x)/PX()));paint()});
const drop=v=>{if(!drag)return;const moved=Math.abs(v.clientX-drag.x)>4,r=tape.getBoundingClientRect(),mid=W*(W<700?.28:.3);const t=moved?pos:drag.t+(v.clientX-r.left-mid)/PX();drag=null;tape.classList.remove('drag');v.type==='pointerup'?jump(t):jump(pos)};tape.addEventListener('pointerup',drop);tape.addEventListener('pointercancel',drop);
[tape,map].forEach(x=>x.addEventListener('keydown',v=>{if(v.target!==x)return;const k={ArrowLeft:-5,ArrowRight:5,ArrowDown:-5,ArrowUp:5,PageDown:-60,PageUp:60}[v.key];if(k){v.preventDefault();jump(pos+k)}else if(v.key==='Home'||v.key==='End'){v.preventDefault();jump(v.key==='End'?e.len:0)}}));
q('.dk-play').onclick=()=>live||want&&!deck.classList.contains('lost')?pause():play();
S.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>jump(pos+ +b.dataset.skip));
rate.onclick=()=>{speed=speed===1?1.25:speed===1.25?1.5:speed===1.5?2:1;rate.textContent=speed+'x';rate.setAttribute('aria-label',speed+'x speed');eng&&eng.rate(speed)};
rows.forEach((r,i)=>{r.setAttribute('role','button');r.insertAdjacentHTML('afterbegin','<span class="sr">Play </span>');r.onclick=v=>{v.preventDefault();open(i)};r.onkeydown=v=>{if(v.key===' '){v.preventDefault();r.click()}}});
q('.dk-x').onclick=close;deck.addEventListener('keydown',v=>{if(v.key==='Escape')close()});
// only one thing plays at a time, across every player and video on the page
document.addEventListener('oneplays',v=>{if(v.detail!==S&&(live||want))pause()});
new ResizeObserver(()=>{if(n>=0)size()}).observe(tape)});

/* The big screen on Watch and listen. YouTube and Pando load only after you press play. Without this file every video is a plain link. */
(()=>{const S=document.querySelector('.cine');if(!S)return;
const q=s=>S.querySelector(s),V=JSON.parse(q('.cv-data').textContent),go=q('.cv-go'),frame=q('.cv-frame'),say=q('.cv-say'),mom=q('.cv-m'),li=[...S.querySelectorAll('.cv-row li')],cards=li.map(l=>l.firstElementChild),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=t=>{t=Math.max(0,t|0);const h=t/3600|0,m=(t%3600)/60|0,s=String(t%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+s:m+':'+s};
let n=0,eng=null,run=0,tm=0,moves=[];
let api;const yt=()=>api||(api=new Promise((ok,no)=>{if(window.YT&&YT.Player)return ok(YT);const was=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{was&&was();ok(YT)};const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{api=null;s.remove();no()};document.head.append(s)}));
const clock=()=>{if(!eng||!eng.now)return;const t=eng.now(),d=eng.len();q('.cv-clock b').textContent=fmt(t);q('.cv-clock span').textContent=d?'of '+fmt(d):'';let k=-1;V[n].m.forEach(([s],i)=>{if(t>=s-1)k=i});[...mom.children].forEach((l,i)=>{const b=l.firstElementChild;b.classList.toggle('now',i===k);i===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')})};
const one=()=>document.dispatchEvent(new CustomEvent('oneplays',{detail:S}));
// Not playing: the clock shows how long the video is
const rest=()=>{q('.cv-clock b').textContent=V[n].len?fmt(V[n].len):'';q('.cv-clock span').textContent=''};
function stop(){run++;clearInterval(tm);if(eng)eng.kill();eng=null;frame.replaceChildren();frame.hidden=true;go.hidden=false;S.classList.remove('cv-live','cv-busy','cv-ready','cv-lost');say.textContent='';rest();mom.querySelectorAll('.now').forEach(b=>{b.classList.remove('now');b.removeAttribute('aria-current')})}
function lost(){stop();S.classList.add('cv-lost');const a=document.createElement('a');a.className='link';a.href=V[n].url;a.textContent='Watch it on '+V[n].site;say.append('It won’t play here. ',a)}
function play(t){const v=V[n];one();
  if(eng&&eng.seek){eng.seek(t);return}
  stop();const id=run,ok=()=>id===run;S.classList.add('cv-busy');
  const show=()=>{frame.hidden=false;go.hidden=true;S.classList.add('cv-ready');S.classList.remove('cv-busy');say.textContent=''};
  if(v.k==='pando'){const f=document.createElement('iframe');f.src='https://dashboard.pandoapp.tv/embed/'+v.id;f.title=v.title;f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;f.setAttribute('scrolling','no');f.onload=()=>ok()&&show();frame.hidden=false;frame.append(f);eng={kill(){}};return}
  const late=setTimeout(()=>ok()&&lost(),25000);
  yt().then(Y=>{if(!ok())return;const d=document.createElement('div');frame.hidden=false;frame.append(d);let ready=false,want=t;
    const p=new Y.Player(d,{host:'https://www.youtube-nocookie.com',videoId:v.id,width:'100%',height:'100%',playerVars:{autoplay:1,start:Math.floor(t),playsinline:1,rel:0,origin:location.origin},events:{
      onReady(){if(!ok())return;ready=true;clearTimeout(late);show();const f=p.getIframe();f.title=v.title;if(want!==t)p.seekTo(want,true);p.playVideo();tm=setInterval(clock,250);clock();S.classList.add('cv-live')},
      onStateChange(e){if(ok()&&e.data===1){one();S.classList.add('cv-live')}},
      onError(){if(ok()){clearTimeout(late);lost()}}}});
    eng={seek(x){want=x;if(ready){p.seekTo(x,true);p.playVideo();clock()}},pause(){ready&&p.pauseVideo()},now:()=>ready&&p.getCurrentTime?p.getCurrentTime():want,len:()=>ready&&p.getDuration?p.getDuration():0,kill(){clearTimeout(late);try{p.destroy()}catch(_){}}};
  }).catch(()=>{clearTimeout(late);ok()&&lost()})}
const first=()=>V[n].m.length?V[n].m[0][0]:0;
// Pick another one: it grows into the big screen, the one that was there shrinks into the line, and the rest slide over
const parts=()=>{const P={['i'+n]:q('.cv-pic'),['t'+n]:q('.cv-side h2')};cards.forEach((c,i)=>{if(i!==n){P['i'+i]=c.querySelector('.cr-i');P['t'+i]=c.querySelector('.cr-t')}});return P};
const where=()=>{const M={},P=parts();for(const k in P){const r=P[k].getBoundingClientRect();M[k]={x:r.left,y:r.top+scrollY,w:k[0]==='i'?r.width:parseFloat(getComputedStyle(P[k]).fontSize)}}return M};
function pick(i){if(i===n)return;stop();const old=where();moves.forEach(a=>a.cancel());moves=[];
  const v=V[i],was=n;n=i;const nu=cards[i].querySelector('img').cloneNode();nu.decoding='sync';q('.cv-pic').replaceChildren(nu);
  q('.cv-show').firstChild.data=v.show+' ';q('.cv-show span').textContent=v.when;{const h=q('.cv-side h2');h.textContent=v.title;h.className=v.title.length>40?'long':''}q('.cv-line p').textContent=v.line;
  mom.replaceChildren(...v.m.map(([t,l])=>{const x=document.createElement('li'),b=document.createElement(v.k==='pando'?'p':'button'),c=document.createElement('b'),s=document.createElement('span');if(v.k!=='pando'){b.type='button';b.dataset.t=t}c.textContent=fmt(t);s.textContent=l;b.append(c,s);x.append(b);return x}));
  rest();go.href=v.url;go.setAttribute('aria-label','Play '+v.title);li.forEach((l,k)=>l.classList.toggle('cur',k===i));
  if(!RM){const now=where(),P=parts();for(const k in P){const a=old[k],b=now[k];if(!a)continue;const up=k.slice(1)==i;P[k].style.zIndex=up?3:k.slice(1)==was?2:1;const m=P[k].animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px) scale(${a.w/b.w})`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.25,.8,.25,1)'});m.onfinish=()=>P[k].style.zIndex='';moves.push(m)}
    ['.cv-show','.cv-line','.cv-m'].forEach(s=>moves.push(q(s).animate([{opacity:0},{opacity:0,offset:.3},{opacity:1}],520)))}
  const top=q('.cv-screen').getBoundingClientRect(),bar=document.querySelector('.top').offsetHeight;if(top.top<bar||top.bottom>innerHeight)scrollBy({top:top.top-bar-(innerWidth<960?0:16),behavior:RM?'instant':'smooth'});
  go.focus({preventScroll:true});play(first())}
go.setAttribute('role','button');
const key=(e,f)=>{if(e.key===' '){e.preventDefault();f()}};
go.onclick=e=>{e.preventDefault();play(first())};go.onkeydown=e=>key(e,()=>go.click());
cards.forEach((c,i)=>{c.setAttribute('role','button');c.setAttribute('aria-label','Play '+V[i].title+', '+V[i].show);c.onclick=e=>{e.preventDefault();pick(i)};c.onkeydown=e=>key(e,()=>c.click())});
mom.addEventListener('click',e=>{const b=e.target.closest('button');if(b)play(+b.dataset.t)});
S.addEventListener('pointerover',()=>yt().catch(()=>{}),{once:true});
document.addEventListener('oneplays',e=>{if(e.detail===S||!eng)return;eng.pause?eng.pause():stop()});
})();

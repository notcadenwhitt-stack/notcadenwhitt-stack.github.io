/* The home hero. The words, Chad and the crowd are three real layers.
   Order of play: the loading video, if there is one, then this frame. If no video plays, a short arrival runs instead.
   A loading video calls   heroLand()   (or fires the event "hero:land") on its last frame. Set class "has-intro" on <html> first. */
(()=>{
const D=document,R=D.documentElement,hero=D.querySelector('.hero2');if(!hero)return;
const stage=hero.querySelector('.h2-stage'),cv=hero.querySelector('canvas'),crowd=hero.querySelector('.h2-crowd img'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let live=false,t0=0,arrive=1,arriveAt=0,L=5;
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);

// ---- the crowd is lit by crowd.js
const keep=/[?&]frame=/.test(location.search);let C,ready=false;
if(!still&&window.Crowd){C=Crowd(cv,Crowd.pic(crowd),keep);C.ready.then(()=>ready=true).catch(e=>{console.warn('crowd light off',e);cv.remove();C=0})}

// ---- scroll and mouse
let sc=0,mx=0,my=0,tx=0,ty=0,seen=true;
const scroll=()=>{sc=still?0:Math.min(1,Math.max(0,scrollY/stage.offsetHeight));if(live)stage.style.setProperty('--p',sc.toFixed(4));kick()};
if(!still&&matchMedia('(hover:hover) and (min-width:60rem)').matches)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;kick()},{passive:true});
!keep&&new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(stage);
let raf=0;const kick=()=>{if(!raf&&!still)raf=requestAnimationFrame(frame)};
function frame(now){raf=0;if(!seen||D.hidden)return;
  mx+=(tx-mx)*.045;my+=(ty-my)*.045;if(live){stage.style.setProperty('--mx',mx.toFixed(3));stage.style.setProperty('--my',my.toFixed(3))}
  if(arrive<1)arrive=arriveAt?Math.min(1,(now-arriveAt)/1350):0;
  const s=live?(now-t0)/1000:0;if(ready&&C)C.draw({mx,my,t:Crowd.settle(s,L),ar:ease(arrive)*.25+arrive*.75,sc});
  if(!live||arrive<1||(C&&!ready)||s<L||Math.abs(tx-mx)+Math.abs(ty-my)>.002)raf=requestAnimationFrame(frame)}
D.addEventListener('visibilitychange',kick);addEventListener('scroll',scroll,{passive:true});addEventListener('resize',scroll);

// ---- starts
const rest=()=>{if(live)return;live=true;arrive=1;L=arriveAt?2.7:5;t0=performance.now();hero.classList.remove('dark','arrive');hero.classList.add('live');scroll();kick()};
window.heroLand=rest;addEventListener('hero:land',rest);
const opener=()=>{if(live)return;hero.classList.remove('dark');hero.classList.add('arrive');arriveAt=performance.now();kick();setTimeout(rest,2300)};
if(still){live=true;return}
// ?frame=rest holds the landing frame. ?frame=0.4 holds the fallback arrival at 40 percent. For the people building the loading video
const hold=new URLSearchParams(location.search).get('frame');
if(hold){C.ready.then(()=>{if(hold!=='rest'){const ms=+hold*2300;hero.classList.add('arrive');D.getAnimations().forEach(a=>{a.pause();a.currentTime=ms});arrive=Math.min(.9999,ms/1350)}C.draw({ar:ease(arrive)*.25+arrive*.75})});return}
const video=R.classList.contains('has-intro'),deep=scrollY>40;
if(!video&&!deep){arrive=0;hero.classList.add('dark')}
let went=false;const go=()=>{if(went)return;went=true;if(video)setTimeout(rest,15000);else if(deep)rest();else opener()};
const chad=hero.querySelector('.h2-chad img');
(C?C.ready:Promise.reject()).catch(()=>{}).then(()=>{kick();return Promise.race([Promise.all([chad.decode().catch(()=>{}),D.fonts?D.fonts.ready:0]),new Promise(r=>setTimeout(r,900))])}).then(go);
setTimeout(go,1800);
})();

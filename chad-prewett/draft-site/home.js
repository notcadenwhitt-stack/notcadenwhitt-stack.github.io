/* Home, below the hero. Effects by name:
   roll: the talk list turns to the one Chad points at. */
(()=>{
const D=document,R=D.documentElement,q=s=>D.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches,wide=matchMedia('(min-width:60rem)');
const wheel=q('.wheel'),stage=q('.wh-stage'),box=q('.wh-list'),li=[...D.querySelectorAll('.wh-list li')],N=li.length;
let at=-1;
// the wheel has no end: the first talks show again, faint, under the last one
li.slice(0,3).forEach(l=>{const c=l.cloneNode(true);c.setAttribute('aria-hidden','true');c.className='again';box.append(c);li.push(c)});
const layout=()=>{const roll=matchMedia('(min-width:60rem) and (min-aspect-ratio:3/2)').matches&&innerHeight>=560;R.classList.toggle('roll',roll);if(!roll){li.forEach(l=>{l.classList.remove('at','past','off');l.style.removeProperty('--y')});at=-1;return}at=-1;turn()};
function place(){const b=box.getBoundingClientRect(),H=li.map(l=>l.firstElementChild.offsetHeight),P=li[at].offsetHeight-H[at],gap=innerHeight*.036;
  let y=0;li[at].style.setProperty('--y',y+'px');
  let u=y;for(let i=at-1;i>=0;i--){u-=H[i]+gap;li[i].style.setProperty('--y',u+'px')}
  let d=y+H[at]+P+gap*1.4;for(let i=at+1;i<li.length;i++){li[i].style.setProperty('--y',d+'px');li[i].classList.toggle('off',d+H[i]>b.height);d+=H[i]+gap}li[at].classList.remove('off')}
const stage0=()=>parseFloat(getComputedStyle(stage).top)||0;
const run=()=>wheel.offsetHeight-stage.offsetHeight;
function turn(){if(!R.classList.contains('roll'))return;const p=Math.min(.999,Math.max(0,(stage0()-wheel.getBoundingClientRect().top)/run())),n=Math.min(N-1,Math.floor(p*4.2+.3));stage.style.setProperty('--k',p.toFixed(4));if(n===at)return;at=n;li.forEach((l,i)=>{l.classList.toggle('at',i===at);l.classList.toggle('past',i<at)});place()}
li.forEach((l,i)=>l.firstElementChild.addEventListener('click',()=>{if(R.classList.contains('roll'))scrollTo({top:wheel.offsetTop-stage0()+run()*(i%N+.15)/4.2,behavior:still?'instant':'smooth'})}));
function scroll(){
  turn();
  }
let t=0;addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(()=>{t=0;scroll()})},{passive:true});
addEventListener('resize',layout);layout();scroll();D.fonts&&D.fonts.ready.then(layout);
})();
// Level Up: the shine and the line each play once as they come into view, then stay. It never holds the scroll.
// Scrolling fast, scrolling up, or arriving from a link shows it already finished. A brisk scroll starts it sooner, so it is done within the brief hold.
(()=>{const lu=document.querySelector('.lift');if(!lu||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
let t=0,end=0,went=[[performance.now(),scrollY]];
const parts=[['a',lu.querySelector('.lu-logo')],['b',lu.querySelector('.lu-say')]].filter(([,e])=>e.getBoundingClientRect().top>innerHeight);
parts.forEach(([k])=>lu.classList.add(k+'-wait'));
const look=()=>{t=0;const now=performance.now(),y=scrollY,H=innerHeight;went.push([now,y]);while(went.length>2&&now-went[1][0]>120)went.shift();
  const d=y-went[0][1],fast=d>H*.5;if(fast)lu.classList.remove('a-play','b-play');
  for(let i=parts.length;i--;){const [k,e]=parts[i],r=e.getBoundingClientRect();if(r.top+r.height*(d>60?.1:k==='a'?.5:.15)>H)continue;
    parts.splice(i,1);lu.classList.remove(k+'-wait');if(!fast&&d>=0&&r.bottom>H*.25){lu.classList.add(k+'-play');end=now+1000}}
  if(!parts.length&&now>end)removeEventListener('scroll',ask)};
const ask=()=>{if(!t)t=requestAnimationFrame(look)};
if(parts.length)addEventListener('scroll',ask,{passive:true})})();
/* UniteUS on home. The photo's own light, worked like the arena's house lights: everything up, then down a section at a time
   until about 200 students on the floor are still lit. Scroll sets where the lights should be and they ease there, like a dimmer.
   The photo itself is never redrawn. No WebGL2: the plain photo shows with both lines. */
(()=>{
const sec=document.querySelector('.uu');if(!sec)return;
const box=sec.querySelector('.uu-in'),cv=sec.querySelector('canvas'),pic=sec.querySelector('.uu-pic'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const VS=`#version 300 es
in vec2 p;out vec2 q;void main(){q=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D tx;uniform vec2 rs,im,fo;uniform vec2 cr;uniform float d,tall;
float bank(float at){return 1.-smoothstep(at,at+.34,d);}
void main(){
 float ra=rs.x/rs.y,ri=im.x/im.y;vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);
 vec2 pool=vec2(.568,.592),pc=vec2((pool.x-cr.x)/cr.y,pool.y);
 vec2 u=q*s+(1.-s)*fo;u=pc+(u-pc)/(1.+.05*smoothstep(0.,1.,d));           /* a slow push toward the 200 */
 vec3 t=texture(tx,u,-.6).rgb;vec2 a=vec2(cr.x+u.x*cr.y,u.y);              /* a: place in the whole photo */
 vec3 up=pow(t,vec3(.62))*1.12,dn=t*t*.17+t*.05;                          /* lights up, lights down */
 /* the banks: rafters and upper stands go first, then the lower bowl and stage, the near crowd, the floor last */
 float floorY=smoothstep(.40,.50,a.y-.05*abs(a.x-.5)),near=smoothstep(.0,.12,a.y-(1.13-.62*a.x)),stage=1.-smoothstep(.20,.30,a.x);
 float at=mix(.0,.20,smoothstep(.22,.40,a.y));at=mix(at,.50,floorY);at=mix(at,.30,near);at=mix(at,.12,stage);
 float L=bank(at);
 vec2 e=(a-pool)*vec2(1.5,1.)/vec2(.118,.074);e.y+=e.x*.16;float r=length(e);
 float keep=1.-smoothstep(.74,1.42,r),spill=exp(-r*r*.2)*.13;
 L=max(L,max(keep,spill));
 vec3 c=mix(dn,up,L);
 /* shade under the words, so they read over a lit crowd */
 float sx=mix(1.-smoothstep(.45,1.05,q.x),1.,tall),top=1.-smoothstep(.02,mix(.46,.36,tall),q.y);
 c*=1.-top*mix(.35,.74,sx);
 c*=1.-.6*smoothstep(.62,.95,q.y)*smoothstep(.45,1.,d);
 vec3 ink=vec3(18.,20.,23.)/255.;c=ink*(1.-L)*.9*smoothstep(.0,.6,d)+c;
 o=vec4(min(c,1.),1.);}`;
let gl,U,tall=false,ready=false,now=0,goal=0,raf=0,seen=false;
const clamp=x=>Math.min(1,Math.max(0,x));
function start(){
  gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
  const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();
  gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  U={};['rs','im','fo','cr','d','tall'].forEach(k=>U[k]=gl.getUniformLocation(P,k));
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  load()}
function load(){const w=pic.naturalWidth,h=pic.naturalHeight;if(!w)return;
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,pic);gl.generateMipmap(gl.TEXTURE_2D);
  tall=w<h;gl.uniform2f(U.im,w,h);gl.uniform1f(U.tall,tall?1:0);
  if(tall){gl.uniform2f(U.cr,.384,.4);gl.uniform2f(U.fo,.5,.5)}else{gl.uniform2f(U.cr,0,1);gl.uniform2f(U.fo,.6,.68)}
  ready=true;draw();box.classList.add('lit');cv.classList.add('on')}
function draw(){if(ready){const k=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*k),h=Math.round(cv.clientHeight*k);
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform2f(U.rs,w,h)}
    gl.uniform1f(U.d,now*.84);gl.drawArrays(gl.TRIANGLES,0,3)}
  box.style.setProperty('--b',still||!ready?1:clamp((now-.74)/.2).toFixed(3))}
/* It docks right under the menu, whose height differs on phones */
const menuBar=document.querySelector('.top'),dock=()=>{if(menuBar&&menuBar.offsetHeight)sec.style.setProperty('--mh',menuBar.offsetHeight+'px')};
/* The lights start down just as it lands and the second line is up just as it lets go, so no part of the scroll sits still */
function aim(){const run=sec.offsetHeight-box.offsetHeight,top=parseFloat(getComputedStyle(box).top)||0,y=sec.getBoundingClientRect().top,p=run>40?(top-y)/run:(innerHeight*.35-y)/(innerHeight*.6);goal=still?1:clamp(p+.06)}
let last=0;function tick(t){raf=0;const dt=last?Math.min(50,t-last):16;last=t;now+=(goal-now)*(1-Math.exp(-dt/110));if(Math.abs(goal-now)<.0008)now=goal;draw();if(now!==goal&&seen)raf=requestAnimationFrame(tick);else last=0}
const kick=()=>{aim();if(!seen){now=goal;return}if(now!==goal&&!raf)raf=requestAnimationFrame(tick)};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',()=>{dock();aim();now=goal;draw()});
cv.addEventListener('webglcontextlost',()=>{ready=false;box.classList.remove('lit');cv.classList.remove('on');box.style.setProperty('--b',1)});
dock();aim();now=goal;
new IntersectionObserver((es)=>{seen=es[0].isIntersecting;if(!seen)return;
  if(!gl&&gl!==null){try{const go=()=>{if(gl)load();else start()};if(pic.complete&&pic.naturalWidth)go();pic.addEventListener('load',go)}catch(e){box.style.setProperty('--b',1)}}
  aim();draw();kick()},{rootMargin:'600px 0px'}).observe(sec);
})();

/* Slide over: how tall each pinned section is, how far it is covered, and a way back to it for the keyboard */
(()=>{const D=document,P=[...document.querySelectorAll('.over')].map(o=>({o,a:o.children[0],b:o.children[1]}));if(!P.length)return;
const pinned=a=>getComputedStyle(a).position==='sticky',size=()=>P.forEach(({a})=>a.style.setProperty('--ph',a.offsetHeight+'px'));
const go=()=>P.forEach(p=>{const A=p.a.getBoundingClientRect(),B=p.b.getBoundingClientRect().top,c=Math.min(1,Math.max(0,(A.bottom-B)/Math.max(1,A.bottom-Math.max(A.top,0))));if(c!==p.c){p.c=c;p.a.style.setProperty('--c',c.toFixed(3))}});
let t=0;const ask=()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{size();ask()});new ResizeObserver(()=>{size();ask()}).observe(P[0].a);P[1]&&new ResizeObserver(()=>{size();ask()}).observe(P[1].a);
// tabbing to a link in one of these sections: put the section where nothing covers it
P.forEach(({o,a})=>a.addEventListener('focusin',e=>{if(!pinned(a)||!e.target.matches(':focus-visible'))return;const go=()=>{if(D.activeElement!==e.target)return;const top=parseFloat(getComputedStyle(a).top)||0;scrollTo({top:o.getBoundingClientRect().top+scrollY-top,behavior:'instant'})};requestAnimationFrame(()=>requestAnimationFrame(go))}));
size();go()})();

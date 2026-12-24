/* The home hero. The words, Chad and the crowd are three real layers.
   Order of play: the loading video, if there is one, then this frame. If no video plays, a short arrival runs instead.
   A loading video calls   heroLand()   (or fires the event "hero:land") on its last frame. Set class "has-intro" on <html> first. */
(()=>{
const D=document,R=D.documentElement,hero=D.querySelector('.hero2');if(!hero)return;
const stage=hero.querySelector('.h2-stage'),cv=hero.querySelector('canvas'),crowd=hero.querySelector('.h2-crowd img'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let live=false,t0=0,arrive=1,arriveAt=0;
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);

// ---- the crowd: one photo, lit in the browser. Light moves, people shimmer a little, nothing is bent
const gl=!still&&cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:/[?&]frame=/.test(location.search)});
let U,ready=false;
const VS='attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;q.y=1.-q.y;gl_Position=vec4(p,0,1);}';
const FS=`precision highp float;varying vec2 q;uniform sampler2D tx;uniform vec2 rs,im,mo;uniform float t,ar,sc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float beam(vec2 u,float c,float s,float w){float d=(u.x-(c+s*(u.y-.5)))/w;return exp(-d*d);}
void main(){
 float ra=rs.x/rs.y,ri=im.x/im.y;vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);
 float rest=1.-exp(-t/45.);
 float z=1.08*(1.+.045*rest)*(1.-.075*sc);
 vec2 u=(q-.5)*s/z+vec2(.5,ra>ri?.5:.5);
 float dp=smoothstep(.0,1.,u.y);
 u+=mo*mix(.002,.010,dp)+vec2(0.,-sc*mix(.010,.045,dp));
 float g=texture2D(tx,u).r;
 float k=min(t/6.,1.);
 float a1=.30+k*(.085*sin(t*.071)+.05*sin(t*.043+1.7)-.05*sin(1.7)),a2=.78+k*(.075*sin(t*.057)+.055*sin(t*.031+.6)-.055*sin(.6));
 float li=.60+.42*beam(u,a1,.32+.05*k*sin(t*.037),.17)+.50*beam(u,a2,-.26+.05*k*sin(t*.029),.20);
 float sh=n(u*vec2(150.,100.)+vec2(0.,t*.22))*n(u*vec2(60.,42.)-vec2(t*.13,0.));
 li*=1.+k*(sh-.25)*.42;
 float e=ar*1.55-.2,front=1.-smoothstep(e-.16,e+.10,u.y);
 li*=mix(front+.9*exp(-pow((u.y-e)/.13,2.))*(1.-smoothstep(.85,1.,ar)),1.,smoothstep(.96,1.,ar));
 li*=1.-.45*sc;
 float x=clamp(g*li,0.,1.);
 vec3 lo=vec3(4.,21.,26.)/255.,md=vec3(14.,53.,61.)/255.,hi=vec3(96.,146.,149.)/255.;
 vec3 c=lo+(md-lo)*smoothstep(0.,.42,x)+(hi-md)*smoothstep(.22,1.,x);
 c*=mix(.35,1.,smoothstep(0.,.5,ar));
 c+=(h(q*rs+fract(t)*61.)-.5)*.016*min(t,1.);
 gl_FragColor=vec4(c,1.);}`;
const start=()=>{const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
  const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  U={};['tx','rs','im','mo','t','ar','sc'].forEach(k=>U[k]=gl.getUniformLocation(P,k));
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,tex);
  for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.uniform2f(U.im,tex.naturalWidth,tex.naturalHeight);ready=true;size()};
const size=()=>{if(!ready)return;const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform2f(U.rs,w,h)}};
const tex=new Image();

// ---- scroll and mouse
let sc=0,mx=0,my=0,tx=0,ty=0,seen=true;
const scroll=()=>{const run=hero.offsetHeight-stage.offsetHeight;sc=still||run<1?0:Math.min(1,Math.max(0,scrollY/run));if(live)stage.style.setProperty('--p',sc.toFixed(4))};
if(!still&&matchMedia('(hover:hover) and (min-width:60rem)').matches)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
!/[?&]frame=/.test(location.search)&&new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(stage);
let raf=0;const kick=()=>{if(!raf&&!still)raf=requestAnimationFrame(frame)};
function frame(now){raf=0;if(!seen||D.hidden)return;
  mx+=(tx-mx)*.045;my+=(ty-my)*.045;if(live){stage.style.setProperty('--mx',mx.toFixed(3));stage.style.setProperty('--my',my.toFixed(3))}
  if(arrive<1)arrive=arriveAt?Math.min(1,(now-arriveAt)/1350):0;
  if(ready){size();gl.uniform2f(U.mo,mx,my);gl.uniform1f(U.t,live?(now-t0)/1000:0);gl.uniform1f(U.ar,ease(arrive)*.25+arrive*.75);gl.uniform1f(U.sc,sc);gl.drawArrays(gl.TRIANGLES,0,3);if(!cv.classList.contains('on'))cv.classList.add('on')}
  raf=requestAnimationFrame(frame)}
D.addEventListener('visibilitychange',kick);addEventListener('scroll',scroll,{passive:true});addEventListener('resize',()=>{size();scroll()});

// ---- starts
const rest=()=>{if(live)return;live=true;arrive=1;t0=performance.now();hero.classList.remove('dark','arrive');hero.classList.add('live');scroll();kick()};
window.heroLand=rest;addEventListener('hero:land',rest);
const opener=()=>{if(live)return;hero.classList.remove('dark');hero.classList.add('arrive');arriveAt=performance.now();kick();setTimeout(rest,2300)};
if(still){live=true;return}
// ?frame=rest holds the landing frame. ?frame=0.4 holds the fallback arrival at 40 percent. For the people building the loading video
const hold=new URLSearchParams(location.search).get('frame');
if(hold){tex.onload=()=>{if(gl)start();if(hold!=='rest'){const ms=+hold*2300;hero.classList.add('arrive');D.getAnimations().forEach(a=>{a.pause();a.currentTime=ms});arrive=Math.min(.9999,ms/1350)}size();gl.uniform2f(U.mo,0,0);gl.uniform1f(U.t,0);gl.uniform1f(U.ar,ease(arrive)*.25+arrive*.75);gl.uniform1f(U.sc,0);gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add('on')};tex.src=crowd.dataset.light;return}
const video=R.classList.contains('has-intro'),deep=scrollY>40;
if(!video&&!deep){arrive=0;hero.classList.add('dark')}
let went=false;const go=()=>{if(went)return;went=true;if(video)setTimeout(rest,15000);else if(deep)rest();else opener()};
const chad=hero.querySelector('.h2-chad img');
tex.onload=()=>{try{if(gl)start()}catch(e){console.warn('hero light off',e);cv.remove()}kick();Promise.race([Promise.all([chad.decode().catch(()=>{}),D.fonts?D.fonts.ready:0]),new Promise(r=>setTimeout(r,900))]).then(go)};
tex.onerror=go;tex.src=crowd.dataset.light;setTimeout(go,1800);
})();

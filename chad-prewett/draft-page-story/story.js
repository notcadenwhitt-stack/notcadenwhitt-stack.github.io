(()=>{const R=document.documentElement,$=(s,r=document)=>r.querySelector(s),RM=matchMedia('(prefers-reduced-motion:reduce)');
/* 1. The note writes itself on the mirror. Same ink and glass as the opening on home (intro/mirror), without the camera move. */
(()=>{const box=$('.j-glass');if(!box)return;const show=()=>R.classList.remove('inkwait');if(RM.matches)return show();
const WRITE=4.2,LEAD=.35,tall=innerWidth<innerHeight,still=$('.j-note'),base=still.src.replace(/note-wide\.webp.*$/,''),n=tall?'tall':'wide';
const pic=s=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=base+s});
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform vec2 px,cov;uniform vec4 b;uniform sampler2D bg,dn,tm;uniform float ti,wr;
const vec3 SIG=vec3(.62,3.8,4.8),ALB=vec3(.78,.050,.016);
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}vec3 enc(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float on(float t){return clamp((ti-t)/.022+.5,0.,1.);}
float ink(vec2 s){vec2 u=(s-b.xy)/b.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;float d=max(texture2D(dn,u).r*1.5-.03,0.);if(d<.002)return 0.;vec3 k=texture2D(tm,u).rgb;float a=k.r*255./254.*wr,o=on(a),l=a;
 if(k.g<.998){float c=k.g*255./254.*wr,p=on(c);o*=mix(k.b*255./248.,1.,p);l=mix(a,c,step(.5,p));}
 return d*o*(1.+.22*exp(-max(ti-l,0.)/.35));}
void main(){vec3 c=lin(texture2D(bg,(v-.5)*cov+.5).rgb);float d=.4*ink(v)+.15*(ink(v+vec2(px.x,0.)*.7)+ink(v-vec2(px.x,0.)*.7)+ink(v+vec2(0.,px.y)*.7)+ink(v-vec2(0.,px.y)*.7));
 float key=1.02-.30*v.x-.10*v.y;c=c*exp(-SIG*d)+ALB*1.02*(1.-exp(-1.75*d))*(1.-.42*pow(clamp((d-.55)/.85,0.,1.),1.2))*key;
 vec3 o=enc(c);o+=(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.3)-1.)*.0085;gl_FragColor=vec4(o,1.);}`;
Promise.all([pic('glass.jpg'),pic(`note-${n}-ink.webp`),pic(`note-${n}-time.webp`),still.decode?still.decode().catch(()=>{}):0]).then(([G,D,T])=>{if(!R.classList.contains('inkwait'))return;
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl)return show();
  const r=box.getBoundingClientRect(),s=still.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),W=cv.width=Math.round(r.width*d),H=cv.height=Math.round(r.height*d);
  const p=gl.createProgram();for(const[k,t]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const x=gl.createShader(k);gl.shaderSource(x,t);gl.compileShader(x);gl.attachShader(p,x)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return show();gl.useProgram(p);const u=k=>gl.getUniformLocation(p,k);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);[[G,1],[D,1],[T,0]].forEach(([i,sm],k)=>{gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);for(const f of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,sm?gl.LINEAR:gl.NEAREST)});
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.viewport(0,0,W,H);gl.uniform1i(u('bg'),0);gl.uniform1i(u('dn'),1);gl.uniform1i(u('tm'),2);gl.uniform2f(u('px'),1/W,1/H);gl.uniform1f(u('wr'),WRITE);gl.uniform4f(u('b'),(s.left-r.left)/r.width,(s.top-r.top)/r.height,s.width/r.width,s.height/r.height);
  const k=Math.max(r.width/G.width,r.height/G.height);gl.uniform2f(u('cov'),r.width/k/G.width,r.height/k/G.height);const ti=u('ti');
  let t=0,last=0;const draw=()=>{gl.uniform1f(ti,t);gl.drawArrays(gl.TRIANGLES,0,3)};draw();box.insertBefore(cv,box.firstChild);
  const end=()=>{cv.remove();show();removeEventListener('resize',end)};addEventListener('resize',end); // if the window changes size, the finished note takes over
  const f=n=>{if(!cv.isConnected)return;if(last)t+=Math.min(.1,(n-last)/1e3);last=n;gl.uniform1f(ti,t-LEAD);gl.drawArrays(gl.TRIANGLES,0,3);if(t<LEAD+WRITE+1.5)requestAnimationFrame(f)};
  requestAnimationFrame(f)}).catch(show);
})();
/* 2. Chad's voice. One audio file per episode, played from the show's own address, from the start of the clip to its end. The ruler shows the real place in the episode. */
const fmt=t=>{t=Math.max(0,t);return(t/60|0)+':'+String(t%60|0).padStart(2,'0')};
const all=[...document.querySelectorAll('.say')].map(S=>{const a=+S.dataset.s,b=+S.dataset.e,len=b-a,go=$('.say-go',S),cv=$('.say-tape',S),cx=cv.getContext('2d'),ck=$('.say-clock',S),st=$('.sr',S);let au=null,pos=a,want=false,raf=0,W=0,H=0,dead=false;
  const paint=()=>{const y=H-1,p=Math.min(1,(pos-a)/len),pad=1,w=W-2*pad,n=Math.max(1,Math.ceil(len/(w/7)));cx.clearRect(0,0,W,H);
    for(let s=0;s<=len*2;s++){const x=Math.round(pad+s/2/len*w)+.5,sec=a+s/2,big=s%10===0,h=big?H*.52:s%2===0?H*.34:H*.2;if(w/len/2<3.2&&s%2)continue;cx.strokeStyle=s/2<=pos-a&&pos>a?'#C43D28':big?'#4F6265':'#9FB0B0';cx.lineWidth=big?1.5:1;cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y-h);cx.stroke();
      if(s%20===0&&x<W-44){cx.fillStyle='#4F6265';cx.font='500 13px "Geist Mono",monospace';cx.textBaseline='top';cx.fillText(fmt(sec),x+(s?-1:0),0)}}
    cx.fillStyle='#C43D28';cx.fillRect(Math.round(p*(W-3)),H*.3,3,H*.7);ck.textContent=pos>a?fmt(pos-a):fmt(len)};
  const size=()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;if(!W)return;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);paint()};
  const live=o=>{S.classList.toggle('live',o);go.setAttribute('aria-label',go.getAttribute('aria-label').replace(/^(Play|Pause)/,o?'Pause':'Play'))};
  const stop=()=>{want=false;live(false);cancelAnimationFrame(raf);if(au)au.pause()};
  const tick=()=>{if(!want)return;const t=au.currentTime;if(t>=a-1&&!au.seeking)pos=Math.max(a,t);if(pos>b-.35)au.volume=Math.max(0,(b-pos)/.35);if(pos>=b||au.ended){stop();pos=a;au.currentTime=a;au.volume=1;paint();return}paint();raf=requestAnimationFrame(tick)};
  const fail=()=>{if(dead)return;dead=true;stop();S.classList.add('lost');const t=$('.say-t b',S);t.textContent='It won’t play here. Open the episode:';st.textContent=t.textContent};
  const play=()=>{document.dispatchEvent(new CustomEvent('oneplays',{detail:S}));want=true;live(true);
    if(!au){au=new Audio();au.preload='auto';au.src=S.dataset.a;au.onerror=fail;au.onpause=()=>{if(want&&!au.ended&&au.currentTime<b)stop()};au.onloadedmetadata=()=>{if(Math.abs(au.currentTime-pos)>1)au.currentTime=pos}}else if(Math.abs(au.currentTime-pos)>1)au.currentTime=pos;
    au.volume=1;const p=au.play();p&&p.catch(e=>{if(e.name!=='AbortError')fail()});raf=requestAnimationFrame(tick)};
  go.setAttribute('role','button');go.onclick=e=>{if(dead)return;e.preventDefault();want?stop():play()};go.onkeydown=e=>{if(e.key===' '){e.preventDefault();go.click()}};
  cv.onclick=e=>{const r=cv.getBoundingClientRect();pos=a+Math.min(.97,Math.max(0,(e.clientX-r.left)/r.width))*len;if(au)au.currentTime=pos;want||play();paint()};
  document.addEventListener('oneplays',e=>{if(e.detail!==S&&want)stop()});new ResizeObserver(size).observe(cv);size();S.clip={get au(){return au}};return size});
document.fonts&&document.fonts.ready.then(()=>all.forEach(f=>f()));
/* The high schools: the number counts up once as it comes into view, then the results or the ticks light up with it */
if(!RM.matches)document.querySelectorAll('.j-num').forEach(x=>{const box=x.parentNode,b=+x.textContent,a=+x.dataset.from,tick=[...box.querySelectorAll('.j-ticks i')];if(x.getBoundingClientRect().top<innerHeight*.8)return;
  x.textContent=a;x.setAttribute('aria-label',b);box.classList.add('wait');tick.forEach(i=>i.classList.add('off'));
  const io=new IntersectionObserver(E=>{if(!E[0].isIntersecting)return;io.disconnect();const D=1200,t0=performance.now(),f=n=>{const v=Math.round(a+(b-a)*Math.min(1,(n-t0)/D));x.textContent=v;tick.forEach((i,k)=>i.classList.toggle('off',k>=v));if(v<b)return requestAnimationFrame(f);
    const R=[...box.querySelectorAll('.j-row')];R.forEach(r=>r.style.opacity=.12);box.classList.remove('wait');R.forEach((r,k)=>setTimeout(()=>r.style.opacity='',150+k*260))};requestAnimationFrame(f)},{threshold:1,rootMargin:'0px 0px -18% 0px'});io.observe(x)});
/* 3. One hold: the photo starts close on Chad and the scissors and pulls back until the whole net is in, while the date changes. His face stays in view. Plain scrolling, nothing captured. */
(()=>{const s=$('.j-net');if(!s)return;const g=$('.j-stage',s),sc=$('.j-scene',s),c=$('.j-cut',s),ok=matchMedia('(min-width:60rem) and (min-height:32rem) and (prefers-reduced-motion:no-preference)');
const go=()=>{if(!R.classList.contains('hold'))return c.style.transform='';const p=Math.min(1,Math.max(0,((parseFloat(getComputedStyle(g).top)||0)-s.getBoundingClientRect().top)/(s.offsetHeight-g.offsetHeight)));c.style.transform=`scale(${1.3-.3*p})`;g.classList.toggle('left',p>.5)};
const set=()=>{R.classList.toggle('hold',ok.matches);go()};let t=0;addEventListener('scroll',()=>{if(!t)t=requestAnimationFrame(()=>{t=0;go()})},{passive:true});addEventListener('resize',set);ok.addEventListener('change',set);addEventListener('load',go);new ResizeObserver(go).observe(c);set()})();
})();

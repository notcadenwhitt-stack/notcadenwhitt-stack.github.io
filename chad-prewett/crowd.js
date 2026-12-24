/* The crowd photo, lit in the browser: light drifts, people shimmer a little, nothing is bent. Used by the hero and the ending. */
window.Crowd=(cv,url,keep)=>{const VS='attribute vec2 p;varying vec2 q;void main(){q=p*.5+.5;q.y=1.-q.y;gl_Position=vec4(p,0,1);}';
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
const gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:!!keep}),tex=new Image();let U;
const size=()=>{const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);gl.uniform2f(U.rs,w,h)}};
// A photo can be loaded and still draw as nothing in Safari. So draw it once into a plain canvas, look, and try again until it is really there.
const solid=async i=>{const c=document.createElement('canvas'),w=c.width=i.naturalWidth,h=c.height=i.naturalHeight,x=c.getContext('2d',{willReadFrequently:true});for(let n=0;n<30;n++){x.drawImage(i,0,0);if(x.getImageData(0,h>>1,w,1).data.some(v=>v))return c;await new Promise(r=>setTimeout(r,50))}return null};
const start=pic=>{const sh=(k,s)=>{const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
  const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  U={};['tx','rs','im','mo','t','ar','sc'].forEach(k=>U[k]=gl.getUniformLocation(P,k));
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,pic);
  for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.uniform2f(U.im,tex.naturalWidth,tex.naturalHeight)};
return{ready:new Promise((ok,no)=>{if(!gl)return no('no webgl');tex.onload=async()=>{try{const pic=await solid(tex);if(!pic)throw'the photo never drew';start(pic);ok()}catch(e){no(e)}};tex.onerror=()=>no('photo');tex.src=url}),
  draw(o){size();gl.uniform2f(U.mo,o.mx||0,o.my||0);gl.uniform1f(U.t,o.t||0);gl.uniform1f(U.ar,o.ar??1);gl.uniform1f(U.sc,o.sc||0);gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add('on')}}};
// The lights ease in and out and are still after L seconds (WCAG 2.2.2)
Crowd.settle=(s,L)=>{const x=Math.min(1,Math.max(0,s/L));return 1.2*L*x*x*(3-2*x)};
// upright phones light the cropped photo
Crowd.pic=i=>matchMedia('(max-width:59.99rem) and (max-aspect-ratio:1/1)').matches&&i.dataset.lightM||i.dataset.light;
// The ending: gets ready when it comes near, plays once when it's on screen, then holds still
(()=>{const box=document.querySelector('.end-crowd');if(!box||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
const cv=box.querySelector('canvas');const L=5;let c,on=false,raf=0,t=0,last=0;
const paint=()=>c&&c.draw({t:20+Crowd.settle(t,L)}),frame=n=>{raf=0;if(!on||document.hidden){last=0;return}t+=last?Math.min(.1,(n-last)/1000):0;last=n;paint();if(t<L)raf=requestAnimationFrame(frame)},kick=()=>{if(c&&on&&!raf&&t<L)raf=requestAnimationFrame(frame)};
const near=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;near.disconnect();const k=Crowd(cv,Crowd.pic(box.querySelector('img')));k.ready.then(()=>{c=k;paint();kick()}).catch(()=>cv.remove())},{rootMargin:'300px'});near.observe(box);
new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;kick()}).observe(box);
addEventListener('resize',paint);document.addEventListener('visibilitychange',()=>{if(!document.hidden){paint();kick()}})})();


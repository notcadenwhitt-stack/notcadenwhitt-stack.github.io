/* The mirror. "Let's get better today." writes itself in red marker, then the focus goes through the glass to the hero.
   Everything is drawn live from the page's own hero photos, so a new photo needs no new video.
   MirrorIntro({cover, base, ondone}).play() / .skip()      Nothing moves while it writes except the ink. */
(()=>{
const TIME={lead:.28,write:3.5,hold:.42,pull:1.10};                       // seconds. adds up to 5.3
// ink maps, in millimetres on the glass: b = left, top, width, height of the picture; c = the point that sits mid-screen; f = width and height the screen must cover
const INK={wide:{b:[20.667,9,231.5,138.75],c:[138,80],f:[312,176]},tall:{b:[18.667,11.5,146.583,192.583],c:[92,112],f:[176,236]}};
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const COM=`precision highp float;varying vec2 v;uniform vec2 px;
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}vec3 enc(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec2 tap(float i,float n,out float w){float r=sqrt((i+.5)/n),a=i*2.399963;w=1.+.35*smoothstep(.7,1.,r);return vec2(cos(a),sin(a))*r;}`;
// pass 1: the room in the mirror. crowd, then Chad, each through a round lens blur in linear light
const F1=COM+`uniform sampler2D cs,cm,hs,hm;uniform float rc,rh,ch,ds;
void main(){float w,W=0.;vec3 c=vec3(0.);
 if(rc<.6)c=lin(texture2D(cs,v).rgb);
 else if(rc<6.){for(int i=0;i<14;i++){vec2 o=tap(float(i),14.,w)*rc*px;c+=lin(texture2D(cs,v+o).rgb)*w;W+=w;}c/=W;}
 else{float b=log2(.313*rc/ds)+.4;for(int i=0;i<32;i++){vec2 o=tap(float(i),32.,w)*rc*px;c+=lin(texture2D(cm,v+o,b).rgb)*w;W+=w;}c/=W;}
 if(ch>.001){vec4 h=vec4(0.);W=0.;
  if(rh<.6){h=texture2D(hs,v)*ch;c=lin(enc(c)*(1.-h.a)+h.rgb);}
  else{float b=rh<5.?0.:log2(.47*rh/ds)+.3;for(int i=0;i<16;i++){vec2 o=tap(float(i),16.,w)*rh*px;vec4 s=rh<5.?texture2D(hs,v+o):texture2D(hm,v+o,b);s.rgb=lin(s.rgb/max(s.a,.004))*s.a;h+=s*w;W+=w;}h*=ch/W;c=c*(1.-h.a)+h.rgb;}}
 gl_FragColor=vec4(enc(c),1.);}`;
// pass 2: the glass, and the ink on it
const F2=COM+`uniform sampler2D bg,dn,dm,tm,gs;uniform float f,ti,ri,ia,wr,sc;
const vec3 SIG=vec3(.62,3.8,4.8),ALB=vec3(.78,.050,.016);
float den(vec2 u){return max(texture2D(dn,u).r*1.5-.03,0.);}
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float on(float t){return clamp((ti-t)/.022+.5,0.,1.);}
float ink(vec2 u){float d=den(u);if(d<.002)return 0.;vec3 k=texture2D(tm,u).rgb;float a=k.r*255./254.*wr,o=on(a),l=a;
 if(k.g<.998){float b=k.g*255./254.*wr,p=on(b);o*=mix(k.b*255./248.,1.,p);l=mix(a,b,step(.5,p));}
 return d*o*(1.+.22*exp(-max(ti-l,0.)/.35));}
void main(){float g=1.-f;vec3 c=lin(texture2D(bg,min(vec2(v.x,1.-v.y),1.-px)*sc).rgb);vec2 q=(v-vec2(.42,.44))*vec2(1.05,.95);
 float fall=clamp(1.05-.88*pow(length(q),1.7),0.,1.2);c*=(1.+.75*g)*(fall*g+f);
 if(g>.003){float s=(v.x-.20+.35*(v.y-.5))/.17,soft=exp(-s*s)*clamp(1.-v.y*.7,0.,1.);vec2 k=texture2D(gs,v).rg;
  c=c*(1.-.05*g)+(.0125*soft+.0030)*g*vec3(.9,1.,1.)+(k.r*.0055+k.g*.10)*(.25+soft)*g*g*vec3(1.,.98,.92);}
 if(ia>.001){float d=0.;
  if(ri<.6)d=ti>wr+1.2?den(v):.4*ink(v)+.15*(ink(v+vec2(px.x,0.)*.7)+ink(v-vec2(px.x,0.)*.7)+ink(v+vec2(0.,px.y)*.7)+ink(v-vec2(0.,px.y)*.7));
  else{float w,W=0.,b=ri<5.?0.:log2(.36*ri)+.4;for(int i=0;i<24;i++){vec2 o=tap(float(i),24.,w)*ri*px;d+=(ri<5.?texture2D(dn,v+o).r:texture2D(dm,v+o,b).r)*w;W+=w;}d*=1.5/W;}
  d*=ia;float key=1.02-.30*v.x-.10*v.y;c=c*exp(-SIG*d)+ALB*1.02*(1.-exp(-1.75*d))*(1.-.42*pow(clamp((d-.55)/.85,0.,1.),1.2))*key;}
 vec3 o=enc(c);o+=(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.3)-1.)*.0085*g+(h(gl_FragCoord.xy+3.1)-.5)/255.;gl_FragColor=vec4(o,1.);}`;
const E=x=>{x=x<0?0:x>1?1:x;return Math.min(1,x*x*x*(10-15*x+6*x*x))},$=s=>document.querySelector(s),R=document.documentElement;
const pic=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('picture '+src));i.src=src}),wait=i=>i.complete&&i.naturalWidth?Promise.resolve(i):new Promise((ok,no)=>{i.addEventListener('load',()=>ok(i));i.addEventListener('error',()=>no(Error('hero photo')))});
const sheet=(w,h,o)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',o);x.imageSmoothingQuality='high';return[c,x]};
// A photo can be loaded and still draw as nothing in Safari. So draw it once into a plain canvas, look, and try again until it is really there.
const solid=async i=>{const c=document.createElement('canvas'),w=c.width=i.naturalWidth,h=c.height=i.naturalHeight,x=c.getContext('2d',{willReadFrequently:true});for(let n=0;n<30;n++){x.drawImage(i,0,0);if(x.getImageData(0,h>>1,w,1).data.some(v=>v))return c;await new Promise(r=>setTimeout(r,50))}return null};
window.MirrorIntro=o=>{
 const T={...TIME,...o.time},P0=T.lead+T.write+T.hold,END=P0+T.pull;let gl,cv,S,W,H,raf=0,last=0,t=0,state='wait',stage;const T0=performance.now(),turn=()=>innerWidth/innerHeight>1.05?'wide':'tall',name=turn(),pics=Promise.all([pic(o.base[name]),pic(o.base[name+'Time'])]);pics.catch(()=>{});setTimeout(()=>state==='wait'&&!o.hold&&finish('slow'),7000);const shut=[];
 const words=()=>[...document.querySelectorAll('.h2-stage .l1,.h2-stage .l2,.h2-stage .btn,.top')];
 const land=()=>{window.heroLand?heroLand():dispatchEvent(new Event('hero:land'));if(!window.heroLand)addEventListener('DOMContentLoaded',()=>dispatchEvent(new Event('hero:land')),{once:true})};
 // --- getting out: the page's own hero is already sitting underneath
 const finish=how=>{if(state==='done')return;state='done';cancelAnimationFrame(raf);removeEventListener('resize',turned);shut.forEach(e=>e.inert=false);R.classList.remove('mi-on');land();const ms=how==='end'?240:280;
  for(const e of words()){if(how!=='end'){e.animate&&e.animate([{opacity:+(e.style.opacity||0)},{}],{duration:ms,easing:'ease-out'})}e.style.opacity=e.style.filter=''}
  if(cv){cv.style.transition=`opacity ${ms}ms ease-out`;cv.offsetWidth;cv.style.opacity=0}o.cover.classList.add('gone');
  setTimeout(()=>{cv&&cv.remove();if(gl){const x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext()}o.ondone&&o.ondone(how)},ms+60);setTimeout(()=>o.cover.remove(),380)};
 let size0;const turned=()=>{if(innerWidth!==size0[0]||Math.abs(innerHeight-size0[1])>140)finish('turned')};
 // --- set up
 const prog=f=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error('link');const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
 const tex=(unit,src,mip,near)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,near?gl.NEAREST:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:near?gl.NEAREST:gl.LINEAR)};
 const pot=c=>{const a=c.width>=c.height,[m,x]=sheet(a?1024:512,a?512:1024);x.drawImage(c,0,0,m.width,m.height);return m};
 const build=(crowd,chad,dn,tm,name)=>{const sw=stage.clientWidth,sh=stage.clientHeight,vw=innerWidth,vh=innerHeight,big=matchMedia('(min-width:60rem)').matches,d=Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(sw*sh)));W=Math.round(sw*d/2)*2;H=Math.round(sh*d/2)*2;cv.width=W;cv.height=H;
  // the crowd as the page crops and shades it (.h2-crowd in site.css)
  const[c,x]=sheet(W,H,{alpha:false}),k=Math.max(W/crowd.width,H/crowd.height)*1.08,cw=crowd.width*k,chh=crowd.height*k;x.drawImage(crowd,(W-cw)/2,(H-chh)/2,cw,chh);
  x.save();x.translate(W*(big?.66:.5),H*(big?.58:.52));x.scale(big?.60*vh*d:.60*vw*d,big?.62*vh*d:.34*vh*d);let g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(4,20,25,${big?.62:.6})`);g.addColorStop(1,'rgba(4,20,25,0)');x.fillStyle=g;x.fillRect(-9,-9,18,18);x.restore();
  g=x.createLinearGradient(0,0,0,H);for(const[a,s]of big?[[0,'5,24,29,.5'],[.26,'5,24,29,.12'],[.48,'8,37,43,0'],[.88,'8,37,43,.86'],[1,'8,37,43,1']]:[[0,'5,24,29,.55'],[.28,'5,24,29,.12'],[.48,'8,37,43,0'],[.80,'8,37,43,.9'],[.92,'8,37,43,1'],[1,'8,37,43,1']])g.addColorStop(a,`rgba(${s})`);x.fillStyle=g;x.fillRect(0,0,W,H);
  // Chad where the page has him, with the page's fade over his bottom fifth
  const s0=stage.getBoundingClientRect(),r=$('.h2-chad img').getBoundingClientRect(),[h,y]=sheet(W,H),X=(r.left-s0.left)*d,Y=(r.top-s0.top)*d,RW=r.width*d,RH=r.height*d;y.drawImage(chad,X,Y,RW,RH);y.globalCompositeOperation='destination-in';g=y.createLinearGradient(0,Y,0,Y+RH);g.addColorStop(0,'#000');g.addColorStop(.8,'#000');g.addColorStop(1,'transparent');y.fillStyle=g;y.fillRect(0,0,W,H);
  // the ink, laid at exactly this screen's sharpness
  const I=(o.ink||INK)[name],vH=Math.min(H,vh*d),m=Math.min(W/I.f[0],vH/I.f[1]),bx=W/2+(I.b[0]-I.c[0])*m,by=vH/2+(I.b[1]-I.c[1])*m,bw=I.b[2]*m,bh=I.b[3]*m;
  const[n,z]=sheet(W,H,{alpha:false});z.drawImage(dn,bx,by,bw,bh);const[tt,q]=sheet(W,H,{alpha:false});q.fillStyle='rgb(0,255,248)';q.fillRect(0,0,W,H);q.imageSmoothingEnabled=false;q.drawImage(tm,Math.round(bx),Math.round(by),Math.round(bw),Math.round(bh));
  // the glass: old wipe marks and a little dust, only seen where the window light rakes them
  const[a,w]=sheet(W,H,{alpha:false});let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;w.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const cx=(rn()*1.2-.1)*W,cy=(.7+rn()*1.3)*H,rr=(.6+rn()*1.1)*H,al=.2+.8*rn(),fr=1+2*rn(),ph=6*rn();w.lineWidth=(1+2.4*rn())*W/1920+.6;for(let j=0;j<60;j++){const b=-Math.PI+j*Math.PI/60,v=Math.max(0,Math.sin(b*fr+ph))**2*al;if(v<.02)continue;w.strokeStyle=`rgba(255,0,0,${v.toFixed(3)})`;w.beginPath();w.arc(cx,cy,rr,b,b+Math.PI/60);w.stroke()}}
  for(let i=0;i<70;i++){w.fillStyle=`rgba(0,255,0,${(rn()**2).toFixed(3)})`;w.beginPath();w.arc(rn()*W,rn()*H,Math.max(.7,1.25*W/1920),0,7);w.fill()}
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);tex(0,c);tex(1,pot(c),1);tex(4,n);tex(5,pot(n),1);tex(6,tt,0,1);tex(7,a);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);tex(2,h);tex(3,pot(h),1);
  tex(8,null);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const A=prog(F1),B=prog(F2);gl.useProgram(A.p);['cs','cm','hs','hm'].forEach((k,i)=>gl.uniform1i(A.u[k],i));gl.uniform2f(A.u.px,1/W,1/H);gl.useProgram(B.p);gl.uniform1i(B.u.bg,8);['dn','dm','tm','gs'].forEach((k,i)=>gl.uniform1i(B.u[k],i+4));gl.uniform2f(B.u.px,1/W,1/H);gl.uniform1f(B.u.wr,T.write);
  // the room only has to be drawn again once the focus starts to move
  let was=null;S={fb,A,B,room(rc,rh,ch){const key=[rc,rh,ch].join();if(key===was)return;was=key;const e=S.sc=rc>7?.5:1;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W*e,H*e);gl.useProgram(A.p);gl.uniform1f(A.u.rc,rc);gl.uniform1f(A.u.rh,rh);gl.uniform1f(A.u.ch,ch);gl.uniform1f(A.u.ds,1/e);gl.drawArrays(gl.TRIANGLES,0,3)}};gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);for(const k of[c,h,n,tt,a])k.width=k.height=0};
 const draw=t=>{const p=(t-P0)/T.pull,f=Math.min(1,E(p)),q=Math.max(W,H)/1920,rc=52*q*(1-f)**1.15,u=S.B.u;S.room(rc,rc*.72,E((p-.38)/.26));gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(S.B.p);gl.uniform1f(u.f,f);gl.uniform1f(u.sc,S.sc);gl.uniform1f(u.ti,t-T.lead);gl.uniform1f(u.ri,p>0?66*q*E(p/.75)**.9:0);gl.uniform1f(u.ia,1-E(p/.42));gl.drawArrays(gl.TRIANGLES,0,3);
  const w=E((p-.62)/.38);for(const e of words()){e.style.opacity=w;e.style.filter=w>0&&w<1?`blur(${(6*(1-w)).toFixed(2)}px)`:''}};
 const tick=n=>{if(state!=='play')return;if(performance.now()-T0>13000&&o.late!==false)return finish('late');              // the page starts its hero by itself at 15 s, so never play into that
  if(last)t+=Math.min(.1,(n-last)/1000);last=n;if(t>P0+.25)o.cover.classList.add('landing');if(t>=END){draw(END);return finish('end')}draw(t);raf=requestAnimationFrame(tick)};
 return{skip:()=>finish('skip'),get time(){return t},async play(hold){if(state!=='wait')return;try{
   stage=$('.h2-stage');const crowd=$('.h2-crowd img'),chad=$('.h2-chad img');if(!stage||!crowd||!chad)throw Error('no hero');
   for(const e of document.body.children)if(e!==o.cover&&!e.inert&&!/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)){e.inert=true;shut.push(e)}
   const all=Promise.all([wait(crowd),wait(chad),pics.then(a=>a[0]),pics.then(a=>a[1])]);const got=await Promise.race([all,new Promise(r=>setTimeout(r,o.patience||3000))]);if(state!=='wait')return;if(!got)return finish('slow');if(turn()!==name)return finish('turned');const firm=await Promise.all(got.map(solid));if(state!=='wait')return;if(!firm.every(Boolean))return finish('photos');if(performance.now()-T0>7500&&o.late!==false&&hold==null)return finish('late');
   cv=document.createElement('canvas');cv.className='mi-glass';cv.setAttribute('aria-hidden','true');stage.insertBefore(cv,stage.querySelector('.display'));gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:hold!=null,powerPreference:'high-performance',failIfMajorPerformanceCaveat:hold==null});if(!gl||gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)<9)return finish('nogl');cv.addEventListener('webglcontextlost',()=>finish('lost'));
   build(...firm,name);state='play';size0=[innerWidth,innerHeight];addEventListener('resize',turned);o.onplay&&o.onplay();draw(hold!=null?hold:0);o.cover.classList.add('clear');if(hold!=null){window.MIRROR_AT=draw;return}raf=requestAnimationFrame(tick)}catch(e){console.warn('mirror intro off:',e.message);finish('error')}}}};
})();

/* The mirror. "Let's get better today." writes itself in red marker, then the focus goes through the glass to the hero.
   A square mirror with a thin gold edge, the same on every screen. The glass and its wall come from one real photo (glass-square.webp). The hero behind it is drawn live from the page's own photos.
   MirrorIntro({cover, base, trim, ondone}).play() / .skip()      trim: 'gold' (as it comes) or 'none' for a bare polished edge.
       Nothing moves while it writes except the ink. */
(()=>{
const TIME={lead:.28,write:3.5,hold:.42,pull:1.10};                       // seconds. adds up to 5.3
const INK=[1032,1286],INKH=.815;                                         // the ink picture's shape, and how much of the mirror's height it takes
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
// pass 2: the mirror on its wall, the ink on it, and what shows once the focus goes through
const F2=COM+`uniform sampler2D bg,dn,dm,tm,ms,mm;uniform float f,ti,ri,ia,wr,sc,kg,kw;uniform vec3 tg;
const vec3 SIG=vec3(2.0,4.6,5.2),ALB=vec3(.72,.034,.018);
float den(vec2 u){return max(texture2D(dn,u).r*1.5-.03,0.);}
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
float on(float t){return clamp((ti-t)/.022+.5,0.,1.);}
float ink(vec2 u){float d=den(u);if(d<.002)return 0.;vec3 k=texture2D(tm,u).rgb;float a=k.r*255./254.*wr,o=on(a),l=a;
 if(k.g<.998){float b=k.g*255./254.*wr,p=on(b);o*=mix(k.b*255./248.,1.,p);l=mix(a,b,step(.5,p));}
 return d*o*(1.+.22*exp(-max(ti-l,0.)/.35));}
void main(){float g=1.-f,d=0.;vec3 c=lin(texture2D(bg,min(vec2(v.x,1.-v.y),1.-px)*sc).rgb)*(1.+.6*g);
 if(kw>.001||ia>.001){vec4 m=vec4(0.);                                    // m = the mirror, a = where it's glass
  if(ri<.6){vec3 s=texture2D(ms,v).rgb,a=vec3(0.);float w;for(int i=0;i<12;i++){vec3 e=texture2D(ms,v+tap(float(i),12.,w)*26.*px).rgb-s;a+=e*(1.-smoothstep(2./255.,5./255.,abs(e)));}   // plain glass has steps a picture file can't avoid, so level them out and leave real edges alone
   m=vec4(lin(s+a/12.),texture2D(dn,v).g);if(ia>.001)d=ti>wr+1.2?den(v):.4*ink(v)+.15*(ink(v+vec2(px.x,0.)*.7)+ink(v-vec2(px.x,0.)*.7)+ink(v+vec2(0.,px.y)*.7)+ink(v-vec2(0.,px.y)*.7));}
  else{float w,W=0.,b=ri<5.?0.:log2(.36*ri)+.4;for(int i=0;i<24;i++){vec2 o=v+tap(float(i),24.,w)*ri*px,k;if(ri<5.){k=texture2D(dn,o).rg;m.rgb+=lin(texture2D(ms,o).rgb)*w;}else{k=texture2D(dm,o,b).rg;m.rgb+=lin(texture2D(mm,o,b).rgb)*w;}d+=k.r*w;m.a+=k.g*w;W+=w;}m/=W;d*=1.5/W;}
  m.rgb*=mix(vec3(1.),tg,m.a);                                            // the wide glass is stored grey and gets its silver here, so it can't show color steps
  c=mix(c,m.rgb,mix(kw,kg,m.a));
  d*=ia;float key=1.02-.30*v.x-.10*v.y;c=c*exp(-SIG*d)+ALB*1.02*(1.-exp(-1.75*d))*(1.-.42*pow(clamp((d-.55)/.85,0.,1.),1.2))*key;}
 vec3 o=enc(c);o+=(h(gl_FragCoord.xy)+h(gl_FragCoord.yx+7.3)-1.)*.010*g+(h(gl_FragCoord.xy+3.1)-.5)/255.;gl_FragColor=vec4(o,1.);}`;
const E=x=>{x=x<0?0:x>1?1:x;return Math.min(1,x*x*x*(10-15*x+6*x*x))},$=s=>document.querySelector(s),R=document.documentElement;
const pic=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('picture '+src));i.src=src}),wait=i=>i.complete&&i.naturalWidth?Promise.resolve(i):new Promise((ok,no)=>{i.addEventListener('load',()=>ok(i));i.addEventListener('error',()=>no(Error('hero photo')))});
const sheet=(w,h,o)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',o);x.imageSmoothingQuality='high';return[c,x]};
// A photo can be loaded and still draw as nothing in Safari. So draw it once into a plain canvas, look, and try again until it is really there.
const solid=async i=>{const c=document.createElement('canvas'),w=c.width=i.naturalWidth,h=c.height=i.naturalHeight,x=c.getContext('2d',{willReadFrequently:true});for(let n=0;n<30;n++){x.drawImage(i,0,0);if(x.getImageData(0,h>>1,w,1).data.some(v=>v))return c;await new Promise(r=>setTimeout(r,50))}return null};
window.MirrorIntro=o=>{
 const T={...TIME,...o.time},P0=T.lead+T.write+T.hold,END=P0+T.pull;let gl,cv,S,W,H,raf=0,last=0,t=0,state='wait',stage;const T0=performance.now(),pics=Promise.all([pic(o.base.ink),pic(o.base.time),pic(o.base.glass)]);pics.catch(()=>{});setTimeout(()=>state==='wait'&&!o.hold&&finish('slow'),7000);const shut=[];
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
 const build=(crowd,chad,dn,tm,ph)=>{const sw=stage.clientWidth,sh=stage.clientHeight,vw=innerWidth,vh=innerHeight,big=matchMedia('(min-width:60rem)').matches,d=Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(sw*sh)));W=Math.round(sw*d/2)*2;H=Math.round(sh*d/2)*2;cv.width=W;cv.height=H;
  // the crowd as the page crops and shades it (.h2-crowd in site.css)
  const[c,x]=sheet(W,H,{alpha:false}),k=Math.max(W/crowd.width,H/crowd.height)*1.08,cw=crowd.width*k,chh=crowd.height*k;x.drawImage(crowd,(W-cw)/2,(H-chh)/2,cw,chh);
  x.save();x.translate(W*(big?.66:.5),H*(big?.58:.52));x.scale(big?.60*vh*d:.60*vw*d,big?.62*vh*d:.34*vh*d);let g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(4,20,25,${big?.62:.6})`);g.addColorStop(1,'rgba(4,20,25,0)');x.fillStyle=g;x.fillRect(-9,-9,18,18);x.restore();
  g=x.createLinearGradient(0,0,0,H);for(const[a,s]of big?[[0,'5,24,29,.5'],[.26,'5,24,29,.12'],[.48,'8,37,43,0'],[.88,'8,37,43,.86'],[1,'8,37,43,1']]:[[0,'5,24,29,.55'],[.28,'5,24,29,.12'],[.48,'8,37,43,0'],[.80,'8,37,43,.9'],[.92,'8,37,43,1'],[1,'8,37,43,1']])g.addColorStop(a,`rgba(${s})`);x.fillStyle=g;x.fillRect(0,0,W,H);
  // Chad where the page has him, with the page's fade over his bottom fifth
  const s0=stage.getBoundingClientRect(),r=$('.h2-chad img').getBoundingClientRect(),[h,y]=sheet(W,H),X=(r.left-s0.left)*d,Y=(r.top-s0.top)*d,RW=r.width*d,RH=r.height*d;y.drawImage(chad,X,Y,RW,RH);y.globalCompositeOperation='destination-in';g=y.createLinearGradient(0,Y,0,Y+RH);g.addColorStop(0,'#000');g.addColorStop(.8,'#000');g.addColorStop(1,'transparent');y.fillStyle=g;y.fillRect(0,0,W,H);
  // the ink, laid at exactly this screen's sharpness
  // the mirror: a true square, as big as fits next to Skip (wide screens) or above it (tall ones). The ink sits dead center in it
  const vH=Math.min(H,vh*d),mx=2*Math.max(12*d,.03*W),my=2*Math.max(12*d,.035*vH),beside=Math.min(vH-my,W-Math.max(mx,192*d)),above=Math.min(W-mx,vH-my-60*d),low=above>beside,side=Math.round(Math.max(beside,above)),x0=Math.round((W-side)/2),y0=Math.round((vH-(low?60*d:0)-side)/2),bh=side*INKH,bw=bh*INK[0]/INK[1],bx=x0+(side-bw)/2,by=y0+(side-bh)/2;
  const[n,z]=sheet(W,H,{alpha:false});z.fillStyle='#000';z.fillRect(0,0,W,H);z.drawImage(dn,bx,by,bw,bh);const[tt,q]=sheet(W,H,{alpha:false});q.fillStyle='rgb(0,255,248)';q.fillRect(0,0,W,H);q.imageSmoothingEnabled=false;q.drawImage(tm,Math.round(bx),Math.round(by),Math.round(bw),Math.round(bh));
  // the mirror: a black metal frame on a concrete wall, arched on a phone, with the real glass inside. It runs off the bottom of the screen
  const[a,w]=sheet(W,H,{alpha:false}),gw=ph.width-810;
  // the wall: one piece of real concrete, on its side on a wide screen, upright on a phone, with soft light falling across it
  {const pw=810,phh=640,wd=W>=H,sw2=wd?W:H,sh2=wd?H:W,k=Math.max(sw2/pw,sh2/phh);w.save();if(!wd){w.translate(W,0);w.rotate(Math.PI/2)}w.imageSmoothingQuality='high';w.drawImage(ph,gw+1,1,pw-2,phh-2,(sw2-pw*k)/2,(sh2-phh*k)/2,pw*k,phh*k);w.restore();
   const g=w.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)*.62);g.addColorStop(0,'rgba(4,14,17,0)');g.addColorStop(1,'rgba(4,14,17,.42)');w.fillStyle=g;w.fillRect(0,0,W,H)}
  // a true square with square corners. Polished edge: the glass is a few millimetres thick, so its rim catches the light. Gold: one flat slim strip
  const gold=o.trim!=='none',tr=gold?Math.max(3*d,Math.round(.0064*side)):0,box=(i)=>[x0+i,y0+i,side-2*i,side-2*i],line=(x,i)=>{x.beginPath();x.rect(...box(i))},fw=tr;
  for(const[bl,ox,oy,al]of[[.05*side,.012*side,.022*side,.42],[.012*side,.003*side,.006*side,.55]]){w.save();w.shadowColor=`rgba(0,0,0,${al})`;w.shadowBlur=bl;w.shadowOffsetX=ox;w.shadowOffsetY=oy;w.fillStyle='#0b0e0e';w.fillRect(...box(0));w.restore()}
  const lin2=(p,...c)=>{const g=w.createLinearGradient(...p);c.forEach(([a,k])=>g.addColorStop(a,k));return g},xe=x0+side,ye=y0+side;
  if(gold){w.fillStyle=lin2([x0,ye,xe,y0],[0,'#8a6d3b'],[.35,'#a88a52'],[.7,'#bd9f66'],[1,'#cdb27c']);w.fillRect(...box(0));w.lineWidth=Math.max(1,.6*d);w.strokeStyle='rgba(255,240,205,.35)';w.strokeRect(x0+.4*d,y0+.4*d,side-.8*d,side-.8*d)}
  const bx1=box(fw);w.drawImage(ph,1,1,gw-2,ph.height-2,...bx1);
  // where the glass meets its edge
  w.save();line(w,fw);w.clip();const e=gold?1.6*d:Math.max(2.4*d,.0062*side);
  if(gold){w.fillStyle='rgba(20,18,12,.50)';w.fillRect(bx1[0],bx1[1],bx1[2],e);w.fillStyle='rgba(20,18,12,.38)';w.fillRect(bx1[0],bx1[1],e,bx1[3]);w.fillStyle='rgba(255,250,235,.30)';w.fillRect(xe-fw-e*.6,bx1[1],e*.6,bx1[3])}
  else{w.fillStyle=lin2([x0,0,xe,0],[0,'#8fa7a4'],[.6,'#c3d6d3'],[1,'#f1faf8']);w.fillRect(x0,y0,side,e);w.fillStyle=lin2([0,y0,0,ye],[0,'#f1faf8'],[.6,'#d2e3e0'],[1,'#93aaa7']);w.fillRect(xe-e,y0,e,side);w.fillStyle=lin2([0,y0,0,ye],[0,'#6f8785'],[1,'#3d504f']);w.fillRect(x0,y0,e,side);w.fillStyle=lin2([x0,0,xe,0],[0,'#33443f'],[1,'#64807b']);w.fillRect(x0,ye-e,side,e);
   w.fillStyle='rgba(8,18,18,.38)';w.fillRect(x0+e,y0+e,side-2*e,.7*d);w.fillRect(x0+e,y0+e,.7*d,side-2*e);w.fillStyle='rgba(240,250,248,.35)';w.fillRect(x0+e,ye-e-.7*d,side-2*e,.7*d)}
  w.restore();
  z.globalCompositeOperation='multiply';z.fillStyle='#f00';z.fillRect(0,0,W,H);z.globalCompositeOperation='lighter';z.fillStyle='#0f0';line(z,fw);z.fill();
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);tex(0,c);tex(1,pot(c),1);tex(4,n);tex(5,pot(n),1);tex(6,tt,0,1);tex(7,a);tex(9,pot(a),1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);tex(2,h);tex(3,pot(h),1);
  tex(8,null);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const A=prog(F1),B=prog(F2);gl.useProgram(A.p);['cs','cm','hs','hm'].forEach((k,i)=>gl.uniform1i(A.u[k],i));gl.uniform2f(A.u.px,1/W,1/H);gl.useProgram(B.p);gl.uniform1i(B.u.bg,8);['dn','dm','tm','ms'].forEach((k,i)=>gl.uniform1i(B.u[k],i+4));gl.uniform1i(B.u.mm,9);gl.uniform3f(B.u.tg,.867,.949,1);gl.uniform2f(B.u.px,1/W,1/H);gl.uniform1f(B.u.wr,T.write);
  // the room only has to be drawn again once the focus starts to move
  let was=null;S={fb,A,B,room(rc,rh,ch){const key=[rc,rh,ch].join();if(key===was)return;was=key;const e=S.sc=rc>7?.5:1;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W*e,H*e);gl.useProgram(A.p);gl.uniform1f(A.u.rc,rc);gl.uniform1f(A.u.rh,rh);gl.uniform1f(A.u.ch,ch);gl.uniform1f(A.u.ds,1/e);gl.drawArrays(gl.TRIANGLES,0,3)}};gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);for(const k of[c,h,n,tt,a])k.width=k.height=0};
 const draw=t=>{const p=(t-P0)/T.pull,f=Math.min(1,E(p)),q=Math.max(W,H)/1920,rc=52*q*(1-f)**1.15,u=S.B.u;S.room(rc,rc*.72,E((p-.38)/.26));gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(S.B.p);gl.uniform1f(u.f,f);gl.uniform1f(u.sc,S.sc);gl.uniform1f(u.ti,t-T.lead);gl.uniform1f(u.ri,p>0?66*q*E(p/.75)**.9:0);gl.uniform1f(u.ia,1-E(p/.42));gl.uniform1f(u.kg,1-E((p-.02)/.5));gl.uniform1f(u.kw,1-E((p-.08)/.5));gl.drawArrays(gl.TRIANGLES,0,3);
  const w=E((p-.62)/.38);for(const e of words()){e.style.opacity=w;e.style.filter=w>0&&w<1?`blur(${(6*(1-w)).toFixed(2)}px)`:''}};
 const tick=n=>{if(state!=='play')return;if(performance.now()-T0>13000&&o.late!==false)return finish('late');              // the page starts its hero by itself at 15 s, so never play into that
  if(last)t+=Math.min(.1,(n-last)/1000);last=n;if(t>P0+.25)o.cover.classList.add('landing');if(t>=END){draw(END);return finish('end')}draw(t);raf=requestAnimationFrame(tick)};
 return{skip:()=>finish('skip'),get time(){return t},async play(hold){if(state!=='wait')return;try{
   stage=$('.h2-stage');const crowd=$('.h2-crowd img'),chad=$('.h2-chad img');if(!stage||!crowd||!chad)throw Error('no hero');
   for(const e of document.body.children)if(e!==o.cover&&!e.inert&&!/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)){e.inert=true;shut.push(e)}
   const all=Promise.all([wait(crowd),wait(chad),...[0,1,2].map(i=>pics.then(a=>a[i]))]);const got=await Promise.race([all,new Promise(r=>setTimeout(r,o.patience||3000))]);if(state!=='wait')return;if(!got)return finish('slow');const firm=await Promise.all(got.map(solid));if(state!=='wait')return;if(!firm.every(Boolean))return finish('photos');if(performance.now()-T0>7500&&o.late!==false&&hold==null)return finish('late');
   cv=document.createElement('canvas');cv.className='mi-glass';cv.setAttribute('aria-hidden','true');stage.insertBefore(cv,stage.querySelector('.display'));gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:hold!=null,powerPreference:'high-performance',failIfMajorPerformanceCaveat:hold==null});if(!gl||gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)<10)return finish('nogl');cv.addEventListener('webglcontextlost',()=>finish('lost'));
   build(...firm);state='play';size0=[innerWidth,innerHeight];addEventListener('resize',turned);o.onplay&&o.onplay();draw(hold!=null?hold:0);o.cover.classList.add('clear');if(hold!=null){window.MIRROR_AT=draw;return}raf=requestAnimationFrame(tick)}catch(e){console.warn('mirror intro off:',e.message);finish('error')}}}};
})();

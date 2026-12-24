/* The mirror. "Let's get better today." writes itself in red marker, then the focus goes through the glass to the hero.
   The mirror and its wall come from one real photo (glass.webp), shaped to whatever screen this is. The hero behind it is drawn live from the page's own photos.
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
// pass 2: the mirror on its wall, the ink on it, and what shows once the focus goes through
const F2=COM+`uniform sampler2D bg,dn,dm,tm,ms,mm;uniform float f,ti,ri,ia,wr,sc,kg,kw;uniform vec3 tg;
const vec3 SIG=vec3(1.35,3.8,4.8),ALB=vec3(.78,.050,.016);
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
 const T={...TIME,...o.time},P0=T.lead+T.write+T.hold,END=P0+T.pull;let gl,cv,S,W,H,raf=0,last=0,t=0,state='wait',stage;const T0=performance.now(),turn=()=>innerWidth/innerHeight>1.05?'wide':'tall',name=turn(),pics=Promise.all([pic(o.base[name]),pic(o.base[name+'Time']),pic(o.base[name+'Glass']||'intro/glass-'+name+'.webp')]);pics.catch(()=>{});setTimeout(()=>state==='wait'&&!o.hold&&finish('slow'),7000);const shut=[];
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
 const build=(crowd,chad,dn,tm,ph,name)=>{const sw=stage.clientWidth,sh=stage.clientHeight,vw=innerWidth,vh=innerHeight,big=matchMedia('(min-width:60rem)').matches,d=Math.min(devicePixelRatio||1,2,Math.sqrt(3.2e6/(sw*sh)));W=Math.round(sw*d/2)*2;H=Math.round(sh*d/2)*2;cv.width=W;cv.height=H;
  // the crowd as the page crops and shades it (.h2-crowd in site.css)
  const[c,x]=sheet(W,H,{alpha:false}),k=Math.max(W/crowd.width,H/crowd.height)*1.08,cw=crowd.width*k,chh=crowd.height*k;x.drawImage(crowd,(W-cw)/2,(H-chh)/2,cw,chh);
  x.save();x.translate(W*(big?.66:.5),H*(big?.58:.52));x.scale(big?.60*vh*d:.60*vw*d,big?.62*vh*d:.34*vh*d);let g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(4,20,25,${big?.62:.6})`);g.addColorStop(1,'rgba(4,20,25,0)');x.fillStyle=g;x.fillRect(-9,-9,18,18);x.restore();
  g=x.createLinearGradient(0,0,0,H);for(const[a,s]of big?[[0,'5,24,29,.5'],[.26,'5,24,29,.12'],[.48,'8,37,43,0'],[.88,'8,37,43,.86'],[1,'8,37,43,1']]:[[0,'5,24,29,.55'],[.28,'5,24,29,.12'],[.48,'8,37,43,0'],[.80,'8,37,43,.9'],[.92,'8,37,43,1'],[1,'8,37,43,1']])g.addColorStop(a,`rgba(${s})`);x.fillStyle=g;x.fillRect(0,0,W,H);
  // Chad where the page has him, with the page's fade over his bottom fifth
  const s0=stage.getBoundingClientRect(),r=$('.h2-chad img').getBoundingClientRect(),[h,y]=sheet(W,H),X=(r.left-s0.left)*d,Y=(r.top-s0.top)*d,RW=r.width*d,RH=r.height*d;y.drawImage(chad,X,Y,RW,RH);y.globalCompositeOperation='destination-in';g=y.createLinearGradient(0,Y,0,Y+RH);g.addColorStop(0,'#000');g.addColorStop(.8,'#000');g.addColorStop(1,'transparent');y.fillStyle=g;y.fillRect(0,0,W,H);
  // the ink, laid at exactly this screen's sharpness
  const I=(o.ink||INK)[name],vH=Math.min(H,vh*d),m=Math.min(W/I.f[0],vH/I.f[1]),bx=W/2+(I.b[0]-I.c[0])*m,by=vH/2+(I.b[1]-I.c[1])*m,bw=I.b[2]*m,bh=I.b[3]*m;
  const[n,z]=sheet(W,H,{alpha:false});z.fillStyle='#000';z.fillRect(0,0,W,H);z.drawImage(dn,bx,by,bw,bh);const[tt,q]=sheet(W,H,{alpha:false});q.fillStyle='rgb(0,255,248)';q.fillRect(0,0,W,H);q.imageSmoothingEnabled=false;q.drawImage(tm,Math.round(bx),Math.round(by),Math.round(bw),Math.round(bh));
  // the mirror: a black metal frame on a concrete wall, arched on a phone, with the real glass inside. It runs off the bottom of the screen
  const[a,w]=sheet(W,H,{alpha:false}),tall=name==='tall',u=Math.min(vw,vh)*d,mg=Math.max(9*d,.026*u),fw=Math.max(4.5*d,.0115*u),gw=ph.width-320,mir=sheet(640,640),half=mir[1];
  for(const[i,j]of[[0,0],[1,0],[0,1],[1,1]]){half.setTransform(i?-1:1,0,0,j?-1:1,i*640,j*640);half.drawImage(ph,gw,0,320,320,0,0,320,320)}
  const ws=Math.max(.8,.75*d);w.scale(ws,ws);w.fillStyle=w.createPattern(mir[0],'repeat');w.fillRect(0,0,W/ws,H/ws);w.setTransform(1,0,0,1,0,0);g=w.createLinearGradient(0,0,0,H*.2);g.addColorStop(0,'#0B2329');g.addColorStop(1,'rgba(11,35,41,0)');w.fillStyle=g;w.fillRect(0,0,W,H*.2); // meets the page colour behind the phone's clock
  // the outline, i pixels in from the outside of the frame
  const wall=tall?mg:Math.min(32*d,Math.max(14*d,.04*u)),x0=wall,x1=W-wall,y0=tall?1.5*mg:wall,y1=tall?H*1.3:vH-wall,rx=(x1-x0)/2,reach=Math.min(.97,Math.max(I.c[0]-I.b[0],I.b[0]+I.b[2]-I.c[0])*m/(rx-fw)),clear=vH/2+(I.b[1]-I.c[1]+12)*m-y0-fw, // the arch always clears the words
  ry=Math.max(rx*.12,Math.min(clear/(1-Math.sqrt(1-reach*reach)),rx*.92)),cr=Math.max(10*d,.02*u),
  line=(x,i)=>{x.beginPath();if(tall){x.moveTo(x0+i,y1);x.lineTo(x0+i,y0+ry);x.ellipse(x0+rx,y0+ry,rx-i,ry-i,0,Math.PI,2*Math.PI);x.lineTo(x1-i,y1)}else{const c=Math.max(1,cr-i),a=x0+i,b=y0+i,e=x1-i,h=y1-i;x.moveTo(a+c,b);x.arcTo(e,b,e,h,c);x.arcTo(e,h,a,h,c);x.arcTo(a,h,a,b,c);x.arcTo(a,b,e,b,c);x.closePath()}};
  const across=(l,m,r)=>{const g=w.createLinearGradient(x0,y0,x1,tall?y0+ry*1.5:y1);g.addColorStop(0,l);g.addColorStop(.5,m);g.addColorStop(1,r);return g},edge=(i,t,st)=>{line(w,i);w.lineWidth=t;w.strokeStyle=st;w.stroke()};
  w.save();w.shadowColor='rgba(0,0,0,.62)';w.shadowBlur=3.2*fw;w.shadowOffsetX=.9*fw;w.shadowOffsetY=1.3*fw;line(w,0);w.fillStyle='#0b0e0e';w.fill();w.restore();
  edge(.16*fw,.32*fw,across('rgba(190,205,202,.34)','rgba(190,205,202,.20)','rgba(190,205,202,.08)'));
  w.save();line(w,fw);w.clip();if(tall)w.drawImage(ph,1,1,gw-2,ph.height-2,x0,y0,x1-x0,Math.max(H-y0,(x1-x0)*ph.height/gw));else{ // the wide glass has a ground edge: each side bends the room a little, and a bright line runs where it meets the flat glass
   const A=x1-x0,B=y1-y0,put=(x,y)=>w.drawImage(ph,1,1,gw-2,ph.height-2,x0+x,y0+y,A,B),bv=Math.max(9*d,Math.min(24*d,.032*u)),l=x0+fw,t=y0+fw,r=x1-fw,k=y1-fw,L=l+bv,T=t+bv,R=r-bv,K=k-bv;put(0,0);
   for(const[q,x,y,ax,ay,bx,by,s0,s1]of[[[l,t,r,t,R,T,L,T],0,-.16*B,0,t,0,T,'rgba(225,238,238,.27)','rgba(225,238,238,.08)'],[[l,t,L,T,L,K,l,k],-.12*A,0,l,0,L,0,'rgba(6,14,16,.44)','rgba(6,14,16,.16)'],[[r,t,r,k,R,K,R,T],.055*A,0,r,0,R,0,'rgba(232,244,244,.10)','rgba(232,244,244,.34)'],[[l,k,L,K,R,K,r,k],0,.10*B,0,k,0,K,'rgba(6,14,16,.10)','rgba(6,14,16,.42)']]){w.save();w.beginPath();for(let i=0;i<8;i+=2)w.lineTo(q[i],q[i+1]);w.closePath();w.clip();put(x,y);const g=w.createLinearGradient(ax,ay,bx,by);g.addColorStop(0,s0);g.addColorStop(1,s1);w.fillStyle=g;w.fillRect(l,t,r-l,k-t);w.restore()}
   const g=w.createLinearGradient(L,K,R,T);g.addColorStop(0,'rgba(222,236,236,.30)');g.addColorStop(.55,'rgba(228,240,240,.52)');g.addColorStop(1,'rgba(244,252,252,.95)');w.strokeStyle=g;w.lineWidth=Math.max(1,1.1*d);w.strokeRect(L,T,R-L,K-T);w.lineWidth=.8*d;w.globalAlpha=.4;w.beginPath();for(const[a,b,c,e]of[[l,t,L,T],[r,t,R,T],[r,k,R,K],[l,k,L,K]]){w.moveTo(a,b);w.lineTo(c,e)}w.stroke();w.globalAlpha=1}
  edge(fw*1.45,fw*.5,across('rgba(9,13,13,.78)','rgba(9,13,13,.30)','rgba(9,13,13,0)'));edge(fw,Math.max(1.6*d,.42*fw),across('rgba(235,245,243,.22)','rgba(235,245,243,.62)','rgba(235,245,243,.85)'));w.restore();
  z.globalCompositeOperation='multiply';z.fillStyle='#f00';z.fillRect(0,0,W,H);z.globalCompositeOperation='lighter';z.fillStyle='#0f0';line(z,fw);z.fill();
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);tex(0,c);tex(1,pot(c),1);tex(4,n);tex(5,pot(n),1);tex(6,tt,0,1);tex(7,a);tex(9,pot(a),1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);tex(2,h);tex(3,pot(h),1);
  tex(8,null);const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const A=prog(F1),B=prog(F2);gl.useProgram(A.p);['cs','cm','hs','hm'].forEach((k,i)=>gl.uniform1i(A.u[k],i));gl.uniform2f(A.u.px,1/W,1/H);gl.useProgram(B.p);gl.uniform1i(B.u.bg,8);['dn','dm','tm','ms'].forEach((k,i)=>gl.uniform1i(B.u[k],i+4));gl.uniform1i(B.u.mm,9);gl.uniform3f(B.u.tg,...(name==='wide'?[.867,.949,1]:[1,1,1]));gl.uniform2f(B.u.px,1/W,1/H);gl.uniform1f(B.u.wr,T.write);
  // the room only has to be drawn again once the focus starts to move
  let was=null;S={fb,A,B,room(rc,rh,ch){const key=[rc,rh,ch].join();if(key===was)return;was=key;const e=S.sc=rc>7?.5:1;gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,W*e,H*e);gl.useProgram(A.p);gl.uniform1f(A.u.rc,rc);gl.uniform1f(A.u.rh,rh);gl.uniform1f(A.u.ch,ch);gl.uniform1f(A.u.ds,1/e);gl.drawArrays(gl.TRIANGLES,0,3)}};gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);for(const k of[c,h,n,tt,a,mir[0]])k.width=k.height=0};
 const draw=t=>{const p=(t-P0)/T.pull,f=Math.min(1,E(p)),q=Math.max(W,H)/1920,rc=52*q*(1-f)**1.15,u=S.B.u;S.room(rc,rc*.72,E((p-.38)/.26));gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(S.B.p);gl.uniform1f(u.f,f);gl.uniform1f(u.sc,S.sc);gl.uniform1f(u.ti,t-T.lead);gl.uniform1f(u.ri,p>0?66*q*E(p/.75)**.9:0);gl.uniform1f(u.ia,1-E(p/.42));gl.uniform1f(u.kg,1-E((p-.02)/.5));gl.uniform1f(u.kw,1-E((p-.08)/.5));gl.drawArrays(gl.TRIANGLES,0,3);
  const w=E((p-.62)/.38);for(const e of words()){e.style.opacity=w;e.style.filter=w>0&&w<1?`blur(${(6*(1-w)).toFixed(2)}px)`:''}};
 const tick=n=>{if(state!=='play')return;if(performance.now()-T0>13000&&o.late!==false)return finish('late');              // the page starts its hero by itself at 15 s, so never play into that
  if(last)t+=Math.min(.1,(n-last)/1000);last=n;if(t>P0+.25)o.cover.classList.add('landing');if(t>=END){draw(END);return finish('end')}draw(t);raf=requestAnimationFrame(tick)};
 return{skip:()=>finish('skip'),get time(){return t},async play(hold){if(state!=='wait')return;try{
   stage=$('.h2-stage');const crowd=$('.h2-crowd img'),chad=$('.h2-chad img');if(!stage||!crowd||!chad)throw Error('no hero');
   for(const e of document.body.children)if(e!==o.cover&&!e.inert&&!/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)){e.inert=true;shut.push(e)}
   const all=Promise.all([wait(crowd),wait(chad),...[0,1,2].map(i=>pics.then(a=>a[i]))]);const got=await Promise.race([all,new Promise(r=>setTimeout(r,o.patience||3000))]);if(state!=='wait')return;if(!got)return finish('slow');if(turn()!==name)return finish('turned');const firm=await Promise.all(got.map(solid));if(state!=='wait')return;if(!firm.every(Boolean))return finish('photos');if(performance.now()-T0>7500&&o.late!==false&&hold==null)return finish('late');
   cv=document.createElement('canvas');cv.className='mi-glass';cv.setAttribute('aria-hidden','true');stage.insertBefore(cv,stage.querySelector('.display'));gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:hold!=null,powerPreference:'high-performance',failIfMajorPerformanceCaveat:hold==null});if(!gl||gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)<10)return finish('nogl');cv.addEventListener('webglcontextlost',()=>finish('lost'));
   build(...firm,name);state='play';size0=[innerWidth,innerHeight];addEventListener('resize',turned);o.onplay&&o.onplay();draw(hold!=null?hold:0);o.cover.classList.add('clear');if(hold!=null){window.MIRROR_AT=draw;return}raf=requestAnimationFrame(tick)}catch(e){console.warn('mirror intro off:',e.message);finish('error')}}}};
})();

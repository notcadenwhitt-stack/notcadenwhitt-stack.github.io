const leatherBall=f=>{const e=f.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!e)return null;const l=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`,p=`#version 300 es
precision highp float;out vec4 o;
const float N=20.;
vec3 rnd(vec2 p){p=mod(p,N);vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float noise(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  #define H(a,b) rnd(mod(i+vec2(a,b),n)+91.).x
  return mix(mix(H(0,0),H(1,0),f.x),mix(H(0,1),H(1,1),f.x),f.y);}
vec2 high(vec2 uv){vec2 p=uv*N,c=floor(p);float a=9.,b=9.,id=0.,size_=0.;
  p+=.05*(vec2(noise(uv*N*2.,N*2.),noise(uv*N*2.+7.,N*2.))-.5);
  for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=c+vec2(x,y);vec3 h=rnd(g);
    vec2 q=g+vec2(.5+.5*mod(g.y,2.),.5)+(h.xy-.5)*.44-vec2(.25,0.);vec2 r=p-q;float turn=h.z*6.28,st=1.+.20*(h.x-.5);
    r=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*r*vec2(st,1./st);float d=length(r)-(h.z-.5)*.10;
    if(d<a){b=a;a=d;id=h.y;}else if(d<b)b=d;}
  float gap=1.-exp(-max(b-a,0.)*max(b-a,0.)*22.),dome=max(0.,1.-a*a*2.6);
  float k=gap*(.45+.55*dome);
  k+=.05*k*(noise(uv*N*3.,N*3.)-.5)+.035*(noise(uv*N*7.,N*7.)-.5)+.022*(noise(uv*N*15.,N*15.)-.5);
  return vec2(clamp(k,0.,1.),id);}
uniform float size;
void main(){vec2 uv=gl_FragCoord.xy/size;float e=1./size;vec2 h=high(uv);
  vec2 s=vec2(high(uv+vec2(e,0)).x-high(uv-vec2(e,0)).x,high(uv+vec2(0,e)).x-high(uv-vec2(0,e)).x)/(2.*e*N);
  o=vec4(s*.22+.5,h.x,h.y);}`,w=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D tile;
uniform vec2 view;          // the picture's size, in its own pixels
uniform float F;            // how long the lens is, in pixels
uniform vec4 A,B;           // middle x, y, distance and roll, at the start and at the end of this picture
uniform vec4 A2,B2;         // tilt, how far apart the halves are, how real it is, spin
uniform vec3 face,seam;       // the button's own two colors, where it starts
uniform vec3 skin,rubber;     // and the leather and rubber it turns into
uniform vec4 box;           // the button: middle and half size
uniform vec2 shape;         // from the button's shape (0) to the ball's (1), and its corners
uniform vec4 clear;         // the room kept clear round the words: half its width, up, down; and the line under the button
out vec4 o;
const float PI=3.14159265;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 film(vec3 x){x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
mat3 pose(float tilt,float roll,float spin){
  float c=cos(roll),s=sin(roll);mat3 r=mat3(1,0,0, 0,c,s, 0,-s,c);
  c=cos(tilt);s=sin(tilt);mat3 t=mat3(c,s,0, -s,c,0, 0,0,1);
  c=cos(spin);s=sin(spin);float k=1.-c,U=.5,V=.8660254;
  mat3 q=mat3(c+U*U*k,U*V*k,-V*s, U*V*k,c+V*V*k,U*s, V*s,-U*s,c);
  return q*t*r;}
// how near the closest seam is, and which way it lies
float seams(vec3 p,out vec3 way){
  float d=abs(p.x);way=vec3(sign(p.x),0,0);
  if(abs(p.y)<d){d=abs(p.y);way=vec3(0,sign(p.y),0);}
  float q=p.y*p.y/.7569+p.z*p.z/2.9929-p.x*p.x;vec3 g=2.*vec3(-p.x,p.y/.7569,p.z/2.9929);g-=p*dot(g,p);
  float l=length(g),e=abs(q)/max(l,1e-4);if(e<d){d=e;way=g/max(l,1e-4)*sign(q);}
  return d;}
float low;
vec3 shade(vec3 p,mat3 M,vec3 n,vec3 v,float px,float real,vec2 m){
  vec3 way;float d=seams(p,way);
  float aa=px*.75,w=mix(.011,.0155,real);
  float in_=1.-smoothstep(w-aa,w+aa,d);
  if(real<.5){float off=max(abs(m.x)-clear.x,m.y>0.?m.y-clear.y:-m.y-clear.z);in_*=max(smoothstep(0.,3.,off),real*2.);
    in_=max(in_,(1.-smoothstep(clear.w-.5,clear.w+.5,m.y+low))*step(.5,clear.w)*(1.-shape.x));}
  if(real<=0.)return mix(face,seam,in_);
  // each panel of leather has its own grain, and the joins are under the seams
  float q=p.y*p.y/.7569+p.z*p.z/2.9929-p.x*p.x;vec2 uv;vec3 tu,tv;
  if(q>0.){float r=length(p.yz);uv=vec2(atan(p.y,p.z)*.88,asin(clamp(p.x,-1.,1.)));tu=normalize(vec3(0,p.z,-p.y));tv=normalize(vec3(r,-p.x*p.yz/r));}
  else{float r=length(p.yz),f=acos(min(abs(p.x),1.))/max(r,1e-4);uv=p.yz*f+3.7;tu=normalize(vec3(-p.x*p.y,1.-p.y*p.y,-p.y*p.z));tv=normalize(vec3(-p.x*p.z,-p.y*p.z,1.-p.z*p.z));}
  const float SIZE=.40;
  vec4 t=textureLod(tile,uv/SIZE,max(0.,log2(px/SIZE*1024.)-.6+2.2*smoothstep(.75,.1,dot(n,v))));
  vec2 slope=(t.xy-.5)/.22;
  float flat_=smoothstep(w*1.0,w*1.6,d);                       // the leather lies down where it meets the seam
  vec3 b=normalize(p-(tu*slope.x+tv*slope.y)*.34*flat_ + way*.62*(1.-smoothstep(w*.9,w*2.3,d))*(1.-in_) + way*in_*.28*smoothstep(w*.3,w,d)*-1.);
  vec3 N=normalize(M*b);
  float high=mix(.62,t.z,flat_);
  vec3 K=normalize(vec3(-.48,.72,.62)),R=normalize(vec3(.85,-.1,.35));
  float key=max(0.,(dot(N,K)+.12)/1.12),big=max(0.,dot(n,K)*.75+.25);
  key=mix(key,key*big*1.25,.6);
  float fill=.5+.5*N.y,rim=max(0.,dot(N,R));
  vec3 H=normalize(K+v);float nh=max(0.,dot(N,H));
  float edge=max(0.,dot(n,v));
  float hollow=mix(.36,1.,smoothstep(.0,.85,high));           // light doesn't reach down between the pebbles
  float tone=1.+(t.w-.5)*.16;
  vec3 s=lin(skin);
  vec3 leather=mix(s*vec3(.50,.36,.34),s,smoothstep(.05,.8,high))*tone;
  leather=mix(leather,leather*vec3(1.05,.97,.92),.5);
  vec3 c=leather*(key*1.42+fill*.13+rim*.10)*hollow;
  float sheen=pow(nh,34.)*.10+pow(nh,8.)*.022;
  c+=vec3(1.,.97,.93)*sheen*hollow*big;
  vec3 r=lin(rubber);
  float groove=mix(.55,1.,smoothstep(0.,w,abs(d-w*.1)));
  vec3 g=r*(key*1.5+fill*.2)*groove+vec3(.9)*pow(nh,14.)*.022*big;
  c*=1.-.5*(1.-smoothstep(w,w*2.6,d))*(1.-in_);                // and it's darker right beside the seam
  c=mix(c,g,in_);
  c*=mix(.26,1.,smoothstep(.0,.78,edge));                      // the round of the ball falls away into the dark
  c=film(c*1.12);c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.10);c=pow(c,vec3(1./2.2));
  return mix(mix(face,seam,in_),c,real);}
vec4 one(vec2 f,vec4 a,vec4 b){
  vec2 m=(f-a.xy);float D=a.z,g=b.y;vec3 v0=vec3(0,0,D),dir=normalize(vec3(m,-F));
  // outline while it is still the button's shape
  float R=F/sqrt(max(D*D-1.,1e-3)),cover=1.;
  low=mix(box.w,R,shape.x);
  if(shape.x<1.){vec2 hs=mix(box.zw,vec2(R),shape.x);float rr=mix(shape.y,min(hs.x,hs.y),shape.x);vec2 q=abs(m)-hs+rr;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-rr;cover=clamp(.5-sd,0.,1.);}
  mat3 M=pose(b.x,a.w,b.w);
  vec4 c=vec4(0);float side=m.x<0.?-1.:1.;
  for(int i=0;i<2;i++){
    if(i==1){if(g<=0.)break;side=-side;}
    vec3 q=v0-vec3(side*g,0,0);float bb=dot(q,dir),h=bb*bb-dot(q,q)+1.;
    if(h>0.){float t=-bb-sqrt(h);vec3 n=q+dir*t;
      if(t>0.&&(g<=0.||n.x*side>=0.)){
        float px=t/F/max(.25,dot(n,-dir));
        vec3 k=shade(transpose(M)*n,M,n,-dir,px,b.z,m);
        // the cut edge: a finger's width of dark rubber
        if(g>0.)k*=mix(.35,1.,smoothstep(0.,.03,n.x*side));
        float rim=smoothstep(0.,2.5/R*2.,h);
        return vec4(k*1.,1.)*cover*(g>0.?1.:rim);}
    }
  }
  // nothing there: only the shadow it throws
  float far=length(m-vec2(0,-.05*R))-R;
  float dark=.5*exp(-max(far,0.)/(R*.16))*b.z;
  if(g>0.&&length(m)<R){float gap=F*g/max(D-1.,.04);dark=.55*exp(-max(gap-abs(m.x),0.)/70.)*smoothstep(0.,.02,g)*(1.-smoothstep(.08,.28,g));}
  return vec4(0,0,0,dark*max(shape.x,0.));}
void main(){
  vec2 f=gl_FragCoord.xy;float j=hash(f+A.z*37.);vec4 s=vec4(0);const int S=11;
  for(int i=0;i<S;i++){float k=(float(i)+j)/float(S);s+=one(f,mix(A,B,k),mix(A2,B2,k));}
  s/=float(S);
  s.rgb+=(hash(f*1.7+B.z)-.5)*.028*s.a*B2.z;                      // film grain
  o=vec4(clamp(s.rgb,0.,s.a),s.a);}`,z=r=>{const a=e.createProgram();for(const[o,i]of[[e.VERTEX_SHADER,l],[e.FRAGMENT_SHADER,r]]){const s=e.createShader(o);if(e.shaderSource(s,i),e.compileShader(s),!e.getShaderParameter(s,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(s));e.attachShader(a,s)}return e.linkProgram(a),a};e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const d=1024,c=e.createTexture(),v=z(p);e.bindTexture(e.TEXTURE_2D,c),e.texStorage2D(e.TEXTURE_2D,11,e.RGBA8,d,d),e.bindFramebuffer(e.FRAMEBUFFER,e.createFramebuffer()),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,c,0),e.viewport(0,0,d,d),e.useProgram(v),e.uniform1f(e.getUniformLocation(v,"size"),d),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR);const A=z(w),b={},y=r=>b[r]??=e.getUniformLocation(A,r);return e.useProgram(A),{set(r){for(const[a,o]of Object.entries(r))Array.isArray(o)?e[`uniform${o.length}f`](y(a),...o):e.uniform1f(y(a),o)},draw(){e.viewport(0,0,f.width,f.height),e.drawArrays(e.TRIANGLES,0,3)},gl:e}};window.ballClick=f=>{const e=document.createElement("canvas"),l=document.createElement("div");let p,w,z=!1,d=!1;l.className="ball-click",l.setAttribute("aria-hidden","true"),l.inert=!0;try{p=leatherBall(e)}catch{}if(!p)return;const c=document.createElement("iframe");c.tabIndex=-1,c.setAttribute("scrolling","no"),c.src=f.href,c.onload=async()=>{try{w=c.contentDocument;const r=[...w.querySelectorAll("img[fetchpriority=high]")].filter(a=>a.offsetWidth);await Promise.allSettled([w.fonts.ready,...r.map(a=>(a.loading="eager",a.decode()))]),z=!!w.querySelector(".bkp")}catch{}};const v=document.createElement("span");l.append(c,e,v),document.body.append(l),A(),p.set({view:[e.width,e.height],shape:[1,0],box:[0,0,1,1],F:1e3,A:[0,0,9,0],B:[0,0,9,0],A2:[0,0,1,0],B2:[0,0,1,0],skin:[0,0,0],face:[0,0,0],seam:[0,0,0],rubber:[0,0,0],clear:[0,0,0,0]}),p.draw();function A(){const r=l.clientWidth,a=l.clientHeight,o=matchMedia("(pointer:coarse)").matches?1e6:17e5,i=Math.min(devicePixelRatio,2,Math.sqrt(o/(r*a)));return e.width=Math.round(r*i),e.height=Math.round(a*i),{w:r,h:a,k:i}}const b=r=>r.match(/[\d.]+/g).slice(0,3).map(a=>a/255),y=(r,a,o)=>(o=Math.max(0,Math.min(1,(o-r)/(a-r))),o*o*(3-2*o));return{get ready(){return z&&!d},reset(){d=!1,l.classList.remove("on")},play(r,a){d=!0;const{w:o,h:i,k:s}=A(),x=getComputedStyle(f),u=f.getBoundingClientRect(),_=f.offsetWidth*.4+51,R=.9*Math.max(o,i),I=Math.hypot(R/_,1),S=u.x+u.width/2,T=u.y+u.height/2,N=760;p.set({view:[e.width,e.height],F:R*s,box:[0,0,u.width/2*s,u.height/2*s],skin:b(x.getPropertyValue("--leather")),face:b(x.backgroundColor),seam:b(getComputedStyle(f.querySelector("svg")).stroke),rubber:b(x.getPropertyValue("--rubber")),clear:[2.68,.575,.45].map(n=>n*parseFloat(x.fontSize)*s).concat(x.boxShadow.includes("inset")?6*s:0)}),v.textContent=f.textContent,Object.assign(v.style,{font:x.font,letterSpacing:x.letterSpacing,color:x.color});const D=n=>{const E=n**1.12,g=.93+(I-.93)*Math.exp(-4.25*E),m=y(0,.5,n),t=1-y(0,.38,n),q=Math.max(0,n-.4)/.6;return{D:g,x:S+(o/2-S)*m,y:T+(i/2-T)*m,roll:2.5*E,tilt:-7*Math.PI/180*t,apart:.62*q**1.9,real:y(0,.12,n),spin:r*t}};let L,k,h=s,M=!1;const B=()=>{M||(M=!0,c.style.clipPath="none",e.style.visibility="hidden",v.style.opacity=0,a())};setTimeout(B,1200);const P=n=>{if(M)return;k&&n-k>27&&e.width>o*.6&&(h*=.65,e.width=Math.round(o*h),e.height=Math.round(i*h),p.set({view:[e.width,e.height],F:R*h,box:[0,0,u.width/2*h,u.height/2*h]})),k=n;const E=n-(L??=n),g=Math.min(1,E/N),m=D(Math.max(0,g-(7-4.5*y(.1,.45,g))/N)),t=D(g),q=1-(1-Math.min(1,g/.13))**2;p.set({A:[m.x*h,(i-m.y)*h,m.D,m.roll],B:[t.x*h,(i-t.y)*h,t.D,t.roll],A2:[m.tilt,m.apart,m.real,m.spin],B2:[t.tilt,t.apart,t.real,t.spin],shape:[q,parseFloat(x.borderRadius)*h]}),p.draw();const F=R/Math.sqrt(Math.max(t.D*t.D-1,.001)),U=Math.min(o,R*t.apart/Math.max(.03,t.D-1)+2);c.style.clipPath=t.apart>0?`inset(${Math.max(0,t.y-F*.98)}px ${Math.max(0,o-t.x-U)}px ${Math.max(0,i-t.y-F*.98)}px ${Math.max(0,t.x-U)}px)`:"inset(50%)";const C=F/_;if(v.style.opacity=Math.max(0,1-g/.12),v.style.transform=`translate(${t.x}px,${t.y}px) translate(-50%,-50%) scale(${C})`,l.classList.add("on"),g<.77)return requestAnimationFrame(P);B()};e.style.visibility="",requestAnimationFrame(P)}}};

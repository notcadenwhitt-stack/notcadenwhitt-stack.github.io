/* The campus map on the page. The words are real text; only the lights are drawn. Loaded by uniteus-page.js when the section is near. */
import * as M from './campus-core.js?v=4d5e0828';import {SIDE} from './labels.js?v=4d5e0828';
const {N,clamp,smooth,mix,colleges}=M,still=matchMedia('(prefers-reduced-motion:reduce)');
const LEAD=140,EACH=46,GLOW=170,NAMES=330,REST=230; // px of scroll: before the 2nd light, for each light, to the glow, to the names, and a rest at the end
export function start(sec){
  const run=sec.querySelector('.um-run'),stage=sec.querySelector('.um-stage'),cv=sec.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),num=sec.querySelector('.um-num'),word=sec.querySelector('.um-word'),now=sec.querySelector('.um-now'),ol=sec.querySelector('ol'),li=[...ol.children];
  const mk=(w,h)=>{const e=document.createElement('canvas');e.width=w;e.height=h;return e},P=M.makePoints(mk),G=M.sprites(mk),sh=new M.Show();
  let w,h,dpr,L,cam,far,vis=false,raf=0,t0=0,e2=0,pick=-1,shown='',end2=0,mode;
  // each name becomes a button, so a finger, a mouse or a keyboard can bring up its light
  const btn=li.map((l,i)=>{const b=document.createElement('button');b.type='button';b.append(...l.childNodes);l.append(b);b.addEventListener('click',()=>choose(i));b.addEventListener('focus',()=>choose(i));b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&choose(i));return b});
  function choose(i){pick=i;if(i>=0&&sh.on[i]>.5)sh.age[i]=.12;go()}
  function size(){
    const r=stage.getBoundingClientRect();w=r.width;h=r.height;L=M.LAYOUT(w,h);
    mode=w<600||(w<1000&&h>w*.8)?'list':w>=1000&&h>=480?'map':'below';sec.dataset.names=mode;
    if(mode==='list'&&!L.phone)L={...M.LAYOUT(500,h),box:{x:40,y:h*.24,w:w-80,h:h*.5},gap:6,dot:1.15,light:1.3};
    dpr=Math.min(devicePixelRatio||1,w<600?2.5:2);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cam=M.cameraPath(L.box,L);
    if(mode==='list'){const top=sec.querySelector('.um-head').getBoundingClientRect().bottom-r.top,rows=w<600?11:8,row=clamp((h-top-(w<600?245:300))/rows,18.5,w<600?24:34),list=rows*row,bot=h-14-list,line=34,mh=bot-line-top-6;
      sec.style.setProperty('--row',row+'px');sec.style.setProperty('--list',list+'px');sec.style.setProperty('--line',(bot-line+4)+'px');
      const z=Math.min((w+(w<600?2:-60))/908,mh/565);far={x:481,y:307,z,oy:top+4+mh/2}}
    else far=null;
    if(mode==='map'){const f=cam(N-1);li.forEach((l,i)=>{const [n,,x,y]=colleges[i],[d,dx,dy]=SIDE[n];l.style.left=L.box.x+L.box.w/2+(x-f.x)*f.z+(d==='l'?-dx:dx)+'px';l.style.top=L.box.y+L.box.h/2+(y-f.y)*f.z+dy-4.5+'px';l.dataset.side=d})}
    else li.forEach(l=>l.removeAttribute('style'));
    (mode==='below'?sec:stage).append(ol);if(still.matches)run.style.height='';else run.style.height=h+LEAD+EACH*(N-1)+GLOW+NAMES+REST+'px';
    go()}
  const view=()=>{const a=cam(sh.cam-1),k=smooth(e2),oy=L.box.y+L.box.h/2,ox=L.box.x+L.box.w/2;return far?{x:mix(a.x,far.x,k),y:mix(a.y,far.y,k),z:mix(a.z,far.z,k),ox:mix(ox,w/2,k),oy:mix(oy,far.oy,k)}:{...a,ox,oy}};
  function read(){if(still.matches)return {to:N,end:1,names:1};const s=stage.getBoundingClientRect().top-run.getBoundingClientRect().top;const a=(s-LEAD)/EACH;return {to:clamp(1+Math.max(0,a+1),1,N),end:s>LEAD+EACH*(N-1)+GLOW?1:0,names:s>LEAD+EACH*(N-1)+NAMES?1:0}}
  let last=1;
  function words(){
    const n=sh.last;if(n!==last){last=n;if(!sec.dataset.end)pick=-1}
    const i=pick>=0&&sh.on[pick]>.3?pick:n-1,id=n+'/'+i+'/'+end2+'/'+pick;if(id===shown)return;shown=id;
    num.textContent=n;word.textContent=n>1?'colleges':'college';
    const [nm,mo]=colleges[i];now.children[0].textContent=nm;now.children[1].textContent=mo;const b=now.children[0];b.style.setProperty('--k',1);if(mode==='list'){const x=b.getBoundingClientRect().width;b.style.setProperty('--k',Math.min(1,(w-(stage.getBoundingClientRect().right-sec.querySelector('.um-head').getBoundingClientRect().right)*2)/x))}
    sec.toggleAttribute('data-end',!!end2);sec.toggleAttribute('data-pick',pick>=0);btn.forEach((b,k)=>{b.toggleAttribute('data-on',k===(mode==='list'&&end2?i:pick));b.tabIndex=end2||mode==='below'?0:-1})}
  function paint(t){
    raf=0;const dt=Math.min(.05,t0?(t-t0)/1000:.016);t0=t;const g=read();end2=g.names;
    let busy;if(still.matches){sh.jump(N,1);e2=1;busy=false}else{busy=sh.step(dt,g.to,g.end);const d=g.names-e2;e2+=Math.sign(d)*Math.min(Math.abs(d),dt/.85);if(d)busy=true}
    const v=view();M.draw(c,P,G,{w,h,dpr,cam:v,ox:v.ox,oy:v.oy,on:sh.on,age:sh.age,end:sh.end,pick,gap:L.gap,dot:L.dot,light:L.light*(far?mix(1,.86,e2):1)});words();
    if(busy&&vis)raf=requestAnimationFrame(paint);else t0=0}
  function go(){if(!raf&&vis)raf=requestAnimationFrame(paint)}
  // a light under a finger or the mouse. The same spot again goes on to the next one near it
  let was=null;
  function at(e,reach,next){const r=stage.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,v=view();const near=colleges.map((q,i)=>[Math.hypot(v.ox+(q[2]-v.x)*v.z-x,v.oy+(q[3]-v.y)*v.z-y),i]).filter(a=>a[0]<reach&&sh.on[a[1]]>.5).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
    if(!near.length)return -1;if(next&&was&&Math.hypot(was.x-x,was.y-y)<14){was.k=(was.k+1)%near.length;return near[was.k]}was={x,y,k:0};return near[0]}
  cv.addEventListener('click',e=>choose(at(e,40,true)));
  cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const i=at(e,22);cv.style.cursor=i<0?'':'pointer';if(i!==pick&&(i>=0||pick>=0))choose(i)});
  stage.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&choose(-1));
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;go()}).observe(sec);
  addEventListener('scroll',go,{passive:true});still.addEventListener('change',size);
  let ow=0,oh=0;new ResizeObserver(()=>{const r=stage.getBoundingClientRect();if(Math.abs(r.width-ow)>.5||Math.abs(r.height-oh)>.5){ow=r.width;oh=r.height;size()}}).observe(stage);
  (document.fonts?.ready||Promise.resolve()).then(()=>size());sec.classList.add('ready')}

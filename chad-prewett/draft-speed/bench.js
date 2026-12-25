/* Measuring only: load a page in a frame of a real screen size, at a set connection, and read what happened. Type one of these and press Run:
   await sweep('before')                  every page, phone and computer, slow and normal
   await one('after/story/','phone','slow4g')
   await same('story/','laptop')          every element's computed style and place, before against after
   await shot('after/story/','window',600)   only the frame, for a picture */
const $=s=>document.querySelector(s),room=$('#room'),out=$('#out'),state=$('#state');
const SIZE={phone:[393,664],window:[1145,640],laptop:[1440,900]},PAGES=['','story/','speaking/','level-up/','uniteus/','watch/','book/','privacy/','terms/','accessibility/','404/'];
const say=(...a)=>{out.textContent+=a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')+'\n'},nap=ms=>new Promise(r=>setTimeout(r,ms));
const ask=m=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=e=>r(e.data);navigator.serviceWorker.controller.postMessage(m,[c.port2])});
const frame=(size)=>{const f=document.createElement('iframe'),[w,h]=Array.isArray(size)?size:SIZE[size];f.width=w;f.height=h;f.style.width=w+'px';f.style.height=h+'px';f.allow='autoplay';return f};
async function open(url,size,net='full',keep,mode,keeps){if(!keep)room.replaceChildren();await ask({net,mode,keeps});const f=frame(size);room.append(f);const t=performance.now();f.src=url;await new Promise(r=>f.onload=r);f.took=Math.round(performance.now()-t);return f}
const kb=n=>Math.round(n/1024);
async function one(page,size='phone',net='4g',o={}){if(!o.stay)sessionStorage.clear();const url=page+(o.q??(/^(before|after)\/$/.test(page)?'?intro=0':''));const f=await open(url,size,net,0,o.mode,o.keeps),w=f.contentWindow;
  await nap(o.wait??2500);const S=w.__speed,L=await ask({log:1}),sum=l=>kb(l.reduce((a,x)=>a+x.b,0)),pick=d=>L.filter(x=>d.includes(x.d));
  const r={page,size,net,first:S['first-contentful-paint'],main:S.lcp,what:S.what,use:Math.round(w.performance.timing.domContentLoadedEventEnd-w.performance.timing.navigationStart),load:Math.round(w.performance.timing.loadEventEnd-w.performance.timing.navigationStart),kb:sum(L),n:L.length,html:sum(pick(['iframe','document'])),css:sum(pick(['style'])),js:sum(pick(['script'])),font:sum(pick(['font'])),img:sum(pick(['image'])),cls:+S.cls.toFixed(4),tbt:Math.round(S.tbt),err:S.errors};
  if(o.scroll){const D=w.document.documentElement;for(let y=0;y<D.scrollHeight;y+=w.innerHeight*.5){w.scrollTo({top:y,behavior:'instant'});await nap(o.step??220)}await nap(700);const M=await ask({log:1});r.all=sum(M);r.allN=M.length;r.cls2=+S.cls.toFixed(4);r.shifts=S.shifts;r.tbt2=Math.round(S.tbt);r.err=S.errors;r.bad=M.filter(x=>x.s>=400).map(x=>x.u);r.out=[...new Set(M.filter(x=>x.out).map(x=>x.u.slice(0,60)))]}
  return r}
async function sweep(which,o={}){for(const p of o.pages||PAGES)for(const s of o.sizes||['phone','window'])for(const n of o.nets||['slow4g','4g']){state.textContent=which+' '+p+' '+s+' '+n;const r=await one(which+'/'+p,s,n,{scroll:n===(o.nets||['slow4g','4g']).at(-1)});say(r)}state.textContent='done'}
async function files(){return (await ask({log:1})).map(x=>kb(x.b)+' '+x.d+' '+x.u).join('\n')}
/* the same element in both copies, matched by tag, class and order. Addresses of files are left out on purpose */
const PROPS_OFF=/^(perspective-origin|transform-origin|-webkit-locale)$/;
const walk=D=>{const m=new Map(),go=(e,p)=>{const seen={};for(const c of e.children){if(/^(SCRIPT|STYLE|LINK|NOSCRIPT|SOURCE|TEMPLATE)$/.test(c.tagName))continue;const k=c.tagName+(c.id?'#'+c.id:'')+(c.getAttribute('class')?'.'+c.getAttribute('class').trim().split(/\s+/).filter(x=>x!=='in').sort().join('.'):'');seen[k]=(seen[k]||0)+1;const q=p+'>'+k+(seen[k]>1?'['+seen[k]+']':'');m.set(q,c);if(c.tagName!=='svg')go(c,q)}};go(D.body,'');return m};
const KNOWN=/end-name|#mirror/; // changed on purpose: the big name is a picture file now, and the mirror's cover is always in the page
const url=/url\([^)]*\)/g;
// what can't show is left out: hidden parts, <picture> wrappers, layout values on boxes that aren't a grid or a row, and the same thing said twice
const SAID_TWICE=/^(inset-|block-size|inline-size|margin-(block|inline)|padding-(block|inline)|border-(block|inline)|(max|min)-(block|inline)|aspect-ratio|text-wrap-mode)/,ROWS=/^(align-|justify-|flex-|column-gap|row-gap|grid-|order)/;
function styles(w,e,ps){const c=w.getComputedStyle(e,ps),r={};if(!ps&&(e.tagName==='PICTURE'||(e.closest('svg')&&e.tagName!=='svg')))return r;for(let p=e;p;p=p.parentElement)if(w.getComputedStyle(p).display==='none')return{display:'none'};const row=/flex|grid/.test(c.display);
  for(const k of c)if(!k.startsWith('--')&&!PROPS_OFF.test(k)&&!SAID_TWICE.test(k)&&(row||!ROWS.test(k)))r[k]=c.getPropertyValue(k).replace(url,'url()').replace(/\d+\.\d+/g,x=>(+x).toFixed(1));return r}
async function pair(page,size,o={}){room.replaceChildren();await ask({net:'full'});sessionStorage.clear();const q=o.q??(page===''?'?intro=0':''),F=[];for(const k of ['before','after']){const f=frame(size);room.append(f);f.src=k+'/'+page+q;await new Promise(r=>f.onload=r);F.push(f)}await nap(o.wait??3500);return F}
async function same(page,size='window',o={}){const F=await pair(page,size,o),W=F.map(f=>f.contentWindow);let bad=0;const tops=o.tops||[0,'all'];
  if(tops.includes('all'))for(const w of W){for(let y=0;y<w.document.documentElement.scrollHeight;y+=w.innerHeight*.5){w.scrollTo({top:y,behavior:'instant'});await nap(120)}w.scrollTo({top:0,behavior:'instant'})}
  await nap(1800);if(o.act){for(const w of W)await o.act(w);await nap(1200)}
  const [A,B]=W.map(w=>walk(w.document));for(const k of A.keys())if(!B.has(k)&&!KNOWN.test(k)){bad++;if(bad<30)say('  gone',k.slice(-140))}for(const k of B.keys())if(!A.has(k)&&!KNOWN.test(k)){bad++;if(bad<30)say('  new',k.slice(-140))}
  let n=0;const tally={};for(const [k,a] of A){const b=B.get(k);if(!b)continue;n++;const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect(),d=[];if(['x','y','width','height'].some(i=>Math.abs(ra[i]-rb[i])>.6))d.push('place '+['x','y','width','height'].map(i=>ra[i].toFixed(1)+'/'+rb[i].toFixed(1)).join(' '));
    for(const ps of [null,'::before','::after']){if(ps&&W[0].getComputedStyle(a,ps).content==='none'&&W[1].getComputedStyle(b,ps).content==='none')continue;const x=styles(W[0],a,ps),y=styles(W[1],b,ps);for(const i of new Set([...Object.keys(x),...Object.keys(y)]))if(x[i]!==y[i]&&!(parseFloat(x[i])&&Math.abs(parseFloat(x[i])-parseFloat(y[i]))<.6&&x[i].replace(/[\d.]+/g,'')===y[i].replace(/[\d.]+/g,'')))d.push((ps||'')+i+': '+(x[i]||'').slice(0,50)+' -> '+(y[i]||'').slice(0,50))}
    if(d.length){bad++;const key=d.join('; ').slice(0,300);(tally[key]=tally[key]||[]).push(k.slice(-90))}}
  let c=0,moved=0;for(const [d,ks] of Object.entries(tally)){if(/^place [^;]*$/.test(d)&&moved++>2)continue;if(c++>(o.max||10))break;say('  ',ks.length+'x',ks[0].slice(-60),'|',d.slice(0,220))}say((bad?'DIFFERENT ':'same ')+(page||'home')+' '+[].concat(size).join('x')+', '+n+' elements, '+bad+' differ, '+moved+' only moved, height '+W.map(w=>w.document.documentElement.scrollHeight).join('/'));room.replaceChildren();return bad}
async function shot(url,size,y=0,o={}){const f=await open(url+(url.match(/^(before|after)\/$/)?(o.q??'?intro=0'):''),size);const w=f.contentWindow;await nap(1500);if(y){for(let t=0;t<y;t+=200){w.scrollTo({top:t,behavior:'instant'});await nap(30)}w.scrollTo({top:y,behavior:'instant'})}await nap(o.wait??2500);if(o.act)await o.act(w);document.body.classList.toggle('bare',!o.bar);return f}
/* first visit, back later, and a click from another page, as one line of numbers each: first words, biggest thing, usable, all loaded, KB, requests, jumps, busy */
async function visits(page,size,net,o={}){const which=page.split('/')[0],line=r=>[r.first,r.main,r.use,r.load,r.kb,r.n,r.cls,r.tbt].join(','),mid=a=>a.sort((x,y)=>x.main-y.main)[a.length>>1],R={};
  const times=o.times||3,run={first:async()=>one(page,size,net,o),repeat:async()=>one(page,size,net,{...o,mode:'repeat'}),next:async()=>{await one(which+(/story/.test(page)?'/privacy/':'/story/'),size,'full',{wait:300});return one(page,size,net,{...o,mode:'next'})}};
  for(const k of o.kinds||['first','repeat','next']){const a=[];for(let i=0;i<times;i++)a.push(await run[k]());const m=mid(a);R[k]=m;say([page,size,net,k,line(m),m.what,m.err.length?JSON.stringify(m.err).slice(0,200):''].join(','))}return R}
document.addEventListener('keydown',e=>{if(e.key==='F2')document.body.classList.remove('bare')});
$('#go').onclick=async()=>{state.textContent='running';try{const r=await eval('(async()=>{'+$('#code').value+'\n})()');if(r!==undefined)say(r instanceof HTMLElement?'ok':r)}catch(e){say('stopped: '+e.message)}state.textContent='done'};
navigator.serviceWorker.register('sw.js').then(async()=>{await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));state.textContent='ready'});
// out of the way of page readers, so only the results are read
{const h=document.createElement('div'),s=h.attachShadow({mode:'closed'});document.body.append(h);s.innerHTML='<style>#room{position:relative;min-height:1000px}iframe{position:absolute;left:0;top:0;border:0;background:#fff}</style>';s.append(room)}

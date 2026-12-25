/* Measuring only. Serves /draft-speed/before/ from the live preview and /draft-speed/after/ from /draft-fast/, at the speed of a chosen connection.
   mode first: nothing kept. repeat: back after more than 10 minutes, so the browser asks about every file again (GitHub says keep for 10 minutes), one round trip each.
   next: a click from another page, connection open, files seen on the page before are free. keeps: the copy that keeps stamped files itself.
   Every file is fetched once and kept, so the real network never affects a run. Text counts at its gzip size, the way GitHub Pages sends it. */
const HERE=new URL('./',self.location).pathname,LIVE=new URL('../',self.location).pathname,KEEP='speed-files';
const NETS={full:{ms:0,kbps:0},cable:{ms:28,kbps:40000},'4g':{ms:60,kbps:9000},slow4g:{ms:150,kbps:1600}};
let net=NETS.full,mode='first',keeps=false,seen=new Set(),runs=0,log=[],queue=[],timer=0,last=0;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{const d=e.data,port=e.ports[0];
  if(d.net){net=NETS[d.net];mode=d.mode||'first';keeps=!!d.keeps;if(mode==='first')seen.clear();log=[];queue=[];runs++;port.postMessage('ok')}
  else if(d.log)port.postMessage(log);
  else if(d.clear)caches.delete(KEEP).then(()=>port.postMessage('ok'))});
const real=u=>{const p=u.pathname.slice(HERE.length);return p.startsWith('before/')?LIVE+p.slice(7):p.startsWith('after/')?LIVE+'draft-fast/'+p.slice(6):null};
const TEXT=/\.(html|css|js|json|svg|webmanifest)$|\/$/;
const gz=async b=>(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength;
async function file(path){const c=await caches.open(KEEP);let r=await c.match(path);
  if(!r){const f=await fetch(path,{cache:'no-store'}),b=await f.arrayBuffer(),h=new Headers({'content-type':f.headers.get('content-type')||'application/octet-stream','x-status':''+f.status});
    h.set('x-wire',''+((TEXT.test(path)?await gz(b):b.byteLength)+300));r=new Response(b,{headers:h});await c.put(path,r.clone())}
  return r}
// one shared line: what blocks the page goes first, photos share what's left
// every script here is defer or async, which browsers fetch late, like photos
const FIRST={document:0,iframe:0,style:0,script:2,font:1};
function pump(){timer=0;const now=performance.now();let room=net.kbps/8*(now-last);last=now;
  while(room>0&&queue.length){queue.sort((a,b)=>a.p-b.p||a.n-b.n);const top=queue.filter(q=>q.p===queue[0].p),share=Math.min(room/top.length,Math.min(...top.map(q=>q.left)));for(const q of top)q.left-=share;room-=share*top.length;
    for(const q of queue.filter(q=>q.left<=.5)){q.done()}queue=queue.filter(q=>q.left>.5)}
  if(queue.length)timer=setTimeout(pump,8)}
/* photos the page marks fetchpriority=high go with the type, as browsers do it */
const main=new Set();const marked=t=>{for(const m of t.match(/<picture.*?<\/picture>|<img[^>]*>|<link[^>]*>/gs)||[])if(m.includes('fetchpriority="high"'))for(const f of m.match(/[\w-]+\.(webp|avif|jpg)/g)||[])main.add(f)};
let count=0;const wire=(bytes,p)=>net.kbps?new Promise(done=>{if(!timer){last=performance.now();timer=setTimeout(pump,8)}queue.push({left:bytes,p,n:count++,done})}):Promise.resolve();
const rest=ms=>ms?new Promise(r=>setTimeout(r,ms)):Promise.resolve();
const PROBE=`<script>(()=>{const S=window.__speed={lcp:0,what:'',cls:0,shifts:[],long:0,tbt:0,errors:[]};const o=(type,f)=>{try{new PerformanceObserver(l=>l.getEntries().forEach(f)).observe({type,buffered:true})}catch(e){}};
o('paint',e=>S[e.name]=Math.round(e.startTime));o('largest-contentful-paint',e=>{S.lcp=Math.round(e.startTime);S.what=(e.url||'').split('/').pop().split('?')[0]||(e.element?e.element.tagName+' '+(e.element.textContent||'').trim().slice(0,30):'')});
o('layout-shift',e=>{if(e.hadRecentInput)return;S.cls+=e.value;S.shifts.push(e.value.toFixed(4)+' at '+Math.round(e.startTime)+' '+(e.sources||[]).slice(0,3).map(s=>s.node&&(s.node.className||s.node.nodeName)).join(','))});
o('longtask',e=>{S.long+=e.duration;S.tbt+=e.duration-50});
addEventListener('error',e=>S.errors.push(e.message||('did not load: '+(e.target.src||e.target.href||''))),true);addEventListener('unhandledrejection',e=>S.errors.push('promise: '+e.reason));
for(const k of ['error','warn']){const f=console[k];console[k]=(...a)=>{S.errors.push(k+': '+a.join(' '));f.apply(console,a)}}})()</script>`;
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin){log.push({u:u.href,b:0,d:e.request.destination,out:1});return}
  let path=real(u);if(path===null)return;const mine=runs,doc=e.request.mode==='navigate';if(doc&&!/\/$|\.html$/.test(path))path+='/';
  e.respondWith((async()=>{const r=await file(path);if(doc)marked(await r.clone().text());const b=+r.headers.get('x-wire'),s=+r.headers.get('x-status');
    log.push({u:u.pathname.slice(HERE.length),b,d:e.request.destination,s,t:Math.round(performance.now())});
    const had=seen.has(path),free=had&&!doc&&(mode==='next'||keeps),same=had&&mode==='repeat';seen.add(path);
    const trips=doc?(mode==='next'?1:4)+(!same&&b>14300?1:0):1,sent=free?0:same||e.request.method==='HEAD'?300:b;log.at(-1)&&(log.find(x=>x.u===u.pathname.slice(HERE.length)&&x.b===b).b=sent);
    const get=async()=>{if(free)return;await rest(net.ms*trips);await wire(sent,main.has(path.split('?')[0].split('/').pop())?1:FIRST[e.request.destination]??2)};
    await(doc&&same&&keeps?Promise.race([get(),rest(500)]):get());
    if(mine!==runs)return new Response('',{status:503});
    let body=r.body;const h=new Headers(r.headers);h.set('cache-control','no-store');
    if(doc){let t=await r.text();body=t.replace(/<head>/i,'<head>'+PROBE)}
    return new Response(body,{status:s,headers:h})})())});

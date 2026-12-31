// The offline copy. A saved page opens at once, and a fresh one is fetched behind it for next time.
// To switch this off for everyone, publish a sw.js whose only line is: self.registration.unregister()
const CACHE = 'alpha-f5171afb2353';
const PAGES = new Set(["/about/","/book/","/colleges/","/gallery/","/","/pricing/","/privacy/","/programs/bootcamps/","/programs/coaching/","/programs/curriculum/","/programs/","/programs/presentations/","/resources/","/schools/"]);
const SHELL = ["/about/","/book/","/colleges/","/gallery/","/","/pricing/","/privacy/","/programs/bootcamps/","/programs/coaching/","/programs/curriculum/","/programs/","/programs/presentations/","/resources/","/schools/","/_astro/BaseLayout.astro_astro_type_script_index_0_lang.uraQ_8cp.js","/_astro/ClipTheater.astro_astro_type_script_index_0_lang.BsBjgvMY.js","/_astro/IgProfile.astro_astro_type_script_index_0_lang.DQE86XY9.js","/_astro/LoopBanner.astro_astro_type_script_index_0_lang.CGPo6B2R.js","/_astro/MoneyStory.astro_astro_type_script_index_0_lang.Btl9j7os.js","/_astro/OrgRow.astro_astro_type_script_index_0_lang.BRjUHtnf.js","/_astro/ReelBand.astro_astro_type_script_index_0_lang.D7bHEtxJ.js","/_astro/Scheduler.astro_astro_type_script_index_0_lang.DfDIef5q.js","/_astro/SiteHeader.astro_astro_type_script_index_0_lang.DVQYFGYw.js","/_astro/captions.BnVMqXHJ.js","/_astro/figtree-italic-650.TH0QFqNM.woff2","/_astro/figtree.Wnk1J8o8.woff2","/_astro/gallery.astro_astro_type_script_index_0_lang.gU9cFBQA.js","/_astro/gelasio-700.CCm_nbNk.woff2"];
// The GitHub preview changes often, so there the newest page gets 1.5 seconds to arrive before the
// saved one is used. On the real site the saved page always opens at once.
const WAIT = location.hostname.endsWith('.github.io') ? 1500 : 0;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(SHELL.map((url) => cache.add(new Request(url, { cache: PAGES.has(url) ? 'reload' : 'default' }))))).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('alpha-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range')) return;

  if (request.mode === 'navigate') {
    if (!PAGES.has(url.pathname)) return;
    event.respondWith(caches.open(CACHE).then(async (cache) => {
      const saved = await cache.match(url.pathname);
      const fresh = fetch(url.pathname, { cache: 'no-cache' }).then((response) => {
        if (response.ok && !response.redirected) cache.put(url.pathname, response.clone());
        return response;
      });
      if (!saved) return fresh;
      event.waitUntil(fresh.catch(() => {}));
      if (!WAIT) return saved;
      const late = new Promise((done) => setTimeout(() => done(saved), WAIT));
      return Promise.race([fresh.then((response) => (response.ok ? response : saved), () => saved), late]);
    }));
    return;
  }

  // File names under /_astro/ change whenever the file does, so a saved one is always right.
  if (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/money/')) {
    event.respondWith(caches.open(CACHE).then(async (cache) => {
      const saved = await cache.match(request);
      if (saved) return saved;
      const response = await fetch(request);
      if (response.ok && response.status === 200) event.waitUntil(cache.put(request, response.clone()));
      return response;
    }));
  }
});

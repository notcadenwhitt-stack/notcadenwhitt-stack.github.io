/* Keeps the site's files in the browser, so a second visit has them before the network answers. site.js switches it on once a page is in.
   Files with a stamp (?v=) never change, so the kept one is used. Pages are always asked for first. The kept page shows only when the network
   takes longer than WAIT or is gone, and the new one is kept for next time.
   To switch it off for good, publish this file with nothing in it but:  self.registration.unregister() */
const STORE = 'pages and files ' + self.registration.scope,
  WAIT = 300;
const stamped = (url) =>
  url.origin === location.origin && url.searchParams.has('v') && url.pathname.startsWith(new URL(self.registration.scope).pathname);
const put = async (request, answer) => {
  if (!answer.ok || answer.type !== 'basic') return;
  const store = await caches.open(STORE);
  // the old stamp of the same file goes
  for (const old of await store.keys(request, { ignoreSearch: true })) if (old.url !== request.url) await store.delete(old);
  await store.put(request, answer);
};

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(Promise.all([self.clients.claim(), self.registration.navigationPreload?.enable()])));

// The files a page had already loaded before this was switched on. They come from the browser's own store, not the network
self.addEventListener('message', (e) => {
  e.waitUntil(
    Promise.allSettled(
      e.data
        .filter((address) => stamped(new URL(address)))
        .map(async (address) => {
          const request = new Request(address);
          if (!(await caches.match(request))) await put(request, await fetch(request, { cache: 'force-cache' }));
        }),
    ),
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e,
    url = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('range')) return;
  if (stamped(url)) {
    e.respondWith(
      caches.match(request).then(async (kept) => {
        if (kept) return kept;
        const answer = await fetch(request);
        e.waitUntil(put(request, answer.clone()));
        return answer;
      }),
    );
  } else if (request.mode === 'navigate' && request.cache !== 'reload' && request.cache !== 'no-cache') {
    const page = url.origin + url.pathname,
      fresh = Promise.resolve(e.preloadResponse).then((early) => early || fetch(request)),
      saved = fresh.then((answer) => put(new Request(page), answer.clone())).catch(() => {});
    e.waitUntil(saved);
    e.respondWith(
      (async () => {
        const kept = await caches.match(page);
        if (!kept) return fresh;
        const slow = new Promise((r) => setTimeout(r, WAIT, kept));
        return Promise.race([fresh.catch(() => kept), slow]);
      })(),
    );
  }
});

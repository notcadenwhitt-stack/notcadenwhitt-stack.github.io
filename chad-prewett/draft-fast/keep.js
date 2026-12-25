// Draft only: takes the first version of this file, and all it kept, off any device that opened the draft before.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.delete('pages and files ' + self.registration.scope).then(() => self.registration.unregister())),
);

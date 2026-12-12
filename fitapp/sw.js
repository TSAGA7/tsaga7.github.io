const CACHE = 'fitapp-mxksx1oq';
const FILES = ["./","apple-touch-icon.png","assets/brand-Bjis7KIV.js","assets/index-4oYbt_M2.js","assets/index-D3Mz4UNV.js","assets/index-DpY_gZev.js","assets/index-_YTI7gSe.css","assets/pdf-Cn0TieeZ.js","assets/pdfRender-CR_YmjDI.js","assets/xlsx-CH25lIDt.js","icon-192.png","icon-512.png","index.html","manifest.webmanifest","muscle-groups/all.png","muscle-groups/arms.png","muscle-groups/back.png","muscle-groups/chest.png","muscle-groups/core.png","muscle-groups/glutes.png","muscle-groups/legs.png","muscle-groups/shoulders.png","world/index.html"];
self.addEventListener('install', (e) => {
  // Wait for «Обновить»: the open version keeps its cache until the user confirms.
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => fetch(new Request(f, { cache: 'reload' })).then((r) => { if (!r.ok) throw new Error(f); return c.put(f, r); })))));
});
self.addEventListener('message', (e) => {
  if (e.data === 'skip-waiting') self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('fitapp-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith(new URL('./world/', self.registration.scope).pathname)) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(e.request).catch(() => (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});

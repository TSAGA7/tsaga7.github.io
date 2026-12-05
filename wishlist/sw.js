const CACHE = "wishlist-f06af19dbd";
const FILES = ["./","apple-touch-icon.png?h=f50e5cd214","assets/CosmicUniverse3D-DNzhiIUk.js?h=1ebfa42cd8","assets/guest-share-tqFMZC0H.js?h=9edd3e3a02","assets/index-BArWlLL-.css?h=18a6b55bf9","assets/index-VYVsWs6R.js?h=70d81f0fbe","assets/onest-cyrillic-wght-normal-DayYxulF.woff2?h=0b4bfaa142","assets/onest-latin-ext-wght-normal-QAhDxQuo.woff2?h=4d76dc3243","assets/onest-latin-wght-normal-Dun_Rd-l.woff2?h=44aca66be9","assets/share-api-BW_4GJGT.js?h=5bce28e4a3","assets/wishlist-app-D6vd-eRh.css?h=3cc4e3ea37","assets/wishlist-app-DTUbr4B-.js?h=6498f4f942","favicon.svg?h=2609fdea0d","icon-192.png?h=b2ed224c70","icon-512.png?h=b52025a1ad","icon-maskable-512.png?h=7066fe2142","index.html?h=10f95e059c","manifest.webmanifest?h=0a19a5c719","placeholder-event.svg?h=62e09f3df8","placeholder-place.svg?h=09ae45ba23","placeholder-purchase.svg?h=1788fbda0e","placeholder-trip.svg?h=442426229b","placeholder-venue.svg?h=3f4382155b"];

async function fill(cache, file) {
  if (file.includes("?h=")) {
    const old = await caches.match(file);
    if (old) return cache.put(file, old);
  }
  const path = file.split("?")[0];
  const response = await fetch(new Request(path, { cache: "reload" }));
  if (!response.ok) throw new Error(path);
  return cache.put(file, response);
}

self.addEventListener("install", (event) => {
  // Wait for «Обновить»: the open version keeps its cache until the user confirms.
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(FILES.map((file) => fill(cache, file)))));
});

self.addEventListener("message", (event) => {
  if (event.data === "skip-waiting") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith("wishlist-") && key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  const scopePath = new URL("./", self.registration.scope).pathname;
  if (!url.pathname.startsWith(scopePath)) return;
  // Never cache the worker itself.
  if (url.pathname.endsWith("/sw.js")) return;

  event.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(event.request, { ignoreSearch: true, ignoreVary: true }).then((hit) => {
        if (hit) return hit;
        return fetch(event.request)
          .then((response) => {
            if (response.ok && url.pathname.includes("/assets/")) cache.put(event.request, response.clone());
            return response;
          })
          .catch(() => (event.request.mode === "navigate" ? cache.match("./") : Response.error()));
      }),
    ),
  );
});

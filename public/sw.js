
const CACHE = "fittrack-offline-v2";
const OFFLINE_ASSETS = ["/offline.html", "/theme.css"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(OFFLINE_ASSETS)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cachesToRemove = (await caches.keys()).filter((name) => name.startsWith("fittrack-offline-") && name !== CACHE);
    await Promise.all(cachesToRemove.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Cache only public styling and the static fallback.
  if (url.pathname === "/theme.css") {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match("/theme.css")));
  } else if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match("/offline.html")));
  }
});

const CACHE_NAME = "vero-launcher-v3";
const ASSETS = ["./manifest.json", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("vero-launcher-") && key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate" || (req.method === "GET" && url.pathname.endsWith(".html"))) {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }
  if (req.method === "GET") {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req)));
  }
});

const CACHE_NAME = "mx1-creator-v5";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./style-creator.css?v=5",
  "./style-validator.js?v=5",
  "./sty-engine.js?v=5",
  "./wav-rack.js?v=5",
  "./style-audio-engine.js?v=5",
  "./mx1-expansion-loader.js?v=5",
  "./style-creator.js?v=5",
  "./app.js?v=5"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

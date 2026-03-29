const coreCache = "rfofos-core-v1";
const runtimeCache = "rfofos-runtime-v1";

const coreAssets = [
  "/",
  "/fonte/",
  "/data/sections.json",
  "/data/entries.json",
  "/data/page-manifest.json",
  "/data/search-index.json",
  "/data/site-meta.json",
  "/manifest.webmanifest",
  "/icon.svg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(coreCache)
      .then((cache) => cache.addAll(coreAssets))
      .then(async () => {
        const response = await fetch("/data/page-manifest.json");
        const pages = await response.json();
        const lowTextAssets = pages
          .filter((page) => page.requiresReview)
          .map((page) => page.imagePath);
        const cache = await caches.open(coreCache);
        await cache.addAll(lowTextAssets);
      }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => ![coreCache, runtimeCache].includes(key))
          .map((key) => caches.delete(key)),
      ),
    ),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(event.request)
        .then((response) => {
          if (
            response.ok &&
            event.request.url.startsWith(self.location.origin)
          ) {
            const responseClone = response.clone();
            caches.open(runtimeCache).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }

          return response;
        })
        .catch(() =>
          caches.match("/") || new Response("Offline", { status: 503 }),
        );
    }),
  );
});

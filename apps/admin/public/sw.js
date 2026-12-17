const ADMIN_STATIC_CACHE = "okmart-admin-static-shell-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(ADMIN_STATIC_CACHE)
      .then((cache) =>
        cache.addAll([
          "/icons/admin-192.png",
          "/icons/admin-512.png",
          "/icons/admin-icon.svg",
        ]),
      ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== ADMIN_STATIC_CACHE)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Strictly cache immutable static shell bundles & icons ONLY.
  // Never cache HTML pages, customer PII, financial reports, payments, or auth responses.
  const isImmutableShellAsset =
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/");

  if (!isImmutableShellAsset) {
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((res) => {
          if (res.ok && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches
              .open(ADMIN_STATIC_CACHE)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return res;
        }),
    ),
  );
});

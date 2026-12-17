const STATIC_CACHE = "okmart-storefront-static-v1";
const PUBLIC_CACHE = "okmart-storefront-public-v1";
const MAX_PUBLIC_ENTRIES = 36;

const PRIVATE_OR_MUTATION_PREFIXES = [
  "/account",
  "/cart",
  "/checkout",
  "/login",
  "/register",
  "/verify",
  "/forgot-password",
  "/reset-password",
  "/track",
  "/invoice",
  "/cancel",
  "/return",
  "/substitution",
  "/api",
  "/dev-preview",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        cache.addAll([
          "/icons/icon-192.png",
          "/icons/icon-512.png",
          "/icons/icon.svg",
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
            .filter((key) => key !== STATIC_CACHE && key !== PUBLIC_CACHE)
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

function isPrivateOrBlockedPath(pathname) {
  return PRIVATE_OR_MUTATION_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/icons/") ||
    pathname.startsWith("/images/")
  );
}

function isPublicCatalogPage(pathname) {
  return (
    pathname === "/" ||
    pathname.startsWith("/categories") ||
    pathname.startsWith("/category/") ||
    pathname.startsWith("/brands") ||
    pathname.startsWith("/brand/") ||
    pathname.startsWith("/offers") ||
    pathname.startsWith("/product/")
  );
}

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    await cache.delete(keys[0]);
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isPrivateOrBlockedPath(url.pathname)) return;

  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok && res.status === 200 && res.type === "basic") {
              const copy = res.clone();
              caches
                .open(STATIC_CACHE)
                .then((c) => c.put(request, copy))
                .catch(() => {});
            }
            return res;
          }),
      ),
    );
    return;
  }

  if (isPublicCatalogPage(url.pathname)) {
    // Always prefer live network so production demo-gating & fresh stock stay authoritative.
    event.respondWith(
      fetch(request)
        .then((res) => {
          const cc = (res.headers.get("cache-control") || "").toLowerCase();
          if (
            res.ok &&
            res.status === 200 &&
            res.type === "basic" &&
            !cc.includes("no-store") &&
            res.headers.get("x-okmart-demo-blocked") !== "1"
          ) {
            const copy = res.clone();
            caches
              .open(PUBLIC_CACHE)
              .then(async (cache) => {
                await cache.put(request, copy);
                await trimCache(PUBLIC_CACHE, MAX_PUBLIC_ENTRIES);
              })
              .catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(request)),
    );
  }
});

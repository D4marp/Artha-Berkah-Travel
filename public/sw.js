// Service worker Artha Berkah Travel.
// Halaman: selalu ambil yang terbaru, simpanan hanya dipakai saat tidak ada koneksi (harga tidak boleh basi).
// Halaman staf dan API tidak pernah disimpan.
const PAGES = "halaman-v1";
const ASSETS = "aset-v1";
const MAX_ASSETS = 150;
const PRECACHE = ["/", "/armada", "/kontak", "/offline"];
const PRIVATE = /^\/(api|dashboard|login|daftar)(\/|$)/;
const isAsset = (path) => path.startsWith("/_next/static/") || path === "/_next/image" || /\.(svg|png|jpg|webp|avif|woff2)$/.test(path);
const loose = { ignoreVary: true };

async function save(cacheName, key, response) {
  if (!response.ok || response.type !== "basic" || response.redirected) return;
  const cache = await caches.open(cacheName);
  await cache.put(key, response);
}

async function trim() {
  const cache = await caches.open(ASSETS);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_ASSETS)).map((k) => cache.delete(k)));
}

async function saveAssets(urls) {
  await Promise.allSettled(urls.map(async (url) => {
    if (await caches.match(url, loose)) return;
    await save(ASSETS, url, await fetch(url, { headers: { Accept: "image/avif,image/webp,*/*" } }));
  }));
  await trim();
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const assets = new Set();
    await Promise.all(PRECACHE.map(async (path) => {
      const response = await fetch(path, { cache: "no-cache" });
      const html = await response.clone().text();
      for (const [url] of html.matchAll(/\/_next\/static\/[\w./~-]+\.(?:js|css|woff2)/g)) assets.add(url);
      await save(PAGES, path, response);
    }));
    await saveAssets([...assets, "/logo.svg"]);
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== PAGES && name !== ASSETS) await caches.delete(name);
    await self.clients.claim();
  })());
});

// Berkas yang sudah dimuat sebelum service worker aktif, dikirim oleh halaman.
self.addEventListener("message", (event) => {
  if (!Array.isArray(event.data?.assets)) return;
  const urls = event.data.assets.filter((u) => { const url = new URL(u, self.location.origin); return url.origin === self.location.origin && isAsset(url.pathname); });
  event.waitUntil(saveAssets(urls));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || PRIVATE.test(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        event.waitUntil(save(PAGES, url.pathname, response.clone()));
        return response;
      } catch {
        const pages = await caches.open(PAGES);
        return (await pages.match(url.pathname, loose)) || (await pages.match("/offline", loose)) || Response.error();
      }
    })());
    return;
  }

  if (isAsset(url.pathname)) {
    event.respondWith((async () => {
      const cached = await caches.match(request, loose);
      // Berkas _next/static berhash, isinya tidak pernah berubah. Gambar lain disegarkan di belakang layar.
      if (cached && url.pathname.startsWith("/_next/static/")) return cached;
      const fresh = fetch(request).then((response) => {
        event.waitUntil(save(ASSETS, request, response.clone()));
        return response;
      });
      if (!cached) return fresh;
      event.waitUntil(fresh.catch(() => {}));
      return cached;
    })());
  }
});

// sw.js — AstroChart PWA Service Worker（build-pwa.mjs 產出，勿直接修改）
const CACHE = 'astrochart-v1.9.34';
const PRECACHE = ['./', './index.html', './manifest.json',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 快取優先：命中即回；否則走網路並寫入快取；兩者皆失敗時回退 index.html。
// 注意：不用 ignoreSearch——帶 query 的請求（例如未來名人查詢的 SPARQL 參數）
// 若忽略查詢字串會互相快取碰撞，改用完整 URL 精準比對。
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((hit) => {
      if (hit) return hit;
      return fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          return res;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});

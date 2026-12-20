const CACHE = 'price-pwa-v18';
const FILES = ['./', './index.html', './manifest.json', './data.enc.json', './estedad-arabic.woff2', './estedad-latin.woff2', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// data.json: اول شبکه (برای قیمت‌های جدید)، اگر نبود از کش
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.pathname.endsWith('/data.enc.json')) {
    // فقط پاسخ سالم ذخیره می‌شود؛ اگر سایت در دسترس نبود یا خطا داد، آخرین لیست سالمِ ذخیره‌شده استفاده می‌شود
    e.respondWith(fetch(e.request).then(r => {
      if (!r.ok) return caches.match(e.request, { ignoreSearch: true }).then(c => c || r);
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});

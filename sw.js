const CACHE_NAME = 'bkc-bus-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/busicon192.png',
  '/busicon512.png',
  '/ad_image.png'
];

// インストール時に初期データをキャッシュ
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(urlsToCache);
      })
  );
});

// 古いキャッシュを削除
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// ネットワーク優先（Network First）戦略
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // ネットワークから最新データが取れたら、キャッシュを上書きして返す
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const responseToCache = response.clone();
        caches.open(CACHE_NAME)
          .then((cache) => {
            cache.put(event.request, responseToCache);
          });
        return response;
      })
      .catch(() => {
        // オフライン（圏外）の場合は、保存してあるキャッシュを返す
        return caches.match(event.request);
      })
  );
});

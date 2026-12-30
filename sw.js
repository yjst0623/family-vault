const CACHE = 'family-vault-v14';
const ASSETS = [
  './index.html',
  './manifest.json',
  './icons/apple-touch-icon.png',
  './icons/icon-192-v2.png',
  './icons/icon-512-v2.png',
];

// インストール時：必要ファイルをキャッシュ
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS))
  );
  self.skipWaiting();
});

// 古いキャッシュを削除（同じドメインのほかのアプリのものは消さない）
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('family-vault-') && k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// リクエスト：ネットワーク優先、オフライン時はキャッシュ
self.addEventListener('fetch', e => {
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});

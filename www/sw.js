/* 离线缓存：浏览器 PWA 兜底。
   Android APK 内资源本来就在本地 assets，不需要 SW 缓存；早期版本的缓存优先策略
   会导致升级 APK 后仍执行旧 app.js，因此这里改为网络优先并在激活时注销自身。 */
var CACHE = 'eda-v4';
var FILES = [
  './', './index.html', './styles.css', './app.js', './data.js',
  './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
      // 清掉历史缓存后注销自己，避免旧 SW 继续控制页面、喂旧版 JS
      .then(function () { return self.registration.unregister(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      return res;
    }).catch(function () {
      return caches.match(e.request).then(function (hit) { return hit || caches.match('./index.html'); });
    })
  );
});

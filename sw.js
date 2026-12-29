/* sw.js — 圏外でも開けるようにする部分
   ファイルを直したら CACHE_NAME の数字を1つ上げてください（v1 → v2） */
const PREFIX = 'setouchi-trip-';
const CACHE_NAME = PREFIX + 'v2';
const ASSETS = ['./', './index.html', './style.css', './data.js', './maps.js', './scenes.js', './app.js', './manifest.json', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
// 自分の古い保存だけを消す（同じアドレスにある他のアプリの保存は消さない）
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
// まず新しいものを取りに行き、3秒で届かなければ保存したものを使う
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE_NAME);
    const saved = await c.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!saved) return fresh.catch(() => c.match('./index.html'));
    fresh.catch(() => {});
    return Promise.race([fresh.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 3000))]);
  })());
});

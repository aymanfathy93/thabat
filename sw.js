var V = 'thabat-1', FILES = ['./', 'index.html', 'style.css', 'config.js', 'stats.js', 'charts.js', 'report.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'badge.png', 'xlsx.mini.min.js', 'f-arabic-400.woff2', 'f-arabic-500.woff2', 'f-arabic-700.woff2', 'f-latin-400.woff2', 'f-latin-500.woff2', 'f-latin-700.woff2'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FILES); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) { // الشبكة أولًا ثم النسخة المحفوظة
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); } return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); }); }));
});
function kv(mode, f) { return new Promise(function (ok, no) { var r = indexedDB.open('thabat', 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onerror = no; r.onsuccess = function () { var q = f(r.result.transaction('kv', mode).objectStore('kv')); q.onsuccess = function () { ok(q.result); }; q.onerror = no; }; }); }
self.addEventListener('push', function (e) {
  e.waitUntil(kv('readonly', function (s) { return s.get('auth'); }).then(function (a) {
    if (!a) throw 0;
    return fetch(a.api, { method: 'POST', body: JSON.stringify({ a: 'pull', t: a.token, d: { since: a.since } }) }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok || !r.d.length) throw 0; a.since = r.d[r.d.length - 1].id; var by = {}; r.d.forEach(function (n) { by[n.tag] = n; });
      return kv('readwrite', function (s) { return s.put(a, 'auth'); }).then(function () { return Promise.all(Object.keys(by).map(function (k) { var n = by[k]; return self.registration.showNotification(n.title, { body: n.body, tag: n.tag, renotify: true, requireInteraction: !!n.sticky, icon: 'icon-192.png', badge: 'badge.png', dir: 'rtl', lang: 'ar', vibrate: [200, 100, 200], data: { url: n.url } }); })); });
    });
  }).catch(function () { return self.registration.showNotification('ثبات', { body: 'عندك مطلوب جديد، افتح التطبيق', tag: 'x', icon: 'icon-192.png', badge: 'badge.png', dir: 'rtl', data: { url: '#/home' } }); })
    .then(function () { return self.clients.matchAll({ type: 'window' }); }).then(function (c) { c.forEach(function (x) { x.postMessage('sync'); }); }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var u = (e.notification.data || {}).url || '#/home';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (c) { if (c.length) { c[0].postMessage({ go: u }); return c[0].focus(); } return self.clients.openWindow('index.html' + u); }));
});

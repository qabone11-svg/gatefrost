/* Gatefrost Service Worker: App-Installation, Offline-Fallback und Push-Nachrichten.
   Seiten werden immer zuerst frisch aus dem Netz geladen, damit Updates sofort ankommen. */
const CACHE = 'gatefrost-v2';
const CORE = ['./Gatefrost7.html', './frost.js', './manifest.json', './img/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('./Gatefrost7.html'))));
});
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Gatefrost', body: e.data ? e.data.text() : '' }; }
  const opt = { body: d.body || '', icon: 'img/icon-192.png', badge: 'img/icon-192.png', tag: d.tag || undefined, data: { url: './Gatefrost7.html', tag: d.tag || '' } };
  if (/^chat-/.test(d.tag || '')) opt.renotify = true; // jede Chat-Markierung meldet sich neu
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'Gatefrost', opt),
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ gf: 'push', tag: d.tag || '' }))).catch(() => {})
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const m = /^chat-([wg])$/.exec((e.notification.data && e.notification.data.tag) || '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if ('focus' in c) { if (m) c.postMessage({ gf: 'chat', ch: m[1] }); return c.focus(); } }
    return self.clients.openWindow('./Gatefrost7.html' + (m ? '#chat-' + m[1] : ''));
  }));
});

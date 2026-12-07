/* Compendi d'Enginyeria Tèrmica · service worker */
var V = 'compendi-v6';
var SHELL = ['./', 'index.html', 'css/app.css', 'js/figs-core.js', 'js/figs-a.js', 'js/figs-b.js', 'js/figs-c.js', 'js/sims.js', 'js/app.js', 'data/manual.json', 'manifest.json', 'js/formules.js', 'icons/icon-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.indexOf('workers.dev') >= 0 || u.hostname.indexOf('youtube') >= 0) return;
  var same = u.origin === location.origin, fonts = /fonts\.(googleapis|gstatic)\.com|ytimg\.com/.test(u.hostname);
  if (!same && !fonts) return;
  // xarxa primer per al contingut propi (sempre l'última versió), memòria si no hi ha connexió
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok || r.type === 'opaque') { var cp = r.clone(); caches.open(V).then(function (c) { c.put(e.request, cp); }); }
    return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); }); }));
});

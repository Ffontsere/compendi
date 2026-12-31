/* Compendi d'Enginyeria Tèrmica · service worker */
var V = 'compendi-v42';
var SHELL = ['./', 'index.html', 'css/app.css', 'js/figs-core.js', 'js/figs-a.js', 'js/figs-b.js', 'js/figs-c.js', 'js/sims.js', 'js/formules.js', 'js/gen.js', 'js/diag.js', 'js/veu.js', 'js/audio.js', 'js/correu.js', 'js/app.js', 'data/manual.json', 'manifest.json',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.svg', 'icons/favicon-32.png'];
self.addEventListener('install', function (e) {
  // cache: 'reload' perquè la versió nova no surti de la memòria HTTP del navegador
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.indexOf('workers.dev') >= 0 || u.hostname.indexOf('youtube') >= 0) return;
  if (/\/audio\//.test(u.pathname)) return;
  var same = u.origin === location.origin, fonts = /fonts\.(googleapis|gstatic)\.com|ytimg\.com/.test(u.hostname);
  if (!same && !fonts) return;
  // memòria primer (s'obre a l'instant encara que la cobertura sigui dolenta) i actualització en segon pla
  var put = Promise.resolve();
  var net = fetch(e.request).then(function (r) {
    if (r.ok || r.type === 'opaque') { var cp = r.clone(); put = caches.open(V).then(function (c) { return c.put(e.request, cp); }); }
    return r;
  });
  e.waitUntil(net.then(function () { return put; }, function () {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (m) {
    return m || net.catch(function () { return e.request.mode === 'navigate' ? caches.match('index.html') : Response.error(); });
  }));
});

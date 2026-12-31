/* Àudios pregenerats (veu de Gemini) per a lliçons i preguntes, en català.
   audio/index.json diu quins n'hi ha; es poden descarregar al mòbil per escoltar sense connexió.
   Si un clip no existeix, el mode veu continua amb la veu del navegador (veu.js). */
(function () {
  var CACHE = 'compendi-audio', IDX = 'audio/index.json';
  var AUD = window.AUD = { idx: null, ok: !!(window.caches && window.Audio) };

  function ent(id) { var c = AUD.idx && AUD.idx.clips; return c && c[id] || null; }
  AUD.has = function (id) { return !!ent(id); };
  AUD.count = function () { return AUD.idx ? Object.keys(AUD.idx.clips || {}).length : 0; };
  AUD.bytes = function () { var n = 0, c = (AUD.idx && AUD.idx.clips) || {}; for (var k in c) n += c[k].b || 0; return n; };
  AUD.seconds = function () { var n = 0, c = (AUD.idx && AUD.idx.clips) || {}; for (var k in c) n += c[k].d || 0; return n; };

  // l'índex es baixa sempre de la xarxa i se'n guarda una còpia per quan no hi hagi connexió
  AUD.load = function () {
    var net = fetch(IDX, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw 0;
      var cp = r.clone();
      return r.json().then(function (j) { if (AUD.ok) caches.open(CACHE).then(function (c) { c.put(IDX, cp); }).catch(function () {}); return j; });
    });
    var loc = function () { return AUD.ok ? caches.open(CACHE).then(function (c) { return c.match(IDX); }).then(function (m) { if (!m) throw 0; return m.json(); }) : Promise.reject(); };
    AUD.ready = net.catch(loc).then(function (j) { AUD.idx = j && j.clips ? j : null; }, function () { AUD.idx = null; }).then(function () { return AUD; });
    return AUD.ready;
  };

  // URL reproduïble d'un clip: del cache si s'ha descarregat; si no, directa de la xarxa
  AUD.src = function (id) {
    var e = ent(id);
    if (!e) return Promise.reject();
    if (!AUD.ok) return Promise.resolve(e.f);
    return caches.open(CACHE).then(function (c) { return c.match(e.f); }).then(function (m) {
      return m ? m.blob().then(function (b) { return URL.createObjectURL(b); }) : e.f;
    }, function () { return e.f; });
  };
  AUD.release = function (u) { if (u && u.indexOf('blob:') === 0) URL.revokeObjectURL(u); };

  // quants clips (i bytes) ja són al mòbil
  AUD.stats = function () {
    if (!AUD.ok || !AUD.idx) return Promise.resolve({ n: 0, b: 0, tot: AUD.count() });
    var clips = AUD.idx.clips;
    return caches.open(CACHE).then(function (c) { return c.keys(); }).then(function (ks) {
      var have = {}; ks.forEach(function (k) { have[new URL(k.url).pathname.replace(/^.*?\/(audio\/.*)$/, '$1')] = 1; });
      var n = 0, b = 0; for (var id in clips) if (have[clips[id].f]) { n++; b += clips[id].b || 0; }
      return { n: n, b: b, tot: Object.keys(clips).length };
    });
  };
  // descarrega els clips que falten, de 3 en 3; onP(fets, total)
  AUD.download = function (onP, stop) {
    if (!AUD.ok || !AUD.idx) return Promise.resolve(0);
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    var clips = AUD.idx.clips, ids = Object.keys(clips), done = 0, fail = 0, i = 0;
    return caches.open(CACHE).then(function (c) {
      function one() {
        if (i >= ids.length || (stop && stop())) return Promise.resolve();
        var e = clips[ids[i++]];
        return c.match(e.f).then(function (m) {
          if (m) return;
          return fetch(e.f).then(function (r) { if (!r.ok) throw 0; return c.put(e.f, r); }).catch(function () { fail++; });
        }).then(function () { done++; if (onP) onP(done, ids.length); return one(); });
      }
      return Promise.all([one(), one(), one()]).then(function () { return fail; });
    });
  };
  // esborra els clips que ja no són a l'índex (text canviat) o tots si all
  AUD.clear = function (all) {
    if (!AUD.ok) return Promise.resolve();
    if (all) return caches.delete(CACHE).then(function () { return AUD.load(); });
    var keep = {}; if (AUD.idx) for (var k in AUD.idx.clips) keep[AUD.idx.clips[k].f] = 1; keep[IDX] = 1;
    return caches.open(CACHE).then(function (c) {
      return c.keys().then(function (ks) { return Promise.all(ks.map(function (r) { var p = new URL(r.url).pathname.replace(/^.*?\/(audio\/.*)$/, '$1'); return keep[p] ? 0 : c.delete(r); })); });
    });
  };
  // a l'HTML únic (file://) no hi ha àudios
  if (/^https?:/.test(location.protocol)) AUD.load(); else AUD.ready = Promise.resolve(AUD);
})();

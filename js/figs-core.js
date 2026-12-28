/* Manual Tècnic · biblioteca de gràfics SVG (nucli)
   Cada figura és una funció que retorna un SVG. Colors: vermell impulsió, blau retorn, verd AFS. */
(function () {
  'use strict';
  var C = {
    imp: '#e0473f', ret: '#3a7fd0', afs: '#1d9e75', acs: '#d98b1a', teal: '#2a8a78', dk: '#1d6458',
    ink: '#172b24', mut: '#6b7f78', ln: '#c3ccd0', pale: '#eef3f1', fill: '#ffffff', y: '#e8a317',
    ref: '#8e5bb5', hot: '#f6d7d5', cold: '#d7e6f7', gr: '#e7f4ee'
  };
  var FIG = { lang: 'ca', C: C, F: {}, crop: {} };
  // FIG.crop: retall vertical de cada figura [y, alçada], generat per dev/fig_crop.py
  /*CROP*/FIG.crop = {"energia":[23,215],"contracorrent":[15,265],"joule":[19,281],"vas":[22,244],"equilibrat":[24,214],"regdp":[32,255],"picv":[23,201],"condensacio":[23,252],"cop":[23,259],"legionella":[30,199],"xarxa":[14,243],"plaques":[18,208],"uta":[21,185],"comptador":[53,192],"rang":[39,159],"trama":[30,164],"gateway":[32,166],"mbus":[42,176],"lectura":[2,208],"polsos":[29,170],"rite":[37,148],"diagnosi":[22,196]};/*FIN*/
  function T(ca, es) { return FIG.lang === 'es' ? es : ca; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var DEFS = ['ink', 'imp', 'ret', 'teal', 'mut', 'acs', 'afs', 'ref'].map(function (k) {
    return '<marker id="ar-' + k + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + C[k] + '"/></marker>';
  }).join('');
  function svg(w, h, body, label) {
    body = '<g font-family="IBM Plex Sans,Segoe UI,sans-serif">' + body + '</g>';
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(label || '') + '" class="fsvg"><defs>' + DEFS + '</defs>' + body + '</svg>';
  }
  function shade(hex) { // versió més fosca d'un color #rrggbb
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, k = .72;
    return '#' + [r, g, b].map(function (v) { return ('0' + Math.round(v * k).toString(16)).slice(-2); }).join('');
  }
  // canonada amb flux animat (la direcció del path és la del flux)
  function P(d, c, w, flow) {
    // canonada: traç sòlid i fletxes de sentit (estil esquema de principi)
    w = Math.max(2.6, (w || 6) * 0.6);
    // carcassa fosca sota el color: la canonada es llegeix com a tub, no com a línia
    var s = '<path d="' + d + '" fill="none" stroke="' + shade(c) + '" stroke-width="' + (w + 2.2).toFixed(1) + '" stroke-linecap="butt" stroke-linejoin="miter"/>' +
      '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w.toFixed(1) + '" stroke-linecap="butt" stroke-linejoin="miter"/>';
    if (flow === false) return s;
    var pts = [], re = /([ML])\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, m;
    while ((m = re.exec(d))) pts.push([+m[2], +m[3]]);
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy);
      if (len < 46) continue;
      var mx = a[0] + dx / 2, my = a[1] + dy / 2, ang = Math.atan2(dy, dx) * 180 / Math.PI, k = w * 1.35 + 2.2;
      s += '<path d="M' + (-k) + ',' + (-k) + ' L' + k + ',0 L' + (-k) + ',' + k + ' z" fill="' + shade(c) + '" stroke="#fff" stroke-width="1.2" transform="translate(' + mx.toFixed(1) + ' ' + my.toFixed(1) + ') rotate(' + ang.toFixed(0) + ')"/>';
    }
    return s;
  }
  function L(x1, y1, x2, y2, c, w, o) {
    o = o || {};
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || C.ink) + '" stroke-width="' + (w || 1.5) + '"' +
      (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + (o.mk ? ' marker-end="url(#ar-' + o.mk + ')"' : '') + (o.mks ? ' marker-start="url(#ar-' + o.mks + ')"' : '') + '/>';
  }
  function A(x1, y1, x2, y2, k, w, dash) { return L(x1, y1, x2, y2, C[k || 'ink'], w || 1.6, { mk: k || 'ink', dash: dash }); }
  function t(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 13) + '" fill="' + (o.c || C.ink) + '" text-anchor="' + (o.a || 'middle') + '" font-weight="' + Math.min(o.w || 400, 700) + '"' +
      (o.it ? ' font-style="italic"' : '') + (o.ls ? ' letter-spacing="' + o.ls + '"' : '') + (o.halo ? ' stroke="#fff" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke"' : '') + (o.mono ? ' font-family="IBM Plex Mono,monospace"' : '') + (o.rot ? ' transform="rotate(' + o.rot + ' ' + x + ' ' + y + ')"' : '') + '>' + esc(s) + '</text>';
  }
  function R(x, y, w, h, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 2 : Math.min(o.r, 4)) + '" fill="' + (o.f || C.fill) + '" stroke="' + (o.s || C.ink) + '" stroke-width="' + (o.w || 1.5) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + '/>';
  }
  function circ(x, y, r, o) { o = o || {}; return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (o.f || C.fill) + '" stroke="' + (o.s || C.ink) + '" stroke-width="' + (o.w || 1.5) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + '/>'; }
  // bomba: cercle amb triangle; dir = angle de sortida (0 = dreta)
  function pump(x, y, r, dir) {
    // símbol ISO: cercle amb triangle ple que toca la circumferència i apunta a la sortida
    r = r || 15; dir = dir || 0;
    var a = r * .5, c = r * .866;
    return '<g transform="rotate(' + dir + ' ' + x + ' ' + y + ')">' + circ(x, y, r, { f: '#fff', w: 2 }) +
      '<path d="M' + (x + r) + ',' + y + ' L' + (x - a) + ',' + (y - c) + ' L' + (x - a) + ',' + (y + c) + ' z" fill="' + C.ink + '"/></g>';
  }
  // vàlvula de tall (dos triangles); rot en graus
  function valve(x, y, o) {
    o = o || {}; var s = o.s || 9, c = o.c || C.ink, f = o.f || '#fff';
    return '<g transform="rotate(' + (o.rot || 0) + ' ' + x + ' ' + y + ')"><path d="M' + (x - s) + ',' + (y - s * .8) + ' L' + (x + s) + ',' + (y + s * .8) + ' L' + (x + s) + ',' + (y - s * .8) + ' L' + (x - s) + ',' + (y + s * .8) + ' z" fill="' + f + '" stroke="' + c + '" stroke-width="1.6"/></g>';
  }
  // vàlvula de 3 vies (ISO): dues vies horitzontals A/AB i la tercera, B, per sota
  function valve3(x, y, o) {
    o = o || {}; var s = o.s || 11, k = s * .8, c = o.c || C.ink;
    function tri(p) { return '<path d="M' + p.join(' L') + ' z" fill="#fff" stroke="' + c + '" stroke-width="1.6" stroke-linejoin="round"/>'; }
    return tri([(x - s) + ',' + (y - k), x + ',' + y, (x - s) + ',' + (y + k)]) + tri([(x + s) + ',' + (y - k), x + ',' + y, (x + s) + ',' + (y + k)]) +
      tri([(x - k) + ',' + (y + s + 2), x + ',' + (y + 2), (x + k) + ',' + (y + s + 2)]);
  }
  function act(x, y, lab) { // actuador sobre vàlvula
    return L(x, y - 6, x, y - 18, C.ink, 1.5) + R(x - 10, y - 30, 20, 12, { r: 2, f: C.pale }) + (lab ? t(x, y - 34, lab, { s: 10, c: C.mut }) : '');
  }
  function hx(x, y, w, h) { // intercanviador de plaques
    var z = '', n = 6, i, step = w / n;
    for (i = 0; i <= n; i++) z += (i ? ' L' : 'M') + (x + i * step) + ',' + (i % 2 ? y + h - 6 : y + 6);
    return R(x, y, w, h, { f: '#fff', w: 2 }) + '<path d="' + z + '" fill="none" stroke="' + C.mut + '" stroke-width="1.5"/>';
  }
  function gauge(x, y, lab, ang) {
    ang = ang == null ? -30 : ang;
    var rad = ang * Math.PI / 180, nx = x + 9 * Math.cos(rad), ny = y + 9 * Math.sin(rad);
    return circ(x, y, 12, { f: '#fff', w: 1.6 }) + L(x, y, nx, ny, C.imp, 2) + (lab ? t(x, y - 17, lab, { s: 11, mono: 1 }) : '');
  }
  function probe(x, y, l, c) { return circ(x, y, 9, { f: c || '#fff', s: C.dk, w: 1.6 }) + t(x, y + 4, l, { s: 10, w: 700, c: C.dk }); }
  function filt(x, y) { return '<path d="M' + (x - 9) + ',' + (y - 8) + ' L' + (x + 9) + ',' + (y - 8) + ' L' + (x + 4) + ',' + (y + 10) + ' L' + (x - 4) + ',' + (y + 10) + ' z" fill="#fff" stroke="' + C.ink + '" stroke-width="1.5"/>' + L(x - 6, y - 3, x + 6, y - 3, C.mut, 1) + L(x - 5, y + 2, x + 5, y + 2, C.mut, 1); }
  // eixos de gràfic. Retorna objecte amb funció per mapar coordenades
  function axes(x0, y0, w, h, xl, yl, o) {
    o = o || {};
    var s = '', n = o.n || 4, i;
    for (i = 1; i <= n; i++) {
      s += L(x0, y0 - h * i / n, x0 + w, y0 - h * i / n, '#e3e8ea', 1) + L(x0 + w * i / n, y0, x0 + w * i / n, y0 - h, '#e3e8ea', 1);
    }
    s += L(x0, y0, x0 + w, y0, C.ink, 1.2) + L(x0, y0, x0, y0 - h, C.ink, 1.2);
    s += t(x0 + w, y0 + 28, xl, { a: 'end', s: 11, c: C.mut }) + t(x0, y0 - h - 8, yl, { a: 'start', s: 11, c: C.mut });
    return s;
  }
  function plot(fn, x0, y0, w, h, a, b, ymax, c, o) {
    // [a, b]: tram on es dibuixa la corba; o.xa / o.xb: rang de l'eix X (per defecte, el mateix tram)
    o = o || {}; var d = '', n = 60, i, x, y, xa = o.xa == null ? a : o.xa, xb = o.xb == null ? b : o.xb;
    for (i = 0; i <= n; i++) {
      x = a + (b - a) * i / n; y = fn(x);
      if (y == null || isNaN(y)) continue;
      y = Math.max(o.ymin || 0, Math.min(ymax, y));
      d += (d ? ' L' : 'M') + (x0 + (x - xa) / (xb - xa) * w).toFixed(1) + ',' + (y0 - y / ymax * h).toFixed(1);
    }
    return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (o.w || 2.2) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + ' stroke-linecap="round"/>';
  }

  // capçalera de bloc: negreta en minúscula normal (sense majúscules espaiades)
  function H(x, y, s, a, c) { return t(x, y, String(s), { s: 12, w: 700, c: c || C.ink, a: a || 'middle' }); }
  // cota amb marques als extrems
  function dim(x1, y1, x2, y2, lab, o) {
    o = o || {};
    var s = L(x1, y1, x2, y2, C.mut, 1, { mk: 'mut', mks: 'mut' });
    if (lab) s += t((x1 + x2) / 2 + (o.dx || 0), (y1 + y2) / 2 + (o.dy == null ? -5 : o.dy), lab, { s: 11, mono: 1, c: C.ink, a: o.a || 'middle' });
    return s;
  }
  // línia de referència amb text
  function lead(x1, y1, x2, y2, lab, o) {
    o = o || {};
    return L(x1, y1, x2, y2, C.mut, .9) + circ(x1, y1, 1.8, { f: C.mut, s: C.mut, w: 0 }) + t(x2 + (o.a === 'end' ? -4 : o.a === 'middle' ? 0 : 4), y2 + 4, lab, { s: o.s || 11, a: o.a || 'start', c: o.c || C.ink, w: o.w, halo: 1 });
  }
  // equip: caixa amb nom
  function box(x, y, w, hh, lab, sub, o) {
    o = o || {};
    return R(x, y, w, hh, { f: o.f || '#fff', s: o.s || C.ink, w: 1.4, r: 2, dash: o.dash }) + (lab ? t(x + w / 2, y + hh / 2 + (sub ? -2 : 4), lab, { s: o.fs || 12, w: 700, c: o.c || C.ink }) : '') + (sub ? t(x + w / 2, y + hh / 2 + 12, sub, { s: 10, c: C.mut }) : '');
  }
  // radiador (símbol)
  function radiator(x, y, w, hh) { w = w || 36; hh = hh || 26; var s = R(x, y, w, hh, { f: '#fff', w: 1.4, r: 1 }); for (var i = 1; i < 6; i++) s += L(x + i * w / 6, y + 3, x + i * w / 6, y + hh - 3, C.ink, .9); return s; }
  // generador de calor (caldera / bescanvi): caixa amb flama esquemàtica
  function boiler(x, y, w, hh, lab) { return box(x, y, w, hh, '', '', {}) + '<path d="M' + (x + w / 2) + ',' + (y + hh * .28) + ' c' + (w * .18) + ',' + (hh * .18) + ' ' + (w * .16) + ',' + (hh * .38) + ' 0,' + (hh * .44) + ' c' + (-w * .16) + ',' + (-hh * .06) + ' ' + (-w * .18) + ',' + (-hh * .26) + ' 0,' + (-hh * .44) + 'z" fill="none" stroke="' + C.imp + '" stroke-width="1.4"/>' + (lab ? t(x + w / 2, y + hh + 14, lab, { s: 11 }) : ''); }
  // llegenda de colors de canonada: items = [clau de color, text]
  function legend(y, items, x0) {
    var x = x0 == null ? 20 : x0, s = '';
    items.forEach(function (it) {
      s += L(x, y, x + 20, y, C[it[0]], 3.4) + t(x + 26, y + 4, it[1], { s: 10.5, c: C.mut, a: 'start' });
      x += 26 + String(it[1]).length * 5.6 + 18;
    });
    return s;
  }
  function cap(ca, es) { return T(ca, es); }
  FIG.h = { C: C, T: T, esc: esc, svg: svg, P: P, L: L, A: A, t: t, R: R, circ: circ, pump: pump, valve: valve, valve3: valve3, act: act, hx: hx, gauge: gauge, probe: probe, filt: filt, axes: axes, plot: plot, cap: cap, H: H, dim: dim, lead: lead, box: box, radiator: radiator, boiler: boiler, legend: legend };
  FIG.render = function (id, lang) {
    FIG.lang = lang || 'ca';
    var f = FIG.F[id];
    if (!f) return '';
    try {
      var r = f(); if (typeof r === 'string') r = { svg: r, cap: '' };
      var c = FIG.crop[id];
      if (c && r.svg) r.svg = r.svg.replace(/viewBox="0 0 (\d+) (\d+)"/, 'viewBox="0 ' + c[0] + ' $1 ' + c[1] + '"');
      return r;
    } catch (e) { return { svg: '', cap: '' }; }
  };
  window.FIG = FIG;
})();

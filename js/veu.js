/* Mode veu: lectura en veu alta amb la síntesi del navegador (Web Speech API).
   Sense cost i sense connexió si l'aparell té la veu instal·lada (Android: veus de Google). */
(function () {
  var S = window.speechSynthesis, KEY = 'compendi-veu';
  var VEU = window.VEU = { ok: !!(S && window.SpeechSynthesisUtterance) };

  // ---------- configuració (només d'aquest aparell: les veus canvien d'un aparell a l'altre) ----------
  function cfg() { var c = {}; try { c = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} return Object.assign({ ca: '', es: '', rate: 1, wait: 6, opts: true }, c); }
  VEU.cfg = cfg;
  VEU.set = function (k, v) { var c = cfg(); c[k] = v; localStorage.setItem(KEY, JSON.stringify(c)); };

  // ---------- veus ----------
  function all() { return VEU.ok ? S.getVoices() : []; }
  VEU.voices = function (lg) { return all().filter(function (v) { return String(v.lang).replace('_', '-').toLowerCase().indexOf(lg) === 0; }); };
  function score(v) {
    var n = v.name || '';
    return (/google/i.test(n) ? 4 : 0) + (/natural|online|neural/i.test(n) ? 3 : 0) + (v.localService ? 1 : 0) + (/^(ca|es)-ES/i.test(String(v.lang).replace('_', '-')) ? 1 : 0);
  }
  VEU.pick = function (lg) {
    var c = cfg(), vs = VEU.voices(lg);
    if (c[lg]) { var f = vs.find(function (v) { return v.voiceURI === c[lg]; }); if (f) return f; }
    return vs.slice().sort(function (a, b) { return score(b) - score(a); })[0] || null;
  };
  VEU.onVoices = function (fn) { if (VEU.ok) S.addEventListener('voiceschanged', fn); };

  // ---------- text escrit → text dit ----------
  var U = {
    ca: [['m³/h', 'metres cúbics per hora'], ['l/min', 'litres per minut'], ['l/h', 'litres per hora'], ['l/s', 'litres per segon'], ['m/s', 'metres per segon'], ['Pa/m', 'pascals per metre'],
      ['W/m²·K', 'watts per metre quadrat i kelvin'], ['W/m·K', 'watts per metre i kelvin'], ['kJ/kg·K', 'quilojoules per quilo i kelvin'], ['Wh/kg·K', 'watts hora per quilo i kelvin'], ['kJ/kg', 'quilojoules per quilo'], ['Wh/kg', 'watts hora per quilo'],
      ['kcal/h', 'quilocalories per hora'], ['kcal', 'quilocalories'], ['BTU/h', 'B T U per hora'], ['kWh', 'quilowatts hora'], ['kW', 'quilowatts'], ['MJ', 'megajoules'], ['kPa', 'quilopascals'], ['mbar', 'mil·libars'], ['mca', 'metres de columna d’aigua'],
      ['°C', 'graus'], ['ºC', 'graus'], ['°F', 'graus Fahrenheit'], ['m³', 'metres cúbics'], ['m²', 'metres quadrats'], ['µm', 'micres'], ['Hz', 'hertz'], ['Ω', 'ohms'], ['%', 'per cent'], ['€', 'euros']],
    es: [['m³/h', 'metros cúbicos por hora'], ['l/min', 'litros por minuto'], ['l/h', 'litros por hora'], ['l/s', 'litros por segundo'], ['m/s', 'metros por segundo'], ['Pa/m', 'pascales por metro'],
      ['W/m²·K', 'vatios por metro cuadrado y kelvin'], ['W/m·K', 'vatios por metro y kelvin'], ['kJ/kg·K', 'kilojulios por kilo y kelvin'], ['Wh/kg·K', 'vatios hora por kilo y kelvin'], ['kJ/kg', 'kilojulios por kilo'], ['Wh/kg', 'vatios hora por kilo'],
      ['kcal/h', 'kilocalorías por hora'], ['kcal', 'kilocalorías'], ['BTU/h', 'B T U por hora'], ['kWh', 'kilovatios hora'], ['kW', 'kilovatios'], ['MJ', 'megajulios'], ['kPa', 'kilopascales'], ['mbar', 'milibares'], ['mca', 'metros de columna de agua'],
      ['°C', 'grados'], ['ºC', 'grados'], ['°F', 'grados Fahrenheit'], ['m³', 'metros cúbicos'], ['m²', 'metros cuadrados'], ['µm', 'micras'], ['Hz', 'hercios'], ['Ω', 'ohmios'], ['%', 'por ciento'], ['€', 'euros']]
  };
  // unitats d'una lletra: només just després d'un número
  var U1 = { ca: { K: 'kelvin', W: 'watts', V: 'volts', A: 'amperes', h: 'hores', l: 'litres', m: 'metres', mm: 'mil·límetres', Pa: 'pascals', kg: 'quilos', min: 'minuts', s: 'segons', bar: 'bar' },
    es: { K: 'kelvin', W: 'vatios', V: 'voltios', A: 'amperios', h: 'horas', l: 'litros', m: 'metros', mm: 'milímetros', Pa: 'pascales', kg: 'kilos', min: 'minutos', s: 'segundos', bar: 'bar' } };
  var W = {
    ca: { eq: ' igual a ', ap: ' aproximadament ', ge: ' almenys ', le: ' com a màxim ', lt: ' menys de ', gt: ' més de ', ne: ' diferent de ', pr: ' proporcional a ', sq: ' arrel de ', x: ' per ', div: ' partit per ', mi: ' menys ', pl: ' més ', pm: ' més o menys ', and: ' i ', to: ' a ', pw: ' elevat a ', p2: ' al quadrat', p3: ' al cub', sum: ' suma de ', cap: ' amb ', inch: ' polzades', inch1: ' polzada', half: 'mitja polzada', inchF: ' de polzada', '¾': 'tres quarts', '½': 'mitja', '¼': 'un quart', pex: 'per exemple', aprox: 'aproximadament' },
    es: { eq: ' igual a ', ap: ' aproximadamente ', ge: ' al menos ', le: ' como máximo ', lt: ' menos de ', gt: ' más de ', ne: ' distinto de ', pr: ' proporcional a ', sq: ' raíz de ', x: ' por ', div: ' dividido por ', mi: ' menos ', pl: ' más ', pm: ' más o menos ', and: ' y ', to: ' a ', pw: ' elevado a ', p2: ' al cuadrado', p3: ' al cubo', sum: ' suma de ', cap: ' con ', inch: ' pulgadas', inch1: ' pulgada', half: 'media pulgada', inchF: ' de pulgada', '¾': 'tres cuartos', '½': 'media', '¼': 'un cuarto', pex: 'por ejemplo', aprox: 'aproximadamente' }
  };
  var GR = { 'Δ': 'delta ', 'ρ': 'ro', 'η': 'eta', 'λ': 'lambda', 'ν': 'nu', 'φ': 'fi', 'π': 'pi', 'ε': 'èpsilon', 'µ': 'micro', 'Σ': '' };
  function re(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // « · » separa fórmules quan el tros següent és una altra igualtat o una paraula; si no, és un producte
  var WORD = /(^|[\s(])(?!(?:cos|sin|ln|log)\b)[a-zàèéíïòóúüçñ]{3,}/;
  function dots(s, w) {
    var t = s.replace(/l·l/gi, function (m) { return m[0] + '\u0001' + m[2]; }).split(/(\s*·\s*)/);
    for (var j = 1; j < t.length; j += 2) {
      var sp = t[j], nx = (t[j + 1] || '').split(/[.;]\s|\s{2,}/)[0], pv = t.slice(0, j).join('').split(/[.;]\s|\s{2,}/).pop();
      if (!/\s/.test(sp)) t[j] = '·';
      else if (/\s{2,}/.test(sp) || /^[^\s\d(][^\s=≈:<>≥≤→]{0,14}\s*[=≈:<>≥≤→]/.test(nx) || /[a-zàèéíïòóúüçñ]{3,}$/.test(pv) && /^\d/.test(nx) || WORD.test(nx) && pv.indexOf('=') < 0) t[j] = '. ';
      else t[j] = w.x;
    }
    return t.join('').replace(/\u0001/g, '·');
  }
  var SG = { quilowatts: 'quilowatt', watts: 'watt', graus: 'grau', 'metres cúbics': 'metre cúbic', 'metres quadrats': 'metre quadrat', metres: 'metre', litres: 'litre', quilopascals: 'quilopascal', pascals: 'pascal', segons: 'segon', minuts: 'minut', hores: 'hora', quilos: 'quilo', ohms: 'ohm' };
  VEU.words = function (s, lg) {
    var w = W[lg] || W.ca;
    s = String(s == null ? '' : s).replace(/\*\*/g, '').replace(/[✅⚠❌️]/g, '').replace(/[«»]/g, '');
    s = dots(s, w).replace(/\s{3,}/g, '. ');
    s = s.replace(/\bp\. ?ex\./g, w.pex).replace(/\bp\. ?ej\./g, w.pex).replace(/\baprox\./g, w.aprox);
    // polzades: ½" mitja polzada, 1¼" 1 i un quart polzades
    s = s.replace(/(\d)\s?([¼½¾])\s?"/g, function (m, d, f) { return d + w.and + w[f] + w.inch; }).replace(/([¼½¾])\s?"/g, function (m, f) { return f === '½' ? w.half : w[f] + w.inchF; })
      .replace(/\b1\s?"/g, '1' + w.inch1).replace(/(\d)\s?"/g, '$1' + w.inch).replace(/(\d)\s?([¼½¾])/g, function (m, d, f) { return d + w.and + w[f]; }).replace(/[¼½¾]/g, function (f) { return w[f]; });
    (U[lg] || U.ca).forEach(function (u) { s = s.replace(new RegExp('(^|[^\\p{L}])' + re(u[0]) + '(?![\\p{L}\\p{N}])', 'gu'), '$1 ' + u[1]); });
    var u1 = U1[lg] || U1.ca;
    s = s.replace(/(\d)\s?(mm|min|kg|Pa|bar|K|W|V|A|h|l|m|s)(?![\p{L}\p{N}])/gu, function (m, d, u) { return d + ' ' + u1[u]; });
    s = s.replace(/[₀-₉]+/g, function (m) { return ' ' + m.split('').map(function (c) { return c.charCodeAt(0) - 0x2080; }).join(''); });
    s = s.replace(/²/g, w.p2).replace(/³/g, w.p3);
    s = s.replace(/[ΔρηλνφπεµΣ]/g, function (c) { return GR[c] !== '' ? GR[c] : w.sum; });
    s = s.replace(/(?<![lL])·|·(?![lL])/g, ' ');
    s = s.replace(/(\d)\s?[–-]\s?(\d)/g, '$1' + w.to + '$2').replace(/\s[–—]\s/g, ', ');
    s = s.replace(/(\d+)\/((?:19|20)\d\d)(?!\d)/g, '$1 de $2').replace(/(\d)\/(\d)/g, '$1' + w.and + '$2').replace(/\s\/\s|÷/g, w.div).replace(/\//g, ' ');
    s = s.replace(/≈/g, w.ap).replace(/≥/g, w.ge).replace(/≤/g, w.le).replace(/≠/g, w.ne).replace(/∝/g, w.pr).replace(/√/g, w.sq).replace(/×/g, w.x).replace(/±/g, w.pm).replace(/∩/g, w.cap)
      .replace(/\s<\s/g, w.lt).replace(/\s>\s/g, w.gt).replace(/\s=\s|=/g, w.eq).replace(/\s−\s|−/g, w.mi).replace(/\s\+\s/g, w.pl).replace(/\^/g, w.pw)
      .replace(/\s*[→↔]\s*/g, ', ').replace(/[()]/g, ', ');
    if (lg !== 'es') s = s.replace(/(^|[^\d,.])1\s+(quilowatts|watts|graus|metres cúbics|metres quadrats|metres|litres|quilopascals|pascals|segons|minuts|hores|quilos|ohms)(?![\p{L}\p{N}])/gu, function (m, a, u) { return a + '1 ' + SG[u]; });
    return s.replace(/\s+([,.;:])/g, '$1').replace(/,\s*([:.;])/g, '$1').replace(/,\s*,/g, ',').replace(/([.:;])\s*,/g, '$1').replace(/\s{2,}/g, ' ').trim();
  };

  // ---------- reproductor ----------
  // items: [{t: text a dir, lab, el, wait: ms, q}] ; hooks.onItem(i, item), hooks.onEnd()
  var P = null, gen = 0, lock = null;
  function chunks(t) {
    var out = [], cur = '';
    String(t).split(/(?<=[.!?;:])\s+/).forEach(function (s) {
      if (cur && (cur + ' ' + s).length > 220) { out.push(cur); cur = s; } else cur = cur ? cur + ' ' + s : s;
    });
    if (cur) out.push(cur);
    return out.filter(function (x) { return /[\p{L}\p{N}]/u.test(x); });
  }
  function wake(on) {
    try {
      if (on && !lock && navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; l.addEventListener('release', function () { lock = null; }); }).catch(function () {});
      if (!on && lock) { lock.release(); lock = null; }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && P && !P.paused) wake(true); });
  function run() {
    if (!P) return;
    var my = ++gen, it = P.items[P.i];
    if (!it) { var h = P.hooks; P = null; wake(false); bar(); if (h.onEnd) h.onEnd(); return; }
    if (P.c === 0) { mark(it.el); if (P.hooks.onItem) P.hooks.onItem(P.i, it); bar(); }
    if (it.wait) { P.tm = setTimeout(function () { if (my === gen) adv(); }, it.wait); return; }
    if (it.au && !it._noau && P.c === 0 && window.AUD && AUD.has(it.au)) return playAu(it, my);
    var cs = it._c || (it._c = chunks(VEU.words(it.t, P.lg)));
    if (P.c >= cs.length) return adv();
    var u = new SpeechSynthesisUtterance(cs[P.c]), c = cfg();
    if (P.voice) u.voice = P.voice;
    u.lang = P.voice ? P.voice.lang : (P.lg === 'es' ? 'es-ES' : 'ca-ES');
    u.rate = +c.rate || 1;
    u.onend = function () { if (my !== gen || !P || P.paused) return; P.c++; run(); };
    u.onerror = function (e) { if (my !== gen || !P || P.paused) return; if (e.error === 'interrupted' || e.error === 'canceled') return; P.c++; run(); };
    S.speak(u);
  }
  // clip pregenerat (js/audio.js); si falla, aquest element es llegeix amb la veu del navegador
  var AU = null, AUU = '';
  function noAu(it, my) { if (my !== gen || !P) return; dropAu(); it._noau = 1; run(); }
  function dropAu() { if (AU) { AU.onended = AU.onerror = null; AU.pause(); AU = null; } if (AUU) { AUD.release(AUU); AUU = ''; } }
  function playAu(it, my) {
    AUD.src(it.au).then(function (u) {
      if (my !== gen || !P) { AUD.release(u); return; }
      AUU = u; var a = AU = new Audio(u);
      a.playbackRate = +cfg().rate || 1;
      a.onended = function () { if (my !== gen || !P) return; dropAu(); adv(); };
      a.onerror = function () { noAu(it, my); };
      var pr = a.play(); if (pr && pr.catch) pr.catch(function () { noAu(it, my); });
    }, function () { noAu(it, my); });
  }
  function adv() { if (!P) return; P.i++; P.c = 0; run(); }
  function mark(el) { Array.prototype.forEach.call(document.querySelectorAll('.sp-on'), function (e) { e.classList.remove('sp-on'); }); if (el && el.classList) el.classList.add('sp-on'); }
  function halt() { gen++; dropAu(); if (P && P.tm) clearTimeout(P.tm); if (VEU.ok) S.cancel(); }
  function restart() { halt(); setTimeout(function () { if (P && !P.paused) run(); }, 80); }
  VEU.play = function (items, lg, hooks) {
    if (!VEU.ok) return;
    halt();
    P = { items: items, lg: lg, hooks: hooks || {}, i: 0, c: 0, paused: false, voice: VEU.pick(lg), title: (hooks && hooks.title) || '' };
    wake(true); bar();
    setTimeout(function () { if (P) run(); }, 80);
  };
  VEU.playing = function () { return !!P; };
  VEU.state = function () { return P ? { i: P.i, n: P.items.length, paused: P.paused } : null; };
  // a Android la pausa nativa no és fiable: s'atura i es reprèn des del principi del tros
  // amb un clip pregenerat la pausa no el talla: continua pel mateix punt
  VEU.pause = function () { if (!P || P.paused) return; P.paused = true; if (AU) AU.pause(); else halt(); wake(false); bar(); };
  VEU.resume = function () { if (!P || !P.paused) return; P.paused = false; wake(true); bar(); if (AU) AU.play(); else restart(); };
  VEU.toggle = function () { if (P && P.paused) VEU.resume(); else VEU.pause(); };
  VEU.go = function (d) {
    if (!P) return;
    var i = P.i + d;
    while (P.items[i] && P.items[i].wait) i += d < 0 ? -1 : 1; // salta les pauses
    P.i = Math.max(0, Math.min(P.items.length, i)); P.c = 0; P.paused = false; wake(true); restart();
  };
  VEU.jump = function (i) { if (!P) return; P.i = i; P.c = 0; P.paused = false; wake(true); restart(); };
  VEU.stop = function () { if (!P) return; var h = P.hooks; halt(); P = null; mark(null); wake(false); bar(); if (h.onStop) h.onStop(); };
  VEU.test = function (lg, txt) {
    if (!VEU.ok) return; halt(); P = null; bar();
    var u = new SpeechSynthesisUtterance(txt), v = VEU.pick(lg);
    if (v) u.voice = v; u.lang = v ? v.lang : (lg === 'es' ? 'es-ES' : 'ca-ES'); u.rate = +cfg().rate || 1;
    setTimeout(function () { S.speak(u); }, 80);
  };

  // ---------- barra de control (a sobre de la navegació inferior) ----------
  var LB = { ca: { pause: 'Pausa', play: 'Continua', prev: 'Anterior', next: 'Següent', stop: 'Atura', pz: 'En pausa' }, es: { pause: 'Pausa', play: 'Continuar', prev: 'Anterior', next: 'Siguiente', stop: 'Parar', pz: 'En pausa' } };
  var ICO = {
    prev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>',
    next: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6 6h12v12H6z"/></svg>'
  };
  VEU.ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/></svg>';
  function bar() {
    var b = document.getElementById('vbar');
    if (!P || P.hooks.noBar) { if (b) b.remove(); document.body.classList.remove('has-vbar'); return; }
    var l = LB[P.lg] || LB.ca, it = P.items[P.i] || {};
    if (!b) {
      b = document.createElement('div'); b.id = 'vbar'; b.className = 'vbar'; document.body.appendChild(b);
      b.addEventListener('click', function (e) { var t = e.target.closest('[data-va]'); if (!t) return; var a = t.dataset.va; if (a === 'prev') VEU.go(-1); else if (a === 'next') VEU.go(1); else if (a === 'stop') VEU.stop(); else VEU.toggle(); });
    }
    document.body.classList.add('has-vbar');
    var bn = document.getElementById('bnav'); b.style.bottom = bn && bn.offsetHeight ? bn.offsetHeight + 'px' : '0';
    // l'estructura es crea una sola vegada; a cada tros només canvien els textos i la icona del botó principal,
    // perquè un toc no es perdi si coincideix amb el canvi de tros (abans es redibuixava tota la barra)
    if (!b.firstChild) {
      b.innerHTML = '<div class="vb-t"><b></b><span></span></div>' +
        '<button data-va="prev"></button><button data-va="tog" class="main"></button><button data-va="next"></button><button data-va="stop"></button>';
    }
    b.querySelector('.vb-t b').textContent = P.title || '';
    b.querySelector('.vb-t span').textContent = (P.paused ? l.pz + ': ' : '') + (it.lab || '');
    setBtn(b, 'prev', l.prev, 'prev'); setBtn(b, 'next', l.next, 'next'); setBtn(b, 'stop', l.stop, 'stop');
    setBtn(b, 'tog', P.paused ? l.play : l.pause, P.paused ? 'play' : 'pause');
  }
  function setBtn(b, a, lab, ic) {
    var t = b.querySelector('[data-va=' + a + ']');
    if (t.title !== lab) { t.title = lab; t.setAttribute('aria-label', lab); }
    if (t.dataset.ic !== ic) { t.dataset.ic = ic; t.innerHTML = ICO[ic]; }
  }
  VEU.bar = bar;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // si es tanca o es recarrega la pàgina, que no continuï parlant
  window.addEventListener('pagehide', function () { if (VEU.ok) S.cancel(); });
  if (VEU.ok) S.getVoices();
})();

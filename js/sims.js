/* Manual Tècnic · simuladors i calculadores */
(function () {
  'use strict';
  var SIM = { lang: 'ca', S: {} };
  var h = function () { return FIG.h; };
  function T(ca, es) { return SIM.lang === 'es' ? es : ca; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nf(v, d) {
    if (v == null || !isFinite(v)) return '—';
    return new Intl.NumberFormat(SIM.lang === 'es' ? 'es-ES' : 'ca-ES', { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 }).format(v);
  }
  function num(id, lab, val, unit, o) {
    o = o || {};
    return '<label class="si"><span>' + esc(lab) + '</span><span class="si-f"><input id="' + id + '" type="number" inputmode="decimal" step="' + (o.step || 'any') + '" value="' + val + '"' + (o.min != null ? ' min="' + o.min + '"' : '') + '><em>' + esc(unit || '') + '</em></span></label>';
  }
  function rng(id, lab, val, min, max, step, unit) {
    return '<label class="si si-r"><span>' + esc(lab) + ' <b id="' + id + '-v"></b>' + esc(unit || '') + '</span><input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';
  }
  function sel(id, lab, opts, val) {
    return '<label class="si"><span>' + esc(lab) + '</span><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
  }
  function out(rows) {
    return rows.map(function (r) { return '<div class="so' + (r[3] ? ' so-big' : '') + '"><span>' + esc(r[0]) + '</span><b>' + r[1] + '</b><em>' + esc(r[2] || '') + '</em></div>'; }).join('');
  }
  function note(s, cls) { return '<p class="sn ' + (cls || '') + '">' + esc(s) + '</p>'; }
  // munta un simulador: html d'entrades + funció de càlcul que retorna html de sortida
  function mount(el, title, inputs, calc) {
    el.innerHTML = '<div class="sim"><div class="sim-h">' + esc(title) + '</div><div class="sim-in">' + inputs + '</div><div class="sim-out" aria-live="polite"></div></div>';
    var o = el.querySelector('.sim-out');
    function g(id) { var e = el.querySelector('#' + id); if (!e) return NaN; return e.tagName === 'SELECT' ? e.value : parseFloat(String(e.value).replace(',', '.')); }
    function run() {
      el.querySelectorAll('input[type=range]').forEach(function (r) { var v = el.querySelector('#' + r.id + '-v'); if (v) v.textContent = nf(parseFloat(r.value), 2); });
      try { o.innerHTML = calc(g, el); } catch (e) { o.innerHTML = note(T('Revisa els valors.', 'Revisa los valores.'), 'warn'); }
    }
    el.addEventListener('input', run); el.addEventListener('change', run); run();
  }
  var S = SIM.S;

  S.potencia = function (el) {
    mount(el, T('Calculadora de potència, cabal i salt tèrmic', 'Calculadora de potencia, caudal y salto térmico'),
      sel('m', T('Què vols calcular?', '¿Qué quieres calcular?'), [['P', T('Potència', 'Potencia')], ['Q', T('Cabal', 'Caudal')], ['D', 'ΔT']], 'Q') +
      num('p', T('Potència', 'Potencia'), 15, 'kW') + num('q', T('Cabal', 'Caudal'), 0.65, 'm³/h') + num('d', 'ΔT', 20, 'K'),
      function (g, el) {
        var m = g('m'), P = g('p'), Q = g('q'), D = g('d');
        ['p', 'q', 'd'].forEach(function (k) { el.querySelector('#' + k).closest('.si').classList.toggle('dim', (m === 'P' && k === 'p') || (m === 'Q' && k === 'q') || (m === 'D' && k === 'd')); });
        if (m === 'P') P = 1.163 * Q * D; if (m === 'Q') Q = P / (1.163 * D); if (m === 'D') D = P / (1.163 * Q);
        return out([[T('Potència', 'Potencia'), nf(P, 2), 'kW', m === 'P'], [T('Cabal', 'Caudal'), nf(Q, 3), 'm³/h', m === 'Q'], ['', nf(Q * 1000, 0), 'l/h'], ['', nf(Q * 16.667, 1), 'l/min'], ['ΔT', nf(D, 1), 'K', m === 'D']]) +
          note('P = 1,163 · Q · ΔT');
      });
  };

  var UN = {
    p: { b: 'bar', u: { bar: 1, kPa: 0.01, Pa: 1e-5, mca: 0.0980665, psi: 0.0689476, 'mm ca': 0.0000980665 } },
    w: { b: 'kW', u: { W: 0.001, kW: 1, MW: 1000, 'kcal/h': 1 / 859.845, 'frig/h': 1 / 859.845, 'BTU/h': 0.000293071, TR: 3.51685 } },
    q: { b: 'm³/h', u: { 'm³/h': 1, 'l/h': 0.001, 'l/min': 0.06, 'l/s': 3.6, 'GPM (US)': 0.227125 } },
    e: { b: 'kWh', u: { Wh: 0.001, kWh: 1, MWh: 1000, MJ: 1 / 3.6, kcal: 1 / 859.845, termia: 1.163 } }
  };
  S.unitats = function (el) {
    var cats = [['p', T('Pressió', 'Presión')], ['w', T('Potència', 'Potencia')], ['q', T('Cabal', 'Caudal')], ['e', T('Energia', 'Energía')], ['t', T('Temperatura', 'Temperatura')]];
    el.innerHTML = '<div class="sim"><div class="sim-h">' + esc(T('Conversor d’unitats', 'Conversor de unidades')) + '</div><div class="sim-in">' + sel('c', T('Magnitud', 'Magnitud'), cats, 'p') + num('v', T('Valor', 'Valor'), 1, '') + '<label class="si"><span>' + esc(T('Unitat', 'Unidad')) + '</span><select id="u"></select></label></div><div class="sim-out"></div></div>';
    var c = el.querySelector('#c'), u = el.querySelector('#u'), v = el.querySelector('#v'), o = el.querySelector('.sim-out');
    function fill() {
      var k = c.value, list = k === 't' ? ['°C', 'K', '°F'] : Object.keys(UN[k].u);
      u.innerHTML = list.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('');
    }
    function run() {
      var k = c.value, x = parseFloat(String(v.value).replace(',', '.')), from = u.value;
      if (k === 't') {
        var cc = from === '°C' ? x : from === 'K' ? x - 273.15 : (x - 32) / 1.8;
        o.innerHTML = out([['°C', nf(cc, 2), ''], ['K', nf(cc + 273.15, 2), ''], ['°F', nf(cc * 1.8 + 32, 1), '']]) + note(T('Per a diferències de temperatura, 1 K = 1 °C.', 'Para diferencias de temperatura, 1 K = 1 °C.'));
        return;
      }
      var base = x * UN[k].u[from];
      o.innerHTML = out(Object.keys(UN[k].u).map(function (un) { return [un, nf(base / UN[k].u[un], base / UN[k].u[un] < 10 ? 4 : 2), '', un === from]; }));
    }
    c.addEventListener('change', function () { fill(); run(); }); el.addEventListener('input', run); u.addEventListener('change', run); fill(); run();
  };

  S.kv = function (el) {
    mount(el, T('Calculadora de Kv', 'Calculadora de Kv'),
      sel('m', T('Què vols calcular?', '¿Qué quieres calcular?'), [['dp', 'Δp'], ['q', T('Cabal', 'Caudal')], ['kv', 'Kv']], 'dp') +
      num('kv', 'Kv', 4.2, 'm³/h') + num('q', T('Cabal', 'Caudal'), 4.83, 'm³/h') + num('dp', 'Δp', 1, 'bar'),
      function (g, el) {
        var m = g('m'), kv = g('kv'), q = g('q'), dp = g('dp');
        ['kv', 'q', 'dp'].forEach(function (k) { el.querySelector('#' + k).closest('.si').classList.toggle('dim', m === k); });
        if (m === 'dp') dp = Math.pow(q / kv, 2); if (m === 'q') q = kv * Math.sqrt(dp); if (m === 'kv') kv = q / Math.sqrt(dp);
        var w = dp > 0.5 ? note(T('Pèrdua alta per a una vàlvula de zona tot/res.', 'Pérdida alta para una válvula de zona todo/nada.'), 'warn') : '';
        return out([['Δp', nf(dp, 3), 'bar', m === 'dp'], ['', nf(dp * 100, 1), 'kPa'], ['', nf(dp * 10.2, 2), 'mca'], [T('Cabal', 'Caudal'), nf(q, 3), 'm³/h', m === 'q'], ['Kv', nf(kv, 2), 'm³/h', m === 'kv']]) + note('Q = Kv · √Δp') + w;
      });
  };

  function pumpChart(spd, k, qmax) {
    var H = FIG.h, x0 = 44, y0 = 200, w = 300, hh = 170, qm = 12, hm = 12, n = spd / 100;
    var b = H.axes(x0, y0, w, hh, 'Q (m³/h)', 'H (mca)');
    b += H.plot(function (q) { return 10 - 0.06 * q * q; }, x0, y0, w, hh, 0, Math.min(qm, Math.sqrt(10 / 0.06)), hm, FIG.C.ln, { dash: '4 4', w: 1.5, xb: qm });
    b += H.plot(function (q) { return 10 * n * n - 0.06 * q * q; }, x0, y0, w, hh, 0, Math.min(qm, Math.sqrt(10 * n * n / 0.06)), hm, FIG.C.dk, { w: 3, xb: qm });
    b += H.plot(function (q) { return k * q * q; }, x0, y0, w, hh, 0, Math.min(qm, Math.sqrt(hm / k)), hm, FIG.C.imp, { w: 2.5, xb: qm });
    var Q = Math.sqrt(10 * n * n / (k + 0.06)), Hh = k * Q * Q;
    [0, 3, 6, 9, 12].forEach(function (v) { b += H.t(x0 + v / qm * w, y0 + 14, v, { s: 10, mono: 1, c: FIG.C.mut }); });
    [3, 6, 9, 12].forEach(function (v) { b += H.t(x0 - 6, y0 - v / hm * hh + 4, v, { s: 10, mono: 1, c: FIG.C.mut, a: 'end' }); });
    b += H.circ(x0 + Q / qm * w, y0 - Hh / hm * hh, 6, { f: FIG.C.y, s: FIG.C.ink });
    return { svg: H.svg(360, 236, b), Q: Q, H: Hh };
  }
  S.bomba = function (el) {
    mount(el, T('Simulador: bomba i instal·lació', 'Simulador: bomba e instalación'),
      rng('n', T('Velocitat de la bomba', 'Velocidad de la bomba'), 100, 50, 100, 1, ' %') + rng('k', T('Vàlvules tancant (resistència)', 'Válvulas cerrando (resistencia)'), 0.1, 0.05, 0.6, 0.01, ''),
      function (g) {
        var r = pumpChart(g('n'), g('k')), n = g('n') / 100;
        return '<div class="sim-fig">' + r.svg + '</div>' + out([[T('Cabal', 'Caudal'), nf(r.Q, 2), 'm³/h', 1], [T('Alçada', 'Altura'), nf(r.H, 2), 'mca'], [T('Potència hidràulica (Q·H/367)', 'Potencia hidráulica (Q·H/367)'), nf(r.Q * r.H / 367, 3), 'kW'], [T('Consum respecte al 100 % de velocitat', 'Consumo respecto al 100 % de velocidad'), nf(Math.pow(n, 3) * 100, 0), '%']]) +
          note(T('Gris: corba màxima. Verd: bomba. Vermell: instal·lació. El punt groc és el punt de treball.', 'Gris: curva máxima. Verde: bomba. Rojo: instalación. El punto amarillo es el punto de trabajo.'));
      });
  };

  S.afinitat = function (el) {
    mount(el, T('Lleis d’afinitat', 'Leyes de afinidad'),
      rng('n', T('Velocitat', 'Velocidad'), 80, 30, 100, 1, ' %') + num('p', T('Potència a velocitat màxima', 'Potencia a velocidad máxima'), 4, 'kW'),
      function (g) {
        var n = g('n') / 100, P = g('p');
        function bar(lab, v, c) { return '<div class="sbar"><span>' + esc(lab) + '</span><i style="width:' + Math.max(1, v * 100) + '%;background:' + c + '"></i><b>' + nf(v * 100, 0) + ' %</b></div>'; }
        return bar(T('Cabal', 'Caudal'), n, FIG.C.ret) + bar(T('Alçada', 'Altura'), n * n, FIG.C.teal) + bar(T('Potència', 'Potencia'), n * n * n, FIG.C.imp) +
          out([[T('Consum estimat', 'Consumo estimado'), nf(P * n * n * n, 2), 'kW', 1], [T('Estalvi', 'Ahorro'), nf((1 - n * n * n) * 100, 0), '%']]);
      });
  };

  S.autoritat = function (el) {
    mount(el, T('Autoritat de vàlvula', 'Autoridad de válvula'),
      num('dv', T('Δp de la vàlvula oberta', 'Δp de la válvula abierta'), 20, 'kPa') + num('dc', T('Δp de la resta del tram', 'Δp del resto del tramo'), 30, 'kPa'),
      function (g) {
        var a = g('dv') / (g('dv') + g('dc')), H = FIG.h, x0 = 40, y0 = 190, w = 290, hh = 160;
        var b = H.axes(x0, y0, w, hh, T('obertura (%)', 'apertura (%)'), T('cabal (%)', 'caudal (%)'));
        b += H.plot(function (x) { return x; }, x0, y0, w, hh, 0, 100, 100, FIG.C.ln, { dash: '4 4', w: 1.4 });
        b += H.plot(function (x) { var u = x / 100; return u <= 0 ? 0 : 100 / Math.sqrt(a / (u * u) + (1 - a)); }, x0, y0, w, hh, 0, 100, 100, a >= 0.5 ? FIG.C.teal : a >= 0.25 ? FIG.C.y : FIG.C.imp, { w: 3 });
        [0, 25, 50, 75, 100].forEach(function (v) { b += H.t(x0 + v / 100 * w, y0 + 14, v, { s: 10, mono: 1, c: FIG.C.mut }) + (v ? H.t(x0 - 6, y0 - v / 100 * hh + 4, v, { s: 10, mono: 1, c: FIG.C.mut, a: 'end' }) : ''); });
        var msg = a >= 0.5 ? T('Bona autoritat: control estable.', 'Buena autoridad: control estable.') : a >= 0.25 ? T('Autoritat justa: el control pot oscil·lar.', 'Autoridad justa: el control puede oscilar.') : T('Autoritat baixa: la vàlvula només regula a prop de tancada.', 'Autoridad baja: la válvula solo regula cerca de cerrada.');
        return '<div class="sim-fig">' + H.svg(350, 226, b) + '</div>' + out([[T('Autoritat', 'Autoridad'), nf(a, 2), '', 1]]) + note(msg, a >= 0.5 ? 'ok' : 'warn');
      });
  };

  function rho(Tc) { return 1000 * (1 - ((Tc + 288.9414) / (508929.2 * (Tc + 68.12963))) * Math.pow(Tc - 3.9863, 2)); }
  S.vas = function (el) {
    mount(el, T('Dimensionat de vas d’expansió', 'Dimensionado de vaso de expansión'),
      num('v', T('Volum d’aigua de la instal·lació', 'Volumen de agua de la instalación'), 500, 'l') + num('h', T('Alçada sobre el vas', 'Altura sobre el vaso'), 10, 'm') +
      num('vs', T('Tarat de la vàlvula de seguretat', 'Tarado de la válvula de seguridad'), 3, 'bar') + num('t', T('Temperatura màxima', 'Temperatura máxima'), 80, '°C'),
      function (g) {
        var V = g('v'), Hm = g('h'), Ps = g('vs'), Tm = g('t');
        var e = rho(10) / rho(Tm) - 1, Pi = Hm / 10 + 0.3, Pf = Ps - 0.5, f = 1 - (Pi + 1) / (Pf + 1);
        var Vv = f > 0 ? V * e / f : NaN, sizes = [8, 12, 18, 25, 35, 50, 80, 100, 140, 200, 300, 500, 700, 1000], pick = f > 0 ? sizes.find(function (s) { return s >= Vv; }) : null;
        var r = out([[T('Coeficient de dilatació', 'Coeficiente de dilatación'), nf(e * 100, 2), '%'], [T('Pre-càrrega', 'Precarga'), nf(Pi, 2), 'bar'], [T('Pressió final', 'Presión final'), nf(Pf, 2), 'bar'], [T('Volum mínim del vas', 'Volumen mínimo del vaso'), nf(Vv, 1), 'l', 1], [T('Mida comercial', 'Medida comercial'), pick ? pick : '—', 'l']]);
        return r + (f <= 0 ? note(T('La pressió final queda per sota de la pre-càrrega: revisa alçada i tarat.', 'La presión final queda por debajo de la precarga: revisa altura y tarado.'), 'warn') : note(T('Càlcul orientatiu. Pressió final = tarat − 0,5 bar.', 'Cálculo orientativo. Presión final = tarado − 0,5 bar.')));
      });
  };

  S.velocitat = function (el) {
    mount(el, T('Velocitat i pèrdua en una canonada', 'Velocidad y pérdida en una tubería'),
      num('q', T('Cabal', 'Caudal'), 1.5, 'm³/h') + num('d', T('Diàmetre interior', 'Diámetro interior'), 20, 'mm') + num('t', T('Temperatura de l’aigua', 'Temperatura del agua'), 60, '°C'),
      function (g) {
        var Q = g('q') / 3600, D = g('d') / 1000, Tc = g('t'), A = Math.PI * D * D / 4, v = Q / A;
        var nu = 1.79e-6 / (1 + 0.0337 * Tc + 0.000221 * Tc * Tc), Re = v * D / nu, eps = 0.045e-3;
        var f = Re < 2300 ? 64 / Re : 0.25 / Math.pow(Math.log10(eps / (3.7 * D) + 5.74 / Math.pow(Re, 0.9)), 2);
        var R = f / D * rho(Tc) * v * v / 2;
        var warn = v > 1.5 || R > 400;
        var msg = R > 400 && v <= 1.5 ? T('Velocitat acceptable, però la pèrdua és alta (> 400 Pa/m): mira un diàmetre més gran.', 'Velocidad aceptable, pero la pérdida es alta (> 400 Pa/m): mira un diámetro mayor.') : v > 1.5 ? T('Velocitat alta: soroll i molta pèrdua. Prova un diàmetre més gran.', 'Velocidad alta: ruido y mucha pérdida. Prueba un diámetro mayor.') : v < 0.3 ? T('Velocitat baixa: tub potser sobredimensionat.', 'Velocidad baja: tubo quizá sobredimensionado.') : T('Velocitat dins del rang habitual.', 'Velocidad dentro del rango habitual.');
        return out([[T('Velocitat', 'Velocidad'), nf(v, 2), 'm/s', 1], [T('Pèrdua lineal (tub d’acer)', 'Pérdida lineal (tubo de acero)'), nf(R, 0), 'Pa/m'], [T('Règim', 'Régimen'), Re > 4000 ? T('turbulent', 'turbulento') : Re < 2300 ? 'laminar' : T('transició', 'transición'), '']]) + note(msg, warn ? 'warn' : 'ok') + note(T('Pèrdua estimada amb rugositat d’acer; el multicapa i el PP en tenen una mica menys.', 'Pérdida estimada con rugosidad de acero; el multicapa y el PP tienen algo menos.'));
      });
  };

  S.lmtd = function (el) {
    mount(el, T('Intercanviador: LMTD i aproximació', 'Intercambiador: LMTD y aproximación'),
      num('a', T('Primari entrada', 'Primario entrada'), 70, '°C') + num('b', T('Primari sortida', 'Primario salida'), 30, '°C') + num('c', T('Secundari entrada', 'Secundario entrada'), 10, '°C') + num('d', T('Secundari sortida', 'Secundario salida'), 55, '°C') + num('p', T('Potència', 'Potencia'), 15, 'kW'),
      function (g) {
        var d1 = g('a') - g('d'), d2 = g('b') - g('c'), lm = Math.abs(d1 - d2) < 1e-6 ? d1 : (d1 - d2) / Math.log(d1 / d2), P = g('p');
        var bad = d1 <= 0 || d2 <= 0;
        return out([['ΔT₁', nf(d1, 1), 'K'], ['ΔT₂', nf(d2, 1), 'K'], ['LMTD', bad ? '—' : nf(lm, 1), 'K', 1], [T('Aproximació (la ΔT més petita)', 'Aproximación (la ΔT más pequeña)'), nf(Math.min(d1, d2), 1), 'K'], ['U·A', bad ? '—' : nf(P * 1000 / lm, 0), 'W/K'], [T('Cabal primari', 'Caudal primario'), nf(P / (1.163 * (g('a') - g('b'))), 3), 'm³/h'], [T('Cabal secundari', 'Caudal secundario'), nf(P / (1.163 * (g('d') - g('c'))), 3), 'm³/h']]) +
          (bad ? note(T('Les temperatures es creuen: impossible en contracorrent.', 'Las temperaturas se cruzan: imposible en contracorriente.'), 'warn') : note(T('Més U·A = més plaques. Una aproximació petita encareix l’intercanviador.', 'Más U·A = más placas. Una aproximación pequeña encarece el intercambiador.')));
      });
  };

  S.ohm = function (el) {
    mount(el, T('Calculadora elèctrica', 'Calculadora eléctrica'),
      sel('m', T('Alimentació', 'Alimentación'), [['1', T('Monofàsica 230 V', 'Monofásica 230 V')], ['3', T('Trifàsica 400 V', 'Trifásica 400 V')], ['d', T('Corrent continu / resistiva', 'Corriente continua / resistiva')]], '1') +
      num('p', T('Potència', 'Potencia'), 3, 'kW') + num('c', 'cos φ', 0.85, '') + num('v', T('Tensió (només continu)', 'Tensión (solo continua)'), 24, 'V'),
      function (g) {
        var m = g('m'), P = g('p') * 1000, cf = m === 'd' ? 1 : g('c'), V = m === '1' ? 230 : m === '3' ? 400 : g('v');
        var I = m === '3' ? P / (Math.sqrt(3) * V * cf) : P / (V * cf);
        return out([[T('Tensió', 'Tensión'), nf(V, 0), 'V'], [T('Corrent', 'Corriente'), nf(I, 2), m === '3' ? T('A per fase', 'A por fase') : 'A', 1], [T('Potència aparent', 'Potencia aparente'), nf(P / cf / 1000, 2), 'kVA']]) +
          note(m === '3' ? 'I = P / (√3 · V · cos φ)' : 'I = P / (V · cos φ)');
      });
  };

  S.polsos = function (el) {
    mount(el, T('De polsos a volum o energia', 'De pulsos a volumen o energía'),
      num('n', T('Polsos comptats', 'Pulsos contados'), 250, '') + num('k', T('Constant de pols', 'Constante de pulso'), 10, T('unitats/pols', 'unidades/pulso')) + sel('u', T('Unitat de la constant', 'Unidad de la constante'), [['l', 'l'], ['m3', 'm³'], ['kWh', 'kWh'], ['MWh', 'MWh']], 'l'),
      function (g) {
        var tot = g('n') * g('k'), u = g('u');
        var rows = [[T('Total', 'Total'), nf(tot, 2), u === 'm3' ? 'm³' : u, 1]];
        if (u === 'l') rows.push(['', nf(tot / 1000, 3), 'm³']);
        if (u === 'kWh') rows.push(['', nf(tot / 1000, 3), 'MWh']);
        return out(rows) + note(T('Si la constant configurada al receptor no és la del comptador, totes les lectures surten malament.', 'Si la constante configurada en el receptor no es la del contador, todas las lecturas salen mal.'));
      });
  };

  S.radiador = function (el) {
    mount(el, T('Potència real d’un radiador', 'Potencia real de un radiador'),
      num('p', T('Potència de catàleg (ΔT 50)', 'Potencia de catálogo (ΔT 50)'), 1000, 'W') + num('i', T('Impulsió', 'Impulsión'), 50, '°C') + num('r', T('Retorn', 'Retorno'), 40, '°C') + num('a', T('Temperatura ambient', 'Temperatura ambiente'), 20, '°C') + num('n', T('Exponent n', 'Exponente n'), 1.3, ''),
      function (g) {
        var dt = (g('i') + g('r')) / 2 - g('a'), f = dt > 0 ? Math.pow(dt / 50, g('n')) : 0;
        return '<div class="sbar"><span>' + esc(T('Potència real', 'Potencia real')) + '</span><i style="width:' + Math.min(100, f * 100) + '%;background:' + FIG.C.imp + '"></i><b>' + nf(f * 100, 0) + ' %</b></div>' +
          out([['ΔT', nf(dt, 1), 'K'], [T('Potència real', 'Potencia real'), nf(g('p') * f, 0), 'W', 1]]) + note(T('Útil per saber si els radiadors existents serviran amb una bomba de calor.', 'Útil para saber si los radiadores existentes servirán con una bomba de calor.'));
      });
  };

  S.rosada = function (el) {
    mount(el, T('Punt de rosada', 'Punto de rocío'),
      num('t', T('Temperatura de l’aire', 'Temperatura del aire'), 25, '°C') + num('h', T('Humitat relativa', 'Humedad relativa'), 50, '%') + num('s', T('Temperatura de la superfície', 'Temperatura de la superficie'), 16, '°C'),
      function (g) {
        var Tc = g('t'), RH = g('h'), a = 17.62, b = 243.12, gam = Math.log(RH / 100) + a * Tc / (b + Tc), td = b * gam / (a - gam);
        var p = 6.112 * Math.exp(a * Tc / (b + Tc)) * RH / 100, x = 622 * p / (1013.25 - p), risk = g('s') <= td;
        return out([[T('Punt de rosada', 'Punto de rocío'), nf(td, 1), '°C', 1], [T('Humitat absoluta', 'Humedad absoluta'), nf(x, 1), 'g/kg']]) +
          note(risk ? T('La superfície està per sota del punt de rosada: condensarà.', 'La superficie está por debajo del punto de rocío: condensará.') : T('Sense condensació en aquesta superfície.', 'Sin condensación en esta superficie.'), risk ? 'warn' : 'ok');
      });
  };

  S.corba = function (el) {
    mount(el, T('Corba de calefacció', 'Curva de calefacción'),
      rng('te', T('Temperatura exterior', 'Temperatura exterior'), 5, -10, 20, 1, ' °C') + rng('s', T('Pendent', 'Pendiente'), 1.2, 0.3, 2.5, 0.1, '') + rng('o', T('Desplaçament', 'Desplazamiento'), 0, -10, 10, 1, ' K'),
      function (g) {
        var te = g('te'), s = g('s'), o = g('o'), ti = Math.min(85, Math.max(20, 20 + s * (20 - te) + o));
        var H = FIG.h, x0 = 44, y0 = 190, w = 290, hh = 160;
        function X(v) { return x0 + (20 - v) / 30 * w; } function Y(v) { return y0 - (v - 20) / 65 * hh; }
        var b = H.axes(x0, y0, w, hh, T('exterior (°C)', 'exterior (°C)'), T('impulsió (°C)', 'impulsión (°C)'));
        [20, 10, 0, -10].forEach(function (v) { b += H.t(X(v), y0 + 14, v, { s: 10, mono: 1, c: FIG.C.mut }); });
        [40, 60, 80].forEach(function (v) { b += H.t(x0 - 6, Y(v) + 4, v, { s: 10, mono: 1, c: FIG.C.mut, a: 'end' }); });
        b += H.L(X(20), Y(20 + o), X(-10), Y(Math.min(85, 20 + s * 30 + o)), FIG.C.teal, 3) + H.circ(X(te), Y(ti), 6, { f: FIG.C.y, s: FIG.C.ink });
        return '<div class="sim-fig">' + H.svg(350, 226, b) + '</div>' + out([[T('Temperatura d’impulsió', 'Temperatura de impulsión'), nf(ti, 1), '°C', 1]]) + note(T('Terra radiant: pendents baixos (0,3–0,8). Radiadors: més alts (1,2–2).', 'Suelo radiante: pendientes bajas (0,3–0,8). Radiadores: más altas (1,2–2).'));
      });
  };

  function f32(hi, lo) { var b = new DataView(new ArrayBuffer(4)); b.setUint16(0, hi); b.setUint16(2, lo); return [b.getFloat32(0), b.getInt32(0), b.getUint32(0)]; }
  S.float = function (el) {
    mount(el, T('Decodificador de dos registres Modbus', 'Decodificador de dos registros Modbus'),
      sel('f', T('Format d’entrada', 'Formato de entrada'), [['d', T('Decimal', 'Decimal')], ['h', T('Hexadecimal', 'Hexadecimal')]], 'd') +
      '<label class="si"><span>' + esc(T('Registre N', 'Registro N')) + '</span><span class="si-f"><input id="r1" value="17096" autocomplete="off"></span></label>' +
      '<label class="si"><span>' + esc(T('Registre N+1', 'Registro N+1')) + '</span><span class="si-f"><input id="r2" value="0" autocomplete="off"></span></label>',
      function (g, el) {
        var fm = g('f'), raw = [el.querySelector('#r1').value.trim(), el.querySelector('#r2').value.trim()];
        var r = raw.map(function (s) { return fm === 'h' ? parseInt(s.replace(/^0x/i, ''), 16) : parseInt(s, 10); });
        if (r.some(function (x) { return isNaN(x) || x < 0 || x > 65535; })) return note(T('Cada registre ha d’anar de 0 a 65535 (0000–FFFF).', 'Cada registro debe ir de 0 a 65535 (0000–FFFF).'), 'warn');
        var a = f32(r[0], r[1]), b = f32(r[1], r[0]);
        return '<table class="st"><tr><th></th><th>' + esc(T('Paraula alta primer', 'Palabra alta primero')) + '</th><th>' + esc(T('Paraula baixa primer', 'Palabra baja primero')) + '</th></tr>' +
          '<tr><td>float32</td><td>' + nf(a[0], 4) + '</td><td>' + nf(b[0], 4) + '</td></tr><tr><td>int32</td><td>' + nf(a[1], 0) + '</td><td>' + nf(b[1], 0) + '</td></tr><tr><td>uint32</td><td>' + nf(a[2], 0) + '</td><td>' + nf(b[2], 0) + '</td></tr></table>' +
          note(T('El valor correcte és el que té sentit físic (una energia, una temperatura…). El manual del fabricant diu quin ordre fa servir.', 'El valor correcto es el que tiene sentido físico (una energía, una temperatura…). El manual del fabricante dice qué orden usa.'));
      });
  };

  function ip2n(s) { var p = String(s).trim().split('.').map(Number); if (p.length !== 4 || p.some(function (x) { return isNaN(x) || x < 0 || x > 255; })) return null; return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]; }
  function n2ip(n) { return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.'); }
  S.ip = function (el) {
    mount(el, T('Comprovador de xarxa IP', 'Comprobador de red IP'),
      '<label class="si"><span>' + esc(T('IP de l’equip', 'IP del equipo')) + '</span><span class="si-f"><input id="a" value="192.168.50.72" autocomplete="off"></span></label>' +
      '<label class="si"><span>' + esc(T('IP de la BMS', 'IP de la BMS')) + '</span><span class="si-f"><input id="b" value="192.168.50.10" autocomplete="off"></span></label>' +
      '<label class="si"><span>' + esc(T('Màscara', 'Máscara')) + '</span><span class="si-f"><input id="m" value="255.255.255.0" autocomplete="off"></span></label>',
      function (g, el) {
        var a = ip2n(el.querySelector('#a').value), b = ip2n(el.querySelector('#b').value), m = ip2n(el.querySelector('#m').value);
        if (a == null || b == null || m == null) return note(T('Escriu adreces amb el format 192.168.1.10', 'Escribe direcciones con el formato 192.168.1.10'), 'warn');
        var inv = (~m) >>> 0;
        if ((inv & (inv + 1)) !== 0) return note(T('La màscara no és vàlida: primer van tots els bits a 1 i després tots a 0 (p. ex. 255.255.255.0).', 'La máscara no es válida: primero van todos los bits a 1 y después todos a 0 (p. ej. 255.255.255.0).'), 'warn');
        var na = (a & m) >>> 0, nb = (b & m) >>> 0, same = na === nb, hosts = Math.max(0, inv - 1), bc = (na | inv) >>> 0;
        var bad = inv > 1 && [a, b].some(function (x) { var n = (x & m) >>> 0; return x === n || x === ((n | inv) >>> 0); });
        var mk = 32 - Math.round(Math.log2(inv + 1));
        return out([[T('Xarxa de l’equip', 'Red del equipo'), n2ip(na), ''], [T('Xarxa de la BMS', 'Red de la BMS'), n2ip(nb), ''], [T('Adreces útils a la xarxa', 'Direcciones útiles en la red'), nf(hosts, 0), '/' + mk], [T('Difusió (broadcast)', 'Difusión (broadcast)'), n2ip(bc), '']]) + (bad ? note(T('Una de les adreces és la de xarxa o la de difusió: no es pot posar a cap equip.', 'Una de las direcciones es la de red o la de difusión: no se puede asignar a ningún equipo.'), 'warn') : '') +
          note(same ? T('Són a la mateixa xarxa: es poden veure directament.', 'Están en la misma red: se pueden ver directamente.') : T('Xarxes diferents: cal porta d’enllaç o canviar la IP.', 'Redes distintas: hace falta puerta de enlace o cambiar la IP.'), same ? 'ok' : 'warn');
      });
  };

  S.acs = function (el) {
    mount(el, T('Potència d’ACS instantània', 'Potencia de ACS instantánea'),
      num('q', T('Cabal de les dutxes/aixetes alhora', 'Caudal de las duchas/grifos a la vez'), 10, 'l/min') + num('a', T('Aigua freda', 'Agua fría'), 10, '°C') + num('b', T('Aigua calenta', 'Agua caliente'), 45, '°C') + num('p', T('Persones (consum diari)', 'Personas (consumo diario)'), 4, ''),
      function (g) {
        var P = g('q') / 60 * 4.186 * (g('b') - g('a')), lit = g('p') * 28, E = lit * 1.163 * (60 - g('a')) / 1000;
        return out([[T('Potència instantània', 'Potencia instantánea'), nf(P, 1), 'kW', 1], [T('Consum diari a 60 °C', 'Consumo diario a 60 °C'), nf(lit, 0), 'l'], [T('Energia diària', 'Energía diaria'), nf(E, 1), 'kWh']]) +
          note(T('Consum diari amb la referència CTE de 28 l/persona·dia a 60 °C.', 'Consumo diario con la referencia CTE de 28 l/persona·día a 60 °C.'));
      });
  };

  SIM.mount = function (id, el, lang) { SIM.lang = lang || 'ca'; FIG.lang = SIM.lang; if (S[id]) S[id](el); };
  SIM.list = function () { return Object.keys(S); };
  // noms de cada calculadora (per a la pestanya Eines)
  SIM.names = {
    unitats: ['Conversor d’unitats', 'Conversor de unidades'], potencia: ['Potència, cabal i salt tèrmic', 'Potencia, caudal y salto térmico'],
    kv: ['Kv d’una vàlvula', 'Kv de una válvula'], bomba: ['Bomba i instal·lació', 'Bomba e instalación'], afinitat: ['Lleis d’afinitat', 'Leyes de afinidad'],
    autoritat: ['Autoritat de vàlvula', 'Autoridad de válvula'], vas: ['Vas d’expansió', 'Vaso de expansión'], velocitat: ['Velocitat i pèrdua en una canonada', 'Velocidad y pérdida en una tubería'],
    lmtd: ['Intercanviador: LMTD i aproximació', 'Intercambiador: LMTD y aproximación'], ohm: ['Calculadora elèctrica', 'Calculadora eléctrica'],
    polsos: ['De polsos a volum o energia', 'De pulsos a volumen o energía'], radiador: ['Potència real d’un radiador', 'Potencia real de un radiador'],
    rosada: ['Punt de rosada', 'Punto de rocío'], corba: ['Corba de calefacció', 'Curva de calefacción'], float: ['Dos registres Modbus', 'Dos registros Modbus'],
    ip: ['Comprovador de xarxa IP', 'Comprobador de red IP'], acs: ['Potència d’ACS instantània', 'Potencia de ACS instantánea']
  };
  window.SIM = SIM;
})();

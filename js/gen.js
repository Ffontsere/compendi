/* Preguntes de càlcul generades: cada vegada surten números nous.
   GEN.list[id] = { l: lliçó, f: funció que retorna una pregunta en el mateix format que les de les lliçons } */
(function () {
  'use strict';
  function fmt(v, d) { return new Intl.NumberFormat('ca-ES', { minimumFractionDigits: d, maximumFractionDigits: d }).format(v); }
  function n(v) { return new Intl.NumberFormat('ca-ES', { maximumFractionDigits: 2 }).format(v); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(a, b, step) { var k = Math.round((a + Math.random() * (b - a)) / step) * step; return +k.toFixed(6); }
  // opcions: correcta + errors típics; si dos surten iguals, se n'afegeixen de raonables
  function mk(qca, qes, c, wrongs, d, unit, eca, ees) {
    var u = unit ? ' ' + unit : '', seen = {}, o = [];
    function add(v) { if (!isFinite(v) || v <= 0 || +v.toFixed(d) === 0) return; /* una opció que s’arrodoneix a 0 no és creïble */ var s = fmt(v, d) + u; if (!seen[s]) { seen[s] = 1; o.push(s); } }
    add(c); wrongs.forEach(add);
    [2, 0.5, 1.5, 0.7, 3, 0.3].forEach(function (k) { if (o.length < 4) add(c * k); });
    o = o.slice(0, 4);
    return { a: 0, gen: 1, ca: { q: qca, o: o, e: eca }, es: { q: qes, o: o.slice(), e: ees } };
  }
  var G = {};

  G.potencia = { l: 'h1', f: function () {
    var Q = rnd(0.3, 3, 0.1), dT = pick([5, 7, 10, 15, 20, 25]), P = 1.163 * Q * dT;
    return mk('Quina potència transporta un circuit de ' + n(Q) + ' m³/h amb un salt de ' + dT + ' K?',
      '¿Qué potencia transporta un circuito de ' + n(Q) + ' m³/h con un salto de ' + dT + ' K?',
      P, [P * 10, Q * dT * 4.186, P / 10], 1, 'kW',
      'P = 1,163 · ' + n(Q) + ' · ' + dT + ' = ' + fmt(P, 1) + ' kW.', 'P = 1,163 · ' + n(Q) + ' · ' + dT + ' = ' + fmt(P, 1) + ' kW.');
  } };
  G.cabal = { l: 'h1', f: function () {
    var P = pick([5, 8, 10, 12, 15, 20, 25, 30, 40, 50]), dT = pick([5, 10, 15, 20]), Q = P / (1.163 * dT);
    return mk('Quin cabal cal per transportar ' + P + ' kW amb un salt de ' + dT + ' K?',
      '¿Qué caudal hace falta para transportar ' + P + ' kW con un salto de ' + dT + ' K?',
      Q, [P / dT, 1.163 * P / dT, Q * 2], 2, 'm³/h',
      'Q = P / (1,163 · ΔT) = ' + P + ' / (1,163 · ' + dT + ') = ' + fmt(Q, 2) + ' m³/h.', 'Q = P / (1,163 · ΔT) = ' + P + ' / (1,163 · ' + dT + ') = ' + fmt(Q, 2) + ' m³/h.');
  } };
  G.kvdp = { l: 'h3', f: function () {
    var kv = pick([1, 1.6, 2.5, 4, 6.3, 10]), Q = rnd(0.3 * kv, 1.1 * kv, 0.1), dp = Math.pow(Q / kv, 2) * 100;
    return mk('Una vàlvula de Kv ' + n(kv) + ' deixa passar ' + n(Q) + ' m³/h. Quina pèrdua de pressió hi ha?',
      'Una válvula de Kv ' + n(kv) + ' deja pasar ' + n(Q) + ' m³/h. ¿Qué pérdida de presión hay?',
      dp, [Q / kv * 100, dp * 10, dp / 10], 1, 'kPa',
      'Δp = (Q / Kv)² = (' + n(Q) + ' / ' + n(kv) + ')² = ' + fmt(dp / 100, 3) + ' bar = ' + fmt(dp, 1) + ' kPa.', 'Δp = (Q / Kv)² = (' + n(Q) + ' / ' + n(kv) + ')² = ' + fmt(dp / 100, 3) + ' bar = ' + fmt(dp, 1) + ' kPa.');
  } };
  G.kvq = { l: 'v3', f: function () {
    var kv = pick([1, 1.6, 2.5, 4, 6.3]), dp = pick([4, 9, 16, 25, 36]), Q = kv * Math.sqrt(dp / 100);
    return mk('Una vàlvula d’equilibrat té Kv ' + n(kv) + ' a la posició ajustada i hi mesures ' + dp + ' kPa. Quin cabal passa?',
      'Una válvula de equilibrado tiene Kv ' + n(kv) + ' en la posición ajustada y mides ' + dp + ' kPa. ¿Qué caudal pasa?',
      Q, [kv * Math.sqrt(dp), kv * dp / 100, Q * 3.16], 2, 'm³/h',
      'Δp = ' + dp + ' kPa = ' + n(dp / 100) + ' bar; Q = Kv · √Δp = ' + n(kv) + ' · ' + n(Math.sqrt(dp / 100)) + ' = ' + fmt(Q, 2) + ' m³/h.', 'Δp = ' + dp + ' kPa = ' + n(dp / 100) + ' bar; Q = Kv · √Δp = ' + n(kv) + ' · ' + n(Math.sqrt(dp / 100)) + ' = ' + fmt(Q, 2) + ' m³/h.');
  } };
  G.afinitat = { l: 'h5', f: function () {
    var s = pick([60, 70, 75, 80, 90]), P0 = pick([0.5, 1, 2, 4, 7.5]), k = s / 100, P = P0 * k * k * k;
    return mk('Una bomba consumeix ' + n(P0) + ' kW al 100 % de velocitat. Quant consumeix aproximadament al ' + s + ' %?',
      'Una bomba consume ' + n(P0) + ' kW al 100 % de velocidad. ¿Cuánto consume aproximadamente al ' + s + ' %?',
      P, [P0 * k, P0 * k * k, P0 * (1 - k)], 2, 'kW',
      'P ∝ n³: ' + n(P0) + ' · ' + n(k) + '³ = ' + fmt(P, 2) + ' kW.', 'P ∝ n³: ' + n(P0) + ' · ' + n(k) + '³ = ' + fmt(P, 2) + ' kW.');
  } };
  G.bomba = { l: 'h4', f: function () {
    var Q = rnd(2, 20, 1), H = rnd(3, 12, 1), e = pick([0.4, 0.5, 0.6]), P = Q * H / (367 * e);
    return mk('Quina potència absorbeix una bomba que dona ' + Q + ' m³/h a ' + H + ' mca amb un rendiment de ' + n(e) + '?',
      '¿Qué potencia absorbe una bomba que da ' + Q + ' m³/h a ' + H + ' mca con un rendimiento de ' + n(e) + '?',
      P, [Q * H / 367, Q * H * e / 367, P * 10], 2, 'kW',
      'P = Q · H / (367 · η) = ' + Q + ' · ' + H + ' / (367 · ' + n(e) + ') = ' + fmt(P, 2) + ' kW.', 'P = Q · H / (367 · η) = ' + Q + ' · ' + H + ' / (367 · ' + n(e) + ') = ' + fmt(P, 2) + ' kW.');
  } };
  G.radiador = { l: 'em1', f: function () {
    var P50 = pick([800, 1000, 1200, 1500, 2000]), t = pick([[70, 60], [60, 50], [55, 45], [50, 40], [45, 35]]), dT = (t[0] + t[1]) / 2 - 20, P = P50 * Math.pow(dT / 50, 1.3);
    return mk('Un radiador dona ' + P50 + ' W a ΔT 50. Quant donarà a ' + t[0] + '/' + t[1] + ' °C amb l’habitació a 20 °C?',
      'Un radiador da ' + P50 + ' W a ΔT 50. ¿Cuánto dará a ' + t[0] + '/' + t[1] + ' °C con la habitación a 20 °C?',
      P, [P50 * dT / 50, P50 * Math.pow(dT / 50, 2), P50 * Math.pow((t[0] - 20) / 50, 1.3)], 0, 'W',
      'ΔT = (' + t[0] + ' + ' + t[1] + ') / 2 − 20 = ' + dT + ' K; P = ' + P50 + ' · (' + dT + ' / 50)^1,3 ≈ ' + fmt(P, 0) + ' W.', 'ΔT = (' + t[0] + ' + ' + t[1] + ') / 2 − 20 = ' + dT + ' K; P = ' + P50 + ' · (' + dT + ' / 50)^1,3 ≈ ' + fmt(P, 0) + ' W.');
  } };
  G.lmtd = { l: 'p6', f: function () {
    var d1 = rnd(4, 15, 1), d2 = d1 + rnd(8, 30, 1), lm = (d2 - d1) / Math.log(d2 / d1);
    return mk('En un intercanviador, la diferència de temperatures és de ' + d1 + ' K en un extrem i de ' + d2 + ' K a l’altre. Quina és la LMTD?',
      'En un intercambiador, la diferencia de temperaturas es de ' + d1 + ' K en un extremo y de ' + d2 + ' K en el otro. ¿Cuál es la LMTD?',
      lm, [(d1 + d2) / 2, d2 - d1, d1], 1, 'K',
      'LMTD = (' + d2 + ' − ' + d1 + ') / ln(' + d2 + ' / ' + d1 + ') = ' + fmt(lm, 1) + ' K: sempre per sota de la mitjana aritmètica.', 'LMTD = (' + d2 + ' − ' + d1 + ') / ln(' + d2 + ' / ' + d1 + ') = ' + fmt(lm, 1) + ' K: siempre por debajo de la media aritmética.');
  } };
  G.acs = { l: 'p3', f: function () {
    var q = pick([6, 8, 10, 12, 15]), tf = pick([8, 10, 12, 15]), tc = pick([40, 45, 50]), dT = tc - tf, P = q / 60 * 4.186 * dT;
    return mk('Quina potència cal per escalfar ' + q + ' l/min d’ACS de ' + tf + ' a ' + tc + ' °C de manera instantània?',
      '¿Qué potencia hace falta para calentar ' + q + ' l/min de ACS de ' + tf + ' a ' + tc + ' °C de forma instantánea?',
      P, [q * 4.186 * dT / 100, q * dT / 60, P * 2], 1, 'kW',
      'P = ' + q + ' / 60 kg/s · 4,186 · ' + dT + ' K = ' + fmt(P, 1) + ' kW (o bé ' + q + ' · ' + dT + ' · 0,07).', 'P = ' + q + ' / 60 kg/s · 4,186 · ' + dT + ' K = ' + fmt(P, 1) + ' kW (o bien ' + q + ' · ' + dT + ' · 0,07).');
  } };
  G.vas = { l: 'h12', f: function () {
    var h = rnd(6, 45, 1), Pi = h / 10 + 0.3;
    return mk('El punt més alt d’una instal·lació és ' + h + ' m per sobre del vas d’expansió. Quina pre-càrrega hi poses?',
      'El punto más alto de una instalación está ' + h + ' m por encima del vaso de expansión. ¿Qué precarga le pones?',
      Pi, [h / 10, h / 10 + 1, h / 100 + 0.3], 1, 'bar',
      'Pi ≈ h / 10 + 0,3 = ' + n(h / 10) + ' + 0,3 = ' + fmt(Pi, 1) + ' bar.', 'Pi ≈ h / 10 + 0,3 = ' + n(h / 10) + ' + 0,3 = ' + fmt(Pi, 1) + ' bar.');
  } };
  G.mono = { l: 'el2', f: function () {
    var P = pick([0.5, 1, 1.5, 2, 3, 4]), c = pick([0.8, 0.85, 0.9]), I = P * 1000 / (230 * c);
    return mk('Quin corrent consumeix un equip monofàsic de ' + n(P) + ' kW a 230 V amb cos φ ' + n(c) + '?',
      '¿Qué corriente consume un equipo monofásico de ' + n(P) + ' kW a 230 V con cos φ ' + n(c) + '?',
      I, [P * 1000 / 230, P * 1000 / (Math.sqrt(3) * 400 * c), I * c * c], 1, 'A',
      'I = P / (V · cos φ) = ' + n(P * 1000) + ' / (230 · ' + n(c) + ') = ' + fmt(I, 1) + ' A.', 'I = P / (V · cos φ) = ' + n(P * 1000) + ' / (230 · ' + n(c) + ') = ' + fmt(I, 1) + ' A.');
  } };
  G.tri = { l: 'el3', f: function () {
    var P = pick([2.2, 4, 5.5, 7.5, 11, 15]), c = pick([0.8, 0.85, 0.9]), I = P * 1000 / (Math.sqrt(3) * 400 * c);
    return mk('Quin corrent per fase consumeix un motor trifàsic de ' + n(P) + ' kW a 400 V amb cos φ ' + n(c) + '?',
      '¿Qué corriente por fase consume un motor trifásico de ' + n(P) + ' kW a 400 V con cos φ ' + n(c) + '?',
      I, [P * 1000 / (400 * c), P * 1000 / (230 * c), P * 1000 / (3 * 400 * c)], 1, 'A',
      'I = P / (√3 · V · cos φ) = ' + n(P * 1000) + ' / (1,732 · 400 · ' + n(c) + ') = ' + fmt(I, 1) + ' A.', 'I = P / (√3 · V · cos φ) = ' + n(P * 1000) + ' / (1,732 · 400 · ' + n(c) + ') = ' + fmt(I, 1) + ' A.');
  } };
  G.mescla = { l: 'h10', f: function () {
    var Q1 = rnd(0.5, 3, 0.5), Q2 = rnd(0.5, 3, 0.5); if (Q1 === Q2) Q2 = Q1 + 0.5;
    var T1 = rnd(60, 80, 5), T2 = rnd(20, 40, 5), Tm = (Q1 * T1 + Q2 * T2) / (Q1 + Q2);
    return mk('Es barregen ' + n(Q1) + ' m³/h a ' + T1 + ' °C amb ' + n(Q2) + ' m³/h a ' + T2 + ' °C. A quina temperatura surt la barreja?',
      'Se mezclan ' + n(Q1) + ' m³/h a ' + T1 + ' °C con ' + n(Q2) + ' m³/h a ' + T2 + ' °C. ¿A qué temperatura sale la mezcla?',
      Tm, [(T1 + T2) / 2, (Q2 * T1 + Q1 * T2) / (Q1 + Q2), Tm + 6], 1, '°C',
      'Tm = (' + n(Q1) + ' · ' + T1 + ' + ' + n(Q2) + ' · ' + T2 + ') / (' + n(Q1) + ' + ' + n(Q2) + ') = ' + fmt(Tm, 1) + ' °C.', 'Tm = (' + n(Q1) + ' · ' + T1 + ' + ' + n(Q2) + ' · ' + T2 + ') / (' + n(Q1) + ' + ' + n(Q2) + ') = ' + fmt(Tm, 1) + ' °C.');
  } };
  G.kcal = { l: 'n4', f: function () {
    var k = pick([6000, 10000, 15000, 20000, 24000, 30000, 50000, 80000]), P = k / 859.845;
    return mk('Una caldera antiga diu ' + n(k) + ' kcal/h. Quants kW són?',
      'Una caldera antigua dice ' + n(k) + ' kcal/h. ¿Cuántos kW son?',
      P, [k / 1000, k * 4.186 / 1000, k / 3600], 1, 'kW',
      '1 kW ≈ 860 kcal/h: ' + n(k) + ' / 860 ≈ ' + fmt(P, 1) + ' kW.', '1 kW ≈ 860 kcal/h: ' + n(k) + ' / 860 ≈ ' + fmt(P, 1) + ' kW.');
  } };
  G.velocitat = { l: 'f2', f: function () {
    var t = pick([[16.1, 'DN15'], [21.7, 'DN20'], [27.3, 'DN25'], [36, 'DN32'], [41.9, 'DN40'], [53.1, 'DN50']]), D = t[0];
    var Q = +(Math.pow(D / 18.8, 2) * rnd(0.5, 1.6, 0.1)).toFixed(1), v = 354 * Q / (D * D);
    return mk('Per un tub d’acer ' + t[1] + ' (diàmetre interior ' + n(D) + ' mm) passen ' + n(Q) + ' m³/h. A quina velocitat va l’aigua?',
      'Por un tubo de acero ' + t[1] + ' (diámetro interior ' + n(D) + ' mm) pasan ' + n(Q) + ' m³/h. ¿A qué velocidad va el agua?',
      v, [v * 3.6, v / 4, v * 10], 2, 'm/s',
      'v = 354 · Q / D² = 354 · ' + n(Q) + ' / ' + n(D) + '² = ' + fmt(v, 2) + ' m/s.', 'v = 354 · Q / D² = 354 · ' + n(Q) + ' / ' + n(D) + '² = ' + fmt(v, 2) + ' m/s.');
  } };
  G.aire = { l: 'ai3', f: function () {
    var V = pick([300, 500, 800, 1000, 1500, 2000, 3000, 5000]), dT = pick([5, 8, 10, 15, 20]), P = 0.34 * V * dT / 1000;
    return mk('Quina potència cal per escalfar ' + n(V) + ' m³/h d’aire ' + dT + ' K?',
      '¿Qué potencia hace falta para calentar ' + n(V) + ' m³/h de aire ' + dT + ' K?',
      P, [1.163 * V * dT / 1000, P * 10, 1.2 * V * dT / 1000], 1, 'kW',
      'P ≈ 0,34 · V · ΔT = 0,34 · ' + n(V) + ' · ' + dT + ' = ' + fmt(P * 1000, 0) + ' W ≈ ' + fmt(P, 1) + ' kW.', 'P ≈ 0,34 · V · ΔT = 0,34 · ' + n(V) + ' · ' + dT + ' = ' + fmt(P * 1000, 0) + ' W ≈ ' + fmt(P, 1) + ' kW.');
  } };
  G.energia = { l: 'e1', f: function () {
    var V = rnd(2, 50, 1), dT = pick([5, 10, 15, 20, 25, 30]), E = 1.163 * V * dT;
    return mk('Un comptador ha comptat ' + V + ' m³ amb un salt mitjà de ' + dT + ' K. Quanta energia és, aproximadament?',
      'Un contador ha contado ' + V + ' m³ con un salto medio de ' + dT + ' K. ¿Cuánta energía es, aproximadamente?',
      E, [V * dT, 4.186 * V * dT, E / 10], 0, 'kWh',
      'E ≈ 1,163 · V · ΔT = 1,163 · ' + V + ' · ' + dT + ' ≈ ' + fmt(E, 0) + ' kWh.', 'E ≈ 1,163 · V · ΔT = 1,163 · ' + V + ' · ' + dT + ' ≈ ' + fmt(E, 0) + ' kWh.');
  } };
  G.polsos = { l: 'c8', f: function () {
    var p = rnd(50, 2000, 10), k = pick([1, 10, 100]), V = p * k / 1000;
    return mk('Un receptor ha comptat ' + n(p) + ' polsos d’un comptador de ' + k + ' l/pols. Quin volum és?',
      'Un receptor ha contado ' + n(p) + ' pulsos de un contador de ' + k + ' l/pulso. ¿Qué volumen es?',
      V, [V * 10, V / 10, V * 1000], 2, 'm³',
      n(p) + ' × ' + k + ' l = ' + n(p * k) + ' l = ' + fmt(V, 2) + ' m³.', n(p) + ' × ' + k + ' l = ' + n(p * k) + ' l = ' + fmt(V, 2) + ' m³.');
  } };
  G.hidro = { l: 'f1', f: function () {
    var h = rnd(5, 60, 1), p = h / 10;
    return mk('Quina pressió de columna d’aigua hi ha al soterrani d’un edifici amb ' + h + ' m d’aigua a sobre?',
      '¿Qué presión de columna de agua hay en el sótano de un edificio con ' + h + ' m de agua encima?',
      p, [h / 100, p + 1, p * 2], 1, 'bar',
      'Cada 10 m d’aigua fan ≈ 1 bar: ' + h + ' / 10 ≈ ' + fmt(p, 1) + ' bar.', 'Cada 10 m de agua dan ≈ 1 bar: ' + h + ' / 10 ≈ ' + fmt(p, 1) + ' bar.');
  } };
  G.perdua = { l: 'f5', f: function () {
    var d1 = rnd(10, 50, 5), f = pick([0.5, 0.7, 1.2, 1.5, 2]), d2 = d1 * f * f;
    return mk('Un circuit perd ' + d1 + ' kPa amb el cabal de disseny. Quant perdrà si el cabal passa a ser ' + n(f) + ' vegades el de disseny?',
      'Un circuito pierde ' + d1 + ' kPa con el caudal de diseño. ¿Cuánto perderá si el caudal pasa a ser ' + n(f) + ' veces el de diseño?',
      d2, [d1 * f, d1 * f * f * f, d1 / f], 1, 'kPa',
      'Δp₂ = Δp₁ · (Q₂ / Q₁)² = ' + d1 + ' · ' + n(f) + '² = ' + fmt(d2, 1) + ' kPa.', 'Δp₂ = Δp₁ · (Q₂ / Q₁)² = ' + d1 + ' · ' + n(f) + '² = ' + fmt(d2, 1) + ' kPa.');
  } };

  G.carnot = { l: 'q6', f: function () {
    var ti = pick([35, 40, 45, 50, 55]), te = pick([-5, 0, 2, 7, 10]), T1 = ti + 273.15, c = T1 / (ti - te);
    return mk('Quin és el COP màxim teòric (Carnot) d’una bomba de calor amb impulsió a ' + ti + ' °C i exterior a ' + te + ' °C?',
      '¿Cuál es el COP máximo teórico (Carnot) de una bomba de calor con impulsión a ' + ti + ' °C y exterior a ' + te + ' °C?',
      c, [ti / (ti - te), (te + 273.15) / (ti - te), c / 2], 1, '',
      'COP màx = T₁ / (T₁ − T₂) = ' + fmt(T1, 2) + ' / ' + (ti - te) + ' = ' + fmt(c, 1) + '. Temperatures en kelvin.', 'COP máx = T₁ / (T₁ − T₂) = ' + fmt(T1, 2) + ' / ' + (ti - te) + ' = ' + fmt(c, 1) + '. Temperaturas en kelvin.');
  } };
  G.dilata = { l: 'q8', f: function () {
    var m = pick([['acer', 'acero', 0.012], ['coure', 'cobre', 0.017]]), L = pick([10, 15, 20, 25, 30, 40, 50]), t2 = pick([50, 60, 70, 80]), dT = t2 - 10, d = m[2] * L * dT;
    return mk('Quant s’allarga un tub de ' + m[0] + ' de ' + L + ' m que passa de 10 °C a ' + t2 + ' °C (α = ' + n(m[2]) + ' mm/m·K)?',
      '¿Cuánto se alarga un tubo de ' + m[1] + ' de ' + L + ' m que pasa de 10 °C a ' + t2 + ' °C (α = ' + n(m[2]) + ' mm/m·K)?',
      d, [d * 10, m[2] * L * t2, d / 10], 1, 'mm',
      'ΔL = α · L · ΔT = ' + n(m[2]) + ' × ' + L + ' × ' + dT + ' = ' + fmt(d, 1) + ' mm.', 'ΔL = α · L · ΔT = ' + n(m[2]) + ' × ' + L + ' × ' + dT + ' = ' + fmt(d, 1) + ' mm.');
  } };
  G.fourier = { l: 'tc5', f: function () {
    var A = pick([1, 2, 5, 10]), e = pick([20, 30, 40, 50, 80, 100]), lam = pick([0.035, 0.04]), dT = pick([10, 15, 20, 25, 30]), Q = lam * A * dT / (e / 1000);
    return mk('Quanta calor passa per ' + A + ' m² d’aïllant de ' + e + ' mm i λ = ' + n(lam) + ' W/m·K amb ' + dT + ' K de diferència?',
      '¿Cuánto calor pasa por ' + A + ' m² de aislante de ' + e + ' mm y λ = ' + n(lam) + ' W/m·K con ' + dT + ' K de diferencia?',
      Q, [lam * A * dT / e, Q * 10, lam * A * dT * (e / 1000)], 1, 'W',
      'Q = λ · A · ΔT / e = ' + n(lam) + ' × ' + A + ' × ' + dT + ' / ' + n(e / 1000) + ' = ' + fmt(Q, 1) + ' W. El gruix va en metres.', 'Q = λ · A · ΔT / e = ' + n(lam) + ' × ' + A + ' × ' + dT + ' / ' + n(e / 1000) + ' = ' + fmt(Q, 1) + ' W. El espesor va en metros.');
  } };
  G.joule = { l: 'el8', f: function () {
    var L = pick([20, 30, 40, 60, 80]), S = pick([1.5, 2.5, 4]), I = pick([5, 8, 10, 16]), R = 0.0175 * L / S, P = I * I * R;
    return mk('Un cable de coure de ' + L + ' m en total (anada i tornada) i ' + n(S) + ' mm² porta ' + I + ' A. Quanta calor s’hi perd (ρ = 0,0175 Ω·mm²/m)?',
      'Un cable de cobre de ' + L + ' m en total (ida y vuelta) y ' + n(S) + ' mm² lleva ' + I + ' A. ¿Cuánto calor se pierde (ρ = 0,0175 Ω·mm²/m)?',
      P, [I * R, P * 2, P / 2], 1, 'W',
      'R = 0,0175 × ' + L + ' / ' + n(S) + ' = ' + fmt(R, 3) + ' Ω; P = I² · R = ' + I + '² × ' + fmt(R, 3) + ' = ' + fmt(P, 1) + ' W.', 'R = 0,0175 × ' + L + ' / ' + n(S) + ' = ' + fmt(R, 3) + ' Ω; P = I² · R = ' + I + '² × ' + fmt(R, 3) + ' = ' + fmt(P, 1) + ' W.');
  } };
  G.motor = { l: 'el7', f: function () {
    var P = pick([1.5, 2.2, 3, 4, 5.5, 7.5, 11]), cf = pick([0.8, 0.82, 0.85, 0.87]), et = pick([0.82, 0.85, 0.88, 0.9]), I = P * 1000 / (Math.sqrt(3) * 400 * cf * et);
    return mk('Quin corrent consumeix un motor trifàsic de ' + n(P) + ' kW de placa a 400 V, amb cos φ = ' + n(cf) + ' i rendiment ' + n(et) + '?',
      '¿Qué corriente consume un motor trifásico de ' + n(P) + ' kW de placa a 400 V, con cos φ = ' + n(cf) + ' y rendimiento ' + n(et) + '?',
      I, [P * 1000 / (400 * cf * et), P * 1000 / (Math.sqrt(3) * 400), I * Math.sqrt(3)], 1, 'A',
      'I = P / (√3 · V · cos φ · η) = ' + n(P * 1000) + ' / (1,732 × 400 × ' + n(cf) + ' × ' + n(et) + ') = ' + fmt(I, 1) + ' A.', 'I = P / (√3 · V · cos φ · η) = ' + n(P * 1000) + ' / (1,732 × 400 × ' + n(cf) + ' × ' + n(et) + ') = ' + fmt(I, 1) + ' A.');
  } };
  G.caiguda = { l: 'el8', f: function () {
    var L = pick([10, 15, 20, 25, 30, 40, 50]), S = pick([1.5, 2.5, 4]), I = pick([2, 4, 6, 10, 16]), dU = 2 * L * I * 0.0175 / S;
    return mk('Una línia monofàsica de ' + L + ' m (només anada) i ' + n(S) + ' mm² de coure porta ' + I + ' A. Quants volts perd (ρ = 0,0175 Ω·mm²/m)?',
      'Una línea monofásica de ' + L + ' m (solo ida) y ' + n(S) + ' mm² de cobre lleva ' + I + ' A. ¿Cuántos voltios pierde (ρ = 0,0175 Ω·mm²/m)?',
      dU, [dU / 2, dU * 2, dU * 10], 1, 'V',
      'ΔU = 2 · L · I · ρ / S = 2 × ' + L + ' × ' + I + ' × 0,0175 / ' + n(S) + ' = ' + fmt(dU, 1) + ' V (el 2 és perquè el corrent va i torna).', 'ΔU = 2 · L · I · ρ / S = 2 × ' + L + ' × ' + I + ' × 0,0175 / ' + n(S) + ' = ' + fmt(dU, 1) + ' V (el 2 es porque la corriente va y vuelve).');
  } };
  G.senyal = { l: 'v7', f: function () {
    var r = pick([[0, 10, 'bar', 'bar'], [0, 16, 'bar', 'bar'], [0, 6, 'bar', 'bar'], [0, 100, '°C', '°C'], [0, 120, '°C', '°C'], [0, 100, '%', '%']]), I = pick([6, 8, 10, 12, 14, 16, 18]),
      x = r[0] + (I - 4) / 16 * (r[1] - r[0]), w = r[0] + I / 20 * (r[1] - r[0]);
    var q = mk('Un transmissor 4–20 mA de rang ' + r[0] + ' a ' + r[1] + ' ' + r[2] + ' dona ' + I + ' mA. Quin valor mesura?',
      'Un transmisor 4–20 mA de rango ' + r[0] + ' a ' + r[1] + ' ' + r[3] + ' da ' + I + ' mA. ¿Qué valor mide?',
      x, [w, x * 1.25, r[0] + (I - 4) / 20 * (r[1] - r[0])], 1, r[2],
      'x = x mín + (I − 4) / 16 · (x màx − x mín) = ' + r[0] + ' + (' + I + ' − 4) / 16 × ' + (r[1] - r[0]) + ' = ' + fmt(x, 1) + ' ' + r[2] + '.', 'x = x mín + (I − 4) / 16 · (x máx − x mín) = ' + r[0] + ' + (' + I + ' − 4) / 16 × ' + (r[1] - r[0]) + ' = ' + fmt(x, 1) + ' ' + r[3] + '.');
    return q;
  } };
  G.recup = { l: 'ai4', f: function () {
    var te = pick([-5, 0, 2, 5, 8]), tx = pick([20, 21, 22, 24]), e = pick([0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85]), ti = te + e * (tx - te);
    ti = Math.round(ti * 2) / 2; var ef = (ti - te) / (tx - te) * 100;
    return mk('Un recuperador rep aire exterior a ' + te + ' °C i extracció a ' + tx + ' °C, i l’aire nou surt a ' + n(ti) + ' °C. Quina eficiència té?',
      'Un recuperador recibe aire exterior a ' + te + ' °C y extracción a ' + tx + ' °C, y el aire nuevo sale a ' + n(ti) + ' °C. ¿Qué eficiencia tiene?',
      ef, [100 - ef, ef * 0.85, Math.min(ef * 1.12, 98)], 0, '%',
      'η = (T imp − T ext) / (T extr − T ext) = (' + n(ti) + ' − (' + te + ')) / (' + tx + ' − (' + te + ')) = ' + fmt(ef, 0) + ' %.', 'η = (T imp − T ext) / (T extr − T ext) = (' + n(ti) + ' − (' + te + ')) / (' + tx + ' − (' + te + ')) = ' + fmt(ef, 0) + ' %.');
  } };
  G.terra = { l: 't2', f: function () {
    var ta = pick([18, 20, 21, 22]), ts = ta + pick([3, 4, 5, 6, 7]), q = 8.92 * Math.pow(ts - ta, 1.1);
    return mk('La superfície d’un terra radiant és a ' + ts + ' °C i l’ambient a ' + ta + ' °C. Quanta calor dona per m² (q ≈ 8,92 · ΔT^1,1)?',
      'La superficie de un suelo radiante está a ' + ts + ' °C y el ambiente a ' + ta + ' °C. ¿Cuánto calor da por m² (q ≈ 8,92 · ΔT^1,1)?',
      q, [8.92 * (ts - ta), q * 2, 8.92 * Math.pow(ts, 1.1) / 10], 0, 'W/m²',
      'q = 8,92 × (' + ts + ' − ' + ta + ')^1,1 = 8,92 × ' + (ts - ta) + '^1,1 = ' + fmt(q, 0) + ' W/m².', 'q = 8,92 × (' + ts + ' − ' + ta + ')^1,1 = 8,92 × ' + (ts - ta) + '^1,1 = ' + fmt(q, 0) + ' W/m².');
  } };
  window.GEN = { list: G, make: function (id) { return G[id] ? G[id].f() : null; } };
})();

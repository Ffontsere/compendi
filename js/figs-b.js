/* Figures · Curs 2: hidràulica i components (estil esquema tècnic) */
(function () {
  var h = FIG.h, C = h.C, T = h.T, t = h.t, L = h.L, A = h.A, R = h.R, P = h.P, svg = h.svg, circ = h.circ, Hd = h.H, dim = h.dim, lead = h.lead, box = h.box;
  var F = FIG.F, rad = function (x, y, w) { return h.radiator(x, y, w || 40, 30); };
  function mono(x, y, s, o) { o = o || {}; o.mono = 1; o.s = o.s || 11; return t(x, y, s, o); }
  function vessel(x, y) { // vas d'expansió: càpsula amb membrana
    return R(x - 11, y - 16, 22, 32, { r: 4, f: '#fff', s: C.ink, w: 1.4 }) + L(x - 11, y, x + 11, y, C.ink, 1) + '<rect x="' + (x - 10) + '" y="' + y + '" width="20" height="15" fill="' + C.ret + '" fill-opacity=".2"/>';
  }

  F.circuit = function () {
    var b = Hd(120, 16, T('Circuit tancat', 'Circuito cerrado')) + Hd(350, 16, T('Circuit obert (ACS)', 'Circuito abierto (ACS)'));
    b += P('M66,46 L66,36 L200,36 L200,72', C.imp, 6) + P('M200,102 L200,160 L66,160 L66,124', C.ret, 6);
    b += h.boiler(40, 46, 52, 78) + t(36, 140, T('caldera', 'caldera'), { s: 10.5, c: C.mut, a: 'end' }) + rad(180, 72) + h.pump(140, 160, 11, 180) + L(100, 160, 100, 182, C.ink, 1.2) + vessel(100, 198);
    b += t(100, 230, T('vas', 'vaso'), { s: 10.5, c: C.mut }) + t(140, 184, T('bomba', 'bomba'), { s: 10.5, c: C.mut }) + t(208, 118, T('emissor', 'emisor'), { s: 10.5, c: C.mut, a: 'start' });
    b += t(136, 94, T('sempre la', 'siempre la'), { s: 10.5, c: C.mut }) + t(136, 107, T('mateixa aigua', 'misma agua'), { s: 10.5, c: C.mut });
    b += L(262, 28, 262, 236, C.ln, 1, { dash: '4 4' });
    b += P('M280,200 L313,200 L313,150', C.afs, 6) + box(290, 80, 46, 70, 'ACS', T('dipòsit', 'depósito'));
    b += P('M313,80 L313,52 L420,52 L420,86', C.acs, 6) + '<path d="M412,86 L428,86 L425,96 L415,96 z" fill="#fff" stroke="' + C.ink + '" stroke-width="1.2"/>';
    b += '<path d="M420,104 L420,150" stroke="' + C.acs + '" stroke-width="2" stroke-dasharray="3 5"/>' + t(420, 168, T('desguàs', 'desagüe'), { s: 10.5, c: C.mut });
    b += t(286, 218, T('xarxa AFS', 'red AFS'), { s: 10.5, c: C.afs, a: 'start' }) + t(365, 236, T('l’aigua es consumeix', 'el agua se consume'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 245, b), cap: T('Tancat: l’aigua dona voltes. Obert: l’aigua entra i se’n va.', 'Cerrado: el agua da vueltas. Abierto: el agua entra y se va.') };
  };

  F.primsec = function () {
    var b = R(10, 24, 185, 206, { f: '#f7f8f9', s: C.ln, w: 1 }) + R(255, 24, 195, 206, { f: '#fff', s: C.ln, w: 1 });
    b += Hd(102, 16, T('Primari: producció', 'Primario: producción')) + Hd(352, 16, T('Secundari: consum', 'Secundario: consumo'));
    b += h.boiler(32, 84, 52, 74);
    b += P('M58,84 L58,60 L215,60', C.imp, 6) + P('M215,196 L58,196 L58,158', C.ret, 6) + h.pump(145, 60, 11);
    b += box(208, 46, 16, 166) + t(216, 224, T('separador', 'separador'), { s: 10.5, c: C.mut });
    b += P('M224,74 L320,74 L320,98', C.imp, 5) + P('M320,128 L320,176 L224,176', C.ret, 5) + h.pump(275, 74, 10) + rad(300, 98);
    b += P('M224,90 L410,90 L410,138', C.imp, 5) + P('M410,168 L410,186 L224,186', C.ret, 5) + h.pump(370, 90, 10) + rad(390, 138);
    b += t(290, 150, T('circuit 1', 'circuito 1'), { s: 10, c: C.mut, a: 'end' }) + t(410, 206, T('circuit 2', 'circuito 2'), { s: 10, c: C.mut });
    return { svg: svg(460, 238, b), cap: T('Cada costat té la seva bomba; el separador evita que es molestin.', 'Cada lado tiene su bomba; el separador evita que se molesten.') };
  };

  F.separador = function () {
    var b = '', cases = ['Qp = Qs', 'Qp > Qs', 'Qp < Qs'];
    cases.forEach(function (c, i) {
      var x = 30 + i * 148;
      b += P('M' + x + ',60 L' + (x + 44) + ',60', C.imp, 6) + P('M' + (x + 66) + ',60 L' + (x + 110) + ',60', i === 2 ? '#9b72c9' : C.imp, 6);
      b += P('M' + (x + 110) + ',160 L' + (x + 66) + ',160', C.ret, 6) + P('M' + (x + 44) + ',160 L' + x + ',160', i === 1 ? '#9b72c9' : C.ret, 6);
      b += box(x + 44, 36, 22, 148);
      if (i === 1) b += A(x + 55, 72, x + 55, 148, 'imp', 2);
      if (i === 2) b += A(x + 55, 148, x + 55, 72, 'ret', 2);
      b += mono(x + 55, 24, c, { s: 12, w: 700 });
      b += t(x + 55, 204, [T('cap barreja', 'sin mezcla'), T('el retorn s’escalfa', 'el retorno se calienta'), T('la impulsió es refreda', 'la impulsión se enfría')][i], { s: 11, c: i ? C.imp : C.afs, w: 700 });
    });
    b += t(14, 54, 'P', { s: 10.5, c: C.mut }) + t(448, 54, 'S', { s: 10.5, c: C.mut }) + t(230, 222, T('lila = aigua barrejada', 'lila = agua mezclada'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 230, b), cap: T('Què passa al separador segons els cabals de primari (P) i secundari (S).', 'Qué pasa en el separador según los caudales de primario (P) y secundario (S).') };
  };

  F.vas = function () {
    function v(x, lvl, lab, sub) {
      var s = '<clipPath id="cv' + x + '"><rect x="' + (x - 50) + '" y="30" width="100" height="160" rx="40"/></clipPath>';
      s += '<rect x="' + (x - 50) + '" y="' + lvl + '" width="100" height="' + (192 - lvl) + '" fill="' + C.ret + '" fill-opacity=".22" clip-path="url(#cv' + x + ')"/>';
      s += '<rect x="' + (x - 50) + '" y="30" width="100" height="160" rx="40" fill="none" stroke="' + C.ink + '" stroke-width="1.6"/>';
      s += '<path d="M' + (x - 50) + ',' + lvl + ' Q' + x + ',' + (lvl - 16) + ' ' + (x + 50) + ',' + lvl + '" fill="none" stroke="' + C.ink + '" stroke-width="1.6"/>';
      s += t(x, 64, T('gas (nitrogen)', 'gas (nitrógeno)'), { s: 11, c: C.mut }) + t(x, Math.min(lvl + 26, 180), T('aigua', 'agua'), { s: 11, c: C.ret, w: 700 });
      s += P('M' + x + ',190 L' + x + ',222', C.ret, 5, false) + t(x, 242, lab, { s: 12, w: 700, c: C.dk }) + t(x, 258, sub, { s: 10.5, c: C.mut });
      return s;
    }
    var b = v(120, 160, T('En fred', 'En frío'), T('poca aigua al vas', 'poca agua en el vaso')) + v(340, 100, T('En calent', 'En caliente'), T('l’aigua dilatada entra', 'el agua dilatada entra'));
    b += lead(170, 155, 200, 120, T('membrana', 'membrana'), { s: 10.5 }) + A(210, 150, 270, 150, 'imp', 1.6) + mono(240, 140, '+60 K', { c: C.imp });
    return { svg: svg(460, 266, b), cap: T('La membrana separa el gas de l’aigua; el gas fa de molla i absorbeix la dilatació.', 'La membrana separa el gas del agua; el gas hace de muelle y absorbe la dilatación.') };
  };

  F.puntneutre = function () {
    var b = P('M60,190 L60,50 L400,50 L400,190 L246,190', C.imp, 6) + P('M214,190 L60,190', C.ret, 6);
    b += h.pump(230, 190, 14, 180) + L(160, 190, 160, 214, C.ink, 1.2) + vessel(160, 230);
    b += h.probe(192, 190, 'P1', '#fff') + h.probe(270, 190, 'P2', '#fff');
    b += lead(176, 230, 200, 250, T('vas = punt neutre', 'vaso = punto neutro'), { w: 700, c: C.dk });
    b += mono(300, 214, '+Δp', { s: 12, w: 700, c: C.imp }) + t(300, 230, T('la pressió puja', 'la presión sube'), { s: 10.5, c: C.imp });
    b += h.valve(300, 50, { s: 9 }) + h.act(300, 50) + t(230, 80, T('elements amb pèrdua: millor a la impulsió', 'elementos con pérdida: mejor en la impulsión'), { s: 10.5, c: C.afs, w: 700 });
    b += t(100, 214, T('aspiració', 'aspiración'), { s: 10.5, c: C.mut }) + t(400, 214, T('impulsió', 'impulsión'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 262, b), cap: T('Amb el vas a l’aspiració, la bomba només suma pressió (P2 − P1) al circuit i no hi entra aire.', 'Con el vaso en la aspiración, la bomba solo suma presión (P2 − P1) al circuito y no entra aire.') };
  };

  F.kv = function () {
    var b = P('M30,70 L430,70', C.ret, 7) + h.valve(230, 70, { s: 12 });
    b += L(150, 64, 150, 44, C.ink, 1) + h.gauge(150, 32, '', -40) + mono(128, 36, 'p₁', { s: 12, w: 700, a: 'end' });
    b += L(310, 64, 310, 44, C.ink, 1) + h.gauge(310, 32, '', 20) + mono(332, 36, 'p₂', { s: 12, w: 700, a: 'start' });
    b += mono(230, 102, 'Δp = p₁ − p₂', { s: 12, c: C.dk, w: 700 });
    var x0 = 60, y0 = 270, w = 360, hh = 135;
    b += h.axes(x0, y0, w, hh, 'Δp (bar)', 'Q (m³/h)', { n: 4 });
    b += h.plot(function (d) { return 2.5 * Math.sqrt(d); }, x0, y0, w, hh, 0, 2, 4, C.teal);
    var px = x0 + w / 2, py = y0 - 2.5 / 4 * hh;
    b += L(px, y0, px, py, C.mut, 1, { dash: '4 4' }) + L(x0, py, px, py, C.mut, 1, { dash: '4 4' }) + circ(px, py, 4, { f: C.teal, s: C.teal });
    b += mono(px, y0 + 14, '1') + mono(x0 + w, y0 + 14, '2') + mono(x0 - 6, py + 4, '2,5', { a: 'end' }) + mono(px + 10, py + 20, 'Kv = 2,5', { a: 'start', s: 12, w: 700, c: C.teal });
    b += mono(x0 + w - 4, y0 - hh + 14, 'Q = Kv · √Δp', { a: 'end', c: C.dk });
    return { svg: svg(460, 300, b), cap: T('El Kv és el cabal que passa quan el Δp és d’1 bar.', 'El Kv es el caudal que pasa cuando el Δp es de 1 bar.') };
  };

  F.bomba = function () {
    var cx = 220, cy = 135, b = '';
    // voluta en espiral
    var d = '';
    for (var a = 0; a <= 360; a += 10) { var r = 70 + a / 360 * 26, rr = a * Math.PI / 180; d += (a ? ' L' : 'M') + (cx + r * Math.cos(rr - Math.PI / 2)).toFixed(1) + ',' + (cy + r * Math.sin(rr - Math.PI / 2)).toFixed(1); }
    b += '<path d="' + d + ' L' + (cx - 10) + ',' + (cy - 96) + ' L' + (cx + 150) + ',' + (cy - 96) + ' M' + (cx) + ',' + (cy - 70) + ' L' + (cx + 150) + ',' + (cy - 70) + '" fill="none" stroke="' + C.ink + '" stroke-width="2"/>';
    b += circ(cx, cy, 60, { f: '#f4f6f7', s: C.mut, w: 1 });
    for (var i = 0; i < 6; i++) b += '<path d="M' + (cx + 16) + ',' + cy + ' Q' + (cx + 40) + ',' + (cy - 10) + ' ' + (cx + 56) + ',' + (cy - 26) + '" transform="rotate(' + (i * 60) + ' ' + cx + ' ' + cy + ')" fill="none" stroke="' + C.dk + '" stroke-width="3.2" stroke-linecap="round"/>';
    b += circ(cx, cy, 14, { f: '#fff', s: C.ink, w: 1.6 }) + '<path d="M' + (cx - 30) + ',' + (cy + 30) + ' A42,42 0 0,1 ' + (cx - 30) + ',' + (cy - 30) + '" fill="none" stroke="' + C.mut + '" stroke-width="1" marker-end="url(#ar-mut)"/>';
    b += A(cx + 120, cy - 83, cx + 190, cy - 83, 'imp', 2.2) + t(cx + 190, cy - 104, T('sortida a pressió', 'salida a presión'), { s: 11, c: C.imp, a: 'end' });
    b += lead(cx + 44, cy + 12, 340, 170, T('rodet', 'rodete'), { s: 11, w: 700 }) + t(340, 186, T('llança l’aigua enfora', 'empuja el agua fuera'), { s: 10.5, c: C.mut, a: 'start' });
    b += lead(cx - 88, cy + 30, 60, 196, T('voluta', 'voluta'), { s: 11, w: 700, a: 'end' }) + t(10, 214, T('converteix velocitat en pressió', 'convierte velocidad en presión'), { s: 10.5, c: C.mut, a: 'start' });
    b += lead(cx - 6, cy + 6, 250, 232, T('entrada pel centre (aspiració)', 'entrada por el centro (aspiración)'), { s: 11, c: C.ret });
    return { svg: svg(460, 240, b), cap: T('Secció d’una bomba centrífuga: el rodet dona velocitat i la voluta la transforma en pressió.', 'Sección de una bomba centrífuga: el rodete da velocidad y la voluta la transforma en presión.') };
  };

  function qh(x0, y0, w, hh) { return h.axes(x0, y0, w, hh, 'Q (m³/h)', 'H (mca)', { n: 4 }); }
  F.corba = function () {
    var x0 = 50, y0 = 245, w = 380, hh = 205, qm = 12, hm = 12, b = qh(x0, y0, w, hh);
    function X(q) { return x0 + q / qm * w; } function Y(H) { return y0 - H / hm * hh; }
    b += h.plot(function (q) { return 10 - 0.06 * q * q; }, x0, y0, w, hh, 0, qm, hm, C.dk, { w: 2.6 });
    b += h.plot(function (q) { return 0.1 * q * q; }, x0, y0, w, hh, 0, 10.9, hm, C.imp, { xb: qm });
    b += h.plot(function (q) { return 0.25 * q * q; }, x0, y0, w, hh, 0, 6.9, hm, C.imp, { dash: '6 5', xb: qm });
    b += circ(X(7.9), Y(6.25), 5, { f: C.y, s: C.ink }) + circ(X(5.68), Y(8.06), 4, { f: '#fff', s: C.ink });
    b += lead(X(7.9), Y(6.25), X(6.4), Y(3), T('punt de treball', 'punto de trabajo'), { w: 700, a: 'end' });
    b += lead(X(5.68), Y(8.06), X(3.2), Y(10.6), T('vàlvules més tancades', 'válvulas más cerradas'), { c: C.imp, a: 'end' });
    b += t(X(11.6), Y(1.3), T('bomba', 'bomba'), { s: 11, c: C.dk, w: 700, a: 'end' }) + t(X(10.4), Y(11.4), T('instal·lació', 'instalación'), { s: 11, c: C.imp, w: 700, a: 'end' });
    [0, 3, 6, 9, 12].forEach(function (v) { b += mono(X(v), y0 + 14, v, { c: C.mut }); });
    [3, 6, 9, 12].forEach(function (v) { b += mono(x0 - 6, Y(v) + 4, v, { a: 'end', c: C.mut }); });
    return { svg: svg(460, 280, b), cap: T('El cabal surt d’on es creuen la corba de la bomba i la de la instal·lació.', 'El caudal sale de donde se cruzan la curva de la bomba y la de la instalación.') };
  };

  F.modes = function () {
    var x0 = 50, y0 = 245, w = 380, hh = 205, hm = 12, b = qh(x0, y0, w, hh);
    b += h.plot(function (q) { return 10 - 0.06 * q * q; }, x0, y0, w, hh, 0, 12, hm, C.mut, { dash: '5 5', w: 1.4 });
    // les dues regulacions acaben al punt de disseny (8,16 m³/h; 6 mca), sobre la corba màxima
    b += h.plot(function () { return 6; }, x0, y0, w, hh, 0, 8.16, hm, C.teal, { w: 2.6, xb: 12 });
    b += h.plot(function (q) { return 3 + 3 * q / 8.16; }, x0, y0, w, hh, 0, 8.16, hm, C.imp, { w: 2.6, xb: 12 });
    b += t(x0 + 10, y0 - 10 / hm * hh - 8, T('corba màxima', 'curva máxima'), { a: 'start', s: 11, c: C.mut });
    [0, 3, 6, 9, 12].forEach(function (v) { b += mono(x0 + v / 12 * w, y0 + 14, v, { c: C.mut }); });
    [3, 6, 9, 12].forEach(function (v) { b += mono(x0 - 6, y0 - v / hm * hh + 4, v, { a: 'end', c: C.mut }); });
    b += t(x0 + 20, y0 - 6 / hm * hh - 8, T('Δp constant', 'Δp constante'), { a: 'start', s: 12, w: 700, c: C.teal });
    b += t(x0 + 120, y0 - 3 / hm * hh + 2, T('Δp proporcional (estalvia més)', 'Δp proporcional (ahorra más)'), { a: 'start', s: 12, w: 700, c: C.imp });
    b += A(x0 + w * .75, y0 - 10, x0 + w * .45, y0 - 10, 'mut', 1.2) + t(x0 + w * .77, y0 - 6, T('el cabal baixa', 'el caudal baja'), { s: 10.5, c: C.mut, a: 'start' });
    return { svg: svg(460, 280, b), cap: T('Com respon una bomba electrònica quan baixa el cabal, segons el mode.', 'Cómo responde una bomba electrónica cuando baja el caudal, según el modo.') };
  };

  F.serieparalel = function () {
    var x0 = 50, y0 = 245, w = 380, hh = 205, hm = 22, b = qh(x0, y0, w, hh);
    b += h.plot(function (q) { return 10 - 0.1 * q * q; }, x0, y0, w, hh, 0, 10, hm, C.dk, { w: 2.4, xb: 20 });
    b += h.plot(function (q) { return 10 - 0.025 * q * q; }, x0, y0, w, hh, 0, 20, hm, C.teal, { w: 2.4 });
    b += h.plot(function (q) { return 20 - 0.2 * q * q; }, x0, y0, w, hh, 0, 10, hm, C.ref, { w: 2.4, xb: 20 });
    b += h.plot(function (q) { return 0.12 * q * q; }, x0, y0, w, hh, 0, 13.5, hm, C.imp, { dash: '6 5', xb: 20 });
    b += t(x0 + 10, y0 - 7.5 / hm * hh, T('1 bomba', '1 bomba'), { s: 11, w: 700, c: C.dk, a: 'start' });
    [0, 5, 10, 15, 20].forEach(function (v) { b += mono(x0 + v / 20 * w, y0 + 14, v, { c: C.mut }); });
    [5, 10, 15, 20].forEach(function (v) { b += mono(x0 - 6, y0 - v / hm * hh + 4, v, { a: 'end', c: C.mut }); });
    b += t(x0 + 14.5 / 20 * w, y0 - 7.5 / hm * hh, T('2 en paral·lel', '2 en paralelo'), { s: 11, w: 700, c: C.teal });
    b += t(x0 + 150, y0 - 19 / hm * hh, T('2 en sèrie', '2 en serie'), { s: 11, w: 700, c: C.ref });
    b += t(x0 + 300, y0 - 20 / hm * hh, T('instal·lació', 'instalación'), { s: 11, w: 700, c: C.imp });
    return { svg: svg(460, 280, b), cap: T('En paral·lel el cabal puja, però no es dobla: la instal·lació ho limita.', 'En paralelo el caudal sube, pero no se duplica: la instalación lo limita.') };
  };

  F.vies = function () {
    var b = '';
    b += Hd(75, 18, T('2 vies', '2 vías')) + P('M15,90 L135,90', C.imp, 6) + h.valve(75, 90, { s: 11 }) + h.act(75, 90);
    b += t(75, 134, T('obre o tanca', 'abre o cierra'), { s: 11, c: C.mut }) + t(75, 150, T('cabal variable', 'caudal variable'), { s: 11, w: 700 });
    b += Hd(230, 18, T('3 vies mescladora', '3 vías mezcladora'));
    b += P('M168,90 L218,90', C.imp, 6) + P('M230,150 L230,103', C.ret, 6) + P('M242,90 L292,90', '#9b72c9', 6) + h.valve3(230, 90, { s: 11 }) + h.act(230, 79);
    b += mono(172, 82, 'A', { w: 700 }) + mono(242, 146, 'B', { w: 700 }) + mono(286, 82, 'AB', { w: 700 }) + t(230, 172, T('2 entrades → 1 sortida', '2 entradas → 1 salida'), { s: 11, c: C.mut });
    b += Hd(385, 18, T('3 vies diversora', '3 vías diversora'));
    b += P('M325,90 L373,90', C.imp, 6) + P('M397,90 L445,90', C.imp, 6) + P('M385,103 L385,150', C.imp, 6) + h.valve3(385, 90, { s: 11 }) + h.act(385, 79);
    b += mono(331, 82, 'AB', { w: 700 }) + mono(440, 82, 'A', { w: 700 }) + mono(397, 146, 'B', { w: 700 }) + t(385, 172, T('1 entrada → 2 sortides', '1 entrada → 2 salidas'), { s: 11, c: C.mut });
    return { svg: svg(460, 186, b), cap: T('Les vàlvules de 3 vies reparteixen o barregen el cabal sense tallar-lo.', 'Las válvulas de 3 vías reparten o mezclan el caudal sin cortarlo.') };
  };

  F.caracteristica = function () {
    var x0 = 50, y0 = 245, w = 360, hh = 205, b = h.axes(x0, y0, w, hh, T('obertura o cabal (%)', 'apertura o caudal (%)'), '%', { n: 4 });
    function coil(f) { return (1 - Math.exp(-3.2 * f)) / (1 - Math.exp(-3.2)); }
    b += h.plot(function (x) { return 100 * coil(x / 100); }, x0, y0, w, hh, 0, 100, 100, C.imp, { dash: '6 5' });
    b += h.plot(function (x) { return x > 0 ? 100 * Math.pow(30, x / 100 - 1) : 0; }, x0, y0, w, hh, 0, 100, 100, C.teal, { w: 2.4 });
    b += h.plot(function (x) { return x > 0 ? 100 * coil(Math.pow(30, x / 100 - 1)) : 0; }, x0, y0, w, hh, 0, 100, 100, C.dk, { w: 2.4 });
    b += lead(x0 + w * .12, y0 - hh * .35, x0 + 8, y0 - hh * .95, T('bateria: potència segons cabal', 'batería: potencia según caudal'), { c: C.imp, w: 700 });
    b += lead(x0 + w * .93, y0 - hh * .788, x0 + w * .985, y0 - hh * .06, T('vàlvula isopercentual', 'válvula isoporcentual'), { c: C.teal, w: 700, a: 'end' });
    b += lead(x0 + w * .5, y0 - hh * .46, x0 + w * .92, y0 - hh * .18, T('resultat ≈ lineal', 'resultado ≈ lineal'), { c: C.dk, w: 700, a: 'end' });
    return { svg: svg(460, 275, b), cap: T('La vàlvula isopercentual compensa la bateria: la potència respon gairebé en línia recta a l’obertura.', 'La válvula isoporcentual compensa la batería: la potencia responde casi en línea recta a la apertura.') };
  };

  F.autoritat = function () {
    var x0 = 50, y0 = 245, w = 360, hh = 205, b = h.axes(x0, y0, w, hh, T('obertura (%)', 'apertura (%)'), T('cabal (%)', 'caudal (%)'), { n: 4 });
    [[1, C.dk], [0.5, C.teal], [0.25, C.y], [0.1, C.imp]].forEach(function (c, i) {
      var a = c[0];
      b += h.plot(function (x) { var u = x / 100; return u <= 0 ? 0 : 100 / Math.sqrt(a / (u * u) + (1 - a)); }, x0, y0, w, hh, 0, 100, 100, c[1], { w: 2 });
      b += L(x0 + w - 70, y0 - 90 + i * 16, x0 + w - 54, y0 - 90 + i * 16, c[1], 2.4) + mono(x0 + w - 48, y0 - 86 + i * 16, 'a = ' + String(a).replace('.', ','), { a: 'start', c: c[1], w: 700 });
    });
    b += t(x0 + w - 70, y0 - 106, T('autoritat', 'autoridad'), { s: 10.5, c: C.mut, a: 'start' });
    return { svg: svg(460, 275, b), cap: T('Amb poca autoritat, la vàlvula gairebé no regula fins que és a punt de tancar. Objectiu: a ≥ 0,5.', 'Con poca autoridad, la válvula casi no regula hasta que está a punto de cerrar. Objetivo: a ≥ 0,5.') };
  };

  F.equilibrat = function () {
    var b = P('M30,40 L430,40', C.imp, 6) + P('M430,196 L30,196', C.ret, 6);
    var xs = [110, 250, 390], before = [150, 100, 55];
    xs.forEach(function (x, i) {
      b += P('M' + x + ',40 L' + x + ',80', C.imp, 4, false) + rad(x - 20, 80) + P('M' + x + ',110 L' + x + ',196', C.ret, 4, false) + h.valve(x, 152, { s: 7, rot: 90 });
      b += '<rect x="' + (x + 22) + '" y="' + (140 - before[i] * .4) + '" width="10" height="' + (before[i] * .4) + '" fill="' + C.mut + '"/>' + '<rect x="' + (x + 36) + '" y="100" width="10" height="40" fill="' + C.teal + '"/>';
      b += mono(x + 34, 172, before[i] + '→100 %', { s: 10 });
    });
        b += '<rect x="30" y="218" width="10" height="10" fill="' + C.mut + '"/>' + t(46, 227, T('sense equilibrar', 'sin equilibrar'), { s: 10.5, a: 'start' }) + '<rect x="170" y="218" width="10" height="10" fill="' + C.teal + '"/>' + t(186, 227, T('amb vàlvules d’equilibrat (cabal de disseny)', 'con válvulas de equilibrado (caudal de diseño)'), { s: 10.5, a: 'start' });
    return { svg: svg(460, 238, b), cap: T('Sense equilibrar, el circuit més proper a la bomba s’emporta més aigua i el més llunyà no arriba.', 'Sin equilibrar, el circuito más cercano a la bomba se lleva más agua y el más lejano no llega.') };
  };

  F.regdp = function () {
    var b = P('M60,230 L60,40', C.imp, 6) + P('M210,40 L210,230', C.ret, 6);
    [80, 140].forEach(function (y) { b += P('M60,' + y + ' L105,' + y, C.imp, 4, false) + rad(105, y - 15) + P('M145,' + y + ' L210,' + y, C.ret, 4, false); });
    b += box(197, 178, 26, 30, '', '', { f: C.pale }) + L(197, 193, 223, 193, C.ink, 1) + t(236, 186, T('regulador de Δp', 'regulador de Δp'), { s: 11.5, w: 700, c: C.dk, a: 'start', halo: 1 });
    b += '<path d="M60,60 L30,60 L30,250 L250,250 L250,205 L223,205" fill="none" stroke="' + C.dk + '" stroke-width="1.2" stroke-dasharray="5 3"/>';
    b += t(258, 245, T('capil·lar connectat a la impulsió', 'capilar conectado a la impulsión'), { s: 10.5, c: C.dk, a: 'start', halo: 1 });
    b += dim(300, 50, 300, 160, '', {}) + mono(310, 100, 'P1 − P2 = Δp', { a: 'start', w: 700 }) + t(310, 116, T('constant a tota la branca', 'constante en toda la rama'), { s: 10.5, a: 'start', c: C.mut });
    b += L(213, 50, 296, 50, C.mut, .8, { dash: '2 3' }) + L(213, 160, 296, 160, C.mut, .8, { dash: '2 3' });
    b += h.probe(60, 60, 'P1', '#fff') + h.probe(210, 163, 'P2', '#fff');
    return { svg: svg(460, 288, b + h.legend(270, [['imp',T('impulsió', 'impulsión')],['ret',T('retorn', 'retorno')]])), cap: T('El regulador «mira» la pressió d’impulsió (P1) pel capil·lar, la compara amb la del retorn (P2) i ajusta el pas.', 'El regulador «mira» la presión de impulsión (P1) por el capilar, la compara con la del retorno (P2) y ajusta el paso.') };
  };

  F.picv = function () {
    var b = R(40, 96, 380, 74, { r: 4, f: '#f6f7f8', s: C.ink, w: 1.8 });
    b += P('M6,133 L40,133', C.imp, 7) + P('M420,133 L454,133', C.imp, 7);
    b += L(160, 96, 160, 170, C.ln, 1, { dash: '3 3' }) + L(290, 96, 290, 170, C.ln, 1, { dash: '3 3' });
    // 1 regulador Δp: membrana i molla
    b += L(60, 133, 140, 133, C.imp, 2) + '<path d="M78,112 Q100,124 122,112" fill="none" stroke="' + C.ink + '" stroke-width="1.6"/>' + '<path d="M92,104 l4,-6 l4,6 l4,-6 l4,6" fill="none" stroke="' + C.ink + '" stroke-width="1.2"/>' + L(100, 118, 100, 133, C.ink, 1.4);
    // 2 prereglatge: orifici ajustable
    b += L(170, 133, 280, 133, C.imp, 2) + L(225, 112, 225, 128, C.ink, 2.2) + L(225, 138, 225, 154, C.ink, 2.2) + '<path d="M207,152 L243,114" stroke="' + C.acs + '" stroke-width="1.6" marker-end="url(#ar-acs)"/>';
    // 3 control + actuador
    b += L(300, 133, 400, 133, C.imp, 2) + h.valve(350, 133, { s: 10 }) + L(350, 123, 350, 74, C.ink, 1.4) + box(326, 50, 48, 24, '', '', { f: C.pale }) + t(350, 42, T('actuador', 'actuador'), { s: 10.5, c: C.mut });
    b += t(100, 196, '1. ' + T('regulador de Δp', 'regulador de Δp'), { s: 11, w: 700, c: C.teal }) + t(225, 196, '2. ' + T('prereglatge', 'preajuste'), { s: 11, w: 700, c: C.acs }) + t(350, 196, '3. ' + T('control', 'control'), { s: 11, w: 700, c: C.ret });
    b += t(100, 212, T('absorbeix canvis de pressió', 'absorbe cambios de presión'), { s: 10.5, c: C.mut }) + t(225, 212, T('fixa el cabal màxim', 'fija el caudal máximo'), { s: 10.5, c: C.mut }) + t(350, 212, T('obre segons el termòstat', 'abre según el termostato'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 224, b), cap: T('Una PICV són tres funcions en un sol cos.', 'Una PICV son tres funciones en un solo cuerpo.') };
  };

  F.ncno = function () {
    function u(x, closed, lab, sub) {
      var s = P('M' + (x - 80) + ',130 L' + (x - 14) + ',130', C.imp, 6, false) + P('M' + (x + 14) + ',130 L' + (x + 80) + ',130', closed ? C.ln : C.imp, 6, false);
      s += h.valve(x, 130, { s: 13, f: closed ? C.ink : '#fff' }) + L(x, 119, x, 92, C.ink, 1.4) + box(x - 26, 58, 52, 34, '0 V', '', { f: C.pale, fs: 11 });
      s += t(x, 178, lab, { s: 12, w: 700, c: C.dk }) + t(x, 196, sub, { s: 11, c: closed ? C.imp : C.afs, w: 700 });
      return s;
    }
    var b = u(115, true, T('NC: normalment tancada', 'NC: normalmente cerrada'), T('sense tensió → tancada', 'sin tensión → cerrada')) + u(345, false, T('NO: normalment oberta', 'NA: normalmente abierta'), T('sense tensió → oberta', 'sin tensión → abierta'));
    b += t(230, 24, T('Què fa la vàlvula si es talla el corrent?', '¿Qué hace la válvula si se corta la corriente?'), { s: 12, c: C.mut });
    b += t(230, 218, T('símbol ple = tancada', 'símbolo lleno = cerrada'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 228, b), cap: T('NC i NO descriuen la posició de la vàlvula sense alimentació.', 'NC y NA describen la posición de la válvula sin alimentación.') };
  };
})();

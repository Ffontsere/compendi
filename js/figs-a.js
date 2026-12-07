/* Figures · Curs 1: fonaments (estil esquema tècnic) */
(function () {
  var h = FIG.h, C = h.C, T = h.T, t = h.t, L = h.L, A = h.A, R = h.R, P = h.P, svg = h.svg, circ = h.circ, Hd = h.H, dim = h.dim, lead = h.lead, box = h.box;
  var F = FIG.F;
  function mono(x, y, s, o) { o = o || {}; o.mono = 1; o.s = o.s || 11; return t(x, y, s, o); }

  F.prefixos = function () {
    var b = '', x0 = 40, w = 380, ys = 70, ticks = [['m', T('mil·li', 'mili'), '10⁻³', 'mm · mbar'], ['—', T('unitat', 'unidad'), '10⁰', 'W · Pa · m'], ['k', T('quilo', 'kilo'), '10³', 'kW · kPa · kWh'], ['M', 'mega', '10⁶', 'MW · MWh']];
    b += L(x0, ys, x0 + w, ys, C.ink, 1.4);
    ticks.forEach(function (k, i) {
      var x = x0 + i * w / 3;
      b += L(x, ys - 6, x, ys + 6, C.ink, 1.4) + t(x, ys - 16, k[0], { s: 22, w: 700, c: C.dk }) + mono(x, ys + 22, k[2]) + t(x, ys + 38, k[1], { s: 11, c: C.mut }) + mono(x, ys + 60, k[3], { c: C.ink });
      if (i < 3) b += '<path d="M' + (x + 18) + ',' + (ys - 34) + ' Q' + (x + w / 6) + ',' + (ys - 52) + ' ' + (x + w / 3 - 18) + ',' + (ys - 34) + '" fill="none" stroke="' + C.teal + '" stroke-width="1.2" marker-end="url(#ar-teal)"/>' + mono(x + w / 6, ys - 50, '×1000', { c: C.teal, w: 700 });
    });
    b += R(x0 - 20, ys + 78, w + 40, 30, { f: C.pale, s: C.ln, w: 1 }) + t(230, ys + 98, T('Exemple: 25 kW = 25.000 W = 0,025 MW', 'Ejemplo: 25 kW = 25.000 W = 0,025 MW'), { s: 12, mono: 1 });
    return { svg: svg(460, 190, b), cap: T('Cada salt de prefix multiplica o divideix per 1.000.', 'Cada salto de prefijo multiplica o divide por 1.000.') };
  };

  F.energia = function () {
    var x0 = 50, y0 = 200, w = 380, hh = 150, b = h.axes(x0, y0, w, hh, T('hora del dia', 'hora del día'), T('potència (kW)', 'potencia (kW)'), { n: 4 });
    var prof = [[0, 4], [6, 14], [9, 8], [17, 11], [22, 4], [24, 4]], d = 'M' + x0 + ',' + y0, pm = 16;
    function X(hr) { return x0 + hr / 24 * w; } function Y(p) { return y0 - p / pm * hh; }
    for (var i = 0; i < prof.length - 1; i++) d += ' L' + X(prof[i][0]) + ',' + Y(prof[i][1]) + ' L' + X(prof[i + 1][0]) + ',' + Y(prof[i][1]);
    d += ' L' + X(24) + ',' + y0 + ' z';
    b += '<path d="' + d + '" fill="' + C.teal + '" fill-opacity=".16" stroke="' + C.teal + '" stroke-width="2"/>';
    [0, 6, 12, 18, 24].forEach(function (v) { b += mono(X(v), y0 + 14, v + 'h', { c: C.mut }); });
    [4, 8, 12, 16].forEach(function (v) { b += mono(x0 - 6, Y(v) + 4, v, { a: 'end', c: C.mut }); });
    b += lead(X(7.5), Y(14), X(10.5), Y(15.4), T('potència = ritme en cada moment (kW)', 'potencia = ritmo en cada momento (kW)'), { s: 11 });
    b += t(X(12.5), Y(4.5), T('energia = àrea', 'energía = área'), { s: 12, w: 700, c: C.dk }) + mono(X(12.5), Y(4.5) + 16, '≈ 190 kWh/' + T('dia', 'día'), { c: C.dk });
    return { svg: svg(460, 238, b), cap: T('La potència és el ritme; l’energia és tot el que s’ha consumit (kWh = kW × hores).', 'La potencia es el ritmo; la energía es todo lo consumido (kWh = kW × horas).') };
  };

  F.pressio = function () {
    var b = Hd(14, 18, T('Equivalències', 'Equivalencias'), 'start'), items = [['1', 'bar'], ['100', 'kPa'], ['10,2', 'mca'], ['14,5', 'psi']];
    items.forEach(function (it, i) { var x = 14 + i * 110; b += box(x, 28, 96, 44) + mono(x + 48, 54, it[0], { s: 17, w: 700, c: C.dk }) + t(x + 48, 67, it[1], { s: 10, c: C.mut }); if (i < 3) b += t(x + 103, 55, '=', { s: 15, c: C.mut }); });
    var x0 = 30, sc = 130, y = 165;
    b += Hd(14, 106, T('Relativa i absoluta', 'Relativa y absoluta'), 'start');
    b += '<rect x="' + x0 + '" y="' + (y - 34) + '" width="' + sc + '" height="16" fill="' + C.mut + '" fill-opacity=".22" stroke="' + C.mut + '" stroke-width=".8"/>' + t(x0 + sc / 2, y - 22, T('atmosfera ≈ 1 bar', 'atmósfera ≈ 1 bar'), { s: 10.5 });
    b += '<rect x="' + (x0 + sc) + '" y="' + (y - 34) + '" width="' + (1.5 * sc) + '" height="16" fill="' + C.imp + '" fill-opacity=".18" stroke="' + C.imp + '" stroke-width=".8"/>' + t(x0 + sc * 1.75, y - 22, T('manòmetre: 1,5 bar (relativa)', 'manómetro: 1,5 bar (relativa)'), { s: 10.5 });
    b += L(x0, y, x0 + 3 * sc, y, C.ink, 1.2);
    [0, 1, 2, 3].forEach(function (v) { b += L(x0 + v * sc, y - 4, x0 + v * sc, y + 4, C.ink, 1.2) + mono(x0 + v * sc, y + 17, v + ' bar', { c: C.mut }); });
    b += dim(x0, y + 34, x0 + 2.5 * sc, y + 34, '', {}) + t(x0 + 1.25 * sc, y + 50, T('absoluta = 2,5 bar', 'absoluta = 2,5 bar'), { s: 11.5, w: 700, c: C.dk });
    b += t(x0, y - 42, T('buit (0 abs.)', 'vacío (0 abs.)'), { s: 10, c: C.mut, a: 'start' });
    return { svg: svg(460, 225, b), cap: T('Unitats de pressió equivalents i diferència entre pressió relativa i absoluta.', 'Unidades de presión equivalentes y diferencia entre presión relativa y absoluta.') };
  };

  F.calor = function () {
    var b = '';
    function tank(x, yb, w, hh, temp, col, vol) {
      return '<rect x="' + x + '" y="' + (yb - hh) + '" width="' + w + '" height="' + hh + '" fill="' + col + '" fill-opacity=".14" stroke="' + C.ink + '" stroke-width="1.4"/>' + mono(x + w / 2, yb - hh / 2 + 4, temp, { s: 13, w: 700, c: col }) + t(x + w / 2, yb + 16, vol, { s: 11 });
    }
    b += Hd(110, 20, T('Cas A', 'Caso A')) + Hd(340, 20, T('Cas B', 'Caso B'));
    b += tank(90, 120, 42, 34, '80°', C.imp, T('1 litre', '1 litro')) + tank(280, 120, 120, 84, '40 °C', C.ret, T('100 litres', '100 litros'));
    var y = 175, sc = 120;
    b += t(20, y + 4, T('Temperatura', 'Temperatura'), { s: 11, a: 'start', c: C.mut }) + t(20, y + 34, T('Energia sobre 20 °C', 'Energía sobre 20 °C'), { s: 11, a: 'start', c: C.mut });
    b += '<rect x="140" y="' + (y - 7) + '" width="' + (80 / 80 * 100) + '" height="10" fill="' + C.imp + '"/>' + '<rect x="310" y="' + (y - 7) + '" width="' + (40 / 80 * 100) + '" height="10" fill="' + C.ret + '"/>';
    b += '<rect x="140" y="' + (y + 23) + '" width="3" height="10" fill="' + C.dk + '"/>' + mono(150, y + 32, '0,07 kWh', { a: 'start' });
    b += '<rect x="310" y="' + (y + 23) + '" width="' + sc + '" height="10" fill="' + C.dk + '"/>' + mono(310 + sc, y + 50, '2,3 kWh', { a: 'end', w: 700 });
    b += mono(230, 238, 'Q = m · c · ΔT', { s: 12, c: C.dk, w: 700 });
    return { svg: svg(460, 250, b), cap: T('Temperatura no és calor: més aigua tèbia guarda molta més energia que poca aigua molt calenta.', 'Temperatura no es calor: más agua templada guarda mucha más energía que poca agua muy caliente.') };
  };

  F.canvifase = function () {
    var x0 = 50, y0 = 215, w = 390, hh = 175, b = h.axes(x0, y0, w, hh, T('energia aportada', 'energía aportada'), '°C', { n: 4 });
    var pts = [[0, -20], [1, 0], [3, 0], [5, 100], [13, 100], [14, 125]], d = '';
    function X(e) { return x0 + e / 14 * w; } function Y(c) { return y0 - (c + 30) / 160 * hh; }
    pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + X(p[0]) + ',' + Y(p[1]); });
    b += '<rect x="' + X(5) + '" y="' + (y0 - hh) + '" width="' + (X(13) - X(5)) + '" height="' + hh + '" fill="' + C.acs + '" fill-opacity=".07"/>';
    b += '<path d="' + d + '" fill="none" stroke="' + C.imp + '" stroke-width="2.4" stroke-linejoin="round"/>';
    b += mono(x0 - 6, Y(0) + 4, '0', { a: 'end', c: C.mut }) + mono(x0 - 6, Y(100) + 4, '100', { a: 'end', c: C.mut });
    b += lead(X(.5), Y(-10), X(.2), Y(18), T('gel', 'hielo'), {}) + lead(X(2), Y(0), X(2.6), Y(-22), T('fusió', 'fusión'), { c: C.mut });
    b += lead(X(4), Y(50), X(4.6), Y(40), T('aigua líquida', 'agua líquida'), {}) + t(X(9), Y(100) - 10, T('vaporització: calor latent', 'vaporización: calor latente'), { s: 12, w: 700, c: C.acs });
    b += t(X(9), Y(100) + 18, T('la temperatura no puja', 'la temperatura no sube'), { s: 11, c: C.mut }) + lead(X(13.6), Y(120), X(12.2), Y(135), T('vapor', 'vapor'), { a: 'end' });
    return { svg: svg(460, 250, b), cap: T('Durant el canvi d’estat, tota l’energia va a canviar de líquid a vapor.', 'Durante el cambio de estado, toda la energía va a pasar de líquido a vapor.') };
  };

  F.hidrostatica = function () {
    var b = '', fl = 4, top = 40, fh = 46, xb = 40, wb = 160;
    b += '<path d="M' + (xb - 6) + ',' + top + ' L' + (xb + wb / 2) + ',' + (top - 22) + ' L' + (xb + wb + 6) + ',' + top + '" fill="none" stroke="' + C.ink + '" stroke-width="1.4"/>';
    for (var i = 0; i < fl; i++) b += R(xb, top + i * fh, wb, fh, { r: 0, f: '#fff', s: C.ln, w: 1 }) + t(xb + 8, top + i * fh + 16, (fl - i) + 'a', { s: 10, c: C.mut, a: 'start' });
    b += R(xb, top + fl * fh, wb, 36, { r: 0, f: '#f2f4f5', s: C.ln, w: 1 }) + t(xb + wb / 2, top + fl * fh + 22, T('sala de màquines', 'sala de máquinas'), { s: 10.5, c: C.mut });
    b += L(xb - 10, top + fl * fh + 36, xb + wb + 10, top + fl * fh + 36, C.ink, 2);
    b += P('M215,' + (top + fl * fh + 30) + ' L215,' + top, C.ret, 6, false);
    var vals = ['0,0', '0,45', '0,9', '1,35', '2,1'];
    for (i = 0; i <= fl; i++) {
      var y = top + i * fh + (i === fl ? 24 : 0);
      b += L(215, y, 246, y, C.ink, 1) + h.gauge(258, y, '', -70 + i * 26) + mono(276, y + 4, vals[i] + ' bar', { a: 'start', w: 700, c: C.dk });
    }
    b += dim(370, top, 370, top + fl * fh + 24, '', {}) + mono(378, top + 105, '21 m', { a: 'start', w: 700 });
    b += R(40, 252, 160, 22, { f: C.pale, s: C.ln, w: 1 }) + mono(120, 267, '10 m ≈ 1 bar', { c: C.dk, w: 700 });
    return { svg: svg(460, 285, b), cap: T('La pressió augmenta amb l’alçada d’aigua que hi ha a sobre: uns 0,1 bar per metre.', 'La presión aumenta con la altura de agua que hay encima: unos 0,1 bar por metro.') };
  };

  // tub amb estrenyiment (secció longitudinal)
  function venturi(dy) {
    dy = dy || 0;
    var up = 'M20,' + (60 + dy) + ' L150,' + (60 + dy) + ' L195,' + (84 + dy) + ' L265,' + (84 + dy) + ' L310,' + (60 + dy) + ' L440,' + (60 + dy);
    var dn = 'M20,' + (140 + dy) + ' L150,' + (140 + dy) + ' L195,' + (116 + dy) + ' L265,' + (116 + dy) + ' L310,' + (140 + dy) + ' L440,' + (140 + dy);
    var b = '<path d="' + up + ' L440,' + (140 + dy) + ' L310,' + (140 + dy) + ' L265,' + (116 + dy) + ' L195,' + (116 + dy) + ' L150,' + (140 + dy) + ' L20,' + (140 + dy) + 'z" fill="' + C.ret + '" fill-opacity=".08"/>';
    b += '<path d="' + up + '" fill="none" stroke="' + C.ink + '" stroke-width="2.4"/><path d="' + dn + '" fill="none" stroke="' + C.ink + '" stroke-width="2.4"/>';
    // línies de corrent
    [-24, 0, 24].forEach(function (o) {
      var k = o / 24 * 9;
      b += '<path d="M24,' + (100 + o + dy) + ' L150,' + (100 + o + dy) + ' L195,' + (100 + k + dy) + ' L265,' + (100 + k + dy) + ' L310,' + (100 + o + dy) + ' L436,' + (100 + o + dy) + '" fill="none" stroke="' + C.ret + '" stroke-width="1" stroke-opacity=".7"/>';
    });
    b += A(60, 100 + dy, 100, 100 + dy, 'ret', 1.8) + A(205, 100 + dy, 255, 100 + dy, 'ret', 3) + A(360, 100 + dy, 400, 100 + dy, 'ret', 1.8);
    return b;
  }
  F.continuitat = function () {
    var b = venturi(0);
    b += t(85, 165, 'A₁ · v₁', { s: 12, mono: 1 }) + t(230, 165, 'A₂ · v₂', { s: 12, mono: 1, c: C.imp, w: 700 }) + t(375, 165, 'A₁ · v₁', { s: 12, mono: 1 });
    b += t(85, 181, T('secció gran, lent', 'sección grande, lento'), { s: 11, c: C.mut }) + t(230, 181, T('secció petita, ràpid', 'sección pequeña, rápido'), { s: 11, c: C.imp }) + t(375, 181, T('secció gran, lent', 'sección grande, lento'), { s: 11, c: C.mut });
    b += box(160, 14, 140, 28, '', '', { f: C.pale, s: C.ln }) + mono(230, 33, 'Q = v · A = ' + T('constant', 'constante'), { s: 12, w: 700, c: C.dk });
    return { svg: svg(460, 195, b), cap: T('El mateix cabal passa més de pressa per on el tub és estret.', 'El mismo caudal pasa más rápido por donde el tubo es estrecho.') };
  };

  F.bernoulli = function () {
    var b = venturi(90), tubes = [[85, 150, 22], [230, 174, 68], [375, 150, 32]];
    tubes.forEach(function (tb) {
      var x = tb[0], base = tb[1], lvl = tb[2];
      b += L(x - 6, 14, x - 6, base, C.ink, 1.2) + L(x + 6, 14, x + 6, base, C.ink, 1.2);
      b += '<rect x="' + (x - 5) + '" y="' + (14 + lvl) + '" width="10" height="' + (base - 14 - lvl) + '" fill="' + C.ret + '" fill-opacity=".45"/>';
    });
    b += L(85, 36, 375, 36, C.mut, .8, { dash: '3 3' }) + lead(375, 46, 410, 46, T('pèrdua', 'pérdida'), { c: C.mut, s: 10 });
    b += t(85, 252, T('pressió alta', 'presión alta'), { s: 11 }) + t(230, 252, T('pressió baixa', 'presión baja'), { s: 11, c: C.imp, w: 700 }) + t(375, 252, T('es recupera', 'se recupera'), { s: 11 });
    return { svg: svg(460, 265, b), cap: T('On l’aigua va més ràpida, la pressió baixa (efecte Venturi). Els tubs verticals fan de manòmetre.', 'Donde el agua va más rápida, la presión baja (efecto Venturi). Los tubos verticales hacen de manómetro.') };
  };

  F.regim = function () {
    var b = '';
    function panel(x, title, turb) {
      var s = Hd(x + 100, 18, title) + L(x, 30, x + 200, 30, C.ink, 2.2) + L(x, 170, x + 200, 170, C.ink, 2.2), n = 9;
      var prof = '';
      for (var i = 0; i <= n; i++) {
        var y = 30 + i * 140 / n, r = (y - 100) / 70, v = turb ? 1 - Math.pow(Math.abs(r), 7) : 1 - r * r, len = 20 + v * 120;
        if (i > 0 && i < n) s += A(x + 30, y, x + 30 + len, y, turb ? 'teal' : 'ret', 1.2);
        prof += (i ? ' L' : 'M') + (x + 30 + Math.max(0, len)) + ',' + y;
      }
      s += L(x + 30, 30, x + 30, 170, C.mut, .8, { dash: '3 3' }) + '<path d="' + prof + '" fill="none" stroke="' + (turb ? C.teal : C.ret) + '" stroke-width="1.8"/>';
            return s;
    }
    b += panel(15, T('Laminar', 'Laminar'), false) + panel(245, T('Turbulent', 'Turbulento'), true);
    b += t(115, 192, T('capes ordenades, perfil en paràbola', 'capas ordenadas, perfil en parábola'), { s: 11, c: C.mut }) + t(345, 192, T('remolins, perfil pla (el normal a HVAC)', 'remolinos, perfil plano (lo normal en HVAC)'), { s: 11, c: C.mut });
    b += mono(115, 210, 'Re < 2.300', { c: C.ret }) + mono(345, 210, 'Re > 4.000', { c: C.teal });
    return { svg: svg(460, 222, b), cap: T('Perfil de velocitats dins el tub: les fletxes indiquen la velocitat a cada altura.', 'Perfil de velocidades dentro del tubo: las flechas indican la velocidad a cada altura.') };
  };

  F.perdua = function () {
    var b = P('M58,80 L440,80', C.imp, 8), xs = [58, 140, 220, 300, 420], v = ['3,0', '2,8', '2,3', '1,9', '1,7'];
    b += h.pump(40, 80, 15) + h.filt(175, 80) + h.valve(258, 80, { s: 9 }) + box(328, 70, 30, 20, 'kWh', '', { fs: 9 });
    xs.forEach(function (x, i) { if (i) b += L(x, 74, x, 52, C.ink, 1) + h.gauge(x, 40, '', -80 + i * 25) + mono(x, 20, v[i] + ' bar', { w: 700 }); });
    b += t(175, 108, T('filtre', 'filtro'), { s: 10.5, c: C.mut }) + t(258, 108, T('vàlvula', 'válvula'), { s: 10.5, c: C.mut }) + t(343, 108, T('comptador', 'contador'), { s: 10.5, c: C.mut }) + t(40, 108, T('bomba', 'bomba'), { s: 10.5, c: C.mut });
    var x0 = 40, y0 = 250, sc = 32, gw = 400, d = 'M' + x0 + ',' + (y0 - 3 * sc);
    b += h.axes(x0, y0, gw, 3.2 * sc, T('recorregut', 'recorrido'), T('pressió (bar)', 'presión (bar)'), { n: 3 });
    var steps = [[160, 2.85], [190, 2.3], [240, 2.25], [275, 1.95], [320, 1.9], [360, 1.7], [440, 1.62]];
    steps.forEach(function (s) { d += ' L' + s[0] + ',' + (y0 - s[1] * sc); });
    b += '<path d="' + d + '" fill="none" stroke="' + C.imp + '" stroke-width="2.2"/>';
    b += lead(110, y0 - 2.95 * sc, 130, y0 - 1.6 * sc, T('tub: pèrdua contínua', 'tubo: pérdida continua'), { s: 10.5 }) + lead(190, y0 - 2.55 * sc, 230, y0 - 3.3 * sc, T('equips: pèrdues localitzades', 'equipos: pérdidas localizadas'), { s: 10.5 });
    return { svg: svg(460, 280, b), cap: T('La pressió baixa al llarg del tub i, sobretot, a cada element.', 'La presión baja a lo largo del tubo y, sobre todo, en cada elemento.') };
  };

  F.transmissio = function () {
    var b = '';
    // 1 · conducció: secció de mur amb perfil de temperatura
    b += Hd(75, 18, T('Conducció', 'Conducción'));
    b += '<rect x="55" y="34" width="40" height="110" fill="#eceff1" stroke="' + C.ink + '" stroke-width="1.2"/>';
    for (var i = 0; i < 8; i++) b += L(55, 40 + i * 14, 67, 34 + i * 14, C.mut, .6);
    b += L(20, 50, 55, 50, C.imp, 2) + L(55, 50, 95, 120, C.imp, 2) + L(95, 120, 130, 120, C.ret, 2);
    b += mono(22, 44, '20°', { a: 'start', c: C.imp }) + mono(128, 114, '0°', { a: 'end', c: C.ret }) + A(60, 156, 92, 156, 'imp', 1.6) + t(75, 172, T('per dins del sòlid', 'por dentro del sólido'), { s: 10.5, c: C.mut });
    // 2 · convecció: radiador i bucle d'aire
    b += Hd(230, 18, T('Convecció', 'Convección')) + h.radiator(212, 96, 36, 40);
    b += '<path d="M222,92 C212,60 190,40 170,60 C155,78 168,118 200,132" fill="none" stroke="' + C.imp + '" stroke-width="1.4" marker-end="url(#ar-imp)"/>';
    b += '<path d="M238,92 C248,60 270,40 290,60 C305,78 292,118 260,132" fill="none" stroke="' + C.imp + '" stroke-width="1.4" marker-end="url(#ar-imp)"/>';
    b += t(230, 172, T('l’aire calent puja i circula', 'el aire caliente sube y circula'), { s: 10.5, c: C.mut });
    // 3 · radiació
    b += Hd(385, 18, T('Radiació', 'Radiación')) + R(330, 50, 14, 90, { f: C.hot, s: C.imp, w: 1.2, r: 0 }) + R(430, 50, 10, 90, { f: '#eceff1', s: C.ink, w: 1.2, r: 0 });
    [70, 95, 120].forEach(function (y) { b += '<path d="M348,' + y + ' q6,-6 12,0 t12,0 t12,0 t12,0 t12,0 t12,0" fill="none" stroke="' + C.acs + '" stroke-width="1.4" marker-end="url(#ar-acs)"/>'; });
    b += t(385, 172, T('ones, sense tocar ni moure aire', 'ondas, sin tocar ni mover aire'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 185, b), cap: T('Les tres maneres en què viatja la calor. Un radiador fa sobretot convecció; el terra radiant, molta radiació.', 'Las tres maneras en que viaja el calor. Un radiador hace sobre todo convección; el suelo radiante, mucha radiación.') };
  };

  F.contracorrent = function () {
    var b = R(60, 26, 340, 60, { f: '#fff', s: C.ink, w: 1.4 }) + L(60, 56, 400, 56, C.ink, 1);
    b += P('M20,42 L440,42', C.imp, 6) + P('M440,70 L20,70', C.ret, 6);
    b += mono(22, 34, '70 °C', { a: 'start', c: C.imp }) + mono(438, 34, '30 °C', { a: 'end', c: C.imp }) + mono(438, 92, '10 °C', { a: 'end', c: C.ret }) + mono(22, 92, '55 °C', { a: 'start', c: C.ret });
    var x0 = 60, y0 = 250, w = 340, hh = 120;
    b += h.axes(x0, y0, w, hh, T('llargada de l’intercanviador', 'longitud del intercambiador'), '°C', { n: 4 });
    function Y(v) { return y0 - v / 80 * hh; }
    b += L(x0, Y(70), x0 + w, Y(30), C.imp, 2.2) + L(x0, Y(55), x0 + w, Y(10), C.ret, 2.2);
    b += dim(x0 + 20, Y(68), x0 + 20, Y(53), '', {}) + mono(x0 + 26, Y(61) + 4, '15 K', { a: 'start' }) + dim(x0 + w - 20, Y(32), x0 + w - 20, Y(12), '', {}) + mono(x0 + w - 26, Y(22) + 4, '20 K', { a: 'end' });
    [20, 40, 60, 80].forEach(function (v) { b += mono(x0 - 6, Y(v) + 4, v, { a: 'end', c: C.mut }); });
    return { svg: svg(460, 280, b), cap: T('En contracorrent, la diferència de temperatura es manté semblant al llarg de tot l’equip.', 'En contracorriente, la diferencia de temperatura se mantiene parecida a lo largo de todo el equipo.') };
  };

  F.ohm = function () {
    var b = Hd(105, 18, T('Circuit d’aigua', 'Circuito de agua')) + Hd(335, 18, T('Circuit elèctric', 'Circuito eléctrico'));
    b += P('M40,120 L40,50 L170,50 L170,150 L40,150 L40,120', C.ret, 5) + h.pump(40, 100, 13, -90);
    b += R(95, 43, 30, 14, { f: '#fff', w: 1.4 }) + L(100, 50, 120, 50, C.ink, 3);
    b += lead(110, 43, 130, 28, T('estrenyiment', 'estrechamiento'), { s: 10.5 }) + lead(40, 87, 58, 120, T('bomba = pressió', 'bomba = presión'), { s: 10.5 });
    b += L(260, 50, 410, 50, C.ink, 1.6) + L(410, 50, 410, 150, C.ink, 1.6) + L(410, 150, 260, 150, C.ink, 1.6) + L(260, 50, 260, 88, C.ink, 1.6) + L(260, 112, 260, 150, C.ink, 1.6);
    b += L(246, 88, 274, 88, C.ink, 2.4) + L(252, 112, 268, 112, C.ink, 4) + t(282, 104, 'V', { s: 13, w: 700, c: C.imp, a: 'start' }) + t(262, 84, '+', { s: 10, a: 'start' });
    b += R(316, 42, 46, 16, { f: '#fff', w: 1.6, r: 0 }) + t(339, 36, 'R (Ω)', { s: 11, w: 700 });
    b += A(350, 150, 310, 150, 'imp', 1.6) + t(330, 168, 'I (A)', { s: 11, w: 700, c: C.imp });
    b += R(40, 188, 380, 32, { f: C.pale, s: C.ln, w: 1 }) + mono(230, 208, T('pressió↔tensió · cabal↔corrent · estrenyiment↔resistència', 'presión↔tensión · caudal↔corriente · estrechamiento↔resistencia'), { s: 10.5, c: C.dk });
    b += mono(230, 238, 'V = R · I', { s: 13, w: 700, c: C.dk });
    return { svg: svg(460, 248, b), cap: T('La llei d’Ohm explicada amb un circuit d’aigua.', 'La ley de Ohm explicada con un circuito de agua.') };
  };

  F.fases = function () {
    var b = '', x0 = 40, w = 400;
    function sine(y0, amp, ph, c) {
      var d = '';
      for (var i = 0; i <= 120; i++) { var x = x0 + i / 120 * w; d += (i ? ' L' : 'M') + x.toFixed(1) + ',' + (y0 - amp * Math.sin(i / 120 * 4 * Math.PI + ph)).toFixed(1); }
      return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="1.8"/>';
    }
    b += Hd(x0, 16, T('Monofàsic · 230 V fase–neutre', 'Monofásico · 230 V fase–neutro'), 'start') + L(x0, 62, x0 + w, 62, C.ln, 1) + L(x0, 28, x0, 96, C.ink, 1) + sine(62, 30, 0, C.imp);
    b += Hd(x0, 126, T('Trifàsic · 400 V entre fases', 'Trifásico · 400 V entre fases'), 'start') + L(x0, 175, x0 + w, 175, C.ln, 1) + L(x0, 138, x0, 212, C.ink, 1);
    b += sine(175, 30, 0, '#7a5230') + sine(175, 30, -2.094, C.ink) + sine(175, 30, -4.189, C.mut);
    b += mono(x0 + w, 228, 'L1 ', { a: 'end', c: '#7a5230', w: 700 }) + mono(x0 + w - 30, 228, 'L2', { a: 'end', w: 700 }) + mono(x0 + w - 60, 228, 'L3', { a: 'end', c: C.mut, w: 700 });
    b += t(x0, 228, T('fases desfasades 120°: potència contínua', 'fases desfasadas 120°: potencia continua'), { s: 10.5, c: C.mut, a: 'start' });
    return { svg: svg(460, 238, b), cap: T('Corrent altern monofàsic i trifàsic (colors normalitzats de les fases: marró, negre, gris).', 'Corriente alterna monofásica y trifásica (colores normalizados de las fases: marrón, negro, gris).') };
  };

  F.rele = function () {
    var b = R(14, 26, 180, 160, { f: '#fff', s: C.teal, dash: '5 4', w: 1.2 }) + R(220, 26, 226, 160, { f: '#fff', s: C.imp, dash: '5 4', w: 1.2 });
    b += Hd(104, 18, T('Control · 24 V', 'Control · 24 V'), 'middle', C.teal) + Hd(333, 18, T('Potència · 230 V', 'Potencia · 230 V'), 'middle', C.imp);
    // circuit de control: termòstat + bobina
    b += L(50, 50, 50, 160, C.ink, 1.4) + L(150, 50, 150, 160, C.ink, 1.4) + L(50, 50, 80, 50, C.ink, 1.4) + L(80, 50, 104, 40, C.ink, 1.6) + L(106, 50, 150, 50, C.ink, 1.4) + t(92, 70, T('termòstat', 'termostato'), { s: 10, c: C.mut });
    b += L(50, 160, 82, 160, C.ink, 1.4) + R(82, 150, 36, 20, { f: '#fff', w: 1.6, r: 0 }) + L(118, 160, 150, 160, C.ink, 1.4) + t(100, 182, 'K1 · A1/A2', { s: 10, mono: 1 });
    // circuit de potència: contacte K1 + motor
    b += t(240, 54, 'L', { s: 11, w: 700, a: 'start' }) + t(240, 166, 'N', { s: 11, w: 700, a: 'start' });
    b += L(255, 50, 300, 50, C.ink, 1.4) + L(300, 50, 324, 38, C.ink, 1.6) + L(326, 50, 380, 50, C.ink, 1.4) + L(380, 50, 380, 85, C.ink, 1.4) + t(312, 72, 'K1 · 13/14', { s: 10, mono: 1 });
    b += circ(380, 105, 20, { f: '#fff', w: 1.6 }) + t(380, 110, 'M', { s: 14, w: 700 }) + L(380, 125, 380, 160, C.ink, 1.4) + L(255, 160, 380, 160, C.ink, 1.4) + t(410, 110, T('bomba', 'bomba'), { s: 10, c: C.mut, a: 'start' });
    b += '<path d="M118,160 C200,160 200,50 300,46" fill="none" stroke="' + C.mut + '" stroke-width="1" stroke-dasharray="4 3"/>';
    b += t(230, 205, T('Un senyal petit (bobina) tanca un contacte que engega una càrrega gran.', 'Una señal pequeña (bobina) cierra un contacto que arranca una carga grande.'), { s: 11, c: C.dk });
    return { svg: svg(460, 215, b), cap: T('Un relé separa el circuit de control del de potència.', 'Un relé separa el circuito de control del de potencia.') };
  };

  F.sensors = function () {
    var b = '', x0 = 50, y0 = 200, w = 160, hh = 150;
    b += h.axes(x0, y0, w, hh, '°C', 'Ω') + t(x0 + w / 2, 22, 'Pt1000', { s: 12, w: 700, c: C.dk });
    b += h.plot(function (T_) { return 1000 * (1 + 0.003851 * T_); }, x0, y0, w, hh, 0, 100, 1500, C.teal);
    b += mono(x0 + w, y0 - 1385 / 1500 * hh - 8, '1.385 Ω · 100°', { a: 'end' }) + mono(x0 + 6, y0 - 1000 / 1500 * hh + 16, '1.000 Ω · 0°', { a: 'start' });
    var x1 = 280;
    b += h.axes(x1, y0, w, hh, '°C', 'kΩ') + t(x1 + w / 2, 22, 'NTC 10 kΩ', { s: 12, w: 700, c: C.dk });
    b += h.plot(function (T_) { return 10 * Math.exp(3950 * (1 / (T_ + 273.15) - 1 / 298.15)); }, x1, y0, w, hh, 0, 100, 35, C.imp);
    b += mono(x1 + 8, 64, '≈ 33 kΩ · 0°', { a: 'start' }) + mono(x1 + w, y0 - 40, '≈ 0,7 kΩ · 100°', { a: 'end' });
    b += t(230, 248, T('Pt: puja en línia recta. NTC: baixa en corba.', 'Pt: sube en línea recta. NTC: baja en curva.'), { s: 11, c: C.mut });
    return { svg: svg(460, 256, b), cap: T('Com canvia la resistència de cada tipus de sonda amb la temperatura.', 'Cómo cambia la resistencia de cada tipo de sonda con la temperatura.') };
  };

  F.senyals = function () {
    var x0 = 100, y0 = 200, w = 320, hh = 160, b = h.axes(x0, y0, w, hh, T('posició / valor (%)', 'posición / valor (%)'), T('senyal', 'señal'), { n: 5 });
    function X(p) { return x0 + p / 100 * w; }
    b += L(X(0), y0 - 0, X(100), y0 - hh, C.teal, 2.2) + L(X(0), y0 - hh * .2, X(100), y0 - hh, C.imp, 2.2);
    b += '<rect x="' + x0 + '" y="' + (y0 - hh * .2) + '" width="' + w + '" height="' + (hh * .2) + '" fill="' + C.imp + '" fill-opacity=".07"/>';
    b += t(X(70), y0 - hh * .1 + 4, T('zona d’avaria (cable tallat)', 'zona de avería (cable cortado)'), { s: 10.5, c: C.imp });
    [0, 20, 40, 60, 80, 100].forEach(function (p) { b += mono(X(p), y0 + 14, p, { c: C.mut }); });
    b += mono(x0 - 6, y0 + 4, '0 V', { a: 'end', c: C.mut }) + mono(x0 - 6, y0 - hh * .2 + 4, '2 V · 4 mA', { a: 'end', c: C.mut, s: 9.5 }) + mono(x0 - 6, y0 - hh + 4, '10 V · 20 mA', { a: 'end', c: C.mut, s: 9.5 });
    b += lead(X(45), y0 - hh * .45, X(52), y0 - hh * .32, '0–10 V', { c: C.teal, w: 700 }) + lead(X(40), y0 - hh * .52, X(20), y0 - hh * .7, '2–10 V · 4–20 mA', { c: C.imp, w: 700, a: 'end' });
    return { svg: svg(460, 230, b), cap: T('Senyals analògics: amb «zero viu» (2 V o 4 mA), un 0 vol dir avaria, no 0 %.', 'Señales analógicas: con «cero vivo» (2 V o 4 mA), un 0 significa avería, no 0 %.') };
  };
})();

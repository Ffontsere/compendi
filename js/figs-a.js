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
    b += box(110, 14, 240, 28, '', '', { f: C.pale, s: C.ln }) + mono(230, 33, 'Q = v · A = ' + T('constant', 'constante'), { s: 12, w: 700, c: C.dk });
    return { svg: svg(460, 195, b), cap: T('El mateix cabal passa més de pressa per on el tub és estret.', 'El mismo caudal pasa más rápido por donde el tubo es estrecho.') };
  };

  F.bernoulli = function () {
    var b = venturi(90), tubes = [[85, 150, 22], [230, 174, 68], [375, 150, 32]];
    tubes.forEach(function (tb) {
      var x = tb[0], base = tb[1], lvl = tb[2];
      b += L(x - 6, 14, x - 6, base, C.ink, 1.2) + L(x + 6, 14, x + 6, base, C.ink, 1.2);
      b += '<rect x="' + (x - 5) + '" y="' + (14 + lvl) + '" width="10" height="' + (base - 14 - lvl) + '" fill="' + C.ret + '" fill-opacity=".45"/>';
    });
    b += L(85, 82, 230, 82, C.mut, .8, { dash: '3 3' }) + L(112, 36, 112, 82, C.mut, 1, { mk: 'mut', mks: 'mut' }) + t(119, 56, 'Δp =', { s: 10.5, mono: 1, a: 'start', c: C.dk, halo: 1 }) + t(119, 70, '½ρ(v₂²−v₁²)', { s: 10.5, mono: 1, a: 'start', c: C.dk, halo: 1 });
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
    b += t(385, 172, T('ones, sense moure l’aire', 'ondas, sin mover el aire'), { s: 10.5, c: C.mut });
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
    b += R(40, 188, 380, 32, { f: C.pale, s: C.ln, w: 1 }) + mono(230, 208, T('pressió↔tensió, cabal↔corrent, estrenyiment↔resistència', 'presión↔tensión, caudal↔corriente, estrechamiento↔resistencia'), { s: 10.5, c: C.dk });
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
    b += Hd(x0, 16, T('Monofàsic, 230 V fase–neutre', 'Monofásico, 230 V fase–neutro'), 'start') + L(x0, 62, x0 + w, 62, C.ln, 1) + L(x0, 28, x0, 96, C.ink, 1) + sine(62, 30, 0, C.imp);
    b += Hd(x0, 126, T('Trifàsic, 400 V entre fases', 'Trifásico, 400 V entre fases'), 'start') + L(x0, 175, x0 + w, 175, C.ln, 1) + L(x0, 138, x0, 212, C.ink, 1);
    b += sine(175, 30, 0, '#7a5230') + sine(175, 30, -2.094, C.ink) + sine(175, 30, -4.189, C.mut);
    b += mono(x0 + w, 228, 'L1 ', { a: 'end', c: '#7a5230', w: 700 }) + mono(x0 + w - 30, 228, 'L2', { a: 'end', w: 700 }) + mono(x0 + w - 60, 228, 'L3', { a: 'end', c: C.mut, w: 700 });
    b += t(x0, 228, T('fases desfasades 120°: potència contínua', 'fases desfasadas 120°: potencia continua'), { s: 10.5, c: C.mut, a: 'start' });
    return { svg: svg(460, 238, b), cap: T('Corrent altern monofàsic i trifàsic (colors normalitzats de les fases: marró, negre, gris).', 'Corriente alterna monofásica y trifásica (colores normalizados de las fases: marrón, negro, gris).') };
  };

  F.rele = function () {
    var b = R(14, 26, 180, 160, { f: '#fff', s: C.teal, dash: '5 4', w: 1.2 }) + R(220, 26, 226, 160, { f: '#fff', s: C.imp, dash: '5 4', w: 1.2 });
    b += Hd(104, 18, T('Control, 24 V', 'Control, 24 V'), 'middle', C.teal) + Hd(333, 18, T('Potència, 230 V', 'Potencia, 230 V'), 'middle', C.imp);
    // circuit de control: termòstat + bobina
    b += L(50, 50, 50, 160, C.ink, 1.4) + L(150, 50, 150, 160, C.ink, 1.4) + L(50, 50, 80, 50, C.ink, 1.4) + L(80, 50, 104, 40, C.ink, 1.6) + L(106, 50, 150, 50, C.ink, 1.4) + t(92, 70, T('termòstat', 'termostato'), { s: 10, c: C.mut });
    b += L(50, 160, 82, 160, C.ink, 1.4) + R(82, 150, 36, 20, { f: '#fff', w: 1.6, r: 0 }) + L(118, 160, 150, 160, C.ink, 1.4) + t(100, 182, 'K1, A1/A2', { s: 10, mono: 1 });
    // circuit de potència: contacte K1 + motor
    b += t(240, 54, 'L', { s: 11, w: 700, a: 'start' }) + t(240, 166, 'N', { s: 11, w: 700, a: 'start' });
    b += L(255, 50, 300, 50, C.ink, 1.4) + L(300, 50, 324, 38, C.ink, 1.6) + L(326, 50, 380, 50, C.ink, 1.4) + L(380, 50, 380, 85, C.ink, 1.4) + t(312, 72, 'K1, 13/14', { s: 10, mono: 1 });
    b += circ(380, 105, 20, { f: '#fff', w: 1.6 }) + t(380, 110, 'M', { s: 14, w: 700 }) + L(380, 125, 380, 160, C.ink, 1.4) + L(255, 160, 380, 160, C.ink, 1.4) + t(410, 110, T('bomba', 'bomba'), { s: 10, c: C.mut, a: 'start' });
    b += '<path d="M118,160 C200,160 200,50 300,46" fill="none" stroke="' + C.mut + '" stroke-width="1" stroke-dasharray="4 3"/>';
    b += t(230, 205, T('Un senyal petit (bobina) tanca un contacte que engega una càrrega gran.', 'Una señal pequeña (bobina) cierra un contacto que arranca una carga grande.'), { s: 11, c: C.dk });
    return { svg: svg(460, 215, b), cap: T('Un relé separa el circuit de control del de potència.', 'Un relé separa el circuito de control del de potencia.') };
  };

  F.sensors = function () {
    var b = '', x0 = 50, y0 = 200, w = 160, hh = 150;
    b += h.axes(x0, y0, w, hh, '°C', 'Ω') + t(x0 + w / 2, 22, 'Pt1000', { s: 12, w: 700, c: C.dk });
    b += h.plot(function (T_) { return 1000 * (1 + 0.003851 * T_); }, x0, y0, w, hh, 0, 100, 1500, C.teal);
    b += mono(x0 + w, y0 - 1385 / 1500 * hh - 8, '1.385 Ω a 100°', { a: 'end' }) + mono(x0 + 6, y0 - 1000 / 1500 * hh + 16, '1.000 Ω a 0°', { a: 'start' });
    var x1 = 280;
    b += h.axes(x1, y0, w, hh, '°C', 'kΩ') + t(x1 + w / 2, 22, 'NTC 10 kΩ', { s: 12, w: 700, c: C.dk });
    b += h.plot(function (T_) { return 10 * Math.exp(3950 * (1 / (T_ + 273.15) - 1 / 298.15)); }, x1, y0, w, hh, 0, 100, 35, C.imp);
    b += mono(x1 + 8, 64, '≈ 33 kΩ a 0°', { a: 'start' }) + mono(x1 + w, y0 - 40, '≈ 0,7 kΩ a 100°', { a: 'end' });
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
    b += mono(x0 - 6, y0 + 4, '0 V', { a: 'end', c: C.mut }) + mono(x0 - 6, y0 - hh * .2 + 4, '2 V o 4 mA', { a: 'end', c: C.mut, s: 9.5 }) + mono(x0 - 6, y0 - hh + 4, '10 V o 20 mA', { a: 'end', c: C.mut, s: 9.5 });
    b += lead(X(45), y0 - hh * .45, X(52), y0 - hh * .32, '0–10 V', { c: C.teal, w: 700 }) + lead(X(40), y0 - hh * .52, X(20), y0 - hh * .7, '2–10 V o 4–20 mA', { c: C.imp, w: 700, a: 'end' });
    return { svg: svg(460, 230, b), cap: T('Senyals analògics: amb «zero viu» (2 V o 4 mA), un 0 vol dir avaria, no 0 %.', 'Señales analógicas: con «cero vivo» (2 V o 4 mA), un 0 significa avería, no 0 %.') };
  };

  // ---------- principis físics (lliçons q6, q7, q8, f6, f7, tc5, tc6, tc7, el8, el9) ----------
  F.carnot = function () {
    var x0 = 50, y0 = 230, w = 370, hh = 190, xa = 30, xb = 60, ym = 14, b = '';
    function X(v) { return x0 + (v - xa) / (xb - xa) * w; }
    function Y(v) { return y0 - v / ym * hh; }
    b += h.axes(x0, y0, w, hh, T('temperatura d’impulsió (°C)', 'temperatura de impulsión (°C)'), T('COP', 'COP'), { n: 7 });
    [30, 40, 50, 60].forEach(function (v) { b += mono(X(v), y0 + 14, v, { c: C.mut }); });
    [0, 4, 8, 12].forEach(function (v) { b += mono(x0 - 6, Y(v) + 4, v, { a: 'end', c: C.mut }); });
    function cop(te) { return function (ti) { return (ti + 273.15) / (ti - te); }; }
    b += h.plot(cop(7), x0, y0, w, hh, xa, xb, ym, C.imp);
    b += h.plot(cop(-5), x0, y0, w, hh, xa, xb, ym, C.ret);
    b += h.plot(function (ti) { return cop(7)(ti) * 0.5; }, x0, y0, w, hh, xa, xb, ym, C.imp, { dash: '5 4', w: 1.6 });
    [[35, 11.0], [55, 6.8]].forEach(function (p) { b += circ(X(p[0]), Y(p[1]), 3.5, { f: C.imp, s: C.imp, w: 1 }) + mono(X(p[0]) + 7, Y(p[1]) - 6, p[1].toFixed(1).replace('.', ','), { a: 'start', w: 700, c: C.imp }); });
    [[C.imp, null, T('màxim, exterior a 7 °C', 'máximo, exterior a 7 °C')], [C.ret, null, T('màxim, exterior a −5 °C', 'máximo, exterior a −5 °C')], [C.imp, '5 4', T('màquina real ≈ 50 % del màxim', 'máquina real ≈ 50 % del máximo')]].forEach(function (k, n) {
      b += L(x0 + 150, 26 + n * 16, x0 + 176, 26 + n * 16, k[0], 2.2, { dash: k[1] }) + t(x0 + 184, 30 + n * 16, k[2], { s: 10.5, a: 'start' });
    });
    return { svg: svg(460, 262, b), cap: T('El COP de Carnot baixa quan puja la temperatura d’impulsió o baixa l’exterior: com més salt, menys COP.', 'El COP de Carnot baja cuando sube la temperatura de impulsión o baja la exterior: cuanto más salto, menos COP.') };
  };

  F.boyle = function () {
    var b = '';
    function vas(x, gasH, lab, p, v, wl) {
      var y = 40, hh = 150, w = 90, s = Hd(x + w / 2, 22, lab);
      s += R(x, y, w, hh, { r: 4, f: '#fff', w: 1.6 });
      s += R(x + 1, y + 1, w - 2, gasH, { r: 3, f: C.pale, s: 'none', w: 0 });
      s += R(x + 1, y + gasH, w - 2, hh - gasH - 1, { r: 0, f: C.cold, s: 'none', w: 0 });
      s += L(x, y + gasH, x + w, y + gasH, C.ink, 2.2);
      s += t(x + w / 2, y + gasH / 2 + 4, T('gas', 'gas'), { s: 11, c: C.dk, w: 700 });
      if (hh - gasH > 22) s += t(x + w / 2, y + gasH + (hh - gasH) / 2 + 4, wl || T('aigua', 'agua'), { s: 11, c: C.ret, w: wl ? 700 : 400 });
      s += P('M' + (x + w / 2) + ',' + (y + hh + 40) + ' L' + (x + w / 2) + ',' + (y + hh), C.ret, 5, false);
      s += mono(x + w + 8, y + 14, p, { a: 'start', w: 700 }) + mono(x + w + 8, y + 30, v, { a: 'start', c: C.dk });
      return s;
    }
    b += vas(40, 146, T('Instal·lació freda', 'Instalación fría'), '2,5 bar abs', T('gas: 25 l', 'gas: 25 l'));
    b += vas(250, 104, T('Instal·lació calenta', 'Instalación caliente'), '3,5 bar abs', T('gas: 17,9 l', 'gas: 17,9 l'), T('+7,1 l d’aigua', '+7,1 l de agua'));
    b += lead(110, 186, 140, 222, T('membrana', 'membrana'), { c: C.mut, s: 10.5 });
    b += box(110, 238, 240, 26, '', '', { f: C.pale, s: C.ln }) + mono(230, 256, '2,5 × 25 = 3,5 × 17,9 ≈ 62,5', { w: 700, c: C.dk });
    return { svg: svg(460, 275, b), cap: T('Vas d’expansió: l’aigua que creix comprimeix el gas. Pressió absoluta per volum es manté (Boyle-Mariotte).', 'Vaso de expansión: el agua que crece comprime el gas. Presión absoluta por volumen se mantiene (Boyle-Mariotte).') };
  };

  F.dilatacio = function () {
    var b = Hd(230, 18, T('Tub d’acer de 30 m', 'Tubo de acero de 30 m'));
    b += R(30, 34, 12, 46, { r: 0, f: C.ink, s: C.ink }) + t(36, 96, T('punt fix', 'punto fijo'), { s: 10.5, c: C.mut });
    b += P('M42,46 L330,46', C.ret, 7, false) + mono(186, 40, '10 °C', { c: C.ret, w: 700 });
    b += P('M42,72 L362,72', C.imp, 7, false) + mono(186, 66, '80 °C', { c: C.imp, w: 700 });
    b += L(330, 52, 330, 86, C.mut, .8, { dash: '3 3' }) + L(362, 78, 362, 86, C.mut, .8, { dash: '3 3' }) + dim(330, 86, 362, 86, '', {}) + mono(346, 102, '≈ 25 mm', { w: 700 });
    b += '<path d="M382,60 L400,60 L400,120 L430,120 L430,60 L448,60" fill="none" stroke="' + C.imp + '" stroke-width="4.2"/>' + t(415, 138, T('lira', 'lira'), { s: 10.5, c: C.mut });
    var x0 = 130, y0 = 170, sc = 300 / 320;
    b += Hd(230, 160 - 2, T('Allargament de 30 m, de 10 a 80 °C', 'Alargamiento de 30 m, de 10 a 80 °C'));
    [[T('acer', 'acero'), 25, C.dk], [T('coure', 'cobre'), 36, C.acs], [T('multicapa', 'multicapa'), 53, C.teal], [T('PP-R sense reforç', 'PP-R sin refuerzo'), 315, C.imp]].forEach(function (r, i) {
      var y = y0 + 8 + i * 24;
      var wb = Math.max(3, r[1] * sc), big = wb > 200;
      b += t(x0 - 8, y + 12, r[0], { a: 'end', s: 11 }) + R(x0, y, wb, 16, { r: 0, f: r[2], s: r[2] }) + mono(big ? x0 + wb - 6 : x0 + wb + 6, y + 12, r[1] + ' mm', { a: big ? 'end' : 'start', w: 700, c: big ? '#fff' : C.ink });
    });
    return { svg: svg(460, 275, b), cap: T('Un tub calent s’allarga; la lira o el dilatador absorbeixen el moviment. El plàstic sense reforç es dilata unes deu vegades més que l’acer.', 'Un tubo caliente se alarga; la lira o el dilatador absorben el movimiento. El plástico sin refuerzo se dilata unas diez veces más que el acero.') };
  };

  F.tiratge = function () {
    var b = '';
    // xemeneia
    b += R(150, 30, 40, 190, { r: 0, f: C.hot, s: C.ink, w: 1.6 });
    b += h.boiler(130, 220, 80, 40);
    [190, 150, 110, 70].forEach(function (y) { b += A(170, y, 170, y - 26, 'imp', 1.6); });
    b += A(170, 26, 170, 8, 'imp', 1.6);
    b += lead(190, 120, 222, 120, T('fums a 150 °C', 'humos a 150 °C'), { c: C.imp, s: 11 }) + mono(226, 138, 'ρ₂ ≈ 0,83 kg/m³', { a: 'start', c: C.imp });
    // aire exterior
    b += R(30, 30, 60, 230, { r: 0, f: C.cold, s: C.ln, w: 1, dash: '4 3' });
    b += t(60, 52, T('aire', 'aire'), { s: 11, c: C.ret, w: 700 }) + t(60, 66, '10 °C', { s: 11, c: C.ret }) + mono(60, 84, '1,25', { c: C.ret }) + mono(60, 98, 'kg/m³', { c: C.ret, s: 10 });
    [130, 170, 210].forEach(function (y) { b += A(60, y - 20, 60, y, 'ret', 1.4); });
    b += A(96, 240, 126, 240, 'ret', 1.6);
    b += dim(110, 30, 110, 220, '', {}) + mono(126, 160, 'h = 10 m', { a: 'start', w: 700, rot: -90 });
    // resultat
    b += box(232, 190, 222, 50, '', '', { f: C.pale, s: C.ln });
    b += t(343, 208, T('tiratge', 'tiro'), { s: 11, c: C.mut }) + mono(343, 228, '9,81 × 10 × (1,25 − 0,83) ≈ 40 Pa', { s: 10, w: 700, c: C.dk });
    b += t(340, 60, T('la columna de fums pesa menys', 'la columna de humos pesa menos'), { s: 10.5, c: C.mut }) + t(340, 75, T('que la d’aire: la diferència', 'que la de aire: la diferencia'), { s: 10.5, c: C.mut }) + t(340, 90, T('l’empeny cap amunt', 'la empuja hacia arriba'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 270, b), cap: T('Tiratge d’una xemeneia: els fums calents, menys densos que l’aire exterior, pugen pel principi d’Arquimedes.', 'Tiro de una chimenea: los humos calientes, menos densos que el aire exterior, suben por el principio de Arquímedes.') };
  };

  F.darcy = function () {
    var x0 = 55, y0 = 230, w = 370, hh = 190, vm = 1.6, pm = 800, b = '';
    function X(v) { return x0 + v / vm * w; }
    function Y(p) { return y0 - p / pm * hh; }
    function dp(D) { return function (v) { if (v <= 0.02) return 0; var nu = 0.475e-6, Re = v * D / nu, f = 0.25 / Math.pow(Math.log10(0.045e-3 / (3.7 * D) + 5.74 / Math.pow(Re, 0.9)), 2); return f / D * 983 * v * v / 2; }; }
    b += '<rect x="' + x0 + '" y="' + Y(300) + '" width="' + w + '" height="' + (Y(100) - Y(300)) + '" fill="' + C.gr + '"/>';
    b += h.axes(x0, y0, w, hh, T('velocitat (m/s)', 'velocidad (m/s)'), T('pèrdua (Pa/m)', 'pérdida (Pa/m)'), { n: 4 });
    [0.4, 0.8, 1.2, 1.6].forEach(function (v) { b += mono(X(v), y0 + 14, String(v).replace('.', ','), { c: C.mut }); });
    [200, 400, 600, 800].forEach(function (p) { b += mono(x0 - 6, Y(p) + 4, p, { a: 'end', c: C.mut }); });
    b += h.plot(dp(0.0273), x0, y0, w, hh, 0, 1.3, pm, C.imp, { xb: vm });
    b += h.plot(dp(0.0539), x0, y0, w, hh, 0, vm, pm, C.ret);
    b += t(x0 + 8, Y(300) + 14, T('zona habitual: 100–300 Pa/m', 'zona habitual: 100–300 Pa/m'), { a: 'start', s: 10.5, c: C.dk });
    b += lead(X(1.2), Y(dp(0.0273)(1.2)), X(0.75), Y(650), 'DN25, ' + T('cabal ×2 → pèrdua ≈ ×4', 'caudal ×2 → pérdida ≈ ×4'), { c: C.imp, s: 10.5, a: 'end' });
    b += lead(X(1.45), Y(dp(0.0539)(1.45)), X(1.3), Y(420), 'DN50', { c: C.ret, s: 10.5, a: 'end' });
    b += circ(X(1), Y(dp(0.0273)(1)), 3.5, { f: C.imp, s: C.imp, w: 1 }) + mono(X(1) + 8, Y(dp(0.0273)(1)) + 4, '460', { a: 'start', w: 700, c: C.imp });
    return { svg: svg(460, 262, b), cap: T('Pèrdua de càrrega per metre en acer amb aigua a 60 °C: creix amb el quadrat de la velocitat i és molt més gran en tubs estrets.', 'Pérdida de carga por metro en acero con agua a 60 °C: crece con el cuadrado de la velocidad y es mucho mayor en tubos estrechos.') };
  };

  F.fourier = function () {
    var b = '', y1 = 40, y2 = 180;
    b += R(150, y1, 70, y2 - y1, { r: 0, f: '#e9d8cc', s: C.ink, w: 1.2 }) + R(220, y1, 60, y2 - y1, { r: 0, f: '#f3eed2', s: C.ink, w: 1.2 });
    for (var i = 0; i < 9; i++) b += L(150, y1 + 6 + i * 15, 220, y1 + 14 + i * 15, '#c9b2a2', .7);
    b += Hd(185, 28, T('maó', 'ladrillo')) + Hd(250, 28, T('aïllant', 'aislante'));
    // perfil de temperatura: 20 °C dins (esq.), 0 °C fora (dreta)
    function Ty(v) { return y2 - 10 - v / 20 * (y2 - y1 - 30); }
    b += L(40, Ty(20), 150, Ty(20), C.imp, 2) + L(150, Ty(19), 220, Ty(16), C.imp, 2) + L(220, Ty(16), 280, Ty(1), C.imp, 2) + L(280, Ty(1), 400, Ty(0), C.ret, 2);
    b += mono(44, Ty(20) - 6, T('dins 20 °C', 'dentro 20 °C'), { a: 'start', c: C.imp }) + mono(396, Ty(0) - 6, T('fora 0 °C', 'fuera 0 °C'), { a: 'end', c: C.ret });
    b += lead(250, Ty(8.5), 296, Ty(14), T('aquí cau gairebé tot', 'aquí cae casi todo'), { s: 10.5 });
    b += A(60, 160, 130, 160, 'imp', 2) + t(95, 175, T('calor', 'calor'), { s: 10.5, c: C.imp });
    // analogia elèctrica
    var yy = 222;
    b += L(60, yy, 140, yy, C.ink, 1.4) + R(140, yy - 8, 50, 16, { f: '#fff', w: 1.4 }) + L(190, yy, 240, yy, C.ink, 1.4) + R(240, yy - 8, 70, 16, { f: '#fff', w: 1.4 }) + L(310, yy, 400, yy, C.ink, 1.4);
    b += mono(165, yy + 4, 'R₁', { w: 700 }) + mono(275, yy + 4, 'R₂', { w: 700 }) + mono(60, yy - 8, '20 °C', { a: 'start', c: C.imp }) + mono(400, yy - 8, '0 °C', { a: 'end', c: C.ret });
    b += t(230, yy + 26, T('les resistències de les capes se sumen, com en un circuit en sèrie', 'las resistencias de las capas se suman, como en un circuito en serie'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 262, b), cap: T('Conducció per un mur de dues capes: la temperatura cau sobretot a la capa amb més resistència, l’aïllant.', 'Conducción por un muro de dos capas: la temperatura cae sobre todo en la capa con más resistencia, el aislante.') };
  };

  F.convnewton = function () {
    var x0 = 140, w = 290, b = '', lo = 0, hi = 4; // escala logarítmica 1–10.000
    function X(v) { return x0 + (Math.log10(v) - lo) / (hi - lo) * w; }
    b += t(230, 18, T('Coeficient de convecció h, en W/m²·K', 'Coeficiente de convección h, en W/m²·K'), { s: 11.5, w: 700, c: C.mut });
    [1, 10, 100, 1000, 10000].forEach(function (v) { b += L(X(v), 34, X(v), 178, '#e3e8ea', 1) + mono(X(v), 194, v.toLocaleString('de-DE'), { c: C.mut }); });
    [[T('aire quiet', 'aire quieto'), T('radiador, paret', 'radiador, pared'), 5, 10, C.mut],
     [T('aire amb ventilador', 'aire con ventilador'), T('fan-coil, bateria', 'fan-coil, batería'), 10, 100, C.teal],
     [T('aigua circulant', 'agua circulando'), T('dins de tubs i plaques', 'dentro de tubos y placas'), 500, 10000, C.ret]].forEach(function (r, i) {
      var y = 44 + i * 46;
      b += t(x0 - 10, y + 10, r[0], { a: 'end', s: 11, w: 700 }) + t(x0 - 10, y + 24, r[1], { a: 'end', s: 10, c: C.mut });
      b += R(X(r[2]), y, X(r[3]) - X(r[2]), 20, { r: 0, f: r[4], s: r[4] });
    });
    b += L(x0, 178, x0 + w, 178, C.ink, 1.2);
    b += t(230, 222, T('escala logarítmica: cada ratlla és 10 vegades més', 'escala logarítmica: cada raya es 10 veces más'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 235, b), cap: T('Moure el fluid multiplica la h. L’aigua treu calor centenars de vegades millor que l’aire quiet.', 'Mover el fluido multiplica la h. El agua saca calor cientos de veces mejor que el aire quieto.') };
  };

  F.radiacio = function () {
    var x0 = 55, y0 = 230, w = 370, hh = 190, xm = 60, pm = 500, b = '', s = 5.67e-8;
    function X(v) { return x0 + v / xm * w; }
    function Y(p) { return y0 - p / pm * hh; }
    var rad = function (dT) { return 0.9 * s * (Math.pow(293.15 + dT, 4) - Math.pow(293.15, 4)); }, conv = function (dT) { return 6 * dT; };
    b += h.axes(x0, y0, w, hh, T('superfície − ambient (K), amb l’ambient a 20 °C', 'superficie − ambiente (K), con el ambiente a 20 °C'), 'W/m²', { n: 5 });
    [0, 20, 40, 60].forEach(function (v) { b += mono(X(v), y0 + 14, v, { c: C.mut }); });
    [100, 200, 300, 400, 500].forEach(function (p) { b += mono(x0 - 6, Y(p) + 4, p, { a: 'end', c: C.mut }); });
    b += h.plot(rad, x0, y0, w, hh, 0, xm, pm, C.acs) + h.plot(conv, x0, y0, w, hh, 0, xm, pm, C.teal);
    b += lead(X(56), Y(rad(56)), X(50), Y(150), T('radiació (ε 0,9)', 'radiación (ε 0,9)'), { c: C.acs, s: 10.5 });
    b += lead(X(30), Y(conv(30)), X(20), Y(260), T('convecció natural (h 6)', 'convección natural (h 6)'), { c: C.teal, s: 10.5, a: 'end' });
    b += circ(X(7), Y(rad(7)), 3.5, { f: C.acs, s: C.acs, w: 1 }) + lead(X(7), Y(rad(7)), X(30), Y(22), T('terra radiant: 37 W/m²', 'suelo radiante: 37 W/m²'), { c: C.acs, s: 10.5 });
    return { svg: svg(460, 262, b), cap: T('Calor que cedeix 1 m² de superfície per radiació i per convecció natural: a temperatures de calefacció pesen més o menys igual, però la radiació corba cap amunt (quarta potència).', 'Calor que cede 1 m² de superficie por radiación y por convección natural: a temperaturas de calefacción pesan más o menos igual, pero la radiación se curva hacia arriba (cuarta potencia).') };
  };

  F.joule = function () {
    var b = '';
    b += box(20, 40, 70, 60, T('quadre', 'cuadro'), '230 V');
    b += L(90, 56, 150, 56, C.imp, 2) + R(150, 48, 160, 16, { f: C.hot, s: C.imp, w: 1.4 }) + L(310, 56, 370, 56, C.imp, 2);
    b += L(90, 86, 150, 86, C.ret, 2) + R(150, 78, 160, 16, { f: C.cold, s: C.ret, w: 1.4 }) + L(310, 86, 370, 86, C.ret, 2);
    b += box(370, 40, 70, 60, T('equip', 'equipo'), '≈ 225 V');
    b += t(230, 38, T('40 m de cable d’1,5 mm²: 0,47 Ω', '40 m de cable de 1,5 mm²: 0,47 Ω'), { s: 11, w: 700 });
    b += t(230, 116, T('10 A: es perden 47 W en calor i cauen 4,7 V', '10 A: se pierden 47 W en calor y caen 4,7 V'), { s: 11, c: C.imp });
    var x0 = 70, y0 = 270, w = 330, hh = 110, im = 16, pm = 130;
    function X(v) { return x0 + v / im * w; }
    function Y(p) { return y0 - p / pm * hh; }
    b += h.axes(x0, y0, w, hh, T('corrent (A)', 'corriente (A)'), T('calor al cable (W)', 'calor en el cable (W)'), { n: 4 });
    [4, 8, 12, 16].forEach(function (v) { b += mono(X(v), y0 + 14, v, { c: C.mut }); });
    b += h.plot(function (i) { return i * i * 0.467; }, x0, y0, w, hh, 0, im, pm, C.imp);
    [[5, 11.7], [10, 46.7]].forEach(function (p) { b += circ(X(p[0]), Y(p[1]), 3.5, { f: C.imp, s: C.imp, w: 1 }) + mono(X(p[0]) - 8, Y(p[1]) - 6, p[0] + ' A → ' + Math.round(p[1]) + ' W', { a: 'end', w: 700, c: C.imp }); });
    return { svg: svg(460, 300, b), cap: T('Efecte Joule: la calor al cable va amb el quadrat del corrent. Doble corrent, quatre vegades la calor.', 'Efecto Joule: el calor en el cable va con el cuadrado de la corriente. Doble corriente, cuatro veces el calor.') };
  };

  F.kirchhoff = function () {
    var b = Hd(110, 18, T('Sèrie: llaç de 4–20 mA', 'Serie: lazo de 4–20 mA')) + Hd(345, 18, T('Paral·lel: transformador 24 V', 'Paralelo: transformador 24 V'));
    // sèrie
    b += '<path d="M40,60 L180,60 L180,190 L40,190 Z" fill="none" stroke="' + C.ink + '" stroke-width="1.6"/>';
    b += box(20, 95, 40, 60, '24 V', '', { fs: 11 }) + box(150, 70, 60, 34, T('transm.', 'transm.'), '', { fs: 10.5 }) + R(165, 130, 30, 46, { f: '#fff', w: 1.4 }) + mono(160, 158, '250 Ω', { a: 'end' });
    b += A(90, 60, 120, 60, 'teal', 2) + A(120, 190, 90, 190, 'teal', 2);
    b += mono(105, 52, '12 mA', { c: C.teal, w: 700 }) + mono(105, 208, '12 mA', { c: C.teal, w: 700 });
    b += t(110, 232, T('el mateix corrent a tot arreu', 'la misma corriente en todas partes'), { s: 10.5, c: C.mut });
    // paral·lel
    b += box(255, 95, 44, 60, '24 V', '', { fs: 11 });
    b += L(299, 110, 430, 110, C.ink, 1.6) + L(299, 140, 430, 140, C.ink, 1.6);
    [335, 380, 425].forEach(function (x) { b += L(x, 110, x, 116, C.ink, 1.4) + box(x - 14, 116, 28, 18, '5 VA', '', { fs: 9 }) + L(x, 134, x, 140, C.ink, 1.4); });
    b += A(300, 100, 325, 100, 'imp', 1.8) + mono(312, 90, '0,63 A', { c: C.imp, w: 700 });
    [335, 380, 425].forEach(function (x) { b += mono(x, 160, '0,21', { c: C.imp }); });
    b += t(345, 182, T('tots reben 24 V;', 'todos reciben 24 V;'), { s: 10.5, c: C.mut }) + t(345, 197, T('els corrents se sumen al nus', 'las corrientes se suman en el nudo'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 245, b), cap: T('Lleis de Kirchhoff: en sèrie el corrent és el mateix; en paral·lel la tensió és la mateixa i els corrents se sumen.', 'Leyes de Kirchhoff: en serie la corriente es la misma; en paralelo la tensión es la misma y las corrientes se suman.') };
  };

  F.faraday = function () {
    var b = '', y0 = 40, y1 = 150;
    // nucli de ferro
    b += R(120, y0, 220, y1 - y0, { f: '#fff', s: C.ink, w: 1.6, r: 2 }) + R(150, y0 + 24, 160, y1 - y0 - 48, { f: '#fff', s: C.ink, w: 1.6, r: 0 });
    b += t(230, y0 - 8, T('nucli de ferro', 'núcleo de hierro'), { s: 10.5, c: C.mut });
    // bobines (espires)
    function coil(x, n, c) { var s = ''; for (var i = 0; i < n; i++) s += '<ellipse cx="' + x + '" cy="' + (y0 + 34 + i * 12) + '" rx="13" ry="5" fill="none" stroke="' + c + '" stroke-width="1.8"/>'; return s; }
    b += coil(135, 8, C.imp) + coil(325, 4, C.ret);
    // flux
    b += A(190, 74, 270, 74, 'teal', 1.8) + A(270, 120, 190, 120, 'teal', 1.8);
    b += t(230, 94, 'Φ', { s: 15, w: 700, c: C.teal, it: 1 }) + t(230, 108, T('flux que canvia', 'flujo que cambia'), { s: 10.5, c: C.teal });
    // primari
    b += L(122, y0 + 34, 60, y0 + 34, C.imp, 2) + L(122, y0 + 34 + 84, 60, y0 + 34 + 84, C.imp, 2) + L(60, y0 + 34, 60, y0 + 118, C.imp, 2);
    b += t(30, 90, '230 V', { s: 11, w: 700, c: C.imp, a: 'middle' }) + t(30, 104, '~', { s: 13, c: C.imp });
    // secundari
    b += L(338, y0 + 34, 400, y0 + 34, C.ret, 2) + L(338, y0 + 34 + 36, 400, y0 + 34 + 36, C.ret, 2) + L(400, y0 + 34, 400, y0 + 70, C.ret, 2);
    b += t(430, 90, '24 V', { s: 11, w: 700, c: C.ret });
    b += t(100, 176, T('primari: 1.150 espires', 'primario: 1.150 espiras'), { c: C.imp, s: 10.5 });
    b += t(360, 176, T('secundari: 120 espires', 'secundario: 120 espiras'), { c: C.ret, s: 10.5 });
    b += t(230, 206, T('V₂ / V₁ = N₂ / N₁ = 120 / 1.150 ≈ 0,104', 'V₂ / V₁ = N₂ / N₁ = 120 / 1.150 ≈ 0,104'), { s: 12, mono: 1, w: 700, c: C.dk });
    b += t(230, 224, T('amb corrent continu el flux no canvia: no hi ha tensió', 'con corriente continua el flujo no cambia: no hay tensión'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 236, b), cap: T('Llei de Faraday en un transformador: el flux que canvia al nucli indueix tensió a cada espira; la tensió és proporcional al nombre d’espires.', 'Ley de Faraday en un transformador: el flujo que cambia en el núcleo induce tensión en cada espira; la tensión es proporcional al número de espiras.') };
  };

  F.dalton = function () {
    var b = '';
    function box_(x, lab, parts) {
      var y = 40, w = 100, hh = 120, s = Hd(x + w / 2, 22, lab) + R(x, y, w, hh, { r: 4, f: '#fff', w: 1.6 });
      var i, dots = parts.n, seed = 7;
      for (i = 0; i < dots; i++) { seed = (seed * 37 + 11) % 101; var cx = x + 10 + (seed * 7 % 80), cy = y + 12 + ((seed * 13 + i * 17) % 96); s += circ(cx, cy, 3, { f: parts.c, s: parts.c, w: 0 }); }
      return s;
    }
    b += box_(24, T('Aire sec', 'Aire seco'), { n: 30, c: C.mut });
    b += box_(180, T('Vapor d’aigua', 'Vapor de agua'), { n: 4, c: C.ret });
    b += box_(336, T('Aire humit', 'Aire húmedo'), { n: 30, c: C.mut });
    var s2 = ''; [[352, 62], [380, 80], [420, 110], [368, 134], [405, 60]].forEach(function (p) { s2 += circ(p[0], p[1], 3.4, { f: C.ret, s: C.ret, w: 0 }); });
    b += s2;
    b += t(160, 106, '+', { s: 26, c: C.ink }) + t(316, 106, '=', { s: 26, c: C.ink });
    b += mono(74, 180, 'Pa ≈ 99,7 kPa', { c: C.mut, w: 700 }) + mono(230, 180, 'Pv ≈ 1,6 kPa', { c: C.ret, w: 700 }) + mono(386, 180, 'P = 101,3 kPa', { w: 700 });
    b += box(30, 198, 400, 44, '', '', { f: C.pale, s: C.ln });
    b += mono(230, 216, 'HR = Pv / Psat(25 °C) = 1,6 / 3,17 ≈ 50 %', { w: 700, c: C.dk });
    b += t(230, 234, T('el punt de rosada és la temperatura amb Psat = Pv: ≈ 14 °C', 'el punto de rocío es la temperatura con Psat = Pv: ≈ 14 °C'), { s: 11, c: C.mut });
    return { svg: svg(460, 252, b), cap: T('Llei de Dalton: la pressió total de l’aire humit és la de l’aire sec més la del vapor.', 'Ley de Dalton: la presión total del aire húmedo es la del aire seco más la del vapor.') };
  };
})();

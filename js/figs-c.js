/* Figures · Cursos 3–6 */
(function () {
  var h = FIG.h, Hd = h.H, lead = h.lead, dim = h.dim, box = h.box, C = h.C, T = h.T, t = h.t, L = h.L, A = h.A, R = h.R, P = h.P, svg = h.svg, circ = h.circ;
  var F = FIG.F;
  function rad(x, y, w) { return h.radiator(x, y, w || 40, 30); }

  F.frigorific = function () {
    var b = '';
    function coil(x, y, w, hh, col) { var s = box(x, y, w, hh), d = 'M' + (x + 8) + ',' + (y + hh / 2); for (var i = 0; i < 6; i++) d += ' l' + ((w - 16) / 12) + ',' + (i % 2 ? 12 : -12) + ' l' + ((w - 16) / 12) + ',' + (i % 2 ? -12 : 12); return s + '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="1.4"/>'; }
    b += P('M140,60 L320,60', C.imp, 6) + P('M360,90 L360,186', C.imp, 6) + P('M346,200 L140,200', C.ret, 6) + P('M100,170 L100,84', C.ret, 6);
    b += circ(100, 60, 22, { f: '#fff', w: 1.6 }) + L(84, 46, 118, 52, C.ink, 1.2) + L(84, 74, 118, 68, C.ink, 1.2) + L(122, 60, 140, 60, C.imp, 3.6);
    b += coil(320, 40, 80, 50, C.imp) + coil(60, 170, 80, 50, C.ret) + h.valve(360, 200, { s: 10 });
    b += t(100, 28, T('1. compressor', '1. compresor'), { s: 11, w: 700 }) + t(360, 30, T('2. condensador', '2. condensador'), { s: 11, w: 700 });
    b += t(392, 222, T('3. expansió', '3. expansión'), { s: 11, w: 700 }) + t(100, 236, T('4. evaporador', '4. evaporador'), { s: 11, w: 700 });
    b += A(404, 65, 448, 65, 'imp', 2) + t(448, 82, T('Q cedida', 'Q cedida'), { s: 10.5, c: C.imp, a: 'end' }) + A(12, 195, 56, 195, 'ret', 2) + t(12, 182, T('Q captada', 'Q captada'), { s: 10.5, c: C.ret, a: 'start' });
    b += A(100, 120, 100, 86, 'ink', 1).replace('', '') + t(40, 64, 'W', { s: 12, w: 700, mono: 1, a: 'end' }) + A(44, 60, 76, 60, 'ink', 1.4);
    b += t(230, 50, T('gas calent, alta pressió', 'gas caliente, alta presión'), { s: 10.5, c: C.imp }) + t(230, 218, T('líquid fred, baixa pressió', 'líquido frío, baja presión'), { s: 10.5, c: C.ret });
    b += t(372, 140, T('líquid', 'líquido'), { s: 10.5, c: C.imp, a: 'start' }) + t(88, 128, T('gas fred', 'gas frío'), { s: 10.5, c: C.ret, a: 'end' });
    return { svg: svg(460, 248, b), cap: T('Cicle frigorífic: el refrigerant agafa calor on fa fred i la deixa on fa calor, gastant electricitat al compressor.', 'Ciclo frigorífico: el refrigerante toma calor donde hace frío y lo deja donde hace calor, gastando electricidad en el compresor.') };
  };

  F.condensacio = function () {
    var x0 = 50, y0 = 240, w = 370, hh = 190, b = h.axes(x0, y0, w, hh, T('temperatura de retorn (°C)', 'temperatura de retorno (°C)'), T('rendiment (% PCI)', 'rendimiento (% PCI)'));
    function X(tr) { return x0 + (tr - 20) / 60 * w; } function Y(e) { return y0 - (e - 84) / 26 * hh; }
    var pts = [[20, 108], [30, 106.5], [40, 104.5], [50, 101.5], [55, 98], [58, 96], [65, 95.2], [80, 94.2]], d = '';
    pts.forEach(function (p, i) { d += (i ? ' L' : 'M') + X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); });
    b += '<path d="' + d + '" fill="none" stroke="' + C.teal + '" stroke-width="3"/>';
    b += '<rect x="' + X(20) + '" y="' + (y0 - hh) + '" width="' + (X(55) - X(20)) + '" height="' + hh + '" fill="' + C.afs + '" opacity=".08"/>';
    b += L(X(55), y0, X(55), y0 - hh, C.imp, 1.5, { dash: '5 4' }) + t(X(55) + 4, y0 - hh + 14, T('≈ 55 °C: rosada dels fums', '≈ 55 °C: rocío de los humos'), { s: 11, c: C.imp, a: 'start' });
    b += t(X(35), Y(103) + 34, T('condensa', 'condensa'), { s: 13, w: 700, c: C.afs }) + t(X(70), Y(95) + 26, T('no condensa', 'no condensa'), { s: 13, w: 700, c: C.mut });
    [20, 40, 60, 80].forEach(function (v) { b += t(X(v), y0 + 14, v, { s: 10, mono: 1 }); });
    return { svg: svg(460, 275, b), cap: T('Valors orientatius: com més fred torna l’aigua, més rendeix la caldera.', 'Valores orientativos: cuanto más fría vuelve el agua, más rinde la caldera.') };
  };

  F.cop = function () {
    var x0 = 50, y0 = 230, w = 370, hh = 180, b = h.axes(x0, y0, w, hh, T('temperatura d’impulsió (°C)', 'temperatura de impulsión (°C)'), 'COP');
    function X(v) { return x0 + (v - 30) / 35 * w; } function Y(c) { return y0 - c / 6 * hh; }
    b += h.plot(function (v) { return 4.9 - 0.075 * (v - 30); }, x0, y0, w, hh, 30, 65, 6, C.teal, { w: 3 });
    [[35, T('terra radiant', 'suelo radiante')], [45, 'fan-coils'], [55, T('radiadors', 'radiadores')]].forEach(function (p) {
      var c = 4.9 - 0.075 * (p[0] - 30);
      b += circ(X(p[0]), Y(c), 5, { f: C.teal, s: C.teal }) + t(X(p[0]), Y(c) - 12, p[1], { s: 12, w: 700 }) + t(X(p[0]), y0 + 14, p[0], { s: 10, mono: 1 });
    });
    b += t(x0, y0 + 44, T('exemple orientatiu amb aire exterior a 7 °C', 'ejemplo orientativo con aire exterior a 7 °C'), { s: 10.5, c: C.mut, a: 'start' });
    return { svg: svg(460, 282, b), cap: T('Com més calenta l’aigua que ha de fer, pitjor COP.', 'Cuanto más caliente el agua que debe hacer, peor COP.') };
  };

  F.inercia = function () {
    // temperatura del dipòsit (zig-zag entre dos límits) i estat del generador, en 2 hores
    var b = '', x0 = 58, w = 380;
    function panel(y0, n, lab, res) {
      var hb = 46, amp = res, d = '', on = '', i, per = w / n, xa, xb;
      for (i = 0; i < n; i++) {
        xa = x0 + i * per; xb = xa + per * .45;
        // el dipòsit s'escalfa mentre el generador va i es refreda quan para
        d += (i ? ' L' : 'M') + xa.toFixed(1) + ',' + (y0 - hb / 2 + amp / 2) + ' L' + xb.toFixed(1) + ',' + (y0 - hb / 2 - amp / 2) + ' L' + (xa + per).toFixed(1) + ',' + (y0 - hb / 2 + amp / 2);
        on += R(xa + 1, y0 + 8, per * .45 - 1, 11, { r: 1, f: C.imp, s: C.imp, w: 0 });
      }
      return t(x0, y0 - hb - 12, lab, { s: 12, w: 700, a: 'start' }) + L(x0, y0, x0 + w, y0, C.ink, 1.2) + L(x0, y0, x0, y0 - hb, C.ink, 1.2) +
        '<path d="' + d + '" fill="none" stroke="' + C.dk + '" stroke-width="1.8" stroke-linejoin="round"/>' + on + t(x0 - 6, y0 + 17, T('marxa', 'marcha'), { s: 10, c: C.mut, a: 'end' });
    }
    b += panel(86, 14, T('Sense inèrcia: 14 arrencades en 2 h', 'Sin inercia: 14 arranques en 2 h'), 28);
    b += panel(196, 3, T('Amb dipòsit d’inèrcia: 3 arrencades en 2 h', 'Con depósito de inercia: 3 arranques en 2 h'), 28);
    [0, 1, 2].forEach(function (k) { b += L(x0 + w * k / 2, 232, x0 + w * k / 2, 237, C.ink, 1) + t(x0 + w * k / 2, 250, k + ' h', { s: 10.5, mono: 1, c: C.mut }); });
    b += L(x0, 232, x0 + w, 232, C.ink, 1.2) + t(x0 + w, 266, T('temps', 'tiempo'), { s: 11, a: 'end', c: C.mut }) + t(x0 - 6, 40, T('T aigua', 'T agua'), { s: 10, c: C.mut, a: 'end' });
    return { svg: svg(460, 276, b), cap: T('Amb poc volum d’aigua el generador arrenca i para sense parar; el dipòsit allarga els cicles i el protegeix (exemple orientatiu).', 'Con poco volumen de agua el generador arranca y para sin cesar; el depósito alarga los ciclos y lo protege (ejemplo orientativo).') };
  };


  F.acs = function () {
    var b = Hd(110, 22, T('Instantània', 'Instantánea')) + Hd(345, 22, T('Acumulació', 'Acumulación'));
    b += P('M20,70 L80,70', C.imp, 6) + P('M80,130 L20,130', C.ret, 6) + h.hx(80, 55, 60, 90) + P('M200,140 L140,140', C.afs, 6) + P('M140,60 L200,60 L200,90', C.acs, 6);
    b += '<path d="M192,90 L208,90 L204,100 L196,100 z" fill="' + C.ink + '"/>' + t(110, 175, T('escalfa al moment', 'calienta al momento'), { s: 12 }) + t(110, 192, T('molta potència punta', 'mucha potencia punta'), { s: 12, c: C.imp, w: 700 });
    b += L(230, 20, 230, 200, C.ln, 1, { dash: '4 4' });
    b += R(300, 40, 90, 130, { r: 30, f: C.hot, s: C.acs, w: 2 }) + '<path d="M300,110 L356,110 L320,117.5 L356,125 L320,132.5 L356,140 L300,140" fill="none" stroke="' + C.imp + '" stroke-width="2.4" stroke-linejoin="round"/>';
    b += P('M250,110 L300,110', C.imp, 5, false) + P('M300,140 L250,140', C.ret, 5, false) + P('M440,150 L390,150', C.afs, 6) + P('M390,60 L440,60', C.acs, 6);
    b += t(345, 190, T('aigua ja calenta guardada', 'agua ya caliente guardada'), { s: 12 }) + t(345, 207, T('menys potència, més volum', 'menos potencia, más volumen'), { s: 12, c: C.ret, w: 700 });
    return { svg: svg(460, 244, b + h.legend(226, [['imp',T('impulsió', 'impulsión')],['ret',T('retorn', 'retorno')],['afs','AFS'],['acs','ACS']])), cap: T('Dues maneres de fer aigua calenta sanitària.', 'Dos maneras de hacer agua caliente sanitaria.') };
  };

  F.legionella = function () {
    var b = '', x0 = 40, w = 380, y = 90;
    function X(v) { return x0 + v / 80 * w; }
    var zones = [[0, 20, '#dfe8ef', T('latent', 'latente')], [20, 35, '#f4b9b4', ''], [35, 37, '#e07a70', ''], [37, 50, '#f4b9b4', ''], [50, 60, '#f3e7c9', T('poc', 'poco')], [60, 70, '#cfe9dc', T('mor', 'muere')], [70, 80, '#9fd7bb', T('xoc', 'choque')]];
    zones.forEach(function (z) { b += '<rect x="' + X(z[0]) + '" y="' + y + '" width="' + (X(z[1]) - X(z[0])) + '" height="40" fill="' + z[2] + '"/>' + (z[3] ? t((X(z[0]) + X(z[1])) / 2, y + 25, z[3], { s: 12, w: 700 }) : ''); });
    b += t(X(27.5), y + 25, T('es multiplica', 'se multiplica'), { s: 11, w: 700 }) + t(X(36), y - 6, T('òptim 35–37°', 'óptimo 35–37°'), { s: 10.5 });
    [0, 20, 40, 50, 60, 70, 80].forEach(function (v) { b += L(X(v), y + 40, X(v), y + 48, C.ink, 1) + t(X(v), y + 62, v + '°', { s: 11, mono: 1 }); });
    b += A(X(60), 60, X(60), 86, 'teal', 2) + t(X(60), 50, T('acumulació ≥ 60 °C', 'acumulación ≥ 60 °C'), { s: 12, w: 700, c: C.teal });
    b += A(X(50), 200, X(50), 156, 'teal', 2) + t(X(50), 216, T('xarxa i retorn ≥ 50 °C', 'red y retorno ≥ 50 °C'), { s: 12, w: 700, c: C.teal });
    return { svg: svg(460, 232, b), cap: T('Zones de temperatura i comportament de la legionel·la (orientatiu).', 'Zonas de temperatura y comportamiento de la legionela (orientativo).') };
  };

  F.xarxa = function () {
    var b = box(14, 120, 80, 74, T('central', 'central'), T('biomassa', 'biomasa')) + R(66, 92, 12, 28, { f: '#fff', w: 1.2, r: 0 });
    b += P('M94,150 L446,150', C.imp, 7) + P('M446,180 L94,180', C.ret, 7);
    [170, 280, 390].forEach(function (x) {
      b += R(x - 40, 22, 80, 96, { f: '#fff', s: C.ink, w: 1.4, r: 0 });
      for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) b += R(x - 32 + c * 17, 30 + r * 20, 10, 12, { f: '#eef1f3', s: C.ln, w: .8, r: 0 });
      b += box(x - 18, 94, 36, 20, 'SST', '', { f: C.pale, fs: 9.5 });
      b += P('M' + (x - 10) + ',150 L' + (x - 10) + ',114', C.imp, 3.5, false) + P('M' + (x + 10) + ',114 L' + (x + 10) + ',180', C.ret, 3.5, false);
    });
    b += t(100, 202, T('impulsió 70 °C', 'impulsión 70 °C'), { s: 10.5, c: C.imp, a: 'start' }) + t(100, 216, T('retorn 40 °C', 'retorno 40 °C'), { s: 10.5, c: C.ret, a: 'start' });
    b += lead(152, 104, 122, 80, '', {}) + t(14, 70, T('subestació a cada', 'subestación en cada'), { s: 10.5, a: 'start' }) + t(14, 84, T('edifici (SST)', 'edificio (SST)'), { s: 10.5, a: 'start' });
    b += h.probe(126, 150, 'T1', '#fff') + h.probe(126, 180, 'T2', '#fff');
    return { svg: svg(460, 258, b + h.legend(240, [['imp',T('impulsió', 'impulsión')],['ret',T('retorn', 'retorno')]])), cap: T('Xarxa de calor: una central, una canonada d’anada i tornada i una subestació a cada edifici. T1 i T2 són les sondes de temperatura d’impulsió i retorn.', 'Red de calor: una central, una tubería de ida y vuelta y una subestación en cada edificio. T1 y T2 son las sondas de temperatura de impulsión y retorno.') };
  };

  F.directa = function () {
    var b = Hd(110, 20, T('Directa', 'Directa')) + Hd(345, 20, T('Indirecta', 'Indirecta'));
    b += P('M20,60 L170,60 L170,95', C.imp, 6) + rad(150, 95) + P('M170,125 L170,170 L20,170', C.ret, 6) + t(95, 46, T('xarxa', 'red'), { s: 11, c: C.mut });
    b += t(110, 205, T('l’aigua de la xarxa va als radiadors', 'el agua de la red va a los radiadores'), { s: 11 });
    b += L(230, 10, 230, 215, C.ln, 1, { dash: '4 4' });
    b += P('M245,60 L300,60', C.imp, 6) + P('M300,170 L245,170', C.ret, 6) + h.hx(300, 50, 40, 130);
    b += P('M340,60 L420,60 L420,95', C.imp, 5) + rad(400, 95) + P('M420,125 L420,170 L340,170', C.ret, 5) + h.pump(380, 170, 11, 180);
    b += t(345, 205, T('un intercanviador separa les dues aigües', 'un intercambiador separa las dos aguas'), { s: 11 });
    b += h.probe(50, 60, 'T1', '#fff') + h.probe(50, 170, 'T2', '#fff') + h.probe(255, 60, 'T1', '#fff') + h.probe(255, 170, 'T2', '#fff') + h.probe(356, 60, 'T3', '#fff');
    return { svg: svg(460, 244, b + h.legend(226, [['imp',T('impulsió', 'impulsión')],['ret',T('retorn', 'retorno')]])), cap: T('Connexió directa i indirecta de la calefacció a la xarxa. T1 i T2 miren la xarxa; T3, el circuit de l’edifici.', 'Conexión directa e indirecta de la calefacción a la red. T1 y T2 miran la red; T3, el circuito del edificio.') };
  };

  F.hiu = function () {
    var b = R(150, 24, 296, 214, { f: '#fff', s: C.mut, dash: '6 4', w: 1 }) + Hd(298, 18, T('Subestació d’habitatge', 'Subestación de vivienda'));
    b += P('M10,70 L64,70', C.imp, 6) + P('M64,70 L190,70', C.imp, 6, false) + P('M190,200 L10,200', C.ret, 6);
    b += box(64, 58, 40, 24, 'kWh', '', { fs: 10 }) + L(84, 82, 84, 196, C.mut, .8, { dash: '3 3' }) + t(84, 98, T('sonda ret.', 'sonda ret.'), { s: 9, c: C.mut, a: 'start' }).replace('x="84"', 'x="88"');
    b += t(12, 50, T('xarxa (impulsió)', 'red (impulsión)'), { s: 10, c: C.imp, a: 'start' }) + t(12, 216, T('retorn', 'retorno'), { s: 10, c: C.ret, a: 'start' });
    // branca ACS
    b += P('M190,70 L240,70 L240,104', C.imp, 5) + h.hx(222, 104, 36, 70) + P('M240,174 L240,200 L190,200', C.ret, 5) + t(240, 192, '', {});
    b += P('M300,226 L272,226 L272,160 L258,160', C.afs, 4) + P('M258,118 L300,118 L300,96', C.acs, 4);
    b += t(304, 228, 'AFS', { s: 10, c: C.afs, w: 700, a: 'start' }) + t(304, 92, T('ACS a aixetes', 'ACS a grifos'), { s: 10, c: C.acs, w: 700, a: 'start' }) + t(214, 140, T('ACS', 'ACS'), { s: 10, c: C.mut, a: 'end' });
    // branca calefacció
    b += P('M190,70 L190,44 L400,44 L400,96', C.imp, 5) + h.valve(400, 116, { s: 8, rot: 90 }) + h.act(400, 116) + t(414, 120, 'PICV', { s: 10, w: 700, a: 'start' });
    b += P('M400,126 L400,146', C.imp, 4, false) + h.radiator(380, 146, 40, 26) + P('M400,172 L400,212 L279,212 A7,7 0 0 0 265,212 L190,212 L190,200', C.ret, 4);
    b += t(352, 166, T('radiadors', 'radiadores'), { s: 10, c: C.mut, a: 'end' });
    b += h.probe(130, 70, 'T1', '#fff') + h.probe(84, 200, 'T2', '#fff') + h.probe(280, 118, 'T3', '#fff');
    return { svg: svg(460, 271, b + h.legend(253, [['imp',T('impulsió', 'impulsión')],['ret',T('retorn', 'retorno')],['afs','AFS'],['acs','ACS']])), cap: T('Comptador a l’entrada comuna; després, la branca d’ACS (intercanviador) i la de calefacció (PICV). T1 i T2: impulsió i retorn de xarxa; T3: ACS.', 'Contador en la entrada común; después, la rama de ACS (intercambiador) y la de calefacción (PICV). T1 y T2: impulsión y retorno de red; T3: ACS.') };
  };

  F.plaques = function () {
    // intercanviador de plaques: bastidor, paquet de plaques i quatre connexions; contracorrent
    var b = '', x0 = 118, n = 9, cw = 24, y0 = 34, y1 = 182, i;
    b += L(100, 26, 372, 26, C.mut, 2.2) + L(100, 190, 372, 190, C.mut, 2.2);
    for (i = 0; i < n - 1; i++) {
      var x = x0 + i * cw, hot = i % 2 === 0;
      b += '<rect x="' + x + '" y="' + y0 + '" width="' + cw + '" height="' + (y1 - y0) + '" fill="' + (hot ? C.hot : C.cold) + '"/>';
      var xm = x + cw / 2;
      b += hot ? A(xm, 62, xm, 156, 'imp', 1.6) : A(xm, 156, xm, 62, 'ret', 1.6);
    }
    for (i = 0; i < n; i++) { var xp = x0 + i * cw; b += L(xp, y0, xp, y1, C.ink, 1.6); }
    b += R(104, 30, 14, 156, { r: 1, f: '#d9dfe2', s: C.ink, w: 1.6 }) + R(x0 + (n - 1) * cw, 30, 14, 156, { r: 1, f: '#d9dfe2', s: C.ink, w: 1.6 });
    // connexions: calent a l'esquerra, fred a la dreta
    b += P('M20,52 L104,52', C.imp, 6) + P('M104,164 L20,164', C.imp, 6);
    b += P('M452,164 L' + (x0 + (n - 1) * cw + 14) + ',164', C.ret, 6) + P('M' + (x0 + (n - 1) * cw + 14) + ',52 L452,52', C.ret, 6);
    b += t(20, 42, T('calent entra', 'caliente entra'), { s: 11, c: C.imp, w: 700, a: 'start' }) + t(20, 154, T('calent surt', 'caliente sale'), { s: 11, c: C.imp, w: 700, a: 'start' });
    b += t(452, 42, T('fred surt', 'frío sale'), { s: 11, c: C.ret, w: 700, a: 'end' }) + t(452, 154, T('fred entra', 'frío entra'), { s: 11, c: C.ret, w: 700, a: 'end' });
    b += t(230, 214, T('canals alterns: les dues aigües mai es toquen', 'canales alternos: las dos aguas nunca se tocan'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 226, b), cap: T('Intercanviador de plaques en contracorrent.', 'Intercambiador de placas en contracorriente.') };
  };

  F.psicro = function () {
    var x0 = 50, y0 = 230, w = 370, hh = 190, b = h.axes(x0, y0, w, hh, T('temperatura (°C)', 'temperatura (°C)'), T('humitat absoluta (g/kg)', 'humedad absoluta (g/kg)'), { n: 4 });
    function ws(T_) { var p = 6.112 * Math.exp(17.62 * T_ / (243.12 + T_)); return 622 * p / (1013.25 - p); }
    function X(v) { return x0 + v / 40 * w; } function Y(g) { return y0 - g / 30 * hh; }
    b += h.plot(function (v) { return ws(v); }, x0, y0, w, hh, 0, 31.5, 30, C.ret, { w: 2.4, xb: 40 });
    b += h.plot(function (v) { return ws(v) * .5; }, x0, y0, w, hh, 0, 40, 30, C.mut, { w: 1.4, dash: '5 4' });
    var g = ws(25) * 0.5, td = 13.9;
    b += A(X(25) - 6, Y(g), X(td) + 6, Y(g), 'imp', 1.6) + circ(X(25), Y(g), 4.5, { f: C.y, s: C.ink }) + circ(X(td), Y(g), 4, { f: C.imp, s: C.imp });
    b += lead(X(25), Y(g), X(29), Y(g) + 24, T('aire a 25 °C i 50 %', 'aire a 25 °C y 50 %'), { w: 700 });
    b += lead(X(td), Y(g), X(4), Y(g) - 44, T('punt de rosada ≈ 14 °C', 'punto de rocío ≈ 14 °C'), { w: 700, c: C.imp });
    b += t(X(31), Y(ws(31)) - 8, T('saturació 100 %', 'saturación 100 %'), { s: 10.5, c: C.ret, w: 700, a: 'end' }) + t(X(39), Y(ws(39) * .5) - 8, '50 %', { s: 10.5, c: C.mut, a: 'end' });
    [0, 10, 20, 30, 40].forEach(function (v) { b += t(X(v), y0 + 14, v, { s: 10, mono: 1, c: C.mut }); });
    [10, 20, 30].forEach(function (v) { b += t(x0 - 6, Y(v) + 4, v, { s: 10, mono: 1, c: C.mut, a: 'end' }); });
    return { svg: svg(460, 262, b), cap: T('Si refredes l’aire sense canviar-ne l’aigua, arriba a la saturació i condensa.', 'Si enfrías el aire sin cambiar su agua, llega a la saturación y condensa.') };
  };

  F.fancoil = function () {
    function fc(x, four) {
      var s = R(x, 46, 190, 92, { f: '#fff', s: C.ink, w: 1.6, r: 2 });
      // filtre
      s += R(x + 8, 54, 8, 76, { f: '#f2f2f2', s: C.mut, w: 1, r: 0 }); for (var i = 0; i < 6; i++) s += L(x + 8, 58 + i * 12, x + 16, 64 + i * 12, C.mut, .7);
      // ventilador
      s += circ(x + 54, 92, 24, { f: '#fff', w: 1.4 }) + '<path d="M' + (x + 54) + ',92 m-14,0 a14,14 0 1,1 28,0" fill="none" stroke="' + C.ink + '" stroke-width="1"/>' + circ(x + 54, 92, 4, { f: C.ink, s: C.ink });
      // bateries
      function bat(bx, col) { var q = R(bx, 56, 22, 72, { f: '#fff', s: col, w: 1.4, r: 0 }); for (var k = 0; k < 7; k++) q += L(bx, 60 + k * 10, bx + 22, 64 + k * 10, col, .8); return q; }
      s += bat(x + 100, C.imp) + (four ? bat(x + 132, C.ret) : '');
      s += P('M' + (x + 104) + ',46 L' + (x + 104) + ',22', C.imp, 3.5, false) + P('M' + (x + 118) + ',22 L' + (x + 118) + ',46', C.imp, 3.5, false);
      if (four) s += P('M' + (x + 136) + ',46 L' + (x + 136) + ',22', C.ret, 3.5, false) + P('M' + (x + 150) + ',22 L' + (x + 150) + ',46', C.ret, 3.5, false);
      s += R(x + 92, 138, 80, 6, { f: '#fff', s: C.mut, w: 1, r: 0 }) + A(x + 175, 92, x + 206, 92, 'mut', 1.6) + A(x - 30, 92, x + 6, 92, 'mut', 1.6);
      return s;
    }
    var b = Hd(110, 14, T('2 tubs', '2 tubos')) + fc(20, false) + Hd(345, 14, T('4 tubs', '4 tubos')) + fc(250, true);
    b += t(110, 164, T('una bateria: calor O fred', 'una batería: calor O frío'), { s: 10.5 }) + t(345, 164, T('dues bateries: calor I fred', 'dos baterías: calor Y frío'), { s: 10.5 });
    b += t(112, 188, T('filtre, ventilador, bateria i safata', 'filtro, ventilador, batería y bandeja'), { s: 10, c: C.mut });
    return { svg: svg(460, 196, b), cap: T('Secció d’un fan-coil de 2 i de 4 tubs: l’aire passa pel filtre, el ventilador i les bateries d’aigua.', 'Sección de un fan-coil de 2 y de 4 tubos: el aire pasa por el filtro, el ventilador y las baterías de agua.') };
  };

  F.terra = function () {
    var b = '<defs><linearGradient id="gterra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.imp + '"/><stop offset="1" stop-color="' + C.ret + '"/></linearGradient></defs>';
    b += box(18, 20, 50, 204, '', '', { f: '#f7f8f9' }) + P('M32,28 L32,216', C.imp, 6, false) + P('M54,28 L54,216', C.ret, 6, false);
    b += t(43, 240, T('col·lector', 'colector'), { s: 10.5, c: C.mut }) + t(32, 14, 'imp.', { s: 9.5, c: C.imp }) + t(56, 14, 'ret.', { s: 9.5, c: C.ret });
    [[20, 56], [88, 70], [170, 54]].forEach(function (r, i) {
      var y0 = r[0], hh = r[1], x0 = 110, x1 = 440, n = Math.floor((hh - 12) / 10), d = 'M' + x0 + ',' + (y0 + 6), y = y0 + 6, right = true;
      if (n % 2) n--;
      b += R(96, y0 - 4, 352, hh + 8, { f: '#fff', s: C.ln, w: 1, r: 0 }) + t(102, y0 + hh / 2 + 4, '', {});
      for (var k = 0; k <= n; k++) { d += ' L' + (right ? x1 - 8 : x0 + 8) + ',' + y; if (k < n) { y += 10; d += ' L' + (right ? x1 - 8 : x0 + 8) + ',' + y; } right = !right; }
      b += '<path d="' + d + '" fill="none" stroke="url(#gterra)" stroke-width="1.6"/>';
      b += L(32, y0 + 6, x0, y0 + 6, C.imp, 1.6) + L(x0 + 8, y, x0 + 8, y, C.ret, 1.6) + L(54, y, x0 + 8, y, C.ret, 1.6) + circ(32, y0 + 6, 2.4, { f: C.imp, s: C.imp }) + circ(54, y, 2.4, { f: C.ret, s: C.ret });
      b += t(444, y0 + hh + 2, T('estança ' + (i + 1), 'estancia ' + (i + 1)), { s: 9.5, c: C.mut, a: 'end' });
    });
    return { svg: svg(460, 250, b), cap: T('Terra radiant: cada estança té el seu circuit, que surt de la impulsió del col·lector, es va refredant pel camí i torna al retorn.', 'Suelo radiante: cada estancia tiene su circuito, que sale de la impulsión del colector, se va enfriando por el camino y vuelve al retorno.') };
  };

  F.uta = function () {
    var b = R(20, 50, 420, 96, { f: '#fff', s: C.ink, w: 1.6, r: 0 }), x = 20, wsec = 70;
    function sep(i) { return L(20 + i * wsec, 50, 20 + i * wsec, 146, C.ln, 1); }
    for (var i = 1; i < 6; i++) b += sep(i);
    // 1 comporta (lames)
    for (i = 0; i < 4; i++) b += L(42, 64 + i * 20, 68, 76 + i * 20, C.ink, 1.6);
    // 2 filtre (plecs)
    var d = 'M' + 105 + ',58'; for (i = 0; i < 8; i++) d += ' L' + (i % 2 ? 105 : 115) + ',' + (58 + (i + 1) * 10); b += '<path d="' + d + '" fill="none" stroke="' + C.mut + '" stroke-width="1.4"/>';
    // 3 recuperador (plaques creuades)
    b += '<path d="M165,98 L185,64 L205,98 L185,132 z" fill="#fff" stroke="' + C.afs + '" stroke-width="1.4"/>' + L(170, 90, 200, 106, C.afs, .8) + L(170, 106, 200, 90, C.afs, .8);
    // 4 bateria calor, 5 bateria fred
    function coil(cx, col) { var s = R(cx - 12, 60, 24, 76, { f: '#fff', s: col, w: 1.4, r: 0 }); for (var k = 0; k < 7; k++) s += L(cx - 12, 64 + k * 10, cx + 12, 68 + k * 10, col, .8); return s; }
    b += coil(265, C.imp) + coil(335, C.ret) + R(318, 138, 34, 6, { f: '#fff', s: C.mut, w: 1, r: 0 });
    // 6 ventilador
    b += circ(405, 98, 22, { f: '#fff', w: 1.4 }) + '<path d="M405,98 m-14,0 a14,14 0 1,1 28,0" fill="none" stroke="' + C.ink + '" stroke-width="1"/>' + circ(405, 98, 3.5, { f: C.ink, s: C.ink });
    b += A(0, 98, 18, 98, 'ret', 2) + A(442, 98, 460, 98, 'imp', 2) + t(4, 40, T('aire exterior', 'aire exterior'), { s: 10.5, c: C.ret, a: 'start' }) + t(456, 40, T('aire tractat', 'aire tratado'), { s: 10.5, c: C.imp, a: 'end' });
    [T('comporta', 'compuerta'), T('filtre', 'filtro'), T('recuperador', 'recuperador'), T('bat. calor', 'bat. calor'), T('bat. fred', 'bat. frío'), T('ventilador', 'ventilador')].forEach(function (l, i) { b += t(55 + i * wsec, 162 + (i % 2) * 14, l, { s: 10.5 }); });
    b += t(335, 196, T('safata de condensats', 'bandeja de condensados'), { s: 10, c: C.mut });
    return { svg: svg(460, 206, b), cap: T('Secció típica d’una unitat de tractament d’aire (UTA), en el sentit de l’aire.', 'Sección típica de una unidad de tratamiento de aire (UTA), en el sentido del aire.') };
  };

  F.llac = function () {
    // diagrama de blocs d'un llaç de control tancat, amb node de comparació i perturbació
    var b = '', y = 100, sig = C.teal;
    function blk(x, w, lab, sub, f) { return R(x, y - 24, w, 48, { r: 2, f: f || '#fff', s: C.ink, w: 1.5 }) + t(x + w / 2, y + (sub ? -2 : 5), lab, { s: 11, w: 700 }) + (sub ? t(x + w / 2, y + 13, sub, { s: 9.5, c: C.mut }) : ''); }
    b += t(8, y - 34, T('Consigna', 'Consigna'), { s: 12, w: 700, c: C.imp, a: 'start' }) + A(8, y, 48, y, 'imp', 2);
    b += circ(62, y, 14, { f: '#fff', w: 1.6 }) + L(55, y, 69, y, C.ink, 1.2) + L(62, y - 7, 62, y + 7, C.ink, 1.2) + t(48, y - 18, '+', { s: 12, w: 700 }) + t(76, y + 24, '−', { s: 14, w: 700 });
    b += A(76, y, 112, y, 'teal', 2) + t(94, y - 8, T('error', 'error'), { s: 10.5, c: C.mut });
    b += blk(112, 68, T('Controlador', 'Controlador'), 'PID', C.pale);
    b += A(180, y, 212, y, 'teal', 2) + t(196, y - 8, T('ordre', 'orden'), { s: 10.5, c: C.mut });
    b += blk(212, 66, T('Actuador', 'Actuador'), T('vàlvula', 'válvula'));
    b += A(278, y, 310, y, 'teal', 2) + t(294, y - 8, T('acció', 'acción'), { s: 10.5, c: C.mut });
    b += blk(310, 66, T('Procés', 'Proceso'), T('edifici', 'edificio'));
    b += L(376, y, 440, y, C.ink, 2.4, { mk: 'ink' }) + t(380, y - 8, T('temperatura', 'temperatura'), { s: 10.5, w: 700, a: 'start' });
    b += A(343, 22, 343, y - 26, 'ret', 2) + t(350, 28, T('perturbació', 'perturbación'), { s: 10.5, c: C.ret, w: 700, a: 'start' }) + t(350, 41, T('porta oberta, sol', 'puerta abierta, sol'), { s: 9.5, c: C.mut, a: 'start' });
    b += circ(406, y, 3, { f: C.ink, s: C.ink, w: 0 }) + '<path d="M406,' + y + ' L406,180 L278,180" fill="none" stroke="' + sig + '" stroke-width="2"/>';
    b += R(212, 156, 66, 48, { r: 2, f: '#fff', s: C.ink, w: 1.5 }) + t(245, 178, 'Sensor', { s: 12, w: 700 }) + t(245, 193, T('sonda', 'sonda'), { s: 9.5, c: C.mut });
    b += '<path d="M212,180 L62,180 L62,' + (y + 16) + '" fill="none" stroke="' + sig + '" stroke-width="2" marker-end="url(#ar-teal)"/>' + t(137, 172, T('mesura', 'medida'), { s: 10.5, c: C.mut });
    return { svg: svg(460, 216, b), cap: T('El llaç es tanca: el sensor mesura el resultat de l’acció, es compara amb la consigna i el controlador corregeix l’error.', 'El lazo se cierra: el sensor mide el resultado de la acción, se compara con la consigna y el controlador corrige el error.') };
  };


  F.pid = function () {
    var x0 = 40, y0 = 230, w = 390, hh = 190, b = h.axes(x0, y0, w, hh, T('temps', 'tiempo'), '°C');
    var sp = 0.6;
    b += h.plot(function () { return sp; }, x0, y0, w, hh, 0, 10, 1, C.ink, { dash: '6 4', w: 1.5 }) + t(x0 + w, y0 - sp * hh - 6, T('consigna', 'consigna'), { s: 11, a: 'end' });
    b += h.plot(function (x) { return 0.5 * (1 - Math.exp(-x / 1.2)); }, x0, y0, w, hh, 0, 10, 1, C.mut, { w: 2.4 });
    b += h.plot(function (x) { return sp * (1 - Math.exp(-x / 1.3) * (1 + 0.1 * x)); }, x0, y0, w, hh, 0, 10, 1, C.teal, { w: 3 });
    b += h.plot(function (x) { return sp * (1 - Math.exp(-x / 3) * Math.cos(2.2 * x)) * .95; }, x0, y0, w, hh, 0, 10, 1, C.imp, { w: 2 });
    b += t(x0 + 300, y0 - 0.5 * hh + 16, T('només P: queda curt', 'solo P: se queda corto'), { s: 12, c: C.mut, w: 700 });
    b += t(x0 + 120, y0 - 0.45 * hh + 34, T('PI ben ajustat', 'PI bien ajustado'), { s: 12, c: C.teal, w: 700 });
    b += t(x0 + 110, 34, T('massa guany: oscil·la', 'demasiada ganancia: oscila'), { s: 12, c: C.imp, w: 700 });
    return { svg: svg(460, 264, b), cap: T('Tres maneres de respondre a un canvi de consigna.', 'Tres maneras de responder a un cambio de consigna.') };
  };

  F.corbacal = function () {
    var x0 = 54, y0 = 230, w = 300, hh = 190, b = '', v;
    function X(te) { return x0 + (20 - te) / 25 * w; } function Y(ti) { return y0 - (ti - 20) / 60 * hh; }
    for (v = 20; v >= -5; v -= 5) b += L(X(v), y0, X(v), y0 - hh, '#e3e8ea', 1) + t(X(v), y0 + 15, v, { s: 10.5, mono: 1 });
    for (v = 20; v <= 80; v += 10) b += L(x0, Y(v), x0 + w, Y(v), '#e3e8ea', 1) + t(x0 - 7, Y(v) + 4, v, { s: 10.5, mono: 1, a: 'end' });
    b += L(x0, y0, x0 + w, y0, C.ink, 1.2) + L(x0, y0, x0, y0 - hh, C.ink, 1.2);
    b += t(x0 + w, y0 + 33, T('temperatura exterior (°C)', 'temperatura exterior (°C)'), { a: 'end', s: 11, c: C.mut }) + t(x0, y0 - hh - 10, T('impulsió (°C)', 'impulsión (°C)'), { a: 'start', s: 11, c: C.mut });
    [[1.6, C.imp, T('radiadors', 'radiadores'), 0], [1.0, C.teal, 'fan-coils', 0], [0.6, C.ret, T('terra radiant', 'suelo radiante'), 1]].forEach(function (c) {
      var yy = 20 + c[0] * 25;
      b += L(X(20), Y(20), X(-5), Y(yy), c[1], 3) + circ(X(-5), Y(yy), 3.4, { f: c[1], s: '#fff', w: 1 }) + t(X(-5) + 9, Y(yy) + 4, c[2], { s: 12, w: 700, c: c[1], a: 'start' }) + t(X(-5) + 9, Y(yy) + 17, Math.round(yy) + ' °C', { s: 10.5, c: c[1], a: 'start', mono: 1 });
    });
    b += t(x0 + 8, y0 - hh + 8, T('més fred a fora, aigua més calenta', 'más frío fuera, agua más caliente'), { s: 10.5, c: C.mut, a: 'start' });
    return { svg: svg(460, 272, b), cap: T('Corbes de calefacció típiques segons l’emissor (orientatiu).', 'Curvas de calefacción típicas según el emisor (orientativo).') };
  };

  F.bms = function () {
    // arquitectura d'un sistema de gestió d'edificis en tres nivells
    var b = '', X0 = 112;
    function band(y, hh, lab, sub) { return R(8, y, 444, hh, { r: 2, f: '#fff', s: C.ln, w: 1 }) + t(16, y + 22, lab, { s: 12.5, w: 700, a: 'start', c: C.dk }) + t(16, y + 37, sub, { s: 10, c: C.mut, a: 'start' }); }
    b += band(8, 66, T('Gestió', 'Gestión'), T('supervisió', 'supervisión')) + band(112, 66, T('Automatització', 'Automatización'), T('control', 'control')) + band(216, 80, T('Camp', 'Campo'), T('el que toca l’instal·lació', 'lo que toca la instalación'));
    var g = [[T('Servidor SCADA', 'Servidor SCADA'), 118], [T('Històrics', 'Históricos'), 220], [T('Alarmes', 'Alarmas'), 322]];
    g.forEach(function (n) { b += box(n[1], 22, 90, 38, n[0], '', { fs: 11 }); });
    var a = [[T('Controlador', 'Controlador'), 118], ['PLC', 220], [T('Passarel·la', 'Pasarela'), 322]];
    a.forEach(function (n) { b += box(n[1], 126, 90, 38, n[0], '', { fs: 11 }); });
    // bus superior (Ethernet) entre gestió i automatització
    b += L(X0, 94, 436, 94, C.teal, 3);
    g.forEach(function (n) { b += L(n[1] + 45, 60, n[1] + 45, 94, C.teal, 1.6); });
    a.forEach(function (n) { b += L(n[1] + 45, 94, n[1] + 45, 126, C.teal, 1.6); });
    b += t(444, 86, 'BACnet/IP', { s: 10, mono: 1, a: 'end', c: C.teal, halo: 1 });
    // bus inferior (camp) entre automatització i equips
    b += L(X0, 198, 436, 198, C.acs, 3);
    a.forEach(function (n) { b += L(n[1] + 45, 164, n[1] + 45, 198, C.acs, 1.6); });
    b += t(450, 190, 'Modbus, M-Bus', { s: 9.5, mono: 1, a: 'end', c: '#a06a10', halo: 1 });
    var f = [[128, h.probe, T('sondes', 'sondas')], [208, null, T('actuadors', 'actuadores')], [288, null, T('comptadors', 'contadores')], [368, null, T('bombes', 'bombas')]];
    f.forEach(function (n, i) {
      var x = n[0] + 20, y = 240;
      b += L(x, 198, x, 226, C.acs, 1.6);
      if (i === 0) b += h.probe(x, y, 'T', '#fff');
      if (i === 1) b += h.valve(x, y, { s: 9 }) + h.act(x, y).replace(/<text.*?<\/text>/, '');
      if (i === 2) b += R(x - 18, y - 11, 36, 22, { r: 2, f: '#fff', w: 1.4 }) + t(x, y + 4, 'kWh', { s: 9.5, w: 700 });
      if (i === 3) b += h.pump(x, y, 13);
      b += t(x, 280, n[2], { s: 10.5, c: C.mut });
    });
    return { svg: svg(460, 298, b), cap: T('Els tres nivells d’un sistema de gestió d’edificis.', 'Los tres niveles de un sistema de gestión de edificios.') };
  };


  F.comptador = function () {
    var b = P('M20,70 L440,70', C.imp, 7) + P('M440,190 L20,190', C.ret, 7);
    b += R(260, 172, 70, 36, { r: 6, f: '#fff', s: C.ink, w: 2 }) + t(295, 195, T('cabal', 'caudal'), { s: 11, w: 700 });
    b += h.probe(110, 70, 'T1', '#fff') + h.probe(110, 190, 'T2', '#fff');
    b += R(170, 105, 110, 50, { r: 8, f: C.pale, s: C.dk, w: 2 }) + t(225, 127, T('calculador', 'calculador'), { s: 12, w: 700 }) + t(225, 145, '1.234 kWh', { s: 12, mono: 1, c: C.dk });
    b += L(119, 74, 170, 120, C.dk, 1.2, { dash: '3 3' }) + L(119, 186, 170, 145, C.dk, 1.2, { dash: '3 3' }) + L(280, 140, 295, 172, C.dk, 1.2, { dash: '3 3' });
    b += t(360, 130, 'E = V · ΔT · k', { s: 14, w: 700, mono: 1, c: C.dk });
    return { svg: svg(460, 246, b + h.legend(228, [['imp',T('impulsió', 'impulsión')],['ret',T('retorn', 'retorno')]])), cap: T('Cabalímetre, dues sondes i un calculador: així es compta l’energia.', 'Caudalímetro, dos sondas y un calculador: así se cuenta la energía.') };
  };

  F.rang = function () {
    var b = '', x0 = 30, w = 400;
    function X(f) { return x0 + f * w; }
    b += '<rect x="' + X(0) + '" y="80" width="' + (X(.04) - X(0)) + '" height="40" fill="' + C.imp + '" opacity=".3"/>';
    b += '<rect x="' + X(.04) + '" y="80" width="' + (X(.5) - X(.04)) + '" height="40" fill="' + C.afs + '" opacity=".35"/>';
    b += '<rect x="' + X(.5) + '" y="80" width="' + (X(1) - X(.5)) + '" height="40" fill="' + C.y + '" opacity=".35"/>';
    b += L(X(.04), 70, X(.04), 130, C.ink, 2) + L(X(.5), 70, X(.5), 130, C.ink, 2) + L(X(1), 70, X(1), 130, C.ink, 2);
    b += t(X(.04), 62, 'qi', { s: 15, w: 800 }) + t(X(.5), 62, 'qp', { s: 15, w: 800 }) + t(X(1) - 6, 62, 'qs', { s: 15, w: 800 });
    b += t(X(.27), 104, T('mesura precisa', 'medida precisa'), { s: 12, w: 700 }) + t(X(.75), 104, T('només estones curtes', 'solo ratos cortos'), { s: 12 }) + t(X(.02), 150, T('imprecís', 'impreciso'), { s: 11, c: C.imp, a: 'start' });
    b += t(230, 185, T('tria el comptador perquè el cabal habitual quedi a la zona verda', 'elige el contador para que el caudal habitual quede en la zona verde'), { s: 12, c: C.dk });
    return { svg: svg(460, 200, b), cap: T('Els tres cabals que defineixen un comptador.', 'Los tres caudales que definen un contador.') };
  };

  F.rs485 = function () {
    var b = t(230, 22, T('Correcte: en cadena, terminació als dos extrems', 'Correcto: en cadena, terminación en los dos extremos'), { s: 13, w: 700, c: C.afs });
    var xs = [40, 140, 240, 340, 420];
    b += L(40, 70, 420, 70, C.ink, 2.5) + L(40, 82, 420, 82, C.dk, 2.5);
    xs.forEach(function (x, i) { b += R(x - 22, 92, 44, 30, { r: 4, f: i ? '#fff' : C.pale }) + t(x, 112, i ? 'ID ' + [45, 232, 225, 237][i - 1] : T('mestre', 'maestro'), { s: 10, w: 700 }) + L(x, 70, x, 92, C.ink, 1.2); });
    b += R(8, 62, 18, 28, { r: 2, f: C.y, s: C.ink }) + t(17, 140, '120 Ω', { s: 10, mono: 1 }) + R(434, 62, 18, 28, { r: 2, f: C.y, s: C.ink }) + t(443, 140, '120 Ω', { s: 10, mono: 1 });
    b += t(230, 60, 'A / B', { s: 11, mono: 1, c: C.mut });
    b += t(230, 175, T('Incorrecte: en estrella', 'Incorrecto: en estrella'), { s: 13, w: 700, c: C.imp });
    b += circ(230, 215, 6, { f: C.ink }) + [[150, 200], [310, 200], [180, 245], [290, 245]].map(function (p) { return L(230, 215, p[0], p[1], C.ink, 2) + R(p[0] - 14, p[1] - 10, 28, 20, { r: 3 }); }).join('');
    b += L(130, 190, 330, 255, C.imp, 3) + L(330, 190, 130, 255, C.imp, 3);
    return { svg: svg(460, 265, b), cap: T('Com s’ha de cablejar un bus RS-485.', 'Cómo se debe cablear un bus RS-485.') };
  };

  F.trama = function () {
    var b = '', parts = [[T('Adreça', 'Dirección'), '2D', 70, C.pale], [T('Funció', 'Función'), '03', 70, C.gr], [T('Dades', 'Datos'), '00 3A 00 02', 170, '#fff'], ['CRC', 'xx xx', 90, C.hot]], x = 20;
    parts.forEach(function (p) { b += R(x, 60, p[2], 60, { r: 4, f: p[3], s: C.ink, w: 1.5 }) + t(x + p[2] / 2, 50, p[0], { s: 12, w: 700 }) + t(x + p[2] / 2, 96, p[1], { s: 14, mono: 1, w: 700, c: C.dk }); x += p[2] + 6; });
    b += t(55, 140, '45', { s: 11, c: C.mut }) + t(131, 140, T('llegir holding', 'leer holding'), { s: 11, c: C.mut }) + t(250, 140, T('2 registres des del 58', '2 registros desde el 58'), { s: 11, c: C.mut }) + t(383, 140, T('control d’errors', 'control de errores'), { s: 11, c: C.mut });
    b += t(230, 180, T('«Esclau 45, llegeix-me 2 registres a partir del 58»', '«Esclavo 45, léeme 2 registros a partir del 58»'), { s: 13, it: 1, c: C.dk });
    return { svg: svg(460, 195, b), cap: T('Anatomia d’una pregunta Modbus RTU (valors en hexadecimal).', 'Anatomía de una pregunta Modbus RTU (valores en hexadecimal).') };
  };

  F.gateway = function () {
    var b = R(15, 40, 90, 60, { r: 8, f: C.pale, s: C.dk, w: 2 }) + t(60, 68, 'BMS', { s: 14, w: 800 }) + t(60, 86, 'Modbus TCP', { s: 10, mono: 1, c: C.mut });
    b += L(105, 70, 185, 70, C.ret, 3) + t(145, 60, 'Ethernet', { s: 10, c: C.ret }) + t(145, 88, ':502', { s: 10, mono: 1, c: C.ret });
    b += R(185, 45, 90, 50, { r: 6, f: '#fff', s: C.ink, w: 2 }) + t(230, 67, T('passarel·la', 'pasarela'), { s: 12, w: 700 }) + t(230, 84, '192.168.50.72', { s: 9, mono: 1, c: C.mut });
    b += L(275, 70, 440, 70, C.ink, 2.5) + t(358, 60, 'RS-485 RTU', { s: 10, mono: 1 });
    [310, 365, 420].forEach(function (x, i) { b += L(x, 70, x, 105, C.ink, 1.3) + R(x - 22, 105, 44, 40, { r: 4 }) + t(x, 122, 'kWh', { s: 10, w: 700 }) + t(x, 138, 'ID ' + [45, 232, 225][i], { s: 10, mono: 1 }); });
    b += t(230, 185, T('la BMS demana el «Unit ID» = adreça del comptador', 'la BMS pide el «Unit ID» = dirección del contador'), { s: 12, c: C.dk });
    return { svg: svg(460, 200, b), cap: T('Una passarel·la tradueix entre Modbus TCP i Modbus RTU.', 'Una pasarela traduce entre Modbus TCP y Modbus RTU.') };
  };

  F.mbus = function () {
    var b = R(15, 50, 90, 70, { r: 8, f: C.pale, s: C.dk, w: 2 }) + t(60, 80, T('mestre', 'maestro'), { s: 13, w: 800 }) + t(60, 98, 'M-Bus', { s: 11, mono: 1, c: C.mut });
    b += L(105, 75, 440, 75, C.acs, 3) + L(105, 95, 440, 95, C.acs, 3) + t(270, 66, T('2 fils, sense polaritat, porta alimentació', '2 hilos, sin polaridad, lleva alimentación'), { s: 11, c: C.acs });
    [170, 270, 370].forEach(function (x, i) { b += L(x, 95, x, 125, C.acs, 1.5) + R(x - 34, 125, 68, 52, { r: 6 }) + t(x, 146, T('primària', 'primaria') + ' ' + [0, 0, 0][i], { s: 10, mono: 1 }) + t(x, 164, 'ID ' + ['50810741', '50810742', '50810743'][i], { s: 9, mono: 1, c: C.mut }); });
    b += t(270, 205, T('si totes les primàries són 0, es crida cadascun pel seu ID (secundària)', 'si todas las primarias son 0, se llama a cada uno por su ID (secundaria)'), { s: 11, c: C.dk });
    return { svg: svg(460, 218, b), cap: T('Bus M-Bus amb adreces primàries i secundàries.', 'Bus M-Bus con direcciones primarias y secundarias.') };
  };

  F.lectura = function () {
    // comptador -> medi -> receptor, una fila per tecnologia
    var b = '', rows = [
      ['Polsos', 'Pulsos', T('cable, 1 valor', 'cable, 1 valor'), C.mut], ['M-Bus', 'M-Bus', T('cable, totes les dades', 'cable, todos los datos'), C.acs],
      ['wM-Bus', 'wM-Bus', T('ràdio curta, claus', 'radio corta, claves'), C.teal], ['LoRaWAN', 'LoRaWAN', T('ràdio llarga, xarxa', 'radio larga, red'), C.ref]];
    rows.forEach(function (r, i) {
      var y = 22 + i * 52, c = r[3], x1 = 174, x2 = 350;
      b += t(14, y + 4, i === 0 ? T('Polsos', 'Pulsos') : r[0], { s: 12.5, w: 700, c: c, a: 'start' }) + t(14, y + 19, r[2], { s: 10, c: C.mut, a: 'start' });
      b += R(134, y - 12, 36, 24, { r: 2, f: C.pale, s: C.ink, w: 1.3 }) + t(152, y + 4, 'kWh', { s: 9.5, w: 700 });
      b += R(x2 + 6, y - 12, 44, 24, { r: 2, f: '#fff', s: C.ink, w: 1.3 }) + t(x2 + 28, y + 4, T('lector', 'lector'), { s: 10, w: 700 });
      if (i === 0) b += '<path d="M' + x1 + ',' + y + ' h' + 12 + ' v-9 h24 v9 h24 v-9 h24 v9 h24 v-9 h24 v9 h' + (x2 - x1 - 132) + '" fill="none" stroke="' + c + '" stroke-width="2"/>';
      if (i === 1) b += L(x1, y - 3, x2, y - 3, c, 2.4) + L(x1, y + 3, x2, y + 3, c, 2.4);
      if (i >= 2) {
        var big = i === 3;
        b += L(170, y, x1 + 16, y, c, 1.4);
        for (var k = 0; k < 3; k++) { var cx = x1 + 22 + k * 36, hh = big ? 14 : 10; b += '<path d="M' + cx + ',' + (y - hh) + ' q' + (big ? 9 : 7) + ',' + hh + ' 0,' + (2 * hh) + '" fill="none" stroke="' + c + '" stroke-width="2"/>'; }
        if (big) b += L(x2 - 22, y + 12, x2 - 22, y - 12, C.ref, 1.6) + L(x2 - 28, y - 12, x2 - 16, y - 12, C.ref, 1.6) + t(x2 - 22, y - 18, T('passarel·la', 'pasarela'), { s: 9.5, c: C.ref });
      }
    });
    return { svg: svg(460, 226, b), cap: T('Quatre maneres de llegir comptadors a distància.', 'Cuatro maneras de leer contadores a distancia.') };
  };


  F.polsos = function () {
    var b = '', d = 'M20,120', x = 20;
    for (var i = 0; i < 10; i++) { d += ' L' + (x + 14) + ',120 L' + (x + 14) + ',70 L' + (x + 26) + ',70 L' + (x + 26) + ',120'; x += 36; }
    d += ' L' + (x + 10) + ',120';
    b += '<path d="' + d + '" fill="none" stroke="' + C.teal + '" stroke-width="2.5"/>';
    b += t(200, 50, T('10 polsos', '10 pulsos'), { s: 13, w: 700 }) + t(200, 160, '10 × 10 l/' + T('pols', 'pulso') + ' = 100 l', { s: 15, w: 700, mono: 1, c: C.dk });
    b += t(200, 186, T('sense la constant de pols, el número no diu res', 'sin la constante de pulso, el número no dice nada'), { s: 12, c: C.mut });
    return { svg: svg(460, 200, b), cap: T('Cada pols val una quantitat fixa.', 'Cada pulso vale una cantidad fija.') };
  };

  F.normes = function () {
    // normes agrupades pel que regulen: cada fila és un tema i les xips, les normes que hi apliquen
    var b = '', rows = [
      [T('Edifici i instal·lació', 'Edificio e instalación'), [['RITE', T('inst. tèrmiques', 'inst. térmicas'), C.dk], ['CTE', T('edifici, HE, HS4', 'edificio, HE, HS4'), C.teal]]],
      [T('Salut i aigua', 'Salud y agua'), [['RD 487/2022', T('legionel·la', 'legionela'), C.imp]]],
      [T('Mesura i facturació', 'Medida y facturación'), [['RD 736/2020', T('comptabilització', 'contabilización'), C.afs], ['MID', T('per facturar', 'para facturar'), C.ret]]],
      [T('Equips i fluids', 'Equipos y fluidos'), [['ErP', T('ecodisseny', 'ecodiseño'), C.mut], ['PED', T('equips a pressió', 'equipos a presión'), C.acs], ['F-gas', T('refrigerants', 'refrigerantes'), C.ref]]],
      [T('Electricitat', 'Electricidad'), [['REBT', T('baixa tensió', 'baja tensión'), C.y]]]];
    rows.forEach(function (r, i) {
      var y = 12 + i * 46;
      b += L(12, y + 40, 448, y + 40, '#e3e8ea', 1) + t(14, y + 22, r[0], { s: 12, w: 700, a: 'start' });
      r[1].forEach(function (c, k) {
        var x = 150 + k * 102;
        b += R(x, y + 4, 96, 32, { r: 2, f: '#fff', s: c[2], w: 1.4 }) + R(x, y + 4, 4, 32, { r: 0, f: c[2], s: c[2], w: 0 }) + t(x + 52, y + 18, c[0], { s: 11.5, w: 700, c: C.ink }) + t(x + 52, y + 31, c[1], { s: 9.5, c: C.mut });
      });
    });
    return { svg: svg(460, 246, b), cap: T('Quina norma mirar per a cada tema (comprova sempre la versió vigent).', 'Qué norma mirar para cada tema (comprueba siempre la versión vigente).') };
  };


  F.rite = function () {
    var b = '', x0 = 30, w = 400;
    function X(p) { return x0 + Math.min(p, 100) / 100 * w; }
    b += '<rect x="' + X(0) + '" y="70" width="' + (X(5) - X(0)) + '" height="40" fill="' + C.gr + '"/>' + '<rect x="' + X(5) + '" y="70" width="' + (X(70) - X(5)) + '" height="40" fill="' + C.cold + '"/>' + '<rect x="' + X(70) + '" y="70" width="' + (X(100) - X(70)) + '" height="40" fill="' + C.hot + '"/>';
    b += t(X(35), 95, T('memòria tècnica', 'memoria técnica'), { s: 13, w: 700 }) + t(X(85), 95, T('projecte', 'proyecto'), { s: 13, w: 700 });
    [0, 5, 70].forEach(function (v) { b += L(X(v), 62, X(v), 118, C.ink, 1.2) + (v === 5 ? t(X(v) + 3, 56, '5 kW', { s: 11, mono: 1, a: 'start' }) : t(X(v), 136, v + ' kW', { s: 11, mono: 1 })); });
    b += t(230, 172, T('potència tèrmica nominal de la instal·lació', 'potencia térmica nominal de la instalación'), { s: 12, c: C.mut });
    return { svg: svg(460, 185, b), cap: T('Documentació que demana el RITE segons la potència.', 'Documentación que pide el RITE según la potencia.') };
  };

  F.simbols = function () {
    var b = '', it = [
      [function (x, y) { return h.pump(x, y, 13); }, T('bomba', 'bomba')],
      [function (x, y) { return h.valve(x, y, { s: 10 }); }, T('vàlvula de tall', 'válvula de corte')],
      [function (x, y) { return h.valve(x, y, { s: 10 }) + h.act(x, y); }, T('vàlvula motoritzada', 'válvula motorizada')],
      [function (x, y) { return '<path d="M' + (x - 10) + ',' + (y - 8) + ' L' + (x + 10) + ',' + y + ' L' + (x - 10) + ',' + (y + 8) + ' z" fill="#fff" stroke="' + C.ink + '" stroke-width="1.6"/>' + L(x + 10, y - 9, x + 10, y + 9, C.ink, 2); }, T('retenció', 'retención')],
      [function (x, y) { return h.filt(x, y); }, T('filtre', 'filtro')],
      [function (x, y) { return '<path d="M' + (x - 8) + ',' + (y + 4) + ' A8,8 0 0,1 ' + (x + 8) + ',' + (y + 4) + ' z" fill="' + C.ink + '"/>' + L(x, y - 4, x, y - 12, C.ink, 1.5); }, T('purgador', 'purgador')],
      [function (x, y) { return '<path d="M' + x + ',' + (y - 14) + ' A14,14 0 0 1 ' + x + ',' + (y + 14) + ' Q' + (x + 5) + ',' + y + ' ' + x + ',' + (y - 14) + ' z" fill="' + C.pale + '"/>' + circ(x, y, 14, { f: 'none', w: 1.8 }) + '<path d="M' + x + ',' + (y - 14) + ' Q' + (x + 5) + ',' + y + ' ' + x + ',' + (y + 14) + '" fill="none" stroke="' + C.ink + '" stroke-width="1.4"/>' + L(x, y + 14, x, y + 22, C.ink, 1.8); }, T('vas d’expansió', 'vaso de expansión')],
      [function (x, y) { return h.gauge(x, y, ''); }, T('manòmetre', 'manómetro')],
      [function (x, y) { return h.probe(x, y, 'T'); }, T('sonda', 'sonda')],
      [function (x, y) { return R(x - 16, y - 10, 32, 20, { r: 3 }) + t(x, y + 4, 'kWh', { s: 9, w: 700 }); }, T('comptador', 'contador')],
      [function (x, y) { return h.hx(x - 16, y - 14, 32, 28); }, T('intercanviador', 'intercambiador')],
      [function (x, y) { return h.valve3(x, y - 4, { s: 10 }); }, T('vàlvula 3 vies', 'válvula 3 vías')]
    ];
    it.forEach(function (s, i) { var x = 45 + (i % 4) * 112, y = 40 + Math.floor(i / 4) * 75; b += L(x - 30, y, x + 30, y, C.ln, 3) + s[0](x, y) + t(x, y + 36, s[1], { s: 11 }); });
    b += P('M20,250 L80,250', C.imp, 5, false) + t(86, 254, T('impulsió', 'impulsión'), { s: 11, a: 'start' }) + P('M170,250 L230,250', C.ret, 5, false) + t(236, 254, T('retorn', 'retorno'), { s: 11, a: 'start' }) + P('M320,250 L380,250', C.afs, 5, false) + t(386, 254, 'AFS', { s: 11, a: 'start' });
    return { svg: svg(460, 268, b), cap: T('Símbols i colors habituals dels esquemes hidràulics.', 'Símbolos y colores habituales de los esquemas hidráulicos.') };
  };

  F.diagnosi = function () {
    var b = '', st = [T('Generador', 'Generador'), T('Bomba', 'Bomba'), T('Pressió i aire', 'Presión y aire'), T('Vàlvules i filtre', 'Válvulas y filtro'), T('Equilibrat', 'Equilibrado'), T('Control i sondes', 'Control y sondas'), T('Mesura el ΔT', 'Mide el ΔT')];
    st.forEach(function (s, i) {
      var col = i % 4, row = Math.floor(i / 4), x = 15 + col * 112, y = 30 + row * 95;
      b += R(x, y, 100, 52, { r: 10, f: i === 6 ? C.pale : '#fff', s: C.dk, w: 2 }) + t(x + 50, y + 22, i + 1, { s: 15, w: 800, c: C.teal }) + t(x + 50, y + 40, s, { s: 10.5, w: 700 });
      if (col < 3 && i < 6) b += A(x + 101, y + 26, x + 111, y + 26, 'teal', 2);
    });
    b += '<path d="M403,82 L403,100 L65,100 L65,122" fill="none" stroke="' + C.teal + '" stroke-width="2" marker-end="url(#ar-teal)"/>';
    b += t(230, 205, T('de la causa més simple a la més complicada', 'de la causa más simple a la más complicada'), { s: 12, c: C.mut });
    return { svg: svg(460, 218, b), cap: T('Ordre per diagnosticar un circuit que no escalfa.', 'Orden para diagnosticar un circuito que no calienta.') };
  };
})();

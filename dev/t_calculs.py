"""Proves dels càlculs amb casos coneguts.

Cada calculadora (SIM.S), cada exemple del formulari (FORMULES), cada generador de preguntes (GEN)
i el càlcul encadenat (#dimensiona) es comparen amb una referència calculada aquí en Python,
de manera independent del codi de l'app (propietats de l'aigua de l'IAPWS, Colebrook, etc.).
Si s'afegeix una calculadora, una fórmula o un generador sense cas de prova, la prova falla.
"""
import os, sys, math, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import BASE, launch_args, finish
from playwright.sync_api import sync_playwright

fails, errs, n_ok = [], [], [0]


def num(s):
    """'1.234,5' → 1234.5 (format ca-ES)."""
    s = str(s).strip().replace('−', '-').replace('.', '').replace(',', '.')
    m = re.search(r'-?\d+(\.\d+)?', s)
    return float(m.group()) if m else None


def near(name, got, ref, tol=0.01, abs_tol=None):
    """tol: error relatiu admès; abs_tol: error absolut (per a valors arrodonits a la pantalla)."""
    if got is None or ref is None:
        fails.append(f'{name}: valor {got!r}, referència {ref!r}'); return
    err = abs(got - ref)
    lim = max(abs(ref) * tol, abs_tol or 0)
    if err > lim + 1e-12:
        fails.append(f'{name}: surt {got:g}, hauria de ser {ref:g} (±{lim:g})')
    else:
        n_ok[0] += 1


# ---------- referències independents ----------
def rho_w(t):
    """Densitat de l'aigua líquida (kg/m³), IAPWS-IF97 saturada (taula) amb interpolació lineal."""
    T = [(0, 999.84), (10, 999.70), (20, 998.21), (30, 995.65), (40, 992.22), (50, 988.03), (60, 983.20), (70, 977.76), (80, 971.79), (90, 965.31), (100, 958.35)]
    for (a, ra), (b, rb) in zip(T, T[1:]):
        if a <= t <= b: return ra + (rb - ra) * (t - a) / (b - a)


def nu_w(t):
    """Viscositat cinemàtica de l'aigua (m²/s), taula."""
    T = [(10, 1.306e-6), (20, 1.004e-6), (30, 0.801e-6), (40, 0.658e-6), (50, 0.553e-6), (60, 0.474e-6), (70, 0.413e-6), (80, 0.365e-6)]
    for (a, ra), (b, rb) in zip(T, T[1:]):
        if a <= t <= b: return ra + (rb - ra) * (t - a) / (b - a)


def colebrook(Re, D, eps=0.045e-3):
    if Re < 2300: return 64 / Re
    f = 0.02
    for _ in range(50):
        f = (-2 * math.log10(eps / (3.7 * D) + 2.51 / (Re * math.sqrt(f)))) ** -2
    return f


def pipe(Qm3h, Dmm, t):
    D = Dmm / 1000; v = Qm3h / 3600 / (math.pi * D * D / 4); Re = v * D / nu_w(t)
    return v, colebrook(Re, D) / D * rho_w(t) * v * v / 2, Re


CW = 4.186 * 1000 / 3600   # kWh/(m³·K) amb ρ ≈ 1000 i c = 4,186 kJ/kg·K → 1,163


def p_sat(t):
    """Pressió de saturació (hPa), equació de Buck (1996)."""
    return 6.1121 * math.exp((18.678 - t / 234.5) * (t / (257.14 + t)))


def dew(t, rh):
    pw = p_sat(t) * rh / 100; lo, hi = -40, t
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if p_sat(mid) < pw else (lo, mid)
    return lo


# ---------- casos de les calculadores: (calculadora, entrades, {etiqueta de sortida: (referència, tolerància relativa)}) ----------
# l'etiqueta és el text de la fila (.so span); '' agafa la primera fila sense etiqueta després de l'anterior
v60, R60, Re60 = pipe(1.5, 20, 60)
SIMS = [
    ('potencia', {'m': 'Q', 'p': 15, 'd': 20}, {'Cabal': (15 / (CW * 20), 0.005)}),
    ('potencia', {'m': 'P', 'q': 0.65, 'd': 20}, {'Potència': (CW * 0.65 * 20, 0.005)}),
    ('potencia', {'m': 'D', 'p': 10, 'q': 0.43}, {'ΔT': (10 / (CW * 0.43), 0.005)}),
    ('kv', {'m': 'dp', 'kv': 4.2, 'q': 4.83}, {'Δp': ((4.83 / 4.2) ** 2, 0.002)}),
    ('kv', {'m': 'q', 'kv': 2.5, 'dp': 0.2304}, {'Cabal': (1.2, 0.002)}),
    ('kv', {'m': 'kv', 'q': 1.2, 'dp': 0.2304}, {'Kv': (2.5, 0.002)}),
    ('bomba', {'n': 100, 'k': 0.1}, {'Cabal': (math.sqrt(10 / 0.16), 0.002), 'Alçada': (6.25, 0.002), 'Potència hidràulica (Q·H/367)': (math.sqrt(10 / 0.16) * 6.25 / 367, 0.01)}),
    ('bomba', {'n': 50, 'k': 0.1}, {'Consum respecte al 100 % de velocitat': (12.5, 0.05)}),
    ('afinitat', {'n': 80, 'p': 4}, {'Consum estimat': (4 * 0.8 ** 3, 0.005), 'Estalvi': (48.8, 0.02)}),
    ('autoritat', {'dv': 20, 'dc': 30}, {'Autoritat': (0.4, 0.001)}),
    ('vas', {'v': 500, 'h': 10, 'vs': 3, 't': 80},
     {'Coeficient de dilatació': ((rho_w(10) / rho_w(80) - 1) * 100, 0.01), 'Pre-càrrega': (1.3, 0.001), 'Pressió final': (2.5, 0.001),
      'Volum mínim del vas': (500 * (rho_w(10) / rho_w(80) - 1) / (1 - 2.3 / 3.5), 0.01), 'Mida comercial': (50, 0)}),
    ('velocitat', {'q': 1.5, 'd': 20, 't': 60}, {'Velocitat': (v60, 0.01), 'Pèrdua lineal (tub d’acer)': (R60, 0.04)}),
    ('velocitat', {'q': 3, 'd': 32, 't': 60}, {'Velocitat': (pipe(3, 32, 60)[0], 0.01), 'Pèrdua lineal (tub d’acer)': (pipe(3, 32, 60)[1], 0.04)}),
    ('lmtd', {'a': 70, 'b': 30, 'c': 10, 'd': 55, 'p': 15},
     {'LMTD': (5 / math.log(20 / 15), 0.005), 'Aproximació (la ΔT més petita)': (15, 0.001), 'U·A': (15000 / (5 / math.log(20 / 15)), 0.005),
      'Cabal primari': (15 / (CW * 40), 0.005), 'Cabal secundari': (15 / (CW * 45), 0.005)}),
    ('ohm', {'m': '1', 'p': 3, 'c': 0.85}, {'Corrent': (3000 / (230 * 0.85), 0.003), 'Potència aparent': (3 / 0.85, 0.005)}),
    ('ohm', {'m': '3', 'p': 7.5, 'c': 0.85}, {'Corrent': (7500 / (math.sqrt(3) * 400 * 0.85), 0.003)}),
    ('ohm', {'m': 'd', 'p': 0.1, 'v': 24}, {'Corrent': (100 / 24, 0.003)}),
    ('polsos', {'n': 250, 'k': 10, 'u': 'l'}, {'Total': (2500, 0.001)}),
    ('radiador', {'p': 1000, 'i': 50, 'r': 40, 'a': 20, 'n': 1.3}, {'ΔT': (25, 0.001), 'Potència real': (1000 * 0.5 ** 1.3, 0.003)}),
    ('radiador', {'p': 1000, 'i': 75, 'r': 65, 'a': 20, 'n': 1.3}, {'Potència real': (1000, 0.001)}),
    ('rosada', {'t': 25, 'h': 50, 's': 16}, {'Punt de rosada': (dew(25, 50), 0.01), 'Humitat absoluta': (622 * p_sat(25) * 0.5 / (1013.25 - p_sat(25) * 0.5), 0.015)}),
    ('rosada', {'t': 20, 'h': 80, 's': 10}, {'Punt de rosada': (dew(20, 80), 0.015)}),
    ('corba', {'te': 5, 's': 1.2, 'o': 0}, {'Temperatura d’impulsió': (38, 0.003)}),
    ('corba', {'te': -10, 's': 2, 'o': 0}, {'Temperatura d’impulsió': (80, 0.003)}),
    ('acs', {'q': 10, 'a': 10, 'b': 45, 'p': 4}, {'Potència instantània': (10 / 60 * 4.186 * 35, 0.01), 'Consum diari a 60 °C': (112, 0.001), 'Energia diària': (112 * CW * 50 / 1000, 0.01)}),
]

JS_MOUNT = """([id, vals]) => {
  var el = document.createElement('div'); document.body.appendChild(el); SIM.mount(id, el, 'ca');
  Object.keys(vals).forEach(function (k) { var i = el.querySelector('#' + k); if (!i) throw new Error('falta #' + k + ' a ' + id); i.value = vals[k]; i.dispatchEvent(new Event('input', {bubbles: true})); i.dispatchEvent(new Event('change', {bubbles: true})); });
  var rows = [].map.call(el.querySelectorAll('.so'), function (r) { return [r.children[0].textContent, r.children[1].textContent, r.children[2].textContent]; });
  var warn = el.querySelector('.sim-out').textContent;
  var tbl = [].map.call(el.querySelectorAll('.st td'), function (t) { return t.textContent; });
  el.remove(); return {rows: rows, text: warn, tbl: tbl};
}"""


def sims(pg):
    covered = set()
    for sid, vals, exp in SIMS:
        covered.add(sid)
        r = pg.evaluate(JS_MOUNT, [sid, vals])
        got = {}
        for lab, v, u in r['rows']:
            if lab and lab not in got: got[lab] = num(v)
        for lab, (ref, tol) in exp.items():
            if lab not in got:
                fails.append(f'{sid} {vals}: no hi ha la fila «{lab}» (files: {list(got)})'); continue
            near(f'{sid} {vals} «{lab}»', got[lab], ref, tol, abs_tol=0.051 if tol == 0 else None)
        if 'Revisa els valors' in r['text']: fails.append(f'{sid} {vals}: la calculadora diu «Revisa els valors»')
    # conversor d'unitats (no fa servir mount)
    covered.add('unitats')
    conv = [('p', 'bar', 1, {'kPa': 100, 'mca': 1e5 / (1000 * 9.80665), 'psi': 1e5 / 6894.757}),
            ('w', 'kW', 1, {'kcal/h': 3600 / 4.1868, 'BTU/h': 1000 / 0.29307107, 'TR': 1 / 3.516853}),
            ('q', 'm³/h', 1, {'l/min': 1000 / 60, 'l/s': 1000 / 3600, 'GPM (US)': 1000 / 60 / 3.785412}),
            ('e', 'kWh', 1, {'MJ': 3.6, 'kcal': 3600 / 4.1868}),
            ('t', '°C', 100, {'K': 373.15, '°F': 212}), ('t', '°F', 32, {'°C': 0, 'K': 273.15})]
    for c, u, v, exp in conv:
        rows = pg.evaluate("""([c,u,v]) => { var el=document.createElement('div'); document.body.appendChild(el); SIM.mount('unitats', el, 'ca');
          var s=el.querySelector('#c'); s.value=c; s.dispatchEvent(new Event('change',{bubbles:true}));
          var su=el.querySelector('#u'); su.value=u; su.dispatchEvent(new Event('change',{bubbles:true}));
          var i=el.querySelector('#v'); i.value=v; i.dispatchEvent(new Event('input',{bubbles:true}));
          var r=[].map.call(el.querySelectorAll('.so'),function(x){return [x.children[0].textContent,x.children[1].textContent]}); el.remove(); return r; }""", [c, u, v])
        got = {a: num(b) for a, b in rows}
        for k, ref in exp.items():
            near(f'unitats {v} {u} → {k}', got.get(k), ref, 0.002, abs_tol=0.01)
    # registres Modbus: 0x42C8 0x0000 = 100,0 en float32
    covered.add('float')
    t = pg.evaluate(JS_MOUNT, ['float', {'r1': '17096', 'r2': '0'}])['tbl']
    near('float 17096/0 float32 (paraula alta primer)', num(t[1]), 100.0, 0.0001)
    t = pg.evaluate(JS_MOUNT, ['float', {'f': 'h', 'r1': '0000', 'r2': '4148'}])['tbl']
    near('float 0000/4148 float32 (paraula baixa primer)', num(t[2]), 12.5, 0.0001)
    # xarxa IP
    covered.add('ip')
    r = pg.evaluate(JS_MOUNT, ['ip', {'a': '192.168.50.72', 'b': '192.168.50.10', 'm': '255.255.255.0'}])
    if 'mateixa xarxa' not in r['text'] or '192.168.50.255' not in r['text'] or '254' not in r['text']:
        fails.append('ip /24: hauria de dir mateixa xarxa, 254 adreces i difusió 192.168.50.255')
    else: n_ok[0] += 1
    r = pg.evaluate(JS_MOUNT, ['ip', {'a': '10.0.1.5', 'b': '10.0.2.5', 'm': '255.255.255.0'}])
    if 'Xarxes diferents' not in r['text']: fails.append('ip 10.0.1.5 / 10.0.2.5 /24: hauria de dir xarxes diferents')
    else: n_ok[0] += 1
    r = pg.evaluate(JS_MOUNT, ['ip', {'a': '10.0.1.5', 'b': '10.0.2.5', 'm': '255.255.0.0'}])
    if 'mateixa xarxa' not in r['text'] or '65.534' not in r['text']: fails.append('ip /16: hauria de dir mateixa xarxa i 65.534 adreces')
    else: n_ok[0] += 1
    allsims = set(pg.evaluate('SIM.list()'))
    for s in sorted(allsims - covered): fails.append(f'calculadora «{s}» sense cas de prova a dev/t_calculs.py')
    # cap calculadora pot donar error ni NaN amb els valors per defecte, en ca i es
    for lang in ('ca', 'es'):
        bad = pg.evaluate("""lang => SIM.list().filter(function (id) { var el=document.createElement('div'); document.body.appendChild(el); SIM.mount(id, el, lang);
            var t=el.textContent; el.remove(); return /NaN|undefined|Infinity|Revisa (els|los) valor/.test(t); })""", lang)
        for s in bad: fails.append(f'calculadora «{s}» ({lang}) mostra NaN/undefined o «Revisa els valors» amb els valors per defecte')


# ---------- exemples del formulari: nom → (valor calculat aquí, text que ha de sortir a l'exemple en ca i es) ----------
p25 = 300.15 ** 4 - 293.15 ** 4
FORM = {
    'Energia i potència': (0.5 * 10, '5 kWh'),
    'Pressió absoluta i relativa': (1.5 + 1.01325, '2,5 bar'),
    'Equivalències de pressió': (6 * 9.80665 * 1000 / 1e5, '0,6 bar'),
    'Equivalències de potència': (20000 * 4.1868 / 3600, '23,3 kW'),
    'Equivalències de cabal': (900 / 1000 * 1000 / 60, '15 l/min'),
    'Temperatura': None,
    'Potència d’un circuit d’aigua': (CW * 0.43 * 20, '10 kW'),
    'Cabal necessari': (15 / (CW * 10), '1,29 m³/h'),
    'Calor sensible': (200 * 4.18 * 50 / 3600, '11,6 kWh'),
    'Mescla de dos corrents': ((1 * 70 + 1 * 30) / 2, '50 °C'),
    'Potència de l’aire': (1.2 * 1.005 * 1000 / 3.6 * 20 / 1000 * 1000 / 1000, None),  # 0,34 ≈ ρ·cp/3,6
    'Rendiment': (95 / 100 * 100, '95 %'),
    'COP i EER': (12 / 3, 'COP 4'),
    'Calor latent de vaporització': (2257 / 3600, '0,63 kWh'),
    'Pressió hidrostàtica': (1000 * 9.81 * 25 / 1e5, '2,5 bar'),
    'Continuïtat (cabal i velocitat)': (1.5 / 3600 / (math.pi * 0.02 ** 2 / 4), '1,33 m/s'),
    'Velocitat ràpida': (3 / 3600 / (math.pi * 0.032 ** 2 / 4), '1,04 m/s'),
    'Nombre de Reynolds': None,
    'Pèrdua de càrrega i cabal': (2 ** 2, '4'),
    'Kv d’una vàlvula': ((1.2 / 2.5) ** 2, '0,23 bar'),
    'Autoritat de vàlvula': (20 / 40, '0,5'),
    'Lleis d’afinitat': (0.8 ** 3 * 100, '51 %'),
    'Potència d’una bomba': (5 * 6 / (367 * 0.5), '0,16 kW'),
    'Corba de la instal·lació': None,
    'Transmissió per una superfície': (2.8 * 2 * 20, '112 W'),
    'Diferència mitjana logarítmica': ((15 - 20) / math.log(15 / 20), '17,4 K'),
    'Potència real d’un radiador': (1000 * 0.5 ** 1.3, '406 W'),
    'ACS instantània': (10 / 60 * 4.186 * 35, '24 kW'),
    'Equivalència de volum d’ACS': (100 * 35 / 50, '70 l'),
    'Pre-càrrega del vas': (15 / 10 + 0.3, '1,8 bar'),
    'Volum del vas d’expansió': (500 * (rho_w(10) / rho_w(80) - 1) / (1 - 2.3 / 3.5), '42 l'),
    'Humitat relativa (Dalton)': (1.58 / 3.17 * 100, '50 %'),
    'Punt de rosada (aprox.)': (dew(25, 50), '13,9 °C'),
    'Llei d’Ohm': (0.001 * 1000, '1 V'),
    'Potència monofàsica': (3000 / (230 * 0.85), '15,3 A'),
    'Potència trifàsica': (7500 / (math.sqrt(3) * 400 * 0.85), '12,7 A'),
    'Energia tèrmica comptada': (10 * 20 * CW, '232 kWh'),
    'Polsos': (250 * 10 / 1000, '2,5 m³'),
    'Darcy-Weisbach': (0.025 / 0.0272 * 1000 / 2, '460 Pa/m'),
    'COP de Carnot (límit teòric)': (308.15 / 35, '8,8'),
    'Potència de l’aire amb entalpia': (1.2 * 3600 * 10 / 3600, '12 kW'),
    'Energia anual amb graus-dia': (200 * 1500 * 24 / 1000, '7.200 kWh'),
    'Temps d’escalfament d’un acumulador': (200 * 1.163 * 50 / 1000 / 24 * 60, '29 min'),
    'Llei de Boyle-Mariotte': (25 * 2.5 / 3.5, '17,9 l'),
    'Dilatació d’un tub': (0.012 * 30 * 70, '25 mm'),
    'Tiratge d’una xemeneia (Arquimedes)': (9.81 * 10 * (353 / 283.15 - 353 / 423.15), '40 Pa'),
    'Llei de Fourier (conducció)': (0.04 * 1 * 20 / 0.05, '16 W'),
    'Llei de Newton (convecció)': (6 * 1.5 * 40, '360 W'),
    'Llei de Stefan-Boltzmann (radiació)': (0.9 * 5.670374e-8 * p25, '37 W'),
    'Efecte Joule': (10 ** 2 * 0.0175 * 40 / 1.5, '47 W'),
    'Lleis de Kirchhoff': (4 * 0.25, '1 A'),
    'Coeficient U d’un tancament': (1 / (0.13 + 0.05 / 0.035 + 0.24 / 0.6 + 0.04), '0,5 W/m²·K'),
    'Emissió d’un terra radiant': (8.92 * 9 ** 1.1, '100 W/m²'),
    'Factor de fricció (Swamee-Jain)': (colebrook(40000, 0.0273), '0,0266'),
    'NPSH disponible': ((1.01325 + 0.5 - 0.4739) * 1e5 / (rho_w(80) * 9.81), '10,9 m'),
    'Cabal d’aire per renovacions': (2 * 300, '600 m³/h'),
    'Eficiència d’un recuperador': ((14 - 0) / (20 - 0) * 100, '70 %'),
    'Corrent d’un motor trifàsic': (5500 / (math.sqrt(3) * 400 * 0.85 * 0.88), '10,6 A'),
    'Velocitat síncrona d’un motor': (60 * 50 / 2, '1.500 rpm'),
    'Caiguda de tensió en una línia monofàsica': (2 * 30 * 10 * 0.0175 / 1.5, '7 V'),
    'Resistència d’una sonda Pt100 o Pt1000': (1000 * (1 + 3.9083e-3 * 60 - 5.775e-7 * 60 ** 2), '1.231 Ω'),
    'Escalat d’un senyal 4–20 mA': ((12 - 4) / 16 * 10, '5 bar'),
}


def formules(pg):
    lst = pg.evaluate("FORMULES.list.map(function (f) { return {n: f.n[0], ex: f.ex, sim: f.sim || '', l: f.l || '', v: f.v.length, p: f.p} })")
    les = set(pg.evaluate('Object.keys(MT.data().lessons)')); sims_ = set(pg.evaluate('SIM.list()'))
    for f in lst:
        if f['n'] not in FORM: fails.append(f'fórmula «{f["n"]}» sense cas de prova a dev/t_calculs.py'); continue
        if f['l'] and f['l'] not in les: fails.append(f'fórmula «{f["n"]}»: la lliçó {f["l"]} no existeix')
        if f['sim'] and f['sim'] not in sims_: fails.append(f'fórmula «{f["n"]}»: la calculadora {f["sim"]} no existeix')
        if not f['p'] or not f['v']: fails.append(f'fórmula «{f["n"]}»: falta l’explicació planera o la llegenda')
        case = FORM[f['n']]
        if not case or not case[1]: continue
        val, txt = case
        for i, lang in enumerate(('ca', 'es')):
            if txt not in f['ex'][i]: fails.append(f'fórmula «{f["n"]}» ({lang}): l’exemple no conté «{txt}»: {f["ex"][i]}')
        tok = next(t for t in txt.split() if num(t) is not None)
        shown = num(tok)
        dec = len(tok.split(',')[1]) if ',' in tok else 0
        near(f'fórmula «{f["n"]}» exemple {txt}', shown, val, 0.02, abs_tol=0.6 * 10 ** -dec)
    names = {f['n'] for f in lst}
    for k in FORM:
        if k not in names: fails.append(f'dev/t_calculs.py té un cas per a «{k}», però la fórmula ja no existeix')


# ---------- generadors de preguntes ----------
def generadors(pg):
    r = pg.evaluate("""() => { var out = {}, les = MT.data().lessons;
      Object.keys(GEN.list).forEach(function (id) { var g = GEN.list[id], bad = [];
        if (!les[g.l]) bad.push('lliçó ' + g.l + ' inexistent');
        for (var i = 0; i < 300; i++) { var q; try { q = g.f(); } catch (e) { bad.push('error: ' + e.message); break; }
          var o = q.ca.o, nums = o.map(function (s) { return parseFloat(s.replace(/\\./g, '').replace(',', '.')); });
          if (q.a !== 0) bad.push('a=' + q.a);
          if (o.length !== 4) bad.push(o.length + ' opcions: ' + o.join(' | '));
          if (new Set(o).size !== o.length) bad.push('opcions repetides: ' + o.join(' | '));
          if (nums.some(function (x) { return !isFinite(x) || x <= 0; })) bad.push('opció no positiva: ' + o.join(' | '));
          if (JSON.stringify(q.es.o) !== JSON.stringify(o)) bad.push('opcions ca/es diferents');
          if (/NaN|undefined|Infinity/.test(q.ca.q + q.ca.e + q.es.q + q.es.e + o.join())) bad.push('NaN/undefined: ' + q.ca.q);
          var c = o[0].split(' ')[0]; if (q.ca.e.indexOf(c) < 0) bad.push('l’explicació no dona la resposta ' + o[0] + ': ' + q.ca.e);
          if (bad.length) break; }
        out[id] = bad; });
      return out; }""")
    for gid, bad in r.items():
        for b in bad[:2]: fails.append(f'generador {gid}: {b}')
    n_ok[0] += sum(1 for b in r.values() if not b)
    # recàlcul independent d'uns quants generadors: es llegeixen els números de l'enunciat
    rec = {
        'potencia': (r'de ([\d,]+) m³/h amb un salt de (\d+) K', lambda Q, dT: CW * Q * dT),
        'cabal': (r'transportar (\d+) kW amb un salt de (\d+) K', lambda P, dT: P / (CW * dT)),
        'kvdp': (r'Kv ([\d,]+) deixa passar ([\d,]+) m³/h', lambda kv, Q: (Q / kv) ** 2 * 100),
        'kvq': (r'Kv ([\d,]+) a la posició ajustada i hi mesures (\d+) kPa', lambda kv, dp: kv * math.sqrt(dp / 100)),
        'afinitat': (r'consumeix ([\d,]+) kW al 100 % de velocitat\. Quant consumeix aproximadament al (\d+) %', lambda P, s: P * (s / 100) ** 3),
        'bomba': (r'dona (\d+) m³/h a (\d+) mca amb un rendiment de ([\d,]+)', lambda Q, H, e: Q * H / (367 * e)),
        'motor': (r'de ([\d,]+) kW de placa a 400 V, amb cos φ = ([\d,]+) i rendiment ([\d,]+)', lambda P, c, e: P * 1000 / (math.sqrt(3) * 400 * c * e)),
        'caiguda': (r'de (\d+) m \(només anada\) i ([\d,]+) mm² de coure porta (\d+) A', lambda L, S, I: 2 * L * I * 0.0175 / S),
        'senyal': (r'de rang (\d+) a (\d+) \S+ dona (\d+) mA', lambda a, b, I: a + (I - 4) / 16 * (b - a)),
        'recup': (r'exterior a (-?\d+) °C i extracció a (\d+) °C, i l’aire nou surt a ([\d,]+) °C', lambda te, tx, ti: (ti - te) / (tx - te) * 100),
        'terra': (r'és a (\d+) °C i l’ambient a (\d+) °C', lambda ts, ta: 8.92 * (ts - ta) ** 1.1),
    }
    for gid, (rx, fn) in rec.items():
        if gid not in r: fails.append(f'generador {gid}: ja no existeix (actualitza dev/t_calculs.py)'); continue
        for _ in range(40):
            q = pg.evaluate(f"GEN.list['{gid}'].f()")
            m = re.search(rx, q['ca']['q'])
            if not m: fails.append(f'generador {gid}: enunciat inesperat «{q["ca"]["q"]}»'); break
            ref = fn(*[num(x) for x in m.groups()])
            got = num(q['ca']['o'][0])
            dec = len(q['ca']['o'][0].split()[0].split(',')[1]) if ',' in q['ca']['o'][0] else 0
            before = len(fails)
            near(f'generador {gid} «{q["ca"]["q"]}»', got, ref, 0.005, abs_tol=0.51 * 10 ** -dec)
            if len(fails) > before: break


# ---------- càlcul encadenat (#dimensiona) ----------
PIPES = {15: 16.1, 20: 21.7, 25: 27.3, 32: 36.0, 40: 41.9, 50: 53.1, 65: 68.9, 80: 80.9, 100: 105.3, 125: 130.0, 150: 155.4}
KVS = [0.25, 0.4, 0.63, 1, 1.6, 2.5, 4, 6.3, 10, 16, 25, 40, 63, 100, 160]


def dimensiona(pg):
    cases = [dict(P=50, dT=10, Lc=60, sing=30, dpEq=15, Rmax=200, aut=0.5, vmax=1.5, dn=0),
             dict(P=5, dT=20, Lc=30, sing=30, dpEq=10, Rmax=150, aut=0.5, vmax=1.5, dn=0),
             dict(P=200, dT=15, Lc=120, sing=40, dpEq=30, Rmax=250, aut=0.4, vmax=1.5, dn=0),
             dict(P=20, dT=10, Lc=40, sing=30, dpEq=10, Rmax=200, aut=0.5, vmax=1.5, dn=25)]
    for x in cases:
        r = pg.evaluate('x => MT_DIM(x)', x)
        Q = x['P'] / (CW * x['dT'])
        near(f'dimensiona {x["P"]} kW cabal', r['Q'], Q, 0.005)
        # tria de diàmetre: el més petit que compleix pèrdua i velocitat (pèrdua amb Colebrook, ±5 % de marge)
        if x['dn']: dn = x['dn']
        else: dn = next(d for d, di in PIPES.items() if pipe(Q, di, 60)[1] <= x['Rmax'] and pipe(Q, di, 60)[0] <= x['vmax'])
        if r['pick']['dn'] != dn:
            v, R, _ = pipe(Q, PIPES[r['pick']['dn']], 60)
            fails.append(f'dimensiona {x["P"]} kW: tria DN{r["pick"]["dn"]}, la referència DN{dn} (R={R:.0f} Pa/m)')
        else: n_ok[0] += 1
        v, R, _ = pipe(Q, PIPES[r['pick']['dn']], 60)
        near(f'dimensiona {x["P"]} kW velocitat', r['pick']['v'], v, 0.01)
        near(f'dimensiona {x["P"]} kW pèrdua per metre', r['pick']['R'], R, 0.04)
        dpc = r['pick']['R'] * x['Lc'] * (1 + x['sing'] / 100) / 1000 + x['dpEq']
        near(f'dimensiona {x["P"]} kW Δp circuit', r['dpCirc'], dpc, 0.001)
        kv = Q / math.sqrt(dpc * x['aut'] / (1 - x['aut']) / 100)
        near(f'dimensiona {x["P"]} kW Kv', r['kv'], kv, 0.002)
        kvs = max([k for k in KVS if k <= kv * 1.0001] or [KVS[0]])
        if r['kvs'] != kvs: fails.append(f'dimensiona {x["P"]} kW: Kvs {r["kvs"]}, hauria de ser {kvs} (normalitzat immediatament inferior a {kv:.2f})')
        else: n_ok[0] += 1
        if kv >= KVS[0] and r['autR'] < x['aut'] - 1e-9: fails.append(f'dimensiona {x["P"]} kW: l’autoritat real {r["autR"]:.2f} baixa de la triada {x["aut"]}')
        dpv = (Q / kvs) ** 2 * 100
        near(f'dimensiona {x["P"]} kW alçada bomba', r['H'], dpc + dpv, 0.002)


with sync_playwright() as p:
    b = p.chromium.launch(**launch_args())
    pg = b.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(BASE + '#avui'); pg.wait_for_timeout(500)
    for fn in (sims, formules, generadors, dimensiona):
        try: fn(pg)
        except Exception as e: fails.append(f'{fn.__name__}: excepció {e}')
    b.close()
print('comprovacions correctes', n_ok[0])
finish(errs, fails)

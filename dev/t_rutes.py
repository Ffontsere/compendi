"""Recorre totes les pantalles de l'app al mòbil (390 px) i al PC (1280 px), en català i en castellà.

Per a cada ruta comprova: cap error de JavaScript ni de consola, la pantalla no queda buida ni mostra
«Error:», cap text amb NaN/undefined (també dins dels gràfics SVG), al mòbil no hi ha desplaçament
horitzontal, i tots els enllaços interns (#l/…, #a/…, #g/…, #videos/…, #diag/…, #eines/…) porten a
una cosa que existeix. També comprova que en canviar de ruta es tanquen les finestres (.ov).
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import BASE, launch_args, finish, real_error
from playwright.sync_api import sync_playwright

fails, errs = [], []
STATIC = ['avui', 'carrera', 'repas', 'lliure', 'general', 'escolta', 'progres', 'fitxa', 'diag', 'dimensiona', 'glossari',
          'cerca/bomba', 'cerca/kv', 'pregunta', 'consulta', 'formules', 'videos', 'ajustos', 'eines']

CHECK = """() => {
  var v = document.querySelector('#v'), t = v ? v.innerText : '', h = v ? v.innerHTML : '';
  var links = [].map.call(document.querySelectorAll('a[href^="#"]'), function (a) { return a.getAttribute('href'); });
  return { len: t.trim().length, err: /^\\s*Error:/m.test(t), nan: /\\bNaN\\b|\\bundefined\\b|Infinity/.test(t) || /NaN|undefined/.test([].map.call(v.querySelectorAll('svg'), function (s) { return s.outerHTML; }).join('')),
           over: document.documentElement.scrollWidth > innerWidth + 1, ov: document.querySelectorAll('.ov').length, links: links };
}"""


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(**launch_args())
        pages = {}
        for name, w, h, mob in (('mòbil', 390, 844, True), ('PC', 1280, 860, False)):
            c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob)
            pg = c.new_page()
            cur = {'r': ''}
            pg.on('pageerror', lambda e, n=name, cur=cur: errs.append(f'[{n} #{cur["r"]}] {e}'))
            pg.on('console', lambda m, n=name, cur=cur: m.type == 'error' and real_error(m.text) and errs.append(f'[{n} #{cur["r"]}] {m.text}'))
            pg.goto(BASE + '#avui'); pg.wait_for_timeout(600)
            pages[name] = (pg, cur)
        pg = pages['PC'][0]
        D = pg.evaluate("""() => { var d = MT.data(); return { les: d.order.filter(function (i) { return d.lessons[i]; }), sim: d.order.filter(function (i) { return d.lessons[i] && d.lessons[i].sim; }),
            assig: d.assig.map(function (a) { return a.id; }), gl: d.glossari.length, vids: Object.keys(d.videos), diag: DIAG.list.map(function (t) { return t.id; }), sims: SIM.list() }; }""")
        routes = STATIC + ['a/' + a for a in D['assig']] + ['ex/' + a for a in D['assig']] + ['l/' + l for l in D['les']] + \
            ['l/' + l + '/sim' for l in D['sim']] + ['eines/' + s for s in D['sims']] + ['diag/' + t for t in D['diag']] + ['videos/' + v for v in D['vids']]
        gloss = ['g/%d' % i for i in range(D['gl'])]
        valid = {'l': set(D['les']), 'a': set(D['assig']), 'ex': set(D['assig']), 'g': {str(i) for i in range(D['gl'])}, 'videos': set(D['vids']) | {''},
                 'diag': set(D['diag']) | {''}, 'eines': set(D['sims']) | {''}}
        seen_links, n = set(), 0
        t0 = time.time()
        for name, (pg, cur) in pages.items():
            for lang in ('ca', 'es'):
                pg.evaluate(f"MT.state().lang='{lang}'")
                for r in routes + (gloss if (name == 'PC') == (lang == 'ca') else gloss[::7]):
                    cur['r'] = r
                    pg.evaluate("r => { location.hash = '#' + r; }", r); pg.wait_for_timeout(15)
                    res = pg.evaluate(CHECK); n += 1
                    tag = f'[{name} {lang} #{r}]'
                    if res['len'] < 20: fails.append(f'{tag} pantalla buida')
                    if res['err']: fails.append(f'{tag} mostra «Error:»')
                    if res['nan']: fails.append(f'{tag} mostra NaN/undefined')
                    if res['over'] and name == 'mòbil': fails.append(f'{tag} desplaçament horitzontal al mòbil')
                    if res['ov']: fails.append(f'{tag} queda una finestra .ov oberta')
                    seen_links.update(res['links'])
                    pg.evaluate("location.hash = '#avui'") if r.split('/')[0] in ('repas', 'lliure', 'general', 'l') else None
        # enllaços interns
        for h in sorted(seen_links):
            parts = h[1:].split('/')
            if parts[0] in valid and len(parts) > 1 and parts[1].split('?')[0] not in valid[parts[0]]:
                fails.append(f'enllaç trencat {h}')
        # en canviar de ruta s'ha de tancar el xat
        pg = pages['mòbil'][0]
        pg.evaluate("MT.state().lang='ca'"); pg.evaluate("location.hash='#l/h1'"); pg.wait_for_timeout(300)
        if pg.query_selector('[data-ask=open]'):
            pg.click('[data-ask=open]'); pg.wait_for_timeout(200)
            if not pg.query_selector('.ov'): fails.append('el botó de preguntar no obre la finestra')
            pg.evaluate("location.hash='#glossari'"); pg.wait_for_timeout(200)
            if pg.query_selector('.ov'): fails.append('la finestra .ov queda oberta en canviar de ruta')
        print(f'rutes visitades {n} en {time.time() - t0:.0f} s; enllaços interns {len(seen_links)}')
        b.close()


main()
finish(errs, fails)

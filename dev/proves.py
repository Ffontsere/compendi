"""Totes les proves del Compendi, en ordre. S'executa abans de cada publicació (ganxo pre-push i GitHub Actions).

  python3 dev/proves.py           totes les proves
  python3 dev/proves.py --rapid   sense les proves llargues del navegador (només càlculs i rutes)

Surt amb codi 1 si alguna falla i en mostra el detall.
"""
import os, sys, subprocess, re, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT

RAPID = '--rapid' in sys.argv
os.chdir(ROOT)
results = []


def step(name, cmd, ok=None, timeout=900):
    t0 = time.time()
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, shell=isinstance(cmd, str))
        out = (r.stdout or '') + (r.stderr or '')
        good = r.returncode == 0 and (ok(out) if ok else True)
    except subprocess.TimeoutExpired:
        out, good = f'temps esgotat ({timeout} s)', False
    dt = time.time() - t0
    results.append((name, good))
    print(f'{"ok   " if good else "FALLA"} {name} ({dt:.0f} s)', flush=True)
    if not good:
        print('      ' + '\n      '.join(out.strip().splitlines()[-30:]), flush=True)
    return good


def coherencia():
    """sw.js, index.html i dev/single.py han de tenir els mateixos fitxers JS; tot el que hi ha a SHELL ha d'existir."""
    sw = open('sw.js', encoding='utf-8').read()
    shell = json.loads('[' + re.search(r'var SHELL = \[(.*?)\];', sw, re.S).group(1).replace("'", '"') + ']')
    bad = [f'SHELL de sw.js: no existeix {f}' for f in shell if f != './' and not os.path.exists(f)]
    idx = re.findall(r'<script src="(js/[^"]+)"', open('index.html', encoding='utf-8').read())
    single = re.search(r"for n in \[([^\]]+)\]", open('dev/single.py', encoding='utf-8').read()).group(1)
    single = ['js/%s.js' % x for x in re.findall(r"'([^']+)'", single)] + ['js/app.js']
    for f in idx:
        if f not in shell: bad.append(f'{f} és a index.html però no al SHELL de sw.js')
        if f not in single: bad.append(f'{f} és a index.html però no a dev/single.py')
    for f in os.listdir('js'):
        if 'js/' + f not in idx: bad.append(f'js/{f} no és a index.html')
    # si han canviat fitxers servits respecte de origin/main, la versió del service worker ha de pujar
    try:
        base = subprocess.run(['git', 'merge-base', 'HEAD', 'origin/main'], capture_output=True, text=True).stdout.strip()
        if base:
            changed = subprocess.run(['git', 'diff', '--name-only', base], capture_output=True, text=True).stdout.split()
            served = [f for f in changed if f in shell or f.startswith(('js/', 'css/', 'data/', 'icons/')) or f == 'index.html']
            v_old = re.search(r"var V = '([^']+)'", subprocess.run(['git', 'show', base + ':sw.js'], capture_output=True, text=True).stdout)
            v_new = re.search(r"var V = '([^']+)'", sw).group(1)
            if served and v_old and v_old.group(1) == v_new:
                bad.append(f'han canviat fitxers servits ({", ".join(served[:4])}…) però sw.js continua a {v_new}: puja la versió V')
    except FileNotFoundError:
        pass
    print('\n'.join(bad)); return not bad


py = sys.executable
step('build.py (contingut, sense avisos)', [py, 'build.py'], ok=lambda o: 'OK:' in o and 'AVISOS' not in o)
step('sintaxi JS (node --check)', 'for f in js/*.js sw.js; do node --check "$f" || exit 1; done')
results.append(('coherència sw.js / index.html / single.py', coherencia()))
print(f'{"ok   " if results[-1][1] else "FALLA"} {results[-1][0]}')
step('HTML únic (dev/single.py)', [py, 'dev/single.py'])
step('càlculs: calculadores, fórmules, generadors, dimensiona', [py, 'dev/t_calculs.py'])
step('totes les pantalles al mòbil i al PC, ca i es', [py, 'dev/t_rutes.py'])
if not RAPID:
    step('gràfics (fig_lint: textos fora del marc o solapats)', [py, 'dev/fig_lint.py'], ok=lambda o: '0 problemes' in o)
    for t, desc in (('app_test', 'flux bàsic: lliçons, preguntes, sessió, consulta'), ('t_extra', 'flux bàsic (extra)'),
                    ('t_fase3', 'repàs general, notes, punts febles, fitxa'), ('t_fase4', 'diagnòstic guiat i dimensiona'),
                    ('t_videos', 'videoteca'), ('t_eines', 'pestanya Eines i preferides'), ('t_veu', 'mode veu'), ('t_audio', 'àudios pregenerats: generador i reproductor'), ('t_cases', 'consultes sincronitzades'),
                    ('t_sync', 'sincronia entre dos aparells (lkn-proxy simulat)'), ('t_csp', 'web real amb el CSP: cap recurs bloquejat'),
                    ('t_correu', 'consulta: correu arrossegat (.msg, .eml), fonaments i històric'),
                    ('t_casos', 'casos d’obra i exàmens'), ('t_disseny', 'composició: barra lateral, marge, cartela i progrés')):
        step(f'{t}: {desc}', [py, f'dev/{t}.py'])

bad = [n for n, g in results if not g]
print()
print('TOTES LES PROVES CORRECTES' if not bad else f'{len(bad)} PROVES HAN FALLAT: ' + '; '.join(bad))
sys.exit(1 if bad else 0)

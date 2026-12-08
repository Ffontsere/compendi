#!/usr/bin/env python3
"""Construeix data/*.json a partir de src/. Valida referències i formats."""
import json, os, sys, re
B = os.path.dirname(os.path.abspath(__file__))
S = lambda *p: os.path.join(B, 'src', *p)
J = lambda p: json.load(open(p, encoding='utf-8'))

car = J(S('carrera.json'))
old = J(S('old_content.json'))
extra = J(S('old_extra.json'))
news = [J(S(f)) for f in sorted(os.listdir(S())) if re.match(r'n\d+\.json$', f)]

lessons = {}
# lliçons antigues
for f in old['fitxes']:
    x = extra.get(f['id'], {})
    L = {'id': f['id'], 'lvl': f['lvl'], 'fx': f.get('fx', ''), 'fig': x.get('fig', ''), 'sim': x.get('sim', ''),
         'vid': x.get('vid', ''), 'pre': x.get('pre', []), 'real': not f.get('ex'), 'q': []}
    for lg in ('ca', 'es'):
        o = f[lg]
        L[lg] = {'t': o['t'], 's': o['s'], 'idea': x.get(lg, {}).get('idea', ''), 'c': o['c'], 'ex': o['cas'],
                 'err': o['err'], 'rec': x.get(lg, {}).get('rec', []), 'font': o['font']}
    lessons[f['id']] = L
for q in old['preguntes']:
    lessons[q['f']]['q'].append({'a': q['a'], 'ca': q['ca'], 'es': q['es']})
# lliçons noves
for n in news:
    for l in n['lessons']:
        assert l['id'] not in lessons, 'duplicat ' + l['id']
        L = {k: l.get(k, '') for k in ('id', 'lvl', 'fx', 'fig', 'sim', 'vid')}
        L['pre'] = l.get('pre', []); L['real'] = not l.get('ex'); L['q'] = l.get('q', [])
        L['ca'] = l['ca']; L['es'] = l['es']
        lessons[l['id']] = L

# casos d'obra: src/casos.json {lliçó: [pregunta]} (generat per dev/casos_src.py); van DARRERE les preguntes
# de la lliçó perquè les claus de repàs (lliçó.índex) de les existents no canviïn
casos = J(S('casos.json'))
for k, qs in casos.items():
    assert k in lessons, f'cas d’obra de lliçó inexistent {k}'
    for q in qs:
        q['cas'] = 1; lessons[k]['q'].append(q)

# assignar assignatura i ordre
order = []
for a in car['assig']:
    for lid in a['l']:
        assert lid in lessons, f'{a["id"]}: falta lliçó {lid}'
        assert 'a' not in lessons[lid], f'lliçó repetida {lid}'
        lessons[lid]['a'] = a['id']; order.append(lid)
orph = [k for k in lessons if 'a' not in lessons[k]]
assert not orph, f'lliçons sense assignatura: {orph}'

# validacions
errs = []
# fórmules clau: src/llegendes.json {lliçó: {es: fórmula en castellà, p: [explicació planera ca, es], v: [[símbol, ca, es, unitat, (símbol es), (unitat es)]]}}
lleg = J(S('llegendes.json'))
for k, x in lleg.items():
    if k not in lessons: errs.append(f'llegenda de lliçó inexistent {k}'); continue
    for r in x.get('v', []):
        if not 4 <= len(r) <= 6 or not all(r[:3]): errs.append(f'{k}: llegenda mal formada {r}')
    if not x.get('es'): errs.append(f'{k}: falta la fórmula en castellà')
    if len(x.get('p', [])) != 2 or not all(x['p']): errs.append(f'{k}: falta l’explicació planera (ca i es)')
    lessons[k]['fxv'] = x.get('v', []); lessons[k]['fxes'] = x.get('es', ''); lessons[k]['fxp'] = x.get('p', [])
for k, L in lessons.items():
    if L['fx'] and not L.get('fxv'): errs.append(f'{k}: fórmula clau sense llegenda ni explicació (src/llegendes.json)')
for k, L in lessons.items():
    for p in L['pre']:
        if p not in lessons: errs.append(f'{k}: prerequisit inexistent {p}')
    for lg in ('ca', 'es'):
        x = L[lg]
        for fld in ('t', 's', 'idea', 'c', 'ex', 'err', 'rec', 'font'):
            if not x.get(fld): errs.append(f'{k}/{lg}: falta {fld}')
    for i, q in enumerate(L['q']):
        if not (0 <= q['a'] < len(q['ca']['o']) == len(q['es']['o'])): errs.append(f'{k} q{i}: opcions')
    if not L['q']: errs.append(f'{k}: sense preguntes')

# glossari
fix = {"ACS": "p3", "AFS": "ci1", "Comptador d'energia": "e1", "Intercanviador de plaques": "p6", "LoRaWAN": "c10",
       "wM-Bus": "c10", "Primari / secundari": "ci2", "qp / qs / qi": "e2", "Recirculació d'ACS": "p5",
       "Subestació (HIU)": "p2", "Xarxa de calor (district heating)": "p1"}
gl, seen = [], set()
allg = old['glossari'] + [g for n in news for g in n.get('glossari', [])]
for g in allg:
    t = g['ca'][0]
    key = t.lower()
    if key in seen: continue
    seen.add(key)
    f = g.get('f') or fix.get(t, '')
    if f and f not in lessons: errs.append(f'glossari {t}: lliçó {f}'); f = ''
    gl.append({'f': f, 'a': lessons[f]['a'] if f else '', 'ca': g['ca'], 'es': g['es']})

# vídeos: cada vídeo d'una lliçó ha de tenir metadades a src/videos.json
vids = J(S('videos.json'))['v']
for k, L in lessons.items():
    if L['vid'] and L['vid'] not in vids: errs.append(f'{k}: vídeo {L["vid"]} sense metadades a src/videos.json')
used = {L['vid'] for L in lessons.values() if L['vid']}
vids = {k: v for k, v in vids.items() if k in used}

# esquemes amb fórmula: src/figlleg.json {figura: {p: [explicació planera ca, es], v: llegenda}}
figl = J(S('figlleg.json'))
usedfigs = {L['fig'] for L in lessons.values() if L['fig']}
for k, x in figl.items():
    if k not in usedfigs: errs.append(f'figlleg: figura {k} no la fa servir cap lliçó')
    if len(x.get('p', [])) != 2 or not all(x['p']): errs.append(f'figlleg {k}: falta l’explicació planera')
    for r in x.get('v', []):
        if not 4 <= len(r) <= 6 or not all(r[:3]): errs.append(f'figlleg {k}: llegenda mal formada {r}')
if errs:
    print('\n'.join(errs)); sys.exit(1)

# avisos de qualitat de les preguntes (no aturen el build)
warn = []
for k, L in lessons.items():
    if len(L['q']) < 2: warn.append(f'{k}: només {len(L["q"])} pregunta')
    for i, q in enumerate(L['q']):
        ln = [len(o) for o in q['ca']['o']]; c = ln[q['a']]; m = max(x for j, x in enumerate(ln) if j != q['a'])
        if c > 1.5 * m and c - m > 12: warn.append(f'{k} q{i}: la correcta és molt més llarga que les altres ({c} vs {m})')
if warn: print('AVISOS (' + str(len(warn)) + '):\n  ' + '\n  '.join(warn))

os.makedirs(os.path.join(B, 'data'), exist_ok=True)
out = {'v': 3, 'cursos': car['cursos'], 'assig': car['assig'], 'order': order,
       'lessons': lessons, 'glossari': gl, 'videos': vids, 'figleg': figl}
json.dump(out, open(os.path.join(B, 'data', 'manual.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
nq = sum(len(L['q']) for L in lessons.values())
figs = sorted({L['fig'] for L in lessons.values() if L['fig']})
sims = sorted({L['sim'] for L in lessons.values() if L['sim']})
print(f'OK: {len(car["cursos"])} cursos, {len(car["assig"])} assignatures, {len(lessons)} lliçons, {nq} preguntes, {len(gl)} termes, {len(vids)} vídeos')
print('figs', len(figs), ' '.join(figs))
print('sims', len(sims), ' '.join(sims))

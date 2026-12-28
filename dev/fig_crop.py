"""Calcula el retall vertical de cada figura (treu el blanc de dalt i de baix)
i l'escriu a js/figs-core.js entre /*CROP*/ i /*FIN*/. Ús: python3 dev/fig_crop.py"""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, launch_args
from playwright.sync_api import sync_playwright
JS = '''(lang)=>{FIG.crop={};const o={};Object.keys(FIG.F).forEach(k=>{const r=FIG.render(k,lang);if(!r.svg)return;
const d=document.createElement('div');d.innerHTML=r.svg;document.body.appendChild(d);const s=d.querySelector('svg');
const vb=s.viewBox.baseVal;const bb=s.querySelector('g').getBBox();o[k]=[vb.height,bb.y,bb.y+bb.height];d.remove()});return o}'''
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(**launch_args()); pg = b.new_page()
    pg.goto('file://' + ROOT + '/dev/figs.html'); pg.wait_for_timeout(800)
    for lang in ('ca', 'es'):
        for k, (h, y0, y1) in pg.evaluate(JS, lang).items():
            a = res.setdefault(k, [h, y0, y1]); a[1] = min(a[1], y0); a[2] = max(a[2], y1)
    b.close()
crop = {}
for k, (h, y0, y1) in res.items():
    top = max(0, int(y0) - 8); bot = min(h, int(y1) + 10)
    if (h - (bot - top)) >= 14: crop[k] = [top, bot - top]
txt = '/*CROP*/FIG.crop = ' + json.dumps(crop, separators=(',', ':')) + ';/*FIN*/'
f = os.path.join(ROOT, 'js', 'figs-core.js'); s = open(f).read()
s = re.sub(r'/\*CROP\*/.*?/\*FIN\*/', lambda m: txt, s, flags=re.S); open(f, 'w').write(s)
print(len(crop), 'figures retallades')

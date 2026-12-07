"""Genera les icones PNG de l'app a partir dels SVG d'icons/ (logo ex-libris).
Els SVG surten de dev/logo/gen4.py (proposta «exlibris»; cal Source Serif 4 i fontTools).
Ús: python3 dev/icons.py  (fa servir Playwright i $CHROME si hi és)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, launch_args
from playwright.sync_api import sync_playwright

JOBS = [('logo.svg', 192, 'icon-192.png'), ('logo.svg', 512, 'icon-512.png'),
        ('logo-maskable.svg', 512, 'icon-maskable-512.png'), ('logo.svg', 180, 'apple-touch-icon.png'),
        ('favicon.svg', 32, 'favicon-32.png'), ('favicon.svg', 16, 'favicon-16.png')]
with sync_playwright() as p:
    b = p.chromium.launch(**launch_args())
    for src, size, out in JOBS:
        pg = b.new_page(viewport={'width': size, 'height': size})
        svg = open(os.path.join(ROOT, 'icons', src)).read()
        pg.set_content(f'<html><body style="margin:0"><img src="data:image/svg+xml;base64,'
                       + __import__('base64').b64encode(svg.encode()).decode()
                       + f'" width="{size}" height="{size}" style="display:block"></body></html>')
        pg.wait_for_timeout(100)
        pg.screenshot(path=os.path.join(ROOT, 'icons', out), omit_background=True)
        pg.close()
    b.close()
print('ok')

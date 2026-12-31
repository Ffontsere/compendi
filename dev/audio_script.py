"""Treu de l'app el text exacte de cada àudio (lliçons, preguntes i respostes en català) i el desa en un JSON.
És el mateix text que llegeix el mode veu: surt de window.AUDIO_SCRIPT (js/app.js) i passa per VEU.words.
Ús: python3 dev/audio_script.py [sortida.json]   (primer cal `python3 dev/single.py`)"""
import json, sys
from playwright.sync_api import sync_playwright
from devenv import BASE, OUT, launch_args

dest = sys.argv[1] if len(sys.argv) > 1 else OUT + '/audio-script.json'
with sync_playwright() as p:
    b = p.chromium.launch(**launch_args())
    pg = b.new_page()
    pg.goto(BASE); pg.wait_for_timeout(800)
    clips = pg.evaluate('AUDIO_SCRIPT()')
    b.close()
bad = [c['id'] for c in clips if len(c['t'].strip()) < 8]
if bad: raise SystemExit('text buit: ' + ', '.join(bad[:10]))
ids = [c['id'] for c in clips]
assert len(ids) == len(set(ids)), 'ids repetits'
json.dump(clips, open(dest, 'w', encoding='utf-8'), ensure_ascii=False)
chars = sum(len(c['t']) for c in clips)
print(f'{len(clips)} clips, {chars} caràcters, {chars / 15 / 3600:.1f} h estimades -> {dest}')

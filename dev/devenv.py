"""Rutes i navegador comuns per als scripts de dev/.
OUT: carpeta de l'HTML únic (variable COMPENDI_OUT, per defecte /tmp/compendi-out).
CHROME: executable de Chromium (variable CHROME); si no hi és, el de Playwright."""
import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('COMPENDI_OUT', '/tmp/compendi-out')
os.makedirs(OUT, exist_ok=True)
SINGLE = os.path.join(OUT, 'Compendi-Enginyeria-Termica.html')
BASE = 'file://' + SINGLE
SAMPLE = os.path.join(ROOT, 'dev', 'sample_case.json')
def launch_args():
    a = {'args': ['--no-sandbox']}
    if os.environ.get('CHROME'): a['executable_path'] = os.environ['CHROME']
    return a

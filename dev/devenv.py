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
def _chrome():
    if os.environ.get('CHROME'): return os.environ['CHROME']
    import glob   # al núvol de Claude Code el Chromium ja hi és
    c = sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux64/chrome'))
    return c[-1] if c else None
def launch_args():
    a = {'args': ['--no-sandbox']}
    if _chrome(): a['executable_path'] = _chrome()
    return a

# errors de xarxa esperables sense connexió (Google Fonts, vídeos): no compten
def real_error(text):
    return not ('Failed to load resource' in text or 'ERR_TUNNEL' in text or 'ERR_INTERNET' in text or 'ERR_NAME' in text or 'ERR_PROXY' in text)

def finish(errs, fails=()):
    """Acaba una prova: imprimeix els errors i surt amb codi 1 si n'hi ha (perquè dev/proves.py ho detecti)."""
    errs = [e for e in errs if real_error(e)]
    fails = list(fails)
    print('errors', errs[:20])
    if fails:
        print('FALLADES', len(fails))
        for f in fails[:60]: print('  -', f)
    if errs or fails:
        raise SystemExit(1)

def check(out, rules):
    """rules: {clau: valor esperat o funció}. Torna la llista de comprovacions que no es compleixen."""
    bad = []
    for k, exp in rules.items():
        got = out.get(k, '<falta>')
        ok = exp(got) if callable(exp) else got == exp
        if not ok: bad.append(f'{k} = {got!r}')
    return bad

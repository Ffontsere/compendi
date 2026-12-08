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

# Avís conegut del reproductor de YouTube (iframe de youtube-nocookie.com): el reproductor prova l'API
# Compute Pressure i el navegador l'hi denega. No ve de l'app (no fa servir aquesta API) i no es pot evitar
# sense donar-li un permís que no necessita. Només s'ignora aquest missatge exacte i només si ve de YouTube.
YT_NOISE = 'Permissions policy violation: compute-pressure is not allowed in this document.'
YT_HOSTS = ('youtube-nocookie.com', 'youtube.com', 'ytimg.com', 'googlevideo.com')
def youtube_noise(msg):
    """msg: ConsoleMessage de Playwright. Cert només per a l'avís de compute-pressure que surt d'un document de YouTube
    (o sense origen: Chromium no sempre indica el document que l'emet; l'app no fa servir l'API, ho comprova t_videos)."""
    if msg.text.strip() != YT_NOISE: return False
    from urllib.parse import urlparse
    url = (msg.location or {}).get('url') or ''
    host = urlparse(url).hostname or ''
    return url == '' or any(host == h or host.endswith('.' + h) for h in YT_HOSTS)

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

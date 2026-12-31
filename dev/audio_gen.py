"""Genera els àudios del Compendi amb Gemini TTS (una sola veu, català) i actualitza audio/index.json.
Només genera el que falta o ha canviat (hash de text + veu + model + estil), per no gastar crèdits dues vegades.
Límits de seguretat: --max peticions per dia (per defecte 100, comptades a index.json) i --max-usd de despesa estimada.
La clau ve de la variable d'entorn GEMINI_API_KEY (secret de GitHub Actions): mai s'escriu ni s'imprimeix.

Ús:
  python3 dev/audio_gen.py --dry                       # pla i cost estimat, sense cridar res
  python3 dev/audio_gen.py                             # genera fins al límit del dia
  python3 dev/audio_gen.py --sample Kore,Charon,Sulafat  # mostres de veus a audio/mostra/ (no toca l'índex)
"""
import argparse, base64, datetime, hashlib, io, json, os, re, subprocess, sys, time, urllib.request, urllib.error, wave

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'https://generativelanguage.googleapis.com/v1beta/interactions'
# dòlars per milió de tokens (entrada text, sortida àudio), segons aistudio.google.com/docs/pricing; l'1/1/2027 es dupliquen
PRICE = {'gemini-3.8-flash-tts': (0.5, 9.0), 'gemini-3.8-flash-lite-tts': (0.5, 6.0)}
TOK_PER_SEC = 25          # tokens d'àudio per segon (documentació)
SAMPLE_TEXT = ('Cabal, potència i salt tèrmic. L\'aigua transporta calor. La potència que porta un circuit depèn de quanta aigua passa, '
               'que és el cabal, i de quants graus es refreda entre la impulsió i el retorn. La fórmula és P igual a 1,163 per Q per delta T. '
               'Amb 0,43 metres cúbics per hora i un salt de 20 kelvin surten uns 10 quilowatts.')

def price(model, today=None):
    i, o = PRICE[model]
    d = today or datetime.datetime.now(datetime.timezone.utc).date()
    return (i * 2, o * 2) if d >= datetime.date(2027, 1, 1) else (i, o)

def cost(model, chars, secs):
    i, o = price(model)
    return chars / 3.5 / 1e6 * i + secs * TOK_PER_SEC / 1e6 * o

def split(t, mx=1800):
    """Talla per frases perquè cap petició sigui massa llarga."""
    if len(t) <= 2400: return [t]
    out, cur = [], ''
    for s in re.split(r'(?<=[.!?;:])\s+', t):
        if cur and len(cur) + 1 + len(s) > mx: out.append(cur); cur = s
        else: cur = (cur + ' ' + s).strip()
    if cur: out.append(cur)
    return out

def call(key, model, voice, style, text):
    body = {'model': model,
            'input': [{'type': 'user_input', 'content': [{'type': 'text', 'text': text, 'annotations': [{'type': 'speech_metadata', 'style': style}]}]}],
            'response_format': {'type': 'audio'},
            'generation_config': {'speech_config': [{'voice': voice}]}}
    req = urllib.request.Request(URL, json.dumps(body).encode(), {'x-goog-api-key': key, 'Content-Type': 'application/json'})
    for k, wait in enumerate((5, 20, 60, 0)):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            msg = e.read().decode('utf-8', 'replace')[:300]
            if e.code == 429 and re.search(r'quota|exhaust|per day|daily', msg, re.I) and not re.search(r'per minute', msg, re.I):
                raise Quota(msg)
            if e.code in (429, 500, 502, 503, 504) and wait:
                print(f'  HTTP {e.code}, torno a provar en {wait} s'); time.sleep(wait); continue
            raise SystemExit(f'HTTP {e.code}: {msg}')
        except (urllib.error.URLError, TimeoutError) as e:
            if wait: print(f'  xarxa: {e}; torno a provar en {wait} s'); time.sleep(wait); continue
            raise SystemExit(f'xarxa: {e}')

class Quota(Exception): pass

def audio_of(j):
    """Torna (bytes, mime) de la resposta. Admet el format 'interactions' i el de generateContent."""
    def walk(x):
        if isinstance(x, dict):
            d = x.get('data') or (x.get('inlineData') or x.get('inline_data') or {}).get('data')
            if isinstance(d, str) and len(d) > 200: return d, x.get('mime_type') or x.get('mimeType') or (x.get('inlineData') or {}).get('mimeType') or ''
            for v in x.values():
                r = walk(v)
                if r: return r
        elif isinstance(x, list):
            for v in x:
                r = walk(v)
                if r: return r
    r = walk(j)
    if not r: raise SystemExit('resposta sense àudio; camps: ' + ', '.join(list(j)[:10]) + ' ' + json.dumps(j)[:300])
    return base64.b64decode(r[0]), r[1]

def pcm_of(raw):
    """PCM 16 bit mono 24 kHz, tant si arriba amb capçalera WAV com sense."""
    if raw[:4] == b'RIFF':
        with wave.open(io.BytesIO(raw)) as w:
            if w.getframerate() != 24000 or w.getnchannels() != 1 or w.getsampwidth() != 2:
                raise SystemExit(f'format inesperat: {w.getframerate()} Hz, {w.getnchannels()} canals')
            return w.readframes(w.getnframes())
    return raw

def mp3(pcm, path):
    p = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', 'pipe:0',
                        '-codec:a', 'libmp3lame', '-b:a', '32k', path], input=pcm, capture_output=True)
    if p.returncode: raise SystemExit('ffmpeg: ' + p.stderr.decode()[:300])

def speak(key, model, voice, style, text):
    """Text -> PCM (concatenant els trossos amb una pausa curta). Torna (pcm, nPeticions)."""
    parts = split(text); pcm = b''; gap = b'\0' * int(24000 * 2 * 0.35)
    for n, t in enumerate(parts):
        raw, _ = audio_of(call(key, model, voice, style, t))
        pcm += (gap if n else b'') + pcm_of(raw)
    return pcm, len(parts)

def sname(i): return i.replace(':', '_')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--script', default=os.path.join(os.environ.get('COMPENDI_OUT', '/tmp/compendi-out'), 'audio-script.json'))
    ap.add_argument('--out', default=os.path.join(ROOT, 'audio'))
    ap.add_argument('--model', default='gemini-3.8-flash-tts')
    ap.add_argument('--voice', default='Kore')
    ap.add_argument('--style', default='Parla en català, amb veu clara, pausada i amable, com un professor que explica a un alumne.')
    ap.add_argument('--max', type=int, default=100, help='peticions màximes per dia (UTC)')
    ap.add_argument('--max-usd', type=float, default=3.0, help='despesa estimada màxima en total')
    ap.add_argument('--only', default='', help='només ids que comencen així (p. ex. L:)')
    ap.add_argument('--dry', action='store_true')
    ap.add_argument('--sample', default='', help='veus separades per comes: genera una mostra de cada a audio/mostra/')
    a = ap.parse_args()
    # audio/config.json (veu, model, límit de despesa) mana si existeix: és el que decideix Francesc i activa la generació diària
    cp = os.path.join(a.out, 'config.json')
    if os.path.exists(cp):
        cfg = json.load(open(cp, encoding='utf-8'))
        a.voice = cfg.get('voice', a.voice); a.model = cfg.get('model', a.model); a.max_usd = cfg.get('max_usd', a.max_usd); a.style = cfg.get('style', a.style)
    key = os.environ.get('GEMINI_API_KEY', '')
    if a.model not in PRICE: raise SystemExit('model desconegut: ' + a.model)

    if a.sample:
        if not key: raise SystemExit('falta GEMINI_API_KEY')
        d = os.path.join(a.out, 'mostra'); os.makedirs(d, exist_ok=True)
        for v in [x.strip() for x in a.sample.split(',') if x.strip()]:
            pcm, _ = speak(key, a.model, v, a.style, SAMPLE_TEXT)
            mp3(pcm, os.path.join(d, f'{v}.mp3')); print(f'mostra {v}: {len(pcm) / 48000:.1f} s')
        return

    clips = json.load(open(a.script, encoding='utf-8'))
    BASE = os.path.dirname(os.path.abspath(a.out)); AD = os.path.basename(os.path.abspath(a.out))   # els fitxers es desen com «<carpeta>/<nom>»
    ip = os.path.join(a.out, 'index.json'); os.makedirs(a.out, exist_ok=True)
    idx = json.load(open(ip, encoding='utf-8')) if os.path.exists(ip) else {}
    idx.setdefault('clips', {}); idx.setdefault('spent_usd', 0); idx.setdefault('quota', {'d': '', 'n': 0})
    idx.update({'v': 1, 'model': a.model, 'voice': a.voice, 'style': a.style})
    today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    if idx['quota']['d'] != today: idx['quota'] = {'d': today, 'n': 0}
    ids = {c['id'] for c in clips}
    for k in [k for k in idx['clips'] if k not in ids]:                      # clips d'ids que ja no existeixen
        try: os.remove(os.path.join(BASE, idx['clips'][k]['f']))
        except OSError: pass
        del idx['clips'][k]

    def h(c): return hashlib.sha1('\n'.join([a.model, a.voice, a.style, c['t']]).encode()).hexdigest()[:10]
    todo = [c for c in clips if c['id'].startswith(a.only) and idx['clips'].get(c['id'], {}).get('h') != h(c)]
    chars = sum(len(c['t']) for c in todo)
    est = cost(a.model, chars, chars / 15)
    print(f'{len(clips)} clips; fets {len(idx["clips"])}; per fer {len(todo)} ({chars} caràcters, ≈{chars / 15 / 3600:.1f} h, ≈{est:.2f} $ a preus d\'avui); '
          f'peticions d\'avui {idx["quota"]["n"]}/{a.max}; despesa estimada acumulada {idx["spent_usd"]:.2f}/{a.max_usd:.2f} $')
    if a.dry or not todo: return
    if not key: raise SystemExit('falta GEMINI_API_KEY (secret del repositori)')

    def save():
        json.dump(idx, open(ip + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True); os.replace(ip + '.tmp', ip)
    made = 0
    try:
        for c in todo:
            need = len(split(c['t']))
            if idx['quota']['n'] + need > a.max: print('límit diari de peticions'); break
            if idx['spent_usd'] + cost(a.model, len(c['t']), len(c['t']) / 15) > a.max_usd: print('límit de despesa estimada'); break
            pcm, n = speak(key, a.model, a.voice, a.style, c['t'])
            idx['quota']['n'] += n
            secs = len(pcm) / 48000; cps = len(c['t']) / secs if secs else 0
            if not 5 <= cps <= 35: print(f'  AVÍS {c["id"]}: {cps:.0f} caràcters/s (àudio dubtós)')
            old = idx['clips'].get(c['id'])
            f = f'{AD}/{sname(c["id"])}-{h(c)[:8]}.mp3'
            mp3(pcm, os.path.join(BASE, f))
            if old and old['f'] != f:
                try: os.remove(os.path.join(BASE, old['f']))
                except OSError: pass
            idx['clips'][c['id']] = {'f': f, 'h': h(c), 'd': round(secs, 1), 'b': os.path.getsize(os.path.join(BASE, f))}
            idx['spent_usd'] = round(idx['spent_usd'] + cost(a.model, len(c['t']), secs), 4)
            made += 1; save()
            if made % 10 == 0: print(f'  {made} fets ({idx["quota"]["n"]} peticions)')
    except Quota as e:
        print('quota de Gemini esgotada per avui:', str(e)[:200])
    save()
    print(f'fets {made}; total {len(idx["clips"])}/{len(clips)}; peticions d\'avui {idx["quota"]["n"]}; despesa estimada {idx["spent_usd"]:.2f} $')

if __name__ == '__main__':
    main()

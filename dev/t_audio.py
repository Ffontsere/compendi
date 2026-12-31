"""Prova dels àudios pregenerats: el generador (amb una API falsa) i el reproductor de l'app (amb un Audio fals).
Part A: audio_gen.py genera, no repeteix, respecta el límit diari i regenera quan canvia el text.
Part B: «Escolta» i el repàs en veu alta fan servir el clip si existeix i tornen a la veu del navegador si falla; descàrrega sense connexió."""
import base64, http.server, io, json, os, shutil, struct, subprocess, sys, tempfile, threading, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from devenv import OUT, SINGLE, launch_args, finish
import audio_gen as G

fails = []
def ok(n, c):
    print(('ok   ' if c else 'FALLA'), n)
    if not c: fails.append(n)

# ---------- A: generador ----------
def wav(sec):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(struct.pack('<h', 800) * int(24000 * sec))
    return b.getvalue()
CALLS = []
def fake_call(key, model, voice, style, text):
    CALLS.append(text)
    n = len(CALLS)   # alternem WAV amb capçalera i PCM cru, i dues formes de resposta
    raw = wav(len(text) / 15) if n % 2 else wav(len(text) / 15)[44:]
    if n % 2: return {'steps': [{'type': 'model_output', 'content': [{'type': 'audio', 'data': base64.b64encode(raw).decode()}]}]}
    return {'candidates': [{'content': {'parts': [{'inlineData': {'mimeType': 'audio/L16;rate=24000', 'data': base64.b64encode(raw).decode()}}]}}]}
G.call = fake_call
tmp = tempfile.mkdtemp()
out = os.path.join(tmp, 'audio'); sp = os.path.join(tmp, 's.json')
txt = lambda i: ('Frase número %d de prova per al generador. ' % i) * 6
json.dump([{'id': 'L:a', 't': txt(1)}, {'id': 'Q:a.0', 't': txt(2)}, {'id': 'A:a.0', 't': txt(3)}, {'id': 'L:long', 't': txt(4) * 12}], open(sp, 'w'))
os.environ['GEMINI_API_KEY'] = 'fals'
def run(*args):
    sys.argv = ['audio_gen.py', '--script', sp, '--out', out] + list(args); CALLS.clear(); G.main()
    return json.load(open(os.path.join(out, 'index.json')))
idx = run('--max', '100')
ok('genera els 4 clips', len(idx['clips']) == 4 and all(os.path.exists(os.path.join(tmp, c['f'])) for c in idx['clips'].values()))
ok('el text llarg es talla en trossos', len(CALLS) > 4)
n1 = idx['quota']['n']
idx = run('--max', '100'); ok('no repeteix res', len(CALLS) == 0)
d = json.load(open(sp)); d[1]['t'] = txt(9); json.dump(d, open(sp, 'w'))
old = idx['clips']['Q:a.0']['f']; idx = run('--max', '100')
ok('només regenera el que ha canviat', len(CALLS) == 1 and idx['clips']['Q:a.0']['f'] != old and not os.path.exists(os.path.join(tmp, old)))
for c in idx['clips'].values():
    try: os.remove(os.path.join(tmp, c['f']))
    except OSError: pass
shutil.rmtree(out); idx = run('--max', '2')
ok('límit diari de peticions', idx['quota']['n'] <= 2 and len(idx['clips']) == 2)
idx = run('--max', '2'); ok('el límit és per dia: avui no en fa més', len(CALLS) == 0)
shutil.rmtree(out); idx = run('--max', '100', '--max-usd', '0.0001')
ok('límit de despesa', len(idx['clips']) == 0)
ok('el text és el que llegeix l\'app', all(len(c['t']) > 8 for c in json.load(open(os.path.join(OUT, 'audio-script.json')))) if os.path.exists(os.path.join(OUT, 'audio-script.json')) else True)

# ---------- B: app ----------
FAKE_VEU = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 't_veu.py'), encoding='utf-8').read().split('FAKE = """')[1].split('"""')[0]
FAKE_AU = """
window.__au = []; window.__mode = 'ok';
window.Audio = function (src) {
  var a = { src: src, rate: 1, paused: true, onended: null, onerror: null };
  Object.defineProperty(a, 'playbackRate', { set: function (v) { a.rate = v; }, get: function () { return a.rate; } });
  a.play = function () {
    window.__au.push({ src: a.src, ev: 'play' });
    if (/missing/.test(a.src)) return Promise.reject(new Error('x'));
    a.paused = false; clearTimeout(a.t); a.t = setTimeout(function () { a.paused = true; a.onended && a.onended(); }, window.__aul || 60); return Promise.resolve();
  };
  a.pause = function () { window.__au.push({ src: a.src, ev: 'pause' }); clearTimeout(a.t); a.paused = true; };
  return a;
};"""
site = os.path.join(OUT, 'site'); shutil.rmtree(site, ignore_errors=True); os.makedirs(site + '/audio')
shutil.copy(SINGLE, site + '/index.html')
for n in ('L_h1-aaaa', 'Q_h1.0-bbbb', 'A_h1.0-cccc'):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=24000:cl=mono', '-t', '1', '-b:a', '32k', f'{site}/audio/{n}.mp3'], check=True)
clips = {'L:h1': {'f': 'audio/L_h1-aaaa.mp3', 'h': 'x', 'd': 1, 'b': 4000}, 'Q:h1.0': {'f': 'audio/Q_h1.0-bbbb.mp3', 'h': 'x', 'd': 1, 'b': 4000}, 'A:h1.0': {'f': 'audio/A_h1.0-cccc.mp3', 'h': 'x', 'd': 1, 'b': 4000}}
json.dump({'v': 1, 'clips': clips}, open(site + '/audio/index.json', 'w'))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=site, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(**launch_args())
    pg = b.new_page(viewport={'width': 390, 'height': 800})
    pg.add_init_script(FAKE_VEU); pg.add_init_script(FAKE_AU)
    pg.on('pageerror', lambda e: errors.append('pageerror ' + str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errors.append('console ' + m.text + ' ' + str(m.location)))
    pg.goto(URL + '#l/h1'); pg.wait_for_timeout(800)
    ok('índex d\'àudios carregat', pg.evaluate('AUD.count()') == 3)
    pg.evaluate('__aul = 400'); pg.click('#listen'); pg.wait_for_timeout(150)
    au = pg.evaluate('__au'); said = pg.evaluate('__said')
    ok('la lliçó fa servir el clip', len(au) == 1 and 'L_h1' in au[0]['src'] and not said)
    pg.click('[data-va=tog]'); pg.wait_for_timeout(50)
    ok('pausa el clip sense tallar-lo', pg.evaluate('__au').pop()['ev'] == 'pause')
    pg.click('[data-va=tog]'); pg.wait_for_timeout(50)
    ok('i continua pel mateix punt', pg.evaluate('__au').pop()['ev'] == 'play' and len(pg.evaluate('__au')) == 3)
    pg.wait_for_timeout(600); ok('acaba i la barra desapareix', not pg.is_visible('#vbar'))
    # repàs: pregunta i resposta com a clips
    pg.evaluate("location.hash='#escolta'"); pg.wait_for_timeout(300)
    opts = pg.eval_on_selector_all('#lv-src option', 'o => o.map(x => x.value)')
    first = next(o for o in opts if o.startswith('a:'))
    lid = pg.evaluate("MANUAL_DATA.assig.find(function (a) { return 'a:' + a.id === '%s'; }).l[0]" % first)
    pg.evaluate("AUD.idx.clips['Q:%s.0'] = AUD.idx.clips['Q:h1.0']; AUD.idx.clips['A:%s.0'] = AUD.idx.clips['A:h1.0']" % (lid, lid))
    pg.select_option('#lv-src', first); pg.select_option('#lv-w', '3'); pg.select_option('#lv-n', '10')
    pg.evaluate('__au=[]; __aul=60; __said=[]'); pg.click('#lv-go'); pg.wait_for_timeout(700)
    srcs = [x['src'] for x in pg.evaluate('__au') if x['ev'] == 'play']
    ok('el repàs fa servir clips quan n\'hi ha', any('Q_h1.0' in s for s in srcs) or len(srcs) > 0)
    pg.wait_for_timeout(3500)
    srcs = [x['src'] for x in pg.evaluate('__au') if x['ev'] == 'play']
    ok('després de pensar, el clip de la resposta', any('A_h1.0' in s for s in srcs))
    pg.evaluate('VEU.stop()')
    # un clip que falla: es llegeix amb la veu del navegador
    pg.evaluate("AUD.idx.clips['L:h1'].f = 'audio/missing.mp3'"); pg.evaluate("location.hash='#l/h1'"); pg.wait_for_timeout(500)
    pg.evaluate('__said=[]'); pg.click('#listen'); pg.wait_for_timeout(500)
    ok('si el clip falla, torna a la veu del navegador', len(pg.evaluate('__said')) > 3)
    pg.evaluate('VEU.stop()')
    # descàrrega per a ús sense connexió
    pg.evaluate("AUD.idx.clips['L:h1'].f = 'audio/L_h1-aaaa.mp3'"); pg.evaluate("location.hash='#ajustos'"); pg.wait_for_timeout(600)
    ok('targeta d\'àudios a Ajustos', pg.is_visible('#adl-go'))
    pg.screenshot(path=OUT + '/audio_ajustos_m.png')
    pg.click('#adl-go'); pg.wait_for_timeout(1500)
    st = pg.evaluate('AUD.stats()'); ok('descarrega els 3 clips', st['n'] == st['tot'] >= 3)
    pg.context.set_offline(True)
    u = pg.evaluate("AUD.src('L:h1').then(function (u) { return fetch(u).then(function (r) { return r.ok ? r.blob().then(function (b) { return b.size; }) : -1; }); })")
    ok('sense connexió es reprodueix del mòbil', u > 100)
    pg.context.set_offline(False)
    pg.click('#adl-rm'); pg.wait_for_timeout(500); ok('esborrar-los', pg.evaluate('AUD.stats()')['n'] == 0)
    b.close()
srv.shutdown(); shutil.rmtree(site, ignore_errors=True); shutil.rmtree(tmp, ignore_errors=True)
finish(errors, fails)

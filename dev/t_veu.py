"""Prova del mode veu: lliçó «Escolta», repàs en veu alta i ajustos de veu.
La síntesi del navegador se substitueix per una de falsa que registra el que diria
i acaba cada frase a l'instant, perquè la prova sigui ràpida i no depengui de les veus instal·lades."""
import json
from playwright.sync_api import sync_playwright
from devenv import BASE, OUT, launch_args, finish, check

FAKE = """
(function(){
  window.__said = [];
  var voices = [
    {name:'Google català', lang:'ca-ES', voiceURI:'g-ca', localService:true, default:false},
    {name:'Microsoft Herena', lang:'ca-ES', voiceURI:'ms-ca', localService:true, default:false},
    {name:'Google español', lang:'es-ES', voiceURI:'g-es', localService:true, default:true},
    {name:'Google US English', lang:'en-US', voiceURI:'g-en', localService:true, default:false}];
  var q = [], speaking = null, paused = false;
  function U(t){ this.text = t; this.lang=''; this.voice=null; this.rate=1; }
  window.SpeechSynthesisUtterance = U;
  var S = { getVoices: function(){ return voices; }, addEventListener: function(){},
    speak: function(u){ q.push(u); tick(); },
    cancel: function(){ var s = speaking; q = []; speaking = null; if (s && s.onerror) s.onerror({error:'interrupted'}); },
    pause: function(){}, resume: function(){} };
  function tick(){ if (speaking || !q.length) return; speaking = q.shift();
    window.__said.push({t: speaking.text, v: speaking.voice && speaking.voice.voiceURI, r: speaking.rate, l: speaking.lang});
    var u = speaking; setTimeout(function(){ if (speaking !== u) return; speaking = null; if (u.onend) u.onend({}); tick(); }, window.__dl || 40); }
  Object.defineProperty(window, 'speechSynthesis', {value: S});
})();
"""

errors = []
with sync_playwright() as p:
    b = p.chromium.launch(**launch_args())
    pg = b.new_page(viewport={'width': 390, 'height': 800})
    pg.add_init_script(FAKE)
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and 'ERR_TUNNEL' not in m.text and 'Failed to load resource' not in m.text and errors.append(m.text))
    pg.goto(BASE + '#l/h1'); pg.wait_for_timeout(600)
    # lliçó: Escolta
    pg.click('#listen'); pg.wait_for_timeout(150)
    print('vbar', pg.is_visible('#vbar'), pg.inner_text('#vbar .vb-t').replace('\n', ' | '))
    pg.screenshot(path=OUT + '/veu_lesson_m.png')
    pg.wait_for_timeout(4000)
    said = pg.evaluate('__said')
    print('lesson chunks', len(said), 'voice', said[0]['v'], 'lang', said[0]['l'])
    allt = ' '.join(x['t'] for x in said)
    print('has formula words', 'igual a' in allt, 'quilowatts' in allt or 'metres cúbics' in allt)
    print('no raw symbols', not any(c in allt for c in '≈→√∝Δ*'))
    print('vbar gone at end', not pg.is_visible('#vbar'))
    # pausa / continua / atura
    pg.evaluate('__said=[]'); pg.click('#listen'); pg.wait_for_timeout(60)
    # la barra no es redibuixa a cada tros: els botons són els mateixos elements (si no, un toc es pot perdre)
    pg.evaluate("window.__btn = document.querySelector('[data-va=stop]'); window.__n0 = __said.length"); pg.wait_for_timeout(200)
    bar_ok = pg.evaluate("__said.length > __n0 && document.querySelector('[data-va=stop]') === __btn")
    print('bar stable', bar_ok)
    if not bar_ok: errors.append('la barra de veu es redibuixa a cada tros')
    pg.click('[data-va=tog]'); n1 = len(pg.evaluate('__said')); pg.wait_for_timeout(300); n2 = len(pg.evaluate('__said'))
    print('paused holds', n1 == n2, 'label', pg.inner_text('#vbar .vb-t span'))
    pg.click('[data-va=tog]'); pg.wait_for_timeout(100); print('resumed', len(pg.evaluate('__said')) > n2)
    pg.click('[data-va=stop]'); pg.wait_for_timeout(50); print('stopped', not pg.is_visible('#vbar'), pg.evaluate("document.querySelectorAll('.sp-on').length") == 0)
    # canviar de ruta atura la veu
    pg.click('#listen'); pg.wait_for_timeout(60); pg.evaluate("location.hash='#avui'"); pg.wait_for_timeout(200)
    print('route stops', not pg.is_visible('#vbar'))
    print('today link', pg.is_visible('a[href="#escolta"]'))
    # repàs en veu alta
    pg.evaluate("location.hash='#escolta'"); pg.wait_for_timeout(300)
    pg.screenshot(path=OUT + '/veu_escolta_m.png')
    opts = pg.eval_on_selector_all('#lv-src option', 'o => o.map(x => x.value)')
    print('sources', len(opts), opts[:3])
    pg.select_option('#lv-src', opts[0]); pg.select_option('#lv-w', '3'); pg.select_option('#lv-n', '10')
    pg.evaluate('__said=[]'); pg.click('#lv-go'); pg.wait_for_timeout(200)
    print('q shown', pg.is_visible('.lv .qq'), 'opts', pg.eval_on_selector_all('.lv .opt', 'o=>o.length'))
    pg.wait_for_timeout(400); print('thinking', pg.inner_text('#lv-fb'))
    pg.screenshot(path=OUT + '/veu_think_m.png')
    pg.wait_for_timeout(3300)
    print('revealed', pg.is_visible('.lv .opt.ok'), pg.inner_text('#lv-fb')[:60])
    pg.screenshot(path=OUT + '/veu_answer_m.png')
    said = pg.evaluate('__said'); print('said', [x['t'][:50] for x in said[:4]])
    # salta endavant fins al final
    # (no es clica a l'últim element: acaba sol en 40 ms i la barra desapareixeria mentre Playwright espera per clicar)
    for _ in range(60):
        st = pg.evaluate('VEU.state()')
        if not st or st['i'] >= st['n'] - 1: break
        pg.click('[data-va=next]'); pg.wait_for_timeout(30)
    pg.wait_for_selector('#lv-again', timeout=5000); pg.wait_for_timeout(100)
    print('end screen', pg.is_visible('#lv-again'))
    # ajustos
    pg.evaluate("location.hash='#ajustos'"); pg.wait_for_timeout(300)
    print('voice selects', pg.eval_on_selector_all('[data-vlg=ca] option', 'o=>o.map(x=>x.textContent)'))
    pg.select_option('[data-vlg=ca]', 'ms-ca'); pg.select_option('#v-rate', '1.2')
    print('cfg', pg.evaluate("localStorage.getItem('compendi-veu')"))
    pg.evaluate('__said=[]'); pg.click('#v-test'); pg.wait_for_timeout(200)
    t = pg.evaluate('__said')[0]; print('test', t['v'], t['r'], t['t'])
    pg.screenshot(path=OUT + '/veu_ajustos_m.png', full_page=False)
    pg.evaluate("document.getElementById('vcard').scrollIntoView()"); pg.screenshot(path=OUT + '/veu_ajustos_m.png')
    # castellà
    pg.evaluate("localStorage.setItem('compendi-veu', '{}')")
    pg.click('#lang'); pg.evaluate("location.hash='#l/h1'"); pg.wait_for_timeout(300)
    pg.evaluate('__said=[]'); pg.click('#listen'); pg.wait_for_timeout(1500)
    s = pg.evaluate('__said'); print('es voice', s[0]['v'], s[0]['t'][:60])
    # escriptori
    pg.set_viewport_size({'width': 1280, 'height': 860}); pg.evaluate("location.hash='#l/h2'"); pg.wait_for_timeout(300)
    pg.click('#listen'); pg.wait_for_timeout(40); pg.click('[data-va=tog]'); pg.wait_for_timeout(100)
    pg.screenshot(path=OUT + '/veu_lesson_d.png')
    b.close()
finish(errors)

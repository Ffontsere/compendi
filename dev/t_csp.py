"""La web real (index.html servit per HTTP, amb el Content-Security-Policy) carrega totes les seccions
sense cap bloqueig del CSP: scripts, estils, figures, vídeos, calculadores, consulta i ajustos."""
import os, sys, threading, functools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, launch_args, finish
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import asyncio
from playwright.async_api import async_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


async def main():
    srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{srv.server_port}/index.html'
    errs, viol = [], []
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        c = await b.new_context(viewport={'width': 1200, 'height': 900})
        await c.add_init_script("document.addEventListener('securitypolicyviolation',e=>console.error('CSP '+e.violatedDirective+' '+e.blockedURI))")
        m = await c.new_page()
        m.on('pageerror', lambda e: errs.append(str(e)))
        m.on('console', lambda x: x.type == 'error' and 'CSP ' in x.text and viol.append(x.text))
        await m.goto(base + '#avui'); await m.wait_for_timeout(800)
        csp = await m.evaluate("!!document.querySelector('meta[http-equiv=\"Content-Security-Policy\"]')")
        lid = await m.evaluate("MT.data().order.find(id=>MT.data().lessons[id].vid)")
        sims = await m.evaluate("Object.keys(window.SIM&&SIM.S||{})")
        routes = ['#avui', '#carrera', '#l/' + lid, '#formules', '#glossari', '#videos', '#eines', '#consulta', '#pregunta', '#diag',
                  '#dimensiona', '#ajustos', '#fitxa', '#progres', '#escolta', '#cerca/bomba'] + ['#eines/' + s for s in sims[:5]]
        for r in routes:
            await m.evaluate(f"location.hash='{r}'"); await m.wait_for_timeout(250)
            if r.startswith('#l/'):
                await m.click('.vid'); await m.wait_for_timeout(300)
                if not await m.evaluate("!!document.querySelector('.vid iframe[src*=\"youtube-nocookie\"]')"): errs.append('el vídeo no s\'obre')
        await b.close()
    srv.shutdown()
    print('csp', csp, 'rutes', len(routes), 'violacions', viol[:10])
    finish(errs, ([] if csp else ['index.html sense CSP']) + viol)

asyncio.run(main())

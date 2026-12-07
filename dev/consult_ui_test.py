import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, SINGLE, BASE as _BASE, SAMPLE, launch_args
"""Prova de la interfície de Consulta amb una resposta simulada (sense xarxa)."""
import asyncio, json
from playwright.async_api import async_playwright

FAKE = {
  "assumpte": "PICV i comptador per a subestacions",
  "idioma": "ca",
  "resum": "L'instal·lador vol saber quina PICV i quin comptador posar a 24 subestacions i si cal regulador de Δp per planta.",
  "preguntes": ["Quina PICV per a la branca de radiadors?", "Quin comptador amb M-Bus?", "Cal regulador de Δp a cada planta?"],
  "conceptes": [
    {"nom": "Cabal de disseny", "perque": "Tria la mida de la PICV i del comptador.", "explicacio": "Amb 6 kW i ΔT 20 K, Q = 6 / (1,163 · 20) ≈ 0,26 m³/h.", "llico": "h1"},
    {"nom": "PICV", "perque": "Limita el cabal de cada pis.", "explicacio": "Combina regulador de Δp, prereglatge i control.", "llico": "v5"},
    {"nom": "M-Bus", "perque": "Lectura demanada pel client.", "explicacio": "Bus de dos fils que alimenta i llegeix els comptadors.", "llico": "c7"}
  ],
  "calculs": [{"que": "Cabal de calefacció per pis", "formula": "Q = P / (1,163 · ΔT)", "resultat": "0,26 m³/h", "suposits": "ΔT 20 K al secundari"}],
  "falta": ["Quin ΔT tenen els radiadors al secundari?", "Quina pressió diferencial hi ha a la xarxa a cada planta?"],
  "alertes": ["Comprovar el Δp mínim de la PICV escollida."],
  "resposta": {"assumpte": "Re: PICV i comptador subestacions", "cos": "Bon dia Jordi,\n\nGràcies per la consulta.\n\n[PENDENT: model de PICV]\n\nSalutacions,"}
}

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        pg = await b.new_page(viewport={'width': 420, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        async def fake(route):
            body = json.loads(route.request.post_data)
            assert body['system'][0].get('cache_control'), 'cache_control missing'
            await route.fulfill(status=200, content_type='application/json',
                                body=json.dumps({"content": [{"type": "text", "text": json.dumps(FAKE, ensure_ascii=False)}], "stop_reason": "end_turn"}))
        await pg.route('**/api', fake)
        base = _BASE
        await pg.goto(base + '#consulta'); await pg.wait_for_timeout(500)
        await pg.fill('#cm', 'Bon dia, quina PICV poso?')
        await pg.click('#cgo')
        await pg.wait_for_selector('#rbody', timeout=20000)
        await pg.screenshot(path='/tmp/consulta.png', full_page=True)
        print('concepts', await pg.eval_on_selector_all('.conc b', 'e=>e.map(x=>x.textContent)'))
        await pg.click('#cfocus'); await pg.goto(base + '#avui'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/avui_focus.png')
        print('focus rows', await pg.eval_on_selector_all('.tbl', 'e=>e.length'))
        await pg.goto(base + '#formules'); await pg.wait_for_timeout(400)
        await pg.fill('#ff', 'radiador'); await pg.wait_for_timeout(200)
        print('formula hits', await pg.eval_on_selector_all('.fcard:not([hidden])', 'e=>e.length'))
        await pg.fill('#ff', ''); await pg.screenshot(path='/tmp/formules.png')
        await pg.goto(base + '#l/h1/sim'); await pg.wait_for_timeout(400)
        print('sim visible y', await pg.evaluate("document.querySelector('#sim').getBoundingClientRect().top|0"))
        print('errors', errs)
        await b.close()
asyncio.run(main())

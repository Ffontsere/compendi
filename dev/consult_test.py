import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, SINGLE, BASE as _BASE, SAMPLE, launch_args
"""Prova extrem a extrem de l'analitzador de consultes (la petició real va a lkn-proxy)."""
import asyncio
from playwright.async_api import async_playwright

MAIL = """Bon dia,

Estem fent una rehabilitació d'un bloc de 24 habitatges a Granollers amb xarxa de calor de biomassa (impulsió 70 °C, retorn 40 °C).
A cada habitatge hi posarem una subestació amb producció instantània d'ACS i calefacció per radiadors (potència de calefacció per pis uns 6 kW).
Ens podeu recomanar quina PICV posar a la branca de radiadors i quin comptador d'energia, i si cal un regulador de pressió diferencial a cada planta?
També ens demanen que el comptador es pugui llegir per M-Bus.

Gràcies,
Jordi – Instal·lacions Vallès"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        pg = await b.new_page(viewport={'width': 1100, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))

        async def fwd(route):
            h = dict(route.request.headers); h['origin'] = 'https://ffontsere.github.io'
            r = await route.fetch(headers=h, timeout=180000)
            await route.fulfill(response=r)
        await pg.route('**/lkn-proxy.ffontsere.workers.dev/**', fwd)
        await pg.goto('http://localhost:8765/#consulta'); await pg.wait_for_timeout(600)
        await pg.fill('#cm', MAIL)
        await pg.click('#cgo')
        await pg.wait_for_selector('#rbody', timeout=200000)
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/consulta.png', full_page=True)
        print('reply:', (await pg.input_value('#rbody'))[:1500])
        print('concepts:', await pg.eval_on_selector_all('.conc b', 'e=>e.map(x=>x.textContent)'))
        print('links:', await pg.eval_on_selector_all('.conc .flink', 'e=>e.map(x=>x.getAttribute("href"))'))
        await pg.click('#cfocus'); await pg.goto('http://localhost:8765/#avui'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/avui_focus.png')
        await pg.goto('http://localhost:8765/#formules'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/formules.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())

import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, SINGLE, BASE as _BASE, SAMPLE, launch_args
"""Prova real a la web publicada: assistent de lliçó i analitzador de consultes."""
import asyncio
from playwright.async_api import async_playwright
URL = 'https://ffontsere.github.io/compendi/'
MAIL = ("Bon dia,\n\nEn un bloc de 24 habitatges amb xarxa de calor (70/40 °C) posarem una subestació per pis "
        "amb ACS instantània i radiadors (uns 6 kW de calefacció per pis). Quina PICV recomaneu per a la branca "
        "de radiadors i quin comptador d'energia amb lectura M-Bus? Cal regulador de pressió diferencial a cada planta?\n\nGràcies,\nJordi")

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        pg = await b.new_page(viewport={'width': 420, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL + '#consulta'); await pg.wait_for_timeout(1500)
        await pg.fill('#cm', MAIL)
        await pg.click('#cgo')
        await pg.wait_for_selector('#rbody, #cres .card[style*="imp"]', timeout=240000)
        await pg.wait_for_timeout(1000)
        await pg.screenshot(path='/tmp/live_consulta.png', full_page=True)
        print('result:', (await pg.inner_text('#cres'))[:2500])
        print('errors', errs)
        await b.close()
asyncio.run(main())

import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, SINGLE, BASE as _BASE, SAMPLE, launch_args, finish, check
import asyncio
from playwright.async_api import async_playwright
BASE = _BASE

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        m = await b.new_page(viewport={'width': 390, 'height': 844})
        errs = []
        m.on('pageerror', lambda e: errs.append(str(e)))
        await m.goto(BASE + '#formules'); await m.wait_for_timeout(400)
        await m.fill('#ff', 'radiador'); await m.wait_for_timeout(200)
        print('hits', await m.eval_on_selector_all('.fcard:not([hidden])', 'e=>e.length'))
        await m.fill('#ff', ''); await m.screenshot(path='/tmp/formules.png')
        await m.goto(BASE + '#l/h1/sim'); await m.wait_for_timeout(400)
        print('sim top', await m.evaluate("document.querySelector('#sim').getBoundingClientRect().top|0"))
        s = open(SAMPLE).read()
        await m.evaluate("s=>localStorage.setItem('lkn-manual-cases', JSON.stringify([{ts:Date.now(),mail:'Bon dia',r:JSON.parse(s)}]))", s)
        await m.goto(BASE + '#consulta'); await m.wait_for_timeout(400)
        await m.click('[data-case]'); await m.wait_for_selector('#rbody')
        await m.screenshot(path='/tmp/consulta.png', full_page=True)
        print('concepts', await m.eval_on_selector_all('.conc b', 'e=>e.map(x=>x.textContent)'))
        await m.click('#cfocus'); await m.goto(BASE + '#avui'); await m.wait_for_timeout(400)
        await m.screenshot(path='/tmp/avui_focus.png')
        finish(errs)
        await b.close()
asyncio.run(main())

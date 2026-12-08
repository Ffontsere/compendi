"""Proves de la pestanya Eines: conversor obert, preferides (i sincronia), calculadores plegades, enllaços, navegació i dreceres."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, BASE, launch_args, finish, check
import asyncio
from playwright.async_api import async_playwright


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        errs, out = [], {}

        async def page(w, h, mob):
            c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob)
            pg = await c.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and 'ERR_' not in m.text and errs.append(m.text))
            return pg
        m = await page(390, 844, True); d = await page(1280, 860, False)
        shot = lambda pg, n, full=False: pg.screenshot(path=os.path.join(OUT, n + '.png'), full_page=full)
        await m.goto(BASE + '#eines'); await m.wait_for_timeout(500)
        out['bnav'] = await m.evaluate("[...document.querySelectorAll('#bnav a')].map(a=>a.getAttribute('href')+(a.classList.contains('on')?'*':''))")
        out['bnav_fits'] = await m.evaluate("[...document.querySelectorAll('#bnav a span')].every(s=>s.scrollWidth<=s.parentNode.clientWidth)")
        out['hdr_fits'] = await m.evaluate("document.documentElement.scrollWidth<=innerWidth && document.querySelector('#hset').getBoundingClientRect().right<=innerWidth")
        out['conv_open'] = await m.evaluate("!!document.querySelector('#t-unitats .sim-out .so')")
        out['n_calcs'] = await m.evaluate("document.querySelectorAll('details.tool').length")
        out['n_sims'] = await m.evaluate("SIM.list().length")
        out['names_ok'] = await m.evaluate("SIM.list().every(i=>SIM.names[i])")
        out['closed_not_mounted'] = await m.evaluate("[...document.querySelectorAll('details.tool')].every(d=>d.open||!d.querySelector('.tb').firstChild)")
        await shot(m, 'e_mob')
        # obre una calculadora plegada
        await m.click('details.tool[data-sim=kv] summary .tn'); await m.wait_for_timeout(150)
        out['kv_mounted'] = await m.evaluate("!!document.querySelector('#t-kv .sim-out .so')")
        # marca preferida
        await m.click('[data-fav=kv]'); await m.wait_for_timeout(150)
        out['fav_state'] = await m.evaluate("MT.state().favs.kv.on")
        out['fav_payload'] = await m.evaluate("!!MT.payload().favs.kv")
        out['fav_first_open'] = await m.evaluate("(()=>{var d=document.querySelector('details.tool');return d.dataset.sim+':'+d.open+':'+!!d.querySelector('.sim-out .so')})()")
        await m.click('[data-fav=potencia]'); await m.wait_for_timeout(150)
        await shot(m, 'e_mob_fav', True)
        await m.goto(BASE + '#carrera'); await m.evaluate("location.hash='#eines'"); await m.wait_for_timeout(200)
        out['fav_persist'] = await m.evaluate("[...document.querySelectorAll('details.tool[open]')].map(d=>d.dataset.sim)")
        await m.click('[data-fav=kv]'); await m.wait_for_timeout(150)
        out['unfav'] = await m.evaluate("MT.state().favs.kv.on")
        out['merge'] = await m.evaluate("(()=>{var a={les:{},cards:{},exams:{},days:{},favs:{kv:{on:true,ts:1}}},b={les:{},cards:{},exams:{},days:{},favs:{kv:{on:false,ts:2},ip:{on:true,ts:3}}};var r=MT.merge(a,b);return [r.favs.kv.on,r.favs.ip.on]})()")
        # enllaç directe a una calculadora
        await m.evaluate("location.hash='#eines/rosada'"); await m.wait_for_timeout(250)
        out['deep_open'] = await m.evaluate("document.querySelector('#t-rosada').open && !!document.querySelector('#t-rosada .sim-out .so')")
        # enllaços de camp
        hrefs = await m.evaluate("[...document.querySelectorAll('.tbl.tools a')].map(a=>a.getAttribute('href'))")
        out['links'] = hrefs
        for h in hrefs:
            await m.evaluate(f"location.hash='{h}'"); await m.wait_for_timeout(200)
            if not await m.evaluate("document.querySelector('#v h1')"):
                errs.append('sense h1 a ' + h)
        # ajustos des de la capçalera
        await m.click('#hset'); await m.wait_for_timeout(250)
        out['settings'] = await m.evaluate("location.hash+':'+document.querySelector('#hset').classList.contains('on')")
        await shot(m, 'e_mob_ajustos')
        # tots els simuladors en ca i es
        for lg in ('ca', 'es'):
            await d.goto(BASE + '#eines'); await d.wait_for_timeout(300)
            await d.evaluate(f"MT.state().lang='{lg}'; location.hash='#carrera'; location.hash='#eines'"); await d.wait_for_timeout(200)
            await d.evaluate("document.querySelectorAll('details.tool').forEach(x=>x.open=true)"); await d.wait_for_timeout(300)
            out['all_mounted_' + lg] = await d.evaluate("[...document.querySelectorAll('details.tool')].filter(x=>!x.querySelector('.sim-out')).map(x=>x.dataset.sim)")
        out['desk_tabs'] = await d.evaluate("[...document.querySelectorAll('#tabs a')].map(a=>a.textContent)")
        await d.evaluate("document.querySelectorAll('details.tool').forEach((x,i)=>x.open=i<2)")
        await shot(d, 'e_desk')
        man = json.load(open(os.path.join(ROOT, 'manifest.json')))
        out['shortcuts'] = [s['url'] for s in man['shortcuts']]
        print(out)
        finish(errs, check(out, {'bnav_fits': True, 'hdr_fits': True, 'names_ok': True, 'closed_not_mounted': True, 'kv_mounted': True,
            'all_mounted_ca': [], 'all_mounted_es': [], 'deep_open': True}))
        await b.close()

asyncio.run(main())

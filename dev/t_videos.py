"""Proves de la Videoteca: llista, cerca, filtres, marca de vist (i sincronia), lliçó, suggeriment setmanal."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import OUT, BASE, launch_args, finish, check, youtube_noise, ROOT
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
            def con(m):
                if m.type != 'error' or 'Failed to load resource' in m.text or 'ERR_' in m.text: return
                if youtube_noise(m): out.setdefault('yt_noise', 0); out['yt_noise'] += 1; return
                errs.append(f"{m.text} [{(m.location or {}).get('url', '')}]")
            pg.on('console', con)
            return pg
        m = await page(390, 844, True); d = await page(1280, 860, False)
        shot = lambda pg, n, full=True: pg.screenshot(path=os.path.join(OUT, n + '.png'), full_page=full)
        await m.goto(BASE + '#videos'); await m.wait_for_timeout(500)
        out['rows'] = await m.evaluate("document.querySelectorAll('.vrow').length")
        out['lessons_with_vid'] = await m.evaluate("Object.values(MT.data().lessons).filter(l=>l.vid).length")
        out['no_title_meta'] = await m.evaluate("Object.values(MT.data().lessons).filter(l=>l.vid && !MT.data().videos[l.vid]).map(l=>l.id)")
        out['tabs_overflow_page'] = await m.evaluate("document.documentElement.scrollWidth>innerWidth")
        await shot(m, 'v_mob')
        await m.fill('#vf', 'modbus'); await m.wait_for_timeout(100)
        out['search_modbus'] = await m.evaluate("[...document.querySelectorAll('.vrow')].filter(r=>!r.hidden).length")
        await m.fill('#vf', 'bomba'); await m.wait_for_timeout(100)
        out['search_bomba'] = await m.evaluate("[...document.querySelectorAll('.vrow')].filter(r=>!r.hidden).length")
        await m.fill('#vf', ''); await m.wait_for_timeout(100)
        # marca un vídeo com a vist
        vid = await m.evaluate("document.querySelector('.vrow').dataset.vid")
        await m.click('.vrow [data-vseen]')
        out['seen_state'] = await m.evaluate(f"MT.state().vids['{vid}'].s")
        out['payload_vids'] = await m.evaluate(f"!!MT.payload().vids['{vid}']")
        await m.click('[data-vm="p"]'); await m.wait_for_timeout(100)
        out['pending_hides_seen'] = await m.evaluate(f"document.querySelector('.vrow[data-vid=\"{vid}\"]').hidden")
        await m.click('[data-vm="s"]'); await m.wait_for_timeout(100)
        out['seen_visible'] = await m.evaluate("[...document.querySelectorAll('.vrow')].filter(r=>!r.hidden).length")
        await m.click('[data-vm=""]')
        # reproductor en línia
        await m.click('.vrow .vthumb'); await m.wait_for_timeout(100)
        out['player'] = await m.evaluate("!!document.querySelector('.vrow + .vid iframe')")
        await shot(m, 'v_mob_player', False)
        # sincronia: fusió per ts
        out['merge'] = await m.evaluate(f"""(()=>{{var a={{les:{{}},cards:{{}},exams:{{}},days:{{}},vids:{{'{vid}':{{s:1,ts:1}}}}}},b={{les:{{}},cards:{{}},exams:{{}},days:{{}},vids:{{'{vid}':{{s:0,ts:2}},'x':{{s:1,ts:3}}}}}};var r=MT.merge(a,b);return [r.vids['{vid}'].s,r.vids.x.s]}})()""")
        # lliçó: casella sincronitzada
        lid = await m.evaluate(f"Object.values(MT.data().lessons).find(l=>l.vid=='{vid}').id")
        await m.goto(BASE + '#l/' + lid); await m.wait_for_timeout(300)
        out['lesson_box_checked'] = await m.evaluate("document.querySelector('.vnote [data-vseen]').checked")
        await m.click('.vnote [data-vseen]')
        out['lesson_unmark'] = await m.evaluate(f"MT.state().vids['{vid}'].s")
        await shot(m, 'v_lesson', False)
        # suggeriment: marca lliçons amb vídeo com a fetes
        await m.evaluate("(()=>{var S=MT.state();Object.values(MT.data().lessons).filter(l=>l.vid).slice(0,4).forEach(l=>S.les[l.id]={done:Date.now()});S.weekly=null})()")
        await m.goto(BASE + '#avui'); await m.evaluate("location.hash='#carrera'"); await m.evaluate("location.hash='#avui'"); await m.wait_for_timeout(300)
        out['today_suggest'] = await m.evaluate("!!document.querySelector('.todo a[href^=\"#videos/\"]')")
        await shot(m, 'v_today', False)
        href = await m.evaluate("(document.querySelector('.todo a[href^=\"#videos/\"]')||{}).getAttribute && document.querySelector('.todo a[href^=\"#videos/\"]').getAttribute('href')")
        if href:
            await m.evaluate(f"location.hash='{href}'"); await m.wait_for_timeout(300)
            out['open_hl'] = await m.evaluate("!!document.querySelector('.vrow.hl')")
        # castellà i escriptori
        await d.goto(BASE + '#videos'); await d.wait_for_timeout(400)
        await d.evaluate("MT.state().lang='es'; location.hash='#carrera'; location.hash='#videos'"); await d.wait_for_timeout(300)
        out['es_title'] = await d.evaluate("document.querySelector('h1').textContent")
        await shot(d, 'v_desk')
        jsdir = os.path.join(ROOT, 'js')  # l'excepció de YouTube només té sentit si l'app no fa servir l'API
        out['app_no_pressure'] = not any('PressureObserver' in open(os.path.join(jsdir, f), encoding='utf-8').read() for f in os.listdir(jsdir))
        print(out)
        finish(errs, check(out, {'no_title_meta': [], 'tabs_overflow_page': False, 'player': True, 'payload_vids': True, 'app_no_pressure': True}))
        await b.close()

asyncio.run(main())

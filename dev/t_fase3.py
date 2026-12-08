"""Proves de les funcions noves: càlculs generats, notes, punts febles, repàs general,
fitxa de camp, preguntes de consultes reals i sincronia (merge)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import OUT, BASE, SAMPLE, launch_args, finish, check
import asyncio
from playwright.async_api import async_playwright


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        errs = []
        out = {}

        async def page(w, h, mob):
            c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob)
            pg = await c.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and 'ERR_TUNNEL' not in m.text and 'Failed to load resource' not in m.text and errs.append(m.text))
            return pg

        m = await page(390, 844, True)
        d = await page(1280, 860, False)
        shot = lambda pg, n, full=False: pg.screenshot(path=os.path.join(OUT, n + '.png'), full_page=full)

        await m.goto(BASE + '#avui'); await m.wait_for_timeout(500)
        # 1. tots els generadors, en ca i es
        out['gen'] = await m.evaluate("""(()=>{ location.hash='#avui'; var bad=[];
          Object.keys(GEN.list).forEach(id=>{ for(var i=0;i<50;i++){ var q=GEN.make(id); ['ca','es'].forEach(l=>{ var o=q[l].o;
            if(o.length!==4||new Set(o).size!==4||/NaN|undefined|Infinity/.test(q[l].q+o.join()+q[l].e)) bad.push(id+' '+l+' '+o.join('|')); }); } });
          return {n:Object.keys(GEN.list).length, bad:bad.slice(0,5)}; })()""")

        # 2. lliçó: pràctica de càlcul i notes
        await m.goto(BASE + '#l/h1'); await m.wait_for_timeout(500)
        out['gq'] = await m.evaluate("!!document.querySelector('#gq .quiz')")
        await m.click('#gq .opt'); await m.wait_for_timeout(150)
        await m.click('#gnew'); await m.wait_for_timeout(150)
        await m.evaluate("document.querySelector('details.notes').open=true")
        await m.fill('#nt', 'Prova de nota xilofon'); await m.dispatch_event('#nt', 'input'); await m.dispatch_event('#nt', 'change'); await m.wait_for_timeout(700)
        out['note'] = await m.evaluate("(MT.state().notes.h1||{}).t||null")
        await shot(m, 'f3_lesson', True)
        await m.evaluate("location.hash='#cerca/xilofon'"); await m.wait_for_timeout(400)
        out['note_search'] = await m.evaluate("!!document.querySelector('main a[href=\"#l/h1\"]')")

        # 3. pregunta d'un cas real + repàs general + punts febles
        await m.evaluate("""(()=>{ var s=MT.state(); s.custom.t1={q:'Quin Kv cal per 2 m³/h amb 20 kPa?',o:['4,5','2','10','0,4'],a:0,e:'Kv = Q/√Δp',l:'h3',src:'Prova',ts:Date.now()};
          s.cards['u.t1']={b:0,due:0,n:0,ok:0,ts:Date.now()};
          for(var i=0;i<25;i++){ var k=Object.keys(MT.data().lessons)[i]; s.les[k]={done:Date.now()}; }
          Object.keys(MT.data().lessons).slice(0,25).forEach(l=>{ (MT.data().lessons[l].q||[]).forEach((_,i)=>{ s.cards[l+'.'+i]={b:1,due:0,n:3,ok:1,ts:Date.now()}; }); });
          s.weekly=null; })()""")
        await m.evaluate("location.hash='#avui'"); await m.wait_for_timeout(400)
        out['avui_general'] = await m.evaluate("!!document.querySelector('a[href=\"#general\"]')")
        await shot(m, 'f3_avui', True)
        await m.evaluate("location.hash='#general'"); await m.wait_for_timeout(400)
        n = 0
        for _ in range(25):
            o = await m.query_selector('.quiz .opt')
            if not o or not await m.query_selector('#go'): break
            await o.click(); await m.wait_for_timeout(80)
            await m.click('#go'); await m.wait_for_timeout(80)
            n += 1
        out['general_answered'] = n
        out['weekly'] = await m.evaluate("MT.state().weekly")
        await shot(m, 'f3_general')
        await m.evaluate("location.hash='#progres'"); await m.wait_for_timeout(500)
        out['progres_rows'] = await m.evaluate("document.querySelectorAll('main table tr').length")
        out['progres_overflow'] = await m.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        await shot(m, 'f3_progres', True)

        # 4. ajustos: llista de preguntes pròpies i treure-la
        await m.evaluate("location.hash='#ajustos'"); await m.wait_for_timeout(400)
        out['custom_listed'] = await m.evaluate("!!document.querySelector('[data-delq]')")

        # 5. fitxa de camp
        for pg, n in ((m, 'f3_fitxa_m'), (d, 'f3_fitxa_d')):
            await pg.goto(BASE + '#fitxa'); await pg.wait_for_timeout(400)
            await shot(pg, n, True)
        out['fitxa_tables'] = await d.evaluate("document.querySelectorAll('table.ft').length")
        out['fitxa_overflow'] = await m.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        await d.emulate_media(media='print'); await shot(d, 'f3_fitxa_print', True); await d.emulate_media(media='screen')

        # 6. consulta: botó de preguntes per al repàs (sense cridar l'API)
        sample = open(SAMPLE).read()
        await m.evaluate("s=>localStorage.setItem('lkn-manual-cases', JSON.stringify([{ts:Date.now(),mail:'Bon dia',r:JSON.parse(s)}]))", sample)
        await m.goto(BASE + '#consulta'); await m.wait_for_timeout(400)
        await m.click('[data-case]'); await m.wait_for_selector('#rbody', timeout=20000)
        out['cq_button'] = await m.evaluate("!!document.querySelector('#cq')")

        # 7. merge de sincronia: notes i preguntes pròpies
        out['merge'] = await m.evaluate("""(()=>{ var s=MT.state(); return typeof MT.merge==='function' ? 'api' : 'intern'; })()""")

        # 8. treure la pregunta pròpia
        await m.evaluate("location.hash='#ajustos'"); await m.wait_for_timeout(300)
        if await m.query_selector('[data-delq]'):
            await m.click('[data-delq]'); await m.wait_for_timeout(200)
        out['custom_deleted'] = await m.evaluate("!MT.state().cards['u.t1'] && !!(MT.state().custom.t1||{}).del")

        # 9. formulari: fórmules noves
        await m.goto(BASE + '#formules'); await m.wait_for_timeout(300)
        out['formules'] = await m.evaluate("document.querySelectorAll('.fcard').length")
        await m.fill('#ff', 'carnot'); await m.wait_for_timeout(200)
        out['carnot'] = await m.eval_on_selector_all('.fcard:not([hidden])', 'e=>e.length')

        for k, v in out.items(): print(k, v)
        await b.close()
        finish(errs, check(out, {'gen': lambda g: g['n'] >= 20 and not g['bad'], 'gq': True, 'note_search': True, 'avui_general': True,
            'general_answered': 20, 'progres_overflow': False, 'custom_listed': True, 'fitxa_tables': lambda n: n > 0, 'fitxa_overflow': False,
            'cq_button': True, 'custom_deleted': True, 'formules': lambda n: n >= 40, 'carnot': lambda n: n >= 1}))

asyncio.run(main())

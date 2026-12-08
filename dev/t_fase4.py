"""Proves del diagnòstic guiat i del càlcul encadenat d'un circuit."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import OUT, BASE, launch_args, finish, check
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
            pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errs.append(m.text))
            return pg
        m = await page(390, 844, True); d = await page(1280, 860, False)
        shot = lambda pg, n, full=True: pg.screenshot(path=os.path.join(OUT, n + '.png'), full_page=full)
        await m.goto(BASE + '#diag'); await m.wait_for_timeout(500)
        out['diag_list'] = await m.evaluate("document.querySelectorAll('a.res[href^=\"#diag/\"]').length")
        out['tabs_overflow'] = await m.evaluate("(()=>{var s=document.querySelector('.seg');return s.scrollWidth>s.clientWidth+1})()")
        await shot(m, 'f4_diag_list')
        # recorre tots els camins de tots els arbres, en ca i es
        for lang in ('ca', 'es'):
            await m.evaluate(f"MT.state().lang='{lang}'")
            ids = await m.evaluate("DIAG.list.map(t=>t.id)")
            leaves = 0
            for tid in ids:
                # camins: llista de seqüències d'índexs
                stack = [[]]
                while stack:
                    seq = stack.pop()
                    await m.evaluate(f"location.hash='#diag/{tid}?'+Math.random()")
                    await m.evaluate(f"location.hash='#diag/{tid}'"); await m.wait_for_timeout(30)
                    for i in seq:
                        await m.click(f'[data-o="{i}"]')
                    n = await m.evaluate("document.querySelectorAll('[data-o]').length")
                    if n:
                        stack += [seq + [i] for i in range(n)]
                    else:
                        leaves += 1
                        ok = await m.evaluate("document.querySelectorAll('.dchk li').length>0 && document.querySelectorAll('.chips a').length>0")
                        if not ok: errs.append(f'leaf {tid} {seq}')
            out['leaves_' + lang] = leaves
        await m.evaluate("MT.state().lang='ca'")
        await m.evaluate("location.hash='#diag/escalfa'"); await m.wait_for_timeout(200)
        await m.click('[data-o="1"]'); await m.click('[data-o="0"]'); await m.wait_for_timeout(100)
        await shot(m, 'f4_diag_result')
        await m.click('#dback'); await m.wait_for_timeout(100)
        out['back'] = await m.evaluate("document.querySelectorAll('[data-o]').length")
        # cerca
        await m.evaluate("location.hash='#cerca/bomba soroll'"); await m.wait_for_timeout(300)
        out['search_diag'] = await m.evaluate("!!document.querySelector('a[href=\"#diag/bomba\"]')")
        # càlcul encadenat
        for pg, n in ((m, 'f4_dim_m'), (d, 'f4_dim_d')):
            await pg.goto(BASE + '#dimensiona'); await pg.wait_for_timeout(500)
            await shot(pg, n)
        out['dim_overflow'] = await m.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        out['dim_default'] = await m.evaluate("(()=>{var r=MT_DIM({P:50,dT:10,Lc:80,sing:30,dpEq:20,Rmax:200,aut:0.5,vmax:1.5,dn:0});return {Q:+r.Q.toFixed(3),dn:r.pick.dn,v:+r.pick.v.toFixed(2),R:Math.round(r.pick.R),circ:+r.dpCirc.toFixed(1),kv:+r.kv.toFixed(2),kvs:r.kvs,aut:+r.autR.toFixed(2),H:+r.H.toFixed(1)}})()")
        out['dim_steps'] = await m.evaluate("document.querySelectorAll('.dsteps>li').length")
        await m.fill('#dP', '5'); await m.wait_for_timeout(100)
        out['dim_5kW'] = await m.evaluate("document.querySelector('.dsteps>li:nth-child(2) b').textContent")
        await m.fill('#dA', '2'); await m.wait_for_timeout(100)
        out['dim_bad'] = await m.evaluate("!!document.querySelector('#dout .box.err')")
        # fuzz
        out['dim_fuzz'] = await m.evaluate("""(()=>{var bad=0;for(var i=0;i<2000;i++){var x={P:1+Math.random()*500,dT:3+Math.random()*30,Lc:Math.random()*400,sing:Math.random()*80,dpEq:Math.random()*60,Rmax:50+Math.random()*400,aut:0.2+Math.random()*0.6,vmax:1.5,dn:0};var r=MT_DIM(x);
          if(![r.Q,r.dpCirc,r.kv,r.kvs,r.H,r.autR].every(isFinite)||r.H<=0) bad++;} return bad;})()""")
        for k, v in out.items(): print(k, v)
        await b.close()
        finish(errs, check(out, {'diag_list': lambda n: n >= 7, 'tabs_overflow': False, 'leaves_ca': lambda n: n > 0 and n == out.get('leaves_es'),
            'search_diag': True, 'dim_overflow': False, 'dim_bad': True, 'dim_fuzz': 0}))

asyncio.run(main())

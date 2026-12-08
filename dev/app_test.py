import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, OUT, SINGLE, BASE as _BASE, SAMPLE, launch_args, finish, check
import asyncio,sys,json
from playwright.async_api import async_playwright
BASE=_BASE
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_args())
        errs=[]
        async def page(w,h,mob):
            c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=mob,has_touch=mob)
            pg=await c.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and errs.append(m.text))
            return pg
        m=await page(390,844,True); d=await page(1280,860,False)
        shots=[(m,'avui','m_avui'),(m,'carrera','m_carrera'),(m,'a/a09','m_assig'),(m,'l/h1','m_lesson'),(m,'glossari','m_gloss'),(m,'cerca/picv','m_cerca'),(m,'ajustos','m_ajustos'),(d,'l/p3','d_lesson'),(d,'avui','d_avui')]
        for pg,h,n in shots:
            await pg.goto(BASE+'#'+h); await pg.wait_for_timeout(700)
            await pg.screenshot(path=f'/tmp/s_{n}.png',full_page=(n in('m_lesson','d_lesson')))
        # tots els ids de lliçó i simuladors sense errors
        ids=await d.evaluate("Object.keys(MT.data().lessons)")
        for i in ids:
            await d.evaluate(f"location.hash='#l/{i}'"); await d.wait_for_timeout(25)
        bad=await d.evaluate("Object.keys(MT.data().lessons).filter(i=>{location.hash='#l/'+i;return false})")
        # quiz + session flow
        await m.goto(BASE+'#l/h1'); await m.wait_for_timeout(400)
        for q in await m.query_selector_all('.quiz'):
            o=await q.query_selector('.opt'); await o.click()
        st=await m.evaluate("JSON.stringify({les:MT.state().les, n:Object.keys(MT.state().cards).length})")
        print('after quiz',st)
        await m.evaluate("var s=MT.state();Object.values(s.cards).forEach(c=>c.due=0)")
        await m.goto(BASE+'#repas'); await m.wait_for_timeout(400)
        await m.click('.opt'); await m.wait_for_timeout(200); await m.screenshot(path='/tmp/s_m_sess.png')
        # glossary popover
        await m.goto(BASE+'#l/p3'); await m.wait_for_timeout(400)
        g=await m.query_selector('a.gl'); print('gl links',len(await m.query_selector_all('a.gl')))
        if g: await g.click(); await m.wait_for_timeout(200); await m.screenshot(path='/tmp/s_m_pop.png')
        await m.click('[data-ask=open]'); await m.wait_for_timeout(300); await m.screenshot(path='/tmp/s_m_chat.png')
        await d.goto(BASE+'#ex/a01'); await d.wait_for_timeout(300)
        # formulari
        await m.goto(BASE+'#formules'); await m.wait_for_timeout(400)
        await m.fill('#ff','radiador'); await m.wait_for_timeout(200)
        print('formula hits', await m.eval_on_selector_all('.fcard:not([hidden])','e=>e.length'))
        await m.fill('#ff',''); await m.screenshot(path='/tmp/formules.png')
        await m.goto(BASE+'#l/h1/sim'); await m.wait_for_timeout(400)
        print('sim top', await m.evaluate("document.querySelector('#sim').getBoundingClientRect().top|0"))
        # consulta amb resposta de mostra
        sample=open(SAMPLE).read()
        await m.evaluate("s=>localStorage.setItem('lkn-manual-cases', JSON.stringify([{ts:Date.now(),mail:'Bon dia',r:JSON.parse(s)}]))", sample)
        await m.goto(BASE+'#consulta'); await m.wait_for_timeout(400)
        await m.click('[data-case]'); await m.wait_for_selector('#rbody', timeout=20000); await m.screenshot(path='/tmp/consulta.png', full_page=True)
        print('concepts', await m.eval_on_selector_all('.conc b','e=>e.map(x=>x.textContent)'))
        await m.click('#cfocus'); await m.goto(BASE+'#avui'); await m.wait_for_timeout(400); await m.screenshot(path='/tmp/avui_focus.png')
        await b.close()
        finish(errs)
asyncio.run(main())

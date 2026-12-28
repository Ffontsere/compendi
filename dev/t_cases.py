"""Sincronia de les consultes de correu: payload, retall del correu, fusió entre aparells i text de privacitat."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import BASE, SAMPLE, launch_args, finish, check
import asyncio
from playwright.async_api import async_playwright


async def main():
    sample = open(SAMPLE).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        errs, out = [], {}
        c = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        m = await c.new_page()
        m.on('pageerror', lambda e: errs.append(str(e)))
        m.on('console', lambda x: x.type == 'error' and 'Failed to load resource' not in x.text and 'ERR_' not in x.text and errs.append(x.text))
        await m.goto(BASE + '#avui'); await m.wait_for_timeout(400)
        # aparell A: dues consultes, una amb un correu molt llarg
        await m.evaluate("s=>{var r=JSON.parse(s);localStorage.setItem('lkn-manual-cases', JSON.stringify([{ts:2000,mail:'x'.repeat(20000),r:r},{ts:1000,mail:'Bon dia',r:r}]))}", sample)
        out['payload_n'] = await m.evaluate("MT.payload().cases.length")
        out['payload_trunc'] = await m.evaluate("(()=>{var c=MT.payload().cases[0];return [c.t, c.mail.length<13000]})()")
        out['payload_kb'] = await m.evaluate("Math.round(JSON.stringify(MT.payload()).length/1024)")
        # remot (aparell B): consulta nova, edició més recent de la 1000 i còpia retallada i més nova de la 2000
        out['merge'] = await m.evaluate("""s=>{var r=JSON.parse(s), r2=JSON.parse(s); r2.resposta={assumpte:'editat',cos:'nou'};
          var remote={les:{},cards:{},exams:{},days:{},cases:[{ts:3000,mail:'nova',r:r},{ts:1000,m:5000,mail:'Bon dia',r:r2},{ts:2000,m:6000,mail:'x'.repeat(100)+'\\n[…]',t:1,r:r2},{ts:9,mail:'sense anàlisi'}]};
          var x=MT.merge(MT.state(),remote); return [x.cases.map(c=>c.ts), x.cases.find(c=>c.ts==1000).r.resposta.assumpte, x.cases.find(c=>c.ts==2000).mail.length, x.cases.find(c=>c.ts==2000).r.resposta.assumpte]}""", sample)
        # una còpia local més antiga no trepitja la remota més nova, i al revés
        out['older_remote_ignored'] = await m.evaluate("""s=>{var r=JSON.parse(s);var x=MT.merge({les:{},cards:{},exams:{},days:{},cases:[{ts:1,m:10,mail:'a',r:{assumpte:'nou'}}]},{cases:[{ts:1,m:5,mail:'b',r:{assumpte:'vell'}}]});return x.cases[0].r.assumpte}""", sample)
        # per sota del límit (300) es queden totes
        out['cap'] = await m.evaluate("""(()=>{var a=[];for(var i=1;i<=40;i++)a.push({ts:i,mail:'',r:{}});return MT.merge({les:{},cards:{},exams:{},days:{},cases:a.slice(0,20)},{cases:a.slice(20)}).cases.length})()""")
        # importació (mateix camí que la sincronia): desa les consultes al localStorage i surten a la llista
        await m.evaluate("""s=>{var r=JSON.parse(s);var x=MT.merge(MT.state(),{les:{},cards:{},exams:{},days:{},cases:[{ts:3000,mail:'nova',r:Object.assign({},r,{assumpte:'Consulta de l’altre aparell'})}]});localStorage.setItem('lkn-manual-cases',JSON.stringify(x.cases))}""", sample)
        await m.evaluate("location.hash='#consulta'"); await m.wait_for_timeout(300)
        out['list'] = await m.evaluate("[...document.querySelectorAll('[data-case]')].map(a=>a.textContent)")
        out['priv'] = await m.evaluate("document.querySelector('#chw > p.muted:last-child').textContent")
        # editar la resposta marca m i dispara save
        await m.click('[data-case="2000"]'); await m.wait_for_timeout(200)
        await m.fill('#rsub', 'Assumpte editat'); await m.dispatch_event('#rsub', 'change')
        out['edit_m'] = await m.evaluate("(()=>{var a=JSON.parse(localStorage.getItem('lkn-manual-cases'));var c=a.find(c=>c.r.resposta&&c.r.resposta.assumpte=='Assumpte editat');return !!(c&&c.m)})()")
        # desar per sempre: no compta per al límit
        m.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        await m.evaluate("location.hash='#avui'"); await m.evaluate("location.hash='#consulta'"); await m.wait_for_timeout(200)
        await m.click('[data-case="1000"]'); await m.wait_for_timeout(200)
        await m.click('#cpin'); await m.wait_for_timeout(200)
        out['pinned_section'] = await m.evaluate("[...document.querySelectorAll('.sec-t')].map(x=>x.textContent)")
        await m.screenshot(path='/tmp/compendi-out/c_list.png', full_page=True)
        out['pin_survives_cap'] = await m.evaluate("""s=>{var r=JSON.parse(s);var a=JSON.parse(localStorage.getItem('lkn-manual-cases'));for(var i=0;i<40;i++)a.push({ts:5000+i,mail:'',r:r});
          var x=MT.merge({les:{},cards:{},exams:{},days:{},cases:a},{cases:[]}).cases;return [x.length, x.some(c=>c.ts==1000&&c.p)]}""", sample)
        # eliminar: deixa una marca que es propaga i guanya a una còpia més antiga de l'altre aparell
        await m.click('[data-case="2000"]'); await m.wait_for_timeout(200)
        await m.click('#cdel'); await m.wait_for_timeout(300)
        out['after_del_list'] = await m.evaluate("[...document.querySelectorAll('[data-case]')].map(a=>a.dataset.case)")
        out['tomb_in_payload'] = await m.evaluate("MT.payload().cases.some(c=>c.ts==2000&&c.del&&!c.mail)")
        out['tomb_beats_old_remote'] = await m.evaluate("""s=>{var r=JSON.parse(s);var x=MT.merge(MT.state(),{cases:[{ts:2000,m:3000,mail:'vell',r:r}]}).cases;return x.find(c=>c.ts==2000).del===1}""", sample)
        out['remote_tomb_deletes'] = await m.evaluate("""(()=>{var x=MT.merge(MT.state(),{cases:[{ts:1000,del:1,m:Date.now()+1000}]}).cases;return x.find(c=>c.ts==1000).del===1})()""")
        print(out)
        finish(errs, check(out, {'older_remote_ignored': 'nou', 'edit_m': True, 'tomb_in_payload': True, 'tomb_beats_old_remote': True, 'remote_tomb_deletes': True}))
        await b.close()

asyncio.run(main())

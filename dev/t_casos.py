"""Proves dels casos d'obra i dels exàmens: els casos surten amb l'etiqueta a la lliçó i a l'examen,
l'examen inclou les preguntes de càlcul de l'assignatura, i les preguntes noves de lliçons ja fetes entren al repàs."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import OUT, BASE, launch_args, finish, check
import asyncio
from playwright.async_api import async_playwright


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        errs, out = [], {}
        c = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        m = await c.new_page()
        m.on('pageerror', lambda e: errs.append(str(e)))
        m.on('console', lambda x: x.type == 'error' and 'Failed to load resource' not in x.text and 'ERR_' not in x.text and errs.append(x.text))
        await m.goto(BASE + '#avui'); await m.wait_for_timeout(600)
        out['n_casos'] = await m.evaluate("Object.values(MT.data().lessons).reduce((s,l)=>s+l.q.filter(q=>q.cas).length,0)")
        out['casos_al_final'] = await m.evaluate("Object.values(MT.data().lessons).every(l=>{var i=l.q.findIndex(q=>q.cas);return i<0||l.q.slice(i).every(q=>q.cas)})")
        out['tots_assig'] = await m.evaluate("MT.data().assig.every(a=>a.l.some(id=>MT.data().lessons[id].q.some(q=>q.cas)))")
        # lliçó amb cas d'obra: l'etiqueta surt
        await m.goto(BASE + '#l/h1'); await m.wait_for_timeout(400)
        out['tag_lliço'] = await m.evaluate("[...document.querySelectorAll('.quiz .qn .tag')].map(t=>t.textContent)")
        # examen d'A14: lliçons + casos + càlculs (radiador, terra)
        await m.goto(BASE + '#ex/a14'); await m.wait_for_timeout(400)
        exp = await m.evaluate("(()=>{var a=MT.data().assig.find(x=>x.id==='a14'),n=0;a.l.forEach(id=>n+=MT.data().lessons[id].q.length);var g=Object.keys(GEN.list).filter(k=>a.l.indexOf(GEN.list[k].l)>=0).length;return [n,g]})()")
        out['ex_total'] = await m.evaluate("+document.querySelector('.sess-top span').textContent.split('/')[1]")
        out['ex_esperat'] = exp[0] + exp[1]
        out['ex_gens'] = exp[1]
        kinds = set(); tags = set()
        for i in range(out['ex_total']):
            k = await m.evaluate("document.querySelector('.quiz').dataset.k")
            kinds.add(k.split('.')[0] == 'g' and 'g' or 'l')
            tags.update(await m.evaluate("[...document.querySelectorAll('.quiz .qn .tag')].map(t=>t.textContent)"))
            await m.click('.quiz .opt'); await m.wait_for_timeout(60)
            await m.click('#go'); await m.wait_for_timeout(60)
        out['ex_kinds'] = sorted(kinds); out['ex_tags'] = sorted(tags)
        out['ex_result'] = await m.evaluate("!!document.querySelector('.done-box .big')")
        out['ex_sense_cards_g'] = await m.evaluate("!Object.keys(MT.state().cards).some(k=>k.indexOf('g.')===0)")
        # lliçó feta abans dels casos: en recarregar, les preguntes noves entren al repàs
        await m.evaluate("""(()=>{var s=JSON.parse(localStorage.getItem('lkn-manual-v1'))||MT.state();s.les=s.les||{};s.les.h1={done:Date.now()};s.cards=s.cards||{};
          s.cards['h1.0']={b:1,due:0,n:0,ok:0,ts:1};s.cards['h1.1']={b:1,due:0,n:0,ok:0,ts:1};delete s.cards['h1.2'];localStorage.setItem('lkn-manual-v1',JSON.stringify(s))})()""")
        await m.reload(); await m.wait_for_timeout(600)
        out['card_nova'] = await m.evaluate("(()=>{var q=MT.data().lessons.h1.q;return q.map((_,i)=>!!MT.state().cards['h1.'+i]).every(Boolean)})()")
        await m.screenshot(path=os.path.join(OUT, 'casos.png'))
        await b.close()
        print(out)
        finish(errs, check(out, {
            'n_casos': lambda v: v >= 90, 'casos_al_final': True, 'tots_assig': True,
            'tag_lliço': lambda v: 'Cas d’obra' in v,
            'ex_total': out['ex_esperat'], 'ex_gens': lambda v: v >= 2, 'ex_kinds': ['g', 'l'],
            'ex_tags': lambda v: 'Cas d’obra' in v, 'ex_result': True, 'ex_sense_cards_g': True, 'card_nova': True}))


asyncio.run(main())

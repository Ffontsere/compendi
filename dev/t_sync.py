"""Sincronia entre dos aparells amb un lkn-proxy simulat que respon com el real:
GET /kv/<clau> -> {key, value: <objecte desat> | null}; PUT desa el cos. Comprova que cada aparell
rep el progrés de l'altre, que la primera pujada funciona i que, si la resposta no s'entén, no es trepitja res."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import BASE, launch_args, finish, check
import asyncio
from playwright.async_api import async_playwright

STORE, LOG = {}, {'put': 0, 'bad': False, 'tok': set()}
CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, X-Auth-Token', 'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS'}


async def worker(route):
    rq = route.request
    if rq.method == 'OPTIONS':
        return await route.fulfill(status=204, headers=CORS)
    LOG['tok'].add(rq.headers.get('x-auth-token'))
    key = rq.url.split('/kv/', 1)[1]
    if rq.method == 'GET':
        if LOG['bad']:
            return await route.fulfill(status=200, headers=CORS, content_type='text/html', body='<html>error</html>')
        v = STORE.get(key)
        return await route.fulfill(status=200, headers=CORS, content_type='application/json', body=json.dumps({'key': key, 'value': json.loads(v) if v else None}))
    if rq.method == 'PUT':
        LOG['put'] += 1; STORE[key] = rq.post_data
        return await route.fulfill(status=200, headers=CORS, content_type='application/json', body=json.dumps({'ok': True, 'key': key}))


async def device(b, errs):
    c = await b.new_context(viewport={'width': 390, 'height': 844})
    await c.route('https://lkn-proxy.ffontsere.workers.dev/kv/**', worker)
    m = await c.new_page()
    m.on('pageerror', lambda e: errs.append(str(e)))
    await m.goto(BASE + '#avui'); await m.wait_for_timeout(400)
    await m.evaluate("Object.assign(MT.state().sync,{code:'Prova',token:'tok-de-prova'})")
    return m


async def main():
    errs, out = [], {}
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        A = await device(b, errs); B = await device(b, errs)
        ids = await A.evaluate("MT.data().order.slice(0,2)")
        # primera pujada: encara no hi ha res desat (value: null)
        await A.evaluate("id=>{var s=MT.state();s.les[id]={done:1000};s.notes[id]={t:'nota A',ts:1000}}", ids[0])
        out['A_first'] = await A.evaluate("MT.sync(false)")
        out['store_key'] = list(STORE.keys())
        # l'aparell B té una altra lliçó: després de sincronitzar té les dues
        await B.evaluate("id=>{MT.state().les[id]={done:2000}}", ids[1])
        out['B_sync'] = await B.evaluate("MT.sync(false)")
        out['B_has_both'] = await B.evaluate("ids=>ids.every(i=>MT.state().les[i]&&MT.state().les[i].done)", ids)
        out['B_note'] = await B.evaluate("id=>(MT.state().notes[id]||{}).t", ids[0])
        # i l'aparell A rep la de B
        out['A_sync2'] = await A.evaluate("MT.sync(false)")
        out['A_has_both'] = await A.evaluate("ids=>ids.every(i=>MT.state().les[i]&&MT.state().les[i].done)", ids)
        out['store_has_both'] = all(i in json.loads(STORE['manual%3Aprogress%3Aprova'])['les'] for i in ids)
        # resposta que no s'entén: no es puja res
        LOG['bad'] = True; n = LOG['put']
        out['bad_sync'] = await A.evaluate("MT.sync(false)")
        out['bad_no_put'] = LOG['put'] == n
        out['bad_err'] = await A.evaluate("MT.state().sync.err")
        LOG['bad'] = False
        # el token només viatja a la capçalera, mai dins del progrés
        out['token_not_in_store'] = 'tok-de-prova' not in STORE['manual%3Aprogress%3Aprova']
        out['token_header'] = LOG['tok'] == {'tok-de-prova'}
        # dades remotes amb claus estranyes no trenquen res
        out['proto'] = await A.evaluate("""(()=>{var x=MT.merge(MT.state(),JSON.parse('{"les":{"__proto__":{"done":1}},"cards":null,"cases":"x"}'));return Object.getPrototypeOf(x.les)===Object.prototype && ({}).done===undefined})()""")
        print(out)
        finish(errs, check(out, {'A_first': True, 'store_key': ['manual%3Aprogress%3Aprova'], 'B_sync': True, 'B_has_both': True, 'B_note': 'nota A',
                                 'A_sync2': True, 'A_has_both': True, 'store_has_both': True, 'bad_sync': False, 'bad_no_put': True,
                                 'token_not_in_store': True, 'token_header': True, 'proto': True}))
        await b.close()

asyncio.run(main())

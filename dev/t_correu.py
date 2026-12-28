"""Consulta per correu: lectors .msg i .eml, arrossegar, petició a l'assistent (simulada), fonaments enllaçats,
històric amb cercador i sincronia de les consultes entre dos aparells. Els correus de prova es fabriquen aquí."""
import os, sys, json, struct, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import BASE, OUT, launch_args, finish, check
import asyncio
from playwright.async_api import async_playwright

PDF = b'%PDF-1.4\n' + b'% fitxa de prova\n' * 400          # > 4096 B: va als sectors normals
LOGO = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
COS = 'Bon dia,\r\n\r\nTenim una col·lectora amb 6 kW per pis i salt de 20 K. Quina vàlvula hi posem?\r\nTel. 93 123 45 67, jordi@exemple.cat\r\n\r\nJordi'


def cfb(tree):
    """Escriu un contenidor OLE mínim. tree: {nom: bytes | dict}."""
    ents, FREE, END = [], 0xFFFFFFFF, 0xFFFFFFFE
    def add(name, typ, val):
        i = len(ents); ents.append([name, typ, FREE, FREE, FREE, 0, 0, val])
        if isinstance(val, dict):
            ks = [add(k, 1 if isinstance(v, dict) else 2, v) for k, v in val.items()]
            for a, b in zip(ks, ks[1:]): ents[a][3] = b
            if ks: ents[i][4] = ks[0]
        return i
    add('Root Entry', 5, tree)
    mini, mfat, big, fat = b'', [], [], []
    def put(data):
        if not data: return END
        n, st = -(-len(data) // 512), len(fat)
        fat.extend([st + k + 1 for k in range(n - 1)] + [END]); big.append(data.ljust(n * 512, b'\0')); return st
    for e in ents:
        d = e[7]
        if isinstance(d, dict): continue
        e[6] = len(d)
        if len(d) >= 4096: e[5] = put(d)
        else:
            n, st = -(-len(d) // 64), len(mfat); e[5] = st if n else END
            mfat.extend([st + k + 1 for k in range(n - 1)] + ([END] if n else [])); mini += d.ljust(n * 64, b'\0')
    ents[0][5], ents[0][6] = put(mini), len(mini)
    ms = put(b''.join(struct.pack('<I', x) for x in mfat).ljust(-(-len(mfat) * 4 // 512) * 512, b'\xff'))
    dr = b''
    for n, t, l, r, c, s, z, _ in ents:
        u = n.encode('utf-16le') + b'\0\0'
        dr += u.ljust(64, b'\0') + struct.pack('<HBBIII', len(u), t, 1, l, r, c) + b'\0' * 36 + struct.pack('<IQ', s, z)
    ds = put(dr)
    k = 1
    while k * 128 < len(fat) + k: k += 1
    fs = len(fat); fat.extend([0xFFFFFFFD] * k)
    fb = b''.join(struct.pack('<I', x) for x in fat).ljust(k * 512, b'\xff')
    hd = b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1' + b'\0' * 16 + struct.pack('<HHHHH', 0x3E, 3, 0xFFFE, 9, 6) + b'\0' * 6
    hd += struct.pack('<IIIIIIIIII', 0, k, ds, 0, 4096, ms if mfat else END, -(-len(mfat) * 4 // 512), END, 0, fs)
    hd += b''.join(struct.pack('<I', fs + j if j < k else FREE) for j in range(1, 109))
    return hd + b''.join(big) + fb


def msg():
    S = lambda i: f'__substg1.0_{i}'
    u = lambda s: s.encode('utf-16le')
    ft = int((1766900000 + 11644473600) * 1e7)
    prop = lambda head, ps: b'\0' * head + b''.join(struct.pack('<IIQ', t, 6, v) for t, v in ps)
    att = lambda nom, data, ps=(), **x: {'__properties_version1.0': prop(8, ps), S('3707001F'): u(nom), S('37010102'): data, **{S(k[1:]): v for k, v in x.items()}}
    dins = {'__properties_version1.0': prop(24, []), S('0037001F'): u('Correu original'), S('1000001F'): u('Text del correu adjuntat')}
    return cfb({'__properties_version1.0': prop(32, [(0x00390040, ft)]), S('0037001F'): u('Vàlvula per a col·lectora'), S('0C1A001F'): u('Jordi Prova'),
                S('5D01001F'): u('jordi@exemple.cat'), S('1000001F'): u(COS),
                '__attach_version1.0_#00000000': att('fitxa.pdf', PDF),
                '__attach_version1.0_#00000001': att('image001.png', LOGO, [(0x7FFE000B, 1)]),
                '__attach_version1.0_#00000002': att('amidament.xlsx', b'PK\x03\x04' + b'x' * 50),
                '__attach_version1.0_#00000003': {'__properties_version1.0': prop(8, []), S('3001001F'): u('Correu original'), S('3701000D'): dins}})


EML = ('From: =?utf-8?Q?N=C3=BAria_Prova?= <nuria@exemple.cat>\r\nSubject: =?utf-8?B?' + base64.b64encode('Pèrdua de pressió'.encode()).decode() + '?=\r\n'
       'Date: Mon, 28 Dec 2026 10:00:00 +0100\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="AA"\r\n\r\n--AA\r\n'
       'Content-Type: multipart/alternative; boundary="BB"\r\n\r\n--BB\r\nContent-Type: text/html; charset=iso-8859-1\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n'
       '<style>p{color:red}</style><p>Bon dia,</p><p>Quina p=E8rdua t=E9 el\r\n tub?</p><img src=3D"https://exemple.cat/x.png">\r\n--BB--\r\n--AA\r\n'
       "Content-Type: application/pdf\r\nContent-Disposition: attachment; filename*=utf-8''pl%C3%A0nol.pdf\r\nContent-Transfer-Encoding: base64\r\n\r\n"
       + base64.encodebytes(PDF).decode().replace('\n', '\r\n') + '--AA--\r\n').encode('latin-1')

STORE, LOG = {}, {'api': None, 'put': []}
CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, X-Auth-Token', 'Access-Control-Allow-Methods': 'GET, PUT, POST, OPTIONS'}


async def device(b, errs, answer):
    c = await b.new_context(viewport={'width': 1280, 'height': 900})

    async def worker(route):
        rq = route.request
        if rq.method == 'OPTIONS': return await route.fulfill(status=204, headers=CORS)
        if rq.url.endswith('/api'):
            LOG['api'] = json.loads(rq.post_data)
            return await route.fulfill(status=200, headers=CORS, content_type='application/json', body=json.dumps({'content': [{'type': 'text', 'text': json.dumps(answer())}], 'stop_reason': 'end_turn'}))
        key = rq.url.split('/kv/', 1)[1]
        if rq.method == 'PUT': LOG['put'].append(key); STORE[key] = rq.post_data; return await route.fulfill(status=200, headers=CORS, body='{}')
        return await route.fulfill(status=200, headers=CORS, content_type='application/json', body=json.dumps({'key': key, 'value': json.loads(STORE[key]) if key in STORE else None}))
    await c.route('https://lkn-proxy.ffontsere.workers.dev/**', worker)
    m = await c.new_page()
    m.on('pageerror', lambda e: errs.append(str(e)))
    m.on('console', lambda x: x.type == 'error' and errs.append(x.text))
    m.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
    await m.goto(BASE + '#consulta'); await m.wait_for_selector('#czone')
    return m


async def drop(m, files, text=None):
    dt = await m.evaluate_handle("""([fs,t])=>{var d=new DataTransfer();fs.forEach(f=>d.items.add(new File([Uint8Array.from(atob(f[1]),c=>c.charCodeAt(0))],f[0])));if(t)d.setData('text/plain',t);return d}""",
                                 [[[n, base64.b64encode(x).decode()] for n, x in files], text])
    out = await m.evaluate("""d=>{var h=document.querySelector('.hdr')||document.body;h.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:d}));
      return !h.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:d}))}""", dt)
    await m.wait_for_timeout(300)
    return out


async def main():
    errs, out = [], {}
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        ids = {}

        def answer():
            return {'assumpte': 'Vàlvula de col·lectora', 'client': 'Instal·lacions Prova', 'idioma': 'ca', 'resum': 'Vol triar la vàlvula de cada pis.', 'preguntes': ['Quina vàlvula?'],
                    'raonament': [{'diu': 'Cal una vàlvula per a 0,26 m³/h', 'perque': 'El cabal surt de la potència i el salt tèrmic: amb 20 K cada m³ porta 23 kWh.'}],
                    'conceptes': [{'nom': 'Cabal de disseny', 'perque': 'Fixa la mida de la vàlvula.', 'principi': 'Conservació de l’energia: la calor que porta l’aigua és la que deixa al pis.', 'explicacio': 'L’aigua és el camió que porta la calor.',
                                   'cas': '6 kW amb 20 K són 0,26 m³/h.', 'llico': 'h1', 'formula': ids['f'], 'termes': [ids['t'], 'T99999'], 'calc': {'id': 'potencia', 'valors': {'m': 'Q', 'p': 6, 'd': 20, 'zzz': 1}}},
                                  {'nom': 'Autoritat', 'perque': 'Diu si regula bé.', 'principi': '', 'explicacio': 'Com més pèrdua a la vàlvula, més mana.', 'cas': '', 'llico': 'v2', 'formula': '', 'termes': [], 'calc': None},
                                  {'nom': 'Tema nou', 'perque': 'x', 'explicacio': 'y', 'llico': 'noexisteix', 'formula': 'F9999', 'termes': 'T1', 'calc': {'id': 'constructor', 'valors': {}}}],
                    'calculs': [{'que': 'Cabal', 'formula': 'Q = P / (1,163 · ΔT)', 'resultat': '0,26 m³/h', 'suposits': ''}], 'falta': ['Quina pressió hi ha?'], 'alertes': ['Δp mínim de la vàlvula.'],
                    'resposta': {'assumpte': 'Re: Vàlvula per a col·lectora', 'cos': 'Bon dia Jordi,\n\n[PENDENT: model]\n\nSalutacions,'}}
        A = await device(b, errs, answer); B = await device(b, errs, answer)
        ids['f'] = 'F%d' % await A.evaluate("FORMULES.list.findIndex(f=>f.l==='h1')"); ids['t'] = 'T%d' % await A.evaluate("MT.data().glossari.findIndex(g=>g.ca[0]==='ACS')")
        for m in (A, B): await m.evaluate("Object.assign(MT.state().sync,{code:'Prova',token:'tok'})")

        # .eml: capçaleres codificades, només HTML, nom d'adjunt RFC 2231
        out['eml'] = await A.evaluate("b=>{var r=CORREU.read(Uint8Array.from(atob(b),c=>c.charCodeAt(0)),'a.eml');return [r.de,r.email,r.assumpte,r.text,r.adj.map(a=>[a.nom,a.mime,a.bytes.length])]}", base64.b64encode(EML).decode())
        # .msg deixat anar fora del requadre: no surt de la pàgina i s'obre igual
        out['drop_prevented'] = await drop(A, [('Vàlvula.msg', msg())])
        cm = await A.input_value('#cm')
        out['msg_text'] = all(x in cm for x in ('Jordi Prova <jordi@exemple.cat>', 'Assumpte: Vàlvula per a col·lectora', 'Quina vàlvula hi posem?', 'Text del correu adjuntat'))
        out['msg_files'] = await A.eval_on_selector_all('#cfl tr', "e=>e.map(x=>x.classList.contains('no')+' '+x.cells[0].firstChild.textContent)")
        out['detail'] = 'Vàlvula.msg' in await A.inner_text('#cdet')
        await A.screenshot(path=OUT + '/correu_entrada.png', full_page=True)
        await A.click('#cgo'); await A.wait_for_selector('#rbody')
        q = LOG['api']; c = q['messages'][0]['content']; t = c[-1]['text']
        out['req'] = [q['system'][0]['cache_control']['type'], [x['type'] for x in c], base64.b64decode(c[0]['source']['data']) == PDF]
        out['masked'] = '@exemple' not in t and '93 123' not in t and '[correu]' in t and '[telèfon]' in t and '6 kW' in t
        out['unread_told'] = 'amidament.xlsx' in t
        out['lists'] = all(x in q['system'][0]['text'] for x in ('F0: ', 'T0: ', 'potencia (', 'p = Potència [kW]'))
        out['order'] = await A.evaluate("(()=>{var y=s=>document.querySelector(s).getBoundingClientRect().top;return y('#rbody')<y('.why')&&y('.why')<y('.concs')})()")
        out['formula'] = await A.eval_on_selector_all('.conc .fx', 'e=>e.length')
        out['gloss'] = await A.eval_on_selector_all('.conc .cl a[href^="#g/"]', 'e=>e.map(x=>x.textContent)')
        await A.click('[data-ccalc] summary'); await A.click('[data-cfig] summary'); await A.wait_for_timeout(200)
        out['calc'] = await A.evaluate("[document.querySelector('[data-ccalc] #p').value, document.querySelector('[data-ccalc] #d').value, /0,25\\d|0,26/.test(document.querySelector('[data-ccalc] .sim-out').textContent)]")
        out['fig'] = await A.evaluate("!!document.querySelector('[data-cfig] svg')")
        out['ncalc'] = await A.eval_on_selector_all('[data-ccalc]', 'e=>e.length')
        out['miss'] = await A.inner_text('.cmiss summary')
        await A.screenshot(path=OUT + '/correu_resultat.png', full_page=True)
        await A.wait_for_timeout(3000)   # la sincronia va 2,5 s després de desar

        # B (el mòbil) rep la consulta; una segona consulta «només aquí» no surt d'A
        await B.set_viewport_size({'width': 390, 'height': 844})
        await B.evaluate("MT.sync(false,true)"); await B.evaluate("location.hash='#avui'"); await B.wait_for_timeout(100); await B.evaluate("location.hash='#consulta'"); await B.wait_for_timeout(200)
        out['B_list'] = await B.eval_on_selector_all('[data-case]', 'e=>e.map(x=>x.textContent)')
        await B.click('[data-case]'); await B.wait_for_timeout(200)
        out['B_reads'] = [await B.input_value('#cm') == cm, 'Jordi' in await B.input_value('#rbody')]
        out['B_overflow'] = await B.evaluate("document.documentElement.scrollWidth-innerWidth")
        await B.screenshot(path=OUT + '/correu_mobil.png', full_page=True)
        await drop(A, [('a.eml', EML)])
        out['new_mail_resets'] = ['Núria' in await A.input_value('#cm'), 'Jordi' in await A.input_value('#cm'), await A.eval_on_selector_all('#cfl tr', 'e=>e.length')]
        await A.check('#cloc'); await A.click('#cgo'); await A.wait_for_selector('#rbody'); await A.evaluate("MT.sync(false,true)")
        out['loc_not_up'] = [len(json.loads(STORE['manual%3Acases%3Aprova'])['cases']), await A.eval_on_selector_all('#chist tr', 'e=>e.length')]
        out['progress_light'] = json.loads(STORE['manual%3Aprogress%3Aprova'])['cases']
        # sense canvis no es torna a pujar l'històric
        n = LOG['put'].count('manual%3Acases%3Aprova'); await A.evaluate("MT.sync(false,true)"); out['no_reput'] = LOG['put'].count('manual%3Acases%3Aprova') - n
        # una resposta estranya del servidor no fa perdre res
        sv = STORE['manual%3Acases%3Aprova']; STORE['manual%3Acases%3Aprova'] = '{"error":1}'
        out['bad_remote'] = [await A.evaluate("MT.sync(false,true)"), STORE['manual%3Acases%3Aprova']]; STORE['manual%3Acases%3Aprova'] = sv
        # eliminar al PC arriba al mòbil
        await A.fill('#cq0', 'nuria'); out['search'] = await A.evaluate("[...document.querySelectorAll('#chist tr')].filter(r=>!r.hidden).length")
        await A.fill('#cq0', 'zzzz'); out['search0'] = await A.is_visible('#cnone'); await A.fill('#cq0', '')
        await A.locator('[data-case]').last.click(); await A.click('#cdel'); await A.evaluate("MT.sync(false,true)"); await B.evaluate("MT.sync(false,true)")
        out['B_deleted'] = await B.evaluate("JSON.parse(localStorage.getItem('lkn-manual-cases')).filter(c=>!c.del).length")
        # res per llegir: avís; text arrossegat: al quadre
        await A.click('#cnew'); await drop(A, []); out['empty'] = 'escriptori' in await A.inner_text('.cmsg')
        await drop(A, [], 'Quin cabal passa?'); out['text'] = await A.input_value('#cm')
        await drop(A, [('trencat.msg', b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1' + b'\0' * 600)]); out['broken'] = 'trencat.msg' in await A.inner_text('.cmsg')
        print(json.dumps(out, ensure_ascii=False, indent=1))
        finish(errs, check(out, {
            'eml': ['Núria Prova', 'nuria@exemple.cat', 'Pèrdua de pressió', 'Bon dia,\nQuina pèrdua té el tub?', [['plànol.pdf', 'application/pdf', len(PDF)]]],
            'drop_prevented': True, 'msg_text': True, 'msg_files': ['false fitxa.pdf', 'true amidament.xlsx'], 'detail': True,
            'req': ['ephemeral', ['document', 'text'], True], 'masked': True, 'unread_told': True, 'lists': True, 'order': True, 'formula': 1, 'gloss': ['ACS'],
            'calc': ['6', '20', True], 'fig': True, 'ncalc': 1, 'miss': lambda s: '(1)' in s, 'B_list': ['Vàlvula de col·lectora'], 'B_reads': [True, True], 'B_overflow': 0,
            'new_mail_resets': [True, False, 1], 'loc_not_up': [1, 2], 'progress_light': [], 'no_reput': 0, 'bad_remote': [False, '{"error":1}'], 'search': 1, 'search0': True,
            'B_deleted': 0, 'empty': True, 'text': 'Quin cabal passa?', 'broken': True}))
        await b.close()

asyncio.run(main())

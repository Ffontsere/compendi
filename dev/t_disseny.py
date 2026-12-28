"""Composició «Quadern»: barra lateral i superior, marge de la lliçó, cartela numerada, una marca per lliçó i ruta #carrera/<curs>."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import BASE, launch_args, finish, real_error
from playwright.sync_api import sync_playwright

errs, fails = [], []


def ck(ok, msg):
    if not ok: fails.append(msg)


with sync_playwright() as p:
    b = p.chromium.launch(**launch_args())

    def page(w):
        pg = b.new_page(viewport={'width': w, 'height': 860})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and real_error(m.text) and errs.append(m.text))
        pg.goto(BASE + '#avui'); pg.wait_for_timeout(500)
        return pg

    def go(pg, h):
        pg.evaluate('h => { location.hash = h; }', h); pg.wait_for_timeout(120)

    pc, tab, mob = page(1280), page(900), page(390)
    ck(pc.locator('#hcur a').count() == 6 and pc.is_visible('#hcur'), 'la barra lateral no mostra els 6 cursos')
    ck(pc.is_visible('#tbar') and '0 de ' in pc.inner_text('#tbar'), 'la barra superior no diu les lliçons fetes')
    ck(not tab.is_visible('#hcur') and not mob.is_visible('#hcur'), 'la barra lateral no ha de sortir per sota de 1.000 px')
    n = pc.evaluate('MT.data().order.length')
    ck(pc.locator('.cr .strip i').count() == n, 'Avui: cal una marca per lliçó')
    go(pc, 'carrera')
    ck(pc.locator('.subj').count() == 20 and pc.locator('.subj .strip i').count() == n, 'Carrera: 20 assignatures i una marca per lliçó')
    # cada enllaç de curs s'ha de poder veure i quedar marcat
    pc.click('#hcur a >> nth=5'); pc.wait_for_timeout(250)
    ck(pc.evaluate("location.hash") == '#carrera/c6' and pc.locator('#hcur a.on').count() == 1, 'el curs triat no queda marcat')
    ck(pc.evaluate("(function(r){return r.top >= 0 && r.top < innerHeight})(document.querySelector('#c-c6').getBoundingClientRect())"), 'el curs triat no es veu')
    # lliçó: marge a la dreta al PC, i entre l'exemple i les preguntes al mòbil
    go(pc, 'l/p6'); go(mob, 'l/p6')
    box = lambda pg, s: pg.locator(s).first.bounding_box()
    ck(box(pc, '.rail')['x'] > box(pc, '.l-main')['x'] + 500, 'PC: el marge no és a la dreta')
    ck(box(mob, '.box.ex')['y'] < box(mob, '.rail')['y'] < box(mob, '.quiz')['y'], 'mòbil: el marge ha d’anar entre l’exemple i les preguntes')
    ck(0 < box(mob, '.askbtn')['y'] < 860, 'mòbil: el botó de preguntar s’ha de veure mentre es llegeix')
    ck('(1)' in pc.inner_text('.eq') and pc.locator('.eq > div > div').count() == 2, 'equació numerada incorrecta')
    pc.click('#gosim'); pc.wait_for_timeout(150)
    ck(box(pc, '#sim')['y'] < 860, '«Eina relacionada» no porta a la calculadora')
    # en marcar una lliçó, el recompte s'actualitza sense canviar de pantalla
    pc.click('#mk'); pc.wait_for_timeout(100)
    ck('1 de ' in pc.inner_text('#tbar'), 'la barra superior no s’actualitza en marcar una lliçó')
    # números de figura: cap de repetit
    nums = []
    for l in pc.evaluate("(function(d){return d.order.filter(function(i){return d.lessons[i].fig})})(MT.data())"):
        pc.evaluate('h => { location.hash = h; }', 'l/' + l); pc.wait_for_timeout(15)
        nums.append(pc.evaluate("(document.querySelector('.cart b') || {}).textContent"))
    ck(None not in nums and len(set(nums)) == len(nums), 'números de figura repetits o absents')
    print(len(nums), 'figures numerades')
    b.close()

finish(errs, fails)

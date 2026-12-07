"""Quarta tanda: estil acadèmic (escut, segell, corona, ex-libris)."""
import json, math, sys
sys.path.insert(0, '/tmp/logo')
from txt import text, ring, width

DK, DK2, DK3 = '#0f3830', '#164a3f', '#1d6458'
TL, TL2, TLP = '#2a8a78', '#3aaa95', '#cfe3dd'
PAPER, INK, IMP, RET = '#f4f2ea', '#172b24', '#c8463d', '#3a6fb0'
SEMI, IT, DISP = 'SourceSerif4-Semibold', 'SourceSerif4-It', 'SourceSerif4Display-Semibold'


def svg(body, defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">{"<defs>"+defs+"</defs>" if defs else ""}{body}</svg>'


def group(inner, k, cx=256, cy=256):
    return f'<g transform="translate({cx*(1-k):.1f} {cy*(1-k):.1f}) scale({k})">{inner}</g>'


def pol(a, r, cx=256, cy=256):
    t = math.radians(a)
    return cx + r * math.sin(t), cy - r * math.cos(t)


# ---------- elements ----------
def leaf(x, y, ang, L, W, fill):
    return (f'<path transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f})" fill="{fill}" '
            f'd="M0 0Q{L*.45:.1f} {-W:.1f} {L:.1f} 0Q{L*.45:.1f} {W:.1f} 0 0Z"/>')


def laurel(cx, cy, r, a0, a1, n, fill, L=34, W=11, stem=3, berries=True):
    """Branca de llorer sobre l'arc de a0 a a1 (graus, 0 = dalt); les fulles apunten cap a a1."""
    o = []
    x0, y0 = pol(a0, r, cx, cy); x1, y1 = pol(a1, r, cx, cy)
    sweep = 1 if a1 > a0 else 0
    o.append(f'<path d="M{x0:.1f} {y0:.1f}A{r} {r} 0 0 {sweep} {x1:.1f} {y1:.1f}" fill="none" stroke="{fill}" stroke-width="{stem}" stroke-linecap="round"/>')
    for i in range(n):
        a = a0 + (a1 - a0) * (i + .5) / n
        x, y = pol(a, r, cx, cy)
        tang = a + (90 if a1 > a0 else -90) - 90  # direcció de la tangent en graus SVG
        tang = (a - 90) + (90 if a1 > a0 else -90)
        tang = a if a1 > a0 else a + 180
        o.append(leaf(x, y, tang - 35, L, W, fill))
        o.append(leaf(x, y, tang + 35, L, W, fill))
        if berries and i % 3 == 1:
            bx, by = pol(a, r - 16, cx, cy)
            o.append(f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="4" fill="{fill}"/>')
    xe, ye = pol(a1, r, cx, cy)
    tang = a1 if a1 > a0 else a1 + 180
    o.append(leaf(xe, ye, tang, L * 1.1, W * .9, fill))
    return ''.join(o)


def flame(cx, cy, s, fill, inner=None):
    p = (f'<path transform="translate({cx} {cy}) scale({s})" fill="{fill}" d="M0 50C-30 50-44 28-40 6C-36-14-20-22-16-44C-6-30-2-22 0-8C4-26 10-36 6-56C26-40 42-18 40 8C38 32 24 50 0 50Z"/>')
    if inner:
        p += f'<path transform="translate({cx} {cy}) scale({s})" fill="{inner}" d="M0 46C-14 46-22 34-18 20C-15 10-8 6-6-6C2 4 6 12 8 22C14 14 16 8 16 0C24 12 24 26 20 34C16 42 9 46 0 46Z"/>'
    return p


def drop(cx, cy, s, fill):
    return f'<path transform="translate({cx} {cy}) scale({s})" fill="{fill}" d="M0-52C14-30 34-8 34 14C34 34 19 48 0 48C-19 48-34 34-34 14C-34-8-14-30 0-52Z"/>'


def book(cx, cy, s, fill, line, lines=True):
    o = [f'<g transform="translate({cx} {cy}) scale({s})">']
    o.append(f'<path fill="{fill}" stroke="{line}" stroke-width="4" stroke-linejoin="round" d="M0-30Q-30-44-70-40V34Q-30 30 0 44Q30 30 70 34V-40Q30-44 0-30Z"/>')
    o.append(f'<path d="M0-30V44" stroke="{line}" stroke-width="4"/>')
    if lines:
        for i in range(5):
            y = -24 + i * 11
            o.append(f'<path d="M-60 {y-3}Q-30 {y-7} -10 {y+1}M10 {y+1}Q30 {y-7} 60 {y-3}" fill="none" stroke="{line}" stroke-width="2.4"/>')
    o.append('</g>')
    return ''.join(o)


def carnot(x0, y0, w, h, ink, hot, cold, fillw, detail=2, lw=1.0):
    """Cicle de Carnot en un diagrama p-V dins el rectangle (x0,y0) w×h."""
    g = 1.67
    k1, k2 = 1.0, 0.5
    V1, V2 = 0.2, 0.45
    V3 = (k1 * V2 ** (g - 1) / k2) ** (1 / (g - 1))
    V4 = (k1 * V1 ** (g - 1) / k2) ** (1 / (g - 1))
    Vmax, pmax = V3 * 1.1, k1 / V1 * 1.08
    sx = lambda V: x0 + 14 * lw + (w - 20 * lw) * V / Vmax
    sy = lambda p: y0 + h - 14 * lw - (h - 20 * lw) * p / pmax
    def seg(fn, a, b, n=30):
        return [(sx(a + (b - a) * i / n), sy(fn(a + (b - a) * i / n))) for i in range(n + 1)]
    iso1 = seg(lambda V: k1 / V, V1, V2)
    ad1 = seg(lambda V: (k1 / V2) * (V2 / V) ** g, V2, V3)
    iso2 = seg(lambda V: k2 / V, V3, V4)
    ad2 = seg(lambda V: (k2 / V4) * (V4 / V) ** g, V4, V1)
    P = lambda pts: 'L'.join('%.1f %.1f' % p for p in pts)
    o = []
    o.append(f'<path d="M{P(iso1)}L{P(ad1)}L{P(iso2)}L{P(ad2)}Z" fill="{fillw}"/>')
    o.append(f'<path d="M{P(iso1)}" fill="none" stroke="{hot}" stroke-width="{6*lw}"/>')
    o.append(f'<path d="M{P(iso2)}" fill="none" stroke="{cold}" stroke-width="{6*lw}"/>')
    o.append(f'<path d="M{P(ad1)}M{P(ad2)}" fill="none" stroke="{ink}" stroke-width="{4*lw}"/>')
    # eixos
    o.append(f'<path d="M{x0} {y0}V{y0+h}H{x0+w}" fill="none" stroke="{ink}" stroke-width="{4*lw}"/>')
    o.append(f'<path d="M{x0-6*lw} {y0+10*lw}L{x0} {y0-4*lw}L{x0+6*lw} {y0+10*lw}M{x0+w-10*lw} {y0+h-6*lw}L{x0+w+4*lw} {y0+h}L{x0+w-10*lw} {y0+h+6*lw}" fill="none" stroke="{ink}" stroke-width="{3.5*lw}"/>')
    if detail > 1:
        for (x, y) in (iso1[0], iso1[-1], iso2[0], iso2[-1]):
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{5*lw}" fill="{ink}"/>')
        o.append(text('p', x0 - 8 * lw, y0 + 14 * lw, 26 * lw, ink, IT, 'end'))
        o.append(text('V', x0 + w, y0 + h + 28 * lw, 26 * lw, ink, IT, 'end'))
    return ''.join(o)


def bez(p0, p1, p2, p3, n=40):
    out = []
    for i in range(n + 1):
        t = i / n; m = 1 - t
        out.append((m**3*p0[0]+3*m*m*t*p1[0]+3*m*t*t*p2[0]+t**3*p3[0], m**3*p0[1]+3*m*m*t*p1[1]+3*m*t*t*p2[1]+t**3*p3[1]))
    return out


def rankine(x0, y0, w, h, ink, hot, cold, fillw, detail=2, lw=1.0):
    """Cicle de Rankine en el diagrama T-s amb la campana de saturació."""
    L = bez((0.06, 0.04), (0.10, 0.55), (0.28, 0.80), (0.44, 0.80))
    R = bez((0.44, 0.80), (0.60, 0.80), (0.76, 0.55), (0.84, 0.04))
    def at(curve, v):
        return min(curve, key=lambda p: abs(p[1] - v))
    vh, vl = 0.56, 0.14
    A = at(L, vl); B = (A[0] + 0.01, vl + 0.06)
    C = at(L, vh); D = at(R, vh)
    E = (0.86, 0.92); F = (0.86, vl)
    Fin = (min(F[0], at(R, vl)[0]), vl)
    heat = [B] + [p for p in L if B[1] < p[1] < C[1]] + [C, D] + bez(D, (0.74, 0.70), (0.80, 0.86), E, 16)
    sc = lambda p: (x0 + p[0] * w, y0 + h - p[1] * h)
    Pp = lambda pts: 'L'.join('%.1f %.1f' % sc(p) for p in pts)
    o = []
    o.append(f'<path d="M{Pp(heat)}L{Pp([F, A, B])}Z" fill="{fillw}"/>')
    o.append(f'<path d="M{Pp(L)}L{Pp(R)}" fill="none" stroke="{ink}" stroke-width="{3*lw}"/>')
    o.append(f'<path d="M{Pp(heat)}" fill="none" stroke="{hot}" stroke-width="{6*lw}" stroke-linejoin="round"/>')
    o.append(f'<path d="M{Pp([F, A])}" fill="none" stroke="{cold}" stroke-width="{6*lw}"/>')
    o.append(f'<path d="M{Pp([E, F])}M{Pp([A, B])}" fill="none" stroke="{ink}" stroke-width="{4*lw}"/>')
    o.append(f'<path d="M{x0} {y0-6*lw}V{y0+h}H{x0+w+8*lw}" fill="none" stroke="{ink}" stroke-width="{4*lw}"/>')
    o.append(f'<path d="M{x0-6*lw} {y0+6*lw}L{x0} {y0-10*lw}L{x0+6*lw} {y0+6*lw}M{x0+w-6*lw} {y0+h-6*lw}L{x0+w+10*lw} {y0+h}L{x0+w-6*lw} {y0+h+6*lw}" fill="none" stroke="{ink}" stroke-width="{3.5*lw}"/>')
    if detail > 1:
        for p in (A, C, D, E, F):
            x, y = sc(p)
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{4.5*lw}" fill="{ink}"/>')
        o.append(text('T', x0 - 10 * lw, y0 + 18 * lw, 26 * lw, ink, IT, 'end'))
        o.append(text('s', x0 + w + 4 * lw, y0 + h + 26 * lw, 26 * lw, ink, IT, 'end'))
    return ''.join(o)


def ribbon(cx, cy, w, h, fill, line, label, size):
    hw = w / 2
    o = [f'<path fill="{DK3}" stroke="{line}" stroke-width="3" d="M{cx-hw-36} {cy-h/2+14}h46v{h}h-46l16-{h/2}z"/>',
         f'<path fill="{DK3}" stroke="{line}" stroke-width="3" d="M{cx+hw+36} {cy-h/2+14}h-46v{h}h46l-16-{h/2}z"/>',
         f'<path fill="{fill}" stroke="{line}" stroke-width="3" d="M{cx-hw} {cy-h/2}Q{cx} {cy-h/2-14} {cx+hw} {cy-h/2}V{cy+h/2}Q{cx} {cy+h/2-14} {cx-hw} {cy+h/2}Z"/>']
    o.append(text(label, cx, cy + size * .3, size, line, IT, 'middle'))
    return ''.join(o)


P = []

# ================= 1. Escut quarterat =================
SH = 'M136 92H376V250Q376 360 256 420Q136 360 136 250Z'

def shield(detail=2):
    o, d = [], []
    d.append(f'<clipPath id="sh"><path d="{SH}"/></clipPath>')
    o.append(f'<path d="{SH}" fill="{PAPER}"/>')
    o.append('<g clip-path="url(#sh)">')
    o.append(f'<rect x="136" y="92" width="120" height="150" fill="{DK2}"/><rect x="256" y="242" width="120" height="190" fill="{DK2}"/>')
    o.append('</g>')
    # càrregues
    o.append(flame(196, 168, .9, IMP, PAPER if detail > 1 else None))
    o.append(drop(316, 170, .82, RET))
    o.append(book(196, 290, .66, PAPER, DK, detail > 1))
    o.append(rankine(278, 262, 70, 74, PAPER, '#ff8a80', '#9cc2f0', DK3, 1, .75))
    o.append(f'<path d="M256 92V420M136 242H376" stroke="{DK}" stroke-width="4"/>')
    o.append(f'<path d="{SH}" fill="none" stroke="{PAPER}" stroke-width="10"/>')
    o.append(f'<path d="{SH}" fill="none" stroke="{TL2}" stroke-width="3" transform="translate(256 256) scale(1.07) translate(-256 -256)"/>')
    return ''.join(o), ''.join(d)

s1, d1 = shield()
def escut_full():
    b = [s1]
    b.append(ribbon(256, 452, 230, 44, PAPER, DK, 'Scientia caloris', 27))
    b.append(laurel(256, 266, 186, -150, -30, 9, TL2, 30, 9))
    b.append(laurel(256, 266, 186, 150, 30, 9, TL2, 30, 9))
    return ''.join(b)
P.append(dict(id='escut', nom='Escut quarterat',
    idea='Un escut de facultat partit en quatre quarters: la flama (la calor), la gota (els fluids), el llibre obert (l’estudi) i el cicle de Rankine en el diagrama T–s (la teoria). Corona de llorer i la cinta amb el lema llatí «Scientia caloris», la ciència de la calor.',
    icon=svg(f'<rect width="512" height="512" fill="{DK}"/>' + group(escut_full(), .92, 256, 250), d1),
    mask=svg(f'<rect width="512" height="512" fill="{DK}"/>' + group(escut_full(), .74, 256, 262), d1),
    mark=svg(group(s1, 1.3, 256, 256), d1),
    fav=svg(f'<rect width="512" height="512" rx="56" fill="{DK}"/>' + group(shield(1)[0], 1.2, 256, 256), d1)))

# ================= 2. Segell amb el cicle de Rankine =================
def seal(detail=2):
    o = []
    o.append(f'<circle cx="256" cy="256" r="240" fill="{PAPER}"/>')
    o.append(f'<circle cx="256" cy="256" r="230" fill="none" stroke="{DK}" stroke-width="7"/>')
    o.append(f'<circle cx="256" cy="256" r="220" fill="none" stroke="{DK}" stroke-width="2"/>')
    o.append(f'<circle cx="256" cy="256" r="160" fill="none" stroke="{DK}" stroke-width="2"/>')
    o.append(f'<circle cx="256" cy="256" r="152" fill="none" stroke="{DK}" stroke-width="5"/>')
    # perlat entre corones
    if detail > 1:
        for i in range(72):
            x, y = pol(i * 5, 226)
        o.append(ring('COMPENDI D’ENGINYERIA TÈRMICA', 256, 256, 178, 30, DK, SEMI, True, 5))
        o.append(ring('MMXXVI', 256, 256, 178, 28, DK, SEMI, False, 7))
        for a in (-116, 116, -64, 64):
            pass
        for a in (-142, 142):
            x, y = pol(a, 190)
            o.append(f'<path d="M{x:.1f} {y-9:.1f}l9 9l-9 9l-9-9z" fill="{TL}"/>')
    # camp central: diagrama p-V
    o.append(rankine(186, 172, 158, 156, DK, IMP, RET, TLP, detail, 1.1 if detail > 1 else 1.6))
    return ''.join(o)
P.append(dict(id='segell', nom='Segell amb el cicle de Rankine',
    idea='Un segell de tradició universitària: doble corona amb el nom en versals i l’any en xifres romanes, i al camp el cicle de Rankine en el diagrama T–s amb la campana de saturació, la figura clàssica dels cursos de termodinàmica: aportació de calor en vermell, cessió en blau, bomba i turbina en vertical i el treball ombrejat.',
    icon=svg(f'<rect width="512" height="512" fill="{DK}"/>' + group(seal(), .94)),
    mask=svg(f'<rect width="512" height="512" fill="{DK}"/>' + group(seal(), .8)),
    mark=svg(f'<circle cx="256" cy="256" r="250" fill="{PAPER}"/><circle cx="256" cy="256" r="226" fill="none" stroke="{DK}" stroke-width="14"/>' + group(rankine(176, 166, 170, 166, DK, IMP, RET, TLP, 1, 1.9), 1.3, 262, 246)),
    fav=svg(f'<rect width="512" height="512" rx="56" fill="{PAPER}"/>' + group(rankine(176, 166, 170, 166, DK, IMP, RET, TLP, 1, 2.1), 1.55, 262, 244))))

# ================= 3. Corona de llorer amb monograma =================
def crown(detail=2):
    o = []
    o.append(laurel(256, 256, 176, 196, 340, 12, TL2, 40, 12, 4))
    o.append(laurel(256, 256, 176, 164, 20, 12, TL2, 40, 12, 4))
    # cinta que lliga les branques
    o.append(f'<path d="M256 430L222 462L232 466L256 440L280 466L290 462Z" fill="{IMP}"/><rect x="244" y="418" width="24" height="20" rx="4" fill="{IMP}"/>')
    o.append(text('C', 256, 330, 236, PAPER, DISP, 'middle'))
    if detail > 1:
        o.append(f'<path d="M216 354H296" stroke="{TL2}" stroke-width="3"/>')
        o.append(text('ENGINYERIA TÈRMICA', 256, 380, 13.5, PAPER, SEMI, 'middle', 1.6))
        o.append(flame(256, 98, .5, IMP, PAPER))
    return ''.join(o)
P.append(dict(id='corona', nom='Monograma amb corona de llorer',
    idea='La «C» de Compendi en un serif de títol, dins una corona de llorer lligada amb una cinta vermella, una flama petita a dalt i el nom en versals a sota, com a la portada d’una tesi o un diploma.',
    icon=svg(f'<rect width="512" height="512" fill="{DK}"/>' + crown()),
    mask=svg(f'<rect width="512" height="512" fill="{DK}"/>' + group(crown(), .8)),
    mark=svg(text('C', 256, 400, 420, PAPER, DISP, 'middle') + laurel(256, 256, 236, 200, 330, 6, TL2, 60, 18, 8, False) + laurel(256, 256, 236, 160, 30, 6, TL2, 60, 18, 8, False)),
    fav=svg(f'<rect width="512" height="512" rx="56" fill="{DK}"/>' + text('C', 256, 386, 380, PAPER, DISP, 'middle') + laurel(256, 256, 214, 200, 330, 5, TL2, 64, 20, 10, False) + laurel(256, 256, 214, 160, 30, 5, TL2, 64, 20, 10, False))))

# ================= 4. Ex-libris =================
def exlibris(detail=2):
    o = []
    o.append(f'<rect x="76" y="56" width="360" height="400" fill="{PAPER}"/>')
    o.append(f'<rect x="90" y="70" width="332" height="372" fill="none" stroke="{DK}" stroke-width="5"/>')
    o.append(f'<rect x="100" y="80" width="312" height="352" fill="none" stroke="{DK}" stroke-width="1.6"/>')
    # cantoneres
    for (x, y, sx, sy) in ((100, 80, 1, 1), (412, 80, -1, 1), (100, 432, 1, -1), (412, 432, -1, -1)):
        o.append(f'<path d="M{x} {y+sy*34}Q{x+sx*4} {y+sy*4} {x+sx*34} {y}" fill="none" stroke="{TL}" stroke-width="3"/>'
                 f'<circle cx="{x+sx*12}" cy="{y+sy*12}" r="4.5" fill="{TL}"/>')
    # llum del coneixement: flama sobre el llibre
    o.append(flame(256, 162, .95, IMP, PAPER))
    o.append(book(256, 262, 1.25, '#fff', DK))
    if detail > 1:
        # raigs
        for a in range(-60, 61, 20):
            x0, y0 = pol(a, 80, 256, 166); x1, y1 = pol(a, 100, 256, 166)
            o.append(f'<path d="M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}" stroke="{TL}" stroke-width="3" stroke-linecap="round"/>')
        o.append(text('Compendi', 256, 360, 44, DK, SEMI, 'middle'))
        o.append(text('d’Enginyeria Tèrmica', 256, 394, 24, DK, IT, 'middle'))
        o.append(f'<path d="M200 412H312" stroke="{TL}" stroke-width="2"/>')
    return ''.join(o)
P.append(dict(id='exlibris', nom='Ex-libris',
    idea='Un ex-libris de biblioteca: marc doble amb cantoneres, la flama del coneixement sobre un llibre obert i el nom compost com la portada d’un tractat. Fa d’icona i també de segell per a la pantalla d’inici o les fitxes impreses.',
    icon=svg(f'<rect width="512" height="512" fill="{DK}"/>' + exlibris()),
    mask=svg(f'<rect width="512" height="512" fill="{DK}"/>' + group(exlibris(), .78)),
    mark=svg(f'<rect x="16" y="16" width="480" height="480" rx="28" fill="{PAPER}"/>' + group(flame(256, 170, 1.6, IMP, PAPER) + book(256, 318, 2.3, '#fff', DK, False), 1.0)),
    fav=svg(f'<rect width="512" height="512" rx="56" fill="{PAPER}"/>' + flame(256, 160, 1.7, IMP, PAPER) + book(256, 322, 2.4, '#fff', DK, False))))

json.dump({'P': P}, open('/tmp/logo/logos4.json', 'w'), ensure_ascii=False)
for p in P:
    open(f"/tmp/logo/t4-{p['id']}.svg", 'w').write(p['icon'])
print('ok')

"""Logo «Cinta» (triat per en Francesc el 28/12/2026): una C feta amb una cinta blanca que agafa ombra blava i un punt càlid.
Escriu icons/logo.svg, logo-maskable.svg, logo-quadrat.svg, favicon.svg i mark.svg, i la constant MARK de js/app.js.
Ús: python3 dev/logo/cinta.py && python3 dev/icons.py"""
import math, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
R, W, A0, A1, DOT = 126, 92, 50, 312, -46   # radi, gruix, angles de la C i angle del punt
RAMP = ['#ffffff', '#ffffff', '#f2f6ff', '#d3e2ff', '#9fc0ff', '#7fabff', '#a9c7ff', '#e6efff', '#ffffff']


def pt(a): return 256 + R * math.cos(math.radians(a)), 256 + R * math.sin(math.radians(a))


def color(t):
    t = min(t, .99999) * (len(RAMP) - 1); i = int(t); f = t - i
    a, b = ([int(h[k:k + 2], 16) for k in (1, 3, 5)] for h in RAMP[i:i + 2])
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * f) for x, y in zip(a, b))


def logo(k=1, n=300, rx=113, p='c'):
    """k: mida de la marca; n: trams del degradat; rx: radi del fons (0 = quadrat sencer); p: prefix dels id (sense xocar amb els esquemes)."""
    st = (A1 - A0) / n; arcs = ''
    for i in range(n):
        x0, y0 = pt(A0 + st * i); x1, y1 = pt(min(A1, A0 + st * (i + 1) + 1))
        arcs += f'<path d="M{x0:.2f} {y0:.2f}A{R} {R} 0 0 1 {x1:.2f} {y1:.2f}" stroke="{color(i / n)}"/>'
    (ex, ey), (dx, dy), (fx, fy) = pt(A0), pt(DOT), pt(A1)
    # base contínua a sota: tapa les juntes entre trams
    arcs = f'<path d="M{ex:.2f} {ey:.2f}A{R} {R} 0 1 1 {fx:.2f} {fy:.2f}" stroke="#dfe9ff" stroke-width="{W - 2}"/>' + arcs
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>'
            f'<linearGradient id="{p}-f" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#4a86ff"/><stop offset=".5" stop-color="#1f5bff"/><stop offset="1" stop-color="#1138c4"/></linearGradient>'
            f'<linearGradient id="{p}-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf75"/><stop offset=".55" stop-color="#ff9a4a"/><stop offset="1" stop-color="#ff5d6c"/></linearGradient>'
            f'<filter id="{p}-o" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#04135e" flood-opacity=".42"/></filter></defs>'
            f'<rect width="512" height="512" rx="{rx}" fill="url(#{p}-f)"/><g transform="translate(256 256) scale({k}) translate(-250 -256)">'
            f'<g filter="url(#{p}-o)" fill="none" stroke-width="{W}">{arcs}<circle cx="{ex:.1f}" cy="{ey:.1f}" r="{W / 2:g}" fill="#fff" stroke="none"/></g>'
            f'<circle cx="{dx:.1f}" cy="{dy:.1f}" r="57" fill="url(#{p}-s)" filter="url(#{p}-o)"/></g></svg>')


if __name__ == '__main__':
    out = {'logo': logo(), 'logo-maskable': logo(.95, rx=0), 'logo-quadrat': logo(rx=0), 'favicon': logo(1.2, 40), 'mark': logo(1.08, 40, p='mk')}
    for n, s in out.items(): open(os.path.join(ROOT, 'icons', n + '.svg'), 'w').write(s + '\n')
    f = os.path.join(ROOT, 'js', 'app.js'); t = open(f, encoding='utf-8').read()
    t, c = re.subn(r"^var MARK = '[^']*';", lambda m: "var MARK = '" + out['mark'].replace('<svg ', '<svg aria-hidden="true" ', 1) + "';", t, count=1)
    assert c == 1, 'no trobo MARK a js/app.js'
    open(f, 'w', encoding='utf-8').write(t); print('ok', {n: len(s) for n, s in out.items()})

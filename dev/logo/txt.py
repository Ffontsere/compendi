"""Text convertit en traç amb Source Serif 4 (fontTools)."""
import glob, math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
_F = {}


def font(name):
    if name not in _F:
        p = glob.glob(f'/tmp/ss4/**/OTF/{name}.otf', recursive=True)[0]
        f = TTFont(p)
        _F[name] = (f, f.getGlyphSet(), f.getBestCmap())
    return _F[name]


def glyph(name, ch):
    f, gs, cm = font(name)
    g = gs[cm[ord(ch)]]
    pen = SVGPathPen(gs); g.draw(pen)
    return pen.getCommands(), g.width


def width(name, s, size, track=0):
    return sum(glyph(name, c)[1] for c in s) * size / 1000 + track * (len(s) - 1)


def text(s, x, y, size, fill, name='SourceSerif4-Semibold', anchor='start', track=0):
    """Text amb la línia de base a y."""
    w = width(name, s, size, track)
    if anchor == 'middle': x -= w / 2
    elif anchor == 'end': x -= w
    k = size / 1000
    out = []
    for c in s:
        d, adv = glyph(name, c)
        if d:
            out.append(f'<path transform="translate({x:.2f} {y:.2f}) scale({k:.5f} {-k:.5f})" d="{d}"/>')
        x += adv * k + track
    return f'<g fill="{fill}">{"".join(out)}</g>'


def ring(s, cx, cy, r, size, fill, name='SourceSerif4-Semibold', top=True, track=2, center=0):
    """Text sobre un cercle. top: llegible a dalt (base cap a fora); si no, a baix."""
    k = size / 1000
    advs = [glyph(name, c)[1] * k + track for c in s]
    total = sum(advs) - track
    ang = total / r  # radians
    out = []
    pos = -total / 2
    for c, a in zip(s, advs):
        d, adv = glyph(name, c)
        mid = pos + adv * k / 2
        th = math.degrees(mid / r) + center
        if d:
            if top:
                out.append(f'<path transform="translate({cx} {cy}) rotate({th:.3f}) translate(0 {-r}) translate({-adv*k/2:.2f} 0) scale({k:.5f} {-k:.5f})" d="{d}"/>')
            else:
                out.append(f'<path transform="translate({cx} {cy}) rotate({-th:.3f}) translate(0 {r + size*0.68:.2f}) translate({-adv*k/2:.2f} 0) scale({k:.5f} {-k:.5f})" d="{d}"/>')
        pos += a
    return f'<g fill="{fill}">{"".join(out)}</g>'

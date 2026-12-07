"""Genera les icones de l'app (sense logo d'empresa): monograma MT."""
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'

def icon(size, pad=0.0, path=None):
    im = Image.new('RGB', (size, size), '#0f3830')
    d = ImageDraw.Draw(im)
    s = size * (1 - 2 * pad)
    o = size * pad
    # línia d'accent (com la capçalera)
    d.rectangle([o + s * .18, o + s * .70, o + s * .82, o + s * .74], fill='#2a8a78')
    f = ImageFont.truetype(F, int(s * .52))
    d.text((size / 2, o + s * .44), '§', font=f, fill='#ffffff', anchor='mm')
    im.save(path)

icon(192, 0, 'icons/icon-192.png')
icon(512, 0, 'icons/icon-512.png')
icon(512, .12, 'icons/icon-maskable-512.png')
icon(180, 0, 'icons/apple-touch-icon.png')
print('ok')

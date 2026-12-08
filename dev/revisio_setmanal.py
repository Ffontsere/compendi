#!/usr/bin/env python3
"""Revisió setmanal del Compendi publicat (la fa GitHub Actions cada dilluns).

Comprova:
  1. que la web https://ffontsere.github.io/compendi/ respon (index, manual, sw.js);
  2. que la versió publicada de sw.js és la del repositori (Pages no s'ha quedat enrere);
  3. que cada vídeo de src/videos.json encara existeix i es pot incrustar (oEmbed de YouTube).

Escriu l'informe a $INFORME (per defecte /tmp/revisio.md) i surt amb codi 1 si hi ha cap problema.
Només fa servir la biblioteca estàndard.
"""
import json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

ARREL = Path(__file__).resolve().parent.parent
WEB = os.environ.get('COMPENDI_WEB', 'https://ffontsere.github.io/compendi/')
INFORME = Path(os.environ.get('INFORME', '/tmp/revisio.md'))
UA = {'User-Agent': 'compendi-revisio-setmanal'}


def get(url, intents=3):
    """Torna (codi, cos). Codi 0 si no hi ha hagut resposta."""
    darrer = (0, '')
    for i in range(intents):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                return r.status, r.read().decode('utf-8', 'replace')
        except urllib.error.HTTPError as e:
            darrer = (e.code, '')
            if e.code < 500 and e.code != 429:
                return darrer
        except Exception as e:  # xarxa, temps d'espera, DNS
            darrer = (0, str(e))
        time.sleep(5 * (i + 1))
    return darrer


def versio(text):
    m = re.search(r"compendi-v\d+", text)
    return m.group() if m else None


def espera_publicacio(viva, local, intents=10, pausa=30):
    """Pages triga a publicar després d'un push: torna a mirar sw.js durant uns minuts abans d'avisar."""
    for _ in range(intents):
        if viva == local:
            break
        time.sleep(pausa)
        codi, cos = get(WEB + 'sw.js')
        if codi == 200:
            viva = versio(cos) or viva
    return viva


def revisa_web():
    probs = []
    for cami, ha_de_tenir in (('', '<html'), ('data/manual.json', '"cursos"'), ('sw.js', 'compendi-v')):
        codi, cos = get(WEB + cami)
        if codi != 200:
            probs.append(f'`{WEB + cami}` no respon bé (codi {codi or "sense resposta"}{": " + cos[:120] if not codi else ""}).')
        elif ha_de_tenir not in cos:
            probs.append(f'`{WEB + cami}` respon però el contingut no és l\'esperat.')
        elif cami == 'sw.js':
            local = versio((ARREL / 'sw.js').read_text())
            viva = versio(cos)
            if viva and local:
                viva = espera_publicacio(viva, local)
            if viva and local and viva != local:
                probs.append(f'La web publicada és la {viva} però el repositori és a la {local}: '
                             'GitHub Pages no ha publicat l\'últim canvi.')
    return probs


def revisa_videos():
    vids = json.loads((ARREL / 'src' / 'videos.json').read_text())['v']
    probs, ok = [], 0
    for vid, meta in vids.items():
        url = 'https://www.youtube.com/oembed?format=json&url=' + urllib.parse.quote(
            f'https://www.youtube.com/watch?v={vid}', safe='')
        codi, cos = get(url)
        nom = f'«{meta.get("t", "?")}» ({meta.get("a", "?")}, `{vid}`)'
        if codi == 200:
            ok += 1
            try:
                autor = json.loads(cos).get('author_name', '')
            except ValueError:
                autor = ''
            if autor and meta.get('a') and autor != meta['a']:
                probs.append(f'{nom}: ara el publica «{autor}». Comprova que és el mateix vídeo.')
        elif codi in (401, 403):
            probs.append(f'{nom}: el propietari n\'ha desactivat la inserció o l\'ha fet privat (codi {codi}).')
        elif codi in (400, 404):
            probs.append(f'{nom}: el vídeo ja no existeix (codi {codi}).')
        else:
            probs.append(f'{nom}: YouTube no ha respost (codi {codi or "sense resposta"}). Pot ser temporal.')
    return probs, ok, len(vids)


def main():
    web = revisa_web()
    vprob, vok, vtot = revisa_videos()
    linies = ['Revisió automàtica del ' + time.strftime('%d/%m/%Y') + '.', '']
    if web:
        linies += ['**Web**', ''] + [f'- {p}' for p in web] + ['']
    else:
        linies += [f'Web: respon bé ({WEB}).', '']
    if vprob:
        linies += [f'**Vídeos** ({vok} de {vtot} responen)', ''] + [f'- {p}' for p in vprob] + ['']
    else:
        linies += [f'Vídeos: els {vtot} responen.', '']
    INFORME.write_text('\n'.join(linies))
    print('\n'.join(linies))
    return 1 if (web or vprob) else 0


if __name__ == '__main__':
    sys.exit(main())

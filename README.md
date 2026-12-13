# Compendi d'Enginyeria Tèrmica

Carrera tècnica personal d'autoaprenentatge (HVAC): 6 cursos, 20 assignatures, 125 lliçons en català i castellà, glossari, formulari, esquemes SVG, calculadores, repàs espaiat i analitzador de consultes.

Web: https://ffontsere.github.io/compendi/ (GitHub Pages des de `main`, carpeta arrel).

## Editar contingut
- El contingut és a `src/*.json`. Després de canviar-lo: `python3 build.py` regenera `data/manual.json` (no l'editis a mà). El build avisa de lliçons amb menys de 2 preguntes i de respostes correctes molt més llargues que les altres.
- Esquemes: `js/figs-*.js`. Calculadores: `js/sims.js`. Fórmules: `js/formules.js`. Aplicació: `js/app.js`.
- Quan publiquis una versió, augmenta `V` a `sw.js` (`compendi-vN`) perquè els aparells la descarreguin.

## Proves (`dev/`)
- **`python3 dev/proves.py`: passa totes les proves en ordre (uns 2–3 minuts) i surt amb error si alguna falla.** Cal fer-ho abans de cada publicació. `--rapid` fa només el build, la sintaxi, els càlculs i les rutes (1 minut).
  - Ganxo automàtic: `git config core.hooksPath dev/hooks` (un cop per còpia del repositori) i el `git push` no es fa si les proves fallen.
  - GitHub Actions (`.github/workflows/proves.yml`) les torna a passar a cada push i avisa per correu si fallen.
  - També comprova que, si canvien fitxers servits, s'ha pujat la versió `V` de `sw.js`, i que index.html, `sw.js` i `dev/single.py` tenen els mateixos JS.
- `python3 dev/t_calculs.py`: compara les 17 calculadores, els exemples de les fórmules, els generadors de preguntes i Dimensiona amb càlculs de referència fets en Python (propietats de l'aigua, Colebrook…). Si afegeixes una calculadora o una fórmula, cal afegir-hi el cas de prova (la prova ho exigeix).
- `python3 dev/t_rutes.py`: recorre totes les pantalles (lliçons, assignatures, exàmens, glossari, Eines, diagnòstic, vídeos…) al mòbil i al PC, en català i castellà: errors de consola, pantalles buides, NaN, desplaçament horitzontal al mòbil i enllaços interns trencats.
- `python3 dev/single.py`: genera l'HTML únic a `$COMPENDI_OUT` (per defecte `/tmp/compendi-out`).
- `python3 dev/app_test.py`: recorre l'app al mòbil i al PC; ha d'acabar amb `errors []`.
- `python3 dev/fig_lint.py`: revisa tots els esquemes; ha d'acabar amb `0 problemes`.
- `python3 dev/shot.py "file:///…/dev/figs.html#id1,id2" /tmp/x.png 960`: captura d'esquemes.
- Si el Chromium de Playwright no és l'habitual, indica'l amb la variable `CHROME`.

## Serveis
- Assistent: `https://lkn-proxy.ffontsere.workers.dev/api` (Claude Sonnet 5.5, Haiku de reserva, sempre amb `cache_control`).
- Sincronia: `/kv/manual:progress:<nom>` amb la capçalera `X-Auth-Token`; la clau s'enganxa a Ajustos i no es desa enlloc del repositori.

## App de Windows (`desktop/`)
Embolcall Electron de la mateixa PWA, sense tocar l'app web. Serveix els fitxers locals amb l'origen `https://ffontsere.github.io/compendi/`, així funcionen sense connexió el CSP, el service worker, la sincronia i l'assistent (lkn-proxy).
- Instal·lador: GitHub, pestanya Actions, «App de Windows», Run workflow (o etiqueta `desktop-vX.Y.Z`) → Release amb `Compendi-Instal-lador-<versió>.exe` (sense administrador) i `Compendi-Portable-<versió>.exe`.
- Sense signatura de codi: la primera vegada Windows SmartScreen diu «Windows ha protegit el seu PC»; cal prémer «Més informació» i «Executa igualment».
- L'app porta una còpia de la web del moment de la versió: per rebre canvis nous cal generar una versió nova. Les dades (progrés) són locals; la sincronia les passa entre aparells.
- Alternativa més simple: instal·lar la PWA des d'Edge o Chrome (icona d'instal·lar a la barra d'adreces, o Menú, Aplicacions, Instal·la Compendi).
- Prova local: `cd desktop && npm ci && npm start`.

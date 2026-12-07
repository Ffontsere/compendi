# Compendi d'Enginyeria Tèrmica

Carrera tècnica personal d'autoaprenentatge (HVAC): 6 cursos, 20 assignatures, 125 lliçons en català i castellà, glossari, formulari, esquemes SVG, calculadores, repàs espaiat i analitzador de consultes.

Web: https://ffontsere.github.io/compendi/ (GitHub Pages des de `main`, carpeta arrel).

## Editar contingut
- El contingut és a `src/*.json`. Després de canviar-lo: `python3 build.py` regenera `data/manual.json` (no l'editis a mà). El build avisa de lliçons amb menys de 2 preguntes i de respostes correctes molt més llargues que les altres.
- Esquemes: `js/figs-*.js`. Calculadores: `js/sims.js`. Fórmules: `js/formules.js`. Aplicació: `js/app.js`.
- Quan publiquis una versió, augmenta `V` a `sw.js` (`compendi-vN`) perquè els aparells la descarreguin.

## Proves (`dev/`)
- `python3 dev/single.py`: genera l'HTML únic a `$COMPENDI_OUT` (per defecte `/tmp/compendi-out`).
- `python3 dev/app_test.py`: recorre l'app al mòbil i al PC; ha d'acabar amb `errors []`.
- `python3 dev/fig_lint.py`: revisa tots els esquemes; ha d'acabar amb `0 problemes`.
- `python3 dev/shot.py "file:///…/dev/figs.html#id1,id2" /tmp/x.png 960`: captura d'esquemes.
- Si el Chromium de Playwright no és l'habitual, indica'l amb la variable `CHROME`.

## Serveis
- Assistent: `https://lkn-proxy.ffontsere.workers.dev/api` (Claude Sonnet 5.5, Haiku de reserva, sempre amb `cache_control`).
- Sincronia: `/kv/manual:progress:<nom>` amb la capçalera `X-Auth-Token`; la clau s'enganxa a Ajustos i no es desa enlloc del repositori.

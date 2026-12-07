# Compendi d'Enginyeria Tèrmica

Carrera tècnica personal d'autoaprenentatge: 6 cursos, 20 assignatures, 125 lliçons, 196 preguntes, 212 termes, 37 fórmules, 64 gràfics, 17 calculadores, vídeos i analitzador de consultes.

## Publicar a GitHub Pages
1. Crea el repositori **públic i buit** `lkn-manual` al compte Ffontsere.
2. Puja-hi tot el contingut d'aquesta carpeta (excepte `dev/` si vols).
3. Settings → Pages → Branch `main` / carpeta `/ (root)` → Save.
4. En 1–2 minuts: https://ffontsere.github.io/lkn-manual/

## Editar contingut
El contingut és a `src/*.json`. Després de canviar-lo: `python3 build.py` regenera `data/manual.json`.
Quan publiquis una versió nova, canvia `V` a `sw.js` (lkn-manual-v2, v3…) perquè els aparells la descarreguin.

## Peces
- `js/figs-*.js` — gràfics SVG · `js/sims.js` — calculadores · `js/app.js` — aplicació
- Assistent «Pregunta»: lkn-proxy `/api` (Claude Sonnet 5.5, Haiku de reserva, amb cache_control)
- Sincronia: lkn-proxy `/kv/manual:progress:<nom>` amb la clau AUTH_TOKEN (Ajustos)

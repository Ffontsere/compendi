# Compendi d'Enginyeria Tèrmica

PWA **personal** d'en Francesc (no de LKN) per aprendre i consultar conceptes HVAC: carrera de 6 cursos i 20 assignatures amb examen (70 %, 6 crèdits), lliçons ca/es, glossari, formulari, esquemes SVG, calculadores, repàs espaiat i analitzador de consultes. Publicada a https://ffontsere.github.io/compendi/ des de `main`.

**Idioma:** respon sempre en català, curt i directe. L'app és en català amb opció de castellà; llenguatge planer.

## Identitat

- Nom: «Compendi d'Enginyeria Tèrmica» (es: «Compendio de Ingeniería Térmica»), curt «Compendi». Logo «Cinta» (triat el 28/12/2026): C blanca de cinta amb un punt taronja sobre blau; es genera amb `dev/logo/cinta.py` i `dev/icons.py`.
- **Cap logo ni marca de LKN.** No facis servir «CET» (es confon amb el CTE).

## Estructura

- Contingut: `src/carrera.json` + `src/n*.json` + `src/old_*.json` → `python3 build.py` → `data/manual.json`. **No editis `data/manual.json` a mà.** Fes cas dels avisos del build (mínim 2 preguntes per lliçó; la correcta no pot ser clarament més llarga que els distractors).
- Figures: `js/figs-core.js` (helpers) + `js/figs-a.js` (curs 1), `figs-b.js` (curs 2), `figs-c.js` (cursos 3–6). `F.<id>` retorna `{svg, cap}`, viewBox de 460 d'amplada, textos amb `T(ca, es)`.
- `js/sims.js` (calculadores, `SIM.S.<id>`), `js/formules.js` (formulari), `js/gen.js` (preguntes de càlcul), `js/diag.js` (diagnòstic guiat), `js/correu.js` (lector de correus), `js/app.js` (app i rutes).
- Fitxer JS nou: afegeix-lo a `index.html`, a `dev/single.py` i al `SHELL` de `sw.js`.
- `dev/`: proves i eines (`proves.py`, `t_*.py`, `app_test.py`, `fig_lint.py`, `shot.py`, `single.py`, `devenv.py`).

## Regles de disseny

- **Imatge «Cel» (v40, triada per en Francesc el 28/12/2026; el verd antic no li agrada: no hi tornis).** Blau viu #1f5bff sobre blanc, fons #f1f5fd, text #0f1c3f; barra lateral blanca; targetes blanques de radi 14–18 px amb ombra molt suau. Un sol degradat: el bloc de la sessió d'avui. Els colors surten sempre de les variables de `css/app.css` (secció «Cel»). Continua sense emojis, MAJÚSCULES espaiades, separadors «·» a les metadades ni fletxes «→» als botons.
- **Composició «Quadern» (v38, triada per en Francesc):** a partir de 1.000 px, barra lateral amb la navegació i els cursos (`chromeStats`), i barra superior amb on ets, ratxa i lliçons. Sense vores de color a l'esquerra. Lliçó en tres blocs: `.l-main` (text, esquema, equació i exemple), `.rail` (fórmula amb llegenda, per recordar, errors, eina; fix a la dreta des de 1.100 px, després de l'exemple al mòbil) i `.l-more` (calculadora, vídeo, preguntes). Cada esquema porta cartela amb número `curs.ordre` (`figNum`) i la fórmula clau és l'equació (1). El progrés es dibuixa amb una marca per lliçó (`strip`).
- Tipografia: Figtree (interfície i títols; kerning i formes locals desactivats per la «l·l»), IBM Plex Sans dins dels esquemes, Source Serif 4 per llegir (17 px, 68ch, `font-kerning:none` perquè «l·l» no es vegi com «H»), fórmules en serif amb variables en cursiva (`fxHtml`). Plex Mono només per a codi i valors de figures.
- **Esquemes com un plànol tècnic:** canonades sòlides amb fletxa (`P()`); vermell impulsió, blau retorn, verd AFS, taronja ACS, discontinu control; símbols `h.valve`, `h.pump`, `h.radiator`, `h.boiler`, `h.hx`, `h.box`, `h.act`; etiquetes de 10,5–12 px amb `h.lead`; cotes amb `h.dim`; gràfics amb `h.axes`. Cap text tapat per una línia: renderitza i mira la imatge.

## API i dades

- IA via `https://lkn-proxy.ffontsere.workers.dev/api` (només accepta l'origen ffontsere.github.io). **Sempre `cache_control: {type:'ephemeral'}`** als blocs estables (system, índexs, documents llargs). Model `claude-sonnet-5-5`, reserva `claude-haiku-5-5` i `claude-haiku-4-5-20251001`. L'anàlisi de consultes necessita `max_tokens` alt (16000).
- Sincronia: `/kv/manual:progress:<nom>` amb `X-Auth-Token`. El token l'enganxa Francesc a Ajustos. **No busquis ni incrustis mai secrets** (tampoc d'altres repos).
- Consulta per correu (v39): `js/correu.js` llegeix `.msg` (OLE) i `.eml` sense llibreries; `onDrop`/`addFiles` a `app.js`. L'assistent cita fórmules (F…), termes (T…) i calculadores per id; `cleanCase` descarta els ids que no existeixen i desa noms, no índexs. `mask` treu correus i telèfons del text abans d'enviar-lo. Prova: `dev/t_correu.py`.
- Històric de consultes: clau pròpia `/kv/manual:cases:<nom>` (`syncCases`), màxim 300 més les desades; les `loc` no es pugen mai.
- Analitzador de consultes: mai s'inventen codis, preus ni terminis: `[PENDENT: …]`.
- Pendent: l'app és personal però fa servir la clau i el KV de LKN (lkn-proxy). El pla és moure-la a un Worker `ff-` amb `FF_DATA`. No ho facis sense que Francesc ho demani.

## Àudios (Gemini TTS)

- Àudios pregenerats en català, una sola veu: `audio/index.json` (id → fitxer, durada, mida) + `audio/*.mp3`. Ids: `L:<lliçó>`, `Q:<lliçó>.<i>`, `A:<lliçó>.<i>`. `js/audio.js` (`window.AUD`) els carrega i els descarrega al mòbil (Cache API `compendi-audio`, fora del service worker); `veu.js` els reprodueix i, si un clip falta o falla, torna a la veu del navegador.
- El text de cada àudio surt de l'app: `window.AUDIO_SCRIPT()` (`app.js`, reutilitza `VEU.words`). **Si canvies el text d'una lliçó o pregunta, o `VEU.words`, el workflow «Àudios» regenera el clip afectat** (hash de text+veu+model+estil).
- `dev/audio_script.py` extreu el text; `dev/audio_gen.py` crida Gemini (secret `GEMINI_API_KEY` a GitHub Actions, mai al xat ni al repo). Límits: 100 peticions per dia (comptades a l'índex) i `max_usd`. `audio/config.json` (veu, model, `max_usd`) activa la generació diària; sense ell, el workflow no genera res.
- Preus verificats (aistudio.google.com/docs/pricing): flash-tts 0,50 $ entrada / 9 $ sortida per milió de tokens, flash-lite-tts 0,50 / 6 $; sortida 25 tokens/s; **tot es duplica l'1/1/2027**. Prova: `dev/t_audio.py` (API i Audio falsos).

## Normativa

No canviïs cap valor normatiu sense font oficial (BOE, text consolidat). Comprovats el 7/12/2026: RD 487/2022 (acumulació ≥ 60 °C, punts terminals i retorn > 50 °C, xoc 70 °C, legionel·la 20–50 °C, òptim 35–37 °C); RITE art. 15 (> 70 kW projecte, 5–70 kW memòria tècnica); RITE IT 1.1.4.1.2 (hivern 21–23 °C, estiu 23–25 °C); RD 736/2020 (lectura remota dels existents abans de l'1/1/2027).

## Com fer un canvi

Ganxos de Claude Code (`.claude/settings.json` + `.claude/hooks/`): aturen commits a `main` i commits amb secrets, bloquegen l'edició a mà de `data/manual.json`, passen `node --check` a cada edició i recorden pujar `V` a `sw.js`.

1. Branca nova, mai directament a `main`. Mostra el diff abans del commit.
2. Contingut: edita `src/` i `python3 build.py`. Sintaxi: `for f in js/*.js sw.js; do node --check $f; done`.
3. Figures: `python3 dev/fig_crop.py` (recalcula el retall del blanc) i `python3 dev/fig_lint.py` → «0 problemes»; després `dev/shot.py` i mira la imatge.
4. Calculadora, fórmula o generador nou: afegeix-ne el cas conegut a `dev/t_calculs.py` (comprova l'exemple fent el càlcul).
5. Puja `V` a `sw.js` (`compendi-vN`) si canvien fitxers servits.
6. **`python3 dev/proves.py` ha d'acabar amb «TOTES LES PROVES CORRECTES».** Ganxo local: `git config core.hooksPath dev/hooks`. GitHub Actions («Proves») les repeteix a cada push.
7. Vídeos: comprova amb `https://www.youtube.com/oembed?url=…&format=json` que existeixen i tracten el tema.
8. PR amb un resum curt. Si alguna prova no s'ha pogut fer, digues-ho.

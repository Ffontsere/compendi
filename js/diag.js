/* Diagnòstic guiat: arbres de preguntes per a avaries habituals.
   DIAG.list = [{ id, t:[ca,es], s:[ca,es], start, n:{ id: pregunta | resultat } }]
   pregunta: { q:[ca,es], o:[[ca,es,següent], …] }
   resultat: { r:[ca,es], c:[[ca,es], …] (comprovacions en ordre), l:[lliçons] } */
(function () {
  'use strict';
  var L = [];

  L.push({ id: 'escalfa', t: ['Un circuit o un emissor no escalfa', 'Un circuito o un emisor no calienta'], s: ['Radiadors, fan-coils o terra radiant freds o tebis.', 'Radiadores, fan-coils o suelo radiante fríos o tibios.'], start: 'n0', n: {
    n0: { q: ['Què passa exactament?', '¿Qué pasa exactamente?'], o: [
      ['No escalfa cap emissor del circuit', 'No calienta ningún emisor del circuito', 'tots'],
      ['N’hi ha que escalfen i d’altres no', 'Algunos calientan y otros no', 'alguns'],
      ['L’emissor escalfa només en part', 'El emisor calienta solo en parte', 'part']] },
    tots: { q: ['A la sortida de la font de calor (caldera, bomba de calor, intercanviador), la impulsió és calenta?', 'A la salida de la fuente de calor (caldera, bomba de calor, intercambiador), ¿la impulsión está caliente?'], o: [
      ['No, la impulsió ja surt freda', 'No, la impulsión ya sale fría', 'r_font'],
      ['Sí, però la bomba del circuit no funciona', 'Sí, pero la bomba del circuito no funciona', 'r_bomba'],
      ['Sí i la bomba funciona, però el retorn torna fred', 'Sí y la bomba funciona, pero el retorno vuelve frío', 'r_noflux']] },
    alguns: { q: ['Quins són els que no escalfen?', '¿Cuáles son los que no calientan?'], o: [
      ['Els més llunyans de la bomba', 'Los más lejanos de la bomba', 'r_equil'],
      ['Els de les plantes de dalt', 'Los de las plantas altas', 'r_aire'],
      ['Uns quants concrets, sense cap patró', 'Unos cuantos concretos, sin patrón', 'r_local']] },
    part: { q: ['On és fred l’emissor?', '¿Dónde está frío el emisor?'], o: [
      ['A la part de dalt', 'En la parte de arriba', 'r_aire'],
      ['A la part de baix (o al final del circuit)', 'En la parte de abajo (o al final del circuito)', 'r_cabal']] },
    r_font: { r: ['El problema és a la producció', 'El problema está en la producción'], c: [
      ['Mira si la font té demanda: consigna, horari, termòstat i curva de compensació.', 'Mira si la fuente tiene demanda: consigna, horario, termostato y curva de compensación.'],
      ['Revisa alarmes i bloquejos de la caldera o de la bomba de calor (pressió mínima, flama, alta pressió del refrigerant).', 'Revisa alarmas y bloqueos de la caldera o de la bomba de calor (presión mínima, llama, alta presión del refrigerante).'],
      ['En una subestació: comprova que la vàlvula de control del primari obre i que el primari arriba calent i amb pressió diferencial.', 'En una subestación: comprueba que la válvula de control del primario abre y que el primario llega caliente y con presión diferencial.'],
      ['Comprova la sonda d’impulsió: si llegeix més del que hi ha, el regulador tanca.', 'Comprueba la sonda de impulsión: si lee más de lo que hay, el regulador cierra.']], l: ['pr1', 'p9', 'p2', 'se3'] },
    r_bomba: { r: ['La bomba no fa circular l’aigua', 'La bomba no hace circular el agua'], c: [
      ['Té tensió i ordre de marxa? Mira el relé, el guardamotor i la senyal de la regulació.', '¿Tiene tensión y orden de marcha? Mira el relé, el guardamotor y la señal de la regulación.'],
      ['Mira la pantalla o el LED de la bomba: alarma de bloqueig, marxa en sec o sobretemperatura.', 'Mira la pantalla o el LED de la bomba: alarma de bloqueo, marcha en seco o sobretemperatura.'],
      ['Si ha estat aturada molt temps, pot tenir el rotor enganxat.', 'Si ha estado parada mucho tiempo, puede tener el rotor pegado.'],
      ['Pots seguir aquest cas amb el diagnòstic «La bomba fa soroll o no mou aigua».', 'Puedes seguir este caso con el diagnóstico «La bomba hace ruido o no mueve agua».']], l: ['b4', 'el5', 'el6'] },
    r_noflux: { r: ['Hi ha calor, però no arriba cabal als emissors', 'Hay calor, pero no llega caudal a los emisores'], c: [
      ['Vàlvules de tall tancades o mig tancades, sobretot després d’una reparació.', 'Válvulas de corte cerradas o medio cerradas, sobre todo después de una reparación.'],
      ['Vàlvula de zona o de 2/3 vies: l’actuador rep senyal i es mou? Mira si és NC o NO.', 'Válvula de zona o de 2/3 vías: ¿el actuador recibe señal y se mueve? Mira si es NC o NA.'],
      ['Filtre o desfangador colmatat: mesura la Δp abans i després.', 'Filtro o desfangador colmatado: mide la Δp antes y después.'],
      ['Separador hidràulic o bypass que fa curtcircuit: el cabal torna a la font sense passar pels emissors.', 'Separador hidráulico o bypass que hace cortocircuito: el caudal vuelve a la fuente sin pasar por los emisores.'],
      ['Aire al circuit: purga als punts alts.', 'Aire en el circuito: purga en los puntos altos.']], l: ['v1', 'v6', 'h10', 'h11', 'pi5'] },
    r_equil: { r: ['Circuit desequilibrat', 'Circuito desequilibrado'], c: [
      ['Confirma-ho: als emissors propers el salt tèrmic és petit (els passa massa cabal) i als llunyans és gran (en reben poc).', 'Confírmalo: en los emisores cercanos el salto térmico es pequeño (les pasa demasiado caudal) y en los lejanos es grande (reciben poco).'],
      ['Mira si hi ha vàlvules d’equilibrat o PICV i si estan ajustades al cabal de disseny.', 'Mira si hay válvulas de equilibrado o PICV y si están ajustadas al caudal de diseño.'],
      ['Comprova que la bomba dona la pressió necessària per al circuit més desfavorable.', 'Comprueba que la bomba da la presión necesaria para el circuito más desfavorable.'],
      ['Solució ràpida per provar: tanca una mica els detentors dels emissors propers i mira si els llunyans milloren.', 'Solución rápida para probar: cierra un poco los detentores de los emisores cercanos y mira si los lejanos mejoran.']], l: ['v3', 'v5', 'h4', 'pi4'] },
    r_aire: { r: ['Aire o pressió insuficient', 'Aire o presión insuficiente'], c: [
      ['Mira la pressió en fred al manòmetre: ha de ser més alta que l’alçada de la instal·lació més un marge.', 'Mira la presión en frío en el manómetro: debe ser mayor que la altura de la instalación más un margen.'],
      ['Purga els emissors i els punts alts. Si torna a sortir aire, hi ha una entrada d’aire o falta un separador de microbombolles.', 'Purga los emisores y los puntos altos. Si vuelve a salir aire, hay una entrada de aire o falta un separador de microburbujas.'],
      ['Comprova la pre-càrrega del vas d’expansió.', 'Comprueba la precarga del vaso de expansión.']], l: ['h2', 'f1', 'h11', 'h12'] },
    r_local: { r: ['Problema als emissors concrets', 'Problema en los emisores concretos'], c: [
      ['Capçal termostàtic o actuador encallat: treu-lo i mira si la vàlvula obre.', 'Cabezal termostático o actuador atascado: quítalo y mira si la válvula abre.'],
      ['Detentor tancat o mal ajustat.', 'Detentor cerrado o mal ajustado.'],
      ['Aire a l’emissor: purga.', 'Aire en el emisor: purga.'],
      ['Si és un fan-coil: filtre d’aire brut, ventilador, i que la vàlvula rebi senyal.', 'Si es un fan-coil: filtro de aire sucio, ventilador, y que la válvula reciba señal.']], l: ['t1', 't2', 'v6'] },
    r_cabal: { r: ['Cabal baix a l’emissor', 'Caudal bajo en el emisor'], c: [
      ['Mesura impulsió i retorn: si el salt tèrmic és molt més gran que el de disseny, hi passa poc cabal.', 'Mide impulsión y retorno: si el salto térmico es mucho mayor que el de diseño, pasa poco caudal.'],
      ['Obre una mica el detentor o la vàlvula d’equilibrat i mira si millora.', 'Abre un poco el detentor o la válvula de equilibrado y mira si mejora.'],
      ['En terra radiant: mira els cabalímetres del col·lector i que els circuits no siguin massa llargs.', 'En suelo radiante: mira los caudalímetros del colector y que los circuitos no sean demasiado largos.'],
      ['Si l’emissor és de baixa temperatura, una mica de diferència entre dalt i baix és normal.', 'Si el emisor es de baja temperatura, algo de diferencia entre arriba y abajo es normal.']], l: ['h1', 'em1', 't2', 'v3'] }
  } });

  L.push({ id: 'acs', t: ['No arriba prou aigua calenta sanitària', 'No llega suficiente agua caliente sanitaria'], s: ['ACS que no arriba a la temperatura, que s’acaba o que tarda.', 'ACS que no llega a la temperatura, que se acaba o que tarda.'], start: 'n0', n: {
    n0: { q: ['Com es produeix l’ACS?', '¿Cómo se produce el ACS?'], o: [
      ['Instantània (subestació, intercanviador de plaques)', 'Instantánea (subestación, intercambiador de placas)', 'inst'],
      ['Amb acumulació (dipòsit)', 'Con acumulación (depósito)', 'acum']] },
    inst: { q: ['Què passa?', '¿Qué pasa?'], o: [
      ['No arriba mai a la temperatura', 'No llega nunca a la temperatura', 'inst_t'],
      ['La temperatura puja i baixa (oscil·la)', 'La temperatura sube y baja (oscila)', 'r_osc'],
      ['Tarda molt a sortir calenta als punts lluny', 'Tarda mucho en salir caliente en los puntos lejanos', 'r_recirc']] },
    inst_t: { q: ['El primari arriba a l’intercanviador a la temperatura de disseny?', '¿El primario llega al intercambiador a la temperatura de diseño?'], o: [
      ['No, arriba fred o just', 'No, llega frío o justo', 'r_primari'],
      ['Sí, el primari arriba bé', 'Sí, el primario llega bien', 'r_plaques']] },
    acum: { q: ['Què passa?', '¿Qué pasa?'], o: [
      ['S’acaba en les hores de més consum', 'Se acaba en las horas de más consumo', 'r_volum'],
      ['El dipòsit no arriba a la consigna', 'El depósito no llega a la consigna', 'r_carrega'],
      ['Tarda molt a sortir calenta als punts lluny', 'Tarda mucho en salir caliente en los puntos lejanos', 'r_recirc']] },
    r_osc: { r: ['Regulació inestable', 'Regulación inestable'], c: [
      ['Mira el temps de maniobra de l’actuador: per a ACS instantània cal un actuador ràpid.', 'Mira el tiempo de maniobra del actuador: para ACS instantánea hace falta un actuador rápido.'],
      ['Vàlvula sobredimensionada (Kvs massa gran): regula amb molt poca obertura i oscil·la.', 'Válvula sobredimensionada (Kvs demasiado grande): regula con muy poca apertura y oscila.'],
      ['Pressió diferencial del primari massa alta o variable: cal un regulador de Δp o una PICV.', 'Presión diferencial del primario demasiado alta o variable: hace falta un regulador de Δp o una PICV.'],
      ['Ajust del PID: guany massa alt.', 'Ajuste del PID: ganancia demasiado alta.']], l: ['v2', 'v4', 'v6', 'co2', 'p2'] },
    r_primari: { r: ['Falta energia al primari', 'Falta energía en el primario'], c: [
      ['Mesura la temperatura d’impulsió del primari a l’entrada de l’habitatge o de la subestació.', 'Mide la temperatura de impulsión del primario en la entrada de la vivienda o subestación.'],
      ['Mira si hi ha pressió diferencial disponible: si és massa baixa, la vàlvula oberta del tot no deixa passar prou cabal.', 'Mira si hay presión diferencial disponible: si es demasiado baja, la válvula abierta del todo no deja pasar suficiente caudal.'],
      ['Filtre del primari brut.', 'Filtro del primario sucio.'],
      ['En xarxa de calor: pregunta a l’operador la temperatura i la Δp que garanteix en aquell punt.', 'En red de calor: pregunta al operador la temperatura y la Δp que garantiza en ese punto.']], l: ['p1', 'p2', 'xc1', 'v4'] },
    r_plaques: { r: ['Problema a l’intercanviador o al control', 'Problema en el intercambiador o en el control'], c: [
      ['Consigna d’ACS i sonda: comprova que la sonda llegeix bé i és a prop de la sortida.', 'Consigna de ACS y sonda: comprueba que la sonda lee bien y está cerca de la salida.'],
      ['Vàlvula de control: obre del tot quan hi ha demanda?', 'Válvula de control: ¿abre del todo cuando hay demanda?'],
      ['Intercanviador amb calç: el retorn del primari torna massa calent i la sortida d’ACS no arriba.', 'Intercambiador con cal: el retorno del primario vuelve demasiado caliente y la salida de ACS no llega.'],
      ['Cabal d’ACS més alt que el de disseny: compara el cabal real amb la potència de la subestació.', 'Caudal de ACS mayor que el de diseño: compara el caudal real con la potencia de la subestación.']], l: ['p6', 'p3', 'se3', 'p2'] },
    r_recirc: { r: ['Recirculació insuficient', 'Recirculación insuficiente'], c: [
      ['Hi ha circuit de recirculació? Sense recirculació, l’aigua de la canonada es refreda i s’ha de buidar abans que surti calenta.', '¿Hay circuito de recirculación? Sin recirculación, el agua de la tubería se enfría y hay que vaciarla antes de que salga caliente.'],
      ['Mira que la bomba de recirculació funcioni i que el retorn de recirculació arribi calent.', 'Mira que la bomba de recirculación funcione y que el retorno de recirculación llegue caliente.'],
      ['Equilibrat dels ramals de recirculació: els llunyans es queden sense cabal.', 'Equilibrado de los ramales de recirculación: los lejanos se quedan sin caudal.'],
      ['Aïllament de les canonades.', 'Aislamiento de las tuberías.']], l: ['p5', 'p4', 'tc2'] },
    r_volum: { r: ['Volum o potència insuficients per al consum', 'Volumen o potencia insuficientes para el consumo'], c: [
      ['Compara el consum punta real amb el volum del dipòsit i la potència de recuperació.', 'Compara el consumo punta real con el volumen del depósito y la potencia de recuperación.'],
      ['Calcula el temps d’escalfament: t = V · 1,163 · ΔT / (1.000 · P). Si és més llarg que el temps entre puntes, no dona.', 'Calcula el tiempo de calentamiento: t = V · 1,163 · ΔT / (1.000 · P). Si es más largo que el tiempo entre puntas, no da.'],
      ['Comprova que la prioritat d’ACS funciona.', 'Comprueba que la prioridad de ACS funciona.'],
      ['Un dipòsit molt estratificat o mal connectat (entrada i sortida a prop) dona menys aigua útil.', 'Un depósito muy estratificado o mal conectado (entrada y salida cerca) da menos agua útil.']], l: ['ac1', 'p3', 'p5'] },
    r_carrega: { r: ['El dipòsit no es carrega bé', 'El depósito no se carga bien'], c: [
      ['Bomba de càrrega o vàlvula de 3 vies: funcionen quan el dipòsit demana?', 'Bomba de carga o válvula de 3 vías: ¿funcionan cuando el depósito pide?'],
      ['Temperatura de primari: per escalfar el dipòsit a la consigna, el primari ha d’anar uns graus per sobre.', 'Temperatura de primario: para calentar el depósito a la consigna, el primario debe ir unos grados por encima.'],
      ['Serpentí o intercanviador amb calç.', 'Serpentín o intercambiador con cal.'],
      ['Amb bomba de calor: mira la temperatura màxima que pot donar la màquina.', 'Con bomba de calor: mira la temperatura máxima que puede dar la máquina.']], l: ['p3', 'p4', 'p9', 'se3'] }
  } });

  L.push({ id: 'pressio', t: ['La pressió del circuit baixa o puja', 'La presión del circuito baja o sube'], s: ['Cal omplir sovint, salta la vàlvula de seguretat o el manòmetre balla.', 'Hay que llenar a menudo, salta la válvula de seguridad o el manómetro baila.'], start: 'n0', n: {
    n0: { q: ['Què veus al manòmetre?', '¿Qué ves en el manómetro?'], o: [
      ['Baixa i s’ha d’omplir sovint', 'Baja y hay que llenar a menudo', 'baixa'],
      ['Puja molt en escalfar i goteja o salta la vàlvula de seguretat', 'Sube mucho al calentar y gotea o salta la válvula de seguridad', 'r_vas'],
      ['Canvia molt quan arrenca o para la bomba', 'Cambia mucho cuando arranca o para la bomba', 'r_neutre']] },
    baixa: { q: ['Hi ha fuites visibles o la vàlvula de seguretat goteja?', '¿Hay fugas visibles o la válvula de seguridad gotea?'], o: [
      ['Hi ha fuites visibles', 'Hay fugas visibles', 'r_fuita'],
      ['Goteja la vàlvula de seguretat', 'Gotea la válvula de seguridad', 'r_vas'],
      ['No es veu res', 'No se ve nada', 'r_oculta']] },
    r_fuita: { r: ['Fuita a la instal·lació', 'Fuga en la instalación'], c: [
      ['Repara la fuita i omple fins a la pressió en fred de disseny.', 'Repara la fuga y llena hasta la presión en frío de diseño.'],
      ['Purga després d’omplir: l’aigua nova porta aire.', 'Purga después de llenar: el agua nueva lleva aire.'],
      ['Si s’omple molt sovint, l’aigua nova porta oxigen i calç: mira la qualitat de l’aigua i el filtre.', 'Si se llena muy a menudo, el agua nueva lleva oxígeno y cal: mira la calidad del agua y el filtro.']], l: ['h11', 'h2'] },
    r_vas: { r: ['El vas d’expansió no absorbeix la dilatació', 'El vaso de expansión no absorbe la dilatación'], c: [
      ['Aïlla el vas, buida’l pel costat de l’aigua i mesura la pre-càrrega amb un manòmetre a la vàlvula d’aire.', 'Aísla el vaso, vacíalo por el lado del agua y mide la precarga con un manómetro en la válvula de aire.'],
      ['Pre-càrrega orientativa: alçada estàtica en mca / 10 + 0,3 bar. Si és molt baixa, el vas està ple d’aigua.', 'Precarga orientativa: altura estática en mca / 10 + 0,3 bar. Si es muy baja, el vaso está lleno de agua.'],
      ['Membrana trencada: si surt aigua per la vàlvula d’aire, cal canviar el vas.', 'Membrana rota: si sale agua por la válvula de aire, hay que cambiar el vaso.'],
      ['Comprova que el volum del vas és suficient per al volum d’aigua i les temperatures.', 'Comprueba que el volumen del vaso es suficiente para el volumen de agua y las temperaturas.'],
      ['Vàlvula d’omplir automàtica que passa: la pressió en fred ja és massa alta.', 'Válvula de llenado automática que pasa: la presión en frío ya es demasiado alta.']], l: ['h12', 'h7', 'v9', 'nr2'] },
    r_neutre: { r: ['Vas d’expansió mal connectat (punt neutre)', 'Vaso de expansión mal conectado (punto neutro)'], c: [
      ['El vas ha d’anar connectat a l’aspiració de la bomba. Si va a la impulsió, la pressió a l’aspiració baixa quan arrenca.', 'El vaso debe ir conectado a la aspiración de la bomba. Si va en la impulsión, la presión en la aspiración baja cuando arranca.'],
      ['Mira que no hi hagi cap vàlvula tancada entre el vas i el circuit.', 'Mira que no haya ninguna válvula cerrada entre el vaso y el circuito.'],
      ['Pressió massa baixa a l’aspiració: risc de cavitació i d’entrada d’aire als punts alts.', 'Presión demasiado baja en la aspiración: riesgo de cavitación y de entrada de aire en los puntos altos.']], l: ['h7', 'h12'] },
    r_oculta: { r: ['Fuita oculta', 'Fuga oculta'], c: [
      ['Purgadors automàtics que perden aigua.', 'Purgadores automáticos que pierden agua.'],
      ['Intercanviador foradat: l’aigua passa a un altre circuit (mira si puja la pressió de l’altre costat).', 'Intercambiador perforado: el agua pasa a otro circuito (mira si sube la presión del otro lado).'],
      ['Canonades encastades o terra radiant: aïlla trams tancant vàlvules i mira quin perd pressió.', 'Tuberías empotradas o suelo radiante: aísla tramos cerrando válvulas y mira cuál pierde presión.'],
      ['Desguàs de la vàlvula de seguretat connectat a un embut: pot gotejar sense que es vegi.', 'Desagüe de la válvula de seguridad conectado a un embudo: puede gotear sin que se vea.']], l: ['p6', 'v9', 'h12'] }
  } });

  L.push({ id: 'bomba', t: ['La bomba fa soroll o no mou aigua', 'La bomba hace ruido o no mueve agua'], s: ['Soroll, vibracions o bomba que no dona cabal.', 'Ruido, vibraciones o bomba que no da caudal.'], start: 'n0', n: {
    n0: { q: ['Què passa?', '¿Qué pasa?'], o: [
      ['Fa soroll de grava dins la bomba', 'Hace ruido de grava dentro de la bomba', 'r_cav'],
      ['Xiulen les vàlvules o els emissors', 'Silban las válvulas o los emisores', 'r_dp'],
      ['No gira', 'No gira', 'nogira'],
      ['Gira, però no hi ha cabal', 'Gira, pero no hay caudal', 'r_sense']] },
    nogira: { q: ['Té tensió i ordre de marxa?', '¿Tiene tensión y orden de marcha?'], o: [
      ['No', 'No', 'r_elec'],
      ['Sí', 'Sí', 'r_bloc']] },
    r_cav: { r: ['Cavitació o aire', 'Cavitación o aire'], c: [
      ['Pressió a l’aspiració massa baixa: mira la pressió del circuit i on va connectat el vas.', 'Presión en la aspiración demasiado baja: mira la presión del circuito y dónde va conectado el vaso.'],
      ['Aigua molt calenta a l’aspiració: com més calenta, més pressió cal per no cavitar.', 'Agua muy caliente en la aspiración: cuanto más caliente, más presión hace falta para no cavitar.'],
      ['Aire: purga el cos de la bomba i els punts alts.', 'Aire: purga el cuerpo de la bomba y los puntos altos.']], l: ['h7', 'b2', 'h11'] },
    r_dp: { r: ['Massa pressió diferencial', 'Demasiada presión diferencial'], c: [
      ['La bomba dona més alçada de la que cal: baixa la consigna o passa a mode de pressió proporcional.', 'La bomba da más altura de la necesaria: baja la consigna o pasa a modo de presión proporcional.'],
      ['Quan les vàlvules tanquen, la Δp puja: un regulador de Δp o PICV ho evita.', 'Cuando las válvulas cierran, la Δp sube: un regulador de Δp o PICV lo evita.'],
      ['Velocitat de l’aigua massa alta en algun tram (més de 1,5–2 m/s).', 'Velocidad del agua demasiado alta en algún tramo (más de 1,5–2 m/s).']], l: ['h5', 'v4', 'v5', 'f2'] },
    r_elec: { r: ['Problema elèctric o de control', 'Problema eléctrico o de control'], c: [
      ['Magnetotèrmic o guardamotor disparat.', 'Magnetotérmico o guardamotor disparado.'],
      ['Ordre de marxa: relé de la regulació, contacte sec o senyal 0–10 V a zero.', 'Orden de marcha: relé de la regulación, contacto seco o señal 0–10 V a cero.'],
      ['Mira si està en mode extern i si l’entrada d’aturada externa està activa.', 'Mira si está en modo externo y si la entrada de paro externo está activa.']], l: ['b4', 'el5', 'el6', 'v7'] },
    r_bloc: { r: ['Bomba bloquejada o avariada', 'Bomba bloqueada o averiada'], c: [
      ['Mira l’alarma a la pantalla o al LED.', 'Mira la alarma en la pantalla o el LED.'],
      ['Rotor enganxat per calç o brutícia després d’una aturada llarga: algunes bombes tenen un cargol per desbloquejar-lo.', 'Rotor pegado por cal o suciedad después de un paro largo: algunas bombas tienen un tornillo para desbloquearlo.'],
      ['Si s’enganxa sovint, cal un desfangador i revisar la qualitat de l’aigua.', 'Si se pega a menudo, hace falta un desfangador y revisar la calidad del agua.']], l: ['b1', 'h11'] },
    r_sense: { r: ['La bomba gira però no fa circular', 'La bomba gira pero no hace circular'], c: [
      ['Vàlvules tancades a l’aspiració o a la impulsió.', 'Válvulas cerradas en la aspiración o la impulsión.'],
      ['Aire al cos de la bomba: purga.', 'Aire en el cuerpo de la bomba: purga.'],
      ['Sentit de gir invertit en una bomba trifàsica: intercanvia dues fases.', 'Sentido de giro invertido en una bomba trifásica: intercambia dos fases.'],
      ['Bombes en paral·lel sense vàlvula de retenció: l’aigua torna per la bomba aturada.', 'Bombas en paralelo sin válvula de retención: el agua vuelve por la bomba parada.']], l: ['bo1', 'el3', 'v9', 'h4'] }
  } });

  L.push({ id: 'bus', t: ['El bus de comunicacions no respon', 'El bus de comunicaciones no responde'], s: ['Modbus, M-Bus o BACnet: equips que no contesten o valors estranys.', 'Modbus, M-Bus o BACnet: equipos que no contestan o valores extraños.'], start: 'n0', n: {
    n0: { q: ['Què passa?', '¿Qué pasa?'], o: [
      ['No respon cap equip', 'No responde ningún equipo', 'cap'],
      ['Responen alguns equips i d’altres no', 'Responden algunos equipos y otros no', 'r_alguns'],
      ['Respon, però els valors no tenen sentit', 'Responde, pero los valores no tienen sentido', 'r_valors']] },
    cap: { q: ['Quin bus és?', '¿Qué bus es?'], o: [
      ['RS-485 (Modbus RTU, BACnet MS/TP)', 'RS-485 (Modbus RTU, BACnet MS/TP)', 'r_485'],
      ['M-Bus', 'M-Bus', 'r_mbus'],
      ['IP (Modbus TCP, BACnet/IP)', 'IP (Modbus TCP, BACnet/IP)', 'r_ip']] },
    r_485: { r: ['Cap equip respon al bus RS-485', 'Ningún equipo responde en el bus RS-485'], c: [
      ['Paràmetres iguals al mestre i als esclaus: velocitat, paritat i bits d’stop.', 'Parámetros iguales en el maestro y los esclavos: velocidad, paridad y bits de stop.'],
      ['A/B o D+/D−: alguns fabricants ho inverteixen. Prova de creuar-los.', 'A/B o D+/D−: algunos fabricantes lo invierten. Prueba a cruzarlos.'],
      ['Mesura la tensió entre A i B en repòs: si és 0 V, no hi ha polarització o el bus està curtcircuitat.', 'Mide la tensión entre A y B en reposo: si es 0 V, no hay polarización o el bus está cortocircuitado.'],
      ['Terminació de 120 Ω només als dos extrems.', 'Terminación de 120 Ω solo en los dos extremos.'],
      ['Al convertidor o a la passarel·la, mira que el port i el protocol configurats siguin els correctes.', 'En el convertidor o la pasarela, mira que el puerto y el protocolo configurados sean los correctos.']], l: ['c1', 'c2', 'c9', 'c5'] },
    r_mbus: { r: ['Cap comptador respon al M-Bus', 'Ningún contador responde en el M-Bus'], c: [
      ['Mesura la tensió del bus als borns del comptador (el mestre alimenta el bus).', 'Mide la tensión del bus en los bornes del contador (el maestro alimenta el bus).'],
      ['Mira que el mestre admeti el nombre de comptadors (càrregues unitàries) connectats.', 'Mira que el maestro admita el número de contadores (cargas unitarias) conectados.'],
      ['Velocitat: molts comptadors surten a 2.400 bit/s, però n’hi ha a 300 o a 9.600.', 'Velocidad: muchos contadores salen a 2.400 bit/s, pero los hay a 300 o a 9.600.'],
      ['Prova amb l’adreça secundària (número de sèrie) si la primària no és coneguda.', 'Prueba con la dirección secundaria (número de serie) si la primaria no es conocida.']], l: ['c7', 'e7', 'c9'] },
    r_ip: { r: ['L’equip IP no respon', 'El equipo IP no responde'], c: [
      ['Fes ping a l’adreça: si no respon, revisa IP, màscara i passarel·la, i que estiguin a la mateixa xarxa.', 'Haz ping a la dirección: si no responde, revisa IP, máscara y puerta de enlace, y que estén en la misma red.'],
      ['Port: Modbus TCP 502, BACnet/IP UDP 47808. Un tallafoc pot bloquejar-los.', 'Puerto: Modbus TCP 502, BACnet/IP UDP 47808. Un cortafuegos puede bloquearlos.'],
      ['En Modbus TCP cap a una passarel·la: l’identificador d’unitat ha de ser l’adreça de l’esclau RS-485.', 'En Modbus TCP hacia una pasarela: el identificador de unidad debe ser la dirección del esclavo RS-485.'],
      ['Dues màquines amb la mateixa IP fan que la comunicació vagi i vingui.', 'Dos máquinas con la misma IP hacen que la comunicación vaya y venga.']], l: ['c5', 'c6', 'c11'] },
    r_alguns: { r: ['Només fallen alguns equips', 'Solo fallan algunos equipos'], c: [
      ['Adreces duplicades: dos equips amb la mateixa adreça es tapen l’un a l’altre.', 'Direcciones duplicadas: dos equipos con la misma dirección se tapan uno al otro.'],
      ['Un equip amb una velocitat o paritat diferent.', 'Un equipo con una velocidad o paridad diferente.'],
      ['Mira on comencen a fallar: un tall o un born fluix a partir d’aquell punt.', 'Mira dónde empiezan a fallar: un corte o un borne flojo a partir de ese punto.'],
      ['Derivacions o topologia en estrella: el bus ha d’anar en cadena.', 'Derivaciones o topología en estrella: el bus debe ir en cadena.']], l: ['c1', 'c9', 'c2'] },
    r_valors: { r: ['La lectura és bona, però mal interpretada', 'La lectura es buena, pero mal interpretada'], c: [
      ['Tipus de dada: enter de 16 bits, de 32 bits o coma flotant.', 'Tipo de dato: entero de 16 bits, de 32 bits o coma flotante.'],
      ['Ordre de paraules en els valors de 32 bits: si surt un número enorme, prova a intercanviar-les.', 'Orden de palabras en los valores de 32 bits: si sale un número enorme, prueba a intercambiarlas.'],
      ['Desplaçament d’1 a l’adreça del registre (comptar des de 0 o des d’1).', 'Desplazamiento de 1 en la dirección del registro (contar desde 0 o desde 1).'],
      ['Escala i unitats: el valor pot venir multiplicat per 10, 100 o en Wh en lloc de kWh.', 'Escala y unidades: el valor puede venir multiplicado por 10, 100 o en Wh en lugar de kWh.']], l: ['c3', 'c4'] }
  } });

  L.push({ id: 'comptador', t: ['El comptador d’energia mesura malament', 'El contador de energía mide mal'], s: ['Energia a zero, negativa o que no quadra.', 'Energía a cero, negativa o que no cuadra.'], start: 'n0', n: {
    n0: { q: ['Què veus?', '¿Qué ves?'], o: [
      ['Hi ha cabal, però l’energia és zero o negativa', 'Hay caudal, pero la energía es cero o negativa', 'r_sondes'],
      ['El cabal és zero o salta', 'El caudal es cero o salta', 'r_cabal'],
      ['Mesura, però el valor no quadra amb el que s’espera', 'Mide, pero el valor no cuadra con lo esperado', 'r_quadra']] },
    r_sondes: { r: ['Problema de sondes', 'Problema de sondas'], c: [
      ['Sondes intercanviades: la d’impulsió ha d’anar a la impulsió.', 'Sondas intercambiadas: la de impulsión debe ir en la impulsión.'],
      ['Comptador configurat per a calor muntat en un circuit de fred, o al revés.', 'Contador configurado para calor montado en un circuito de frío, o al revés.'],
      ['Sondes mal introduïdes a la beina o sense contacte: les dues han de llegir bé i de la mateixa manera.', 'Sondas mal introducidas en la vaina o sin contacto: las dos deben leer bien y de la misma manera.'],
      ['El cabalímetre ha d’anar al costat (impulsió o retorn) per al qual està configurat.', 'El caudalímetro debe ir en el lado (impulsión o retorno) para el que está configurado.']], l: ['e3', 'e1', 'se3'] },
    r_cabal: { r: ['Problema de cabal', 'Problema de caudal'], c: [
      ['Aire al cabalímetre: no el posis en un punt alt.', 'Aire en el caudalímetro: no lo pongas en un punto alto.'],
      ['Sentit de la fletxa del cabalímetre.', 'Sentido de la flecha del caudalímetro.'],
      ['Cabal per sota del mínim (qi) del comptador: un comptador massa gran no mesura els cabals petits.', 'Caudal por debajo del mínimo (qi) del contador: un contador demasiado grande no mide los caudales pequeños.'],
      ['Trams rectes i filtre davant del cabalímetre segons el fabricant.', 'Tramos rectos y filtro delante del caudalímetro según el fabricante.']], l: ['e2', 'e3', 'e4'] },
    r_quadra: { r: ['Valor que no quadra', 'Valor que no cuadra'], c: [
      ['Fes el càlcul a mà: P = 1,163 · Q · ΔT amb el cabal i les temperatures que mostra el comptador.', 'Haz el cálculo a mano: P = 1,163 · Q · ΔT con el caudal y las temperaturas que muestra el contador.'],
      ['Mira el valor del pols i les unitats si es llegeix per polsos.', 'Mira el valor del pulso y las unidades si se lee por pulsos.'],
      ['Si es llegeix per bus: tipus de dada, escala i ordre de paraules.', 'Si se lee por bus: tipo de dato, escala y orden de palabras.'],
      ['Amb aigua glicolada, el comptador ha d’estar configurat per al glicol.', 'Con agua glicolada, el contador debe estar configurado para el glicol.']], l: ['e1', 'c8', 'c4', 'h13'] }
  } });

  L.push({ id: 'retorn', t: ['El retorn torna massa calent', 'El retorno vuelve demasiado caliente'], s: ['Salt tèrmic petit en una xarxa de calor, una caldera de condensació o una bomba de calor.', 'Salto térmico pequeño en una red de calor, una caldera de condensación o una bomba de calor.'], start: 'n0', n: {
    n0: { q: ['On ho veus?', '¿Dónde lo ves?'], o: [
      ['En una subestació o una xarxa de calor', 'En una subestación o una red de calor', 'r_xarxa'],
      ['En una caldera de condensació o una bomba de calor', 'En una caldera de condensación o una bomba de calor', 'r_gen']] },
    r_xarxa: { r: ['Hi passa massa cabal pel primari', 'Pasa demasiado caudal por el primario'], c: [
      ['Bypass o vàlvules de 3 vies que retornen aigua d’impulsió sense refredar.', 'Bypass o válvulas de 3 vías que devuelven agua de impulsión sin enfriar.'],
      ['Vàlvula de control que no tanca (actuador, molla, brutícia) o que està sobredimensionada.', 'Válvula de control que no cierra (actuador, muelle, suciedad) o que está sobredimensionada.'],
      ['Consigna de secundari massa alta o recirculació d’ACS que torna molt calenta.', 'Consigna de secundario demasiado alta o recirculación de ACS que vuelve muy caliente.'],
      ['Intercanviador brut o petit: no pot refredar el primari.', 'Intercambiador sucio o pequeño: no puede enfriar el primario.'],
      ['Emissors amb massa cabal al secundari: equilibra.', 'Emisores con demasiado caudal en el secundario: equilibra.']], l: ['xc2', 'p2', 'p6', 'v1', 'v3'] },
    r_gen: { r: ['El generador no treballa en el punt eficient', 'El generador no trabaja en el punto eficiente'], c: [
      ['Una caldera de condensació només condensa si el retorn és prou fred.', 'Una caldera de condensación solo condensa si el retorno es suficientemente frío.'],
      ['Bomba del circuit massa ràpida: més cabal vol dir menys salt tèrmic.', 'Bomba del circuito demasiado rápida: más caudal significa menos salto térmico.'],
      ['Separador hidràulic amb més cabal al primari que al secundari: l’aigua d’impulsió torna directament.', 'Separador hidráulico con más caudal en el primario que en el secundario: el agua de impulsión vuelve directamente.'],
      ['Curva de compensació massa alta: baixa la temperatura d’impulsió.', 'Curva de compensación demasiado alta: baja la temperatura de impulsión.']], l: ['p8', 'p9', 'h10', 'h5'] }
  } });

  window.DIAG = { list: L, get: function (id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; } };
})();

#!/usr/bin/env python3
"""Genera src/casos.json: preguntes de casos d'obra (situacions reals de camp) per lliçó.
La primera opció és la correcta; l'app barreja l'ordre en mostrar-les.
Edita aquest fitxer i torna'l a executar: python3 dev/casos_src.py"""
import json, os, random

C = []


def q(lid, ca, oca, eca, es, oes, ees):
    assert len(oca) == len(oes) == 4, lid
    C.append((lid, ca, oca, eca, es, oes, ees))


# ---------- A01 Unitats ----------
q('u3', 'La fitxa d’un component diu «pressió màxima 4 bar absoluts». El manòmetre de la instal·lació marca 3,5 bar. Estàs dins del límit?',
  ['No: 3,5 bar relatius són ≈ 4,5 bar absoluts', 'Sí: 3,5 és menys que 4', 'Sí: els absoluts són sempre més baixos', 'No es pot saber sense el termòmetre'],
  'El manòmetre marca pressió relativa. P abs ≈ P rel + 1 bar = 4,5 bar, per sobre dels 4 bar absoluts.',
  'La ficha de un componente dice «presión máxima 4 bar absolutos». El manómetro de la instalación marca 3,5 bar. ¿Estás dentro del límite?',
  ['No: 3,5 bar relativos son ≈ 4,5 bar absolutos', 'Sí: 3,5 es menos que 4', 'Sí: los absolutos son siempre más bajos', 'No se puede saber sin el termómetro'],
  'El manómetro marca presión relativa. P abs ≈ P rel + 1 bar = 4,5 bar, por encima de los 4 bar absolutos.')
q('n4', 'Un client demana un fan-coil de 9.000 BTU/h. Quina potència és en kW?',
  ['≈ 2,6 kW', '9 kW', '≈ 3,5 kW', '≈ 0,9 kW'],
  '1 kW ≈ 3.412 BTU/h → 9.000 / 3.412 ≈ 2,6 kW (també: 9.000 BTU/h = 0,75 TR × 3,517 kW).',
  'Un cliente pide un fancoil de 9.000 BTU/h. ¿Qué potencia es en kW?',
  ['≈ 2,6 kW', '9 kW', '≈ 3,5 kW', '≈ 0,9 kW'],
  '1 kW ≈ 3.412 BTU/h → 9.000 / 3.412 ≈ 2,6 kW (también: 9.000 BTU/h = 0,75 TR × 3,517 kW).')
q('u5', 'Mesures 18 l/min en un circuit i la calculadora de Kv demana el cabal en m³/h. Quin valor hi poses?',
  ['1,08 m³/h', '0,3 m³/h', '18 m³/h', '10,8 m³/h'],
  '18 l/min × 60 = 1.080 l/h = 1,08 m³/h.',
  'Mides 18 l/min en un circuito y la calculadora de Kv pide el caudal en m³/h. ¿Qué valor pones?',
  ['1,08 m³/h', '0,3 m³/h', '18 m³/h', '10,8 m³/h'],
  '18 l/min × 60 = 1.080 l/h = 1,08 m³/h.')
q('u2', 'Una caldera elèctrica de 6 kW funciona 3 hores a plena potència. Quanta energia gasta?',
  ['18 kWh', '2 kWh', '6 kWh', '18 kW'],
  'E = P · t = 6 kW × 3 h = 18 kWh. El kW és potència; el kWh és energia.',
  'Una caldera eléctrica de 6 kW funciona 3 horas a plena potencia. ¿Cuánta energía gasta?',
  ['18 kWh', '2 kWh', '6 kWh', '18 kW'],
  'E = P · t = 6 kW × 3 h = 18 kWh. El kW es potencia; el kWh es energía.')

# ---------- A02 Calor ----------
q('h1', 'Un circuit de 20 kW treballa a 70/60 °C. Es vol passar a 45/40 °C mantenint la potència. Què passa amb el cabal?',
  ['Es dobla', 'Es manté igual', 'Baixa a la meitat', 'Puja un 10 %'],
  'El ΔT passa de 10 K a 5 K. Amb P = 1,163 · Q · ΔT, si el ΔT es redueix a la meitat cal el doble de cabal.',
  'Un circuito de 20 kW trabaja a 70/60 °C. Se quiere pasar a 45/40 °C manteniendo la potencia. ¿Qué pasa con el caudal?',
  ['Se duplica', 'Se mantiene igual', 'Baja a la mitad', 'Sube un 10 %'],
  'El ΔT pasa de 10 K a 5 K. Con P = 1,163 · Q · ΔT, si el ΔT se reduce a la mitad hace falta el doble de caudal.')
q('q6', 'Una bomba de calor aire-aigua fa ACS a 60 °C amb l’exterior a 0 °C. Per què el COP és baix?',
  ['El salt de temperatures és gran i el límit de Carnot baixa', 'El motor del compressor es refreda massa', 'L’aigua calenta té més calor latent', 'El refrigerant pesa més a 60 °C'],
  'Com més separades estan la font freda i la calenta, més baix és el COP màxim de Carnot (T calenta / ΔT), i el real el segueix.',
  'Una bomba de calor aire-agua hace ACS a 60 °C con el exterior a 0 °C. ¿Por qué el COP es bajo?',
  ['El salto de temperaturas es grande y el límite de Carnot baja', 'El motor del compresor se enfría demasiado', 'El agua caliente tiene más calor latente', 'El refrigerante pesa más a 60 °C'],
  'Cuanto más separadas están la fuente fría y la caliente, más bajo es el COP máximo de Carnot (T caliente / ΔT), y el real lo sigue.')
q('q5', 'Un catàleg diu que una caldera de condensació té un rendiment del 107 % sobre PCI. Com és possible?',
  ['Recupera la calor latent dels fums, que el PCI no compta', 'El bescanviador d’inox genera calor extra', 'És un error de mesura del fabricant', 'Només passa en mode de màxima potència'],
  'El PCI no inclou la calor de condensar el vapor dels fums. Si la caldera la recupera, el rendiment sobre PCI pot passar del 100 % sense crear energia.',
  'Un catálogo dice que una caldera de condensación tiene un rendimiento del 107 % sobre PCI. ¿Cómo es posible?',
  ['Recupera el calor latente de los humos, que el PCI no cuenta', 'El intercambiador de inox genera calor extra', 'Es un error de medida del fabricante', 'Solo pasa en modo de máxima potencia'],
  'El PCI no incluye el calor de condensar el vapor de los humos. Si la caldera lo recupera, el rendimiento sobre PCI puede pasar del 100 % sin crear energía.')
q('q8', 'Un tub d’acer d’ACS de 40 m passa de 10 a 60 °C i no té lires ni compensadors. Quant s’allarga (α ≈ 0,012 mm/m·K)?',
  ['≈ 24 mm', '≈ 2,4 mm', '≈ 240 mm', '≈ 0,5 mm'],
  'ΔL = α · L · ΔT = 0,012 × 40 × 50 = 24 mm. Si no pot dilatar, empeny suports i unions.',
  'Un tubo de acero de ACS de 40 m pasa de 10 a 60 °C y no tiene liras ni compensadores. ¿Cuánto se alarga (α ≈ 0,012 mm/m·K)?',
  ['≈ 24 mm', '≈ 2,4 mm', '≈ 240 mm', '≈ 0,5 mm'],
  'ΔL = α · L · ΔT = 0,012 × 40 × 50 = 24 mm. Si no puede dilatar, empuja soportes y uniones.')
q('q7', 'El gas d’un vas d’expansió és a 1,5 bar (manòmetre). Si el seu volum es redueix a la meitat a temperatura constant, quina pressió marcarà el manòmetre?',
  ['≈ 4 bar', '3 bar', '≈ 2 bar', '6 bar'],
  'Boyle treballa amb pressions absolutes: 2,5 bar abs × 2 = 5 bar abs ≈ 4 bar al manòmetre. Doblar els 1,5 bar relatius (3 bar) és l’error típic.',
  'El gas de un vaso de expansión está a 1,5 bar (manómetro). Si su volumen se reduce a la mitad a temperatura constante, ¿qué presión marcará el manómetro?',
  ['≈ 4 bar', '3 bar', '≈ 2 bar', '6 bar'],
  'Boyle trabaja con presiones absolutas: 2,5 bar abs × 2 = 5 bar abs ≈ 4 bar en el manómetro. Duplicar los 1,5 bar relativos (3 bar) es el error típico.')

# ---------- A03 Fluids ----------
q('f1', 'Hi ha 24 m d’edifici per sobre de la sala de calderes. Amb la instal·lació plena i aturada, quina pressió marca el manòmetre de baix com a mínim?',
  ['≈ 2,4 bar', '≈ 0,24 bar', '≈ 24 bar', '≈ 1,2 bar'],
  '10 m d’aigua ≈ 1 bar: 24 m ≈ 2,4 bar només per l’alçada (més el marge perquè a dalt no entri aire).',
  'Hay 24 m de edificio por encima de la sala de calderas. Con la instalación llena y parada, ¿qué presión marca como mínimo el manómetro de abajo?',
  ['≈ 2,4 bar', '≈ 0,24 bar', '≈ 24 bar', '≈ 1,2 bar'],
  '10 m de agua ≈ 1 bar: 24 m ≈ 2,4 bar solo por la altura (más el margen para que arriba no entre aire).')
q('f5', 'Un circuit perd 30 kPa amb 2 m³/h. Si n’hi fas passar 3 m³/h, quant perdrà aproximadament?',
  ['≈ 68 kPa', '45 kPa', '≈ 101 kPa', '30 kPa'],
  'La pèrdua va amb el quadrat del cabal: 30 × (3/2)² = 30 × 2,25 ≈ 68 kPa.',
  'Un circuito pierde 30 kPa con 2 m³/h. Si pasas 3 m³/h, ¿cuánto perderá aproximadamente?',
  ['≈ 68 kPa', '45 kPa', '≈ 101 kPa', '30 kPa'],
  'La pérdida va con el cuadrado del caudal: 30 × (3/2)² = 30 × 2,25 ≈ 68 kPa.')
q('f2', 'Per un tub DN25 (diàmetre interior ≈ 27 mm) hi passen 2 m³/h. Quina velocitat porta l’aigua?',
  ['≈ 1 m/s', '≈ 0,1 m/s', '≈ 2,6 m/s', '≈ 10 m/s'],
  'v = 354 · Q / D² = 354 × 2 / 27² ≈ 0,97 m/s: dins del marge habitual.',
  'Por un tubo DN25 (diámetro interior ≈ 27 mm) pasan 2 m³/h. ¿Qué velocidad lleva el agua?',
  ['≈ 1 m/s', '≈ 0,1 m/s', '≈ 2,6 m/s', '≈ 10 m/s'],
  'v = 354 · Q / D² = 354 × 2 / 27² ≈ 0,97 m/s: dentro del margen habitual.')
q('f4', 'En un circuit de terra radiant amb molt poc cabal i aigua freda, el flux pot quedar laminar. Per què importa?',
  ['Canvien la pèrdua de càrrega i la transmissió de calor', 'L’aigua deixa de circular del tot pels tubs', 'La bomba comença a girar al revés i fa soroll', 'Augmenta la pressió estàtica de tot el circuit'],
  'En laminar (Re < 2.300) la fricció segueix una altra llei i la calor passa pitjor de l’aigua al tub.',
  'En un circuito de suelo radiante con muy poco caudal y agua fría, el flujo puede quedar laminar. ¿Por qué importa?',
  ['Cambian la pérdida de carga y la transmisión de calor', 'El agua deja de circular del todo por los tubos', 'La bomba empieza a girar al revés y hace ruido', 'Aumenta la presión estática de todo el circuito'],
  'En laminar (Re < 2.300) la fricción sigue otra ley y el calor pasa peor del agua al tubo.')
q('f3', 'Un manòmetre just després d’una reducció de diàmetre marca menys que un d’abans, sense gairebé pèrdues. Per què?',
  ['Part de la pressió s’ha convertit en velocitat', 'L’aigua s’ha refredat a la reducció', 'El manòmetre està mal calibrat', 'La reducció hi fa entrar aire'],
  'Bernoulli: si el tub s’estreny, l’aigua va més de pressa i la pressió estàtica baixa, perquè l’energia total es manté.',
  'Un manómetro justo después de una reducción de diámetro marca menos que uno de antes, casi sin pérdidas. ¿Por qué?',
  ['Parte de la presión se ha convertido en velocidad', 'El agua se ha enfriado en la reducción', 'El manómetro está mal calibrado', 'La reducción hace entrar aire'],
  'Bernoulli: si el tubo se estrecha, el agua va más deprisa y la presión estática baja, porque la energía total se mantiene.')

# ---------- A04 Transmissió de calor ----------
q('tc2', 'L’aïllament d’una canonada d’aigua freda s’ha xopat per condensacions. Per què aïlla molt menys?',
  ['L’aigua condueix molt més que l’aire tancat de l’aïllant', 'El coure s’oxida i el tub es fa més gran de diàmetre', 'L’aïllant mullat pesa massa i es desenganxa del tub', 'L’aigua augmenta la radiació del tub cap a l’aïllant'],
  'Un aïllant aïlla perquè té aire quiet (λ ≈ 0,025). L’aigua té λ ≈ 0,6: si l’omple, la conductivitat es dispara.',
  'El aislamiento de una tubería de agua fría se ha empapado por condensaciones. ¿Por qué aísla mucho menos?',
  ['El agua conduce mucho más que el aire encerrado del aislante', 'El cobre se oxida y el tubo se hace más grande de diámetro', 'El aislante mojado pesa demasiado y se despega del tubo', 'El agua aumenta la radiación del tubo hacia el aislante'],
  'Un aislante aísla porque tiene aire quieto (λ ≈ 0,025). El agua tiene λ ≈ 0,6: si lo llena, la conductividad se dispara.')
q('tc3', 'Una paret de 20 m² amb U = 0,5 W/m²·K, 21 °C a dins i 1 °C a fora. Quanta potència hi perds?',
  ['200 W', '20 W', '2.000 W', '210 W'],
  'P = U · A · ΔT = 0,5 × 20 × 20 = 200 W.',
  'Una pared de 20 m² con U = 0,5 W/m²·K, 21 °C dentro y 1 °C fuera. ¿Cuánta potencia pierdes?',
  ['200 W', '20 W', '2.000 W', '210 W'],
  'P = U · A · ΔT = 0,5 × 20 × 20 = 200 W.')
q('tc5', 'Dobles el gruix de l’aïllament d’un dipòsit amb el mateix material. Com canvia la calor que hi passa?',
  ['Baixa aproximadament a la meitat', 'Baixa a una quarta part', 'No canvia', 'Es dobla'],
  'Fourier: Q = λ · A · ΔT / e. Si e es dobla, Q es redueix a la meitat (aproximadament, perquè hi ha també les resistències superficials).',
  'Duplicas el espesor del aislamiento de un depósito con el mismo material. ¿Cómo cambia el calor que pasa?',
  ['Baja aproximadamente a la mitad', 'Baja a una cuarta parte', 'No cambia', 'Se duplica'],
  'Fourier: Q = λ · A · ΔT / e. Si e se duplica, Q se reduce a la mitad (aproximadamente, porque también están las resistencias superficiales).')
q('tc6', 'Un fan-coil amb el ventilador a velocitat mínima escalfa menys amb la mateixa aigua. Quina llei ho explica?',
  ['Newton: menys aire, coeficient h més baix', 'Fourier: el tub de coure és més prim', 'Stefan-Boltzmann: la bateria radia menys', 'Joule: el motor escalfa menys'],
  'La convecció depèn de la velocitat de l’aire: amb menys velocitat el coeficient h baixa i Q = h · A · ΔT també.',
  'Un fancoil con el ventilador a velocidad mínima calienta menos con la misma agua. ¿Qué ley lo explica?',
  ['Newton: menos aire, coeficiente h más bajo', 'Fourier: el tubo de cobre es más fino', 'Stefan-Boltzmann: la batería radia menos', 'Joule: el motor calienta menos'],
  'La convección depende de la velocidad del aire: con menos velocidad el coeficiente h baja y Q = h · A · ΔT también.')
q('tc7', 'A l’hivern, amb l’aire a 21 °C, una persona té fred assegut al costat d’una vidriera. Per què?',
  ['Perd calor per radiació cap al vidre fred', 'L’aire prop del vidre té més humitat', 'El vidre absorbeix l’oxigen', 'La pressió hi és més baixa'],
  'El cos radia cap a les superfícies fredes encara que l’aire estigui bé: per això compta la temperatura radiant.',
  'En invierno, con el aire a 21 °C, una persona tiene frío sentada junto a una cristalera. ¿Por qué?',
  ['Pierde calor por radiación hacia el vidrio frío', 'El aire junto al vidrio tiene más humedad', 'El vidrio absorbe el oxígeno', 'La presión es más baja allí'],
  'El cuerpo radia hacia las superficies frías aunque el aire esté bien: por eso cuenta la temperatura radiante.')

# ---------- A05 Electricitat ----------
q('el3', 'Una bomba trifàsica a 400 V consumeix 4 A per fase amb cos φ = 0,85. Quina potència elèctrica absorbeix?',
  ['≈ 2,4 kW', '≈ 1,4 kW', '≈ 1,6 kW', '≈ 4 kW'],
  'P = √3 · V · I · cos φ = 1,73 × 400 × 4 × 0,85 ≈ 2.355 W ≈ 2,4 kW. Sense el √3 sortiria 1,4 kW.',
  'Una bomba trifásica a 400 V consume 4 A por fase con cos φ = 0,85. ¿Qué potencia eléctrica absorbe?',
  ['≈ 2,4 kW', '≈ 1,4 kW', '≈ 1,6 kW', '≈ 4 kW'],
  'P = √3 · V · I · cos φ = 1,73 × 400 × 4 × 0,85 ≈ 2.355 W ≈ 2,4 kW. Sin el √3 saldría 1,4 kW.')
q('el6', 'El diferencial salta cada vegada que arrenca la caldera, però el magnetotèrmic no. Què és el més probable?',
  ['Una fuga a terra a la caldera o al seu cablejat', 'Massa consum a tota la casa en aquell moment', 'Tensió massa baixa a la xarxa de la companyia', 'Un curtcircuit entre dues fases del quadre'],
  'El diferencial detecta corrent que se’n va a terra; el magnetotèrmic, sobrecàrregues i curtcircuits. Si només salta el diferencial, busca una fuga (resistència, bobina, humitat).',
  'El diferencial salta cada vez que arranca la caldera, pero el magnetotérmico no. ¿Qué es lo más probable?',
  ['Una fuga a tierra en la caldera o en su cableado', 'Demasiado consumo en toda la casa en ese momento', 'Tensión demasiado baja en la red de la compañía', 'Un cortocircuito entre dos fases del cuadro'],
  'El diferencial detecta corriente que se va a tierra; el magnetotérmico, sobrecargas y cortocircuitos. Si solo salta el diferencial, busca una fuga (resistencia, bobina, humedad).')
q('el4', 'Per error arriben 230 V a una entrada digital de 24 V d’una centraleta. Què pot passar?',
  ['Cremar l’entrada de la centraleta', 'Que funcioni igual però més ràpid', 'Que el termòstat mesuri més calor', 'Res, perquè l’entrada és digital'],
  'Una entrada de maniobra de 24 V no està feta per a 230 V: es pot destruir l’entrada o tota la placa.',
  'Por error llegan 230 V a una entrada digital de 24 V de una centralita. ¿Qué puede pasar?',
  ['Quemar la entrada de la centralita', 'Que funcione igual pero más rápido', 'Que el termostato mida más calor', 'Nada, porque la entrada es digital'],
  'Una entrada de maniobra de 24 V no está hecha para 230 V: se puede destruir la entrada o toda la placa.')
q('el7', 'Un variador baixa una bomba de 50 a 40 Hz. Quina potència consumirà aproximadament respecte de l’original?',
  ['≈ 51 %', '80 %', '64 %', '≈ 40 %'],
  'La velocitat segueix la freqüència (80 %) i la potència, el cub: 0,8³ ≈ 0,51.',
  'Un variador baja una bomba de 50 a 40 Hz. ¿Qué potencia consumirá aproximadamente respecto a la original?',
  ['≈ 51 %', '80 %', '64 %', '≈ 40 %'],
  'La velocidad sigue a la frecuencia (80 %) y la potencia, al cubo: 0,8³ ≈ 0,51.')
q('el8', 'Una electrovàlvula de 24 V alimentada amb un cable molt llarg i prim no obre bé. Per què?',
  ['La caiguda de tensió del cable la deixa amb pocs volts', 'El cable crea un camp que la bloqueja', 'El corrent altern canvia massa de sentit', 'Els 24 V són massa per a una bobina'],
  'R = ρ · L / S: com més llarg i prim, més resistència i més volts es perden pel camí. A 24 V uns quants volts de caiguda ja són molt.',
  'Una electroválvula de 24 V alimentada con un cable muy largo y fino no abre bien. ¿Por qué?',
  ['La caída de tensión del cable la deja con pocos voltios', 'El cable crea un campo que la bloquea', 'La corriente alterna cambia demasiado de sentido', 'Los 24 V son demasiado para una bobina'],
  'R = ρ · L / S: cuanto más largo y fino, más resistencia y más voltios se pierden por el camino. A 24 V unos pocos voltios de caída ya son mucho.')

# ---------- A06 Circuits ----------
q('h10', 'Després d’un separador hidràulic, el retorn a la caldera és gairebé tan calent com la impulsió. Què indica?',
  ['El primari mou molt més cabal que els secundaris', 'Els secundaris mouen més cabal que el primari', 'La caldera té massa poca potència', 'El separador és massa gran'],
  'Si el primari mou més cabal, l’excés passa directament per l’agulla de la impulsió al retorn i el retorn s’escalfa (malament per condensar).',
  'Después de un separador hidráulico, el retorno a la caldera está casi tan caliente como la impulsión. ¿Qué indica?',
  ['El primario mueve mucho más caudal que los secundarios', 'Los secundarios mueven más caudal que el primario', 'La caldera tiene muy poca potencia', 'El separador es demasiado grande'],
  'Si el primario mueve más caudal, el exceso pasa directamente por la aguja de la impulsión al retorno y el retorno se calienta (malo para condensar).')
q('h12', 'El punt més alt de la instal·lació és 18 m per sobre del vas d’expansió. Quina pre-càrrega aproximada li poses?',
  ['≈ 2,1 bar', '≈ 1 bar', '≈ 1,5 bar', '≈ 3,5 bar'],
  'Pre-càrrega ≈ h / 10 + 0,3 = 1,8 + 0,3 = 2,1 bar.',
  'El punto más alto de la instalación está 18 m por encima del vaso de expansión. ¿Qué precarga aproximada le pones?',
  ['≈ 2,1 bar', '≈ 1 bar', '≈ 1,5 bar', '≈ 3,5 bar'],
  'Precarga ≈ h / 10 + 0,3 = 1,8 + 0,3 = 2,1 bar.')
q('h13', 'Un circuit passa d’aigua a glicol al 30 % amb el mateix cabal i el mateix ΔT. Què li passa a la potència transportada?',
  ['Baixa una mica: el glicol té menys calor específica', 'Puja: el glicol té més calor específica', 'No canvia gens', 'Es dobla per la densitat'],
  'La barreja amb glicol té una calor específica més baixa que l’aigua: amb el mateix cabal i ΔT porta menys potència (i a més perd més pressió).',
  'Un circuito pasa de agua a glicol al 30 % con el mismo caudal y el mismo ΔT. ¿Qué le pasa a la potencia transportada?',
  ['Baja un poco: el glicol tiene menos calor específico', 'Sube: el glicol tiene más calor específico', 'No cambia nada', 'Se duplica por la densidad'],
  'La mezcla con glicol tiene un calor específico más bajo que el agua: con el mismo caudal y ΔT lleva menos potencia (y además pierde más presión).')
q('h11', 'Un equip demana filtració de 300 µm i a l’entrada hi ha un filtre en Y de 20 mesh. N’hi ha prou?',
  ['No: 20 mesh són ≈ 850 µm, cal ≈ 50 mesh', 'Sí: 20 mesh és més fi que 300 µm', 'Sí, qualsevol filtre en Y serveix', 'No: cal un filtre de 20 µm'],
  'Com més mesh, més fi: 20 mesh ≈ 850 µm, 50 mesh ≈ 300 µm.',
  'Un equipo pide filtración de 300 µm y en la entrada hay un filtro en Y de 20 mesh. ¿Es suficiente?',
  ['No: 20 mesh son ≈ 850 µm, hace falta ≈ 50 mesh', 'Sí: 20 mesh es más fino que 300 µm', 'Sí, cualquier filtro en Y sirve', 'No: hace falta un filtro de 20 µm'],
  'Cuanto más mesh, más fino: 20 mesh ≈ 850 µm, 50 mesh ≈ 300 µm.')
q('h3', 'Una vàlvula de Kv 4 deixa passar 2 m³/h. Quanta pressió hi perds?',
  ['25 kPa', '50 kPa', '2,5 kPa', '5 kPa'],
  'Δp = (Q / Kv)² = (2 / 4)² = 0,25 bar = 25 kPa.',
  'Una válvula de Kv 4 deja pasar 2 m³/h. ¿Cuánta presión pierdes?',
  ['25 kPa', '50 kPa', '2,5 kPa', '5 kPa'],
  'Δp = (Q / Kv)² = (2 / 4)² = 0,25 bar = 25 kPa.')

# ---------- A07 Bombes ----------
q('h4', 'Es tanquen la meitat de les vàlvules de dues vies d’un circuit i la bomba és de velocitat fixa. Què fa el punt de treball?',
  ['Baixa el cabal i puja l’alçada', 'Puja el cabal i baixa l’alçada', 'El punt de treball no canvia', 'La bomba s’atura sola'],
  'La corba de la instal·lació es fa més dreta i talla la corba de la bomba més amunt i més a l’esquerra: menys cabal i més pressió.',
  'Se cierran la mitad de las válvulas de dos vías de un circuito y la bomba es de velocidad fija. ¿Qué hace el punto de trabajo?',
  ['Baja el caudal y sube la altura', 'Sube el caudal y baja la altura', 'El punto de trabajo no cambia', 'La bomba se para sola'],
  'La curva de la instalación se hace más empinada y corta la curva de la bomba más arriba y más a la izquierda: menos caudal y más presión.')
q('h7', 'Una bomba d’aigua calenta fa soroll de «grava» i el manòmetre de l’aspiració marca molt poc. Què sospites?',
  ['Cavitació per poca pressió a l’aspiració', 'Rodament gastat per falta d’oli', 'Massa pressió a la impulsió', 'Tensió elèctrica massa alta'],
  'Amb poca pressió a l’aspiració (i aigua calenta) l’aigua bull dins la bomba i les bombolles esclaten: soroll de grava i desgast del rodet.',
  'Una bomba de agua caliente hace ruido de «grava» y el manómetro de la aspiración marca muy poco. ¿Qué sospechas?',
  ['Cavitación por poca presión en la aspiración', 'Rodamiento gastado por falta de aceite', 'Demasiada presión en la impulsión', 'Tensión eléctrica demasiado alta'],
  'Con poca presión en la aspiración (y agua caliente) el agua hierve dentro de la bomba y las burbujas estallan: ruido de grava y desgaste del rodete.')
q('bo1', 'Poses dues bombes iguals en paral·lel en un circuit existent. Per què el cabal no es dobla?',
  ['Més cabal vol més pressió per la corba de la instal·lació', 'Una de les dues sempre treballa en buit', 'Les retencions tallen la meitat del cabal', 'La tensió es reparteix entre les dues'],
  'La pèrdua puja amb Q²: el nou punt de treball és on la corba combinada talla la de la instal·lació, amb bastant menys del doble de cabal.',
  'Pones dos bombas iguales en paralelo en un circuito existente. ¿Por qué el caudal no se duplica?',
  ['Más caudal pide más presión por la curva de la instalación', 'Una de las dos siempre trabaja en vacío', 'Las retenciones cortan la mitad del caudal', 'La tensión se reparte entre las dos'],
  'La pérdida sube con Q²: el nuevo punto de trabajo es donde la curva combinada corta la de la instalación, con bastante menos del doble de caudal.')
q('b3', 'Per què un circulador electrònic gasta molt menys que un d’antic de 3 velocitats en un circuit amb vàlvules termostàtiques?',
  ['Adapta la velocitat al cabal que es demana', 'Té un motor més gran', 'Funciona amb corrent continu de la xarxa', 'Treballa sempre al màxim però més ràpid'],
  'Quan les termostàtiques tanquen, l’electrònic baixa de velocitat (i la potència baixa amb el cub); el de 3 velocitats continua igual.',
  '¿Por qué un circulador electrónico gasta mucho menos que uno antiguo de 3 velocidades en un circuito con válvulas termostáticas?',
  ['Adapta la velocidad al caudal que se pide', 'Tiene un motor más grande', 'Funciona con corriente continua de la red', 'Trabaja siempre al máximo pero más rápido'],
  'Cuando las termostáticas cierran, el electrónico baja de velocidad (y la potencia baja con el cubo); el de 3 velocidades sigue igual.')

# ---------- A08 Vàlvules ----------
q('v2', 'Una vàlvula de control perd 10 kPa oberta i la resta del circuit que regula, 40 kPa. Quina autoritat té?',
  ['0,2: baixa, regularà malament', '0,25: dins del marge habitual', '0,8: massa alta, fa soroll', '0,5: just el valor de disseny'],
  'a = 10 / (10 + 40) = 0,2. Per sota de ≈ 0,25–0,5 la vàlvula no controla bé a càrregues parcials.',
  'Una válvula de control pierde 10 kPa abierta y el resto del circuito que regula, 40 kPa. ¿Qué autoridad tiene?',
  ['0,2: baja, regulará mal', '0,25: dentro del margen habitual', '0,8: demasiado alta, hace ruido', '0,5: justo el valor de diseño'],
  'a = 10 / (10 + 40) = 0,2. Por debajo de ≈ 0,25–0,5 la válvula no controla bien a cargas parciales.')
q('v5', 'Un fan-coil amb PICV és el més llunyà de la línia i hi arriba menys pressió diferencial que el mínim de la PICV. Què passa?',
  ['No arriba al cabal prereglat', 'Rep més cabal del previst', 'Fa soroll però té el cabal correcte', 'Res: la PICV ho compensa sempre'],
  'La PICV només manté el cabal si té com a mínim el seu Δp mínim. Per sota, es comporta com una vàlvula normal i el cabal baixa.',
  'Un fancoil con PICV es el más lejano de la línea y le llega menos presión diferencial que el mínimo de la PICV. ¿Qué pasa?',
  ['No llega al caudal pre-regulado', 'Recibe más caudal del previsto', 'Hace ruido pero tiene el caudal correcto', 'Nada: la PICV lo compensa siempre'],
  'La PICV solo mantiene el caudal si tiene como mínimo su Δp mínimo. Por debajo, se comporta como una válvula normal y el caudal baja.')
q('v3', 'Mesures 6 kPa en una vàlvula d’equilibrat que té Kv 2,5 a la posició ajustada. Quin cabal hi passa?',
  ['≈ 0,61 m³/h', '≈ 6,1 m³/h', '≈ 0,15 m³/h', '≈ 2,5 m³/h'],
  'Q = Kv · √Δp = 2,5 × √0,06 ≈ 0,61 m³/h (Δp en bar: 6 kPa = 0,06 bar).',
  'Mides 6 kPa en una válvula de equilibrado que tiene Kv 2,5 en la posición ajustada. ¿Qué caudal pasa?',
  ['≈ 0,61 m³/h', '≈ 6,1 m³/h', '≈ 0,15 m³/h', '≈ 2,5 m³/h'],
  'Q = Kv · √Δp = 2,5 × √0,06 ≈ 0,61 m³/h (Δp en bar: 6 kPa = 0,06 bar).')
q('vl1', 'Per què una bateria d’aigua es controla normalment amb una vàlvula isopercentual?',
  ['Compensa la corba no lineal de la bateria', 'Té menys pèrdua de càrrega oberta del tot', 'Tanca més de pressa davant d’un canvi', 'És més barata de fabricar i de muntar'],
  'La bateria dona molta potència amb poc cabal; la vàlvula isopercentual obre poc cabal al principi, i el conjunt queda gairebé lineal.',
  '¿Por qué una batería de agua se controla normalmente con una válvula isoporcentual?',
  ['Compensa la curva no lineal de la batería', 'Tiene menos pérdida de carga abierta del todo', 'Cierra más deprisa ante un cambio', 'Es más barata de fabricar y de montar'],
  'La batería da mucha potencia con poco caudal; la válvula isoporcentual abre poco caudal al principio, y el conjunto queda casi lineal.')
q('v9', 'La vàlvula de seguretat de 3 bar d’una caldera goteja cada vegada que escalfa. Què revises primer?',
  ['El vas d’expansió (pre-càrrega o membrana)', 'El termòstat d’ambient', 'La sonda exterior', 'El filtre de l’aigua d’entrada'],
  'Si en escalfar la pressió puja fins a 3 bar, normalment el vas no absorbeix la dilatació: pre-càrrega perduda o membrana trencada.',
  'La válvula de seguridad de 3 bar de una caldera gotea cada vez que calienta. ¿Qué revisas primero?',
  ['El vaso de expansión (precarga o membrana)', 'El termostato de ambiente', 'La sonda exterior', 'El filtro del agua de entrada'],
  'Si al calentar la presión sube hasta 3 bar, normalmente el vaso no absorbe la dilatación: precarga perdida o membrana rota.')

# ---------- A09 Actuadors i sensors ----------
q('v7', 'Un transmissor de pressió 4–20 mA de rang 0–10 bar dona 12 mA. Quina pressió hi ha?',
  ['5 bar', '6 bar', '1,2 bar', '7,5 bar'],
  'El rang útil són 16 mA a partir de 4: (12 − 4) / 16 = 0,5 → 0,5 × 10 = 5 bar. Fer 12/20 (6 bar) és l’error típic.',
  'Un transmisor de presión 4–20 mA de rango 0–10 bar da 12 mA. ¿Qué presión hay?',
  ['5 bar', '6 bar', '1,2 bar', '7,5 bar'],
  'El rango útil son 16 mA a partir de 4: (12 − 4) / 16 = 0,5 → 0,5 × 10 = 5 bar. Hacer 12/20 (6 bar) es el error típico.')
q('v7', 'Una entrada 4–20 mA llegeix 0 mA. Què indica?',
  ['Cable tallat o transmissor sense alimentació', 'Que la pressió és zero', 'Que la pressió és la màxima', 'Una sonda de temperatura en curt'],
  'Amb 4–20 mA el zero de la mesura és 4 mA. Llegir 0 mA vol dir que no circula corrent: avaria de cable o d’alimentació.',
  'Una entrada 4–20 mA lee 0 mA. ¿Qué indica?',
  ['Cable cortado o transmisor sin alimentación', 'Que la presión es cero', 'Que la presión es la máxima', 'Una sonda de temperatura en corto'],
  'Con 4–20 mA el cero de la medida es 4 mA. Leer 0 mA quiere decir que no circula corriente: avería de cable o de alimentación.')
q('se1', 'A 20 °C una Pt1000 hauria de donar ≈ 1.078 Ω, però en mesures 108 Ω. Què passa?',
  ['La sonda és una Pt100, no una Pt1000', 'La sonda és a uns 200 °C de veritat', 'El cable de la sonda és massa llarg', 'La sonda està tallada per dins'],
  'Una Pt100 té 100 Ω a 0 °C i ≈ 108 Ω a 20 °C: és l’altre tipus de sonda. El controlador llegirà una temperatura absurda.',
  'A 20 °C una Pt1000 debería dar ≈ 1.078 Ω, pero mides 108 Ω. ¿Qué pasa?',
  ['La sonda es una Pt100, no una Pt1000', 'La sonda está a unos 200 °C de verdad', 'El cable de la sonda es demasiado largo', 'La sonda está cortada por dentro'],
  'Una Pt100 tiene 100 Ω a 0 °C y ≈ 108 Ω a 20 °C: es el otro tipo de sonda. El controlador leerá una temperatura absurda.')
q('v6', 'Un actuador amb retorn per molla és NC (normalment tancat). Què fa la vàlvula si es talla l’alimentació?',
  ['Es tanca', 'S’obre del tot', 'Es queda on era', 'Es posa al 50 %'],
  'NC vol dir que, sense alimentació, la molla la porta a tancada. Un actuador sense molla sí que es quedaria on era.',
  'Un actuador con retorno por muelle es NC (normalmente cerrado). ¿Qué hace la válvula si se corta la alimentación?',
  ['Se cierra', 'Se abre del todo', 'Se queda donde estaba', 'Se pone al 50 %'],
  'NC quiere decir que, sin alimentación, el muelle la lleva a cerrada. Un actuador sin muelle sí se quedaría donde estaba.')
q('se3', 'La sonda d’impulsió d’un circuit de mescla és just a la sortida de la vàlvula de 3 vies, abans de la bomba. Per què pot oscil·lar la regulació?',
  ['L’aigua encara no s’ha barrejat del tot', 'La sonda queda massa lluny de la vàlvula', 'La bomba refreda l’aigua', 'La vàlvula escalfa la sonda'],
  'Just a la sortida de la vàlvula hi ha capes d’aigua calenta i freda. Després de la bomba la barreja ja és uniforme i la mesura és estable.',
  'La sonda de impulsión de un circuito de mezcla está justo a la salida de la válvula de 3 vías, antes de la bomba. ¿Por qué puede oscilar la regulación?',
  ['El agua aún no se ha mezclado del todo', 'La sonda queda demasiado lejos de la válvula', 'La bomba enfría el agua', 'La válvula calienta la sonda'],
  'Justo a la salida de la válvula hay capas de agua caliente y fría. Después de la bomba la mezcla ya es uniforme y la medida es estable.')
q('se2', 'Un cabalímetre electromagnètic marca zero amb la bomba en marxa. El tram és horitzontal i a dalt hi ha una bossa d’aire. Per què?',
  ['Els elèctrodes queden sense aigua', 'Només mesura en circuits oberts', 'L’aigua calenta no és conductora', 'El cabal és massa alt'],
  'El magnètic mesura la tensió que genera l’aigua en tocar els elèctrodes: amb el tub mig buit no hi ha contacte i no mesura.',
  'Un caudalímetro electromagnético marca cero con la bomba en marcha. El tramo es horizontal y arriba hay una bolsa de aire. ¿Por qué?',
  ['Los electrodos quedan sin agua', 'Solo mide en circuitos abiertos', 'El agua caliente no es conductora', 'El caudal es demasiado alto'],
  'El magnético mide la tensión que genera el agua al tocar los electrodos: con el tubo medio vacío no hay contacto y no mide.')

# ---------- A10 Producció ----------
q('p8', 'Una caldera de condensació treballa tot l’any amb el retorn a 65 °C. Què passa?',
  ['Gairebé no condensa i perd el seu avantatge', 'Condensa més perquè l’aigua és calenta', 'S’espatlla en pocs dies', 'Consumeix menys gas que mai'],
  'Amb gas natural, el vapor dels fums només condensa si el retorn és per sota d’uns 55 °C. A 65 °C funciona com una caldera normal.',
  'Una caldera de condensación trabaja todo el año con el retorno a 65 °C. ¿Qué pasa?',
  ['Casi no condensa y pierde su ventaja', 'Condensa más porque el agua está caliente', 'Se estropea en pocos días', 'Consume menos gas que nunca'],
  'Con gas natural, el vapor de los humos solo condensa si el retorno está por debajo de unos 55 °C. A 65 °C funciona como una caldera normal.')
q('p7', 'Una bomba de calor petita fa arrencades molt curtes en una instal·lació de fan-coils amb vàlvules de zona. Què pots proposar?',
  ['Afegir volum d’aigua (inèrcia)', 'Una bomba de circulació més gran', 'Reduir el ΔT a 2 K', 'Treure el vas d’expansió'],
  'Amb poc volum d’aigua el compressor arriba a la consigna de seguida i para. Un dipòsit d’inèrcia allarga els cicles.',
  'Una bomba de calor pequeña hace arranques muy cortos en una instalación de fancoils con válvulas de zona. ¿Qué puedes proponer?',
  ['Añadir volumen de agua (inercia)', 'Una bomba de circulación más grande', 'Reducir el ΔT a 2 K', 'Quitar el vaso de expansión'],
  'Con poco volumen de agua el compresor llega a la consigna enseguida y para. Un depósito de inercia alarga los ciclos.')
q('pr3', 'L’evaporador d’un equip de fred s’ha gelat. Quina és una causa típica?',
  ['Poc cabal d’aire o d’aigua a l’evaporador', 'Massa cabal d’aire al condensador', 'Tensió d’alimentació massa alta', 'Refrigerant massa calent a l’entrada'],
  'Si l’evaporador rep poc fluid per escalfar-lo, la temperatura d’evaporació baixa per sota de 0 °C i s’hi fa gel (també passa amb poca càrrega de refrigerant).',
  'El evaporador de un equipo de frío se ha helado. ¿Cuál es una causa típica?',
  ['Poco caudal de aire o de agua en el evaporador', 'Demasiado caudal de aire en el condensador', 'Tensión de alimentación demasiado alta', 'Refrigerante demasiado caliente a la entrada'],
  'Si el evaporador recibe poco fluido que lo caliente, la temperatura de evaporación baja de 0 °C y se forma hielo (también pasa con poca carga de refrigerante).')
q('p9', 'Una bomba de calor dona 12 kW de calor i consumeix 3,5 kW elèctrics. Quin COP té en aquest moment?',
  ['≈ 3,4', '≈ 0,3', '≈ 4,5', '≈ 8,5'],
  'COP = calor útil / electricitat = 12 / 3,5 ≈ 3,4.',
  'Una bomba de calor da 12 kW de calor y consume 3,5 kW eléctricos. ¿Qué COP tiene en ese momento?',
  ['≈ 3,4', '≈ 0,3', '≈ 4,5', '≈ 8,5'],
  'COP = calor útil / electricidad = 12 / 3,5 ≈ 3,4.')
q('pr4', 'Una refredadora dona 100 kW amb aigua a 7/12 °C. Quin cabal d’aigua freda necessita?',
  ['≈ 17 m³/h', '≈ 8,6 m³/h', '≈ 34 m³/h', '≈ 1,7 m³/h'],
  'Q = P / (1,163 · ΔT) = 100 / (1,163 × 5) ≈ 17,2 m³/h.',
  'Una enfriadora da 100 kW con agua a 7/12 °C. ¿Qué caudal de agua fría necesita?',
  ['≈ 17 m³/h', '≈ 8,6 m³/h', '≈ 34 m³/h', '≈ 1,7 m³/h'],
  'Q = P / (1,163 · ΔT) = 100 / (1,163 × 5) ≈ 17,2 m³/h.')

# ---------- A11 ACS ----------
q('p4', 'La recirculació d’ACS d’un hotel torna a 42 °C. Compleix el RD 487/2022?',
  ['No: el retorn ha de ser superior a 50 °C', 'Sí: amb 42 °C n’hi ha prou', 'Sí, si l’acumulador és a 55 °C', 'No: ha de tornar a més de 70 °C'],
  'El retorn i els punts de la xarxa han d’estar per sobre de 50 °C. A 42 °C és dins la franja on creix la legionel·la (20–50 °C).',
  'La recirculación de ACS de un hotel vuelve a 42 °C. ¿Cumple el RD 487/2022?',
  ['No: el retorno debe ser superior a 50 °C', 'Sí: con 42 °C es suficiente', 'Sí, si el acumulador está a 55 °C', 'No: debe volver a más de 70 °C'],
  'El retorno y los puntos de la red deben estar por encima de 50 °C. A 42 °C está dentro de la franja donde crece la legionela (20–50 °C).')
q('p4', 'Un client vol programar l’acumulador d’ACS a 50 °C per estalviar. Què li dius?',
  ['L’acumulació ha d’estar a 60 °C com a mínim', 'Està bé: a 50 °C ja no hi ha legionel·la', 'Ha d’estar sempre a 70 °C', 'Millor encara a 40 °C'],
  'El RD 487/2022 demana acumulació a 60 °C o més. Els 70 °C són per al xoc tèrmic, no per al funcionament normal.',
  'Un cliente quiere programar el acumulador de ACS a 50 °C para ahorrar. ¿Qué le dices?',
  ['La acumulación debe estar a 60 °C como mínimo', 'Está bien: a 50 °C ya no hay legionela', 'Debe estar siempre a 70 °C', 'Mejor todavía a 40 °C'],
  'El RD 487/2022 pide acumulación a 60 °C o más. Los 70 °C son para el choque térmico, no para el funcionamiento normal.')
q('p3', 'Una dutxa ha de donar 10 l/min a 40 °C amb aigua freda a 10 °C. Quina potència instantània cal?',
  ['≈ 21 kW', '≈ 2,1 kW', '≈ 30 kW', '≈ 7 kW'],
  'P ≈ Q (l/min) × ΔT × 0,07 = 10 × 30 × 0,07 ≈ 21 kW.',
  'Una ducha debe dar 10 l/min a 40 °C con agua fría a 10 °C. ¿Qué potencia instantánea hace falta?',
  ['≈ 21 kW', '≈ 2,1 kW', '≈ 30 kW', '≈ 7 kW'],
  'P ≈ Q (l/min) × ΔT × 0,07 = 10 × 30 × 0,07 ≈ 21 kW.')
q('ac1', 'Un acumulador de 300 l a 60 °C, amb aigua freda a 10 °C. Quants litres a 40 °C pot donar aproximadament (sense pèrdues)?',
  ['≈ 500 l', '300 l', '≈ 180 l', '≈ 750 l'],
  'Es barreja amb freda: V40 = 300 × (60 − 10) / (40 − 10) = 500 l.',
  'Un acumulador de 300 l a 60 °C, con agua fría a 10 °C. ¿Cuántos litros a 40 °C puede dar aproximadamente (sin pérdidas)?',
  ['≈ 500 l', '300 l', '≈ 180 l', '≈ 750 l'],
  'Se mezcla con fría: V40 = 300 × (60 − 10) / (40 − 10) = 500 l.')
q('p5', 'En un edifici amb recirculació d’ACS, els punts més llunyans tarden minuts a donar aigua calenta. Què revises?',
  ['La bomba de recirculació i l’equilibrat dels ramals', 'El diàmetre de l’escomesa de gas de la caldera', 'La pressió del vas d’expansió de calefacció', 'El termòstat d’ambient de cada habitatge'],
  'Si l’aigua calenta no arriba, la recirculació no circula prou pels ramals llunyans: bomba aturada o ramals sense equilibrar.',
  'En un edificio con recirculación de ACS, los puntos más lejanos tardan minutos en dar agua caliente. ¿Qué revisas?',
  ['La bomba de recirculación y el equilibrado de los ramales', 'El diámetro de la acometida de gas de la caldera', 'La presión del vaso de expansión de calefacción', 'El termostato de ambiente de cada vivienda'],
  'Si el agua caliente no llega, la recirculación no circula lo suficiente por los ramales lejanos: bomba parada o ramales sin equilibrar.')

# ---------- A12 Xarxes de calor ----------
q('xc2', 'Una xarxa impulsa a 80 °C. Si el retorn baixa de 50 a 40 °C, quanta més potència pot portar el mateix tub amb el mateix cabal?',
  ['≈ 33 % més', '10 % més', '≈ 25 % més', '≈ 50 % més'],
  'El ΔT passa de 30 a 40 K: 40 / 30 = 1,33. Amb el mateix cabal, un 33 % més de potència.',
  'Una red impulsa a 80 °C. Si el retorno baja de 50 a 40 °C, ¿cuánta más potencia puede llevar el mismo tubo con el mismo caudal?',
  ['≈ 33 % más', '10 % más', '≈ 25 % más', '≈ 50 % más'],
  'El ΔT pasa de 30 a 40 K: 40 / 30 = 1,33. Con el mismo caudal, un 33 % más de potencia.')
q('p2', 'Una subestació d’habitatge retorna a 60 °C a la xarxa quan no hi ha consum d’ACS. Què revises?',
  ['El manteniment en calent o el bypass, mal ajustat', 'El filtre de l’entrada d’aigua freda de l’habitatge', 'La pressió del vas d’expansió de l’edifici', 'El termòstat d’ambient del menjador'],
  'Sense consum, el retorn hauria de ser fred. Un manteniment en calent o un bypass massa obert fa passar aigua calenta directament al retorn.',
  'Una subestación de vivienda retorna a 60 °C a la red cuando no hay consumo de ACS. ¿Qué revisas?',
  ['El mantenimiento en caliente o el bypass, mal ajustado', 'El filtro de la entrada de agua fría de la vivienda', 'La presión del vaso de expansión del edificio', 'El termostato de ambiente del comedor'],
  'Sin consumo, el retorno debería ser frío. Un mantenimiento en caliente o un bypass demasiado abierto hace pasar agua caliente directamente al retorno.')
q('p6', 'Un intercanviador de plaques té ΔT₁ = 20 K en un extrem i ΔT₂ = 10 K en l’altre. Quina és la LMTD?',
  ['≈ 14,4 K', '15 K', '10 K', '≈ 20 K'],
  'LMTD = (20 − 10) / ln(20 / 10) = 10 / 0,693 ≈ 14,4 K, una mica menys que la mitjana aritmètica (15 K).',
  'Un intercambiador de placas tiene ΔT₁ = 20 K en un extremo y ΔT₂ = 10 K en el otro. ¿Cuál es la LMTD?',
  ['≈ 14,4 K', '15 K', '10 K', '≈ 20 K'],
  'LMTD = (20 − 10) / ln(20 / 10) = 10 / 0,693 ≈ 14,4 K, algo menos que la media aritmética (15 K).')
q('xc1', 'Per què una xarxa de calor gran sol connectar els edificis de manera indirecta, amb intercanviador?',
  ['Separa pressions i aigües de la xarxa i de l’edifici', 'L’intercanviador escalfa més l’aigua', 'Estalvia la bomba de l’edifici', 'L’aigua de la xarxa és potable'],
  'Així una fuga o una pressió alta de la xarxa no afecta l’edifici, i cada circuit té el seu vas i la seva aigua.',
  '¿Por qué una red de calor grande suele conectar los edificios de forma indirecta, con intercambiador?',
  ['Separa presiones y aguas de la red y del edificio', 'El intercambiador calienta más el agua', 'Ahorra la bomba del edificio', 'El agua de la red es potable'],
  'Así una fuga o una presión alta de la red no afecta al edificio, y cada circuito tiene su vaso y su agua.')

# ---------- A13 Aire ----------
q('t3', 'Una canonada d’aigua freda a 12 °C passa per un local a 25 °C i 60 % d’HR (punt de rosada ≈ 17 °C). Què passarà?',
  ['Condensarà: és per sota del punt de rosada', 'No condensa: és per sobre de 0 °C', 'Només condensa si l’aire és sec', 'L’aigua del tub gelarà'],
  'Qualsevol superfície per sota del punt de rosada condensa. Per això l’aigua freda s’aïlla amb barrera de vapor.',
  'Una tubería de agua fría a 12 °C pasa por un local a 25 °C y 60 % de HR (punto de rocío ≈ 17 °C). ¿Qué pasará?',
  ['Condensará: está por debajo del punto de rocío', 'No condensa: está por encima de 0 °C', 'Solo condensa si el aire es seco', 'El agua del tubo se helará'],
  'Cualquier superficie por debajo del punto de rocío condensa. Por eso el agua fría se aísla con barrera de vapor.')
q('ai3', 'Entren 1.000 m³/h d’aire exterior a 0 °C en una sala a 20 °C. Quina potència cal per escalfar-lo?',
  ['≈ 6,8 kW', '≈ 68 kW', '≈ 0,68 kW', '≈ 20 kW'],
  'P ≈ 0,34 · V · ΔT = 0,34 × 1.000 × 20 = 6.800 W ≈ 6,8 kW.',
  'Entran 1.000 m³/h de aire exterior a 0 °C en una sala a 20 °C. ¿Qué potencia hace falta para calentarlo?',
  ['≈ 6,8 kW', '≈ 68 kW', '≈ 0,68 kW', '≈ 20 kW'],
  'P ≈ 0,34 · V · ΔT = 0,34 × 1.000 × 20 = 6.800 W ≈ 6,8 kW.')
q('ai4', 'Un recuperador rep aire exterior a 0 °C i extracció a 20 °C, i impulsa l’aire nou a 14 °C. Quina eficiència té?',
  ['70 %', '30 %', '14 %', '100 %'],
  'η = (T impulsió − T exterior) / (T extracció − T exterior) = (14 − 0) / (20 − 0) = 0,70.',
  'Un recuperador recibe aire exterior a 0 °C y extracción a 20 °C, e impulsa el aire nuevo a 14 °C. ¿Qué eficiencia tiene?',
  ['70 %', '30 %', '14 %', '100 %'],
  'η = (T impulsión − T exterior) / (T extracción − T exterior) = (14 − 0) / (20 − 0) = 0,70.')
q('t4', 'El filtre d’aire d’una UTA està molt brut. Què passa?',
  ['Baixa el cabal d’aire i el ventilador gasta més per m³', 'Puja el cabal d’aire perquè el ventilador força més', 'L’aire surt més fred perquè el filtre l’expandeix', 'L’aire surt més humit i la bateria condensa més'],
  'El filtre brut afegeix pèrdua de pressió: el ventilador mou menys aire i gasta més per cada m³. Per això se’n vigila el Δp.',
  'El filtro de aire de una UTA está muy sucio. ¿Qué pasa?',
  ['Baja el caudal de aire y el ventilador gasta más por m³', 'Sube el caudal de aire porque el ventilador fuerza más', 'El aire sale más frío porque el filtro lo expande', 'El aire sale más húmedo y la batería condensa más'],
  'El filtro sucio añade pérdida de presión: el ventilador mueve menos aire y gasta más por cada m³. Por eso se vigila su Δp.')
q('ai1', 'Una bateria de fred refreda l’aire i en treu aigua (condensats). Per què la potència real és més gran que la calculada només amb les temperatures?',
  ['També treu calor latent en condensar la humitat', 'L’aire es fa més dens en refredar-se', 'La bateria també escalfa una part de l’aire', 'El ventilador també refreda l’aire que mou'],
  'Condensar l’aigua de l’aire demana calor latent. Per això el fred es calcula amb l’entalpia: P = 1,2 · V · Δh / 3.600.',
  'Una batería de frío enfría el aire y le quita agua (condensados). ¿Por qué la potencia real es mayor que la calculada solo con las temperaturas?',
  ['También quita calor latente al condensar la humedad', 'El aire se hace más denso al enfriarse', 'La batería también calienta parte del aire', 'El ventilador también enfría el aire que mueve'],
  'Condensar el agua del aire pide calor latente. Por eso el frío se calcula con la entalpía: P = 1,2 · V · Δh / 3.600.')

# ---------- A14 Emissors ----------
q('em1', 'Un radiador fa 1.000 W a ΔT 50. Amb aigua a 50/40 °C i 20 °C d’ambient (ΔT 25), quanta potència dona?',
  ['≈ 400 W', '500 W', '≈ 250 W', '1.000 W'],
  'P = P₅₀ · (ΔT / 50)^1,3 = 1.000 × 0,5^1,3 ≈ 406 W. No és la meitat: l’exponent ho empitjora.',
  'Un radiador da 1.000 W a ΔT 50. Con agua a 50/40 °C y 20 °C de ambiente (ΔT 25), ¿cuánta potencia da?',
  ['≈ 400 W', '500 W', '≈ 250 W', '1.000 W'],
  'P = P₅₀ · (ΔT / 50)^1,3 = 1.000 × 0,5^1,3 ≈ 406 W. No es la mitad: el exponente lo empeora.')
q('em1', 'Per què canviar una caldera per una bomba de calor pot obligar a posar radiadors més grans?',
  ['A temperatura baixa el radiador dona menys potència', 'La bomba de calor mou menys cabal', 'Els radiadors no suporten el glicol', 'La bomba de calor treballa a més pressió'],
  'La bomba de calor rendeix bé a 45–55 °C. Amb aigua menys calenta, el ΔT del radiador baixa i la potència cau més que proporcionalment.',
  '¿Por qué cambiar una caldera por una bomba de calor puede obligar a poner radiadores más grandes?',
  ['A temperatura baja el radiador da menos potencia', 'La bomba de calor mueve menos caudal', 'Los radiadores no soportan el glicol', 'La bomba de calor trabaja a más presión'],
  'La bomba de calor rinde bien a 45–55 °C. Con agua menos caliente, el ΔT del radiador baja y la potencia cae más que proporcionalmente.')
q('t2', 'En un terra radiant, per què la superfície no ha de passar de 29 °C a les zones on es viu?',
  ['Per confort dels peus i limitar la calor al terra', 'Perquè el morter es trencaria per la dilatació', 'Perquè la caldera no hi pot arribar', 'Per evitar condensacions a la superfície'],
  'Un terra més calent és incòmode per estar-hi dret. Per això el terra radiant treballa amb aigua a 35–45 °C i gran superfície.',
  'En un suelo radiante, ¿por qué la superficie no debe pasar de 29 °C en las zonas donde se vive?',
  ['Por confort de los pies y limitar el calor del suelo', 'Porque el mortero se rompería por la dilatación', 'Porque la caldera no puede llegar', 'Para evitar condensaciones en la superficie'],
  'Un suelo más caliente es incómodo para estar de pie. Por eso el suelo radiante trabaja con agua a 35–45 °C y gran superficie.')
q('t1', 'En un edifici amb fan-coils de 2 tubs, a l’entretemps la façana sud demana fred i la nord calor. Per què hi ha queixes?',
  ['Tot l’edifici rep o calor o fred, no tots dos alhora', 'Els fan-coils de 2 tubs no poden escalfar', 'Fan massa soroll a l’entretemps', 'Necessiten una caldera de gas'],
  'Amb 2 tubs només circula una aigua (calenta o freda) per a tot el circuit. Amb 4 tubs cada unitat pot triar.',
  'En un edificio con fancoils de 2 tubos, en entretiempo la fachada sur pide frío y la norte calor. ¿Por qué hay quejas?',
  ['Todo el edificio recibe o calor o frío, no ambos a la vez', 'Los fancoils de 2 tubos no pueden calentar', 'Hacen demasiado ruido en entretiempo', 'Necesitan una caldera de gas'],
  'Con 2 tubos solo circula un agua (caliente o fría) para todo el circuito. Con 4 tubos cada unidad puede elegir.')
q('t1', 'Un fan-coil en mode fred goteja pel fals sostre. Què revises primer?',
  ['La safata i el desguàs de condensats', 'La sonda de temperatura de retorn', 'La vàlvula de seguretat del circuit', 'El vas d’expansió de l’aigua freda'],
  'En fred la bateria condensa aigua de l’aire. Si la safata o el desguàs estan embussats o sense pendent, l’aigua cau.',
  'Un fancoil en modo frío gotea por el falso techo. ¿Qué revisas primero?',
  ['La bandeja y el desagüe de condensados', 'La sonda de temperatura de retorno', 'La válvula de seguridad del circuito', 'El vaso de expansión del agua fría'],
  'En frío la batería condensa agua del aire. Si la bandeja o el desagüe están atascados o sin pendiente, el agua cae.')

# ---------- A15 Control ----------
q('co2', 'Una temperatura regulada oscil·la sense parar al voltant de la consigna, amb canvis ràpids. Quin ajust és el primer sospitós?',
  ['Banda proporcional massa estreta', 'Temps integral massa llarg', 'Sonda massa precisa', 'Consigna massa baixa'],
  'Una banda massa estreta (guany alt) fa reaccionar massa fort la vàlvula a cada petit error, i el llaç oscil·la.',
  'Una temperatura regulada oscila sin parar alrededor de la consigna, con cambios rápidos. ¿Qué ajuste es el primer sospechoso?',
  ['Banda proporcional demasiado estrecha', 'Tiempo integral demasiado largo', 'Sonda demasiado precisa', 'Consigna demasiado baja'],
  'Una banda demasiado estrecha (ganancia alta) hace reaccionar demasiado fuerte la válvula a cada pequeño error, y el lazo oscila.')
q('co2', 'Un controlador només proporcional (sense integral) deixa sempre el local a 20,5 °C amb consigna 21 °C. Per què?',
  ['La part P sola deixa un error permanent', 'La sonda està mal calibrada', 'La vàlvula és massa gran', 'La integral és massa forta'],
  'La P necessita un error per donar sortida; per eliminar-lo cal la part integral (I), que va sumant l’error.',
  'Un controlador solo proporcional (sin integral) deja siempre el local a 20,5 °C con consigna 21 °C. ¿Por qué?',
  ['La parte P sola deja un error permanente', 'La sonda está mal calibrada', 'La válvula es demasiado grande', 'La integral es demasiado fuerte'],
  'La P necesita un error para dar salida; para eliminarlo hace falta la parte integral (I), que va sumando el error.')
q('co3', 'La caldera no ha d’arrencar si la bomba del primari no funciona. Com es diu aquesta condició?',
  ['Enclavament', 'Histèresi', 'Consigna', 'Banda morta'],
  'Un enclavament impedeix una acció si no es compleix una condició de seguretat (aquí, la confirmació de marxa de la bomba).',
  'La caldera no debe arrancar si la bomba del primario no funciona. ¿Cómo se llama esta condición?',
  ['Enclavamiento', 'Histéresis', 'Consigna', 'Banda muerta'],
  'Un enclavamiento impide una acción si no se cumple una condición de seguridad (aquí, la confirmación de marcha de la bomba).')
q('co4', 'La BMS no rep cap dada d’un controlador de planta, però la planta funciona bé. On mires primer?',
  ['La comunicació: bus, adreça o xarxa', 'La sonda d’impulsió', 'La vàlvula de tres vies', 'La bomba primària'],
  'Si la planta regula bé, el controlador funciona; el que falla és el camí de les dades fins a la BMS.',
  'La BMS no recibe ningún dato de un controlador de planta, pero la planta funciona bien. ¿Dónde miras primero?',
  ['La comunicación: bus, dirección o red', 'La sonda de impulsión', 'La válvula de tres vías', 'La bomba primaria'],
  'Si la planta regula bien, el controlador funciona; lo que falla es el camino de los datos hasta la BMS.')
q('t5', 'En una cascada de dues calderes, per què es va canviant quina arrenca primer?',
  ['Per repartir les hores de funcionament', 'Per estalviar gas a la nit', 'Per evitar condensacions', 'Perquè ho demana el comptador'],
  'La rotació iguala les hores i el desgast; si una falla, l’altra continua amb un ús similar.',
  'En una cascada de dos calderas, ¿por qué se va cambiando cuál arranca primero?',
  ['Para repartir las horas de funcionamiento', 'Para ahorrar gas por la noche', 'Para evitar condensaciones', 'Porque lo pide el contador'],
  'La rotación iguala las horas y el desgaste; si una falla, la otra sigue con un uso similar.')

# ---------- A16 Comptatge ----------
q('e3', 'En un comptador d’energia s’han intercanviat les sondes (la d’impulsió és al retorn). Què passa?',
  ['Veu un ΔT negatiu i no compta energia', 'Compta el doble de l’energia real', 'Compta igual: les sondes són iguals', 'Compta la meitat de l’energia'],
  'El calculador resta retorn a impulsió: amb les sondes canviades el ΔT surt negatiu i no s’acumula energia (o marca error).',
  'En un contador de energía se han intercambiado las sondas (la de impulsión está en el retorno). ¿Qué pasa?',
  ['Ve un ΔT negativo y no cuenta energía', 'Cuenta el doble de la energía real', 'Cuenta igual: las sondas son iguales', 'Cuenta la mitad de la energía'],
  'El calculador resta retorno a impulsión: con las sondas cambiadas el ΔT sale negativo y no se acumula energía (o marca error).')
q('e2', 'Un habitatge mou com a màxim 0,4 m³/h i s’hi posa un comptador de qp 2,5 m³/h «per si de cas». Quin és el risc?',
  ['Treballar gairebé sempre a cabals molt baixos', 'Que es trenqui per sobrepressió', 'Que la bomba no hi arribi', 'Cap: com més gran, més precís'],
  'Un comptador sobredimensionat passa moltes hores a prop del qi, on la precisió és pitjor. El qp s’ha d’acostar al cabal real.',
  'Una vivienda mueve como máximo 0,4 m³/h y se pone un contador de qp 2,5 m³/h «por si acaso». ¿Cuál es el riesgo?',
  ['Trabajar casi siempre a caudales muy bajos', 'Que se rompa por sobrepresión', 'Que la bomba no llegue', 'Ninguno: cuanto más grande, más preciso'],
  'Un contador sobredimensionado pasa muchas horas cerca del qi, donde la precisión es peor. El qp debe acercarse al caudal real.')
q('e1', 'Un comptador d’energia registra 5 m³ amb un ΔT mitjà de 20 K. Quanta energia aproximadament?',
  ['≈ 116 kWh', '100 kWh', '≈ 1.163 kWh', '≈ 5,8 kWh'],
  'E ≈ V · ΔT · 1,163 = 5 × 20 × 1,163 ≈ 116 kWh.',
  'Un contador de energía registra 5 m³ con un ΔT medio de 20 K. ¿Cuánta energía aproximadamente?',
  ['≈ 116 kWh', '100 kWh', '≈ 1.163 kWh', '≈ 5,8 kWh'],
  'E ≈ V · ΔT · 1,163 = 5 × 20 × 1,163 ≈ 116 kWh.')
q('e6', 'Segons el RD 736/2020, fins quan poden seguir sense lectura remota els comptadors i repartidors ja instal·lats?',
  ['Fins a l’1 de gener de 2027', 'Fins al 2020', 'Sempre: és voluntari', 'Fins al 2040'],
  'Els equips instal·lats abans de l’entrada en vigor havien de ser de lectura remota abans de l’1/1/2027.',
  'Según el RD 736/2020, ¿hasta cuándo pueden seguir sin lectura remota los contadores y repartidores ya instalados?',
  ['Hasta el 1 de enero de 2027', 'Hasta 2020', 'Siempre: es voluntario', 'Hasta 2040'],
  'Los equipos instalados antes de la entrada en vigor debían ser de lectura remota antes del 1/1/2027.')
q('e4', 'Un comptador mecànic en un circuit vell amb magnetita es frena i compta menys. Quina alternativa és millor?',
  ['Un d’ultrasons, sense parts mòbils', 'Un de mecànic més petit', 'Un de més pressió nominal', 'Treure el filtre del davant'],
  'L’ultrasò no té turbina que es pugui frenar per la brutícia (tot i que cal filtrar i purgar igualment).',
  'Un contador mecánico en un circuito viejo con magnetita se frena y cuenta menos. ¿Qué alternativa es mejor?',
  ['Uno de ultrasonidos, sin partes móviles', 'Uno mecánico más pequeño', 'Uno de más presión nominal', 'Quitar el filtro de delante'],
  'El ultrasonido no tiene turbina que se pueda frenar por la suciedad (aunque hay que filtrar y purgar igualmente).')

# ---------- A17 Comunicacions ----------
q('c8', 'Un comptador d’aigua té sortida de polsos d’1 pols = 10 l. Si n’envia 350, quin volum ha passat?',
  ['3,5 m³', '35 m³', '0,35 m³', '350 l'],
  'Volum = polsos × constant = 350 × 10 l = 3.500 l = 3,5 m³.',
  'Un contador de agua tiene salida de pulsos de 1 pulso = 10 l. Si envía 350, ¿qué volumen ha pasado?',
  ['3,5 m³', '35 m³', '0,35 m³', '350 l'],
  'Volumen = pulsos × constante = 350 × 10 l = 3.500 l = 3,5 m³.')
q('c1', 'Un bus RS-485 funcionava bé amb 3 equips a prop. En allargar-lo fins a 900 m apareixen errors. Què hi falta probablement?',
  ['Terminació de 120 Ω als extrems', 'Un cable més prim', 'Alimentar-lo a 230 V', 'Treure la pantalla del cable'],
  'En línies llargues els senyals reboten als extrems si no hi ha resistències de terminació (≈ 120 Ω, la impedància del cable).',
  'Un bus RS-485 funcionaba bien con 3 equipos cerca. Al alargarlo hasta 900 m aparecen errores. ¿Qué falta probablemente?',
  ['Terminación de 120 Ω en los extremos', 'Un cable más fino', 'Alimentarlo a 230 V', 'Quitar la pantalla del cable'],
  'En líneas largas las señales rebotan en los extremos si no hay resistencias de terminación (≈ 120 Ω, la impedancia del cable).')
q('c4', 'Llegeixes un float32 d’un comptador per Modbus i surt un número absurd (per exemple 4,6·10⁻⁴¹). Què proves primer?',
  ['Canviar l’ordre de les dues paraules', 'Canviar la velocitat del bus', 'Canviar l’adreça de l’esclau', 'Canviar el cable'],
  'Si la lectura arriba però el valor és absurd, la comunicació va bé: el més habitual és l’ordre de les paraules (high/low word first).',
  'Lees un float32 de un contador por Modbus y sale un número absurdo (por ejemplo 4,6·10⁻⁴¹). ¿Qué pruebas primero?',
  ['Cambiar el orden de las dos palabras', 'Cambiar la velocidad del bus', 'Cambiar la dirección del esclavo', 'Cambiar el cable'],
  'Si la lectura llega pero el valor es absurdo, la comunicación va bien: lo más habitual es el orden de las palabras (high/low word first).')

# ---------- A18 Normativa ----------
q('n1', 'Una instal·lació tèrmica nova de 45 kW: quin document demana el RITE?',
  ['Una memòria tècnica', 'Un projecte', 'Cap: és petita', 'Només el butlletí elèctric'],
  'RITE art. 15: entre 5 i 70 kW, memòria tècnica; per sobre de 70 kW, projecte.',
  'Una instalación térmica nueva de 45 kW: ¿qué documento pide el RITE?',
  ['Una memoria técnica', 'Un proyecto', 'Ninguno: es pequeña', 'Solo el boletín eléctrico'],
  'RITE art. 15: entre 5 y 70 kW, memoria técnica; por encima de 70 kW, proyecto.')
q('n1', 'I si la instal·lació tèrmica nova és de 120 kW?',
  ['Un projecte d’un tècnic competent', 'Una memòria tècnica', 'Cap document especial', 'Una declaració del client'],
  'RITE art. 15: per sobre de 70 kW cal projecte.',
  '¿Y si la instalación térmica nueva es de 120 kW?',
  ['Un proyecto de un técnico competente', 'Una memoria técnica', 'Ningún documento especial', 'Una declaración del cliente'],
  'RITE art. 15: por encima de 70 kW hace falta proyecto.')
q('nr3', 'Un equip amb gas fluorat té una fuga al circuit frigorífic. Qui el pot manipular?',
  ['Personal amb certificació de gasos fluorats', 'Qualsevol lampista', 'El mateix client', 'L’electricista de manteniment'],
  'La manipulació de gasos fluorats (càrrega, recuperació, reparació de fuites) està reservada a personal certificat.',
  'Un equipo con gas fluorado tiene una fuga en el circuito frigorífico. ¿Quién lo puede manipular?',
  ['Personal con certificación de gases fluorados', 'Cualquier fontanero', 'El propio cliente', 'El electricista de mantenimiento'],
  'La manipulación de gases fluorados (carga, recuperación, reparación de fugas) está reservada a personal certificado.')
q('nr1', 'Per dimensionar l’ACS d’un habitatge, quin consum de referència dona el CTE (DB HE4)?',
  ['≈ 28 l/persona·dia a 60 °C', '≈ 100 l/persona·dia a 45 °C', '≈ 5 l/persona·dia a 60 °C', '≈ 28 l/persona·hora a 40 °C'],
  'La referència d’habitatge és d’uns 28 litres per persona i dia a 60 °C.',
  'Para dimensionar el ACS de una vivienda, ¿qué consumo de referencia da el CTE (DB HE4)?',
  ['≈ 28 l/persona·día a 60 °C', '≈ 100 l/persona·día a 45 °C', '≈ 5 l/persona·día a 60 °C', '≈ 28 l/persona·hora a 40 °C'],
  'La referencia de vivienda es de unos 28 litros por persona y día a 60 °C.')

# ---------- A19 Ofertes ----------
q('of2', 'Et demanen preu d’una bomba «per a un circuit de calefacció» sense cap altra dada. Què demanes primer?',
  ['Cabal i alçada (o potència i ΔT)', 'El color de la bomba', 'La marca de la caldera', 'Només la tensió'],
  'Sense punt de treball no es pot triar cap bomba. Si no el saben, amb la potència i el ΔT pots calcular el cabal.',
  'Te piden precio de una bomba «para un circuito de calefacción» sin ningún otro dato. ¿Qué pides primero?',
  ['Caudal y altura (o potencia y ΔT)', 'El color de la bomba', 'La marca de la caldera', 'Solo la tensión'],
  'Sin punto de trabajo no se puede elegir ninguna bomba. Si no lo saben, con la potencia y el ΔT puedes calcular el caudal.')
q('n3', 'Proposes una vàlvula alternativa a la del plec. Què ha d’incloure la proposta?',
  ['Les prestacions comparades amb les fitxes', 'Només el preu més baix', 'Només el nom de la marca', 'Res: n’hi ha prou dient «equivalent»'],
  'Perquè l’acceptin cal demostrar que fa el mateix: Kv, DN, PN, característica, actuador, senyal i certificats.',
  'Propones una válvula alternativa a la del pliego. ¿Qué debe incluir la propuesta?',
  ['Las prestaciones comparadas con las fichas', 'Solo el precio más bajo', 'Solo el nombre de la marca', 'Nada: basta con decir «equivalente»'],
  'Para que la acepten hay que demostrar que hace lo mismo: Kv, DN, PN, característica, actuador, señal y certificados.')
q('of1', 'En un esquema hidràulic veus una línia discontínua entre una sonda i el regulador. Què és?',
  ['Un senyal de control', 'Una canonada de retorn', 'Una canonada d’ACS', 'Un desguàs'],
  'Per conveni, el traç discontinu indica senyals i control; les canonades van en traç continu de colors.',
  'En un esquema hidráulico ves una línea discontinua entre una sonda y el regulador. ¿Qué es?',
  ['Una señal de control', 'Una tubería de retorno', 'Una tubería de ACS', 'Un desagüe'],
  'Por convenio, el trazo discontinuo indica señales y control; las tuberías van en trazo continuo de colores.')

# ---------- A20 Projectes integradors ----------
q('pi3', 'Substitueixes una caldera per una bomba de calor en un edifici amb radiadors calculats a 80/60 °C. Què comproves primer?',
  ['Si els radiadors donen prou potència a 50–55 °C', 'Si el gas arriba a la nova màquina', 'Si la xemeneia és prou alta', 'Si els radiadors són d’alumini'],
  'A temperatura més baixa els radiadors donen molta menys potència: cal comprovar-ho estança per estança abans de triar la màquina.',
  'Sustituyes una caldera por una bomba de calor en un edificio con radiadores calculados a 80/60 °C. ¿Qué compruebas primero?',
  ['Si los radiadores dan suficiente potencia a 50–55 °C', 'Si el gas llega a la nueva máquina', 'Si la chimenea es lo bastante alta', 'Si los radiadores son de aluminio'],
  'A temperatura más baja los radiadores dan mucha menos potencia: hay que comprobarlo estancia por estancia antes de elegir la máquina.')
q('pi5', 'Un circuit no escalfa: la bomba està en marxa i la caldera és a 70 °C, però la impulsió del circuit és freda. Què sospites?',
  ['No circula aigua: vàlvula tancada, aire o filtre', 'La caldera té massa potència', 'Els radiadors són massa grans', 'La sonda exterior està desconnectada'],
  'Si la bomba gira però l’aigua calenta no arriba, el cabal està bloquejat: comprova vàlvules, purga l’aire i neteja el filtre.',
  'Un circuito no calienta: la bomba está en marcha y la caldera está a 70 °C, pero la impulsión del circuito está fría. ¿Qué sospechas?',
  ['No circula agua: válvula cerrada, aire o filtro', 'La caldera tiene demasiada potencia', 'Los radiadores son demasiado grandes', 'La sonda exterior está desconectada'],
  'Si la bomba gira pero el agua caliente no llega, el caudal está bloqueado: comprueba válvulas, purga el aire y limpia el filtro.')
q('pi4', 'En equilibrar fan-coils amb PICV, l’últim no arriba al cabal: la PICV demana 25 kPa mínim i n’hi arriben 15. Què fas?',
  ['Pujar l’alçada (consigna) de la bomba', 'Tancar la PICV d’aquest fan-coil', 'Baixar la temperatura de l’aigua', 'Treure el filtre del fan-coil'],
  'La PICV necessita el seu Δp mínim per controlar. Cal més pressió disponible a l’índex: puja la consigna de la bomba fins que hi arribin 25 kPa.',
  'Al equilibrar fancoils con PICV, el último no llega al caudal: la PICV pide 25 kPa mínimo y le llegan 15. ¿Qué haces?',
  ['Subir la altura (consigna) de la bomba', 'Cerrar la PICV de ese fancoil', 'Bajar la temperatura del agua', 'Quitar el filtro del fancoil'],
  'La PICV necesita su Δp mínimo para controlar. Hace falta más presión disponible en el índice: sube la consigna de la bomba hasta que lleguen 25 kPa.')
q('pi2', 'Integres 40 comptadors M-Bus a la BMS i n’hi ha un que no respon; els altres sí. Què proves primer?',
  ['La seva adreça i el cablejat fins a ell', 'Canviar la velocitat de tot el bus', 'Reiniciar la BMS', 'Canviar tots els comptadors'],
  'Si la resta responen, el bus funciona: el problema és d’aquest equip (adreça repetida o mal configurada, connexió o alimentació).',
  'Integras 40 contadores M-Bus en la BMS y hay uno que no responde; los demás sí. ¿Qué pruebas primero?',
  ['Su dirección y el cableado hasta él', 'Cambiar la velocidad de todo el bus', 'Reiniciar la BMS', 'Cambiar todos los contadores'],
  'Si el resto responden, el bus funciona: el problema es de ese equipo (dirección repetida o mal configurada, conexión o alimentación).')
q('pi1', 'Una subestació d’habitatge ha de donar 30 kW amb un salt de 30 K al primari. Quin cabal de primari cal?',
  ['≈ 0,86 m³/h', '≈ 2,6 m³/h', '≈ 0,26 m³/h', '≈ 8,6 m³/h'],
  'Q = P / (1,163 · ΔT) = 30 / (1,163 × 30) ≈ 0,86 m³/h.',
  'Una subestación de vivienda debe dar 30 kW con un salto de 30 K en el primario. ¿Qué caudal de primario hace falta?',
  ['≈ 0,86 m³/h', '≈ 2,6 m³/h', '≈ 0,26 m³/h', '≈ 8,6 m³/h'],
  'Q = P / (1,163 · ΔT) = 30 / (1,163 × 30) ≈ 0,86 m³/h.')

out = {}
rnd = random.Random(7)  # ordre fix: el fitxer no canvia si no canvien les preguntes
for lid, ca, oca, eca, es, oes, ees in C:
    k = rnd.randrange(4); perm = list(range(4)); rnd.shuffle(perm)
    perm.remove(0); perm.insert(k, 0)  # la correcta (0) queda a la posició k
    out.setdefault(lid, []).append({'a': k, 'cas': 1, 'ca': {'q': ca, 'o': [oca[i] for i in perm], 'e': eca}, 'es': {'q': es, 'o': [oes[i] for i in perm], 'e': ees}})
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'casos.json')
with open(p, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print(len(C), 'casos a', len(out), 'lliçons')

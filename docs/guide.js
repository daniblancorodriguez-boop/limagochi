/* ==========================================================================
   LIMAGOCHI · Guía básica para cuidar tu Limagochi
   Resumen de todas las instrucciones del juego. Las palabras clave se leen de voice.js,
   así que la guía siempre está al día con lo que entiende la mascota.
   ========================================================================== */
(() => {
'use strict';
window.LIMA = window.LIMA || {};
const L = LIMA;
const A = () => L.api;

const el = (cls, text) => { const e = document.createElement('div'); e.className = cls; e.textContent = text; return e; };
const H = t => el('gh', t);
const P = t => el('gp', t);
const LI = t => el('gp gli', '• ' + t);

function keywords() {
  const v = L.voice;
  if (!v) return [];
  return [
    H('🎯 Trucos (di la palabra y repítela)'),
    ...v.tricks.map(t => LI(`${t.icon} ${t.name}: «${[...new Set(t.keys)].join('», «')}»`)),
    H('🗣 Palabras que puede aprender a decir'),
    ...v.words.map(w => LI(`${w.icon} «${w.say}»: di «${[...new Set(w.keys)].join('», «')}»`))
  ];
}

const TOPICS = [
  { icon: '🦋', title: 'Insectos y álbum', body: () => [
    H('11 bichos en el jardín'),
    LI('Aparecen solos mientras estás en el 🌳 jardín. Tócalos para atraparlos y ganar monedas o felicidad.'),
    LI('Álbum de insectos: ☰ Menú → 🦋 Insectos. +3 🪙 por cada especie nueva y 100 🪙 al completarlo.'),
    LI('Algunos salen solo de noche (la luciérnaga) y hay una legendaria, la mariposa dorada, que casi nunca aparece.')
  ] },
  { icon: '🎰', title: 'Casino y más juegos', body: () => [
    H('🎮 Jugar → 🎰 Casino (dinero ficticio)'),
    LI('Tragaperras y ruleta de apuestas: apuesta máxima 10 🪙, 60 jugadas al día y el casino cierra si pierdes 50 🪙 en un día.'),
    LI('🎁 Ruleta del día: un giro gratis cada día con premio de 0 a 15 🪙.'),
    H('Otros juegos'),
    LI('🎣 Pesca: toca justo cuando pique. Los peces van a Sanas.'),
    LI('✊ Piedra, papel o tijera: gana 2 de 3 contra Limagochi.'),
    LI('🏃 Carrera: toca para saltar las vallas y llegar antes que el rival.')
  ] },
  { icon: '🎨', title: 'Estudio y talentos', body: () => [
    H('4.º cuarto: el botón → lleva al 🎨 Estudio'),
    LI('Compra en la tienda el 🎨 caballete, el ✍️ escritorio o el 🎹 piano. Toca el objeto para que practique (solo si está bien: sin hambre, tristeza ni sueño).'),
    LI('Cuanta más disciplina, más dura la sesión (de 10 a 60 min). Mientras practica verás arriba una barra con su nivel; también sale cuando le hablas con 🎤.'),
    LI('Sigue practicando con la app cerrada y te avisa al terminar. Cada sesión deja un cuadro, una canción o un capítulo; 4 capítulos = un libro, que vale mucho más.'),
    LI('Vende en 🧾 el mercado: el precio sube con la calidad, cambia cada día (±20%), baja si vendes muchas obras iguales y a veces llega un mecenas que paga el doble.'),
    LI('Con talentos a nivel 10 o más gana disciplina, pero felicidad y energía bajan algo más rápido. Si deja de practicar, se oxida muy despacio. La música suena mejor cuanto más nivel.')
  ] },
  { icon: '🍳', title: 'Cocina y habilidades', body: () => [
    H('5.º cuarto: 🍳 Cocina'),
    LI('Pulsar 🍔 lleva a Limagochi a la cocina y abre la nevera. La nevera básica trae pocos alimentos (se reponen despacio); el arroz siempre está.'),
    LI('🧊 Nevera mejorada (tienda): todas las comidas y guarda lo fresco (huerto, fruta, pescado, gourmet) 3-5 días. Sin ella, lo fresco dura 1 día. 🟢🟡🔴 indica su frescura; comer algo pasado puede enfermarlo.'),
    LI('🍳 Fogón y ♨️ Horno (tienda, se compran por separado): el fogón guisa sopas, curry o paella; el horno hace tartas, bizcochos, pizza y asados. Con los dos la cocina queda completa. Combina ingredientes (en las cantidades justas) y cocina platos. Cuanto más nivel de cocina, mejores platos, más recetas y menos quemados.'),
    LI('☕ Cafetera (tienda): energía rápida, pero más caca, menos disciplina y peor sueño. Máximo 3 al día (más lo pone nervioso); de noche le quita el sueño.'),
    H('Más habilidades'),
    LI('🌱 Jardinería: sube trabajando el huerto y el manzano. Más nivel: plantas más rápidas, cosechas extra y 🍓 fresas (nivel 30).'),
    LI('🎣 Pesca: sube pescando. Más nivel: pican antes, peces más grandes y 🐟 atún (nivel 40). La 🎣 caña mejor ayuda.'),
    LI('🏅 Deporte: sube con la pelota (más en el jardín), la 🏋️ tele con ejercicio y la carrera. Más nivel: gasta menos energía y corre más.'),
    LI('Al practicar aparece arriba una barra con el nivel. Ver todo en ☰ Menú → talentos.')
  ] },
  { icon: '🌳', title: 'El jardín', body: () => [
    H('Tercer cuarto: el botón → de la esquina recorre salón, cuarto, jardín, estudio y cocina. Toca el nombre del cuarto (abajo a la izquierda) para elegir uno directamente; un punto rojo avisa de que hay algo allí'),
    LI('🪑 Tumbona: tómala para tomar el sol (recupera energía). 🏊 Piscina: chapuzón de día (mucha felicidad y se limpia); cansado, puede resfriarse.'),
    LI('🌳 Manzano: riégalo (💧 cuando lo pide). Crece por fases y da hasta 3 manzanas a la vez; recógelas tocándolo.'),
    LI('🥕 Huerto: compra semillas en la tienda, plántalas, riégalas y cosecha. Lo cosechado sale en 🥗 Sanas.'),
    LI('🦋 Bichos: aparecen solos en el jardín; tócalos para atraparlos (felicidad, monedas o miel 🍯; la abeja a veces pica).'),
    LI('⚽ La pelota también se puede usar en el jardín.')
  ] },
  { icon: '🛋️', title: 'Muebles de la casa', body: () => [
    H('Compra muebles en la 🛒 tienda'),
    LI('Hay dos cuartos: 🛋️ Salón (sofá, tele, planta, alfombra, pelota, peluche) y 🛏️ Cuarto (cama, lámpara, cuadro). Cambia con el botón de la esquina inferior derecha de la pantalla. Al dormir con cama, se va solo al cuarto.'),
    LI('El botón ▦ de abajo muestra u oculta la rejilla de píxeles.'),
    LI('Una vez en casa, TOCA el mueble en la pantalla para usarlo.'),
    LI('🛋️ Sofá: Sentarse (sube la felicidad) o Tumbarse (recupera energía). Se levanta solo al rato.'),
    LI('📺 Tele: Encender, Ver la tele (mucha felicidad, pero baja un poco la disciplina) y Apagar.'),
    LI('🛏️ Cama: Tumbarse de día para descansar. De noche, al apagar la luz (o al irse a dormir solo) se acuesta en ella y descansa mejor.'),
    LI('🧸 Peluche: toca para Abrazar (+felicidad, cada 15 min).'),
    LI('⚽ Pelota: toca para jugar con ella (+felicidad, cada 10 min).'),
    LI('💡 Lámpara: enciéndela y sube la felicidad poco a poco (se apaga al dormir).'),
    LI('🪴 Planta: toca para regarla (+felicidad, cada 30 min).'),
    LI('🖼️ Cuadro y 🟣 alfombra: solo decoran la casa.')
  ] },
  { icon: '🚿', title: 'Higiene y ducha', body: () => [
    H('La barra 🧼 de higiene'),
    LI('Con el tiempo (y con cada caquita sin limpiar) se ensucia. A partir del 60% te avisa.'),
    LI('Si la higiene llega a casi 0 baja la felicidad y aumenta el riesgo de enfermar.'),
    H('Cómo se ducha'),
    LI('Pulsa 🚿 y FROTA con el dedo (o el ratón) las manchas marrones con la esponja. Cuanto más limpies, mejor.'),
    LI('Una ducha al día es lo ideal. No se puede duchar enfermo, dormido ni si ya está limpio.')
  ] },
  { icon: '✉️', title: 'Buzón e historias', body: () => [
    LI('☰ Menú → 📜 Historial: cada Limagochi que has criado (forma, edad, causa del final, talentos y 🪙 ganadas). Al pedir un huevo nuevo eliges «Conservar bienes» (monedas y compras) o «Empezar desde 0»; el álbum, los logros y el historial siempre se guardan, y las habilidades empiezan en 0.'),
    LI('☰ Menú → ✉️ Buzón: tu Limagochi te escribe cuando evoluciona, aprende algo o recibe visitas.'),
    LI('Durante cada evento de temporada llega una historia de 3 capítulos (días 1, 3 y 5).'),
    LI('Al leer el capítulo final ganas 10 🪙 y un 🎩 recuerdo: elige gorro en Buzón → Recuerdos.')
  ] },
  { icon: '🏫', title: 'Colegio y trabajo', body: () => [
    LI('Cada día, 5 minutos antes de la hora elegida, aparece «🚌 El bus espera». Si lo aceptas, se va 5 horas: de niño o adolescente al cole, de adulto al trabajo.'),
    LI('Mientras está fuera no hace caca, no enferma y las barras bajan despacio. Si no vas, no pasa nada: solo no aprende, no cobra ni asciende.'),
    LI('🏫 Cole: aprende un poco de cada habilidad y practica alguna palabra o truco; más si está contento, con disciplina y listo.'),
    LI('💼 Trabajo: cuando una habilidad llega a nivel 10 llega una oferta al buzón. Elige puesto en ☰ Menú → 💼 Trabajo. Cobra cada día y asciende (4 rangos) con días trabajados y nivel de habilidad.'),
    LI('⚙️ Ajustes: horario (siempre 5 h y nunca en tu descanso), desactivar el cole/trabajo e «Ir solo sin preguntar» para que vaya aunque tengas la app cerrada.')
  ] },
  { icon: '🤝', title: 'Visitas de amigos', body: () => [
    LI('☰ Menú → 🤝 Visitas: enseña tu QR o manda tu enlace. Tu amigo lo abre y tu Limagochi irá a visitarle.'),
    LI('Para recibir una visita pega el enlace de tu amigo, o ábrelo directamente.'),
    LI('🎁 Regalos: en Visitas pulsa «Enviar un regalo» y elige comida de tu huerto, un plato cocinado o flores (se compran en 🛒 → 🎁). Se crea un enlace o QR que tu amigo abre una sola vez en los 7 días siguientes (máximo 5 regalos al día). Las flores le suben mucho la felicidad.'),
    LI('Cada amigo da premio una vez cada 20 horas. Hay logros por tener amigos.')
  ] },
  { icon: '🍔', title: 'Cuidados básicos', body: () => [
    H('Los 4 medidores'),
    LI('🍖 Hambre: corazones llenos = saciado. Dale de comer antes de que se vacíen.'),
    LI('⏱ De bebé y de niño los corazones se vacían MUCHO más deprisa (y hace más caca) que de adulto.'),
    LI('🤒 Poco antes de crecer se pone malito (no cuenta como error). De viejo enferma cada día y necesita dosis doble.'),
    LI('😊 Felicidad: juega con él y dale snacks de vez en cuando.'),
    LI('⚡ Energía: se gasta despierto y se recupera durmiendo.'),
    LI('🎓 Disciplina: sube regañándolo (📢) cuando te llama sin motivo; baja sola con el tiempo.'),
    H('Las acciones'),
    LI('🍔 Alimentar, tres tipos: 🥗 SANAS (lentejas, pollo, arroz…: dan energía y disciplina, pero animan poco), 🍔 RÁPIDA (perrito, pizza, patatas…: animan mucho, pero bajan la disciplina, ensucian y engordan) y 🍬 SNACKS (engordan y dan caries).'),
    LI('👅 Paladar (📊 Estado): si come mucha rápida o dulces se acostumbra y puede RECHAZAR la comida sana y enfadarse (de 3 a 5 veces seguidas como mucho, menos si tiene disciplina alta). Insiste con la sana y se reeduca.'),
    LI('🎓 Cada cosa que aprende al hablarle sube un poquito su disciplina.'),
    LI('🎮 Jugar: minijuegos que dan felicidad y 🪙, gastan energía y hacen adelgazar.'),
    LI('💊 Curar: si se enferma (cara triste y pálida) hacen falta 2 dosis.'),
    LI('🧹 Limpiar: quita las caquitas; si se acumulan enferma.'),
    LI('💡 Luz: apaga la luz para que duerma.'),
    LI('📢 Regañar: solo cuando te llama (❗). Si lo regañas sin motivo se pone triste.'),
    LI('😈 Travesuras: de vez en cuando (más si tiene poca disciplina) grita por el altavoz o pinta la pared. Regáñalo con 📢 (+disciplina) y quita los garabatos con 🧹. No hay castigo si tardas.'),
    LI('🎤 Hablarle: ver «Hablarle y enseñar».'),
    H('Avisos'),
    P('El ❗ de la esquina y el título de la pestaña avisan de que algo falla. Pulsa el ❗ para saber qué.'),
    P('Cada regaño acertado sube la disciplina un 25%. Un error de cuidado es: dejar que el hambre llegue a 0, 3 caquitas sin limpiar, enfermo sin curar durante 1 hora o ignorar una llamada 45 minutos. Los errores afectan a la evolución.')
  ] },
  { icon: '📈', title: 'Crecimiento y evolución', body: () => [
    H('Tiempos (como el Tamagotchi original)'),
    LI('🥚 Huevo: 5 minutos.'),
    LI('👶 Bebé: ~65 minutos.'),
    LI('🧒 Niño: hasta el día 3 de vida.'),
    LI('😎 Adolescente: hasta el día 6.'),
    LI('🌟 Adulto: unos 16 días de vida (menos si está obeso).'),
    H('Qué forma tendrá'),
    LI('🥋 Lima Sumo: si llega a adulto con 60 g o más (obesidad extrema), se hace Lima Sumo (con dieta de dulces, Lima Glotona). Le da pereza moverse: rechaza el deporte, la pelota y los juegos de correr o esquivar hasta que adelgace.'),
    LI('De bebé a niño: con 0–1 errores sale Niño bueno; con más, Niño travieso.'),
    LI('De niño a adolescente: con 0–3 errores sale Lima Joven; con 4 o más, Lima Macarra.'),
    LI('De adolescente a adulto cuenta su dieta dominante (verduras, carne o dulces) y los errores cometidos de adolescente (día 3 al 6): 0–1 = forma excelente, 2–4 = normal, 5 o más = descuidada. Estudiosa, Mimosa y Dormilona descuentan 1 error.'),
    LI('⭐ Estrella: ≤1 error de adolescente, disciplina ≥80% y dieta variada. ¡La más difícil!'),
    LI('Formas por talento: si al hacerse adulto tiene pintura, escritura, música, cocina, deporte, jardinería o pesca a nivel 60 o más, será Lima Artista, Sabia, Bardo, Chef, Atleta, Jardinera o Pescadora (gana el talento más alto). Con 3 talentos a nivel 65 o más: Lima Maestra (secreta).'),
    LI('Adolescentes con carácter (con 2 errores o menos): Estudiosa (15 lecciones de voz), Juguetona (juega muchísimo), Mimosa (peluche y sofá) y Dormilona (duerme y descansa mucho de niño).'),
    P('Mira ☰ Menú → 📖 Álbum para ver todas las formas y cómo conseguir cada una.'),
    H('Peligros'),
    P('Si pasa mucho tiempo con hambre a cero, enfermo o con 4 caquitas, acaba muriendo (unas 12 horas seguidas de descuido). Con el peso por encima del límite está obeso: enferma más y vive menos.')
  ] },
  { icon: '🪨', title: 'Clases de Limagochi', body: () => [
    P('Al pedir un 🥚 Nuevo huevo eliges la clase. La pantalla, las comidas y las acciones son iguales: solo cambian el ritmo y las formas.'),
    H('🌿 Naturaleza'),
    P('La clase de siempre (Lima Verde): cuidados estándar y el árbol de evolución de arriba.'),
    H('🪨 Roca (independiente)'),
    LI('Sus barras bajan 3 veces más despacio (×0,35), las caquitas y las enfermedades son menos frecuentes… pero lo que sube (comer, jugar, mimos) cuenta la mitad. Con una visita corta basta para que no pase nada, y las sesiones largas compensan.'),
    LI('Evoluciona por constancia, no por cuidados intensivos: cuenta cuántos días tiene al menos 2 visitas separadas 3 horas o más.'),
    LI('Niño: Canto (0–1 errores) o Grava. Adolescente (día 3): Peña musgosa (aguanta 8 h fuera con las barras >40), Peña lisa (20 juegos, Kart incluido), Peña firme (visitas separadas 2 de los 3 días) o Peña rodada.'),
    LI('Adulto (día 6): cuentan solo los días 4–6. Obelisco (3 talentos ≥65), forma de talento (≥60), Diamante (secreta: constancia 3/3, ≤1 error, disciplina ≥80, dieta variada), Geoda (40 mimos y juegos), Peñasco/Turrón (≥60 g) o, si no, dieta × constancia: 12 formas (Granito, Gneis, Conglomerado, Musgo, Liquen, Mohosa, Hierro, Óxido, Escoria, Cuarzo, Ámbar, Terrón).'),
    H('🔥 Fuego (intensa)'),
    LI('Sus barras bajan ×1,5 y las caquitas llegan antes, pero lo que sube (comer, jugar, mimos, dormir) rinde ×1,6. Pide más atención y responde rápido.'),
    LI('Evoluciona por actividad: minijuegos ganados, carreras de Lima Kart y visitas frecuentes.'),
    LI('Niño: Llama (0–1 errores) o Ascua. Adolescente (día 3): Brasa viva (5 victorias), Antorcha (6 carreras de Kart), Hoguera (3 visitas al día separadas 1 h en 2 de los 3 días) o Ceniza.'),
    LI('Adulto (día 6, cuentan los días 4–6): Supernova (3 talentos ≥65), forma de talento (≥60), Fénix (secreta: 12 victorias, 10 carreras, ≤1 error, disciplina ≥80), Hogar (25 mimos), Magma/Fondant (≥60 g) o, si no, dieta × actividad (25+ / 10+ / menos juegos): 12 formas.'),
    H('🌙 Luna (nocturna)'),
    LI('Sus barras bajan ×0,6 (de noche solo ×0,3) y suben ×0,8, pero duerme mejor de noche (×1,3). Las caquitas y enfermedades son algo menos frecuentes.'),
    LI('Evoluciona por hábitos: visitas de noche (21–7 h) y de día (8–20 h), horas de sueño y mimos.'),
    LI('Niño: Creciente (0–1 errores) o Menguante. Adolescente (día 3): Soñadora (25 h de sueño), Eclipse (visitas de noche y de día el mismo día en 2 de 3 días), Noctámbula (visitas de noche 2 de 3 días) o Penumbra.'),
    LI('Adulto (día 6, cuentan los días 4–6): Eclipse Total (3 talentos ≥65), forma de talento (≥60), Luna Llena (secreta: visita nocturna los 3 días, 15 h de sueño, ≤1 error, disciplina ≥80), Nana (25 mimos), Nube/Algodón (≥60 g) o, si no, dieta × noches con visita (3 / 2 / 0–1): 12 formas.'),
    H('✨ Cosmos (curiosa)'),
    LI('La felicidad baja ×0,6 y aprende talentos ×1,4 más rápido, pero se despista (disciplina ×1,4), gasta más energía (×1,2) y come algo más (×1,1).'),
    LI('Evoluciona por talentos: lecciones de voz, juego y niveles de pintura, escritura, música, cocina, deporte, jardinería y pesca.'),
    LI('Niño: Nebulosa (0–1 errores) o Asteroide. Adolescente (día 3): Astronauta (15 lecciones), Satélite (talentos sumando 30), Cometín (mucho juego) o Polvareda.'),
    LI('Adulto: Lima Universo (3 talentos ≥65), forma de talento (≥60), Galaxia (secreta: ≤1 error, disciplina ≥80 y 2 talentos ≥40), Alienígena (25 mimos), Agujero Negro o Gigante Roja (≥60 g) o, si no, dieta × talentos de nivel 30 (2 / 1 / 0): 12 formas.'),
    P('Cada clase tiene su propio álbum en 📖 Álbum.')
  ] },
  { icon: '🎓', title: 'Hablarle y enseñar', body: () => [
    H('Cómo funciona'),
    LI('Pulsa 🎤 en la pantalla principal y dile una palabra clave en voz alta (necesitas permitir el micrófono; funciona mejor en Chrome).'),
    LI('Cada vez que lo repites aprende un poco más. Los trucos y palabras aprendidos al 100% los hace a la primera.'),
    LI('Cuanto más lo entrenas con palabras clave, más listo se vuelve y más rápido aprende (🧠 en 📊 Estado).'),
    LI('Pero estudiar cansa: cada lección le quita diversión. Tras unas 8 lecciones seguidas se cansa y no querrá escuchar durante aproximadamente una hora. Si insistes, se enfada.'),
    LI('Un bebé solo balbucea; un adulto bien criado pronuncia perfecto. También olvida poco a poco lo que no practica.'),
    LI('Si tu navegador no tiene reconocimiento de voz, mira el progreso en ☰ Menú → 🎓 Trucos y palabras (también sirve para practicar con botones).'),
    ...keywords(),
    P('Puedes decir varias en una frase: «salta y baila».')
  ] },
  { icon: '🌙', title: 'Día, noche y eventos', body: () => [
    H('Ciclo día/noche (tu hora real)'),
    LI('De 22:00 a 07:00 es de noche: se duerme solo cuando está cansado y no se le molesta con avisos.'),
    LI('De día solo echa la siesta si está agotado. Se despierta solo al amanecer.'),
    LI('Si lo despiertas de noche, se queda levantado unos 45 minutos.'),
    LI('Puedes desactivarlo en ⚙️ Ajustes.'),
    H('Eventos de temporada'),
    LI('🎃 Halloween (24 oct–2 nov) · 🎄 Navidad (15 dic–6 ene) · 💝 San Valentín (10–15 feb)'),
    LI('🌸 Primavera (20 mar–20 abr) · ☀️ Verano (21 jun–31 ago)'),
    P('Durante un evento hay fondo especial, gorro, comida de temporada y los premios en 🪙 se duplican.')
  ] },
  { icon: '🪙', title: 'Juegos, tienda y logros', body: () => [
    H('Minijuegos'),
    LI('🎯 Adivina: ¿hacia dónde mirará? · 🐦 Lima Vuela: toca para volar y coge las 🪙 (una cada 2 tubos, máximo 20 por partida; los tubos siguen contando para el récord) · ☄️ Esquiva: esquiva rocas y recoge estrellas · ⚽ Penaltis: 5 tiros, toca cuando la mira esté sobre la portería · 🧠 Eco Lima: repite la secuencia.'),
    LI('Ganar da Lima Points (🪙). Necesita estar despierto, sano y con energía.'),
    H('Tienda 🛒'),
    LI('La tienda se divide en secciones (comida, fondos, muebles, jardín, cocina y estudio). Al comprar te quedas en la sección.'),
    P('Con 🪙 compras comida gourmet, fondos y juguetes (la pelota y el peluche le aburren menos).'),
    H('Logros y álbum'),
    P('☰ Menú → 🏆 Logros y 📖 Álbum. Cada logro da 🪙. El álbum y los logros se conservan al empezar un huevo nuevo.')
  ] },
  { icon: '💾', title: 'Copia, avisos y manejo', body: () => [
    H('Controles'),
    LI('Toca los iconos de arriba, o usa los botones físicos: A cambia de opción, B acepta, ↩ vuelve atrás y MENÚ abre el menú (logros, álbum, buzón, ajustes…).'),
    LI('Botones de abajo: 🔊 sonido · 🔔 avisos · ▦ rejilla de píxeles · colores de la carcasa.'),
    H('Vacaciones 🏖️'),
    LI('⚙️ Ajustes → Vacaciones detiene el tiempo: no crece, no pasa hambre ni enferma. Vuelve cuando quieras con «Volver de vacaciones».'),
    H('No pierdas tu Limagochi'),
    LI('Se guarda solo en este dispositivo. Sigue viviendo (y envejeciendo) aunque cierres la app.'),
    LI('☁️ Copia en la nube (☰ Menú → ⚙️ Ajustes): actívala y apunta tu código secreto de 12 letras. La partida se guarda sola cada 6 h y, con el código, la recuperas en cualquier móvil aunque se borren los datos del navegador.'),
    LI('☰ Menú → ⚙️ Ajustes → Exportar para guardar una copia; Importar para recuperarla en otro móvil.'),
    LI('📡 Avisos con la app cerrada: solo si el juego está alojado con servidor de avisos.')
  ] }
];

function openTopic(i) {
  const a = A(), t = TOPICS[i];
  const box = document.createElement('div'); box.className = 'guide';
  box.append(...t.body());
  a.openPanel([a.p(`${t.icon} ${t.title}`), box, a.btn('Atrás', () => open(), 'ghost')], { full: true });
}

function open(back) {
  const a = A();
  back = back || open._back;
  open._back = back;
  a.openPanel([
    a.p('📘 Guía básica para cuidar tu Limagochi'),
    ...TOPICS.map((t, i) => a.btn(`${t.icon} ${t.title}`, () => openTopic(i))),
    a.btn('Cerrar', back || a.closePanel, 'ghost')
  ], { full: true });
}

L.guide = { open, topics: TOPICS };
})();

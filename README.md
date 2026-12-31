# Limagochi 3.0

Mascota virtual retro (HTML5 + CSS + JS vanilla). PWA instalable, funciona offline, con Web Push opcional.

## Probar en local
```bash
npm install          # solo para el servidor de avisos (web-push)
node server.js       # http://localhost:3000
```
Sin servidor también vale cualquier servidor estático sobre `docs/` (p. ej. `python3 -m http.server -d docs`):
todo funciona salvo el Web Push. `limagochi-single.html` se abre con doble clic (sin PWA ni push).

## Qué trae
| Función | Dónde |
|---|---|
| PWA (icono, offline, instalar) | `docs/manifest.json`, `docs/sw.js`, `docs/icons/` |
| Exportar / importar partida | ⚙️ Ajustes (☰ Menú → Ajustes) · `docs/backup.js` |
| Logros y álbum de las 13 formas | ☰ Menú → 🏆 / 📖 · `docs/progress.js` |
| Día/noche con tu hora real | `docs/world.js` (de noche se cansa antes; de día solo echa siesta si está agotado) |
| Eventos de temporada | Halloween, Navidad, San Valentín, Primavera, Verano: fondo, gorro, comida y premios ×2 |
| Insectos | 11 bichos en el jardín, álbum en ☰ Menú → 🦋 (+3 🪙 por especie, 100 🪙 al completar; hay una legendaria) |
| Casino | 🎮 Jugar → 🎰: tragaperras, ruleta y ruleta diaria gratis; apuesta máx. 10, pérdida máx. 50 🪙/día |
| Pesca · Piedra, papel o tijera · Carrera | 🎮 Jugar → nuevos minijuegos |
| Jardín | 3er cuarto: tumbona, piscina, manzano, huerto con semillas, bichos y pelota; el botón `→` recorre salón → cuarto → jardín |
| Estudio y talentos | 4.º cuarto: pintura, escritura y música (objetos en la tienda), sesiones según disciplina, obras vendibles en un mercado con precio variable y mecenas, libros por capítulos, barra de nivel, aviso al terminar · `docs/studio.js` |
| Cocina y habilidades | 5.º cuarto: 🍔 lleva a la nevera (básica o mejorada, con caducidad), fogón con recetas y nivel de cocina, cafetera; habilidades de jardinería, pesca y deporte · `docs/kitchen.js` |
| Selector de cuartos | Toca el nombre del cuarto: fila con los 5 cuartos y punto rojo si hay algo pendiente (cosecha, platos, obras, práctica) |
| Formas por talento y carácter | 7 adultos por talento (nivel 40+), Lima Maestra (3 talentos 50+) y 4 adolescentes por carácter · `docs/forms2.js`; álbum de 27 formas |
| Dos cuartos | Botón `→` en la esquina de la pantalla: Salón ↔ Cuarto; ▦ activa/desactiva la rejilla |
| Penaltis | 🎮 Jugar → ⚽ · toca (o cualquier tecla) para chutar cuando la mira esté dentro de la portería |
| Eco Lima (memoria) | 🎮 Jugar → 🧠 · toca los cuadros, teclas 1–4, o A (siguiente casilla) + B (pulsar) |
| Web Push con la app cerrada | `server.js` + `docs/notify.js` (`LIMA.push`) |

## Tiempos (como el Tamagotchi original)
Huevo 5 min · Bebé ~65 min · Niño hasta el día 3 · Adolescente hasta el día 6 · Adulto 16 días. Hambre vacía en ~8 h, felicidad en ~10 h.
Por la noche (22:00–07:00, tu hora real) se duerme solo. Valores en `CFG` de `docs/game.js`.
El selector «Vel.» (x10, x60) del pie acelera el tiempo para probar.

## Hablarle (🎤) y Guía
🎤 en la pantalla principal escucha palabras clave; más lecciones = más listo, pero se cansa. Las palabras están en la Guía (❓).

## Probar día/noche y eventos sin esperar
Añade parámetros a la URL: `?hour=23` (hora) y/o `?date=2026-10-31` (fecha).

## Web Push
1. El navegador exige **https** (localhost cuenta como seguro). En producción pon el servidor detrás de https
   (Caddy, Nginx, Cloudflare Tunnel, Render, Fly…).
2. Abre la app → ☰ Menú → ⚙️ Ajustes → «Avisos con la app cerrada» → permite las notificaciones.
3. La app calcula cuándo tendrá hambre, tristeza, sueño, etc. si nadie lo cuida y envía ese calendario al servidor
   (cada minuto y al cerrar). El servidor lo envía a su hora. Si vuelves a abrir la app y cuidas a la mascota, el calendario se renueva.
4. No molesta de 23:00 a 08:00 (si el ciclo día/noche está activo).

Las claves VAPID se crean solas en `data/vapid.json` (¡no lo subas a git!) o usa `VAPID_PUBLIC`, `VAPID_PRIVATE`, `VAPID_SUBJECT`.
`PUSH_DRY_RUN=1 node server.js` no envía nada real: solo escribe en el log (útil para probar).
Sobre iPhone, el push solo funciona con la app instalada en la pantalla de inicio (iOS 16.4+).

## Estructura
```
docs/   app (index.html, style.css, sprites.js, audio.js, world.js, notify.js, progress.js, backup.js,
          lib/qrcode.js, mail.js, visit.js, minigames.js, voice.js, game.js, sw.js, manifest.json, icons/)
server.js servidor estático + Web Push
tools/    build_sprites.py · build_icons.py · bundle.py
data/     claves VAPID y suscripciones (se crea sola; no distribuir)
```
Al cambiar archivos de `docs/`, sube `VERSION` en `docs/sw.js` para que los móviles actualicen la caché.

## Publicar en GitHub Pages
Settings → Pages → *Deploy from a branch* → rama `main`, carpeta `/docs`. La app queda en `https://USUARIO.github.io/REPO/`
(solo web: PWA y offline sí; el Web Push necesita además `node server.js` en un hosting con Node).


## Novedades 3.3
- 🚿 **Ducha**: barra de higiene (🧼) y minijuego de frotar con el dedo/ratón. Ideal: una al día.
- ✉️ **Buzón**: cartas de tu Limagochi (con el tono de su forma) y mini-historias de 3 capítulos por evento, con recuerdo (gorro) y 🪙.
- 🤝 **Visitas por tarjeta**: enlace `#visit=…` y QR (sin servidor); un amigo da premio una vez cada 20 h.
- 🎤 5 trucos nuevos (aplaudir, beso, pino, meditar, bostezar) y 6 palabras (agua, amigo, jugar, buenas noches, feliz, abrazo).
- Librería QR: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) en `docs/lib/`.

## Novedades 3.4 · la casa
- Muebles en pixel art (sofá 🛋️, cama 🛏️, tele 📺) y peluche 🧸 nuevo en la 🛒 tienda, con vista previa grande.
- Toca el mueble en la pantalla: la mascota va hasta él (sentarse/tumbarse, ver la tele, tumbarse en la cama, abrazar el peluche).
- De noche, al apagar la luz (o al dormirse solo) se acuesta en la cama.

## Avisos con la app cerrada en Cloudflare
Mira `worker/README.md`: el servidor de avisos también funciona gratis como Cloudflare Worker (D1 + cron), sin necesidad de `server.js`.

## v3.21.0
- Iconos negros con fondo transparente (barra, estadísticas y menú; `docs/ico/*.png`); se pueden desactivar en ⚙️ Ajustes → «Iconos negros».
- Botón MENÚ (☰) bajo A/B/↩: logros, álbum, insectos, buzón, visitas, trucos, guía, ajustes y nuevo huevo en lista. 📊 Estado solo muestra estadísticas.
- Botones A/B en letra pixel y C ahora es ↩; todos más pequeños.
- Tienda por secciones (comida, fondos, muebles, jardín, cocina, estudio): al comprar te quedas donde estabas.

## v3.22.0
- Economía: en Lima Vuela hay una moneda cada 2 tubos, recogible, con tope de 20 🪙 por partida (antes 1 🪙 por tubo sin límite). El resto de minijuegos da ≈25 % más.
- Regalos por enlace (`#gift=`): comida de huerto, platos cocinados y flores (🛒 → 🎁, tulipán 8 🪙, ramo 20 🪙). Un solo uso por regalo, caduca a los 7 días, máx. 5 al día. Logros «Detallista» y «Amigo generoso».

## v3.23.0
- 📜 Historial de Limagochis (☰ Menú): cada vida se anota al morir o al cambiar de huevo (últimas 30).
- Nuevo huevo: «Conservar bienes» o «Empezar desde 0» (siempre se guardan álbum, logros e historial; las habilidades empiezan en 0).

## v3.24.0
- 🏫 Colegio (niño/adolescente) y 💼 trabajo (adulto): aviso diario «el bus espera», ausencia de 5 h, aprendizaje de habilidades y palabras, sueldo y 4 rangos por profesión (`docs/school.js`).
- Horario configurable en ⚙️ Ajustes, siempre 5 h y sin solaparse con el descanso del dueño; opción de ir sin preguntar; aviso push del bus con la app cerrada.

## v3.25.0
- ☁️ Copia en la nube: la partida se sube al Worker (`/api/save/put` y `/api/save/get`, tabla `saves` en D1) bajo un código secreto de 12 caracteres; subida automática cada 6 h y recuperación con el código en cualquier dispositivo. Si dos dispositivos usan el mismo código, el servidor avisa en vez de sobrescribir.

## v3.25.1
- En el cole o el trabajo ya no enferma (tampoco por el aviso de «va a crecer» ni por la vejez); si estaba enfermo al salir, se cura.
- Pruebas automáticas: `npm test` (`tools/test.js`) abre el juego en un navegador sin pantalla y comprueba 28 escenarios: una vida entera cuidada y otra abandonada, comida y café, recetas, colegio, trabajo, horarios, descanso, huevo nuevo, guardado y partidas antiguas, regalos, copia en la nube, tienda y todas las pantallas. Se ejecutan también en GitHub en cada subida.

## v3.26.0 · equilibrio de la economía
- Vida adulta de 12 a **16 días** (vida total ≈ 22 días).
- Sueldos por rango 12 / 22 / 38 / 60 🪙; el cole paga **3 🪙** al día y da **2,0** de experiencia por habilidad (antes 0,9). Monedas de flappy (20 por partida), tope diario (ninguno) y precios de la tienda, sin cambios.
- Peso: la comida sana engorda la mitad y quema pasiva de 0,25 g por hora despierto. Un cuidador que solo da arroz ya no muere obeso.
- **Barra de gordura** sobre el Limagochi al comer: izquierda delgado, centro equilibrado, derecha obeso (límite de su etapa). Pasada la mitad, cada comida avisa de «índice de obesidad peligroso».
- Mientras está en el cole o el trabajo ya no se le puede enseñar palabras ni trucos (🎓 y 🎤).
- `tools/economia.js`: simulador de vidas enteras (`node tools/economia.js`) con tablas de monedas, peso y días de cole/trabajo.
- Pruebas: 20 escenarios (nuevos: cole sin enseñanza y paga, peso y barra, vida adulta de 16 días).

## v3.27.0 · primeros pasos (punto 4, parte aprobada)
- 🎁 **Regalo de bienvenida:** 20 🪙 en la primera vida de una partida nueva.
- 🌟 **Primeros pasos:** 5 mini-misiones (dar de comer, limpiar una caca, jugar un minijuego, comprar algo, ir al cole) con 5 🪙 cada una y 10 🪙 extra al completarlas. Una única pista contextual sobre la pantalla («Tiene hambre: pulsa 🍔»), y la lista en ☰ Menú → 🌟 Primeros pasos mientras estén activos (`docs/first.js`).
- Solo para partidas nuevas: las que ya existían no reciben regalo, misiones ni pistas (`meta.first`).
- El desbloqueo de salas, juegos y menús por etapa queda aparcado.
- Pruebas: 22 escenarios (nuevos: primeros pasos y partida existente sin ellos).

## v3.28.0 · arte propio (punto 5)
- 🖼️ **Fondos ilustrados** (hechos con Nano Banana) en `docs/bg/`: salón, cuarto, estudio, cocina, jardín y playa, a 96×72. Se generan con `python3 tools/build_bg.py CARPETA` (reduce, alinea suelo y valla con los muebles y guarda el jardín y la playa también sin cielo, `*_k.png`). De día se ve la imagen; al atardecer y de noche manda el cielo del juego en los exteriores y un tinte en los interiores. El papel pintado de la tienda se dibuja encima en trazo blanco suave. Si una imagen no carga (p. ej. `limagochi-single.html`), se usa el dibujo anterior.
- 🪟 La ventana del salón y del cuarto tiene el cristal azul de día, naranja al atardecer y azul oscuro de noche.
- 🏖️ **Vacaciones:** playa con sombrilla y tumbona; el Limagochi está tumbado en ella con gafas de sol (sin los muebles de casa).
- 📺 **Tele nueva** (apagada y encendida, `python3 tools/build_tv.py tv_off.png tv_on.png`): encendida, las filas de píxeles de la pantalla se desplazan y una franja de luz la recorre; suena una melodía suave y corta mientras está encendida y la ves en el salón (respeta el botón de sonido).
- ➖ **Se elimina el modo LCD** (botón 🎨, función y guardado en las copias; las copias antiguas se importan igual). El pixel fino sigue en Ajustes.
- Pruebas: 25 escenarios (nuevos: fondos y sin modo LCD, playa con gafas, tele animada).

## v3.28.1
- El suelo del salón empieza más arriba (al 70 % de la pantalla en lugar del 92 %): los muebles quedan apoyados sobre él.

## v3.28.2
- El suelo del cuarto también empieza al 70 % de la pantalla.

## v3.38.7 · regalos de carcasa
- Los regalos especiales también pueden traer las carcasas Sakura y Navidad (`skin_sakura`, `skin_navidad`).

## v3.52.0 · el pedido a medida se aplica en el juego
- Al canjear el enlace `#pedido=` (o al abrir el juego con la cuenta) se aplica la configuración del pedido (`profile.custom`):
  - `name`: etiqueta con el nombre sobre la carcasa (máx. 14 letras) · `look`: `kid`, `dog` o `cat` (recolorea y decora los sprites; `body` opcional con 3 colores hex) → `docs/custom.js` (recuperado de la v3.47, ahora alimentado por la cuenta).
  - `shell`: id de una carcasa que ya existe en `skins.js` (se desbloquea y se pone una sola vez; luego puede cambiarla).
  - `words`: palabras nuevas que se pueden enseñar con el micro (aparecen en la lista de la voz como `c_…`).
  - `notes`: solo para el dueño (juegos o habilidades a medida: se programan aparte).
- Al salir de la cuenta vuelve el nombre y el aspecto normales. Carcasas o formas nuevas exclusivas: se añaden a `skins.js`/`docs/skins/` y se piden por id en el pedido.
- Se restaura la regla `body.custom .brand` de `style.css` y los colores de enfermo del aspecto en `game.js` (`SICK`).

## v3.51.1 · panel en el móvil
- En pantallas estrechas las tablas del panel de administración se muestran como tarjetas, sin desplazamiento lateral.

## v3.51.0 · panel de administración
- Nueva página `docs/admin.html` (`/limagochi/admin.html`, también desde Ajustes › Mi cuenta si eres administrador). Se entra con la cuenta de administrador y todo lo que hace pasa por la función `limagochi-admin`, que comprueba el rol en el servidor.
- **Usuarios:** buscar, dar de baja / alta, cambiar plan, restablecer contraseña (genera una temporal) y borrar.
- **Invitaciones:** enlaces de varios usos con tope y caducidad opcionales; copiar y desactivar. «Generar nuevo» = desactivar el anterior y crear otro.
- **Pedidos a medida:** crear y editar (cliente, nombre, forma, carcasa, palabras, notas, precio) y «Publicar y generar enlace»: enlace `#pedido=` de un solo uso que caduca a los 30 días; si se regenera, el anterior deja de valer.
- **Pagos:** anotar pagos (PayPal, Bizum…) ligados a un usuario o pedido.
- Pendiente: que el juego aplique al abrir la configuración del pedido (`L.custom.apply`).

## v3.50.1 · cuentas: avisos visibles y email aparte
- Los avisos de las pantallas de cuenta se ven dentro del panel (antes quedaban tapados por el panel de pantalla completa y parecía que «no hacía nada»).
- El acceso usa siempre un correo interno (`usuario@limagochi.local`); el email del jugador se guarda aparte (`lg_profiles.recovery_email`) solo para recuperar la contraseña. Así no choca con otras apps que comparten el proyecto de Supabase (con el email real daba «ya está en uso»). El envío del correo de recuperación necesita el secreto `RESEND_API_KEY` en las funciones.

## v3.50.0 · cuentas (opcional)
- Nuevo `docs/account.js` y entrada **Ajustes › 👤 Mi cuenta**. Sin cuenta se juega como siempre; la cuenta añade partida en internet entre móviles y el Limagochi «a medida».
- Servidor: proyecto Supabase `comprapp`, tablas con prefijo `lg_` (`lg_profiles`, `lg_invites`, `lg_orders`, `lg_saves`, `lg_payments`) con RLS activado y sin políticas (solo las funciones, con la clave de servicio, las tocan) y las funciones `limagochi-app` (jugadores) y `limagochi-admin` (panel del dueño). Usuario + contraseña; el email de recuperación es opcional (los usuarios sin email usan un correo interno `@limagochi.local`).
- Enlaces: `#invitacion=CÓDIGO` (varios usos, con tope y caducidad opcionales, el dueño puede desactivarlos) y `#pedido=CÓDIGO` (un solo uso, 30 días, lleva la configuración del pedido a medida). Recuperación: `#access_token=…&type=recovery`.
- Partida en la cuenta: al entrar sube la local, recupera la de la cuenta si el móvil tiene un huevo, o pregunta cuál conservar; copia automática cada 6 h y aviso si otro móvil guardó algo más reciente. Los jugadores sin cuenta no cambian.
- Pendiente: aplicar al juego la configuración del pedido (`L.custom.apply`), panel de administración en la web y envío de email de recuperación (necesita SMTP propio en Supabase).
- `config.js` lleva la URL y la clave pública del proyecto (`LIMA.CONFIG.account`). `npm test` simula el servidor de cuentas.

## v3.49.2 · versión en pantalla
- La versión del software (`v3.49.2`) se muestra arriba de la pantalla. Se define en `docs/version.js` y `npm test` comprueba que coincida con la de `sw.js`.

## v3.49.1 · pistas del álbum
- Al tocar una forma del álbum, la pista se muestra dentro del panel (antes salía detrás y no se veía).

## v3.49.0 · Lima Sumo
- Nueva forma adulta (33 en el álbum): si llega a adulto con 60 g o más, evoluciona a **Lima Sumo** (moño y cinturón dorado, 5 caras + las extra). Va después de talento y Estrella, antes de las formas de dieta.
- Le da pereza moverse mientras siga obeso: rechaza la pelota, el programa de ejercicio y los juegos Lima Vuela, Penaltis, Esquiva y Carrera con el aviso «¡A tu Limagochi le da pereza moverse!» (sin gastar energía ni sumar errores). Los juegos tranquilos los acepta. Si adelgaza, vuelve a moverse (conserva la forma).
- Archivo nuevo `docs/sumo.js`; prueba nueva.

## v3.48.0 · se retira la personalización
- Se quitan los Limagochi personalizados (nombre y aspecto niño/perro/gato): quedan archivados fuera del repositorio. Se limpia el ajuste guardado en los dispositivos que abrieron un enlace.

## v3.45.0 · el juego pasa a llamarse Limagochi
- Cambio de nombre en textos, título, manifest y avisos (las claves internas y la URL no cambian, para no perder partidas).

## v3.44.0 · fondos navideños
- Con la carcasa Navidad y el fondo dinámico: 10 fondos navideños (5 salas, día y noche), luces y fuego que destellan de noche y música navideña una sola vez al activarlo.

## v3.43.4 · regalo de la carcasa Pesadilla (skin_pesadilla)

## v3.43.3 · Pokémon: vuelve el marco anterior (sombra negra difuminada); botones verdes se mantienen

## v3.43.2 · Pokémon: marco más marcado y botones verdes

## v3.43.1 · fondo Pokémon nuevo
- Nuevo fondo de Pikachu y marco negro difuminado alrededor de la carcasa para que la consola se vea bien.

## v3.43.0 · carcasa Pesadilla antes de Navidad
- Nueva carcasa (400 monedas) con fondo propio (Jack y Sally en la luna), intro con jingle, luna que pulsa y relámpagos. El fondo de Pokémon pasa a ser el Pikachu eléctrico.

## v3.42.0 · carcasa Pokémon
- Nueva carcasa Pokémon (400 monedas) con fondo propio: intro a pantalla completa con sonido de trueno, fundido, y de fondo chispas eléctricas de Pikachu y fuego de Charmander destellando.

## v3.41.0 · fondo animado de Naruto
- Con la carcasa Naruto (y el fondo dinámico activado) aparece el dibujo a pantalla completa tapándolo todo con el sonido de transición, se desvanece y queda de fondo con el fuego destellando.

## v3.40.0 · fondos japoneses de la carcasa Sakura
- Con la carcasa Sakura y el fondo dinámico activado, cada sala (habitación, salón, cocina, estudio, jardín) tiene su fondo japonés de día y de noche (`docs/bg/sakura/`). De noche las luces y la luna destellan.

## v3.39.2 · aura Super Saiyan
- Al activar el fondo dinámico con la carcasa Dragon Ball suena 5 s el audio `snd/superaiyan.mp3` (si el sonido está activado; no suena al abrir el juego).

## v3.39.1 · fondo Dragon Ball más abajo
- El fondo se coloca bajo la carcasa para que se vean Goku y la onda vital; el destello sigue a la bola.

## v3.39.0 · carcasa Dragon Ball
- Nueva carcasa **Dragon Ball** (400 🪙). Con el fondo dinámico activado trae su propio fondo (Goku y el kamehameha) con un destello pulsante en la bola de energía.

## v3.38.6 · Sakura: pantalla dentro del marco negro
- La pantalla de juego de Sakura se ajusta al marco negro de la imagen (ya no lo tapa ni deja línea oscura).

## v3.38.5 · Sakura recortada limpia
- Nueva imagen Sakura sobre fondo blanco (recorte limpio, con el asa de la pestaña hueca) para el fondo dinámico.

## v3.38.4 · Sakura rediseñada
- La carcasa Sakura pasa a la forma con pestañas y pantalla grande (nueva imagen 665×975); desaparece la versión ovalada.

## v3.38.3 · Sakura con pantalla más grande
- Carcasa Sakura más alta (800×1320): pantalla de juego del 62 % del ancho, con marco dorado, y botones más abajo.

## v3.38.2 · regalo de carcasa
- Un regalo especial puede traer una carcasa (`skin_naruto`): `node tools/gift.js "MSG" 0 0 0 Dani skin_naruto`.

## v3.38.1 · carcasa Naruto y fondo dinámico desactivado por defecto
- Nueva carcasa **Naruto** (400 🪙, tienda → Carcasas). El fondo dinámico ahora viene desactivado; se activa en ⚙️ Ajustes.

## v3.38.0 · fondo dinámico, tema Navidad y Sakura más grande
- **Fondo dinámico** (⚙️ Ajustes → «🌗 Fondo dinámico»): el fondo de la página cambia con la sala y con el día/noche; las carcasas van recortadas (transparentes) para integrarse.
- **Tema Navidad** con la carcasa Navidad (`docs/navidad.js`): pantalla gris claro, iconos rojos, corazones rojos/verdes con acebo, fondos navideños de todas las salas (`docs/bg/nav_*.png`, generados con `tools/make_navidad_bgs.py`), cama con colcha roja y lámpara con guirnalda. Al cambiar de carcasa todo vuelve.
- **Sakura** alargada (`tools/stretch_sakura.py`): pantalla más grande y botones más abajo.

## v3.37.1 · barra inferior
Sonido, avisos y guía quedan juntos, con el color principal de la carcasa elegida, y las monedas se ven más grandes.

## v3.37.0 · carcasas de imagen y tienda de carcasas
- La carcasa básica es ahora una imagen (docs/skins/base.webp) con la pantalla y los botones reales encima. Sus 5 colores de siempre (verde, rosa, azul, amarillo, lila) salen de girar el tono, y se cambian en ⚙️ Ajustes → Cambio de carcasa. Se quitan las muestras de color de la barra inferior. Quien tenía un color elegido lo conserva.
- Tienda → 🐚 Carcasas: Estrellas lila (200), Galaxia (250), Navidad (300), Dragón rojo y verde (300), Sakura ovalada (300; la pantalla se reduce), Dragón rojo (400) y Dragón violeta (400). Lo comprado se guarda en la partida.
- Geometría de cada carcasa en `skins.js` (pantalla y botones en % de la imagen).

## v3.36.1 · la rejilla de píxeles pasa a Ajustes
Se quita el botón ▦ de la barra inferior; ahora se activa en ⚙️ Ajustes → «Rejilla de píxeles».

## v3.36.0 · caras nuevas, derrotas que restan y sin fondos ni velocidad
- 5 caras nuevas para las 27 formas (enfadado, enfermo, sorprendido, aburrido, con hambre), generadas en `faces.js`. Se usan al estar enfermo, con hambre < 25, felicidad < 35, tras perder un juego y al recibir un regalo.
- Perder un juego sin puntos resta 5 de felicidad (0 si ya está por debajo de 25) y deja 20 s de cara enfadada. Un resultado flojo da como mucho +2.
- Se quitan los fondos de la tienda (y el que se tuviera puesto) y el selector de velocidad (siempre x1).

## v3.35.3 · Lima robot a prueba de fallos
Si algo fallaba al jugar con Lima robot (o la app tenía archivos mezclados de dos versiones), el cuarto se quedaba vacío. Ahora cualquier error del robot se aísla: el juego se corta y la mascota y el cuarto se siguen pintando. Se protege también la posición de la mascota.

## v3.35.2 · al abrir el regalo de Lima robot se abre el dormitorio
- El regalo con objeto `robodog` lleva a la mascota al cuarto, donde vive Lima robot, y el aviso lo dice. Se elimina la copia de prueba `docs/prueba-robot`.

## v3.35.1 · Lima robot más fluido
- El juego se redibuja a 20 fotogramas por segundo mientras Lima robot juega (antes 4–10), las carreras aceleran y frenan con suavidad, con un pequeño rebote al correr y posiciones alineadas a la rejilla de píxeles (sin borrosidad).

## v3.35.0 · Lima robot (regalo exclusivo)
- Objeto `robodog`: galgo marrón de peluche robot en el cuarto (`docs/robodog.js`, fotogramas con `tools/build_robodog.py`). No está en la tienda: llega con un regalo especial firmado (`node tools/gift.js "MENSAJE" ENERGÍA FELICIDAD MONEDAS REMITENTE robodog`).
- Juega solo cada 18–32 s o al tocarlo: **bola** (la lanza, se levanta, corre tras ella, la recoge y vuelve a tumbarse con ella) y **cuerda** (tira con fuerza y arrastra a la mascota). +2 de felicidad por partida. Sonidos propios (`rbark`, `rbeep`, `rgrowl`, `rstep`). No juega dormido, enfermo, de vacaciones ni en el cole.
- Con Lima robot, la mascota pasea más a la izquierda en el cuarto para no taparlo.
- `tools/make_preview.py` crea `docs/prueba-robot/`, una copia jugable con otra partida (`prueba.*`) para probarlo sin tocar la real; se borra con `rm -r docs/prueba-robot`.

## v3.34.0 · regalos especiales firmados
- Un regalo `k:'special'` lleva mensaje, energía, felicidad y monedas, y va **firmado con ECDSA P-256**: el juego solo lleva la clave pública (`docs/visit.js`), así que nadie puede fabricar monedas con un enlace. Caduca a los 30 días y se abre una sola vez.
- Se generan con `node tools/gift.js "MENSAJE" ENERGIA FELICIDAD MONEDAS [REMITENTE]` (clave privada en `.git/gift_key.json`, no se versiona).

## v3.33.2 · energía menos exigente
- Goteo base 0,12 → 0,09 por minuto (100→20 en ~14,8 h, 100→0 en ~18,5 h).
- Juegos más baratos: Esquiva, Adivina, Lima Vuela, Carrera y Bloques −6; Eco Lima y Penaltis −5; Pesca −4; Piedra, papel o tijera −2.
- Practicar en el estudio gasta 0,06 extra por minuto (antes 0,12).

## v3.33.1 · sueño nocturno
- De noche (22:00–6:59) se duerme solo únicamente si la energía baja de 20 (antes de 70); si la hay de sobra, sigue despierto hasta entonces.

## v3.33.0 · Esquiva nuevo, Bloques e iconos de manos
- **Esquiva** (`docs/arcade.js`): 6 columnas en lugar de 3, caen piedras (el dibujo de Piedra) y monedas. Como mucho 2 piedras por tanda (siempre hay hueco) y el golpe solo cuenta mientras la piedra solapa el cuerpo; tocar una columna mueve directo a ella.
- **Bloques** (tipo Arkanoid): la mascota rebota la bola; 5 ladrillos dorados sueltan moneda que hay que recoger.
- **Límites** de cada juego por separado: 5 monedas por partida y 20 al día (`s.arcade`); al llegar a cualquiera termina con «¡Bravo!». Sin monedas hoy se puede jugar igual, solo que no dan 🪙.
- Piedra, papel o tijera con iconos nuevos de 12×12 (`L.hands`) y logro «Demoledor».

## v3.32.2 · el 🍔 también pregunta antes de salir del estudio
El botón de comer lleva a la cocina sin pasar por el aviso de guardar la sesión: si estaba escribiendo, pintando o tocando, cambiaba de sala con la barra encima. Ahora pregunta igual que el resto de cambios de sala.

## v3.32.1 · amanecer
A las 7:00–7:59 el momento del día ponía «Atardecer»; ahora pone «Amanecer» y el sol del jardín sale por la izquierda (la luz naranja es la misma).

## v3.32.0 · huerto rentable, cultivos raros y disfraces de temporada
- **Huerto:** cada semilla da 2 unidades; la cosecha y los platos se venden (huerto → «🪙 Vender cosecha y platos», también desde el mercado del estudio); un plato casero deja «bien alimentado» (el hambre baja un 25 % más despacio 4 h, 2 h si es un snack).
- **Cultivos raros** por nivel de jardinería: 🍄 seta (45), 🌶 pimiento (55), 🍇 uva (65), 🎃 calabaza (75), 🌻 girasol (85) y 🏵 flor lunar (95: solo crece de noche, da 1 y se vende a 55 🪙 o se regala). Semillas de 10 a 30 🪙 y 5 recetas nuevas.
- **Disfraces de temporada** (`docs/season.js`): comer 3 platos del evento disfraza al Limagochi (bruja, Papá Noel, Cupido, corona de flores, gafas y flotador) hasta que acaba el evento; se apuntan en el álbum (32 formas).

## v3.31.1 · barra de obesidad fina y silencio en el cole
Al comer, la obesidad se muestra en la barra fina de arriba (la de las habilidades): vacía = bien, pasada la mitad avisa, llena = obeso; desaparece el recuadro grande sobre la mascota. En el cole o en el trabajo el Limagochi ya no dice palabras.

## v3.31.0 · estudio con piano y sesiones guardadas
- Piano de cola propio (`tools/build_item.py piano imagen.png 34`), caballete un poco a la izquierda y escritorio pegado a la pared. Al tocar, pintar o escribir el Limagochi se dibuja de espaldas delante del objeto (`backRows()` quita la cara) y la pantalla del escritorio se pone blanca.
- Sesiones guardadas: antes de cambiar de habitación, dormir, jugar, ducharlo, irse de vacaciones o enseñarle, si está practicando pregunta «¿Guardar la sesión y …?». La sesión se guarda (`talent.saved`) y se continúa desde el objeto con «▶ Continuar sesión»: mismo cuadro (se ve a medias en el caballete), canción o capítulo. Las interrupciones automáticas (sueño nocturno, hambre, enfermedad…) también guardan en vez de terminar la obra. «Terminar ahora» conserva la sesión corta de antes.
- El panel de trucos y palabras ya no se abre dormido (enseñar dormido ya estaba bloqueado).

## v3.30.1 · regadera y hoja 10 de iconos
Al regar (planta, huerto o manzano) la regadera (icono propio) parpadea 5 s sobre lo regado, con gotas. Hoja 10 de iconos (`ico/g10.png`: 🖤 🔲 🍄 🌶 🍇 🌻 🏵 💘 🌰 💎 y extras sin emoji propio); `tools/build_glyphs.py CARPETA 10` añade solo esa hoja al mapa existente.

## v3.30.0 · tele de pared
La tele pasa a 21×13 px y cuelga de la pared sin base (`tools/build_tv.py` recorta la peana). La ventana del salón se mueve a la derecha, la planta queda por delante de la tele y apoyada en la pared, y la alfombra baja y queda bajo el sofá.

## v3.29.1 · salón con pared lisa
Se quita el estampado de la pared del salón (`tools/build_bg.py` deja un degradado suave por filas); el papel de la tienda se sigue viendo encima.

## v3.29.0 · iconos propios
- 🎨 **143 iconos nuevos** (negro con huecos transparentes, hechos con Nano Banana) en 9 hojas `docs/ico/g1…g9.png`, y los 26 que ya había: sustituyen a los emojis del sistema en todos los menús, la tienda, la comida, los logros, los trucos, los eventos… Se generan con `python3 tools/build_glyphs.py CARPETA` (hoja1…hoja9, 4×4 celdas; el blanco pasa a transparente y cada icono se centra en 96×96) y escribe `docs/glyphs_map.js` (emoji → icono).
- `docs/glyphs.js` hace el cambio al vuelo (observa el DOM) con una máscara tintada con el color del texto; el emoji queda dentro del `<span>` (invisible), así que el texto y los lectores de pantalla no cambian. Depende del ajuste «Iconos negros»: apagado, vuelven los emojis.
- Para que cada objeto tenga su icono, la regadera, el huerto, el manzano y los fondos de nubes y estrellas usan otro emoji interno (🫗 🌿 🍏 ⛅ 🌠).
- Quedan como emoji: 🖤 y 🔲 de Ajustes y los textos tipográficos (flechas, ✓, ✕, barras).
- Pruebas: 26 escenarios (nuevo: iconos propios).

## v3.53.0 · gráficos HD (beta, piloto con «Limita»)
- Ajustes → **✨ Gráficos HD (beta)** (apagado por defecto). Con él, la pantalla pasa a 288×216 y la forma **Limita** (`child_good`) se dibuja con un sprite HD de 64×64 px: sombreado, contorno, ojos con brillo y expresiones animadas. El resto de formas, el huevo, la evolución, el estudio (de espaldas), la tumbona y el disfraz de temporada siguen con el sprite clásico.
- Expresiones HD (12, de 8 fotogramas, ~7 fps): reposo con parpadeo y respiración, feliz, triste (lágrimas), dormir, comer, enfadado (vena), susto (!), enfermo (tinte verde, ojos en espiral/X), hambre, aburrido, bostezo y beso. Las elige el juego según su estado, igual que las caras clásicas (`t_yawn` → bostezo, `t_kiss` → beso).
- **Motor:** el búfer de dibujo interno pasa de 96×72 a **288×216** (`SC = 6` px por unidad lógica; antes 2). Todo el código sigue en coordenadas lógicas, así que no cambia nada; los modos clásico (96×72) y «píxel fino» (192×144, EPX) se calculan a partir de una copia a 96×72 (`snap`). `api.view(x, y, w, h)` lee esa copia (lo usan los tests).
- **Hoja y tabla:** `docs/hd/limita.png` (una fila por expresión) y `docs/hd.js` (`LIMA.HD`: hoja, celda, anclaje y filas). Se generan con `python3 tools/build_hd.py` (necesita numpy y pillow; código en `tools/hd/`). Para añadir otra forma: dibujar su cuerpo y accesorio en `tools/hd/chars.py`, repetir las expresiones y añadirla a la tabla.
- Pendiente: el resto de formas, objetos y fondos HD; animaciones sueltas (enamorado, baile, beso con corazón…) y alinear disfraces de temporada y suciedad con el sprite HD.
- Prueba nueva: «HD: Limita se dibuja con sprites de alta definición…». `npm test` en verde.

## v3.54.0 · objetos HD
- Con **Gráficos HD** también se dibujan en alta definición los 10 objetos de la casa: cama, sofá, tele, peluche, pelota, lámpara, planta, cuadro, alfombra y piano. Tele y lámpara tienen versión apagada/encendida (la tele sigue «temblando» con la franja de luz).
- Cada objeto HD ocupa **exactamente el mismo hueco** que el clásico (3 px de dibujo por unidad lógica, pintados a 2 px del búfer), así que posiciones, solapes (el sofá y la cama tapan a la mascota) y colisiones no cambian.
- `python3 tools/build_hd_items.py` (lo llama `tools/build_hd.py`) dibuja los objetos (`tools/hd/items.py`), los ajusta a su hueco y escribe `docs/hd/items.png` + `LIMA.HDI` en `docs/hd.js`.
- La prueba del HD comprueba que cada objeto HD tiene el mismo tamaño que el clásico. Pendiente: fondos de las salas, objetos de cocina/estudio/jardín y el resto de formas.

## v3.116.0 · Lima Ruta: un poco más difícil

- Más zombis desde el arma nivel 4 (un 50 % más, antes 40 %).
- El jefe final tiene un 20 % más de vida.

## v3.115.0 · Lima Ruta: blindados de metal

- Con el arma 5 y 6 salen zombis con casco y peto de metal (un cuarto con el 5, la mitad con el 6): aguantan mucho más y paran las balas perforantes.
- Con esas armas las barricadas son de metal (casi el triple de resistentes con el 6) y los monstruos aguantan un 60 % más.

## v3.114.0 · Lima Ruta: 15 oleadas y más zombis

- Máximo 15 oleadas: después llega el jefe, tengas o no las 10 monedas.
- Barricadas desde la oleada 5, cada dos; desde la 11, a veces dos a la vez.
- Desde el arma nivel 4 salen un 40 % más de zombis, y enemigos algo más duros. Los monstruos se estrenan antes.

## v3.113.0 · Lima Ruta: barricadas y partida algo más corta

- Los zombis empujan barricadas: mientras aguantan, los de detrás no reciben daño. Se rompen a tiros (o con bomba) o se esquivan; si te arrolla, pierdes un corazón.
- Salen desde la oleada 7, más seguidas al final, y al final a veces dos a la vez.
- El jefe sale en la oleada 25 (antes 30): unos dos minutos de partida.

## v3.112.0 · Lima Ruta: arma máxima nivel 6

- El arma llega como mucho al nivel 6: simple, doble, triple, cuádruple, rayo perforante y rayo eléctrico.
- Se retiran la escopeta, el lanzacohetes y el lanzallamas. La dificultad no cambia.

## v3.111.0 · Lima Ruta: un solo escudo, más difícil y más larga

- Como máximo un escudo (no se acumulan) y salen menos.
- El jefe sale en la oleada 30: unos dos minutos y medio de partida.
- Enemigos más rápidos y resistentes según avanzas; jefe con más vida y que ataca más seguido.
- Las armas van más espaciadas (una cada tres oleadas tras las primeras).

## v3.110.0 · Lima Ruta: partida más larga y menos fácil

- Las armas llegan cada dos oleadas (antes, cada una). Si te quedas muy atrás, sale un barril extra.
- El jefe sale en la oleada 20 (antes, 9): la partida pasa de unos 45 s a algo más de minuto y medio.
- Enemigos, monstruos y jefe más resistentes, sobre todo al final. Los monstruos se estrenan más repartidos.

## v3.109.0 · Lima Ruta: armas en escalera

- Cada barril de arma sube un nivel y ya no se pierde: simple, doble, triple, cuádruple, rayo perforante y después se suman escopeta, lanzacohetes, rayo eléctrico y lanzallamas.
- Cada nivel hace más daño que el anterior (lo comprueba una prueba). El cuádruple ya no falla balas contra un enemigo centrado.
- Hay un barril de arma en cada oleada; el jefe sale a partir de la oleada 9 y su vida va según tu arma.

## v3.108.0 · Lima Ruta: armas, monstruos y jefe por fases

- Cuatro armas especiales temporales en barriles: escopeta, lanzacohetes, lanzallamas y rayo eléctrico. La primera sale en la tercera oleada.
- Monstruos nuevos que aparecen según avanzas: escarabajos, murciélagos, babosas que escupen, sapos explosivos y ogro de chatarra.
- Jefe final en tres fases (blindaje, onda sísmica con hueco seguro, murciélagos, ácido) y muerte en cadena. Misma vida que antes.
- El jefe sale con 10 monedas, pero no antes de la oleada 7.

## v3.107.3 · Gafas que no salen en la nuca

- Lima Sabia y la adolescente estudiosa ya no enseñan las gafas cuando están de espaldas.

## v3.107.2 · Enlace para poner a 0 los errores de cuidado

- Código secreto con caducidad (31-1-2027), una vez por partida, con el mismo sistema de la recuperación.

## v3.107.1 · Lima Ruta: el jefe ya no ralentiza y es más asequible

- Los destellos al recibir disparos ya no usan `ctx.filter` (dejaba el juego casi parado con el jefe en pantalla) y los efectos de impacto se limitan.
- Jefe con menos vida, ataques más espaciados y lentos, se enfurece al tercio de vida y das con un escudo extra al empezar el combate.

## v3.107.0 · Tareas desde cualquier cuarto, zombis en Lima Ruta y todas las clases en el Kart

- Con una tarea en marcha puedes mirar otros cuartos para apuntar las siguientes: Lima se queda donde está hasta que la canceles o guardes. La cama apunta «dormir» en la cola.
- Cocinando ya no se puede jugar, comer, ducharse, etc. sin cancelar el plato (igual que al practicar en el estudio).
- Tienda de ingredientes desde la nevera. Iconos de Lima Ruta y Lima Kart como los demás.
- Lima Kart: corren y animan todas las clases (Roca, Fuego, Luna y Cosmos).
- Lima Ruta posapocalíptica: Limas zombis de todas las clases que se abalanzan y muerden, carretera rota, ciudad en ruinas y una Lima Monstruo como jefe (lanza escombros, llama zombis, embiste y se enfurece).

## v3.106.3 · La recuperación puede devolver la Lima Luna bebé

- El mismo enlace o código permite elegir: solo los objetos, o también una Lima Luna en etapa bebé (sustituye a la mascota actual; una vez por partida).

## v3.106.2 · Recuperación de objetos perdidos

- Enlace o código secreto (`#recupera=…`, o ⚙️ Ajustes → «🎁 Código de recuperación») que devuelve a quien perdió su inventario los muebles, jardín, cocina, estudio, juguetes, Lima robot y carcasas (sin horno ni radio). Caduca el 4-1-2027 y vale una vez por partida. En el código solo está su huella SHA-256 (`docs/recover.js`).

## v3.106.1 · Partida protegida, inventario conservado y kawaii en las 13 formas que faltaban

- **Arreglo grave:** «📦 Conservar bienes» al elegir huevo nuevo vaciaba el inventario (comida, semillas…). Ahora se conservan el inventario y los platos ya cocinados.
- **Partida protegida:** solo la ventana que se está usando puede guardar. Una copia vieja abierta en otra pestaña o en la app instalada ya no pisa la partida nueva (al volver a ella se recarga), ni la sube a la nube o a la cuenta.
- **Kawaii** en las formas de talento (Artista, Sabia, Bardo, Chef, Atleta, Jardinera, Pescadora, Maestra), las adolescentes por carácter (Estudiosa, Juguetona, Mimosa, Dormilona) y Lima Sumo, que seguían en pixel.

## v3.106.0 · Cola de tareas

- **Hasta 3 tareas en cola** que se encadenan solas: practicar pintura/escritura/música, cocinar y dormir (`docs/queue.js`).
- Con el Limagochi ocupado, entra en el cuarto de la tarea (estudio, cocina) y elige «➕ Añadir a la cola». Para dormir: al apagar la luz mientras practica o cocina aparece «📋 Dormir cuando termine».
- Los ingredientes de los platos en cola quedan **reservados** (no puedes apuntar un plato sin ingredientes). Al llegar el turno, si no puede empezar por hambre, cansancio, llamada, etc. la tarea espera hasta 1 h (dormir, hasta 12 h) y luego se descarta con un aviso; si falta algo definitivo (ingredientes, objeto) se descarta enseguida.
- Menú ☰ → «📋 Cola de tareas» para verla y quitar tareas. Se guarda con la partida y avanza también con la app cerrada.

## v3.105.5 · De espaldas al cocinar

- Mientras cocina, el Limagochi se ve de espaldas al fogón (igual que al pintar, escribir o tocar en el estudio).

## v3.105.4 · Limagochi invisible al volver a la app

- Al volver a la app desde segundo plano el móvil podía vaciar los lienzos donde se dibujan las hojas kawaii, y el Limagochi desaparecía hasta refrescar. Ahora esas hojas viven en memoria de CPU y, si alguna aparece vacía (se comprueba cada 2 s y al volver a la app), se vuelve a dibujar sola.

## v3.105.3 · Atajo de semillas en el huerto

- Al tocar el huerto hay un botón **🛒 Comprar semillas**: abre una lista solo con las semillas (las que ya tienes desbloqueadas por nivel), compras sin salir y el botón «← Huerto» vuelve al huerto. Ya no hace falta ir a la tienda.

## v3.105.2 · Cosquillas más fiables

- Las cosquillas fallaban porque el Limagochi se mueve mientras mantienes el dedo 2 s y al cumplirse el tiempo ya no estaba bajo el dedo: ahora se comprueba con margen. También se evita el menú de pulsación larga del navegador en el móvil, que cancelaba el gesto.
- Mientras mantienes el dedo aparecen corazoncitos sobre el Limagochi (4 = listo) para saber que está funcionando.

## v3.105.1 · Kawaii en Lima Kart y Lima Ruta, felicidad del Kart sin tope

- Las formas kawaii (por código, por defecto) también se ven en **Lima Kart** (pilotos de la parrilla, el coche, la grada, las tablas) y en **Lima Ruta** (tu Limagochi, enemigos y jefe). Respetan los ajustes «Estilo kawaii» y «Pixelado kawaii». Helper compartido `KAWAII.sheet64()` en `kawaii_cls.js`.
- **Lima Kart da felicidad siempre**: se quita el tope diario de felicidad (+8/+5/+4 por podio, +2 resto); solo las monedas tienen límite.

## v3.105.0 · Kawaii en todas las clases, sonido en Lima Ruta, Lima Kart más difícil

- **Kawaii por código en Roca, Fuego, Luna y Cosmos** (128 formas con huevos y bebés), activado por defecto: mismo cuerpo integrado que Naturaleza, con el color y las proporciones de cada forma (sacados de su sprite) y un accesorio propio (hoja, cristal, sombrero, llama, cuernos, anillo, antena, alas, nube, cola de cometa…). `docs/kawaii_cls.js`.
- **Arreglo:** al aplaudir o saludar con el estilo kawaii ya no aparece la mano del sprite pixel; solo se ven las manos kawaii.
- **Lima Ruta con sonido**: un disparo por cada bala de la ráfaga (a más armas, más suena), explosiones (pequeñas y grandes), impactos, monedas, mejoras y daño.
- **Lima Ruta da felicidad aunque no consigas monedas**: +2 por partida y +1 cada 4 enemigos derribados (hasta +6), además de la de las monedas y el jefe. Lima Kart ya daba felicidad siempre (mínimo +2 por carrera).
- **Lima Kart más difícil**: rivales más rápidos y más hábiles en las 4 pistas, usan más los objetos y recortan más cuando vas en cabeza.

## v3.104.0 · Toda Naturaleza en kawaii por código

- Las 16 formas de Naturaleza (huevo incluido) se dibujan ahora por código con el mismo cuerpo integrado de la macarra: pies pequeños con línea inferior, brazos finos que nacen de la curva baja y sombras para dar volumen. Cada forma tiene su propia silueta y accesorio (hoja, brote, estrella, flor, piruleta, cresta, cuernos, cintas…), su paleta (marchita oliva, gominola rosa) y sus expresiones.
- Siguen los ajustes «Estilo kawaii» y «Pixelado kawaii». Nítido a cualquier tamaño y sin imágenes: se eliminan los PNG kawaii de Gemini (~19 MB menos).

## v3.103.0 · Lima macarra kawaii dibujada por código

- Nuevo `docs/kawaii.js`: renderizador por código (cuerpo con degradado y brillo, pies pequeños fijos con línea oscura por debajo, bracitos que nacen en la curva baja del cuerpo y giran desde ahí, 20 expresiones animadas, tupé de hojas). Se prerrenderiza a una hoja en memoria con el mismo formato que los PNG, así que sombreros, disfraces y minijuegos funcionan igual.
- La forma `child_naughty` (Lima macarra) usa este renderizador cuando el estilo kawaii está activo (si no, el PNG de Gemini o el HD clásico).
- Ajustes → **🔳 Pixelado kawaii** SÍ/NO (activado: pixelado ligero con borde duro y paleta reducida).

## v3.102.1 · Kawaii más nítido

- Las hojas kawaii pasan a celdas de 192 px (antes 96/128) con reescalado Lanczos, algo de nitidez y contorno más oscuro en el borde, para que no se vean borrosas al dibujarse a 1:1. Paleta de 256 colores para que pesen ~19 MB en total.

## v3.102.0 · Estilo kawaii para la clase Naturaleza

- Las 16 formas de Naturaleza (Limita, baby, child_naughty, teen_good, teen_naughty, brote, estrella, flor, glotona, gominola, grunona, guerrera, marchita, piruleta, rebelde y huevo) tienen una segunda hoja HD en estilo kawaii (`docs/hd/k_*.png`, celdas de 96 px; la Limita, de 128 px) con las mismas 20 animaciones.
- Nuevo `docs/hd_kawaii.js` (`LIMA.HDK`) y factor de resolución `res` en el dibujo HD (también en disfraces y sombreros).
- Ajustes → **🌸 Estilo kawaii (Naturaleza)** SÍ/NO (activado por defecto). Desactivarlo devuelve el HD clásico; el resto de clases no cambia.
- Prueba nueva: tamaño de cada hoja, que se dibuja distinto del clásico y que se puede desactivar.

## v3.101.1 · Lima Ruta: la felicidad ya no tiene tope diario
- Las monedas (doradas o azules), el bonus de las 10 y el jefe suman siempre felicidad; solo el dinero conserva su límite de 30 al día.

## v3.101.0 · Lima Ruta renovado
- **Vista girada y con profundidad**: la carretera se curva hacia la izquierda en el horizonte, con montañas lejanas, bruma y viñeta; sombras que caen hacia la derecha en barriles, Limagochis, monedas, rocas, cactus y postes.
- **Suelo copiado de Lima Kart**: arena en damero (`#e9d08e`/`#dfc47e`), asfalto gris con rodadas, bordillo rojo y blanco y rayas discontinuas, todo en perspectiva y moviéndose a la velocidad de los objetos. Valla lateral con postes y sombra. Rocas y cactus de decorado.
- **Barriles nuevos**: forma abombada con aros de acero y tablones; **se ponen rojos con cada disparo** (y un poco más rojos cuanto más dañados). Insignia circular con icono vectorial flotando encima.
- **Disparos y explosiones**: balas trazadoras naranjas (azules las perforantes), destello en la boca, anillo de impacto con chispas en cada golpe y explosiones con anillo, humo y chispas al romper barriles o derrotar Limagochis.
- **Interfaz moderna**: paneles de cristal, corazones, monedas, escudo, pistola y bomba dibujados como vectores (se acabaron los emojis), botón de cerrar redondo, tarjeta de fin de partida con botones con relieve.
- Lienzo a doble resolución (más nítido en móvil) y el dedo ahora se sitúa justo debajo del Limagochi pese al giro de la vista.

## v3.100.0 · Escena de comer (fase 2)

- Al dar de comer (con gráficos HD) el plato **cae junto a Limagochi** y se come en **4 etapas** (lleno, 2/3, 1/3, casi vacío) con un saltito y migas en cada bocado. La **vajilla se queda** (cuenco, vaso, bandeja) y también los huesos, espinas, conchas y palillos; al final todo se desvanece y sale el corazón.
- Limagochi **mastica** (sube y baja) y suena un ñam en cada bocado. Las sopas, cremas, curry, fondue, paella, lasaña y pimientos sueltan **vapor** (por código) al principio.
- 43 tiras de 4 etapas `docs/food/s_<id>.png` (28 de Gemini, 3 de la hoja de bocados y 12 con bocados por código). Se precargan solas.
- Sin dibujo (bebidas, platos de temporada) o sin HD: el efecto de siempre.

## v3.99.2 · Cosquillas manteniendo el dedo

- Las cosquillas ahora piden **mantener el dedo 2 segundos** sobre el Limagochi; un toque corto ya no las activa (evita pulsaciones accidentales) y sigue abriendo el mueble de debajo si lo hay.
- Si el dedo se mueve más de unos píxeles o se levanta antes, se cancela. Mismo tope de siempre: 3 cada 30 min.

## v3.99.1 · Mercado en carrusel

- Vender usa el mismo carrusel que la nevera (◀ ▶, también deslizando): cada producto con su dibujo (o su emoji) y su precio.
- **La posición se queda fija** al vender: ya no vuelve al principio de la lista.
- Cantidad con **−** y **+** y botón **Vender N**; **Todos** vende el resto de golpe. Los platos cocinados se venden de uno en uno con su dibujo.
- El test «regalo especial» ya no falla en Navidad (el bono navideño suma monedas extra).

## v3.99.0 · Comida en carrusel (fase 1)

- Al abrir la nevera, tras elegir la categoría (Sanas, Comida rápida, Snacks, Gourmet, Bebidas, Platos cocinados) se ve **una imagen grande por alimento** con ◀ ▶ (también deslizando el dedo o con las flechas del teclado), sus efectos y el botón 🍴 Comer.
- 43 dibujos pixel art en `docs/food/` (19 comidas y las 24 recetas del recetario). Lo que aún no tiene dibujo (bebidas, platos de temporada) enseña su emoji grande.
- Nuevo `docs/food.js` (`L.food.show`), usado por la nevera mejorada, la nevera básica, la cesta y los platos cocinados.
- Preparado para la fase 2 (escena de comer): ya hay 28 secuencias de 4 etapas procesadas fuera del repositorio.

## v3.98.1 · Lima Macarra más difícil

- De niño a adolescente: Lima Macarra ahora necesita 4 o más errores de cuidado (antes 3); con 0–3 sale Lima Joven (o la forma por rasgos).

## v3.98.0 · Lima Ruta y cosquillas

- **Lima Ruta** (Jugar → 🔫, debajo de Penaltis; `docs/ruta/`): tu Limagochi con casco azul dispara solo por una carretera; arrastra el dedo (o ← →) para moverte. Los enemigos son Limagochis de otras clases y cada oleada trae más y más duros. Solo los barriles dan monedas (y mejoras de arma, escudo o bomba). Con 10 monedas aparece el jefe final; al vencerlo o morir acaba la partida. Barriles y rivales quitan vida si te alcanzan.
- Monedas: máx. 10 por partida y 30 reales al día; pasado el límite salen **azules** (virtuales: cuentan para llegar a 10 y suman felicidad, pero no dinero). Felicidad: +1 por moneda, +20 al juntar las 10 y +8 al vencer al jefe (tope 60/día). Se entrega al volver al juego (`limaruta.pending`).
- **Cosquillas**: tocar al Limagochi lo hace reír y suma +3 de felicidad. Máx. 3 cada 30 min; después «se ha aburrido de las cosquillas».

## v3.97.1 · Piano y cuadros

- El panel del piano/caballete/escritorio ya no se corta por arriba (con sesión guardada el botón «Continuar sesión» quedaba fuera de la pantalla): ahora ocupa toda la pantalla y se puede desplazar.
- Los cuadros de la pared se dibujan siempre con estado de pintura limpio (opacidad y mezcla) y, si el lienzo fallara, con un dibujo sencillo en vez de dejar el marco vacío.

## v3.97.0 · Bienvenida al elegir clase

- Al elegir la clase de un huevo nuevo sale un mensaje de bienvenida («¡Enhorabuena! Has adquirido una gran responsabilidad…») con cómo es esa clase (ritmo, qué la hace evolucionar) y los cuidados básicos de todos los Limagochi. Nuevo archivo `docs/welcome.js`.

## v3.96.0 · Nueva clase: Cosmos ✨

- **Cosmos (curiosa)**: la felicidad baja ×0,6, aprende talentos ×1,4 más rápido (pintura, escritura, música, cocina, deporte, jardinería y pesca), pero se despista (disciplina ×1,4), gasta más energía (×1,2) y come algo más (×1,1).
- **32 formas propias con HD**: Polvito, Nebulosa/Asteroide, 4 adolescentes (Astronauta, Satélite, Cometín, Polvareda) y 24 adultos (matriz dieta × talentos de 12, 7 de talento, Universo, Galaxia secreta, Alienígena, Agujero Negro y Gigante Roja).
- Evoluciona por **talentos**, lecciones de voz y juego. Álbum propio, logros (Primer cosmos, Cielo completo) y guía.
- Sus formas también salen como pilotos en Lima Kart al descubrirlas.
- Generadores: `tools/cosmos/gen.py`, `build.py` y `cosmos_hd.py`.

## v3.95.0 · Formas de las clases en Lima Kart

- **Pilotos nuevos**: cada forma de Roca, Fuego o Luna que descubres en el álbum aparece en Lima Kart. Puedes correr con ella (cabecera de la pantalla de inicio: toca ◀ PILOTO ▶ o pulsa E) y salen como rivales (1–2 por clase, nunca toda la parrilla) y animando en las gradas.
- **Felicidad**: las carreras dan más (1º +8, 2º +5, 3º +4, resto +2) con tope diario de 30; se aplica al volver al juego, con aviso. Test que lo comprueba.
- Generador: `tools/kart_pilotos.js` → `docs/kart/pilotos.js`.

## v3.94.3 · Cocina pegada a la nevera

- Fogón y horno se colocan junto a la nevera y el mueble de cajones empieza justo después (2 cajones enteros, ninguno cortado). Sin cocina comprada, el mueble sigue completo.
- El laboratorio da pistas más claras: «cantidades incorrectas», «falta un ingrediente» o «sobra un ingrediente».

## v3.94.2 · Cocina integrada en el mueble

- Fogón y horno se dibujan al fondo, a ras de la encimera y empotrados en el mueble de cocina (ya no sobresalen). El horno se ilumina al cocinar en él.

## v3.94.1 · Cocina más alta

- Fogón y horno se dibujan en vertical, como una cocina de verdad: los fuegos a la altura de la encimera y el horno debajo, hasta el suelo. La campana queda encima cuando tienes los dos.

## v3.94.0 · Fogón y horno por separado + laboratorio claro

- **Horno** nuevo en la tienda (120 🪙). Tartas, bizcochos, pizza, lasaña, pescado al horno y pimientos rellenos necesitan horno; el resto sigue en el fogón.
- La cocina se dibuja según lo que tengas: solo fogón, solo horno, o **los dos juntos con campana** (cocina completa). El horno se ilumina al cocinar.
- **Laboratorio**: el resultado de la mezcla ahora sale dentro del panel (antes el aviso quedaba tapado y parecía que no pasaba nada). Si la mezcla es una receta pero falta el horno o nivel, lo dice y la receta queda descubierta.
- Recetario y lista de recetas indican si usan fogón u horno.
- Nota: las partidas con solo fogón necesitan comprar el horno para cocinar las recetas de horno.

## v3.93.0 · Nueva clase: Luna 🌙

- **Luna (nocturna)**: las barras bajan ×0,6 (de noche, 21–7 h, solo ×0,3) y suben ×0,8; duerme mejor de noche (×1,3). Caquitas y enfermedades ×0,8.
- **32 formas propias, todas con HD**: Lunita, Creciente/Menguante, 4 adolescentes (Soñadora, Eclipse, Noctámbula, Penumbra) y 24 adultos (matriz dieta × noches de 12, 7 de talento, Eclipse Total, Luna Llena secreta, Nana, Nube y Algodón).
- Evoluciona por **hábitos**: visitas de noche y de día (`rk.d[día] = {nn, dd}`), horas de sueño y mimos.
- Álbum propio, logros (Primera luna, Noche estrellada) y guía. Se registra en el repartidor `L.cx`, que ahora también pasa la hora del juego a las clases.
- Generadores: `tools/luna/build.py` y `tools/luna/luna_hd.py`.

## v3.92.0 · Nueva clase: Fuego 🔥

- **Fuego (intensa)**: las barras bajan ×1,5, las caquitas llegan antes (×1,3) y se enferma un poco más (×1,2), pero lo que sube (comer, jugar, mimos, dormir) rinde ×1,6. Pide más atención y premia jugar.
- **32 formas propias, todas con HD** (20 expresiones animadas cada una): Chispa, Llama/Ascua, 4 adolescentes (Brasa viva, Antorcha, Hoguera, Ceniza) y 24 adultos (matriz dieta × actividad de 12, 7 de talento, Supernova, Fénix secreta, Hogar, Magma y Fondant).
- Evoluciona por **actividad**: victorias en minijuegos (`rk.wins`), carreras de Lima Kart, visitas frecuentes y mimos.
- Álbum propio, 2 logros (Primera llama, Volcán de limas) y guía actualizada.
- Nuevo repartidor `L.cx` (en `docs/fuego.js`): el juego ya no habla con una clase concreta, sino con la del huevo; añadir clases es registrar un módulo.
- Generadores: `tools/fuego/build.py` (→ `fuego_art.js`) y `tools/fuego/fuego_hd.py` (→ `hd/fuego_*.png` + `hd_fuego.js`).

## v3.91.0 · La clase Roca en HD 🪨

- Las **32 formas de Roca** (huevo incluido) tienen hojas HD de 64 px con las **20 expresiones animadas** (8 fotogramas cada una), igual que las formas HD originales. Pesan unos 650 KB en total (paleta de 128 colores).
- Cada cuerpo HD se genera a partir de su sprite clásico (sin cara) con silueta suave, volumen y tramado; la cara se dibuja encima con las mismas expresiones que las demás formas.
- Generador: `python3 tools/roca/roca_hd.py` → `docs/hd/roca_*.png` + `docs/hd_roca.js` (se suma a `LIMA.HD`). `tools/build_hd.py` ahora se puede importar sin regenerar nada.
- **Norma a partir de ahora: las formas nuevas se hacen directamente en HD** (los sprites clásicos quedan aparcados salvo como base).

## v3.90.0 · Clases de Limagochi: llega la clase Roca 🪨

Al pedir un **huevo nuevo** ahora eliges clase. La pantalla, las comidas y las acciones son las mismas; cambian el ritmo y el árbol de evolución.

- **🌿 Naturaleza**: la de siempre (Lima Verde), sin cambios.
- **🪨 Roca (independiente)**: las barras bajan ×0,35 (hambre, diversión, energía, disciplina, suciedad), las caquitas y enfermedades son la mitad de frecuentes, pero lo que sube (comer, jugar, mimos, dormir) cuenta la mitad. Pensada para quien no puede estar todo el día. Evoluciona por **constancia** (días con ≥2 visitas separadas 3 h).
- **32 formas propias** con sus 5 expresiones + 5 extra (enfadado, enfermo, sorprendido, aburrido, hambre): Guijarro, Canto/Grava, 4 peñas (musgosa, lisa, firme, rodada) y 24 adultos (matriz dieta × constancia de 12, 7 de talento, Obelisco, Diamante secreto, Geoda, Peñasco y Turrón).
- Álbum con sección propia, 2 logros nuevos (Primera piedra, Montaña de limas) y guía actualizada.
- Los dibujos los genera `tools/roca/build.py` → `docs/roca_art.js`; la lógica vive en `docs/roca.js` (`state.cls`, `state.rk`).
- Test nuevo con el ritmo, las 4 + 24 evoluciones y la validación de todos los dibujos.

## v3.89.0 · Evoluciones sin solapamientos
- **Talentos:** las formas de talento piden nivel 60 (antes 40) y Lima Maestra 3 talentos a 65 (antes 50); así ya no tapan a las formas de dieta.
- **Sumo / Glotona:** con peso ≥60 sale Sumo, salvo con dieta de dulces, que da Lima Glotona.
- **Errores:** el cuidado del adulto cuenta los errores de la etapa adolescente (día 3–6), no los de toda la vida: ≤1 excelente, 2–4 normal, 5+ descuidada. Estrella también usa esa ventana.
- **Adolescentes:** entre los rasgos que alcanzan su umbral gana el más raro (estudiosa > dormilona > juguetona > mimosa); umbrales de juguetona y mimosa subidos a 20 y dormilona a 1800. Estudiosa, Mimosa y Dormilona descuentan 1 error del adulto.

## v3.88.0 · Las bebidas especiales se ven como lata
- Al beber una bebida (energética, súper energética, zumo, té de burbujas, cóctel) la animación usa una lata en vez del icono de dulce: verde y amarilla para las de energía, rosa para las de felicidad.

## v3.87.0 · Lima Kart da felicidad
- Cada carrera de Lima Kart suma felicidad a tu lima según el puesto (1º +6, 2º y 3º +3, resto +1) con tope de +18 al día, y resta 3 de energía. Se aplica al volver al juego principal con un aviso, y la pantalla de resultados muestra ♥+N.

## v3.86.0 · Lima Kart dentro de Limagochi
- Nueva entrada **🏎️ Lima Kart** en el menú *Jugar*: guarda la partida y abre el juego de karts; la flecha ← de Lima Kart vuelve a Limagochi.

## v3.85.0 · Lima Kart: volumen de exclusión en pista y menos parpadeo en móvil
- **Volumen de exclusión:** ningún objeto (gradas, señales, farolas, muros, pantallas, árboles…) puede quedar dentro de la calzada + pianos + margen, tampoco cerca de otro tramo del circuito (antes solo se comprobaba lejos del propio tramo). Comprobado en las 4 pistas (separación mínima ≥ 6,9 u; gradas ≥ 20 u).
- **Parpadeo en móvil:** el suelo en modo 7 se calcula ahora en un lienzo de software aparte y se copia entero al principal (que ya no usa canal alfa); la resolución interna se decide una sola vez por pantalla, para que no se reasigne el lienzo durante la carrera.

## v3.84.0 · Lima Kart: joystick flotante, 3 botones y menú táctil
- **Joystick flotante:** aparece donde pulses en la mitad izquierda de la pantalla. Arriba acelera (progresivo: más arriba, más velocidad), abajo frena/marcha atrás, y los lados giran de forma proporcional.
- **Botones:** solo tres: ✕ lanzar objeto, ○ derrape y △ nitro (△ ocupa el sitio del antiguo □). Con ○ + stick arriba y a un lado el kart derrapa y se desliza (agarre reducido durante el derrape).
- **Pantalla de inicio táctil:** tocar pista, color del kart, vueltas ◀ ▶, carrera suelta/copa y el botón ▶ CORRER (tocar dos veces la misma pista también arranca). En resultados, copa y repetición basta tocar para continuar.
- Controles ocultos fuera de la carrera para no tapar los menús.
- Objetos de decoración pegados a la cámara ya no se dibujan (provocaban parpadeo de palmeras enormes).

## v3.83.0 · Lima Kart: más resolución y sin parpadeo
- El lienzo pasa de 240×185 a 2–3× píxeles (480×370 o 720×555 según el tamaño de pantalla); el suelo en modo 7 se calcula a resolución completa, así que las texturas y líneas ya no centellean al moverse.
- Texto, marcadores y sprites se dibujan escalados (más nítidos) y se muestra con suavizado en vez de píxeles gruesos desiguales.
- Si el móvil va justo (frames >24 ms de media), baja solo de 3× a 2×.

## v3.82.0 · Lima Kart: pantalla horizontal completa y botones virtuales
- Se elimina la carcasa de consola: solo se ve el LCD, ocupando toda la pantalla en horizontal (barras negras a los lados si sobra).
- **Botones virtuales** (solo en pantallas táctiles): palanca a la izquierda y △ □ ○ ✕ a la derecha como mando de consola, MENU y ← en las esquinas superiores. En escritorio se juega con teclado y no se muestran.
- Con el móvil en vertical el juego se gira 90° automáticamente; al tocar por primera vez se pide pantalla completa y bloqueo horizontal (Android/Chrome; en iPhone funciona como app instalada).
- `console.jpg` ya no se usa y se borra del repo.

## v3.81.0 · Lima Kart: fondos con detalle, gradas longitudinales y parrilla marcada
- **Gradas longitudinales**: ahora corren a lo largo de la recta de salida, a ambos lados, como tramos en perspectiva con escalones, cornisa de color y valla publicitaria baja. Los espectadores son **limas** (las mismas de los corredores) animando y saltando; las gradas se omiten si no caben en una curva y son sólidas (valla de choque).
- **Parrilla**: las 8 plazas de salida están marcadas en el asfalto (escuadras blancas) y se han movido cajas y turbos para que no caigan encima.
- **Fondos rehechos** (capas con paralaje de 480 px sin cortes de enlace): Verde con castillo, molino, colinas con árboles y setos; Costa con mar, veleros, faro, islas, palmeras y casitas; Noche con luna, noria, rascacielos con neones y farolas; Volcán con gran volcán humeante con coladas de lava, cordillera con luz de lava, basaltos y cristales.
- Se corrigió el salto del fondo al girar pasando por el rumbo 0.

## v3.80.0 · Lima Kart: pistas más anchas, posiciones y aviso de curva
- Pistas ~14 % más anchas (Verde 86, Costa 74, Noche 70, Volcán 66).
- Gradas y pantallas ya no invaden el asfalto: se apartan o se omiten si no caben (arreglo de Noche Lima).
- Número de posición sobre cada rival cercano.
- Aviso de curva en el HUD (cartel naranja con flecha izquierda/derecha) cuando se acerca una curva pronunciada.

## v3.79.0 · Lima Kart: cámara de repetición
- Durante la carrera se graba (20 fotogramas/s) la posición y estado de los 8 karts y se anotan las jugadas del jugador con una puntuación: adelantamientos, trucos en el aire, derrapes perfectos, gran salto de lava, impactos de objeto, rayo, golpes recibidos y la meta (victoria vale más).
- Al acabar, antes de los resultados, se reproduce la **mejor jugada** (~6 s): cámara persecución amplia → cámara de pista fija que sigue al kart → persecución cercana, con cámara lenta alrededor del momento clave, barras de cine, indicador REPETICIÓN y rótulo de la jugada. ✕ para saltarla (hay que soltar el botón primero).

## v3.78.0 · Lima Kart: superficies con distinto agarre
- Cada pista tiene zonas pintadas en el asfalto: **charcos** (algo de lentitud y poco agarre), **barro** (muy lento), **arena** (lenta) y **hielo** (casi sin agarre: el kart sigue deslizando en la dirección antigua). Verde: charcos y barro; Costa: arena y charco; Noche: charcos y placas de hielo; Volcán: hielo y barro.
- Modelo de agarre real: la velocidad del kart converge hacia donde apunta según la superficie, así que en hielo hay que anticipar las curvas. Los rivales también patinan (con algo más de agarre).
- Salpicaduras de color por superficie, aviso en pantalla al pisarla y marcas de ruedas permanentes en la carrera sobre ellas.

## v3.77.0 · Lima Kart: Copa de 4 carreras
- En la selección, **▼ (palanca abajo)** alterna *Carrera suelta* / *Copa: 4 pistas*. La Copa recorre Verde → Costa → Noche → Volcán con las vueltas elegidas.
- Puntos por posición 10-8-6-5-4-3-2-1 acumulados entre los 8 corredores; tras cada carrera aparece la tabla de la Copa (puntos ganados y total).
- Premio mayor al final: 150 / 90 / 50 monedas para oro / plata / bronce (20 si no subes al podio), más el premio normal de cada carrera. Contador de copas 🥇🥈🥉 en la selección.
- Al volver de resultados a la selección hay que soltar ✕ antes de lanzar otra carrera.

## v3.76.0 · Lima Kart: rayo, aceite y pista nocturna
- **⚡ Rayo**: ralentiza a todos los que van por delante (salvo escudo) con destello de pantalla; sale más a los últimos.
- **🛢️ Aceite**: se suelta detrás como la banana; quien lo pisa pierde el control y derrapa sin guía durante 1,5 s. Los rivales también lo usan y lo esquivan.
- **Nueva pista NOCHE LIMA** (3 estrellas, entre Costa y Volcán): ciudad con edificios iluminados, luna, farolas con charcos de luz en el asfalto. Volcán pasa a ser nivel 4 (EXPERTO). Selección con 4 tarjetas.
- Sombra del kart ajustada para que no parezca que vuela.

## v3.75.0 · Lima Kart: tu kart de Meshy y elección de color
- Los karts de la carrera son ahora el modelo 3D de Meshy (Red Rocket Racer), renderizado a sprites (16 ángulos × 8 colores) con la carrocería en el color elegido y ruedas, asiento y volante oscuros; se quitó la banderita trasera.
- En la pantalla de selección, **○** cambia el color de tu kart (vista previa girando + 8 muestras); se guarda en el navegador. El rival que tenía ese color pasa al rojo para no repetirse.
- Karts un poco más grandes (22u) y piloto recolocado sobre el asiento.
- Herramientas en `tools/kart_sprites/glb/` (el .glb original no se sube al repo).

## v3.74.1 · Lima Kart: karts a escala

- Los coches (y su humo) se reducen un 37 % para que quepan en la pista sin amontonarse.

## v3.74.0 · Lima Kart: coches 3D, humo y escape

- Los karts ya no se dibujan con rectángulos: son un modelo 3D low-poly (chasis, alerón, escapes, ruedas con llanta) renderizado desde 16 ángulos y en los 8 colores (`docs/kart/karts.png`). Al girar se ve el lateral y, al volver a ti, la parte delantera. El Limagochi va sentado encima.
- **Humo** blanco en las ruedas traseras al derrapar o girar fuerte y **humo/llamas por los tubos de escape**, que se vuelven fuego con el nitro.
- Los sprites se regeneran con `tools/kart_sprites/build.js` (three.js + Playwright); sirve también para cargar un modelo propio.

## v3.73.0 · Lima Kart: ambiente, salto de lava y vista lateral

- **Gradas animadas** con Limagochis sentados que saltan y levantan los brazos, y **videomarcadores** junto a la meta con la vuelta, el top 4 y su progreso en directo.
- **Vista lateral** del coche al girar (se ve el flanco y la rueda delantera) y más inclinación al derrapar. Fondos animados: nubes y gaviotas en Costa, brasas y resplandor en el Volcán.
- **Volcán**: recta nueva con rampa de subida, 56 u de lava y rampa de bajada. Si no llevas ~80 de velocidad caes a la lava y reapareces antes del salto.
- **Almohadillas de turbo** (3 por circuito), decoración más variada (arbustos, sombrillas, géiseres) y nuevo chirrido de ruedas real.

## v3.72.0 · Lima Kart: 8 corredores, nitro y más reto

- Parrilla de 8 (se suman Guerrera y Grunona), pistas un 15 % más anchas y los tres niveles más difíciles.
- Controles: ○ derrapa (con giro), el derrape carga el **nitro** y △ lo activa (en el aire, △ hace el truco). Frenar/marcha atrás con la palanca hacia abajo.
- Marcas de neumáticos en el asfalto al derrapar o girar fuerte a gran velocidad, y chirrido de ruedas (ElevenLabs) superpuesto al motor.

## v3.71.3 · Lima Kart: motor con sonido real

- Dos bucles de ElevenLabs: ralentí en la parrilla antes de la salida y motor en marcha; el volumen y el tono siguen a la velocidad del coche (y suben con el turbo). Si no cargan, queda el motor sintetizado.

## v3.71.2 · Lima Kart: todos los sonidos de ElevenLabs

- Cuenta atrás, ¡YA!, vuelta, victoria, menú, salto de rampa y chispas de derrape ya son de ElevenLabs. Solo queda sintetizado el motor.

## v3.71.1 · Lima Kart: sonidos de ElevenLabs

- Efectos nuevos en `docs/kart/snd/` (turbo, derrape, caja de objeto, lanzar, golpe, escudo, aterrizaje, arranque cohete). Si no cargan, suena el sintetizador de antes.

## v3.71.0 · Lima Kart: jugabilidad

- **Conducción**: marcha atrás al frenar parado, ayuda de giro en curva, la hierba frena de forma progresiva sin atascar y **arranque cohete** si aceleras justo al apagarse el semáforo.
- **Derrape y miniturbos**: mantén △ (Shift/V) con dirección; chispas azul, naranja y rosa (3 niveles) y turbo proporcional al soltar.
- **Objetos** con probabilidad según posición (el último tiene mejores): plátano (obstáculo), coco (recto), tortuga (teledirigida), seta (turbo) y escudo.
- **Rampas** con truco en el aire (△) que da turbo al aterrizar, carteles de curva cerrada, aviso de sentido contrario y **checkpoints** anti-trampas.
- **Rivales**: derrapan en curvas medias, esquivan obstáculos y apuntan con margen de error.
- Pausa con reinicio rápido (□ / R) y telemetría opcional (T o △ en pausa).

## v3.70.3 · Lima Kart más grande

La consola del Lima Kart se recorta para quitar el margen gris de la imagen: ocupa todo el ancho (o el alto) de la pantalla, con la pantalla de juego y los botones ~50 % más grandes. Los botones táctiles siguen alineados.

## v3.70.2 · estudio

Se quita el bote de pintura de junto al caballete. «Escuchar cómo toca» vuelve a sonar (la pista se cortaba al instante) durante unos 9 s.

## v3.70.1 · sonidos de las habilidades

Mientras practica en el estudio suena una pista en bucle (`docs/snd/skill/`): piano según el nivel (malo <10 · medio bajo <30 · medio <55 · bueno <80 · alto), pincelada al pintar y máquina de escribir al escribir. Sustituyen a las notas sintetizadas. El botón «Escuchar cómo toca» usa la pista de su nivel. No se precachean.

## v3.70.0 · tienda y menú reorganizados, bebidas y recetario

Tienda en 6 secciones: Alimentación (cocina: nevera, fogón y cafetera; ingredientes especiales que no caducan —huevos, harina, chocolate, queso, especias—; platos gourmet y bebidas), Hogar, Jardín, Carcasa, Estudio (ahora con la caña mejor) y Regalos. Bebidas nuevas: 2 energéticas (⚡) y 3 «de la felicidad» (😊), que se toman desde la nevera en «🥤 Bebidas». Menú: Ajustes, Buzón, Colegio/Trabajo, Trucos y palabras, Visitas, Guía, Logros (con álbum y libro de insectos), Historial y Nuevo huevo. Cocina: 10 recetas nuevas con los ingredientes especiales y **recetas por descubrir**: en el fogón, 🧪 Experimentar permite mezclar ingredientes (hasta 3 unidades de cada uno, 6 en total); una mezcla correcta descubre la receta y se cocina; una incorrecta no gasta nada y da pistas («vas por buen camino»). El 📖 Recetario muestra las conocidas y pistas de las ocultas. Las partidas anteriores conservan sus 14 recetas; las nuevas empiezan con 3.

## v3.69.1 · Pesadilla: avisos legibles

Con la carcasa Pesadilla antes de Navidad, los avisos, el nombre de sala, el selector de salas y las pistas vuelven a tener letra oscura sobre fondo claro.

## v3.69.0 · Navidad por salas y carcasa Pesadilla antes de Navidad

Navidad (sin carcasa): el árbol con regalos solo está en el cuarto; el resto de salas llevan corona, guirnalda de luces y lucecitas en el marco de la ventana. Con la carcasa Navidad no se añade nada (ya trae árbol, calcetines y fondos propios). Carcasa Pesadilla antes de Navidad: el juego se tiñe de morado con telarañas, murciélagos, una calabaza con luz en casa y lápidas en el jardín; la pantalla pasa a morado oscuro con iconos color hueso y las barras de hambre, felicidad, etc. se muestran como calaveritas (`docs/pesadilla.js` + `body.pe` en `style.css`, dibujo en `peDecor` de `game.js`).

## v3.68.2 · casino en HD

Tragaperras: máquina roja con bombillas que parpadean, ventanillas con cristal y cinco símbolos dibujados con degradados (lima, cerezas, campana, estrella, siete). Ruletas (apuestas y del día): rueda de madera con casillas de color, buje dorado, puntero y una bola que gira en sentido contrario y se detiene en la casilla ganadora. Todo en `docs/mghd.js`; el modo clásico no cambia.

## v3.68.1 · decoración de Navidad en HD

En HD, el árbol de Navidad (con luces que parpadean y estrella), los regalos del pie y la corona de la pared son sprites HD (`tools/hd/navidad.py`, en el atlas `items.png`). En modo clásico se mantiene el árbol de píxeles. La carcasa navideña no se toca.

## v3.68.0 · tiempo exclusivo, sonido de tele y fondos coordinados

El tiempo es ahora exclusivo: o hace sol, o llueve, o nieva (la nieve solo en Navidad). Llueve o nieva solo en el jardín y por la ventana; dentro de casa ya no cae nieve. La tele tiene dos sonidos (`snd/tv/tv1.mp3`, `tv2.mp3`) que suenan en bucle, uno al azar cada vez que se enciende (sustituyen al pitido antiguo). Los fondos dinámicos generales (cuarto, salón, jardín, estudio, cocina, playa) se coordinan con el juego: tinte si no hace sol, lluvia o nieve en el jardín, resplandor parpadeante de la tele, luz cálida de la lámpara y de los fogones, oscuridad al dormir. Los fondos especiales no se tocan.

## v3.66.0 · minijuegos y suciedad en HD

- **Minijuegos**: ahora usan la mascota HD (mismo tamaño y cara) y fondos a color: **Lima Vuela** (cielo, nubes, colinas, tubos con luz y sombra, monedas giratorias), **Esquiva** y **Bloques** (noche con luna y montañas, rocas con sombra y grieta, monedas que giran, ladrillos de colores, bola), **Penaltis** (portería con red, césped a rayas, portero HD y balón), y fondo suave en **Eco Lima**, **Ducha** y **Visita** (el amigo también sale en HD). Controles, dificultad y límites de monedas no cambian. Fondos en `docs/bg/hd/mg_*.png` (`python3 tools/build_mg_hd.py`), dibujo en `docs/mghd.js`.
- **Suciedad**: manchas de barro con volumen y goterones, 3 moscas con alas que baten y olor verde ondulado.
- **Lima robot**: pelota roja de goma con brillo, cuerda trenzada de dos tonos y sombra en el suelo.
- v3.66.1: también **Pesca** (cielo y agua con degradado), **Carrera**, **Tragaperras**, **Ruleta** y **Piedra, papel o tijera** con fondo suave y mascota HD.
- Con HD apagado todo se dibuja como antes.

## v3.65.0 · gestos espontáneos y lluvia

Limagochi ahora hace cosas por su cuenta cada 10–25 s: **hipo**, **estirarse** (también al despertar), y según el momento: **estornudo** y **escalofrío** si está enfermo, **rascarse** si está sucio o hay cacas, **seguir con la mirada** a un bicho, **mirar por la ventana** cuando llueve, **saltar en el sofá**, **abrazar el peluche** y **correr tras la pelota** (los dos últimos ya existían al tocar el objeto; ahora también salen solos). En la cocina lleva **gorro de chef** mientras cocina. Nuevo: **lluvia** (cada media hora hay un 20 % de que llueva; se ve en la ventana y en el jardín). Todo usa las caras HD que ya existían más movimiento y partículas.

## v3.64.0 · radio

Nueva radio en la tienda (Muebles, **80 🪙**). Se coloca en una balda de la pared del salón, junto a la tele. Se enciende, y suenan **9 canciones libres de derechos una detrás de otra** (en bucle); desde su menú: canción anterior, siguiente y apagar. Mientras suena da felicidad y salen notas musicales. En el salón se oye normal, en el cuarto, el estudio y la cocina más baja, y en el jardín no se oye. Se apaga al dormir o en pausa. Audios en `docs/snd/radio/` (mono 56 kbps, ~9 MB; no se precachean, van por red) y lógica en `docs/radio.js`. El estado (encendida y canción) se guarda.

## v3.63.0 · televisión con 8 canales

La tele tiene 8 programas con su propia animación en pantalla: dibujos, cocina, naturaleza, concurso, telenovela, noticias, deportes y música. Se cambia de canal desde el menú de la tele («Canal: … → siguiente») y se guarda. Cada canal da distinto: dibujos mucha felicidad, noticias disciplina, cocina da hambre, deportes cansa… y Limagochi cambia de cara según el programa (risa, amor, aplauso, canto…). Los programas se dibujan solo en HD.

## v3.62.0 · HD por defecto

Los gráficos HD pasan a estar activados por defecto (se pueden apagar en Ajustes; quien ya lo eligió conserva su elección). También en HD: comidas al comer (verdura, carne, dulce, gourmet), corazones, Z del sueño, notas, lápida y la evolución (con silueta). Fuente en `tools/hd/fx.py`. Los minijuegos y el robodog siguen con su propio dibujo.

## v3.61.0 · insectos en HD

Las 11 especies del jardín (mariposas, mariquita, caracol, saltamontes, hormiga, abeja, escarabajo, libélula, luciérnaga y mariposa dorada) tienen dibujo HD con dos fotogramas (`tools/hd/bugs.py`). Con HD apagado se ven los clásicos. El álbum sigue con los dibujos de siempre.

## v3.60.0 · HD: playa, estudio y gorros

Playa en HD (sombrilla de gajos, tumbona y la mascota tumbada con gafas de sol). Estudio en HD: caballete con su bote de pintura, escritorio con teclado, monitor (apagado/encendido) y folios. El gorro de Navidad y los eventos se colocan a la altura de la cabeza de cada forma (`top` en `LIMA.HD`). Tumbona y piscina: la marchita y la gominola tienen su propio color; el resto usa el cuerpo verde. Nuevos objetos en `tools/hd/studio.py` y `garden.py`. Aún sin HD: la suciedad (usa los píxeles del sprite clásico).

## v3.59.0 · todas las formas en HD, de espaldas y nuevas animaciones

Con «Gráficos HD (beta)» las 16 formas (huevo, bebé, niño bueno y travieso, adolescentes, flor, brote, marchita, guerrera, grunona, rebelde, piruleta, glotona, gominola y estrella) se dibujan en HD, cada una con su hoja `docs/hd/<forma>.png` y la cara a su medida (ojos de estrella, ceño, colmillos, lengua…). De espaldas (pintando, escribiendo o tocando el piano) también hay vista HD, sin cara. Animaciones nuevas: amor (corazones que suben, cuando está feliz y lleno), baile, canto, saludo, aplauso, zen (aura) y risa (al dar vueltas); el huevo se agrieta en HD. El generador es `tools/build_hd.py` (`python3 tools/build_hd.py`). En la tumbona y la piscina solo Limita tiene versión HD; el resto usa el sprite pequeño clásico.

## v3.58.0 · fondos de las salas en HD

Con «Gráficos HD (beta)» las salas estrenan fondo (`docs/bg/hd/`, 288×216, hechos con `tools/build_bg_hd.py`): salón con papel de damasco, boiserie y suelo de tarima con vetas y nudos; cuarto con rayas y estrellitas, friso acanalado y tarima clara; cocina con cenefa, azulejos de metro y suelo de damero con relieve; estudio con friso verde y suelo manchado de pintura; jardín con arbustos, valla de madera con postes, césped con briznas y flores; playa con mar, espuma, arena mojada, ondulaciones, conchas y una estrella de mar. Los horizontes son los de los fondos clásicos, así que nada cambia de sitio. Los exteriores también tienen versión sin cielo para el atardecer y la noche. La carcasa Navidad mantiene sus fondos.

## v3.57.0 · 10 modelos de cuadro

Los cuadros ya no son un dibujito de 16×12: cada uno se pinta en un lienzo de 48×36 (`docs/paintings.js`), siempre igual para la misma semilla. El modelo depende de la calidad: garabato · manchas · casita · colinas · atardecer · jardín de flores · el gran árbol · lago y montañas con reflejo · noche estrellada · obra maestra (retrato dorado de una lima). Con gráficos HD se ven en la galería (marco de madera, dorado desde calidad 78 y con joyas desde 95) y en el caballete, donde el cuadro va apareciendo mientras pinta. En el mercado, las miniaturas y los títulos usan los nuevos modelos en cualquier modo.

## v3.56.0 · jardín en HD

Con «Gráficos HD (beta)» el jardín también se redibuja: manzano (brote, joven y adulto con 0-3 manzanas), tierra del huerto, las 10 plantas en todas sus fases (semilla, brote, crecida y madura), flores que se mecen, regadera, tumbona y piscina con escalerilla. Limagochi toma el sol tumbado con gafas y se baña flotando en su flotador (versión HD de Limita). Mismo hueco que el clásico: nada cambia de sitio. Fuente en `tools/hd/garden.py`.

## v3.55.0 · cocina y cacas en HD
- Con **Gráficos HD**: encimera, nevera (básica y mejorada) que **se abre** al tocarla (la puerta gira y se ve la comida; el menú sale 0,65 s después), fogón con **llamas y olla humeante** mientras cocina, cafetera que **prepara el café** (el café cae y sube en la jarra, con vapor, ~3 s al pedir una taza) y las **cacas** con moscas que revolotean.
- `tools/hd/props.py` dibuja estos objetos a su tamaño exacto; `tools/build_hd_items.py` los mete en `docs/hd/items.png` (`LIMA.HDI`, mismas claves `k_*` y `poop`). `api.drawProp(id, variante, x, y)` los pinta y devuelve `false` si no hay HD (entonces se dibuja el clásico).

### v3.67.2 – Gorros a medida
Los gorros y accesorios de cabeza de los 5 eventos (Noel, bruja, Cupido, flores, paja) son más pequeños, proporcionales al cuerpo y se apoyan en la cabeza en lugar de flotar encima.

### v3.67.3 – Disfraces de espaldas
Cuando Limagochi pinta, escribe o toca música (de espaldas), conserva el gorro y la ropa del disfraz o del evento; la barba y las gafas se ocultan porque quedan en la cara.

### v3.67.4 – Ventana pequeña al arrancar
Al abrir el juego la carcasa podía salir pequeña en una esquina hasta refrescar. La columna de la página ahora ocupa todo el ancho y la carcasa se recoloca al terminar de cargar, al volver a primer plano y al girar el móvil.

### v3.67.5 – Pantalla pequeña en una esquina (causa real)
La captura mostraba la escena dibujada a 1/6 de tamaño en la esquina de la pantalla: el navegador móvil a veces descarta el lienzo (poca memoria, volver a la app) y el contexto vuelve con la escala por defecto. Ahora se comprueba y restaura la escala antes de cada dibujado y de cada presentación.

### Lima Kart (versión jugable independiente) – `docs/kart/`
Minijuego de karts **fuera del juego principal**, en su propia página (`/kart/`), con la carcasa de consola de `docs/kart/console.jpg`.
- **Controles táctiles sobre la imagen:** joystick = dirección, ✕ acelerar, ○ frenar, □ usar objeto, △ turbo, ☰ pausa, ← salir. Teclado: flechas/WASD, X o ↑ acelerar, Espacio objeto, Shift turbo, Esc pausa.
- **3 pistas** (Circuito Verde fácil, Costa Lima media, Volcán Lima difícil), **1–3 vueltas**, 6 Limagochis HD. La dificultad de los rivales depende de la pista (velocidad, puntería y uso de objetos).
- Suelo en modo 7 con textura procedural, fondo con paralaje, gradas en la salida, cajas de objetos (plátano, caparazón, champiñón), barra de turbo de 3 cargas, minimapa y retratos.
- Premio: 20 / 10 / 5 monedas para 1º / 2º / 3º (se guardan aparte, en `localStorage` bajo `limakart.*`; aún no se suman al juego principal) y mejor tiempo por pista y vueltas.
- Depuración: `?go=1&laps=1&auto=1&speed=6` arranca una carrera con el piloto automático a velocidad ×6.

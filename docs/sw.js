/* ==========================================================================
   LIMAGOCHI · service worker
   · Offline: precarga todos los archivos y los sirve de la caché (stale-while-revalidate).
   · Web Push: muestra el aviso salvo que la app esté a la vista.
   · Al tocar un aviso enfoca (o abre) la app.
   ========================================================================== */
const VERSION = 'limagochi-v3.103.0';
const FILES = [
  './', 'index.html', 'style.css', 'manifest.json',
  'version.js', 'radio.js', 'hd.js', 'hd_roca.js', 'hd_fuego.js', 'hd_luna.js', 'hd_cosmos.js', 'hd_kawaii.js', 'kawaii.js', 'hd/k_limita.png', 'hd/k_baby.png', 'hd/k_child_naughty.png', 'hd/k_teen_good.png', 'hd/k_teen_naughty.png', 'hd/k_brote.png', 'hd/k_estrella.png', 'hd/k_flor.png', 'hd/k_glotona.png', 'hd/k_gominola.png', 'hd/k_grunona.png', 'hd/k_guerrera.png', 'hd/k_marchita.png', 'hd/k_piruleta.png', 'hd/k_rebelde.png', 'hd/k_egg.png', 'hd/cosmos_egg.png', 'hd/cosmos_baby.png', 'hd/cosmos_nebulosa.png', 'hd/cosmos_asteroide.png', 'hd/cosmos_astronauta.png', 'hd/cosmos_satelite.png', 'hd/cosmos_cometin.png', 'hd/cosmos_polvareda.png', 'hd/cosmos_terra.png', 'hd/cosmos_orbita.png', 'hd/cosmos_vacio.png', 'hd/cosmos_eden.png', 'hd/cosmos_oasis.png', 'hd/cosmos_liquen.png', 'hd/cosmos_marte.png', 'hd/cosmos_crater.png', 'hd/cosmos_bolido.png', 'hd/cosmos_saturno.png', 'hd/cosmos_rosada.png', 'hd/cosmos_confeti.png', 'hd/cosmos_agujero.png', 'hd/cosmos_gigante.png', 'hd/cosmos_alienigena.png', 'hd/cosmos_galaxia.png', 'hd/cosmos_aurora.png', 'hd/cosmos_constelacion.png', 'hd/cosmos_pulsar.png', 'hd/cosmos_banquete.png', 'hd/cosmos_meteoro.png', 'hd/cosmos_vergel.png', 'hd/cosmos_mareas.png', 'hd/cosmos_universo.png', 'hd/luna_egg.png', 'hd/luna_baby.png', 'hd/luna_creciente.png', 'hd/luna_menguante.png', 'hd/luna_noctambula.png', 'hd/luna_sonadora.png', 'hd/luna_eclipse.png', 'hd/luna_penumbra.png', 'hd/luna_plenilunio.png', 'hd/luna_cuarto.png', 'hd/luna_nueva.png', 'hd/luna_rocio.png', 'hd/luna_sereno.png', 'hd/luna_bruma.png', 'hd/luna_lobo.png', 'hd/luna_murcielago.png', 'hd/luna_buho.png', 'hd/luna_estrella.png', 'hd/luna_luciernaga.png', 'hd/luna_bombon.png', 'hd/luna_nube.png', 'hd/luna_algodon.png', 'hd/luna_lunallena.png', 'hd/luna_nana.png', 'hd/luna_eclipsetotal.png', 'hd/luna_claroscuro.png', 'hd/luna_lunario.png', 'hd/luna_nocturno.png', 'hd/luna_mochi.png', 'hd/luna_cometa.png', 'hd/luna_dondiego.png', 'hd/luna_reflejo.png', 'hd/fuego_egg.png', 'hd/fuego_baby.png', 'hd/fuego_llama.png', 'hd/fuego_ascua.png', 'hd/fuego_brasa.png', 'hd/fuego_antorcha.png', 'hd/fuego_hoguera.png', 'hd/fuego_ceniza.png', 'hd/fuego_solar.png', 'hd/fuego_dorada.png', 'hd/fuego_tenue.png', 'hd/fuego_zarza.png', 'hd/fuego_rescoldo.png', 'hd/fuego_hojarasca.png', 'hd/fuego_dragon.png', 'hd/fuego_salamandra.png', 'hd/fuego_carbon.png', 'hd/fuego_bengala.png', 'hd/fuego_malvavisco.png', 'hd/fuego_crema.png', 'hd/fuego_magma.png', 'hd/fuego_fondant.png', 'hd/fuego_fenix.png', 'hd/fuego_hogar.png', 'hd/fuego_supernova.png', 'hd/fuego_carbonilla.png', 'hd/fuego_codice.png', 'hd/fuego_tambor.png', 'hd/fuego_parrilla.png', 'hd/fuego_meteoro.png', 'hd/fuego_pirofita.png', 'hd/fuego_fumarola.png', 'hd/roca_egg.png', 'hd/roca_baby.png', 'hd/roca_canto.png', 'hd/roca_grava.png', 'hd/roca_firme.png', 'hd/roca_rodada.png', 'hd/roca_granito.png', 'hd/roca_geoda.png', 'hd/roca_musgo.png', 'hd/roca_diamante.png', 'hd/roca_lisa.png', 'hd/roca_musgosa.png', 'hd/roca_liquen.png', 'hd/roca_mohosa.png', 'hd/roca_hierro.png', 'hd/roca_oxido.png', 'hd/roca_escoria.png', 'hd/roca_cuarzo.png', 'hd/roca_ambar.png', 'hd/roca_terron.png', 'hd/roca_gneis.png', 'hd/roca_conglo.png', 'hd/roca_penasco.png', 'hd/roca_turron.png', 'hd/roca_petroglifo.png', 'hd/roca_menhir.png', 'hd/roca_litofono.png', 'hd/roca_horno.png', 'hd/roca_escaladora.png', 'hd/roca_rocalla.png', 'hd/roca_ribera.png', 'hd/roca_obelisco.png', 'hd/limita.png', 'hd/child_naughty.png', 'hd/teen_good.png', 'hd/teen_naughty.png', 'hd/flor.png', 'hd/brote.png', 'hd/marchita.png', 'hd/guerrera.png', 'hd/grunona.png', 'hd/rebelde.png', 'hd/piruleta.png', 'hd/glotona.png', 'hd/gominola.png', 'hd/estrella.png', 'hd/baby.png', 'hd/egg.png', 'hd/items.png', 'sprites.js', 'items.js', 'config.js', 'audio.js', 'world.js', 'notify.js', 'bugs.js', 'forms2.js', 'sumo.js', 'roca_art.js', 'roca.js', 'fuego_art.js', 'fuego.js', 'luna_art.js', 'luna.js', 'cosmos_art.js', 'cosmos.js', 'welcome.js', 'food.js', 'food/s_burger.png', 'food/s_cake.png', 'food/s_candy.png', 'food/s_chicken.png', 'food/s_cookie.png', 'food/s_fish.png', 'food/s_fries.png', 'food/s_hotdog.png', 'food/s_lentils.png', 'food/s_lime.png', 'food/s_limecake.png', 'food/s_nuggets.png', 'food/s_paella.png', 'food/s_pasta.png', 'food/s_pizza.png', 'food/s_r_bizc.png', 'food/s_r_calab.png', 'food/s_r_chef.png', 'food/s_r_choc.png', 'food/s_r_compot.png', 'food/s_r_curry.png', 'food/s_r_fchoc.png', 'food/s_r_fish.png', 'food/s_r_fishsp.png', 'food/s_r_fondue.png', 'food/s_r_honey.png', 'food/s_r_huevos.png', 'food/s_r_lasana.png', 'food/s_r_paella.png', 'food/s_r_pie.png', 'food/s_r_pim.png', 'food/s_r_pipas.png', 'food/s_r_pizza.png', 'food/s_r_salad.png', 'food/s_r_seta.png', 'food/s_r_soup.png', 'food/s_r_straw.png', 'food/s_r_tortita.png', 'food/s_r_uva.png', 'food/s_rice.png', 'food/s_salad.png', 'food/s_soup.png', 'food/s_sushi.png', 'food/burger.png', 'food/cake.png', 'food/candy.png', 'food/chicken.png', 'food/cookie.png', 'food/fish.png', 'food/fries.png', 'food/hotdog.png', 'food/lentils.png', 'food/lime.png', 'food/limecake.png', 'food/nuggets.png', 'food/paella.png', 'food/pasta.png', 'food/pizza.png', 'food/r_bizc.png', 'food/r_calab.png', 'food/r_chef.png', 'food/r_choc.png', 'food/r_compot.png', 'food/r_curry.png', 'food/r_fchoc.png', 'food/r_fish.png', 'food/r_fishsp.png', 'food/r_fondue.png', 'food/r_honey.png', 'food/r_huevos.png', 'food/r_lasana.png', 'food/r_paella.png', 'food/r_pie.png', 'food/r_pim.png', 'food/r_pipas.png', 'food/r_pizza.png', 'food/r_salad.png', 'food/r_seta.png', 'food/r_soup.png', 'food/r_straw.png', 'food/r_tortita.png', 'food/r_uva.png', 'food/rice.png', 'food/salad.png', 'food/soup.png', 'food/sushi.png', 'faces.js', 'skins.js', 'fondos.js', 'navidad.js', 'pesadilla.js', 'season.js', 'progress.js', 'guide.js', 'backup.js', 'account.js', 'custom.js', 'lib/qrcode.js', 'mail.js', 'visit.js', 'mghd.js', 'minigames.js', 'games2.js', 'arcade.js', 'robodog_frames.js', 'robodog.js', 'paintings.js', 'studio.js', 'kitchen.js', 'school.js', 'voice.js', 'first.js', 'glyphs_map.js', 'glyphs.js', 'game.js',
  'bg/hd/salon.png', 'bg/hd/mg_cielo.png', 'bg/hd/mg_noche.png', 'bg/hd/mg_campo.png', 'bg/hd/mg_suave.png', 'bg/hd/cuarto.png', 'bg/hd/cocina.png', 'bg/hd/estudio.png', 'bg/hd/jardin.png', 'bg/hd/jardin_k.png', 'bg/hd/playa.png', 'bg/hd/playa_k.png',
  'bg/salon.png', 'bg/cuarto.png', 'bg/estudio.png', 'bg/cocina.png', 'bg/jardin.png', 'bg/jardin_k.png', 'bg/playa.png', 'bg/playa_k.png', 'bg/nav_cuarto.png', 'bg/nav_salon.png', 'bg/nav_cocina.png', 'bg/nav_estudio.png', 'bg/nav_jardin.png', 'bg/nav_jardin_k.png',
  'skins/base.webp', 'skins/galaxia.webp', 'skins/dragon_rojo_verde.webp', 'skins/dragon_rojo.webp', 'skins/dragon_violeta.webp', 'skins/estrellas_lila.webp', 'skins/sakura.webp', 'skins/navidad.webp', 'skins/naruto.webp', 'skins/pokemon.webp',  'snd/navidad_musica.mp3', 'bg/navidad/habitacion_d.webp', 'bg/navidad/habitacion_n.webp', 'bg/navidad/salon_d.webp', 'bg/navidad/salon_n.webp', 'bg/navidad/jardin_d.webp', 'bg/navidad/jardin_n.webp', 'bg/navidad/estudio_d.webp', 'bg/navidad/estudio_n.webp', 'bg/navidad/cocina_d.webp', 'bg/navidad/cocina_n.webp', 'skins/pesadilla.webp', 'snd/pesadilla_jingle.mp3', 'bg/pesadilla_fondo.webp', 'snd/pokemon_trueno.mp3', 'bg/pokemon_fondo.webp', 'snd/superaiyan.mp3', 'snd/naruto_transicion.mp3', 'bg/naruto_fondo.webp', 'bg/sakura/cocina_d.webp', 'bg/sakura/cocina_n.webp', 'bg/sakura/jardin_d.webp', 'bg/sakura/jardin_n.webp', 'bg/sakura/habitacion_d.webp', 'bg/sakura/habitacion_n.webp', 'bg/sakura/estudio_d.webp', 'bg/sakura/estudio_n.webp', 'bg/sakura/salon_d.webp', 'bg/sakura/salon_n.webp', 'skins/dragonball.webp', 'bg/dragonball_fondo.webp',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
  'ico/g1.png', 'ico/g2.png', 'ico/g3.png', 'ico/g4.png', 'ico/g5.png', 'ico/g6.png', 'ico/g7.png', 'ico/g8.png', 'ico/g9.png', 'ico/g10.png', 'ico/album.png', 'ico/bugs.png', 'ico/clean.png', 'ico/clean2.png', 'ico/disc.png', 'ico/egg.png', 'ico/energy.png', 'ico/feed.png', 'ico/guide.png', 'ico/happy.png', 'ico/heal.png', 'ico/history.png', 'ico/work.png', 'ico/school.png', 'ico/hunger.png', 'ico/light.png', 'ico/logros.png', 'ico/mail.png', 'ico/play.png', 'ico/scold.png', 'ico/settings.png', 'ico/shop.png', 'ico/shower.png', 'ico/status.png', 'ico/teach.png', 'ico/visit.png', 'ico/voice.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('limagochi-') && k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/') || url.pathname.includes('/snd/radio/') || url.pathname.includes('/snd/tv/') || url.pathname.includes('/snd/skill/')) return;      // la radio (audio con Range) va directa a la red

  // red primero (con 4 s de margen) y caché si no hay conexión: así HTML, CSS y JS siempre son de la misma versión
  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const timeout = new Promise(r => setTimeout(() => r(null), 4000));
      const network = fetch(req, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => null);
      const res = await Promise.race([network, timeout]);
      if (res) return res;
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) { e.waitUntil(network); return cached; }
      return (await network) || (req.mode === 'navigate' ? cache.match('index.html') : Response.error());
    })
  );
});

self.addEventListener('push', e => {
  let data = {};
  try { data = e.data ? e.data.json() : {}; } catch { data = { body: e.data && e.data.text() }; }
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      if (list.some(c => c.visibilityState === 'visible')) return;          // ya la está viendo
      return self.registration.showNotification(data.title || 'Limagochi te necesita', {
        body: data.body || '', tag: data.tag || 'limagochi', icon: 'icons/icon-192.png', badge: 'icons/favicon-32.png',
        vibrate: [120, 60, 120], data: { url: './' }
      });
    })
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});

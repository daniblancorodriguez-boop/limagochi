/* ==========================================================================
   LIMAGOCHI · Cocina: nevera básica, nevera mejorada, fogón (recetas + habilidad) y cafetera
   · El icono 🍔 lleva a la cocina y abre la nevera.
   · Nevera básica (gratis): pocos alimentos que se reponen despacio. Arroz siempre disponible (ración de emergencia).
   · Nevera mejorada (tienda): todas las comidas y recetas. Guarda lo fresco (huerto, fruta, pescado, gourmet) unos días.
     Sin ella, lo fresco dura 1 día y se pierde.
   · Fogón: cocina platos con ingredientes frescos. Cuanto más nivel de cocina, mejores platos y menos quemados.
   · Cafetera: energía rápida, pero más caca, menos disciplina, peor sueño. Límite diario.
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA;
const A = () => L.api;
const S = () => A().S();
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const today = () => new Date().toLocaleDateString('sv');
const DAY = 1440;

const ITEMS = [
  { id: 'fridge2', icon: '🧊', name: 'Nevera mejorada', cost: 150, desc: 'todas las comidas; guarda lo fresco 3-5 días' },
  { id: 'stove',   icon: '🍳', name: 'Fogón',           cost: 100, desc: 'guisos, sopas, fritos y dulces de cazo' },
  { id: 'oven',    icon: '♨️', name: 'Horno',           cost: 120, desc: 'tartas, bizcochos, pizzas y asados (con fogón: cocina completa)' },
  { id: 'coffee',  icon: '☕', name: 'Cafetera',        cost: 80,  desc: 'energía rápida (más caca, menos disciplina)' }
];
const BASIC = { salad: 3, lime: 3, soup: 2, fries: 2, cookie: 2 };                      // tope de cada alimento de la nevera básica
const REFILL = 120;                                                           // minutos entre reposiciones (+1 de cada)
const LIFE = { manzana: 5, zanahoria: 5, tomate: 4, lechuga: 3, pez: 3, fresa: 3, seta: 3, pimiento: 4, uva: 4, calabaza: 6, girasol: 6, florlunar: 5, sushi: 3, paella: 4, limecake: 5 };   // días (la miel no caduca)
const ING = { lechuga: '🥬', tomate: '🍅', zanahoria: '🥕', manzana: '🍎', pez: '🐟', fresa: '🍓', miel: '🍯', seta: '🍄', pimiento: '🌶', uva: '🍇', calabaza: '🎃', girasol: '🌻', huevo: '🥚', harina: '🌾', chocolate: '🍫', queso: '🧀', especias: '🧂' };
const SPECIAL_IDS = ['huevo', 'harina', 'chocolate', 'queso', 'especias'];           // ingredientes de la tienda (no caducan)

const RECIPES = [
  { id: 'r_salad',  icon: '🥗', name: 'Ensalada de huerta', lv: 0,  need: { lechuga: 1, tomate: 1, zanahoria: 1 }, cat: 'meal',  hunger: 34, happy: 4,  energy: 5, weight: 0.5, disc: 3, diet: 'veg' },
  { id: 'r_soup',   icon: '🍲', name: 'Sopa casera',        lv: 0,  need: { zanahoria: 1, tomate: 1 },             cat: 'meal',  hunger: 36, happy: 3,  energy: 5, weight: 0.5, disc: 2, diet: 'veg' },
  { id: 'r_compot', icon: '🍎', name: 'Compota de manzana', lv: 5,  need: { manzana: 2 },                          cat: 'snack', hunger: 14, happy: 18, energy: 2, weight: 0.5, disc: 0, diet: 'candy', sweet: 0.3 },
  { id: 'r_fish',   icon: '🐟', name: 'Pescado al horno',   lv: 15, need: { pez: 1, tomate: 1 },                   tool: 'oven', cat: 'meal',  hunger: 42, happy: 6,  energy: 5, weight: 0.8, disc: 2, diet: 'meat' },
  { id: 'r_pie',    icon: '🥧', name: 'Tarta de manzana',   lv: 10, need: { manzana: 2, miel: 1 },                 tool: 'oven', cat: 'snack', hunger: 16, happy: 36, energy: 2, weight: 1.2, disc: 0, diet: 'candy', sweet: 0.7 },
  { id: 'r_honey',  icon: '🍯', name: 'Pastel de miel',     lv: 25, need: { miel: 2, manzana: 1 },                 tool: 'oven', cat: 'snack', hunger: 18, happy: 44, energy: 3, weight: 1.5, disc: 0, diet: 'candy', sweet: 1 },
  { id: 'r_straw',  icon: '🍰', name: 'Tarta de fresa',     lv: 20, need: { fresa: 2, miel: 1 },                 tool: 'oven', cat: 'snack', hunger: 14, happy: 40, energy: 3, weight: 1.2, disc: 0, diet: 'candy', sweet: 0.7 },
  { id: 'r_paella', icon: '🥘', name: 'Paella casera',      lv: 35, need: { pez: 2, tomate: 1, zanahoria: 1 },     cat: 'meal',  hunger: 54, happy: 16, energy: 6, weight: 1.2, disc: 2, diet: 'meat' },
  { id: 'r_seta',   icon: '🍄', name: 'Revuelto de setas',  lv: 30, need: { seta: 2 },                             cat: 'meal',  hunger: 44, happy: 10, energy: 5, weight: 0.6, disc: 2, diet: 'veg' },
  { id: 'r_uva',    icon: '🍇', name: 'Zumo de uva',        lv: 35, need: { uva: 2 },                              cat: 'snack', hunger: 12, happy: 42, energy: 6, weight: 0.5, disc: 0, diet: 'candy', sweet: 0.3 },
  { id: 'r_pim',    icon: '🌶', name: 'Pimientos rellenos', lv: 40, need: { pimiento: 2, tomate: 1 },              tool: 'oven', cat: 'meal',  hunger: 52, happy: 14, energy: 6, weight: 0.9, disc: 2, diet: 'veg' },
  { id: 'r_pipas',  icon: '🌻', name: 'Pipas tostadas',     lv: 45, need: { girasol: 1 },                          cat: 'snack', hunger: 10, happy: 38, energy: 3, weight: 0.6, disc: 0, diet: 'veg' },
  { id: 'r_calab',  icon: '🎃', name: 'Crema de calabaza',  lv: 50, need: { calabaza: 1, zanahoria: 1 },           cat: 'meal',  hunger: 58, happy: 18, energy: 7, weight: 0.6, disc: 3, diet: 'veg' },
  { id: 'r_chef',   icon: '🍽️', name: 'Menú del chef',      lv: 55, need: { pez: 1, lechuga: 1, tomate: 1, zanahoria: 1, miel: 1 }, cat: 'meal', hunger: 64, happy: 26, energy: 8, weight: 1.2, disc: 3, diet: 'meat' },
  /* recetas con ingredientes especiales de la tienda (se descubren experimentando) */
  { id: 'r_huevos', icon: '🍳', name: 'Huevos con tomate',  lv: 5,  need: { huevo: 2, tomate: 1 },                 cat: 'meal',  hunger: 38, happy: 6,  energy: 5, weight: 0.7, disc: 2, diet: 'veg' },
  { id: 'r_tortita',icon: '🥞', name: 'Tortitas con miel',  lv: 12, need: { harina: 1, huevo: 1, miel: 1 },        cat: 'snack', hunger: 16, happy: 38, energy: 3, weight: 1.1, disc: 0, diet: 'candy', sweet: 0.6 },
  { id: 'r_bizc',   icon: '🧁', name: 'Bizcocho casero',    lv: 18, need: { harina: 2, huevo: 2 },                 tool: 'oven', cat: 'snack', hunger: 18, happy: 40, energy: 3, weight: 1.2, disc: 0, diet: 'candy', sweet: 0.6 },
  { id: 'r_pizza',  icon: '🍕', name: 'Pizza casera',       lv: 22, need: { harina: 1, queso: 1, tomate: 1 },      tool: 'oven', cat: 'meal',  hunger: 50, happy: 20, energy: 5, weight: 1.4, disc: 1, diet: 'meat' },
  { id: 'r_fondue', icon: '🫕', name: 'Fondue de queso',    lv: 24, need: { queso: 2 },                            cat: 'meal',  hunger: 34, happy: 30, energy: 4, weight: 1.3, disc: 0, diet: 'veg' },
  { id: 'r_fchoc',  icon: '🍓', name: 'Fresas con chocolate', lv: 26, need: { fresa: 2, chocolate: 1 },            cat: 'snack', hunger: 12, happy: 50, energy: 3, weight: 1,   disc: 0, diet: 'candy', sweet: 0.8 },
  { id: 'r_choc',   icon: '🍫', name: 'Tarta de chocolate', lv: 28, need: { chocolate: 2, harina: 1, huevo: 1 },   tool: 'oven', cat: 'snack', hunger: 20, happy: 54, energy: 4, weight: 1.6, disc: 0, diet: 'candy', sweet: 1 },
  { id: 'r_fishsp', icon: '🐠', name: 'Pescado especiado',  lv: 32, need: { pez: 1, especias: 1 },                 cat: 'meal',  hunger: 48, happy: 14, energy: 6, weight: 0.8, disc: 2, diet: 'meat' },
  { id: 'r_curry',  icon: '🍛', name: 'Curry de verduras',  lv: 38, need: { especias: 1, zanahoria: 1, pimiento: 1 }, cat: 'meal', hunger: 56, happy: 18, energy: 6, weight: 0.9, disc: 3, diet: 'veg' },
  { id: 'r_lasana', icon: '🍝', name: 'Lasaña',             lv: 48, need: { harina: 1, queso: 1, tomate: 1, especias: 1 }, tool: 'oven', cat: 'meal', hunger: 64, happy: 24, energy: 7, weight: 1.4, disc: 2, diet: 'meat' }
];
const toolOf = r => r.tool || 'stove';
const TOOLN = { stove: 'el fogón', oven: 'el horno' };
const STARTER = ['r_salad', 'r_soup', 'r_compot'];                           // recetas conocidas al empezar; el resto se descubre
const OLD_KNOWN = ['r_salad', 'r_soup', 'r_compot', 'r_fish', 'r_pie', 'r_honey', 'r_straw', 'r_paella', 'r_seta', 'r_uva', 'r_pim', 'r_pipas', 'r_calab', 'r_chef'];   // partidas anteriores: ya las conocían todas


/* ------------------------------- estado -------------------------------- */
const blank = () => ({ basic: Object.assign({}, BASIC), rt: 0, fresh: {}, plates: [], cof: { day: '', n: 0, buff: 0 }, cook: null, news: '', known: STARTER.slice() });
function fix(d) {
  const b = blank();
  if (!d || typeof d !== 'object') return b;
  Object.keys(BASIC).forEach(k => { if (typeof (d.basic || {})[k] === 'number') b.basic[k] = clamp(d.basic[k], 0, BASIC[k]); });
  b.rt = +d.rt || 0;
  Object.keys(LIFE).forEach(k => { const a = (d.fresh || {})[k]; if (Array.isArray(a)) b.fresh[k] = a.filter(x => typeof x === 'number'); });
  b.plates = (Array.isArray(d.plates) ? d.plates : []).filter(x => x && RECIPES.some(r => r.id === x.r)).slice(0, 6);
  b.cof = Object.assign(b.cof, d.cof);
  b.cook = d.cook && RECIPES.some(r => r.id === d.cook.r) ? { r: d.cook.r, min: +d.cook.min || 0, total: +d.cook.total || 4 } : null;
  b.news = typeof d.news === 'string' ? d.news : '';
  b.known = (Array.isArray(d.known) ? d.known : OLD_KNOWN).filter(x => RECIPES.some(r => r.id === x));
  return b;
}
const K = () => { const s = S(); if (!s.kitchen) s.kitchen = blank(); return s.kitchen; };
const owns = id => S().owned.includes(id);
const hasTool = r => owns(toolOf(r));
const cookLv = () => (L.studio ? L.studio.extraLv('cooking') : 0);
const recipe = id => RECIPES.find(r => r.id === id);
const FOODS = () => A().FOODS;
const foodName = id => { const f = FOODS().find(x => x.id === id); return f ? f.name : id; };

/* ----------------------------- frescura ----------------------------- */
const lifeMin = id => { const d = LIFE[id] * DAY; return owns('fridge2') ? d : Math.min(d, DAY); };
const plateLife = () => (owns('fridge2') ? 3 * DAY : DAY);
const ico = r => (r < 0.5 ? '🟢' : r < 0.85 ? '🟡' : '🔴');
/** Ratio de edad (0-1) de la unidad más vieja de un alimento fresco, o -1 si no caduca. */
function oldest(id) {
  if (!LIFE[id]) return -1;
  const a = K().fresh[id]; if (!a || !a.length) return 0;
  return a[0] / lifeMin(id);
}
const fresh = id => { const r = oldest(id); return r < 0 ? '' : ico(r); };
function sync() {
  const s = S(), k = K();
  Object.keys(LIFE).forEach(id => {
    const n = s.inv[id] || 0, a = k.fresh[id] || (k.fresh[id] = []);
    while (a.length < n) a.push(0);
    while (a.length > n) a.shift();
  });
}

/* --------------------------------- tick --------------------------------- */
let barOn = false;
function tick(dt, quiet) {
  const s = S(), k = K(), a = A();
  if (s.stage === 'egg' || s.stage === 'dead') return;
  k.rt += dt;
  if (k.rt >= REFILL) { k.rt -= REFILL; Object.keys(BASIC).forEach(id => { k.basic[id] = Math.min(BASIC[id], (k.basic[id] || 0) + 1); }); }
  sync();
  const lost = [];
  Object.keys(LIFE).forEach(id => {
    const arr = k.fresh[id]; if (!arr || !arr.length) return;
    for (let i = 0; i < arr.length; i++) arr[i] += dt;
    while (arr.length && arr[0] > lifeMin(id)) { arr.shift(); s.inv[id] = Math.max(0, (s.inv[id] || 0) - 1); lost.push(foodName(id)); }
  });
  for (let i = k.plates.length - 1; i >= 0; i--) { k.plates[i].age += dt; if (k.plates[i].age > plateLife()) { lost.push(recipe(k.plates[i].r).name); k.plates.splice(i, 1); } }
  if (lost.length) k.news = `🗑️ Se ha echado a perder: ${[...new Set(lost)].join(', ')}`;
  if (!quiet && k.news) { a.setMsg(k.news, 5000); k.news = ''; }

  const c = k.cof;                                                          // efectos del café
  if (c.buff > 0) {
    c.buff = Math.max(0, c.buff - dt);
    const lv = cookLv();
    if (!s.sleeping) s.poopTimer += 0.8 * (1 - lv / 200) * dt;              // más caca
    else s.energy = clamp(s.energy - 0.1 * dt, 0, 100);                      // duerme peor
  }

  const C = k.cook;
  if (!C) { if (barOn) { barOn = false; a.skillBar(null); } return; }
  if (s.sleeping || s.pause || s.sick || s.stage === 'baby') { k.cook = null; if (barOn) { barOn = false; a.skillBar(null); } return; }
  C.min += dt;
  if (C.min >= C.total) { finishCook(quiet); return; }
  if (!quiet) { barOn = true; a.skillBar({ icon: '🍳', label: `Cocina ${Math.floor(cookLv())}`, pct: cookLv(), sub: `${Math.max(1, Math.ceil(C.total - C.min))} min` }); }
}

/* ------------------------------- cocinar ------------------------------- */
const have = id => (id === 'miel' || LIFE[id] || SPECIAL_IDS.includes(id) ? (S().inv[id] || 0) : 0);
const known = r => K().known.includes(r.id);
/** unidades de cada ingrediente ya apuntadas en la cola (reservadas para platos que aún no han empezado) */
const reserved = i => ((S().queue) || []).reduce((n, q) => n + (q.t === 'cook' ? (((recipe(q.r) || {}).need || {})[i] || 0) : 0), 0);
const canMake = r => cookLv() >= r.lv && Object.keys(r.need).every(i => have(i) - reserved(i) >= r.need[i]);
const needTxt = r => Object.keys(r.need).map(i => `${ING[i] || i}${r.need[i]}`).join(' ');
const mult = lv => 0.85 + lv * 0.006;
const burnChance = lv => Math.max(0, 0.3 - lv * 0.005);

function why(r, ignoreBusy) {
  const s = S();
  if (!owns('stove') && !owns('oven')) return 'Compra el fogón o el horno en la tienda';
  if (r && !hasTool(r)) return `Esta receta necesita ${TOOLN[toolOf(r)]}: cómpralo en la tienda 🛒`;
  if (s.stage === 'baby') return 'Aún es muy pequeño para cocinar';
  if (s.pause) return 'Está de vacaciones';
  if (!ignoreBusy && s.sleeping) return 'Zzz… está durmiendo';
  if (s.sick) return 'Está enfermo';
  if (s.call || s.mess) return 'Atiéndelo primero: te necesita';
  if (!ignoreBusy && s.talent && s.talent.practice) return 'Ahora está practicando';
  if (!ignoreBusy && K().cook) return 'Ya está cocinando';
  if (s.energy < 15) return 'Está agotado: que descanse';
  return null;
}
function startCook(r) {
  const a = A(), k = K(), bad = why(r);
  if (bad) { a.setMsg(bad, 3000); return; }
  if (!canMake(r)) { a.setMsg('Faltan ingredientes', 2500); return; }
  if (k.plates.length >= 6) { a.setMsg('La nevera está llena de platos: cómetelos', 3500); return; }
  k.cook = { r: r.id, min: 0, total: Math.max(1.5, 4 - cookLv() / 40) };
  a.closePanel(); a.sound.play('trick'); a.setMsg(`🍳 Cocina ${r.name}`, 3000); a.save(); a.render();
}
/** Empieza a cocinar sin paneles (cola de tareas). Devuelve null si empieza o el motivo si no puede. */
function tryCook(id) {
  const r = recipe(id), k = K(), bad = r ? why(r) : 'Receta desconocida';
  if (bad) return bad;
  if (cookLv() < r.lv || !Object.keys(r.need).every(i => have(i) >= r.need[i])) return 'Faltan ingredientes';
  if (k.plates.length >= 6) return 'La nevera está llena de platos';
  k.cook = { r: r.id, min: 0, total: Math.max(1.5, 4 - cookLv() / 40) };
  A().sound.play('trick'); A().setMsg(`📋 🍳 Toca cocinar ${r.name}`, 3000);
  return null;
}
function finishCook(quiet) {
  const a = A(), s = S(), k = K(), C = k.cook, r = recipe(C.r);
  k.cook = null; barOn = false; a.skillBar(null);
  if (!Object.keys(r.need).every(i => have(i) >= r.need[i])) { if (!quiet) a.setMsg('Faltaban ingredientes', 3000); return; }
  Object.keys(r.need).forEach(i => { s.inv[i] -= r.need[i]; });
  sync();
  const lv = cookLv();
  L.studio.xp('cooking', 1.2, true);
  s.discipline = clamp(s.discipline + 0.5);
  if (Math.random() < burnChance(lv)) {
    s.happy = clamp(s.happy - 3);
    const m = '🔥 ¡Se ha quemado! Se pierden los ingredientes';
    if (quiet) k.news = m; else { a.setMsg(m, 4500); a.sound.play('sad'); }
    return;
  }
  k.plates.push({ r: r.id, m: +mult(lv).toFixed(2), age: 0, st: lv < 25 ? 1 : lv < 60 ? 2 : 3 });
  L.progress.stat('dishes');
  const m = `🍽️ ¡${r.name} listo! ${'⭐'.repeat(k.plates[k.plates.length - 1].st)}`;
  if (quiet) k.news = m; else { a.setMsg(m, 4500); a.sound.play('win'); L.notify && L.notify.event && L.notify.event('Limagochi', m); }
  L.progress.check(); a.save(); a.render();
}
/** Convierte un plato cocinado en un «alimento» que game.js sabe comer. */
function plateFood(p, i) {
  const r = recipe(p.r), m = p.m, up = v => (v > 0 ? Math.round(v * m) : v);
  return { id: 'plate', rid: r.id, plate: i, icon: r.icon, name: `${r.name} ${'⭐'.repeat(p.st)}`, grp: 'dish', cat: r.cat, hunger: up(r.hunger), happy: up(r.happy), energy: r.energy, weight: r.weight, disc: r.disc, diet: r.diet, sweet: r.sweet || 0 };
}
function eatPlate(i) { const k = K(); k.plates.splice(i, 1); }

/* ------------------------------ café ------------------------------ */
function drink(kind) {
  const a = A(), s = S(), k = K(), c = k.cof, d = today();
  if (c.day !== d) { c.day = d; c.n = 0; }
  a.closePanel();
  if (s.sleeping || s.sick) { a.setMsg(s.sleeping ? 'Zzz… duerme' : 'Está enfermo', 2500); return; }
  if (s.stage === 'baby') { a.setMsg('Aún es muy pequeño para el café', 3000); return; }
  if (c.n >= 5) { a.setMsg('☕ Ni una taza más hoy: está temblando', 3500); return; }
  const lv = cookLv(), night = L.world.phase() === 'night', latte = kind === 'latte';
  s.energy = clamp(s.energy + (latte ? 22 : 28) * (1 + lv / 200));
  s.discipline = clamp(s.discipline - 3 * (1 - lv / 150));
  if (latte) { s.happy = clamp(s.happy + 5); s.weight = clamp(s.weight + 0.4, 0, 99); }
  c.n++; c.buff += night ? 360 : 180;
  FX.coffee = Date.now();
  L.studio.xp('cooking', 0.5, true);
  let msg = latte ? '☕ Café con leche: +energía y +felicidad' : '☕ Café solo: ¡+energía!';
  if (night) msg += ' · de noche le quitará el sueño';
  if (c.n > 3) { s.happy = clamp(s.happy - 8); msg = '😵 ¡Demasiado café! Está nervioso'; }
  a.sound.play('happy'); a.setMsg(msg, 4000); a.save(); a.render();
}
function openCoffee() {
  const a = A(), k = K(), c = k.cof;
  if (c.day !== today()) { c.day = today(); c.n = 0; }
  a.openPanel([
    a.p(`☕ Cafetera · hoy ${c.n}/3 tazas (más de 3 le ponen nervioso)`),
    a.btn('☕ Café solo', () => drink('black')),
    a.btn('🥛 Café con leche (engorda un poco)', () => drink('latte')),
    a.p('Da energía rápido, pero hace más caca, baja la disciplina y de noche duerme peor.'),
    a.btn('Cerrar', a.closePanel, 'ghost')
  ]);
}

/* ------------------------------ menús ------------------------------ */
function openStove() {
  const a = A(), k = K(), nodes = [a.p(`🍳 Cocina${owns('stove') ? ' · fogón' : ''}${owns('oven') ? ' · horno' : ''} · nv ${Math.floor(cookLv())}`)];
  const queueing = L.queue && L.queue.busy() && !why(null, true);
  if (k.cook || queueing) {
    if (k.cook) nodes.push(a.p(`Cocinando ${recipe(k.cook.r).name}… ${Math.max(1, Math.ceil(k.cook.total - k.cook.min))} min`), a.btn('Cancelar', () => { k.cook = null; a.skillBar(null); barOn = false; a.closePanel(); a.save(); a.render(); }, 'ghost'));
    else nodes.push(a.p('Ahora está ocupado'));
    if (queueing) {                                                                       // se pueden apuntar platos en la cola
      nodes.push(a.p(`📋 Cola ${L.queue.list().length}/${L.queue.MAX}: se cocinará al terminar (los ingredientes quedan reservados)`));
      RECIPES.filter(known).sort((x, y) => x.lv - y.lv).forEach(r => { const locked = cookLv() < r.lv, noTool = !hasTool(r); if (!locked && !noTool) nodes.push(a.btn(`➕ ${r.icon} ${r.name} · ${needTxt(r)}`, () => { if (L.queue.add({ t: 'cook', r: r.id })) { a.closePanel(); } }, '', !canMake(r) || L.queue.full())); });
      nodes.push(...L.queue.queueNodes(openStove));
    }
  } else {
    RECIPES.filter(known).sort((x, y) => x.lv - y.lv).forEach(r => {
      const locked = cookLv() < r.lv, noTool = !hasTool(r), tg = r.tool === 'oven' ? '♨️' : '🍳';
      nodes.push(a.btn(noTool ? `🔒 ${r.name} · necesita ${TOOLN[toolOf(r)]}` : locked ? `🔒 ${r.name} · nv ${r.lv}` : `${r.icon} ${r.name} ${tg} · ${needTxt(r)}`, () => startCook(r), locked || noTool ? 'ghost' : '', !canMake(r) || noTool));
    });
    const hid = RECIPES.length - K().known.length;
    nodes.push(a.btn('🧪 Experimentar con ingredientes', () => { pick = {}; openLab(); }), a.btn(`📖 Recetario (${K().known.length}/${RECIPES.length})`, openBook));
    if (hid) nodes.push(a.p(`Hay ${hid} receta${hid > 1 ? 's' : ''} por descubrir: mezcla ingredientes en el laboratorio.`));
    nodes.push(a.p('Los ingredientes salen del huerto, el manzano, la pesca y la miel. Más nivel = mejores platos y menos quemados.'));
  }
  nodes.push(a.btn('🍽️ Platos listos (' + k.plates.length + ')', () => openPlates()), a.btn('Cerrar', a.closePanel, 'ghost'));
  a.openPanel(nodes, { full: true });
}

/* --------------------- laboratorio y recetario --------------------- */
let pick = {}, labMsg = '';                                                              // mezcla en curso: { ingrediente: unidades }
const ingName = i => (A().SPECIAL[i] || {}).name || foodName(i);
const labIds = () => Object.keys(ING).filter(i => have(i) > 0);
const pickTotal = () => Object.keys(pick).reduce((n, i) => n + pick[i], 0);
function openLab() {
  const a = A(), k = K(), ids = labIds(), nodes = [a.p('🧪 Experimentar · toca un ingrediente para añadir unidades')];
  if (labMsg) { nodes.push(a.p(labMsg)); labMsg = ''; }
  if (!ids.length) nodes.push(a.p('No tienes ingredientes. Cultiva en el huerto, pesca o compra los especiales en 🛒 Alimentación.'));
  ids.forEach(i => {
    const n = pick[i] || 0;
    nodes.push(a.btn(`${n ? '✓ ' : ''}${ING[i]} ${ingName(i)} · tienes ${have(i)}${n ? ` · mezcla ×${n}` : ''}`, () => {
      const max = Math.min(3, have(i)), cur = pick[i] || 0;
      if (cur >= max || (cur === 0 && pickTotal() >= 6)) delete pick[i]; else pick[i] = cur + 1;
      openLab();
    }, n ? '' : 'ghost'));
  });
  const txt = Object.keys(pick).map(i => `${ING[i]}×${pick[i]}`).join('  ');
  nodes.push(a.p(txt ? `Mezcla: ${txt}` : 'Mezcla vacía'), a.btn('🍳 Cocinar la mezcla', tryMix, '', !Object.keys(pick).length), a.btn('Vaciar', () => { pick = {}; openLab(); }, 'ghost'), a.btn('Atrás', openStove, 'ghost'));
  a.openPanel(nodes, { full: true });
}
function tryMix() {
  const a = A(), k = K(), keys = Object.keys(pick);
  const r = RECIPES.find(x => { const nk = Object.keys(x.need); return nk.length === keys.length && nk.every(i => pick[i] === x.need[i]); });
  if (!r) {
    const cand = RECIPES.filter(x => keys.some(i => x.need[i]));                       // recetas que comparten algún ingrediente con la mezcla
    const same = cand.some(x => Object.keys(x.need).length === keys.length && keys.every(i => x.need[i]));    // mismos ingredientes, otras cantidades
    const part = cand.some(x => keys.every(i => x.need[i]) && Object.keys(x.need).length > keys.length);     // la mezcla es parte de una receta
    const over = cand.some(x => Object.keys(x.need).every(i => pick[i]) && keys.length > Object.keys(x.need).length);   // sobra algo
    labMsg = same ? '🔥 ¡Ingredientes correctos, pero las cantidades no! Prueba con más o menos unidades de alguno.' : part ? '🔥 ¡Huele bien! Pero falta algún ingrediente…' : over ? '🔥 ¡Casi! Pero sobra algún ingrediente.' : '😕 Esa mezcla no sale bien. No se pierde nada';
    a.setMsg(labMsg, 4500); a.sound.play('sad');
    openLab(); return;
  }
  if (!known(r)) { k.known.push(r.id); labMsg = `📖 ¡Receta descubierta: ${r.icon} ${r.name}!`; a.sound.play('win'); a.setMsg(`📖 ¡Receta descubierta: ${r.icon} ${r.name}!`, 5000); L.progress.stat('recipes'); a.save(); }
  if (!hasTool(r)) { labMsg = `📖 ${r.icon} ${r.name}: ¡buena mezcla! Pero necesita ${TOOLN[toolOf(r)]} (tienda 🛒 · Cocina).`; a.setMsg(labMsg, 5000); openLab(); return; }
  if (cookLv() < r.lv) { labMsg = `📖 ${r.icon} ${r.name}: ¡buena mezcla! Aún no tienes nivel para cocinarla (cocina nv ${r.lv}).`; a.setMsg(labMsg, 4500); openLab(); return; }
  pick = {}; startCook(r);
}
function openBook() {
  const a = A(), k = K(), nodes = [a.p(`📖 Recetario · ${k.known.length}/${RECIPES.length}`)];
  RECIPES.slice().sort((x, y) => x.lv - y.lv).forEach(r => {
    nodes.push(known(r) ? a.p(`${r.icon} ${r.name} · ${r.tool === 'oven' ? '♨️ horno' : '🍳 fogón'} · nv ${r.lv} · ${needTxt(r)}`) : a.p(`❓ ??? · ${r.tool === 'oven' ? '♨️' : '🍳'} ${r.cat === 'meal' ? 'plato' : 'dulce'} de ${Object.keys(r.need).length} ingrediente${Object.keys(r.need).length > 1 ? 's' : ''} · nv ${r.lv}`));
  });
  nodes.push(a.btn('Atrás', openStove, 'ghost'));
  a.openPanel(nodes, { full: true });
}
function openPlates() {
  const a = A(), k = K();
  L.food.show({
    title: '🍽️ Platos cocinados',
    items: k.plates.map((p, i) => ({ f: plateFood(p, i), sub: ico(p.age / plateLife()) })),
    back: owns('stove') || owns('oven') ? openStove : a.closePanel
  });
}
/** Menú de la nevera básica: igual que el de siempre (Sanas · Rápida · Snacks), pero con pocos alimentos. */
const CATS = { healthy: '🥗 Sanas', fast: '🍔 Comida rápida', snack: '🍬 Snacks' };
function basicMenu() {
  const a = A(), s = S(), k = K();
  const fr = FOODS().filter(f => (f.stock || f.gourmet) && (s.inv[f.id] || 0) > 0);
  const nodes = [a.p('🧊 Nevera básica · ¿qué le das?')];
  Object.keys(CATS).forEach(c => nodes.push(a.btn(CATS[c], () => basicList(c))));
  if (fr.length) nodes.push(a.btn(`🧺 Cesta (${fr.reduce((n, f) => n + s.inv[f.id], 0)})`, basicBasket));
  if (k.plates.length) nodes.push(a.btn(`🍽️ Platos cocinados (${k.plates.length})`, openPlates));
  nodes.push(a.btn('🛒 Tienda de ingredientes', () => a.openIngredientShop()));
  nodes.push(a.p('Se repone despacio. Con la nevera mejorada (🛒) tendrás todas las comidas.'), a.btn('Cancelar', a.closePanel, 'ghost'));
  a.openPanel(nodes, { full: true });
}
function basicList(cat) {
  const k = K(), fo = id => FOODS().find(f => f.id === id), ev = L.world.event();
  const title = { healthy: 'Sanas · dan energía y disciplina', fast: 'Rápida · anima, pero ensucia y engorda', snack: 'Snacks · animan, pero engordan' }[cat];
  const items = [];
  if (cat === 'healthy') items.push({ f: fo('rice'), sub: 'siempre disponible' });
  if (ev) L.world.EVENT_FOODS.filter(f => f.event === ev.id && f.cat === (cat === 'snack' ? 'snack' : 'meal') && cat !== 'fast').forEach(f => items.push({ f, icon: ev.icon, sub: 'de temporada' }));
  Object.keys(BASIC).map(fo).filter(f => f.grp === cat && (k.basic[f.id] > 0)).forEach(f => items.push({ f: Object.assign({}, f, { fromBasic: true }), sub: `×${k.basic[f.id]}` }));
  L.food.show({ title, items, back: basicMenu });
}
function basicBasket() {
  const s = S();
  L.food.show({
    title: '🧺 Cesta · sin nevera mejorada se estropea en 1 día',
    items: FOODS().filter(f => (f.stock || f.gourmet) && (s.inv[f.id] || 0) > 0).map(f => ({ f, sub: `×${s.inv[f.id]} ${fresh(f.id)}` })),
    back: basicMenu
  });
}

function open(id) {
  if (id === 'k_fridge') { if (A().drawProp && A().hdOn()) { FX.fridge = Date.now(); A().render(); setTimeout(() => A().openFeed(), 650); } else A().openFeed(); return; }
  if (id === 'k_stove') { openStove(); return; }
  if (id === 'k_coffee') openCoffee();
}

/* ------------------------------ dibujo ------------------------------ */
const put = (x, y, w, h, c) => { const a = A(); a.ctx.fillStyle = a.tint(c); a.ctx.fillRect(x / 2, y / 2, w / 2, h / 2); };
function drawBack() {
  if (LIMA.bgIndoor('cocina')) {                              // fondo ilustrado (docs/bg/cocina.png) + ventana y reloj
    put(60, 4, 14, 12, '#6b4a1f'); put(61, 5, 12, 10, '#bfe6ff'); put(66, 5, 1, 10, '#6b4a1f'); put(61, 10, 12, 1, '#6b4a1f');
    put(30, 6, 8, 8, '#fff'); put(31, 7, 6, 6, '#fff8e6'); put(34, 8, 1, 3, '#2a2433'); put(34, 10, 2, 1, '#2a2433');
    return;
  }
  put(0, 0, 96, 72, '#f4ead2');
  for (let y = 0; y < 44; y += 6) put(0, y, 96, 1, '#e3d6b6');
  for (let x = 0; x < 96; x += 6) for (let y = 0; y < 44; y += 12) put(x + ((y / 12) % 2 ? 3 : 0), y, 1, 6, '#e3d6b6');
  put(0, 44, 96, 28, '#c9b690');
  for (let x = 0; x < 96; x += 12) for (let y = 44; y < 72; y += 8) put(x + ((y / 8) % 2 ? 6 : 0), y, 6, 8, '#b9a47a');
  put(0, 44, 96, 2, '#8a6a3a');
  put(60, 4, 14, 12, '#6b4a1f'); put(61, 5, 12, 10, '#bfe6ff'); put(66, 5, 1, 10, '#6b4a1f'); put(61, 10, 12, 1, '#6b4a1f');   // ventana
  put(30, 6, 8, 8, '#fff'); put(31, 7, 6, 6, '#fff8e6'); put(34, 8, 1, 3, '#2a2433'); put(34, 10, 2, 1, '#2a2433');          // reloj
}
const FX = { fridge: 0, coffee: 0 };                                       // animaciones HD: puerta de la nevera y café saliendo
function drawItemsHD(now) {
  const a = A(), k = K(), cooking = !!k.cook;
  const any = owns('stove') || owns('oven');
  if (!(any ? a.drawProp('k_counter2', 0, 26, 16) : a.drawProp('k_counter', 0, 13, 16))) return false;                // con cocina empotrada, el mueble empieza después de ella (sin cajones cortados)
  if (owns('fridge2')) a.drawProp('k_fridge2', now - FX.fridge < 650 ? 1 : 0, 1, 3);
  else a.drawProp('k_fridge1', now - FX.fridge < 650 ? 1 : 0, 2, 9);
  const st = owns('stove'), ov = owns('oven'), ct = cooking ? toolOf(recipe(k.cook.r)) : '', fr = Math.floor(now / 150) % 4;
  if (st && ov) { a.drawProp('k_hood', 0, 13, 4.5); a.drawProp('k_range', ct === 'stove' ? 1 + fr : ct === 'oven' ? 5 + fr % 2 : 0, 13, 10.33); }
  else if (st) a.drawProp('k_stove', ct ? 1 + fr : 0, 13, 10.33);
  else if (ov) a.drawProp('k_oven', ct ? 1 + fr % 2 : 0, 13, 10.33);
  else { put(34, 28, 22, 4, '#bfc6cf'); put(36, 26, 18, 2, '#aab4be'); }
  if (owns('coffee')) {
    const p = (now - FX.coffee) / 3200;
    a.drawProp('k_coffee', p >= 0 && p < 1 ? 1 + Math.floor(p * 4) : 0, 36, 7);
    put(80, 17, 2, 2, S().talent && K().cof.buff > 0 ? '#ff5a4a' : '#7bd88f');
  }
  return true;
}
function drawItems(now) {
  if (drawItemsHD(now)) return;
  const s = S(), k = K(), cooking = !!k.cook;
  // encimera
  put(26, 32, 70, 4, '#8a8f99'); put(26, 36, 70, 12, '#c98f4a'); put(26, 36, 70, 1, '#a8713a');
  for (let x = 28; x < 96; x += 17) { put(x, 38, 14, 8, '#b07a3a'); put(x + 6, 41, 2, 2, '#e6c88a'); }
  // nevera
  if (owns('fridge2')) {
    put(2, 6, 24, 42, '#b8c2cc'); put(3, 7, 22, 40, '#d6dde4'); put(3, 24, 22, 2, '#8a96a3'); put(21, 11, 2, 9, '#6b7684'); put(21, 30, 2, 12, '#6b7684');
    put(7, 11, 5, 5, '#ff8fb1'); put(14, 12, 4, 4, '#ffd84d');
  } else {
    put(4, 18, 20, 30, '#e8eef2'); put(5, 19, 18, 28, '#fbfdff'); put(5, 29, 18, 1, '#aab4be'); put(20, 22, 2, 5, '#8a96a3'); put(20, 33, 2, 8, '#8a96a3');
  }
  // fogón
  if (owns('stove') || owns('oven')) {
    put(32, 22, 26, 10, '#dfe4ea'); put(32, 22, 26, 2, '#9aa5b1'); put(34, 31, 22, 2, '#2a2433');
    put(34, 18, 12, 5, '#7b8794'); put(36, 16, 8, 3, '#7b8794'); put(46, 20, 8, 2, '#2a2433');
    if (cooking) for (let i = 0; i < 3; i++) { const q = ((now / 900) + i / 3) % 1; put(36 + i * 3 + Math.sin(q * 7 + i) * 2, 15 - q * 12, 2, 2, '#fff'); }
  } else { put(34, 28, 22, 4, '#bfc6cf'); put(36, 26, 18, 2, '#aab4be'); }
  // cafetera
  if (owns('coffee')) {
    put(72, 14, 14, 18, '#2a2433'); put(74, 16, 10, 6, '#6b7684'); put(75, 24, 8, 1, '#0b0b12'); put(77, 26, 4, 5, '#fff8e6');
    put(80, 17, 2, 2, S().talent && K().cof.buff > 0 ? '#ff5a4a' : '#7bd88f');
  }
}
const HITS = [['k_fridge', 1, 3, 13, 24, null], ['k_stove', 13, 9, 27, 25, ['stove', 'oven']], ['k_coffee', 35, 6, 44, 17, 'coffee']];
function hit(x, y) {
  const s = S();
  for (const [id, x0, y0, x1, y1, need] of HITS) if (x >= x0 && x < x1 && y >= y0 && y < y1 && (!need || need.some(n => s.owned.includes(n)))) return id;
  return null;
}
const cooking = () => !!K().cook;
/** Deja de cocinar (los ingredientes solo se gastan al terminar). */
function cancel() { if (!K().cook) return; K().cook = null; barOn = false; A().skillBar(null); A().save(); }
const petPos = () => ({ x: 14, y: 11 });

L.kitchen = { known, sync, openPlates, ITEMS, RECIPES, blank, fix, tick, fresh, oldest, plateFood, eatPlate, basicMenu, open, drawBack, drawItems, hit, cooking, cancel, petPos, openStove, cookLv, K, tryCook };
})();

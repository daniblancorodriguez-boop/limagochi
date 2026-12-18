/* ==========================================================================
   LIMAGOCHI · Clase ✨ Cosmos (curiosa): la felicidad baja ×0,6 y aprende talentos ×1,4 más rápido, pero se despista (disciplina ×1,4), gasta más energía (×1,2) y come algo más (×1,1).
   Evoluciona por TALENTOS: lecciones, juego y niveles de pintura, escritura, música, cocina, deporte, jardinería y pesca. Los dibujos (32 formas con HD) salen de tools/cosmos/.
   Se registra en el repartidor L.cx (docs/fuego.js).
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA;
const RATE = { happy: 0.6, hunger: 1.1, energy: 1.2, discipline: 1.4, poop: 1, sick: 0.9, talent: 1.4 };
const TEEN = ['c_astronauta', 'c_satelite', 'c_cometin', 'c_polvareda'];
const MATRIX = { balanced: ['c_terra', 'c_orbita', 'c_vacio'], veg: ['c_eden', 'c_oasis', 'c_liquen'], meat: ['c_marte', 'c_crater', 'c_bolido'], candy: ['c_saturno', 'c_rosada', 'c_confeti'] };
const TALENT = { artista: 'c_aurora', sabia: 'c_constelacion', bardo: 'c_pulsar', chef: 'c_banquete', atleta: 'c_meteoro', jardinera: 'c_vergel', pescadora: 'c_mareas', maestra: 'c_universo' };
const SPECIAL = ['c_agujero', 'c_gigante', 'c_alienigena', 'c_galaxia'];
const ADULT = [].concat(MATRIX.balanced, MATRIX.veg, MATRIX.meat, MATRIX.candy, SPECIAL, Object.values(TALENT));
const IDS = ['c_baby', 'c_nebulosa', 'c_asteroide'].concat(TEEN, ADULT);
const LESSONS = 15, SUM_SAT = 30, PLAY = 20, HUGS = 25, GOOD = 30, DEEP = 40;
const TKEYS = ['painting', 'writing', 'music', 'cooking', 'sport', 'gardening', 'fishing'];

const HINT = {
  c_baby: 'Eclosiona un Huevo cósmico (clase Cosmos).',
  c_nebulosa: 'Crece de Polvito con 0–1 errores de cuidado.', c_asteroide: 'Crece de Polvito con 2 o más errores de cuidado.',
  c_astronauta: 'Día 3: 15 lecciones de voz o más.', c_satelite: 'Día 3: suma de niveles de talento 30 o más (y no es Astronauta).',
  c_cometin: 'Día 3: ha jugado muchísimo (y no es Astronauta ni Satélite).', c_polvareda: 'Día 3: el resto de casos.',
  c_universo: 'Secreta: 3 talentos de nivel 65 o más al hacerse adulto.',
  c_aurora: 'Adulto con pintura de nivel 60 o más.', c_constelacion: 'Adulto con escritura de nivel 60 o más.', c_pulsar: 'Adulto con música de nivel 60 o más.',
  c_banquete: 'Adulto con cocina de nivel 60 o más.', c_meteoro: 'Adulto con deporte de nivel 60 o más.', c_vergel: 'Adulto con jardinería de nivel 60 o más.', c_mareas: 'Adulto con pesca de nivel 60 o más.',
  c_galaxia: 'Secreta: ≤1 error en los días 4–6, disciplina ≥80 y 2 talentos de nivel 40 o más.',
  c_alienigena: 'Muchos mimos (25 o más) en los días 4–6.',
  c_agujero: 'Llega a adulto con 60 g o más.', c_gigante: 'Llega a adulto con 60 g o más y dieta de dulces.',
  c_terra: 'Dieta equilibrada y 2 talentos o más de nivel 30.', c_orbita: 'Dieta equilibrada y 1 talento de nivel 30.', c_vacio: 'Dieta equilibrada y ningún talento de nivel 30.',
  c_eden: 'Dieta de verduras y 2 talentos o más de nivel 30.', c_oasis: 'Dieta de verduras y 1 talento de nivel 30.', c_liquen: 'Dieta de verduras y ningún talento de nivel 30.',
  c_marte: 'Dieta de carne y 2 talentos o más de nivel 30.', c_crater: 'Dieta de carne y 1 talento de nivel 30.', c_bolido: 'Dieta de carne y ningún talento de nivel 30.',
  c_saturno: 'Dieta de dulces y 2 talentos o más de nivel 30.', c_rosada: 'Dieta de dulces y 1 talento de nivel 30.', c_confeti: 'Dieta de dulces y ningún talento de nivel 30.'
};
const NAMES = L.COSMOS_NAMES || {};
Object.keys(NAMES).forEach(id => { L.META[id] = { name: NAMES[id], grp: 'cosmos' }; });
Object.assign(L.forms.HINT, HINT);

const isCosmos = s => !!s && s.cls === 'cosmos';
const blank = () => ({ hug0: 0, play0: 0 });
function fix(r) { const o = blank(); if (r && typeof r === 'object') ['hug0', 'play0'].forEach(k => { if (Number.isFinite(r[k])) o[k] = r[k]; }); return o; }
function levels(s) { const t = s.talent || {}, e = t.extra || {}, o = {}; TKEYS.forEach(k => { o[k] = (t[k] && t[k].lv) || (e[k] && e[k].lv) || 0; }); return o; }
const count = (s, n) => { const lv = levels(s); return TKEYS.filter(k => lv[k] >= n).length; };
const sum = s => { const lv = levels(s); return TKEYS.reduce((a, k) => a + lv[k], 0); };
const hugs = s => Math.max(0, ((s.track && s.track.hug) || 0) - ((s.rk && s.rk.hug0) || 0));
const plays = s => Math.max(0, ((s.track && s.track.play) || 0) - ((s.rk && s.rk.play0) || 0));

const childForm = s => (s.mistakes <= 1 ? 'c_nebulosa' : 'c_asteroide');
function teenForm(s) {
  if (((s.study && s.study.n) || 0) >= LESSONS) return 'c_astronauta';
  if (sum(s) >= SUM_SAT) return 'c_satelite';
  if (((s.track && s.track.play) || 0) >= PLAY) return 'c_cometin';
  return 'c_polvareda';
}
function adultForm(s, cfg) {
  const f = s.food, tot = f.veg + f.meat + f.candy, share = k => (tot ? f[k] / tot : 0);
  const balanced = Math.max(share('veg'), share('meat'), share('candy')) <= 0.5;
  const tf = L.forms.talentForm(s); if (tf && TALENT[tf]) return TALENT[tf];
  const rec = Math.max(0, s.mistakes - (s.mistakes0 || 0));
  if (rec <= 1 && s.discipline >= 80 && count(s, DEEP) >= 2) return 'c_galaxia';
  if (hugs(s) >= HUGS) return 'c_alienigena';
  let diet = 'veg'; if (f.meat > f[diet]) diet = 'meat'; if (f.candy > f[diet]) diet = 'candy';
  if (s.weight >= cfg.sumoWeight) return diet === 'candy' ? 'c_gigante' : 'c_agujero';
  const n = count(s, GOOD);
  return MATRIX[balanced ? 'balanced' : diet][n >= 2 ? 0 : n === 1 ? 1 : 2];
}
function onTeen(s) { const r = s.rk = blank(); r.play0 = (s.track && s.track.play) || 0; r.hug0 = (s.track && s.track.hug) || 0; }

let RR = null;
function rates(s, base) {
  if (!RR || RR.__b !== base) {
    RR = Object.assign({}, base, { hunger: base.hunger * RATE.hunger, happy: base.happy * RATE.happy, energy: base.energy * RATE.energy, discipline: base.discipline * RATE.discipline });
    Object.defineProperty(RR, '__b', { value: base, enumerable: false });
  }
  return RR;
}
L.cosmos = { RATE, IDS, TEEN, ADULT, MATRIX, TALENT, SPECIAL, HINT, isCosmos, blank, fix, levels, count, sum, hugs, plays, childForm, teenForm, adultForm, onTeen, rates, damp: () => {}, mark: () => {}, visit: () => {}, poopK: () => RATE.poop, sickK: () => RATE.sick };
L.CLASSES.push({ id: 'cosmos', icon: '✨', name: 'Cosmos', desc: 'Curiosa: la felicidad baja ×0,6 y aprende talentos ×1,4 más rápido, pero se despista (disciplina ×1,4) y gasta más energía. Evoluciona por talentos, lecciones y juego. 32 formas propias.' });
})();

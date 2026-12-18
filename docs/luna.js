/* ==========================================================================
   LIMAGOCHI · Clase 🌙 Luna (nocturna): sus barras bajan ×0,6 (de noche solo ×0,3) y suben ×0,8, pero duerme mejor de noche (×1,3).
   Evoluciona por hábitos: visitas de noche y de día, horas de sueño y mimos. Los dibujos (32 formas con HD) salen de tools/luna/.
   Se registra en el repartidor L.cx (docs/fuego.js).
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA;
const GAP = 3600e3, DAY = 1440;
const RATE = { day: 0.6, night: 0.3, up: 0.8, nightSleep: 1.3, poop: 0.8, sick: 0.8 };
const TEEN = ['l_sonadora', 'l_eclipse', 'l_noctambula', 'l_penumbra'];
const MATRIX = { balanced: ['l_plenilunio', 'l_cuarto', 'l_nueva'], veg: ['l_rocio', 'l_sereno', 'l_bruma'], meat: ['l_lobo', 'l_murcielago', 'l_buho'], candy: ['l_estrella', 'l_luciernaga', 'l_bombon'] };
const TALENT = { artista: 'l_claroscuro', sabia: 'l_lunario', bardo: 'l_nocturno', chef: 'l_mochi', atleta: 'l_cometa', jardinera: 'l_dondiego', pescadora: 'l_reflejo', maestra: 'l_eclipsetotal' };
const ADULT = [].concat(MATRIX.balanced, MATRIX.veg, MATRIX.meat, MATRIX.candy, ['l_nube', 'l_algodon', 'l_lunallena', 'l_nana'], Object.values(TALENT));
const IDS = ['l_baby', 'l_creciente', 'l_menguante'].concat(TEEN, ADULT);
const SLEEP_TEEN = 1500, SLEEP_FULL = 900, HUGS_NANA = 25;

const HINT = {
  l_baby: 'Eclosiona un Huevo de luna (clase Luna).',
  l_creciente: 'Crece de Lunita con 0–1 errores de cuidado.', l_menguante: 'Crece de Lunita con 2 o más errores de cuidado.',
  l_sonadora: 'Día 3: ha dormido 25 h o más en total (se evalúa la primera).',
  l_eclipse: 'Día 3: visitas de noche (21–7 h) y de día (8–20 h) el mismo día, en al menos 2 de los 3 días.',
  l_noctambula: 'Día 3: visitas de noche (21–7 h) en al menos 2 de los 3 días y no es Eclipse.',
  l_penumbra: 'Día 3: el resto de casos (casi sin visitas nocturnas).',
  l_eclipsetotal: 'Secreta: 3 talentos de nivel 65 o más al hacerse adulto.',
  l_claroscuro: 'Adulto con pintura de nivel 60 o más.', l_lunario: 'Adulto con escritura de nivel 60 o más.', l_nocturno: 'Adulto con música de nivel 60 o más.',
  l_mochi: 'Adulto con cocina de nivel 60 o más.', l_cometa: 'Adulto con deporte de nivel 60 o más.', l_dondiego: 'Adulto con jardinería de nivel 60 o más.', l_reflejo: 'Adulto con pesca de nivel 60 o más.',
  l_lunallena: 'Secreta: visita nocturna los 3 días (4–6), 15 h de sueño, ≤1 error y disciplina ≥80.',
  l_nana: 'Muchos mimos (25 o más) en los días 4–6.',
  l_nube: 'Llega a adulto con 60 g o más.', l_algodon: 'Llega a adulto con 60 g o más y dieta de dulces.',
  l_plenilunio: 'Dieta equilibrada y visitas nocturnas los 3 días (4–6).', l_cuarto: 'Dieta equilibrada y visitas nocturnas 2 de los 3 días.', l_nueva: 'Dieta equilibrada y casi sin visitas nocturnas.',
  l_rocio: 'Dieta de verduras y visitas nocturnas los 3 días.', l_sereno: 'Dieta de verduras y visitas nocturnas 2 días.', l_bruma: 'Dieta de verduras y casi sin visitas nocturnas.',
  l_lobo: 'Dieta de carne y visitas nocturnas los 3 días.', l_murcielago: 'Dieta de carne y visitas nocturnas 2 días.', l_buho: 'Dieta de carne y casi sin visitas nocturnas.',
  l_estrella: 'Dieta de dulces y visitas nocturnas los 3 días.', l_luciernaga: 'Dieta de dulces y visitas nocturnas 2 días.', l_bombon: 'Dieta de dulces y casi sin visitas nocturnas.'
};
const NAMES = L.LUNA_NAMES || {};
Object.keys(NAMES).forEach(id => { L.META[id] = { name: NAMES[id], grp: 'moon' }; });
Object.assign(L.forms.HINT, HINT);

const isMoon = s => !!s && s.cls === 'moon';
const isNightH = h => h >= 21 || h < 7;
const blank = () => ({ d: {}, kart: 0, hug0: 0, play0: 0, sleep0: 0 });
function fix(r) {
  const o = blank();
  if (r && typeof r === 'object') {
    if (r.d && typeof r.d === 'object') Object.keys(r.d).slice(0, 40).forEach(k => {
      const e = r.d[k]; if (e && typeof e === 'object') o.d[k] = { nn: Number.isFinite(e.nn) ? e.nn : 0, tn: Number.isFinite(e.tn) ? e.tn : 0, dd: Number.isFinite(e.dd) ? e.dd : 0, td: Number.isFinite(e.td) ? e.td : 0 };
    });
    ['kart', 'hug0', 'play0', 'sleep0'].forEach(k => { if (Number.isFinite(r[k])) o[k] = r[k]; });
  }
  return o;
}
const dayOf = s => Math.floor((s.ageMin || 0) / DAY);
/** Visita: se apunta si es de noche (21–7 h) o de día (8–20 h), una por hora como mucho. */
function visit(s) {
  if (!isMoon(s) || s.stage === 'dead' || s.pause) return;
  const r = s.rk || (s.rk = blank()), now = Date.now(), h = new Date(now).getHours(), k = dayOf(s);
  const e = r.d[k] || (r.d[k] = { nn: 0, tn: 0, dd: 0, td: 0 });
  if (isNightH(h)) { if (e.nn === 0 || now - e.tn >= GAP) { e.nn++; e.tn = now; } }
  else if (h >= 8 && h < 21) { if (e.dd === 0 || now - e.td >= GAP) { e.dd++; e.td = now; } }
  Object.keys(r.d).forEach(d => { if (+d < k - 8) delete r.d[d]; });
}
const nights = (s, from) => { const r = s.rk || blank(); let n = 0; for (let d = from; d < from + 3; d++) if (r.d[d] && r.d[d].nn >= 1) n++; return n; };
const mixed = (s, from) => { const r = s.rk || blank(); let n = 0; for (let d = from; d < from + 3; d++) if (r.d[d] && r.d[d].nn >= 1 && r.d[d].dd >= 1) n++; return n; };
const slept = s => Math.max(0, ((s.track && s.track.sleep) || 0) - ((s.rk && s.rk.sleep0) || 0));
const hugs = s => Math.max(0, ((s.track && s.track.hug) || 0) - ((s.rk && s.rk.hug0) || 0));

const childForm = s => (s.mistakes <= 1 ? 'l_creciente' : 'l_menguante');
function teenForm(s) {
  if (slept(s) >= SLEEP_TEEN) return 'l_sonadora';
  if (mixed(s, 0) >= 2) return 'l_eclipse';
  if (nights(s, 0) >= 2) return 'l_noctambula';
  return 'l_penumbra';
}
function adultForm(s, cfg) {
  const f = s.food, tot = f.veg + f.meat + f.candy, share = k => (tot ? f[k] / tot : 0);
  const balanced = Math.max(share('veg'), share('meat'), share('candy')) <= 0.5;
  const tf = L.forms.talentForm(s); if (tf && TALENT[tf]) return TALENT[tf];
  const rec = Math.max(0, s.mistakes - (s.mistakes0 || 0)), nt = nights(s, 3);
  if (nt === 3 && slept(s) >= SLEEP_FULL && rec <= 1 && s.discipline >= 80) return 'l_lunallena';
  if (hugs(s) >= HUGS_NANA) return 'l_nana';
  let diet = 'veg'; if (f.meat > f[diet]) diet = 'meat'; if (f.candy > f[diet]) diet = 'candy';
  if (s.weight >= cfg.sumoWeight) return diet === 'candy' ? 'l_algodon' : 'l_nube';
  return MATRIX[balanced ? 'balanced' : diet][nt === 3 ? 0 : nt === 2 ? 1 : 2];
}
function onTeen(s) { const r = s.rk = blank(); r.play0 = (s.track && s.track.play) || 0; r.hug0 = (s.track && s.track.hug) || 0; r.sleep0 = (s.track && s.track.sleep) || 0; }

const RR = {};
function rates(s, base, t) {
  const h = new Date(t == null ? Date.now() : t).getHours(), night = isNightH(h), key = night ? 'n' : 'd';
  if (!RR[key] || RR[key].__b !== base) {
    const k = night ? RATE.night : RATE.day;
    RR[key] = Object.assign({}, base, { hunger: base.hunger * k, happy: base.happy * k, energy: base.energy * k, discipline: base.discipline * k, dirt: base.dirt * k, sleep: base.sleep * (night ? RATE.nightSleep : RATE.up) });
    Object.defineProperty(RR[key], '__b', { value: base, enumerable: false });
  }
  return RR[key];
}
const KEYS = ['hunger', 'happy', 'energy', 'discipline'];
let snap = null;
function damp(s) { if (!snap || snap.born !== s.born) return; KEYS.forEach(k => { const d = s[k] - snap[k]; if (d > 0) s[k] = Math.min(100, snap[k] + d * RATE.up); }); }
function mark(s) { snap = { born: s.born }; KEYS.forEach(k => { snap[k] = s[k]; }); }

L.luna = { RATE, IDS, TEEN, ADULT, MATRIX, TALENT, HINT, isMoon, blank, fix, visit, nights, mixed, slept, hugs, childForm, teenForm, adultForm, onTeen, rates, damp, mark, poopK: () => RATE.poop, sickK: () => RATE.sick };
L.CLASSES.push({ id: 'moon', icon: '🌙', name: 'Luna', desc: 'Nocturna: sus barras bajan ×0,6 (de noche solo ×0,3) y suben ×0,8, pero duerme mejor de noche. Evoluciona por hábitos: visitas nocturnas, sueño y mimos. 32 formas propias.' });
})();

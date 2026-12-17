/* ==========================================================================
   LIMAGOCHI · Clases. Al pedir un huevo se elige clase: 🌿 Naturaleza (la de siempre) o 🪨 Roca (independiente).
   La pantalla, las comidas y los cuidados son los mismos: solo cambia el ritmo y el árbol de evolución.
   Roca: los indicadores bajan despacio (×0,35) pero también suben despacio (×0,5): pensada para quien no puede
   estar todo el día encima. Evoluciona por CONSTANCIA (visitas separadas), no por cuidados intensivos.
   Los dibujos (32 formas × expresiones) los genera tools/roca/build.py en roca_art.js.
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA;
const DAY = 1440, GAP = 3 * 3600e3;                       // minutos por día de vida · separación mínima entre visitas (3 h)
const RATE = { down: 0.35, up: 0.5, poop: 0.5, sick: 0.5 };

/* ---- formas ---- */
const TEEN = ['r_musgosa', 'r_lisa', 'r_firme', 'r_rodada'];
const MATRIX = { balanced: ['r_granito', 'r_gneis', 'r_conglo'], veg: ['r_musgo', 'r_liquen', 'r_mohosa'], meat: ['r_hierro', 'r_oxido', 'r_escoria'], candy: ['r_cuarzo', 'r_ambar', 'r_terron'] };
const SPECIAL = ['r_diamante', 'r_geoda', 'r_penasco', 'r_turron', 'r_obelisco'];
const TALENT = { artista: 'r_petroglifo', sabia: 'r_menhir', bardo: 'r_litofono', chef: 'r_horno', atleta: 'r_escaladora', jardinera: 'r_rocalla', pescadora: 'r_ribera', maestra: 'r_obelisco' };
const ADULT = [].concat(MATRIX.balanced, MATRIX.veg, MATRIX.meat, MATRIX.candy, ['r_diamante', 'r_geoda', 'r_penasco', 'r_turron'], Object.values(TALENT).filter(f => f !== 'r_obelisco'), ['r_obelisco']);
const IDS = ['r_baby', 'r_canto', 'r_grava'].concat(TEEN, ADULT);

const HOLD_H = 8, GAMES_NEED = 20, CARE_NEED = 40;       // peña musgosa (horas de ausencia) · peña lisa (juegos) · Lima Geoda (mimos + juegos)

const HINT = {
  r_baby: 'Eclosiona un Huevo de arena (clase Roca).',
  r_canto: 'Crece de Guijarro con 0–1 errores de cuidado.',
  r_grava: 'Crece de Guijarro con 2 o más errores de cuidado.',
  r_musgosa: 'Día 3: aguantó una ausencia de 8 h o más con las barras por encima de 40 (se evalúa la primera).',
  r_lisa: 'Día 3: ha jugado 20 partidas o más (Kart incluido) y no es Peña musgosa.',
  r_firme: 'Día 3: ha tenido visitas separadas 3 h o más en al menos 2 de sus 3 primeros días.',
  r_rodada: 'Día 3: el resto de casos (visitas esporádicas).',
  r_obelisco: 'Secreta: 3 talentos de nivel 65 o más al hacerse adulto.',
  r_petroglifo: 'Adulto con pintura de nivel 60 o más.', r_menhir: 'Adulto con escritura de nivel 60 o más.', r_litofono: 'Adulto con música de nivel 60 o más.',
  r_horno: 'Adulto con cocina de nivel 60 o más.', r_escaladora: 'Adulto con deporte de nivel 60 o más.', r_rocalla: 'Adulto con jardinería de nivel 60 o más.', r_ribera: 'Adulto con pesca de nivel 60 o más.',
  r_diamante: 'Secreta: visitas separadas los 3 días (4–6), ≤1 error, disciplina ≥80 y dieta equilibrada.',
  r_geoda: 'Muchos mimos y juegos en el adolescente (40 o más) sin llegar a los casos anteriores.',
  r_penasco: 'Llega a adulto con 60 g o más.', r_turron: 'Llega a adulto con 60 g o más y dieta de dulces.',
  r_granito: 'Dieta equilibrada y visitas separadas los 3 días (4–6).', r_gneis: 'Dieta equilibrada y visitas separadas 2 de los 3 días.', r_conglo: 'Dieta equilibrada y pocas visitas separadas (0–1 días).',
  r_musgo: 'Dieta de verduras y constancia total (3 días).', r_liquen: 'Dieta de verduras y constancia media (2 días).', r_mohosa: 'Dieta de verduras y poca constancia (0–1 días).',
  r_hierro: 'Dieta de carne y constancia total (3 días).', r_oxido: 'Dieta de carne y constancia media (2 días).', r_escoria: 'Dieta de carne y poca constancia (0–1 días).',
  r_cuarzo: 'Dieta de dulces y constancia total (3 días).', r_ambar: 'Dieta de dulces y constancia media (2 días).', r_terron: 'Dieta de dulces y poca constancia (0–1 días).'
};
const GROUPS = [['🥚 Primeras etapas', ['r_baby', 'r_canto', 'r_grava']], ['😎 Adolescentes', TEEN]];

/* ---- registro de nombres e indicaciones ---- */
const NAMES = L.ROCA_NAMES || {};
Object.keys(NAMES).forEach(id => { L.META[id] = { name: NAMES[id], grp: 'rock' }; });
Object.assign(L.forms.HINT, HINT);

/* ---- estado ---- */
const isRock = s => !!s && s.cls === 'rock';
const blank = () => ({ d: {}, hold: 0, kart: 0, hug0: 0, play0: 0 });
function fix(r) {
  const o = blank();
  if (r && typeof r === 'object') {
    if (r.d && typeof r.d === 'object') Object.keys(r.d).slice(0, 40).forEach(k => { const e = r.d[k]; if (e && Number.isFinite(e.n) && Number.isFinite(e.t)) o.d[k] = { n: e.n, t: e.t }; });
    ['hold', 'kart', 'hug0', 'play0'].forEach(k => { if (Number.isFinite(r[k])) o[k] = r[k]; });
  }
  return o;
}
const dayOf = s => Math.floor((s.ageMin || 0) / DAY);

/** Una visita (al abrir o volver a la app). Cuenta si pasaron 3 h desde la anterior visita contada ese día; mide cuánto aguantó lejos. */
function visit(s, awayMin) {
  if (!isRock(s) || s.stage === 'dead' || s.pause) return;
  const r = s.rk || (s.rk = blank()), now = Date.now(), k = dayOf(s);
  const e = r.d[k] || (r.d[k] = { n: 0, t: 0 });
  if (e.n === 0 || now - e.t >= GAP) { e.n++; e.t = now; }
  if (awayMin >= HOLD_H * 60 && Math.min(s.hunger, s.happy, s.energy) > 40) r.hold = Math.max(r.hold, Math.round(awayMin / 60 * 10) / 10);
  Object.keys(r.d).forEach(d => { if (+d < k - 8) delete r.d[d]; });
}
/** Días (de 3) en los que hubo al menos 2 visitas separadas, a partir del día `from`. */
function steady(s, from) {
  const r = s.rk || blank(); let n = 0;
  for (let d = from; d < from + 3; d++) if (r.d[d] && r.d[d].n >= 2) n++;
  return n;
}
const games = s => Math.max(0, ((s.track && s.track.play) || 0) - ((s.rk && s.rk.play0) || 0)) + ((s.rk && s.rk.kart) || 0);
const care = s => games(s) + Math.max(0, ((s.track && s.track.hug) || 0) - ((s.rk && s.rk.hug0) || 0));

/* ---- evolución ---- */
const childForm = s => (s.mistakes <= 1 ? 'r_canto' : 'r_grava');
function teenForm(s) {
  const r = s.rk || blank();
  if (r.hold >= HOLD_H) return 'r_musgosa';
  if (games(s) >= GAMES_NEED) return 'r_lisa';
  if (steady(s, 0) >= 2) return 'r_firme';
  return 'r_rodada';
}
function adultForm(s, cfg) {
  const f = s.food, tot = f.veg + f.meat + f.candy, share = k => (tot ? f[k] / tot : 0);
  const balanced = Math.max(share('veg'), share('meat'), share('candy')) <= 0.5;
  const tf = L.forms.talentForm(s); if (tf && TALENT[tf]) return TALENT[tf];                      // 1-2: talentos (Obelisco con 3)
  const rec = Math.max(0, s.mistakes - (s.mistakes0 || 0)), st = steady(s, 3);
  if (st === 3 && rec <= 1 && s.discipline >= 80 && balanced && tot >= 8) return 'r_diamante';  // 3
  if (care(s) >= CARE_NEED) return 'r_geoda';                                                       // 4
  let diet = 'veg'; if (f.meat > f[diet]) diet = 'meat'; if (f.candy > f[diet]) diet = 'candy';
  if (s.weight >= cfg.sumoWeight) return diet === 'candy' ? 'r_turron' : 'r_penasco';              // 5
  return MATRIX[balanced ? 'balanced' : diet][st === 3 ? 0 : st === 2 ? 1 : 2];                    // 6: dieta × constancia
}
/** Al entrar en la etapa de adolescente empieza la ventana de los días 4–6. */
function onTeen(s) { const r = s.rk = blank(); r.play0 = (s.track && s.track.play) || 0; r.hug0 = (s.track && s.track.hug) || 0; }

/* ---- ritmo ---- */
let RR = null;
function rates(s, base) {
  if (!isRock(s)) return base;
  if (!RR || RR.__b !== base) {
    RR = Object.assign({}, base, { hunger: base.hunger * RATE.down, happy: base.happy * RATE.down, energy: base.energy * RATE.down, discipline: base.discipline * RATE.down, dirt: base.dirt * RATE.down, sleep: base.sleep * RATE.up });
    Object.defineProperty(RR, '__b', { value: base, enumerable: false });
  }
  return RR;
}
const poopK = s => (isRock(s) ? RATE.poop : 1), sickK = s => (isRock(s) ? RATE.sick : 1);
const KEYS = ['hunger', 'happy', 'energy', 'discipline'];
let snap = null;
/** Lo que sube entre dos pasos (comer, jugar, mimos…) cuenta solo la mitad. Se llama antes de cada paso. */
function damp(s) {
  if (!isRock(s) || !snap || snap.born !== s.born) return;
  KEYS.forEach(k => { const d = s[k] - snap[k]; if (d > 0) s[k] = Math.min(100, snap[k] + d * RATE.up); });
}
function mark(s) { if (!isRock(s)) { snap = null; return; } snap = { born: s.born }; KEYS.forEach(k => { snap[k] = s[k]; }); }

L.roca = { RATE, IDS, TEEN, ADULT, SPECIAL, MATRIX, TALENT, GROUPS, HINT, isRock, blank, fix, visit, steady, games, care, childForm, teenForm, adultForm, onTeen, rates, poopK, sickK, damp, mark, HOLD_H, GAMES_NEED, CARE_NEED };
L.CLASSES = [
  { id: 'nature', icon: '🌿', name: 'Naturaleza', desc: 'La clase de siempre: Lima Verde. Cuidados estándar: pide atención a menudo y responde rápido.' },
  { id: 'rock', icon: '🪨', name: 'Roca', desc: 'Independiente: sus barras bajan 3 veces más despacio, pero también suben a la mitad. Ideal si no puedes estar todo el día. Evoluciona por constancia: 32 formas propias.' }
];
})();

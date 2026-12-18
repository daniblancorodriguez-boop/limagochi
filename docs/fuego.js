/* ==========================================================================
   LIMAGOCHI · Clase 🔥 Fuego (intensa): las barras bajan ×1,5 pero también se recuperan ×1,6.
   Pide más atención y premia jugar: los minijuegos, las victorias y Lima Kart deciden sus formas.
   Los dibujos (32 formas, todas con HD) los generan tools/fuego/*.py en fuego_art.js y hd_fuego.js.
   Aquí también está el repartidor L.cx, que envía cada llamada del juego a la clase del huevo (Roca o Fuego).
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA;
const GAP = 3600e3, DAY = 1440;                          // visita contada si pasa 1 h desde la anterior
const RATE = { down: 1.5, up: 1.6, poop: 1.3, sick: 1.2 };
const TEEN = ['f_brasa', 'f_antorcha', 'f_hoguera', 'f_ceniza'];
const MATRIX = { balanced: ['f_solar', 'f_dorada', 'f_tenue'], veg: ['f_zarza', 'f_rescoldo', 'f_hojarasca'], meat: ['f_dragon', 'f_salamandra', 'f_carbon'], candy: ['f_bengala', 'f_malvavisco', 'f_crema'] };
const TALENT = { artista: 'f_carbonilla', sabia: 'f_codice', bardo: 'f_tambor', chef: 'f_parrilla', atleta: 'f_meteoro', jardinera: 'f_pirofita', pescadora: 'f_fumarola', maestra: 'f_supernova' };
const ADULT = [].concat(MATRIX.balanced, MATRIX.veg, MATRIX.meat, MATRIX.candy, ['f_magma', 'f_fondant', 'f_fenix', 'f_hogar'], Object.values(TALENT));
const IDS = ['f_baby', 'f_llama', 'f_ascua'].concat(TEEN, ADULT);
const WINS_TEEN = 5, KART_TEEN = 6, WINS_FENIX = 12, KART_FENIX = 10, HUGS_HOGAR = 25, ACT_HIGH = 25, ACT_MID = 10;

const HINT = {
  f_baby: 'Eclosiona un Huevo de brasa (clase Fuego).',
  f_llama: 'Crece de Chispa con 0–1 errores de cuidado.', f_ascua: 'Crece de Chispa con 2 o más errores de cuidado.',
  f_brasa: 'Día 3: ha ganado 5 minijuegos o más (se evalúa la primera).',
  f_antorcha: 'Día 3: ha corrido 6 carreras de Lima Kart o más y no es Brasa viva.',
  f_hoguera: 'Día 3: visitas separadas 1 h o más, 3 o más veces al día, en al menos 2 de los 3 días.',
  f_ceniza: 'Día 3: el resto de casos (poca actividad).',
  f_supernova: 'Secreta: 3 talentos de nivel 65 o más al hacerse adulto.',
  f_carbonilla: 'Adulto con pintura de nivel 60 o más.', f_codice: 'Adulto con escritura de nivel 60 o más.', f_tambor: 'Adulto con música de nivel 60 o más.',
  f_parrilla: 'Adulto con cocina de nivel 60 o más.', f_meteoro: 'Adulto con deporte de nivel 60 o más.', f_pirofita: 'Adulto con jardinería de nivel 60 o más.', f_fumarola: 'Adulto con pesca de nivel 60 o más.',
  f_fenix: 'Secreta: en los días 4–6, 12 victorias y 10 carreras de Kart, ≤1 error y disciplina ≥80.',
  f_hogar: 'Muchos mimos (25 o más) en los días 4–6.',
  f_magma: 'Llega a adulto con 60 g o más.', f_fondant: 'Llega a adulto con 60 g o más y dieta de dulces.',
  f_solar: 'Dieta equilibrada y mucha actividad (25+ juegos en los días 4–6).', f_dorada: 'Dieta equilibrada y actividad media (10–24 juegos).', f_tenue: 'Dieta equilibrada y poca actividad.',
  f_zarza: 'Dieta de verduras y mucha actividad.', f_rescoldo: 'Dieta de verduras y actividad media.', f_hojarasca: 'Dieta de verduras y poca actividad.',
  f_dragon: 'Dieta de carne y mucha actividad.', f_salamandra: 'Dieta de carne y actividad media.', f_carbon: 'Dieta de carne y poca actividad.',
  f_bengala: 'Dieta de dulces y mucha actividad.', f_malvavisco: 'Dieta de dulces y actividad media.', f_crema: 'Dieta de dulces y poca actividad.'
};
const NAMES = L.FUEGO_NAMES || {};
Object.keys(NAMES).forEach(id => { L.META[id] = { name: NAMES[id], grp: 'fire' }; });
Object.assign(L.forms.HINT, HINT);

const isFire = s => !!s && s.cls === 'fire';
const blank = () => ({ d: {}, kart: 0, wins: 0, hug0: 0, play0: 0 });
function fix(r) {
  const o = blank();
  if (r && typeof r === 'object') {
    if (r.d && typeof r.d === 'object') Object.keys(r.d).slice(0, 40).forEach(k => { const e = r.d[k]; if (e && Number.isFinite(e.n) && Number.isFinite(e.t)) o.d[k] = { n: e.n, t: e.t }; });
    ['kart', 'wins', 'hug0', 'play0'].forEach(k => { if (Number.isFinite(r[k])) o[k] = r[k]; });
  }
  return o;
}
const dayOf = s => Math.floor((s.ageMin || 0) / DAY);
function visit(s) {
  if (!isFire(s) || s.stage === 'dead' || s.pause) return;
  const r = s.rk || (s.rk = blank()), now = Date.now(), k = dayOf(s);
  const e = r.d[k] || (r.d[k] = { n: 0, t: 0 });
  if (e.n === 0 || now - e.t >= GAP) { e.n++; e.t = now; }
  Object.keys(r.d).forEach(d => { if (+d < k - 8) delete r.d[d]; });
}
const intense = (s, from) => { const r = s.rk || blank(); let n = 0; for (let d = from; d < from + 3; d++) if (r.d[d] && r.d[d].n >= 3) n++; return n; };
const games = s => Math.max(0, ((s.track && s.track.play) || 0) - ((s.rk && s.rk.play0) || 0)) + ((s.rk && s.rk.kart) || 0);
const hugs = s => Math.max(0, ((s.track && s.track.hug) || 0) - ((s.rk && s.rk.hug0) || 0));

const childForm = s => (s.mistakes <= 1 ? 'f_llama' : 'f_ascua');
function teenForm(s) {
  const r = s.rk || blank();
  if (r.wins >= WINS_TEEN) return 'f_brasa';
  if (r.kart >= KART_TEEN) return 'f_antorcha';
  if (intense(s, 0) >= 2) return 'f_hoguera';
  return 'f_ceniza';
}
function adultForm(s, cfg) {
  const f = s.food, tot = f.veg + f.meat + f.candy, share = k => (tot ? f[k] / tot : 0);
  const balanced = Math.max(share('veg'), share('meat'), share('candy')) <= 0.5;
  const tf = L.forms.talentForm(s); if (tf && TALENT[tf]) return TALENT[tf];
  const r = s.rk || blank(), rec = Math.max(0, s.mistakes - (s.mistakes0 || 0));
  if (r.wins >= WINS_FENIX && r.kart >= KART_FENIX && rec <= 1 && s.discipline >= 80) return 'f_fenix';
  if (hugs(s) >= HUGS_HOGAR) return 'f_hogar';
  let diet = 'veg'; if (f.meat > f[diet]) diet = 'meat'; if (f.candy > f[diet]) diet = 'candy';
  if (s.weight >= cfg.sumoWeight) return diet === 'candy' ? 'f_fondant' : 'f_magma';
  const g = games(s);
  return MATRIX[balanced ? 'balanced' : diet][g >= ACT_HIGH ? 0 : g >= ACT_MID ? 1 : 2];
}
function onTeen(s) { const r = s.rk = blank(); r.play0 = (s.track && s.track.play) || 0; r.hug0 = (s.track && s.track.hug) || 0; }

let RR = null;
function rates(s, base) {
  if (!RR || RR.__b !== base) {
    RR = Object.assign({}, base, { hunger: base.hunger * RATE.down, happy: base.happy * RATE.down, energy: base.energy * RATE.down, discipline: base.discipline * RATE.down, dirt: base.dirt * RATE.down, sleep: base.sleep * RATE.up });
    Object.defineProperty(RR, '__b', { value: base, enumerable: false });
  }
  return RR;
}
const KEYS = ['hunger', 'happy', 'energy', 'discipline'];
let snap = null;
function damp(s) { if (!snap || snap.born !== s.born) return; KEYS.forEach(k => { const d = s[k] - snap[k]; if (d > 0) s[k] = Math.min(100, snap[k] + d * RATE.up); }); }
function mark(s) { snap = { born: s.born }; KEYS.forEach(k => { snap[k] = s[k]; }); }

L.fuego = { RATE, IDS, TEEN, ADULT, MATRIX, TALENT, HINT, isFire, blank, fix, visit, intense, games, hugs, childForm, teenForm, adultForm, onTeen, rates, damp, mark, poopK: () => RATE.poop, sickK: () => RATE.sick };

/* ---- repartidor: el juego habla con L.cx y este elige la clase del huevo ---- */
const MODS = () => ({ rock: L.roca, fire: L.fuego, moon: L.luna, cosmos: L.cosmos });
const PRE = { rock: 'r_', fire: 'f_', moon: 'l_', cosmos: 'c_' };
const mod = s => (s && MODS()[s.cls]) || null;
L.cx = {
  known: c => !!MODS()[c], has: s => !!mod(s), pre: s => PRE[s && s.cls] || '',
  blank: c => MODS()[c].blank(), fix: s => mod(s).fix(s.rk),
  childForm: s => mod(s).childForm(s), teenForm: s => mod(s).teenForm(s), adultForm: (s, cfg) => mod(s).adultForm(s, cfg), onTeen: s => { const m = mod(s); if (m) m.onTeen(s); },
  rates: (s, base, t) => { const m = mod(s); return m ? m.rates(s, base, t) : base; },
  poopK: s => { const m = mod(s); return m ? m.poopK(s) : 1; }, sickK: s => { const m = mod(s); return m ? m.sickK(s) : 1; },
  damp: s => { const m = mod(s); if (m) m.damp(s); }, mark: s => { const m = mod(s); if (m) m.mark(s); },
  visit: (s, away) => { const m = mod(s); if (m) m.visit(s, away); },
  talentK: s => { const m = mod(s); return m && m.RATE && m.RATE.talent ? m.RATE.talent : 1; }
};
L.CLASSES.push({ id: 'fire', icon: '🔥', name: 'Fuego', desc: 'Intensa: las barras bajan ×1,5 pero se recuperan ×1,6. Pide más atención y premia jugar: minijuegos, victorias y Lima Kart deciden sus formas. 32 formas propias.' });
})();

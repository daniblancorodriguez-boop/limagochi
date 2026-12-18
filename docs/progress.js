/* ==========================================================================
   LIMAGOCHI · progreso: estadísticas, logros y álbum de evoluciones
   Todo vive en state.meta (se conserva al empezar un huevo nuevo y va en la copia de seguridad).
   ========================================================================== */
(() => {
'use strict';
window.LIMA = window.LIMA || {};
const L = LIMA;
const A = () => L.api;

/* las 15 formas coleccionables: bebé, 2 de niño, 2 de adolescente, 10 adultas */
const ALBUM = ['baby', 'child_good', 'child_naughty', 'teen_good', 'teen_naughty',
  'estrella', 'flor', 'brote', 'marchita', 'guerrera', 'grunona', 'rebelde', 'piruleta', 'glotona', 'gominola',
  'teen_estudiosa', 'teen_juguetona', 'teen_mimosa', 'teen_dormilona', 'artista', 'sabia', 'bardo', 'chef', 'atleta', 'jardinera', 'pescadora', 'maestra', 'sumo',
  ...L.season.IDS];                                      // disfraces de temporada (cos_halloween…)

const HINT = {
  baby: 'Eclosiona tu primer huevo.',
  child_good: 'Crece de bebé con 0–1 errores de cuidado.',
  child_naughty: 'Crece de bebé con 2 o más errores de cuidado.',
  teen_good: 'Llega a adolescente (día 3) con 0–3 errores de cuidado.',
  teen_naughty: 'Llega a adolescente (día 3) con 4 o más errores de cuidado.',
  estrella: 'Adulto perfecto: ≤1 error de adolescente, disciplina ≥80% y dieta variada.',
  flor: 'Dieta de verduras y cuidado excelente (0–1 errores).',
  brote: 'Dieta de verduras y cuidado normal (2–5 errores).',
  marchita: 'Dieta de verduras y cuidado flojo (6+ errores).',
  guerrera: 'Dieta de carne y cuidado excelente (0–1 errores).',
  grunona: 'Dieta de carne y cuidado normal (2–5 errores).',
  rebelde: 'Dieta de carne y cuidado flojo (6+ errores).',
  piruleta: 'Dieta de dulces y cuidado excelente (0–1 errores).',
  glotona: 'Dieta de dulces y cuidado normal (2–5 errores).',
  gominola: 'Dieta de dulces y cuidado flojo (6+ errores).'
};
Object.keys(L.season.COS).forEach(k => { HINT['cos_' + k] = L.season.COS[k].hint; });

const ROCK = L.roca.IDS, FIRE = L.fuego.IDS, MOON = L.luna.IDS, COSM = L.cosmos.IDS;                                  // clase Roca: álbum propio (no cuenta para «Maestro de limas»)
const ADULTS = ALBUM.slice(5).filter(f => !f.startsWith('teen_') && !f.startsWith('cos_')).concat(L.roca.ADULT, L.fuego.ADULT, L.luna.ADULT, L.cosmos.ADULT);
const mastered = s => Object.values(s.skills || {}).filter(v => v >= 100).length;
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);

/* id · icono · nombre · descripción · test(meta, state) · progreso opcional [actual, objetivo] */
const ACH = [
  { id: 'hatch',    icon: '🐣', name: 'Primer aliento',     desc: 'Eclosiona un huevo.',                       prog: (m) => [has(m, 'baby') || has(m, 'r_baby') || has(m, 'f_baby') || has(m, 'l_baby') || has(m, 'c_baby') ? 1 : 0, 1] },
  { id: 'child',    icon: '🧒', name: 'Creciendo',          desc: 'Llega a la etapa de niño.',                 prog: (m) => [has(m, 'child_good') || has(m, 'child_naughty') || has(m, 'r_canto') || has(m, 'r_grava') || has(m, 'f_llama') || has(m, 'f_ascua') || has(m, 'l_creciente') || has(m, 'l_menguante') || has(m, 'c_nebulosa') || has(m, 'c_asteroide') ? 1 : 0, 1] },
  { id: 'teen',     icon: '😎', name: 'Edad del pavo',      desc: 'Llega a la etapa de adolescente.',          prog: (m) => [has(m, 'teen_good') || has(m, 'teen_naughty') || L.roca.TEEN.concat(L.fuego.TEEN, L.luna.TEEN, L.cosmos.TEEN).some(f => has(m, f)) ? 1 : 0, 1] },
  { id: 'adult',    icon: '🌟', name: 'Mayor de edad',      desc: 'Consigue una forma adulta.',                prog: (m) => [adultsSeen(m), 1] },
  { id: 'star',     icon: '⭐', name: 'Cuidador perfecto',   desc: 'Consigue la forma Estrella.',               prog: (m) => [has(m, 'estrella') ? 1 : 0, 1] },
  { id: 'coll5',    icon: '📖', name: 'Coleccionista',      desc: 'Descubre 5 formas en el álbum.',            prog: (m) => [Object.keys(m.album).length, 5] },
  { id: 'coll10',   icon: '📚', name: 'Gran coleccionista', desc: 'Descubre 10 formas en el álbum.',           prog: (m) => [Object.keys(m.album).length, 10] },
  { id: 'rock1',    icon: '🪨', name: 'Primera piedra',     desc: 'Consigue una forma adulta de la clase Roca.', prog: (m) => [L.roca.ADULT.filter(f => has(m, f)).length, 1] },
  { id: 'rockAll',  icon: '🏔️', name: 'Montaña de limas',   desc: 'Completa el álbum de la clase Roca.',        prog: (m) => [ROCK.filter(f => has(m, f)).length, ROCK.length] },
  { id: 'fire1',    icon: '🔥', name: 'Primera llama',      desc: 'Consigue una forma adulta de la clase Fuego.', prog: (m) => [L.fuego.ADULT.filter(f => has(m, f)).length, 1] },
  { id: 'fireAll',  icon: '🌋', name: 'Volcán de limas',    desc: 'Completa el álbum de la clase Fuego.',       prog: (m) => [FIRE.filter(f => has(m, f)).length, FIRE.length] },
  { id: 'moon1',    icon: '🌙', name: 'Primera luna',       desc: 'Consigue una forma adulta de la clase Luna.', prog: (m) => [L.luna.ADULT.filter(f => has(m, f)).length, 1] },
  { id: 'moonAll',  icon: '🌌', name: 'Noche estrellada',   desc: 'Completa el álbum de la clase Luna.',        prog: (m) => [MOON.filter(f => has(m, f)).length, MOON.length] },
  { id: 'cosm1',    icon: '✨', name: 'Primer cosmos',      desc: 'Consigue una forma adulta de la clase Cosmos.', prog: (m) => [L.cosmos.ADULT.filter(f => has(m, f)).length, 1] },
  { id: 'cosmAll',  icon: '🔭', name: 'Cielo completo',     desc: 'Completa el álbum de la clase Cosmos.',      prog: (m) => [COSM.filter(f => has(m, f)).length, COSM.length] },
  { id: 'collAll',  icon: '👑', name: 'Maestro de limas',   desc: 'Completa el álbum: todas las formas.',         prog: (m) => [ALBUM.filter(f => has(m, f)).length, ALBUM.length] },
  { id: 'veg',      icon: '🥬', name: 'Vegetariano',        desc: 'Consigue una forma de dieta verde.',        prog: (m) => [['flor', 'brote', 'marchita'].filter(f => has(m, f)).length, 1] },
  { id: 'meat',     icon: '🍖', name: 'Carnívoro',          desc: 'Consigue una forma de dieta de carne.',     prog: (m) => [['guerrera', 'grunona', 'rebelde'].filter(f => has(m, f)).length, 1] },
  { id: 'sweet',    icon: '🍭', name: 'Dientes dulces',     desc: 'Consigue una forma de dieta de dulces.',    prog: (m) => [['piruleta', 'glotona', 'gominola'].filter(f => has(m, f)).length, 1] },
  { id: 'fed50',    icon: '🍽️', name: 'Buen anfitrión',     desc: 'Da de comer 50 veces.',                     prog: (m) => [m.stats.fed || 0, 50] },
  { id: 'gourmet',  icon: '🍣', name: 'Paladar fino',       desc: 'Sirve una comida gourmet.',                 prog: (m) => [m.stats.gourmet || 0, 1] },
  { id: 'clean20',  icon: '🧹', name: 'Casa reluciente',    desc: 'Limpia 20 veces.',                          prog: (m) => [m.stats.cleans || 0, 20] },
  { id: 'heal5',    icon: '💊', name: 'Enfermero',          desc: 'Cura a tu mascota 5 veces.',                prog: (m) => [m.stats.heals || 0, 5] },
  { id: 'play10',   icon: '🎮', name: 'Jugón',              desc: 'Juega 10 partidas.',                        prog: (m) => [m.stats.played || 0, 10] },
  { id: 'flappy10', icon: '🐦', name: 'Piloto de limas',    desc: 'Pasa 10 tubos en Lima Vuela.',              prog: (m) => [m.stats.best.flappy || 0, 10] },
  { id: 'dodgeWin', icon: '☄️', name: 'Intocable',          desc: 'Sobrevive a Esquiva.',                      prog: (m) => [m.stats.wins.dodge || 0, 1] },
  { id: 'penal5', icon: '⚽', name: 'Pichichi',           desc: 'Marca 5 goles en una tanda de Penaltis.',   prog: (m) => [m.stats.best.penalty || 0, 5] },
  { id: 'cosecha10', icon: '🧺', name: 'Hortelano',      desc: 'Cosecha 10 frutas u hortalizas.',           prog: (m) => [m.stats.harvest || 0, 10] },
  { id: 'bichos10', icon: '🦋', name: 'Cazabichos',    desc: 'Atrapa 10 bichos en el jardín.',            prog: (m) => [m.stats.bugs || 0, 10] },
  { id: 'swim3',    icon: '🏊', name: 'Nadador',       desc: 'Date 3 chapuzones en la piscina.',          prog: (m) => [m.stats.swims || 0, 3] },
  { id: 'bugAlbum', icon: '🦋', name: 'Entomólogo',      desc: 'Completa el álbum de insectos.',            prog: (m) => [Object.keys(m.bugs || {}).length, L.BUG_ORDER.length] },
  { id: 'golden',  icon: '🌟', name: 'Suerte legendaria', desc: 'Atrapa la mariposa dorada.',              prog: (m) => [(m.bugs || {}).dorada ? 1 : 0, 1] },
  { id: 'jackpot', icon: '🎰', name: 'Premio gordo',      desc: 'Saca tres sietes en la tragaperras.',     prog: (m) => [m.stats.jackpots || 0, 1] },
  { id: 'fish10',  icon: '🎣', name: 'Pescador',          desc: 'Pesca 10 piezas.',                        prog: (m) => [m.stats.fish || 0, 10] },
  { id: 'brickWin', icon: '🧱', name: 'Demoledor',        desc: 'Limpia el tablero de Bloques.',            prog: (m) => [m.stats.wins.brick || 0, 1] },
  { id: 'rps3',    icon: '✊', name: 'Campeón de manos',  desc: 'Gana 3 partidas de Piedra, papel o tijera.', prog: (m) => [m.stats.wins.rps || 0, 3] },
  { id: 'race3',   icon: '🏃', name: 'Velocista',         desc: 'Gana 3 carreras.',                        prog: (m) => [m.stats.wins.race || 0, 3] },
  { id: 'mem6',     icon: '🧠', name: 'Memoria de elefante', desc: 'Supera 6 rondas de Eco Lima.',             prog: (m) => [m.stats.best.memory || 0, 6] },
  { id: 'gift1',    icon: '🎁', name: 'Detallista',         desc: 'Envía un regalo a un amigo.',               prog: (m) => [m.stats.giftsSent || 0, 1] },
  { id: 'gift5',    icon: '💐', name: 'Amigo generoso',     desc: 'Envía 5 regalos.',                          prog: (m) => [m.stats.giftsSent || 0, 5] },
  { id: 'rich',     icon: '🪙', name: 'Ahorrador',          desc: 'Gana 100 Lima Points jugando.',            prog: (m) => [m.stats.lpEarned || 0, 100] },
  { id: 'tricks3',  icon: '🎓', name: 'Domador',            desc: 'Domina 3 trucos o palabras.',               prog: (m, s) => [mastered(s) + Object.values(s.words || {}).filter(v => v >= 100).length, 3] },
  { id: 'night5',   icon: '🌙', name: 'Búho nocturno',      desc: 'Acuéstalo de noche 5 veces.',               prog: (m) => [m.stats.nightSleeps || 0, 5] },
  { id: 'events3',  icon: '🎃', name: 'Fiestero',           desc: 'Vive 3 eventos de temporada distintos.',    prog: (m) => [Object.keys(m.stats.events).length, 3] },
  { id: 'shower5',  icon: '🚿', name: 'Limpio y reluciente', desc: 'Dale 5 duchas.',                           prog: (m) => [m.stats.showers || 0, 5] },
  { id: 'visit1',   icon: '🤝', name: 'Sociable',           desc: 'Recibe la visita de un amigo.',              prog: (m) => [m.stats.visits || 0, 1] },
  { id: 'friends3', icon: '🎉', name: 'Popular',            desc: 'Ten 3 amigos distintos.',                    prog: (m) => [Object.keys(m.friends).length, 3] },
  { id: 'story',    icon: '📜', name: 'Aventurero',         desc: 'Completa la historia de un evento.',         prog: (m) => [Object.keys(m.souvenirs).length, 1] },
  { id: 'oldage',   icon: '🌈', name: 'Larga vida',         desc: 'Que tu Limagochi muera de viejo.',          prog: (m, s) => [s.cause === 'vejez' && s.stage === 'dead' ? 1 : 0, 1] }
];
const has = (m, f) => !!m.album[f];
const adultsSeen = m => ADULTS.filter(f => has(m, f)).length;

/* ---- datos ---- */
function blankMeta() { return { album: {}, ach: {}, stats: { fed: 0, snacks: 0, gourmet: 0, cleans: 0, heals: 0, scolds: 0, played: 0, wins: {}, best: {}, lpEarned: 0, nightSleeps: 0, events: {}, showers: 0, visits: 0 }, friends: {}, letters: [], souvenirs: {}, story: {}, bugs: {}, bugsDone: false, gifts: {}, giftDay: { d: '', n: 0 }, lastGift: null, history: [], lives: 0, first: { on: false, fin: false, done: {} } }; }
/** Rellena huecos de una meta antigua o incompleta. */
function fixMeta(m) {
  const b = blankMeta();
  m = m && typeof m === 'object' ? m : {};
  const st = Object.assign(b.stats, m.stats || {});
  st.wins = Object.assign({}, m.stats && m.stats.wins); st.best = Object.assign({}, m.stats && m.stats.best); st.events = Object.assign({}, m.stats && m.stats.events);
  const clean = (o, n) => { const r = {}; for (const k of Object.keys(o && typeof o === 'object' ? o : {}).slice(0, n)) r[k] = o[k]; return r; };
  const letters = (Array.isArray(m.letters) ? m.letters : []).filter(x => x && typeof x.text === 'string').slice(-40)
    .map(x => ({ id: String(x.id || '').slice(0, 40), ts: Number(x.ts) || 0, from: String(x.from || '').slice(0, 30), icon: String(x.icon || '✉️').slice(0, 4), text: String(x.text).slice(0, 400), read: !!x.read }));
  return { album: Object.assign({}, m.album), ach: Object.assign({}, m.ach), stats: st, friends: clean(m.friends, 200), letters, souvenirs: clean(m.souvenirs, 20), story: clean(m.story, 20), bugs: clean(m.bugs, 30), bugsDone: !!m.bugsDone,
    gifts: clean(m.gifts, 80), giftDay: { d: String((m.giftDay && m.giftDay.d) || '').slice(0, 12), n: Number(m.giftDay && m.giftDay.n) || 0 },
    history: (Array.isArray(m.history) ? m.history : []).filter(x => x && typeof x === 'object').slice(-30).map(x => ({
      n: Number(x.n) || 0, form: String(x.form || 'baby').slice(0, 30), stage: String(x.stage || 'adult').slice(0, 8), born: Number(x.born) || 0, end: Number(x.end) || 0,
      age: Number(x.age) || 0, cause: String(x.cause || 'vejez').slice(0, 12), lp: Number(x.lp) || 0, mistakes: Number(x.mistakes) || 0, books: Number(x.books) || 0, tricks: Number(x.tricks) || 0,
      tal: Object.fromEntries(['painting', 'writing', 'music', 'cooking', 'gardening', 'fishing', 'sport'].map(k => [k, Number(x.tal && x.tal[k]) || 0])) })),
    lives: Number(m.lives) || 0,
    first: { on: !!(m.first && m.first.on), fin: !!(m.first && m.first.fin), done: Object.fromEntries(['feed', 'clean', 'play', 'buy', 'school'].filter(k => m.first && m.first.done && m.first.done[k]).map(k => [k, 1])) },
    lastGift: m.lastGift && typeof m.lastGift.url === 'string' && m.lastGift.url.length < 700 ? { url: m.lastGift.url, name: String(m.lastGift.name || '🎁').slice(0, 40), ts: Number(m.lastGift.ts) || 0 } : null };
}
const meta = () => A().S().meta;

function record(form) {
  if (!form || !(ALBUM.includes(form) || ROCK.includes(form) || FIRE.includes(form) || MOON.includes(form) || COSM.includes(form))) return false;
  const m = meta();
  if (m.album[form]) return false;
  m.album[form] = Date.now();
  if (!A().isQuiet()) A().setMsg(`📖 Nueva forma en el álbum: ${(L.META[form] || {}).name || form}`, 4500);
  check();
  return true;
}

function stat(key, n = 1) { const st = meta().stats; st[key] = (st[key] || 0) + n; }
function statMap(map, key, v, mode) {
  const o = meta().stats[map];
  o[key] = mode === 'max' ? Math.max(o[key] || 0, v) : (o[key] || 0) + v;
}

/** Registra el resultado de un minijuego. */
function game(kind, win, score, lp) {
  stat('played');
  if (win) statMap('wins', kind, 1);
  statMap('best', kind, score || 0, 'max');
  if (lp > 0) stat('lpEarned', lp);
  check();
}

function check() {
  const s = A().S(), m = s.meta;
  for (const a of ACH) {
    if (m.ach[a.id]) continue;
    const [cur, goal] = a.prog(m, s);
    if (cur >= goal) {
      m.ach[a.id] = Date.now();
      s.lp += 2;
      if (!A().isQuiet()) {
        A().setMsg(`🏆 ¡Logro! ${a.name} · +2 🪙`, 4500);
        A().sound.play('learn');
      }
    }
  }
}

/* ---- pantallas ---- */
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function openAchievements(back) {
  const a = A(), m = meta();
  const done = ACH.filter(x => m.ach[x.id]).length;
  const nodes = [a.p(`🏆 Logros ${done}/${ACH.length}`)];
  for (const x of ACH) {
    const ok = !!m.ach[x.id];
    const [cur, goal] = x.prog(m, a.S());
    const box = el('div', 'ach' + (ok ? ' done' : ''));
    box.append(el('span', 'ach-i', ok ? x.icon : '🔒'));
    const t = el('div', 'ach-t');
    t.append(el('strong', '', x.name), el('small', '', x.desc + (!ok && goal > 1 ? `  (${Math.min(cur, goal)}/${goal})` : '')));
    box.append(t);
    nodes.push(box);
  }
  nodes.push(a.btn('Atrás', back || a.closePanel, 'ghost'));
  a.openPanel(nodes, { full: true });
}

function formCanvas(id, seen) {
  const c = document.createElement('canvas');
  c.width = 24; c.height = 24;
  const g = c.getContext('2d');
  const cos = id.startsWith('cos_') ? id.slice(4) : null;             // disfraz: se enseña sobre la forma «brote»
  const set = L.SPR[cos ? 'brote' : id];
  const rows = set && (set.happy || set.idle);
  if (rows) rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = seen ? L.PAL[ch] : 'rgba(29,42,18,.55)';
    g.fillRect(x, y, 1, 1);
  }));
  if (cos && rows) L.season.pixels(cos, rows).forEach(([x, y, w, h, col]) => { g.fillStyle = seen ? col : 'rgba(29,42,18,.55)'; g.fillRect(x, y, w, h); });
  return c;
}

/** Insectos: ¿están todos? Da el premio una sola vez. */
function bugAlbumCheck() {
  const m = meta();
  if (m.bugsDone || !L.BUG_ORDER.every(k => m.bugs[k])) return false;
  m.bugsDone = true; A().S().lp += 100; stat('lpEarned', 100); check();
  return true;
}

function bugCanvas(id, seen) {
  const c = document.createElement('canvas'), d = L.BUGS[id];
  c.width = 24; c.height = 24;
  const g = c.getContext('2d'), rows = d.fr[0], ox = Math.floor((24 - d.w9 * 2) / 2), oy = Math.floor((24 - d.h9 * 2) / 2);
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = seen ? d.pal[ch] : 'rgba(29,42,18,.55)';
    g.fillRect(ox + x * 2, oy + y * 2, 2, 2);
  }));
  return c;
}

function openBugs(back) {
  const a = A(), m = meta();
  const n = L.BUG_ORDER.filter(k => m.bugs[k]).length;
  const grid = el('div', 'album');
  L.BUG_ORDER.forEach(id => {
    const d = L.BUGS[id], seen = !!m.bugs[id];
    const b = el('button', 'cell' + (seen ? ' seen' : ''));
    b.type = 'button';
    b.append(bugCanvas(id, seen), el('span', '', seen ? `${d.name} ×${m.bugs[id]}` : '???'));
    b.addEventListener('click', () => {
      a.sound.play('click');
      a.setMsg(seen ? `${d.name} · ${d.rar} · premio: ${d.gift}` : `??? · ${d.rar}${d.night ? ' · de noche' : ''}`, 5000);
    });
    grid.append(b);
  });
  a.openPanel([
    a.p(`🦋 Insectos ${n}/${L.BUG_ORDER.length}`),
    grid,
    a.p(m.bugsDone ? '🏆 Álbum completo: premio cobrado' : 'Atrapa todos en el 🌳 jardín: 100 🪙 al completarlo. +3 🪙 por cada nuevo. Hay uno legendario…'),
    a.btn('Atrás', back || a.closePanel, 'ghost')
  ], { full: true });
}

function openAlbum(back) {
  const a = A(), m = meta();
  const n = ALBUM.filter(f => m.album[f]).length, nr = ROCK.filter(f => m.album[f]).length, nf = FIRE.filter(f => m.album[f]).length, nm = MOON.filter(f => m.album[f]).length, nc = COSM.filter(f => m.album[f]).length;
  const info = a.p('Toca una forma para ver cómo conseguirla.');
  const grid = el('div', 'album'), gridR = el('div', 'album'), gridF = el('div', 'album'), gridM = el('div', 'album'), gridC = el('div', 'album');
  [[ALBUM, grid], [ROCK, gridR], [FIRE, gridF], [MOON, gridM], [COSM, gridC]].forEach(([list, gr]) => list.forEach(id => {
    const seen = !!m.album[id];
    const b = el('button', 'cell' + (seen ? ' seen' : ''));
    b.type = 'button';
    b.append(formCanvas(id, seen), el('span', '', seen ? ((L.META[id] || {}).name || id) : '???'));
    b.addEventListener('click', () => { a.sound.play('click'); const how = HINT[id] || L.forms.HINT[id] || ''; info.textContent = seen ? `${L.META[id].name} · descubierto${how ? '. ' + how : ''}` : `??? · ${how}`; });
    gr.append(b);
  }));
  a.openPanel([
    a.p(`📖 Álbum ${n}/${ALBUM.length} · 🌿 Naturaleza`),
    grid,
    a.p(`🪨 Clase Roca ${nr}/${ROCK.length}`),
    gridR,
    a.p(`🔥 Clase Fuego ${nf}/${FIRE.length}`),
    gridF,
    a.p(`🌙 Clase Luna ${nm}/${MOON.length}`),
    gridM,
    a.p(`✨ Clase Cosmos ${nc}/${COSM.length}`),
    gridC,
    info,
    a.btn('Atrás', back || a.closePanel, 'ghost')
  ], { full: true });
}

L.progress = { ALBUM, ACH, blankMeta, fixMeta, record, stat, statMap, game, check, openAchievements, openAlbum, openBugs, bugAlbumCheck };
})();

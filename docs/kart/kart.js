/* LIMA KART · carreras estilo Super Circuit (suelo en modo 7) con Limagochis HD. Página independiente del juego principal. */
(() => {
'use strict';
const VERSION = '0.1.0';
const W = 240, H = 185, HOR = 70, F = 105, HC = 30, FH = H - HOR;
const TS = 1024, SP = 6;                         // tamaño de la textura del suelo y separación entre puntos de la pista
const $ = id => document.getElementById(id);
const cv = $('k'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
const Q = new URLSearchParams(location.search);

/* ------------------------------------------------------------------ utilidades ------------------------------------------------------------------ */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const T = (s, x, y, c = '#fff', sz = 9, al = 'left', o = '#000') => { ctx.font = 'bold ' + sz + 'px monospace'; ctx.textAlign = al; ctx.fillStyle = o; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]]) ctx.fillText(s, x + a, y + b); ctx.fillStyle = c; ctx.fillText(s, x, y); };
const store = { get(k, d) { try { const v = localStorage.getItem('limakart.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('limakart.' + k, JSON.stringify(v)); } catch { /* */ } } };
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const fmt = t => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };

/* ------------------------------------------------------------------ corredores ------------------------------------------------------------------ */
const RACERS = [
  { sheet: 'limita', name: 'LIMITA', body: '#ff4d6d' }, { sheet: 'rebelde', name: 'REBELDE', body: '#4da3ff' }, { sheet: 'glotona', name: 'GLOTONA', body: '#5bd16b' },
  { sheet: 'gominola', name: 'GOMINOLA', body: '#ffd23f' }, { sheet: 'piruleta', name: 'PIRULETA', body: '#b06bff' }, { sheet: 'estrella', name: 'ESTRELLA', body: '#ff9a3d' },
  { sheet: 'guerrera', name: 'GUERRERA', body: '#2dd4bf' }, { sheet: 'grunona', name: 'GRUNONA', body: '#9aa3b0' }
];
const SHEETS = {}; let sheetsLeft = RACERS.length;
RACERS.forEach(r => { const im = new Image(); im.onload = im.onerror = () => { sheetsLeft--; }; im.src = '../hd/' + r.sheet + '.png'; SHEETS[r.sheet] = im; });

/* ------------------------------------------------------------------ pistas ------------------------------------------------------------------ */
const TRACKS = [
  { id: 'verde', name: 'CIRCUITO VERDE', stars: 1, lvl: 'FÁCIL', w: 86, ai: [0.86, 0.96], skill: 0.68, aggr: 0.22, vmax: 98, off: 0.45,
    cp: [[512, 150], [780, 210], [900, 400], [850, 650], [650, 820], [400, 850], [190, 700], [130, 450], [250, 250]],
    zones: [[.2, 'puddle', -.25], [.5, 'mud', .25], [.82, 'mud', -.2]],
    sky: ['#58b4ff', '#d4f2ff'], g: ['#4cb33d', '#43a636'], rd: '#777b84', hz: '#cfeedd', deco: 'tree', deco2: 'bush' },
  { id: 'costa', name: 'COSTA LIMA', stars: 2, lvl: 'MEDIO', w: 74, ai: [0.95, 1.02], skill: 0.9, aggr: 0.45, vmax: 98, off: 0.40,
    cp: [[200, 300], [500, 170], [820, 250], [900, 520], [700, 690], [790, 880], [420, 870], [240, 700], [330, 520], [130, 480]],
    zones: [[.28, 'sand', .3], [.58, 'puddle', -.2], [.8, 'sand', -.3]],
    sky: ['#3a95ff', '#c8ecff'], g: ['#e9d08e', '#dfc47e'], rd: '#7a7d86', hz: '#cfe9f2', deco: 'palm', deco2: 'umbrella' },
  { id: 'noche', name: 'NOCHE LIMA', stars: 3, lvl: 'DIFÍCIL', w: 70, ai: [0.98, 1.05], skill: 0.95, aggr: 0.6, vmax: 98, off: 0.35,
    cp: [[130, 150], [430, 110], [740, 150], [900, 290], [800, 440], [580, 400], [520, 540], [740, 640], [900, 810], [640, 910], [380, 860], [400, 700], [190, 740], [90, 520], [230, 330]],
    zones: [[.22, 'puddle', .2], [.46, 'ice', -.15], [.7, 'puddle', -.25], [.92, 'ice', .2]],
    sky: ['#04061a', '#1d2c66'], g: ['#17243d', '#141f36'], rd: '#2e3144', hz: '#16224a', deco: 'tower', deco2: 'tower' },
  { id: 'volcan', name: 'VOLCÁN LIMA', stars: 4, lvl: 'EXPERTO', w: 66, ai: [1.01, 1.09], skill: 1.0, aggr: 0.75, vmax: 98, off: 0.30,
    cp: [[140, 210], [430, 140], [570, 330], [760, 190], [930, 350], [860, 570], [650, 520], [610, 720], [950, 850], [860, 945], [700, 945], [540, 945], [380, 945], [220, 945], [110, 850], [330, 640], [110, 560]],
    zones: [[.2, 'ice', -.1], [.46, 'mud', .3], [.84, 'ice', .15]],
    sky: ['#2a0b18', '#ff7a2e'], g: ['#3b2b2d', '#33262a'], rd: '#5a4f58', hz: '#d9702f', deco: 'rock', deco2: 'geyser' }
];

/* ------------------------------------------------------------------ construcción de la pista ------------------------------------------------------------------ */
const SURF = { puddle: { v: .86, g: 9, pt: 4, name: '¡CHARCO!', c: '#3d6f9a', sp: ['#9fd0f0', '#cfe9ff'] }, mud: { v: .6, g: 16, pt: 3, name: '¡BARRO!', c: '#5b3a1e', sp: ['#3a2412', '#7a5230'] }, sand: { v: .72, g: 12, pt: 5, name: '¡ARENA!', c: '#e0c274', sp: ['#f3e1a4', '#c9a85a'] }, ice: { v: 1, g: 1.5, pt: 6, name: '¡HIELO!', c: '#bfe9f7', sp: ['#ffffff', '#8fd0ee'] } };
let TR = null;      // pista activa: puntos, textura, decoración y fondo
function buildTrack(def) {
  seed = 11 + def.cp.length;
  const cp = def.cp, n = cp.length, dense = [];
  for (let i = 0; i < n; i++) {
    const p0 = cp[(i + n - 1) % n], p1 = cp[i], p2 = cp[(i + 1) % n], p3 = cp[(i + 2) % n];
    for (let t = 0; t < 1; t += 0.01) {
      const t2 = t * t, t3 = t2 * t;
      dense.push([0, 1].map(a => .5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  // remuestreo a distancia constante
  const P = [dense[0]]; let acc = 0;
  for (let i = 1; i <= dense.length; i++) {
    const a = dense[i - 1], b = dense[i % dense.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); acc += d;
    if (acc >= SP) { P.push(b); acc = 0; }
  }
  if (Math.hypot(P[P.length - 1][0] - P[0][0], P[P.length - 1][1] - P[0][1]) < SP * 0.5) P.pop();
  const N = P.length, ang = P.map((p, i) => { const q = P[(i + 1) % N], o = P[(i + N - 1) % N]; return Math.atan2(q[1] - o[1], q[0] - o[0]); });
  // textura del suelo
  const c = document.createElement('canvas'); c.width = c.height = TS; const tx = c.getContext('2d');
  tx.fillStyle = def.g[0]; tx.fillRect(0, 0, TS, TS);
  for (let y = 0; y < TS; y += 32) for (let x = 0; x < TS; x += 32) if (((x + y) / 32) % 2 === 0) { tx.fillStyle = def.g[1]; tx.fillRect(x, y, 32, 32); }
  const path = () => { tx.beginPath(); P.forEach((p, i) => i ? tx.lineTo(p[0], p[1]) : tx.moveTo(p[0], p[1])); tx.closePath(); };
  const stroke = (w, col, dash) => { tx.lineJoin = 'round'; tx.lineCap = 'butt'; tx.strokeStyle = col; tx.lineWidth = w; tx.setLineDash(dash || []); path(); tx.stroke(); };
  const hw = def.w / 2, rum = 7;
  stroke(def.w + rum * 2, '#fff'); stroke(def.w + rum * 2, '#d93a3a', [14, 14]); stroke(def.w, def.rd);
  stroke(2.5, '#ffffffcc', [9, 12]);
  // línea de salida (damero)
  tx.save(); tx.translate(P[0][0], P[0][1]); tx.rotate(ang[0]);
  const rows = Math.round(def.w / 8); for (let i = 0; i < rows; i++) for (let j = 0; j < 2; j++) { tx.fillStyle = (i + j) % 2 ? '#111' : '#fff'; tx.fillRect(j * 5 - 5, -def.w / 2 + i * (def.w / rows), 5, def.w / rows + .5); }
  tx.restore();
  const cv0 = P.map((_, i) => Math.abs(angDiff(ang[(i + 10) % N], ang[i])));
  const ramps = (def.id === 'volcan' ? [.72] : def.id === 'costa' ? [.55] : [.3]).map(f => { let b = Math.floor(N * f); for (let j = 0; j < 40; j++) if (cv0[(b + j) % N] < .04) { b = (b + j) % N; break; } return { i: b, x: P[b][0], y: P[b][1], a: ang[b] }; });
  let gap = null;
  if (def.id === 'volcan') {      // gran salto: rampa de subida, 66 u de lava y rampa de bajada
    for (let b = Math.floor(N * .3); b < N * .9; b++) { let ok = true; for (let j = -8; j <= 22; j++) if (cv0[(b + j + N) % N] > .03) { ok = false; break; } if (ok) { gap = { i: b, x: P[b][0], y: P[b][1], a: ang[b], f0: 14, f1: 70, half: hw + rum + 8 }; break; } }
    if (gap) {
      ramps.push({ i: gap.i, x: gap.x, y: gap.y, a: gap.a, big: true });
      const L = (j, s) => { const a = ang[j % N]; return [P[j % N][0] - Math.sin(a) * s, P[j % N][1] + Math.cos(a) * s]; };
      const j0 = gap.i + 3, j1 = gap.i + 12, wd = gap.half;
      tx.beginPath(); for (let j = j0; j <= j1; j++) { const q = L(j, -wd); j === j0 ? tx.moveTo(q[0], q[1]) : tx.lineTo(q[0], q[1]); } for (let j = j1; j >= j0; j--) { const q = L(j, wd); tx.lineTo(q[0], q[1]); } tx.closePath();
      tx.fillStyle = '#3a1208'; tx.fill(); tx.save(); tx.clip(); tx.fillStyle = '#ff5a1a'; tx.fillRect(0, 0, TS, TS);
      for (let q = 0; q < 900; q++) { tx.fillStyle = q % 3 ? '#ffb04a' : '#ffe27a'; const j = j0 + rnd() * (j1 - j0), s = (rnd() - .5) * wd * 2, p = L(Math.floor(j), s); tx.fillRect(p[0], p[1], 2, 2); } tx.restore();
      const e = L(j1 + 1, 0), ea = ang[(j1 + 1) % N]; tx.save(); tx.translate(e[0], e[1]); tx.rotate(ea); tx.fillStyle = '#c4455a'; tx.fillRect(-4, -hw * .8, 8, hw * 1.6); tx.fillStyle = '#ffd23f'; for (let z = 0; z < 5; z++) tx.fillRect(-3, -hw * .8 + z * hw * .32, 2, hw * .16); tx.restore();
    }
  }
  const padF = def.id === 'volcan' ? [.12, .5, .9] : def.id === 'costa' ? [.2, .42, .85] : [.1, .52, .78];
  const pads = padF.map(f => { let b = Math.floor(N * f); for (let j = 0; j < 40; j++) if (cv0[(b + j) % N] < .05) { b = (b + j) % N; break; } return { x: P[b][0], y: P[b][1], a: ang[b] }; });
  for (const r of pads) { tx.save(); tx.translate(r.x, r.y); tx.rotate(r.a); tx.fillStyle = '#0d3f4f'; tx.fillRect(-9, -hw * .38, 18, hw * .76); tx.fillStyle = '#34e8ff'; for (let q = 0; q < 3; q++) { tx.beginPath(); tx.moveTo(-7 + q * 5, -hw * .3); tx.lineTo(-2 + q * 5, 0); tx.lineTo(-7 + q * 5, hw * .3); tx.lineTo(-5 + q * 5, hw * .3); tx.lineTo(0 + q * 5, 0); tx.lineTo(-5 + q * 5, -hw * .3); tx.fill(); } tx.restore(); }
  for (const r of ramps) {
    tx.save(); tx.translate(r.x, r.y); tx.rotate(r.a); tx.fillStyle = '#ffd23f'; tx.fillRect(-9, -hw * .5, 18, hw);
    tx.fillStyle = '#e8501f'; for (let q = -1; q <= 1; q++) { tx.beginPath(); tx.moveTo(-8 + q * 0, -hw * .5 + 2); tx.lineTo(0, 0); tx.lineTo(-8, hw * .5 - 2); tx.lineTo(-4, hw * .5 - 2); tx.lineTo(4, 0); tx.lineTo(-4, -hw * .5 + 2); tx.fill(); break; }
    tx.fillRect(7, -hw * .5, 2, hw); tx.restore();
  }
  const zones = [], taken = ramps.map(r => r.i).concat(pads.map(r => N * 0 + P.findIndex(q => q[0] === r.x && q[1] === r.y)), gap ? [gap.i, gap.i + 10] : [], [0]);
  for (const [f, type, lat] of def.zones || []) {
    const len = type === 'ice' ? 22 : 16; let b = Math.floor(N * f);
    let found = false;
    for (let tries = 0; tries < N / 3 && !found; tries++) { let ok = true; for (let j = 0; j <= len; j += 3) if (cv0[(b + j) % N] > .24) ok = false; for (const t of taken) { const d = ((b - t) % N + N) % N, d2 = Math.min(d, N - d); if (d2 < 14 + len / 2 || (d < 14 + len && d > 0) || (d > N - 14 - len / 2)) ok = false; } if (ok) found = true; else b = (b + 4) % N; }
    if (!found) continue;
    const z = { i: b, len, lat: lat * hw, wd: hw * (type === 'ice' ? .62 : .5), type }, S0 = SURF[type]; zones.push(z); taken.push(b);
    const LL = (j, sdd) => { const a = ang[j % N]; return [P[j % N][0] - Math.sin(a) * sdd, P[j % N][1] + Math.cos(a) * sdd]; };
    const prof = j => Math.pow(Math.sin(Math.PI * (j - b) / len), .5);
    tx.beginPath(); for (let j = b; j <= b + len; j++) { const q = LL(j, z.lat - z.wd * prof(j)); j === b ? tx.moveTo(q[0], q[1]) : tx.lineTo(q[0], q[1]); } for (let j = b + len; j >= b; j--) { const q = LL(j, z.lat + z.wd * prof(j)); tx.lineTo(q[0], q[1]); } tx.closePath();
    tx.fillStyle = def.id === 'noche' && type === 'puddle' ? '#22406a' : S0.c; tx.fill(); tx.save(); tx.clip();
    for (let q = 0; q < 220; q++) { tx.fillStyle = S0.sp[q % 2]; const p2 = LL(b + (rnd() * len | 0), z.lat + (rnd() - .5) * z.wd * 2); tx.fillRect(p2[0], p2[1], type === 'puddle' ? 3 : 2, type === 'puddle' ? 1 : 2); } tx.restore();
  }
  const lamps = [];
  if (def.id === 'noche') for (let i = 4, q = 0; i < N; i += 8, q++) { const sd = q % 2 ? 1 : -1, off = hw + rum + 7, lx = P[i][0] - Math.sin(ang[i]) * off * sd, ly = P[i][1] + Math.cos(ang[i]) * off * sd, px = P[i][0] - Math.sin(ang[i]) * hw * .35 * sd, py = P[i][1] + Math.cos(ang[i]) * hw * .35 * sd;
    lamps.push({ t: 'lamp', x: lx, y: ly, ph: q });
    const g = tx.createRadialGradient(px, py, 2, px, py, 44); g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(.5, 'rgba(255,190,100,.22)'); g.addColorStop(1, 'rgba(255,190,100,0)'); tx.fillStyle = g; tx.fillRect(px - 44, py - 44, 88, 88); }
  if (def.id === 'volcan') for (let i = 0; i < 2600; i++) { tx.fillStyle = rnd() < .5 ? '#ff6a1f' : '#ffb04a'; tx.fillRect(rnd() * TS | 0, rnd() * TS | 0, 2, 2); }
  const id = tx.getImageData(0, 0, TS, TS), d = id.data;
  for (let i = 0; i < TS * TS; i++) { const nz = (hash(i % TS, i / TS | 0) - .5) * 14; d[i * 4] = clamp(d[i * 4] + nz, 0, 255); d[i * 4 + 1] = clamp(d[i * 4 + 1] + nz, 0, 255); d[i * 4 + 2] = clamp(d[i * 4 + 2] + nz, 0, 255); }
  const tex = new Uint32Array(id.data.buffer.slice(0));
  // decoración fuera de la pista
  const far = (x, y, m) => { for (let i = 0; i < N; i += 2) if (Math.hypot(P[i][0] - x, P[i][1] - y) < hw + rum + m) return false; return true; };
  const deco = [];
  for (let i = 0; i < N; i += 3) for (const sd of [-1, 1]) {
    if (rnd() < .45) continue;
    const off = hw + rum + 26 + rnd() * 40, x = P[i][0] - Math.sin(ang[i]) * off * sd, y = P[i][1] + Math.cos(ang[i]) * off * sd;
    if (x > 8 && y > 8 && x < TS - 8 && y < TS - 8 && far(x, y, 22)) deco.push({ t: rnd() < .28 ? def.deco2 : def.deco, x, y, ph: rnd() * 6 });
  }
  const stands = [];                                // gradas en la recta de salida
  for (let i = -10; i <= 10; i += 5) for (const sd of [-1, 1]) {
    const k = (i + N) % N; let x = 0, y = 0, okS = false;
    for (let ex = 0; ex <= 90 && !okS; ex += 15) { const off = hw + rum + 34 + ex; x = P[k][0] - Math.sin(ang[k]) * off * sd; y = P[k][1] + Math.cos(ang[k]) * off * sd; okS = x > 40 && y > 40 && x < TS - 40 && y < TS - 40 && far(x, y, 32); }
    if (okS) stands.push({ t: 'stand', x, y, col: ['#e63946', '#4da3ff', '#ffd23f'][(i / 5 + 4) % 3 | 0] });
  }
  // cajas de objetos
  const boxes = []; for (const f of [0.16, 0.42, 0.68, 0.9]) for (const l of [-.5, 0, .5]) { const k = Math.floor(N * f); boxes.push({ x: P[k][0] - Math.sin(ang[k]) * l * hw, y: P[k][1] + Math.cos(ang[k]) * l * hw, on: 1, t: 0 }); }
  // curvatura adelante (para frenar en curvas)
  const curv = P.map((_, i) => Math.abs(angDiff(ang[(i + 10) % N], ang[i])));
  // fondo con paralaje, dibujado una vez
  const signs = []; let lastS = -99;
  if (gap) { const k = (gap.i - 12 + N) % N; for (const sd of [-1, 1]) signs.push({ t: 'sign', dir: 0, x: P[k][0] - Math.sin(ang[k]) * (hw + rum + 10) * sd, y: P[k][1] + Math.cos(ang[k]) * (hw + rum + 10) * sd }); }
  for (const i of [-18, 18]) { const k = (i + N) % N, sd = i < 0 ? 1 : -1; for (let ex = 0; ex <= 90; ex += 15) { const off = hw + rum + 52 + ex, x = P[k][0] - Math.sin(ang[k]) * off * sd, y = P[k][1] + Math.cos(ang[k]) * off * sd; if (x > 40 && y > 40 && x < TS - 40 && y < TS - 40 && far(x, y, 40)) { signs.push({ t: 'screen', x, y }); break; } } }
  for (let i = 0; i < N; i++) if (curv[i] > .3 && i - lastS > 28 && (i < 14 || i > 8)) {
    const dir = Math.sign(angDiff(ang[(i + 10) % N], ang[i])) || 1, k = (i - 16 + N) % N, sd = -dir, off = hw + rum + 12;
    signs.push({ t: 'sign', dir, x: P[k][0] - Math.sin(ang[k]) * off * sd, y: P[k][1] + Math.cos(ang[k]) * off * sd }); lastS = i;
  }
  const layers = backdrop(def);
  return { zones, def, P, N, ang, tex, deco: deco.concat(stands, signs, lamps), boxes, curv, ramps, pads, gap, hw, rum, L: N * SP, layers, fog: hex(def.hz) };
}
function backdrop(def) {
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = HOR; return c; };
  const L = [], g = x => x.getContext('2d');
  const blobs = (x, col, y, rmin, rmax, sd, dx) => { x.fillStyle = col; for (let i = 0; i < 14; i++) { const r = rmin + hash(i, sd) * (rmax - rmin), px = i * W / 13 + dx * hash(i, sd + 9); x.beginPath(); x.arc(px, y - r * .4, r, 0, 7); x.fill(); } x.fillRect(0, y - 2, W, HOR - y + 4); };
  const sky = mk(); const sx = g(sky), sg = sx.createLinearGradient(0, 0, 0, HOR); sg.addColorStop(0, def.sky[0]); sg.addColorStop(1, def.sky[1]); sx.fillStyle = sg; sx.fillRect(0, 0, W, HOR);
  L.push({ c: sky, par: 0 });
  if (def.id === 'verde') {
    const a = mk(), ax = g(a); ax.fillStyle = '#fff9'; for (const [x, y, w] of [[30, 14, 40], [120, 10, 50], [190, 22, 36]]) { ax.beginPath(); ax.ellipse(x, y, w / 2, 6, 0, 0, 7); ax.ellipse(x + w * .2, y - 4, w * .3, 5, 0, 0, 7); ax.fill(); } L.push({ c: a, par: .3 });
    const b = mk(); blobs(g(b), '#6fd0bb', HOR - 6, 13, 24, 1, 10); L.push({ c: b, par: .5 });
    const c2 = mk(); blobs(g(c2), '#3fae98', HOR - 3, 9, 17, 2, 8); L.push({ c: c2, par: .75 });
    const d = mk(); blobs(g(d), '#2b8a5a', HOR, 6, 11, 3, 6); L.push({ c: d, par: 1 });
  } else if (def.id === 'costa') {
    const a = mk(), ax = g(a); ax.fillStyle = '#fff9'; for (const [x, y, w] of [[40, 14, 40], [140, 12, 46]]) { ax.beginPath(); ax.ellipse(x, y, w / 2, 6, 0, 0, 7); ax.fill(); } L.push({ c: a, par: .3 });
    const b = mk(), bx = g(b); bx.fillStyle = '#4aa07a'; bx.beginPath(); bx.moveTo(0, HOR); bx.quadraticCurveTo(50, HOR - 34, 110, HOR - 8); bx.quadraticCurveTo(170, HOR - 26, W, HOR - 4); bx.lineTo(W, HOR); bx.fill(); L.push({ c: b, par: .5 });
    const d = mk(), dx = g(d); dx.fillStyle = '#2a9ad8'; dx.fillRect(0, HOR - 9, W, 9); dx.fillStyle = '#a8e6ff'; dx.fillRect(0, HOR - 9, W, 1); dx.fillStyle = '#fff'; dx.beginPath(); dx.moveTo(150, HOR - 24); dx.lineTo(160, HOR - 10); dx.lineTo(150, HOR - 10); dx.fill(); dx.fillStyle = '#7a4b25'; dx.fillRect(149, HOR - 10, 12, 2); L.push({ c: d, par: .8 });
  } else if (def.id === 'noche') {
    const a = mk(), ax = g(a); for (let i = 0; i < 46; i++) { ax.fillStyle = i % 5 ? '#ffffffaa' : '#fff'; ax.fillRect(hash(i, 3) * W | 0, hash(i, 8) * (HOR - 22) | 0, 1, 1); } ax.fillStyle = '#f5f0c8'; ax.beginPath(); ax.arc(196, 20, 8, 0, 7); ax.fill(); ax.fillStyle = '#04061a'; ax.beginPath(); ax.arc(200, 18, 7, 0, 7); ax.fill(); L.push({ c: a, par: .1 });
    for (const [par, col, hmin, hmax, wmin, wmax, sd] of [[.4, '#0e1636', 14, 36, 8, 14, 1], [.8, '#0a0f26', 18, 46, 10, 18, 2]]) {
      const b = mk(), bx = g(b); let x = 0, i = 0; while (x < W) { const bw = wmin + hash(i, sd) * (wmax - wmin), bh = hmin + hash(i, sd + 4) * (hmax - hmin); bx.fillStyle = col; bx.fillRect(x, HOR - bh, bw, bh);
        for (let wy = HOR - bh + 3; wy < HOR - 3; wy += 4) for (let wx = x + 2; wx < x + bw - 2; wx += 4) if (hash(wx, wy + sd) > .55) { bx.fillStyle = hash(wy, wx) > .7 ? '#ffe08a' : '#ffb84a'; bx.fillRect(wx, wy, 2, 2); }
        x += bw + 1; i++; } L.push({ c: b, par });
    }
  } else {
    const a = mk(), ax = g(a); ax.fillStyle = '#32121d'; ax.beginPath(); ax.moveTo(0, HOR); ax.lineTo(40, HOR - 26); ax.lineTo(70, HOR - 12); ax.lineTo(120, HOR - 46); ax.lineTo(150, HOR - 46); ax.lineTo(190, HOR - 14); ax.lineTo(W, HOR - 24); ax.lineTo(W, HOR); ax.fill();
    ax.fillStyle = '#ff7a1f'; ax.fillRect(112, HOR - 50, 46, 5); ax.fillStyle = '#ff9a3d99'; ax.fillRect(124, HOR - 60, 20, 10);
    for (let i = 0; i < 16; i++) { ax.fillStyle = '#ffb04a'; ax.fillRect((i * 47 + 13) % W, 10 + (i * 19) % 44, 2, 2); } L.push({ c: a, par: .4 });
    const d = mk(), dx = g(d); for (let i = 0; i < 8; i++) { dx.fillStyle = '#8a2a3a'; dx.fillRect(i * 32 + 8, HOR - 34, 10, 34); dx.fillStyle = '#c4455a'; dx.fillRect(i * 32 + 8, HOR - 34, 10, 3); dx.fillStyle = '#7a2fd6'; dx.beginPath(); dx.ellipse(i * 32 + 25, HOR - 22, 6, 9, 0, 0, 7); dx.fill(); } dx.fillStyle = '#c43a12'; dx.fillRect(0, HOR - 6, W, 6); L.push({ c: d, par: .8 });
  }
  return L;
}

/* ------------------------------------------------------------------ suelo en modo 7 ------------------------------------------------------------------ */
const floorImg = ctx.createImageData(W, FH), floor32 = new Uint32Array(floorImg.data.buffer);
const rowZ = [], rowFog = []; for (let sy = 0; sy < FH; sy++) { const z = HC * F / (sy + 1); rowZ.push(z); rowFog.push(clamp((z - 260) / 380, 0, 1)); }
function drawFloor(cx, cy, ch) {
  const fx = Math.cos(ch), fy = Math.sin(ch), rx = -fy, ry = fx, tex = TR.tex, fg = TR.fog, oob = 0xff000000 | (fg[2] << 16) | (fg[1] << 8) | fg[0];
  let i = 0;
  for (let sy = 0; sy < FH; sy++) {
    const z = rowZ[sy], k = z / F, fog = rowFog[sy], dx = rx * k, dy = ry * k;
    let wx = cx + fx * z - rx * (W / 2) * k, wy = cy + fy * z - ry * (W / 2) * k;
    for (let sx = 0; sx < W; sx++, wx += dx, wy += dy) {
      const tx = wx | 0, ty = wy | 0; let c = ((tx >>> 0) < TS && (ty >>> 0) < TS) ? tex[ty * TS + tx] : oob;
      if (fog > 0) { const r = (c & 255) + (fg[0] - (c & 255)) * fog, g = ((c >> 8) & 255) + (fg[1] - ((c >> 8) & 255)) * fog, b = ((c >> 16) & 255) + (fg[2] - ((c >> 16) & 255)) * fog; c = 0xff000000 | (b << 16) | (g << 8) | r; }
      floor32[i++] = c;
    }
  }
  ctx.putImageData(floorImg, 0, HOR);
}

/* ------------------------------------------------------------------ sonido ------------------------------------------------------------------ */
let AC = null, eng = null, engG = null, muted = store.get('mute', false);
function audio() { if (AC) { if (AC.state === 'suspended') AC.resume(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); eng = AC.createOscillator(); engG = AC.createGain(); eng.type = 'sawtooth'; eng.frequency.value = 50; engG.gain.value = 0; eng.connect(engG).connect(AC.destination); eng.start(); loadSamples(); } catch { AC = null; } }
const BUF = {}; function loadSamples() { for (const n of ['turbo', 'drift', 'pick', 'throw', 'hit', 'shield', 'land', 'rocket', 'tick', 'go', 'lap', 'win', 'ok', 'jump', 'spark', 'idle', 'run', 'screech']) fetch('snd/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(d => { BUF[n] = d; }).catch(() => { /* suena el sintetizador */ }); }
let EI = null, ER = null, ES = null;     // motor real: dos bucles (ralentí y en marcha) cuyo volumen y velocidad siguen al coche
function loopNode(n) { const s = AC.createBufferSource(), g = AC.createGain(), d = BUF[n].duration; s.buffer = BUF[n]; s.loop = true; s.loopStart = .06; s.loopEnd = d - .06; g.gain.value = 0; s.connect(g).connect(AC.destination); s.start(); return { s, g }; }
function engineUpdate(k, off) {
  if (!AC || !BUF.idle || !BUF.run) return false;
  if (!EI) { EI = loopNode('idle'); ER = loopNode('run'); if (BUF.screech) ES = loopNode('screech'); }
  const sp = clamp(Math.abs(k.v) / k.vmax, 0, 1.4), on = muted || off ? 0 : 1, t = AC.currentTime;
  EI.g.gain.setTargetAtTime(on * .7 * (1 - clamp(sp * 3.5, 0, 1)), t, .05); ER.g.gain.setTargetAtTime(on * .75 * clamp(sp * 3, 0, 1), t, .05);
  if (ES) { const sk = k.dr ? .8 : (k.skid || 0); ES.g.gain.setTargetAtTime(on * sk * .6, t, .06); ES.s.playbackRate.setTargetAtTime(.9 + .3 * sp, t, .08); }
  EI.s.playbackRate.setTargetAtTime(.9 + .5 * sp, t, .05); ER.s.playbackRate.setTargetAtTime(.6 + 1.0 * sp + (k.boost > 0 ? .15 : 0), t, .05);
  return true;
}
function engineOff() { if (EI) { const t = AC.currentTime; EI.g.gain.setTargetAtTime(0, t, .05); ER.g.gain.setTargetAtTime(0, t, .05); if (ES) ES.g.gain.setTargetAtTime(0, t, .05); } }
function smp(n, v = .9) { const b = BUF[n]; if (!b || !AC || muted) return false; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = v; s.connect(g).connect(AC.destination); s.start(); return true; }
function beep(f, d = .12, type = 'square', vol = .06, slide = 0) { if (!AC || muted) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); }
const SFX = { pick: () => smp('pick') || (beep(660, .08), setTimeout(() => beep(990, .1), 70)), hit: () => smp('hit', 1) || beep(220, .4, 'sawtooth', .1, -150), boost: () => smp('turbo') || beep(300, .35, 'sawtooth', .07, 600), throw: () => smp('throw') || beep(500, .12, 'triangle', .08, -200), shield: () => smp('shield') || beep(700, .3, 'triangle', .06, 500), land: () => smp('land') || beep(300, .35, 'sawtooth', .07, 600), rocket: () => smp('rocket') || beep(300, .35, 'sawtooth', .07, 600), drift: () => smp('drift', .5) || beep(180, .1, 'sawtooth', .05), tick: () => smp('tick', .7) || beep(440, .1), go: () => smp('go') || beep(880, .35), jump: () => smp('jump') || beep(400, .25, 'triangle', .07, 500), spark: () => smp('spark', .6), lap: () => smp('lap') || void (() => { beep(660, .1); setTimeout(() => beep(880, .1), 100); setTimeout(() => beep(1320, .18), 200); })(), ok: () => smp('ok', .6) || beep(740, .08), win: () => smp('win') || void (() => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .2, 'triangle', .08), i * 130)); })() };

/* ------------------------------------------------------------------ entrada: táctil + teclado ------------------------------------------------------------------ */
const inp = { steer: 0, accel: false, brake: false, item: false, turbo: false, menu: false, back: false, rst: false };   // item/turbo/menu/back son flancos
const keys = {}, touch = { steer: 0, accel: false, brake: false, drift: false, sbrake: false };
const BTN = { bTri: [604, 654, 34], bSq: [549, 706, 34], bCir: [658, 706, 34], bX: [604, 758, 34], bMenu: [384, 815, 28], bBack: [480, 815, 28], stick: [252, 872, 78] };
const container = $('c');
function layout() {
  /* se recorta el margen gris de la imagen para que la consola ocupe toda la pantalla */
  const CX = 135, CY = 135, CW = 594, CH = 890, sc = Math.min(innerWidth / CW, innerHeight / CH), v = $('v');
  v.style.width = CW * sc + 'px'; v.style.height = CH * sc + 'px';
  container.style.width = 864 * sc + 'px'; container.style.left = -CX * sc + 'px'; container.style.top = -CY * sc + 'px';
  for (const [id, [x, y, r]] of Object.entries(BTN)) { const e = $(id); e.style.left = x / 8.64 + '%'; e.style.top = y / 11.52 + '%'; e.style.width = 2 * r / 8.64 + '%'; e.style.aspectRatio = '1'; }
  const kn = $('knob'); kn.style.width = 96 / 8.64 + '%'; kn.style.aspectRatio = '1'; setKnob(0, 0);
}
function setKnob(dx, dy) { const kn = $('knob'); kn.style.left = (252 + dx) / 8.64 + '%'; kn.style.top = (872 + dy) / 11.52 + '%'; }
const ptr = {};   // pointerId → control
function toWorld(ev) { const r = container.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 864, (ev.clientY - r.top) / r.height * 1152]; }
function press(id, on) {
  const e = $(id); if (e) e.classList.toggle('on', on);
  if (id === 'bX') touch.accel = on; else if (id === 'bCir') touch.drift = on; else if (id === 'bTri') { if (on) inp.turbo = true; }
  else if (on && id === 'bSq') inp.item = true; else if (on && id === 'bMenu') inp.menu = true; else if (on && id === 'bBack') inp.back = true;
}
function hit(x, y) { let best = null, bd = 1e9; for (const [id, [bx, by, r]] of Object.entries(BTN)) { const d = Math.hypot(x - bx, y - by); if (d < r * (id === 'stick' ? 1 : 1.25) && d < bd) { best = id; bd = d; } } return best; }
function onDown(ev) { audio(); const [x, y] = toWorld(ev), id = hit(x, y); if (!id) return; ev.preventDefault(); try { container.setPointerCapture(ev.pointerId); } catch { /* */ } ptr[ev.pointerId] = id; if (id === 'stick') moveStick(x, y); else press(id, true); }
function moveStick(x, y) { const dx = clamp(x - 252, -44, 44), dy = clamp(y - 872, -44, 44); setKnob(dx, dy); touch.steer = clamp((x - 252) / 46, -1, 1); if (Math.abs(touch.steer) < .12) touch.steer = 0; touch.sbrake = y - 872 > 30; }
function onMove(ev) { const id = ptr[ev.pointerId]; if (id === 'stick') { ev.preventDefault(); const [x, y] = toWorld(ev); moveStick(x, y); } }
function onUp(ev) { const id = ptr[ev.pointerId]; if (!id) return; delete ptr[ev.pointerId]; if (id === 'stick') { touch.steer = 0; touch.sbrake = false; setKnob(0, 0); } else press(id, false); }
container.addEventListener('pointerdown', onDown); container.addEventListener('pointermove', onMove); container.addEventListener('pointerup', onUp); container.addEventListener('pointercancel', onUp);
container.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { audio(); if (e.repeat) return; keys[e.code] = true; if (e.code === 'Space') inp.item = true; if (e.code === 'KeyV' || e.code === 'KeyN' || e.code === 'KeyB') inp.turbo = true; if (e.code === 'Escape' || e.code === 'KeyP') inp.menu = true; if (e.code === 'KeyR') inp.rst = true; if (e.code === 'KeyT') { tele = !tele; store.set('tele', tele); } if (e.code === 'Backspace') inp.back = true; if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('resize', layout);
function readInput() {
  const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  return { steer: Math.abs(touch.steer) > Math.abs(kx) ? touch.steer : kx, accel: touch.accel || !!(keys.ArrowUp || keys.KeyW || keys.KeyX), brake: touch.brake || touch.sbrake || !!(keys.ArrowDown || keys.KeyS || keys.KeyC), drift: touch.drift || !!(keys.ShiftLeft || keys.ShiftRight) };
}

/* ------------------------------------------------------------------ carrera: estado ------------------------------------------------------------------ */
const ITEMS = { banana: '🍌', bolt: '🥥', shell: '🐢', mush: '🍄', shield: '🛡️', bolt2: '⚡', oil: '🛢️' };
let tele = store.get('tele', false);
const DL = [0, .7, 1.4, 2.2], DBOOST = [0, .6, 1.0, 1.5], DCOL = ['#fff', '#4da3ff', '#ff9a1f', '#ff4dd2'];
let S = null;   // sesión: { mode:'select'|'race'|'results', ... }
const sel = { track: store.get('track', 0), laps: store.get('laps', 3), edge: 0, cup: !!store.get('cupMode', false), color: clamp(store.get('color', 0) | 0, 0, 7) };
let CUP = null; const CUPPTS = [10, 8, 6, 5, 4, 3, 2, 1], CUPPRIZE = [150, 90, 50];   // Copa: 4 carreras (una por pista)
function newRace() {
  if (CUP) sel.track = CUP.round;
  const def = TRACKS[sel.track]; TR = buildTrack(def);
  const karts = RACERS.map((r, i) => {
    const slot = [4, 0, 1, 2, 3, 5, 6, 7][i];                  // parrilla de 8: el jugador sale quinto
    const idx = (TR.N - 3 - slot * 3 + TR.N * 4) % TR.N, lat = (slot % 2 ? 1 : -1) * def.w * .22;
    const a = TR.ang[idx], p = TR.P[idx];
    return { i, r, x: p[0] - Math.sin(a) * lat, y: p[1] + Math.cos(a) * lat, h: a, v: 0, spin: 0, boost: 0, item: null, turbo: 0, idx, lap: 0, tot: 0, ai: i !== 0, fin: false, finT: 0, lineOff: (rnd() - .5) * def.w * .5, lineT: 0,
      vmax: def.vmax * (i === 0 ? 1 : def.ai[0] + (def.ai[1] - def.ai[0]) * ((i - 1) / 6)), seed: rnd() * 10, rank: i + 1, tilt: 0, col: i === sel.color ? 0 : i, honk: 0, padT: 0, lava: 0, skid: 0, wrong: 0, dr: 0, drT: 0, drL: 0, shield: 0, air: 0, trick: 0, cps: 14, gas: null };
  });
  const me = karts[0]; me.col = sel.color; me.ai = Q.get('auto') === '1';
  S = { mode: 'race', def, karts, me, items: [], t: -3, count: 3, laps: sel.laps, cam: { x: me.x, y: me.y, h: me.h }, msg: '', msgT: 0, pause: false, finishedAt: 0, order: [], clock: 0, frames: [], ev: [], recT: 0, lastRank: karts.length };
}
const rankOf = () => { const s = S.karts.slice().sort((a, b) => (b.fin - a.fin) || (a.fin && b.fin ? a.finT - b.finT : b.tot - a.tot)); s.forEach((k, i) => k.rank = i + 1); return s; };
function toast(t, d = 1.6) { S.msg = t; S.msgT = d; }

/* ------------------------------------------------------------------ física y objetos ------------------------------------------------------------------ */
function locate(k) {   // índice más cercano en la pista y distancia lateral
  const { P, N, ang } = TR; let bi = k.idx, bd = 1e9;
  for (let j = -8; j <= 16; j++) { const i = (k.idx + j + N * 4) % N, d = (P[i][0] - k.x) ** 2 + (P[i][1] - k.y) ** 2; if (d < bd) { bd = d; bi = i; } }
  const prev = k.idx; k.idx = bi;
  k.cps |= 1 << Math.min(3, Math.floor(bi / TR.N * 4));
  if (prev > TR.N * 0.75 && bi < TR.N * 0.25) { if ((k.cps & 14) === 14) { k.lap++; k.cps = 1; onLap(k); } else if (k === S.me && S.msgT <= 0) toast('¡CHECKPOINT! Vuelve atrás', 1.5); else k.idx = prev; } else if (prev < TR.N * 0.25 && bi > TR.N * 0.75) { if (k.lap > 0) k.lap--; k.cps = 14; }
  k.tot = (k.lap - 1) * TR.N + bi;
  const a = ang[bi]; k.lat = -(k.x - P[bi][0]) * Math.sin(a) + (k.y - P[bi][1]) * Math.cos(a);
}
function ev(w, label, k) { if (S && S.ev && S.t > 0) S.ev.push({ t: S.clock, w, label, ki: S.karts.indexOf(k || S.me) }); }
function onLap(k) {
  if (k.lap > S.laps) { if (!k.fin) { k.fin = true; k.finT = S.clock - 3; if (k === S.me) { SFX.win(); S.finishedAt = S.clock; toast('¡META!', 3); ev(S.me.rank === 1 ? 8 : 3, S.me.rank === 1 ? '¡VICTORIA!' : '¡META!'); } } return; }
  if (k === S.me && k.lap > 1) { SFX.lap(); toast(k.lap === S.laps ? '¡ÚLTIMA VUELTA!' : '¡VUELTA ' + k.lap + '!'); }
}
function pickItem(k) {
  const f = (k.rank - 1) / 7, w = { banana: [25, 5], bolt: [25, 6], shell: [6, 26], mush: [18, 33], shield: [26, 30], bolt2: [0, 20], oil: [16, 7] };   // [primero, último]
  let tot = 0; for (const n in w) tot += w[n][0] + (w[n][1] - w[n][0]) * f;
  let r = rnd() * tot; for (const n in w) { r -= w[n][0] + (w[n][1] - w[n][0]) * f; if (r <= 0) { k.item = n; return; } } k.item = 'mush';
}
function useItem(k) {
  if (!k.item) return; const it = k.item; k.item = null;
  if (it === 'mush') { k.boost = 1.6; k.v = Math.max(k.v, k.vmax * 1.2); if (k === S.me) SFX.boost(); }
  else if (it === 'shield') { k.shield = 5; if (k === S.me) { SFX.shield(); toast('¡ESCUDO!', 1); } }
  else if (it === 'bolt') { S.items.push({ t: 'bolt', x: k.x + Math.cos(k.h) * 14, y: k.y + Math.sin(k.h) * 14, h: k.h, owner: k, age: 0, life: 2.6 }); if (k === S.me) SFX.throw(); }
  else if (it === 'bolt2') { let n = 0; for (const o of S.karts) if (o !== k && !o.fin && o.rank < k.rank) { if (o.shield > 0) continue; o.slow = 4; o.v *= .55; o.boost = 0; n++; if (k === S.me) ev(4, '¡RAYO!'); if (o === S.me) { SFX.hit(); toast('¡RAYO! Vas más lento', 1.6); } } S.flash = .35; if (k === S.me) { SFX.boost(); toast(n ? '¡RAYO!' : '¡RAYO sin víctimas!', 1.2); } }
  else if (it === 'oil') { S.items.push({ t: 'oil', x: k.x - Math.cos(k.h) * 16, y: k.y - Math.sin(k.h) * 16, life: 60 }); if (k === S.me) SFX.throw(); }
  else if (it === 'banana') { S.items.push({ t: 'banana', x: k.x - Math.cos(k.h) * 16, y: k.y - Math.sin(k.h) * 16, life: 60 }); if (k === S.me) SFX.throw(); }
  else { S.items.push({ t: 'shell', x: k.x + Math.cos(k.h) * 14, y: k.y + Math.sin(k.h) * 14, h: k.h, owner: k, age: 0, life: 5 }); if (k === S.me) SFX.throw(); }
}
function hitKart(k, dur = 1.1) { if (k.spin > 0 || k.fin || k.air > 0) return; if (k.shield > 0) { if (k === S.me) beep(900, .08, 'triangle', .06); return; } k.spin = dur; k.v *= .2; k.boost = 0; if (k === S.me) { ev(1.5, '¡AUCH!'); SFX.hit(); toast('¡AUCH!', 1); } }
function slipKart(k) { if (k.slide > 0 || k.fin || k.air > 0) return; if (k.shield > 0) { if (k === S.me) beep(900, .08, 'triangle', .06); return; } k.slide = 1.5; k.slideDir = rnd() < .5 ? -1 : 1; k.dr = 0; k.drL = 0; k.drT = 0; if (k === S.me) { SFX.hit(); toast('¡ACEITE!', 1); } }
function endDrift(k) {
  const L = k.drL || 0, d = k.dr; k.dr = 0; k.drT = 0; k.drL = 0;
  if (L > 0) { k.boost = Math.max(k.boost, DBOOST[L]); k.v = Math.max(k.v, k.vmax * (1.05 + .05 * L)); k.h += d * .04 * L; if (k === S.me) { SFX.boost(); toast(['', '¡MINI TURBO!', '¡TURBO!', '¡SUPER TURBO!'][L], .9); if (L >= 2) ev(1.5 + L, '¡DERRAPE PERFECTO!'); } }
}
function surfaceOf(k) {
  if (k.air > 0 || !TR.zones) return null; const N = TR.N;
  for (const z of TR.zones) { const d = ((k.idx - z.i) % N + N) % N; if (d <= z.len && Math.abs((k.lat || 0) - z.lat) < z.wd * Math.pow(Math.sin(Math.PI * d / z.len), .5)) return SURF[z.type]; }
  return null;
}
function stepKart(k, dt, c) {
  const road = k.air > 0 || Math.abs(k.lat || 0) <= TR.hw + TR.rum;
  const sf = surfaceOf(k); if (sf !== k.surf) { k.surf = sf; if (sf && k === S.me) { toast(sf.name, .9); SFX.ok(); } }
  let vmax = k.vmax * (road ? 1 : TR.def.off) * (k.boost > 0 ? 1.45 : 1) * (sf && !(k.boost > 0 && sf.v >= 1) ? sf.v : 1);
  if (k.spin > 0) { k.spin -= dt; vmax *= .25; c = { steer: 0, accel: false, brake: true }; }
  if (k.slow > 0) { k.slow -= dt; vmax *= .62; }
  if (k.slide > 0) { k.slide -= dt; c = { steer: k.slideDir * (.55 + .35 * Math.sin(S.clock * 9)), accel: c.accel, brake: false, drift: false }; }
  if (k.boost > 0) k.boost -= dt;
  if (S.t < 0) c = { steer: 0, accel: false, brake: false };
  if (k.fin) c = { steer: c.steer * .4, accel: false, brake: true };
  if (k.shield > 0) k.shield -= dt;
  const inAir = k.air > 0;
  if (inAir) { k.air -= dt; if (k.air <= 0) { k.air = 0; if (k.trick) { k.trick = 0; k.boost = 1.1; k.v = Math.max(k.v, k.vmax * 1.15); if (k === S.me) { SFX.land(); toast('¡TRUCO!', 1); ev(4, '¡TRUCO!'); } } } }
  if (c.accel) { if (k.v < 0) k.v += 170 * dt; else k.v += (vmax - k.v) * Math.min(1, dt * 1.5); }
  else if (!c.brake) k.v += k.v > 0 ? -Math.min(k.v, 35 * dt) : Math.min(-k.v, 35 * dt);
  if (c.brake) { if (k.v > 3) k.v -= 170 * dt; else k.v = Math.max(-35, k.v - 70 * dt); }
  if ((k.fin || k.spin > 0) && k.v < 0) k.v = 0;
  if (k.v > vmax) k.v -= (k.v - vmax) * Math.min(1, dt * 3);
  if (!road && !inAir && k.v > 0 && k.v < 28 && c.accel) k.v = 28;      // en la hierba nunca te quedas atascado
  // derrape: mantener △ con dirección bloquea el ángulo base y carga chispas (3 niveles)
  if (!inAir && c.drift && !k.dr && k.v > 45 && Math.abs(c.steer) > .3 && k.spin <= 0) { k.dr = Math.sign(c.steer); k.drT = 0; k.drL = 0; if (k === S.me) SFX.drift(); }
  let steer = c.steer;
  if (k.dr) {
    if (!c.drift || k.v < 35 || k.spin > 0 || inAir) endDrift(k);
    else { steer = k.dr * (.75 + .45 * c.steer * k.dr); steer = clamp(steer, k.dr * .3, k.dr * 1.25); k.drT += dt * (1 + .35 * Math.max(0, c.steer * k.dr)); k.turbo = Math.min(3, k.turbo + dt * (.22 + .1 * k.drL)); const L = k.drT > DL[3] ? 3 : k.drT > DL[2] ? 2 : k.drT > DL[1] ? 1 : 0; if (L > k.drL) { k.drL = L; if (k === S.me) { if (!smp('spark', .6)) beep(500 + L * 260, .08, 'square', .05); } } }
  }
  const tr = steer * 2.2 * clamp(k.v / 55, -.5, 1) * (1 - .22 * Math.abs(k.v) / (k.vmax * 1.2)) * (inAir ? .3 : 1);
  k.h += tr * dt; k.tilt += (steer - k.tilt) * Math.min(1, dt * 10);
  if (!k.ai && road && !k.dr && Math.abs(c.steer) > .1 && k.v > 20) k.h += angDiff(TR.ang[k.idx], k.h) * .55 * dt * Math.abs(c.steer);   // ayuda de giro en curva
  { const gr = sf && k.spin <= 0 ? sf.g * (k.ai ? 1.5 : 1) : 90, a = (k.gr = gr, Math.min(1, dt * gr)), wx = Math.cos(k.h) * k.v, wy = Math.sin(k.h) * k.v; if (k.vx == null) { k.vx = wx; k.vy = wy; } k.vx += (wx - k.vx) * a; k.vy += (wy - k.vy) * a; k.x += k.vx * dt; k.y += k.vy * dt; }
  if (k.x < 6 || k.y < 6 || k.x > TS - 6 || k.y > TS - 6) { k.x = clamp(k.x, 6, TS - 6); k.y = clamp(k.y, 6, TS - 6); k.v *= .9; }
  for (const d of TR.deco) { const r = (d.t === 'stand' ? 24 : d.t === 'rock' ? 8 : d.t === 'sign' ? 3 : d.t === 'screen' ? 14 : d.t === 'bush' ? 2 : 5) + 5, dx = k.x - d.x, dy = k.y - d.y, dd = Math.hypot(dx, dy); if (dd < r && dd > .01) { k.x = d.x + dx / dd * r; k.y = d.y + dy / dd * r; k.v *= .6; } }   // los árboles, rocas y gradas no se atraviesan
  // marcas de neumáticos: derrape o giro cerrado a gran velocidad
  k.skid = (!inAir && road && (k.dr || (Math.abs(steer) > .85 && k.v > 72)) && k.spin <= 0) ? 1 : 0;
  if (k.skid || (sf && k.v > 25)) for (const sd of [-1, 1]) {
    const px = k.x - Math.cos(k.h) * 5 - Math.sin(k.h) * 3.6 * sd, py = k.y - Math.sin(k.h) * 5 + Math.cos(k.h) * 3.6 * sd;
    for (let q = 0; q < 2; q++) { const xx = (px + q) | 0, yy = (py) | 0; if (xx > 0 && yy > 0 && xx < TS && yy < TS) { const c = TR.tex[yy * TS + xx]; TR.tex[yy * TS + xx] = 0xff000000 | ((((c >> 16) & 255) * .42) << 16) | ((((c >> 8) & 255) * .42) << 8) | ((c & 255) * .42); } }
  }
  if (k.air <= 0 && k.v > 40) for (const r of TR.ramps) { const dx = k.x - r.x, dy = k.y - r.y, f = dx * Math.cos(r.a) + dy * Math.sin(r.a), l = -dx * Math.sin(r.a) + dy * Math.cos(r.a); if (Math.abs(f) < 9 && Math.abs(l) < TR.hw * (r.big ? .9 : .55)) { k.air = k.airT = r.big ? 1.0 : .35 + k.v / 160; k.trick = k.ai && rnd() < .4 + .5 * TR.def.skill ? 1 : 0; k.dr && endDrift(k); if (k === S.me) { SFX.jump(); if (r.big) ev(5, '¡GRAN SALTO!'); } break; } }
  if (k.padT > 0) k.padT -= dt; else for (const r of TR.pads) { const dx = k.x - r.x, dy = k.y - r.y, f = dx * Math.cos(r.a) + dy * Math.sin(r.a), l = -dx * Math.sin(r.a) + dy * Math.cos(r.a); if (Math.abs(f) < 9 && Math.abs(l) < TR.hw * .42 && k.air <= 0) { k.boost = Math.max(k.boost, .9); k.v = Math.max(k.v, k.vmax * 1.05); k.padT = 1.2; if (k === S.me) SFX.boost(); break; } }
  const G = TR.gap;
  if (G && k.air <= 0 && !k.fin) { const dx = k.x - G.x, dy = k.y - G.y, f = dx * Math.cos(G.a) + dy * Math.sin(G.a), l = -dx * Math.sin(G.a) + dy * Math.cos(G.a); if (f > G.f0 && f < G.f1 && Math.abs(l) < G.half) fallLava(k); }
  locate(k);
}
function fallLava(k) {
  const j = (TR.gap.i - 6 + TR.N) % TR.N; k.x = TR.P[j][0]; k.y = TR.P[j][1]; k.h = TR.ang[j]; k.idx = j; k.vx = null; k.v = 12; k.boost = 0; k.dr = 0; k.drL = 0; k.spin = 1.3; k.falls = (k.falls || 0) + 1;
  if (k === S.me) { SFX.hit(); toast('¡A LA LAVA!', 1.4); }
}
function aiControl(k, dt) {
  const { P, N, ang, curv } = TR, def = TR.def;
  k.lineT -= dt; if (k.lineT < 0) { k.lineT = 2 + rnd() * 3; k.lineOff = (rnd() - .5) * def.w * .55; }
  const look = (k.idx + 6 + Math.floor(k.v / 22)) % N, a = ang[look], off = k.lineOff;
  const tx = P[look][0] - Math.sin(a) * off, ty = P[look][1] + Math.cos(a) * off;
  const want = Math.atan2(ty - k.y, tx - k.x);
  let steer = clamp(angDiff(want, k.h) * 2.4, -1, 1) + Math.sin(S.clock * 1.3 + k.seed) * .22 * (1 - def.skill);
  const cap = (1 - clamp(curv[k.idx] * .9, 0, .38 * (.6 + .4 * def.skill))) * (k.spin > 0 ? 1 : 1);
  const accel = k.v < k.vmax * cap, brake = k.v > k.vmax * cap * 1.18;
  if (k.item) {
    if (k.item === 'mush') { if (Math.abs(steer) < .5) useItem(k); }
    else if (rnd() < dt * (.25 + def.aggr)) {
      const ahead = S.karts.some(o => o !== k && ((o.x - k.x) * Math.cos(k.h) + (o.y - k.y) * Math.sin(k.h)) > 20 && Math.hypot(o.x - k.x, o.y - k.y) < 170);
      const behind = S.karts.some(o => o !== k && ((o.x - k.x) * Math.cos(k.h) + (o.y - k.y) * Math.sin(k.h)) < -10 && Math.hypot(o.x - k.x, o.y - k.y) < 70);
      const aim = rnd() > .3 * (1 - def.skill) + .08;     // margen de error humano al apuntar
      const lined = S.karts.some(o => { if (o === k) return false; const dx = o.x - k.x, dy = o.y - k.y, f = dx * Math.cos(k.h) + dy * Math.sin(k.h), l = Math.abs(-dx * Math.sin(k.h) + dy * Math.cos(k.h)); return f > 20 && f < 150 && l < 9 + (1 - def.skill) * 8; });
      if (k.item === 'shell' && ahead && aim) useItem(k); else if (k.item === 'bolt' && lined && aim) useItem(k); else if ((k.item === 'banana' || k.item === 'oil') && behind) useItem(k); else if (k.item === 'bolt2' && k.rank > 2) useItem(k); else if (k.item === 'shield' && (behind || rnd() < .1)) useItem(k);
    }
  }
  // esquiva obstáculos del circuito
  for (const it of S.items) if (it.t === 'banana' || it.t === 'oil') { const dx = it.x - k.x, dy = it.y - k.y, f = dx * Math.cos(k.h) + dy * Math.sin(k.h), l = -dx * Math.sin(k.h) + dy * Math.cos(k.h); if (f > 8 && f < 60 && Math.abs(l) < 12 && rnd() < .5 + .5 * def.skill) steer = clamp(steer - Math.sign(l || 1) * .9, -1, 1); }
  if (k.turbo >= 1 && k.boost <= 0 && k.air <= 0 && Math.abs(steer) < .25 && curv[k.idx] < .1 && S.t > 0 && rnd() < dt * .5) { k.turbo -= 1; k.boost = 1.2; }
  // derrapa en curvas medias
  const drift = def.skill > .6 && curv[k.idx] > .16 && curv[k.idx] < .5 && Math.abs(steer) > .45 && k.v > 55 && k.air <= 0;
  return { steer, accel, brake, drift };
}
function stepItems(dt) {
  for (const it of S.items) {
    it.life -= dt;
    if (it.t === 'shell' || it.t === 'bolt') {
      it.age += dt; let tgt = null, bd = 1e9;
      if (it.t === 'shell') for (const k of S.karts) { if (k === it.owner && it.age < .6) continue; const dx = k.x - it.x, dy = k.y - it.y, fw = dx * Math.cos(it.h) + dy * Math.sin(it.h), d = Math.hypot(dx, dy); if (fw > 0 && d < 220 && d < bd) { bd = d; tgt = k; } }
      if (tgt) it.h += clamp(angDiff(Math.atan2(tgt.y - it.y, tgt.x - it.x), it.h), -3 * dt, 3 * dt);
      const sp = it.t === 'bolt' ? 270 : 230; it.x += Math.cos(it.h) * sp * dt; it.y += Math.sin(it.h) * sp * dt;
      for (const k of S.karts) if ((k !== it.owner || it.age > .6) && Math.hypot(k.x - it.x, k.y - it.y) < 10) { hitKart(k); if (it.owner === S.me && k !== S.me) ev(5, '¡IMPACTO!'); it.life = 0; break; }
    } else if (it.t === 'oil') { for (const k of S.karts) if (Math.hypot(k.x - it.x, k.y - it.y) < 13) slipKart(k); } else for (const k of S.karts) if (Math.hypot(k.x - it.x, k.y - it.y) < 9) { hitKart(k); it.life = 0; break; }
  }
  S.items = S.items.filter(i => i.life > 0);
  for (const b of TR.boxes) { if (!b.on) { b.t -= dt; if (b.t <= 0) b.on = 1; continue; } for (const k of S.karts) if (!k.item && !k.fin && Math.hypot(k.x - b.x, k.y - b.y) < 12) { b.on = 0; b.t = 5; pickItem(k); if (k === S.me) SFX.pick(); break; } }
}
function collide() {
  const ks = S.karts;
  for (let a = 0; a < ks.length; a++) for (let b = a + 1; b < ks.length; b++) {
    const A = ks[a], B = ks[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
    if (d < 11 && d > .01) { const p = (11 - d) / 2, nx = dx / d, ny = dy / d; A.x -= nx * p; A.y -= ny * p; B.x += nx * p; B.y += ny * p; const t = (A.v + B.v) / 2; A.v = A.v * .6 + t * .4; B.v = B.v * .6 + t * .4; }
  }
}

/* ------------------------------------------------------------------ bucle de la carrera ------------------------------------------------------------------ */
function mySfx(dt) {      // humo y escape del coche del jugador, en pantalla (su coche va fijo abajo)
  const s = S, k = s.me, q = s.sfx || (s.sfx = []), D = 22 * 3.3;
  if (k.surf && k.v > 25 && k.air <= 0) for (const sd of [-1, 1]) if (rnd() < .7) q.push({ dx: sd * D * .3, dy: -4, vx: sd * (14 + rnd() * 20), vy: -10 - rnd() * 16, t: 0, max: .4 + rnd() * .3, r: 2.4, ty: k.surf.pt });
  if (k.skid && k.air <= 0) for (const sd of [-1, 1]) if (rnd() < .8) q.push({ dx: sd * D * .33, dy: -5, vx: sd * (10 + rnd() * 16), vy: -4 - rnd() * 8, t: 0, max: .5 + rnd() * .3, r: 4, ty: 0 });
  if (k.v > 8 && !k.fin) { k.exT = (k.exT || 0) - dt; if (k.exT <= 0) { k.exT = k.boost > 0 ? .02 : .08; for (const sd of [-1, 1]) {
    if (k.boost > 0) q.push({ dx: sd * D * .13, dy: -D * .36, vx: sd * 6, vy: 30, t: 0, max: .2, r: 4, ty: 2 });
    else if (rnd() < .8) q.push({ dx: sd * D * .13, dy: -D * .36, vx: sd * 4 + (rnd() - .5) * 4, vy: -8 - rnd() * 6, t: 0, max: .5, r: 1.6, ty: 1 }); } } }
  for (const f of q) { f.t += dt; f.dx += f.vx * dt; f.dy += f.vy * dt; }
  s.sfx = q.filter(f => f.t < f.max);
}
const PCOL = { 3: '110,75,40', 4: '190,225,255', 5: '230,205,130', 6: '235,250,255' };
function drawSfx(x, yb) {
  for (const f of S.sfx || []) { const q = f.t / f.max, a = 1 - q, r = f.ty === 2 ? f.r * (1.1 - q * .5) : f.r * (1 + q * 2.6);
    ctx.fillStyle = f.ty === 2 ? (q < .5 ? 'rgba(255,230,120,' + a + ')' : 'rgba(255,120,30,' + a + ')') : f.ty === 1 ? 'rgba(70,70,76,' + a * .75 + ')' : f.ty >= 3 ? 'rgba(' + PCOL[f.ty] + ',' + a * .9 + ')' : 'rgba(235,235,240,' + a * .75 + ')'; ctx.beginPath(); ctx.arc(x + f.dx, yb + f.dy, r, 0, 7); ctx.fill(); }
}
function fxStep(dt) {
  const s = S, fx = s.fx || (s.fx = []);
  for (const k of s.karts) {
    const c = Math.cos(k.h), n = Math.sin(k.h), ground = k.air <= 0;
    if (k === s.me) { mySfx(dt); continue; }
    if (k.surf && ground && k.v > 25) for (const sd of [-1, 1]) if (rnd() < .5) fx.push({ x: k.x - c * 5 - n * 4.2 * sd, y: k.y - n * 5 + c * 4.2 * sd, z: .5, vx: -c * 8 + (rnd() - .5) * 14, vy: -n * 8 + (rnd() - .5) * 14, vz: 9 + rnd() * 7, t: 0, max: .5 + rnd() * .3, r: 1.6, ty: k.surf.pt });
    if (k.skid && ground) for (const sd of [-1, 1]) if (rnd() < .7) fx.push({ x: k.x - c * 5 - n * 4.2 * sd, y: k.y - n * 5 + c * 4.2 * sd, z: .5, vx: -c * 6 + (rnd() - .5) * 8, vy: -n * 6 + (rnd() - .5) * 8, vz: 7 + rnd() * 5, t: 0, max: .55 + rnd() * .35, r: 1.6, ty: 0 });
    if (k.v > 8 && !k.fin) {
      k.exT = (k.exT || 0) - dt;
      if (k.exT <= 0) { k.exT = k.boost > 0 ? .02 : .09 - Math.min(.05, k.v / 2500); for (const sd of [-1, 1]) {
        const bx = k.x - c * 6.6 - n * 2 * sd, by = k.y - n * 6.6 + c * 2 * sd;
        if (k.boost > 0) fx.push({ x: bx, y: by, z: 3.4, vx: -c * 26, vy: -n * 26, vz: 1 + rnd() * 2, t: 0, max: .22, r: 2.2, ty: 2 });
        else if (rnd() < .8) fx.push({ x: bx, y: by, z: 3.2, vx: -c * 7 + (rnd() - .5) * 3, vy: -n * 7 + (rnd() - .5) * 3, vz: 2 + rnd() * 2, t: 0, max: .45, r: .7, ty: 1 });
      } }
    }
  }
  for (const f of fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vz *= .96; }
  s.fx = fx.filter(f => f.t < f.max).slice(-420);
}
function updateRace(dt) {
  const s = S; if (inp.menu) { s.pause = !s.pause; inp.menu = false; } if (inp.rst) { inp.rst = false; newRace(); return; }
  if (s.pause) { engineOff(); if (inp.back) { inp.back = false; s.pause = false; toSelect(); } if (inp.item) { inp.item = false; newRace(); return; } if (inp.turbo) { tele = !tele; store.set('tele', tele); } inp.item = inp.turbo = false; return; }
  s.clock += dt; s.t += dt;
  if (s.t < 0) { const c = Math.ceil(-s.t); if (c !== s.count && c <= 3) { s.count = c; SFX.tick(); } } else if (s.count !== 0) { s.count = 0; SFX.go(); toast('¡YA!', 1); for (const k of s.karts) if (k.ai) k.v = 0; if (!s.me.ai && s.me.gas !== null && s.me.gas >= -.4) { s.me.boost = 1.3; s.me.v = s.me.vmax * 1.1; SFX.rocket(); toast('¡ARRANQUE COHETE!', 1.4); } }
  const c = readInput(), me = s.me;
  if (s.t < 0 && !me.ai) { if (c.accel && me.gas === null) me.gas = s.t; if (!c.accel) me.gas = null; }
  for (const k of s.karts) {
    let ctl;
    if (k === me && !me.ai) { ctl = c; if (inp.item) useItem(me); if (inp.turbo) { if (me.air > 0) me.trick = 1; else if (me.turbo >= 1 && me.boost <= 0 && s.t > 0) { me.turbo -= 1; me.boost = 1.4; me.v = Math.max(me.v, me.vmax * 1.1); SFX.boost(); toast('¡NITRO!', .8); } } }
    else ctl = aiControl(k, dt);
    // ayuda a los rivales: si van muy rezagados o muy por delante, un pequeño ajuste
    if (k.ai && k !== me && s.t > 0) { const gap = (me.tot - k.tot); k.vmax = k.vmax * .999 + (TR.def.vmax * (TR.def.ai[0] + (TR.def.ai[1] - TR.def.ai[0]) * ((k.i - 1) / 6)) * (1 + clamp(gap / 400, -.04, .06))) * .001; }
    stepKart(k, dt, ctl);
  }
  inp.item = inp.turbo = false;
  collide(); stepItems(dt); rankOf(); fxStep(dt);
  // cámara
  const cm = s.cam; cm.h += angDiff(me.h, cm.h) * Math.min(1, dt * 7); cm.x = me.x - Math.cos(cm.h) * 30; cm.y = me.y - Math.sin(cm.h) * 30;
  if (s.msgT > 0) s.msgT -= dt;
  me.wrong = (Math.abs(angDiff(me.h, TR.ang[me.idx])) > 2.1 && Math.abs(me.v) > 12) ? (me.wrong || 0) + dt : 0;
  if (engineUpdate(me, s.pause)) { if (engG) engG.gain.value = 0; }
  else if (engG && AC) engG.gain.value = muted ? 0 : (s.pause ? 0 : .012 + me.v / 120 * .012), eng && (eng.frequency.value = 55 + me.v * 1.1 + (me.boost > 0 ? 60 : 0));
  s.recT -= dt; if (s.t > 0 && s.recT <= 0) { s.recT = .05; s.frames.push({ t: s.clock, k: s.karts.map(k => [k.x, k.y, k.h, k.v, k.air, k.airT || 1, k.trick ? 1 : 0, k.boost > 0 ? 1 : 0, k.dr || 0, k.spin, k.slide || 0, k.shield > 0 ? 1 : 0, k.tilt, k.skid || 0]) });
    if (me.rank < s.lastRank && s.t > 6) ev(2 + 1.5 * (s.lastRank - me.rank), '¡ADELANTAMIENTO!'); s.lastRank = me.rank; }
  // fin de la carrera: el jugador acabó + 3 s, o todos acabaron
  if ((me.fin && s.clock - s.finishedAt > 3) || s.karts.every(k => k.fin)) finishRace();
}
function finishRace() {
  const order = S.karts.slice().sort((a, b) => (b.fin - a.fin) || (a.fin && b.fin ? a.finT - b.finT : b.tot - a.tot)), pos = order.indexOf(S.me) + 1, prize = [20, 10, 5][pos - 1] || 0;
  const coins = store.get('coins', 0) + prize; store.set('coins', coins);
  const best = store.get('best', {}); let rec = false; if (S.me.fin && (!best[S.def.id + S.laps] || S.me.finT < best[S.def.id + S.laps])) { best[S.def.id + S.laps] = S.me.finT; store.set('best', best); rec = true; }
  let cup = null;
  if (CUP) {
    const gain = order.map((k, i) => ({ k, g: CUPPTS[i] })); gain.forEach(o => { CUP.pts[o.k.i] += o.g; });
    const last = CUP.round >= TRACKS.length - 1, table = S.karts.map(k => ({ k, g: gain.find(o => o.k === k).g, tot: CUP.pts[k.i] })).sort((a, b) => b.tot - a.tot || b.g - a.g);
    cup = { gain, table, last, place: table.findIndex(o => o.k === S.me) + 1, bonus: 0 };
    if (last) { cup.bonus = CUPPRIZE[cup.place - 1] || 20; const cp = store.get('coins', 0) + cup.bonus; store.set('coins', cp); S.coinsAfter = cp; const tr = store.get('cups', { g: 0, s: 0, b: 0 }); if (cup.place <= 3) tr['gsb'[cup.place - 1]]++; store.set('cups', tr); }
  }
  S = Object.assign(S, { mode: 'results', order, pos, prize, coins: cup && cup.last ? S.coinsAfter : coins, rec, rt: 0, cup }); startReplay(); if (engG) engG.gain.value = 0; engineOff();
}
function toSelect() { CUP = null; updateSelect.was = true; S = { mode: 'select' }; TR = null; if (engG) engG.gain.value = 0; engineOff(); }

/* ------------------------------------------------------------------ dibujo ------------------------------------------------------------------ */
function proj(wx, wy, cam) { const fx = Math.cos(cam.h), fy = Math.sin(cam.h), dx = wx - cam.x, dy = wy - cam.y, zc = dx * fx + dy * fy, xc = -dx * fy + dy * fx; if (zc < 12 || zc > 700) return null; const s = F / zc; return { x: W / 2 + xc * s, y: HOR + HC * s, s, zc }; }
const KIMG = new Image(); KIMG.src = 'karts.png';
function limaKart(x, yb0, u, k, rot = 0, flame = false, tilt = 0, view = 0) {
  const air = k.air > 0 ? Math.sin(Math.PI * clamp(1 - k.air / (k.airT || 1), 0, 1)) * 14 * u : 0, yb = yb0 - air; if (k.trick && k.air > 0) rot += S.clock * 14;
  const D = 22 * u, hg = 7 * u, w = 11 * u, im = SHEETS[k.r.sheet], fr = Math.floor(S.clock * 11) % 8;
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, yb0 - D * .05, D * .36, D * .1, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(x, yb - hg * .6); if (rot) ctx.rotate(rot); ctx.translate(-x, -(yb - hg * .6));
  const ai = ((Math.round(-view / (Math.PI * 2) * 16) % 16) + 16) % 16, front = Math.abs(view) > 1.75;
  const driver = () => { const cell = 10.5 * u; if (im && im.complete && im.naturalWidth) ctx.drawImage(im, fr * 64, (front ? 0 : 12) * 64, 64, 64, x - cell / 2 + Math.sin(view) * u * 1.2, yb - D * .2 - cell + (front ? D * .02 : 0), cell, cell); };
  if (front) driver();
  if (KIMG.complete && KIMG.naturalWidth) ctx.drawImage(KIMG, ai * 96, (k.col == null ? k.i : k.col) * 96, 96, 96, x - D / 2, yb - D * .78, D, D); else { R(x - w / 2, yb - hg, w, hg * .6, k.r.body); }
  if (!front) driver();
  ctx.restore();
  if (k.shield > 0 && (k.shield > 1.2 || Math.floor(S.clock * 10) % 2)) { ctx.strokeStyle = '#7fe9ffcc'; ctx.lineWidth = Math.max(1, u * .6); ctx.beginPath(); ctx.ellipse(x, yb - hg * .6, w * .8, hg * 1.1, 0, 0, 7); ctx.stroke(); }
  if (k.dr && k.drL > 0) { ctx.fillStyle = DCOL[k.drL]; for (let q = 0; q < 6; q++) { const a = S.clock * 30 + q * 2.1, s = (k.dr > 0 ? 1 : -1); ctx.fillRect(x - s * w * .55 + Math.cos(a) * u * 2.2, yb - u * 1.5 + Math.sin(a * 1.7) * u * 1.6, Math.max(1, u * .7), Math.max(1, u * .7)); } }
}
function drawBox(x, y, u) { const w = 10 * u; R(x - w / 2, y - w * 1.25, w, w, '#fffa'); for (let i = 0; i < 4; i++) R(x - w / 2 + 1, y - w * 1.25 + 1 + i * w / 4, w - 2, w / 4 - .5, ['#ff4d6d', '#ffd23f', '#4da3ff', '#5bd16b'][i]); T('?', x, y - w * .4, '#fff', Math.max(5, 9 * u), 'center'); }
function drawDeco(o, x, y, u) {
  if (o.t === 'tree') { R(x - 2 * u, y - 26 * u, 4 * u, 26 * u, '#6b4423'); ctx.fillStyle = '#2f9a3c'; ctx.beginPath(); ctx.arc(x, y - 32 * u, 13 * u, 0, 7); ctx.fill(); ctx.fillStyle = '#43b84e'; ctx.beginPath(); ctx.arc(x - 3 * u, y - 35 * u, 8 * u, 0, 7); ctx.fill(); }
  else if (o.t === 'palm') { R(x - 2 * u, y - 36 * u, 4 * u, 36 * u, '#7a4b25'); ctx.fillStyle = '#2e9a3c'; for (const a of [-1, -.5, 0, .5, 1]) { ctx.beginPath(); ctx.ellipse(x + a * 12 * u, y - 36 * u + Math.abs(a) * 5 * u, 11 * u, 3.4 * u, a * .5, 0, 7); ctx.fill(); } }
  else if (o.t === 'rock') { R(x - 7 * u, y - 20 * u, 14 * u, 20 * u, '#4a2d33'); R(x - 7 * u, y - 20 * u, 14 * u, 3 * u, '#ff6a1f'); R(x - 4 * u, y - 26 * u, 8 * u, 6 * u, '#3a2229'); }
  else if (o.t === 'lamp') { R(x - .8 * u, y - 24 * u, 1.6 * u, 24 * u, '#2a2d3a'); R(x - 3 * u, y - 25 * u, 6 * u, 1.6 * u, '#2a2d3a'); ctx.fillStyle = 'rgba(255,214,120,.22)'; ctx.beginPath(); ctx.arc(x, y - 23 * u, 7 * u, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,230,160,.45)'; ctx.beginPath(); ctx.arc(x, y - 23 * u, 3.6 * u, 0, 7); ctx.fill(); R(x - 1.8 * u, y - 24 * u, 3.6 * u, 1.8 * u, '#fff3b0'); }
  else if (o.t === 'tower') { const w = (14 + (o.ph * 3 | 0) % 3 * 3) * u, h = (34 + (o.ph * 7 | 0) % 4 * 8) * u; R(x - w / 2, y - h, w, h, '#161b3a'); R(x - w / 2, y - h, w, 1.4 * u, '#2d3566'); for (let wy = 4; wy < h / u - 3; wy += 5) for (let wx = -w / u / 2 + 2; wx < w / u / 2 - 3; wx += 4) { if (((wy * 7 + wx * 13 + o.ph * 5) | 0) % 5 < 2) continue; R(x + wx * u, y - h + wy * u, 2 * u, 2.4 * u, ((wy + wx) | 0) % 3 ? '#ffd27a' : '#8fe3ff'); } }
  else if (o.t === 'sign') { R(x - u, y - 16 * u, 2 * u, 16 * u, '#555'); R(x - 8 * u, y - 30 * u, 16 * u, 15 * u, '#ffd23f'); R(x - 7 * u, y - 29 * u, 14 * u, 13 * u, '#111'); if (o.dir === 0) { R(x - 7 * u, y - 29 * u, 14 * u, 13 * u, '#d92b2b'); T('¡SALTO!', x, y - 19 * u, '#fff', Math.max(4, 5 * u), 'center', 'transparent'); } else T(o.dir > 0 ? '▶' : '◀', x, y - 18 * u, '#ffd23f', Math.max(6, 12 * u), 'center', 'transparent'); }
  else if (o.t === 'bush') { ctx.fillStyle = '#2f9a3c'; ctx.beginPath(); ctx.arc(x - 4 * u, y - 5 * u, 6 * u, 0, 7); ctx.arc(x + 4 * u, y - 5 * u, 6 * u, 0, 7); ctx.arc(x, y - 9 * u, 6 * u, 0, 7); ctx.fill(); ctx.fillStyle = '#ff6a8a'; for (const [a, b] of [[-4, -6], [3, -10], [5, -4]]) R(x + a * u, y + b * u, 2 * u, 2 * u, '#ff6a8a'); }
  else if (o.t === 'umbrella') { R(x - u, y - 24 * u, 2 * u, 24 * u, '#7a4b25'); for (let q = 0; q < 6; q++) { ctx.fillStyle = q % 2 ? '#fff' : '#ff4d6d'; ctx.beginPath(); ctx.moveTo(x, y - 30 * u); ctx.arc(x, y - 22 * u, 13 * u, Math.PI + q * Math.PI / 6, Math.PI + (q + 1) * Math.PI / 6); ctx.fill(); } }
  else if (o.t === 'geyser') { const hh = (12 + 8 * Math.sin(S.clock * 5 + (o.ph || 0))) * u; R(x - 6 * u, y - 7 * u, 12 * u, 7 * u, '#3a2229'); ctx.fillStyle = '#ff6a1f'; ctx.beginPath(); ctx.moveTo(x - 3 * u, y - 7 * u); ctx.lineTo(x, y - 7 * u - hh); ctx.lineTo(x + 3 * u, y - 7 * u); ctx.fill(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x - 1.4 * u, y - 7 * u); ctx.lineTo(x, y - 7 * u - hh * .6); ctx.lineTo(x + 1.4 * u, y - 7 * u); ctx.fill(); }
  else if (o.t === 'screen') { const w = 64 * u, h = 34 * u, X = x - w / 2; R(X + w * .12, y - h - 12 * u, 3 * u, 12 * u + h, '#555'); R(X + w * .85, y - h - 12 * u, 3 * u, 12 * u + h, '#555'); R(X - 2 * u, y - h - 14 * u - 2 * u, w + 4 * u, h + 4 * u, '#222'); R(X, y - h - 14 * u, w, h, '#0b1a44'); const fs = Math.max(4, 4.4 * u);
    T('LIMA KART  V' + clamp(S.me.lap, 1, S.laps) + '/' + S.laps, x, y - h - 14 * u + 6 * u, '#ffd23f', fs, 'center', 'transparent');
    S.karts.slice().sort((a, b) => a.rank - b.rank).slice(0, 4).forEach((k, i) => { const yy = y - h - 14 * u + 12 * u + i * 5.6 * u; R(X + 3 * u, yy - 3.6 * u, 4 * u, 4 * u, k.r.body); T((i + 1) + ' ' + k.r.name, X + 9 * u, yy, k === S.me ? '#ffd23f' : '#fff', fs, 'left', 'transparent'); R(X + w - 6 * u - clamp(k.tot / (TR.N * S.laps), 0, 1) * 18 * u, yy - 2 * u, clamp(k.tot / (TR.N * S.laps), 0, 1) * 18 * u, 1.6 * u, k.r.body); }); }
  else if (o.t === 'stand') { const w = 56 * u, h = 34 * u, X = x - w / 2; R(X, y - h, w, h, '#7a7f8a'); R(X, y - h, w, h * .09, o.col); R(X, y - h * .9, w, h * .9, '#9097a3');
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) {
      const ph = r * 3.1 + c * 7.3 + (o.x | 0) * .01, up = Math.sin(S.clock * 7 + ph) > .15, sx = X + w * .09 + c * w * .1, sy = y - h * .74 + r * h * .15 - (up ? Math.abs(Math.sin(S.clock * 7 + ph)) * h * .05 : 0), s = Math.max(1, w * .05), col = RACERS[(r * 3 + c * 5) % RACERS.length].body;
      R(sx - s * .5, sy, s, s * 1.1, col); R(sx - s * .35, sy - s * .75, s * .7, s * .75, '#ffe6c8'); R(sx - s * .2, sy - s * .5, Math.max(.6, s * .15), Math.max(.6, s * .15), '#222'); R(sx + s * .1, sy - s * .5, Math.max(.6, s * .15), Math.max(.6, s * .15), '#222');
      if (up) { R(sx - s * .95, sy - s * .9, Math.max(.7, s * .22), s * .9, col); R(sx + s * .75, sy - s * .9, Math.max(.7, s * .22), s * .9, col); }
    }
    R(X, y - h * .08, w, h * .08, '#444'); R(X - w * .02, y - h * 1.04, w * 1.04, h * .07, o.col); }
}
function drawBackdrop(ch) {
  ctx.drawImage(TR.layers[0].c, 0, 0);
  const base = -((ch % (2 * Math.PI)) / (2 * Math.PI)) * W * 3;
  const idd = TR.def.id;
  if (idd === 'volcan') { ctx.fillStyle = 'rgba(255,110,30,' + (.08 + .05 * Math.sin(S.clock * 3)) + ')'; ctx.fillRect(0, HOR - 46, W, 46); }
  for (let i = 1; i < TR.layers.length; i++) { const l = TR.layers[i], o = (((base * l.par + (l.par === .3 ? S.clock * 3 : 0)) % W) + W) % W; ctx.drawImage(l.c, o - W, 0); ctx.drawImage(l.c, o, 0); }
}
function skyFx() {
  const id = TR.def.id, t = S.clock;
  if (id === 'volcan') for (let i = 0; i < 14; i++) { const x = (i * 47 + t * (4 + i % 3)) % W, y = HOR - ((t * (10 + i % 4 * 3) + i * 13) % 56); R(x, y, 1.5, 1.5, i % 2 ? '#ffb04a' : '#ff6a1f'); }
  else if (id === 'costa') for (let i = 0; i < 4; i++) { const x = ((i * 70 + t * 9) % (W + 20)) - 10, y = 16 + i * 6 + Math.sin(t * 2 + i) * 2, f = Math.sin(t * 8 + i) * 2; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 4, y + f); ctx.lineTo(x, y); ctx.lineTo(x + 4, y + f); ctx.stroke(); }
}
function drawRace() {
  const s = S, cm = s.cam, me = s.me;
  drawBackdrop(cm.h); skyFx(); drawFloor(cm.x, cm.y, cm.h);
  const list = [];
  for (const d of TR.deco) { const p = proj(d.x, d.y, cm); if (p) list.push({ p, f: () => drawDeco(d, p.x, p.y, p.s * 1.0) }); }
  for (const b of TR.boxes) if (b.on) { const p = proj(b.x, b.y, cm); if (p) list.push({ p, f: () => drawBox(p.x, p.y, p.s * 1.3) }); }
  for (const it of s.items) { const p = proj(it.x, it.y, cm); if (!p) continue; list.push({ p, f: () => { const u = p.s; if (it.t === 'oil') { ctx.fillStyle = '#15121c'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 1.5 * u, 11 * u, 3.6 * u, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5b4a8a'; ctx.beginPath(); ctx.ellipse(p.x - 3 * u, p.y - 2 * u, 4 * u, 1.2 * u, 0, 0, 7); ctx.fill(); } else if (it.t === 'banana') { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(p.x, p.y - 4 * u, 6 * u, 3.5 * u, .3, 0, 7); ctx.fill(); R(p.x - u, p.y - 9 * u, 2 * u, 4 * u, '#a87a1b'); } else { ctx.fillStyle = it.t === 'bolt' ? '#a8662b' : '#2fc24a'; ctx.beginPath(); ctx.arc(p.x, p.y - 5 * u, 5 * u, 0, 7); ctx.fill(); R(p.x - 4 * u, p.y - 6 * u, 8 * u, 2 * u, it.t === 'bolt' ? '#f3d9a0' : '#fff'); } } }); }
  for (const f of s.fx || []) { const p = proj(f.x, f.y, cm); if (p) list.push({ p, f: () => { const q = f.t / f.max, r = f.r * p.s * (f.ty === 2 ? 1.2 - q * .8 : 1 + q * 3), a = 1 - q; ctx.fillStyle = f.ty === 2 ? (q < .5 ? 'rgba(255,230,120,' + a + ')' : 'rgba(255,120,30,' + a + ')') : f.ty === 1 ? 'rgba(70,70,76,' + a * .7 + ')' : f.ty >= 3 ? 'rgba(' + PCOL[f.ty] + ',' + a * .9 + ')' : 'rgba(235,235,240,' + a * .75 + ')'; ctx.beginPath(); ctx.arc(p.x, p.y - f.z * p.s, Math.max(.6, r), 0, 7); ctx.fill(); } }); }
  for (const k of s.karts) { if (k === me) continue; const p = proj(k.x, k.y, cm); if (p) list.push({ p, f: () => { limaKart(p.x, p.y, p.s, k, (k.spin > 0 ? k.spin * 14 : 0) + (k.slide > 0 ? Math.sin(S.clock * 14) * .5 : 0), k.boost > 0, k.tilt, angDiff(k.h, Math.atan2(k.y - cm.y, k.x - cm.x))); if (p.zc < 230 && p.s > .45) { const yy = p.y - 22 * p.s * (k.air > 0 ? 1.3 : 1) - 6; T(String(k.rank), p.x, yy, '#7ff3ff', Math.max(7, Math.min(13, 8 + p.s * 2)), 'center', '#08323a'); } } }); }
  list.sort((a, b) => b.p.zc - a.p.zc).forEach(o => o.f());
  const off = clamp(angDiff(me.h, cm.h) * 70, -26, 26);
  limaKart(W / 2 + off, H - 6, 3.3, me, (me.spin > 0 ? me.spin * 14 : 0) + (me.slide > 0 ? Math.sin(S.clock * 14) * .5 : 0), me.boost > 0, me.tilt, angDiff(me.h, cm.h) * 1.3 + (me.dr || 0) * .42 + me.tilt * .12);
  drawSfx(W / 2 + off, H - 6);
  if (me.boost > 0) { ctx.strokeStyle = '#fff8'; ctx.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, r0 = 70 + (i % 3) * 8; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a) * r0, 100 + Math.sin(a) * r0 * .55); ctx.lineTo(W / 2 + Math.cos(a) * (r0 + 28), 100 + Math.sin(a) * (r0 + 28) * .55); ctx.stroke(); } }
  hud();
}
function hud() {
  if (S.flash > 0) { ctx.fillStyle = 'rgba(255,255,220,' + Math.min(.8, S.flash * 2.2) + ')'; ctx.fillRect(0, 0, W, H); S.flash -= 1 / 60; }
  const s = S, me = s.me, ord = rankOf();
  R(0, 0, W, 14, '#0006');
  T('VUELTA ' + clamp(me.lap, 1, s.laps) + '/' + s.laps, 40, 11, '#ffb84a', 8, 'left', '#7a1f10'); T(fmt(Math.max(0, s.t > 0 ? s.clock - 3 : 0)), W - 4, 11, '#ffd23f', 8, 'right', '#7a1f10');
  { const N = TR.N, i0 = me.idx, look = 28; let best = 0, bd = 0; for (let j = 6; j <= look; j += 2) { const d = angDiff(TR.ang[(i0 + j + 8) % N], TR.ang[(i0 + j) % N]); if (Math.abs(d) > Math.abs(best)) { best = d; bd = j; } }
    const tot = angDiff(TR.ang[(i0 + look) % N], TR.ang[i0 % N]);
    if (Math.abs(tot) > .55 && me.air <= 0) { const dir = Math.sign(tot), pul = 1 + .08 * Math.sin(s.clock * 10), x0 = W / 2, y0 = 52, z = 11 * pul; R(x0 - z, y0 - z, z * 2, z * 2, '#ffc21a'); R(x0 - z + 1.5, y0 - z + 1.5, z * 2 - 3, z * 2 - 3, '#e8501f');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x0 - dir * z * .55, y0 + z * .55); ctx.lineTo(x0 - dir * z * .55, y0 - z * .15); ctx.quadraticCurveTo(x0 - dir * z * .55, y0 - z * .6, x0 + dir * z * .1, y0 - z * .6); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x0 + dir * z * .6, y0 - z * .6); ctx.lineTo(x0 + dir * z * .05, y0 - z * .95); ctx.lineTo(x0 + dir * z * .05, y0 - z * .25); ctx.closePath(); ctx.fill(); } }
  const bx = 104; R(bx, 3, 30, 24, '#fff'); R(bx + 2, 5, 26, 20, '#111'); if (me.item) T(ITEMS[me.item], bx + 15, 21, '#fff', 14, 'center', 'transparent');
  // retratos (los 4 primeros; el jugador resaltado)
  ord.slice(0, 4).forEach((k, i) => { const y = 18 + i * 22; R(2, y, 22, 22, k === me ? '#f28c28' : '#f4f4f4'); R(4, y + 2, 18, 18, '#2a2230'); const im = SHEETS[k.r.sheet]; if (im && im.naturalWidth) ctx.drawImage(im, 0, 0, 64, 64, 2, y - 1, 24, 24); });
  T(me.rank + 'º', 4, H - 7, '#ffd23f', 28, 'left', '#6a4a00');
  // turbo
  for (let i = 0; i < 3; i++) { const f = clamp(me.turbo - i, 0, 1); R(W - 52 + i * 16, H - 12, 14, 6, '#0009'); R(W - 51 + i * 16, H - 11, 12 * f, 4, f >= 1 ? '#ff9a1f' : '#4da3ff'); }
  if (me.dr && me.drL > 0) R(W - 52, H - 7, 14 * me.drL / 1.5, 2, DCOL[me.drL]); T('△ NITRO  ○ DERRAPE', W - 4, H - 15, '#fff', 6, 'right');
  if (tele) { R(W - 78, 64, 76, 38, '#000a'); T(Math.round(Math.abs(me.v) * 1.6) + ' km/h', W - 5, 74, '#7CFC8A', 7, 'right'); T('DERR ' + (me.dr ? me.drL + ' ' + me.drT.toFixed(1) + 's' : '-'), W - 5, 83, '#ffd23f', 7, 'right'); T('V ' + clamp(me.lap, 1, s.laps) + '/' + s.laps + ' CP ' + (me.cps & 15).toString(2), W - 5, 92, '#fff', 7, 'right'); T(Math.round(fps) + ' fps', W - 5, 101, '#cfe', 7, 'right'); }
  if (me.wrong > 1) T('¡SENTIDO CONTRARIO!', W / 2, 70, '#ff4d4d', 10, 'center', '#000');
  // minimapa
  R(W - 50, 17, 46, 44, '#0007'); const mp = () => { ctx.beginPath(); TR.P.forEach((p, i) => { const x = W - 47 + p[0] / TS * 40, y = 20 + p[1] / TS * 38; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); };
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#111'; ctx.lineWidth = 4; mp(); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; mp(); ctx.stroke();
  for (const k of s.karts) R(W - 47 + k.x / TS * 40 - (k === me ? 2 : 1.5), 20 + k.y / TS * 38 - (k === me ? 2 : 1.5), k === me ? 4 : 3, k === me ? 4 : 3, k.r.body);
  if (s.t < 0) { const c = Math.ceil(-s.t); R(W / 2 - 24, 36, 48, 16, '#000a'); for (let i = 0; i < 3; i++) { ctx.fillStyle = (3 - c) >= i ? (c === 1 ? '#3ddc5a' : '#ff3b3b') : '#333'; ctx.beginPath(); ctx.arc(W / 2 - 14 + i * 14, 44, 5, 0, 7); ctx.fill(); } T(String(c), W / 2, 90, '#ffd23f', 32, 'center', '#7a1f10'); }
  else if (s.msgT > 0) T(s.msg, W / 2, 56, '#ffd23f', 14, 'center', '#7a1f10');
  if (s.pause) { R(40, 60, W - 80, 62, '#000c'); T('PAUSA', W / 2, 80, '#ffd23f', 14, 'center'); T('☰ seguir  □ reiniciar', W / 2, 96, '#fff', 7, 'center'); T('△ datos: ' + (tele ? 'SÍ' : 'NO') + '  ← salir', W / 2, 110, '#fff', 7, 'center'); }
}

/* ------------------------------------------------------------------ selección y resultados ------------------------------------------------------------------ */
let selT = 0;
function drawSelect() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1a5c'); g.addColorStop(1, '#5a2a7a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) R((i * 53) % W, (i * 29) % 70, 1, 1, '#fff');
  T('LIMA KART', W / 2, 24, '#ffd23f', 18, 'center'); T('ELIGE PISTA', W / 2, 37, '#fff', 8, 'center'); T('● ' + store.get('coins', 0), W - 4, 11, '#ffd23f', 8, 'right'); { const cu = store.get('cups', { g: 0, s: 0, b: 0 }); if (cu.g + cu.s + cu.b) T('🥇' + cu.g + ' 🥈' + cu.s + ' 🥉' + cu.b, 4, 11, '#fff', 7, 'left'); }
  const best = store.get('best', {});
  TRACKS.forEach((t, i) => {
    const x = 6 + i * 58, y = 44, w = 54, h = 92, on = sel.cup || i === sel.track;
    R(x - (on ? 2 : 0), y - (on ? 2 : 0), w + (on ? 4 : 0), h + (on ? 4 : 0), on ? '#ffd23f' : '#0008'); R(x, y, w, h, '#101030');
    const gg = ctx.createLinearGradient(0, y + 3, 0, y + 40); gg.addColorStop(0, t.sky[0]); gg.addColorStop(1, '#ddd'); ctx.fillStyle = gg; ctx.fillRect(x + 3, y + 3, w - 6, 36); R(x + 3, y + 26, w - 6, 13, t.g[0]);
    ctx.strokeStyle = '#777'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 8, y + 39); ctx.lineTo(x + 22, y + 28); ctx.lineTo(x + 32, y + 28); ctx.lineTo(x + 46, y + 39); ctx.stroke();
    const [a, b] = t.name.split(' '); T(a, x + w / 2, y + 52, '#fff', 7, 'center'); T(b, x + w / 2, y + 61, '#fff', 7, 'center'); T('★'.repeat(t.stars) + '☆'.repeat(4 - t.stars), x + w / 2, y + 73, '#ffd23f', 9, 'center'); T(t.lvl, x + w / 2, y + 82, ['#7CFC8A', '#ffd23f', '#ff9a5f', '#ff5a5f'][i], 7, 'center');
    const bt = best[t.id + sel.laps]; if (bt) T(fmt(bt), x + w / 2, y + 90, '#cfe', 6, 'center');
  });
  R(6, 138, 228, 12, '#0009'); T('○ KART', 48, 147, '#fff', 7, 'left'); RACERS.forEach((r, i) => { const x = 84 + i * 17; R(x - (i === sel.color ? 2 : 0), 140 - (i === sel.color ? 1 : 0), 14 + (i === sel.color ? 4 : 0), 8 + (i === sel.color ? 2 : 0), i === sel.color ? '#fff' : '#0000'); R(x, 141, 14, 8, r.body); });
  if (KIMG.complete && KIMG.naturalWidth) ctx.drawImage(KIMG, ((Math.floor(selT * 4) % 16)) * 96, sel.color * 96, 96, 96, -4, 114, 52, 52);
  R(26, 152, 62, 14, '#0009'); T('◀', 18, 162, '#fff', 10, 'center'); T('VUELTAS: ' + sel.laps, 57, 162, '#fff', 8, 'center'); T('▶', 96, 162, '#fff', 10, 'center');
  R(112, 152, 122, 14, sel.cup ? '#7a5a10' : '#0009'); T('▼ ' + (sel.cup ? 'COPA: 4 PISTAS' : 'CARRERA SUELTA'), 173, 162, '#fff', 7, 'center');
  T('✕ CORRER □ VUELTAS △ PISTA ○ KART ▼ COPA', W / 2, 180, '#cfe', 6, 'center');
}
function updateSelect(dt) {
  selT += dt; const c = readInput(), e = c.steer > .6 ? 1 : c.steer < -.6 ? -1 : 0;
  if (e && e !== sel.edge) { sel.track = (sel.track + e + TRACKS.length) % TRACKS.length; SFX.ok(); store.set('track', sel.track); } sel.edge = e;
  if (c.drift && !updateSelect.wd) { sel.color = (sel.color + 1) % 8; store.set('color', sel.color); SFX.ok(); } updateSelect.wd = c.drift;
  if (inp.item) { sel.laps = sel.laps % 3 + 1; store.set('laps', sel.laps); SFX.ok(); }     // □ cambia las vueltas
  if (inp.turbo) { sel.track = (sel.track + 1) % TRACKS.length; store.set('track', sel.track); SFX.ok(); } // △ siguiente pista
  if (c.brake && !updateSelect.wb) { sel.cup = !sel.cup; store.set('cupMode', sel.cup); SFX.ok(); } updateSelect.wb = c.brake;
  if (c.accel && !updateSelect.was) { audio(); SFX.go(); CUP = sel.cup ? { round: 0, pts: Array(RACERS.length).fill(0) } : null; newRace(); }
  updateSelect.was = c.accel;
  if (inp.back) { location.href = '../'; }
  inp.item = inp.turbo = inp.menu = inp.back = false;
}
/* ------------------------------------------------------------------ repetición ------------------------------------------------------------------ */
function startReplay() {
  const F_ = S.frames; if (!F_ || F_.length < 20) return;
  const evs = S.ev.filter(e => e.w >= 2), best = evs.length ? evs.reduce((a, b) => (b.w >= a.w ? b : a)) : null, end = F_[F_.length - 1].t, ct = best ? best.t : end - 3;
  const t0 = Math.max(F_[0].t, ct - 3.4), t1 = Math.min(end, ct + 2.2);
  if (t1 - t0 < 2) return;
  S.rp = { t0, t1, t: t0, ct, label: best ? best.label : '¡MEJOR MOMENTO!', fi: Math.max(0, S.karts.indexOf(S.me)), real: 0, rel: false, side: null, sd: rnd() < .5 ? -1 : 1 };
  S.mode = 'replay'; S.after = 'results';
}
function rpState(t) {
  const F_ = S.frames; let lo = 0, hi = F_.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (F_[m].t <= t) lo = m; else hi = m; }
  const a = F_[lo], b = F_[hi], u = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
  S.karts.forEach((k, i) => { const p = a.k[i], q = b.k[i]; k.x = p[0] + (q[0] - p[0]) * u; k.y = p[1] + (q[1] - p[1]) * u; k.h = p[2] + angDiff(q[2], p[2]) * u; k.v = p[3]; k.air = p[4]; k.airT = p[5]; k.trick = p[6]; k.boost = p[7] ? 1 : 0; k.dr = p[8]; k.spin = p[9]; k.slide = p[10]; k.shield = p[11] ? 9 : 0; k.tilt = p[12]; k.skid = p[13]; });
}
function updateReplay(dt) {
  const r = S.rp, c = readInput(); S.clock += dt; r.real += dt;
  if (!c.accel && !inp.item && !inp.menu && !inp.back) r.rel = true;
  const near = Math.abs(r.t - r.ct) < .9 ? .45 : 1; r.t += dt * near;
  if (r.t >= r.t1 || (r.rel && (c.accel || inp.item || inp.menu || inp.back)) || r.real > 12) { S.mode = 'results'; S.rt = 0; S.rp = null; updateResults.was = true; engineOff(); }
  inp.item = inp.turbo = inp.menu = inp.back = false;
}
function drawReplay() {
  const r = S.rp; rpState(r.t); const f = S.karts[r.fi], u = (r.t - r.t0) / (r.t1 - r.t0); let cm;
  if (u < .38) { const d = 62 - u * 60, h = f.h; cm = { x: f.x - Math.cos(h) * d, y: f.y - Math.sin(h) * d, h }; }
  else if (u < .78) { if (!r.side) { const nx = -Math.sin(f.h) * r.sd, ny = Math.cos(f.h) * r.sd; r.side = { x: f.x + nx * 54 + Math.cos(f.h) * 18, y: f.y + ny * 54 + Math.sin(f.h) * 18 }; } cm = { x: r.side.x, y: r.side.y, h: Math.atan2(f.y - r.side.y, f.x - r.side.x) }; }
  else { const nx = -Math.sin(f.h) * r.sd, ny = Math.cos(f.h) * r.sd, px = f.x - Math.cos(f.h) * 26 + nx * 16, py = f.y - Math.sin(f.h) * 26 + ny * 16; cm = { x: px, y: py, h: Math.atan2(f.y - py, f.x - px) }; }
  drawBackdrop(cm.h); skyFx(); drawFloor(cm.x, cm.y, cm.h);
  const list = [];
  for (const d of TR.deco) { const p = proj(d.x, d.y, cm); if (p) list.push({ p, f: () => drawDeco(d, p.x, p.y, p.s) }); }
  for (const b of TR.boxes) if (b.on) { const p = proj(b.x, b.y, cm); if (p) list.push({ p, f: () => drawBox(p.x, p.y, p.s * 1.3) }); }
  for (const k of S.karts) { const p = proj(k.x, k.y, cm); if (p) list.push({ p, f: () => limaKart(p.x, p.y, p.s, k, (k.spin > 0 ? k.spin * 14 : 0) + (k.slide > 0 ? Math.sin(S.clock * 14) * .5 : 0), k.boost > 0, k.tilt, angDiff(k.h, Math.atan2(k.y - cm.y, k.x - cm.x))) }); }
  list.sort((a, b) => b.p.zc - a.p.zc).forEach(o => o.f());
  ctx.fillStyle = 'rgba(40,24,0,.14)'; ctx.fillRect(0, 0, W, H);
  R(0, 0, W, 14, '#000'); R(0, H - 14, W, 14, '#000');
  if (Math.floor(S.clock * 2) % 2) { ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.arc(10, 7, 3, 0, 7); ctx.fill(); } T('REPETICIÓN', 18, 11, '#fff', 8, 'left', 'transparent');
  T(r.label, W / 2, H - 4, '#ffd23f', 9, 'center', 'transparent'); R(0, H - 15, W * u, 1.5, '#ffd23f'); T('✕ SALTAR', W - 4, 11, '#cfe', 6, 'right', 'transparent');
}
function drawCup() {
  const s = S, c = s.cup, med = ['🥇', '🥈', '🥉'];
  ctx.fillStyle = '#12123a'; ctx.fillRect(0, 0, W, H);
  T(c.last ? (c.place === 1 ? '¡CAMPEÓN DE LA COPA!' : 'FIN DE LA COPA') : 'COPA LIMA · ' + (CUP.round + 1) + '/' + TRACKS.length, W / 2, 18, '#ffd23f', c.last ? 11 : 12, 'center');
  T('CARRERA ' + s.def.name + ' → ' + s.pos + 'º', W / 2, 29, '#cfe', 7, 'center');
  c.table.forEach((o, i) => { const y = 33 + i * 14, k = o.k; R(14, y, W - 28, 13, k === s.me ? '#f28c28' : '#0009'); T((i + 1) + 'º', 19, y + 10, '#ffd23f', 8); const im = SHEETS[k.r.sheet]; if (im && im.naturalWidth) ctx.drawImage(im, 0, 0, 64, 64, 36, y - 6, 22, 22); T(k.r.name + (k === s.me ? ' (TÚ)' : ''), 62, y + 10, '#fff', 8); T('+' + o.g, 168, y + 10, '#9fe', 7, 'right'); T(o.tot + ' pts', W - 18, y + 10, '#fff', 8, 'right'); });
  if (c.last) { T(c.place <= 3 ? '+' + c.bonus + ' MONEDAS · COPA ' + ['ORO', 'PLATA', 'BRONCE'][c.place - 1] : '+' + c.bonus + ' MONEDAS', W / 2, 160, '#ffd23f', 10, 'center'); T('TOTAL ● ' + s.coins, W / 2, 171, '#fff', 8, 'center'); T('✕ VOLVER', W / 2, 182, '#cfe', 7, 'center'); }
  else { T('+' + s.prize + ' ● · SIGUIENTE: ' + TRACKS[CUP.round + 1].name, W / 2, 162, '#fff', 7, 'center'); T('✕ SEGUIR   ← ABANDONAR', W / 2, 176, '#cfe', 7, 'center'); }
}
function drawResults() {
  if (S.cup) return drawCup();
  const s = S; ctx.fillStyle = '#12123a'; ctx.fillRect(0, 0, W, H);
  T(s.pos === 1 ? '¡VICTORIA!' : 'RESULTADOS', W / 2, 22, '#ffd23f', 16, 'center');
  s.order.forEach((k, i) => { const y = 28 + i * 15; R(18, y, W - 36, 14, k === s.me ? '#f28c28' : '#0009'); T((i + 1) + 'º', 24, y + 11, '#ffd23f', 9); const im = SHEETS[k.r.sheet]; if (im && im.naturalWidth) ctx.drawImage(im, 0, 0, 64, 64, 46, y - 5, 24, 24); T(k.r.name + (k === s.me ? ' (TÚ)' : ''), 76, y + 11, '#fff', 8); T(k.fin ? fmt(k.finT) : '—', W - 22, y + 11, '#cfe', 8, 'right'); });
  T(s.prize ? '+' + s.prize + ' MONEDAS' : 'SIN PREMIO', W / 2, 158, s.prize ? '#ffd23f' : '#aaa', 11, 'center'); T('TOTAL ● ' + s.coins + (s.rec ? '   ¡RÉCORD!' : ''), W / 2, 170, '#fff', 8, 'center');
  if (Math.floor(selT * 2) % 2 || true) T('✕ OTRA CARRERA', W / 2, 181, '#cfe', 7, 'center');
}
function updateResults(dt) { const s = S; s.rt += dt; const c = readInput(); if (s.rt > .8 && c.accel && !updateResults.was) { SFX.ok(); if (s.cup && !s.cup.last) { CUP.round++; newRace(); } else toSelect(); } updateResults.was = c.accel; if (inp.back) { toSelect(); } inp.item = inp.turbo = inp.menu = inp.back = false; }

/* ------------------------------------------------------------------ bucle principal ------------------------------------------------------------------ */
let last = performance.now(), fps = 60; const SPD = Math.max(1, +Q.get('speed') || 1);
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); fps += (1 / Math.max(dt, .001) - fps) * .05; last = now;
  try {
    if (S.mode === 'select') { updateSelect(dt); drawSelect(); }
    else if (S.mode === 'race') { for (let i = 0; i < SPD && S.mode === 'race'; i++) updateRace(dt); if (S.mode === 'race') drawRace(); else if (S.mode === 'results') drawResults(); }
    else if (S.mode === 'replay') { updateReplay(dt); if (S.mode === 'replay') drawReplay(); else drawResults(); }
    else { updateResults(dt); drawResults(); }
  } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && S && S.mode === 'race') S.pause = true; });
layout(); toSelect();
if (Q.get('go') !== null) { CUP = Q.get('cup') ? { round: +Q.get('go') || 0, pts: Array(RACERS.length).fill(0) } : null; sel.track = +Q.get('go') || 0; sel.laps = +Q.get('laps') || sel.laps; newRace(); if (Q.get('skip')) { S.t = 0; S.count = 0; } }
window.KART = { get S() { return S; }, get TR() { return TR; }, sel, newRace, TRACKS, useItem, slipKart };
requestAnimationFrame(frame);
})();

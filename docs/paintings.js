/* ==========================================================================
   LIMAGOCHI · Cuadros (10 modelos, del garabato a la obra maestra)
   · Cada cuadro se genera con su semilla (siempre el mismo) en un lienzo de 48×36 píxeles.
   · El modelo depende de la calidad: 1 garabato · 2 manchas · 3 casita · 4 colinas · 5 atardecer · 6 jardín de flores
     · 7 el gran árbol · 8 lago y montañas · 9 noche estrellada · 10 obra maestra (retrato dorado).
   · LIMA.paintings.canvas(seed, q) devuelve el lienzo; model(q) el número de modelo (0-9); title(q, r) un título.
   ========================================================================== */
(() => {
'use strict';
const W = 48, H = 36;
const CUT = [0, 12, 24, 36, 48, 58, 68, 78, 88, 95];                    // calidad mínima de cada modelo
const model = q => { let m = 0; for (let i = 0; i < CUT.length; i++) if (q >= CUT[i]) m = i; return m; };
const NAMES = ['Garabato', 'Manchas', 'Casita', 'Colinas', 'Atardecer', 'Jardín de flores', 'El gran árbol', 'Lago y montañas', 'Noche estrellada', 'Obra maestra'];
const TITLES = [
  ['Garabato', 'Rayajos', 'Mi primer dibujo'], ['Mancha', 'Charcos de color', 'Salpicones'], ['Mi casita', 'Casa con sol', 'Hogar dulce hogar'],
  ['Colinas', 'Paisaje', 'Prado verde'], ['Atardecer', 'Sol de la tarde', 'Mar naranja'], ['Mi jardín', 'Primavera', 'Flores del prado'],
  ['El gran árbol', 'Árbol de manzanas', 'Sombra fresca'], ['Lago azul', 'Montañas de nieve', 'Espejo del lago'], ['Noche de estrellas', 'Cielo en remolino', 'Sueño nocturno'],
  ['Obra maestra', 'Sueño dorado', 'Cielo eterno']];
const rngOf = seed => { let s = (Math.floor(Math.abs(seed)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hx = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

function paint(seed, q) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const r = rngOf(seed * 7 + 3), ri = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = a => a[Math.floor(r() * a.length)];
  const px = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); } };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const disc = (cx, cy, rad, c) => { for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.6) px(cx + x, cy + y, c); };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
  const grad = (y0, y1, c1, c2) => { for (let y = y0; y < y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0 - 1); for (let x = 0; x < W; x++) px(x, y, t * 16 > BAY[(y % 4) * 4 + x % 4] + 0.5 ? c2 : c1); } };
  const poly = (pts, c) => { const ys = pts.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys); for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) rect(Math.round(xs[k]), y, Math.round(xs[k + 1]) - Math.round(xs[k]) + 1, 1, c); } };
  const cloud = (x, y, c, s = 1) => { rect(x, y + 1, 9 * s, 2, c); rect(x + 2, y, 5 * s, 3, c); };
  const m = model(q);

  if (m === 0) {                                                    // garabato: crayón sobre papel
    rect(0, 0, W, H, '#fff8e6'); const cols = ['#e0392f', '#3b82d6', '#ffd84d', '#2f7d32'];
    for (let k = 0; k < 4; k++) { let x = ri(4, 40), y = ri(4, 30); const c = cols[(k + ri(0, 3)) % 4]; for (let i = 0; i < 9; i++) { const nx = clampI(x + ri(-12, 12), 1, W - 2), ny = clampI(y + ri(-9, 9), 1, H - 2); line(x, y, nx, ny, c); x = nx; y = ny; } }
  } else if (m === 1) {                                             // manchas de pintura
    rect(0, 0, W, H, '#fff8e6'); const cols = ['#e0392f', '#3b82d6', '#ffd84d', '#2f7d32', '#b99cff', '#ff8fb1', '#ff8a2a'];
    for (let k = 0; k < 7; k++) { const x = ri(5, 42), y = ri(4, 24), rad = ri(3, 7), c = pick(cols); disc(x, y, rad, c); disc(x - 1, y - 1, Math.max(1, rad - 3), mix(c, '#ffffff', .4)); if (r() < .6) rect(x + ri(-2, 2), y + rad, 1, ri(2, 7), c); }
  } else if (m === 2) {                                             // casita con sol (dibujo de niño)
    rect(0, 0, W, H, '#bfe6ff'); rect(0, 26, W, 10, '#7bc06a'); rect(0, 26, W, 1, '#4f9a44');
    disc(ri(6, 12), 7, 4, '#ffd84d'); for (let a = 0; a < 8; a++) line(9 + Math.round(Math.cos(a * .78) * 6) - 3, 7 + Math.round(Math.sin(a * .78) * 6), 9 + Math.round(Math.cos(a * .78) * 8) - 3, 7 + Math.round(Math.sin(a * .78) * 8), '#ffd84d');
    const hxp = ri(18, 26); rect(hxp, 16, 16, 12, '#f4d58a'); rect(hxp, 16, 16, 1, '#2a2433'); rect(hxp, 27, 16, 1, '#2a2433'); rect(hxp, 16, 1, 12, '#2a2433'); rect(hxp + 15, 16, 1, 12, '#2a2433');
    poly([[hxp - 2, 16], [hxp + 8, 8], [hxp + 18, 16]], '#e0392f'); rect(hxp + 6, 20, 5, 8, '#8a5a2c'); rect(hxp + 2, 19, 3, 3, '#6ec6ff'); rect(hxp + 12, 19, 3, 3, '#6ec6ff');
    rect(4, 20, 2, 8, '#8a5a2c'); disc(5, 18, 4, '#3f9a3c');
  } else if (m === 3) {                                             // colinas
    const pal = pick([['#9fd8ff', '#d5efff', '#7bc06a', '#4f9a44', '#2f7d32'], ['#8fc7ff', '#e8f6ff', '#9ad060', '#5aa84a', '#34803a'], ['#b8e0ff', '#ffffff', '#6fbe6a', '#3f9a5a', '#25663a']]);
    grad(0, 22, pal[0], pal[1]); disc(ri(8, 38), 8, 4, '#ffe45c'); cloud(ri(2, 12), 5, '#fff'); cloud(ri(26, 36), 11, '#fff', .8);
    for (let x = 0; x < W; x++) { px(x, 20 - Math.round(Math.sin(x / 7 + 1) * 3), pal[3]); rect(x, 21 - Math.round(Math.sin(x / 7 + 1) * 3), 1, 20, pal[3]); }
    for (let x = 0; x < W; x++) rect(x, 26 - Math.round(Math.sin(x / 5 + 3) * 3), 1, 20, pal[2]);
    for (let x = 0; x < W; x++) rect(x, 31 - Math.round(Math.sin(x / 9) * 2), 1, 20, pal[4]);
    for (let i = 0; i < 12; i++) px(ri(0, W - 1), ri(24, 34), mix(pal[2], '#ffffff', .35));
  } else if (m === 4) {                                             // atardecer sobre el mar
    grad(0, 14, '#4a3a8a', '#e0628a'); grad(14, 22, '#e0628a', '#ffb347');
    for (let i = 0; i < 8; i++) px(ri(0, W - 1), ri(0, 7), '#ffe9c8');
    const sx = ri(16, 32); disc(sx, 22, 7, '#ffd84d'); disc(sx, 22, 5, '#fff08a'); rect(0, 22, W, H - 22, '#2b4f8f'); grad(22, H, '#e0628a', '#1d2f6a');
    for (let y = 23; y < H; y += 2) { const wd = Math.max(3, 15 - (y - 23)); rect(sx - (wd >> 1) + ((y * 5) % 3), y, wd, 1, y % 4 ? '#ffd84d' : '#ffb347'); }
    cloud(ri(2, 10), 8, '#f7a5b8'); cloud(ri(28, 36), 12, '#f7a5b8', .8);
    poly([[4, 35], [6, 33], [14, 33], [16, 35]], '#2a1a3a'); line(10, 33, 10, 27, '#2a1a3a'); poly([[10, 27], [10, 33], [15, 33]], '#2a1a3a');
  } else if (m === 5) {                                             // jardín de flores
    grad(0, 14, '#9fd8ff', '#e8f6ff'); cloud(ri(3, 30), 3, '#fff'); disc(ri(34, 42), 5, 3, '#ffe45c');
    rect(0, 14, W, 22, '#6cc24a'); for (let y = 14; y < H; y += 4) rect(0, y, W, 2, '#62b844');
    for (let x = 0; x < W; x += 5) { rect(x, 11, 3, 8, '#fff8e6'); rect(x, 11, 3, 1, '#ffffff'); rect(x + 3, 12, 1, 7, '#d6c9a6'); }
    const cols = ['#ff8fb1', '#ffd84d', '#ffffff', '#b99cff', '#ff7a5c', '#6ec6ff'];
    for (let k = 0; k < 34; k++) { const x = ri(1, 45), y = ri(20, 34), c = pick(cols); px(x, y + 1, '#2f7d32'); px(x, y + 2, '#2f7d32'); px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); px(x, y, '#ffd84d'); }
    const bx = ri(8, 36), by = ri(17, 22); px(bx, by, '#ff8a2a'); px(bx + 1, by - 1, '#ff8a2a'); px(bx + 2, by, '#ff8a2a'); px(bx + 1, by, '#2a2433'); px(bx + 1, by + 1, '#ffd84d');
  } else if (m === 6) {                                             // el gran árbol
    const dusk = r() < .3; grad(0, 24, dusk ? '#f6b27a' : '#8fd0ff', dusk ? '#ffe0b0' : '#dff3ff'); disc(ri(4, 10), 6, 3, '#ffe45c'); cloud(ri(26, 36), 4, '#fff');
    rect(0, 24, W, 12, '#6cc24a'); for (let y = 24; y < H; y += 4) rect(0, y, W, 2, '#62b844');
    const tx = ri(20, 28); rect(tx - 2, 17, 5, 15, '#8a5a2c'); rect(tx - 2, 17, 1, 15, '#a8713a'); rect(tx + 2, 17, 1, 15, '#6b4a1f'); poly([[tx - 2, 31], [tx - 6, 33], [tx - 2, 33]], '#6b4a1f'); poly([[tx + 2, 31], [tx + 6, 33], [tx + 2, 33]], '#6b4a1f');
    disc(tx, 11, 10, '#2f7d32'); disc(tx - 6, 14, 6, '#2f7d32'); disc(tx + 6, 14, 6, '#2f7d32'); disc(tx - 2, 8, 7, '#3f9a3c'); disc(tx + 4, 10, 5, '#3f9a3c'); disc(tx - 4, 5, 4, '#58b84a');
    for (let k = 0; k < 22; k++) { const a = r() * 6.28, d = r() * 9; px(Math.round(tx + Math.cos(a) * d), Math.round(11 + Math.sin(a) * d * .8), '#7ad266'); }
    [[-6, 12], [4, 14], [7, 9], [-1, 16]].forEach(([dx, dy]) => { px(tx + dx, dy, '#e0392f'); px(tx + dx + 1, dy, '#e0392f'); px(tx + dx, dy + 1, '#b02620'); });
    const bx = ri(4, 10), by = 10; px(bx, by, '#2a2433'); px(bx + 1, by - 1, '#2a2433'); px(bx + 2, by, '#2a2433'); px(bx + 3, by - 1, '#2a2433'); px(bx + 4, by, '#2a2433');
    for (let i = 0; i < 14; i++) px(ri(0, W - 1), ri(27, 34), '#8fdc66');
  } else if (m === 7) {                                             // lago y montañas con reflejo
    grad(0, 14, '#7fb6ff', '#e8f6ff'); cloud(ri(2, 14), 3, '#fff'); cloud(ri(28, 36), 6, '#fff', .8);
    const ph = ri(8, 12); poly([[0, 20], [10, ph], [16, 17], [26, ph - 2], [38, 15], [48, 19], [48, 20]], '#6b7fa8'); poly([[0, 20], [8, 15], [16, 19], [26, 12], [36, 18], [48, 20]], '#4a5f8a');
    poly([[10, ph], [7, ph + 4], [10, ph + 3], [12, ph + 5], [13, ph + 3]], '#ffffff'); poly([[26, ph - 2], [22, ph + 3], [25, ph + 2], [27, ph + 4], [29, ph + 2]], '#ffffff');
    rect(0, 19, W, 3, '#2f7d32'); for (let x = 0; x < W; x += 3) { poly([[x, 19], [x + 1, 15 - (x % 5 == 0)], [x + 2, 19]], '#1f5a2a'); }
    for (let y = 22; y < H; y++) { const sy = 21 - (y - 22) * 0.55; for (let x = 0; x < W; x++) { const sh = Math.round(Math.sin(y * .9 + x * .12) * 1.2); const c = g.getImageData(Math.max(0, Math.min(W - 1, x + sh)), Math.max(0, Math.round(sy)), 1, 1).data; px(x, y, mix('#' + [c[0], c[1], c[2]].map(v => v.toString(16).padStart(2, '0')).join(''), '#2b7fc4', .45)); } }
    for (let y = 24; y < H; y += 3) rect(ri(0, 40), y, ri(3, 7), 1, '#cfeeff');
    rect(0, 33, W, 3, '#4f9a44'); for (let x = 0; x < W; x += 4) px(x + 1, 32, '#2f7d32');
  } else if (m === 8) {                                             // noche estrellada (remolinos)
    for (let y = 0; y < 28; y++) for (let x = 0; x < W; x++) { const v = Math.sin(x * .35 + Math.sin(y * .5) * 2) + Math.sin(y * .45 - x * .08) ; px(x, y, v > 1.1 ? '#6aa0e8' : v > .3 ? '#2f58b8' : v > -.5 ? '#1c3a8a' : '#10205a'); }
    const star = (x, y, c) => { px(x, y, '#fffbd0'); px(x - 1, y, c); px(x + 1, y, c); px(x, y - 1, c); px(x, y + 1, c); px(x - 2, y, mix(c, '#1c3a8a', .5)); px(x + 2, y, mix(c, '#1c3a8a', .5)); px(x, y - 2, mix(c, '#1c3a8a', .5)); px(x, y + 2, mix(c, '#1c3a8a', .5)); };
    [[8, 6], [20, 9], [30, 5], [14, 16], [26, 17], [40, 12]].forEach(([x, y]) => star(x + ri(-1, 1), y, '#ffd84d'));
    disc(41, 6, 4, '#fff08a'); disc(43, 5, 3, '#1c3a8a');
    poly([[0, 28], [8, 24], [20, 26], [32, 23], [48, 27], [48, 36], [0, 36]], '#14224a');
    for (let x = 4; x < 46; x += 6) { const h = ri(3, 5); rect(x, 27 - h + 2, 4, h + 8, '#0f1838'); px(x + 1, 28, '#ffd84d'); if (r() < .6) px(x + 2, 30, '#ffb347'); }
    const cx = ri(7, 14); poly([[cx, 36], [cx - 3, 25], [cx - 1, 16], [cx + 1, 8], [cx + 3, 16], [cx + 4, 25], [cx + 5, 36]], '#10301c'); for (let y = 10; y < 34; y += 3) px(cx + 1 + ((y / 3) & 1), y, '#1f5a2a');
  } else {                                                           // obra maestra: retrato dorado de una lima
    const gold = ['#6a4a08', '#b8860a', '#ffd84d', '#fff2a8'];
    rect(0, 0, W, H, gold[1]);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = Math.sin(x * .4) * Math.cos(y * .4); px(x, y, t > .55 ? gold[2] : t < -.6 ? gold[0] : gold[1]); }
    for (let x = 2; x < W; x += 6) { disc(x, 3, 2, '#2f7d32'); disc(x, 3, 1, '#9be07a'); disc(x + 3, H - 4, 2, '#b3392b'); disc(x + 3, H - 4, 1, '#ff8a7a'); }
    for (let y = 8; y < H - 6; y += 6) { rect(2, y, 3, 3, '#fff8e6'); rect(3, y + 1, 1, 1, '#2a2433'); rect(W - 5, y + 2, 3, 3, '#2a2433'); rect(W - 4, y + 3, 1, 1, '#fff8e6'); }
    disc(24, 17, 14, gold[0]); disc(24, 17, 13, gold[3]); disc(24, 17, 11, '#fff8e6');
    const body = ['#27401a', '#3b5a26', '#5a8a34', '#7fae45', '#a9d05f', '#d0e888'];
    for (let y = -9; y <= 9; y++) for (let x = -11; x <= 11; x++) { const d = (x * x) / 121 + (y * y) / 81; if (d <= 1) px(24 + x, 18 + y, d > .88 ? body[0] : body[Math.min(5, 1 + Math.floor((1 - d + (x + y) * .01) * 5))]); }
    rect(23, 6, 2, 4, '#2f7d32'); poly([[25, 7], [31, 4], [30, 8]], '#4cb43a'); px(27, 6, '#9be07a');
    rect(17, 17, 3, 4, '#1a1230'); rect(28, 17, 3, 4, '#1a1230'); px(18, 17, '#fff'); px(29, 17, '#fff'); rect(15, 22, 3, 1, '#ff9ab8'); rect(30, 22, 3, 1, '#ff9ab8');
    px(22, 23, '#4a1f2e'); px(23, 24, '#4a1f2e'); px(24, 24, '#4a1f2e'); px(25, 24, '#4a1f2e'); px(26, 23, '#4a1f2e');
    for (let a = 0; a < 12; a++) px(24 + Math.round(Math.cos(a * .52) * 16), 17 + Math.round(Math.sin(a * .52) * 16), '#fffbe0');
    [[6, 6], [41, 8], [8, 29], [40, 28], [24, 33]].forEach(([x, y]) => { px(x, y, '#fff'); px(x - 1, y, gold[3]); px(x + 1, y, gold[3]); px(x, y - 1, gold[3]); px(x, y + 1, gold[3]); });
  }
  return cv;
}
const clampI = (v, a, b) => Math.max(a, Math.min(b, v));

const cache = new Map();
function canvas(seed, q) {
  const key = (seed | 0) + ':' + model(q);                                  // el cuadro solo cambia al cambiar de modelo
  let c = cache.get(key); if (!c) { c = paint(seed | 0, q); if (cache.size > 60) cache.clear(); cache.set(key, c); }
  return c;
}
const title = (q, r) => { const t = TITLES[model(q)]; return t[Math.floor(r() * t.length)]; };
window.LIMA = window.LIMA || {};
window.LIMA.paintings = { canvas, model, title, NAMES, CUT, W, H };
})();

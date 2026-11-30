/* ==========================================================================
   LIMAGOCHI · Lima Sumo: la forma adulta de quien llega muy obeso. Redonda, con moño y cinturón dorado.
   Se dibuja aquí con código (cuerpo ancho + 5 caras); faces.js le añade después las caras extra.
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA, W = 24;
const EXT = { 7: [8, 15], 8: [6, 17], 9: [5, 18], 10: [4, 19], 11: [3, 20], 12: [2, 21], 13: [2, 21], 14: [2, 21], 15: [2, 21], 16: [2, 21], 17: [2, 21], 18: [3, 20], 19: [4, 19], 20: [5, 18], 21: [7, 16] };

function body() {
  const g = Array.from({ length: 24 }, () => Array(W).fill('.'));
  for (const y in EXT) {
    const [a, b] = EXT[y];
    for (let x = a; x <= b; x++) {
      if (x === a || x === b || +y === 7 || +y === 21) { g[y][x] = 'K'; continue; }
      let c = 'g';
      if (y <= 12 && x <= a + 2) c = 'l';
      if (x === b - 1) c = 'G';
      if (y >= 19) c = x > a + 2 ? 'G' : 'g';
      g[y][x] = c;
    }
  }
  for (const y of [17, 18]) { const [a, b] = EXT[y]; for (let x = a + 1; x < b; x++) g[y][x] = y === 17 ? 'y' : 'o'; }   // mawashi
  const bun = { 3: 'KKKK', 4: 'KnnnnK', 5: 'KnnnnK', 6: 'KKKK' };                      // moño (chonmage)
  for (const y in bun) { const s = bun[y], st = (W - s.length) >> 1; for (let i = 0; i < s.length; i++) g[y][st + i] = s[i]; }
  for (const [y, x] of [[8, 8], [8, 9], [9, 7], [9, 8]]) g[y][x] = 'l';
  for (const x of [4, 5, 18, 19]) g[14][x] = 'p';
  return g;
}
function face(kind) {
  const g = body(), put = pts => pts.forEach(([x, y, c]) => { g[y][x] = c; }), Lx = 7, R = 15;
  if (kind === 'idle' || kind === 'eat' || kind === 'sad') put([[Lx, 12, 'K'], [Lx + 1, 12, 'w'], [Lx, 13, 'K'], [Lx + 1, 13, 'K'], [R, 12, 'K'], [R + 1, 12, 'w'], [R, 13, 'K'], [R + 1, 13, 'K']]);
  if (kind === 'happy') put([[Lx, 12, 'K'], [Lx + 1, 12, 'K'], [Lx - 1, 13, 'K'], [Lx + 2, 13, 'K'], [R, 12, 'K'], [R + 1, 12, 'K'], [R - 1, 13, 'K'], [R + 2, 13, 'K']]);
  if (kind === 'sleep') put([6, 7, 8, 15, 16, 17].map(x => [x, 13, 'K']));
  if (kind === 'idle' || kind === 'sleep') put([[11, 15, 'K'], [12, 15, 'K']]);
  if (kind === 'happy') put([[10, 15, 'K'], [13, 15, 'K'], [11, 16, 'K'], [12, 16, 'K']]);
  if (kind === 'sad') put([[11, 15, 'K'], [12, 15, 'K'], [10, 16, 'K'], [13, 16, 'K'], [Lx, 14, 'c'], [R + 1, 14, 'c']]);
  if (kind === 'eat') put([[10, 15, 'K'], [13, 15, 'K'], [10, 16, 'K'], [13, 16, 'K'], [11, 16, 'r'], [12, 16, 'r'], [11, 15, 'K'], [12, 15, 'K']]);
  return g.map(r => r.join(''));
}
L.SPR.sumo = {};
['idle', 'happy', 'sad', 'sleep', 'eat'].forEach(k => { L.SPR.sumo[k] = face(k); });
L.META.sumo = { name: 'Lima Sumo', grp: 'diet' };
L.forms.HINT.sumo = 'Adulto con obesidad extrema (peso de 60 g o más al hacerse adulto). Rechaza el deporte.';
})();

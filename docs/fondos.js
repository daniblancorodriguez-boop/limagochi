/* Fondo dinámico: cambia con la sala y con el día/noche (fundido entre dos capas). */
(() => {
'use strict';
const L = window.LIMA;
const KEY = 'limagochi.dynbg';
let enabled = false; try { enabled = localStorage.getItem(KEY) === '1'; } catch { /* */ }
let force = 'auto';                                   // solo para probar: 'auto' | 'day' | 'night'
const ROOMS = { bedroom: 'cuarto', salon: 'salon', garden: 'jardin', studio: 'estudio', kitchen: 'cocina' };
const GLOW = { 'salon': 'rgba(120,160,255,.45)', 'jardin': 'rgba(150,190,255,.35)', 'playa': 'rgba(150,190,255,.35)', 'estudio': 'rgba(255,200,120,.5)', 'cocina': 'rgba(235,150,90,.4)', 'cuarto': 'rgba(255,170,90,.5)', 'dbz': 'rgba(90,170,255,.65)', 'nar': 'rgba(255,120,40,.6)', 'pk': 'rgba(255,215,60,.6)', 'pe': 'rgba(150,190,255,.55)' };
const layers = [0, 1].map(() => { const d = document.createElement('div'); d.className = 'fx'; document.body.prepend(d); return d; });
let curW = null, idx = 0, cur = '', snd = null, armed = false, xmOn = false;                  // armed: no suena al abrir el juego, solo al activarlo

/* Sonido de activación de las carcasas con fondo propio (respeta el sonido del juego) */
const snds = {};
function sfx(src, vol) {
  try {
    if (!(L.sound && L.sound.enabled())) return;
    const a = snds[src] || (snds[src] = new Audio(src)); a.volume = vol; a.currentTime = 0;
    const p = a.play(); if (p && p.catch) p.catch(() => { /* el navegador exige un toque previo */ });
  } catch { /* */ }
}
const aura = () => sfx('snd/superaiyan.mp3', 0.8);

/* Naruto: dibujo 571×800 a pantalla completa; el fuego (mano) y los ojos destellan. [x, y, tipo, tamaño: fracción del ancho] */
const INTRO = {
  nar: { w: 571, h: 800, snd: 'snd/naruto_transicion.mp3', vol: 0.9, g: [[.50, .64, 'fire', .95], [.70, .53, 'fire', .5], [.30, .47, 'fire', .42], [.376, .34, 'eye', .13], [.613, .335, 'eye', .13]] },
  pk: { w: 409, h: 749, snd: 'snd/pokemon_trueno.mp3', vol: 0.9, g: [[.50, .79, 'zap', .7], [.33, .62, 'zap', .24], [.62, .62, 'zap', .24], [.38, .57, 'eye', .09], [.60, .57, 'eye', .09], [.12, .52, 'zap', .3], [.90, .52, 'zap', .3], [.50, .42, 'zap', .5]] },
  pe: { w: 500, h: 750, snd: 'snd/pesadilla_jingle.mp3', vol: 0.9, g: [[.46, .30, 'moon', 1.0], [.20, .08, 'bolt', .35], [.85, .14, 'bolt', .3], [.76, .12, 'eye', .08]] }
};
const narGlints = r => INTRO[r].g.map((g, i) => `<i class="nr-g nr-${g[2]}" data-x="${g[0]}" data-y="${g[1]}" data-s="${g[3]}" style="animation-delay:-${(i * 0.37).toFixed(2)}s"></i>`).join('');
function placeNar() {
  document.querySelectorAll('[data-room]').forEach(root => {
    const c = INTRO[root.dataset.room], vw = innerWidth, vh = innerHeight, k = Math.max(vw / c.w, vh / c.h), ox = (c.w * k - vw) / 2, oy = (c.h * k - vh) / 2;
    root.querySelectorAll('.nr-g').forEach(e => {
      const sz = +e.dataset.s * c.w * k;
      e.style.left = (+e.dataset.x * c.w * k - ox) + 'px'; e.style.top = (+e.dataset.y * c.h * k - oy) + 'px'; e.style.width = e.style.height = sz + 'px';
    });
  });
}
addEventListener('resize', placeNar);
/* Al activar la carcasa: el dibujo tapa todo, suena la transición y se desvanece dejando el fondo animado */
function narIntro(r) {
  const old = document.getElementById('narIntro'); if (old) old.remove();
  const e = document.createElement('div'); e.id = 'narIntro'; e.className = r; e.dataset.room = r; e.innerHTML = '<i class="nr-img"></i>' + narGlints(r);
  document.body.append(e); placeNar(); sfx(INTRO[r].snd, INTRO[r].vol);
  setTimeout(() => e.remove(), 4000);
}

/* Carcasa Sakura: fondos japoneses (docs/bg/sakura/<sala>_<d|n>.webp, 768×1376 o 572×1024) y luces que destellan de noche.
   Cada destello: [x, y (fracción de la imagen), tipo, tamaño (fracción del ancho)] */
const SK = { bedroom: 'habitacion', salon: 'salon', garden: 'jardin', studio: 'estudio', kitchen: 'cocina' };
const SKSIZE = { cocina: [768, 1376], jardin: [768, 1376], habitacion: [572, 1024], estudio: [572, 1024], salon: [572, 1024] };
const SKG = {
  cocina: [[.512, .12, 'lamp', .3], [.60, .69, 'fire', .13], [.90, .925, 'fire', .2]],
  jardin: [[.797, .07, 'moon', .34], [.3125, .287, 'lamp', .2], [.96, .41, 'lamp', .16]],
  habitacion: [[.74, .112, 'lamp', .42]],
  estudio: [[.717, .156, 'lamp', .34], [.73, .84, 'lamp', .26]],
  salon: [[.712, .088, 'lamp', .44]]
};
/* Carcasa Navidad: fondos navideños (docs/bg/navidad/) con las luces y el fuego destellando de noche. Todas las de noche miden 756×1344 */
for (const r of ['habitacion', 'salon', 'jardin', 'estudio', 'cocina']) SKSIZE['xm-' + r] = [756, 1344];
Object.assign(SKG, {
  'xm-habitacion': [[.53, .33, 'lamp', .4], [.38, .48, 'lamp', .3], [.93, .5, 'lamp', .3], [.05, .49, 'fire', .12]],
  'xm-salon': [[.20, .655, 'fire', .24], [.85, .52, 'lamp', .5], [.26, .455, 'lamp', .32], [.185, .28, 'lamp', .16]],
  'xm-jardin': [[.86, .476, 'lamp', .32], [.16, .446, 'lamp', .15], [.12, .64, 'lamp', .13], [.87, .67, 'lamp', .14], [.13, .58, 'lamp', .22]],
  'xm-estudio': [[.515, .67, 'fire', .11], [.25, .62, 'fire', .11], [.87, .245, 'lamp', .2], [.66, .58, 'lamp', .24], [.2, .15, 'lamp', .32]],
  'xm-cocina': [[.33, .62, 'fire', .12], [.17, .11, 'lamp', .32], [.73, .05, 'lamp', .26], [.66, .37, 'lamp', .26], [.94, .59, 'lamp', .18], [.145, .36, 'lamp', .2]]
});
let skScene = null;
function placeSk() {
  if (!skScene) return;
  const [W, H] = SKSIZE[skScene], vw = innerWidth, vh = innerHeight, k = Math.max(vw / W, vh / H), ox = (W * k - vw) / 2, oy = (H * k - vh) / 2;
  document.querySelectorAll('.sk-g').forEach(e => {
    const sz = +e.dataset.s * W * k;
    e.style.left = (+e.dataset.x * W * k - ox) + 'px'; e.style.top = (+e.dataset.y * H * k - oy) + 'px'; e.style.width = e.style.height = sz + 'px';
  });
}
addEventListener('resize', placeSk);

function want() {
  const s = L.api.S(); if (!s) return null;
  if (L.skins.current() === 'dragonball') return { room: 'dbz', night: false };      // esa carcasa trae su propio fondo
  if (L.skins.current() === 'naruto') return { room: 'nar', night: false };
  if (L.skins.current() === 'pokemon') return { room: 'pk', night: false };
  if (L.skins.current() === 'pesadilla') return { room: 'pe', night: false };
  const night = force === 'auto' ? !!(s.sleeping || (L.settings.get('cycle') && L.world.isNight())) : force === 'night';
  if (L.skins.current() === 'sakura' && !s.pause) return { room: 'sk-' + (SK[L.api.isHere()] || 'salon'), night };   // Sakura: fondos japoneses
  if (L.skins.current() === 'navidad' && !s.pause) return { room: 'xm-' + (SK[L.api.isHere()] || 'salon'), night };   // Navidad: fondos navideños
  const room = s.pause ? 'playa' : (ROOMS[L.api.isHere()] || 'salon');
  return { room, night };
}
/* Fondo Dragon Ball: la imagen (662×463) se coloca debajo de la carcasa para que se vean Goku (cara en 250,145) y la bola de energía (555,265) */
function place() {
  const vw = innerWidth, vh = innerHeight, k = vw / 400, st = document.documentElement.style;
  const sh = document.querySelector('.shell'), bot = sh ? sh.getBoundingClientRect().bottom : vh * 0.8;
  const ox = 250 * k - 0.12 * vw;                                   // la cara queda a la izquierda y la bola a la derecha
  let top = bot + 40 - 145 * k;                                      // la cara asoma justo bajo la carcasa
  if (top + 265 * k > vh - 70) top = vh - 70 - 265 * k;              // la bola no se sale por abajo
  st.setProperty('--ix', -ox + 'px'); st.setProperty('--iy', top + 'px'); st.setProperty('--iw', 662 * k + 'px'); st.setProperty('--ih', 463 * k + 'px');
  st.setProperty('--bx', (555 * k - ox) + 'px'); st.setProperty('--by', (top + 265 * k) + 'px'); st.setProperty('--br', (170 * k) + 'px');
}
addEventListener('resize', place);
function over(on) {                                   // destello por encima de la carcasa (la luz de la bola se derrama sobre ella)
  let e = document.getElementById('dbzOver');
  if (on && !e) { e = document.createElement('div'); e.id = 'dbzOver'; document.body.append(e); place(); }
  else if (!on && e) e.remove();
}
function update() {
  const b = document.body;
  if (!enabled) { curW = null; b.classList.remove('dyn', 'f-day', 'f-night', 'blk'); layers.forEach(l => l.classList.remove('on')); over(false); const ni = document.getElementById('narIntro'); if (ni) ni.remove(); cur = ''; xmOn = false; return; }
  const w = want(); if (!w) return; curW = w;
  over(w.room === 'dbz'); if (w.room === 'dbz') place();
  const key = w.room + (w.night ? '-n' : '-d');
  b.classList.add('dyn'); b.classList.toggle('blk', w.room === 'pk'); b.classList.toggle('f-night', w.night); b.classList.toggle('f-day', !w.night);
  b.style.setProperty('--glow', GLOW[w.room] || 'rgba(255,190,120,.45)');
  if (key === cur) return;
  cur = key;
  if (w.room === 'dbz' && armed) aura();
  const xm = w.room.startsWith('xm-'); if (xm && !xmOn && armed) sfx('snd/navidad_musica.mp3', 0.7); xmOn = xm;      // la música suena una vez al activar, no al cambiar de sala
  if (INTRO[w.room] && armed) narIntro(w.room);
  const next = layers[idx ^ 1], old = layers[idx];
  next.className = `fx f-${w.room} f-${w.night ? 'night' : 'day'}`;
  const sk = w.room.startsWith('sk-') ? w.room.slice(3) : w.room.startsWith('xm-') ? w.room : null; skScene = sk;
  if (sk) next.classList.add('f-sk');
  next.innerHTML = sk ? (w.night ? SKG[sk].map(g => `<i class="sk-g sk-${g[2]}" data-x="${g[0]}" data-y="${g[1]}" data-s="${g[3]}" style="animation-delay:-${(Math.random() * 3).toFixed(2)}s"></i>`).join('') : '') : w.room === 'dbz' ? '<i class="dbz-img"></i><i class="dbz-flash"></i><i class="dbz-glow"></i>' : INTRO[w.room] ? '<i class="nr-img"></i>' + narGlints(w.room) : '';
  if (w.room === 'dbz') place();
  if (sk) placeSk();
  if (INTRO[w.room]) { next.dataset.room = w.room; placeNar(); }
  requestAnimationFrame(() => { next.classList.add('on'); old.classList.remove('on'); });
  idx ^= 1;
}

/* Capa viva sobre los fondos GENERALES (no las carcasas con fondo propio): lluvia / nieve fuera, y resplandor de la tele, de la luz y del fuego,
   coordinados con lo que pasa en el juego. */
const GENERAL = ['cuarto', 'salon', 'jardin', 'estudio', 'cocina', 'playa'];
const cvx = document.createElement('canvas'); cvx.id = 'wxfx'; cvx.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'; layers[1].after(cvx);
const cx = cvx.getContext('2d'); let wxLast = 0, wxClear = true, drops = null, flakes = null, tvC = [0, 0];
const rnd = (a, b) => a + Math.random() * (b - a);
function wxFrame(t) {
  requestAnimationFrame(wxFrame);
  if (t - wxLast < 33) return; const dt = Math.min(0.1, (t - wxLast) / 1000); wxLast = t;
  const w = curW, ok = enabled && w && GENERAL.includes(w.room) && !document.hidden && L.api && L.api.S();
  if (!ok) { if (!wxClear) { cx.clearRect(0, 0, cvx.width, cvx.height); wxClear = true; } return; }
  wxClear = false;
  const W = innerWidth, H = innerHeight; if (cvx.width !== W || cvx.height !== H) { cvx.width = W; cvx.height = H; drops = flakes = null; }
  cx.clearRect(0, 0, W, H);
  const s = L.api.S(), r = s.room || {}, wx = L.api.weather ? L.api.weather() : 'sun', night = !!w.night;
  const outdoor = w.room === 'jardin';
  // tiempo: el cielo se apaga un poco con lluvia o nieve (también se nota dentro de casa)
  if (wx !== 'sun' && w.room !== 'playa') { cx.fillStyle = night ? 'rgba(8,16,36,.22)' : 'rgba(80,100,130,.24)'; cx.fillRect(0, 0, W, H); }
  if (outdoor && wx === 'rain') {
    if (!drops) drops = Array.from({ length: Math.round(W * H / 5200) }, () => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(700, 1100), l: rnd(10, 22) }));
    cx.strokeStyle = night ? 'rgba(170,200,255,.45)' : 'rgba(210,230,255,.55)'; cx.lineWidth = 1.2; cx.beginPath();
    for (const d of drops) { d.y += d.v * dt; d.x -= d.v * dt * 0.18; if (d.y > H) { d.y = -20; d.x = rnd(0, W + 80); } cx.moveTo(d.x, d.y); cx.lineTo(d.x + d.l * 0.18, d.y - d.l); }
    cx.stroke();
  } else if (outdoor && wx === 'snow') {
    if (!flakes) flakes = Array.from({ length: Math.round(W * H / 6500) }, () => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(25, 70), r: rnd(1.2, 3.2), p: rnd(0, 6.28) }));
    for (const f of flakes) { f.y += f.v * dt; f.p += dt * 1.6; f.x += Math.sin(f.p) * 18 * dt; if (f.y > H + 4) { f.y = -4; f.x = rnd(0, W); } cx.fillStyle = 'rgba(255,255,255,.88)'; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); }
  }
  const here = L.api.isHere && L.api.isHere(), ms = performance.now();
  const glow = (px, py, rx, col, a) => { const g = cx.createRadialGradient(px, py, 0, px, py, rx); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); cx.fillStyle = g; cx.fillRect(px - rx, py - rx, rx * 2, rx * 2); };
  const k = night ? 1 : 0.55;
  if (r.tv && w.room === 'salon' && !s.sleeping) {                       // resplandor de la tele: parpadea y cambia de tono
    if (Math.floor(ms / 140) !== tvC[0]) { tvC = [Math.floor(ms / 140), Math.random()]; }
    const f = 0.75 + tvC[1] * 0.5, col = ['110,165,255', '150,125,255', '120,215,255', '235,240,255'][Math.floor(tvC[1] * 4) % 4];
    glow(W * 0.3, H * 0.62, Math.max(W, H) * 0.7, col, 0.3 * f * k); glow(W * 0.3, H * 0.62, Math.max(W, H) * 0.32, '235,245,255', 0.16 * f * k);
  }
  if (r.lamp && w.room === 'cuarto' && !s.sleeping) { const f = 0.94 + Math.sin(ms / 900) * 0.06; glow(W * 0.82, H * 0.2, Math.max(W, H) * 0.6, '255,190,100', 0.34 * f * k); glow(W * 0.82, H * 0.2, Math.max(W, H) * 0.25, '255,230,170', 0.2 * f * k); }
  if (w.room === 'cocina' && L.kitchen && L.kitchen.cooking && L.kitchen.cooking()) { const f = 0.8 + Math.random() * 0.4; glow(W * 0.5, H * 0.58, Math.max(W, H) * 0.55, '255,140,60', 0.26 * f * k); }
  if (s.sleeping) { cx.fillStyle = 'rgba(4,6,18,.35)'; cx.fillRect(0, 0, W, H); }
}
requestAnimationFrame(wxFrame);
L.fondos = {
  on: () => enabled,
  toggle() { enabled = !enabled; try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch { /* */ } cur = ''; update(); },
  force(m) { force = m; update(); },
  update
};
setInterval(update, 400);
setTimeout(() => { update(); armed = true; }, 300);
})();

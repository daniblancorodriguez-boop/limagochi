/* ==========================================================================
   LIMAGOCHI · minijuegos en HD: fondos a color y objetos dibujados con degradados (tubos, rocas, monedas, balón).
   Todo se usa solo si el modo HD está activo; si no, cada juego dibuja su versión clásica.
   ========================================================================== */
(() => {
'use strict';
const L = window.LIMA = window.LIMA || {};
const A = () => L.api, imgs = {};
const img = n => imgs[n] || (imgs[n] = Object.assign(new Image(), { src: `bg/hd/mg_${n}.png` }));
['cielo', 'noche', 'campo', 'suave'].forEach(img);
const on = () => !!(A() && A().hdOn && A().hdOn());
const ctx = () => A().ctx;
const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };

L.mghd = {
  on,
  /** Pinta el fondo a color. Devuelve false si no hay HD (o aún no ha cargado) para que el juego use el suyo. */
  bg(n) { if (!on()) return false; const i = img(n); if (!i.complete || !i.naturalWidth) return false; ctx().drawImage(i, 0, 0, A().W, A().H); return true; },
  /** Moneda dorada que gira. */
  coin(cx, cy, t = Date.now() / 1000, seed = 0) {
    const g = ctx(), w = 0.7 + 1.5 * Math.abs(Math.cos(t * 5 + seed)), r = 2.4;
    g.fillStyle = '#b87a10'; g.beginPath(); g.ellipse(cx, cy, w + 0.35, r + 0.35, 0, 0, 7); g.fill();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(cx, cy, w, r, 0, 0, 7); g.fill();
    g.fillStyle = '#ffec9a'; g.beginPath(); g.ellipse(cx - w * 0.3, cy - 0.5, Math.max(0.2, w * 0.3), r * 0.55, 0, 0, 7); g.fill();
    if (w > 1.2) { g.fillStyle = '#d99a14'; g.fillRect(cx - 0.25, cy - 1.2, 0.5, 2.4); }
  },
  /** Roca con luz, sombra y una grieta (cx, cy = centro). */
  rock(cx, cy, r = 3, seed = 0) {
    const g = ctx(), pts = [];
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, k = 0.82 + 0.18 * Math.sin(i * 2.3 + seed * 7); pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * 0.92]); }
    path(g, pts); g.fillStyle = '#4a4e62'; g.fill();
    path(g, pts.map(([x, y]) => [cx + (x - cx) * 0.9 - 0.15, cy + (y - cy) * 0.9 - 0.2])); g.fillStyle = '#7a7f94'; g.fill();
    path(g, pts.slice(5).concat(pts.slice(0, 1)).map(([x, y]) => [cx + (x - cx) * 0.55 - 0.7, cy + (y - cy) * 0.55 - 0.8])); g.fillStyle = '#b4bacd'; g.fill();
    g.strokeStyle = '#3a3d50'; g.lineWidth = 0.22; g.beginPath(); g.moveTo(cx + 0.2, cy - r * 0.2); g.lineTo(cx + 0.9, cy + r * 0.25); g.lineTo(cx + 0.4, cy + r * 0.6); g.stroke();
  },
  /** Cuerpo del tubo (verde con brillo a la izquierda y sombra a la derecha). */
  pipe(x, y, w, h) {
    const g = ctx(); g.fillStyle = '#46aa46'; g.fillRect(x, y, w, h);
    g.fillStyle = '#86e070'; g.fillRect(x + 0.5, y, 1.3, h); g.fillStyle = '#2c7a38'; g.fillRect(x + w - 1.6, y, 1.6, h); g.fillStyle = '#1f5a2a'; g.fillRect(x + w - 0.5, y, 0.5, h);
  },
  /** Borde del tubo (la «boca»). */
  pipeCap(x, y, w, h) {
    const g = ctx(); g.fillStyle = '#46aa46'; g.fillRect(x, y, w, h);
    g.fillStyle = '#9af080'; g.fillRect(x + 0.4, y + 0.3, 1.6, h - 0.6); g.fillStyle = '#2c7a38'; g.fillRect(x + w - 1.8, y, 1.8, h);
    g.fillStyle = '#1f5a2a'; g.fillRect(x, y + h - 0.4, w, 0.4); g.fillStyle = '#c4ffa8'; g.fillRect(x + 0.4, y, w - 0.8, 0.3);
  },
  /** Caña de pescar (base = mano, punta curvada: `bend` > 0 la dobla hacia el agua). Devuelve la posición de la punta. */
  rod(bx, by, tx, ty, bend = 0) {
    const g = ctx(), ex = tx, ey = ty + bend, mx = (bx + tx) / 2 + bend * 0.2, my = (by + ty) / 2 - 0.5 + bend * 0.55;
    const seg = (w, col, o = 0) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by + o); g.quadraticCurveTo(mx, my + o, ex, ey + o); g.stroke(); };
    seg(0.95, '#3a2412'); seg(0.7, '#8a5a2e'); seg(0.25, '#c99a5a', -0.2);
    g.strokeStyle = '#2a1a0c'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + (mx - bx) * 0.3, by + (my - by) * 0.3); g.stroke();      // empuñadura
    g.fillStyle = '#9aa4b2'; g.beginPath(); g.arc(bx + 1.5, by - 0.2, 1.05, 0, 7); g.fill(); g.fillStyle = '#d4dae2'; g.beginPath(); g.arc(bx + 1.35, by - 0.35, 0.5, 0, 7); g.fill();   // carrete
    g.fillStyle = '#d8dde6'; [0.45, 0.7].forEach(u => { const x = (1 - u) * (1 - u) * bx + 2 * u * (1 - u) * mx + u * u * ex, y = (1 - u) * (1 - u) * by + 2 * u * (1 - u) * my + u * u * ey; g.fillRect(x - 0.25, y - 0.55, 0.5, 0.5); });
    return [ex, ey];
  },
  /** Flotador rojo y blanco con ondas. */
  bobber(x, y, t = 0, bite = false) {
    const g = ctx();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 0.25;
    for (let i = 0; i < 2; i++) { const q = ((t * 1.2) + i * 0.5) % 1; g.beginPath(); g.ellipse(x, y + 1.1, 1.4 + q * 2.6, 0.45 + q * 0.7, 0, 0, 7); g.stroke(); }
    g.fillStyle = '#fafafa'; g.beginPath(); g.arc(x, y, 1.15, 0, 7); g.fill();
    g.fillStyle = bite ? '#ff2a2a' : '#e0392f'; g.beginPath(); g.arc(x, y, 1.15, Math.PI, 7); g.fill();
    g.fillStyle = '#3a2a2a'; g.fillRect(x - 1.1, y - 0.1, 2.2, 0.25); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x - 0.6, y - 0.8, 0.5, 0.4);
  },
  /** Lo pescado (n = pez, dorado, atun, cangrejo, bota, estrella, tesoro), mirando a +x; k = tamaño; ang = giro. */
  catchItem(n, cx, cy, ang = 0, k = 1, flip = false) {
    const g = ctx(), e = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    g.save(); g.translate(cx, cy); g.rotate(ang); g.scale((flip ? -1 : 1) * k, k);
    if (n === 'pez' || n === 'dorado' || n === 'atun') {
      const P = n === 'dorado' ? ['#b85a00', '#ff9a1a', '#ffd25a', '#ffe9a0', '#e0561a'] : n === 'atun' ? ['#1a3a66', '#2f5f9e', '#6a9ad0', '#cfe0f2', '#1a3a66'] : ['#4a6a8a', '#7fa8cc', '#b4d0e8', '#eef6fc', '#5a82a8'];
      g.fillStyle = P[4]; g.beginPath(); g.moveTo(-3.2, 0); g.lineTo(-5.6, -2.2); g.quadraticCurveTo(-4.8, 0, -5.6, 2.2); g.closePath(); g.fill();          // cola
      g.beginPath(); g.moveTo(-1, -1.7); g.quadraticCurveTo(0.4, -3.6, 1.8, -1.9); g.closePath(); g.fill();                                              // aleta dorsal
      e(0, 0, 4.1, 2.2, P[0]); e(0, -0.15, 3.9, 2.0, P[1]); e(0.2, 0.7, 3.3, 1.2, P[2]); e(0.4, 1.2, 2.6, 0.7, P[3]);
      g.fillStyle = P[0]; g.beginPath(); g.moveTo(-0.4, 0.8); g.lineTo(-1.8, 2.4); g.lineTo(0.8, 1.5); g.closePath(); g.fill();                         // aleta inferior
      g.strokeStyle = P[0]; g.lineWidth = 0.2; g.beginPath(); g.arc(1.7, 0, 1.5, 1.9, 4.4); g.stroke();                                                     // agalla
      g.fillStyle = P[3]; for (let i = 0; i < 4; i++) g.fillRect(-1.6 + i * 0.9, -0.5 + (i % 2) * 0.8, 0.35, 0.35);                                         // escamas
      e(2.6, -0.5, 0.75, 0.75, '#ffffff'); e(2.75, -0.5, 0.4, 0.4, '#111418');
      g.strokeStyle = '#111418'; g.lineWidth = 0.18; g.beginPath(); g.moveTo(4, 0.5); g.lineTo(3.3, 0.7); g.stroke();
      if (n === 'dorado') { g.fillStyle = '#fffbe0'; g.fillRect(-0.5, -2.6, 0.4, 0.4); g.fillRect(2.2, 1.9, 0.4, 0.4); }
    } else if (n === 'cangrejo') {
      g.strokeStyle = '#a82a1a'; g.lineWidth = 0.35; g.lineCap = 'round';
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-1.6 + i * 0.4, 1.3); g.lineTo(-3.2 - i * 0.2, 2.4 + i * 0.3); g.moveTo(1.6 - i * 0.4, 1.3); g.lineTo(3.2 + i * 0.2, 2.4 + i * 0.3); g.stroke(); }
      e(-3.8, -1.5, 1.2, 1, '#e0392f'); e(3.8, -1.5, 1.2, 1, '#e0392f'); g.fillStyle = '#0000'; g.strokeStyle = '#a82a1a'; g.beginPath(); g.moveTo(-2.4, 0.4); g.lineTo(-3.4, -0.7); g.moveTo(2.4, 0.4); g.lineTo(3.4, -0.7); g.stroke();
      e(0, 0.2, 2.9, 1.9, '#a82a1a'); e(0, 0, 2.7, 1.7, '#e0392f'); e(-0.6, -0.5, 1.4, 0.6, '#f58a7a');
      g.fillStyle = '#fff'; g.fillRect(-1.3, -2.2, 0.7, 0.9); g.fillRect(0.6, -2.2, 0.7, 0.9); g.fillStyle = '#111'; g.fillRect(-1.1, -2, 0.35, 0.45); g.fillRect(0.8, -2, 0.35, 0.45);
    } else if (n === 'bota') {
      g.fillStyle = '#3a2410'; g.fillRect(-1.8, -3.2, 3.6, 4.6); g.fillRect(-1.8, 0.7, 5.4, 1.6);
      g.fillStyle = '#6b4a1f'; g.fillRect(-1.5, -3, 3, 4.2); g.fillRect(-1.5, 0.5, 5, 1.2); g.fillStyle = '#8a6a3a'; g.fillRect(-1.5, -3, 0.8, 4); g.fillStyle = '#2a1a0a'; g.fillRect(-1.5, 1.7, 5.4, 0.5);
      g.fillStyle = '#d8c8a0'; g.fillRect(-0.6, -2.4, 0.5, 0.4); g.fillRect(-0.6, -1.2, 0.5, 0.4); g.fillStyle = '#4a7a3a'; g.fillRect(-1.6, 1.2, 1.2, 0.4);      // cordones y alga
    } else if (n === 'estrella') {
      const star = (R, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); };
      g.fillStyle = '#c98a10'; star(3.6, 1.6); g.fill(); g.fillStyle = '#ffd84d'; star(3.2, 1.45); g.fill(); g.fillStyle = '#fff2a8'; star(1.7, 0.8); g.fill();
      g.fillStyle = '#e0a020'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; g.fillRect(Math.cos(a) * 2 - 0.15, Math.sin(a) * 2 - 0.15, 0.3, 0.3); }
    } else {                                                                                    // tesoro: cofre con gemas
      g.fillStyle = '#2a1608'; g.fillRect(-3.4, -2.4, 6.8, 5); g.fillStyle = '#7a4a22'; g.fillRect(-3.1, -2.1, 6.2, 4.4); g.fillStyle = '#a06a34'; g.fillRect(-3.1, -2.1, 6.2, 1.3);
      g.fillStyle = '#ffd23f'; g.fillRect(-3.1, -0.9, 6.2, 0.7); g.fillRect(-0.6, -1.2, 1.2, 1.8); g.fillStyle = '#2a1608'; g.fillRect(-0.2, -0.5, 0.4, 0.7);
      g.fillStyle = '#6ec6ff'; g.fillRect(-2.2, -3.2, 1, 0.9); g.fillStyle = '#ff6a8a'; g.fillRect(0.2, -3.6, 1, 1); g.fillStyle = '#6aff9a'; g.fillRect(1.5, -3, 0.9, 0.8);
      g.fillStyle = '#fff'; g.fillRect(-1.9, -3.2, 0.3, 0.3);
    }
    g.restore();
  },
  /** Mano de piedra, papel o tijera (kind 0/1/2), centrada en (cx, cy), ~12 u de alto; cuff = color de la manga; flip la espeja. */
  hand(kind, cx, cy, k = 1, cuff = '#4aa86a', flip = false, glow = false) {
    const g = ctx(); g.save(); g.translate(cx, cy); g.scale((flip ? -1 : 1) * k, k);
    const OUT = '#6a3a1e', SK = '#ffcf9a', SH = '#e8a46c', HI = '#fff0d4';
    const rr = (x, y, w, h, r, c, grow = 0) => { g.fillStyle = c; g.beginPath(); const X = x - grow, Y = y - grow, Wd = w + grow * 2, Hd = h + grow * 2; g.roundRect ? g.roundRect(X, Y, Wd, Hd, r + grow) : g.rect(X, Y, Wd, Hd); g.fill(); };
    const el = (x, y, rx, ry, rot, c, grow = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx + grow, ry + grow, rot, 0, 7); g.fill(); };
    if (glow) { g.fillStyle = 'rgba(255,230,90,.35)'; g.beginPath(); g.arc(0, 0, 8.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,90,.25)'; g.beginPath(); g.arc(0, 0, 10.5, 0, 7); g.fill(); }
    const cuffDraw = () => { rr(-4.4, 3.8, 8.8, 3.2, 0.8, '#2a2030'); rr(-4, 4, 8, 2.8, 0.6, '#f4f4f0'); rr(-4, 5.4, 8, 1.4, 0.4, cuff); };
    const shapes = [];                                                                     // [dibujo(grow, color)...]
    if (kind === 0) {                                                                      // piedra: puño cerrado
      shapes.push((c, gr) => rr(-4.3, -2.2, 8.6, 6.6, 2.4, c, gr));
      for (let i = 0; i < 4; i++) shapes.push((c, gr) => el(-3.2 + i * 2.15, -2.4 + (i % 3 === 1 ? -0.3 : 0), 1.25, 1.5, 0, c, gr));
      shapes.push((c, gr) => el(-1.2, 1.4, 3.2, 1.5, 0.15, c, gr));
    } else if (kind === 1) {                                                               // papel: mano abierta
      shapes.push((c, gr) => rr(-3.6, -0.8, 7.2, 5.6, 2, c, gr));
      [[-2.7, -6.4, 4.6], [-0.9, -7.6, 5.6], [0.9, -7.2, 5.2], [2.7, -5.6, 3.9]].forEach(([x, y, h]) => shapes.push((c, gr) => rr(x - 0.85, y, 1.7, h + 1.4, 0.85, c, gr)));
      shapes.push((c, gr) => el(-4.2, 0.8, 1.0, 2.5, -0.7, c, gr));
    } else {                                                                               // tijera: índice y corazón en V
      shapes.push((c, gr) => rr(-3.6, -0.6, 7.2, 5.4, 2.2, c, gr));
      shapes.push((c, gr) => { g.save(); g.translate(-0.9, -0.5); g.rotate(-0.28); rr(-0.85, -7, 1.7, 7.4, 0.85, c, gr); g.restore(); });
      shapes.push((c, gr) => { g.save(); g.translate(1.4, -0.5); g.rotate(0.28); rr(-0.85, -7, 1.7, 7.4, 0.85, c, gr); g.restore(); });
      shapes.push((c, gr) => el(2.7, 0.6, 1.0, 1.1, 0, c, gr)); shapes.push((c, gr) => el(3.6, 1.9, 0.9, 1.0, 0, c, gr));
      shapes.push((c, gr) => el(-3.3, 1.6, 1.0, 1.7, -0.6, c, gr));
    }
    shapes.forEach(f => f(OUT, 0.35)); shapes.forEach(f => f(SK, 0));
    if (kind === 0) { el(1, 3.4, 3.2, 0.9, 0, SH); [-1.1, 1.1].forEach(x => { g.fillStyle = SH; g.fillRect(x + 0.2, -3.2, 0.12, 1.4); }); g.fillStyle = SH; g.fillRect(-3.2, -0.2, 7, 0.15); }
    else { g.fillStyle = SH; g.fillRect(-3.1, 3.7, 6.2, 0.9); }
    g.fillStyle = HI; g.fillRect(-3, -0.4, 1.4, 0.35);
    cuffDraw(); g.restore();
  },
  /** Valla de salto: dos postes y barra a rayas (x = centro, y = suelo). */
  hurdle(x, y) {
    const g = ctx();
    g.fillStyle = '#3a3a48'; g.fillRect(x - 2.3, y - 5.2, 0.9, 5.2); g.fillRect(x + 1.4, y - 5.2, 0.9, 5.2);
    g.fillStyle = '#7a7a8c'; g.fillRect(x - 2.3, y - 5.2, 0.35, 5.2); g.fillRect(x + 1.4, y - 5.2, 0.35, 5.2);
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fafafa' : '#e0392f'; g.fillRect(x - 2.6 + i * 0.95, y - 5.4, 0.95, 1.5); }
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - 2.6, y - 3.9, 5.7, 0.3); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x, y + 0.1, 3, 0.5, 0, 0, 7); g.fill();
  },
  /** Pista de atletismo con dos calles; floor = línea de suelo de cada calle, cam = desplazamiento. */
  track(floors, cam) {
    const g = ctx(), W = A().W;
    g.fillStyle = '#5faa5a'; g.fillRect(0, 0, W, A().H);
    for (let x = -((cam * 0.5) % 8); x < W; x += 8) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x, 0, 4, A().H); }
    floors.forEach(fy => {
      g.fillStyle = '#b8583c'; g.fillRect(0, fy - 12, W, 12); g.fillStyle = '#d0704c'; g.fillRect(0, fy - 12, W, 5); g.fillStyle = '#a04a30'; g.fillRect(0, fy - 1, W, 1);
      g.fillStyle = '#fafafa'; g.fillRect(0, fy - 12, W, 0.5); g.fillRect(0, fy, W, 0.5);
      g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = -((cam * 1) % 6); x < W; x += 6) g.fillRect(x, fy - 6, 3, 0.3);
    });
  },
  /** Meta con arco de cuadros. */
  finish(x) {
    const g = ctx();
    for (let j = 0; j < 12; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#222' : '#fafafa'; g.fillRect(x + i * 1.2, 22 + j, 1.2, 1); }
    for (let j = 0; j < 12; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#222' : '#fafafa'; g.fillRect(x + i * 1.2, 6 + j, 1.2, 1); }
    g.fillStyle = '#3a3a48'; g.fillRect(x - 0.4, 2, 0.8, 32); g.fillRect(x + 2.6, 2, 0.8, 32); g.fillStyle = '#e0392f'; g.fillRect(x - 0.4, 2, 4, 2.2); g.fillStyle = '#fafafa'; g.fillRect(x + 0.4, 2.7, 2.2, 0.7);
  },
  /** Balón de fútbol. */
  ball(cx, cy, r = 2.3) {
    const g = ctx(); g.fillStyle = '#b8bcc8'; g.beginPath(); g.arc(cx, cy, r + 0.25, 0, 7); g.fill();
    g.fillStyle = '#fafafa'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#e4e8ee'; g.beginPath(); g.arc(cx + r * 0.25, cy + r * 0.3, r * 0.75, 0, 2.2); g.fill();
    g.fillStyle = '#23262e'; path(g, [[cx, cy - 0.9], [cx + 0.9, cy - 0.2], [cx + 0.55, cy + 0.8], [cx - 0.55, cy + 0.8], [cx - 0.9, cy - 0.2]]); g.fill();
    g.fillRect(cx - 1.9, cy - 1.3, 0.6, 0.6); g.fillRect(cx + 1.3, cy - 1.3, 0.6, 0.6); g.fillRect(cx - 0.3, cy + 1.5, 0.6, 0.6);
  },
  /* ---------------- casino ---------------- */
  /** Símbolo de la tragaperras n (0 lima, 1 cereza, 2 campana, 3 estrella, 4 siete) centrado en (cx, cy); mide ~8×8. */
  sym(n, cx, cy) {
    const g = ctx(), rg = (x, y, r0, r1, a, b, c) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); q.addColorStop(0, a); q.addColorStop(0.55, b); q.addColorStop(1, c); return q; };
    g.save(); g.translate(cx, cy); g.lineJoin = 'round'; g.lineCap = 'round';
    if (n === 0) {                                                             // lima cortada
      g.fillStyle = '#1f6a2a'; g.beginPath(); g.arc(0, 0.2, 3.7, 0, 7); g.fill();
      g.fillStyle = '#e8f7c0'; g.beginPath(); g.arc(0, 0.2, 3.15, 0, 7); g.fill();
      g.fillStyle = rg(-0.6, -0.5, 0.3, 3, '#d6f06a', '#9ad84a', '#5fb83a'); g.beginPath(); g.arc(0, 0.2, 2.75, 0, 7); g.fill();
      g.strokeStyle = '#e8f7c0'; g.lineWidth = 0.28; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; g.beginPath(); g.moveTo(Math.cos(a) * 0.5, 0.2 + Math.sin(a) * 0.5); g.lineTo(Math.cos(a) * 2.6, 0.2 + Math.sin(a) * 2.6); g.stroke(); }
      g.fillStyle = '#e8f7c0'; g.beginPath(); g.arc(0, 0.2, 0.55, 0, 7); g.fill();
      g.fillStyle = '#2f9a3a'; g.beginPath(); g.ellipse(2.9, -3.1, 1.6, 0.8, -0.6, 0, 7); g.fill();
      g.strokeStyle = '#175a22'; g.lineWidth = 0.2; g.beginPath(); g.moveTo(1.6, -2.4); g.lineTo(4, -3.7); g.stroke();
    } else if (n === 1) {                                                      // cerezas
      g.strokeStyle = '#4a7a2a'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(-1.8, 1.4); g.quadraticCurveTo(-1.2, -2.8, 1.2, -3.8); g.moveTo(2, 1.6); g.quadraticCurveTo(1.8, -2, 1.2, -3.8); g.stroke();
      g.fillStyle = '#2f8a3a'; g.beginPath(); g.ellipse(2.4, -3.5, 1.6, 0.8, 0.4, 0, 7); g.fill();
      [[-1.9, 2.1], [2.1, 2.4]].forEach(([x, y]) => {
        g.fillStyle = '#8a1020'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
        g.fillStyle = rg(x - 0.6, y - 0.7, 0.2, 2.1, '#ff8a7a', '#e0392f', '#a8182a'); g.beginPath(); g.arc(x, y, 1.95, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x - 0.7, y - 0.8, 0.5, 0.35, -0.6, 0, 7); g.fill();
      });
    } else if (n === 2) {                                                      // campana dorada
      const q = g.createLinearGradient(-3.2, 0, 3.2, 0); q.addColorStop(0, '#ffb300'); q.addColorStop(0.35, '#ffe66a'); q.addColorStop(1, '#d98a00');
      g.fillStyle = '#8a5a00'; g.beginPath(); g.moveTo(0, -3.9); g.bezierCurveTo(3.4, -3.9, 3.2, -0.5, 4, 2.3); g.lineTo(4, 3); g.lineTo(-4, 3); g.lineTo(-4, 2.3); g.bezierCurveTo(-3.2, -0.5, -3.4, -3.9, 0, -3.9); g.fill();
      g.fillStyle = q; g.beginPath(); g.moveTo(0, -3.4); g.bezierCurveTo(2.9, -3.4, 2.7, -0.4, 3.4, 2.2); g.lineTo(3.4, 2.5); g.lineTo(-3.4, 2.5); g.lineTo(-3.4, 2.2); g.bezierCurveTo(-2.7, -0.4, -2.9, -3.4, 0, -3.4); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-1.4, -1, 0.45, 1.4, 0.1, 0, 7); g.fill();
      g.fillStyle = '#8a5a00'; g.beginPath(); g.arc(0, 3.7, 1, 0, 7); g.fill(); g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(0, 3.6, 0.7, 0, 7); g.fill();
      g.fillStyle = '#ffd84d'; g.beginPath(); g.arc(0, -4.1, 0.6, 0, 7); g.fill();
    } else if (n === 3) {                                                      // estrella
      const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 1.7 : 4; pts.push([Math.cos(a) * r, Math.sin(a) * r + 0.3]); }
      path(g, pts); g.fillStyle = '#b87a10'; g.fill(); g.strokeStyle = '#b87a10'; g.lineWidth = 0.7; g.stroke();
      path(g, pts); g.fillStyle = rg(-0.8, -1, 0.3, 4.2, '#fff4a0', '#ffd84d', '#f0a810'); g.fill();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-0.9, -1.4, 0.5, 0.3, -0.6, 0, 7); g.fill();
    } else {                                                                   // siete
      const sv = [[-3, -3.2], [3.2, -3.2], [3.2, -2.1], [0.3, 3.6], [-1.6, 3.6], [1.2, -1.9], [-3, -1.9]];
      path(g, sv); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = '#7a0f18'; g.lineWidth = 0.7; g.stroke();
      const q = g.createLinearGradient(0, -3.2, 0, 3.6); q.addColorStop(0, '#ff6a5a'); q.addColorStop(1, '#c8182a');
      path(g, sv); g.fillStyle = q; g.fill();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-2.6, -3, 5.4, 0.45);
    }
    g.restore();
  },
  /** Cuerpo de la máquina (46×16 en 1,1) con bombillas que parpadean. */
  slotBody(t = 0) {
    const g = ctx(), q = g.createLinearGradient(0, 1, 0, 17); q.addColorStop(0, '#d8323f'); q.addColorStop(1, '#7a1424');
    g.fillStyle = '#3a0a12'; g.beginPath(); g.roundRect(0.4, 0.4, 47.2, 17.2, 1.6); g.fill();
    g.fillStyle = q; g.beginPath(); g.roundRect(0.9, 0.9, 46.2, 16.2, 1.3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(1.6, 1.2, 44.8, 0.5);
    for (let i = 0; i < 22; i++) {
      const on = (i + Math.floor(t * 4)) % 2 === 0, x = 1.8 + i * 2.1;
      for (const y of [1.55, 16.4]) { g.fillStyle = on ? '#fff3a0' : '#9a7a20'; g.beginPath(); g.arc(x, y, 0.5, 0, 7); g.fill(); if (on) { g.fillStyle = 'rgba(255,230,120,.35)'; g.beginPath(); g.arc(x, y, 0.95, 0, 7); g.fill(); } }
    }
  },
  /** Ventanilla del carrete en (x, y, w, h): fondo crema con sombra interior. Se llama antes de dibujar los símbolos. */
  reelWin(x, y, w, h) {
    const g = ctx(), q = g.createLinearGradient(x, y, x + w, y); q.addColorStop(0, '#d8d2bc'); q.addColorStop(0.2, '#fffbe8'); q.addColorStop(0.8, '#fffbe8'); q.addColorStop(1, '#cfc8ae');
    g.fillStyle = '#d6a82a'; g.beginPath(); g.roundRect(x - 0.9, y - 0.9, w + 1.8, h + 1.8, 1); g.fill();
    g.fillStyle = '#3a2a08'; g.beginPath(); g.roundRect(x - 0.45, y - 0.45, w + 0.9, h + 0.9, 0.8); g.fill();
    g.fillStyle = q; g.fillRect(x, y, w, h);
  },
  /** Brillo de cristal y sombras arriba y abajo (después de los símbolos, ya sin clip). */
  reelGlass(x, y, w, h) {
    const g = ctx(), q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(60,40,10,.35)'); q.addColorStop(0.22, 'rgba(60,40,10,0)'); q.addColorStop(0.78, 'rgba(60,40,10,0)'); q.addColorStop(1, 'rgba(60,40,10,.35)');
    g.fillStyle = q; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(x + 1, y + 0.5); g.lineTo(x + 4.5, y + 0.5); g.lineTo(x + 1, y + 5); g.closePath(); g.fill();
  },
  /** Ruleta: rueda de madera con casillas de color (cols[i]) girada rot rad, buje dorado, puntero y bola opcional (ang desde arriba, rad). */
  wheel(cx, cy, R, rot, cols, ball = null) {
    const g = ctx(), N = cols.length, WG = Math.PI * 2 / N, A0 = -Math.PI / 2 + rot;
    g.save();
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(cx + 0.3, cy + 0.9, R, R, 0, 0, 7); g.fill();
    let q = g.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, R); q.addColorStop(0, '#b8742c'); q.addColorStop(0.7, '#7a4318'); q.addColorStop(1, '#4a2208');
    g.fillStyle = q; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.strokeStyle = '#e6b84a'; g.lineWidth = 0.3; g.beginPath(); g.arc(cx, cy, R - 0.25, 0, 7); g.stroke();
    const r1 = R - 1.7, r0 = 2.3;
    for (let i = 0; i < N; i++) {
      g.fillStyle = cols[i]; g.beginPath(); g.arc(cx, cy, r1, A0 + i * WG, A0 + (i + 1) * WG); g.arc(cx, cy, r0, A0 + (i + 1) * WG, A0 + i * WG, true); g.closePath(); g.fill();
      g.strokeStyle = '#e8d08a'; g.lineWidth = 0.14; g.beginPath(); g.moveTo(cx + Math.cos(A0 + i * WG) * r0, cy + Math.sin(A0 + i * WG) * r0); g.lineTo(cx + Math.cos(A0 + i * WG) * (R - 0.9), cy + Math.sin(A0 + i * WG) * (R - 0.9)); g.stroke();
    }
    const sh = g.createRadialGradient(cx - 2, cy - 3, 1, cx, cy, r1); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(0,0,0,.25)');
    g.fillStyle = sh; g.beginPath(); g.arc(cx, cy, r1, 0, 7); g.fill();
    q = g.createRadialGradient(cx - 0.5, cy - 0.5, 0.2, cx, cy, 2.4); q.addColorStop(0, '#fff2a0'); q.addColorStop(0.6, '#ffd23f'); q.addColorStop(1, '#a86a10');
    g.fillStyle = q; g.beginPath(); g.arc(cx, cy, 2.2, 0, 7); g.fill(); g.strokeStyle = '#6a3e08'; g.lineWidth = 0.2; g.stroke();
    g.fillStyle = '#6a3e08'; g.fillRect(cx - 0.15, cy - 1.5, 0.3, 3); g.fillRect(cx - 1.5, cy - 0.15, 3, 0.3);
    if (ball) { const bx = cx + Math.sin(ball.ang) * ball.r, by = cy - Math.cos(ball.ang) * ball.r; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(bx + 0.2, by + 0.3, 0.75, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, by, 0.7, 0, 7); g.fill(); g.fillStyle = 'rgba(160,170,190,.7)'; g.beginPath(); g.arc(bx + 0.15, by + 0.2, 0.45, 0, 2.4); g.fill(); }
    g.fillStyle = '#6a3e08'; path(g, [[cx - 1.5, cy - R - 0.6], [cx + 1.5, cy - R - 0.6], [cx, cy - R + 1.9]]); g.fill();
    g.fillStyle = '#ffd23f'; path(g, [[cx - 1.1, cy - R - 0.4], [cx + 1.1, cy - R - 0.4], [cx, cy - R + 1.5]]); g.fill();
    g.restore();
  }
};
})();

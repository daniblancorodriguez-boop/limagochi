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
  /** Balón de fútbol. */
  ball(cx, cy, r = 2.3) {
    const g = ctx(); g.fillStyle = '#b8bcc8'; g.beginPath(); g.arc(cx, cy, r + 0.25, 0, 7); g.fill();
    g.fillStyle = '#fafafa'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#e4e8ee'; g.beginPath(); g.arc(cx + r * 0.25, cy + r * 0.3, r * 0.75, 0, 2.2); g.fill();
    g.fillStyle = '#23262e'; path(g, [[cx, cy - 0.9], [cx + 0.9, cy - 0.2], [cx + 0.55, cy + 0.8], [cx - 0.55, cy + 0.8], [cx - 0.9, cy - 0.2]]); g.fill();
    g.fillRect(cx - 1.9, cy - 1.3, 0.6, 0.6); g.fillRect(cx + 1.3, cy - 1.3, 0.6, 0.6); g.fillRect(cx - 0.3, cy + 1.5, 0.6, 0.6);
  }
};
})();

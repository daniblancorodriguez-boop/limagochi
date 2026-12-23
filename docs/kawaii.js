/* Limagochi kawaii por código: silueta única (cuerpo+brazos+pies fusionados), caras paramétricas. Unidades: celda de 64, pies en (0,0). */
(function (W) {
  const TAU = Math.PI * 2;
  const PAL = { fill: '#92dc6a', light: '#d3f79c', shade: '#63b04a', line: '#2f5f2a', cheek: '#ff8fa8', eye: '#35210f', ink: '#1b2614', tuft: '#4fa83f', tuftLine: '#25552a', tuftHi: '#a6e07a' };
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)); const x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const mixLid = P => mix(P.fill, P.shade, 0.35);


  /* ---- formas de Naturaleza: escala del cuerpo, paleta y accesorios (en las mismas coordenadas que la macarra: cabeza arriba en y≈-33.5) ---- */
  const DK = '#25552a';
  function leafAt(g, x0, y0, x1, y1, w, fillc, line, hi) {                       // hoja con punta: de la base (x0,y0) a la punta (x1,y1)
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w, p = new Path2D();
    p.moveTo(x0, y0); p.bezierCurveTo(x0 + dx * 0.25 + nx, y0 + dy * 0.25 + ny, x0 + dx * 0.75 + nx * 0.8, y0 + dy * 0.75 + ny * 0.8, x1, y1);
    p.bezierCurveTo(x0 + dx * 0.75 - nx * 0.8, y0 + dy * 0.75 - ny * 0.8, x0 + dx * 0.25 - nx, y0 + dy * 0.25 - ny, x0, y0); p.closePath();
    g.lineJoin = 'round'; g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(p); g.fillStyle = fillc; g.fill(p);
    g.strokeStyle = hi; g.lineWidth = 0.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + dx * 0.08, y0 + dy * 0.08); g.lineTo(x0 + dx * 0.78, y0 + dy * 0.78); g.stroke();
  }
  function sprout(g, c, n) {                                                       // tallo con 1 o 2 hojas
    const sw = c.sin * 0.8; g.strokeStyle = DK; g.lineCap = 'round'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, -32); g.quadraticCurveTo(0.6, -36, 1 + sw * 0.3, -39); g.stroke();
    g.strokeStyle = '#4a9a3c'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, -32); g.quadraticCurveTo(0.6, -36, 1 + sw * 0.3, -39); g.stroke();
    if (n === 2) { leafAt(g, 1 + sw * 0.3, -38.6, -9 + sw, -44, 3.6, '#58b84a', DK, '#b6ee8a'); leafAt(g, 1 + sw * 0.3, -38.6, 11 + sw, -44, 3.6, '#58b84a', DK, '#b6ee8a'); }
    else leafAt(g, 1 + sw * 0.3, -38.6, 10.5 + sw, -43.4 + sw * 0.3, 4, '#58b84a', DK, '#b6ee8a');
  }
  function petals(g, x, y, r, pr, n, col, line, rot) { for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, pr, pr * 0.85, a, 0, TAU); g.fillStyle = col; g.strokeStyle = line; g.lineWidth = 1.1; g.stroke(); g.fill(); } }
  function band(g, body, c, col, dark, y, hgt, tails) {                           // cinta en la frente recortada al cuerpo
    g.save(); g.clip(body); const lg = g.createLinearGradient(0, y - hgt / 2, 0, y + hgt / 2); lg.addColorStop(0, mix(col, '#ffffff', 0.35)); lg.addColorStop(0.45, col); lg.addColorStop(1, dark); g.fillStyle = lg; g.fillRect(-26, y - hgt / 2, 52, hgt);
    g.strokeStyle = dark; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-26, y - hgt / 2); g.lineTo(26, y - hgt / 2); g.moveTo(-26, y + hgt / 2); g.lineTo(26, y + hgt / 2); g.stroke(); g.restore();
    if (tails) for (let i = 0; i < 2; i++) { const sw = Math.sin(c.ph * 2 + i) * 1.6; g.beginPath(); g.moveTo(16.5, y - 0.6 + i * 1.6); g.quadraticCurveTo(21, y + 1 + i * 2.2 + sw * 0.4, 26.5, y + 3.5 + i * 3.6 + sw); g.lineTo(26.5, y + 5.6 + i * 3.6 + sw); g.quadraticCurveTo(21, y + 3 + i * 2.2, 16.5, y + 1.6 + i * 1.6); g.closePath(); g.fillStyle = col; g.strokeStyle = dark; g.lineWidth = 1; g.fill(); g.stroke(); }
  }
  const FORMS = {
    child_naughty: { tuft: true },
    child_good: { back: (g, c) => sprout(g, c, 1) },
    baby: { sx: 0.74, sy: 0.74, back: (g, c) => sprout(g, c, 1) },
    teen_good: { sy: 1.05, sx: 0.98, back: (g, c) => sprout(g, c, 1) },
    brote: { back: (g, c) => sprout(g, c, 2) },
    glotona: { sx: 1.2, sy: 0.8, back: (g, c) => sprout(g, c, 1) },
    teen_naughty: { bang: 2, back: (g, c) => { const tf = (x, h) => { g.beginPath(); g.moveTo(x - 1.6, -31); g.quadraticCurveTo(x - 0.4, -31 - h * 0.6, x + 0.3, -31 - h); g.quadraticCurveTo(x + 1, -31 - h * 0.5, x + 1.7, -31); g.closePath(); g.fillStyle = '#2f6a2b'; g.strokeStyle = DK; g.lineWidth = 1; g.stroke(); g.fill(); }; [-6, -2.5, 1, 4.5, 8].forEach((x, i) => tf(x, 5 + (i % 2) * 2 + c.sin * 0.4)); }, front: (g, c, body) => band(g, body, c, '#f39a2e', '#b8620f', -26.8, 4.6, true) },
    guerrera: { back: (g, c) => sprout(g, c, 1), front: (g, c, body) => band(g, body, c, '#dc3a2c', '#8f1d14', -26.8, 4.6, true) },
    estrella: { bang: 7, back: (g, c) => { g.save(); g.translate(0, -38.5); g.rotate(c.sin * 0.06); g.scale(1 + 0.03 * c.sin, 1 + 0.03 * c.sin); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 3.6 : 8; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#b87a10'; g.lineWidth = 2; g.stroke(); const lg = g.createLinearGradient(-5, -8, 5, 6); lg.addColorStop(0, '#fff3a0'); lg.addColorStop(1, '#ffc52e'); g.fillStyle = lg; g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-2, -3.6, 1.6, 0.9, -0.6, 0, TAU); g.fill(); g.restore(); } },
    flor: { bang: 5, sx: 1.06, sy: 0.92, front: (g, c) => { g.save(); g.translate(0, -33.8); g.rotate(c.sin * 0.08); petals(g, 0, -2.4, 4.6, 3.5, 5, '#ff9ec7', '#c4457b', 0); g.beginPath(); g.arc(0, -2.4, 2.8, 0, TAU); g.fillStyle = '#ffd531'; g.strokeStyle = '#b87a10'; g.lineWidth = 1; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-0.9, -3.4, 0.8, 0, TAU); g.fill(); g.restore(); } },
    piruleta: { bang: 10, back: (g, c) => { g.save(); g.rotate(c.sin * 0.03); g.strokeStyle = '#9a8f86'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -31); g.lineTo(0, -41); g.stroke(); g.strokeStyle = '#f3ece6'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, -31); g.lineTo(0, -41); g.stroke();
      g.translate(0, -46.2); g.beginPath(); g.arc(0, 0, 6.4, 0, TAU); g.fillStyle = '#ffb3d1'; g.strokeStyle = '#c4457b'; g.lineWidth = 1.5; g.stroke(); g.fill(); g.save(); g.clip(); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 11; a += 0.3) g.lineTo(Math.cos(a) * a * 0.55, Math.sin(a) * a * 0.55); g.stroke(); g.restore(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-2.6, -3.2, 1.7, 1, -0.7, 0, TAU); g.fill(); g.restore(); } },
    rebelde: { bang: 6, back: (g, c) => { const sw = c.sin * 0.5, pts = [[-11, -30], [-10.5, -39.5], [-6.6, -35.5], [-3.4, -45], [0, -37], [3.4, -45], [6.6, -35.5], [10.5, -39.5], [11, -30]]; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + (y < -36 ? sw : 0), y) : g.moveTo(x, y)); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#8f1d14'; g.lineWidth = 2; g.stroke(); const lg = g.createLinearGradient(0, -46, 0, -30); lg.addColorStop(0, '#ff6a52'); lg.addColorStop(1, '#d6392a'); g.fillStyle = lg; g.fill(); g.strokeStyle = 'rgba(255,230,210,.6)'; g.lineWidth = 0.9; g.lineCap = 'round'; for (const [x, y] of [[-10, -38], [-3.4, -43], [3.4, -43]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.8, y + 3.2); g.stroke(); } } },
    grunona: { bang: 4, idle: 'grump', back: (g, c) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 7, -30.5); g.quadraticCurveTo(s * 12, -32, s * 15.5, -41.5); g.quadraticCurveTo(s * 7.8, -37, s * 3.8, -31.4); g.closePath(); g.lineJoin = 'round'; g.strokeStyle = '#9a5410'; g.lineWidth = 1.6; g.stroke(); const lg = g.createLinearGradient(s * 4, -40, s * 14, -31); lg.addColorStop(0, '#ffc766'); lg.addColorStop(1, '#e8892a'); g.fillStyle = lg; g.fill(); }
      g.save(); g.translate(14.5, -33.5); petals(g, 0, 0, 2.5, 1.9, 5, '#e0443a', '#8f1d14', 0.3); g.beginPath(); g.arc(0, 0, 1.6, 0, TAU); g.fillStyle = '#ffd531'; g.fill(); g.restore(); } },
    marchita: { sy: 0.94, idle: 'sadish', pal: { fill: '#b2ab5c', light: '#dedb8e', shade: '#7c7638', line: '#4a4420', cheek: '#d99a82' }, back: (g, c) => { g.strokeStyle = '#5a5420'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -32); g.quadraticCurveTo(0.5, -36, 2.5, -38.5); g.stroke(); leafAt(g, 2.4, -38.4, 12 + c.sin * 0.5, -35.6, 3.4, '#9a8a2c', '#4a4420', '#cfc46a'); } },
    gominola: { noFeet: true, tuftless: true, pal: { fill: '#ff8fbf', light: '#ffd8ea', shade: '#e0609a', line: '#a02a66', cheek: '#ff5a8a' }, back: (g, c) => { g.beginPath(); g.ellipse(0, -1.8, 22 + c.sin * 0.4, 3.6, 0, 0, TAU); g.fillStyle = '#ff8fbf'; g.strokeStyle = '#a02a66'; g.lineWidth = 2; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-8, -2.6, 5, 0.9, 0, 0, TAU); g.fill(); } },
  };


  const EGGP = {};
  function drawEgg(g, o) {
    const E = EGGP[o.form] || { a: '#ffffff', b: '#eef4e2', c: '#bfd3a6', sp: '#7cc062', spl: '#3e7a34', ln: '#2f5f2a', cr: '#2f3a24' };
    const crack = o.face === 'crack', f = ((o.f | 0) % 8 + 8) % 8, sin = Math.sin(f / 8 * TAU), tilt = crack ? 0.05 * Math.sin(f / 8 * TAU * 2) : 0.012 * sin;
    g.save(); g.fillStyle = 'rgba(30,50,20,.07)'; g.beginPath(); g.ellipse(0, 0.2, 14, 2, 0, 0, TAU); g.fill();
    g.translate(0, -1); g.rotate(tilt); const p = new Path2D(); p.moveTo(0, -37); p.bezierCurveTo(14, -37, 18, -16, 17, -9); p.bezierCurveTo(16, -2, 8, 0, 0, 0); p.bezierCurveTo(-8, 0, -16, -2, -17, -9); p.bezierCurveTo(-18, -16, -14, -37, 0, -37); p.closePath();
    g.lineJoin = 'round'; g.strokeStyle = E.ln; g.lineWidth = 2.8; g.stroke(p); const lg = g.createRadialGradient(-6, -26, 2, 0, -16, 24); lg.addColorStop(0, E.a); lg.addColorStop(0.55, E.b); lg.addColorStop(1, E.c); g.fillStyle = lg; g.fill(p);
    g.save(); g.clip(p); for (const [x, y, rx, ry, r] of [[-6, -26, 3.6, 2.6, -0.4], [4.5, -30, 2, 1.6, 0.3], [6.5, -19, 4.8, 3.6, 0.2], [-8, -12, 3, 2.2, 0.5], [3, -8, 2, 1.5, 0]]) { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, TAU); g.fillStyle = E.sp; g.strokeStyle = E.spl; g.lineWidth = 1; g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.4, ry * 0.3, 0, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-8, -27, 2.4, 5.2, 0.35, 0, TAU); g.fill(); g.restore();
    if (crack) { g.strokeStyle = E.cr; g.lineWidth = 1.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-5, -34); g.lineTo(-2.4, -30); g.lineTo(-5.4, -26.5); g.lineTo(-2, -22.5); g.moveTo(-2.4, -30); g.lineTo(2.6, -29.2); g.lineTo(4.6, -32.6); g.stroke(); }
    g.restore();
  }

  function heart(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 2.4); g.bezierCurveTo(-4.6, -0.6, -2.6, -4, 0, -1.8); g.bezierCurveTo(2.6, -4, 4.6, -0.6, 0, 2.4); g.fillStyle = col; g.fill(); g.restore(); }
  function note(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 0.9; g.beginPath(); g.ellipse(0, 0, 1.9, 1.3, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(1.6, -0.4); g.lineTo(1.6, -6.5); g.quadraticCurveTo(3.4, -5.6, 3.6, -3.6); g.stroke(); g.restore(); }
  function star(g, x, y, r, col) { g.save(); g.translate(x, y); g.fillStyle = col; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; g.lineTo(Math.sin(a) * rr, -Math.cos(a) * rr); } g.fill(); g.restore(); }
  function drop(g, x, y, r, col) { g.beginPath(); g.moveTo(x, y - r * 1.7); g.quadraticCurveTo(x + r * 1.2, y - r * 0.1, x, y + r); g.quadraticCurveTo(x - r * 1.2, y - r * 0.1, x, y - r * 1.7); g.fillStyle = col; g.fill(); }

  /* extremidad: curva con radio que se afina del hombro a la mano y un pequeño bulto de mano; sale del cuerpo como un aleta */
  function capsule(x1, y1, x2, y2, r1, r2, bend) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (ny < 0) { nx = -nx; ny = -ny; }
    const b = (bend == null ? 0.2 : bend) * L, cx = (x1 + x2) / 2 + nx * b, cy = (y1 + y2) / 2 + ny * b, N = 14, L1 = [], R1 = [];
    const pt = t => [(1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2, (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2];
    const rad = t => r1 + (r2 - r1) * Math.pow(t, 0.8) + 1.0 * Math.exp(-Math.pow((t - 0.97) / 0.13, 2));
    for (let i = 0; i <= N; i++) { const t = i / N, [px, py] = pt(t), [qx, qy] = pt(Math.min(1, t + 0.01)), [ox, oy] = pt(Math.max(0, t - 0.01)); let tx = qx - ox, ty = qy - oy; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; const r = rad(t); L1.push([px - ty * r, py + tx * r]); R1.push([px + ty * r, py - tx * r]); }
    const avg = a => a.reduce((m, q) => m + q[1], 0) / a.length, up = avg(L1) < avg(R1) ? L1 : R1, upper = new Path2D(); upper.moveTo(up[4][0], up[4][1]); for (let i = 5; i <= N; i++) upper.lineTo(up[i][0], up[i][1]);
    const p = new Path2D(); p.upper = upper; p.moveTo(L1[0][0], L1[0][1]); for (let i = 1; i <= N; i++) p.lineTo(L1[i][0], L1[i][1]);
    const [ex, ey] = pt(1), er = rad(1); p.hand = [ex, ey, er]; const ta = Math.atan2(y2 - cy, x2 - cx); for (let k = 1; k < 8; k++) { const a = ta + Math.PI / 2 - k / 8 * Math.PI; p.lineTo(ex + Math.cos(a) * er, ey + Math.sin(a) * er); }
    for (let i = N; i >= 0; i--) p.lineTo(R1[i][0], R1[i][1]); p.closePath(); return p;
  }
  /* o: { face, f (0..7), col?: paleta, tuft?: bool }; g ya trasladado a los pies y escalado a la celda de 64 */
  function draw(g, o) {
    if (o.form === 'egg' || EGGP[o.form]) return drawEgg(g, o);
    const FM = FORMS[o.form || 'child_naughty'] || FORMS.child_naughty, P = Object.assign({}, PAL, FM.pal || {}, o.col || {}), face = o.face || 'idle', f = ((o.f | 0) % 8 + 8) % 8, ph = f / 8 * TAU, sin = Math.sin(ph), cos = Math.cos(ph);
    const sick = face === 'sick', back = face === 'back';
    let fill = P.fill, light = P.light, shade = P.shade;
    if (sick) { fill = mix(fill, '#a7a65a', 0.55); light = mix(light, '#d8d98a', 0.5); shade = mix(shade, '#7d7a3c', 0.5); }
    const zombie = face === 'zombie' || face === 'bite';                           // Lima Ruta: piel apagada (cada forma conserva su tono y accesorios)
    if (zombie) { fill = mix(fill, '#7f9478', 0.55); light = mix(light, '#b9c7a4', 0.5); shade = mix(shade, '#4f5e55', 0.55); }
    let sx = 1 + 0.018 * sin, sy = 1 - 0.018 * sin, tilt = 0, lift = 0, armL = 0.75, armR = 0.75, armLen = 8.8, front = null;
    switch (face) {
      case 'zombie': tilt = 0.09 * sin; lift = -1.1 * Math.abs(sin); front = 'zombie'; break;
      case 'bite': sx = 1.06; sy = 0.97; lift = -2.2 * Math.abs(Math.sin(ph * 2)); tilt = 0.05 * Math.sin(ph * 2); front = 'grab'; break;
      case 'happy': lift = -1.2 * Math.abs(sin); armL = armR = 1.2 + 0.25 * sin; break;
      case 'sad': sy = 0.96 + 0.01 * sin; armL = armR = 0.35; break;
      case 'sleep': sy = 1 - 0.035 * sin; sx = 1 + 0.03 * sin; armL = armR = 0.25; break;
      case 'eat': armL = armR = 1.9; armLen = 5.5; front = 'eat'; break;
      case 'angry': sx = 1.04 + 0.01 * sin; sy = 0.96; armL = armR = 0.5; tilt = 0.012 * Math.sin(ph * 4); break;
      case 'shock': sx = 0.93; sy = 1.1; lift = -0.8 * (f < 2 ? 1 : 0.4); armL = armR = 2.3; break;
      case 'sick': sy = 0.94 + 0.012 * sin; sx = 1.03; armL = armR = 0.3; break;
      case 'hungry': armL = armR = 1.9; armLen = 5; front = 'tummy'; break;
      case 'bored': sy = 0.97; armL = armR = 0.35; break;
      case 'yawn': sy = 1 + 0.03 * sin; armL = 0.9 + 1.2 * Math.max(0, sin); armR = 0.75; break;
      case 'kiss': armR = 0.7; armL = 2.4 + 0.2 * sin; break;
      case 'love': lift = -1 * Math.abs(sin); armL = armR = 1.9; armLen = 5.5; front = 'cheeks'; break;
      case 'dance': tilt = 0.12 * sin; lift = -2 * Math.abs(cos); armL = 1.4 + 1.1 * sin; armR = 1.4 - 1.1 * sin; break;
      case 'sing': lift = -0.5 * Math.abs(sin); armL = armR = 1.9; armLen = 5.5; front = 'chest'; break;
      case 'wave': armL = 0.7; armR = 2.5 + 0.4 * Math.sin(ph * 2); armLen = 10; break;
      case 'clap': armL = armR = 1.95; armLen = 5; front = 'clap'; break;
      case 'zen': lift = -1.6 - 0.5 * sin; armL = armR = 0.9; break;
      case 'laugh': tilt = 0.03 * Math.sin(ph * 2); lift = -1.5 * Math.abs(Math.sin(ph * 2)); armL = armR = 1.15 + 0.2 * Math.sin(ph * 2); break;
    }
    g.save(); g.scale(FM.sx || 1, FM.sy || 1);
    g.fillStyle = 'rgba(30,50,20,.07)'; g.beginPath(); g.ellipse(0, 0.2, 15 + lift * 0.4, 2, 0, 0, TAU); g.fill();    // sombra en el suelo
    g.translate(0, lift); g.rotate(tilt); g.scale(sx, sy);
    // --- siluetas (cuerpo + brazos + pies): un solo contorno ---
    const body = new Path2D(); const cy = -16.5, rx = 20.5, rt = 17, rb = 13.5;
    body.moveTo(-rx, cy); body.bezierCurveTo(-rx, cy - rt * 1.33, rx, cy - rt * 1.33, rx, cy); body.bezierCurveTo(rx, cy + rb * 1.3, -rx, cy + rb * 1.3, -rx, cy);
    // brazo: nace en la curva baja del cuerpo (Pc), su borde inferior continúa esa curva; todo el movimiento gira desde ahí
    const PH0 = 0.6, R1 = 3.9;
    const pivot = side => [side * (15.2 - Math.sin(PH0) * R1), -7.4 - Math.cos(PH0) * R1];
    const arm = (side, th, len) => { const phi = Math.min(Math.max(PH0 + (th - 0.75) * 0.9, 0.3), 2.9), [sx0, sy0] = pivot(side); return capsule(sx0, sy0, sx0 + side * Math.cos(phi) * len * 1.12, sy0 - Math.sin(phi) * len * 1.12, R1, 2.0, 0.0); };
    // --- tupé ---
    const ctx = { ph, sin, cos, f, face, P };
    if (FM.back) { g.save(); FM.back(g, ctx); g.restore(); }
    if (FM.tuft && o.tuft !== false) {
      g.lineJoin = 'round'; const sway = 0.9 * Math.sin(ph) * (sick ? 0.2 : 1), droop = sick ? 1 : 0;
      const tuft = (x0, h, w, lean) => { const q = new Path2D(), top = -33.4 + Math.abs(x0) * 0.1, tx = x0 + lean + sway * (0.4 + Math.abs(x0) * 0.04) + droop * Math.sign(x0 || 1) * 2.5, ty = top - h + droop * h * 0.45;
        q.moveTo(x0 - w, top + 3.6); q.bezierCurveTo(x0 - w * 1.5 + lean * 0.3, top - h * 0.5, tx - w * 0.5, ty + h * 0.15, tx, ty); q.bezierCurveTo(tx + w * 0.7, ty + h * 0.25, x0 + w * 1.4 + lean * 0.3, top - h * 0.35, x0 + w, top + 3.6); q.closePath(); return { q, x0, top, tx, ty }; };
      const blades = [tuft(-8.5, 6.5, 2.7, -3.4), tuft(-4, 8.4, 2.9, -1.6), tuft(0.4, 9.4, 3, 0.3), tuft(4.8, 8, 2.8, 1.9), tuft(9, 6, 2.6, 3.6)];
      g.strokeStyle = P.tuftLine; g.lineWidth = 1.5; blades.forEach(b => g.stroke(b.q)); g.fillStyle = P.tuft; blades.forEach(b => g.fill(b.q));
      g.strokeStyle = P.tuftHi; g.lineWidth = 0.8; g.lineCap = 'round'; blades.forEach(b => { g.beginPath(); g.moveTo(b.x0, b.top + 1.4); g.quadraticCurveTo(b.x0 + (b.tx - b.x0) * 0.3, (b.top + b.ty) / 2, b.tx - (b.tx - b.x0) * 0.1, b.ty + 1.6); g.stroke(); });
    }
    g.lineJoin = 'round'; g.lineCap = 'round';
    // pies pequeños y fijos: relleno y una línea oscura por debajo que los separa del cuerpo
    if (FM.noFeet) { /* gelatina: sin pies */ } else for (const x of [-7.6, 7.6]) {
      const cx = x / sx, cy = (-2.1 - lift) / sy, rx = 4.6 / sx, ry = 2.7 / sy, fp = new Path2D(); fp.ellipse(cx, cy, rx, ry, 0, 0, TAU);
      const lg = g.createLinearGradient(0, cy - ry, 0, cy + ry); lg.addColorStop(0, shade); lg.addColorStop(1, light); g.fillStyle = lg; g.fill(fp);
      g.strokeStyle = P.ink; g.lineWidth = 2.1; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0.08 * Math.PI, 0.92 * Math.PI); g.stroke();
    }
    const A = front ? [] : [arm(-1, back ? 0.55 : armL, armLen), arm(1, back ? 0.55 : armR, armLen)];
    g.strokeStyle = P.line; g.lineWidth = 2.8; g.stroke(body); A.forEach(c => g.stroke(c)); g.fillStyle = fill; g.fill(body);
    g.save(); g.clip(body);
    let gr = g.createRadialGradient(-7, -27, 2, -2, -17, 28); gr.addColorStop(0, light); gr.addColorStop(0.5, fill); gr.addColorStop(1, shade); g.fillStyle = gr; g.fillRect(-32, -42, 64, 46);
    gr = g.createLinearGradient(0, -9, 0, 1); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(235,255,190,.42)'); g.fillStyle = gr; g.fillRect(-32, -9, 64, 12);
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-9.5, -28.5, 5.2, 2.5, -0.55, 0, TAU); g.fill(); g.beginPath(); g.arc(-3.2, -31, 1.1, 0, TAU); g.fill();
    g.restore();
    // bracitos: delante del cuerpo, sin contorno salvo una línea oscura por arriba; proyectan sombra sobre el cuerpo
    A.forEach(c => limb(g, P, fill, light, shade, body, c));
    if (!back) faceDraw(g, P, face, f, ph, sin, cos, FM);
    if (front) frontPose(g, P, fill, light, shade, front, ph, body);
    if (FM.front) { g.save(); FM.front(g, ctx, body); g.restore(); }
    g.restore();
    fx(g, face, f, ph, sin, FM);
  }

  const bodyGrad = (g, light, fill, shade) => { const gr = g.createRadialGradient(-7, -27, 2, -2, -17, 28); gr.addColorStop(0, light); gr.addColorStop(0.5, fill); gr.addColorStop(1, shade); return gr; };
  function limb(g, P, fill, light, shade, body, cap) {
    if (body) { g.save(); g.clip(body); g.translate(0.4, 2.1); g.fillStyle = 'rgba(25,70,25,.24)'; g.fill(cap); g.restore(); }       // sombra del brazo sobre el cuerpo
    g.save(); g.fillStyle = bodyGrad(g, light, fill, shade); g.fill(cap); g.restore();                               // mismo degradado que el cuerpo: sin costura
    { const [hx, hy, hr] = cap.hand; g.save(); g.clip(cap); g.strokeStyle = 'rgba(25,75,25,.5)'; g.lineWidth = 1.3; g.beginPath(); g.arc(hx, hy, hr - 0.4, 0.15 * Math.PI, 0.95 * Math.PI); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(hx - hr * 0.25, hy - hr * 0.3, hr * 0.28, 0, TAU); g.fill(); g.restore(); }
  }
  function frontArm(g, P, fill, light, shade, body, side, hx, hy) { limb(g, P, fill, light, shade, body, capsule(side * 13, -10.6, hx, hy, 3.6, 2.3, -0.1)); }
  function frontPose(g, P, fill, light, shade, kind, ph, body) {
    const hands = (a, b) => { frontArm(g, P, fill, light, shade, body, -1, a[0], a[1]); frontArm(g, P, fill, light, shade, body, 1, b[0], b[1]); };
    if (kind === 'zombie' || kind === 'grab') {                  // manos de zombi: por delante, con contorno y uñas
      const grab = kind === 'grab', b = 1.8 * Math.sin(grab ? ph * 2 : ph);
      for (const s of [-1, 1]) {
        const hx = s * (grab ? 21 + 0.6 * b : 17), hy = (grab ? -18 : -8) + s * b;
        g.lineCap = 'round'; g.strokeStyle = P.line; g.lineWidth = 8; g.beginPath(); g.moveTo(s * 13, -9); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = shade; g.lineWidth = 5.4; g.stroke();
        g.fillStyle = light; g.strokeStyle = P.line; g.lineWidth = 1.5; g.beginPath(); g.arc(hx, hy, 4.6, 0, TAU); g.fill(); g.stroke();
        g.strokeStyle = '#2a2233'; g.lineWidth = 1.3; for (const k of [-2.4, 0, 2.4]) { g.beginPath(); g.moveTo(hx + k, hy + 2.6); g.lineTo(hx + k * 1.15, hy + 6.4); g.stroke(); }
      }
    }
    else if (kind === 'clap') { const d = 2 + 5.5 * (0.5 + 0.5 * Math.cos(ph * 2)); hands([-d, -9.4], [d, -9.4]); }
    else if (kind === 'cheeks') hands([-12.6, -13.2], [12.6, -13.2]);
    else if (kind === 'chest') hands([-8, -8.2], [8, -8.2]);
    else if (kind === 'tummy') hands([-8.5, -7.4], [8.5, -7.4]);
    else if (kind === 'eat') {
      const up = 0.5 + 0.5 * Math.cos(ph * 2), y = -9.6 - up * 2.5; hands([-7.5, y], [7.5, y]);
      g.save(); g.translate(0, y - 0.2); g.fillStyle = '#e8b25c'; g.strokeStyle = '#8a5a22'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 4.2 * (1 - 0.18 * (1 - up)), 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#6a3f17';
      for (const [a, b] of [[-1.5, -1], [1.4, -1.6], [0.2, 1.5]]) { g.beginPath(); g.arc(a, b, 0.6, 0, TAU); g.fill(); } g.restore();
    }
  }

  function eye(g, P, x, y, w, h, lookX) {
    g.fillStyle = P.eye; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - w * 0.28 + (lookX || 0), y - h * 0.34, w * 0.4, 0, TAU); g.fill(); g.beginPath(); g.arc(x + w * 0.34, y + h * 0.42, w * 0.2, 0, TAU); g.fill();
  }
  const arc = (g, x, y, w, up, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + (up ? -w * 1.1 : w * 1.1), x + w, y); g.stroke(); };
  const smile = (g, col, y, w, d, lw) => { g.strokeStyle = col; g.lineWidth = lw || 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + d, w, y); g.stroke(); };
  function openMouth(g, P, y, w, h, tongue) {
    g.save(); g.fillStyle = '#7a2230'; g.strokeStyle = P.eye; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w, y - h * 0.15); g.quadraticCurveTo(0, y - h * 0.15 + h * 1.35, w, y - h * 0.15); g.quadraticCurveTo(0, y - h * 0.55, -w, y - h * 0.15); g.fill(); g.stroke();
    if (tongue) { g.save(); g.clip(); g.fillStyle = '#ff7f93'; g.beginPath(); g.ellipse(0, y + h * 0.55, w * 0.55, h * 0.42, 0, 0, TAU); g.fill(); g.restore(); } g.restore();
  }
  function faceDraw(g, P, face, f, ph, sin, cos, FM) {
    const E = P.eye, cheek = P.cheek;
    const cheeks = a => { g.fillStyle = cheek; g.globalAlpha = a == null ? 0.62 : a; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 13.2, -11.6, 3.6, 2.3, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; };
    const blink = f === 6, EX = 8, EY = -19.5;
    const happyEyes = (w) => { arc(g, -EX, EY + 1.2, w || 3.6, true, 1.9, E); arc(g, EX, EY + 1.2, w || 3.6, true, 1.9, E); };
    const closedEyes = () => { arc(g, -EX, EY + 0.8, 3.4, false, 1.8, E); arc(g, EX, EY + 0.8, 3.4, false, 1.8, E); };
    const chevrons = (lw) => { for (const s of [-1, 1]) { g.strokeStyle = E; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(s * EX - 3.6 * s, EY - 2.6); g.lineTo(s * EX + 2.4 * s, EY); g.lineTo(s * EX - 3.6 * s, EY + 2.6); g.stroke(); } };
    switch (face) {
      case 'idle': cheeks(); if (blink) { arc(g, -EX, EY + 1, 3.2, false, 1.7, E); arc(g, EX, EY + 1, 3.2, false, 1.7, E); } else { eye(g, P, -EX, EY, 3.5, 4.3, 0.2 * sin); eye(g, P, EX, EY, 3.5, 4.3, 0.2 * sin); } (FM && FM.idle === 'grump') ? (() => { g.strokeStyle = E; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12.2, EY - 5.4); g.lineTo(-4.4, EY - 3); g.moveTo(12.2, EY - 5.4); g.lineTo(4.4, EY - 3); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-2.8, -11.4); g.lineTo(2.8, -11.4); g.stroke(); })() : (FM && FM.idle === 'sadish') ? (() => { g.strokeStyle = E; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-3, -10.6); g.quadraticCurveTo(0, -13.6, 3, -10.6); g.stroke(); g.lineWidth = 1.3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4.2, EY - 6.6); g.lineTo(s * 11.6, EY - 5); g.stroke(); } })() : smile(g, E, -12.4, 2.8, 2.6, 1.5); break;
      case 'happy': cheeks(); happyEyes(); openMouth(g, P, -12.6, 4.2, 4.6, true); break;
      case 'sad': cheeks(0.35); eye(g, P, -EX, EY + 0.6, 3.5, 4.3); eye(g, P, EX, EY + 0.6, 3.5, 4.3); g.strokeStyle = E; g.lineWidth = 1.4; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4.2, EY - 7.6); g.lineTo(s * 11.8, EY - 5); g.stroke(); }
        g.lineWidth = 1.5; g.beginPath(); g.moveTo(-3, -10.5); g.quadraticCurveTo(0, -13.5, 3, -10.5); g.stroke(); break;
      case 'sleep': cheeks(0.5); closedEyes(); g.fillStyle = '#7a2230'; g.beginPath(); g.ellipse(0, -11.8, 1.5 + 0.5 * sin, 1.1 + 0.4 * sin, 0, 0, TAU); g.fill(); break;
      case 'eat': cheeks(); eye(g, P, -EX, EY, 3.4, 4.2); eye(g, P, EX, EY, 3.4, 4.2); if (f % 2) openMouth(g, P, -12.8, 3.2, 3.6, false); else smile(g, E, -12.6, 2.4, 2.4, 1.5); break;
      case 'angry': g.fillStyle = 'rgba(255,90,90,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 13, -12, 3.8, 2.4, 0, 0, TAU); g.fill(); } eye(g, P, -EX, EY + 0.8, 3.2, 3.5); eye(g, P, EX, EY + 0.8, 3.2, 3.5);
        g.strokeStyle = E; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12.6, EY - 6); g.lineTo(-4.2, EY - 2.2); g.moveTo(12.6, EY - 6); g.lineTo(4.2, EY - 2.2); g.stroke();
        g.lineWidth = 1.6; g.beginPath(); g.moveTo(-3.2, -10.2); g.quadraticCurveTo(0, -13.6, 3.2, -10.2); g.stroke(); break;
      case 'shock': cheeks(0.35); for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.strokeStyle = E; g.lineWidth = 1.3; g.beginPath(); g.ellipse(s * EX, EY, 4.6, 5.2, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = E; g.beginPath(); g.arc(s * EX + 0.2, EY + 0.4, 1.7, 0, TAU); g.fill(); }
        g.fillStyle = '#7a2230'; g.strokeStyle = E; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -11, 2.4, 3, 0, 0, TAU); g.fill(); g.stroke(); break;
      case 'sick': g.fillStyle = 'rgba(120,200,120,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 13, -12, 3.6, 2.2, 0, 0, TAU); g.fill(); }
        g.strokeStyle = E; g.lineWidth = 1.7; g.lineCap = 'round'; for (const s of [-1, 1]) { const x = s * EX, y = EY; g.beginPath(); g.moveTo(x - 2.8, y - 2.8); g.lineTo(x + 2.8, y + 2.8); g.moveTo(x + 2.8, y - 2.8); g.lineTo(x - 2.8, y + 2.8); g.stroke(); }
        g.beginPath(); g.moveTo(-4, -11); for (let i = 1; i <= 4; i++) g.lineTo(-4 + i * 2, -11 + (i % 2 ? -1.4 : 0.8)); g.stroke(); break;
      case 'hungry': cheeks(); eye(g, P, -EX, EY, 3.8, 4.8); eye(g, P, EX, EY, 3.8, 4.8); openMouth(g, P, -12.4, 4.6 + 0.4 * sin, 5.4 + 0.6 * sin, true); drop(g, 4.4, -9.4 + (f % 4) * 0.5, 0.9, 'rgba(150,215,255,.85)'); break;
      case 'bored': cheeks(0.45); for (const s of [-1, 1]) { eye(g, P, s * EX, EY + 0.8, 3.5, 4.1); g.save(); g.beginPath(); g.ellipse(s * EX, EY + 0.8, 3.5, 4.1, 0, 0, TAU); g.clip(); g.fillStyle = mixLid(P); g.fillRect(s * EX - 5, EY - 5, 10, 5.2); g.restore(); g.strokeStyle = E; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * EX - 3.8, EY + 0.2); g.lineTo(s * EX + 3.8, EY + 0.2); g.stroke(); }
        g.strokeStyle = E; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-2.6, -11.6); g.lineTo(2.6, -11.6); g.stroke(); break;
      case 'yawn': cheeks(); { const k = 0.5 + 0.5 * Math.sin(ph); chevrons(1.8); openMouth(g, P, -13.4, 3.4 + 1.6 * k, 4 + 4.6 * k, true); } break;
      case 'kiss': cheeks(0.8); happyEyes(3.4); g.fillStyle = '#e0526a'; g.beginPath(); g.ellipse(0, -11.8, 1.6, 1.3, 0, 0, TAU); g.fill(); break;
      case 'back': break;
      case 'zombie':
      case 'bite': {
        const bite = face === 'bite';
        for (const s of [-1, 1]) { g.fillStyle = 'rgba(70,50,90,.38)'; g.beginPath(); g.ellipse(s * EX, EY + 0.6, 5.6, 5.8, 0, 0, TAU); g.fill(); }    // ojeras
        g.fillStyle = '#f4f08a'; g.strokeStyle = E; g.lineWidth = 1.2; g.beginPath(); g.ellipse(-EX, EY, 4.6, 5, 0, 0, TAU); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(EX, EY + 0.8, 3.6, bite ? 3.8 : 3, 0, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = E; g.beginPath(); g.arc(-EX + 0.6 * sin, EY + 0.3, 1.3, 0, TAU); g.fill(); g.beginPath(); g.arc(EX - 0.5 * sin, EY + 1, 1.1, 0, TAU); g.fill();
        g.lineCap = 'round'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-12.6, EY - (bite ? 7.4 : 6)); g.lineTo(-4, EY - (bite ? 3.6 : 6.6)); g.moveTo(12.6, EY - (bite ? 7.4 : 4)); g.lineTo(4, EY - (bite ? 3.6 : 5.6)); g.stroke();
        g.lineWidth = 1; g.beginPath(); g.moveTo(5, -30); g.lineTo(13, -27); for (let i = 0; i < 4; i++) { g.moveTo(6.6 + i * 1.9, -31 + i * 0.7); g.lineTo(5.6 + i * 1.9, -27.8 + i * 0.7); } g.stroke();   // costura
        const h = bite ? 4.2 + 3.4 * Math.abs(Math.sin(ph * 2)) : 4, w = bite ? 7.4 : 5.6, top = -12.8;
        g.fillStyle = '#3b1830'; g.beginPath(); g.moveTo(-w, top); g.quadraticCurveTo(0, top - 1.6, w, top); g.quadraticCurveTo(0, top + h * 1.7, -w, top); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#fffbe6';                                                  // dientecitos
        for (const [x, d] of bite ? [[-4.6, 1], [-1.6, 1], [1.6, 1], [4.6, 1], [-2.8, -1], [2.8, -1]] : [[-2.6, 1], [2, 1], [0.2, -1]]) {
          const y = d > 0 ? top - 0.6 : top + h * 0.78; g.beginPath(); g.moveTo(x - 1.2, y); g.lineTo(x + 1.2, y); g.lineTo(x, y + d * (bite ? 3 : 2.4)); g.closePath(); g.fill(); }
        break;
      }
      case 'love': cheeks(0.8); { const s = 1 + 0.18 * Math.sin(ph * 2); for (const sd of [-1, 1]) heart(g, sd * EX, EY - 0.4, 1.35 * s, '#ff3f6c'); g.fillStyle = 'rgba(255,255,255,.8)'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * EX - 1.6, EY - 2.3, 0.7, 0, TAU); g.fill(); } openMouth(g, P, -12.4, 3, 3.2, true); } break;
      case 'dance': cheeks(); happyEyes(); openMouth(g, P, -12.6, 4, 4.4, true); break;
      case 'sing': cheeks(); happyEyes(3.4); openMouth(g, P, -12.4, 2.6 + Math.abs(sin), 3.4 + 2 * Math.abs(sin), true); break;
      case 'wave': cheeks(); happyEyes(); openMouth(g, P, -12.6, 4.2, 4.6, true); break;
      case 'clap': cheeks(); eye(g, P, -EX, EY, 3.4, 4.2); eye(g, P, EX, EY, 3.4, 4.2); openMouth(g, P, -12.8, 3.6, 4, true); break;
      case 'zen': cheeks(0.5); closedEyes(); smile(g, E, -12.4, 2.4, 2.4, 1.4); break;
      case 'laugh': cheeks(); chevrons(1.9); openMouth(g, P, -13, 5, 5.6, true); break;
    }
  }
  function fx(g, face, f, ph, sin, FM) {
    g.save(); const rise = f / 7;
    switch (face) {
      case 'sad': for (const s of [-1, 1]) drop(g, s * 12, -17 + ((f + (s > 0 ? 4 : 0)) % 8) * 1.1, 1.1, 'rgba(110,190,255,.9)'); break;
      case 'sleep': g.fillStyle = '#7aa7d8'; g.font = 'bold 8px sans-serif'; g.globalAlpha = 1 - rise * 0.6; g.fillText('z', 14 + rise * 5, -30 - rise * 7); g.font = 'bold 6px sans-serif'; g.fillText('z', 10 + rise * 3, -26 - rise * 4); g.globalAlpha = 1; break;
      case 'shock': g.translate(0, -(FM && FM.bang || 0) * (FM && FM.sy || 1) - 0); g.fillStyle = '#ffd62e'; g.strokeStyle = '#8a6a00'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-1.3, -46); g.lineTo(1.3, -46); g.lineTo(0.7, -39.5); g.lineTo(-0.7, -39.5); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -37.6, 1, 0, TAU); g.fill(); g.stroke(); break;
      case 'sick': drop(g, 15, -30 + (f % 4) * 1.2, 1.2, 'rgba(120,200,255,.9)'); g.fillStyle = 'rgba(120,170,80,.6)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-14 + i * 2.5, -36 - (f + i * 2) % 6 * 0.8, 1.2, 0, TAU); g.fill(); } break;
      case 'hungry': g.strokeStyle = '#3a6a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(15, -6); g.quadraticCurveTo(18, -9, 15, -11); g.stroke(); break;
      case 'kiss': { const k = f / 8; heart(g, 6 + k * 14, -13 - k * 14, 1.1 * (1 - k * 0.3), 'rgba(255,70,110,' + (1 - k * 0.7) + ')'); } break;
      case 'love': for (let i = 0; i < 4; i++) { const k = ((f / 8) + i / 4) % 1; heart(g, -16 + i * 11 + Math.sin(k * 6 + i) * 3, -26 - k * 18, 0.9 * (1 - k * 0.3), 'rgba(255,90,130,' + (1 - k) + ')'); } break;
      case 'dance': for (let i = 0; i < 2; i++) { const k = ((f / 8) + i / 2) % 1; note(g, (i ? 16 : -17) + Math.sin(k * 6) * 2, -24 - k * 16, 1.1, 'rgba(120,90,200,' + (1 - k * 0.8) + ')'); } break;
      case 'sing': for (let i = 0; i < 3; i++) { const k = ((f / 8) + i / 3) % 1; note(g, 14 + k * 8, -20 - k * 16 + Math.sin(k * 8) * 2, 1.15, 'rgba(70,120,210,' + (1 - k * 0.8) + ')'); } break;
      case 'zen': star(g, -17, -34 + sin, 2 + 0.6 * sin, 'rgba(255,230,120,.9)'); star(g, 17, -29 - sin, 1.5, 'rgba(255,230,120,.8)'); break;
      case 'laugh': for (const s of [-1, 1]) { drop(g, s * 14.5, -15 + (f % 4) * 1.3, 1.5, 'rgba(110,190,255,.9)'); drop(g, s * 15.5, -20 + ((f + 2) % 4) * 1.1, 1.1, 'rgba(110,190,255,.8)'); } break;
      case 'eat': if (f % 2) { g.fillStyle = '#d9a24f'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(-5 + i * 5, -3 + (f % 4) * 0.8, 0.8, 0, TAU); g.fill(); } } break;
    }
    g.restore();
  }
  /* pixelado ligero: se dibuja pequeño, se endurece el borde (alfa 0/1) y se reduce un poco la paleta; luego se amplía sin suavizar */
  const OFF = document.createElement('canvas');
  function drawPixel(g, o, k) {            // k: píxeles por unidad de dibujo (1.4 = pixelado suave, 1 = más grueso)
    k = k || 1.4; const W0 = Math.ceil(64 * k), H0 = Math.ceil(64 * k); if (OFF.width !== W0) { OFF.width = W0; OFF.height = H0; }
    const q = OFF.getContext('2d', { willReadFrequently: true }); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W0, H0); q.save(); q.translate(W0 / 2, H0 - 3 * k); q.scale(k, k); draw(q, o); q.restore();
    const im = q.getImageData(0, 0, W0, H0), d = im.data, lv = (o && o.levels) || 10;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 110) { d[i + 3] = d[i + 3] > 40 && d[i + 3] < 110 ? 0 : d[i + 3] ? 0 : 0; continue; } d[i + 3] = d[i + 3] > 200 ? 255 : 255; d[i] = Math.round(d[i] / lv) * lv; d[i + 1] = Math.round(d[i + 1] / lv) * lv; d[i + 2] = Math.round(d[i + 2] / lv) * lv; }
    q.putImageData(im, 0, 0); g.save(); g.imageSmoothingEnabled = false; g.drawImage(OFF, -W0 / 2 / k, -(H0 - 3 * k) / k, W0 / k, H0 / k); g.restore();
  }
  /** Hoja de Lima zombi para Lima Ruta: fila 0 caminando, fila 1 mordiendo (8 fotogramas de 64 px). null si la forma no existe. */
  function zombieSheet(form) {
    if (!FORMS[form]) return null;
    const cv = document.createElement('canvas'); cv.width = 8 * 64; cv.height = 2 * 64; const q = cv.getContext('2d', { willReadFrequently: true });
    ['zombie', 'bite'].forEach((face, r) => { for (let f = 0; f < 8; f++) { q.save(); q.translate(f * 64 + 32, r * 64 + 58); drawPixel(q, { face, f, form }, 1.4); q.restore(); } });
    return cv;
  }
  W.KAWAII = { zombieSheet, draw, drawPixel, PAL, FORMS, EGGP, H: { leafAt, sprout, petals, band, mix, DK, TAU },  EGG_FACES: ['idle', 'crack'], FACES: ['idle', 'happy', 'sad', 'sleep', 'eat', 'angry', 'shock', 'sick', 'hungry', 'bored', 'yawn', 'kiss', 'back', 'love', 'dance', 'sing', 'wave', 'clap', 'zen', 'laugh'] };
})(window);

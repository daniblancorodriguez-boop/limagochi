/* ==========================================================================
   LIMA RUTA · minijuego de disparos automáticos por una carretera (vertical 9:16).
   · Tu Limagochi (con casco azul) dispara solo; muévete arrastrando el dedo (o con ← →).
   · Los barriles llevan monedas, mejoras de arma, escudo o bomba. Con 10 monedas aparece el JEFE FINAL: al vencerlo (o morir) acaba la partida.
   · Monedas: máximo 30 de verdad al día (las que suman al juego principal); pasado el límite salen AZULES (virtuales: solo cuentan para llegar a 10).
   · Felicidad: +1 por moneda y un bonus grande al juntar las 10 (tope diario). Se entrega al juego principal por localStorage ('limaruta.pending').
   ========================================================================== */
(() => {
'use strict';
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 360, H = 640, HOR = 130, PY = H - 110;
const MAXG = 10, MAXD = 30, HAPPY_COIN = 1, HAPPY_BONUS = 20, HAPPY_DAY = 60;
const px = z => Math.pow(1 - z, 1.6), sy = z => HOR + (PY + 60 - HOR) * px(z), sc = z => 0.3 + 1.25 * px(z), sx = (x, z) => W / 2 + x * 150 * (0.35 + 0.65 * px(z));
const rnd = (a, b) => a + Math.random() * (b - a);
const ls = { get(k, d) { try { const v = localStorage.getItem('limaruta.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('limaruta.' + k, JSON.stringify(v)); } catch { /* */ } } };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
let daily = ls.get('daily', null); if (!daily || daily.d !== today()) { daily = { d: today(), gold: 0, h: 0 }; ls.set('daily', daily); }
/** Entrega al juego principal (se aplica al volver): monedas, felicidad, cansancio y partidas. */
function give(o) { const p = ls.get('pending', { c: 0, h: 0, e: 0, n: 0 }); ls.set('pending', { c: p.c + (o.c || 0), h: p.h + (o.h || 0), e: p.e + (o.e || 0), n: p.n + (o.n || 0) }); }
const happy = n => { const k = Math.max(0, Math.min(n, HAPPY_DAY - daily.h)); daily.h += k; ls.set('daily', daily); give({ h: k }); return k; };

/* sprites HD: hojas de 8 fotogramas de 64 px (fila 0 de frente, fila 12 de espaldas) */
const SH = {}; const sheet = name => { if (!SH[name]) { const im = new Image(); im.src = '../hd/' + name + '.png'; SH[name] = im; } return SH[name]; };
const me = ls.get('me', { sheet: 'limita', top: 12 });
const FALLBACK = ['rebelde', 'glotona', 'gominola', 'piruleta', 'estrella', 'guerrera', 'grunona'];
const POOL = (() => {
  let al = {}; try { al = (JSON.parse(localStorage.getItem('limagochi.v1') || '{}').meta || {}).album || {}; } catch { /* */ }
  const found = (window.KPILOTS || []).filter(p => al[p.id]).map(p => p.sheet);          // formas de otras clases ya descubiertas
  return FALLBACK.concat(found).filter(s => s !== me.sheet);
})();
const WEAP = ['', 'Disparo simple', 'Doble', 'Triple', 'Cuádruple', 'Rayo perforante'];

let S, tx = null;
function reset() { S = { x: 0, hp: 5, shield: 0, w: 1, coinsG: 0, t: 0, fire: 0, bul: [], bar: [], ene: [], coi: [], fx: [], txt: [], over: false, overT: 0, win: false, sp: .13, next: 0, wave: 0, kills: 0, flash: 0, msg: '', msgT: 0, boss: false, gotH: 0, sinceCoin: 0, goldRun: 0, saved: false }; }
reset();
const say = m => { S.msg = m; S.msgT = 2.2; };
const pop = (x, z, t, c = '#fff') => S.txt.push({ x, z, t, c, l: 1 });
const fx = (x, z, c, n = 6) => { for (let i = 0; i < n; i++) S.fx.push({ x, z, vx: rnd(-.5, .5), vz: rnd(-.2, .4), l: .5, c }); };
const pickSheet = () => POOL[Math.floor(Math.random() * Math.min(POOL.length, 3 + S.wave))];     // más variedad cuanto más avanzas

function spawn() {
  const n = S.wave++;
  const k = Math.min(22, 4 + Math.round(n * 1.6));
  for (let i = 0; i < k; i++) S.ene.push({ x: rnd(-.9, .9), z: 1.05 + rnd(0, .5), hp: 1 + Math.floor(n / 2.5), sh: pickSheet(), ph: rnd(0, 6), hit: 0 });
  if (n % 2 === 1 || n === 0) {
    const r = Math.random(); let kind = 'coin';
    if (n === 0) kind = 'weapon'; else if (S.sinceCoin >= 2) kind = 'coin'; else if (r < .3 && S.w < 5) kind = 'weapon'; else if (r < .45) kind = 'shield'; else if (r < .55 && n > 3) kind = 'bomb';
    S.sinceCoin = kind === 'coin' ? 0 : S.sinceCoin + 1;
    const hp = Math.round(14 + n * 6 + rnd(0, 10)); S.bar.push({ x: rnd(-.6, .6), z: 1.05, hp, max: hp, hit: 0, kind });
  }
}
function spawnBoss() {
  S.boss = true; S.ene.forEach(e => { e.dead = 1; fx(e.x, e.z, '#fff', 3); }); S.bar = S.bar.filter(b => b.kind === 'coin' && b.z < .7);
  const hp = 90 + S.w * 25; S.ene.push({ x: 0, z: 1.1, hp, max: hp, boss: 1, sh: POOL[POOL.length - 1 - Math.floor(Math.random() * Math.min(POOL.length, 4))], ph: 0, hit: 0 }); S.flash = .35; say('¡JEFE FINAL!');
}
function drop(x, z) {                                   // oro mientras queden monedas de hoy; después azules (virtuales, solo cuentan para las 10)
  const onField = S.coi.filter(c => !c.blue).length + 0;
  S.coi.push({ x: x + rnd(-.2, .2), z: z + rnd(-.03, .06), blue: daily.gold + onField >= MAXD });
}
function openBarrel(o) {
  fx(o.x, o.z, '#e6c88a', 14);
  if (o.kind === 'coin') { const need = MAXG - S.coinsG - S.coi.length; const k = Math.min(need, 3 + Math.floor(Math.random() * 3)); for (let i = 0; i < k; i++) drop(o.x, o.z); if (k <= 0) pop(o.x, o.z, 'vacío', '#ccc'); }
  if (o.kind === 'weapon') { S.w = Math.min(5, S.w + 1); pop(o.x, o.z, '¡' + WEAP[S.w] + '!', '#8fe9ff'); say('Arma mejorada: ' + WEAP[S.w]); }
  if (o.kind === 'shield') { S.shield = Math.min(2, S.shield + 1); pop(o.x, o.z, '🛡️ Escudo', '#9fd8ff'); }
  if (o.kind === 'bomb') { S.flash = .4; S.ene.forEach(e => { if (!e.boss) { e.dead = 1; S.kills++; fx(e.x, e.z, '#ff8a2a', 4); } else { e.hp = Math.max(1, e.hp - 30); e.hit = .2; } }); pop(o.x, o.z, '💣 ¡Bomba!', '#ffb300'); }
}
function finish(win) {
  if (S.over) return; S.over = true; S.overT = 0; S.win = win;
  give({ n: 1, e: 3 }); if (win) { S.gotH += happy(8); }
}
function hurt() { if (S.shield > 0) { S.shield--; fx(S.x, .1, '#9fd8ff', 8); return; } S.hp--; S.flash = .15; fx(S.x, .1, '#fff', 8); if (navigator.vibrate) try { navigator.vibrate(40); } catch { /* */ } if (S.hp <= 0) finish(false); }
function getCoin(c) {
  S.coinsG++; if (c.blue) pop(c.x, c.z, '+1 🔵', '#7fb8ff'); else { daily.gold++; ls.set('daily', daily); give({ c: 1 }); pop(c.x, c.z, '+1 🪙', '#ffd84d'); }
  S.gotH += happy(HAPPY_COIN);
  if (S.coinsG >= MAXG && !S.boss) { S.gotH += happy(HAPPY_BONUS); pop(S.x, .1, '¡10 monedas! 💛', '#ff9ab8'); spawnBoss(); }
}

function step(dt) {
  S.msgT -= dt; S.flash = Math.max(0, S.flash - dt);
  if (S.over) { S.overT += dt; return; }
  S.t += dt; const sp = S.sp * (1 + Math.min(.7, S.t / 140));
  if (tx !== null) S.x += (tx - S.x) * Math.min(1, dt * 12);
  if (keys.ArrowLeft) S.x -= dt * 1.6; if (keys.ArrowRight) S.x += dt * 1.6; S.x = Math.max(-.95, Math.min(.95, S.x));
  if (!S.boss) { S.next -= dt; if (S.next <= 0) { spawn(); S.next = Math.max(2.6, 4.4 - S.wave * .1); } }
  S.fire -= dt; if (S.fire <= 0) { S.fire = Math.max(.07, .2 - S.w * .025); for (const d of [[0], [0], [-.06, .06], [-.1, 0, .1], [-.13, -.04, .04, .13], [-.16, -.08, 0, .08, .16]][S.w]) S.bul.push({ x: S.x + d, z: .1, pierce: S.w === 5, dmg: S.w === 5 ? 2 : 1, hit: new Set() }); }
  S.bul.forEach(b => b.z += dt * (1.6 + S.w * .12)); S.bar.forEach(b => { b.z -= dt * sp * .8; b.hit = Math.max(0, b.hit - dt); });
  S.ene.forEach(e => { e.z -= dt * sp * (e.boss ? .3 : 1); e.ph += dt * 8; e.hit = Math.max(0, e.hit - dt); e.x += (S.x - e.x) * dt * (e.boss ? .1 : .22); });
  S.coi.forEach(c => { c.z -= dt * sp * .8; });
  S.bul.forEach(b => {
    for (const o of S.bar) if (!b.d && !b.hit.has(o) && Math.abs(b.x - o.x) < .2 && Math.abs(b.z - o.z) < .07) { b.hit.add(o); if (!b.pierce) b.d = 1; o.hp -= b.dmg; o.hit = .1; fx(o.x, o.z, '#c98f4a', 2); if (o.hp <= 0 && !o.dead) { o.dead = 1; openBarrel(o); } }
    if (!b.d) for (const e of S.ene) if (!e.dead && !b.hit.has(e) && Math.abs(b.x - e.x) < (e.boss ? .28 : .11) && Math.abs(b.z - e.z) < .06) {
      b.hit.add(e); if (!b.pierce) b.d = 1; e.hp -= b.dmg; e.hit = .1;
      if (e.hp <= 0) { e.dead = 1; S.kills++; fx(e.x, e.z, '#ffd84d', e.boss ? 30 : 5); if (e.boss) { pop(e.x, e.z, '¡Jefe derrotado!', '#ffd84d'); S.flash = .5; finish(true); } }
      if (!b.pierce) break;
    }
  });
  S.bul = S.bul.filter(b => !b.d && b.z < 1.2); S.bar = S.bar.filter(o => !o.dead && o.z > -.1);
  for (const e of S.ene) if (!e.dead && e.z < .1 && Math.abs(e.x - S.x) < (e.boss ? .3 : .16)) { if (!e.boss) e.dead = 1; else { e.z = .55; e.x = rnd(-.6, .6); } hurt(); }
  for (const o of S.bar) if (o.z < .1 && o.z > 0 && Math.abs(o.x - S.x) < .25 && !o.dead) { o.dead = 1; hurt(); }
  for (const c of S.coi) if (Math.abs(c.x - S.x) < .2 && c.z < .14 && c.z > 0 && S.coinsG < MAXG) { c.d = 1; getCoin(c); }
  S.ene = S.ene.filter(e => !e.dead && e.z > -.1); S.coi = S.coi.filter(c => !c.d && c.z > -.1);
  S.fx.forEach(f => { f.x += f.vx * dt; f.z += f.vz * dt; f.l -= dt; }); S.fx = S.fx.filter(f => f.l > 0); S.txt.forEach(t => { t.l -= dt; t.z += dt * .05; }); S.txt = S.txt.filter(t => t.l > 0);
  if (S.boss && !S.ene.length && !S.over) finish(true);
}

/* ------------------------------ dibujo ------------------------------ */
function road() {
  const gr = g.createLinearGradient(0, 0, 0, HOR + 20); gr.addColorStop(0, '#f3d9a8'); gr.addColorStop(1, '#d9b27c'); g.fillStyle = '#d9b27c'; g.fillRect(0, 0, W, H); g.fillStyle = gr; g.fillRect(0, 0, W, HOR + 20);
  const L = z => sx(-1.25, z), R = z => sx(1.25, z); g.fillStyle = '#8c8c95'; g.beginPath(); g.moveTo(L(1), sy(1)); g.lineTo(R(1), sy(1)); g.lineTo(R(-.2), sy(-.2)); g.lineTo(L(-.2), sy(-.2)); g.fill();
  for (const sd of [-1, 1]) { g.strokeStyle = '#e9e9ee'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx(sd * 1.15, 1), sy(1)); g.lineTo(sx(sd * 1.15, -.2), sy(-.2)); g.stroke(); g.strokeStyle = '#5a5a66'; g.lineWidth = 7; g.beginPath(); g.moveTo(sx(sd * 1.28, 1), sy(1)); g.lineTo(sx(sd * 1.28, -.2), sy(-.2)); g.stroke(); }
  const off = (S.t * S.sp * .8) % .14; for (const lx of [-.38, .38]) for (let z = -.14 + off; z < 1; z += .14) { const a = z, b = z + .07; g.fillStyle = '#f4f4f8'; g.beginPath(); g.moveTo(sx(lx, a) - 2 * sc(a), sy(a)); g.lineTo(sx(lx, a) + 2 * sc(a), sy(a)); g.lineTo(sx(lx, b) + 2 * sc(b), sy(b)); g.lineTo(sx(lx, b) - 2 * sc(b), sy(b)); g.fill(); }
}
const shadow = (x, z, r) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(sx(x, z) + 4 * sc(z), sy(z) + 2, r * sc(z), r * .35 * sc(z), 0, 0, 7); g.fill(); };
function lima(x, z, name, ph, hit, back, size, helmet) {
  const im = sheet(name), s = sc(z) * size, cell = 64 * s, X = sx(x, z), Y = sy(z); shadow(x, z, 16 * size);
  const bob = Math.abs(Math.sin(ph)) * -2 * s;
  if (im.complete && im.naturalWidth) {
    const fr = Math.floor(ph / 1.3) % 8, dx = X - cell / 2, dy = Y - cell * .9 + bob;
    if (hit) { g.save(); g.filter = 'brightness(3)'; }
    g.drawImage(im, (fr + 8) % 8 * 64, (back ? 12 : 0) * 64, 64, 64, dx, dy, cell, cell);
    if (hit) g.restore();
    if (helmet) { const top = dy + cell * (me.top || 12) / 64; g.fillStyle = '#2f6fd0'; g.beginPath(); g.ellipse(X, top + cell * .17, cell * .2, cell * .16, 0, Math.PI, 0); g.fill(); g.fillRect(X - cell * .23, top + cell * .15, cell * .46, cell * .045); g.fillStyle = '#7fb8ff'; g.fillRect(X - cell * .12, top + cell * .06, cell * .08, cell * .03); }
  } else { g.fillStyle = hit ? '#fff' : '#7fc65a'; g.beginPath(); g.ellipse(X, Y - 16 * s, 16 * s, 20 * s, 0, 0, 7); g.fill(); }
}
function barrel(o) {
  const X = sx(o.x, o.z), Y = sy(o.z), s = sc(o.z); shadow(o.x, o.z, 34); g.save(); g.translate(X, Y); g.scale(s, s); if (o.hit > 0) g.translate(rnd(-1, 1), 0);
  g.fillStyle = o.hit > 0 ? '#f6dcae' : '#b97a3c'; g.beginPath(); g.roundRect(-34, -56, 68, 56, 12); g.fill(); g.fillStyle = '#8f5a28'; for (const x of [-17, 0, 17]) g.fillRect(x - 1, -56, 2, 56); g.fillStyle = '#6d6d78'; g.fillRect(-35, -50, 70, 5); g.fillRect(-35, -12, 70, 5);
  g.font = '900 24px system-ui'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#222'; g.strokeText(o.hp, 0, -22); g.fillStyle = '#fff'; g.fillText(o.hp, 0, -22);
  g.font = '30px system-ui'; g.fillText({ coin: '🪙', weapon: '🔫', shield: '🛡️', bomb: '💣' }[o.kind], 0, -64);
  if (o.kind !== 'coin') { g.strokeStyle = o.kind === 'weapon' ? '#6df2c8' : o.kind === 'shield' ? '#9fd8ff' : '#ffb300'; g.lineWidth = 2.5; g.strokeRect(-20, -92, 40, 34); }
  g.restore();
}
function draw() {
  road(); const it = [];
  S.bar.forEach(o => it.push([o.z, () => barrel(o)]));
  S.ene.forEach(e => it.push([e.z, () => { lima(e.x, e.z, e.sh, e.ph, e.hit > 0, false, e.boss ? 2.6 : 1.3, false); if (e.boss) { const X = sx(e.x, e.z), Y = sy(e.z) - 64 * sc(e.z) * 2.2; g.fillStyle = '#000a'; g.fillRect(X - 40, Y, 80, 8); g.fillStyle = '#e0392f'; g.fillRect(X - 39, Y + 1, 78 * Math.max(0, e.hp) / e.max, 6); } }]));
  S.coi.forEach(c => it.push([c.z, () => { const X = sx(c.x, c.z), Y = sy(c.z) - 8 * sc(c.z), r = 9 * sc(c.z); shadow(c.x, c.z, 8); g.fillStyle = c.blue ? '#1f5fd0' : '#ffb300'; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.fillStyle = c.blue ? '#6fb2ff' : '#ffd84d'; g.beginPath(); g.arc(X, Y, r * .7, 0, 7); g.fill(); g.fillStyle = c.blue ? '#1f5fd0' : '#ffb300'; g.fillRect(X - r * .15, Y - r * .4, r * .3, r * .8); }]));
  it.sort((a, b) => b[0] - a[0]).forEach(i => i[1]());
  S.bul.forEach(b => { const X = sx(b.x, b.z), Y = sy(b.z) - 30 * sc(b.z), h = (b.pierce ? 40 : 26) * sc(b.z); g.strokeStyle = b.pierce ? '#c8f7ff' : '#8fe9ff'; g.lineWidth = (b.pierce ? 7 : 4) * sc(b.z); g.lineCap = 'round'; g.shadowColor = '#4cc9ff'; g.shadowBlur = 10; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - h); g.stroke(); g.shadowBlur = 0; });
  lima(S.x, .1, me.sheet, S.t * 9, false, true, 1, true);
  if (S.shield) { g.strokeStyle = '#9fd8ff'; g.lineWidth = 3; g.globalAlpha = .8; g.beginPath(); g.arc(sx(S.x, .1), sy(.1) - 30 * sc(.1), 34 * sc(.1), 0, 7); g.stroke(); g.globalAlpha = 1; }
  S.fx.forEach(f => { g.fillStyle = f.c; g.globalAlpha = Math.max(0, f.l * 2); const s = 4 * sc(f.z); g.fillRect(sx(f.x, f.z), sy(f.z) - 30 * sc(f.z), s, s); g.globalAlpha = 1; });
  g.textAlign = 'center'; g.font = '800 16px system-ui'; S.txt.forEach(t => { g.globalAlpha = Math.min(1, t.l * 2); const X = sx(t.x, t.z), Y = sy(t.z) - 80 * sc(t.z) - (1 - t.l) * 30; g.lineWidth = 4; g.strokeStyle = '#222'; g.strokeText(t.t, X, Y); g.fillStyle = t.c; g.fillText(t.t, X, Y); g.globalAlpha = 1; });
  if (S.flash > 0) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
  g.textAlign = 'left'; g.font = '800 16px system-ui'; g.lineWidth = 4; g.strokeStyle = '#222';
  const t1 = `${S.coinsG}/${MAXG} ${daily.gold >= MAXD ? '🔵' : '🪙'}`, t2 = `hoy ${Math.min(daily.gold, MAXD)}/${MAXD}`; g.strokeText(t1, 12, 26); g.fillStyle = '#ffd84d'; g.fillText(t1, 12, 26); g.font = '700 12px system-ui'; g.strokeText(t2, 12, 44); g.fillStyle = '#fff'; g.fillText(t2, 12, 44);
  g.textAlign = 'right'; g.font = '800 18px system-ui'; const hs = '♥'.repeat(Math.max(0, S.hp)); g.strokeText(hs, W - 12, 26); g.fillStyle = '#ff6b6b'; g.fillText(hs, W - 12, 26);
  g.font = '700 12px system-ui'; const w = S.boss ? `JEFE FINAL · ${WEAP[S.w]}` : `Oleada ${S.wave} · ${WEAP[S.w]}`; g.strokeText(w, W - 12, 44); g.fillStyle = '#fff'; g.fillText(w, W - 12, 44);
  g.textAlign = 'center'; g.font = '800 20px system-ui'; g.strokeText('✕', W / 2, 28); g.fillStyle = '#fffc'; g.fillText('✕', W / 2, 28);
  if (daily.gold >= MAXD && !S.over) { g.font = '700 12px system-ui'; g.fillStyle = '#9fd0ff'; g.strokeText('Monedas azules: virtuales (no suman dinero), sí felicidad', W / 2, 64); g.fillText('Monedas azules: virtuales (no suman dinero), sí felicidad', W / 2, 64); }
  if (S.msgT > 0) { g.textAlign = 'center'; g.font = '800 18px system-ui'; g.globalAlpha = Math.min(1, S.msgT); g.strokeText(S.msg, W / 2, 96); g.fillStyle = '#8fe9ff'; g.fillText(S.msg, W / 2, 96); g.globalAlpha = 1; }
  if (S.over) {
    g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 28px system-ui'; g.fillText(S.win ? '¡Ruta completada!' : '¡Fin de la ruta!', W / 2, H / 2 - 70);
    g.font = '700 16px system-ui'; g.fillText(`Oleada ${S.wave} · ${S.kills} Limagochis derrotados`, W / 2, H / 2 - 38); g.fillText(`Monedas: ${S.coinsG}/${MAXG}${daily.gold >= MAXD ? ' (azules)' : ''}`, W / 2, H / 2 - 14);
    g.fillStyle = '#ff9ab8'; g.fillText(`💛 +${S.gotH} de felicidad`, W / 2, H / 2 + 10);
    if (S.overT > .6) { btn(W / 2 - 110, H / 2 + 40, 220, 40, '🔁 Jugar otra vez', 'again'); btn(W / 2 - 110, H / 2 + 92, 220, 40, '← Volver al Limagochi', 'exit'); }
  }
}
const BT = {}; function btn(x, y, w, h, t, id) { BT[id] = [x, y, w, h]; g.fillStyle = '#ffd84d'; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.fillStyle = '#222'; g.font = '800 17px system-ui'; g.fillText(t, x + w / 2, y + 26); }

/* ------------------------------ entrada ------------------------------ */
const keys = {}; addEventListener('keydown', e => { keys[e.key] = 1; if (e.key === 'Escape') exit(); }); addEventListener('keyup', e => { keys[e.key] = 0; });
function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
const exit = () => { if (!S.over) finish(false); location.href = '../'; };
cv.addEventListener('pointerdown', e => {
  const [x, y] = pos(e);
  if (y < 40 && Math.abs(x - W / 2) < 30) { exit(); return; }
  if (S.over && S.overT > .6) { for (const id in BT) { const b = BT[id]; if (x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]) { if (id === 'exit') location.href = '../'; else { reset(); tx = null; } return; } } return; }
  tx = (x - W / 2) / 150;
});
cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') tx = (pos(e)[0] - W / 2) / 150; });
addEventListener('pagehide', () => { if (!S.over && S.t > 0) finish(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !S.over && S.t > 0) finish(false); });
let last = performance.now(); (function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; step(dt); draw(); requestAnimationFrame(loop); })(last);
window.__ruta = { S: () => S, daily: () => daily };
})();

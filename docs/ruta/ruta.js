/* ==========================================================================
   LIMA RUTA · minijuego de disparos automáticos por una carretera (vertical 9:16).
   · Tu Limagochi (con casco azul) dispara solo; muévete arrastrando el dedo (o con ← →).
   · Los barriles llevan monedas, mejoras de arma, escudo o bomba. Con 10 monedas aparece el JEFE FINAL: al vencerlo (o morir) acaba la partida.
   · Monedas: máximo 30 de verdad al día (las que suman al juego principal); pasado el límite salen AZULES (virtuales: solo cuentan para llegar a 10).
   · Felicidad: +1 por moneda y un bonus grande al juntar las 10 (sin tope diario: solo el dinero está limitado). Se entrega al juego principal por localStorage ('limaruta.pending').
   ========================================================================== */
(() => {
'use strict';
const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 360, H = 640, HOR = 130, PY = H - 110;
const DPR = Math.min(3, Math.max(2, window.devicePixelRatio || 2)); cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);   // lienzo nítido (2×)
const CURVE = -34;                                           // la vista está girada: el fondo de la carretera se desplaza a la izquierda
const MAXG = 10, MAXD = 30, HAPPY_COIN = 1, HAPPY_BONUS = 20;
const px = z => Math.pow(Math.max(0, 1 - z), 1.6), sy = z => HOR + (PY + 60 - HOR) * px(z), sc = z => 0.3 + 1.25 * px(z), cxz = z => W / 2 + CURVE * (1 - px(z)), lane = z => 150 * (0.35 + 0.65 * px(z)), sx = (x, z) => cxz(z) + x * lane(z);
const rnd = (a, b) => a + Math.random() * (b - a);
const ls = { get(k, d) { try { const v = localStorage.getItem('limaruta.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('limaruta.' + k, JSON.stringify(v)); } catch { /* */ } } };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
let daily = ls.get('daily', null); if (!daily || daily.d !== today()) { daily = { d: today(), gold: 0, h: 0 }; ls.set('daily', daily); }
/** Entrega al juego principal (se aplica al volver): monedas, felicidad, cansancio y partidas. */
function give(o) { const p = ls.get('pending', { c: 0, h: 0, e: 0, n: 0 }); ls.set('pending', { c: p.c + (o.c || 0), h: p.h + (o.h || 0), e: p.e + (o.e || 0), n: p.n + (o.n || 0) }); }
const happy = n => { const k = Math.max(0, n); daily.h += k; ls.set('daily', daily); give({ h: k }); return k; };

/* sprites HD: hojas de 8 fotogramas de 64 px (fila 0 de frente, fila 12 de espaldas) */
const SH = {}; const sheet = name => { if (!SH[name]) { try { const kc = window.KAWAII && KAWAII.sheet64 && KAWAII.sheet64(name); if (kc) return (SH[name] = kc); } catch { /* */ } const im = new Image(); im.src = '../hd/' + name + '.png'; SH[name] = im; } return SH[name]; };
const me = ls.get('me', { sheet: 'limita', top: 12 });
const FALLBACK = ['rebelde', 'glotona', 'gominola', 'piruleta', 'estrella', 'guerrera', 'grunona'];
const POOL = (() => {
  let al = {}; try { al = (JSON.parse(localStorage.getItem('limagochi.v1') || '{}').meta || {}).album || {}; } catch { /* */ }
  const found = (window.KPILOTS || []).filter(p => al[p.id]).map(p => p.sheet);          // formas de otras clases ya descubiertas
  return FALLBACK.concat(found).filter(s => s !== me.sheet);
})();
const WEAP = ['', 'Disparo simple', 'Doble', 'Triple', 'Cuádruple', 'Rayo perforante'];


/* sonido sintetizado (Web Audio): un disparo por cada bala de la ráfaga, explosiones, golpes y monedas */
let AC = null, NB = null;
function audio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { AC = null; }
}
['pointerdown', 'keydown', 'touchstart'].forEach(ev => addEventListener(ev, audio, { passive: true }));
function noise(t, dur, f0, f1, vol, type = 'lowpass') { const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain(); s.buffer = NB; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(fl).connect(gn).connect(AC.destination); s.start(t, Math.random()); s.stop(t + dur + .02); }
function tone(t, f0, f1, dur, vol, type = 'square') { const o = AC.createOscillator(), gn = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gn).connect(AC.destination); o.start(t); o.stop(t + dur + .02); }
/** n disparos a la vez: cada bala suena (ligeramente desafinada y desfasada para que se oiga más potente) */
function sfxShot(n) { if (!AC) return; const t0 = AC.currentTime; for (let i = 0; i < n; i++) { const t = t0 + Math.random() * .012, k = 1 + (Math.random() - .5) * .18; tone(t, 900 * k, 180 * k, .09, .035); noise(t, .06, 5000, 1200, .05, 'highpass'); } }
function sfxBoom(big) { if (!AC) return; const t = AC.currentTime; noise(t, big ? .75 : .4, big ? 1500 : 1000, 70, big ? .5 : .3); tone(t, big ? 120 : 160, 35, big ? .6 : .3, big ? .4 : .25, 'sine'); }
function sfxHit(wood) { if (!AC) return; const t = AC.currentTime; noise(t, .05, wood ? 900 : 3500, 400, .05, wood ? 'lowpass' : 'highpass'); }
function sfxCoin() { if (!AC) return; const t = AC.currentTime; tone(t, 988, 988, .07, .05); tone(t + .07, 1319, 1319, .16, .05); }
function sfxPower() { if (!AC) return; const t = AC.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(t + i * .06, f, f, .12, .05, 'triangle')); }
function sfxHurt() { if (!AC) return; const t = AC.currentTime; tone(t, 220, 70, .3, .12, 'sawtooth'); noise(t, .25, 800, 120, .2); }

let S, tx = null;
function reset() { S = { x: 0, hp: 5, shield: 0, w: 1, coinsG: 0, t: 0, fire: 0, bul: [], bar: [], ene: [], coi: [], fx: [], txt: [], over: false, overT: 0, win: false, sp: .13, next: 0, wave: 0, kills: 0, flash: 0, msg: '', msgT: 0, boss: false, gotH: 0, sinceCoin: 0, goldRun: 0, saved: false, scroll: 0, muz: 0, pf: [], rg: [], dec: initDec() }; }
function initDec() { const a = []; for (let i = 0; i < 14; i++) a.push({ x: (i % 2 ? 1 : -1) * rnd(1.9, 4.2), z: i / 14 * 1.1, k: Math.random() < .5 ? 0 : 1, s: rnd(.8, 1.35) }); return a; }
reset();
const say = m => { S.msg = m; S.msgT = 2.2; };
const pop = (x, z, t, c = '#fff') => S.txt.push({ x, z, t, c, l: 1 });
const fx = (x, z, c, n = 6) => { for (let i = 0; i < n; i++) S.fx.push({ x, z, vx: rnd(-.5, .5), vz: rnd(-.2, .4), h: rnd(18, 40), vh: rnd(40, 150), l: rnd(.3, .65), c }); };
const ring = (x, z, h, r0, r1, l, c, fill) => S.rg.push({ x, z, h, r0, r1, l, m: l, c, fill });
const puff = (x, z, n, c = '120,108,96') => { for (let i = 0; i < n; i++) { const l = rnd(.5, .9); S.pf.push({ x: x + rnd(-.05, .05), z, h: rnd(14, 40), vx: rnd(-.12, .12), vh: rnd(10, 40), l, m: l, r: rnd(7, 13), c }); } };
const hitFx = (x, z, wood) => { sfxHit(wood); ring(x, z, 30, 3, 15, .2, wood ? '255,190,80' : '255,240,200'); ring(x, z, 30, 1, 8, .12, '255,250,220', 1); fx(x, z, wood ? '#ffbf5a' : '#fff3b0', 4); };
const boom = (x, z, big) => { sfxBoom(big); ring(x, z, 28, 6, big ? 52 : 26, big ? .42 : .32, '255,150,30'); ring(x, z, 28, 2, big ? 34 : 18, .24, '255,236,160', 1); puff(x, z, big ? 6 : 3); fx(x, z, '#ffb347', big ? 16 : 7); fx(x, z, '#ffe9a0', big ? 8 : 3); };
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
  boom(o.x, o.z, true); fx(o.x, o.z, '#e6c88a', 14);
  if (o.kind === 'coin') { const need = MAXG - S.coinsG - S.coi.length; const k = Math.min(need, 3 + Math.floor(Math.random() * 3)); for (let i = 0; i < k; i++) drop(o.x, o.z); if (k <= 0) pop(o.x, o.z, 'vacío', '#ccc'); }
  if (o.kind !== 'coin' && o.kind !== 'bomb') sfxPower();
  if (o.kind === 'weapon') { S.w = Math.min(5, S.w + 1); pop(o.x, o.z, '¡' + WEAP[S.w] + '!', '#8fe9ff'); say('Arma mejorada: ' + WEAP[S.w]); }
  if (o.kind === 'shield') { S.shield = Math.min(2, S.shield + 1); pop(o.x, o.z, '¡Escudo!', '#9fd8ff'); }
  if (o.kind === 'bomb') { S.flash = .4; S.ene.forEach(e => { if (!e.boss) { e.dead = 1; S.kills++; boom(e.x, e.z, false); } else { e.hp = Math.max(1, e.hp - 30); e.hit = .2; } }); pop(o.x, o.z, '¡BOMBA!', '#ffb300'); }
}
function finish(win) {
  if (S.over) return; S.over = true; S.overT = 0; S.win = win;
  give({ n: 1, e: 3 }); S.gotH += happy(Math.min(6, 2 + Math.floor(S.kills / 4)));          // jugar da felicidad aunque no consigas monedas (más si derribas enemigos)
  if (win) { S.gotH += happy(8); }
}
function hurt() { sfxHurt(); if (S.shield > 0) { S.shield--; fx(S.x, .1, '#9fd8ff', 8); return; } S.hp--; S.flash = .15; fx(S.x, .1, '#fff', 8); if (navigator.vibrate) try { navigator.vibrate(40); } catch { /* */ } if (S.hp <= 0) finish(false); }
function getCoin(c) { sfxCoin();
  S.coinsG++; if (c.blue) pop(c.x, c.z, '+1', '#7fb8ff'); else { daily.gold++; ls.set('daily', daily); give({ c: 1 }); pop(c.x, c.z, '+1', '#ffd84d'); }
  S.gotH += happy(HAPPY_COIN);
  if (S.coinsG >= MAXG && !S.boss) { S.gotH += happy(HAPPY_BONUS); pop(S.x, .1, '¡10 monedas!', '#ff9ab8'); spawnBoss(); }
}

function step(dt) {
  S.msgT -= dt; S.flash = Math.max(0, S.flash - dt);
  if (S.over) { S.overT += dt; return; }
  S.t += dt; const sp = S.sp * (1 + Math.min(.7, S.t / 140)); S.scroll += dt * sp * .8; S.muz = Math.max(0, S.muz - dt);
  S.dec.forEach(d => { d.z -= dt * sp * .8; if (d.z < -.2) { d.z += 1.25; d.x = (Math.random() < .5 ? 1 : -1) * rnd(1.9, 4.2); d.k = Math.random() < .5 ? 0 : 1; d.s = rnd(.8, 1.35); } });
  if (tx !== null) S.x += (tx - S.x) * Math.min(1, dt * 12);
  if (keys.ArrowLeft) S.x -= dt * 1.6; if (keys.ArrowRight) S.x += dt * 1.6; S.x = Math.max(-.95, Math.min(.95, S.x));
  if (!S.boss) { S.next -= dt; if (S.next <= 0) { spawn(); S.next = Math.max(2.6, 4.4 - S.wave * .1); } }
  S.fire -= dt; if (S.fire <= 0) { S.fire = Math.max(.07, .2 - S.w * .025); S.muz = .07; const vol = [[0], [0], [-.06, .06], [-.1, 0, .1], [-.13, -.04, .04, .13], [-.16, -.08, 0, .08, .16]][S.w]; sfxShot(vol.length); for (const d of vol) S.bul.push({ x: S.x + d, z: .1, pierce: S.w === 5, dmg: S.w === 5 ? 2 : 1, hit: new Set() }); }
  S.bul.forEach(b => b.z += dt * (1.6 + S.w * .12)); S.bar.forEach(b => { b.z -= dt * sp * .8; b.hit = Math.max(0, b.hit - dt); });
  S.ene.forEach(e => { e.z -= dt * sp * (e.boss ? .3 : 1); e.ph += dt * 8; e.hit = Math.max(0, e.hit - dt); e.x += (S.x - e.x) * dt * (e.boss ? .1 : .22); });
  S.coi.forEach(c => { c.z -= dt * sp * .8; });
  S.bul.forEach(b => {
    for (const o of S.bar) if (!b.d && !b.hit.has(o) && Math.abs(b.x - o.x) < .2 && Math.abs(b.z - o.z) < .07) { b.hit.add(o); if (!b.pierce) b.d = 1; o.hp -= b.dmg; o.hit = .12; hitFx(b.x, o.z, true); if (o.hp <= 0 && !o.dead) { o.dead = 1; openBarrel(o); } }
    if (!b.d) for (const e of S.ene) if (!e.dead && !b.hit.has(e) && Math.abs(b.x - e.x) < (e.boss ? .28 : .11) && Math.abs(b.z - e.z) < .06) {
      b.hit.add(e); if (!b.pierce) b.d = 1; e.hp -= b.dmg; e.hit = .1; hitFx(b.x, e.z, false);
      if (e.hp <= 0) { e.dead = 1; S.kills++; boom(e.x, e.z, !!e.boss); if (e.boss) { pop(e.x, e.z, '¡Jefe derrotado!', '#ffd84d'); S.flash = .5; finish(true); } }
      if (!b.pierce) break;
    }
  });
  S.bul = S.bul.filter(b => !b.d && b.z < 1.2); S.bar = S.bar.filter(o => !o.dead && o.z > -.1);
  for (const e of S.ene) if (!e.dead && e.z < .1 && Math.abs(e.x - S.x) < (e.boss ? .3 : .16)) { if (!e.boss) e.dead = 1; else { e.z = .55; e.x = rnd(-.6, .6); } hurt(); }
  for (const o of S.bar) if (o.z < .1 && o.z > 0 && Math.abs(o.x - S.x) < .25 && !o.dead) { o.dead = 1; hurt(); }
  for (const c of S.coi) if (Math.abs(c.x - S.x) < .2 && c.z < .14 && c.z > 0 && S.coinsG < MAXG) { c.d = 1; getCoin(c); }
  S.ene = S.ene.filter(e => !e.dead && e.z > -.1); S.coi = S.coi.filter(c => !c.d && c.z > -.1);
  S.fx.forEach(f => { f.x += f.vx * dt; f.z += f.vz * dt - dt * sp * .8; f.h += f.vh * dt; f.vh -= 260 * dt; f.l -= dt; }); S.fx = S.fx.filter(f => f.l > 0);
  S.rg.forEach(r => { r.z -= dt * sp * .8; r.l -= dt; }); S.rg = S.rg.filter(r => r.l > 0); S.pf.forEach(f => { f.x += f.vx * dt; f.h += f.vh * dt; f.z -= dt * sp * .8; f.l -= dt; }); S.pf = S.pf.filter(f => f.l > 0); S.txt.forEach(t => { t.l -= dt; t.z += dt * .05; }); S.txt = S.txt.filter(t => t.l > 0);
  if (S.boss && !S.ene.length && !S.over) finish(true);
}

/* ------------------------------ dibujo ------------------------------ */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mix = (a, b, t) => `rgb(${a[0] + (b[0] - a[0]) * t | 0},${a[1] + (b[1] - a[1]) * t | 0},${a[2] + (b[2] - a[2]) * t | 0})`;
const SAND = [hex('#e9d08e'), hex('#dfc47e')], ASPH = [hex('#7a7d86'), hex('#73767f')], HAZE = hex('#f6e7c0'), CRED = hex('#d93a3a'), CWHT = hex('#f4f4f8'), WHITE = hex('#ffffff');
const KCOL = { coin: '#ffd24a', weapon: '#4fe8bd', shield: '#9fd8ff', bomb: '#ffa63a' };
const fade = z => clamp((1 - z) / .12, 0, 1);

/* iconos vectoriales (nada de emojis) */
function heartPath() { g.beginPath(); g.moveTo(0, .85); g.bezierCurveTo(-1.7, -.2, -.95, -1.35, 0, -.5); g.bezierCurveTo(.95, -1.35, 1.7, -.2, 0, .85); g.closePath(); }
function heart(x, y, s, on) {
  g.save(); g.translate(x, y); g.scale(s, s); heartPath();
  if (on) { const gr = g.createLinearGradient(0, -1.2, 0, 1); gr.addColorStop(0, '#ff8a8a'); gr.addColorStop(1, '#e0314b'); g.fillStyle = gr; g.fill(); g.lineWidth = .16; g.strokeStyle = '#7a1328'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-.62, -.5, .26, .15, -.6, 0, 7); g.fill(); }
  else { g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); g.lineWidth = .14; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); }
  g.restore();
}
function coinIc(x, y, r, blue) {
  const c = blue ? ['#cfe6ff', '#4f93e8', '#1b4aa0'] : ['#fff0a0', '#ffc21a', '#b87000'];
  const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, c[0]); gr.addColorStop(.6, c[1]); gr.addColorStop(1, c[2]);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = Math.max(1, r * .12); g.strokeStyle = c[2]; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, r * .1); g.beginPath(); g.arc(x, y, r * .66, 0, 7); g.stroke();
  g.fillStyle = c[2]; g.fillRect(x - r * .11, y - r * .36, r * .22, r * .72);
}
function gunIc(s) {
  g.save(); g.scale(s, s); g.lineJoin = 'round';
  const body = () => { g.beginPath(); g.moveTo(-26, -2); g.lineTo(-17, -4.5); g.lineTo(9, -4.5); g.lineTo(9, -7); g.lineTo(14, -7); g.lineTo(14, -3.5); g.lineTo(28, -3.5); g.lineTo(28, .5); g.lineTo(14, .5); g.lineTo(9, 3.2); g.lineTo(3, 3.2); g.lineTo(3, 14); g.lineTo(-3, 14); g.lineTo(-5, 3.2); g.lineTo(-11, 3.2); g.lineTo(-11, 9); g.lineTo(-16, 9); g.lineTo(-17, 3.2); g.lineTo(-26, 5.5); g.closePath(); };
  body(); g.fillStyle = '#35d9ab'; g.fill(); g.lineWidth = 2.4; g.strokeStyle = '#0a4a3a'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-14, -3.4, 22, 1.6); g.fillStyle = '#0a4a3a'; g.fillRect(16, -2.2, 10, 1.2); g.restore();
}
function shieldIc(s) {
  g.save(); g.scale(s, s); g.beginPath(); g.moveTo(0, -15); g.lineTo(12, -10); g.lineTo(12, 1); g.quadraticCurveTo(12, 11, 0, 16); g.quadraticCurveTo(-12, 11, -12, 1); g.lineTo(-12, -10); g.closePath();
  const gr = g.createLinearGradient(0, -15, 0, 16); gr.addColorStop(0, '#d6efff'); gr.addColorStop(1, '#3d8be0'); g.fillStyle = gr; g.fill(); g.lineWidth = 2.2; g.strokeStyle = '#1c4f94'; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-1.5, -11); g.lineTo(-1.5, 11); g.lineTo(-7, 3); g.lineTo(-7, -7); g.closePath(); g.fill(); g.restore();
}
function bombIc(s) {
  g.save(); g.scale(s, s); const gr = g.createRadialGradient(-4, -1, 1, 0, 3, 12); gr.addColorStop(0, '#6b6f80'); gr.addColorStop(1, '#14151c');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 3, 11.5, 0, 7); g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#05060a'; g.stroke();
  g.strokeStyle = '#d9b36a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(5, -7); g.quadraticCurveTo(9, -13, 14, -12); g.stroke();
  g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 2.6 : 6; g.lineTo(15 + Math.cos(a) * r, -12 + Math.sin(a) * r); } g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-4.5, -1, 3, 1.8, -.7, 0, 7); g.fill(); g.restore();
}
function icon(kind, x, y, s) {
  g.save(); g.translate(x, y);
  if (kind === 'coin') coinIc(0, 0, 12 * s, false); else if (kind === 'weapon') gunIc(.8 * s); else if (kind === 'shield') shieldIc(s); else bombIc(s);
  g.restore();
}

/* sombras con luz desde la izquierda: caen hacia la derecha */
const shadow = (x, z, r, a = .3) => {
  const X = sx(x, z), Y = sy(z), s = sc(z) * clamp((1 - z) / .12, .2, 1);
  g.save(); g.translate(X + r * .3 * s, Y); g.rotate(-.1);
  g.fillStyle = `rgba(60,36,8,${a * .8})`; g.beginPath(); g.ellipse(r * .45 * s, 0, r * 1.05 * s, r * .3 * s, 0, 0, 7); g.fill();
  g.fillStyle = `rgba(30,16,0,${a})`; g.beginPath(); g.ellipse(-r * .1 * s, 0, r * .62 * s, r * .2 * s, 0, 0, 7); g.fill(); g.restore();
};

/* carretera y arena como en Lima Kart (suelo en damero arena, asfalto gris, bordillo rojo y blanco) con perspectiva */
const MESAS = [[0, 10], [26, 22], [58, 30], [96, 24], [140, 40], [190, 26], [232, 34], [274, 20], [318, 30], [360, 12]];
function road() {
  const sk = g.createLinearGradient(0, 0, 0, HOR); sk.addColorStop(0, '#e6c48a'); sk.addColorStop(1, '#f6e7c0'); g.fillStyle = sk; g.fillRect(0, 0, W, HOR + 2);
  g.fillStyle = mix(hex('#d9b983'), HAZE, .35); g.beginPath(); g.moveTo(0, HOR); MESAS.forEach(([x, h]) => g.lineTo(x, HOR - h)); g.lineTo(W, HOR); g.closePath(); g.fill();
  g.fillStyle = mix(hex('#e8cf9d'), HAZE, .4); g.beginPath(); g.moveTo(0, HOR); MESAS.forEach(([x, h], i) => g.lineTo(x + 14, HOR - h * .55 - 3)); g.lineTo(W, HOR); g.closePath(); g.fill();
  const PR = PY + 60 - HOR, ph = S.scroll, RW = 1.15, RB = 1.27;
  for (let y = HOR; y < H; y += 2) {
    const p = (y + 1 - HOR) / PR, z = 1 - Math.pow(p, 1 / 1.6), u = 150 * (.35 + .65 * p), c = W / 2 + CURVE * (1 - p), f = Math.pow(clamp(1 - p, 0, 1), 2.3) * .85, h = 2.7;
    const band = Math.floor((z + ph) / .06) & 1, bandR = Math.floor((z + ph) / .045) & 1;
    // arena en damero
    const xl = c - RB * u, xr = c + RB * u;
    for (const side of [-1, 1]) {
      const a = side < 0 ? 0 : xr, b = side < 0 ? xl : W;
      if (b <= a) continue;
      const j0 = Math.floor((a - c) / (1.2 * u)), j1 = Math.floor((b - c) / (1.2 * u));
      for (let j = j0; j <= j1; j++) { const x0 = Math.max(a, c + j * 1.2 * u), x1 = Math.min(b, c + (j + 1) * 1.2 * u); if (x1 > x0) { g.fillStyle = mix(SAND[(band + j) & 1], HAZE, f); g.fillRect(x0, y, x1 - x0, h); } }
    }
    // bordillos rojo/blanco y asfalto
    g.fillStyle = mix(bandR ? CRED : CWHT, HAZE, f); g.fillRect(xl, y, (RB - RW) * u + .6, h); g.fillRect(c + RW * u - .6, y, (RB - RW) * u + .6, h);
    g.fillStyle = mix(ASPH[band], HAZE, f); g.fillRect(c - RW * u, y, 2 * RW * u, h);
    // rodadas, bordes y rayas discontinuas
    g.fillStyle = mix(hex('#656872'), HAZE, f); for (const lx of [-.78, .78]) g.fillRect(c + (lx - .17) * u, y, .34 * u, h);
    g.fillStyle = mix(WHITE, HAZE, f * .8); g.fillRect(c - (RW - .06) * u, y, .05 * u, h); g.fillRect(c + (RW - .11) * u, y, .05 * u, h);
    if ((Math.floor((z + ph) / .07) & 1) === 0) for (const lx of [-.38, .38]) g.fillRect(c + lx * u - .025 * u, y, .05 * u, h);
  }
  // valla lateral con postes y sombra sobre la arena
  const gx = 1.46, zs = []; for (let z = .99; z > -.18; z -= .04) zs.push(z);
  for (const sd of [-1, 1]) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(70,42,10,.3)'; g.beginPath(); zs.forEach((z, i) => { const X = sx(sd * gx, z) + 12 * sc(z), Y = sy(z) + 1; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.lineWidth = 5; g.stroke();
    const pts = zs.map(z => [sx(sd * gx, z), sy(z) - 14 * sc(z), sc(z)]);
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; g.strokeStyle = '#4b4f5e'; g.lineWidth = 4.2 * b[2]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = '#a9afc4'; g.lineWidth = 1.5 * b[2]; g.beginPath(); g.moveTo(a[0], a[1] - 1.4 * a[2]); g.lineTo(b[0], b[1] - 1.4 * b[2]); g.stroke(); }
  }
  for (let z = ((-ph) % .12 + .12) % .12 - .12; z < .98; z += .12) {
    if (z < -.15) continue;
    for (const sd of [-1, 1]) {
      const X = sx(sd * gx, z), Y = sy(z), s = sc(z);
      g.fillStyle = 'rgba(70,42,10,.32)'; g.beginPath(); g.moveTo(X - 3 * s, Y); g.lineTo(X + 3 * s, Y); g.lineTo(X + 22 * s, Y + 5 * s); g.lineTo(X + 15 * s, Y + 5 * s); g.closePath(); g.fill();
      g.fillStyle = '#3b3e4c'; g.fillRect(X - 3.2 * s, Y - 19 * s, 6.4 * s, 19 * s); g.fillStyle = '#7d8398'; g.fillRect(X - 3.2 * s, Y - 19 * s, 6.4 * s, 3 * s); g.fillStyle = '#5b5f72'; g.fillRect(X - 3.2 * s, Y - 19 * s, 2 * s, 19 * s);
    }
  }
}

/* decorado del desierto: rocas y cactus a los lados */
function deco(d) {
  const z = d.z, a = fade(z); if (a <= 0) return;
  const X = sx(d.x, z), Y = sy(z), s = sc(z) * d.s; g.save(); g.globalAlpha = a;
  shadow(d.x, z, 26 * d.s, .26);
  g.translate(X, Y); g.scale(s, s);
  if (d.k === 0) { // roca
    g.beginPath(); g.moveTo(-26, 0); g.lineTo(-22, -14); g.lineTo(-8, -26); g.lineTo(10, -24); g.lineTo(24, -10); g.lineTo(27, 0); g.closePath();
    const gr = g.createLinearGradient(-26, -26, 26, 0); gr.addColorStop(0, '#d8a56b'); gr.addColorStop(1, '#a56f3a'); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = '#6b4220'; g.stroke();
    g.fillStyle = 'rgba(255,230,170,.5)'; g.beginPath(); g.moveTo(-20, -13); g.lineTo(-8, -24); g.lineTo(4, -22); g.lineTo(-6, -14); g.closePath(); g.fill();
    g.fillStyle = 'rgba(80,44,16,.35)'; g.beginPath(); g.moveTo(10, -24); g.lineTo(24, -10); g.lineTo(27, 0); g.lineTo(12, 0); g.closePath(); g.fill();
  } else { // cactus
    const body = (x, y, w, h) => { g.beginPath(); g.roundRect(x, y, w, h, w / 2); };
    g.fillStyle = '#4e9a3f'; g.strokeStyle = '#25581f'; g.lineWidth = 2;
    body(-6, -44, 12, 44); g.fill(); g.stroke(); body(-18, -30, 8, 18); g.fill(); g.stroke(); g.fillRect(-14, -14, 10, 5); body(10, -36, 8, 16); g.fill(); g.stroke(); g.fillRect(4, -20, 10, 5);
    g.fillStyle = 'rgba(190,255,150,.4)'; g.fillRect(-4, -40, 2.2, 36); g.fillStyle = 'rgba(10,50,10,.3)'; g.fillRect(2.5, -40, 3, 38);
  }
  g.restore();
}

function lima(x, z, name, ph, hit, back, size, helmet) {
  const a = fade(z); if (a <= 0) return;
  const im = sheet(name), s = sc(z) * size, cell = 64 * s, X = sx(x, z), Y = sy(z); g.save(); g.globalAlpha = a; shadow(x, z, 17 * size, .34);
  const bob = Math.abs(Math.sin(ph)) * -2 * s;
  if (im.complete && im.naturalWidth) {
    const fr = Math.floor(ph / 1.3) % 8, dx = X - cell / 2, dy = Y - cell * .9 + bob;
    if (hit) { g.save(); g.filter = 'brightness(3)'; }
    g.drawImage(im, (fr + 8) % 8 * 64, (back ? 12 : 0) * 64, 64, 64, dx, dy, cell, cell);
    if (hit) g.restore();
    if (helmet) { const top = dy + cell * (me.top || 12) / 64; g.fillStyle = '#2f6fd0'; g.beginPath(); g.ellipse(X, top + cell * .17, cell * .2, cell * .16, 0, Math.PI, 0); g.fill(); g.fillRect(X - cell * .23, top + cell * .15, cell * .46, cell * .045); g.fillStyle = '#7fb8ff'; g.fillRect(X - cell * .12, top + cell * .06, cell * .08, cell * .03); }
  } else { g.fillStyle = hit ? '#fff' : '#7fc65a'; g.beginPath(); g.ellipse(X, Y - 16 * s, 16 * s, 20 * s, 0, 0, 7); g.fill(); }
  g.restore();
}

function barrelPath() {
  g.beginPath(); g.moveTo(-30, -52); g.bezierCurveTo(-39, -39, -39, -18, -30, -5); g.ellipse(0, -5, 30, 8, 0, Math.PI, 0, true);
  g.bezierCurveTo(39, -18, 39, -39, 30, -52); g.ellipse(0, -52, 30, 9, 0, 0, Math.PI, true); g.closePath();
}
function barrel(o) {
  const z = o.z, al = fade(z); if (al <= 0) return;
  const X = sx(o.x, z), Y = sy(z), s = sc(z), red = clamp(o.hit / .12, 0, 1), dmg = clamp(1 - o.hp / o.max, 0, 1);
  g.save(); g.globalAlpha = al; shadow(o.x, z, 36, .34);
  if (red > 0) { g.fillStyle = `rgba(255,50,30,${.3 * red})`; g.beginPath(); g.ellipse(X, Y, 44 * s, 11 * s, 0, 0, 7); g.fill(); }
  g.translate(X, Y); g.scale(s, s); if (o.hit > 0) g.translate(rnd(-1.4, 1.4), rnd(-.6, .6));
  barrelPath(); const gr = g.createLinearGradient(-36, 0, 36, 0); gr.addColorStop(0, '#80491b'); gr.addColorStop(.28, '#cf924d'); gr.addColorStop(.6, '#b87a38'); gr.addColorStop(1, '#6f3f16'); g.fillStyle = gr; g.fill();
  g.save(); barrelPath(); g.clip();
  g.strokeStyle = 'rgba(50,25,8,.38)'; g.lineWidth = 1.3; for (const x of [-20, -10, 0, 10, 20]) { g.beginPath(); g.moveTo(x * .9, -50); g.quadraticCurveTo(x * 1.28, -28, x * 1.02, -6); g.stroke(); }
  g.fillStyle = '#e0ac68'; g.beginPath(); g.ellipse(0, -52, 30, 9, 0, 0, 7); g.fill(); g.strokeStyle = '#8a5524'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -52, 24, 6.5, 0, 0, 7); g.stroke();
  for (const y of [-40, -15]) { g.strokeStyle = '#4a4e5e'; g.lineWidth = 6.5; g.beginPath(); g.ellipse(0, y, 36, 7, 0, .05, Math.PI - .05); g.stroke(); g.strokeStyle = '#a9afc4'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, y - 1.6, 36, 7, 0, .15, Math.PI - .15); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(-28, -52, 10, 50);
  const t = clamp(red * .62 + dmg * .22, 0, .8); if (t > 0) { g.fillStyle = `rgba(255,32,24,${t})`; g.fillRect(-48, -70, 96, 80); }
  g.restore();
  g.lineJoin = 'round'; g.lineWidth = 2.2; g.strokeStyle = '#2b1608'; barrelPath(); g.stroke();
  g.font = '900 25px system-ui'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#1c1208'; g.strokeText(o.hp, 0, -20); g.fillStyle = '#fff'; g.fillText(o.hp, 0, -20);
  const by = -90 + Math.sin(S.t * 3.4 + o.max) * 3, kc = KCOL[o.kind];
  g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.ellipse(0, -63, 17, 4, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(12,16,30,.72)'; g.beginPath(); g.arc(0, by, 22, 0, 7); g.fill();
  g.lineWidth = 3; g.strokeStyle = kc; g.globalAlpha = al * .35; g.beginPath(); g.arc(0, by, 25.5, 0, 7); g.stroke(); g.globalAlpha = al; g.beginPath(); g.arc(0, by, 22, 0, 7); g.stroke();
  icon(o.kind, 0, by, 1.05);
  g.restore();
}

function coinObj(c) {
  const z = c.z, al = fade(z); if (al <= 0) return;
  const X = sx(c.x, z), s = sc(z), Y = sy(z) - 16 * s - Math.abs(Math.sin(S.t * 4 + c.x * 9)) * 4 * s;
  g.save(); g.globalAlpha = al; shadow(c.x, z, 9, .28); g.translate(X, Y); g.scale(Math.max(.18, Math.abs(Math.cos(S.t * 5 + c.x * 9))) * s, s);
  coinIc(0, 0, 11, c.blue); g.restore();
}

/* efectos: disparos, impactos y explosiones */
function drawFx() {
  g.save();
  for (const b of S.bul) {
    const s = sc(b.z), X = sx(b.x, b.z), Y = sy(b.z) - 30 * s, L = (b.pierce ? 58 : 38) * s, w = (b.pierce ? 6.5 : 4) * s, col = b.pierce ? ['40,170,255', '235,250,255'] : ['255,110,0', '255,238,150'];
    const gr = g.createLinearGradient(X, Y, X, Y - L); gr.addColorStop(0, `rgba(${col[0]},0)`); gr.addColorStop(.7, `rgba(${col[0]},.75)`); gr.addColorStop(1, `rgba(${col[1]},1)`);
    g.lineCap = 'round'; g.strokeStyle = gr; g.lineWidth = w * 2.2; g.globalAlpha = .4; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - L); g.stroke();
    g.globalAlpha = 1; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - L); g.stroke();
    g.strokeStyle = `rgba(${col[1]},.95)`; g.lineWidth = w * .4; g.beginPath(); g.moveTo(X, Y - L * .35); g.lineTo(X, Y - L); g.stroke();
  }
  g.globalCompositeOperation = 'lighter';
  if (S.muz > 0) { const s = sc(.1), X = sx(S.x, .1), Y = sy(.1) - 36 * s, k = S.muz / .07, gr = g.createRadialGradient(X, Y, 0, X, Y, 14 * s * (1.3 - k * .3)); gr.addColorStop(0, 'rgba(255,240,180,.8)'); gr.addColorStop(.4, 'rgba(255,150,30,.4)'); gr.addColorStop(1, 'rgba(255,120,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, 16 * s, 0, 7); g.fill(); }
  for (const r of S.rg) {
    const t = 1 - r.l / r.m, s = sc(r.z), X = sx(r.x, r.z), Y = sy(r.z) - r.h * s, rad = (r.r0 + (r.r1 - r.r0) * Math.sqrt(t)) * s;
    if (r.fill) { const gr = g.createRadialGradient(X, Y, 0, X, Y, rad); gr.addColorStop(0, `rgba(${r.c},${(1 - t) * .55})`); gr.addColorStop(1, `rgba(${r.c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, rad, 0, 7); g.fill(); }
    else { g.strokeStyle = `rgba(${r.c},${(1 - t) * .95})`; g.lineWidth = (1 + 5 * (1 - t)) * s; g.beginPath(); g.arc(X, Y, rad, 0, 7); g.stroke(); }
  }
  for (const f of S.fx) { const s = sc(f.z), X = sx(f.x, f.z), Y = sy(f.z) - f.h * s, a = clamp(f.l * 3, 0, 1); g.fillStyle = f.c; g.globalAlpha = a; g.beginPath(); g.arc(X, Y, (1.4 + f.l * 2.4) * s, 0, 7); g.fill(); }
  g.restore();
  for (const f of S.pf) { const t = 1 - f.l / f.m, s = sc(f.z), X = sx(f.x, f.z), Y = sy(f.z) - f.h * s; g.fillStyle = `rgba(${f.c},${(1 - t) * .5})`; g.beginPath(); g.arc(X, Y, f.r * (1 + t * 1.6) * s, 0, 7); g.fill(); }
}

function glass(x, y, w, h, r = 12, a = .42) {
  g.fillStyle = `rgba(22,16,34,${a})`; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.stroke();
  const gr = g.createLinearGradient(0, y, 0, y + h * .5); gr.addColorStop(0, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.roundRect(x + 1, y + 1, w - 2, h * .5, r); g.fill();
}
const txt = (t, x, y, col, size = 16, w = 800, stroke = '#1a1224') => { g.font = `${w} ${size}px system-ui`; g.lineJoin = 'round'; g.lineWidth = Math.max(3, size * .24); g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
function hud() {
  g.textAlign = 'left';
  glass(10, 10, 108, 48, 14); coinIc(31, 28, 11, daily.gold >= MAXD);
  txt(`${S.coinsG}/${MAXG}`, 48, 32, daily.gold >= MAXD ? '#9fd0ff' : '#ffd84d', 18);
  g.font = '700 11px system-ui'; g.fillStyle = 'rgba(255,255,255,.82)'; g.fillText(`hoy ${Math.min(daily.gold, MAXD)}/${MAXD}`, 48, 49);
  // cerrar
  g.fillStyle = 'rgba(22,16,34,.5)'; g.beginPath(); g.arc(W / 2, 28, 16, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(W / 2 - 5, 23); g.lineTo(W / 2 + 5, 33); g.moveTo(W / 2 + 5, 23); g.lineTo(W / 2 - 5, 33); g.stroke();
  // vidas y escudos
  glass(W - 132, 10, 122, 30, 14); for (let i = 0; i < 5; i++) heart(W - 24 - i * 22, 26, 8.2, i < S.hp);
  for (let i = 0; i < S.shield; i++) { g.save(); g.translate(W - 148 - i * 22, 25); shieldIc(.8); g.restore(); }
  // arma y oleada
  const w = S.boss ? `JEFE FINAL · ${WEAP[S.w]}` : `Oleada ${S.wave} · ${WEAP[S.w]}`; g.font = '700 12px system-ui'; const tw = g.measureText(w).width, pw = tw + 42;
  glass(W - 10 - pw, 46, pw, 24, 12); g.save(); g.translate(W - 10 - pw + 18, 58); gunIc(.4); g.restore(); g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(w, W - 10 - pw + 32, 62);
  g.textAlign = 'center';
  if (daily.gold >= MAXD && !S.over) { const m = 'Monedas azules: virtuales (no suman dinero), sí felicidad'; g.font = '700 11px system-ui'; const mw = g.measureText(m).width + 22; glass(W / 2 - mw / 2, 76, mw, 22, 11, .5); g.fillStyle = '#9fd0ff'; g.fillText(m, W / 2, 91); }
  if (S.msgT > 0) { g.globalAlpha = Math.min(1, S.msgT); const m = S.msg; g.font = '800 16px system-ui'; const mw = g.measureText(m).width + 34; glass(W / 2 - mw / 2, 106, mw, 32, 16, .55); g.fillStyle = '#8fe9ff'; g.fillText(m, W / 2, 127); g.globalAlpha = 1; }
}

function draw() {
  road(); const it = [];
  S.dec.forEach(d => it.push([d.z, () => deco(d)]));
  S.bar.forEach(o => it.push([o.z, () => barrel(o)]));
  S.ene.forEach(e => it.push([e.z, () => { lima(e.x, e.z, e.sh, e.ph, e.hit > 0, false, e.boss ? 2.6 : 1.3, false); if (e.boss && fade(e.z) > 0) { const X = sx(e.x, e.z), Y = sy(e.z) - 64 * sc(e.z) * 2.2; g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(X - 42, Y, 84, 10, 5); g.fill(); const gr = g.createLinearGradient(0, Y, 0, Y + 8); gr.addColorStop(0, '#ff7a6b'); gr.addColorStop(1, '#d6281f'); g.fillStyle = gr; g.beginPath(); g.roundRect(X - 40, Y + 1.5, 80 * Math.max(0, e.hp) / e.max, 7, 3.5); g.fill(); } }]));
  S.coi.forEach(c => it.push([c.z, () => coinObj(c)]));
  it.sort((a, b) => b[0] - a[0]).forEach(i => i[1]());
  lima(S.x, .1, me.sheet, S.t * 9, false, true, 1, true);
  if (S.shield) { const X = sx(S.x, .1), Y = sy(.1) - 30 * sc(.1), r = 36 * sc(.1), gr = g.createRadialGradient(X, Y, r * .6, X, Y, r); gr.addColorStop(0, 'rgba(159,216,255,0)'); gr.addColorStop(1, 'rgba(159,216,255,.55)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(210,240,255,.85)'; g.lineWidth = 2; g.stroke(); }
  drawFx();
  g.textAlign = 'center'; S.txt.forEach(t => { g.globalAlpha = Math.min(1, t.l * 2); txt(t.t, sx(t.x, t.z), sy(t.z) - 100 * sc(t.z) - (1 - t.l) * 30, t.c, 16); g.globalAlpha = 1; });
  const vg = g.createRadialGradient(W / 2, H * .56, H * .3, W / 2, H * .56, H * .78); vg.addColorStop(0, 'rgba(40,20,0,0)'); vg.addColorStop(1, 'rgba(40,20,0,.3)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (S.flash > 0) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
  hud();
  if (S.over) {
    g.fillStyle = 'rgba(12,8,4,.6)'; g.fillRect(0, 0, W, H);
    const cx0 = 24, cw = W - 48, cy0 = H / 2 - 136, ch = 296;
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = 'rgba(28,20,42,.92)'; g.beginPath(); g.roundRect(cx0, cy0, cw, ch, 22); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(cx0, cy0, cw, ch, 22); g.stroke();
    const tg = g.createLinearGradient(0, cy0, 0, cy0 + 70); tg.addColorStop(0, S.win ? 'rgba(255,214,90,.28)' : 'rgba(255,110,110,.22)'); tg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = tg; g.beginPath(); g.roundRect(cx0 + 1, cy0 + 1, cw - 2, 70, 21); g.fill();
    g.textAlign = 'center'; txt(S.win ? '¡Ruta completada!' : '¡Fin de la ruta!', W / 2, cy0 + 46, S.win ? '#ffd84d' : '#fff', 27, 800);
    g.font = '600 15px system-ui'; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillText(`Oleada ${S.wave} · ${S.kills} Limagochis derrotados`, W / 2, cy0 + 76);
    const mt = `${S.coinsG}/${MAXG}${daily.gold >= MAXD ? ' (azules)' : ''}`, ht = `+${S.gotH} de felicidad`; g.font = '800 17px system-ui';
    const w1 = g.measureText(mt).width, w2 = g.measureText(ht).width;
    coinIc(W / 2 - w1 / 2 - 16, cy0 + 105, 10, daily.gold >= MAXD); g.textAlign = 'left'; g.fillStyle = '#ffd84d'; g.fillText(mt, W / 2 - w1 / 2 + 2, cy0 + 111);
    heart(W / 2 - w2 / 2 - 14, cy0 + 136, 8, true); g.fillStyle = '#ff9ab8'; g.fillText(ht, W / 2 - w2 / 2 + 2, cy0 + 142); g.textAlign = 'center';
    if (S.overT > .6) { btn(W / 2 - 112, H / 2 + 36, 224, 46, 'Jugar otra vez', 'again', 1); btn(W / 2 - 112, H / 2 + 92, 224, 46, 'Volver al Limagochi', 'exit', 0); }
  }
}
const BT = {};
function btn(x, y, w, h, t, id, primary) {
  BT[id] = [x, y, w, h]; g.save();
  g.fillStyle = primary ? '#b8700a' : '#262a40'; g.beginPath(); g.roundRect(x, y + 4, w, h, 14); g.fill();
  const gr = g.createLinearGradient(0, y, 0, y + h); if (primary) { gr.addColorStop(0, '#ffe27a'); gr.addColorStop(1, '#ffb52e'); } else { gr.addColorStop(0, '#656b92'); gr.addColorStop(1, '#474d72'); }
  g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.strokeStyle = primary ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.25)'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = primary ? '#3a2300' : '#fff'; g.font = '800 17px system-ui'; g.textAlign = 'left'; const tw = g.measureText(t).width, x0 = x + w / 2 - tw / 2 + 12, cy = y + h / 2;
  g.beginPath(); if (id === 'again') { g.moveTo(x0 - 26, cy - 7); g.lineTo(x0 - 26, cy + 7); g.lineTo(x0 - 13, cy); g.closePath(); g.fill(); } else { g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.moveTo(x0 - 15, cy - 7); g.lineTo(x0 - 24, cy); g.lineTo(x0 - 15, cy + 7); g.stroke(); }
  g.fillText(t, x0, cy + 6); g.restore(); g.textAlign = 'center';
}

/* ------------------------------ entrada ------------------------------ */
const keys = {}; addEventListener('keydown', e => { keys[e.key] = 1; if (e.key === 'Escape') exit(); }); addEventListener('keyup', e => { keys[e.key] = 0; });
function pos(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
const exit = () => { if (!S.over) finish(false); location.href = '../'; };
cv.addEventListener('pointerdown', e => {
  const [x, y] = pos(e);
  if (y < 40 && Math.abs(x - W / 2) < 30) { exit(); return; }
  if (S.over && S.overT > .6) { for (const id in BT) { const b = BT[id]; if (x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]) { if (id === 'exit') location.href = '../'; else { reset(); tx = null; } return; } } return; }
  tx = (x - cxz(.1)) / lane(.1);
});
cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') tx = (pos(e)[0] - cxz(.1)) / lane(.1); });
addEventListener('pagehide', () => { if (!S.over && S.t > 0) finish(false); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !S.over && S.t > 0) finish(false); });
let last = performance.now(); (function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; step(dt); draw(); requestAnimationFrame(loop); })(last);
window.__ruta = { S: () => S, daily: () => daily };
})();

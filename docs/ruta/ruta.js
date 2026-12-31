/* ==========================================================================
   LIMA RUTA · minijuego de disparos automáticos por una carretera (vertical 9:16).
   · Carretera posapocalíptica: tu Limagochi (con casco azul) dispara solo a las Limas zombis, que intentan morderlo.
   · Muévete arrastrando el dedo (o con ← →).
   · Los barriles llevan monedas, mejoras de arma, escudo o bomba.
   · Las armas van en escalera (un barril = un nivel, no se pierde): del disparo simple al rayo perforante y al final (nivel 6) se le SUMA el rayo eléctrico.
   · Los zombis empujan barricadas que les hacen de escudo: hay que romperlas para poder matarlos (o esquivarlas).
   · Según avanzas salen monstruos nuevos. Tras 15 oleadas aparece el JEFE FINAL (haya o no 10 monedas), con tres fases: al vencerlo (o morir) acaba la partida.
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
/* Limas zombis: cada partida salen varios tipos de todas las clases (hojas dibujadas por código, kawaii.js) */
const CLS = {}; (window.KPILOTS || []).forEach(p => { CLS[p.id] = p.cls; });
const clsOf = id => CLS[id] || 'nature';
const GROUPS = (() => { const by = {}; Object.keys((window.KAWAII && KAWAII.FORMS) || {}).filter(id => !/egg|baby/.test(id)).forEach(id => (by[clsOf(id)] = by[clsOf(id)] || []).push(id)); return by; })();
const ZS = {}; const zsheet = id => (id in ZS ? ZS[id] : (ZS[id] = window.KAWAII && KAWAII.zombieSheet ? KAWAII.zombieSheet(id) : null));
const WS = {}; const flash = (id, im) => { if (!WS[id]) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(0, 0, c.width, c.height); WS[id] = c; } return WS[id]; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pickTypes = () => shuffle(Object.keys(GROUPS)).flatMap(c => shuffle(GROUPS[c]).slice(0, 2).map((id, i) => ({ id, i }))).sort((a, b) => a.i - b.i).map(o => o.id);   // primero uno de cada clase
/* escalera de armas: cada nivel hace más daño que el anterior (1-5 mejoran el disparo; el 6, el máximo, le suma el rayo eléctrico) */
const WEAP = ['', 'Disparo simple', 'Doble', 'Triple', 'Cuádruple', 'Rayo perforante', 'Rayo eléctrico'];
const MAXW = WEAP.length - 1;
const EXTRA_GUN = { 6: 'zap' };                                              // arma que se añade al llegar a ese nivel
const RATE = { zap: .4 };
const DPS = [0, 6, 13, 24, 40, 80, 108];                      // orientativo: la vida del jefe va en proporción
/* monstruos: oleada (contando desde 0) en la que aparece cada uno, vida y velocidad */
const MON = { bug: { n: '¡Escarabajos veloces!', from: 2, hp: () => 1, v: 1.75 }, bat: { n: '¡Murciélagos mutantes!', from: 4, hp: n => 1 + Math.floor(n / 4), v: 1.25 },
  spit: { n: '¡Babosas escupidoras!', from: 6, hp: n => 3 + Math.floor(n / 3), v: .9 }, boomer: { n: '¡Sapos explosivos! Revientan a los de al lado', from: 8, hp: n => 3 + Math.floor(n / 3), v: .85 },
  brute: { n: '¡Ogro de chatarra!', from: 10, hp: n => 10 + Math.round(n * 1.5), v: .6 } };
const BOSS_WAVE = 15;                                                       // la partida tiene 15 oleadas; después llega el jefe, haya o no 10 monedas
const HARD = 1.15;                                                           // dureza por oleada (vida y velocidad)
const HORDE = 1.5;                                                          // desde el arma nivel 4, más zombis
const WALL_FROM = 4;                                                        // desde esta oleada los zombis empujan barricadas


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
function sfxRoar() { if (!AC) return; const t = AC.currentTime; tone(t, 150, 45, .9, .2, 'sawtooth'); tone(t + .05, 95, 38, .9, .18, 'square'); noise(t, .8, 500, 90, .22); }
function sfxZap() { if (!AC) return; const t = AC.currentTime; tone(t, 1400, 200, .12, .06, 'sawtooth'); noise(t, .1, 7000, 2500, .07, 'highpass'); }
function sfxChomp() { if (!AC) return; const t = AC.currentTime; for (const d of [0, .14]) { noise(t + d, .07, 1400, 300, .12); tone(t + d, 190, 80, .08, .08, 'square'); } }
function sfxHurt() { if (!AC) return; const t = AC.currentTime; tone(t, 220, 70, .3, .12, 'sawtooth'); noise(t, .25, 800, 120, .2); }

let S, tx = null;
function reset() { S = { x: 0, hp: 5, shield: 0, w: 1, coinsG: 0, t: 0, fire: 0, bul: [], bar: [], ene: [], coi: [], fx: [], txt: [], over: false, overT: 0, win: false, sp: .13, next: 0, wave: 0, kills: 0, flash: 0, msg: '', msgT: 0, boss: false, gotH: 0, cd: {}, arcs: [], walls: [], waves: [], seen: {}, got10: false, sinceCoin: 0, goldRun: 0, saved: false, scroll: 0, muz: 0, pf: [], rg: [], rocks: [], shake: 0, dec: initDec(), types: pickTypes() }; S.types.forEach(zsheet); }
function initDec() { const a = []; for (let i = 0; i < 14; i++) a.push({ x: (i % 2 ? 1 : -1) * rnd(1.9, 4.2), z: i / 14 * 1.1, k: Math.floor(Math.random() * 4), s: rnd(.8, 1.35) }); return a; }
reset();
const say = m => { S.msg = m; S.msgT = 2.2; };
const pop = (x, z, t, c = '#fff') => S.txt.push({ x, z, t, c, l: 1 });
const fx = (x, z, c, n = 6) => { for (let i = 0; i < n; i++) S.fx.push({ x, z, vx: rnd(-.5, .5), vz: rnd(-.2, .4), h: rnd(18, 40), vh: rnd(40, 150), l: rnd(.3, .65), c }); };
const ring = (x, z, h, r0, r1, l, c, fill) => S.rg.push({ x, z, h, r0, r1, l, m: l, c, fill });
const puff = (x, z, n, c = '120,108,96') => { for (let i = 0; i < n; i++) { const l = rnd(.5, .9); S.pf.push({ x: x + rnd(-.05, .05), z, h: rnd(14, 40), vx: rnd(-.12, .12), vh: rnd(10, 40), l, m: l, r: rnd(7, 13), c }); } };
let lastHit = -1;
const hitFx = (x, z, wood) => { if (S.t - lastHit < .07 && S.t >= lastHit) return; lastHit = S.t; sfxHit(wood); ring(x, z, 30, 3, 15, .2, wood ? '255,190,80' : '255,240,200'); ring(x, z, 30, 1, 8, .12, '255,250,220', 1); fx(x, z, wood ? '#ffbf5a' : '#fff3b0', 4); };
const boom = (x, z, big) => { sfxBoom(big); ring(x, z, 28, 6, big ? 52 : 26, big ? .42 : .32, '255,150,30'); ring(x, z, 28, 2, big ? 34 : 18, .24, '255,236,160', 1); puff(x, z, big ? 6 : 3); fx(x, z, '#ffb347', big ? 16 : 7); fx(x, z, '#ffe9a0', big ? 8 : 3); };
const pickType = () => S.types[Math.floor(Math.random() * Math.min(S.types.length, 4 + S.wave))] || 'child_good';     // más variedad cuanto más avanzas

function addMon(kind, x, z, n) { const m = MON[kind], d = n * HARD, hp = Math.round(m.hp(d) * (1 + d * d * .006) * (METAL_WALL[S.w] ? METAL_MON : 1)), v = m.v * (1 + d * .01); S.ene.push({ x, z, hp, max: hp, mon: kind, v, ph: rnd(0, 6), hit: 0, cls: 'nature', shots: 0, cd: rnd(.4, 1.2) }); }
/* blindados de metal: aparecen con el arma 5 y 6. Aguantan mucho más y paran hasta las balas perforantes */
const METAL_SHARE = { 5: .25, 6: .5 };                                      // parte de los zombis que salen blindados
const METAL_HP = { 5: 2, 6: 3.2 };                                        // vida de un zombi blindado
const METAL_WALL = { 5: 1.7, 6: 2.8 };                                      // vida de una barricada de metal
const METAL_MON = 1.6;                                                      // vida extra de los monstruos
/** barricada empujada por zombis: mientras aguanta, los de detrás no reciben daño */
function addWall(n, x) {
  const d = n * HARD, hp = Math.round(14 + d * d * .36), steel = !!METAL_WALL[S.w], w = { x, z: 1.14, hw: .36, hp: Math.round(hp * (METAL_WALL[S.w] || 1)), hit: 0, metal: steel };
  w.max = w.hp; S.walls.push(w);
  for (const off of [-.22, 0, .22]) { const id = pickType(); S.ene.push({ x: x + off, off, wall: w, z: w.z + .07, metal: steel, hp: Math.round((1 + Math.floor(d * .3 + d * d * .02)) * (steel ? METAL_HP[S.w] : 1)), sh: id, cls: clsOf(id), v: 1, ph: rnd(0, 6), hit: 0 }); }
}
function freeCrew(w) { for (const e of S.ene) if (e.wall === w) e.wall = null; }
function dmgWall(w, dmg) {
  if (w.dead) return; w.hp -= dmg; w.hit = .12; hitFx(w.x, w.z, true);
  if (w.hp <= 0) { w.dead = 1; freeCrew(w); boom(w.x, w.z, true); puff(w.x, w.z, 6, '150,120,90'); pop(w.x, w.z, '¡Barricada rota!', '#ffd9a0'); }
}
function spawn() {
  const n = S.wave++;
  const extra = n < MON.bug.from ? 0 : Math.min(7, Math.floor(n / 2)), k = Math.max(4, Math.min(26, 5 + Math.round(n * 1.05)) - extra), crowd = S.w >= 4 ? Math.round(k * HORDE) : k, d = n * HARD;
  for (let i = 0; i < crowd; i++) { const id = pickType(), c = clsOf(id), metal = Math.random() < (METAL_SHARE[S.w] || 0); S.ene.push({ x: rnd(-.9, .9), z: 1.05 + rnd(0, .5), metal, hp: Math.round((1 + Math.floor(d * .3 + d * d * .034) + (c === 'rock' ? 1 : 0)) * (metal ? METAL_HP[S.w] : 1)), sh: id, cls: c, v: (metal ? .9 : 1) * (c === 'fire' ? 1.15 : c === 'rock' ? .92 : 1) * (1 + d * .014), ph: rnd(0, 6), hit: 0 }); }      // Roca aguanta más; Fuego corre más
  const open = Object.keys(MON).filter(m => n >= MON[m].from), fresh = open.find(m => !S.seen[m]);
  let brutes = 0;
  for (let i = 0; i < extra; i++) {
    let kind = i === 0 && fresh ? fresh : open[Math.floor(Math.random() * open.length)];
    if (kind === 'brute' && brutes++) kind = 'bug';
    addMon(kind, rnd(-.8, .8), 1.1 + rnd(0, .5), n);
  }
  if (fresh) { S.seen[fresh] = 1; say(MON[fresh].n); }
  if (METAL_SHARE[S.w] && !S.seen.metal) { S.seen.metal = 1; say('¡Vienen blindados de metal!'); }
  // barricadas: cada tres oleadas al principio, cada dos después; al final, a veces dos a la vez
  if (n >= WALL_FROM && (n - WALL_FROM) % 2 === 0) {
    const x = [-.55, 0, .55][Math.floor(Math.random() * 3)];
    addWall(n, x); if (n >= 10 && x) addWall(n, -x);                        // dos: solo queda libre el centro
    if (!S.seen.wall) { S.seen.wall = 1; say('¡Barricada! Rómpela para darles'); }
  }
  const side = Math.random() < .5 ? -1 : 1, barrel = (kind, x, z, hp) => S.bar.push({ x, z, hp, max: hp, hit: 0, kind });
  const upgrading = S.w + S.bar.filter(b => b.kind === 'weapon').length < MAXW;
  const behind = S.w < Math.floor((n + 1) / 3);                                    // si se te escapan barriles, hay otro en la oleada siguiente
  if (upgrading && (n === 0 || n % 3 === 2 || behind)) barrel('weapon', side * rnd(.35, .65), 1.05, Math.round(8 + n * 3.5));
  let kind = null;
  if (n % 2 === 1) kind = S.coinsG < MAXG ? 'coin' : n % 10 === 5 ? 'shield' : n % 10 === 9 ? 'bomb' : null;
  else if (!upgrading) kind = S.coinsG < MAXG ? 'coin' : n % 8 === 0 ? 'shield' : null;
  else if (n >= 4 && n % 3 !== 0 && Math.random() < .25) kind = Math.random() < .35 ? 'shield' : 'bomb';
  if (kind) barrel(kind, -side * rnd(.35, .65), 1.25, Math.round(14 + n * 6 + rnd(0, 10)));
}
function spawnBoss() {
  S.boss = true; S.ene.forEach(e => { e.dead = 1; fx(e.x, e.z, '#fff', 3); }); S.bar = S.bar.filter(b => b.kind === 'coin' && b.z < .7);
  const hp = 300 + 36 * DPS[S.w]; S.ene.push({ x: 0, z: 1.1, hp, max: hp, boss: 1, ph: 0, hit: 0, t: 0, atk: 2.2, lunge: 0, rage: false, chomp: 0 }); S.flash = .35; S.shake = .8; say('¡LA LIMA MONSTRUO!'); sfxRoar();
  S.rocks = []; S.waves = []; S.walls = [];
}
function drop(x, z) {                                   // oro mientras queden monedas de hoy; después azules (virtuales, solo cuentan para las 10)
  const onField = S.coi.filter(c => !c.blue).length + 0;
  S.coi.push({ x: x + rnd(-.2, .2), z: z + rnd(-.03, .06), blue: daily.gold + onField >= MAXD });
}
function openBarrel(o) {
  boom(o.x, o.z, true); fx(o.x, o.z, '#e6c88a', 14);
  if (o.kind === 'coin') { const need = MAXG - S.coinsG - S.coi.length; const k = Math.min(need, 3 + Math.floor(Math.random() * 3)); for (let i = 0; i < k; i++) drop(o.x, o.z); if (k <= 0) pop(o.x, o.z, 'vacío', '#ccc'); }
  if (o.kind !== 'coin' && o.kind !== 'bomb') sfxPower();
  if (o.kind === 'weapon') { S.w = Math.min(MAXW, S.w + 1); const nm = (EXTRA_GUN[S.w] ? '+ ' : '') + WEAP[S.w]; pop(o.x, o.z, '¡' + nm + '!', '#8fe9ff'); say('Arma nivel ' + S.w + ': ' + nm); }
  if (o.kind === 'shield') { S.shield = 1; pop(o.x, o.z, '¡Escudo!', '#9fd8ff'); }
  if (o.kind === 'bomb') { S.flash = .4; S.ene.forEach(e => { if (!e.boss) { e.dead = 1; S.kills++; boom(e.x, e.z, false); } else if (!e.dying) { e.hp = Math.max(1, e.hp - 30); e.hit = .2; } }); pop(o.x, o.z, '¡BOMBA!', '#ffb300'); S.walls.forEach(w => { w.dead = 1; boom(w.x, w.z, false); }); S.walls = []; }
}
function finish(win) {
  if (S.over) return; S.over = true; S.overT = 0; S.win = win;
  give({ n: 1, e: 3 }); S.gotH += happy(Math.min(6, 2 + Math.floor(S.kills / 4)));          // jugar da felicidad aunque no consigas monedas (más si derribas enemigos)
  if (win) { S.gotH += happy(8); }
}
function hurt() { if (S.over || S.ene.some(e => e.boss && e.dying)) return; sfxHurt(); if (S.shield > 0) { S.shield--; fx(S.x, .1, '#9fd8ff', 8); return; } S.hp--; S.flash = .15; fx(S.x, .1, '#fff', 8); if (navigator.vibrate) try { navigator.vibrate(40); } catch { /* */ } if (S.hp <= 0) finish(false); }
function getCoin(c) { sfxCoin();
  S.coinsG++; if (c.blue) pop(c.x, c.z, '+1', '#7fb8ff'); else { daily.gold++; ls.set('daily', daily); give({ c: 1 }); pop(c.x, c.z, '+1', '#ffd84d'); }
  S.gotH += happy(HAPPY_COIN);
  if (S.coinsG >= MAXG && !S.got10) { S.got10 = true; S.gotH += happy(HAPPY_BONUS); pop(S.x, .1, '¡10 monedas!', '#ff9ab8'); if (S.wave < BOSS_WAVE) say('El jefe final se acerca… ¡aguanta!'); }
}

/* daño a enemigos y barriles (lo comparten todas las armas) */
function dmgBarrel(o, dmg) { if (o.dead) return; o.hp = Math.max(0, o.hp - dmg); o.hit = .12; hitFx(o.x, o.z, true); if (o.hp <= 0) { o.dead = 1; openBarrel(o); } }
function dmgEnemy(e, dmg, quiet) {
  if (e.dead || e.dying || e.wall) return;
  e.hp -= dmg; e.hit = .1; if (!quiet) hitFx(e.x, e.z, false);
  if (e.hp > 0) return;
  if (e.boss) { e.hp = 0; e.dying = 1.8; e.lunge = 0; S.rocks = []; S.waves = []; S.ene.forEach(o => { if (!o.boss) { o.dead = 1; puff(o.x, o.z, 3); } }); say('¡Jefe derrotado!'); sfxRoar(); return; }
  e.dead = 1; S.kills++; boom(e.x, e.z, e.mon === 'brute'); puff(e.x, e.z, 3, '128,170,110');
  if (e.mon === 'boomer') { boom(e.x, e.z, true); ring(e.x, e.z, 20, 10, 90, .45, '190,255,90'); for (const o of S.ene) if (!o.boss && !o.dead && Math.abs(o.x - e.x) < .5 && Math.abs(o.z - e.z) < .2) dmgEnemy(o, 8, true); }
}
const reach = e => e.boss ? .3 : e.mon === 'brute' ? .2 : e.mon === 'bug' ? .09 : .11;
const alive = e => !e.dead && !e.dying && !e.wall && !(e.biting > 0);

/* disparo: el normal (según nivel) y, a la vez, cada arma añadida con su propio ritmo */
function shoot(dt) {
  S.fire -= dt;
  if (S.fire <= 0) {
    const lv = Math.min(5, S.w); S.fire = Math.max(.07, .2 - lv * .025); S.muz = .07;
    const vol = [[0], [0], [-.06, .06], [-.1, 0, .1], [-.105, -.035, .035, .105], [-.16, -.08, 0, .08, .16]][lv];
    sfxShot(vol.length); for (const d of vol) S.bul.push({ x: S.x + d, z: .1, pierce: lv === 5, dmg: lv === 5 ? 2 : 1, hit: new Set() });
  }
  for (let l = 6; l <= S.w; l++) { const k = EXTRA_GUN[l]; S.cd[k] = (S.cd[k] || 0) - dt; if (S.cd[k] <= 0) { S.cd[k] = RATE[k]; extra(k); } }
}
function extra(k) {
  sfxZap();
  {                                                                          // rayo: salta del Limagochi al enemigo más cercano y encadena
    const pool = [...S.ene.filter(alive), ...S.bar, ...S.walls], pts = [[S.x, .1]]; let cur = { x: S.x, z: .1 };
    for (let i = 0; i < 4; i++) {
      let best = null, bd = i ? .5 : .95;
      for (const o of pool) { if (o.z <= cur.z - .15 || o.z > .85) continue; const d = Math.hypot((o.x - cur.x) * .6, o.z - cur.z); if (d < bd) { bd = d; best = o; } }
      if (!best) break;
      pool.splice(pool.indexOf(best), 1); pts.push([best.x, best.z]); cur = best;
      if (best.hw) dmgWall(best, 9); else if (best.kind) dmgBarrel(best, 6); else dmgEnemy(best, 9);
    }
    if (pts.length > 1) S.arcs.push({ pts, l: .14 });
  }
}
function step(dt) {
  S.msgT -= dt; S.flash = Math.max(0, S.flash - dt);
  if (S.over) { S.overT += dt; return; }
  S.t += dt; const sp = S.sp * (1 + Math.min(.7, S.t / 140)); S.scroll += dt * sp * .8; S.muz = Math.max(0, S.muz - dt);
  S.dec.forEach(d => { d.z -= dt * sp * .8; if (d.z < -.2) { d.z += 1.25; d.x = (Math.random() < .5 ? 1 : -1) * rnd(1.9, 4.2); d.k = Math.random() < .5 ? 0 : 1; d.s = rnd(.8, 1.35); } });
  if (tx !== null) S.x += (tx - S.x) * Math.min(1, dt * 12);
  if (keys.ArrowLeft) S.x -= dt * 1.6; if (keys.ArrowRight) S.x += dt * 1.6; S.x = Math.max(-.95, Math.min(.95, S.x));
  if (!S.boss) { S.next -= dt; if (S.next <= 0 && S.wave >= BOSS_WAVE) spawnBoss(); else if (S.next <= 0) { spawn(); S.next = Math.max(3.4, 4.5 - S.wave * .06); } }
  shoot(dt);
  S.bul.forEach(b => { b.z += dt * (1.6 + S.w * .12); }); S.bar.forEach(b => { b.z -= dt * sp * .8; b.hit = Math.max(0, b.hit - dt); });
  S.arcs.forEach(a => a.l -= dt); S.arcs = S.arcs.filter(a => a.l > 0);
  S.shake = Math.max(0, S.shake - dt);
  S.ene.forEach(e => {
    e.hit = Math.max(0, e.hit - dt);
    if (e.boss) { bossStep(e, dt, sp); return; }
    if (e.wall) { e.x = e.wall.x + e.off; e.z = e.wall.z + .07; e.ph += dt * 8; return; }   // empujando la barricada
    if (e.biting > 0) { e.biting -= dt; e.ph += dt * 16; e.x = S.x + e.side * .09; e.z = .09; if (e.biting <= 0) { e.dead = 1; puff(e.x, e.z, 4, '128,170,110'); } return; }     // agarrado: muerde un momento y se deshace
    if (e.mon === 'spit' && e.z < .62 && e.shots < 3) {                     // la babosa se planta y escupe
      e.ph += dt * 5; e.cd -= dt; if (e.cd <= 0) { e.cd = 2.6; e.shots++; S.rocks.push({ acid: 1, x: e.x, z: e.z, vx: (S.x - e.x) / ((e.z - .1) / .42), a: 0 }); }
      e.z -= dt * sp * .12; return;
    }
    if (e.mon === 'bug' || e.mon === 'bat') e.x = Math.max(-.95, Math.min(.95, e.x + Math.sin(e.ph * (e.mon === 'bug' ? .55 : .35)) * dt * (e.mon === 'bug' ? .55 : .9)));
    e.ph += dt * 8 * e.v; const near = e.z < .3 && Math.abs(e.x - S.x) < .4; e.near = near;
    e.z -= dt * sp * e.v * (near ? 1.25 : 1);                                                // de cerca se abalanza
    e.x += (S.x - e.x) * dt * (near ? .9 : .22) + (e.cls === 'moon' || e.cls === 'cosmos' ? Math.sin(e.ph * .5) * dt * .12 : 0);
  });
  S.walls.forEach(w => {
    w.z -= dt * sp * .8; w.hit = Math.max(0, w.hit - dt);
    if (w.z < .11 && !w.dead && Math.abs(S.x - w.x) < w.hw + .04) { w.dead = 1; for (const e of S.ene) if (e.wall === w) { e.dead = 1; puff(e.x, e.z, 3, '128,170,110'); } puff(w.x, w.z, 6, '150,120,90'); hurt(); }   // te arrolla: un golpe, y los que empujaban caen con ella
    else if (w.z < .02) { w.dead = 1; freeCrew(w); }                                       // pasa de largo
  });
  S.walls = S.walls.filter(w => !w.dead);
  S.waves.forEach(w => { w.z -= dt * .34; if (!w.d && w.z < .11) { w.d = 1; if (Math.abs(S.x - w.gap) > .27) hurt(); } });
  S.waves = S.waves.filter(w => w.z > -.05);
  S.rocks.forEach(r => { r.z -= dt * .42; r.x += r.vx * dt; r.a += dt * 6; if (r.z < .13 && r.z > .03 && Math.abs(r.x - S.x) < .14 && !r.d) { r.d = 1; puff(r.x, r.z, 5); hurt(); } });
  S.rocks = S.rocks.filter(r => !r.d && r.z > -.1);
  S.coi.forEach(c => { c.z -= dt * sp * .8; });
  S.bul.forEach(b => {
    for (const w of S.walls) if (!b.d && !w.dead && Math.abs(b.x - w.x) < w.hw && Math.abs(b.z - w.z) < .06) { b.d = 1; dmgWall(w, b.dmg); }   // la barricada para hasta las perforantes
    for (const o of S.bar) if (!b.d && !o.dead && !b.hit.has(o) && Math.abs(b.x - o.x) < .2 && Math.abs(b.z - o.z) < .07) { b.hit.add(o); if (!b.pierce) b.d = 1; dmgBarrel(o, b.dmg); }
    if (!b.d) for (const e of S.ene) if (alive(e) && !b.hit.has(e) && Math.abs(b.x - e.x) < reach(e) && Math.abs(b.z - e.z) < .06) {
      const stop = !b.pierce || e.metal; b.hit.add(e); if (stop) b.d = 1; dmgEnemy(e, b.dmg);      // el metal para hasta las perforantes
      if (stop) break;
    }
  });
  S.bul = S.bul.filter(b => !b.d && b.z < 1.2); S.bar = S.bar.filter(o => !o.dead && o.z > -.1);
  for (const e of S.ene) if (!e.dead && !e.boss && !e.wall && !(e.biting > 0) && e.z < .12 && Math.abs(e.x - S.x) < (e.mon === 'brute' ? .24 : .16)) { e.biting = .75; e.side = e.x < S.x ? -1 : 1; bite(e.x, e.z); }
  for (const o of S.bar) if (o.z < .1 && o.z > 0 && Math.abs(o.x - S.x) < .25 && !o.dead) { o.dead = 1; hurt(); }
  for (const c of S.coi) if (Math.abs(c.x - S.x) < .2 && c.z < .14 && c.z > 0 && S.coinsG < MAXG) { c.d = 1; getCoin(c); }
  S.ene = S.ene.filter(e => !e.dead && e.z > -.1); S.coi = S.coi.filter(c => !c.d && c.z > -.1);
  S.fx.forEach(f => { f.x += f.vx * dt; f.z += f.vz * dt - dt * sp * .8; f.h += f.vh * dt; f.vh -= 260 * dt; f.l -= dt; }); S.fx = S.fx.filter(f => f.l > 0);
  S.rg.forEach(r => { r.z -= dt * sp * .8; r.l -= dt; }); S.rg = S.rg.filter(r => r.l > 0); S.pf.forEach(f => { f.x += f.vx * dt; f.h += f.vh * dt; f.z -= dt * sp * .8; f.l -= dt; }); S.pf = S.pf.filter(f => f.l > 0); S.txt.forEach(t => { t.l -= dt; t.z += dt * .05; }); S.txt = S.txt.filter(t => t.l > 0);
  if (S.boss && !S.ene.length && !S.over) finish(true);
}

function bite(x, z) { sfxChomp(); pop(x, z, '¡Ñam!', '#c6ff8a'); S.shake = .3; hurt(); }
/** La Lima Monstruo: tres fases. 1) escombros, zombis y mordisco. 2) se blinda: onda sísmica (ponte en el hueco) y murciélagos.
    3) enfurecida: además escupe ácido. Al caer revienta en cadena antes de dar la victoria. */
const PATTERN = [['rock', 'call', 'rock', 'lunge'], ['wave', 'bats', 'rock', 'lunge'], ['wave', 'acid', 'lunge', 'rock', 'bats']];
function bossStep(e, dt, sp) {
  e.t += dt; e.ph += dt * (e.rage ? 7 : 4); e.chomp = Math.max(0, e.chomp - dt);
  if (e.dying) {
    e.dying -= dt; S.shake = .4; e.pop = (e.pop || 0) - dt;
    if (e.pop <= 0) { e.pop = .16; boom(e.x + rnd(-.28, .28), e.z + rnd(-.04, .04), true); }
    if (e.dying <= 0) { e.dead = 1; S.kills++; S.flash = .6; boom(e.x, e.z, true); finish(true); }
    return;
  }
  const phase = e.hp < e.max / 3 ? 3 : e.hp < e.max * 2 / 3 ? 2 : 1;
  if (phase > (e.phase || 1)) {
    e.phase = phase; e.atk = 1.2; e.n = 0; S.shake = .8; sfxRoar(); fx(e.x, e.z, '#ffe9a0', 20);
    if (phase === 3) { e.rage = true; say('¡Se ha enfurecido!'); } else say('¡Se blinda con chatarra!');
  }
  if (e.lunge > 0) {                                                     // embestida
    e.lunge -= dt; e.z -= dt * (e.rage ? .55 : .45);
    if (e.z < .16) { if (Math.abs(e.x - S.x) < .34) bite(S.x, .12); e.lunge = 0; e.chomp = .5; e.back = 1; }
    return;
  }
  if (e.back) { e.z += dt * .45; if (e.z >= .5) e.back = 0; }
  else e.z = e.z > .5 ? e.z - dt * sp * .9 : .5 + Math.sin(e.t * 1.3) * .03;
  e.x += ((e.back ? 0 : S.x) - e.x) * dt * (e.rage ? .55 : .35);
  e.atk -= dt;
  if (e.atk <= 0 && e.z < .75) {
    const list = PATTERN[(e.phase || 1) - 1], move = list[(e.n || 0) % list.length]; e.n = (e.n || 0) + 1; e.atk = [2.8, 2.4, 2][(e.phase || 1) - 1];
    const lob = (kind, target) => S.rocks.push({ acid: kind === 'acid', x: e.x, z: e.z, vx: (target - e.x) / ((e.z - .1) / .42), a: rnd(0, 6) });
    if (move === 'lunge') { e.lunge = 1.4; say('¡Cuidado, que muerde!'); sfxRoar(); }
    else if (move === 'call') { for (const d of [-.45, .45]) S.ene.push({ x: d, z: .9, hp: 1, sh: pickType(), cls: 'nature', v: 1.2, ph: rnd(0, 6), hit: 0 }); say('¡Llama a más zombis!'); }
    else if (move === 'bats') { for (const d of [-.6, 0, .6]) addMon('bat', d, .85, 0); say('¡Murciélagos!'); }
    else if (move === 'wave') { S.waves.push({ z: e.z - .04, gap: clamp(S.x + (S.x > 0 ? -.55 : .55), -.65, .65) }); e.chomp = .4; say('¡Onda sísmica! Ponte en el hueco'); sfxBoom(true); S.shake = .5; }
    else if (move === 'acid') { for (const d of [-.48, 0, .48]) lob('acid', S.x + d); e.chomp = .4; say('¡Escupe ácido!'); }
    else { lob('rock', S.x); if (e.rage) lob('rock', S.x + (S.x > 0 ? -.5 : .5)); e.chomp = .3; }
  }
}

/* ------------------------------ dibujo ------------------------------ */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mix = (a, b, t) => `rgb(${a[0] + (b[0] - a[0]) * t | 0},${a[1] + (b[1] - a[1]) * t | 0},${a[2] + (b[2] - a[2]) * t | 0})`;
const SAND = [hex('#81735f'), hex('#776a58')], ASPH = [hex('#575660'), hex('#514f59')], HAZE = hex('#c98d72'), CRED = hex('#8e5546'), CWHT = hex('#aca194'), WHITE = hex('#d8d0bc');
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
function specIc(k, s) {
  g.save(); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const poly = (pts, fill) => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#241014'; g.stroke(); };
  poly([[3, -17], [-11, 3], [-2, 3], [-5, 17], [11, -4], [1, -4]], '#ffe45a');
  g.restore();
}
function icon(kind, x, y, s) {
  g.save(); g.translate(x, y);
  if (kind === 'weapon' && EXTRA_GUN[S.w + 1]) { specIc(EXTRA_GUN[S.w + 1], s); g.restore(); return; }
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
/* ciudad en ruinas al fondo: [x, ancho, alto, corte del tejado] */
const RUINS = [[0, 34, 46, 14], [30, 22, 74, -20], [56, 30, 34, 8], [90, 20, 62, 18], [112, 40, 28, -6], [158, 26, 88, 26], [188, 30, 40, -12], [224, 18, 66, -16], [246, 36, 30, 10], [286, 24, 78, 22], [314, 46, 38, -14]];
function road() {
  const sk = g.createLinearGradient(0, 0, 0, HOR); sk.addColorStop(0, '#362b4d'); sk.addColorStop(.6, '#8d5566'); sk.addColorStop(1, '#e79a62'); g.fillStyle = sk; g.fillRect(0, 0, W, HOR + 2);
  const sun = g.createRadialGradient(268, 92, 4, 268, 92, 60); sun.addColorStop(0, 'rgba(255,224,160,.95)'); sun.addColorStop(.35, 'rgba(255,170,100,.55)'); sun.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = sun; g.fillRect(200, 30, 140, 100);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) { const k = ((S.t * .05 + j / 6 + i * .3) % 1), bx = [42, 170, 300][i]; g.fillStyle = `rgba(48,38,56,${.45 * (1 - k)})`; g.beginPath(); g.arc(bx + k * 26 + Math.sin(k * 9 + i) * 3, HOR - 34 - k * 80, 5 + k * 13, 0, 7); g.fill(); }
  for (const [layer, col, off, hk] of [[0, '#6d4a63', 17, .62], [1, '#3f2f49', 0, 1]]) {
    g.fillStyle = col;
    RUINS.forEach(([x, w, h, c], i) => { const X = x + off, hh = h * hk; g.beginPath(); g.moveTo(X, HOR + 1); g.lineTo(X, HOR - hh); g.lineTo(X + w * .35, HOR - hh - c * .25); g.lineTo(X + w * .5, HOR - hh + Math.abs(c) * .4); g.lineTo(X + w * .7, HOR - hh + 3); g.lineTo(X + w, HOR - hh + c * .55); g.lineTo(X + w, HOR + 1); g.closePath(); g.fill();
      if (layer) { g.fillStyle = 'rgba(255,196,110,.55)'; for (let y = HOR - hh + 16; y < HOR - 8; y += 11) for (let q = X + 4; q < X + w - 4; q += 8) if (((i * 7 + (q | 0) + (y | 0) * 3) % 13) < 2) g.fillRect(q, y, 3, 4); g.fillStyle = col; } });
  }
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
  // grietas y socavones que avanzan con la carretera
  for (let i = 0; i < 9; i++) {
    const z = ((i * .137 - ph) % 1.14 + 1.14) % 1.14 - .1, a = clamp((1 - z) / .3, 0, 1); if (a <= 0) continue;
    const x = ((i * 0.618 * 7) % 1.7) - .85, X = sx(x, z), Y = sy(z), s = sc(z);
    g.save(); g.translate(X, Y); g.scale(s, s * .55); g.globalAlpha = a;
    if (i % 3 === 0) { g.fillStyle = '#2d2a33'; g.beginPath(); g.moveTo(-26, 0); g.lineTo(-15, -12); g.lineTo(2, -8); g.lineTo(21, -14); g.lineTo(28, 1); g.lineTo(12, 13); g.lineTo(-8, 9); g.closePath(); g.fill(); g.strokeStyle = '#8b8490'; g.lineWidth = 2.4; g.stroke(); }
    else { g.strokeStyle = '#26232c'; g.lineWidth = 3.2; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(-40, -8); g.lineTo(-22, 3); g.lineTo(-9, -6); g.lineTo(8, 9); g.lineTo(20, 2); g.lineTo(38, 14); g.moveTo(-9, -6); g.lineTo(-3, -22); g.moveTo(8, 9); g.lineTo(3, 24); g.stroke(); }
    g.restore();
  }
  // valla lateral rota
  const gx = 1.46, zs = []; for (let z = .99; z > -.18; z -= .04) zs.push(z);
  for (const sd of [-1, 1]) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(70,42,10,.3)'; g.beginPath(); zs.forEach((z, i) => { const X = sx(sd * gx, z) + 12 * sc(z), Y = sy(z) + 1; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.lineWidth = 5; g.stroke();
    const pts = zs.map(z => [sx(sd * gx, z), sy(z) - 14 * sc(z), sc(z)]);
    for (let i = 1; i < pts.length; i++) { if (Math.floor((zs[i] + ph) / .16) % 4 === 0) continue; const a = pts[i - 1], b = pts[i]; g.strokeStyle = '#6a4332'; g.lineWidth = 4.2 * b[2]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = '#b0765a'; g.lineWidth = 1.5 * b[2]; g.beginPath(); g.moveTo(a[0], a[1] - 1.4 * a[2]); g.lineTo(b[0], b[1] - 1.4 * b[2]); g.stroke(); }
  }
  for (let z = ((-ph) % .12 + .12) % .12 - .12; z < .98; z += .12) {
    if (z < -.15) continue;
    for (const sd of [-1, 1]) {
      const X = sx(sd * gx, z), Y = sy(z), s = sc(z);
      g.fillStyle = 'rgba(70,42,10,.32)'; g.beginPath(); g.moveTo(X - 3 * s, Y); g.lineTo(X + 3 * s, Y); g.lineTo(X + 22 * s, Y + 5 * s); g.lineTo(X + 15 * s, Y + 5 * s); g.closePath(); g.fill();
      g.fillStyle = '#4a3530'; g.fillRect(X - 3.2 * s, Y - 19 * s, 6.4 * s, 19 * s); g.fillStyle = '#9a6a52'; g.fillRect(X - 3.2 * s, Y - 19 * s, 6.4 * s, 3 * s); g.fillStyle = '#6b493c'; g.fillRect(X - 3.2 * s, Y - 19 * s, 2 * s, 19 * s);
    }
  }
}

/* chatarra a los lados de la carretera: coche abandonado, árbol seco, escombros y farola rota */
function deco(d) {
  const z = d.z, a = fade(z); if (a <= 0) return;
  const X = sx(d.x, z), Y = sy(z), s = sc(z) * d.s; g.save(); g.globalAlpha = a;
  shadow(d.x, z, 26 * d.s, .26);
  g.translate(X, Y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const shape = (pts, fill, line = '#2a1e22') => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 2; g.stroke(); };
  if (d.k === 0) {                 // coche abandonado
    shape([[-30, -6], [-30, -18], [-16, -21], [-9, -34], [12, -32], [19, -20], [31, -16], [31, -6]], '#8a5a44');
    shape([[-7, -31], [-12, -21], [1, -21], [1, -31]], '#2f3a46'); shape([[5, -30], [5, -21], [15, -21], [10, -29]], '#2f3a46');
    g.strokeStyle = '#c9d6e0'; g.lineWidth = 1; g.beginPath(); g.moveTo(-8, -29); g.lineTo(-3, -24); g.lineTo(-6, -22); g.stroke();
    g.fillStyle = '#5d3a2c'; g.fillRect(-24, -15, 9, 5); g.fillRect(8, -14, 6, 7);
    for (const wx of [-18, 19]) { g.fillStyle = '#1d1a20'; g.beginPath(); g.arc(wx, -5, 7, 0, 7); g.fill(); g.fillStyle = '#6b6470'; g.beginPath(); g.arc(wx, -5, 2.6, 0, 7); g.fill(); }
  } else if (d.k === 1) {          // árbol seco
    g.strokeStyle = '#3d2b2b'; for (const [w, p] of [[8, [[0, 0], [-2, -26], [3, -46]]], [4, [[-2, -24], [-18, -38], [-20, -50]]], [3.5, [[1, -34], [17, -44], [18, -56]]], [2.5, [[-14, -35], [-26, -36]]], [2, [[3, -46], [-4, -60]]]]) { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); }
  } else if (d.k === 2) {          // escombros
    shape([[-28, 0], [-20, -16], [-6, -11], [-8, 0]], '#8d8790'); shape([[-10, 0], [-4, -26], [12, -22], [16, 0]], '#726c78'); shape([[10, 0], [18, -13], [29, -7], [28, 0]], '#989099');
    g.strokeStyle = '#8a4c34'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -22); g.lineTo(6, -38); g.lineTo(13, -40); g.moveTo(-3, -24); g.lineTo(-10, -36); g.stroke();
  } else {                         // farola rota
    g.strokeStyle = '#4a4650'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(3, -54); g.lineTo(22, -66); g.stroke(); shape([[18, -70], [31, -64], [27, -57], [15, -63]], '#5d5864');
    g.fillStyle = `rgba(255,214,120,${Math.sin(S.t * 13 + d.x * 7) > .55 ? .85 : .15})`; g.beginPath(); g.arc(23, -59, 3.4, 0, 7); g.fill();
    shape([[-8, 0], [-5, -7], [6, -5], [9, 0]], '#726c78');
  }
  g.restore();
}

/** Lima zombi: camina con los brazos estirados y abre la boca para morder. */
function zombie(e) {
  const a = fade(e.z); if (a <= 0) return;
  const im = zsheet(e.sh), s = sc(e.z) * 1.45, cell = 64 * s, X = sx(e.x, e.z), Y = sy(e.z), biting = e.biting > 0;
  g.save(); g.globalAlpha = a; shadow(e.x, e.z, 22, .34);
  const float = e.cls === 'cosmos' ? Math.sin(e.ph * .4) * 4 * s - 4 * s : 0;
  if (im) {
    const fr = ((Math.floor(e.ph / 1.1) % 8) + 8) % 8, row = biting || e.near ? 1 : 0, lunge = biting ? Math.abs(Math.sin(e.ph)) * 6 : 0;
    g.drawImage(e.hit > 0 ? flash(e.sh, im) : e.metal ? steelSheet(e.sh, im) : im, fr * 64, row * 64, 64, 64, X - cell / 2 - (biting ? e.side * lunge : 0), Y - cell * .9 + float, cell, cell);
  } else { g.fillStyle = e.hit > 0 ? '#fff' : '#8fa07c'; g.beginPath(); g.ellipse(X, Y - 16 * s, 16 * s, 20 * s, 0, 0, 7); g.fill(); }
  if (e.metal) armor(X, Y + float, s);
  g.restore();
}
/** casco y peto de chapa */
function armor(X, Y, s) {
  g.save(); g.translate(X, Y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = '#22252e'; g.lineWidth = 2;
  g.fillStyle = '#6f7a8e'; g.beginPath(); g.moveTo(-16, -34); g.quadraticCurveTo(-13, -47, 0, -47); g.quadraticCurveTo(13, -47, 16, -34); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#c3ccda'; g.fillRect(-19, -35.5, 38, 4.5); g.strokeRect(-19, -35.5, 38, 4.5); g.beginPath(); g.ellipse(-6, -42, 2.6, 3.6, .7, 0, 7); g.fill();
  g.fillStyle = '#ffd23a'; g.fillRect(-2, -45, 4, 7);
  g.fillStyle = '#8b94a5'; g.beginPath(); g.moveTo(-13, -13); g.lineTo(13, -13); g.lineTo(9, -1); g.lineTo(-9, -1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#22252e'; for (const [x, y] of [[-9, -9], [9, -9], [0, -4]]) { g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill(); }
  g.restore();
}
const STEEL = {};
function steelSheet(id, im) {                                             // copia del sprite teñida de acero (se hace una sola vez)
  if (STEEL[id]) return STEEL[id];
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d');
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(70,88,128,.5)'; x.fillRect(0, 0, c.width, c.height);
  return (STEEL[id] = c);
}

/** monstruos del camino, dibujados a trazo (baratos de pintar) */
function creature(e) {
  const a = fade(e.z); if (a <= 0) return;
  const k = e.mon, s = sc(e.z) * (k === 'brute' ? 1.75 : k === 'bug' ? 1.1 : 1.3), X = sx(e.x, e.z), Y = sy(e.z), w = Math.sin(e.ph), flashOn = e.hit > 0 && (S.t * 12 | 0) % 3 === 0, ink = '#141019';
  g.save(); g.globalAlpha = a; shadow(e.x, e.z, k === 'brute' ? 36 : 20, .34); g.translate(X, Y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const path = (d, fill, lw = 2) => { g.beginPath(); d(); g.closePath(); g.fillStyle = flashOn ? '#fff' : fill; g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); };
  const eye = (x, y, r, col = '#ffe94a') => { path(() => g.arc(x, y, r, 0, 7), col, 1.4); g.fillStyle = ink; g.beginPath(); g.arc(x, y + .4, r * .42, 0, 7); g.fill(); };
  const fangs = (y, half) => { g.fillStyle = '#fff6dc'; for (let i = -half; i < half; i += 4) { g.beginPath(); g.moveTo(i, y); g.lineTo(i + 4, y); g.lineTo(i + 2, y + 4.5); g.fill(); } };
  if (k === 'bug') {
    g.strokeStyle = ink; g.lineWidth = 2.4; for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const q = Math.sin(e.ph * 2 + i * 2 + sd) * 3; g.beginPath(); g.moveTo(sd * 8, -14 + i * 4); g.lineTo(sd * 18, -12 + i * 6 + q); g.lineTo(sd * 20, -4 + i * 3 + q); g.stroke(); }
    path(() => g.ellipse(0, -13, 13, 12, 0, 0, 7), '#8a3f5c'); g.beginPath(); g.moveTo(0, -25); g.lineTo(0, -8); g.stroke(); eye(-5, -9, 3.6, '#ff6a4a'); eye(5, -9, 3.6, '#ff6a4a');
    g.beginPath(); g.moveTo(-5, -22); g.lineTo(-10, -31); g.moveTo(5, -22); g.lineTo(10, -31); g.stroke();
  } else if (k === 'bat') {
    const flap = Math.sin(e.ph * 1.8) * 13, y = -38 + w * 4;
    for (const sd of [-1, 1]) path(() => { g.moveTo(sd * 7, y); g.quadraticCurveTo(sd * 24, y - 16 - flap, sd * 38, y - 4 - flap); g.quadraticCurveTo(sd * 31, y - 2, sd * 30, y + 8 - flap * .4); g.quadraticCurveTo(sd * 24, y + 1, sd * 19, y + 9); g.quadraticCurveTo(sd * 14, y + 3, sd * 7, y + 7); }, '#5d4a7a');
    for (const sd of [-1, 1]) path(() => { g.moveTo(sd * 3, y - 9); g.lineTo(sd * 10, y - 20); g.lineTo(sd * 11, y - 6); }, '#7a619c');
    path(() => g.arc(0, y, 11, 0, 7), '#7a619c'); eye(-4.5, y - 2, 3.4); eye(4.5, y - 2, 3.4); fangs(y + 4, 4);
  } else if (k === 'spit') {
    const open = e.shots < 3 && e.z < .62 && e.cd < .45;
    path(() => { g.moveTo(-22, 0); g.quadraticCurveTo(-20, -12, -12, -14); g.bezierCurveTo(-18, -46, 18, -46, 12, -14); g.quadraticCurveTo(20, -12, 22, 0); g.quadraticCurveTo(0, 5, -22, 0); }, '#9bbf4a');
    for (const sd of [-1, 1]) { g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(sd * 7, -36); g.lineTo(sd * 12, -48 + w * 2); g.stroke(); g.strokeStyle = '#9bbf4a'; g.lineWidth = 2.4; g.stroke(); eye(sd * 12, -50 + w * 2, 5, '#fff'); }
    path(() => g.ellipse(0, -22, open ? 9 : 7, open ? 10 : 3.5, 0, 0, 7), '#3a1026'); g.fillStyle = '#d4ff5a'; g.beginPath(); g.ellipse(2, open ? -12 : -16, 2.4, 4 + w, 0, 0, 7); g.fill();
  } else if (k === 'boomer') {
    const puffUp = 1 + .07 * Math.sin(e.ph * 1.6); g.scale(puffUp, puffUp);
    for (const sd of [-1, 1]) path(() => g.ellipse(sd * 15, -3, 8, 4.5, 0, 0, 7), '#7d5a2a');
    path(() => g.ellipse(0, -18, 21, 18, 0, 0, 7), '#d08a3a');
    const glow = .45 + .4 * Math.sin(e.ph * 2.2); for (const [x, y, r] of [[-12, -22, 5], [11, -14, 6], [6, -30, 3.5]]) { path(() => g.arc(x, y, r, 0, 7), '#c6f04a', 1.2); g.fillStyle = `rgba(255,255,180,${glow})`; g.beginPath(); g.arc(x, y, r * .55, 0, 7); g.fill(); }
    eye(-8, -35, 4.6); eye(8, -35, 4.6); path(() => { g.moveTo(-9, -16); g.quadraticCurveTo(0, -20, 9, -16); g.quadraticCurveTo(0, -5, -9, -16); }, '#3a1026', 1.6); fangs(-17.5, 6);
  } else {                                                                 // ogro de chatarra
    g.translate(0, -Math.abs(w) * 2.5);
    for (const sd of [-1, 1]) path(() => g.ellipse(sd * 11, -3, 8, 5, 0, 0, 7), '#3b4a3a');
    for (const sd of [-1, 1]) { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(sd * 17, -30); g.lineTo(sd * 28, -16 + sd * w * 4); g.stroke(); g.strokeStyle = '#6f8a5a'; g.lineWidth = 7.5; g.stroke(); path(() => g.arc(sd * 29, -13 + sd * w * 4, 7.5, 0, 7), '#6f8a5a'); }
    path(() => { g.moveTo(-21, -8); g.lineTo(-24, -34); g.quadraticCurveTo(0, -54, 24, -34); g.lineTo(21, -8); g.quadraticCurveTo(0, -2, -21, -8); }, '#6f8a5a', 2.4);
    for (const sd of [-1, 1]) path(() => g.ellipse(sd * 22, -36, 10, 9, 0, 0, 7), '#2f2c34');          // hombreras de neumático
    path(() => { g.moveTo(-13, -22); g.lineTo(13, -23); g.lineTo(11, -9); g.lineTo(-11, -9); }, '#a9785a'); g.fillStyle = ink; for (const [x, y] of [[-9, -19], [9, -20], [-8, -12], [8, -12]]) { g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); }
    path(() => { g.moveTo(-12, -41); g.lineTo(-10, -52); g.lineTo(10, -52); g.lineTo(12, -41); }, '#8d8790'); eye(-6, -34, 3.6, '#ff6a4a'); eye(6, -34, 3.6, '#ff6a4a'); fangs(-29, 6);
  }
  g.restore();
  if (k === 'brute' && e.hp < e.max) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X - 22, Y - 62 * s, 44, 6); g.fillStyle = '#b7e34f'; g.fillRect(X - 21, Y - 62 * s + 1, 42 * Math.max(0, e.hp) / e.max, 4); g.restore(); }
}

/** La Lima Monstruo (jefe): mole mutante con cuernos de chatarra, tres ojos, garras y una bocaza. */
function monster(e) {
  const a = fade(e.z); if (a <= 0) return;
  const s = sc(e.z) * 1.55, X = sx(e.x, e.z), Y = sy(e.z), w = Math.sin(e.ph), rage = e.rage;
  const open = e.lunge > 0 ? 1 : e.chomp > 0 ? Math.abs(Math.sin(S.t * 22)) : .35 + .15 * Math.sin(e.ph * 1.7);
  const phase = e.phase || 1, dying = e.dying > 0;
  g.save(); g.globalAlpha = dying ? a * clamp(e.dying, .25, 1) : a; shadow(e.x, e.z, 62, .45);
  g.translate(X + (dying ? rnd(-6, 6) : 0), Y - Math.abs(w) * 5 * s); g.scale(s, s); g.rotate(w * .035 + (dying ? (1.8 - e.dying) * .14 : 0)); g.lineJoin = 'round'; g.lineCap = 'round';
  if (rage) { const au = g.createRadialGradient(0, -50, 20, 0, -50, 100); au.addColorStop(0, 'rgba(255,60,40,.4)'); au.addColorStop(1, 'rgba(255,60,40,0)'); g.fillStyle = au; g.beginPath(); g.arc(0, -50, 100, 0, 7); g.fill(); }
  const skin = rage ? ['#8c6a78', '#57344f', '#2b1730'] : ['#86a06a', '#4d6b4c', '#22332f'], ink = '#141019';
  const path = (d, fill, lw = 2.6) => { g.beginPath(); d(); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = ink; g.lineWidth = lw; g.stroke(); };
  // cuernos de chatarra y púas del lomo
  for (const sd of [-1, 1]) path(() => { g.moveTo(sd * 22, -84); g.quadraticCurveTo(sd * 52, -100, sd * 50, -128); g.quadraticCurveTo(sd * 34, -106, sd * 11, -94); }, '#a08c78');
  for (let i = -2; i <= 2; i++) path(() => { g.moveTo(i * 13 - 7, -90 + Math.abs(i) * 5); g.lineTo(i * 15, -108 + Math.abs(i) * 8 + Math.sin(e.ph + i) * 2); g.lineTo(i * 13 + 7, -90 + Math.abs(i) * 5); }, skin[2], 2);
  // brazos con garras (se abren al embestir)
  const reach = e.lunge > 0 ? 16 : Math.sin(e.ph * .8) * 7;
  for (const sd of [-1, 1]) {
    const hx = sd * (66 + reach * .4), hy = -30 - reach * sd * sd + sd * w * 6;
    g.strokeStyle = ink; g.lineWidth = 23; g.beginPath(); g.moveTo(sd * 36, -56); g.quadraticCurveTo(sd * 66, -62, hx, hy); g.stroke(); g.strokeStyle = skin[1]; g.lineWidth = 18; g.stroke();
    path(() => g.arc(hx, hy, 14, 0, 7), skin[1]);
    for (let k = -1; k <= 1; k++) path(() => { g.moveTo(hx + k * 9 - 4, hy + 9); g.lineTo(hx + k * 12, hy + 28); g.lineTo(hx + k * 9 + 4, hy + 9); }, '#efe6cf', 1.8);
  }
  // pies
  for (const sd of [-1, 1]) path(() => g.ellipse(sd * 27, -5 - Math.max(0, sd * w) * 5, 18, 9, 0, 0, 7), skin[2]);
  // cuerpo
  const gr = g.createRadialGradient(-18, -74, 6, 0, -48, 74); gr.addColorStop(0, skin[0]); gr.addColorStop(.6, skin[1]); gr.addColorStop(1, skin[2]);
  path(() => { g.moveTo(-50, -44); g.bezierCurveTo(-58, -106, 58, -106, 50, -44); g.bezierCurveTo(58, -8, 28, -4, 0, -6); g.bezierCurveTo(-28, -4, -58, -8, -50, -44); }, gr, 3);
  // parches cosidos y brotes mutantes
  path(() => { g.moveTo(-42, -40); g.lineTo(-27, -46); g.lineTo(-23, -30); g.lineTo(-40, -26); }, '#6d5a72', 1.6);
  g.strokeStyle = '#efe6cf'; g.lineWidth = 1.4; for (const [x, y] of [[-42, -33], [-33, -44], [-24, -38], [-31, -27]]) { g.beginPath(); g.moveTo(x - 3, y - 3); g.lineTo(x + 3, y + 3); g.stroke(); }
  for (const [x, y, r] of [[36, -38, 6], [41, -52, 3.5], [-38, -68, 4]]) { path(() => g.arc(x, y, r, 0, 7), '#b7e34f', 1.6); }
  // tres ojos
  const eyeC = rage ? '#ff5236' : '#ffe94a';
  for (const [x, y, r] of [[-20, -66, 12], [17, -68, 9], [0, -82, 6]]) {
    const glow = g.createRadialGradient(x, y, 1, x, y, r * 2); glow.addColorStop(0, rage ? 'rgba(255,80,50,.7)' : 'rgba(255,233,74,.55)'); glow.addColorStop(1, 'rgba(255,200,0,0)'); g.fillStyle = glow; g.beginPath(); g.arc(x, y, r * 2, 0, 7); g.fill();
    path(() => g.arc(x, y, r, 0, 7), eyeC, 2); g.fillStyle = ink; g.beginPath(); g.ellipse(x + w * 1.2, y + 1, r * .18, r * .62, 0, 0, 7); g.fill();
  }
  g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.moveTo(-35, -84); g.lineTo(-7, -73); g.moveTo(30, -82); g.lineTo(7, -73); g.stroke();
  // bocaza
  const mh = 12 + open * 26, top = -48;
  path(() => { g.moveTo(-34, top); g.quadraticCurveTo(0, top - 9, 34, top); g.quadraticCurveTo(24, top + mh * 1.25, 0, top + mh * 1.25); g.quadraticCurveTo(-24, top + mh * 1.25, -34, top); }, '#3a1026', 3);
  g.fillStyle = '#e0607e'; g.beginPath(); g.ellipse(4, top + mh * .9, 14, mh * .24, 0, 0, 7); g.fill();
  for (let i = -3; i <= 3; i++) path(() => { const x = i * 8.6, y = top - 4.5 * (1 - (i / 4) * (i / 4)) + 1; g.moveTo(x - 4.4, y); g.lineTo(x + 4.4, y); g.lineTo(x, y + (i % 2 ? 9 : 13)); }, '#fff6dc', 1.4);
  for (let i = -2; i <= 2; i++) path(() => { const x = i * 9.5, y = top + mh * 1.2 - Math.abs(i) * mh * .14; g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x, y - (i % 2 ? 11 : 8)); }, '#fff6dc', 1.4);
  if (phase >= 2) {                                                       // blindaje de chatarra: hombreras de neumático y señal de tráfico
    for (const sd of [-1, 1]) { path(() => g.ellipse(sd * 46, -66, 17, 15, 0, 0, 7), '#2f2c34'); path(() => g.arc(sd * 46, -66, 6, 0, 7), '#8d8790', 1.6); path(() => { g.moveTo(sd * 45, -80); g.lineTo(sd * 57, -95); g.lineTo(sd * 57, -74); }, '#c9cdd8', 1.8); }
    path(() => { g.moveTo(0, -34); g.lineTo(17, -18); g.lineTo(0, -2); g.lineTo(-17, -18); }, '#e0a52a'); g.fillStyle = ink; g.fillRect(-2, -28, 4, 12); g.fillRect(-2, -13, 4, 4);
  }
  if (phase >= 3) {                                                       // corona de fuego
    for (let i = -2; i <= 2; i++) { const h = 16 + Math.abs(Math.sin(S.t * 9 + i * 1.7)) * 14; g.fillStyle = i % 2 ? '#ffb52e' : '#ff5a2a'; g.beginPath(); g.moveTo(i * 11 - 7, -92); g.quadraticCurveTo(i * 11 - 3, -92 - h * .6, i * 11 + Math.sin(S.t * 7 + i) * 4, -92 - h); g.quadraticCurveTo(i * 11 + 8, -92 - h * .4, i * 11 + 7, -92); g.fill(); }
  }
  if (e.hit > 0 && (S.t * 14 | 0) % 2) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(0, -50, 50, 44, 0, 0, 7); g.fill(); }     // destello al recibir disparos
  g.restore();
  const by = Math.max(156, Y - 146 * s);
  g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.roundRect(X - 64, by, 128, 12, 6); g.fill(); g.fillStyle = rage ? '#ff3b26' : phase === 2 ? '#ffb52e' : '#b7e34f'; g.beginPath(); g.roundRect(X - 62, by + 2, 124 * Math.max(0, e.hp) / e.max, 8, 4); g.fill(); g.fillStyle = 'rgba(0,0,0,.7)'; for (const q of [1 / 3, 2 / 3]) g.fillRect(X - 62 + 124 * q - 1, by + 1, 2, 10);
  g.textAlign = 'center'; txt('LIMA MONSTRUO', X, by - 4, '#fff', 11); g.restore();
}

/** escombro que lanza el jefe */
function rock(r) {
  const a = fade(r.z); if (a <= 0) return;
  const s = sc(r.z), X = sx(r.x, r.z), Y = sy(r.z) - 30 * s;
  g.save(); g.globalAlpha = a; shadow(r.x, r.z, 16, .4); g.translate(X, Y);
  if (r.acid) { g.scale(s, s); g.fillStyle = 'rgba(190,255,70,.35)'; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fill(); g.fillStyle = '#b6ee3a'; g.strokeStyle = '#2f4a10'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f1ffc0'; g.beginPath(); g.arc(-3, -3, 2.6, 0, 7); g.fill(); g.restore(); return; }
  g.rotate(r.a); g.scale(s, s);
  g.fillStyle = '#8d8790'; g.strokeStyle = '#241c24'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); [[-15, -4], [-6, -15], [11, -11], [16, 4], [3, 15], [-12, 9]].forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = '#8a4c34'; g.beginPath(); g.moveTo(2, -8); g.lineTo(9, -20); g.stroke(); g.restore();
}

/** onda sísmica: franja que cruza la carretera con un hueco seguro (marcado en verde) */
function barricade(w) {
  const a = fade(w.z); if (a <= 0) return;
  const s = sc(w.z), X = sx(w.x, w.z), Y = sy(w.z), half = w.hw * lane(w.z), h = 62 * s, ink = '#1c120c', q = w.hp / w.max;
  g.save(); g.globalAlpha = a; g.lineJoin = 'round'; g.translate(X, Y);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 0, half * 1.05, 8 * s, 0, 0, 7); g.fill();
  const box = (x, y, bw, bh, fill, rot) => { g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = w.hit > 0 ? '#fff' : fill; g.strokeStyle = ink; g.lineWidth = Math.max(1, 2.4 * s); g.beginPath(); g.rect(-bw / 2, -bh / 2, bw, bh); g.fill(); g.stroke(); g.restore(); };
  for (const k of [-.82, 0, .82]) box(k * half, -h * .5, 9 * s, h, w.metal ? '#4d5566' : '#6b4527');   // postes
  box(0, -h * .72, half * 2, 14 * s, w.metal ? '#c3ccda' : '#b07a44', -.04); box(0, -h * .4, half * 2.04, 14 * s, w.metal ? '#9aa4b5' : '#97653a', .05);
  box(-half * .38, -h * .55, half * .62, h * .56, w.metal ? '#707a8d' : '#8a93a3', -.09);   // chapa
  for (const k of [-.72, .66]) { g.fillStyle = '#2c2a30'; g.strokeStyle = ink; g.lineWidth = Math.max(1, 2 * s); g.beginPath(); g.arc(k * half, -13 * s, 13 * s, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#77727c'; g.beginPath(); g.arc(k * half, -13 * s, 5 * s, 0, 7); g.fill(); }
  box(half * .1, -9 * s, half * .7, 17 * s, w.metal ? '#8b94a5' : '#c2a878', .02);    // saco
  if (w.metal) {                                                          // remaches y franja de aviso
    box(half * .42, -h * .56, half * .66, h * .5, '#aab3c3', .07);
    g.fillStyle = ink; for (let i = -4; i <= 4; i++) for (const y of [-h * .72, -h * .4]) { g.beginPath(); g.arc(i / 4.4 * half, y, Math.max(1, 2.2 * s), 0, 7); g.fill(); }
    for (let i = -3; i < 3; i++) { g.fillStyle = i % 2 ? '#22252e' : '#ffd23a'; g.fillRect(i / 3 * half, -h * .98, half / 3, 9 * s); }
  }
  if (q < .66) { g.strokeStyle = ink; g.lineWidth = Math.max(1, 2 * s); g.beginPath(); g.moveTo(half * .3, -h * .85); g.lineTo(half * .18, -h * .6); g.lineTo(half * .42, -h * .45); if (q < .33) { g.moveTo(-half * .15, -h * .8); g.lineTo(half * .05, -h * .45); g.lineTo(-half * .1, -h * .2); } g.stroke(); }
  g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(-half * .7, -h - 14 * s, half * 1.4, Math.max(4, 7 * s)); g.fillStyle = q > .5 ? '#ffd24a' : '#ff6a3a'; g.fillRect(-half * .7 + 1, -h - 14 * s + 1, (half * 1.4 - 2) * clamp(q, 0, 1), Math.max(2, 7 * s - 2));
  g.restore();
}
function quake(w) {
  const a = fade(w.z); if (a <= 0) return;
  const s = sc(w.z), Y = sy(w.z);
  g.save(); g.globalAlpha = a; g.lineCap = 'round';
  for (const [x0, x1] of [[-1.15, w.gap - .3], [w.gap + .3, 1.15]]) {
    if (x1 <= x0) continue;
    const n = Math.max(2, Math.round((x1 - x0) * 9)), line = () => { g.beginPath(); for (let i = 0; i <= n; i++) { const X = sx(x0 + (x1 - x0) * i / n, w.z), y = Y - (i % 2 ? 16 : 3) * s * (.8 + .2 * Math.sin(S.t * 18 + i)); i ? g.lineTo(X, y) : g.moveTo(X, y); } };
    line(); g.strokeStyle = 'rgba(255,90,30,.55)'; g.lineWidth = 13 * s; g.stroke(); line(); g.strokeStyle = '#ffe08a'; g.lineWidth = 4 * s; g.stroke();
  }
  g.fillStyle = 'rgba(120,255,160,.35)'; g.beginPath(); g.ellipse(sx(w.gap, w.z), Y, .26 * lane(w.z), 9 * s, 0, 0, 7); g.fill();
  g.restore();
}

function lima(x, z, name, ph, hit, back, size, helmet) {
  const a = fade(z); if (a <= 0) return;
  const im = sheet(name), s = sc(z) * size, cell = 64 * s, X = sx(x, z), Y = sy(z); g.save(); g.globalAlpha = a; shadow(x, z, 17 * size, .34);
  const bob = Math.abs(Math.sin(ph)) * -2 * s;
  if (im.complete && im.naturalWidth) {
    const fr = Math.floor(ph / 1.3) % 8, dx = X - cell / 2, dy = Y - cell * .9 + bob;
    g.drawImage(hit ? flash('p:' + name, im) : im, (fr + 8) % 8 * 64, (back ? 12 : 0) * 64, 64, 64, dx, dy, cell, cell);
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
  g.font = '900 25px system-ui'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#1c1208'; g.strokeText(Math.ceil(o.hp), 0, -20); g.fillStyle = '#fff'; g.fillText(Math.ceil(o.hp), 0, -20);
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
  for (const a of S.arcs) {
    const pts = a.pts.map(([x, z]) => [sx(x, z), sy(z) - 30 * sc(z)]), path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; for (let j = 1; j < 4; j++) g.lineTo(x0 + (x1 - x0) * j / 4 + rnd(-7, 7), y0 + (y1 - y0) * j / 4 + rnd(-7, 7)); g.lineTo(x1, y1); } };
    path(); g.strokeStyle = 'rgba(90,140,255,.5)'; g.lineWidth = 8; g.stroke(); path(); g.strokeStyle = '#eef6ff'; g.lineWidth = 2; g.stroke();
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
  for (let i = 0; i < S.shield; i++) { g.save(); g.translate(W - 22 - i * 22, 92); shieldIc(.8); g.restore(); }
  // arma y oleada
  const w = `${S.boss ? 'JEFE' : 'Oleada ' + S.wave + '/' + BOSS_WAVE} · Arma ${S.w}/${MAXW}`; g.font = '700 12px system-ui'; const tw = g.measureText(w).width, pw = tw + 42;
  glass(W - 10 - pw, 46, pw, 24, 12); g.save(); g.translate(W - 10 - pw + 18, 58); gunIc(.4); g.restore(); g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText(w, W - 10 - pw + 32, 62);
  g.textAlign = 'center';
  if (daily.gold >= MAXD && !S.over) { const m = 'Monedas azules: virtuales (no suman dinero), sí felicidad'; g.font = '700 11px system-ui'; const mw = g.measureText(m).width + 22; glass(W / 2 - mw / 2, 76, mw, 22, 11, .5); g.fillStyle = '#9fd0ff'; g.fillText(m, W / 2, 91); }
  if (S.msgT > 0) { g.globalAlpha = Math.min(1, S.msgT); const m = S.msg; g.font = '800 16px system-ui'; const mw = g.measureText(m).width + 34; glass(W / 2 - mw / 2, 106, mw, 32, 16, .55); g.fillStyle = '#8fe9ff'; g.fillText(m, W / 2, 127); g.globalAlpha = 1; }
}

function draw() {
  g.save(); if (S.shake > 0 && !S.over) g.translate(rnd(-5, 5) * Math.min(1, S.shake * 2), rnd(-4, 4) * Math.min(1, S.shake * 2));
  road(); const it = [];
  S.dec.forEach(d => it.push([d.z, () => deco(d)]));
  S.bar.forEach(o => it.push([o.z, () => barrel(o)]));
  S.rocks.forEach(r => it.push([r.z, () => rock(r)]));
  S.waves.forEach(w => it.push([w.z, () => quake(w)]));
  S.walls.forEach(w => it.push([w.z, () => barricade(w)]));
  S.ene.forEach(e => it.push([e.z, () => (e.boss ? monster(e) : e.mon ? creature(e) : zombie(e))]));
  S.coi.forEach(c => it.push([c.z, () => coinObj(c)]));
  it.sort((a, b) => b[0] - a[0]).forEach(i => i[1]());
  lima(S.x, .1, me.sheet, S.t * 9, false, true, 1, true);
  if (S.shield) { const X = sx(S.x, .1), Y = sy(.1) - 30 * sc(.1), r = 36 * sc(.1), gr = g.createRadialGradient(X, Y, r * .6, X, Y, r); gr.addColorStop(0, 'rgba(159,216,255,0)'); gr.addColorStop(1, 'rgba(159,216,255,.55)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(210,240,255,.85)'; g.lineWidth = 2; g.stroke(); }
  drawFx();
  g.textAlign = 'center'; S.txt.forEach(t => { g.globalAlpha = Math.min(1, t.l * 2); txt(t.t, sx(t.x, t.z), sy(t.z) - 100 * sc(t.z) - (1 - t.l) * 30, t.c, 16); g.globalAlpha = 1; });
  const vg = g.createRadialGradient(W / 2, H * .56, H * .3, W / 2, H * .56, H * .78); vg.addColorStop(0, 'rgba(40,20,0,0)'); vg.addColorStop(1, 'rgba(40,20,0,.3)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  if (S.flash > 0) { g.fillStyle = `rgba(255,255,255,${S.flash})`; g.fillRect(0, 0, W, H); }
  g.restore();
  hud();
  if (S.over) {
    g.fillStyle = 'rgba(12,8,4,.6)'; g.fillRect(0, 0, W, H);
    const cx0 = 24, cw = W - 48, cy0 = H / 2 - 136, ch = 296;
    g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = 'rgba(28,20,42,.92)'; g.beginPath(); g.roundRect(cx0, cy0, cw, ch, 22); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(cx0, cy0, cw, ch, 22); g.stroke();
    const tg = g.createLinearGradient(0, cy0, 0, cy0 + 70); tg.addColorStop(0, S.win ? 'rgba(255,214,90,.28)' : 'rgba(255,110,110,.22)'); tg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = tg; g.beginPath(); g.roundRect(cx0 + 1, cy0 + 1, cw - 2, 70, 21); g.fill();
    g.textAlign = 'center'; txt(S.win ? '¡Ruta completada!' : '¡Fin de la ruta!', W / 2, cy0 + 46, S.win ? '#ffd84d' : '#fff', 27, 800);
    g.font = '600 15px system-ui'; g.fillStyle = 'rgba(255,255,255,.88)'; g.fillText(`Oleada ${S.wave} · ${S.kills} enemigos derrotados`, W / 2, cy0 + 76);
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
const leave = () => finish(S.ene.some(e => e.boss && e.dying > 0));
const exit = () => { if (!S.over) leave(); location.href = '../'; };
cv.addEventListener('pointerdown', e => {
  const [x, y] = pos(e);
  if (y < 40 && Math.abs(x - W / 2) < 30) { exit(); return; }
  if (S.over && S.overT > .6) { for (const id in BT) { const b = BT[id]; if (x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]) { if (id === 'exit') location.href = '../'; else { reset(); tx = null; } return; } } return; }
  tx = (x - cxz(.1)) / lane(.1);
});
cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') tx = (pos(e)[0] - cxz(.1)) / lane(.1); });
addEventListener('pagehide', () => { if (!S.over && S.t > 0) leave(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !S.over && S.t > 0) leave(); });
let last = performance.now(); (function loop(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; step(dt); draw(); requestAnimationFrame(loop); })(last);
window.__ruta = { S: () => S, daily: () => daily, spawnBoss, spawn, addWall, step, openBarrel, dmgEnemy, WEAP, MON, BOSS_WAVE };
})();

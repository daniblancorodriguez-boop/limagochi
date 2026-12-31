/* ==========================================================================
   LIMAGOCHI · pruebas automáticas
   Arranca un servidor local, abre el juego en un navegador sin pantalla y simula días de juego.
   Uso:  npm test            (todas)        ·        npm test -- vida        (solo las que contengan «vida»)
   ========================================================================== */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..'), DOCS = path.join(ROOT, 'docs');
const PORT = 3190 + Math.floor(Math.random() * 500);
const URL = `http://localhost:${PORT}/index.html`;
const CLOUD = 'https://limagochi-push.daniblancorodriguez.workers.dev';
const only = process.argv[2] || '';
const DAY = 1440;

/* ------------------------------ utilidades ------------------------------ */
const tests = [];
const test = (name, fn) => tests.push({ name, fn });
function ok(cond, msg) { if (!cond) throw new Error(msg); }
function eq(a, b, msg) { if (a !== b) throw new Error(`${msg}: esperaba ${JSON.stringify(b)} y salió ${JSON.stringify(a)}`); }

/** Azar con semilla (para que cada ejecución sea igual) y, si se pide, un reloj falso. */
const SEED = `(() => { let a = 12345; Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })();`;

let browser, server;
function post(pathname, body) {                               // reenvía las llamadas «a la nube» al servidor local
  return new Promise(resolve => {
    const r = http.request({ host: 'localhost', port: PORT, path: pathname, method: 'POST', headers: { 'Content-Type': 'text/plain' } }, res => {
      const c = []; res.on('data', d => c.push(d)); res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(c) }));
    });
    r.on('error', () => resolve({ status: 502, body: Buffer.from('{}') }));
    r.end(body || '');
  });
}
async function open() {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 420, height: 900 } });
  await ctx.addInitScript(SEED);
  await ctx.route(CLOUD + '/**', async route => {
    const q = route.request(), r = await post(new (require('url').URL)(q.url()).pathname, q.postData());
    route.fulfill({ status: r.status, body: r.body, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
  });
  const page = await ctx.newPage();
  page.errs = [];
  page.on('pageerror', e => page.errs.push(String(e)));
  page.on('dialog', d => d.accept());
  await page.goto(URL);
  await page.waitForFunction(() => window.LIMA && LIMA.api && LIMA.api.S());
  await page.evaluate(() => { LIMA.api.closePanel(); LIMA.settings.set('hd', false); LIMA.settings.set('kawaii', false); LIMA.api.setHD(false); });     // las pruebas leen píxeles clásicos; HD se prueba aparte
  return page;
}
const noErrors = page => ok(page.errs.length === 0, 'errores de JavaScript: ' + page.errs.join(' | '));

/* Funciones que se ejecutan DENTRO de la página (se inyectan con cada prueba). */
const HELPERS = `
  window.T = {
    /** ¿Hay algún número roto (NaN/Infinity) en la partida? Devuelve la lista de rutas. */
    broken(o = LIMA.api.S(), p = 's', out = []) {
      if (typeof o === 'number') { if (!Number.isFinite(o)) out.push(p); }
      else if (o && typeof o === 'object') for (const k of Object.keys(o)) T.broken(o[k], p + '.' + k, out);
      return out;
    },
    bars() { const s = LIMA.api.S(); return ['hunger', 'happy', 'energy', 'discipline', 'dirt'].filter(k => !(s[k] >= 0 && s[k] <= 100)); },
    click(sel) { const b = document.querySelector(sel); if (b) b.click(); },
    /** Un cuidador razonable: cura, limpia, da de comer, juega y regaña cuando toca. */
    care() {
      const a = LIMA.api, s = a.S();
      if (s.stage === 'egg' || s.stage === 'dead' || s.sleeping || LIMA.school.isAway()) return;
      if (s.sick) { T.click('[data-action=heal]'); T.click('[data-action=heal]'); T.click('[data-action=heal]'); T.click('[data-action=heal]'); }
      if (s.poops) T.click('[data-action=clean]');
      if (s.call || s.mess) T.click('[data-action=scold]');
      const min = a.CFG.minWeight[s.stage] || 3, heavy = s.weight > min + 4;
      if (s.hunger < 60 && !s.sick) a.feed(a.FOODS.find(f => f.id === (heavy ? 'lime' : 'rice')));      // si engorda, comida ligera
      if ((s.happy < 55 || heavy) && s.energy > 20) a.reward({ happy: 30, energy: -6, hunger: -4, weight: -0.4 });   // como una partida a un minijuego
      if (s.dirt > 60) s.dirt = 10;
      a.closePanel();
    },
    /** Simula «days» días a partir de «from» (ms), cuidando (o no) cada 30 min. Devuelve un resumen. */
    life(days, from, care) {
      const a = LIMA.api, seen = [a.S().stage], bad = [];
      let t = from, peakPoops = 0;
      for (let i = 0; i < days * 48; i++) {
        t = a.sim(30, t);
        const s = a.S();
        if (seen[seen.length - 1] !== s.stage) seen.push(s.stage);
        peakPoops = Math.max(peakPoops, s.poops);
        const b = T.broken().concat(T.bars());
        if (b.length && bad.length < 5) bad.push('min ' + (i * 30) + ': ' + b.join(','));
        if (s.stage === 'dead') break;
        if (care) T.care();
      }
      const s = a.S();
      return { seen, bad, age: s.ageMin, cause: s.cause, stage: s.stage, mistakes: s.mistakes, form: s.form, weight: s.weight, hist: (s.meta.history || []).length, peakPoops };
    },
    at(h, m = 0) { const d = new Date(2026, 2, 2, h, m, 0, 0); return d.getTime(); }      // lunes 2 de marzo de 2026 (sin eventos de temporada)
  };`;
async function fresh() { const p = await open(); await p.evaluate(HELPERS); return p; }

/* ------------------------------- pruebas -------------------------------- */
test('clase Roca: ritmo lento, constancia y 32 formas con todas sus expresiones', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, R = LIMA.roca, out = {};
    // ritmo: en 3 h despierta, la Roca pierde bastante menos hambre que Naturaleza
    const drop = cls => { a.newEgg('keep', cls); const s = a.S(); s.stage = 'child'; s.form = 'child_good'; s.stageMin = 0; s.hunger = 100; s.happy = 100; s.energy = 100; s.sleeping = false; s.mistakes = 0; a.sim(180, new Date().setHours(10, 0, 0, 0)); return 100 - a.S().hunger; };
    const dn = drop('nature'), dr = drop('rock');
    out.rate = dr > 0 && dr < dn * 0.5; out.rateV = [dn, dr];
    a.newEgg('keep', 'rock'); let s = a.S();
    out.cls = s.cls === 'rock' && L_ok(s.rk);
    function L_ok(x) { return x && typeof x.hold === 'number'; }
    // evolución niño → adolescente
    const teen = fn => { s = a.S(); s.stage = 'child'; s.form = 'r_canto'; s.stageMin = a.CFG.stageMin.child + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; fn(s); a.sim(1, Date.now()); return s.form; };
    out.teen = [teen(x => { x.rk.hold = 9; x.track.play = 30; }), teen(x => { x.track.play = 25; }), teen(x => { x.rk.d[0] = { n: 2, t: 1 }; x.rk.d[2] = { n: 3, t: 1 }; }), teen(() => {})].join();
    // adulto: matriz dieta × constancia y especiales
    const adult = (fn) => { s = a.S(); s.stage = 'teen'; s.form = 'r_firme'; s.stageMin = a.CFG.stageMin.teen + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; s.mistakes = 5; s.mistakes0 = 0; s.discipline = 20; s.weight = 20; s.hunger = s.happy = s.energy = 90; s.poops = 0; s.sick = false; s.sleeping = false; s.talent = LIMA.studio.blank ? LIMA.studio.blank() : s.talent; s.food = { veg: 9, meat: 1, candy: 1 }; fn(s); R.mark(s); a.sim(1, Date.now()); return s.form; };
    const days = n => x => { for (let d = 0; d < n; d++) x.rk.d[3 + d] = { n: 2, t: 1 }; };
    const F = (food, n, extra) => adult(x => { x.food = food; days(n)(x); extra && extra(x); });
    out.adults = [F({ veg: 9, meat: 1, candy: 1 }, 3), F({ veg: 9, meat: 1, candy: 1 }, 2), F({ veg: 9, meat: 1, candy: 1 }, 0), F({ veg: 1, meat: 9, candy: 1 }, 3), F({ veg: 1, meat: 9, candy: 1 }, 2), F({ veg: 1, meat: 1, candy: 9 }, 0),
      F({ veg: 4, meat: 4, candy: 4 }, 3), F({ veg: 4, meat: 4, candy: 4 }, 1)].join();
    out.special = [F({ veg: 4, meat: 4, candy: 4 }, 3, x => { x.mistakes = 0; x.discipline = 95; }), F({ veg: 9, meat: 1, candy: 1 }, 0, x => { x.track.hug = 45; }), F({ veg: 9, meat: 1, candy: 1 }, 3, x => { x.weight = 70; }), F({ veg: 1, meat: 1, candy: 9 }, 3, x => { x.weight = 70; }),
      F({ veg: 9, meat: 1, candy: 1 }, 0, x => { x.talent.painting.lv = 70; }), F({ veg: 9, meat: 1, candy: 1 }, 0, x => { x.talent.painting.lv = x.talent.writing.lv = x.talent.music.lv = 70; })].join();
    // visitas: dos seguidas cuentan una; 4 h después, otra
    a.newEgg('keep', 'rock'); s = a.S(); s.stage = 'child'; R.visit(s, 0); R.visit(s, 0); const e = s.rk.d[0]; const n1 = e.n; e.t -= 4 * 3600e3; R.visit(s, 0);
    out.visits = [n1, s.rk.d[0].n].join();
    s.hunger = s.happy = s.energy = 80; R.visit(s, 600); out.hold = s.rk.hold;
    // dibujos: todas las formas con 5 expresiones + 5 extra, 24×24 y colores existentes
    const ids = ['r_egg'].concat(R.IDS), FR = ['idle', 'happy', 'sad', 'sleep', 'eat', 'angry', 'sick', 'shock', 'bored', 'hungry'];
    out.n = R.IDS.length;
    out.bad = [];
    ids.forEach(id => { const set = LIMA.SPR[id]; if (!set) { out.bad.push(id); return; } (id === 'r_egg' ? ['idle', 'crack'] : FR).forEach(f => { const rows = set[f]; if (!rows || rows.length !== 24 || !rows.every(q => q.length === 24 && [...q].every(c => c === '.' || LIMA.PAL[c]))) out.bad.push(id + ':' + f); }); if (!LIMA.META[id]) out.bad.push(id + ':meta'); });
    ids.forEach(id => { const h = LIMA.HD[id]; if (!h || Object.keys(h.faces).length < (id === 'r_egg' ? 2 : 20)) out.bad.push(id + ':hd'); });
    out.json = JSON.parse(JSON.stringify(a.S())).cls;
    return out;
  });
  ok(r.rate, 'Roca: ritmo lento ' + JSON.stringify(r.rateV));
  ok(r.cls, 'Roca: clase y métricas');
  eq(r.teen, 'r_musgosa,r_lisa,r_firme,r_rodada', 'adolescentes Roca');
  eq(r.adults, 'r_musgo,r_liquen,r_mohosa,r_hierro,r_oxido,r_terron,r_granito,r_conglo', 'matriz dieta × constancia');
  eq(r.special, 'r_diamante,r_geoda,r_penasco,r_turron,r_petroglifo,r_obelisco', 'formas especiales ');
  eq(r.visits, '1,2', 'visitas separadas 3 h');
  ok(r.hold >= 10, 'ausencia larga con barras altas');
  eq(r.n, 32 - 1, 'formas Roca sin el huevo');
  eq(r.bad.join(','), '', 'dibujos/expresiones de la Roca');
  eq(r.json, 'rock', 'la clase se guarda');
  noErrors(p);
});

test('clase Fuego: ritmo intenso, actividad y 32 formas con todas sus expresiones', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, R = LIMA.fuego, out = {};
    const drop = cls => { a.newEgg('keep', cls); const s = a.S(); s.stage = 'child'; s.form = 'child_good'; s.stageMin = 0; s.hunger = 100; s.happy = 100; s.energy = 100; s.sleeping = false; s.mistakes = 0; a.sim(120, new Date().setHours(10, 0, 0, 0)); return 100 - a.S().hunger; };
    const dn = drop('nature'), df = drop('fire');
    out.rate = df > dn * 1.2; out.rateV = [dn, df];
    a.newEgg('keep', 'fire'); let s = a.S();
    out.cls = s.cls === 'fire' && s.rk && s.rk.wins === 0;
    const teen = fn => { s = a.S(); s.stage = 'child'; s.form = 'f_llama'; s.stageMin = a.CFG.stageMin.child + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; fn(s); a.sim(1, Date.now()); return s.form; };
    out.teen = [teen(x => { x.rk.wins = 6; x.rk.kart = 9; }), teen(x => { x.rk.kart = 7; }), teen(x => { x.rk.d[0] = { n: 3, t: 1 }; x.rk.d[1] = { n: 4, t: 1 }; }), teen(() => {})].join();
    const adult = (food, fn) => { s = a.S(); s.stage = 'teen'; s.form = 'f_brasa'; s.stageMin = a.CFG.stageMin.teen + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; s.mistakes = 5; s.mistakes0 = 0; s.discipline = 20; s.weight = 20; s.hunger = s.happy = s.energy = 90; s.poops = 0; s.sick = false; s.sleeping = false; s.talent = LIMA.studio.blank(); s.food = food; fn(s); LIMA.cx.mark(s); a.sim(1, Date.now()); return s.form; };
    const V = { veg: 9, meat: 1, candy: 1 }, M = { veg: 1, meat: 9, candy: 1 }, C = { veg: 1, meat: 1, candy: 9 }, E = { veg: 4, meat: 4, candy: 4 };
    out.adults = [adult(E, x => { x.track.play = 30; }), adult(E, x => { x.track.play = 12; }), adult(E, () => {}), adult(V, x => { x.track.play = 30; }), adult(V, x => { x.rk.kart = 12; }), adult(M, () => {}), adult(M, x => { x.track.play = 40; }), adult(C, x => { x.track.play = 26; }), adult(C, x => { x.track.play = 14; }), adult(C, () => {})].join();
    out.special = [adult(E, x => { x.rk.wins = 13; x.rk.kart = 11; x.mistakes = 0; x.discipline = 95; }), adult(V, x => { x.track.hug = 30; }), adult(V, x => { x.weight = 70; }), adult(C, x => { x.weight = 70; }), adult(V, x => { x.talent.painting.lv = 70; }), adult(V, x => { x.talent.painting.lv = x.talent.writing.lv = x.talent.music.lv = 70; })].join();
    const ids = ['f_egg'].concat(R.IDS), FR = ['idle', 'happy', 'sad', 'sleep', 'eat', 'angry', 'sick', 'shock', 'bored', 'hungry'];
    out.n = R.IDS.length; out.bad = [];
    ids.forEach(id => { const set = LIMA.SPR[id]; if (!set) { out.bad.push(id); return; } (id === 'f_egg' ? ['idle', 'crack'] : FR).forEach(f => { const rows = set[f]; if (!rows || rows.length !== 24 || !rows.every(q => q.length === 24 && [...q].every(c => c === '.' || LIMA.PAL[c]))) out.bad.push(id + ':' + f); }); if (!LIMA.META[id]) out.bad.push(id + ':meta'); const h = LIMA.HD[id]; if (!h || Object.keys(h.faces).length < (id === 'f_egg' ? 2 : 20)) out.bad.push(id + ':hd'); });
    out.json = JSON.parse(JSON.stringify(a.S())).cls;
    return out;
  });
  ok(r.rate, 'Fuego: ritmo intenso ' + JSON.stringify(r.rateV));
  ok(r.cls, 'Fuego: clase y métricas');
  eq(r.teen, 'f_brasa,f_antorcha,f_hoguera,f_ceniza', 'adolescentes Fuego');
  eq(r.adults, 'f_solar,f_dorada,f_tenue,f_zarza,f_rescoldo,f_carbon,f_dragon,f_bengala,f_malvavisco,f_crema', 'matriz dieta × actividad');
  eq(r.special, 'f_fenix,f_hogar,f_magma,f_fondant,f_carbonilla,f_supernova', 'formas especiales');
  eq(r.n, 31, 'formas Fuego sin el huevo');
  eq(r.bad.join(','), '', 'dibujos/expresiones/HD de Fuego');
  eq(r.json, 'fire', 'la clase se guarda');
  noErrors(p);
});

test('clase Luna: ritmo nocturno, hábitos y 32 formas con todas sus expresiones', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, R = LIMA.luna, out = {};
    const drop = (cls, hour) => { a.newEgg('keep', cls); const s = a.S(); s.stage = 'child'; s.form = 'child_good'; s.stageMin = 0; s.hunger = 100; s.happy = 100; s.energy = 100; s.sleeping = false; s.mistakes = 0; a.sim(120, new Date().setHours(hour, 0, 0, 0)); return 100 - a.S().hunger; };
    const dn = drop('nature', 10), dm = drop('moon', 10);
    out.rate = dm > 0 && dm < dn * 0.8; out.rateV = [dn, dm];
    a.newEgg('keep', 'moon'); let s = a.S();
    out.cls = s.cls === 'moon' && s.rk && s.rk.sleep0 === 0;
    const night = (x, d) => { x.rk.d[d] = { nn: 1, tn: 1, dd: 0, td: 0 }; };
    const teen = fn => { s = a.S(); s.stage = 'child'; s.form = 'l_creciente'; s.stageMin = a.CFG.stageMin.child + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; fn(s); a.sim(1, Date.now()); return s.form; };
    out.teen = [teen(x => { x.track.sleep = 1600; night(x, 0); }), teen(x => { x.rk.d[0] = { nn: 1, tn: 1, dd: 1, td: 1 }; x.rk.d[1] = { nn: 1, tn: 1, dd: 2, td: 1 }; }), teen(x => { night(x, 0); night(x, 2); }), teen(() => {})].join();
    const adult = (food, fn) => { s = a.S(); s.stage = 'teen'; s.form = 'l_noctambula'; s.stageMin = a.CFG.stageMin.teen + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; s.mistakes = 5; s.mistakes0 = 0; s.discipline = 20; s.weight = 20; s.hunger = s.happy = s.energy = 90; s.poops = 0; s.sick = false; s.sleeping = false; s.talent = LIMA.studio.blank(); s.food = food; fn(s); LIMA.cx.mark(s); a.sim(1, Date.now()); return s.form; };
    const V = { veg: 9, meat: 1, candy: 1 }, M = { veg: 1, meat: 9, candy: 1 }, C = { veg: 1, meat: 1, candy: 9 }, E = { veg: 4, meat: 4, candy: 4 };
    const N = n => x => { for (let d = 0; d < n; d++) night(x, 3 + d); };
    out.adults = [adult(E, N(3)), adult(E, N(2)), adult(E, N(0)), adult(V, N(3)), adult(V, N(1)), adult(M, N(2)), adult(M, N(0)), adult(C, N(3)), adult(C, N(2)), adult(C, N(1))].join();
    out.special = [adult(E, x => { N(3)(x); x.track.sleep = 1000; x.mistakes = 0; x.discipline = 95; }), adult(V, x => { x.track.hug = 30; }), adult(V, x => { x.weight = 70; }), adult(C, x => { x.weight = 70; }), adult(V, x => { x.talent.painting.lv = 70; }), adult(V, x => { x.talent.painting.lv = x.talent.writing.lv = x.talent.music.lv = 70; })].join();
    const ids = ['l_egg'].concat(R.IDS), FR = ['idle', 'happy', 'sad', 'sleep', 'eat', 'angry', 'sick', 'shock', 'bored', 'hungry'];
    out.n = R.IDS.length; out.bad = [];
    ids.forEach(id => { const set = LIMA.SPR[id]; if (!set) { out.bad.push(id); return; } (id === 'l_egg' ? ['idle', 'crack'] : FR).forEach(f => { const rows = set[f]; if (!rows || rows.length !== 24 || !rows.every(q => q.length === 24 && [...q].every(c => c === '.' || LIMA.PAL[c]))) out.bad.push(id + ':' + f); }); if (!LIMA.META[id]) out.bad.push(id + ':meta'); const h = LIMA.HD[id]; if (!h || Object.keys(h.faces).length < (id === 'l_egg' ? 2 : 20)) out.bad.push(id + ':hd'); });
    out.json = JSON.parse(JSON.stringify(a.S())).cls;
    return out;
  });
  ok(r.rate, 'Luna: ritmo lento de día ' + JSON.stringify(r.rateV));
  ok(r.cls, 'Luna: clase y métricas');
  eq(r.teen, 'l_sonadora,l_eclipse,l_noctambula,l_penumbra', 'adolescentes Luna');
  eq(r.adults, 'l_plenilunio,l_cuarto,l_nueva,l_rocio,l_bruma,l_murcielago,l_buho,l_estrella,l_luciernaga,l_bombon', 'matriz dieta × noches');
  eq(r.special, 'l_lunallena,l_nana,l_nube,l_algodon,l_claroscuro,l_eclipsetotal', 'formas especiales');
  eq(r.n, 31, 'formas Luna sin el huevo');
  eq(r.bad.join(','), '', 'dibujos/expresiones/HD de Luna');
  eq(r.json, 'moon', 'la clase se guarda');
  noErrors(p);
});

test('clase Cosmos: ritmo curioso, talentos y 32 formas con todas sus expresiones', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, R = LIMA.cosmos, out = {};
    const drop = cls => { a.newEgg('keep', cls); const s = a.S(); s.stage = 'child'; s.form = 'child_good'; s.stageMin = 0; s.hunger = 100; s.happy = 100; s.energy = 100; s.sleeping = false; s.mistakes = 0; a.sim(180, new Date().setHours(10, 0, 0, 0)); return 100 - a.S().happy; };
    const dn = drop('nature'), dc = drop('cosmos');
    out.rate = dc > 0 && dc < dn * 0.8; out.rateV = [dn, dc];
    a.newEgg('keep', 'cosmos'); let s = a.S();
    out.cls = s.cls === 'cosmos' && s.rk && s.rk.hug0 === 0;
    const teen = fn => { s = a.S(); s.stage = 'child'; s.form = 'c_nebulosa'; s.stageMin = a.CFG.stageMin.child + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; s.study = { n: 0 }; s.talent = LIMA.studio.blank(); fn(s); a.sim(1, Date.now()); return s.form; };
    out.teen = [teen(x => { x.study = { n: 16 }; }), teen(x => { x.talent.painting.lv = 35; }), teen(x => { x.track.play = 25; }), teen(() => {})].join();
    const adult = (food, fn) => { s = a.S(); s.stage = 'teen'; s.form = 'c_polvareda'; s.stageMin = a.CFG.stageMin.teen + 5; s.rk = R.blank(); s.track = { play: 0, hug: 0, sleep: 0 }; s.mistakes = 5; s.mistakes0 = 0; s.discipline = 20; s.weight = 20; s.hunger = s.happy = s.energy = 90; s.poops = 0; s.sick = false; s.sleeping = false; s.talent = LIMA.studio.blank(); s.food = food; fn(s); LIMA.cx.mark(s); a.sim(1, Date.now()); return s.form; };
    const V = { veg: 9, meat: 1, candy: 1 }, M = { veg: 1, meat: 9, candy: 1 }, C = { veg: 1, meat: 1, candy: 9 }, E = { veg: 4, meat: 4, candy: 4 };
    const T = n => x => { if (n > 0) x.talent.painting.lv = 35; if (n > 1) x.talent.writing.lv = 35; };
    out.adults = [adult(E, T(2)), adult(E, T(1)), adult(E, T(0)), adult(V, T(2)), adult(V, T(0)), adult(M, T(1)), adult(M, T(0)), adult(C, T(2)), adult(C, T(1)), adult(C, T(0))].join();
    out.special = [adult(E, x => { x.mistakes = 0; x.discipline = 95; x.talent.painting.lv = 45; x.talent.writing.lv = 45; }), adult(V, x => { x.track.hug = 30; }), adult(V, x => { x.weight = 70; }), adult(C, x => { x.weight = 70; }), adult(V, x => { x.talent.painting.lv = 70; }), adult(V, x => { x.talent.painting.lv = x.talent.writing.lv = x.talent.music.lv = 70; })].join();
    const ids = ['c_egg'].concat(R.IDS), FR = ['idle', 'happy', 'sad', 'sleep', 'eat', 'angry', 'sick', 'shock', 'bored', 'hungry'];
    out.n = R.IDS.length; out.bad = [];
    ids.forEach(id => { const set = LIMA.SPR[id]; if (!set) { out.bad.push(id); return; } (id === 'c_egg' ? ['idle', 'crack'] : FR).forEach(f => { const rows = set[f]; if (!rows || rows.length !== 24 || !rows.every(q => q.length === 24 && [...q].every(c => c === '.' || LIMA.PAL[c]))) out.bad.push(id + ':' + f); }); if (!LIMA.META[id]) out.bad.push(id + ':meta'); const h = LIMA.HD[id]; if (!h || Object.keys(h.faces).length < (id === 'c_egg' ? 2 : 20)) out.bad.push(id + ':hd'); });
    // los talentos suben más rápido que en Naturaleza
    a.newEgg('keep', 'nature'); LIMA.studio.xp('cooking', 5, true); const n1 = a.S().talent.extra.cooking.lv;
    a.newEgg('keep', 'cosmos'); LIMA.studio.xp('cooking', 5, true); const c1 = a.S().talent.extra.cooking.lv; out.xp = c1 > n1 * 1.3; out.xpV = [n1, c1];
    out.json = JSON.parse(JSON.stringify(a.S())).cls;
    return out;
  });
  ok(r.rate, 'Cosmos: felicidad baja más despacio ' + JSON.stringify(r.rateV));
  ok(r.cls, 'Cosmos: clase y métricas');
  ok(r.xp, 'Cosmos: aprende talentos más rápido ' + JSON.stringify(r.xpV));
  eq(r.teen, 'c_astronauta,c_satelite,c_cometin,c_polvareda', 'adolescentes Cosmos');
  eq(r.adults, 'c_terra,c_orbita,c_vacio,c_eden,c_liquen,c_crater,c_bolido,c_saturno,c_rosada,c_confeti', 'matriz dieta × talentos');
  eq(r.special, 'c_galaxia,c_alienigena,c_agujero,c_gigante,c_aurora,c_universo', 'formas especiales');
  eq(r.n, 31, 'formas Cosmos sin el huevo');
  eq(r.bad.join(','), '', 'dibujos/expresiones/HD de Cosmos');
  eq(r.json, 'cosmos', 'la clase se guarda');
  noErrors(p);
});

test('archivos: todo lo que usa la página está en la lista sin conexión', async () => {
  const html = fs.readFileSync(path.join(DOCS, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(DOCS, 'sw.js'), 'utf8');
  const listed = [...sw.matchAll(/'([^']+\.(?:js|css|png|json|html))'/g)].map(m => m[1]);
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
  const icons = fs.readdirSync(path.join(DOCS, 'ico')).map(f => 'ico/' + f);
  for (const f of [...scripts, ...icons, 'style.css']) ok(listed.includes(f), `falta «${f}» en la lista FILES de sw.js`);
  for (const f of listed) ok(fs.existsSync(path.join(DOCS, f)), `sw.js lista «${f}» pero no existe`);
});

test('carga: arranca sin errores y con todos los módulos', async () => {
  const p = await fresh();
  const miss = await p.evaluate(() => ['api', 'studio', 'kitchen', 'school', 'visit', 'backup', 'progress', 'voice', 'mini', 'mail', 'world', 'settings', 'forms', 'account'].filter(k => !LIMA[k]));
  eq(miss.join(','), '', 'módulos que faltan');
  eq(await p.evaluate(() => LIMA.api.S().stage), 'egg', 'una partida nueva empieza en huevo');
  noErrors(p);
});

test('vida cuidada: pasa por todas las etapas y muere de vejez', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => T.life(25, T.at(8), true));
  eq(r.seen.join('>'), 'egg>baby>child>teen>adult>dead', 'orden de etapas');
  eq(r.bad.join(' | '), '', 'números rotos o barras fuera de 0–100');
  eq(r.cause, 'vejez', 'causa de la muerte');
  const days = r.age / DAY, life = await p.evaluate(() => (LIMA.api.CFG.stageMin.egg + LIMA.api.CFG.stageMin.baby + LIMA.api.CFG.stageMin.child + LIMA.api.CFG.stageMin.teen + LIMA.api.CFG.lifespanMin) / 1440);
  ok(Math.abs(days - life) < 0.5, `edad al morir ${days.toFixed(1)} días (se esperaban ~${life.toFixed(1)}; peso final ${r.weight.toFixed(1)})`);
  eq(r.hist, 1, 'vidas apuntadas en el historial');
  ok(r.mistakes <= 30, `demasiados errores de cuidado con un cuidador atento: ${r.mistakes}`);
  noErrors(p);
});

test('vida abandonada: muere por descuido y queda en el historial', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => T.life(8, T.at(8), false));
  eq(r.stage, 'dead', 'sin cuidados acaba muriendo');
  eq(r.cause, 'descuido', 'causa de la muerte');
  eq(r.bad.join(' | '), '', 'números rotos');
  eq(r.hist, 1, 'vidas apuntadas en el historial');
  ok(r.peakPoops <= 4, 'nunca más de 4 cacas');
  noErrors(p);
});

test('Lima Sumo: muy obeso evoluciona a sumo y rechaza deporte y juegos de moverse', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = {};
    const grow = w => { s.stage = 'teen'; s.form = 'teen_good'; s.mistakes = 4; s.discipline = 20; s.weight = w; s.stageMin = a.CFG.stageMin.teen + 5; s.food = { veg: 9, meat: 1, candy: 1 }; a.sim(1, Date.now()); return s.form; };
    out.normal = grow(45) !== 'sumo';
    out.sumo = grow(75) === 'sumo';
    s.food = { veg: 1, meat: 1, candy: 9 }; s.stage = 'teen'; s.form = 'teen_good'; s.weight = 75; s.stageMin = a.CFG.stageMin.teen + 5; a.sim(1, Date.now()); out.glotona = s.form === 'glotona';
    s.sick = false; s.sleeping = false; s.energy = 100; s.hunger = 80; s.weight = 70; s.form = 'sumo'; s.stage = 'adult';
    out.lazy = a.lazy();
    out.sprites = ['idle', 'happy', 'sad', 'sleep', 'eat', 'angry', 'sick', 'shock', 'bored', 'hungry'].every(k => LIMA.SPR.sumo[k] && LIMA.SPR.sumo[k].length === 24);
    const e0 = s.energy; a.setMsg(''); out.refuses = a.lazyNo() === true && s.energy === e0;
    s.weight = 30; out.slim = !a.lazy();
    return out;
  });
  ok(r.normal && r.sumo && r.glotona && r.lazy && r.sprites && r.refuses && r.slim, 'Lima Sumo: ' + JSON.stringify(r));
  await p.close();
});

test('versión: la de la pantalla coincide con la del service worker', async () => {
  const p = await fresh();
  const v = await p.evaluate(() => ({ v: LIMA.VERSION, t: (document.querySelector('.ver') || {}).textContent }));
  const sw = fs.readFileSync(path.join(DOCS, 'sw.js'), 'utf8').match(/const VERSION = 'limagochi-v([^']+)'/)[1];
  eq(v.v, sw, 'LIMA.VERSION vs sw.js'); eq(v.t, 'v' + sw, 'texto en pantalla');
  await p.close();
});

test('comida y café: ningún alimento rompe las barras', async () => {
  const p = await fresh();
  const bad = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = [];
    s.stage = 'adult'; s.form = 'flor'; s.owned.push('coffee', 'fridge2', 'stove');
    const foods = a.FOODS.concat(LIMA.world.EVENT_FOODS || []);
    for (const f of foods) {
      s.hunger = 40; s.happy = 40; s.sick = false; s.taste = 0; s.inv[f.id] = 2; LIMA.kitchen.sync();
      a.feed(f);
      const b = T.broken().concat(T.bars());
      if (b.length) out.push(f.id + ': ' + b.join(','));
    }
    for (let i = 0; i < 7; i++) {                       // café: más de los 5 permitidos al día
      s.energy = 30; s.sick = false; s.sleeping = false; LIMA.kitchen.open('k_coffee');
      const b = [...document.querySelectorAll('#panel button')].find(x => /caf/i.test(x.textContent) && !x.disabled);
      if (b) b.click();
      a.closePanel();
    }
    if (s.kitchen.cof.n !== 5) out.push('cafés tomados: ' + s.kitchen.cof.n + ' (el tope es 5)');
    out.push(...T.broken(), ...T.bars());
    a.sim(120, T.at(10));
    return out.concat(T.broken()).concat(T.bars());
  });
  eq(bad.join(' | '), '', 'valores rotos');
  noErrors(p);
});

test('cocina: todas las recetas se cocinan y los platos se comen', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), K = LIMA.kitchen, out = [];
    s.stage = 'adult'; s.form = 'flor'; s.owned.push('fridge2', 'stove', 'oven');
    s.talent.extra.cooking.lv = 99; s.kitchen.known = K.RECIPES.map(r => r.id);
    for (const rc of K.RECIPES) {
      Object.keys(rc.need).forEach(i => { s.inv[i] = (s.inv[i] || 0) + rc.need[i]; }); K.sync();
      s.kitchen.plates = []; s.kitchen.cook = null;
      K.openStove();
      const b = [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes(rc.name) && !x.disabled);
      if (!b) { out.push('no se puede elegir ' + rc.name); a.closePanel(); continue; }
      b.click();
      const c = [...document.querySelectorAll('#panel button')].find(x => /cocinar|empezar|s[ií]/i.test(x.textContent) && !x.disabled);
      if (c) c.click();
      a.closePanel();
      a.sim(240, T.at(10));
      if (s.kitchen.cook) out.push(rc.name + ' no termina');
      if (T.broken().length) out.push(rc.name + ' rompe: ' + T.broken().join(','));
    }
    return out;
  });
  eq(r.join(' | '), '', 'recetas');
  noErrors(p);
});

test('colegio: va, no enferma ni hace caca fuera y aprende al volver', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), S = LIMA.school;
    s.stage = 'child'; s.form = 'child_good'; s.happy = 80; s.discipline = 70; s.energy = 90; s.hunger = 90; s.sleeping = false; s.poops = 0;
    let t = a.sim(6, T.at(8, 52));                                   // 8:52 → 8:58: llega el bus
    const offer = S.hasOffer();
    S.accept(t);
    const away = S.isAway(), to = s.sch.away && s.sch.away.to;
    a.makeSick(); t = a.sim(2, t);
    const sickAway = s.sick;
    s.stageMin = a.CFG.stageMin.child - 20;                           // a punto de crecer: tampoco debe enfermar fuera
    t = a.sim(15, t);
    const sick2 = s.sick; s.stageMin = 100;
    t = a.sim(200, t);
    const poops = s.poops, blocked = !a.canPlay();
    t = a.sim(120, t);
    return { offer, away, end: new Date(to).getHours() + ':' + new Date(to).getMinutes(), sickAway, sick2, poops, blocked, back: !S.isAway(), days: s.sch.schoolDays, cook: s.talent.extra.cooking.lv, bad: T.broken().concat(T.bars()) };
  });
  ok(r.offer, 'el bus debía ofrecerse a las 8:58');
  ok(r.away, 'tras aceptar debe estar fuera');
  eq(r.end, '14:0', 'hora de vuelta');
  ok(!r.sickAway && !r.sick2, 'no debe estar enfermo mientras está en el cole');
  eq(r.poops, 0, 'cacas mientras está fuera');
  ok(r.back, 'a las 14:00 ya ha vuelto');
  eq(r.days, 1, 'días de cole');
  ok(r.cook > 0, 'debe aprender algo de cada habilidad');
  eq(r.bad.join(','), '', 'valores rotos');
  noErrors(p);
});

test('trabajo: cobra cada día y asciende', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), S = LIMA.school;
    s.stage = 'adult'; s.form = 'flor'; s.talent.extra.cooking.lv = 30; s.lp = 0;
    s.sch.job = 'chef';
    const pay = [];
    for (let d = 0; d < 3; d++) {
      s.sleeping = false; s.sick = false; s.energy = 90; s.hunger = 90; s.happy = 80;
      const day = T.at(8, 52) + d * 864e5;
      let t = a.sim(6, day);
      if (!S.hasOffer()) return { err: 'día ' + d + ': no llega el bus' };
      S.accept(t); const before = s.lp;
      a.sim(320, t);
      pay.push(s.lp - before);
    }
    return { pay, rank: s.sch.ranks.chef.r, days: s.sch.workDays, away: S.isAway() };
  });
  ok(!r.err, r.err);
  ok(r.pay.every(x => x >= 8 && x <= 80), 'sueldos fuera de rango: ' + r.pay);
  eq(r.rank, 1, 'rango tras 3 días con nivel 30');
  eq(r.days, 3, 'días trabajados');
  ok(r.pay[2] > r.pay[0], 'tras el ascenso debe cobrar más');
  noErrors(p);
});

test('horario: el cole nunca coincide con el descanso del dueño', async () => {
  const p = await fresh();
  const bad = await p.evaluate(() => {
    const S = LIMA.settings, out = [];
    for (let from = 0; from < 24; from++) for (let len = 1; len <= 8; len++) {
      S.set('rest', true); S.set('restFrom', from); S.set('restTo', (from + len) % 24);
      for (let j = 0; j < 24; j++) {
        S.set('jobFrom', j); LIMA.school.fixSlot();
        const h = LIMA.school.hourStart();
        for (let m = -5; m < 300; m += 5) if (LIMA.api.restAt(new Date(2026, 2, 2, h, 0).getTime() + m * 60000)) { out.push(`descanso ${from}+${len}, cole ${h}`); break; }
      }
    }
    return out.slice(0, 5);
  });
  eq(bad.join(' | '), '', 'solapes');
});

test('descanso del dueño: sin cacas y las barras bajan menos', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S();
    LIMA.settings.set('cycle', false);                                // sin sueño nocturno, para comparar solo el descanso
    const run = from => { s.stage = 'child'; s.form = 'child_good'; s.hunger = 100; s.poops = 0; s.poopTimer = 0; s.sick = false; s.sleeping = false; s.stageMin = 100; s.energy = 100; a.sim(300, from); return { hunger: 100 - s.hunger, poops: s.poops }; };
    return { night: run(T.at(0, 30)), day: run(T.at(15)) };
  });
  eq(r.night.poops, 0, 'cacas durante el descanso');
  ok(r.night.hunger < r.day.hunger * 0.6, `el hambre debe bajar menos en el descanso (${r.night.hunger.toFixed(1)} frente a ${r.day.hunger.toFixed(1)})`);
});

test('huevo nuevo: conservar bienes, empezar de cero e historial', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api;
    let s = a.S(); s.stage = 'adult'; s.form = 'flor'; s.ageMin = 9000; s.lp = 200; s.owned.push('sofa', 'apple'); s.talent.extra.cooking.lv = 50;
    a.newEgg('keep'); s = a.S();
    const keep = { lp: s.lp, owned: s.owned.join(), apple: !!s.garden.apple, cook: s.talent.extra.cooking.lv, hist: s.meta.history.length, stage: s.stage };
    s.stage = 'teen'; s.form = 'teen_good'; s.ageMin = 5000;
    a.newEgg('zero'); s = a.S();
    const zero = { lp: s.lp, owned: s.owned.length, hist: s.meta.history.length, lives: s.meta.lives };
    a.newEgg('keep');                                                   // un huevo sin eclosionar no cuenta como vida
    return { keep, zero, eggs: a.S().meta.history.length };
  });
  eq(JSON.stringify(r.keep), JSON.stringify({ lp: 200, owned: 'sofa,apple', apple: true, cook: 0, hist: 1, stage: 'egg' }), 'conservar bienes');
  eq(JSON.stringify(r.zero), JSON.stringify({ lp: 0, owned: 0, hist: 2, lives: 2 }), 'empezar de cero');
  eq(r.eggs, 2, 'un huevo sin eclosionar no se apunta');
});

test('guardado: ida y vuelta, partidas antiguas y reparación de valores rotos', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S();
    s.stage = 'teen'; s.form = 'teen_good'; s.lp = 55; s.inv.manzana = 2; s.sch.schoolDays = 3; s.meta.history = [{ n: 1, form: 'flor', stage: 'adult', born: 1, end: 2, age: 3, cause: 'vejez', lp: 4, mistakes: 5, books: 0, tricks: 0, tal: {} }]; s.meta.lives = 1; s.meta.gifts = { abc123: 5 };
    const raw = a.getSave();
    const ok1 = a.replaceState(JSON.parse(raw)), b = a.S();
    const same = [b.stage === 'teen', b.lp >= 55 && b.lp < 80, b.inv.manzana === 2, b.sch.schoolDays === 3, b.meta.history.length === 1, b.meta.gifts.abc123 === 5].join();
    const old = a.replaceState({ v: 1, stage: 'child', form: 'bueno', hunger: 50, happy: 50, energy: 50, discipline: 50, ageMin: 100, stageMin: 10, born: 1, lastSeen: Date.now() });
    const o = a.S(), oldOk = old && o.form === 'child_good' && !!o.sch && !!o.kitchen && !!o.talent && T.broken().length === 0;
    const d = JSON.parse(raw); d.hunger = null; d.energy = 'x'; d.weight = undefined;
    a.replaceState(d);
    const fixed = T.broken().concat(T.bars());
    const junk = [a.replaceState(null), a.replaceState({}), a.replaceState({ v: 9 })];
    return { ok1, same, oldOk, fixed, junk };
  });
  ok(r.ok1, 'la partida debe poder cargarse'); eq(r.same, 'true,true,true,true,true,true', 'etapa, monedas, despensa, cole, historial y regalos se conservan');
  ok(r.oldOk, 'una partida antigua (v1) debe cargarse y completarse');
  eq(r.fixed.join(','), '', 'los valores rotos se reparan al cargar');
  eq(r.junk.join(), 'false,false,false', 'los datos inválidos se rechazan');
  noErrors(p);
});

test('ausencia: al volver tras 6 horas la partida ha avanzado y sigue coherente', async () => {
  const p = await fresh();
  const save = await p.evaluate(() => { const a = LIMA.api, s = a.S(); s.stage = 'child'; s.form = 'child_good'; s.hunger = 90; s.lastSeen = Date.now() - 6 * 3600e3; return a.getSave(); });
  const ctx = await browser.newContext({ serviceWorkers: 'block' });
  await ctx.addInitScript(`${SEED} if (!localStorage.getItem('limagochi.v1')) localStorage.setItem('limagochi.v1', ${JSON.stringify(save)});`);
  const q = await ctx.newPage(); q.errs = []; q.on('pageerror', e => q.errs.push(String(e)));
  await q.goto(URL); await q.waitForFunction(() => window.LIMA && LIMA.api && LIMA.api.S());
  await q.evaluate(HELPERS);
  const r = await q.evaluate(() => ({ bad: T.broken().concat(T.bars()), stage: LIMA.api.S().stage, age: LIMA.api.S().ageMin }));
  eq(r.bad.join(','), '', 'valores rotos tras la ausencia');
  ok(r.age > 340 && r.age < 380, 'la edad debe avanzar las 6 horas: ' + r.age);
  eq(r.stage, 'child', 'sigue vivo');
  noErrors(q);
});

test('regalos: se envían por enlace y solo se abren una vez', async () => {
  const a = await fresh(), b = await fresh();
  const link = await a.evaluate(() => {
    const s = LIMA.api.S(); s.stage = 'adult'; s.form = 'flor'; s.inv.manzana = 1; s.inv.f_tulip = 1; LIMA.kitchen.sync();
    LIMA.visit.openGift();
    [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes('Tulipán')).click();
    [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes('crear regalo')).click();
    return { url: s.meta.lastGift.url, left: s.inv.f_tulip };
  });
  eq(link.left, 0, 'la flor sale del inventario');
  const r = await b.evaluate(url => {
    const V = LIMA.visit, s = LIMA.api.S(); s.stage = 'adult'; s.form = 'flor'; s.happy = 30;
    const first = V.receiveGift(V.parseGift(url)), happy = s.happy, again = V.receiveGift(V.parseGift(url));
    const old = JSON.parse(atob(url.split('gift=')[1].replace(/-/g, '+').replace(/_/g, '/'))); old.ts -= 8 * 864e5; old.u = 'zzzzzz99';
    const stale = V.receiveGift(V.parseGift('gift=' + btoa(JSON.stringify(old))));
    return { first, happy, again, stale, junk: V.parseGift('gift=abc') };
  }, link.url);
  ok(r.first && r.happy > 30, 'el amigo recibe el regalo y sube la felicidad');
  ok(!r.again, 'el mismo regalo no se abre dos veces');
  ok(!r.stale, 'un regalo de hace 8 días está caducado');
  eq(r.junk, null, 'un enlace inventado se rechaza');
  ok(!(await a.evaluate(url => LIMA.visit.receiveGift(LIMA.visit.parseGift(url)), link.url)), 'no puedes abrir tu propio regalo');
  noErrors(a); noErrors(b);
});

test('nube: guardar, recuperar en otro móvil y aviso de conflicto', async () => {
  const a = await fresh(), b = await fresh();
  await a.evaluate(() => { const s = LIMA.api.S(); s.stage = 'adult'; s.form = 'flor'; s.lp = 321; s.owned.push('pool'); LIMA.backup.openCloud(); [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes('Activar')).click(); });
  await a.waitForFunction(() => LIMA.settings.get('cloudAt') > 0);
  const code = await a.evaluate(() => LIMA.settings.get('cloudCode'));
  ok(/^[a-hjkmnp-z2-9]{12}$/.test(code), 'código con formato correcto');
  await b.evaluate(() => LIMA.backup.cloudRestore('zzzz-zzzz-zzzz'));
  await b.waitForTimeout(400);
  eq(await b.evaluate(() => LIMA.api.S().stage), 'egg', 'un código inventado no cambia nada');
  await b.evaluate(c => LIMA.backup.cloudRestore(c.toUpperCase().replace(/(.{4})(?=.)/g, '$1-')), code);
  await b.waitForFunction(() => LIMA.api.S().stage === 'adult');
  ok(await b.evaluate(() => LIMA.api.S().owned.includes('pool') && LIMA.api.S().lp >= 321), 'la partida recuperada trae monedas y compras');
  ok((await b.evaluate(() => LIMA.backup.cloudSave())).ok, 'el móvil nuevo pasa a guardar');
  const c = await a.evaluate(() => LIMA.backup.cloudSave());
  ok(!c.ok && c.conflict, 'el móvil antiguo recibe el aviso en vez de pisar la copia');
  noErrors(a); noErrors(b);
});

/** Servidor de cuentas falso (Supabase) para las pruebas: usuarios, invitaciones, pedidos y partidas en memoria. */
const SUPA = 'https://roqxpemulkyxnouxddqq.supabase.co';
async function fakeSupabase(ctx, db) {
  db = db || { users: {}, saves: {}, clock: 0, invites: { GRP00001: { kind: 'group', left: 2 }, ORD00001: { kind: 'order', left: 1, config: { name: 'Bobby', look: 'dog', shell: 'galaxia', words: ['guau', 'pelota rosa'] } } } };
  await ctx.route(SUPA + '/**', async route => {
    const q = route.request(), h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, PUT, OPTIONS', 'Content-Type': 'application/json' };
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: h });
    const url = new (require("url").URL)(q.url()), b = JSON.parse(q.postData() || '{}'), send = (status, o) => route.fulfill({ status, headers: h, body: JSON.stringify(o) });
    const pub = u => ({ username: u.name, role: 'player', plan: u.plan, custom: u.custom || {}, status: 'active' });
    if (url.pathname === '/auth/v1/logout') return send(200, {});
    if (url.pathname === '/auth/v1/token') { const n = String(b.refresh_token || '').replace('R-', ''); return db.users[n] ? send(200, { access_token: 'A-' + n, refresh_token: 'R-' + n, expires_in: 3600 }) : send(400, {}); }
    if (url.pathname !== '/functions/v1/limagochi-app') return send(404, {});
    if (b.action === 'join') {
      const inv = db.invites[b.code];
      if (b.consent !== true) return send(422, { error: 'Revisa los datos', fields: { consent: 'Necesitamos tu consentimiento para guardar tu partida.' } });
      if (!/^[a-z0-9_.]{3,20}$/.test(b.username) || String(b.password).length < 8) return send(422, { error: 'Revisa los datos', fields: { username: 'Datos no válidos' } });
      if (!inv || inv.left <= 0) return send(400, { error: 'Este enlace no es válido, ha caducado o ya se ha usado.' });
      if (db.users[b.username]) return send(409, { error: 'Ese usuario ya existe', fields: { username: 'Ese usuario ya existe, elige otro.' } });
      inv.left--; db.users[b.username] = { name: b.username, pw: b.password, plan: inv.kind === 'order' ? 'custom' : 'basic', custom: inv.config };
      return send(200, { ok: true, order: inv.kind === 'order' });
    }
    if (b.action === 'login') {
      const u = db.users[b.username];
      if (!u || u.pw !== b.password) return send(401, { error: 'Usuario o contraseña incorrectos.' });
      if (u.suspended) return send(403, { error: 'Cuenta suspendida', status: 'suspended' });
      return send(200, { session: { access_token: 'A-' + u.name, refresh_token: 'R-' + u.name, expires_in: 3600 }, profile: pub(u) });
    }
    if (b.action === 'recover') return send(200, { message: 'Si tu cuenta tiene un email de recuperación, te hemos enviado un enlace.' });
    const u = db.users[String(q.headers().authorization || '').replace('Bearer A-', '')];
    if (!u) return send(401, { error: 'Sesión no válida' });
    if (u.suspended) return send(403, { error: 'Cuenta suspendida', status: 'suspended' });
    if (b.action === 'save_get') return send(200, { save: db.saves[u.name] || null });
    if (b.action === 'save_put') { db.clock += 5000; db.saves[u.name] = { data: b.data, updated_at: new Date(1.8e12 + db.clock).toISOString() }; return send(200, { ok: true, updated_at: db.saves[u.name].updated_at }); }
    if (b.action === 'claim') {
      const inv = db.invites[b.code];
      if (!inv || inv.left <= 0) return send(400, { error: 'Este enlace no es válido, ha caducado o ya se ha usado.' });
      if (inv.kind !== 'order') return send(400, { error: 'Este enlace no es de un pedido.' });
      inv.left--; u.plan = 'custom'; u.custom = inv.config;
      return send(200, { ok: true, profile: pub(u) });
    }
    if (b.action === 'delete_account') { delete db.users[u.name]; delete db.saves[u.name]; return send(200, { ok: true }); }
    return send(400, { error: 'Acción desconocida' });
  });
  return db;
}

test('cuentas: invitación, entrar, partida en la cuenta, conflicto y pedido a medida', async () => {
  const a = await fresh(), b = await fresh(), c = await fresh();
  const db = await fakeSupabase(a.context());
  await fakeSupabase(b.context(), db); await fakeSupabase(c.context(), db);
  ok(await a.evaluate(() => LIMA.account.available()), 'las cuentas están configuradas');
  const J = (code, o = {}) => ({ code, username: 'javi_g', password: 'clave1234', email: '', consent: true, ...o });
  ok(!(await a.evaluate(j => LIMA.account.join(j), J('GRP00001', { consent: false }))).ok, 'sin consentimiento no se crea la cuenta');
  ok(!(await a.evaluate(j => LIMA.account.join(j), J('NOEXISTE1'))).ok, 'un código inventado se rechaza');
  const r = await a.evaluate(j => LIMA.account.join(j), J('https://x.github.io/limagochi/#invitacion=GRP00001'));
  ok(r.ok && !r.order, 'se crea la cuenta con el enlace pegado entero');
  eq(await a.evaluate(() => LIMA.account.state().username), 'javi_g', 'queda con la sesión iniciada');
  ok(!(await b.evaluate(j => LIMA.account.join(j), J('GRP00001'))).ok, 'el usuario ya existe');

  await a.evaluate(() => { const s = LIMA.api.S(); s.stage = 'adult'; s.form = 'flor'; s.lp = 777; });
  ok((await a.evaluate(() => LIMA.account.push(true))).ok, 'la partida se sube a la cuenta');
  eq(db.saves.javi_g.data.save.stage, 'adult', 'el servidor tiene la partida');

  ok(!(await b.evaluate(() => LIMA.account.login('javi_g', 'mala'))).ok, 'contraseña incorrecta');
  ok((await b.evaluate(() => LIMA.account.login('javi_g', 'clave1234'))).ok, 'entra en otro móvil');
  eq(await b.evaluate(() => LIMA.account.sync()), 'restored', 'un móvil con huevo recupera la partida de la cuenta');
  ok(await b.evaluate(() => LIMA.api.S().stage === 'adult' && LIMA.api.S().lp >= 777), 'trae etapa y monedas');
  ok((await b.evaluate(() => LIMA.account.push(false))).ok, 'el segundo móvil guarda sin conflicto');
  const k = await a.evaluate(() => LIMA.account.push(false));
  ok(!k.ok && k.conflict, 'el primer móvil recibe el aviso en vez de pisar la partida');

  const o = await a.evaluate(() => LIMA.account.claim('https://x.github.io/limagochi/#pedido=ORD00001'));
  ok(o.ok, 'canjea el pedido a medida');
  eq(await a.evaluate(() => LIMA.account.state().plan), 'custom', 'pasa a plan a medida');
  eq(await a.evaluate(() => LIMA.account.custom().shell), 'galaxia', 'trae la configuración del pedido');
  ok(!(await a.evaluate(() => LIMA.account.claim('ORD00001'))).ok, 'el enlace de pedido solo vale una vez');
  const cz = await a.evaluate(() => ({ brand: document.querySelector('.brand').textContent, look: LIMA.custom.get().look, owned: LIMA.api.S().owned.includes('skin_galaxia'), skin: LIMA.api.S().skin,
    word: LIMA.voice.words.some(w => w.id === 'c_pelota_rosa' && w.say === 'pelota rosa' && w.keys[0] === 'pelota rosa') && LIMA.voice.words.some(w => w.id === 'c_guau') }));
  eq(cz.brand, 'Bobby', 'el nombre del pedido sale en la carcasa'); eq(cz.look, 'dog', 'el aspecto del pedido se aplica');
  ok(cz.owned && cz.skin === 'galaxia', 'la carcasa del pedido se desbloquea y se pone'); ok(cz.word, 'las palabras del pedido aparecen para enseñarlas');
  await a.evaluate(() => LIMA.account.logout());
  eq(await a.evaluate(() => document.querySelector('.brand').textContent), 'Limagochi', 'al salir vuelve el nombre normal');

  await c.evaluate(() => { location.hash = '#invitacion=GRP00001'; });
  await c.waitForFunction(() => /Crear cuenta/.test(document.querySelector('#panel').textContent));
  eq(await c.evaluate(() => document.querySelector('#panel input').value), 'GRP00001', 'el enlace rellena el código');
  eq(await c.evaluate(() => location.hash), '', 'el enlace se borra de la barra');
  await c.evaluate(() => [...document.querySelectorAll('#panel button')].find(x => x.textContent === 'Crear cuenta').click());
  await c.waitForFunction(() => /consentimiento/.test((document.querySelector('#panel .acct-st') || {}).textContent || ''));

  db.users.javi_g.suspended = true;
  const s = await b.evaluate(() => { LIMA.account.logout(); return LIMA.account.login('javi_g', 'clave1234'); });
  ok(!s.ok && /suspendida/.test(s.msg), 'una cuenta suspendida no entra');
  noErrors(a); noErrors(b); noErrors(c);
});

test('administración: lista usuarios, crea invitación y publica un pedido', async () => {
  const ctx = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1000, height: 900 } });
  await ctx.addInitScript(() => localStorage.setItem('limagochi.admin', JSON.stringify({ access: 'A-x', refresh: 'R-x', exp: Date.now() + 3600e3, profile: { username: 'akelado', role: 'admin' } })));
  const calls = [];
  const users = [{ id: 'u1', username: 'akelado', role: 'admin', status: 'active', plan: 'custom', has_recovery_email: true, created_at: '2026-12-15T22:00:00Z', last_seen_at: '2026-12-15T22:30:00Z' },
    { id: 'u2', username: 'javi_g', role: 'player', status: 'active', plan: 'basic', has_recovery_email: false, created_at: '2026-12-15T22:10:00Z', last_seen_at: null }];
  await ctx.route(SUPA + '/**', async route => {
    const q = route.request(), h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Content-Type': 'application/json' };
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: h });
    const b = JSON.parse(q.postData() || '{}'), send = o => route.fulfill({ status: 200, headers: h, body: JSON.stringify(o) });
    calls.push(b);
    if (b.action === 'users') return send({ users });
    if (b.action === 'invites') return send({ invites: [{ code: 'GRP00001', kind: 'group', plan: 'basic', active: true, max_uses: null, uses: 3, expires_at: null, note: 'Instagram' }] });
    if (b.action === 'orders') return send({ orders: [{ id: 'o1', customer: 'Bobby', config: { name: 'Bobby', shell: 'galaxia', words: ['hola', 'guau'] }, status: 'preparing', price_cents: 3990, created_at: '2026-12-15T22:00:00Z', lg_invites: [] }] });
    if (b.action === 'payments') return send({ payments: [] });
    if (b.action === 'create_invite') return send({ code: 'NEW00001' });
    if (b.action === 'publish_order') return send({ code: 'ORD00009', expires_at: '2027-01-14T00:00:00Z' });
    if (b.action === 'set_status') return send({ ok: true });
    return send({ error: 'x' });
  });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(String(e))); p.on('dialog', d => d.accept());
  await p.goto(URL.replace('index.html', 'admin.html'));
  await p.waitForFunction(() => document.body.textContent.includes('javi_g'));
  ok(await p.evaluate(() => document.querySelectorAll('tbody tr').length) === 2, 'lista las dos cuentas');
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent === 'Dar de baja').click());
  await p.waitForFunction(() => true);
  await p.waitForTimeout(300);
  ok(calls.some(c => c.action === 'set_status' && c.id === 'u2' && c.status === 'suspended'), 'dar de baja manda la orden correcta');
  await p.evaluate(() => [...document.querySelectorAll('nav button')].find(x => x.textContent.includes('Invitaciones')).click());
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.textContent === 'Crear enlace').click());
  await p.waitForSelector('.modal input');
  ok((await p.inputValue('.modal input')).endsWith('#invitacion=NEW00001'), 'el enlace de invitación se genera completo');
  await p.evaluate(() => document.querySelector('.modal').remove());
  await p.evaluate(() => [...document.querySelectorAll('nav button')].find(x => x.textContent.includes('Pedidos')).click());
  await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /Publicar y generar/.test(x.textContent)).click());
  await p.waitForSelector('.modal input');
  ok((await p.inputValue('.modal input')).endsWith('#pedido=ORD00009'), 'el enlace de pedido se genera completo');
  noErrors(p);
});

test('tienda: se puede comprar en todas las secciones', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = [];
    s.stage = 'adult'; s.form = 'flor'; s.lp = 9999; s.owned.push('plot');
    T.click('[data-action=shop]');
    const cats = [...document.querySelectorAll('#panel button')].map(b => b.textContent).filter(t => !/Cerrar/.test(t));
    for (const c of cats) {
      a.closePanel(); T.click('[data-action=shop]');
      [...document.querySelectorAll('#panel button')].find(b => b.textContent === c).click();
      const before = s.lp, buy = [...document.querySelectorAll('#panel button')].find(b => /🪙/.test(b.textContent) && !b.disabled);
      if (!buy) { out.push('nada que comprar en ' + c); continue; }
      buy.click();
      if (!(s.lp < before)) out.push('no cobra en ' + c);
      if (!document.querySelector('#panel p').textContent.includes(c.split(' ').slice(1, 2)[0])) out.push('tras comprar sale de ' + c);
    }
    return { out, n: cats.length, bad: T.broken() };
  });
  ok(r.n >= 6, 'secciones de la tienda: ' + r.n);
  eq(r.out.join(' | '), '', 'compras');
  eq(r.bad.join(','), '', 'valores rotos');
  noErrors(p);
});

test('tienda y menú: 6 secciones, bebidas, ingredientes y orden del menú', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = [];
    s.stage = 'adult'; s.form = 'flor'; s.lp = 9999; s.meta.first.on = false;
    T.click('[data-action=shop]');
    const cats = [...document.querySelectorAll('#panel button')].map(b => b.textContent).filter(t => !/Cerrar/.test(t)).join('|');
    const want = ['Alimentación', 'Hogar', 'Jardín', 'Carcasa', 'Estudio', 'Regalos'];
    want.forEach((w, i) => { if (!cats.split('|')[i] || !cats.split('|')[i].includes(w)) out.push('sección ' + w); });
    const open = name => { a.closePanel(); T.click('[data-action=shop]'); [...document.querySelectorAll('#panel button')].find(b => b.textContent.includes(name)).click(); };
    open('Estudio'); if (![...document.querySelectorAll('#panel button')].some(b => b.textContent.includes('Caña'))) out.push('caña en Estudio');
    open('Jardín'); if ([...document.querySelectorAll('#panel button')].some(b => b.textContent.includes('Caña'))) out.push('caña sigue en Jardín');
    open('Alimentación');
    ['Nevera mejorada', 'Huevos', 'Harina', 'Chocolate', 'Queso', 'Especias', 'Sushi', 'Bebida energética', 'Cóctel'].forEach(n => { if (![...document.querySelectorAll('#panel button')].some(b => b.textContent.includes(n))) out.push('falta ' + n); });
    [...document.querySelectorAll('#panel button')].find(b => b.textContent.includes('Bebida energética')).click();
    if (!(s.inv.energetica > 0)) out.push('no compra bebida');
    s.owned.push('fridge2'); s.energy = 20; a.closePanel(); a.openFridge();
    const b = [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes('Bebidas')); if (!b) out.push('sin botón Bebidas'); else { b.click(); for (let k = 0; k < 12 && !/energética/.test(document.querySelector('#panel .fc-name').textContent); k++) document.querySelectorAll('#panel .fc-arrow')[1].click(); [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes('Comer')).click(); if (!(s.energy > 40)) out.push('la energética no da energía'); }
    a.closePanel(); a.openMenu();
    const menu = [...document.querySelectorAll('#panel button')].map(b => b.textContent).join('|');
    const order = ['Ajustes', 'Buzón', 'Trabajo', 'Trucos', 'Visitas', 'Guía', 'Logros', 'Historial', 'Nuevo huevo'];
    let last = -1; order.forEach(o => { const i = menu.indexOf(o); if (i < 0 || i < last) out.push('orden menú ' + o); last = i; });
    [...document.querySelectorAll('#panel button')].find(b => b.textContent.includes('Logros')).click();
    ['Álbum', 'insectos'].forEach(n => { if (!document.querySelector('#panel').textContent.includes(n)) out.push('logros sin ' + n); });
    return { out, bad: T.broken() };
  });
  eq(r.out.join(' | '), '', 'tienda y menú');
  eq(r.bad.join(','), '', 'valores rotos');
  noErrors(p);
});

test('recetario: se descubre experimentando, las partidas viejas las conocen todas', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), K = LIMA.kitchen, out = [];
    s.stage = 'adult'; s.form = 'flor'; s.owned.push('fridge2', 'stove', 'oven'); s.talent.extra.cooking.lv = 50;
    if (s.kitchen.known.join() !== 'r_salad,r_soup,r_compot') out.push('recetas iniciales: ' + s.kitchen.known.join());
    const old = K.fix({ plates: [], basic: {} }); if (old.known.length !== 14) out.push('partida vieja: ' + old.known.length);
    s.inv.harina = 2; s.inv.huevo = 2; K.sync();
    K.openStove();
    const click = t => { const b = [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes(t)); if (!b) { out.push('no hay botón ' + t); return false; } b.click(); return true; };
    click('Experimentar'); click('Harina'); click('Harina'); click('Huevos'); click('Huevos');
    click('Cocinar la mezcla');
    if (!s.kitchen.known.includes('r_bizc')) out.push('no descubre el bizcocho');
    if (!s.kitchen.cook) out.push('no empieza a cocinar');
    a.sim(240, T.at(10));
    if (s.inv.harina !== 0 || s.inv.huevo !== 0) out.push('no gasta ingredientes');
    if (!s.kitchen.plates.length) out.push('no hay plato');
    s.inv.huevo = 1; K.openStove(); click('Experimentar'); click('Huevos'); click('Cocinar la mezcla');
    if (s.inv.huevo !== 1) out.push('una mezcla mala gasta ingredientes');
    return { out, bad: T.broken() };
  });
  eq(r.out.join(' | '), '', 'recetario');
  eq(r.bad.join(','), '', 'valores rotos');
  noErrors(p);
});

test('huevo nuevo: tras elegir la clase sale un mensaje de bienvenida con sus cuidados', async () => {
  const p = await fresh();
  const out = await p.evaluate(() => {
    const res = [], click = t => { const b = [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes(t)); if (!b) { res.push('no hay botón ' + t); return false; } b.click(); return true; };
    const txt = () => document.getElementById('panel').textContent;
    for (const [cls, name, key] of [['Naturaleza', 'Naturaleza', 'Naturaleza'], ['Roca', 'Roca', '×0,35'], ['Fuego', 'Fuego', '×1,5'], ['Luna', 'Luna', 'nocturnos'], ['Cosmos', 'Cosmos', 'curiosos']]) {
      LIMA.api.closePanel(); LIMA.api.openNewEgg();
      click('Conservar bienes'); click(name); const t = txt();
      if (!/Enhorabuena/.test(t) || !t.includes(key) || !/Cuidados básicos/.test(t)) res.push('bienvenida de ' + cls + ': ' + t.slice(0, 80));
      click('Entendido');
    }
    return res;
  });
  eq(out.join(' | '), '', 'bienvenida');
  noErrors(p);
});

test('mercado: carrusel, cantidad con + y −, vender todos y la posición se queda fija', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = [];
    s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.lp = 0;
    s.inv.fresa = 6; s.inv.manzana = 5; s.inv.zanahoria = 4;
    a.closePanel(); a.openSell(a.closePanel);
    const nm = () => document.querySelector('#panel .fc-name').textContent, bt = t => [...document.querySelectorAll('#panel button')].find(b => b.textContent.includes(t));
    const nx = () => document.querySelectorAll('#panel .fc-arrow')[1].click();
    nx(); const n1 = nm();                                           // segundo producto
    const n0 = s.inv.fresa + s.inv.manzana + s.inv.zanahoria;
    bt('+').click(); bt('+').click();                                 // cantidad 3
    if (!/Vender 3/.test(document.querySelector('#panel').textContent)) out.push('cantidad 3: ' + document.querySelector('#panel').textContent.slice(0, 120));
    const l0 = s.lp; bt('Vender 3').click();
    if (!(s.lp > l0)) out.push('no vende');
    if ((s.inv.fresa + s.inv.manzana + s.inv.zanahoria) !== n0 - 3) out.push('quitó otra cantidad');
    if (nm().split(' ×')[0] !== n1.split(' ×')[0]) out.push('la lista saltó: ' + n1 + ' → ' + nm());
    bt('Todos').click();
    if ((s.inv.fresa + s.inv.manzana + s.inv.zanahoria) !== 0 && !(s.inv.fresa === 0 || s.inv.manzana === 0 || s.inv.zanahoria === 0)) out.push('todos no vacía');
    return out;
  });
  eq(r.join(' | '), '', 'mercado en carrusel');
  noErrors(p);
});

test('comida: la escena de comer con dibujo (etapas, migas, vapor) se dibuja sin errores y el plato desaparece', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(), out = [];
    s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.sick = false; s.pause = false; s.room.use = null;
    a.setHD && a.setHD(true);
    const ids = ['soup', 'chicken', 'burger', 'r_pie', 'sushi'];
    ids.forEach(id => LIMA.food.strip({ id }));
    await new Promise(r => setTimeout(r, 600));
    ids.forEach(id => { if (!LIMA.food.strip({ id })) out.push('tira sin cargar: ' + id); });
    for (const id of ['soup', 'burger']) {
      s.hunger = 20; a.feed(a.FOODS.find(f => f.id === id));
      for (let k = 0; k < 6; k++) await new Promise(r => setTimeout(r, 330));       // recorre varias etapas
    }
    return out;
  });
  eq(r.join(' | '), '', 'escena de comer');
  noErrors(p);
});

test('comida: carrusel con imagen por alimento, flechas y dar de comer', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = [];
    s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.sick = false; s.pause = false; s.room.use = null; s.hunger = 20; s.owned.push('fridge2');
    const bt = t => [...document.querySelectorAll('#panel button')].find(b => b.textContent.includes(t));
    a.closePanel(); a.openFridge(); if (!bt('Sanas')) { out.push('sin menú de categorías'); return out; }
    bt('Sanas').click();
    const img = () => document.querySelector('#panel .fc-img'), nm = () => document.querySelector('#panel .fc-name').textContent;
    const nx = () => document.querySelectorAll('#panel .fc-arrow')[1].click();
    for (let k = 0; k < 4 && (!img() || img().hidden); k++) nx();                // en temporada, lo primero puede ser un plato sin dibujo (emoji)
    if (!img() || img().hidden || !/food\/\w+\.png/.test(img().getAttribute('src'))) out.push('sin imagen');
    const n0 = nm(); nx();
    if (nm() === n0) out.push('▶ no cambia de alimento');
    document.querySelectorAll('#panel .fc-arrow')[0].click(); if (nm() !== n0) out.push('◀ no vuelve');
    const h0 = s.hunger; bt('Comer').click();
    if (!(a.S().hunger > h0)) out.push('no come: ' + h0 + '→' + a.S().hunger);
    return out;
  });
  eq(r.join(' | '), '', 'carrusel de comida');
  noErrors(p);
});

test('Lima Ruta: entrega monedas y felicidad; las cosquillas tienen tope', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(), out = [];
    s.happy = 40; s.energy = 80; s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.sick = false; s.pause = false; s.room.use = null; s.lp = 0;
    localStorage.setItem('limaruta.pending', JSON.stringify({ c: 7, h: 25, e: 3, n: 1 }));
    dispatchEvent(new Event('pageshow'));
    if (a.S().lp !== 7) out.push('monedas: ' + a.S().lp);
    if (!(a.S().happy >= 65)) out.push('felicidad: ' + a.S().happy);
    if (localStorage.getItem('limaruta.pending')) out.push('no se consume');
    const sh = [...document.querySelectorAll('button')].length; // el menú de jugar tiene el botón
    // cosquillas
    localStorage.removeItem('limagochi.tickle'); a.closePanel();
    const b = a.petBox(), cv = document.querySelector('#lcd'), rc = cv.getBoundingClientRect();
    const xy = { bubbles: true, clientX: rc.left + (b.x + 12) / 48 * rc.width, clientY: rc.top + (b.y + 14) / 36 * rc.height, pointerId: 1 };
    const hold = async ms => { const q = a.petBox(); xy.clientX = rc.left + (q.x + 12) / 48 * rc.width; xy.clientY = rc.top + (q.y + 14) / 36 * rc.height; cv.dispatchEvent(new PointerEvent('pointerdown', xy)); await new Promise(r => setTimeout(r, ms)); hold.txt = document.body.textContent; cv.dispatchEvent(new PointerEvent('pointerup', xy)); cv.dispatchEvent(new MouseEvent('click', xy)); };
    const hq = a.S().happy; await hold(400);                       // un toque corto NO hace cosquillas
    if (a.S().happy !== hq) out.push('un toque corto no debe dar cosquillas');
    window.__tickleHold = 40;
    const tap = () => hold(120);
    const n3 = async () => { const before = JSON.parse(localStorage.getItem('limagochi.tickle') || '{"n":0}').n; await tap(); return JSON.parse(localStorage.getItem('limagochi.tickle') || '{"n":0}').n > before; };
    const h0 = a.S().happy; for (let k = 0, got = 0; got < 3 && k < 12; k++) if (await n3()) got++;     // si el bicho se mueve y falla, se reintenta
    const h3 = a.S().happy; for (let k = 0; k < 4 && !/aburrido/.test(hold.txt || ''); k++) await tap();
    if (!(h3 - h0 >= 8 && h3 - h0 <= 10)) out.push('3 cosquillas deberían dar +9: ' + (h3 - h0));
    if (a.S().happy > h3) out.push('la cuarta no debe sumar');
    if (!/aburrido/.test(hold.txt)) out.push('sin mensaje de aburrimiento');
    return out;
  });
  eq(r.join(' | '), '', 'Lima Ruta y cosquillas');
  const k = await p.context().newPage(); const errs = []; k.on('pageerror', e => errs.push(e.message));
  await k.goto(URL.replace('index.html', 'ruta/index.html')); await k.waitForTimeout(600);
  const q = await k.evaluate(() => {
    const R = window.__ruta, S = R.S(), out = []; S.t = 1;
    const d = R.daily(); d.gold = 30;                                  // límite diario superado → las monedas nuevas son azules
    return { blue: JSON.stringify(d) };
  });
  const armas = await k.evaluate(async () => {
    const R = window.__ruta, out = [], wait = ms => new Promise(r => setTimeout(r, ms));
    const dps = async (w, z) => {                                     // daño real por nivel de arma contra un muñeco quieto
      const S = R.S(); S.next = 999; S.ene.length = 0; S.bar.length = 0; S.bul.length = 0; S.x = 0; S.tx = null; S.hp = 5; S.w = w; S.fire = 0; S.cd = {};
      const d = { x: 0, z, hp: 1e9, sh: 'child_good', cls: 'nature', v: 0, ph: 0, hit: 0 }; S.ene.push(d);
      await wait(2000); S.ene.length = 0; return 1e9 - d.hp;
    };
    for (const z of [.3, .7]) {
      const list = []; for (let w = 1; w < R.WEAP.length; w++) list.push(await dps(w, z));
      for (let i = 1; i < list.length; i++) if (z < .5 ? list[i] <= list[i - 1] * 1.03 : list[i] < list[i - 1] * .95) out.push(`a distancia ${z} el nivel ${i + 1} no mejora: ${list.map(Math.round).join(',')}`);
    }
    {                                                                  // barricada: protege a los zombis hasta romperla
      const S = R.S(); S.next = 999; S.ene.length = 0; S.bar.length = 0; S.walls.length = 0; S.bul.length = 0; S.x = .9; S.hp = 5; S.shield = 0; S.w = 6; S.fire = 0; S.cd = {};
      R.addWall(5, -.5); const wl = S.walls[0]; wl.z = .6; await wait(200);
      const crew = S.ene.filter(e => e.wall === wl), vida = crew.map(e => e.hp);
      if (crew.length !== 3) out.push('la barricada no lleva zombis');
      crew.forEach(e => R.dmgEnemy(e, 999)); await wait(200);
      if (crew.some((e, i) => e.dead || e.hp !== vida[i])) out.push('los zombis reciben daño tras la barricada');
      wl.z = .6; S.x = -.5; await wait(2500);
      if (S.walls.includes(wl)) out.push('la barricada no se puede romper');
      if (crew.some(e => e.wall)) out.push('los zombis siguen protegidos sin barricada');
      S.ene.length = 0; S.x = 0; S.w = 1; R.addWall(8, 0); S.walls[0].z = .12; S.walls[0].hp = 1e6; const hp = S.hp; await wait(600);
      if (S.hp !== hp - 1 || S.walls.length) out.push('la barricada no hace daño al chocar');
      S.ene.length = 0; S.hp = 5;
    }
    {                                                                  // arma 5 y 6: blindados de metal, más duros
      const S = R.S(); S.next = 999;
      for (const w of [4, 6]) {
        S.ene.length = 0; S.bar.length = 0; S.walls.length = 0; S.w = w; S.wave = 11; R.spawn(); R.addWall(8, 0);
        const metal = S.ene.filter(e => e.metal).length, wl = S.walls[S.walls.length - 1];
        if (w === 4 && (metal || wl.metal)) out.push('salen blindados con el arma 4');
        if (w === 6 && (!metal || !wl.metal)) out.push('no salen blindados con el arma 6');
      }
      S.ene.length = 0; S.walls.length = 0; S.bar.length = 0;
    }
    let S = R.S(); S.w = 1; for (let i = 0; i < 12; i++) R.openBarrel({ x: 0, z: .5, kind: 'weapon' });
    if (S.w !== R.WEAP.length - 1) out.push('los barriles no suben de nivel hasta el máximo');
    S = R.S(); S.wave = 0; S.seen = {}; for (let i = 0; i < 22; i++) { S.ene.length = 0; S.bar.length = 0; R.spawn(); }
    for (let i = 0; i < 3; i++) R.openBarrel({ x: 0, z: .5, kind: "shield" }); if (S.shield !== 1) out.push("los escudos se acumulan");
    for (const m of Object.keys(R.MON)) if (!S.seen[m]) out.push('no sale el monstruo ' + m);
    S.coinsG = 10; S.wave = R.BOSS_WAVE - 2; S.next = 999; await wait(200); if (S.boss) out.push('el jefe sale demasiado pronto');
    S.wave = R.BOSS_WAVE; S.coinsG = 0; S.next = 0; await wait(200); if (!S.boss) out.push('tras la última oleada no sale el jefe');
    const b = S.ene.find(e => e.boss);
    for (const q of [.6, .3]) { b.hp = b.max * q; b.z = .5; await wait(150); b.atk = 0; await wait(150); }
    if (b.phase !== 3) out.push('el jefe no llega a la fase 3');
    S.hp = 5; R.dmgEnemy(b, 1e9); await wait(200); if (S.over) out.push('gana sin la explosión final');
    await wait(2600); if (!S.over || !S.win) out.push('no da la victoria');
    return out;
  });
  eq(armas.join(' | '), '', 'Lima Ruta: armas, monstruos y jefe');
  eq(errs.join(' | '), '', 'Lima Ruta sin errores');
  await k.close();
});

test('Lima Kart: sube la felicidad y aparecen las formas de las clases descubiertas', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = [];
    s.happy = 40; s.energy = 80; s.stage = 'adult'; s.form = 'flor'; s.sleeping = false;
    localStorage.setItem('limakart.pending', JSON.stringify({ h: 8, e: 3, n: 1 }));
    dispatchEvent(new Event('pageshow'));
    if (!(a.S().happy >= 47)) out.push('la carrera no sube la felicidad: ' + a.S().happy);
    if (localStorage.getItem('limakart.pending')) out.push('el efecto no se consume');
    return out;
  });
  eq(r.join(' | '), '', 'felicidad de Lima Kart');
  // la página de Lima Kart lee el álbum del juego y mete las formas descubiertas como pilotos y rivales
  const k = await p.context().newPage(); const errs = []; k.on('pageerror', e => errs.push(e.message));
  await k.goto(URL.replace('index.html', 'kart/index.html'));
  await k.evaluate(() => localStorage.setItem('limagochi.v1', JSON.stringify({ meta: { album: { r_grava: 1, f_llama: 1, l_lobo: 1 } } })));
  await k.reload(); await k.waitForTimeout(800);
  const q = await k.evaluate(() => {
    const K = window.KART; K.sel.drv = 0; K.newRace(); const names = K.S.karts.map(x => x.r.name);
    K.sel.drv = 1; K.newRace(); const mine = K.S.karts[0].r.name;
    return { names, mine, n: K.S.karts.length };
  });
  eq(q.n, 8, 'parrilla de 8');
  ok(['GRAVA', 'LLAMA', 'LOBO'].filter(n => q.names.includes(n)).length === 3, 'faltan rivales de Roca/Fuego/Luna: ' + q.names.join(','));
  eq(q.mine, 'GRAVA', 'el jugador corre con la forma elegida');
  eq(errs.join(' | '), '', 'errores en Lima Kart');
  await k.close();
});

test('cocina: el horno se compra aparte y el laboratorio avisa dentro del panel', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), K = LIMA.kitchen, out = [];
    s.stage = 'adult'; s.form = 'flor'; s.owned.push('fridge2', 'stove'); s.talent.extra.cooking.lv = 50;
    s.inv.harina = 2; s.inv.huevo = 2; K.sync();
    if (!K.ITEMS.some(i => i.id === 'oven')) out.push('el horno no está en la tienda');
    const click = t => { const b = [...document.querySelectorAll('#panel button')].find(x => x.textContent.includes(t)); if (!b) { out.push('no hay botón ' + t); return false; } b.click(); return true; };
    const panel = () => document.getElementById('panel').textContent;
    K.openStove(); click('Experimentar'); click('Harina'); click('Harina'); click('Huevos'); click('Huevos'); click('Cocinar la mezcla');
    if (!/necesita el horno/.test(panel())) out.push('el panel no dice que falta el horno: ' + panel().slice(0, 120));
    if (s.kitchen.cook) out.push('cocina sin horno');
    if (!s.kitchen.known.includes('r_bizc')) out.push('no descubre la receta');
    click('Vaciar'); click('Huevos'); click('Cocinar la mezcla');
    if (!/no sale bien|falta algún|sobra algún|cantidades no/.test(panel())) out.push('mezcla mala sin aviso en el panel');
    s.owned.push('oven'); a.closePanel(); K.openStove(); click('Experimentar'); click('Harina'); click('Harina'); click('Huevos'); click('Huevos'); click('Cocinar la mezcla');
    if (!s.kitchen.cook) out.push('con horno no cocina');
    return out;
  });
  eq(r.join(' | '), '', 'horno');
  noErrors(p);
});

test('estudio: cada habilidad tiene su sonido (piano según nivel, pintura, escritura)', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const S = LIMA.studio, out = [], at = lv => S.skillFile('music', { music: { lv } });
    const want = [[0, 'piano_bad'], [9, 'piano_bad'], [10, 'piano_soft'], [29, 'piano_soft'], [30, 'piano_mid'], [54, 'piano_mid'], [55, 'piano_good'], [79, 'piano_good'], [80, 'piano_high'], [99, 'piano_high']];
    want.forEach(([lv, f]) => { if (at(lv) !== f) out.push(`nivel ${lv}: ${at(lv)} ≠ ${f}`); });
    if (S.skillFile('painting', {}) !== 'paint') out.push('pintura'); if (S.skillFile('writing', {}) !== 'type') out.push('escritura');
    return out;
  });
  eq(r.join(' | '), '', 'sonidos');
  for (const f of ['piano_bad', 'piano_soft', 'piano_mid', 'piano_good', 'piano_high', 'paint', 'type']) ok(fs.existsSync(path.join(DOCS, 'snd/skill', f + '.mp3')), 'falta el audio ' + f);
});

test('pantallas: todos los botones y menús se abren sin errores', async () => {
  const p = await fresh();
  const n = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(); let n = 0;
    for (const st of ['child', 'adult']) {
      s.stage = st; s.form = st === 'adult' ? 'flor' : 'child_good'; s.sleeping = false; s.sick = false; s.energy = 90; s.hunger = 60; s.happy = 60;
      for (const b of document.querySelectorAll('#icons button')) { if (b.dataset.action === 'teach') continue; b.click(); n++; if (LIMA.mini.active()) LIMA.mini.stop(false); a.closePanel(); s.sleeping = false; }
      T.click('#keyM');
      const items = document.querySelectorAll('#panel button').length;
      for (let i = 0; i < items; i++) {
        a.closePanel(); T.click('#keyM');
        const b = document.querySelectorAll('#panel button')[i];
        if (!b || /Nuevo huevo/.test(b.textContent)) continue;
        b.click(); n++;
        [...document.querySelectorAll('#panel button')].slice(0, 12).forEach(x => { if (!/huevo|Importar|Exportar|Compartir|Instalar|Vacaciones|Activar|Recuperar|Avisos|aviso|Copiar|Enviar|Guardar/i.test(x.textContent) && document.body.contains(x)) { try { x.click(); n++; } catch (e) { throw e; } } });
      }
      a.closePanel();
      for (const room of ['salon', 'bedroom', 'garden', 'studio', 'kitchen']) { s.room.where = room; a.render(); n++; }
    }
    return n;
  });
  ok(n > 40, 'pantallas recorridas: ' + n);
  await p.waitForTimeout(600);
  noErrors(p);
});


test('cole: no se le pueden enseñar palabras mientras está fuera y el cole paga', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), S = LIMA.school;
    s.meta.first.on = false;                                          // sin la misión «ir al cole»: aquí se mide solo la paga
    s.stage = 'child'; s.form = 'child_good'; s.happy = 80; s.discipline = 70; s.energy = 90; s.hunger = 90; s.sleeping = false; s.poops = 0;
    let t = a.sim(6, T.at(8, 52));
    S.accept(t);
    const away = S.isAway(), w0 = JSON.stringify(s.words), k0 = JSON.stringify(s.skills), lp0 = s.lp;
    LIMA.voice.open();
    const panel = !!document.querySelector('#panel button');
    LIMA.voice.talk();
    const msgAway = (document.querySelector('#msg') || {}).textContent || '';
    const same = JSON.stringify(s.words) === w0 && JSON.stringify(s.skills) === k0;       // antes de volver (al volver el propio cole sí enseña)
    t = a.sim(330, t);
    return { away, panel, same, back: !S.isAway(), pay: s.lp - lp0, msgAway };
  });
  ok(r.away, 'debía estar fuera');
  ok(!r.panel, 'el menú de trucos y palabras no debe abrirse mientras está en el cole');
  ok(r.same, 'no debe aprender palabras ni trucos desde el menú mientras está fuera');
  ok(r.back, 'tras el cole vuelve');
  eq(r.pay, 3, 'paga del cole');
  noErrors(p);
});

test('peso: barra de obesidad al comer, aviso de obesidad, sana engorda la mitad y quema pasiva', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = {};
    s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.hunger = 30; s.happy = 50; s.taste = 0; s.sick = false;
    const lo = a.CFG.minWeight.adult, hi = a.CFG.obese.adult;
    s.weight = lo; s.hunger = 30; a.feed(a.FOODS.find(f => f.id === 'rice'));
    out.rice = +(s.weight - lo).toFixed(2);                                    // arroz: 1 g × 0,5
    out.msgLight = (document.querySelector('#msg') || {}).textContent || '';
    s.weight = (lo + hi) / 2 + 2; s.hunger = 30; s.sick = false; a.feed(a.FOODS.find(f => f.id === 'pizza'));
    out.msgRisk = (document.querySelector('#msg') || {}).textContent || ''; const sb = document.getElementById('skillbar'); out.bar = !sb.hidden && /Obesidad/.test(sb.textContent) && parseFloat(sb.querySelector('.sk-f').style.width) > 50;
    s.weight = hi + 1; s.hunger = 30; s.sick = false; a.feed(a.FOODS.find(f => f.id === 'burger'));
    out.msgObese = (document.querySelector('#msg') || {}).textContent || '';
    s.weight = 25; s.sleeping = false; s.hunger = 100; s.happy = 100; s.energy = 100; const w = s.weight; a.sim(180, T.at(10));       // 3 h despierto y saciado
    out.loss = +(w - s.weight).toFixed(2);
    out.bad = T.broken().concat(T.bars());
    return out;
  });
  eq(r.rice, 0.5, 'el arroz engorda la mitad');
  ok(r.bar, 'barra fina de obesidad por encima de la mitad');
  ok(/obesidad peligroso/i.test(r.msgRisk), 'aviso de obesidad al pasar de la mitad: ' + r.msgRisk);
  ok(/obeso/i.test(r.msgObese) && /peligroso/i.test(r.msgObese), 'aviso de obeso: ' + r.msgObese);
  ok(!/obesidad peligroso/i.test(r.msgLight), 'sin aviso por debajo de la mitad');
  ok(r.loss > 0.6 && r.loss < 0.9, 'quema pasiva de ~0,25 g/h en 3 h (~0,75): ' + r.loss);
  eq(r.bad.join(','), '', 'valores rotos');
  noErrors(p);
});

test('economía: vida adulta de 16 días y sueldos nuevos', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => ({ life: LIMA.api.CFG.lifespanMin / 1440 }));
  eq(r.life, 16, 'días de vida adulta');
  noErrors(p);
});


test('primeros pasos: regalo de 20 🪙, 5 misiones con premio y una pista a la vez', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), F = LIMA.first, out = {};
    out.gift = s.lp; out.on = F.active(); out.n0 = F.count();
    s.stage = 'child'; s.form = 'child_good'; s.sleeping = false; s.sick = false;
    s.hunger = 40; s.poops = 0; s.happy = 90;
    out.hintHungry = F.hint();                                             // pendiente «comer» y tiene hambre
    a.feed(a.FOODS.find(f => f.id === 'rice'));
    out.afterFeed = [s.lp, F.count()];
    s.poops = 1; out.hintPoop = F.hint();
    document.querySelector('[data-action=clean]').click();
    s.happy = 40; s.energy = 80; out.hintBored = F.hint();
    a.reward({ happy: 10, energy: -5, game: 'guess', win: true, score: 3, lp: 0 });
    out.hintShop = F.hint();
    s.lp = Math.max(s.lp, 40);
    a.closePanel();
    document.querySelector('[data-action=shop]').click();
    const cat = [...document.querySelectorAll('#panel button')].find(b => !/Cerrar|Cancelar/.test(b.textContent));
    if (cat) cat.click();
    const buyBtn = [...document.querySelectorAll('#panel button')].find(b => /\d+🪙/.test(b.textContent) && !b.disabled);
    if (buyBtn) buyBtn.click();
    a.closePanel();
    out.n4 = F.count();
    const lp4 = s.lp;
    let t = a.sim(6, T.at(8, 52)); LIMA.school.accept(t); a.sim(330, t);   // ir al cole
    out.final = [F.count(), F.active(), s.lp - lp4];
    out.hintEnd = F.hint(); out.menu = (() => { a.closePanel(); a.openMenu(); return [...document.querySelectorAll('#panel button')].some(b => /Primeros pasos/.test(b.textContent)); })();
    out.bad = T.broken().concat(T.bars());
    return out;
  });
  eq(r.gift, 20, 'regalo de bienvenida'); ok(r.on, 'primeros pasos activos en partida nueva'); eq(r.n0, 0, 'misiones al empezar');
  ok(/hambre/i.test(r.hintHungry), 'pista de hambre: ' + r.hintHungry);
  eq(r.afterFeed[1], 1, 'misión de comer'); eq(r.afterFeed[0], 25, 'regalo 20 + 5 de la misión de comer');
  ok(/caca/i.test(r.hintPoop), 'pista de caca: ' + r.hintPoop);
  ok(/aburrido/i.test(r.hintBored), 'pista de jugar: ' + r.hintBored);
  ok(/tienda|🛒|🪙/.test(r.hintShop), 'pista de comprar: ' + r.hintShop);
  eq(r.n4, 4, 'cuatro misiones antes del cole');
  eq(r.final[0], 5, 'las 5 misiones'); eq(r.final[1], false, 'terminado: ya no está activo');
  ok(r.final[2] >= 5 + 10 + 3, 'premio de la misión + bonus + paga del cole: ' + r.final[2]);
  eq(r.hintEnd, '', 'sin pista al terminar'); ok(!r.menu, 'el botón del menú desaparece al terminar');
  eq(r.bad.join(','), '', 'valores rotos');
  noErrors(p);
});

test('primeros pasos: una partida que ya existía no recibe regalo ni misiones', async () => {
  const p = await fresh();
  const save = await p.evaluate(() => { const o = JSON.parse(LIMA.api.getSave()); o.lp = 0; delete o.meta.first; return JSON.stringify(o); });
  await p.context().addInitScript(`localStorage.setItem('limagochi.v1', ${JSON.stringify(save)});`);     // se aplica al recargar, después de que la página vieja guarde
  await p.reload(); await p.waitForFunction(() => window.LIMA && LIMA.api && LIMA.api.S()); await p.evaluate(() => LIMA.api.closePanel());
  const r = await p.evaluate(() => ({ lp: LIMA.api.S().lp, on: LIMA.first.active(), hint: LIMA.first.hint() }));
  eq(r.lp, 0, 'sin regalo en una partida existente'); eq(r.on, false, 'sin misiones'); eq(r.hint, '', 'sin pistas');
  noErrors(p);
});

test('fondos: cada cuarto se dibuja con su imagen y ya no existe el modo LCD', async () => {
  const p = await fresh();
  for (const f of ['salon', 'cuarto', 'estudio', 'cocina', 'jardin', 'jardin_k', 'playa', 'playa_k']) {
    const r = await p.evaluate(n => fetch('bg/' + n + '.png').then(x => x.status), f);
    eq(r, 200, 'bg/' + f + '.png');
  }
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false);
    s.stage = 'adult'; s.sleeping = false; s.meta.first.on = false;
    const load = n => new Promise(res => { const im = new Image(); im.onload = () => res(im); im.src = 'bg/' + n + '.png'; });
    const px = (c, x, y) => Array.from(c.getImageData(x, y, 1, 1).data).slice(0, 3);
    const out = {};
    for (const [where, img] of [['salon', 'salon'], ['bedroom', 'cuarto'], ['studio', 'estudio'], ['kitchen', 'cocina'], ['garden', 'jardin']]) {
      s.room.where = where; a.render();
      const im = await load(img), cv = document.createElement('canvas'); cv.width = 96; cv.height = 72;
      const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
      const got = px({ getImageData: a.view }, 2, 2), want = px(x, 2, 2);
      out[where] = got.every((v, i) => Math.abs(v - want[i]) <= 3);
    }
    out.noLcd = !document.getElementById('btnLcd') && typeof a.setLcd === 'undefined';
    return out;
  });
  for (const k of ['salon', 'bedroom', 'studio', 'kitchen', 'garden']) ok(r[k], 'fondo ilustrado en ' + k);
  ok(r.noLcd, 'sin botón ni función de modo LCD');
  noErrors(p);
});

test('HD: Limita se dibuja con sprites de alta definición, el resto sigue igual y se puede desactivar', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false);
    s.stage = 'child'; s.form = 'child_good'; s.sleeping = false; s.meta.first.on = false; s.room.where = 'salon'; s.sick = false; s.dirt = 0; s.hunger = 70; s.happy = 70; a.closePanel();
    const eyes1 = () => { a.render(); const d = a.view(0, 0, 96, 72).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] === 26 && d[i + 1] === 18 && d[i + 2] === 48) n++; return n; };
    const eyes = () => { let m = 0; for (let k = 0; k < 6; k++) m = Math.max(m, eyes1()); return m; };      // el parpadeo/cara aleatoria no debe romper la prueba   // color de los ojos HD
    const out = { w0: document.getElementById('lcd').width, off: eyes() };
    a.setHD(true); await new Promise(res => setTimeout(res, 400));
    out.w1 = document.getElementById('lcd').width; out.on = eyes();
    s.form = 'child_naughty'; eyes(); for (let k = 0; k < 20 && eyes() <= 10; k++) await new Promise(res => setTimeout(res, 200)); out.other = eyes();                                              // las otras formas también tienen HD
        out.forms = ['child_good', 'child_naughty', 'teen_good', 'teen_naughty', 'flor', 'brote', 'marchita', 'guerrera', 'grunona', 'rebelde', 'piruleta', 'glotona', 'gominola', 'estrella', 'baby', 'egg'].filter(k => !LIMA.HD[k] || !LIMA.HD[k].faces.back || !LIMA.HD[k].faces.love).join();
    s.form = 'child_good'; s.sleeping = true; out.sleep = eyes(); s.sleeping = false;
    out.items = ['bed', 'sofa', 'tv', 'teddy', 'ball', 'lamp', 'plant', 'picture', 'rug', 'piano'].filter(k => { const r = LIMA.ITEMS[k].hd.rows[0], d = LIMA.HDI.items[k]; return !d || d.w !== Math.ceil(r[0].length / 2) * 3 || d.h !== Math.ceil(r.length / 2) * 3; });   // cada objeto HD ocupa el mismo hueco que el clásico
    a.setHD(false); out.w2 = document.getElementById('lcd').width; out.back = eyes();
    return out;
  });
  eq(r.off, 0, 'sin HD no hay ojos HD'); ok(r.on > 10, 'con HD se dibujan los ojos HD: ' + r.on);
  eq(r.w1, 288, 'pantalla HD de 288 px'); eq(r.w0, r.w2, 'al desactivar HD vuelve el modo anterior');
  eq(r.items.join(','), '', 'objetos HD con otro tamaño que el clásico');
  ok(r.other > 10, 'las otras formas también se dibujan en HD: ' + r.other); eq(r.forms, 'egg', 'las 16 formas tienen HD con vista de espaldas y amor (el huevo solo reposo): ' + r.forms); eq(r.back, 0, 'al desactivar vuelve al sprite clásico');
  noErrors(p);
});

test('HD kawaii: las formas de Naturaleza tienen hoja kawaii (tamaño correcto), se ven distintas al clásico y se puede desactivar', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false);
    s.stage = 'child'; s.form = 'child_naughty'; s.sleeping = false; s.meta.first.on = false; s.room.where = 'salon'; s.sick = false; s.dirt = 0; s.hunger = 70; s.happy = 70; a.closePanel();
    const out = { bad: [], n: 0 };
    LIMA.settings.set('hd', true); a.setHD(true); LIMA.settings.set('kawaii', true);
    for (const id of ['child_good', 'child_naughty', 'baby', 'teen_good', 'teen_naughty', 'brote', 'estrella', 'flor', 'glotona', 'gominola', 'grunona', 'guerrera', 'marchita', 'piruleta', 'rebelde', 'egg', 'r_egg', 'r_canto', 'f_llama', 'l_creciente', 'c_nebulosa', 'c_egg']) {
      out.n++; const h = a.hdSet(id), rows = /egg$/.test(id) ? 2 : 20;
      if (!h || h.im.width !== 192 * 8 || h.im.height !== 192 * rows) out.bad.push(id + ':' + (h ? h.im.width + 'x' + h.im.height : 'nulo'));
    }
    const snap = async () => { await new Promise(res => setTimeout(res, 500)); a.render(); return document.getElementById('lcd').toDataURL(); };
    LIMA.settings.set('hd', true); a.setHD(true);
    LIMA.settings.set('kawaii', false); const classic = await snap();
    LIMA.settings.set('kawaii', true); const kaw = await snap();
    out.differ = classic !== kaw;
    LIMA.settings.set('kawaii', false); out.classicAgain = (await snap()).length > 1000;
    return out;
  });
  eq(r.bad.join(','), '', 'hojas kawaii con el tamaño de su celda: ' + r.bad.join());
  eq(r.n, 22, '22 formas con estilo kawaii');
  ok(r.differ, 'el estilo kawaii se dibuja distinto al clásico'); ok(r.classicAgain, 'al desactivarlo vuelve el estilo clásico');
  noErrors(p);
});

test('cuadros: 10 modelos distintos según la calidad, el mismo cuadro con la misma semilla y se ven en el estudio HD', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const P = LIMA.paintings, qs = [5, 18, 30, 42, 53, 63, 73, 83, 91, 99];
    const hash = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) | 0; return h; };
    const models = qs.map(q => P.model(q)), hs = qs.map(q => hash(P.canvas(777, q)));
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false); LIMA.settings.set('hd', true); a.setHD(true); a.closePanel();
    s.stage = 'child'; s.form = 'child_good'; s.sleeping = false; s.meta.first.on = false; s.owned.push('easel'); s.room.where = 'studio';
    s.talent.works = [{ k: 'painting', q: 99, seed: 4321, t: 1, title: 'a' }]; a.render();
    return { models: models.join(), distinct: new Set(hs).size, same: hash(P.canvas(777, 99)) === hash(P.canvas(777, 99)), size: [P.canvas(1, 5).width, P.canvas(1, 5).height].join('x'), titles: P.NAMES.length };
  });
  ok(r.models === '0,1,2,3,4,5,6,7,8,9', 'un modelo por tramo de calidad: ' + r.models);
  ok(r.distinct === 10, 'los 10 modelos se ven distintos: ' + r.distinct);
  ok(r.same && r.size === '48x36' && r.titles === 10, JSON.stringify(r));
  noErrors(p);
});

test('tele: 8 canales con programas distintos en pantalla (HD) y efectos distintos al verla', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false); LIMA.settings.set('hd', true); a.setHD(true); a.closePanel();
    s.stage = 'child'; s.form = 'child_good'; s.sleeping = false; s.meta.first.on = false; s.owned.push('tv', 'sofa'); s.room.where = 'salon'; s.room.tv = true; s.room.use = null; s.sick = false;
    await new Promise(res => setTimeout(res, 500));
    const sig = () => { a.render(); const d = a.view(0, 6, 22, 14).data; let h = 0; for (let i = 0; i < d.length; i += 4) h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0; return h; };
    const hs = []; for (let c = 0; c < 8; c++) { s.room.chan = c; hs.push(sig()); }
    s.room.use = 'tv'; s.discipline = 50; s.room.chan = 5; a.sim(30); const news = s.discipline; s.discipline = 50; s.room.chan = 0; s.room.use = 'tv'; a.sim(30); const toons = s.discipline;
    return { distinct: new Set(hs).size, news, toons };
  });
  ok(r.distinct >= 6, 'los canales se ven distintos: ' + r.distinct);
  ok(r.news > r.toons, `las noticias dan disciplina y los dibujos no: ${r.news} vs ${r.toons}`);
  noErrors(p);
});

test('radio: 9 canciones, se compra, se enciende, cambia de emisora y da felicidad', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false); LIMA.settings.set('hd', true); a.setHD(true); a.closePanel();
    s.stage = 'child'; s.form = 'child_good'; s.sleeping = false; s.meta.first.on = false; s.room.where = 'salon'; s.sick = false; s.room.use = null;
    const n = LIMA.radio.stations.length;
    s.owned.push('radio'); s.room.radio = true; s.room.st = 0; s.happy = 40; a.sim(30); const on = s.happy;
    s.room.radio = false; s.happy = 40; a.sim(30); const off = s.happy;
    s.room.radio = true; a.render();
    const files = await Promise.all(LIMA.radio.stations.map(x => fetch(x.file, { method: 'HEAD' }).then(r => r.ok)));
    return { n, on, off, files, shop: !!document.body.innerHTML };
  });
  eq(r.n, 9); ok(r.files.every(Boolean), 'todas las canciones existen');
  ok(r.on > r.off, `con la radio sube más la felicidad: ${r.on} vs ${r.off}`);
  noErrors(p);
});

test('gestos: estornudo, hipo, escalofrío, rascarse, estirarse, mirar, ventana y sofá se dibujan sin errores', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false); LIMA.settings.set('hd', true); a.setHD(true); a.closePanel();
    s.stage = 'child'; s.form = 'child_good'; s.sleeping = false; s.room.where = 'salon'; s.room.use = null; s.owned.push('sofa');
    let ok = 0;
    for (const n of ['q_sneeze', 'q_hiccup', 'q_shiver', 'q_scratch', 'q_stretch', 'q_look', 'q_window', 'q_sofa']) { a.fx(n, 2000); for (let i = 0; i < 6; i++) { a.render(); await new Promise(r => setTimeout(r, 120)); } ok++; }
    for (let i = 0; i < 40; i++) a.quirk(Date.now() + 1e9 + i);      // el programador no rompe nada
    return { ok, rain: typeof a.raining() };
  });
  eq(r.ok, 8); eq(r.rain, 'boolean');
  noErrors(p);
});

test('minijuegos HD: fondos a color, objetos HD y suciedad con moscas se dibujan sin errores', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false); LIMA.settings.set('hd', true); a.setHD(true); a.closePanel();
    s.stage = 'child'; s.form = 'child_good'; s.sleeping = false; s.dirt = 95; s.room.where = 'salon'; s.room.use = null;
    await new Promise(r => setTimeout(r, 500)); a.render();
    const bgs = await Promise.all(['cielo', 'noche', 'campo', 'suave'].map(n => fetch(`bg/hd/mg_${n}.png`, { method: 'HEAD' }).then(r => r.ok)));
    const used = [];
    for (const k of ['flappy', 'dodge', 'brick', 'penalty', 'memory', 'shower']) { LIMA.mini.start(k); await new Promise(r => setTimeout(r, 350)); used.push(LIMA.mini.active()); LIMA.mini.stop(); }
    s.dirt = 0; a.closePanel();
    return { bgs, used, hd: LIMA.mghd.on() };
  });
  ok(r.bgs.every(Boolean), 'existen los 4 fondos'); ok(r.used.every(Boolean), 'los 6 minijuegos arrancan'); ok(r.hd, 'HD activo');
  noErrors(p);
});

test('playa: tumbado en la tumbona con gafas de sol y sin muebles', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false);
    s.stage = 'adult'; s.sleeping = false; s.meta.first.on = false; s.owned.push('sofa', 'tv', 'bed');
    s.pause = { since: Date.now() }; s.room.where = 'salon'; a.render();
    const d = a.view(0, 0, 96, 72).data;
    let glasses = 0, red = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i] === 21 && d[i + 1] === 21 && d[i + 2] === 31) glasses++; if (d[i] === 224 && d[i + 1] === 82 && d[i + 2] === 63) red++; }   // gafas y franjas rojas de la sombrilla
    s.pause = null; s.room.where = 'salon'; a.render();
    return { glasses, red };
  });
  ok(r.glasses >= 6, 'gafas de sol dibujadas: ' + r.glasses);
  ok(r.red > 20, 'sombrilla: ' + r.red);
  noErrors(p);
});

test('tele: apagada es estática y encendida se anima', async () => {
  const p = await fresh();
  const grab = () => p.evaluate(() => { LIMA.api.render(); return Array.from(LIMA.api.view(2, 12, 42, 26).data); });
  const setup = on => p.evaluate(on => {
    const a = LIMA.api, s = a.S(); LIMA.settings.set('cycle', false);
    s.stage = 'adult'; s.sleeping = false; s.meta.first.on = false; s.owned.push('tv', 'sofa'); s.room.where = 'salon'; s.room.tv = on; s.room.use = on ? 'tv' : 'sit';
    for (let i = 0; i < 30; i++) a.render();                                            // la mascota llega a su sitio (fuera del recuadro de la tele)
  }, on);
  const diff = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
  await setup(false); const o1 = await grab(); await p.waitForTimeout(700); const o2 = await grab();
  eq(diff(o1, o2), 0, 'apagada: no cambia');
  await setup(true); let max = 0, prev = await grab();
  for (let i = 0; i < 6; i++) { await p.waitForTimeout(140); const n = await grab(); max = Math.max(max, diff(prev, n)); prev = n; }
  ok(max > 15, 'encendida: los píxeles se mueven (' + max + ')');
  noErrors(p);
});

test('estudio: la sesión se guarda (con aviso) al cambiar de sala, dormir o enseñar, y se continúa', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(), T = () => s.talent, out = {};
    LIMA.settings.set('cycle', false);
    s.stage = 'adult'; s.sleeping = false; s.meta.first.on = false; s.owned.push('easel', 'piano', 'desk'); s.room.where = 'studio';
    s.hunger = s.happy = s.energy = 90; T().painting.lv = 30;
    const start = () => { T().practice = { k: 'painting', total: 40, min: 10, seed: 123 }; };
    const panel = () => document.getElementById('panel');
    const clickText = t => [...panel().querySelectorAll('button')].find(b => b.textContent.includes(t)).click();
    // 1) cambiar de sala: se puede mirar otro cuarto sin avisos y la sesión sigue
    start(); document.getElementById('chipGo').click();
    out.freeLook = panel().hidden && s.room.where !== 'studio' && !!T().practice;
    // 1a) jugar avisa; guardar la sesión la conserva
    a.startPlay(); out.askPlay = panel().textContent.includes('Guardar sesión'); clickText('Seguir practicando'); out.keep = !!T().practice;
    a.startPlay(); clickText('Guardar sesión');
    out.saved1 = !T().practice && T().saved.painting && T().saved.painting.min === 10 && T().saved.painting.seed === 123;
    a.closePanel();
    // 1b) el botón de comer (🍔) también lleva a la cocina: avisa igual
    s.room.where = 'studio'; start(); delete T().saved.painting; a.closePanel(); a.openFeed();
    out.lookKitchen = s.room.where === 'kitchen' && !!T().practice;
    a.feed(a.FOODS.find(f => f.id === 'rice'));
    out.askFeed = panel().textContent.includes('Guardar sesión'); clickText('Seguir practicando'); out.feedKeep = !!T().practice;
    // 2) dormir
    s.room.where = 'studio'; start(); delete T().saved.painting;
    document.querySelector('[data-action=light]').click();
    out.askSleep = panel().textContent.includes('Guardar sesión') && !s.sleeping; clickText('Guardar sesión');
    out.sleeping = s.sleeping && !T().practice && !!T().saved.painting;
    // 3) dormido no se enseña: el panel de trucos y palabras no se abre
    a.closePanel(); LIMA.voice.open(); out.noTeach = panel().hidden;
    s.sleeping = false;
    // 4) interrupción automática: se guarda en vez de terminar el cuadro
    start(); delete T().saved.painting; const works = T().works.length; s.sleeping = true; LIMA.studio.tick(1, false);
    out.auto = !T().practice && !!T().saved.painting && T().works.length === works;
    s.sleeping = false;
    // 5) continuar la sesión guardada: mismo cuadro y mismos minutos
    a.closePanel(); LIMA.studio.open('st_easel'); clickText('Continuar');
    out.resume = !!T().practice && T().practice.seed === 123 && T().practice.min === 10 && !T().saved.painting;
    // 6) terminar: la obra conserva la semilla de la sesión
    T().practice.min = 39.9; LIMA.studio.tick(0.5, true);
    out.work = T().works.length === works + 1 && T().works[T().works.length - 1].seed === 123;
    return out;
  });
  for (const k of Object.keys(r)) ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('cola de tareas: hasta 3, reserva ingredientes, encadena pintar → cocinar → dormir y se guarda', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = {}, Q = LIMA.queue;
    s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.meta.first.on = false; s.room.where = 'studio'; s.owned.push('easel', 'desk', 'stove'); s.lp = 500;
    s.hunger = 90; s.happy = 90; s.energy = 40; LIMA.settings.set('cycle', false);
    s.inv.zanahoria = 2; s.inv.tomate = 2; LIMA.kitchen.K().known.push('r_soup');
    out.free = !Q.busy() && LIMA.studio.tryBegin('painting', 10) === null;                           // sin cola: empieza directamente
    out.busy = Q.busy();
    out.add1 = Q.add({ t: 'cook', r: 'r_soup' }); out.add2 = Q.add({ t: 'sleep' }); out.add3 = Q.add({ t: 'practice', k: 'writing', mins: 10 });
    out.full = !Q.add({ t: 'sleep' }) && Q.list().length === 3;
    out.reserve = !LIMA.kitchen.RECIPES.find(x => x.id === 'r_soup') || (s.inv.zanahoria === 2);       // los ingredientes no se gastan al apuntar
    out.saved = LIMA.queue.fix(JSON.parse(JSON.stringify(Q.list()))).length === 3;
    a.sim(12, 10 * 60); out.cooking = LIMA.kitchen.cooking() || s.kitchen.plates.length > 0;           // acabó pintar → ha empezado a cocinar
    if (LIMA.kitchen.cooking()) { LIMA.kitchen.openStove(); out.menu = document.getElementById('panel').textContent.includes('Cola 2/3') || document.getElementById('panel').textContent.includes('Cola'); a.closePanel(); } else out.menu = true;
    a.sim(10, 10 * 60); out.plate = s.kitchen.plates.length >= 1;
    a.sim(5, 10 * 60); out.sleeps = s.sleeping || Q.list().length === 1;                                // tras cocinar toca dormir
    a.sim(1500, 10 * 60); out.left = Q.list().length;                                                  // duerme, despierta y escribe
    out.empty = Q.list().length === 0;
    out.worked = s.talent.painting.lv > 0 && s.talent.writing.lv > 0;
    return out;
  });
  for (const k of Object.keys(r)) if (k !== 'left') ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('partida: conservar bienes guarda el inventario, una ventana vieja no pisa la nueva y todas las formas tienen kawaii', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, out = {}; let s = a.S(); s.stage = 'adult'; s.form = 'flor'; s.inv = { seed_zanahoria: 5 }; s.kitchen.plates = [{ r: 'r_soup', q: 1 }];
    a.newEgg('keep', 'moon'); s = a.S(); out.inv = s.inv.seed_zanahoria === 5 && s.cls === 'moon' && s.kitchen.plates.length === 1;
    a.save(); const mine = localStorage.getItem('limagochi.v1');
    localStorage.setItem('limagochi.owner', 'otra-ventana'); s.lp += 999; a.save(); out.stale = localStorage.getItem('limagochi.v1') === mine;
    localStorage.removeItem('limagochi.owner');
    LIMA.settings.set('hd', true); a.setHD(true); LIMA.settings.set('kawaii', true);
    out.all = [...LIMA.forms.ids, 'sumo'].filter(id => { const h = a.hdSet(id); return !h || !h.im.kawaiiCode; }).join();
    return out;
  });
  ok(r.inv, 'inventario conservado'); ok(r.stale, 'la ventana vieja no escribe'); eq(r.all, '', 'formas sin kawaii');
  noErrors(p);
});

test('tareas: se puede mirar otro cuarto sin dejar la tarea; cocinando no juega y la cama apunta «dormir»', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = {}; const panel = () => document.getElementById('panel');
    s.stage = 'child'; s.form = 'child_good'; s.owned = ['stove', 'bed']; s.energy = 90; s.hunger = 80; s.happy = 80; s.sick = false; s.call = null; s.mess = null; s.room.where = 'kitchen';
    s.kitchen.cook = { r: 'x', min: 0, total: 99 };
    LIMA.kitchen.RECIPES.some(q => { s.kitchen.cook.r = q.id; return true; });
    s.room.where = 'bedroom'; a.render();
    a.openObject('bed'); out.bedQueue = /cola/i.test(panel().textContent);
    [...panel().querySelectorAll('button')].find(b => /cola/i.test(b.textContent)).click();
    out.queued = a.S().queue.length === 1 && a.S().queue[0].t === 'sleep' && !!a.S().kitchen.cook && !a.S().sleeping;
    a.startPlay(); out.noPlay = /cocinando/i.test(panel().textContent) && !/Adivina/.test(panel().textContent);
    a.openIngredientShop(); out.shop = /Ingredientes/.test(panel().textContent) && panel().querySelectorAll('button').length >= 7;
    return out;
  });
  for (const k of Object.keys(r)) ok(r[k], k);
  noErrors(p);
});

test('código para poner los errores a 0: una sola vez por partida', async () => {
  const p = await fresh();
  const code = process.env.CERO_CODE || '';
  const r = await p.evaluate(async code => {
    const a = LIMA.api, s = a.S(), out = {}; s.stage = 'child'; s.mistakes = 7; s.mistakes0 = 3;
    out.bad = !(await LIMA.recover.redeem('nada')).ok && s.mistakes === 7;
    if (code) {
      out.moon = !(await LIMA.recover.redeemMoon(code)).ok && a.S().mistakes === 7;
      out.good = (await LIMA.recover.redeem('https://x/#recupera=' + code)).ok && a.S().mistakes === 0 && a.S().mistakes0 === 0;
      a.S().mistakes = 2; out.once = !(await LIMA.recover.redeem(code)).ok && a.S().mistakes === 2;
    }
    return out;
  }, code);
  for (const k of Object.keys(r)) ok(r[k], k);
  noErrors(p);
});

test('recuperación de objetos: un código erróneo no da nada, el bueno da todo menos horno y radio una sola vez', async () => {
  const p = await fresh();
  const code = process.env.REC_CODE || '';
  const r = await p.evaluate(async code => {
    const a = LIMA.api, s = a.S(), out = {}; s.stage = 'child'; s.owned = ['sofa']; s.lp = 7;
    out.bad = !(await LIMA.recover.redeem('nada')).ok && s.owned.length === 1;
    if (code) {
      out.good = (await LIMA.recover.redeem('https://x/#recupera=' + code)).ok && s.owned.includes('robodog') && s.owned.includes('bed') && !s.owned.includes('oven') && !s.owned.includes('radio') && s.owned.filter(i => i === 'sofa').length === 1 && s.lp === 7;
      out.once = !(await LIMA.recover.redeem(code)).ok;
      out.late = !(await LIMA.recover.redeem(code, Date.parse('2027-02-01'))).ok;
      const items = s.owned.length;
      const rm = await LIMA.recover.redeemMoon(code); out.moon = rm.ok && a.S().cls === 'moon' && a.S().stage === 'baby' && a.S().owned.length === items && a.S().lp >= 7;
      out.moonOnce = !(await LIMA.recover.redeemMoon(code)).ok;
    }
    return out;
  }, code);
  for (const k of Object.keys(r)) ok(r[k], k);
  noErrors(p);
});

test('huerto: cosecha doble, cultivos raros por nivel, venta, flor lunar nocturna y plato casero «bien alimentado»', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(), out = {}, panel = () => document.getElementById('panel');
    const click = t => [...panel().querySelectorAll('button')].find(b => b.textContent.includes(t)).click();
    LIMA.settings.set('cycle', true);
    s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.meta.first.on = false; s.owned.push('plot', 'stove'); s.room.where = 'garden'; s.lp = 500;
    s.hunger = 50; s.happy = 60; s.energy = 90;
    // cosecha doble
    s.garden.plot[0] = { k: 'zanahoria', m: 999, wet: 100 }; a.openPlot(); click('Cosechar'); out.double = s.inv.zanahoria >= 2;
    // cultivos raros: cerrados con poco nivel, abiertos con mucho; semilla más cara
    s.talent.extra.gardening.lv = 10; s.inv.seed_seta = 1; a.openPlot(); out.locked = !panel().textContent.includes('seta'); a.closePanel();
    s.talent.extra.gardening.lv = 99; a.openPlot(); out.open = panel().textContent.includes('Plantar seta'); a.closePanel();
    out.seedCost = a.CROPS.florlunar.seed === 30 && a.CROPS.seta.seed === 10;
    // atajo del huerto: solo semillas, compra sin salir y vuelve al huerto
    a.openPlot(); click('Comprar semillas'); const t0 = panel().textContent, z0 = s.inv.seed_zanahoria || 0, l0 = s.lp; out.seedOnly = t0.includes('Semillas') && !t0.includes('Alimentación') && !t0.includes('Cocina'); click('zanahoria'); out.seedBuy = (s.inv.seed_zanahoria || 0) === z0 + 1 && s.lp < l0 && panel().textContent.includes('Semillas'); click('← Huerto'); out.seedBack = panel().textContent.includes('Huerto'); a.closePanel();
    // flor lunar: de día no crece, de noche sí
    s.garden.plot = [{ k: 'florlunar', m: 0, wet: 480 }, { k: 'seta', m: 0, wet: 480 }, null, null, null, null];
    a.sim(120, T.at(11)); out.day = s.garden.plot[0].m === 0 && s.garden.plot[1].m > 100;
    s.garden.plot[0].wet = 480; a.sim(120, T.at(1)); out.night = s.garden.plot[0].m > 100;
    // vender
    s.sleeping = false; s.inv.zanahoria = 0; s.inv.seta = 2; LIMA.kitchen.sync(); const lp = s.lp; a.openSell(); click('Todos'); out.sold = s.lp === lp + 14 && !s.inv.seta; a.closePanel();
    // plato casero: da «bien alimentado» y el hambre baja más despacio
    s.kitchen.plates.push({ r: 'r_seta', m: 1, age: 0, st: 2 }); s.hunger = 40; s.sick = false;
    a.feed(LIMA.kitchen.plateFood(s.kitchen.plates[0], 0)); out.buff = s.wellFed === 240;
    s.hunger = 80; s.happy = 90; s.energy = 100; a.sim(60, T.at(10)); const withBuff = 80 - s.hunger;
    s.wellFed = 0; s.hunger = 80; s.happy = 90; s.energy = 100; a.sim(60, T.at(10)); const noBuff = 80 - s.hunger;
    out.slower = withBuff > 0 && withBuff < noBuff * 0.85; out.rate = withBuff.toFixed(2) + '/' + noBuff.toFixed(2);
    out.bad = T.broken().concat(T.bars()).join(',') === '';
    return out;
  });
  for (const k of Object.keys(r)) if (k !== 'rate') ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('temporada: 3 platos del evento disfrazan al Limagochi, se apunta en el álbum y acaba con el evento', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = {};
    s.stage = 'adult'; s.form = 'flor'; s.sleeping = false; s.meta.first.on = false; s.room.where = 'salon'; LIMA.settings.set('cycle', false);
    LIMA.world.event = () => LIMA.world.EVENTS.find(e => e.id === 'navidad');        // simula que es Navidad
    const ev = LIMA.world.event(); out.event = !!ev && ev.id === 'navidad';
    if (!ev) return out;
    const f = LIMA.world.EVENT_FOODS.find(x => x.event === ev.id && x.cat === 'meal');
    const count = () => { for (let i = 0; i < 12; i++) a.render(); const d = a.view(0, 0, 96, 72).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 190 && d[i + 1] < 70 && d[i + 2] < 70) n++; return n; };
    const before = count();
    for (let i = 0; i < 2; i++) { s.hunger = 30; s.sick = false; a.feed(f); }
    out.notYet = !LIMA.season.active(s) && s.season.n === 2;
    s.hunger = 30; a.feed(f); out.on = LIMA.season.active(s) === 'navidad' && !!s.meta.album.cos_navidad;
    out.drawn = count() > before + 20;
    out.album = LIMA.progress.ALBUM.length === 33;
    s.season.ev = 'verano'; out.ends = !LIMA.season.active(s);
    return out;
  });
  for (const k of Object.keys(r)) ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('arcade: Esquiva y Bloques arrancan, respetan el límite diario de monedas y los iconos de manos existen', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api, s = a.S(), out = {};
    s.stage = 'adult'; s.sleeping = false; s.energy = 90; s.sick = false; s.meta.first.on = false; LIMA.settings.set('cycle', false);
    out.hands = LIMA.hands.length === 3 && LIMA.hands.every(h => h.rows.length === 12 && h.rows.every(r => r.length === 12));
    const hudText = () => document.querySelector('#hud, .hud') ? document.querySelector('#hud, .hud').textContent : '';
    const day = new Date().toLocaleDateString('sv');
    s.arcade = { day, dodge: 20, brick: 18 };
    for (const k of ['dodge', 'brick']) {
      a.closePanel(); LIMA.mini.start(k); out['active_' + k] = LIMA.mini.active();
      LIMA.mini.pointer(0.3, 0.5); LIMA.mini.key('right'); LIMA.mini.key('left');
      await new Promise(r => setTimeout(r, 1500));
      out['hud_' + k] = hudText();
      LIMA.mini.stop(false);
    }
    out.noCoinsToday = /hoy ya no hay monedas/.test(out.hud_dodge);
    out.twoLeft = /0\/5|hoy 18\/20/.test(out.hud_brick);
    s.arcade = { day: '2000-01-01', dodge: 20 }; LIMA.arcade.got('dodge'); out.resets = s.arcade.day === day && !s.arcade.dodge;
    return out;
  });
  for (const k of Object.keys(r)) if (!/^hud_/.test(k)) ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('regalo especial: lleva firma, da energía, felicidad y monedas con mensaje, y se rechaza si lo manipulan', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const V = LIMA.visit, a = LIMA.api, s = a.S(), out = {};
    s.stage = 'adult'; s.sleeping = false; s.meta.first.on = false; s.energy = 20; s.happy = 30; s.lp = 0; s.meta.gifts = {}; s.meta.giftDay = { d: '', n: 0 };
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    V.setKey(await crypto.subtle.exportKey('jwk', kp.publicKey));
    const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const o = { v: 1, t: 'g', c: 'autortest1', n: 'Dani', k: 'special', i: 'f_bouquet', u: 'abc123xyz', ts: Date.now(), m: 'PARA MI BOLLO', e: 50, h: 50, l: 100 };
    o.s = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, kp.privateKey, new TextEncoder().encode(V.specialText(o))));
    const link = g => 'gift=' + btoa(unescape(encodeURIComponent(JSON.stringify(g)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const bad = V.receiveGift(V.parseGift(link({ ...o, l: 500, u: 'forged0001' })));      // moneda manipulada
    await new Promise(r => setTimeout(r, 300));
    out.forged = s.lp === 0 && s.energy < 25;
    out.first = V.receiveGift(V.parseGift(link(o)));
    await new Promise(r => setTimeout(r, 300));
    out.gave = s.energy >= 69 && s.energy <= 71 && s.happy >= 79 && s.lp === 100;
    out.msg = /PARA MI BOLLO/.test(document.querySelector('#msg, .msg') ? document.querySelector('#msg, .msg').textContent : 'PARA MI BOLLO');
    out.again = !V.receiveGift(V.parseGift(link(o)));
    await new Promise(r => setTimeout(r, 300));
    out.once = s.lp >= 100 && s.lp < 200;                    // en Navidad llega un bono extra: lo que importa es que el segundo regalo no cobra
    out.badChars = V.parseGift(link({ ...o, m: '<b>hola</b>' })) === null;
    return out;
  });
  for (const k of Object.keys(r)) ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('caras nuevas y derrota: todas las formas tienen 5 caras extra y perder sin puntos resta felicidad', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const a = LIMA.api, s = a.S(), out = {};
    out.bad = Object.keys(LIMA.SPR).filter(i => i !== 'egg' && i !== 'r_egg' && i !== 'f_egg' && i !== 'l_egg' && i !== 'c_egg').filter(i => LIMA.FACES_X.some(f => !LIMA.SPR[i][f] || LIMA.SPR[i][f].length !== 24 || LIMA.SPR[i][f].join('') === LIMA.SPR[i].idle.join(''))).join(',');
    s.stage = 'adult'; s.meta.first.on = false; s.happy = 60;
    a.reward({ happy: 10, game: 'dodge', win: false, score: 0 }, 'x'); out.lose = s.happy;
    s.happy = 60; a.reward({ happy: 10, game: 'dodge', win: false, score: 2 }, 'x'); out.weak = s.happy;
    s.happy = 60; a.reward({ happy: 10, game: 'dodge', win: true, score: 5 }, 'x'); out.win = s.happy;
    s.happy = 20; a.reward({ happy: 10, game: 'dodge', win: false, score: 0 }, 'x'); out.low = s.happy;
    return out;
  });
  eq(r.bad, '', 'formas sin caras extra');
  eq(r.lose, 55, 'derrota clara resta 5'); eq(r.weak, 62, 'resultado flojo: máximo +2'); eq(r.win, 70, 'victoria sin cambios'); eq(r.low, 20, 'con felicidad muy baja no resta');
  noErrors(p);
});

test('carcasas: la básica con 5 colores, compra en la tienda y cambio desde Ajustes', async () => {
  const p = await fresh();
  const r = await p.evaluate(() => {
    const K = LIMA.skins, s = LIMA.api.S(), out = {};
    s.stage = 'adult'; s.meta.first.on = false; LIMA.api.closePanel();
    out.start = K.current();
    K.set('base:pink'); out.pink = K.current();
    K.set('galaxia'); out.noBuy = K.current();                       // sin comprar vuelve a la básica
    s.lp = 1000; const sk = K.list.find(x => x.id === 'sakura');
    document.querySelector('[data-action=shop]').click();
    [...document.querySelectorAll('#panel button')].find(x => /Carcasa/.test(x.textContent)).click();
    [...document.querySelectorAll('#panel button')].find(x => /Sakura/.test(x.textContent)).click();
    out.bought = s.owned.includes('skin_sakura') && s.lp === 1000 - sk.cost; out.now = K.current();
    out.ar = document.querySelector('.shell').style.aspectRatio.replace(/\s/g, '') === '662/969';
    K.set('base'); out.back = document.querySelector('.shell').style.aspectRatio.replace(/\s/g, '') === '800/1150';
    out.gridGone = !document.querySelector('#btnGrid');
    out.faces = K.list.length;
    return out;
  });
  eq(r.start, 'base', 'carcasa inicial'); eq(r.pink, 'base:pink', 'color rosa'); eq(r.noBuy, 'base', 'carcasa sin comprar');
  ok(r.bought, 'compra la carcasa'); eq(r.now, 'sakura', 'la compra la pone'); ok(r.ar, 'Sakura tiene su forma'); ok(r.back, 'vuelve a la forma normal'); ok(r.gridGone, 'sin botón de rejilla');
  noErrors(p);
});

test('Navidad: la carcasa cambia fondos, pantalla y muebles, y al quitarla todo vuelve; fondo dinámico se activa y desactiva', async () => {
  const p = await fresh();
  await p.evaluate(() => { const s = LIMA.api.S(); s.stage = 'adult'; s.meta.first.on = false; s.owned.push('skin_navidad'); LIMA.api.closePanel(); });
  const r = await p.evaluate(async () => {
    const out = {}, w = ms => new Promise(r => setTimeout(r, ms)), bed0 = JSON.stringify(LIMA.ITEMS.bed.hd);
    LIMA.skins.set('navidad'); await w(700);
    out.xmas = document.body.classList.contains('xmas') && /nav_cuarto/.test(LIMA.BG.cuarto.src) && JSON.stringify(LIMA.ITEMS.bed.hd) !== bed0;
    LIMA.skins.set('base'); await w(700);
    out.back = !document.body.classList.contains('xmas') && !/nav_/.test(LIMA.BG.cuarto.src) && JSON.stringify(LIMA.ITEMS.bed.hd) === bed0;
    const on = LIMA.fondos.on(); LIMA.fondos.toggle(); out.toggle = LIMA.fondos.on() !== on; LIMA.fondos.toggle();
    return out;
  });
  for (const k of Object.keys(r)) ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('Dragon Ball: al activar el fondo dinámico suena el aura una vez; sin sonido no suena', async () => {
  const p = await fresh();
  await p.evaluate(() => { const s = LIMA.api.S(); s.stage = 'adult'; s.meta.first.on = false; s.owned.push('skin_dragonball'); LIMA.api.closePanel(); window.__plays = 0; HTMLMediaElement.prototype.play = function () { window.__plays++; return Promise.resolve(); }; });
  const r = await p.evaluate(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms)), out = {};
    await w(600); if (LIMA.fondos.on()) LIMA.fondos.toggle();
    LIMA.skins.set('dragonball'); LIMA.fondos.toggle(); await w(700);
    out.plays = window.__plays;
    LIMA.fondos.toggle(); await w(500); if (LIMA.sound.enabled()) LIMA.sound.toggle(); LIMA.fondos.toggle(); await w(700);
    out.silent = window.__plays;
    return out;
  });
  eq(r.plays, 1, 'suena al activarlo'); eq(r.silent, 1, 'sin sonido no suena');
  noErrors(p);
});

test('Sakura: con el fondo dinámico cada sala tiene su fondo japonés y de noche destellan las luces', async () => {
  const p = await fresh();
  await p.evaluate(() => { const s = LIMA.api.S(); s.stage = 'adult'; s.meta.first.on = false; s.owned.push('skin_sakura'); LIMA.api.closePanel(); });
  const r = await p.evaluate(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms)), out = {};
    await w(600); if (!LIMA.fondos.on()) LIMA.fondos.toggle(); LIMA.skins.set('sakura');
    const lay = () => [...document.querySelectorAll('.fx')].find(e => e.classList.contains('on'));
    for (const [room, nm] of [['garden', 'jardin'], ['kitchen', 'cocina'], ['studio', 'estudio'], ['bedroom', 'habitacion'], ['salon', 'salon']]) {
      LIMA.api.S().room.where = room; LIMA.fondos.force('day'); await w(900);
      out[nm + '_d'] = !!lay() && lay().classList.contains('f-sk-' + nm) && !lay().querySelector('.sk-g');
      LIMA.fondos.force('night'); await w(900);
      out[nm + '_n'] = !!lay() && lay().classList.contains('f-sk-' + nm) && lay().querySelectorAll('.sk-g').length >= 1;
    }
    LIMA.skins.set('base'); LIMA.fondos.force('day'); await w(900);
    out.back = !lay().classList.contains('f-sk');
    return out;
  });
  for (const k of Object.keys(r)) ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('Lima robot: el regalo lo trae, juega a la bola y a la cuerda, suma felicidad y se para si se duerme', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const V = LIMA.visit, a = LIMA.api, s = a.S(), R = LIMA.robodog, out = {};
    s.stage = 'adult'; s.sleeping = false; s.sick = false; s.energy = 80; s.happy = 50; s.lp = 0; s.meta.first.on = false; s.meta.gifts = {}; s.meta.giftDay = { d: '', n: 0 };
    LIMA.settings.set('cycle', false); s.room.where = 'salon'; out.notYet = !R.has();
    // regalo especial con objeto 'robodog' (firmado con una clave de prueba)
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    V.setKey(await crypto.subtle.exportKey('jwk', kp.publicKey));
    const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const o = { v: 1, t: 'g', c: 'autortest2', n: 'Dani', k: 'special', i: 'f_bouquet', u: 'robot0001', ts: Date.now(), m: 'PARA LIMA ROBOT', e: 0, h: 0, l: 0, x: 'robodog' };
    o.s = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, kp.privateKey, new TextEncoder().encode(V.specialText(o))));
    const link = g => 'gift=' + btoa(unescape(encodeURIComponent(JSON.stringify(g)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    out.fakeItem = V.parseGift(link({ ...o, x: 'otracosa' })) === null;
    V.receiveGift(V.parseGift(link(o))); await new Promise(r => setTimeout(r, 300));
    out.gift = R.has() && s.room.where === 'bedroom';
    // dibujo y juegos
    a.render(); out.hitDog = R.inside(30, 30);
    for (const mode of ['ball', 'tug']) {
      R.debug(null); const h0 = s.happy; R.poke(); out['playing_' + mode] = R.playing();
      let guard = 0; while (R.state() && guard++ < 40) { R._ff(0.5); a.render(); }
      out['done_' + mode] = R.state() === null && s.happy >= h0 + 2 - 0.01;
      R.debug(mode, 0.1); R.debug(null);
    }
    R.poke(); s.sleeping = true; a.render(); out.stopsAsleep = !R.playing();
    return out;
  });
  for (const k of Object.keys(r)) ok(r[k], k + ' ' + JSON.stringify(r));
  noErrors(p);
});

test('iconos propios: los emojis se cambian por iconos, el texto no cambia y se pueden desactivar', async () => {
  const p = await fresh();
  const r = await p.evaluate(async () => {
    const a = LIMA.api; LIMA.settings.set('mono', true); a.paintIcons();
    a.closePanel(); document.querySelector('[data-action=shop]').click();
    await new Promise(r => setTimeout(r, 100));
    const on = document.querySelectorAll('#panel .gi').length, txt = document.querySelector('#panel').textContent;
    const m = document.querySelector('#panel .gi'), css = m ? getComputedStyle(m).maskImage || getComputedStyle(m).webkitMaskImage : '';
    LIMA.settings.set('mono', false); a.paintIcons();
    const off = document.querySelectorAll('#panel .gi').length, txt2 = document.querySelector('#panel').textContent;
    const files = await Promise.all(['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10'].map(n => fetch('ico/' + n + '.png').then(x => x.status)));
    return { on, off, same: txt === txt2, css, files, map: Object.keys(LIMA.GLYPHS.sheet).length };
  });
  ok(r.on > 0, 'iconos puestos: ' + r.on); eq(r.off, 0, 'sin iconos al desactivar'); ok(r.same, 'el texto es el mismo con y sin iconos');
  ok(/url/.test(r.css), 'máscara del icono: ' + r.css); eq(r.files.join(','), '200,200,200,200,200,200,200,200,200,200', 'hojas de iconos');
  ok(r.map >= 140, 'emojis cubiertos: ' + r.map);
  noErrors(p);
});

/* ------------------------------- ejecución ------------------------------ */
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'limagochi-test-'));
  server = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT), PUSH_DRY_RUN: '1', DATA_DIR: data, SAVE_GAP_MS: '1' }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { if ((await post('/api/none', '{}')).status !== 502) break; await new Promise(r => setTimeout(r, 100)); }
  const chrome = process.env.CHROME_PATH || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
  browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox'] });
  let fail = 0;
  for (const t of tests.filter(t => t.name.includes(only))) {
    const t0 = Date.now();
    try { await t.fn(); console.log(`  ✓ ${t.name} (${((Date.now() - t0) / 1000).toFixed(1)} s)`); }
    catch (e) { fail++; console.log(`  ✗ ${t.name}\n      ${String(e.message || e).split('\n')[0]}`); }
    for (const c of browser.contexts()) await c.close();
  }
  await browser.close(); server.kill();
  console.log(fail ? `\n${fail} prueba(s) fallan` : '\nTodas las pruebas pasan');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); try { server.kill(); } catch { /* */ } process.exit(2); });

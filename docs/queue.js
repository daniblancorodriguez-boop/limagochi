/* Cola de tareas: hasta 3 actividades (practicar pintura/escritura/música, cocinar, dormir) que se encadenan solas.
   Se apuntan desde el cuarto correspondiente mientras hace otra cosa; al acabar la actual empieza la siguiente.
   Estado: state.queue = [{ t: 'practice', k, mins } | { t: 'cook', r } | { t: 'sleep' }] (con w = minutos esperando). */
(() => {
  'use strict';
  const L = window.LIMA, A = () => L.api, MAX = 3;
  const S = () => A().S();
  const list = () => { const s = S(); if (!Array.isArray(s.queue)) s.queue = []; return s.queue; };
  /** ¿está ocupado con algo (practicar, cocinar o dormir)? Entonces las tareas nuevas se apuntan en la cola. */
  const busy = () => !!(L.studio.working() || L.kitchen.cooking() || S().sleeping);
  const label = q => q.t === 'practice' ? `${L.studio.TAL[q.k].icon} ${L.studio.TAL[q.k].name} · ${q.mins} min` : q.t === 'cook' ? `🍳 Cocinar ${(L.kitchen.RECIPES.find(r => r.id === q.r) || {}).name || ''}` : '😴 Dormir';
  const valid = q => q && ((q.t === 'practice' && L.studio.TAL[q.k] && q.mins > 0) || (q.t === 'cook' && L.kitchen.RECIPES.some(r => r.id === q.r)) || q.t === 'sleep');
  const fix = arr => (Array.isArray(arr) ? arr.filter(valid).slice(0, MAX).map(q => Object.assign({}, q, { w: +q.w || 0 })) : []);
  const full = () => list().length >= MAX;

  function add(item) {
    const a = A();
    if (full()) { a.setMsg(`📋 La cola está llena (${MAX}/${MAX})`, 3000); a.sound.play('refuse'); return false; }
    if (item.t === 'sleep' && list().some(q => q.t === 'sleep')) { a.setMsg('📋 Ya hay «Dormir» en la cola', 2500); return false; }
    list().push(Object.assign({ w: 0 }, item));
    a.sound.play('click'); a.setMsg(`📋 En cola (${list().length}/${MAX}): ${label(item)}`, 3500); a.save(); a.render();
    return true;
  }
  function remove(i) { list().splice(i, 1); A().save(); A().render(); }

  /** Intenta empezar la tarea; devuelve null si ha empezado, o { why, fatal } si no puede ahora. */
  function tryStart(q) {
    const s = S(), a = A();
    if (q.t === 'practice') { const r = L.studio.tryBegin(q.k, q.mins); return r ? { why: r, fatal: /Compra|pequeñ/.test(r) } : null; }
    if (q.t === 'cook') { const r = L.kitchen.tryCook(q.r); return r ? { why: r, fatal: /Compra|pequeñ|Faltan|nevera|necesita/.test(r) } : null; }
    if (s.stage === 'egg' || s.stage === 'baby') return { why: 'Aún es muy pequeño', fatal: true };
    if (s.pause) return { why: 'Está de vacaciones' };
    if (s.sick) return { why: 'Está enfermo' };
    const L2 = L.world; if (L2 && L2.phase && L.settings.get('cycle') !== false && L2.phase() === 'day' && s.energy >= 25) return { why: 'Es de día: aún no tiene sueño', sleep: true };
    s.sleeping = true; a.setMsg('📋 Toca dormir… Zzz', 3000); a.sound.play('lightOff');
    return null;
  }
  const LIMIT = q => (q.t === 'sleep' ? 720 : 60);                          // minutos que espera a poder empezar antes de descartarse

  function tick(dt, quiet) {
    const s = S(), q = list();
    if (!q.length) return;
    if (s.stage === 'egg' || s.stage === 'dead') { q.length = 0; return; }
    if (busy()) return;
    const it = q[0], bad = tryStart(it);
    if (!bad) { q.shift(); return; }
    it.w = (it.w || 0) + dt;
    if (bad.fatal || it.w > LIMIT(it)) {
      q.shift();
      if (!quiet) { A().setMsg(`📋 Tarea descartada (${label(it)}): ${bad.why}`, 5000); A().sound.play('refuse'); }
    }
  }

  function queueNodes(back) {
    const a = A(), q = list();
    if (!q.length) return [];
    const nodes = [a.p(`📋 En cola (${q.length}/${MAX}) · se harán una detrás de otra`)];
    q.forEach((it, i) => nodes.push(a.btn(`${i + 1}. ${label(it)} ✕`, () => { remove(i); back ? back() : open(); }, 'ghost')));
    return nodes;
  }
  function open(back) {
    const a = A(), q = list();
    a.openPanel([a.p('📋 Cola de tareas'), ...(q.length ? queueNodes(open) : [a.p('Vacía. Con el Limagochi ocupado, elige otra tarea en su cuarto (estudio, cocina) o apaga la luz y se apuntará aquí.')]), a.p('Máximo 3. Toca una tarea para quitarla.'), a.btn('Cerrar', a.closePanel, 'ghost')], { full: true });
  }

  L.queue = { list, busy, add, remove, tick, fix, label, queueNodes, open, full, MAX };
})();

/* Carrusel de comida: una imagen grande por alimento, con ◀ ▶ (o deslizando el dedo).
   L.food.show({ title, items: [{ f, sub }], back }) · f = alimento tal y como lo entiende game.js feed(). */
(() => {
  const L = (window.LIMA = window.LIMA || {});
  const HAS = new Set(['rice','salad','lime','pasta','fish','lentils','soup','chicken','burger','hotdog','pizza','nuggets','fries','candy','cookie','cake','sushi','paella','limecake',
    'r_salad','r_soup','r_compot','r_fish','r_pie','r_honey','r_straw','r_paella','r_seta','r_uva','r_pim','r_pipas','r_calab','r_chef','r_huevos','r_tortita','r_bizc','r_pizza','r_fondue','r_fchoc','r_choc','r_fishsp','r_curry','r_lasana']);
  /** Ruta de la imagen de un alimento (o null si aún no tiene dibujo: se enseña su emoji). */
  const src = f => { const id = f.rid || f.id; return HAS.has(id) ? `food/${id}.png` : null; };
  /** Tira de 4 etapas (lleno · 2/3 · 1/3 · casi vacío) de un alimento, ya cargada; null si no hay o aún no ha cargado. */
  const SC = {};
  const strip = f => {
    const id = f.rid || f.id; if (!HAS.has(id)) return null;
    let e = SC[id]; if (!e) { e = SC[id] = { im: new Image(), ok: false }; e.im.onload = () => { e.ok = true; }; e.im.src = `food/s_${id}.png`; }
    return e.ok ? e.im : null;
  };
  const num = (v, ic) => (v ? `${ic} ${v > 0 ? '+' : '−'}${Math.abs(Math.round(v * 10) / 10)}` : '');
  const stats = f => [num(f.hunger, '🍽️'), num(f.happy, '😊'), num(f.energy, '⚡'), num(f.disc, '🎓'), num(f.weight, '⚖️')].filter(Boolean).join('  ');

  function show({ title, items, back, start = 0, compact = false }) {
    const a = L.api;
    if (!items.length) { a.openPanel([a.p(title), a.p('Aquí no hay nada ahora mismo.'), a.btn('Atrás', back, 'ghost')], { full: true }); return; }
    let i = Math.max(0, Math.min(items.length - 1, start));
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const stage = el('div', 'fc-stage'), img = el('img', 'fc-img'), emo = el('div', 'fc-emo');
    img.alt = ''; img.draggable = false;
    const prev = el('button', 'fc-arrow', '◀'), next = el('button', 'fc-arrow', '▶');
    prev.type = next.type = 'button'; prev.setAttribute('aria-label', 'Anterior'); next.setAttribute('aria-label', 'Siguiente');
    const name = el('div', 'fc-name'), st = el('div', 'fc-stats'), sub = el('span'), cnt = el('span');
    stage.append(img, emo);
    const mid = el('div', 'fc-row'); mid.append(prev, stage, next);
    const eat = a.btn('🍴 Comer', () => a.feed(items[i].f)), bk = a.btn('Atrás', back, 'ghost'), acts = el('div', 'fc-acts');
    const defRow = el('div', 'row'); defRow.append(eat, bk);
    if (compact) mid.classList.add('fc-compact');
    function paint() {
      const it = items[i], f = it.f, s = src(f);
      strip(f);                                                                  // precarga la escena de comer
      if (s) { img.hidden = false; emo.hidden = true; img.src = s; } else { img.hidden = true; emo.hidden = false; emo.textContent = it.icon || f.icon || '🍽️'; }
      name.textContent = (it.label || f.name) + (it.sub ? ' · ' + it.sub : '') + (items.length > 1 ? `  (${i + 1}/${items.length})` : '');
      st.textContent = it.line != null ? it.line : stats(f);
      st.hidden = !st.textContent;
      acts.replaceChildren(...(it.actions ? it.actions(it, paint) : [defRow]));
      prev.hidden = next.hidden = items.length < 2;
      [i - 1, i + 1].forEach(k => { const o = items[(k + items.length) % items.length], u = o && src(o.f); if (u) new Image().src = u; });
    }
    const go = d => { i = (i + d + items.length) % items.length; paint(); stage.classList.remove('fc-pop'); void stage.offsetWidth; stage.classList.add('fc-pop'); };
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    let x0 = null;
    stage.addEventListener('pointerdown', e => { x0 = e.clientX; });
    stage.addEventListener('pointerup', e => { if (x0 != null && Math.abs(e.clientX - x0) > 28) go(e.clientX < x0 ? 1 : -1); x0 = null; });
    stage.addEventListener('pointercancel', () => { x0 = null; });
    const key = e => { if (!stage.isConnected) { document.removeEventListener('keydown', key); return; } if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); };
    document.addEventListener('keydown', key);
    paint();
    a.openPanel([a.p(title), mid, name, st, acts], { full: true });
  }
  L.food = { show, src, stats, strip };
  setTimeout(() => HAS.forEach(id => strip({ id })), 2500);     // precarga las escenas de comer (pesan poco y salen de la caché)
})();

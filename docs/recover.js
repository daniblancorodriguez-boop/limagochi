/* Recuperación de objetos perdidos (fallo de la v3.106.0 y anteriores): un enlace o código secreto, con caducidad y de un solo uso por partida.
   Aquí solo se guarda la huella (SHA-256) del código, así que no se puede sacar del código fuente. Enlace: …/#recupera=CÓDIGO
   También se puede pegar en ⚙️ Ajustes (útil si el juego está instalado y el enlace se abre en otro navegador). */
(() => {
  'use strict';
  const L = window.LIMA, A = () => L.api;
  const PACKS = [{
    hash: '29505ed01db43954d8ac1d5ed2a7261cd6b7d24f1f6987bfdead0d18efae458e', until: Date.parse('2027-01-04T23:59:59+01:00'),
    items: ['ball', 'plush', 'sofa', 'bed', 'tv', 'lamp', 'plant', 'picture', 'rug', 'can', 'lounger', 'plot', 'apple', 'pool', 'rod', 'stove', 'coffee', 'easel', 'desk', 'piano', 'robodog',
      'skin_estrellas_lila', 'skin_galaxia', 'skin_navidad', 'skin_dragon_rojo_verde', 'skin_sakura', 'skin_dragon_rojo', 'skin_dragon_violeta', 'skin_naruto', 'skin_dragonball', 'skin_pokemon', 'skin_pesadilla']
  }, {                                              // poner a 0 los errores de cuidado (una vez por partida)
    hash: 'ba713eceffe7694fe04d300cd1674e6de8660e9b2619d6ba19b5d39554ecd534', until: Date.parse('2027-01-31T23:59:59+01:00'), reset: true
  }];
  const codeFrom = t => { const s = String(t || '').trim(), m = s.match(/recupera=([a-z0-9]+)/i); return (m ? m[1] : s).toLowerCase(); };
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');

  async function redeem(text, now = Date.now()) {
    const h = await sha(codeFrom(text)), pack = PACKS.find(p => p.hash === h);
    if (!pack) return { ok: false, msg: 'Ese código no es válido' };
    if (now > pack.until) return { ok: false, msg: 'Ese código ha caducado' };
    const a = A(), s = a.S(), key = 'rec_' + pack.hash.slice(0, 12);
    if (pack.reset) {
      if (s.meta.stats[key]) return { ok: false, msg: 'Ya usaste este enlace en esta partida' };
      s.mistakes = 0; s.mistakes0 = 0; s.meta.stats[key] = now;
      a.sound.play('win'); a.save(); a.render();
      return { ok: true, msg: '✨ Errores de cuidado a 0' };
    }
    if (s.meta.stats[key]) return { ok: false, msg: 'Ya recuperaste esos objetos en esta partida' };
    const got = pack.items.filter(i => !s.owned.includes(i));
    s.owned.push(...got); s.meta.stats[key] = now;
    if (got.includes('apple')) s.garden.apple = { m: 0, wet: 100, fruits: 0, fm: 0 };
    a.sound.play('win'); a.save(); a.render();
    return { ok: true, n: got.length, msg: `🎁 ¡Recuperados ${got.length} objetos!` };
  }

  /** Devuelve la Lima Luna de bebé (una vez): sustituye a la mascota actual. */
  async function redeemMoon(text, now = Date.now()) {
    const h = await sha(codeFrom(text)), pack = PACKS.find(p => p.hash === h);
    if (!pack || pack.reset) return { ok: false, msg: 'Ese código no es válido' };
    if (now > pack.until) return { ok: false, msg: 'Ese código ha caducado' };
    const a = A(), key = 'rec_luna_' + pack.hash.slice(0, 12);
    if (a.S().meta.stats[key]) return { ok: false, msg: 'Ya recuperaste tu Lima Luna en esta partida' };
    a.S().meta.stats[key] = now;                      // meta se conserva al empezar la nueva mascota
    a.hatchBaby('moon');
    return { ok: true, msg: '🌙 ¡Tu Lima Luna bebé ha vuelto!' };
  }

  function confirmOpen(code) {
    const a = A(), done = async fn => { a.closePanel(); const r = await fn(code); a.setMsg(r.msg, 5000); return r; };
    sha(code).then(h => { if (PACKS.some(p => p.hash === h && p.reset)) a.openPanel([a.p('✨ Poner a 0 los errores de cuidado'),
      a.p(`Ahora tienes ${a.S().mistakes}. Vale una vez por partida.`), a.btn('Poner a 0', () => done(redeem)), a.btn('Ahora no', a.closePanel, 'ghost')], { full: true }); else recoverPanel(a, done); });
  }
  function recoverPanel(a, done) {
    a.openPanel([a.p('🎁 Recuperar lo perdido'), a.p('Objetos: muebles, jardín, cocina, estudio, juguetes, Lima robot y carcasas. Se añaden sin borrar nada.'),
      a.p('Lima Luna bebé: sustituye a tu Lima actual. Conservas objetos y monedas.'),
      a.btn('🌙 Objetos y Lima Luna bebé', async () => { await done(redeem); await done(redeemMoon); }),
      a.btn('Solo objetos', () => done(redeem)),
      a.btn('Ahora no', a.closePanel, 'ghost')], { full: true });
  }
  function openInput(back) {
    const a = A(), i = document.createElement('input');
    i.type = 'text'; i.className = 'vtext'; i.placeholder = 'Pega el enlace o el código'; i.autocapitalize = 'none'; i.spellcheck = false; i.maxLength = 160;
    a.openPanel([a.p('🎁 Código de recuperación'), i,
      a.btn('Canjear', async () => {
        if (!i.value.trim()) return;
        const h = await sha(codeFrom(i.value)), pack = PACKS.find(p => p.hash === h);
        if (!pack || Date.now() > pack.until) { a.setMsg(pack ? 'Ese código ha caducado' : 'Ese código no es válido', 4000); return; }
        confirmOpen(codeFrom(i.value));
      }),
      a.btn('Atrás', back || a.closePanel, 'ghost')], { full: true });
  }
  function checkHash() {
    const h = location.hash || '';
    if (!/^#recupera=/i.test(h) || !A()) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* */ }
    confirmOpen(codeFrom(h));
  }
  window.addEventListener('hashchange', checkHash);
  setTimeout(checkHash, 1200);
  L.recover = { redeem, redeemMoon, openInput, checkHash };
})();

/* ==========================================================================
   LIMAGOCHI · cuentas (opcional)
   · Sin cuenta se juega como siempre: la partida vive en el móvil.
   · Con cuenta (invitación del dueño) la partida se guarda en internet, se recupera en otro móvil
     y se recibe el Limagochi «a medida» por un enlace de pedido.
   · Servidor: funciones `limagochi-app` de Supabase (L.CONFIG.account). Aquí solo hay una clave pública.
   · Enlaces:  #invitacion=CÓDIGO  (varios usos) · #pedido=CÓDIGO (un solo uso) · #access_token=…&type=recovery
   ========================================================================== */
(() => {
'use strict';
window.LIMA = window.LIMA || {};
const L = LIMA;
const A = () => L.api;
const KEY = 'limagochi.acct';
const EVERY = 6 * 3600e3;
const PLAN = { basic: 'Básico', amigo: 'Amigo', custom: 'A medida' };

const cfg = () => (L.CONFIG && L.CONFIG.account && L.CONFIG.account.url && L.CONFIG.account.key) ? L.CONFIG.account : null;
let sess = null;                                   // { access, refresh, exp, profile, at, last }
try { sess = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* */ }
if (!sess || typeof sess.refresh !== 'string' || !sess.profile) sess = null;
const persist = () => { try { sess ? localStorage.setItem(KEY, JSON.stringify(sess)) : localStorage.removeItem(KEY); } catch { /* */ } };
let busy = false, note = '';

const norm = t => String(t || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
/** Acepta el código suelto o el enlace entero. */
const codeFrom = t => { const m = String(t || '').match(/(?:invitacion|pedido)=([A-Za-z0-9]+)/i); return norm(m ? m[1] : t); };
const validCode = c => /^[A-Z0-9]{6,12}$/.test(c);
const ago = ts => { if (!ts) return 'nunca'; const m = Math.round((Date.now() - ts) / 60000); return m < 2 ? 'ahora mismo' : m < 90 ? `hace ${m} min` : m < 2880 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };

/** Aviso visible: sale arriba de la pantalla y, si hay un panel abierto, en una línea fija dentro del panel
    (el aviso de arriba queda tapado por los paneles de pantalla completa). */
function say(text, ms = 5000) {
  const a = A();
  a.setMsg(text, ms);
  const panel = document.getElementById('panel');
  if (!panel || panel.hidden) return;
  let st = panel.querySelector('.acct-st');
  if (!st) {
    st = a.p(''); st.className = 'acct-st';
    st.style.cssText = 'position:sticky;top:0;z-index:2;background:var(--lcd);padding:3px 2px;border-bottom:1px solid var(--ink)';
    panel.prepend(st);
  }
  st.textContent = text;
}

/* ------------------------------- red ------------------------------------ */
async function token() {
  if (!sess) return null;
  if (sess.exp - Date.now() > 60000) return sess.access;
  const c = cfg();
  if (!c) return null;
  try {
    const r = await fetch(`${c.url}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: c.key }, body: JSON.stringify({ refresh_token: sess.refresh }) });
    if (r.status === 400 || r.status === 401 || r.status === 403) { sess = null; persist(); return null; }   // sesión revocada
    const j = await r.json();
    if (!j.access_token) return null;
    sess.access = j.access_token; sess.refresh = j.refresh_token || sess.refresh; sess.exp = Date.now() + (j.expires_in || 3600) * 1000; persist();
    return sess.access;
  } catch { return null; }                                                // sin conexión: la sesión se conserva
}

async function call(action, body, auth) {
  const c = cfg();
  if (!c) return { status: 0, error: 'Las cuentas no están disponibles' };
  const headers = { 'Content-Type': 'application/json', apikey: c.key };
  if (auth) {
    const t = await token();
    if (!t) return { status: sess ? 0 : 401, error: sess ? 'Sin conexión' : 'Tu sesión ha caducado: vuelve a entrar' };
    headers.Authorization = 'Bearer ' + t;
  }
  try {
    const r = await fetch(`${c.url}/functions/v1/limagochi-app`, { method: 'POST', headers, body: JSON.stringify({ action, ...body }) });
    let j = {}; try { j = await r.json(); } catch { /* */ }
    if (auth && (r.status === 401 || (r.status === 403 && j.status === 'suspended'))) { sess = null; persist(); j.error = r.status === 403 ? 'Tu cuenta está suspendida.' : 'Tu sesión ha caducado: vuelve a entrar'; }
    return { ...j, status: r.status };
  } catch { return { status: 0, error: 'Sin conexión' }; }
}

/* ----------------------------- sesión ------------------------------------ */
async function login(username, password) {
  const r = await call('login', { username: String(username || '').trim(), password: String(password || '') });
  if (r.session) {
    sess = { access: r.session.access_token, refresh: r.session.refresh_token, exp: Date.now() + (r.session.expires_in || 3600) * 1000, profile: r.profile, at: 0, last: 0 };
    persist(); note = '';
    return { ok: true };
  }
  return { ok: false, msg: r.status === 403 ? 'Tu cuenta está suspendida. Escribe a quien te dio el Limagochi.' : (r.error || 'No se pudo entrar') };
}

async function join({ code, username, password, email, consent }) {
  const r = await call('join', { code: codeFrom(code), username: String(username || '').trim(), password: String(password || ''), email: String(email || '').trim(), consent: consent === true });
  if (r.status === 200 && r.ok) {
    const l = await login(username, password);
    return l.ok ? { ok: true, order: !!r.order } : l;
  }
  return { ok: false, msg: (r.fields && Object.values(r.fields)[0]) || r.error || 'No se pudo crear la cuenta' };
}

function logout() {
  const c = cfg(), t = sess && sess.access;
  sess = null; persist(); note = '';
  applyCustom();
  if (c && t) fetch(`${c.url}/auth/v1/logout`, { method: 'POST', headers: { apikey: c.key, Authorization: 'Bearer ' + t } }).catch(() => {});
}

const plain = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
/** Aplica a esta partida lo que trae el pedido a medida: nombre y aspecto, carcasa (se desbloquea y se pone una vez) y palabras nuevas. */
function applyCustom() {
  const c = (sess && sess.profile && sess.profile.custom) || {};
  try {
    L.custom && L.custom.apply(sess ? c : null);
    const a = A();
    if (!sess || !a || !a.S()) return;
    const s = a.S();
    if (c.shell && L.skins && L.skins.list.some(k => k.id === c.shell)) {
      if (!s.owned.includes('skin_' + c.shell)) s.owned.push('skin_' + c.shell);
      let done = null; try { done = localStorage.getItem('limagochi.customShell'); } catch { /* */ }
      if (done !== c.shell) { L.skins.set(c.shell); try { localStorage.setItem('limagochi.customShell', c.shell); } catch { /* */ } }
      L.skins.apply();
    }
    if (Array.isArray(c.words) && L.voice && L.voice.words) {
      for (const w of c.words.slice(0, 30)) {
        const say = String(w || '').trim().slice(0, 24), key = plain(say), id = 'c_' + key.replace(/ /g, '_');
        if (key && !L.voice.words.some(x => x.id === id)) L.voice.words.push({ id, icon: '💬', say, keys: [key] });
      }
    }
    a.render();
  } catch { /* */ }
}
let bootTries = 0;
const boot = setInterval(() => { if (A() && A().S()) { clearInterval(boot); applyCustom(); } else if (++bootTries > 50) clearInterval(boot); }, 200);

async function claim(text) {
  const c = codeFrom(text);
  if (!sess) return { ok: false, msg: 'Entra en tu cuenta primero' };
  if (!validCode(c)) return { ok: false, msg: 'Ese código no es válido' };
  const r = await call('claim', { code: c }, true);
  if (r.ok && r.profile && sess) { sess.profile = r.profile; persist(); applyCustom(); return { ok: true, msg: '🎁 ¡Tu pedido a medida ya está en tu cuenta!' }; }
  return { ok: false, msg: r.error || 'No se pudo canjear' };
}

/* --------------------------- partida en la cuenta ------------------------- */
/** Sube la partida. `force` pisa lo que haya en la cuenta; si no, avisa si otro móvil guardó algo más reciente. */
async function push(force) {
  if (!sess) return { ok: false, msg: 'Entra en tu cuenta primero' };
  if (busy) return { ok: false, msg: 'Ya se está guardando…' };
  busy = true;
  try {
    A().save();
    if (!force) {
      const g = await call('save_get', {}, true);
      if (!g.save && g.status !== 200) return { ok: false, msg: g.error || 'Sin conexión: no se pudo guardar' };
      if (g.save && Date.parse(g.save.updated_at) > ((sess && sess.at) || 0) + 1500) { note = 'otro'; return { ok: false, conflict: true, msg: 'La cuenta tiene una partida más reciente de otro móvil' }; }
    }
    const r = await call('save_put', { data: L.backup.buildBackup() }, true);
    if (r.ok && sess) { sess.at = Date.parse(r.updated_at) || Date.now(); sess.last = Date.now(); persist(); note = ''; return { ok: true, msg: '☁️ Partida guardada en tu cuenta' }; }
    return { ok: false, msg: r.status === 413 ? 'La partida es demasiado grande' : (r.error || 'No se pudo guardar') };
  } finally { busy = false; }
}

function restoreFrom(save) {
  const a = A(), res = L.backup.importText(JSON.stringify(save.data));
  if (!res.ok) { say(res.msg, 4500); return false; }
  if (sess) { sess.at = Date.parse(save.updated_at) || Date.now(); sess.last = Date.now(); persist(); }
  note = '';
  a.closePanel(); a.render(); applyCustom();
  say('✅ Partida recuperada de tu cuenta', 4500);
  return true;
}

async function pull() {
  if (!sess) return { ok: false, msg: 'Entra en tu cuenta primero' };
  const g = await call('save_get', {}, true);
  if (!g.save) return { ok: false, msg: g.status === 200 ? 'Tu cuenta aún no tiene ninguna copia' : (g.error || 'No se pudo recuperar') };
  return { ok: true, save: g.save };
}

/** Justo después de entrar: sube la partida, o recupera la de la cuenta, o pregunta cuál conservar. */
async function initialSync(back) {
  const a = A(), g = await call('save_get', {}, true);
  if (g.status !== 200) { say(g.error || 'No se pudo comprobar la copia de tu cuenta', 4500); return 'error'; }
  if (!g.save || !g.save.data) { const r = await push(true); say(r.msg, 4000); return 'uploaded'; }
  if (a.S().stage === 'egg') { restoreFrom(g.save); return 'restored'; }
  const remote = g.save.data.save || {}, when = new Date(g.save.updated_at).toLocaleString('es-ES');
  a.openPanel([
    a.p('Tu cuenta ya tiene una partida'),
    a.p(`En la cuenta: ${remote.stage || '?'} · ${when}`),
    a.p(`En este móvil: ${a.S().stage}`),
    a.btn('☁️ Usar la de la cuenta', () => { if (restoreFrom(g.save)) open(back); }),
    a.btn('📱 Usar la de este móvil', async () => { if (!confirm('La partida de la cuenta se sustituirá por la de este móvil. ¿Seguro?')) return; const r = await push(true); say(r.msg, 4000); open(back); }, 'ghost')
  ], { full: true });
  return 'ask';
}

function auto() {
  if (!sess || note === 'otro' || !A() || !A().S() || !A().isOwner()) return;
  if (Date.now() - (sess.last || 0) < EVERY) return;
  push(false);
}
setTimeout(auto, 12000);
setInterval(auto, 15 * 60000);
document.addEventListener('visibilitychange', () => { if (document.hidden) auto(); });

/* -------------------------------- pantallas ------------------------------- */
function field({ type = 'text', value = '', ph = '', ac = 'off', max = 60 } = {}) {
  const i = document.createElement('input');
  i.type = type; i.className = 'vtext'; i.value = value; i.placeholder = ph; i.maxLength = max; i.autocomplete = ac;
  if (type === 'text') { i.autocapitalize = 'none'; i.spellcheck = false; }
  return i;
}

async function afterAuth(back) {
  const r = await initialSync(back);
  if (r !== 'ask') open(back);
}

function open(back) {
  const a = A();
  if (!cfg()) { a.openPanel([a.p('👤 Cuenta'), a.p('Las cuentas no están disponibles en esta versión.'), a.btn('Atrás', back || a.closePanel, 'ghost')], { full: true }); return; }
  if (sess) return openAccount(back);
  a.openPanel([
    a.p('👤 Cuenta Limagochi'),
    a.p('Con tu cuenta guardas la partida en internet, la recuperas en otro móvil y recibes tu Limagochi a medida. Sin cuenta puedes seguir jugando como siempre.'),
    a.btn('Entrar', () => openLogin(back)),
    a.btn('Tengo una invitación', () => openJoin(back, '')),
    a.btn('Atrás', back || a.closePanel, 'ghost')
  ], { full: true });
}

function openLogin(back) {
  const a = A(), u = field({ ph: 'Usuario', ac: 'username', max: 20 }), pw = field({ type: 'password', ph: 'Contraseña', ac: 'current-password', max: 72 });
  a.openPanel([
    a.p('👤 Entrar'), u, pw,
    a.btn('Entrar', async () => {
      say('Entrando…', 2500);
      const r = await login(u.value, pw.value);
      if (!r.ok) { say(r.msg, 4500); return; }
      await afterAuth(back);
    }),
    a.btn('¿Olvidaste la contraseña?', async () => {
      if (!u.value.trim()) { say('Escribe primero tu usuario', 3500); return; }
      const r = await call('recover', { username: u.value });
      say(r.message || r.error || 'No se pudo enviar', 8000);
    }, 'ghost'),
    a.btn('Atrás', () => open(back), 'ghost')
  ], { full: true });
}

function openJoin(back, code) {
  const a = A(); let consent = false;
  const c = field({ value: code || '', ph: 'Código o enlace de invitación', max: 120 });
  const u = field({ ph: 'Elige un usuario (a-z, 0-9, _ .)', ac: 'username', max: 20 });
  const pw = field({ type: 'password', ph: 'Contraseña (mínimo 8)', ac: 'new-password', max: 72 });
  const em = field({ type: 'email', ph: 'Email para recuperar la contraseña (recomendado)', ac: 'email', max: 120 });
  const cons = a.btn('☐ Acepto que Limagochi guarde mi usuario y mi partida', () => { consent = !consent; cons.textContent = (consent ? '☑' : '☐') + ' Acepto que Limagochi guarde mi usuario y mi partida'; }, 'ghost');
  a.openPanel([
    a.p('🎟️ Crear cuenta'), c, u, pw, em, cons,
    a.p('Sin email no podrás recuperar la contraseña tú solo.'),
    a.btn('Crear cuenta', async () => {
      say('Creando tu cuenta…', 3000);
      const r = await join({ code: c.value, username: u.value, password: pw.value, email: em.value, consent });
      if (!r.ok) { say(r.msg, 5000); return; }
      if (r.order) applyCustom();
      say(r.order ? '🎁 ¡Cuenta creada con tu pedido a medida!' : '✅ Cuenta creada', 4500);
      await afterAuth(back);
    }),
    a.btn('Atrás', () => open(back), 'ghost')
  ], { full: true });
}

function openAccount(back) {
  const a = A(), p = sess.profile, o = field({ ph: 'Código o enlace de pedido', max: 120 });
  const nodes = [a.p(`👤 ${p.username}`), a.p(`Plan ${PLAN[p.plan] || p.plan}`), a.p(`Última copia: ${ago(sess.last)}. Se guarda sola cada 6 h con la app abierta.`)];
  if (note === 'otro') nodes.push(a.p('⚠️ La cuenta tiene una partida más reciente de otro móvil: la copia automática está en pausa.'),
    a.btn('Usar ESTE móvil como principal', async () => { if (!confirm('La partida de la cuenta se sustituirá por la de este móvil. ¿Seguro?')) return; const r = await push(true); say(r.msg, 4000); open(back); }));
  nodes.push(
    a.row(
      a.btn('☁️ Guardar ahora', async () => { const r = await push(false); say(r.msg, 4000); open(back); }),
      a.btn('📥 Recuperar', async () => {
        const r = await pull();
        if (!r.ok) { say(r.msg, 4000); return; }
        if (!confirm(`Hay una copia de ${new Date(r.save.updated_at).toLocaleString('es-ES')}. Reemplazará la partida de este móvil. ¿Continuar?`)) return;
        if (restoreFrom(r.save)) open(back);
      })
    ),
    ...(p.role === 'admin' ? [a.btn('🛠️ Panel de administración', () => window.open('admin.html', '_blank'))] : []),
    a.p('¿Tienes un enlace de pedido a medida?'), o,
    a.btn('🎁 Canjear pedido', async () => { const r = await claim(o.value); say(r.msg, 5000); if (r.ok) open(back); }),
    a.btn('Salir', () => { logout(); say('Has salido de tu cuenta', 3000); open(back); }, 'ghost'),
    a.btn('Borrar mi cuenta', async () => {
      if (!confirm('Se borrarán tu cuenta y tu copia en internet. La partida de este móvil NO se borra. ¿Seguro?')) return;
      const r = await call('delete_account', {}, true);
      if (r.ok) { sess = null; persist(); say('Cuenta borrada', 4000); open(back); } else say(r.error || 'No se pudo borrar', 4500);
    }, 'ghost'),
    a.btn('Atrás', back || a.closePanel, 'ghost')
  );
  a.openPanel(nodes, { full: true });
}

function openNewPassword(tk) {
  const a = A(), c = cfg(), pw = field({ type: 'password', ph: 'Contraseña nueva (mínimo 8)', ac: 'new-password', max: 72 });
  a.openPanel([
    a.p('🔑 Contraseña nueva'), pw,
    a.btn('Guardar contraseña', async () => {
      if (pw.value.length < 8) { say('Mínimo 8 caracteres', 3500); return; }
      try {
        const r = await fetch(`${c.url}/auth/v1/user`, { method: 'PUT', headers: { 'Content-Type': 'application/json', apikey: c.key, Authorization: 'Bearer ' + tk }, body: JSON.stringify({ password: pw.value }) });
        if (r.ok) { say('✅ Contraseña cambiada. Ya puedes entrar.', 5000); openLogin(null); } else say('El enlace ha caducado: pide otro', 5000);
      } catch { say('Sin conexión', 3500); }
    }),
    a.btn('Cancelar', a.closePanel, 'ghost')
  ], { full: true });
}

/** Al abrir un enlace de invitación, de pedido o de recuperación. */
function checkHash() {
  const h = location.hash || '', a = A();
  if (!a || !cfg()) return;
  const clean = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { /* */ } };
  const m = h.match(/^#(invitacion|pedido)=([A-Za-z0-9]{6,12})$/i);
  if (m) {
    clean();
    const code = norm(m[2]), isOrder = m[1].toLowerCase() === 'pedido';
    if (!sess) { openJoin(null, code); return; }
    if (!isOrder) { say('Ya tienes una cuenta: entra en Ajustes › Mi cuenta', 5000); return; }
    a.openPanel([a.p('🎁 Tienes un pedido a medida'), a.p('¿Quieres añadirlo a tu cuenta?'),
      a.row(a.btn('Canjear', async () => { const r = await claim(code); say(r.msg, 5000); a.closePanel(); }), a.btn('Ahora no', a.closePanel, 'ghost'))]);
    return;
  }
  if (/^#.*type=recovery/.test(h)) {
    const q = new URLSearchParams(h.slice(1)), tk = q.get('access_token');
    clean();
    if (tk) openNewPassword(tk);
  }
}
window.addEventListener('hashchange', () => A() && checkHash());
setTimeout(() => A() && checkHash(), 900);

L.account = {
  open, login, join, logout, claim, push, pull, sync: initialSync, checkHash, openNewPassword,
  state: () => sess ? { username: sess.profile.username, plan: sess.profile.plan, role: sess.profile.role, custom: sess.profile.custom || {}, at: sess.at, last: sess.last } : null,
  custom: () => (sess && sess.profile.custom) || null,
  available: () => !!cfg()
};
})();

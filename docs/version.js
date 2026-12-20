/* LIMAGOCHI · versión del software (se enseña arriba de la pantalla; debe coincidir con VERSION de sw.js: lo comprueba npm test). */
window.LIMA = window.LIMA || {};
LIMA.VERSION = '3.105.4';
(() => {
  const el = document.createElement('div');
  el.className = 'ver'; el.textContent = 'v' + LIMA.VERSION;
  document.body.prepend(el);
})();

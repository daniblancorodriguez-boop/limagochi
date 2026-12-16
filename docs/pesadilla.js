/* Carcasa «Pesadilla antes de Navidad»: añade la clase body.pe (pantalla morada, iconos de hueso y calaveritas en las barras). El dibujo de la sala está en game.js (peDecor). */
(() => {
  const go = () => {
    const L = window.LIMA;
    if (!L || !L.skins || !L.api) return setTimeout(go, 200);
    setInterval(() => { try { document.body.classList.toggle('pe', L.skins.current() === 'pesadilla'); } catch { /* */ } }, 300);
  };
  go();
})();

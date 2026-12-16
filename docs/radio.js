/* Radio: emisoras con música libre de derechos (docs/snd/radio/). Una sola pista (van seguidas) suena a la vez. */
(() => {
'use strict';
const L = window.LIMA = window.LIMA || {};
const STATIONS = [
  { name: 'Rock Wave',        icon: '🎸', file: 'snd/radio/r1.mp3' },
  { name: 'Rock Corporativo', icon: '💼', file: 'snd/radio/r2.mp3' },
  { name: 'Andriih FM',       icon: '🎹', file: 'snd/radio/r3.mp3' },
  { name: 'Emocional',        icon: '💗', file: 'snd/radio/r4.mp3' },
  { name: 'Andriig FM',       icon: '🎧', file: 'snd/radio/r5.mp3' },
  { name: 'Motivación',       icon: '🌅', file: 'snd/radio/r6.mp3' },
  { name: 'Country',          icon: '🤠', file: 'snd/radio/r7.mp3' },
  { name: 'Eternity',         icon: '✨', file: 'snd/radio/r8.mp3' },
  { name: 'Feels Like Saturday', icon: '🌞', file: 'snd/radio/r9.mp3' }
];
let a = null, cur = -1;
function play(i, vol) {
  try {
    const st = STATIONS[((i | 0) % STATIONS.length + STATIONS.length) % STATIONS.length];
    if (!a) { a = new Audio(); a.preload = 'none'; a.addEventListener('ended', () => { if (L.radio.onEnd) L.radio.onEnd(); }); }
    if (cur !== st.file) { cur = st.file; a.src = st.file; }
    a.volume = Math.max(0, Math.min(1, vol));
    if (a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => { cur = ''; /* hace falta un toque previo: se reintenta */ }); }
  } catch { /* audio no disponible */ }
}
function stop() { try { if (a && !a.paused) a.pause(); } catch { /* */ } }
/* Sonido de la tele: dos pistas, una u otra en bucle mientras está encendida */
const TVS = ['snd/tv/tv1.mp3', 'snd/tv/tv2.mp3'];
let tva = null, tvcur = '';
function tvPlay(i, vol) {
  try {
    const f = TVS[(i | 0) % TVS.length];
    if (!tva) { tva = new Audio(); tva.loop = true; tva.preload = 'none'; }
    if (tvcur !== f) { tvcur = f; tva.src = f; }
    tva.volume = Math.max(0, Math.min(1, vol));
    if (tva.paused) { const p = tva.play(); if (p && p.catch) p.catch(() => { tvcur = ''; }); }
  } catch { /* audio no disponible */ }
}
function tvStop() { try { if (tva && !tva.paused) tva.pause(); } catch { /* */ } }
/* Sonidos de las habilidades del estudio (piano según nivel, pintura, máquina de escribir): una pista en bucle */
let ska = null, skcur = '';
function skPlay(file, vol) {
  try {
    if (!ska) { ska = new Audio(); ska.loop = true; ska.preload = 'none'; }
    const f = 'snd/skill/' + file + '.mp3';
    if (skcur !== f) { skcur = f; ska.src = f; }
    ska.volume = Math.max(0, Math.min(1, vol));
    if (ska.paused) { const p = ska.play(); if (p && p.catch) p.catch(() => { skcur = ''; }); }
  } catch { /* audio no disponible */ }
}
function skStop() { try { if (ska && !ska.paused) ska.pause(); } catch { /* */ } }
L.skillsnd = { play: skPlay, stop: skStop, playing: () => !!ska && !ska.paused, file: () => (ska && !ska.paused ? skcur : '') };
L.tvsnd = { play: tvPlay, stop: tvStop, count: TVS.length, playing: () => !!tva && !tva.paused };
L.radio = { onEnd: null, stations: STATIONS, play, stop, playing: () => !!a && !a.paused };
})();

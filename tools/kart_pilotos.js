// Genera docs/kart/pilotos.js: formas de las clases (Roca, Fuego, Luna) que pueden salir en Lima Kart. Uso: node tools/kart_pilotos.js
const fs = require('fs'), vm = require('vm');
const CL = [['rock', 'roca', 'ROCA', '#b08d6a'], ['fire', 'fuego', 'FUEGO', '#ff7a2e'], ['moon', 'luna', 'LUNA', '#b69cff'], ['cosmos', 'cosmos', 'COSMOS', '#ff5ad8']];
const out = [];
for (const [cls, f, N, body] of CL) {
  const ctx = { window: {} }; ctx.window.LIMA = {}; ctx.LIMA = ctx.window.LIMA; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(`docs/hd_${f}.js`, 'utf8'), ctx);
  const art = fs.readFileSync(`docs/${f}_art.js`, 'utf8'), names = JSON.parse(art.match(new RegExp('L\\.' + N + '_NAMES = (\\{.*?\\});'))[1]);
  for (const id of Object.keys(ctx.LIMA.HD)) { if (/egg$/.test(id) || !names[id]) continue; out.push({ id, sheet: ctx.LIMA.HD[id].sheet.replace(/^hd\/|\.png$/g, ''), name: names[id].toUpperCase().replace(/^LIMA /, '').slice(0, 12), cls, body }); }
}
fs.writeFileSync('docs/kart/pilotos.js', '/* GENERADO por tools/kart_pilotos.js: formas de las clases que salen en Lima Kart al descubrirlas en el álbum. */\nwindow.KPILOTS = ' + JSON.stringify(out) + ';\n');
console.log(out.length, 'pilotos');

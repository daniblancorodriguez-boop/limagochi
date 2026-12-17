// Genera docs/kart/karts.png (16 ángulos x 8 colores). Uso: NODE_PATH=$(npm root -g) node tools/kart_sprites/build.js <carpeta con three.min.js>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), http = require('http');
const dir = path.resolve(process.argv[2] || __dirname), out = process.argv[3] || path.join(__dirname, '../../docs/kart/karts.png');
const COLORS = [0xff4d6d, 0x4da3ff, 0x5bd16b, 0xffd23f, 0xb06bff, 0xff9a3d, 0x2dd4bf, 0x9aa3b0];
const srv = http.createServer((q, r) => { const f = path.join(dir, q.url.split('?')[0]); fs.readFile(fs.existsSync(f) ? f : path.join(__dirname, 'kart.html'), (e, d) => { r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(d); }); }).listen(8190, async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('LOG', m.text()));
  await p.goto('http://localhost:8190/kart.html'); await p.waitForTimeout(500);
  const url = await p.evaluate(c => atlas(c), COLORS);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', out); await b.close(); srv.close();
});

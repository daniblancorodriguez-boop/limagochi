const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const mode = process.argv[2] || 'prev';
const srv = http.createServer((q, r) => { const f = path.join(__dirname, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(d); } }); }).listen(8192, async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8192/kart2.html'); await p.waitForFunction('window.ready', null, { timeout: 120000 });
  const COLORS = JSON.parse(process.argv[3] || '[16731501]');
  for (const [ci, c] of COLORS.entries()) { await p.evaluate(c => paint(c), c);
    const n = mode === 'prev' ? 16 : 16;
    for (let a = 0; a < n; a++) { const u = await p.evaluate(a => frame(a / 16 * Math.PI * 2), a); fs.writeFileSync(`out/f_${ci}_${a}.png`, Buffer.from(u.split(',')[1], 'base64')); }
  }
  console.log(JSON.stringify(await p.evaluate(() => Array.from({ length: 16 }, (_, a) => seat(a / 16 * Math.PI * 2)))));
  await b.close(); srv.close();
});

// Start twee lokale servers (leeg, en gevuld met verzonnen data) en draait alle tests tegelijk.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { OUT, FIX } = require('./helpers'), root = path.join(__dirname, '..'), data = 'window.PREVIEW=' + JSON.stringify(require('./fixtures')(FIX)) + ';';
const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const serve = filled => new Promise(res => {
  const s = http.createServer((q, r) => {
    // Zelfde opbouw als GitHub Pages: alles staat onder /gym-app/.
    let f = decodeURIComponent(q.url.split('?')[0]); if (!f.startsWith('/gym-app/')) return r.writeHead(404).end(); f = f.slice(8); if (f.endsWith('/')) f += 'index.html';
    if (filled && f === '/app/data.js') return r.writeHead(200, { 'content-type': type['.js'] }).end(data);
    const p = path.join(root, f); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) return r.writeHead(404).end();
    let b = fs.readFileSync(p); if (filled && f === '/app/index.html') b = b.toString().replace('<script src="js/exercises.js">', '<script src="data.js"></script><script src="js/exercises.js">');
    r.writeHead(200, { 'content-type': type[path.extname(p)] || 'application/octet-stream' }).end(b);
  }).listen(0, '127.0.0.1', () => res(s));
});
(async () => {
  const a = await serve(false), b = await serve(true), env = { ...process.env, TZ: 'Europe/Amsterdam', GYM_OUT: OUT, GYM_BASE: `http://localhost:${a.address().port}/gym-app/`, GYM_PREVIEW: `http://localhost:${b.address().port}/gym-app/` };
  const codes = await Promise.all(['review', 'e2e', 'wissel', 'klok', 'advies'].map(t => new Promise(res => { let o = ''; const c = spawn(process.execPath, [path.join(__dirname, t + '.js')], { env }); c.stdout.on('data', d => o += d); c.stderr.on('data', d => o += d); c.on('close', k => { console.log(`${k ? 'FOUT' : 'ok  '} ${t}${k ? '\n' + o : ''}`); res(k); }); })));
  a.close(); b.close(); process.exit(codes.some(Boolean) ? 1 : 0);
})();

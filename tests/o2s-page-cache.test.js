/* PLATFORM · the O2S page is kept by the browser and checked on every open — 30 Dec 2026.
 * Boots the real server.js on a COPY of the repo in a temp folder (so the test can change the page without touching
 * apps/o2s/), in local-file mode on a free port. No database.
 *   node tests/o2s-page-cache.test.js
 */
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), zlib = require('zlib'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0; const fails = [];
const ok = (n, c, x) => c ? pass++ : (fail++, fails.push(n + (x ? '  [' + x + ']' : '')));

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'o2s-cache-'));
for (const f of fs.readdirSync(ROOT)) if (/\.(js|html)$/.test(f)) fs.copyFileSync(path.join(ROOT, f), path.join(TMP, f));
fs.mkdirSync(path.join(TMP, 'apps', 'o2s'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'apps', 'o2s'))) if (/\.(js|html|json|svg)$/.test(f)) fs.copyFileSync(path.join(ROOT, 'apps', 'o2s', f), path.join(TMP, 'apps', 'o2s', f));
const PAGE = path.join(TMP, 'apps', 'o2s', 'o2s.html');

let child = null, out = '', PORT = 0;
const done = () => { try { child && child.kill(); } catch (e) {} setTimeout(() => {
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (e) {}
  console.log('\nPLATFORM O2S page cache: ' + pass + ' passed, ' + fail + ' failed'); fails.forEach(f => console.log('  FAIL  ' + f)); process.exit(fail ? 1 : 0); }, 300); };
/* http.get, not fetch: fetch adds its own no-cache to a conditional request, which a browser's reload of a kept page does not */
const get = (p, headers) => new Promise((res, rej) => http.get({ host: '127.0.0.1', port: PORT, path: p, headers: headers || {} }, r => {
  const parts = []; r.on('data', d => parts.push(d)); r.on('end', () => { let b = Buffer.concat(parts); const enc = r.headers['content-encoding'];
    if (enc === 'gzip') b = zlib.gunzipSync(b); else if (enc === 'br') b = zlib.brotliDecompressSync(b); res({ s: r.statusCode, h: r.headers, b: b.toString('utf8') }); }); }).on('error', rej));
const build = h => (h.match(/BUILD_ID\s*=\s*'([^']+)'/) || [])[1];

(async () => {
  PORT = await new Promise(res => { const t = require('net').createServer(); t.listen(0, '127.0.0.1', () => { const p = t.address().port; t.close(() => res(p)); }); });
  const env = Object.assign({}, process.env, { PORT: String(PORT), DATABASE_URL: '', SESSION_SECRET: 'o2s-page-cache-test', NODE_PATH: path.join(ROOT, 'node_modules') });
  child = spawn(process.execPath, ['server.js'], { cwd: TMP, env, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', d => out += d); child.stderr.on('data', d => out += d);
  let up = false;
  for (let i = 0; i < 80 && !up; i++) { await new Promise(r => setTimeout(r, 250)); try { up = (await get('/api/health')).s === 200; } catch (e) {} }
  ok('server starts', up, out.slice(-400)); if (!up) return done();

  const gz = { 'accept-encoding': 'gzip' };
  const a = await get('/o2s', gz), et = a.h.etag;
  ok('first open: 200 with an ETag, compressed', a.s === 200 && !!et && a.h['content-encoding'] === 'gzip', a.s + ' ' + et + ' ' + a.h['content-encoding']);
  ok('Cache-Control is private, no-cache', a.h['cache-control'] === 'private, no-cache', a.h['cache-control']);
  ok('the whole page came', a.b.length === fs.readFileSync(PAGE, 'utf8').length);
  const b = await get('/o2s', Object.assign({ 'if-none-match': et, 'cache-control': 'max-age=0' }, gz));
  ok('second open with If-None-Match: 304, nothing downloaded', b.s === 304 && b.b === '', b.s + ' ' + b.b.length);
  const r = await get('/', gz); ok('launcher rule unchanged', /no-store/.test(r.h['cache-control'] || ''), r.h['cache-control']);
  const api = await get('/api/state'); ok('/api/state does not answer with the page rule', api.h['cache-control'] !== 'private, no-cache', api.h['cache-control']);

  /* a new build of the same size (only BUILD_ID's last character differs), as a push can be */
  const old = fs.readFileSync(PAGE, 'utf8'), was = build(old), now = was.slice(0, -1) + (was.endsWith('z') ? 'y' : 'z');
  fs.writeFileSync(PAGE, old.replace(/(BUILD_ID\s*=\s*')[^']+'/, (m, p) => p + now + "'"));
  const t = new Date(Date.now() + 5000); fs.utimesSync(PAGE, t, t);
  const c = await get('/o2s', Object.assign({ 'if-none-match': et }, gz));
  ok('changed page: 200 with the new build and a new ETag', c.s === 200 && build(c.b) === now && c.h.etag !== et, c.s + ' ' + build(c.b) + ' ' + c.h.etag);
  const d = await get('/o2s', Object.assign({ 'if-none-match': c.h.etag }, gz)); ok('then 304 again', d.s === 304, String(d.s));
  done();
})().catch(e => { ok('no error', false, e.stack); done(); });

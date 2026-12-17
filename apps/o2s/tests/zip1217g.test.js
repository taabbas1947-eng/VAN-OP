/* 17 Dec 2026 (2026-12-17g), A8 of the O2S Pending List. Tahir chose "Compress each save":
   a save sent 4.0 MB of plain text (copy of 29 Nov, about 9 s); it now goes zipped, the server reads it as before.
   Run: node zip1217g.test.js */
const H = require('./harness.js');
const vm = require('vm'), fs = require('fs'), path = require('path'), zlib = require('zlib'), http = require('http');
const { ok, eq, report, grab } = H;

const SNAP = path.join(__dirname, '..', '..', '..', 'data', 'snap-2026-11-29.json');
const bodyOf = () => { if (fs.existsSync(SNAP)) { const j = JSON.parse(fs.readFileSync(SNAP, 'utf8')); return JSON.stringify(j.data || j); }
  return JSON.stringify({ orders: Array.from({ length: 300 }, (_, i) => ({ po: 'P' + i, client: 'Client ' + (i % 7), lines: [{ brand: 'Max Zinc', ordered: 1000 }] })) }); };

function mk(extra) {
  const calls = [];
  const sx = Object.assign({ console, Blob, Response, CompressionStream: globalThis.CompressionStream, authHdr: () => ({ Authorization: 'Bearer T' }), _rev: 99,
    fetch: async (u, o) => { calls.push({ u, o }); const st = sx.statuses.length ? sx.statuses.shift() : 200; return { status: st, ok: st === 200 }; }, statuses: [] }, extra || {});
  vm.createContext(sx); vm.runInContext(['saveZip', 'saveSend'].map(grab).join('\n'), sx); sx.calls = calls; return sx;
}

(async () => {
  let have = true; try { grab('saveZip'); grab('saveSend'); } catch (e) { have = false; }
  ok('saveZip and saveSend exist', have);
  if (!have) { const sn = grab('saveNow'); ok('saveNow sends through saveSend', /saveSend\(/.test(sn)); process.exitCode = report('Each save goes zipped (2026-12-17g, A8)') ? 1 : 0; return; }
  const str = bodyOf();
  /* 1. the zip itself, with the browser's CompressionStream (Node has the same one) */
  { const sx = mk(); const z = await sx.saveZip(str);
    ok('a body is zipped with gzip', z && z.byteLength > 0);
    eq('...and unzips to the very same text', zlib.gunzipSync(Buffer.from(z)).toString('utf8') === str, true);
    ok('...about 8 times smaller on ' + (fs.existsSync(SNAP) ? 'the copy of 29 Nov' : 'made-up data (the copy of 29 Nov is not on this computer)') + ' (' + (str.length / 1e6).toFixed(1) + ' MB -> ' + (z.byteLength / 1e6).toFixed(2) + ' MB)', z.byteLength < str.length / 5); }

  /* 2. what goes to the server */
  { const sx = mk(); const r = await sx.saveSend('{"orders":[]}', 41);
    eq('1 request', sx.calls.length, 1);
    const o = sx.calls[0].o;
    eq('POST /api/state', sx.calls[0].u + ' ' + o.method, '/api/state POST');
    eq('it says the body is gzip', o.headers['Content-Encoding'], 'gzip');
    eq('still JSON', o.headers['Content-Type'], 'application/json');
    eq('the base rev is the one read with the body, not _rev now', o.headers['X-Base-Rev'], '41');
    eq('the sign-in goes with it', o.headers.Authorization, 'Bearer T');
    ok('the body is the zipped bytes', o.body && o.body.byteLength > 0 && typeof o.body !== 'string');
    eq('the reply comes back as it is', r.status, 200); }

  /* 3. a server or proxy that refuses the zipped body */
  for (const st of [400, 413, 415]) {
    const sx = mk(); sx.statuses.push(st);
    const r = await sx.saveSend('{"orders":[1]}', 7);
    eq(st + ': sent again once, as plain text', sx.calls.length + ' ' + typeof sx.calls[1].o.body + ' ' + (sx.calls[1].o.headers['Content-Encoding'] || 'none'), '2 string none');
    eq(st + ': ...with the same base rev', sx.calls[1].o.headers['X-Base-Rev'], '7');
    eq(st + ': ...and the plain reply is the one used', r.status, 200);
    await sx.saveSend('{"orders":[2]}', 8);
    eq(st + ': the next save on this page goes plain straight away', sx.calls.length + ' ' + typeof sx.calls[2].o.body, '3 string');
  }
  { const sx = mk(); sx.statuses.push(409); const r = await sx.saveSend('{}', 3);
    eq('a clash (409) is not sent again here: saveNow merges it as before', sx.calls.length + ' ' + r.status, '1 409');
    sx.statuses.push(422); const r2 = await sx.saveSend('{}', 3);
    eq('a refusal of the data (422) is not sent again plain', sx.calls.length + ' ' + r2.status, '2 422'); }

  /* 4. a browser with no CompressionStream: plain, as before */
  { const sx = mk({ CompressionStream: undefined }); await sx.saveSend('{"a":1}', 5);
    eq('no CompressionStream: 1 plain request', sx.calls.length + ' ' + typeof sx.calls[0].o.body + ' ' + (sx.calls[0].o.headers['Content-Encoding'] || 'none'), '1 string none'); }

  /* 5. saveNow: the rev is read with the body, before the zip waits */
  { const sn = grab('saveNow');
    ok('saveNow reads the base rev with the body', /const _bodyStr=JSON\.stringify\(dataOnly\(state\)\), _bodyRev=_rev;/.test(sn));
    ok('...and sends both through saveSend', /r=await saveSend\(_bodyStr, _bodyRev\);/.test(sn) && !/fetch\('\/api\/state',\{method:'POST'/.test(sn));
    ok('...and keeps the plain text as the new base after a save (no zip in the merge)', /_baseSnapshot=JSON\.parse\(_bodyStr\)/.test(sn)); }

  /* 6. the server: express.json as server.js sets it reads a zipped save as it is */
  { const srv = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'server.js'), 'utf8');
    ok('server.js reads JSON with express.json and does not turn inflating off', /app\.use\(express\.json\(\{ limit: '25mb' \}\)\)/.test(srv) && !/inflate:\s*false/.test(srv));
    const express = require(path.join(__dirname, '..', '..', '..', 'node_modules', 'express'));
    const app = express(); app.use(express.json({ limit: '25mb' }));
    app.post('/api/state', (req, res) => res.json({ n: (req.body.orders || []).length, rev: req.headers['x-base-rev'] }));
    const s = http.createServer(app); await new Promise(r => s.listen(0, r));
    const sx = mk({ fetch: (u, o) => fetch('http://127.0.0.1:' + s.address().port + u, o) });
    const r = await sx.saveSend(str, 12); const j = await r.json();
    eq('the server reads the zipped save: same number of orders', j.n, (JSON.parse(str).orders || []).length);
    eq('...and the same base rev', j.rev, '12');
    s.close(); }

  process.exitCode = report('Each save goes zipped (2026-12-17g, A8)') ? 1 : 0;
})();

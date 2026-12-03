// D-222: the margin ladder's Approvals amount (mix_alert_rs) is a setting the CFO sends and the COO approves; empty until then.
// Run: node apps/c2m/tests/routes-222.test.js. Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo'], ['ali', 'viewer']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  await pdqT("DELETE FROM c2m_setting WHERE k='mix_alert_rs'");
  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const val = async () => { const [[r]] = await pdq("SELECT v FROM c2m_setting WHERE k='mix_alert_rs'"); return r ? r.v : null; };

  ok(await val() === null, 'empty until set');
  let R = await call('ali', 'POST', '/api/c2m/settings', { changes: { mix_alert_rs: '500000' } }); ok(R.s === 403, 'a KAM cannot send it');
  R = await call('yawar', 'POST', '/api/c2m/settings', { changes: { mix_alert_rs: 'abc' } }); ok(R.s === 400, 'not a number: refused');
  R = await call('yawar', 'POST', '/api/c2m/settings', { changes: { mix_alert_rs: '500000' } }); ok(R.s === 200 && R.j.pending === 1 && R.j.applied === 0, 'the CFO sends it: it waits for the COO: ' + JSON.stringify(R.j));
  ok(await val() === null, 'not in force before the COO approves');
  const [[rq]] = await pdq("SELECT id, summary FROM c2m_setting_request WHERE status='open' ORDER BY id DESC LIMIT 1"); ok(rq && /Approvals: an agreed target that costs more than, Rs a month/.test(rq.summary) && /not set to 500000/.test(rq.summary), 'the request says what and from what: ' + (rq && rq.summary));
  R = await call('yawar', 'POST', `/api/c2m/settings/requests/${rq.id}/approve`); ok(R.s === 403 || R.s === 400, 'the CFO cannot approve it');
  R = await call('tahir', 'POST', `/api/c2m/settings/requests/${rq.id}/approve`); ok(R.s === 200, 'the COO approves it: ' + JSON.stringify(R.j));
  ok(await val() === '500000', 'in force: 500000');
  { const s = (await call('yawar', 'GET', '/api/c2m/state')).j || {}; ok((s.settings || []).some(x => x.k === 'mix_alert_rs' && String(x.v) === '500000'), 'the page receives it'); }
  srv.close(); await pool.end();
  console.log(`routes-222: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

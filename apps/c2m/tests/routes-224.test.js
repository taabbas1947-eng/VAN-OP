// D-224 (Tahir, 3 Dec 2026): a white label client price may have decimals (2 places, paisa), e.g. 207.87 per kg; VAN brand lists stay
// whole rupees (D-203). Run: node apps/c2m/tests/routes-224.test.js. Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('Syngenta Pakistan','Syngenta Pakistan','White label','White label')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'White label', 'Naya S Urea', 'Naya S Urea')", [c.insertId]);
  const [k1] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 25)', [p1.insertId]); const pk = k1.insertId;
  await pdqT("INSERT INTO c2m_price (client_pack_id, price, valid_from, reason, status, proposed_by, proposed_at, decided_by, decided_at) VALUES (?, 176.71, '2026-09-25', 'First', 'approved', 'yawar', '2026-09-25', 'tahir', '2026-09-25')", [pk]);
  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, m, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: m, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  let R = await call('yawar', 'POST', '/api/c2m/prices/propose', { packId: pk, price: '207.875', reason: 'Raw material cost change', belowReason: 'x' });
  ok(R.s === 400 && /at most 2 decimals/.test((R.j || {}).error || '') && /207\.88/.test(R.j.error), 'more than 2 decimals: refused, the next paisa suggested: ' + JSON.stringify(R.j));
  R = await call('yawar', 'POST', '/api/c2m/prices/propose', { packId: pk, price: '207.87', reason: 'Raw material cost change', belowReason: 'Agreed with the client' });
  /* review of D-224 (6): this pack has no cost, so the proposal stops at the cost check, which runs after the decimals check: the refusal must be about cost, never about decimals */
  ok(R.s === 400 && /not costed/.test((R.j || {}).error || '') && !/decimal|whole rupee/.test(R.j.error), '207.87 passes the decimals check (stopped later, at cost): ' + JSON.stringify(R.j));
  R = await call('yawar', 'POST', '/api/c2m/prices/propose', { packId: pk, price: '208', reason: 'Raw material cost change', belowReason: 'x' });
  ok(R.s === 400 && /not costed/.test((R.j || {}).error || ''), 'a whole rupee stops at the same place: the check order is as read');
  srv.close(); await pool.end();
  console.log(`routes-224: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

// D-207 (2 Dec 2026): 1 printed MRP per pack, typed in the master price table (held on the farmer row as pmrp), first filled with the
// MRP worked out (Sindh credit with FED, up to the next Rs 50); lists 1 and 2 show and print it (no Recommended MRP of their own);
// a send that leaves a price of a pack it touches above that MRP is refused whole.
// Run: node apps/c2m/tests/routes-207.test.js (or give a routes file as the first argument). Needs the test database: see README.md.
const path = require('path');
const express = require('express'); const db = require('./_db.js');
const lib = require('../c2m-lib.js');
const ROUTES = path.resolve(process.argv[2] || path.join(__dirname, '..', 'c2m-routes.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };
(async () => {
  const pool = (await db.fresh(), db.pool(5));
  const pdq = (s, p) => pool.execute(s, p || []);
  const pdqT = (s, p) => pdq(s, p).then(r => { if (!/^\s*SELECT/i.test(s) && global.__c2mForget) global.__c2mForget(); return r; });
  await pdqT('DELETE FROM user_module_roles');
  for (const [u, r] of [['tahir', 'coo'], ['yawar', 'cfo']]) await pdqT('INSERT INTO user_module_roles (username, module, role) VALUES (?,?,?)', [u, 'c2m', r]);
  const [c] = await pdqT("INSERT INTO c2m_customer (name, o2s_names, grp, segment) VALUES ('VAN','VAN','VAN brand','VAN brand')");
  const [p1] = await pdqT("INSERT INTO c2m_client_product (customer_id, channel, brand, o2s_brand) VALUES (?, 'VAN brand', 'Vital Urea', 'Vital Urea')", [c.insertId]);
  const [k1] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 25)', [p1.insertId]); const P = k1.insertId;
  const [k2] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 50)', [p1.insertId]); const P2 = k2.insertId;
  const row = async (list, product, pack, d) => (await pdqT('INSERT INTO c2m_list_price (list_name, product, pack, data_json, issued, valid_till) VALUES (?,?,?,?,?,NULL)', [list, product, pack, JSON.stringify(d), '2026-10-11']))[0].insertId;
  const d1 = await row('dist', 'Vital Urea', '25 kg', { p: 'Vital Urea', pack: '25 kg', now: 4950, prev: 4950, fed: 5197.5, mrp: 6500, packId: P });
  const d2 = await row('dealer', 'Vital Urea', '25 kg', { p: 'Vital Urea', pack: '25 kg', nsv: 5000, disc: 0, net: 5000, netfed: 5250, mrp: 6500, packId: P });
  const d3 = await row('farmer', 'Vital Urea 25 kg', null, { p: 'Vital Urea 25 kg', pb: 5800, sn: 5900, snc: 6100, packId: P });
  const d4 = await row('farmer', 'Vital Urea 50 kg', null, { p: 'Vital Urea 50 kg', pb: 9000, sn: 9100, snc: 9150, pmrp: 9000, packId: P2 }); // an older case on another pack: Punjab 9,000, Sindh 9,100 above its MRP 9,000

  const app = express(); app.use(express.json());
  const auth = (req, res, next) => { req.user = { u: req.get('x-user') || 'tahir' }; next(); };
  require(ROUTES)(app, { pdq, pool, auth, path, fs: require('fs'), crypto: require('crypto'), services: {}, noAutoPull: true });
  global.__c2mForget = app.locals.c2mForgetKept;
  app.use((e, req, res, next) => res.status(e.status || 500).json({ error: e.message }));
  const srv = app.listen(0); const port = srv.address().port;
  const call = async (u, mt, p, b) => { const r = await fetch(`http://localhost:${port}${p}`, { method: mt, headers: { 'x-user': u, 'content-type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); let j = null; try { j = await r.json(); } catch (_) {} return { s: r.status, j }; };
  const post = (u, p, b) => call(u, 'POST', p, b || {});
  const data = async id => JSON.parse((await pdq('SELECT data_json FROM c2m_list_price WHERE id=?', [id]))[0][0].data_json);
  const nRev = async () => Number((await pdq('SELECT COUNT(*) n FROM c2m_list_revision'))[0][0].n);
  const sendAll = lists => post('yawar', '/api/c2m/lists/revise-all', { lists, reason: 'Urea up', when: 'now' });

  // 1. The carry-over: each pack takes its printed MRP; the Recommended MRP is kept as a record only
  let S = (await call('tahir', 'GET', '/api/c2m/state')).j || {};
  { const f = await data(d3), a = await data(d1), b = await data(d2); ok(f.pmrp === 6100, 'the farmer row takes its printed MRP, worked out from Sindh credit 6,100: ' + f.pmrp);
    ok(a.mrp === undefined && a.wasMrp === 6500 && b.mrp === undefined && b.wasMrp === 6500, 'the Recommended MRP of lists 1 and 2 is kept as a record (wasMrp), no longer a field'); }
  { const L = S.lists || {}; ok((L.dist || [])[0] && L.dist[0].mrp === 6100 && L.dealer[0].mrp === 6100, 'lists 1 and 2 show the pack\'s printed MRP: ' + JSON.stringify((L.dist || [])[0]));
    ok((L.farmer || []).some(f => f.pmrp === 6100), 'the farmer list carries the printed MRP'); }
  ok(!(S.mrpIssues || []).some(x => /Recommended/.test(x.word)), 'no Recommended MRP is checked any more');
  ok((S.mrpIssues || []).some(x => x.packId === P2 && x.field === 'sn'), 'the older case on the 50 kg pack is still named on Approvals: ' + JSON.stringify(S.mrpIssues));

  // 2. The control: refused whole, nothing written
  let R = await sendAll({ farmer: [{ id: d3, values: { snc: '6200' } }] }); ok(R.s === 400 && /above the MRP printed on the pack/.test(R.j.error) && /Sindh credit Rs 6,200 above its printed MRP Rs 6,100/.test(R.j.error), 'a Sindh credit price above the printed MRP is refused, named: ' + JSON.stringify(R.j));
  R = await sendAll({ dist: [{ id: d1, values: { now: '5900' } }] }); ok(R.s === 400 && /with FED Rs 6,195/.test(R.j.error), 'list 1 is compared with FED (5,900 is 6,195 with FED): ' + JSON.stringify(R.j));
  R = await sendAll({ dist: [{ id: d1, values: { now: '5000' } }], farmer: [{ id: d3, values: { pb: '6150' } }] }); ok(R.s === 400 && /Farmer, Punjab/.test(R.j.error) && (await nRev()) === 0, 'a send with 1 price above the MRP saves none of its lists');
  R = await post('yawar', '/api/c2m/lists/revise', { list: 'farmer', items: [{ id: d3, values: { sn: '6150' } }], reason: 'x', when: 'now' }); ok(R.s === 400 && /printed MRP/.test(R.j.error) && (await nRev()) === 0, 'a list sent alone is checked too');
  R = await sendAll({ farmer: [{ id: d3, values: { pmrp: '6250' } }] }); ok(R.s === 400 && /Printed MRP now/.test(R.j.error), 'D-237: a printed MRP is no longer sent with prices: ' + JSON.stringify(R.j));
  // 3. Raise the MRP in the same send: accepted; an older case on a pack not touched does not block
  R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: 6250 }); ok(R.s === 200, 'D-237: the CFO raises the printed MRP first, on Printed MRP: ' + JSON.stringify(R.j));
  R = await sendAll({ farmer: [{ id: d3, values: { snc: '6200' } }], dist: [{ id: d1, values: { now: '5000' } }] }); ok(R.s === 200 && R.j.lists === 2, 'then a higher price under it is accepted (the 50 kg pack, not touched, does not block): ' + JSON.stringify(R.j));
  R = await post('tahir', `/api/c2m/lists/bundle/${R.j.bundle}/approve`); ok(R.s === 200, 'the COO approves it');
  { const f = await data(d3); ok(f.pmrp === 6250 && f.snc === 6200, 'the farmer row has the new MRP and price'); }
  S = (await call('tahir', 'GET', '/api/c2m/state')).j || {}; ok(S.lists.dist[0].mrp === 6250, 'list 1 shows the new printed MRP');
  { const [D] = await pdq("SELECT audience, fields_json FROM c2m_price_doc WHERE audience IN ('dist','dealer')"); ok(D.length >= 1, 'C2M issued the PDFs of lists 1 and 2'); }
  // 4. The 50 kg pack: touched, its older case now blocks until corrected
  R = await sendAll({ farmer: [{ id: d4, values: { snc: '9200' } }] }); ok(R.s === 400 && /Farmer, Sindh Rs 9,100/.test(R.j.error), 'touching a pack checks all its prices, also one not typed: ' + JSON.stringify(R.j));
  R = await post('yawar', `/api/c2m/mrp/${P2}`, { mrp: 9200 }); ok(R.s === 200, 'D-237: raising its MRP on Printed MRP: ' + JSON.stringify(R.j));
  R = await sendAll({ farmer: [{ id: d4, values: { snc: '9200' } }] }); ok(R.s === 200, 'clears it: the price is sent');
  // 5. A pack added to the farmer list takes its worked-out MRP
  const [k3] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 10)', [p1.insertId]);
  await post('tahir', `/api/c2m/lists/bundle/${R.j.bundle}/approve`);
  R = await sendAll({ farmer: [{ id: null, packId: k3.insertId, values: { pb: '2400', sn: '2450', snc: '2510' } }] }); ok(R.s === 200, 'a new pack on the farmer list, with no MRP typed: ' + JSON.stringify(R.j));
  R = await post('tahir', `/api/c2m/lists/bundle/${R.j.bundle}/approve`); { const [[x]] = await pdq("SELECT data_json FROM c2m_list_price WHERE list_name='farmer' AND JSON_EXTRACT(data_json, '$.packId')=?", [k3.insertId]); const d = x ? JSON.parse(x.data_json) : {}; ok(d.pmrp === 2550, 'it takes the MRP worked out from Sindh credit 2,510 (2,550): ' + d.pmrp); }
  // 5b. review of D-207: the dealer path; an MRP alone does not put a pack on the farmer list; an MRP change re-issues lists 1 and 2
  R = await sendAll({ dealer: [{ id: d2, values: { nsv: '6000' } }] }); ok(R.s === 400 && /Sindh, price with FED Rs 6,300/.test(R.j.error), 'list 2 is compared with FED too: ' + JSON.stringify(R.j));
  { const [k4] = await pdqT('INSERT INTO c2m_client_pack (client_product_id, pack_size) VALUES (?, 5)', [p1.insertId]); R = await sendAll({ farmer: [{ id: null, packId: k4.insertId, values: { pmrp: '1500' } }] }); ok(R.s === 400 && /MRP alone/.test(R.j.error), 'an MRP alone does not put a pack on the farmer lists (a new pack may still bring its first MRP with its prices): ' + JSON.stringify(R.j)); }
  { const nd = async () => Number((await pdq("SELECT COUNT(*) n FROM c2m_price_doc WHERE audience IN ('dist','dealer')"))[0][0].n); const before = await nd();
    R = await post('yawar', `/api/c2m/mrp/${P}`, { mrp: 6300 }); ok(R.s === 200, 'an MRP change alone, on Printed MRP (D-237)');
    ok((await nd()) === before, 'D-236: its approval no longer issues lists 1 and 2 again (a printed MRP alone never gives them a new number): ' + before + ' to ' + (await nd())); }
  // 5c. review of D-207 (1): a waiting revision counts
  R = await post('yawar', '/api/c2m/lists/revise-all', { lists: { farmer: [{ id: d3, values: { snc: '6290' } }] }, reason: 'Next month', when: 'month' }); ok(R.s === 200, 'next month: a higher Sindh credit price, sent: ' + JSON.stringify(R.j));
  R = await post('tahir', `/api/c2m/lists/bundle/${R.j.bundle}/approve`); ok(R.s === 200 && R.j.waitsUntil, 'approved, waiting for the 1st: ' + JSON.stringify(R.j));
  R = await post('tahir', `/api/c2m/mrp/${P}`, { mrp: 6250 }); ok(R.s === 400 && /Rs 6,290 or more/.test(R.j.error), 'D-237: the printed MRP cannot go below a price that waits for the 1st: ' + JSON.stringify(R.j));
  // 6. lib
  ok(lib.printMrp({ snc: 6100, pmrp: 6400 }).mrp === 6400 && lib.printMrp({ snc: 6100 }).mrp === 6100 && lib.workedMrp({ snc: 6101, pmrp: 9999 }).mrp === 6150, 'lib: the typed MRP wins; without one it is worked out');
  ok(lib.mrpIssues({ dist: [{ p: 'X', packId: 1, fed: 100, mrp: 999 }], dealer: [], farmer: [{ p: 'X', packId: 1, pb: 90, snc: 120, pmrp: 110 }] }).map(x => x.field).sort().join() === 'snc', 'lib: Sindh credit is checked; a Recommended MRP is not');

  srv.close(); await pool.end();
  console.log(`routes-207: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); console.log(`routes-207: ${pass} pass, ${fail + 1} fail`); process.exit(1); });
